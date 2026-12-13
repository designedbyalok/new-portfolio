import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { createServer } from "../server";
import {
  evaluateGuess,
  GameManager,
  loadWordBank,
  validateHardMode,
  type GuessEntry,
  type WordBank,
} from "../src/engine";

describe("Wordbank & Evaluation", () => {
  let bank: WordBank;

  beforeAll(() => {
    bank = loadWordBank();
  });

  test("contains rich puzzles and valid dictionaries for lengths 4 through 8", () => {
    for (const len of [4, 5, 6, 7, 8] as const) {
      const puzzles = bank.puzzles[String(len)];
      const dict = bank.dictionary[String(len)];
      expect(puzzles.length).toBeGreaterThanOrEqual(200);
      expect(dict.size).toBeGreaterThanOrEqual(4000);

      for (const p of puzzles) {
        expect(p.word.length).toBe(len);
        expect(dict.has(p.word)).toBe(true);
        expect(p.hint.toLowerCase().includes(p.word.toLowerCase())).toBe(false);
        expect(p.category.length).toBeGreaterThan(0);
      }
    }
  });

  test("evaluates duplicate letters using NYT two-pass rules", () => {
    // SPEED (S-P-E-E-D) vs GEESE (G-E-E-S-E)
    // Index 2 (E) is exact green; one E remains at index 3 -> index 1 (E) is yellow; index 4 (E) is gray
    expect(evaluateGuess("GEESE", "SPEED")).toEqual([
      "absent",
      "present",
      "correct",
      "present",
      "absent",
    ]);

    // Exact match all correct
    expect(evaluateGuess("PLANET", "PLANET")).toEqual([
      "correct",
      "correct",
      "correct",
      "correct",
      "correct",
      "correct",
    ]);

    // Extra duplicate in guess is marked absent once target copies are consumed
    // PAPER vs APPLE -> P(present), A(present), P(correct), E(present), R(absent)
    expect(evaluateGuess("PAPER", "APPLE")).toEqual([
      "present",
      "present",
      "correct",
      "present",
      "absent",
    ]);

    // 8-letter duplicate handling
    expect(evaluateGuess("ELEPHANT", "ELEPHANT")).toHaveLength(8);
  });

  test("enforces NYT Hard Mode rules", () => {
    const prev: GuessEntry[] = [
      {
        id: "1",
        word: "CRANE",
        evaluation: ["absent", "present", "correct", "absent", "present"],
        playerId: "p1",
        playerName: "Alex",
        playerIndex: 0,
        attemptNumber: 1,
        timestamp: Date.now(),
      },
    ];
    // Missing exact green A at index 2
    expect(validateHardMode("CRONE", prev)).toContain("Letter #3 must be A");
    // Has A at index 2, missing yellow E
    expect(validateHardMode("SMART", prev)).toContain("must contain E");
    // Has R, A at index 2, and E -> valid
    expect(validateHardMode("REAPS", prev)).toBeNull();
  });
});

