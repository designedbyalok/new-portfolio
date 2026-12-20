import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { createServer } from "../server";
import {
  DAILY_EPOCH,
  dailyNumber,
  evaluateGuess,
  GameManager,
  validateHardMode,
  OFFLINE_PAUSE_MS,
  RESUME_GRACE_MS,
  STALL_EXTRA_FACTOR,
  TURN_MS,
  type GuessEntry,
  type WordBank,
} from "../src/engine";
import { loadWordBank } from "../src/bank-node";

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
    const { room, playerToken } = gm.createRoom({ mode: "solo", threadMode: true, startClue: false });
    expect(() => gm.updateSettings(room.code, { playerToken, wordLength: 6 })).toThrow();
    gm.revealHint(room.code, playerToken);
    const hint = gm.toPublicState(room).hints[0];
    expect(hint.label).toBe("Word type");
    // Exactly the word type and first letter: no category anywhere.
    expect(hint.text).toBe(`${room.targetPuzzle.pos} · starts with "${room.targetPuzzle.word[0]}"`);
    expect(new RegExp(`\\b${room.thread!.theme}\\b`, "i").test(hint.text)).toBe(false);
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

describe("The Insider", () => {
  let bank: WordBank;
  beforeAll(() => {
    bank = loadWordBank();
  });

  const setup = (players = 3) => {
    const gm = new GameManager(bank);
    const host = gm.createRoom({ mode: "online", maxPlayers: players, insiderMode: true, player1Name: "Host" });
    const code = host.room.code;
    const tokens = [host.playerToken];
    for (let i = 1; i < players; i++) {
      tokens.push(gm.joinRoom(code, { playerName: `P${i + 1}` }).playerToken);
      gm.maybeStartInsider(code);
    }
    const room = gm.getRoom(code);
    const tokenOf = (id: string) => tokens[room.players.findIndex((p) => p.id === id)];
    return { gm, code, room, tokens, tokenOf };
  };

  // A valid word of the right length that isn't the answer.
  const wrongWord = (room: ReturnType<typeof setup>["room"], used: Set<string>) => {
    for (const w of bank.dictionary[String(room.wordLength)]) {
      if (w !== room.targetPuzzle.word && !used.has(w)) {
        used.add(w);
        return w;
      }
    }
    throw new Error("no word");
  };

  test("only runs for online groups of three or more", () => {
    const gm = new GameManager(bank);
    expect(gm.createRoom({ mode: "local", maxPlayers: 4, insiderMode: true }).room.insiderMode).toBe(false);
    expect(gm.createRoom({ mode: "solo", insiderMode: true }).room.insiderMode).toBe(false);
    expect(gm.createRoom({ mode: "online", maxPlayers: 2, insiderMode: true }).room.insiderMode).toBe(false);
    const both = gm.createRoom({ mode: "online", maxPlayers: 3, insiderMode: true, threadMode: true }).room;
    expect(both.insiderMode).toBe(true);
    expect(both.thread).toBeNull();
  });

  test("waits for a full room, then only the Insider sees the word", () => {
    const gm = new GameManager(bank);
    const host = gm.createRoom({ mode: "online", maxPlayers: 3, insiderMode: true });
    const code = host.room.code;
    gm.joinRoom(code, { playerName: "B" });
    gm.maybeStartInsider(code);
    expect(gm.getRoom(code).insider).toBeNull();
    expect(() => gm.submitGuess(code, { word: "CAKE", playerToken: host.playerToken })).toThrow();

    const four = setup(4);
    const { room, tokens, tokenOf } = four;
    const ins = room.insider!;
    expect(ins.phase).toBe("words");
    const gm_view = (r: typeof room, t: string) => four.gm.toPublicState(r, t);
    const views = tokens.map((t) => gm_view(room, t));
    for (const [i, v] of views.entries()) {
      const isInsider = room.players[i].id === ins.insiderId;
      expect(v.insider!.youAreInsider).toBe(isInsider);
      expect(v.insider!.word).toBe(isInsider ? room.targetPuzzle.word : null);
      expect(v.insider!.insiderId).toBeNull();
      expect(v.targetWord).toBeNull();
    }
    // No token, no secret.
    expect(gm_view(room, "").insider!.word).toBeNull();
    expect(tokenOf(ins.insiderId)).toBeTruthy();
  });

  test("the Insider can't play the answer; 8 guesses end the round", () => {
    const { gm, code, room, tokenOf } = setup(3);
    const insiderId = room.insider!.insiderId;
    // Advance turns until it's the Insider's go, using wrong words.
    const used = new Set<string>();
    while (room.players[room.currentTurnIndex].id !== insiderId) {
      gm.submitGuess(code, { word: wrongWord(room, used), playerToken: tokenOf(room.players[room.currentTurnIndex].id) });
    }
    expect(() => gm.submitGuess(code, { word: room.targetPuzzle.word, playerToken: tokenOf(insiderId) })).toThrow();
    while (room.status === "playing") {
      gm.submitGuess(code, { word: wrongWord(room, used), playerToken: tokenOf(room.players[room.currentTurnIndex].id) });
    }
    expect(room.guesses).toHaveLength(8);
    expect(room.status).toBe("revealed");
    expect(room.insider!.phase).toBe("vote");
  });

  test("catching the Insider pays the right voters; an unsolved word still pays the Insider", () => {
    const { gm, code, room, tokenOf } = setup(3);
    const insiderId = room.insider!.insiderId;
    gm.giveUpRound(code, tokenOf(room.players[0].id));
    expect(() => gm.startNextRound(code, { playerToken: tokenOf(room.players[0].id) })).toThrow();
    const others = room.players.filter((p) => p.id !== insiderId);
    expect(() => gm.submitInsiderVote(code, { suspectId: others[0].id, playerToken: tokenOf(others[0].id) })).toThrow();
    for (const p of others) gm.submitInsiderVote(code, { suspectId: insiderId, playerToken: tokenOf(p.id) });
    expect(room.insider!.phase).toBe("vote");
    gm.submitInsiderVote(code, { suspectId: others[0].id, playerToken: tokenOf(insiderId) });
    expect(room.insider!.phase).toBe("done");
    expect(room.insider!.outcome!.caught).toBe(true);
    for (const p of others) expect(p.score).toBe(1);
    expect(room.players.find((p) => p.id === insiderId)!.score).toBe(2); // unsolved bonus only
    expect(gm.toPublicState(room).insider!.insiderId).toBe(insiderId);

    // Next round: a different Insider.
    gm.startNextRound(code, { playerToken: tokenOf(room.players[0].id) });
    expect(room.insider!.phase).toBe("words");
    expect(room.insider!.insiderId).not.toBe(insiderId);
  });

  test("a split vote lets the Insider escape", () => {
    const { gm, code, room, tokenOf } = setup(4);
    const insiderId = room.insider!.insiderId;
    const others = room.players.filter((p) => p.id !== insiderId);
    gm.giveUpRound(code, tokenOf(others[0].id));
    // Each non-Insider accuses a different innocent player, the Insider accuses someone too.
    gm.submitInsiderVote(code, { suspectId: others[1].id, playerToken: tokenOf(others[0].id) });
    gm.submitInsiderVote(code, { suspectId: others[2].id, playerToken: tokenOf(others[1].id) });
    gm.submitInsiderVote(code, { suspectId: others[0].id, playerToken: tokenOf(others[2].id) });
    gm.submitInsiderVote(code, { suspectId: others[1].id, playerToken: tokenOf(insiderId) });
    expect(room.insider!.outcome!.caught).toBe(false);
    expect(room.players.find((p) => p.id === insiderId)!.score).toBe(3 + 2);
  });
});

