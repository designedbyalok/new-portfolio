// Runs on Bun and on Cloudflare Workers: only web-standard APIs here (no
// node:fs or node:crypto). The word bank is loaded by the host and passed in.

/** Unbiased random integer in [min, max), from the Web Crypto API. */
function randomInt(min: number, max: number): number {
  const range = max - min;
  if (range <= 0) return min;
  const buf = new Uint32Array(1);
  const limit = Math.floor(0x100000000 / range) * range;
  let x: number;
  do {
    crypto.getRandomValues(buf);
    x = buf[0];
  } while (x >= limit);
  return min + (x % range);
}

function randomHex(bytes: number): string {
  const buf = new Uint8Array(bytes);
  crypto.getRandomValues(buf);
  return [...buf].map((b) => b.toString(16).padStart(2, "0")).join("");
}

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
  /** When this player's last connection dropped (for the offline pause). */
  offlineAt?: number;
  /** Since when this player's game has been off screen (another tab or app). */
  hiddenAt?: number;
  /** Set while they're away on their own turn. */
  awayTurnAt?: number;
  /** Times they stepped away on their own turn this round. */
  stepAways?: number;
}

/** Being off screen for less than this isn't worth mentioning. */
export const AWAY_NOTICE_MS = 3_000;

/** Where to start: shown for free at the top of each round. */
export interface StartClue {
  /** What the word is about. Null in The Thread, where that's the secret. */
  category: string | null;
  pos: string;
  /** The first letter, given in The Thread in place of the category. */
  letter: string | null;
}

// ---------- Turn clock (online games) ----------
/** Time per turn by word length: longer words get longer to think. */
export const TURN_MS: Record<number, number> = { 4: 60_000, 5: 75_000, 6: 90_000, 7: 105_000, 8: 120_000 };
/** Missed turns in a row before a player is marked away and skipped. */
export const AWAY_AFTER_MISSES = 2;
/** How long the current player can be disconnected before the game pauses itself. */
export const OFFLINE_PAUSE_MS = 8_000;
/** The 3-2-1 after a resume, added back to the turn. */
export const RESUME_GRACE_MS = 3_000;
/** "More time" after everyone ran out: the next turn is this many times longer. */
export const STALL_EXTRA_FACTOR = 2;

export interface ClockState {
  /** When the current turn runs out; null while paused or not running. */
  deadline: number | null;
  /** Time left on the turn while paused. */
  left: number | null;
  paused: { reason: "pause" | "offline" | "stalled"; playerId: string; name: string; at: number } | null;
  /** Missed turns in a row, per player id. */
  misses: Record<string, number>;
  lastTimeout: { playerId: string; name: string; at: number } | null;
}

export interface PublicClockState {
  turnMs: number;
  deadline: number | null;
  left: number | null;
  paused: { reason: "pause" | "offline" | "stalled"; playerId: string; name: string } | null;
  away: string[];
  lastTimeout: { playerId: string; name: string; at: number } | null;
  serverNow: number;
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

// Daily Thread: one thread per calendar day, identical for everyone, built
// from a seed made of the date. Numbered from launch day.
export const DAILY_EPOCH = "2026-12-14";
const DAY_MS = 24 * 60 * 60 * 1000;

/** Deterministic integer picker from a string seed (FNV-1a → mulberry32). */
export function seededPicker(seed: string): (n: number) => number {
  let h = 0x811c9dc5;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  let a = h >>> 0;
  return (n: number) => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    const r = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    return Math.floor(r * n);
  };
}

/** Valid daily date: YYYY-MM-DD, from launch day, and no more than a day from today (time zones). */
export function dailyNumber(date: string, now = Date.now()): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const t = Date.parse(`${date}T00:00:00Z`);
  if (Number.isNaN(t)) return null;
  const today = Date.parse(new Date(now).toISOString().slice(0, 10) + "T00:00:00Z");
  if (Math.abs(t - today) > DAY_MS) return null;
  const n = Math.round((t - Date.parse(`${DAILY_EPOCH}T00:00:00Z`)) / DAY_MS) + 1;
  return n >= 1 ? n : null;
}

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

