import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

export type WordLength = 4 | 5 | 6 | 7 | 8;
export type TileStatus = "correct" | "present" | "absent";
export type GameMode = "online" | "local" | "solo";
export type RoundStatus = "playing" | "won" | "revealed";

export interface PuzzleEntry {
  word: string;
  category: string;
  pos: string;
  hint: string;
}

export interface Player {
  id: string;
  token: string;
  name: string;
  index: number;
  score: number;
  roundsWon: number;
  guessesCount: number;
  connected: boolean;
}

export interface GuessEntry {
  id: string;
  word: string;
  evaluation: TileStatus[];
  playerId: string;
  playerName: string;
  playerIndex: number;
  attemptNumber: number;
  timestamp: number;
}

export interface RevealedHint {
  tier: 1 | 2 | 3;
  label: string;
  text: string;
  letterIndex?: number;
  letter?: string;
}

export interface RoundHistoryItem {
  roundNumber: number;
  wordLength: WordLength;
  targetWord: string;
  category: string;
  pos: string;
  hint: string;
  status: "won" | "revealed";
  winnerId: string | null;
  winnerName: string | null;
  attempts: number;
  hintsUsed: number;
}

// The Thread: five words climbing from 4 to 8 letters, all from one hidden
// theme. After the fifth word every player names the theme for a bonus.
export const THREAD_THEMES = [
  "Food", "Animals", "Travel", "Science", "Nature", "Home", "Tech",
  "Places", "Music", "Games", "Arts", "Weather", "Clothing",
] as const;
export const THREAD_LENGTHS: WordLength[] = [4, 5, 6, 7, 8];
export const THREAD_BONUS = 2;
export type ThreadPhase = "words" | "theme" | "done";

export interface ThreadState {
  theme: string;
  options: string[];
  words: PuzzleEntry[];
  /** Index of the word being played, 0..4. */
  step: number;
  phase: ThreadPhase;
  /** playerId → picked theme */
  picks: Record<string, string>;
  results: { status: "won" | "revealed"; winnerName: string | null }[];
}

export interface PublicThreadState {
  step: number;
  total: number;
  phase: ThreadPhase;
  lengths: WordLength[];
  /** Solved/revealed words so far (null for the ones still to come). */
  slots: ({ word: string; status: "won" | "revealed"; winnerName: string | null } | null)[];
  options: string[] | null;
  /** Who has picked (names only while picking; picks shown once done). */
  pickedBy: string[];
  picks: Record<string, string> | null;
  theme: string | null;
  bonus: number;
}

export interface Room {
  code: string;
  mode: GameMode;
  maxPlayers: number;
  wordLength: WordLength;
  progressiveMode: boolean;
  hardMode: boolean;
  roundNumber: number;
  status: RoundStatus;
  players: Player[];
  currentTurnIndex: number;
  targetPuzzle: PuzzleEntry;
  guesses: GuessEntry[];
  hintsRevealed: number;
  revealedLetterPos: { index: number; letter: string } | null;
  winnerId: string | null;
  usedWords: Set<string>;
  history: RoundHistoryItem[];
  createdAt: number;
  updatedAt: number;
  thread: ThreadState | null;
}

export interface PublicPlayer {
  id: string;
  name: string;
  index: number;
  score: number;
  roundsWon: number;
  guessesCount: number;
  connected: boolean;
}

export interface PublicRoomState {
  code: string;
  mode: GameMode;
  maxPlayers: number;
  wordLength: WordLength;
  progressiveMode: boolean;
  hardMode: boolean;
  roundNumber: number;
  status: RoundStatus;
  players: PublicPlayer[];
  currentTurnIndex: number;
  guesses: GuessEntry[];
  hintsRevealed: number;
  hints: RevealedHint[];
  winnerId: string | null;
  targetWord: string | null;
  puzzleMeta: { category: string; pos: string; hint: string } | null;
  history: RoundHistoryItem[];
  keyboardState: Record<string, TileStatus>;
  availableLengths: WordLength[];
  puzzleCounts: Record<string, number>;
  thread: PublicThreadState | null;
}

export interface WordBank {
  puzzles: Record<string, PuzzleEntry[]>;
  dictionary: Record<string, Set<string>>;
}