describe("Daily Thread", () => {
  let bank: WordBank;
  beforeAll(() => {
    bank = loadWordBank();
  });
  // Today in UTC, but never before launch day (just after launch, UTC can
  // still be on the day before).
  const utcToday = new Date().toISOString().slice(0, 10);
  const today = utcToday < DAILY_EPOCH ? DAILY_EPOCH : utcToday;

  test("is the same thread for everyone on a given date", () => {
    const a = new GameManager(bank).createRoom({ mode: "solo", dailyDate: today }).room;
    const b = new GameManager(bank).createRoom({ mode: "solo", dailyDate: today }).room;
    expect(a.thread!.words.map((w) => w.word)).toEqual(b.thread!.words.map((w) => w.word));
    expect(a.thread!.theme).toBe(b.thread!.theme);
    expect(a.thread!.options).toEqual(b.thread!.options);
    expect(a.thread!.words.map((w) => w.word.length)).toEqual([4, 5, 6, 7, 8]);
    expect(a.daily!.date).toBe(today);
    expect(a.daily!.number).toBeGreaterThanOrEqual(1);
  });

  test("changes from day to day", () => {
    const gm = new GameManager(bank);
    const days = ["2027-01-01", "2027-01-02", "2027-01-03", "2027-01-04", "2027-01-05"];
    const sets = new Set(days.map((d) => gm.buildDailyThread(d).words.map((w) => w.word).join(",")));
    expect(sets.size).toBe(days.length);
  });

  test("numbers days from launch and rejects bad or far-off dates", () => {
    const launch = Date.parse("2026-12-14T12:00:00Z");
    expect(dailyNumber("2026-12-14", launch)).toBe(1);
    expect(dailyNumber("2026-12-15", launch)).toBe(2); // a day ahead: another time zone
    expect(dailyNumber("2026-12-16", launch)).toBeNull(); // the future
    expect(dailyNumber("2026-12-13", launch)).toBeNull(); // before launch
    expect(dailyNumber("not-a-date", launch)).toBeNull();
    const gm = new GameManager(bank);
    expect(() => gm.createRoom({ mode: "solo", dailyDate: "2030-01-01" })).toThrow();
    expect(() => gm.createRoom({ mode: "online", dailyDate: today })).toThrow();
  });

  test("after the daily, play carries on with ordinary threads", () => {
    const gm = new GameManager(bank);
    const { room, playerToken } = gm.createRoom({ mode: "solo", dailyDate: today });
    const dailyWords = room.thread!.words.map((w) => w.word);
    for (let step = 0; step < 5; step++) {
      gm.submitGuess(room.code, { word: room.targetPuzzle.word, playerToken });
      if (step < 4) gm.startNextRound(room.code, { playerToken });
    }
    gm.submitThemePick(room.code, { theme: room.thread!.theme, playerToken });
    expect(room.players[0].score).toBe(5 + 2);
    gm.startNextRound(room.code, { playerToken });
    expect(room.daily).toBeNull();
    expect(room.thread!.words.some((w) => dailyWords.includes(w.word))).toBe(false);
  });
});