// The Insider: in online groups one player secretly knows the word and tries
// to steer the others wrong. After the round everyone votes on who it was.
export const INSIDER_GUESS_LIMIT = 8;
export const INSIDER_MIN_PLAYERS = 3;
export const INSIDER_POINTS = { catch: 1, escape: 3, unsolved: 2 } as const;
export type InsiderPhase = "words" | "vote" | "done";

export interface InsiderState {
  insiderId: string;
  phase: InsiderPhase;
  /** voterId → accused playerId */
  votes: Record<string, string>;
  limit: number;
  outcome: { caught: boolean; solved: boolean; tally: Record<string, number> } | null;
  /** Previous Insider, so the role moves round to round. */
  lastInsiderId: string | null;
}

export interface PublicInsiderState {
  phase: InsiderPhase;
  limit: number;
  /** True only on the Insider's own screen. */
  youAreInsider: boolean;
  /** The secret word: sent only to the Insider, only while words are in play. */
  word: string | null;
  votedBy: string[];
  /** Revealed once everyone has voted. */
  insiderId: string | null;
  votes: Record<string, string> | null;
  outcome: InsiderState["outcome"];
  points: typeof INSIDER_POINTS;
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
  /** Set while the room is playing that day's Daily Thread. */
  daily: { date: string; number: number } | null;
  insider: InsiderState | null;
  /** Set when the room asked for The Insider; it starts once enough players join. */
  insiderMode: boolean;
  /** The turn clock; null when the room plays without one. */
  clock?: ClockState | null;
  /** Why the last round ended, when it wasn't a solve or a give-up. */
  roundEndReason?: "timeout" | null;
  /** Rounds start with a free clue (never in the Daily Thread). */
  startClue?: boolean;
  /** Whether this round has one, which also decides what the first hint gives. */
  clueShown?: boolean;
}

export interface PublicPlayer {
  id: string;
  name: string;
  index: number;
  score: number;
  roundsWon: number;
  guessesCount: number;
  connected: boolean;
  /** How long their game has been off screen, or null while they're here. */
  awayMs: number | null;
  stepAways: number;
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
  daily: { date: string; number: number } | null;
  clock: PublicClockState | null;
  /** Whether the room plays with a turn clock (it only runs once two have joined). */
  turnTimer: boolean;
  /** "timeout" when everyone ran out of turns and the word was revealed. */
  roundEndReason: "timeout" | null;
  insider: PublicInsiderState | null;
  insiderMode: boolean;
  startClue: boolean;
  clue: StartClue | null;
}

export interface WordBank {
  puzzles: Record<string, PuzzleEntry[]>;
  dictionary: Record<string, Set<string>>;
}

const VALID_LENGTHS: WordLength[] = [4, 5, 6, 7, 8];
const ROOM_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function emptyClock(): ClockState {
  return { deadline: null, left: null, paused: null, misses: {}, lastTimeout: null };
}

export function isValidWordLength(n: unknown): n is WordLength {
  return typeof n === "number" && (VALID_LENGTHS as number[]).includes(n);
}

/**
 * Builds the word bank from the contents of data/puzzles.json and
 * data/dictionary.json (read from disk on Bun, bundled on Cloudflare).
 */
