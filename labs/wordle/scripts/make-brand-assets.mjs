// Renders Guesswork's share card and app icons with the same stack the
// portfolio uses for its OG images (satori → SVG → resvg → PNG).
//
// Run from the repo root (satori, resvg and the fonts resolve from the
// portfolio's node_modules):
//   bun labs/wordle/scripts/make-brand-assets.mjs
//
// Writes:
//   labs/wordle/public/og.png                 1200×630 share card
//   labs/wordle/public/icons/*.png            app icons (512, 192, maskable, apple, favicons)
//   labs/wordle/public/icons/icon.svg         vector icon / favicon
//   public/ideas/guesswork/og.png             same card for the portfolio page
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { join } from "node:path";
import satori from "satori";
import { Resvg } from "@resvg/resvg-js";

const ROOT = process.cwd();
const GAME = join(ROOT, "labs/wordle/public");
const FONTS = join(ROOT, "node_modules/@fontsource");

const C = {
  bg: "#1B1917",
  fg: "#FCF2E1",
  fg2: "#A69D8D",
  fg3: "#756c5e",
  correct: "#6aaa64",
  present: "#c9b458",
  absent: "#3a3a3c",
  purple: "#8c5ae2",
  pink: "#ff1597",
  orange: "#ff892a",
};

const font = (p) => readFile(join(FONTS, p));
const fonts = [
  { name: "Plex", weight: 400, style: "normal", data: await font("ibm-plex-sans/files/ibm-plex-sans-latin-400-normal.woff") },
  { name: "Plex", weight: 500, style: "normal", data: await font("ibm-plex-sans/files/ibm-plex-sans-latin-500-normal.woff") },
  { name: "Plex", weight: 700, style: "normal", data: await font("ibm-plex-sans/files/ibm-plex-sans-latin-700-normal.woff") },
  { name: "Averia", weight: 700, style: "italic", data: await font("averia-serif-libre/files/averia-serif-libre-latin-700-italic.woff") },
];

// Tiny element helper for satori's React-like tree.
const h = (style, children = []) => ({
  type: "div",
  props: { style: { display: "flex", ...style }, children },
});

const glow = (strength = 1) =>
  [
    `radial-gradient(ellipse 70% 60% at 0% 0%, rgba(140,90,226,${0.34 * strength}) 0%, rgba(140,90,226,0) 70%)`,
    `radial-gradient(ellipse 70% 60% at 100% 100%, rgba(255,137,42,${0.26 * strength}) 0%, rgba(255,137,42,0) 70%)`,
    `radial-gradient(ellipse 45% 35% at 85% 12%, rgba(255,21,151,${0.14 * strength}) 0%, rgba(255,21,151,0) 70%)`,
  ].join(", ");

const tile = (letter, color, size, fontSize, radius) =>
  h(
    {
      width: size,
      height: size,
      borderRadius: radius,
      backgroundColor: color,
      alignItems: "center",
      justifyContent: "center",
      color: "#ffffff",
      fontFamily: "Plex",
      fontWeight: 700,
      fontSize,
      boxShadow: color === C.absent ? "inset 0 0 0 2px rgba(255,255,255,0.08)" : "none",
    },
    [letter],
  );

async function png(tree, width, height, outWidths) {
  const svg = await satori(tree, { width, height, fonts });
  const out = {};
  for (const w of outWidths) {
    out[w] = new Resvg(svg, { fitTo: { mode: "width", value: w } }).render().asPng();
  }
  return { svg, out };
}

// ---------- Share card ----------
const WORD = "GUESSWORK".split("");
const PATTERN = [C.correct, C.absent, C.present, C.correct, C.correct, C.absent, C.correct, C.present, C.correct];