describe("Saving rooms across restarts", () => {
  const bank = loadWordBank();
  test("a game exported and imported carries on where it left off", () => {
    const a = new GameManager(bank);
    const { room, playerToken } = a.createRoom({ mode: "solo", player1Name: "Alok", wordLength: 5 });
    a.submitGuess(room.code, { word: "CRANE", playerToken });
    const saved = JSON.parse(JSON.stringify(a.exportRooms()));

    const b = new GameManager(bank);
    expect(b.importRooms(saved)).toBe(1);
    const restored = b.getRoom(room.code);
    expect(restored.guesses.length).toBe(1);
    expect(restored.targetPuzzle.word).toBe(room.targetPuzzle.word);
    expect(restored.usedWords instanceof Set).toBe(true);
    b.submitGuess(room.code, { word: "SLATE", playerToken });
    expect(b.getRoom(room.code).guesses.length).toBe(2);
  });
});

describe("Turn clock and pausing", () => {
  const bank = loadWordBank();
  const duo = (opts: Record<string, unknown> = {}) => {
    const m = new GameManager(bank);
    const a = m.createRoom({ mode: "online", maxPlayers: 2, player1Name: "Alok", wordLength: 4, progressiveMode: false, ...opts });
    const b = m.joinRoom(a.room.code, { playerName: "Maya" });
    return { m, code: a.room.code, a: a.playerToken, b: b.playerToken };
  };
  const firstWord = (len: number) => [...bank.dictionary[String(len)]].find((w) => w !== "") as string;

  test("online rooms get a clock that scales with word length; solo and local don't", () => {
    const { m, code } = duo();
    const room = m.getRoom(code);
    const pub = m.toPublicState(room);
    expect(pub.turnTimer).toBe(true);
    expect(pub.clock?.turnMs).toBe(TURN_MS[4]);
    expect(pub.clock?.deadline).toBeGreaterThan(Date.now());
    expect(TURN_MS[8]).toBe(120_000);
    const solo = m.createRoom({ mode: "solo" });
    expect(m.toPublicState(solo.room).clock).toBeNull();
    const off = new GameManager(bank).createRoom({ mode: "online", turnTimer: false });
    expect(off.room.clock).toBeNull();
  });

  test("a turn that runs out passes on; two misses in a row marks a player away", () => {
    const { m, code } = duo();
    const room = m.getRoom(code);
    expect(room.currentTurnIndex).toBe(0);
    m.tickClocks(room.clock!.deadline! + 1);
    expect(room.currentTurnIndex).toBe(1);
    expect(room.clock!.lastTimeout?.name).toBe("Alok");
    m.tickClocks(room.clock!.deadline! + 1); // Maya misses
    m.tickClocks(room.clock!.deadline! + 1); // Alok misses again: away
    expect(m.toPublicState(room).clock?.away).toContain("p1");
    // Alok is skipped: it stays Maya's turn after her guess.
    expect(room.currentTurnIndex).toBe(1);
  });

  test("a guess resets the clock and clears misses", () => {
    const { m, code, a } = duo();
    const room = m.getRoom(code);
    room.clock!.misses.p1 = 1;
    const before = room.clock!.deadline!;
    m.submitGuess(code, { word: firstWord(4), playerToken: a });
    expect(room.clock!.misses.p1).toBe(0);
    expect(room.currentTurnIndex).toBe(1);
    expect(room.clock!.deadline!).toBeGreaterThanOrEqual(before);
  });

  test("pause freezes the clock for everyone and blocks guesses; resume gives the time back", () => {
    const { m, code, a, b } = duo();
    const room = m.getRoom(code);
    m.pauseGame(code, b);
    expect(room.clock!.paused?.name).toBe("Maya");
    const left = room.clock!.left!;
    expect(left).toBeGreaterThan(TURN_MS[4] - 2_000);
    // Time passing while paused changes nothing.
    m.tickClocks(Date.now() + 10 * 60_000);
    expect(room.currentTurnIndex).toBe(0);
    expect(() => m.submitGuess(code, { word: firstWord(4), playerToken: a })).toThrow("paused");
    m.resumeGame(code, a);
    expect(room.clock!.paused).toBeNull();
    expect(room.clock!.deadline! - Date.now()).toBeGreaterThan(left + RESUME_GRACE_MS - 1_000);
  });

  test("the current player dropping off pauses the game, and coming back resumes it", () => {
    const { m, code, a, b } = duo();
    const room = m.getRoom(code);
    m.setPlayerConnection(code, a, false);
    m.tickClocks(Date.now() + OFFLINE_PAUSE_MS + 100);
    expect(room.clock!.paused?.reason).toBe("offline");
    // Maya can skip Alok's turn instead of waiting.
    expect(() => m.skipTurn(code, a)).toThrow();
    m.skipTurn(code, b);
    expect(room.currentTurnIndex).toBe(1);
    expect(room.clock!.paused).toBeNull();
    // Or, had he come back, the pause lifts by itself.
    const second = duo();
    second.m.setPlayerConnection(second.code, second.a, false);
    second.m.tickClocks(Date.now() + OFFLINE_PAUSE_MS + 100);
    expect(second.m.getRoom(second.code).clock!.paused?.reason).toBe("offline");
    second.m.setPlayerConnection(second.code, second.a, true);
    expect(second.m.getRoom(second.code).clock!.paused).toBeNull();
  });

  test("when nobody plays for two rounds of turns, the room is asked: more time or reveal", () => {
    const stall = () => {
      const d = duo();
      const room = d.m.getRoom(d.code);
      for (let i = 0; i < 4 && !room.clock!.paused; i += 1) d.m.tickClocks(room.clock!.deadline! + 1);
      return { ...d, room };
    };
    // The clock stops and nothing is scheduled while the room decides.
    const one = stall();
    expect(one.room.clock!.paused?.reason).toBe("stalled");
    expect(one.room.status).toBe("playing");
    expect(one.m.nextClockEvent()).toBeNull();
    // More time: a double-length turn, nobody marked away.
    one.m.resumeGame(one.code, one.b);
    expect(one.room.clock!.paused).toBeNull();
    expect(one.room.clock!.deadline! - Date.now()).toBeGreaterThan(TURN_MS[4] * STALL_EXTRA_FACTOR);
    expect(one.m.toPublicState(one.room).clock?.away).toEqual([]);
    // Reveal: the word shows, the room stays open, and Play again starts fresh.
    const two = stall();
    two.m.giveUpRound(two.code, two.a);
    expect(two.room.status).toBe("revealed");
    expect(two.m.toPublicState(two.room).roundEndReason).toBe("timeout");
    expect(two.m.toPublicState(two.room).targetWord).toBe(two.room.targetPuzzle.word);
    two.m.startNextRound(two.code, { playerToken: two.a });
    expect(two.room.status).toBe("playing");
    expect(two.m.toPublicState(two.room).roundEndReason).toBeNull();
    expect(two.room.players.length).toBe(2);
  });

  test("no clock runs while waiting for the second player or after the round ends", () => {
    const m = new GameManager(bank);
    const a = m.createRoom({ mode: "online", maxPlayers: 2, player1Name: "Alok" });
    expect(m.toPublicState(a.room).clock).toBeNull();
    expect(m.nextClockEvent()).toBeNull();
    const b = m.joinRoom(a.room.code, { playerName: "Maya" });
    expect(m.nextClockEvent()).not.toBeNull();
    m.giveUpRound(a.room.code, b.playerToken);
    expect(m.toPublicState(a.room).clock).toBeNull();
    expect(m.nextClockEvent()).toBeNull();
  });
});

