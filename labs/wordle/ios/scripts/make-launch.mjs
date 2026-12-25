// Renders the launch screen mark: the green "G" tile from the web icon, on a
// transparent ground, at 1x, 2x and 3x of 96 points.
//   node labs/wordle/ios/scripts/make-launch.mjs
import { readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { Resvg } from "@resvg/resvg-js";

const HERE = dirname(fileURLToPath(import.meta.url));
const SOURCE = join(HERE, "../../public/icons/icon.svg");
const OUT = join(HERE, "../Guesswork/Assets.xcassets/LaunchMark.imageset");

// The last path in the web icon is the letter, placed on a 1024 canvas with the tile at 172…852.
const letter = [...(await readFile(SOURCE, "utf8")).matchAll(/<path[^>]*\sd="([^"]+)"/g)].at(-1)[1];
const svg = `<svg viewBox="172 172 680 680" xmlns="http://www.w3.org/2000/svg">
<rect x="172" y="172" width="680" height="680" rx="82" fill="#6AAA64"/>
<path fill="#fff" d="${letter}"/>
</svg>`;

for (const scale of [1, 2, 3]) {
  const png = new Resvg(svg, { fitTo: { mode: "width", value: 96 * scale } }).render().asPng();
  await writeFile(join(OUT, `launch-mark${scale === 1 ? "" : `@${scale}x`}.png`), png);
}
