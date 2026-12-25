// Renders the iOS app icon (light, dark and tinted) into the asset catalog.
//
// The art follows the web icon (labs/wordle/public/icons/icon.svg, made by
// labs/wordle/scripts/make-brand-assets.mjs): a white Plex Bold "G" on a green
// tile over the dark ground with the brand glow. The "G" outline is read from
// that SVG, so no font is needed here.
//
// Run from anywhere inside the repo (resvg resolves from the portfolio's
// node_modules):
//   node labs/wordle/ios/scripts/make-icon.mjs
import { readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { deflateSync } from "node:zlib";
import { Resvg } from "@resvg/resvg-js";

const HERE = dirname(fileURLToPath(import.meta.url));
const SOURCE = join(HERE, "../../public/icons/icon.svg");
const OUT = join(HERE, "../Guesswork/Assets.xcassets/AppIcon.appiconset");
const SIZE = 1024;

// The last path in the web icon is the letter, already positioned on a 1024 canvas.
const paths = [...(await readFile(SOURCE, "utf8")).matchAll(/<path[^>]*\sd="([^"]+)"/g)];
const letter = paths.at(-1)[1];

// One corner glow: an ellipse that fades to nothing at 70% of its radius.
const glow = (id, cx, cy, rx, ry, rgb, alpha) => ({
  def: `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${rx}" gradientTransform="translate(${cx} ${cy}) scale(1 ${ry / rx}) translate(${-cx} ${-cy})"><stop offset="0" stop-color="rgb(${rgb})" stop-opacity="${alpha}"/><stop offset="0.7" stop-color="rgb(${rgb})" stop-opacity="0"/></radialGradient>`,
  use: `<rect width="${SIZE}" height="${SIZE}" fill="url(#${id})"/>`,
});

function icon({ ground, strength, tile, shadow }) {
  const glows = strength
    ? [
        glow("pink", 870.4, 122.88, 460.8, 358.4, "255,21,151", 0.14 * strength),
        glow("orange", 1024, 1024, 716.8, 614.4, "255,137,42", 0.26 * strength),
        glow("purple", 0, 0, 716.8, 614.4, "140,90,226", 0.34 * strength),
      ]
    : [];
  return `<svg width="${SIZE}" height="${SIZE}" viewBox="0 0 ${SIZE} ${SIZE}" xmlns="http://www.w3.org/2000/svg">
<defs>
${glows.map((g) => g.def).join("\n")}
<linearGradient id="tile" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${tile[0]}"/><stop offset="1" stop-color="${tile[1]}"/></linearGradient>
<filter id="shadow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="45"/></filter>
</defs>
<rect width="${SIZE}" height="${SIZE}" fill="${ground}"/>
${glows.map((g) => g.use).join("\n")}
<rect x="172" y="212" width="680" height="680" rx="82" fill="#000" fill-opacity="${shadow}" filter="url(#shadow)"/>
<rect x="172" y="172" width="680" height="680" rx="82" fill="url(#tile)"/>
<path fill="#fff" d="${letter}"/>
</svg>`;
}

const variants = {
  // The brand art as on the web: glow at 1.6x strength.
  "icon-light.png": { ground: "#1B1917", strength: 1.6, tile: ["#6AAA64", "#6AAA64"], shadow: 0.45 },
  // Dark: the same art on a deeper ground with the glow turned down, and the dark-theme green.
  "icon-dark.png": { ground: "#0E0D0C", strength: 0.9, tile: ["#5E9C58", "#538D4E"], shadow: 0.6 },
  // Tinted: greyscale only; the system colours it. Tile in mid greys so the white letter still reads.
  "icon-tinted.png": { ground: "#000000", strength: 0, tile: ["#8E8E8E", "#5C5C5C"], shadow: 0 },
};

// --- PNG without an alpha channel (the App Store refuses icons that have one) ---

const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
function crc(buf) {
  let c = 0xffffffff;
  for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const body = Buffer.concat([Buffer.from(type, "latin1"), data]);
  const out = Buffer.alloc(body.length + 8);
  out.writeUInt32BE(data.length, 0);
  body.copy(out, 4);
  out.writeUInt32BE(crc(body), body.length + 4);
  return out;
}
function rgbPng(rgba, width, height) {
  const stride = width * 3 + 1;
  const raw = Buffer.alloc(stride * height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const from = (y * width + x) * 4;
      const to = y * stride + 1 + x * 3;
      raw[to] = rgba[from];
      raw[to + 1] = rgba[from + 1];
      raw[to + 2] = rgba[from + 2];
    }
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header.set([8, 2, 0, 0, 0], 8); // 8 bits, truecolour, no alpha
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", header),
    chunk("sRGB", Buffer.from([0])),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

for (const [file, options] of Object.entries(variants)) {
  const image = new Resvg(icon(options), { fitTo: { mode: "width", value: SIZE } }).render();
  await writeFile(join(OUT, file), rgbPng(image.pixels, image.width, image.height));
  console.log(`wrote ${file} ${image.width}x${image.height}`);
}