describe("Starting clue", () => {
  const bank = loadWordBank();
  const make = (opts: Record<string, unknown> = {}) => {
    const m = new GameManager(bank);
    const a = m.createRoom({ mode: "solo", wordLength: 5, progressiveMode: false, ...opts });
    return { m, room: a.room, token: a.playerToken, pub: () => m.toPublicState(a.room) };
  };

  test("gives the category on an empty board, and the hints carry on from it", () => {
    const { m, room, token, pub } = make();
    const { category, pos, word } = room.targetPuzzle;
    expect(pub().clue).toEqual({ category, pos, letter: null });
    expect(pub().guesses).toEqual([]);
    expect(pub().keyboardState).toEqual({});
    expect(pub().hintsRevealed).toBe(0);
    for (let i = 0; i < 3; i += 1) m.revealHint(room.code, token);
    const [first, clue, letter] = pub().hints;
    expect(first.text).toBe(`It starts with "${word[0]}"`);
    expect(clue.text).toBe(room.targetPuzzle.hint);
    // The last hint never repeats the first letter.
    expect(letter.letterIndex).toBeGreaterThan(0);
  });

  test("The Thread never gives its theme away", () => {
    const { m, room, token, pub } = make({ threadMode: true });
    const word = room.targetPuzzle.word;
    expect(pub().clue).toEqual({ category: null, pos: room.targetPuzzle.pos, letter: word[0] });
    for (let i = 0; i < 3; i += 1) m.revealHint(room.code, token);
    expect(pub().hints[0].text).toBe(`It ends with "${word[word.length - 1]}"`);
    expect([0, word.length - 1]).not.toContain(pub().hints[2].letterIndex);
  });

  test("the Daily Thread has none, and turning it off brings the category hint back", () => {
    const today = new Date().toISOString().slice(0, 10);
    expect(make({ dailyDate: today }).pub().clue).toBeNull();
    const { m, room, token, pub } = make();
    m.updateSettings(room.code, { playerToken: token, startClue: false });
    expect(pub().clue).toBeNull();
    m.revealHint(room.code, token);
    expect(pub().hints[0].label).toBe("Category");
    // Mid-round, switching it on waits for the next round.
    m.updateSettings(room.code, { playerToken: token, startClue: true });
    expect(pub().clue).toBeNull();
    m.giveUpRound(room.code, token);
    m.startNextRound(room.code, { playerToken: token });
    expect(pub().clue).not.toBeNull();
  });
});

