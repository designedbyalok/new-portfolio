// Draws Guesswork's icons. An app icon is a rounded square, and so is Hunch,
// so the icon is simply his face.
//
// Run from the repo root (resvg resolves from the portfolio's node_modules):
//   bun labs/wordle/scripts/make-brand-assets.mjs
//
// Writes labs/wordle/public/icons/*: icon.svg, favicon-32, apple-touch-icon,
// icon-192, icon-512 and icon-maskable-512.
//
// The link preview (public/og.png) is a photograph of the 3D world, so it's
// taken in a browser: see "Link preview" in labs/wordle/README.md.
import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import { Resvg } from "@resvg/resvg-js";

const OUT = join(import.meta.dirname, "..", "public", "icons");

/** shape: "round" for browser tabs, "full" where the phone cuts the corners. */
function hunch({ shape = "full", face = 1, tiny = false } = {}) {
  const eye = (x) => `
    <ellipse cx="${x}" cy="220" rx="${tiny ? 72 : 64}" ry="${tiny ? 88 : 78}" fill="url(#white)"/>
    <circle cx="${x + (x < 256 ? 9 : -9)}" cy="226" r="${tiny ? 43 : 37}" fill="#1d1233"/>
    <circle cx="${x + (x < 256 ? 23 : 5)}" cy="210" r="${tiny ? 15 : 12.5}" fill="#fff"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="skin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a683ff"/><stop offset=".45" stop-color="#8b5cff"/><stop offset="1" stop-color="#6a3ce0"/></linearGradient>
    <radialGradient id="shine" cx=".3" cy=".06" r=".62"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
    <radialGradient id="rim" cx="1.02" cy=".1" r=".42"><stop offset="0" stop-color="#ff9ad0" stop-opacity=".75"/><stop offset="1" stop-color="#ff9ad0" stop-opacity="0"/></radialGradient>
    <linearGradient id="white" x1="0" y1="0" x2="0" y2="1"><stop offset=".55" stop-color="#fff"/><stop offset="1" stop-color="#e3d8fb"/></linearGradient>
    <clipPath id="mouth"><path d="M176 330Q256 350 336 330C336 438 176 438 176 330Z"/></clipPath>
  </defs>
  <g>${["skin", "shine", "rim"].map((f) => `<rect width="512" height="512" rx="${shape === "round" ? 138 : 0}" fill="url(#${f})"/>`).join("")}</g>
  <g transform="translate(256 262) scale(${face}) translate(-256 -262)">
    ${tiny ? "" : `<ellipse cx="92" cy="322" rx="36" ry="24" fill="#ff8fb8" opacity=".75"/><ellipse cx="420" cy="322" rx="36" ry="24" fill="#ff8fb8" opacity=".75"/>
    <path d="M126 112Q170 88 210 106M302 106Q342 88 386 112" fill="none" stroke="#1d1233" stroke-width="22" stroke-linecap="round"/>`}
    ${eye(168)}${eye(344)}
    ${tiny ? `<path d="M170 352Q256 446 342 352" fill="none" stroke="#1d1233" stroke-width="44" stroke-linecap="round"/>`
      : `<path d="M176 330Q256 350 336 330C336 438 176 438 176 330Z" fill="#4a1030" stroke="#4a1030" stroke-width="16" stroke-linejoin="round"/><ellipse cx="256" cy="416" rx="48" ry="32" fill="#ff6f91" clip-path="url(#mouth)"/>`}
  </g>
</svg>`;
}

const png = (svg, size) => new Resvg(svg, { fitTo: { mode: "width", value: size } }).render().asPng();
const tiny = hunch({ shape: "round", tiny: true });
await Promise.all([
  writeFile(join(OUT, "icon.svg"), tiny),
  writeFile(join(OUT, "favicon-32.png"), png(tiny, 32)),
  writeFile(join(OUT, "apple-touch-icon.png"), png(hunch(), 180)),
  writeFile(join(OUT, "icon-192.png"), png(hunch({ shape: "round" }), 192)),
  writeFile(join(OUT, "icon-512.png"), png(hunch({ shape: "round" }), 512)),
  // Android crops this one to any shape, so the face keeps to the middle.
  writeFile(join(OUT, "icon-maskable-512.png"), png(hunch({ face: 0.76 }), 512)),
]);
console.log("Icons written to", OUT);