const VALID_LENGTHS: WordLength[] = [4, 5, 6, 7, 8];
const ROOM_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function isValidWordLength(n: unknown): n is WordLength {
  return typeof n === "number" && (VALID_LENGTHS as number[]).includes(n);
}

/**
 * Loads curated puzzles and valid guess dictionary from data/*.json.
 */
export function loadWordBank(dataDir = path.join(import.meta.dir, "..", "data")): WordBank {
  const puzzlesRaw = JSON.parse(
    fs.readFileSync(path.join(dataDir, "puzzles.json"), "utf8"),
  ) as Record<string, PuzzleEntry[]>;

  const dictRaw = JSON.parse(
    fs.readFileSync(path.join(dataDir, "dictionary.json"), "utf8"),
  ) as Record<string, string[]>;

  const dictionary: Record<string, Set<string>> = {};
  for (const len of VALID_LENGTHS) {
    const key = String(len);
    const words = new Set<string>((dictRaw[key] ?? []).map((w) => w.toUpperCase()));
    for (const p of puzzlesRaw[key] ?? []) {
      words.add(p.word.toUpperCase());
    }
    dictionary[key] = words;
  }

  return { puzzles: puzzlesRaw, dictionary };
}

/**
 * Official two-pass NYT Wordle evaluation algorithm handling duplicate letters accurately.
 */
export function evaluateGuess(guess: string, target: string): TileStatus[] {
  const upperGuess = guess.toUpperCase();
  const upperTarget = target.toUpperCase();
  const length = upperTarget.length;
  const result: TileStatus[] = new Array(length).fill("absent");
  const remainingCounts: Record<string, number> = {};

  // Pass 1: exact matches (green)
  for (let i = 0; i < length; i++) {
    const gChar = upperGuess[i];
    const tChar = upperTarget[i];
    if (gChar === tChar) {
      result[i] = "correct";
    } else {
      remainingCounts[tChar] = (remainingCounts[tChar] ?? 0) + 1;
    }
  }

  // Pass 2: partial matches (yellow) consuming remaining pool
  for (let i = 0; i < length; i++) {
    if (result[i] === "correct") continue;
    const gChar = upperGuess[i];
    const count = remainingCounts[gChar] ?? 0;
    if (count > 0) {
      result[i] = "present";
      remainingCounts[gChar] = count - 1;
    }
  }

  return result;
}

/**
 * Validates NYT Hard Mode constraints against previous guesses.
 * Returns null if valid, or a human-readable error message if violated.
 */
export function validateHardMode(guess: string, previousGuesses: GuessEntry[]): string | null {
  if (previousGuesses.length === 0) return null;
  const upperGuess = guess.toUpperCase();

  // Check exact green positions and minimum required counts for present/correct letters
  const requiredPositions = new Map<number, string>();
  const minCounts = new Map<string, number>();

  for (const prev of previousGuesses) {
    const roundLetterCounts = new Map<string, number>();
    for (let i = 0; i < prev.evaluation.length; i++) {
      const status = prev.evaluation[i];
      const ch = prev.word[i];
      if (status === "correct") {
        requiredPositions.set(i, ch);
      }
      if (status === "correct" || status === "present") {
        roundLetterCounts.set(ch, (roundLetterCounts.get(ch) ?? 0) + 1);
      }
    }
    for (const [ch, count] of roundLetterCounts.entries()) {
      minCounts.set(ch, Math.max(minCounts.get(ch) ?? 0, count));
    }
  }

  for (const [pos, letter] of requiredPositions.entries()) {
    if (upperGuess[pos] !== letter) {
      return `Hard Mode: Letter #${pos + 1} must be ${letter}`;
    }
  }

  const guessCounts = new Map<string, number>();
  for (const ch of upperGuess) {
    guessCounts.set(ch, (guessCounts.get(ch) ?? 0) + 1);
  }

  for (const [letter, needed] of minCounts.entries()) {
    if ((guessCounts.get(letter) ?? 0) < needed) {
      return needed > 1
        ? `Hard Mode: Guess must contain at least ${needed} ${letter}'s`
        : `Hard Mode: Guess must contain ${letter}`;
    }
  }

  return null;
}

