// Loads the word bank from disk (Bun and tests). Cloudflare bundles the same
// JSON files instead; see worker.ts.
import fs from "node:fs";
import path from "node:path";
import { buildWordBank, type PuzzleEntry, type WordBank } from "./engine";

export function loadWordBank(dataDir = path.join(import.meta.dir, "..", "data")): WordBank {
  const puzzles = JSON.parse(fs.readFileSync(path.join(dataDir, "puzzles.json"), "utf8")) as Record<string, PuzzleEntry[]>;
  const dictionary = JSON.parse(fs.readFileSync(path.join(dataDir, "dictionary.json"), "utf8")) as Record<string, string[]>;
  return buildWordBank(puzzles, dictionary);
}