const card = h(
  {
    boxSizing: "border-box",
    width: "100%",
    height: "100%",
    flexDirection: "column",
    justifyContent: "space-between",
    padding: "64px 80px 60px",
    backgroundColor: C.bg,
    backgroundImage: glow(1),
    fontFamily: "Plex",
  },
  [
    h({ justifyContent: "space-between", alignItems: "center", width: "100%" }, [
      h({ fontSize: 20, fontWeight: 500, letterSpacing: 3, color: C.fg2 }, ["A WORD GAME, TURN BY TURN"]),
      h({ fontSize: 20, fontWeight: 500, color: C.fg3 }, ["Solo · Duo · Up to 8 players"]),
    ]),
    h({ flexDirection: "column", alignItems: "flex-start", gap: 34 }, [
      h({ gap: 10 }, WORD.map((l, i) => tile(l, PATTERN[i], 104, 58, 10))),
      h({ flexDirection: "column", gap: 14 }, [
        h({ fontFamily: "Averia", fontStyle: "italic", fontWeight: 700, fontSize: 56, color: C.fg, letterSpacing: -1 }, [
          "Guess the word, one turn at a time.",
        ]),
        h({ fontSize: 26, color: C.fg2 }, [
          "Share a link or pass one phone around · unlimited guesses · 4 to 8 letters · hints",
        ]),
      ]),
    ]),
    h({ justifyContent: "space-between", alignItems: "center", width: "100%" }, [
      h({ alignItems: "center", gap: 12 }, [
        h({ width: 12, height: 12, borderRadius: 999, backgroundImage: `linear-gradient(135deg, ${C.purple}, ${C.pink} 55%, ${C.orange})` }),
        h({ fontSize: 22, fontWeight: 500, color: C.fg }, ["guesswork.designedbyalok.com"]),
      ]),
      h({ fontSize: 22, color: C.fg3 }, ["An idea by Alok Kumar"]),
    ]),
  ],
);

// ---------- App icon (1024 master) ----------
// One bold "G" board tile. The standard icon (iOS, browsers) uses a large
// tile; the maskable one keeps it at ~53% so it sits inside Android's safe
// zone (a centred circle of 80% diameter) and is never clipped by crops.
const icon = (tileSize = 680, bgGlow = true) =>
  h(
    {
      width: "100%",
      height: "100%",
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: C.bg,
      backgroundImage: bgGlow ? glow(1.6) : "none",
    },
    [
      h(
        {
          width: tileSize,
          height: tileSize,
          borderRadius: Math.round(tileSize * 0.12),
          backgroundColor: C.correct,
          alignItems: "center",
          justifyContent: "center",
          color: "#ffffff",
          fontFamily: "Plex",
          fontWeight: 700,
          fontSize: Math.round(tileSize * 0.7),
          boxShadow: "0 40px 90px rgba(0,0,0,0.45)",
        },
        ["G"],
      ),
    ],
  );

await mkdir(join(GAME, "icons"), { recursive: true });
await mkdir(join(ROOT, "public/ideas/guesswork"), { recursive: true });

const og = await png(card, 1200, 630, [1200]);
await writeFile(join(GAME, "og.png"), og.out[1200]);
await writeFile(join(ROOT, "public/ideas/guesswork/og.png"), og.out[1200]);

const ic = await png(icon(680), 1024, 1024, [512, 192, 180, 32]);
const mask = await png(icon(540), 1024, 1024, [512]);
await writeFile(join(GAME, "icons/icon-512.png"), ic.out[512]);
await writeFile(join(GAME, "icons/icon-192.png"), ic.out[192]);
await writeFile(join(GAME, "icons/icon-maskable-512.png"), mask.out[512]);
await writeFile(join(GAME, "icons/apple-touch-icon.png"), ic.out[180]);
await writeFile(join(GAME, "icons/favicon-32.png"), ic.out[32]);
await writeFile(join(GAME, "icons/icon.svg"), ic.svg);

console.log("Wrote og.png and icons/ (512, 192, maskable-512, apple-touch 180, favicon-32, svg)");