/**
 * Computes aggregate keyboard letter state with priority: correct > present > absent.
 */
export function computeKeyboardState(guesses: GuessEntry[]): Record<string, TileStatus> {
  const rank: Record<TileStatus, number> = { absent: 1, present: 2, correct: 3 };
  const state: Record<string, TileStatus> = {};

  for (const guess of guesses) {
    for (let i = 0; i < guess.word.length; i++) {
      const ch = guess.word[i];
      const st = guess.evaluation[i];
      const existing = state[ch];
      if (!existing || rank[st] > rank[existing]) {
        state[ch] = st;
      }
    }
  }
  return state;
}

export class GameError extends Error {
  status: number;
  code: string;
  constructor(message: string, status = 400, code = "BAD_REQUEST") {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export class GameManager {
  readonly bank: WordBank;
  private rooms = new Map<string, Room>();

  constructor(bank: WordBank) {
    this.bank = bank;
  }

  private generateRoomCode(): string {
    for (let attempt = 0; attempt < 20; attempt++) {
      let code = "";
      for (let i = 0; i < 6; i++) {
        code += ROOM_CHARS[crypto.randomInt(0, ROOM_CHARS.length)];
      }
      if (!this.rooms.has(code)) return code;
    }
    return crypto.randomBytes(3).toString("hex").toUpperCase();
  }

  private sanitizeName(raw: string | undefined, fallback: string): string {
    const cleaned = (raw ?? "").trim().replace(/\s+/g, " ").slice(0, 20);
    return cleaned || fallback;
  }

  private pickPuzzle(length: WordLength, usedWords: Set<string>): PuzzleEntry {
    const pool = this.bank.puzzles[String(length)] ?? [];
    if (pool.length === 0) {
      throw new GameError(`No puzzles available for length ${length}`, 500, "NO_PUZZLES");
    }
    let candidates = pool.filter((p) => !usedWords.has(p.word));
    if (candidates.length === 0) {
      // If all puzzles of this length have been played in this room, allow recycling this length
      for (const p of pool) usedWords.delete(p.word);
      candidates = pool;
    }
    const chosen = candidates[crypto.randomInt(0, candidates.length)];
    usedWords.add(chosen.word);
    return chosen;
  }

  /** Themes that have an unused word at every thread length. */
  private threadThemes(usedWords: Set<string>): string[] {
    return THREAD_THEMES.filter((theme) =>
      THREAD_LENGTHS.every((L) =>
        (this.bank.puzzles[String(L)] ?? []).some((p) => p.category === theme && !usedWords.has(p.word)),
      ),
    );
  }

  private buildThread(usedWords: Set<string>): ThreadState {
    let themes = this.threadThemes(usedWords);
    if (themes.length === 0) {
      // Every theme exhausted in this room: let words come round again.
      usedWords.clear();
      themes = this.threadThemes(usedWords);
    }
    if (themes.length === 0) {
      throw new GameError("No themes available for The Thread", 500, "NO_THREADS");
    }
    const theme = themes[crypto.randomInt(0, themes.length)];
    const words = THREAD_LENGTHS.map((L) => {
      const pool = (this.bank.puzzles[String(L)] ?? []).filter((p) => p.category === theme && !usedWords.has(p.word));
      const chosen = pool[crypto.randomInt(0, pool.length)];
      usedWords.add(chosen.word);
      return chosen;
    });
    // Four choices: the real theme plus three others, shuffled.
    const decoys = THREAD_THEMES.filter((t) => t !== theme).slice();
    for (let i = decoys.length - 1; i > 0; i--) {
      const j = crypto.randomInt(0, i + 1);
      [decoys[i], decoys[j]] = [decoys[j], decoys[i]];
    }
    const options = [theme, ...decoys.slice(0, 3)];
    for (let i = options.length - 1; i > 0; i--) {
      const j = crypto.randomInt(0, i + 1);
      [options[i], options[j]] = [options[j], options[i]];
    }
    return { theme, options, words, step: 0, phase: "words", picks: {}, results: [] };
  }

  createRoom(opts: {
    mode?: GameMode;
    maxPlayers?: number;
    playerNames?: string[];
    player1Name?: string;
    player2Name?: string;
    wordLength?: number;
    progressiveMode?: boolean;
    hardMode?: boolean;
    threadMode?: boolean;
  }): { room: Room; playerToken: string; playerId: string } {
    const mode: GameMode =
      opts.mode === "local" ? "local" : opts.mode === "solo" ? "solo" : "online";
    const maxPlayers =
      mode === "solo"
        ? 1
        : Math.max(2, Math.min(8, Math.floor(Number(opts.maxPlayers) || 2)));
    const threadMode = opts.threadMode === true;
    const usedWords = new Set<string>();
    const thread = threadMode ? this.buildThread(usedWords) : null;
    // A thread always climbs 4 → 8, so length and ladder are fixed.
    const wordLength: WordLength = thread
      ? THREAD_LENGTHS[0]
      : isValidWordLength(opts.wordLength) ? opts.wordLength : 4;
    const progressiveMode = thread ? true : opts.progressiveMode !== false;
    const hardMode = Boolean(opts.hardMode);
    const code = this.generateRoomCode();
    const targetPuzzle = thread ? thread.words[0] : this.pickPuzzle(wordLength, usedWords);

    const p1Token = crypto.randomUUID();
    const providedNames = Array.isArray(opts.playerNames) ? opts.playerNames : [];
    const defaultP1Name = mode === "solo" ? "You" : "Player 1";
    const p1NameRaw = providedNames[0] ?? opts.player1Name;
    const p1: Player = {
      id: "p1",
      token: p1Token,
      name: this.sanitizeName(p1NameRaw, defaultP1Name),
      index: 0,
      score: 0,
      roundsWon: 0,
      guessesCount: 0,
      connected: true,
    };

    const players: Player[] = [p1];
    if (mode === "local") {
      for (let i = 1; i < maxPlayers; i++) {
        const rawName = i === 1 ? (providedNames[1] ?? opts.player2Name) : providedNames[i];
        players.push({
          id: `p${i + 1}`,
          token: p1Token, // Local mode shares the same browser session token
          name: this.sanitizeName(rawName, `Player ${i + 1}`),
          index: i,
          score: 0,
          roundsWon: 0,
          guessesCount: 0,
          connected: true,
        });
      }
    }

    const now = Date.now();
    const room: Room = {
      code,
      mode,
      maxPlayers,
      wordLength,
      progressiveMode,
      hardMode,
      roundNumber: 1,
      status: "playing",
      players,
      currentTurnIndex: 0,
      targetPuzzle,
      guesses: [],
      hintsRevealed: 0,
      revealedLetterPos: null,
      winnerId: null,
      usedWords,
      history: [],
      createdAt: now,
      updatedAt: now,
      thread,
    };

    this.rooms.set(code, room);
    return { room, playerToken: p1Token, playerId: p1.id };
  }

  getRoom(code: string): Room {
    const normalized = code.trim().toUpperCase();
    const room = this.rooms.get(normalized);
    if (!room) {
      throw new GameError(`Room "${normalized}" not found`, 404, "ROOM_NOT_FOUND");
    }
    return room;
  }

  joinRoom(
    code: string,
    opts: { playerName?: string; playerToken?: string },
  ): { room: Room; playerToken: string; playerId: string } {
    const room = this.getRoom(code);

    // Check if returning with an existing player token
    if (opts.playerToken) {
      const existing = room.players.find((p) => p.token === opts.playerToken);
      if (existing) {
        existing.connected = true;
        if (opts.playerName && opts.playerName.trim()) {
          existing.name = this.sanitizeName(opts.playerName, existing.name);
        }
        room.updatedAt = Date.now();
        return { room, playerToken: existing.token, playerId: existing.id };
      }
    }

    if (room.mode === "local" || room.mode === "solo") {
      throw new GameError(
        room.mode === "solo" ? "This is a solo game" : "This is a local Pass & Play game",
        400,
        "LOCAL_ROOM",
      );
    }

    if (room.players.length >= room.maxPlayers) {
      throw new GameError(
        `This room already has all ${room.maxPlayers} players`,
        409,
        "ROOM_FULL",
      );
    }

    const nextIndex = room.players.length;
    const newToken = crypto.randomUUID();
    const newPlayer: Player = {
      id: `p${nextIndex + 1}`,
      token: newToken,
      name: this.sanitizeName(opts.playerName, `Player ${nextIndex + 1}`),
      index: nextIndex,
      score: 0,
      roundsWon: 0,
      guessesCount: 0,
      connected: true,
    };
    room.players.push(newPlayer);
    // If P1 already submitted guesses while waiting, hand the next turn to P2 immediately
    if (
      room.status === "playing" &&
      room.guesses.length > 0 &&
      room.currentTurnIndex === 0 &&
      room.players.length === 2
    ) {
      room.currentTurnIndex = 1;
    }
    room.updatedAt = Date.now();
    return { room, playerToken: newToken, playerId: newPlayer.id };
  }

  renamePlayer(code: string, playerToken: string, newName: string, playerId?: string): Room {
    const room = this.getRoom(code);
    const player = this.resolveActor(room, playerToken, playerId);
    player.name = this.sanitizeName(newName, player.name);
    room.updatedAt = Date.now();
    return room;
  }

  private resolveActor(room: Room, playerToken?: string, playerId?: string): Player {
    if (room.mode === "local") {
      if (playerId) {
        const byId = room.players.find((p) => p.id === playerId);
        if (byId) return byId;
      }
      return room.players[room.currentTurnIndex];
    }

    if (!playerToken) {
      throw new GameError("Missing player token", 401, "UNAUTHORIZED");
    }
    const actor = room.players.find((p) => p.token === playerToken);
    if (!actor) {
      throw new GameError("You are not a player in this room", 403, "FORBIDDEN");
    }
    return actor;
  }

  submitGuess(
    code: string,
    opts: { word: string; playerToken?: string },
  ): { room: Room; guess: GuessEntry } {
    const room = this.getRoom(code);
    if (room.status !== "playing") {
      throw new GameError("This round has already finished. Start the next round!", 400, "ROUND_OVER");
    }

    const activePlayer = room.players[room.currentTurnIndex];
    if (!activePlayer) {
      throw new GameError(
        "Waiting for Player 2 to join via your share link before taking Turn 2!",
        409,
        "WAITING_FOR_PLAYER_2",
      );
    }

    const actor = this.resolveActor(room, opts.playerToken, activePlayer.id);
    if (room.mode === "online" && actor.index !== room.currentTurnIndex) {
      throw new GameError(
        `It is ${activePlayer.name}'s turn right now`,
        409,
        "NOT_YOUR_TURN",
      );
    }

    const guessWord = (opts.word ?? "").trim().toUpperCase();
    if (guessWord.length !== room.wordLength || !/^[A-Z]+$/.test(guessWord)) {
      throw new GameError(
        `Enter a ${room.wordLength}-letter word`,
        400,
        "INVALID_LENGTH",
      );
    }

    const validSet = this.bank.dictionary[String(room.wordLength)];
    if (!validSet || !validSet.has(guessWord)) {
      throw new GameError("Not in word list", 400, "NOT_IN_WORD_LIST");
    }

    if (room.hardMode) {
      const hardErr = validateHardMode(guessWord, room.guesses);
      if (hardErr) {
        throw new GameError(hardErr, 400, "HARD_MODE_VIOLATION");
      }
    }

    const evaluation = evaluateGuess(guessWord, room.targetPuzzle.word);
    const guess: GuessEntry = {
      id: crypto.randomUUID(),
      word: guessWord,
      evaluation,
      playerId: activePlayer.id,
      playerName: activePlayer.name,
      playerIndex: activePlayer.index,
      attemptNumber: room.guesses.length + 1,
      timestamp: Date.now(),
    };

    room.guesses.push(guess);
    activePlayer.guessesCount += 1;

    const isWin = evaluation.every((s) => s === "correct");
    if (isWin) {
      room.status = "won";
      room.winnerId = activePlayer.id;
      activePlayer.score += 1;
      activePlayer.roundsWon += 1;
      this.recordRoundHistory(room, "won", activePlayer);
    } else {
      room.currentTurnIndex = (room.currentTurnIndex + 1) % room.players.length;
    }

    room.updatedAt = Date.now();
    return { room, guess };
  }

  revealHint(code: string, playerToken?: string): Room {
    const room = this.getRoom(code);
    this.resolveActor(room, playerToken);
    if (room.status !== "playing") {
      throw new GameError("Round already finished", 400, "ROUND_OVER");
    }
    if (room.hintsRevealed >= 3) {
      throw new GameError("All 3 hints are already revealed for this word", 400, "MAX_HINTS");
    }

    room.hintsRevealed += 1;
    if (room.hintsRevealed === 3 && !room.revealedLetterPos) {
      room.revealedLetterPos = this.pickUnrevealedLetter(room);
    }
    room.updatedAt = Date.now();
    return room;
  }

  private pickUnrevealedLetter(room: Room): { index: number; letter: string } {
    const target = room.targetPuzzle.word;
    const solvedIndices = new Set<number>();
    for (const g of room.guesses) {
      g.evaluation.forEach((st, idx) => {
        if (st === "correct") solvedIndices.add(idx);
      });
    }
    const candidates: number[] = [];
    for (let i = 0; i < target.length; i++) {
      if (!solvedIndices.has(i)) candidates.push(i);
    }
    const pool = candidates.length > 0 ? candidates : Array.from({ length: target.length }, (_, i) => i);
    const chosenIndex = pool[crypto.randomInt(0, pool.length)];
    return { index: chosenIndex, letter: target[chosenIndex] };
  }

  giveUpRound(code: string, playerToken?: string): Room {
    const room = this.getRoom(code);
    this.resolveActor(room, playerToken);
    if (room.status !== "playing") {
      throw new GameError("Round already finished", 400, "ROUND_OVER");
    }
    room.status = "revealed";
    room.winnerId = null;
    this.recordRoundHistory(room, "revealed", null);
    room.updatedAt = Date.now();
    return room;
  }

  updateSettings(
    code: string,
    opts: {
      playerToken?: string;
      wordLength?: number;
      progressiveMode?: boolean;
      hardMode?: boolean;
    },
  ): Room {
    const room = this.getRoom(code);
    this.resolveActor(room, opts.playerToken);

    if (typeof opts.progressiveMode === "boolean") {
      room.progressiveMode = opts.progressiveMode;
    }
    if (typeof opts.hardMode === "boolean") {
      if (room.guesses.length > 0 && opts.hardMode && !room.hardMode) {
        throw new GameError("Hard Mode can only be enabled before guesses are made", 400, "ROUND_IN_PROGRESS");
      }
      room.hardMode = opts.hardMode;
    }
    if (opts.wordLength !== undefined && room.thread && opts.wordLength !== room.wordLength) {
      throw new GameError("The Thread sets each word's length", 400, "THREAD_LENGTH_LOCKED");
    }
    if (opts.wordLength !== undefined) {
      if (!isValidWordLength(opts.wordLength)) {
        throw new GameError("Word length must be between 4 and 8", 400, "INVALID_LENGTH");
      }
      if (room.guesses.length > 0 && room.status === "playing") {
        throw new GameError(
          "Finish or skip the current word before changing word length",
          400,
          "ROUND_IN_PROGRESS",
        );
      }
      if (room.status === "playing" && room.guesses.length === 0 && opts.wordLength !== room.wordLength) {
        room.wordLength = opts.wordLength;
        room.targetPuzzle = this.pickPuzzle(opts.wordLength, room.usedWords);
        room.hintsRevealed = 0;
        room.revealedLetterPos = null;
      }
    }

    room.updatedAt = Date.now();
    return room;
  }

  startNextRound(
    code: string,
    opts: { playerToken?: string; wordLength?: number },
  ): Room {
    const room = this.getRoom(code);
    this.resolveActor(room, opts.playerToken);
    if (room.status === "playing") {
      throw new GameError("Finish or reveal the current word first", 400, "ROUND_IN_PROGRESS");
    }

    if (room.thread) {
      const t = room.thread;
      if (t.phase === "theme") {
        throw new GameError("Name the thread's theme first", 400, "THREAD_THEME_PENDING");
      }
      if (t.phase === "done") {
        // Start a fresh thread back at four letters.
        room.thread = this.buildThread(room.usedWords);
      } else {
        t.step += 1;
      }
      const step = room.thread.step;
      room.roundNumber += 1;
      room.wordLength = THREAD_LENGTHS[step];
      room.status = "playing";
      room.guesses = [];
      room.hintsRevealed = 0;
      room.revealedLetterPos = null;
      room.winnerId = null;
      room.targetPuzzle = room.thread.words[step];
      room.currentTurnIndex = (room.roundNumber - 1) % room.players.length;
      room.updatedAt = Date.now();
      return room;
    }

    let nextLength: WordLength = room.wordLength;
    if (opts.wordLength !== undefined) {
      if (!isValidWordLength(opts.wordLength)) {
        throw new GameError("Word length must be between 4 and 8", 400, "INVALID_LENGTH");
      }
      nextLength = opts.wordLength;
    } else if (room.progressiveMode) {
      nextLength = Math.min(8, room.wordLength + 1) as WordLength;
    }

    room.roundNumber += 1;
    room.wordLength = nextLength;
    room.status = "playing";
    room.guesses = [];
    room.hintsRevealed = 0;
    room.revealedLetterPos = null;
    room.winnerId = null;
    room.targetPuzzle = this.pickPuzzle(nextLength, room.usedWords);

    // Rotate starting player fairly across rounds
    room.currentTurnIndex = (room.roundNumber - 1) % room.players.length;

    room.updatedAt = Date.now();
    return room;
  }

  /** Drop rooms nobody has touched for `maxIdleMs` and that have no live players. */
  sweepStaleRooms(maxIdleMs: number, now = Date.now()): number {
    let removed = 0;
    for (const [code, room] of this.rooms) {
      const anyoneHere = room.players.some((p) => p.connected) && room.mode === "online";
      if (!anyoneHere && now - room.updatedAt > maxIdleMs) {
        this.rooms.delete(code);
        removed += 1;
      }
    }
    return removed;
  }

  get roomCount(): number {
    return this.rooms.size;
  }

  setPlayerConnection(code: string, playerToken: string, connected: boolean): Room | null {
    const room = this.rooms.get(code.toUpperCase());
    if (!room) return null;
    const player = room.players.find((p) => p.token === playerToken);
    if (!player) return null;
    player.connected = connected;
    room.updatedAt = Date.now();
    return room;
  }

  private advanceThread(room: Room, status: "won" | "revealed", winner: Player | null) {
    const t = room.thread;
    if (!t || t.phase !== "words") return;
    t.results[t.step] = { status, winnerName: winner?.name ?? null };
    if (t.step >= THREAD_LENGTHS.length - 1) {
      t.phase = "theme";
      t.picks = {};
    }
  }

  /** A player names the thread's theme. When everyone has, the bonus is scored. */
  submitThemePick(code: string, opts: { theme: string; playerToken?: string; playerId?: string }): Room {
    const room = this.getRoom(code);
    const t = room.thread;
    if (!t || t.phase !== "theme") {
      throw new GameError("There's no theme to name right now", 400, "NO_THEME_ROUND");
    }
    const theme = String(opts.theme ?? "");
    if (!t.options.includes(theme)) {
      throw new GameError("Pick one of the listed themes", 400, "INVALID_THEME");
    }
    let actor: Player;
    if (room.mode === "local") {
      // One shared screen: pick on behalf of a named player who hasn't picked yet.
      const byId = room.players.find((p) => p.id === opts.playerId);
      actor = byId ?? room.players.find((p) => !t.picks[p.id]) ?? room.players[0];
    } else {
      actor = this.resolveActor(room, opts.playerToken);
    }
    if (t.picks[actor.id]) {
      throw new GameError("You've already named the theme", 400, "ALREADY_PICKED");
    }
    t.picks[actor.id] = theme;

    // Everyone present has picked → score it.
    const voters = room.players.filter((p) => room.mode !== "online" || p.connected || t.picks[p.id]);
    if (voters.every((p) => t.picks[p.id])) {
      for (const p of room.players) {
        if (t.picks[p.id] === t.theme) p.score += THREAD_BONUS;
      }
      t.phase = "done";
    }
    room.updatedAt = Date.now();
    return room;
  }

  private recordRoundHistory(room: Room, status: "won" | "revealed", winner: Player | null) {
    this.advanceThread(room, status, winner);
    room.history.push({
      roundNumber: room.roundNumber,
      wordLength: room.wordLength,
      targetWord: room.targetPuzzle.word,
      category: room.targetPuzzle.category,
      pos: room.targetPuzzle.pos,
      hint: room.targetPuzzle.hint,
      status,
      winnerId: winner?.id ?? null,
      winnerName: winner?.name ?? null,
      attempts: room.guesses.length,
      hintsUsed: room.hintsRevealed,
    });
  }

  private buildRevealedHints(room: Room): RevealedHint[] {
    const hints: RevealedHint[] = [];
    if (room.hintsRevealed >= 1) {
      hints.push(
        room.thread
          ? {
              tier: 1,
              label: "Word type",
              text: `${room.targetPuzzle.pos} · starts with "${room.targetPuzzle.word[0]}"`,
            }
          : {
              tier: 1,
              label: "Category",
              text: `${room.targetPuzzle.category} · ${room.targetPuzzle.pos}`,
            },
      );
    }
    if (room.hintsRevealed >= 2) {
      hints.push({
        tier: 2,
        label: "Word Clue",
        text: room.targetPuzzle.hint,
      });
    }
    if (room.hintsRevealed >= 3 && room.revealedLetterPos) {
      hints.push({
        tier: 3,
        label: "Letter Reveal",
        text: `Letter #${room.revealedLetterPos.index + 1} is "${room.revealedLetterPos.letter}"`,
        letterIndex: room.revealedLetterPos.index,
        letter: room.revealedLetterPos.letter,
      });
    }
    return hints;
  }

  toPublicState(room: Room): PublicRoomState {
    const roundFinished = room.status !== "playing";
    const puzzleCounts: Record<string, number> = {};
    for (const len of VALID_LENGTHS) {
      puzzleCounts[String(len)] = this.bank.puzzles[String(len)]?.length ?? 0;
    }

    // While a thread is in play its words' category IS the answer to the
    // theme round, so it's kept off the wire until the theme is revealed.
    const t = room.thread;
    const hideThreadCategory = Boolean(t && t.phase !== "done");
    const threadStartRound = t ? room.roundNumber - t.step : Infinity;
    const history = hideThreadCategory
      ? room.history.map((h) => (h.roundNumber >= threadStartRound ? { ...h, category: "" } : h))
      : room.history;

    return {
      code: room.code,
      mode: room.mode,
      maxPlayers: room.maxPlayers,
      wordLength: room.wordLength,
      progressiveMode: room.progressiveMode,
      hardMode: room.hardMode,
      roundNumber: room.roundNumber,
      status: room.status,
      players: room.players.map((p) => ({
        id: p.id,
        name: p.name,
        index: p.index,
        score: p.score,
        roundsWon: p.roundsWon,
        guessesCount: p.guessesCount,
        connected: p.connected,
      })),
      currentTurnIndex: room.currentTurnIndex,
      guesses: room.guesses,
      hintsRevealed: room.hintsRevealed,
      hints: this.buildRevealedHints(room),
      winnerId: room.winnerId,
      targetWord: roundFinished ? room.targetPuzzle.word : null,
      puzzleMeta: roundFinished
        ? {
            category: hideThreadCategory ? "" : room.targetPuzzle.category,
            pos: room.targetPuzzle.pos,
            hint: room.targetPuzzle.hint,
          }
        : null,
      history,
      keyboardState: computeKeyboardState(room.guesses),
      availableLengths: VALID_LENGTHS,
      puzzleCounts,
      thread: this.publicThread(room),
    };
  }

  private publicThread(room: Room): PublicThreadState | null {
    const t = room.thread;
    if (!t) return null;
    const done = t.phase === "done";
    return {
      step: t.step,
      total: THREAD_LENGTHS.length,
      phase: t.phase,
      lengths: THREAD_LENGTHS,
      slots: THREAD_LENGTHS.map((_, i) =>
        t.results[i] ? { word: t.words[i].word, ...t.results[i] } : null,
      ),
      options: t.phase === "words" ? null : t.options,
      pickedBy: room.players.filter((p) => t.picks[p.id]).map((p) => p.id),
      picks: done ? t.picks : null,
      theme: done ? t.theme : null,
      bonus: THREAD_BONUS,
    };
  }
}
