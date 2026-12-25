// Unpacks the game's fonts into .ttf files the iOS app can bundle.
//
// The web game ships WOFF2; the portfolio's node_modules also has the same
// faces as WOFF 1, which is just an sfnt with each table zlib-compressed, so
// Node can unpack it with nothing installed. Theme.swift picks the fonts up by
// PostScript name once they are in the bundle.
//
// Fredoka (the Playground look) only exists as a variable WOFF2, in the web
// game's own node_modules or public/fonts. unwoff2.swift unpacks that one with
// CoreText; its weights are then reached by name: Fredoka-Medium,
// Fredoka-SemiBold, Fredoka-Bold.
//
// Run from anywhere inside the repo:
//   node labs/wordle/ios/scripts/make-fonts.mjs
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { inflateSync } from "node:zlib";

const HERE = dirname(fileURLToPath(import.meta.url));
const SOURCE = join(HERE, "../../../../node_modules/@fontsource");
const OUT = join(HERE, "../Guesswork/Resources/Fonts");

const faces = [
  ["ibm-plex-sans", "ibm-plex-sans-latin-400-normal", "IBMPlexSans-Regular"],
  ["ibm-plex-sans", "ibm-plex-sans-latin-500-normal", "IBMPlexSans-Medium"],
  ["ibm-plex-sans", "ibm-plex-sans-latin-600-normal", "IBMPlexSans-SemiBold"],
  ["ibm-plex-sans", "ibm-plex-sans-latin-700-normal", "IBMPlexSans-Bold"],
  ["averia-serif-libre", "averia-serif-libre-latin-700-italic", "AveriaSerifLibre-BoldItalic"],
  ["jetbrains-mono", "jetbrains-mono-latin-500-normal", "JetBrainsMono-Medium"],
];
// Bundle resources share one folder, so each licence gets its own name.
const licences = [
  ["ibm-plex-sans", "OFL-IBMPlexSans.txt"],
  ["averia-serif-libre", "OFL-AveriaSerifLibre.txt"],
  ["jetbrains-mono", "OFL-JetBrainsMono.txt"],
];

// Wherever the web game's Fredoka is: this checkout, or the worktree the
// Playground look was built in.
const WEB = join(HERE, "../..");
const PLAYFUL = join(HERE, "../../../../.claude/worktrees/guesswork-playful/labs/wordle");
const fredoka = [WEB, PLAYFUL]
  .flatMap((root) => [
    join(root, "node_modules/@fontsource-variable/fredoka/files/fredoka-latin-wght-normal.woff2"),
    join(root, "public/fonts/fredoka-latin-variable.woff2"),
  ])
  .find(existsSync);
const fredokaLicence = [WEB, PLAYFUL]
  .map((root) => join(root, "node_modules/@fontsource-variable/fredoka/LICENSE"))
  .find(existsSync);

const pad4 = (n) => (n + 3) & ~3;

function checksum(buf) {
  let sum = 0;
  for (let i = 0; i < buf.length; i += 4) sum = (sum + buf.readUInt32BE(i)) >>> 0;
  return sum;
}

function woffToSfnt(woff) {
  if (woff.toString("latin1", 0, 4) !== "wOFF") throw new Error("not a WOFF 1 file");
  const count = woff.readUInt16BE(12);
  const tables = [];
  for (let i = 0; i < count; i++) {
    const at = 44 + i * 20;
    const offset = woff.readUInt32BE(at + 4);
    const packed = woff.readUInt32BE(at + 8);
    const length = woff.readUInt32BE(at + 12);
    const bytes = woff.subarray(offset, offset + packed);
    const data = packed < length ? inflateSync(bytes) : Buffer.from(bytes);
    if (data.length !== length) throw new Error("table length mismatch");
    tables.push({ tag: woff.toString("latin1", at, at + 4), data });
  }

  const power = 2 ** Math.floor(Math.log2(count));
  let offset = 12 + count * 16;
  const total = offset + tables.reduce((sum, t) => sum + pad4(t.data.length), 0);
  const out = Buffer.alloc(total);
  woff.copy(out, 0, 4, 8); // flavour: TrueType or CFF
  out.writeUInt16BE(count, 4);
  out.writeUInt16BE(power * 16, 6);
  out.writeUInt16BE(Math.log2(power), 8);
  out.writeUInt16BE(count * 16 - power * 16, 10);

  let head = -1;
  tables.forEach((table, i) => {
    table.data.copy(out, offset);
    if (table.tag === "head") {
      head = offset;
      out.writeUInt32BE(0, offset + 8); // checkSumAdjustment, filled in below
    }
    const at = 12 + i * 16;
    out.write(table.tag, at, "latin1");
    out.writeUInt32BE(checksum(out.subarray(offset, offset + pad4(table.data.length))), at + 4);
    out.writeUInt32BE(offset, at + 8);
    out.writeUInt32BE(table.data.length, at + 12);
    offset += pad4(table.data.length);
  });
  if (head >= 0) out.writeUInt32BE((0xb1b0afba - checksum(out)) >>> 0, head + 8);
  return out;
}

await mkdir(OUT, { recursive: true });
for (const [family, file, name] of faces) {
  const sfnt = woffToSfnt(await readFile(join(SOURCE, family, "files", `${file}.woff`)));
  const ext = sfnt.toString("latin1", 0, 4) === "OTTO" ? "otf" : "ttf";
  await writeFile(join(OUT, `${name}.${ext}`), sfnt);
  console.log(`wrote ${name}.${ext} ${sfnt.length} bytes`);
}
for (const [family, name] of licences) {
  await copyFile(join(SOURCE, family, "LICENSE"), join(OUT, name));
  console.log(`copied ${name}`);
}

if (fredoka) {
  const out = join(OUT, "Fredoka.ttf");
  execFileSync("xcrun", ["swift", join(HERE, "unwoff2.swift"), fredoka, out], { stdio: "inherit" });
  console.log(`wrote Fredoka.ttf ${(await readFile(out)).length} bytes`);
  if (fredokaLicence) {
    await copyFile(fredokaLicence, join(OUT, "OFL-Fredoka.txt"));
    console.log("copied OFL-Fredoka.txt");
  }
} else {
  console.log("Fredoka not found: Playground will use the system's rounded font");
}