describe("Unlimited Turns, Complexity & Multiplayer HTTP + WS", () => {
  let app: ReturnType<typeof createServer>;
  let baseUrl: string;
  let wsBaseUrl: string;

  beforeAll(() => {
    app = createServer({ port: 0 });
    baseUrl = `http://localhost:${app.server.port}`;
    wsBaseUrl = `ws://localhost:${app.server.port}`;
  });

  afterAll(() => {
    app.server.stop(true);
  });

  test("supports unlimited attempts past 6 guesses and alternating turns in local mode", () => {
    const manager = app.manager;
    const created = manager.createRoom({
      mode: "local",
      player1Name: "Alok",
      player2Name: "Maya",
      wordLength: 4,
      progressiveMode: true,
    });

    const room = created.room;
    expect(room.players.map((p) => p.name)).toEqual(["Alok", "Maya"]);
    expect(room.currentTurnIndex).toBe(0);

    // Pick 9 valid 4-letter words guaranteed NOT to be the target word
    const candidates = Array.from(manager.bank.dictionary["4"]).filter(
      (w) => w !== room.targetPuzzle.word,
    );

    for (let i = 0; i < 9; i++) {
      const expectedIndex = i % 2;
      expect(room.currentTurnIndex).toBe(expectedIndex);
      const res = manager.submitGuess(room.code, {
        word: candidates[i],
        playerToken: created.playerToken,
      });
      expect(res.guess.playerName).toBe(expectedIndex === 0 ? "Alok" : "Maya");
    }

    expect(room.guesses.length).toBe(9);
    expect(room.status).toBe("playing");

    // Now solve on attempt #10 (Maya's turn)
    const winRes = manager.submitGuess(room.code, {
      word: room.targetPuzzle.word,
      playerToken: created.playerToken,
    });
    expect(winRes.room.status).toBe("won");
    expect(winRes.guess.attemptNumber).toBe(10);
    expect(winRes.room.players[1].score).toBe(1);

    // Start next round with Progressive Ladder: 4 -> 5 letters, and P2 starts Round 2
    const nextRoom = manager.startNextRound(room.code, { playerToken: created.playerToken });
    expect(nextRoom.roundNumber).toBe(2);
    expect(nextRoom.wordLength).toBe(5);
    expect(nextRoom.currentTurnIndex).toBe(1);
  });

  test("enforces turn order, progressive hints, and live WebSocket sync in online mode", async () => {
    // 1. Player 1 creates online room
    const createRes = await fetch(`${baseUrl}/api/rooms`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mode: "online",
        player1Name: "Sam",
        wordLength: 5,
        progressiveMode: true,
      }),
    });
    expect(createRes.status).toBe(201);
    const p1Data = (await createRes.json()) as {
      room: { code: string; wordLength: number; targetWord: string | null };
      playerToken: string;
      playerId: string;
    };
    expect(p1Data.room.targetWord).toBeNull(); // Target word must never leak mid-round

    const code = p1Data.room.code;

    // 2. Player 2 joins via code
    const joinRes = await fetch(`${baseUrl}/api/rooms/${code}/join`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ playerName: "Jordan" }),
    });
    expect(joinRes.status).toBe(200);
    const p2Data = (await joinRes.json()) as {
      room: { players: Array<{ name: string }> };
      playerToken: string;
      playerId: string;
    };
    expect(p2Data.room.players.map((p) => p.name)).toEqual(["Sam", "Jordan"]);

    // 3. Connect Player 2 WebSocket and wait for initial state
    const wsMessages: Array<{ type: string; room?: { guesses: unknown[]; hintsRevealed: number } }> = [];
    const ws = new WebSocket(`${wsBaseUrl}/ws?room=${code}&token=${p2Data.playerToken}`);
    await new Promise<void>((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error("WS open timeout")), 2000);
      ws.onmessage = (ev) => {
        wsMessages.push(JSON.parse(String(ev.data)));
        clearTimeout(timer);
        resolve();
      };
    });

    // 4. Player 2 tries to guess out of turn -> rejected 409
    const outOfTurnRes = await fetch(`${baseUrl}/api/rooms/${code}/guess`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ word: "CRANE", playerToken: p2Data.playerToken }),
    });
    expect(outOfTurnRes.status).toBe(409);

    // 5. Invalid word rejected 400
    const badWordRes = await fetch(`${baseUrl}/api/rooms/${code}/guess`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ word: "ZZZZZ", playerToken: p1Data.playerToken }),
    });
    expect(badWordRes.status).toBe(400);

    // 6. Player 1 submits valid guess -> broadcasts to P2 WebSocket
    const p1GuessRes = await fetch(`${baseUrl}/api/rooms/${code}/guess`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ word: "CRANE", playerToken: p1Data.playerToken }),
    });
    expect(p1GuessRes.status).toBe(200);

    // 7. Reveal all 3 progressive hint tiers
    for (const tier of [1, 2, 3]) {
      const hRes = await fetch(`${baseUrl}/api/rooms/${code}/hint`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ playerToken: p2Data.playerToken }),
      });
      expect(hRes.status).toBe(200);
      const hJson = (await hRes.json()) as { room: { hints: Array<{ tier: number }> } };
      expect(hJson.room.hints.length).toBe(tier);
    }

    // 8. Give up / reveal word and escalate to 8 letters directly
    const giveUpRes = await fetch(`${baseUrl}/api/rooms/${code}/giveup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ playerToken: p1Data.playerToken }),
    });
    expect(giveUpRes.status).toBe(200);
    const gJson = (await giveUpRes.json()) as { room: { status: string; targetWord: string } };
    expect(gJson.room.status).toBe("revealed");
    expect(gJson.room.targetWord.length).toBe(5);

    const nextRes = await fetch(`${baseUrl}/api/rooms/${code}/next`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ wordLength: 8, playerToken: p2Data.playerToken }),
    });
    expect(nextRes.status).toBe(200);
    const nJson = (await nextRes.json()) as { room: { wordLength: number; roundNumber: number } };
    expect(nJson.room.wordLength).toBe(8);
    expect(nJson.room.roundNumber).toBe(2);

    ws.close();
  });

  test("supports dedicated Solo mode and allows P1 solo play before P2 joins online", () => {
    const manager = app.manager;

    // 1. Dedicated Solo mode
    const solo = manager.createRoom({
      mode: "solo",
      player1Name: "Alok",
      wordLength: 4,
      progressiveMode: true,
    });
    expect(solo.room.mode).toBe("solo");
    expect(solo.room.players.length).toBe(1);
    expect(() => manager.joinRoom(solo.room.code, { playerName: "Guest" })).toThrow();

    const fourCandidates = Array.from(manager.bank.dictionary["4"]).filter(
      (w) => w !== solo.room.targetPuzzle.word,
    );
    for (let i = 0; i < 8; i++) {
      const res = manager.submitGuess(solo.room.code, {
        word: fourCandidates[i],
        playerToken: solo.playerToken,
      });
      expect(res.room.currentTurnIndex).toBe(0);
    }
    const winSolo = manager.submitGuess(solo.room.code, {
      word: solo.room.targetPuzzle.word,
      playerToken: solo.playerToken,
    });
    expect(winSolo.room.status).toBe("won");
    const nextSolo = manager.startNextRound(solo.room.code, { playerToken: solo.playerToken });
    expect(nextSolo.wordLength).toBe(5);
    expect(nextSolo.currentTurnIndex).toBe(0);

    // 2. Online room: P1 can submit multiple guesses before P2 joins, then P2 gets next turn
    const online = manager.createRoom({
      mode: "online",
      player1Name: "Host",
      wordLength: 4,
    });
    const nonTarget = fourCandidates.find((w) => w !== online.room.targetPuzzle.word)!;
    const nonTarget2 = fourCandidates.find(
      (w) => w !== online.room.targetPuzzle.word && w !== nonTarget,
    )!;
    manager.submitGuess(online.room.code, { word: nonTarget, playerToken: online.playerToken });
    manager.submitGuess(online.room.code, { word: nonTarget2, playerToken: online.playerToken });
    expect(online.room.guesses.length).toBe(2);

    const joined = manager.joinRoom(online.room.code, { playerName: "Partner" });
    expect(joined.room.currentTurnIndex).toBe(1);
  });

  test("supports Multi mode (3-8 players) with full round-robin turn rotation", () => {
    const manager = app.manager;

    // Local 4-player Pass & Play
    const localMulti = manager.createRoom({
      mode: "local",
      maxPlayers: 4,
      playerNames: ["Alex", "Maya", "Sam", "Nina"],
      wordLength: 4,
    });
    expect(localMulti.room.maxPlayers).toBe(4);
    expect(localMulti.room.players.map((p) => p.name)).toEqual(["Alex", "Maya", "Sam", "Nina"]);

    const candidates = Array.from(manager.bank.dictionary["4"]).filter(
      (w) => w !== localMulti.room.targetPuzzle.word,
    );
    for (let i = 0; i < 5; i++) {
      expect(localMulti.room.currentTurnIndex).toBe(i % 4);
      const res = manager.submitGuess(localMulti.room.code, {
        word: candidates[i],
        playerToken: localMulti.playerToken,
      });
      expect(res.guess.playerName).toBe(["Alex", "Maya", "Sam", "Nina"][i % 4]);
    }
    // Solve on Sam's turn (index 2 -> 6th guess)
    expect(localMulti.room.currentTurnIndex).toBe(1); // Maya's turn (5 % 4 = 1)
    const winRes = manager.submitGuess(localMulti.room.code, {
      word: localMulti.room.targetPuzzle.word,
      playerToken: localMulti.playerToken,
    });
    expect(winRes.room.status).toBe("won");
    expect(winRes.room.players[1].score).toBe(1);

    // Round 2 starts on index 1 (Maya)
    const r2 = manager.startNextRound(localMulti.room.code, { playerToken: localMulti.playerToken });
    expect(r2.currentTurnIndex).toBe(1);

    // Online 3-player room join capacity
    const online3 = manager.createRoom({
      mode: "online",
      maxPlayers: 3,
      player1Name: "P1",
      wordLength: 5,
    });
    manager.joinRoom(online3.room.code, { playerName: "P2" });
    manager.joinRoom(online3.room.code, { playerName: "P3" });
    expect(online3.room.players.length).toBe(3);
    expect(() => manager.joinRoom(online3.room.code, { playerName: "P4" })).toThrow();
  });
});

describe("The Thread", () => {
  let bank: WordBank;
  beforeAll(() => {
    bank = loadWordBank();
  });

  const solveCurrent = (gm: GameManager, code: string, token: string) => {
    const room = gm.getRoom(code);
    return gm.submitGuess(code, { word: room.targetPuzzle.word, playerToken: token });
  };

  test("builds five themed words that climb from 4 to 8 letters", () => {
    const gm = new GameManager(bank);
    for (let i = 0; i < 20; i++) {
      const { room } = gm.createRoom({ mode: "solo", threadMode: true, wordLength: 7, progressiveMode: false });
      const t = room.thread!;
      expect(t.words.map((w) => w.word.length)).toEqual([4, 5, 6, 7, 8]);
      expect(new Set(t.words.map((w) => w.category))).toEqual(new Set([t.theme]));
      expect(t.options).toHaveLength(4);
      expect(t.options).toContain(t.theme);
      expect(new Set(t.options).size).toBe(4);
      // Length and ladder are fixed by the thread, whatever was asked for.
      expect(room.wordLength).toBe(4);
      expect(room.progressiveMode).toBe(true);
      expect(room.targetPuzzle).toBe(t.words[0]);
    }
  });

  test("locks word length and keeps the category out of hints", () => {
    const gm = new GameManager(bank);
    const { room, playerToken } = gm.createRoom({ mode: "solo", threadMode: true });
    expect(() => gm.updateSettings(room.code, { playerToken, wordLength: 6 })).toThrow();
    gm.revealHint(room.code, playerToken);
    const hint = gm.toPublicState(room).hints[0];
    expect(hint.label).toBe("Word type");
    expect(hint.text.toLowerCase()).not.toContain(room.thread!.theme.toLowerCase());
  });

  test("plays five words, then a theme round that scores +2 for the right pick", () => {
    const gm = new GameManager(bank);
    const { room, playerToken } = gm.createRoom({ mode: "local", maxPlayers: 2, threadMode: true, playerNames: ["Ana", "Ben"] });
    const code = room.code;
    for (let step = 0; step < 5; step++) {
      expect(room.wordLength).toBe(4 + step);
      expect(room.thread!.phase).toBe("words");
      solveCurrent(gm, code, playerToken);
      if (step < 4) gm.startNextRound(code, { playerToken });
    }
    const t = room.thread!;
    expect(t.phase).toBe("theme");
    expect(gm.toPublicState(room).thread!.slots.every(Boolean)).toBe(true);
    // The theme is hidden until everyone has picked.
    expect(gm.toPublicState(room).thread!.theme).toBeNull();
    expect(() => gm.startNextRound(code, { playerToken })).toThrow();
    // ...and no word's category leaks it before the reveal.
    const midState = gm.toPublicState(room);
    expect(midState.puzzleMeta!.category).toBe("");
    expect(midState.history.every((h) => h.category === "")).toBe(true);

    const before = room.players.map((p) => p.score);
    const wrong = t.options.find((o) => o !== t.theme)!;
    gm.submitThemePick(code, { theme: t.theme, playerId: "p1" });
    expect(t.phase).toBe("theme");
    expect(() => gm.submitThemePick(code, { theme: t.theme, playerId: "p1" })).toThrow();
    gm.submitThemePick(code, { theme: wrong, playerId: "p2" });
    expect(t.phase).toBe("done");
    expect(room.players[0].score).toBe(before[0] + 2);
    expect(room.players[1].score).toBe(before[1]);
    expect(gm.toPublicState(room).thread!.theme).toBe(t.theme);
    expect(gm.toPublicState(room).history.at(-1)!.category).toBe(t.theme);

    // A new thread starts back at four letters with a fresh set of words.
    const oldWords = t.words.map((w) => w.word);
    gm.startNextRound(code, { playerToken });
    expect(room.wordLength).toBe(4);
    expect(room.thread!.phase).toBe("words");
    expect(room.thread!.step).toBe(0);
    expect(room.thread!.words.some((w) => oldWords.includes(w.word))).toBe(false);
  });

  test("rejects a theme that isn't one of the choices", () => {
    const gm = new GameManager(bank);
    const { room, playerToken } = gm.createRoom({ mode: "solo", threadMode: true });
    for (let step = 0; step < 5; step++) {
      solveCurrent(gm, room.code, playerToken);
      if (step < 4) gm.startNextRound(room.code, { playerToken });
    }
    expect(() => gm.submitThemePick(room.code, { theme: "Not a theme", playerToken })).toThrow();
  });
});