export function buildWordBank(
  puzzlesRaw: Record<string, PuzzleEntry[]>,
  dictRaw: Record<string, string[]>,
): WordBank {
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
        code += ROOM_CHARS[randomInt(0, ROOM_CHARS.length)];
      }
      if (!this.rooms.has(code)) return code;
    }
    return randomHex(3).toUpperCase();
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
    const chosen = candidates[randomInt(0, candidates.length)];
    usedWords.add(chosen.word);
    return chosen;
  }

  /** Themes that have an unused word at every thread length. */
  /** Today's shared thread: same words, theme and choices for everyone on this date. */
  buildDailyThread(date: string): ThreadState {
    return this.buildThread(new Set<string>(), seededPicker(`guesswork-daily-${date}`));
  }

  private threadThemes(usedWords: Set<string>): string[] {
    return THREAD_THEMES.filter((theme) =>
      THREAD_LENGTHS.every((L) =>
        (this.bank.puzzles[String(L)] ?? []).some((p) => p.category === theme && !usedWords.has(p.word)),
      ),
    );
  }

  private buildThread(
    usedWords: Set<string>,
    pick: (n: number) => number = (n) => randomInt(0, n),
  ): ThreadState {
    let themes = this.threadThemes(usedWords);
    if (themes.length === 0) {
      // Every theme exhausted in this room: let words come round again.
      usedWords.clear();
      themes = this.threadThemes(usedWords);
    }
    if (themes.length === 0) {
      throw new GameError("No themes available for The Thread", 500, "NO_THREADS");
    }
    const theme = themes[pick(themes.length)];
    const words = THREAD_LENGTHS.map((L) => {
      const pool = (this.bank.puzzles[String(L)] ?? []).filter((p) => p.category === theme && !usedWords.has(p.word));
      const chosen = pool[pick(pool.length)];
      usedWords.add(chosen.word);
      return chosen;
    });
    // Four choices: the real theme plus three others, shuffled.
    const decoys = THREAD_THEMES.filter((t) => t !== theme).slice();
    for (let i = decoys.length - 1; i > 0; i--) {
      const j = pick(i + 1);
      [decoys[i], decoys[j]] = [decoys[j], decoys[i]];
    }
    const options = [theme, ...decoys.slice(0, 3)];
    for (let i = options.length - 1; i > 0; i--) {
      const j = pick(i + 1);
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
    insiderMode?: boolean;
    /** The player's local date (YYYY-MM-DD) to play that day's Daily Thread, solo only. */
    dailyDate?: string;
    /** Online rooms only: a clock on each turn (on unless turned off). */
    turnTimer?: boolean;
    /** Start each round with a free clue (on unless turned off). */
    startClue?: boolean;
  }): { room: Room; playerToken: string; playerId: string } {
    const mode: GameMode =
      opts.mode === "local" ? "local" : opts.mode === "solo" ? "solo" : "online";
    const maxPlayers =
      mode === "solo"
        ? 1
        : Math.max(2, Math.min(8, Math.floor(Number(opts.maxPlayers) || 2)));
    // The Insider needs a secret per player, so it's online-only, for groups.
    const insiderMode =
      opts.insiderMode === true && opts.mode !== "local" && opts.mode !== "solo" &&
      Math.floor(Number(opts.maxPlayers) || 2) >= INSIDER_MIN_PLAYERS;
    // One special mode at a time.
    let daily: Room["daily"] = null;
    if (opts.dailyDate !== undefined) {
      const number = opts.mode === "solo" ? dailyNumber(String(opts.dailyDate)) : null;
      if (number === null) {
        throw new GameError("That Daily Thread isn't available", 400, "DAILY_UNAVAILABLE");
      }
      daily = { date: String(opts.dailyDate), number };
    }
    const threadMode = (opts.threadMode === true || daily !== null) && !insiderMode;
    const usedWords = new Set<string>();
    let thread: ThreadState | null = null;
    if (daily) {
      thread = this.buildDailyThread(daily.date);
      for (const w of thread.words) usedWords.add(w.word);
    } else if (threadMode) {
      thread = this.buildThread(usedWords);
    }
    // A thread always climbs 4 → 8, so length and ladder are fixed.
    const wordLength: WordLength = thread
      ? THREAD_LENGTHS[0]
      : isValidWordLength(opts.wordLength) ? opts.wordLength : 5;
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
      daily,
      insider: null,
      insiderMode,
      clock: mode === "online" && opts.turnTimer !== false ? emptyClock() : null,
      startClue: opts.startClue !== false,
      clueShown: opts.startClue !== false && !daily,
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

  /** Start The Insider for a room that was waiting on players (called after a join). */
  maybeStartInsider(code: string) {
    const room = this.getRoom(code);
    if (
      room.insiderMode && !room.insider && room.status === "playing" &&
      room.guesses.length === 0 && room.players.length >= room.maxPlayers
    ) {
      this.assignInsider(room);
      this.syncClock(room, true);
    }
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
        existing.offlineAt = undefined;
        if (opts.playerName && opts.playerName.trim()) {
          existing.name = this.sanitizeName(opts.playerName, existing.name);
        }
        this.welcomeBack(room, existing);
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
    this.syncClock(room, true);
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

    if (room.insiderMode && !room.insider) {
      throw new GameError("Waiting for everyone to join before the Insider is chosen", 409, "INSIDER_WAITING");
    }

    if (room.clock?.paused) {
      throw new GameError(`The game is paused. Resume to keep playing`, 409, "PAUSED");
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

    if (room.insider && room.insider.phase === "words" && actor.id === room.insider.insiderId && guessWord === room.targetPuzzle.word) {
      throw new GameError("You're the Insider: you can't play the word itself", 400, "INSIDER_CANT_SOLVE");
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
    if (room.clock) room.clock.misses[activePlayer.id] = 0;
    // Playing a word is proof they're here, whatever their browser last said.
    this.setHidden(room, activePlayer, false);

    const isWin = evaluation.every((s) => s === "correct");
    if (isWin) {
      room.status = "won";
      room.winnerId = activePlayer.id;
      activePlayer.score += 1;
      activePlayer.roundsWon += 1;
      this.recordRoundHistory(room, "won", activePlayer);
    } else if (room.insider && room.insider.phase === "words" && room.guesses.length >= room.insider.limit) {
      // Out of guesses: the round ends unsolved, and it's time to vote.
      room.status = "revealed";
      room.winnerId = null;
      this.recordRoundHistory(room, "revealed", null);
    } else {
      room.currentTurnIndex = this.nextTurnIndex(room);
    }
    this.syncClock(room, true);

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
    // Letters already given away by the starting clue and first hint don't
    // count as a new one.
    if (room.clueShown) {
      solvedIndices.add(0);
      if (room.thread) solvedIndices.add(target.length - 1);
    }
    const candidates: number[] = [];
    for (let i = 0; i < target.length; i++) {
      if (!solvedIndices.has(i)) candidates.push(i);
    }
    const pool = candidates.length > 0 ? candidates : Array.from({ length: target.length }, (_, i) => i);
    const chosenIndex = pool[randomInt(0, pool.length)];
    return { index: chosenIndex, letter: target[chosenIndex] };
  }

  giveUpRound(code: string, playerToken?: string): Room {
    const room = this.getRoom(code);
    this.resolveActor(room, playerToken);
    if (room.status !== "playing") {
      throw new GameError("Round already finished", 400, "ROUND_OVER");
    }
    if (room.clock?.paused?.reason === "stalled") {
      room.roundEndReason = "timeout";
      room.clock.misses = {};
    }
    room.status = "revealed";
    room.winnerId = null;
    this.recordRoundHistory(room, "revealed", null);
    this.syncClock(room);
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
      turnTimer?: boolean;
      startClue?: boolean;
    },
  ): Room {
    const room = this.getRoom(code);
    this.resolveActor(room, opts.playerToken);

    if (typeof opts.turnTimer === "boolean" && room.mode === "online") {
      room.clock = opts.turnTimer ? (room.clock ?? emptyClock()) : null;
      this.syncClock(room, true);
    }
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
    if (typeof opts.startClue === "boolean") {
      room.startClue = opts.startClue;
      // Once a guess or hint is in, the change waits for the next round.
      if (room.status === "playing" && room.guesses.length === 0 && room.hintsRevealed === 0) {
        room.clueShown = opts.startClue && !room.daily;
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

    if (room.insider && room.insider.phase === "vote") {
      throw new GameError("Vote for the Insider first", 400, "INSIDER_VOTE_PENDING");
    }

    room.roundEndReason = null;
    if (room.thread) {
      const t = room.thread;
      if (t.phase === "theme") {
        throw new GameError("Name the thread's theme first", 400, "THREAD_THEME_PENDING");
      }
      if (t.phase === "done") {
        // Start a fresh thread back at four letters (the daily is one per day).
        room.daily = null;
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
      this.beginRound(room);
      this.syncClock(room, true);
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
    if (room.insiderMode) {
      if (room.insider) room.insider.lastInsiderId = room.insider.insiderId;
      this.assignInsider(room);
    }

    // Rotate starting player fairly across rounds
    room.currentTurnIndex = (room.roundNumber - 1) % room.players.length;
    this.beginRound(room);
    this.syncClock(room, true);

    room.updatedAt = Date.now();
    return room;
  }

  private beginRound(room: Room) {
    room.clueShown = room.startClue !== false && !room.daily;
    for (const p of room.players) {
      p.stepAways = 0;
      p.awayTurnAt = undefined;
    }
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

  /** One room as plain data (for saving), or null if it no longer exists. */
  exportRoom(code: string): unknown | null {
    const room = this.rooms.get(code);
    return room ? { ...room, usedWords: [...room.usedWords] } : null;
  }

  /** Codes of every room in memory. */
  roomCodes(): string[] {
    return [...this.rooms.keys()];
  }

  /** Every room as plain data, for saving to disk across restarts. */
  exportRooms(): unknown[] {
    return [...this.rooms.values()].map((room) => ({ ...room, usedWords: [...room.usedWords] }));
  }

  /** Restore rooms saved by exportRooms. Players reconnect as they return. */
  importRooms(list: unknown): number {
    if (!Array.isArray(list)) return 0;
    let n = 0;
    for (const raw of list) {
      const room = raw as Room & { usedWords: string[] };
      if (!room || typeof room.code !== "string" || this.rooms.has(room.code)) continue;
      room.usedWords = new Set(Array.isArray(room.usedWords) ? room.usedWords : []);
      for (const p of room.players ?? []) p.connected = false;
      this.rooms.set(room.code, room as Room);
      n += 1;
    }
    return n;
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
    if (connected) {
      player.offlineAt = undefined;
      this.welcomeBack(room, player);
    } else {
      player.offlineAt = Date.now();
    }
    room.updatedAt = Date.now();
    return room;
  }

  // ---------- Stepping away ----------

  /** A player's game went off screen, or came back. Returns whether that's news. */
  setPlayerAway(code: string, playerToken: string, away: boolean): boolean {
    const room = this.rooms.get(code.toUpperCase());
    const player = room?.players.find((p) => p.token === playerToken);
    if (!room || !player || room.mode !== "online") return false;
    return this.setHidden(room, player, away);
  }

  private setHidden(room: Room, player: Player, away: boolean, now = Date.now()): boolean {
    if (Boolean(player.hiddenAt) === away) return false;
    player.hiddenAt = away ? now : undefined;
    this.trackAway(room, now);
    return true;
  }

  /**
   * Notes time spent off screen during a player's own turn. A pause, someone
   * else's turn, or a quick glance at a notification doesn't count.
   */
  private trackAway(room: Room, now = Date.now()) {
    const counting = room.mode === "online" && room.status === "playing" &&
      room.players.length >= room.maxPlayers && !room.clock?.paused;
    room.players.forEach((p, i) => {
      const onTurn = Boolean(counting && p.hiddenAt && i === room.currentTurnIndex);
      if (onTurn && !p.awayTurnAt) {
        p.awayTurnAt = now;
      } else if (!onTurn && p.awayTurnAt) {
        if (now - p.awayTurnAt >= AWAY_NOTICE_MS) p.stepAways = (p.stepAways ?? 0) + 1;
        p.awayTurnAt = undefined;
      }
    });
  }

  // ---------- Turn clock ----------

  /** Is the clock counting for this room right now (ignoring pauses)? */
  private clockApplies(room: Room): boolean {
    return Boolean(
      room.clock && room.mode === "online" && room.status === "playing" &&
      room.players.length >= 2 && !(room.insiderMode && !room.insider),
    );
  }

  /**
   * Keeps the clock in step with the room. `restart` gives the current
   * player a fresh turn (after a guess, a new round, or a skip).
   */
  private syncClock(room: Room, restart = false, now = Date.now()) {
    this.trackAway(room, now);
    const c = room.clock;
    if (!c) return;
    if (!this.clockApplies(room)) {
      c.deadline = null;
      c.left = null;
      c.paused = null;
      return;
    }
    const turnMs = TURN_MS[room.wordLength] ?? 90_000;
    if (c.paused) {
      if (restart) c.left = turnMs;
      return;
    }
    if (restart || c.deadline === null) c.deadline = now + turnMs;
  }

  /** The next player in turn order, passing over anyone marked away. */
  private nextTurnIndex(room: Room, from = room.currentTurnIndex): number {
    const n = room.players.length;
    for (let step = 1; step <= n; step += 1) {
      const idx = (from + step) % n;
      const p = room.players[idx];
      if (!room.clock || (room.clock.misses[p.id] ?? 0) < AWAY_AFTER_MISSES) return idx;
    }
    return (from + 1) % n;
  }

  /** A player is back (reconnected or said so): clear away, lift their offline pause. */
  private welcomeBack(room: Room, player: Player) {
    const c = room.clock;
    if (!c) return;
    c.misses[player.id] = 0;
    if (c.paused?.reason === "offline" && c.paused.playerId === player.id) {
      c.deadline = Date.now() + (c.left ?? TURN_MS[room.wordLength]) + RESUME_GRACE_MS;
      c.left = null;
      c.paused = null;
    }
  }

  pauseGame(code: string, playerToken?: string): Room {
    const room = this.getRoom(code);
    const actor = this.resolveActor(room, playerToken);
    const c = room.clock;
    if (!c || !this.clockApplies(room)) throw new GameError("There's no clock running to pause", 400, "NO_CLOCK");
    if (c.paused) return room;
    const now = Date.now();
    c.left = Math.max(0, (c.deadline ?? now) - now);
    c.deadline = null;
    c.paused = { reason: "pause", playerId: actor.id, name: actor.name, at: now };
    this.trackAway(room, now);
    room.updatedAt = now;
    return room;
  }

  resumeGame(code: string, playerToken?: string): Room {
    const room = this.getRoom(code);
    const actor = this.resolveActor(room, playerToken);
    const c = room.clock;
    if (!c?.paused) return room;
    const now = Date.now();
    if (c.paused.reason === "stalled") c.misses = {};
    c.deadline = now + (c.left ?? TURN_MS[room.wordLength]) + RESUME_GRACE_MS;
    c.left = null;
    c.paused = null;
    c.misses[actor.id] = 0;
    this.trackAway(room, now);
    room.updatedAt = now;
    return room;
  }

  /** Pass the current turn on (used when the player whose turn it is has gone). */
  skipTurn(code: string, playerToken?: string): Room {
    const room = this.getRoom(code);
    const actor = this.resolveActor(room, playerToken);
    const c = room.clock;
    if (!c || !this.clockApplies(room)) throw new GameError("There's no turn to skip", 400, "NO_CLOCK");
    const current = room.players[room.currentTurnIndex];
    if (current.id === actor.id) throw new GameError("It's your turn: play or pause instead", 400, "OWN_TURN");
    if (!(c.paused?.reason === "offline" || !current.connected)) {
      throw new GameError(`${current.name} is still here`, 400, "PLAYER_PRESENT");
    }
    c.misses[current.id] = (c.misses[current.id] ?? 0) + 1;
    c.paused = null;
    room.currentTurnIndex = this.nextTurnIndex(room);
    this.syncClock(room, true);
    room.updatedAt = Date.now();
    return room;
  }

  /** "I'm back": clears away for a player who was being skipped. */
  markBack(code: string, playerToken?: string): Room {
    const room = this.getRoom(code);
    const actor = this.resolveActor(room, playerToken);
    this.welcomeBack(room, actor);
    room.updatedAt = Date.now();
    return room;
  }

  /**
   * Moves every clock forward: passes turns that ran out and pauses games
   * whose current player has been offline too long. Returns changed rooms.
   */
  tickClocks(now = Date.now()): string[] {
    const changed: string[] = [];
    for (const room of this.rooms.values()) {
      const c = room.clock;
      if (!c) continue;
      if (!this.clockApplies(room)) {
        if (c.deadline !== null || c.paused) { this.syncClock(room, false, now); changed.push(room.code); }
        continue;
      }
      if (c.paused) continue;
      if (c.deadline === null) { this.syncClock(room, false, now); changed.push(room.code); continue; }
      const current = room.players[room.currentTurnIndex];
      // Phones drop the connection when you switch apps. Someone who left the
      // game first doesn't stop the clock; only a lost connection does.
      if (current && !current.connected && !current.hiddenAt && current.offlineAt && now - current.offlineAt >= OFFLINE_PAUSE_MS) {
        c.left = Math.max(0, c.deadline - now);
        c.deadline = null;
        c.paused = { reason: "offline", playerId: current.id, name: current.name, at: now };
        changed.push(room.code);
        continue;
      }
      if (now >= c.deadline) {
        if (current) {
          c.misses[current.id] = (c.misses[current.id] ?? 0) + 1;
          c.lastTimeout = { playerId: current.id, name: current.name, at: now };
        }
        room.currentTurnIndex = this.nextTurnIndex(room);
        // Everyone has missed their turns: rather than pass turns round an
        // empty table, stop the clock and ask the room. Anyone can take more
        // time (resume) or reveal the word (give up); both keep the room open.
        if (room.players.every((p) => (c.misses[p.id] ?? 0) >= AWAY_AFTER_MISSES)) {
          c.deadline = null;
          c.left = (TURN_MS[room.wordLength] ?? 90_000) * STALL_EXTRA_FACTOR;
          c.paused = { reason: "stalled", playerId: "", name: "", at: now };
          this.trackAway(room, now);
          room.updatedAt = now;
          changed.push(room.code);
          continue;
        }
        this.syncClock(room, true, now);
        room.updatedAt = now;
        changed.push(room.code);
      }
    }
    return changed;
  }

  /** The soonest moment a clock needs attention, for a timer or alarm. */
  nextClockEvent(): number | null {
    let soonest: number | null = null;
    const consider = (t: number) => { if (soonest === null || t < soonest) soonest = t; };
    for (const room of this.rooms.values()) {
      const c = room.clock;
      if (!c || c.paused || c.deadline === null || !this.clockApplies(room)) continue;
      consider(c.deadline);
      const current = room.players[room.currentTurnIndex];
      if (current && !current.connected && !current.hiddenAt && current.offlineAt) consider(current.offlineAt + OFFLINE_PAUSE_MS);
    }
    return soonest;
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

  /** Pick an Insider for this round once enough players are in the room. */
  private assignInsider(room: Room) {
    if (!room.insiderMode || room.players.length < INSIDER_MIN_PLAYERS) return;
    const last = room.insider?.lastInsiderId ?? room.insider?.insiderId ?? null;
    const pool = room.players.filter((p) => p.id !== last);
    const chosen = (pool.length ? pool : room.players)[randomInt(0, (pool.length ? pool : room.players).length)];
    room.insider = { insiderId: chosen.id, phase: "words", votes: {}, limit: INSIDER_GUESS_LIMIT, outcome: null, lastInsiderId: last };
  }

  private startInsiderVote(room: Room) {
    if (room.insider && room.insider.phase === "words") {
      room.insider.phase = "vote";
      room.insider.votes = {};
    }
  }

  /** A player accuses someone of being the Insider. When everyone has, it's scored. */
  submitInsiderVote(code: string, opts: { suspectId: string; playerToken?: string }): Room {
    const room = this.getRoom(code);
    const ins = room.insider;
    if (!ins || ins.phase !== "vote") {
      throw new GameError("There's no vote right now", 400, "NO_VOTE");
    }
    const voter = this.resolveActor(room, opts.playerToken);
    if (ins.votes[voter.id]) throw new GameError("You've already voted", 400, "ALREADY_VOTED");
    const suspect = room.players.find((p) => p.id === opts.suspectId);
    if (!suspect) throw new GameError("Pick one of the players", 400, "INVALID_SUSPECT");
    if (suspect.id === voter.id) throw new GameError("You can't vote for yourself", 400, "SELF_VOTE");
    ins.votes[voter.id] = suspect.id;

    const voters = room.players.filter((p) => p.connected || ins.votes[p.id]);
    if (voters.every((p) => ins.votes[p.id])) this.scoreInsider(room);
    room.updatedAt = Date.now();
    return room;
  }

  private scoreInsider(room: Room) {
    const ins = room.insider!;
    const tally: Record<string, number> = {};
    for (const accused of Object.values(ins.votes)) tally[accused] = (tally[accused] ?? 0) + 1;
    const top = Math.max(0, ...Object.values(tally));
    const leaders = Object.keys(tally).filter((id) => tally[id] === top);
    // Caught only if the Insider alone has the most votes.
    const caught = top > 0 && leaders.length === 1 && leaders[0] === ins.insiderId;
    const solved = room.status === "won" && room.winnerId !== ins.insiderId;
    const insider = room.players.find((p) => p.id === ins.insiderId);
    if (caught) {
      for (const [voterId, accused] of Object.entries(ins.votes)) {
        if (accused === ins.insiderId && voterId !== ins.insiderId) {
          const p = room.players.find((x) => x.id === voterId);
          if (p) p.score += INSIDER_POINTS.catch;
        }
      }
    } else if (insider) {
      insider.score += INSIDER_POINTS.escape;
    }
    if (!solved && insider) insider.score += INSIDER_POINTS.unsolved;
    ins.outcome = { caught, solved, tally };
    ins.phase = "done";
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
    this.startInsiderVote(room);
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
    const word = room.targetPuzzle.word;
    if (room.hintsRevealed >= 1 && room.clueShown) {
      // The starting clue already gave the category (or, in a thread, the
      // first letter), so the first hint gives the next letter in.
      hints.push(
        room.thread
          ? { tier: 1, label: "Last letter", text: `It ends with "${word[word.length - 1]}"`, letterIndex: word.length - 1, letter: word[word.length - 1] }
          : { tier: 1, label: "First letter", text: `It starts with "${word[0]}"`, letterIndex: 0, letter: word[0] },
      );
    } else if (room.hintsRevealed >= 1) {
      hints.push(
        room.thread
          ? {
              tier: 1,
              label: "Word type",
              text: `${room.targetPuzzle.pos} · starts with "${room.targetPuzzle.word[0]}"`,
              letterIndex: 0,
              letter: room.targetPuzzle.word[0],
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

  private publicClue(room: Room): StartClue | null {
    if (!room.clueShown) return null;
    const { category, pos, word } = room.targetPuzzle;
    return room.thread ? { category: null, pos, letter: word[0] } : { category, pos, letter: null };
  }

  toPublicState(room: Room, viewerToken?: string): PublicRoomState {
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
        awayMs: p.hiddenAt ? Math.max(0, Date.now() - p.hiddenAt) : null,
        stepAways: p.stepAways ?? 0,
      })),
      currentTurnIndex: room.currentTurnIndex,
      turnTimer: Boolean(room.clock),
      roundEndReason: room.roundEndReason ?? null,
      clock: room.clock && this.clockApplies(room)
        ? {
            turnMs: TURN_MS[room.wordLength] ?? 90_000,
            deadline: room.clock.deadline,
            left: room.clock.left,
            paused: room.clock.paused
              ? { reason: room.clock.paused.reason, playerId: room.clock.paused.playerId, name: room.clock.paused.name }
              : null,
            away: room.players.filter((p) => (room.clock!.misses[p.id] ?? 0) >= AWAY_AFTER_MISSES).map((p) => p.id),
            lastTimeout: room.clock.lastTimeout,
            serverNow: Date.now(),
          }
        : null,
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
      daily: room.daily,
      insider: this.publicInsider(room, viewerToken),
      insiderMode: room.insiderMode,
      startClue: room.startClue !== false,
      clue: this.publicClue(room),
    };
  }

  private publicInsider(room: Room, viewerToken?: string): PublicInsiderState | null {
    const ins = room.insider;
    if (!ins) return null;
    const viewer = viewerToken ? room.players.find((p) => p.token === viewerToken) : undefined;
    const youAreInsider = Boolean(viewer && viewer.id === ins.insiderId);
    const done = ins.phase === "done";
    return {
      phase: ins.phase,
      limit: ins.limit,
      youAreInsider,
      word: youAreInsider && ins.phase === "words" ? room.targetPuzzle.word : null,
      votedBy: Object.keys(ins.votes),
      insiderId: done ? ins.insiderId : null,
      votes: done ? ins.votes : null,
      outcome: ins.outcome,
      points: INSIDER_POINTS,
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