describe("Stepping away", () => {
  const bank = loadWordBank();
  const duo = () => {
    const m = new GameManager(bank);
    const a = m.createRoom({ mode: "online", maxPlayers: 2, player1Name: "Alok", wordLength: 4, progressiveMode: false });
    const b = m.joinRoom(a.room.code, { playerName: "Maya" });
    return { m, room: a.room, code: a.room.code, a: a.playerToken, b: b.playerToken };
  };
  /** Pretend the player left this long ago. */
  const backdate = (room: { players: { awayTurnAt?: number }[] }, i: number, ms: number) => {
    room.players[i].awayTurnAt = Date.now() - ms;
  };

  test("counts leaving on your own turn, but not a glance or the other player's turn", () => {
    const { m, room, code, a, b } = duo();
    expect(m.setPlayerAway(code, a, true)).toBe(true);
    expect(m.setPlayerAway(code, a, true)).toBe(false);
    expect(m.toPublicState(room).players[0].awayMs).not.toBeNull();
    m.setPlayerAway(code, a, false);
    expect(m.toPublicState(room).players[0].stepAways).toBe(0);
    m.setPlayerAway(code, a, true);
    backdate(room, 0, 5_000);
    m.setPlayerAway(code, a, false);
    expect(m.toPublicState(room).players[0].stepAways).toBe(1);
    expect(m.toPublicState(room).players[0].awayMs).toBeNull();
    m.setPlayerAway(code, b, true);
    expect(room.players[1].awayTurnAt).toBeUndefined();
    m.giveUpRound(code, a);
    m.startNextRound(code, { playerToken: a });
    expect(m.toPublicState(room).players[0].stepAways).toBe(0);
  });

  test("leaving the app doesn't stop the clock, even when the connection drops", () => {
    const { m, room, code, a } = duo();
    m.setPlayerAway(code, a, true);
    m.setPlayerConnection(code, a, false);
    m.tickClocks(Date.now() + OFFLINE_PAUSE_MS + 100);
    expect(room.clock!.paused).toBeNull();
    expect(m.nextClockEvent()).toBe(room.clock!.deadline);
    m.tickClocks(room.clock!.deadline! + 1);
    expect(room.currentTurnIndex).toBe(1);
    expect(room.players[0].stepAways).toBe(1);
  });

  test("pausing first means stepping away isn't counted", () => {
    const { m, room, code, a } = duo();
    m.pauseGame(code, a);
    m.setPlayerAway(code, a, true);
    expect(room.players[0].awayTurnAt).toBeUndefined();
    m.setPlayerAway(code, a, false);
    m.resumeGame(code, a);
    expect(m.toPublicState(room).players[0].stepAways).toBe(0);
  });
});

describe("Guess dictionary", () => {
  const bank = loadWordBank();
  const accepts = (w: string) => bank.dictionary[String(w.length)].has(w.toUpperCase());
  test("takes the everyday forms of common words", () => {
    const words = `played playing walked talked jumping loved liked cities stories babies parties boxes tomatoes smallest fastest nicer hottest
      hiking jogging surfing better stopped stopping running carried studies wolves knives children colour centre realise organise favorite flavour
      spices spicy cafe fiance soiree`.split(/\s+/);
    expect(words.filter((w) => !accepts(w))).toEqual([]);
  });
  test("takes modern words, food and places", () => {
    const words = `email emails online offline website internet selfie emoji podcast hashtag wifi blog okay burger hummus samosa biryani paneer
      rupees paris india mumbai london french italian monday friday january april diwali`.split(/\s+/);
    expect(words.filter((w) => !accepts(w))).toEqual([]);
  });
  test("still refuses nonsense", () => {
    expect(["zzzz", "qwert", "asdfg", "playeds", "xkcdfg"].filter(accepts)).toEqual([]);
  });
});
