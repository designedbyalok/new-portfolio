// Fills the small icons in public/index.html and the clue icons in
// public/app.js from Phosphor (https://phosphoricons.com, MIT): solid shapes
// for things, bold strokes for arrows. Run from labs/wordle:
//   bun scripts/make-icons.mjs
import { readFile, writeFile } from "node:fs/promises";
const DIR = "node_modules/@phosphor-icons/core/assets";
const body = async (name, weight = "fill") => {
  const svg = await readFile(`${DIR}/${weight}/${name}-${weight}.svg`, "utf8");
  return svg.replace(/^<svg[^>]*>|<\/svg>\s*$/g, "").replace(/<(path|circle|rect|polygon) /g, '<$1 fill="currentColor" stroke="none" ');
};
const SYMBOLS = {
  "i-chevron-left": ["caret-left", "bold"], "i-chevron-right": ["caret-right", "bold"], "i-chevron-down": ["caret-down", "bold"], "i-x": ["x", "bold"], "i-check": ["check", "bold"],
  "i-arrow-right": ["arrow-right", "bold"], "i-arrow-up-right": ["arrow-up-right", "bold"], "i-shuffle": ["shuffle", "bold"], "i-ladder": ["trend-up", "bold"], "i-more": ["dots-three", "bold"], "i-copy": ["copy"], "i-link": ["link", "bold"],
  "i-help": ["question"], "i-sun": ["sun"], "i-moon": ["moon"], "i-monitor": ["monitor"], "i-sliders": ["sliders-horizontal"], "i-user": ["user"], "i-users": ["users"], "i-user-plus": ["user-plus"], "i-bar-chart": ["chart-bar"],
  "i-bulb": ["lightbulb"], "i-compass": ["compass"], "i-pause": ["pause"], "i-play": ["play"], "i-skip": ["skip-forward"], "i-lock": ["lock-simple"], "i-flag": ["flag"], "i-delete": ["backspace"], "i-enter": ["arrow-elbow-down-left", "bold"],
  "i-smartphone": ["device-mobile"], "i-wifi": ["wifi-high"], "i-award": ["medal"], "i-eye": ["eye"], "i-calendar": ["calendar-blank"], "i-share": ["share-fat"], "i-download": ["download-simple"], "i-edit": ["pencil-simple"],
  "i-contrast": ["circle-half"], "i-sound": ["speaker-high"], "i-music": ["music-notes"], "i-timer": ["timer"], "i-zap": ["lightning"], "i-hat": ["baseball-cap"], "i-clock": ["clock"], "i-ruler": ["ruler"],
};
const CLUES = {
  food: "fork-knife", paw: "paw-print", leaf: "leaf", zap: "lightning", home: "house", type: "text-aa", pin: "map-pin", compass: "compass", cup: "coffee", sun: "sun", chip: "cpu", flask: "flask", music: "music-notes", dice: "game-controller",
  people: "users-three", shirt: "t-shirt", medal: "trophy", book: "book-open", quill: "paint-brush", cloud: "cloud", box: "cube", heart: "heart", star: "star", waves: "waves", clock: "clock", quote: "chat-teardrop-text",
};
let html = await readFile("public/index.html", "utf8");
for (const [id, [name, weight]] of Object.entries(SYMBOLS)) {
  const re = new RegExp(`<symbol id="${id}"[^>]*>.*?</symbol>`, "s");
  if (!re.test(html)) throw new Error(`No symbol ${id}`);
  html = html.replace(re, `<symbol id="${id}" viewBox="0 0 256 256">${await body(name, weight)}</symbol>`);
}
await writeFile("public/index.html", html.replace(/  <!-- Feather icons[^\n]*-->/, "  <!-- Small icons: Phosphor (MIT), placed by scripts/make-icons.mjs -->").replace(/\s*<!-- Lucide "[^\n]*-->/g, ""));
let app = await readFile("public/app.js", "utf8");
const a = app.indexOf("// Line icons for the categories"); const b = app.indexOf("const CATEGORY_ICON");
const rows = await Promise.all(Object.entries(CLUES).map(async ([k, n]) => `  ${k}: '${await body(n)}',`));
app = `${app.slice(0, a)}// Icons for the categories: Phosphor (MIT), placed by scripts/make-icons.mjs.\nconst CLUE_ICONS = {\n${rows.join("\n")}\n};\n${app.slice(b)}`.replace('viewBox="0 0 24 24" aria-hidden="true">${CLUE_ICONS', 'viewBox="0 0 256 256" aria-hidden="true">${CLUE_ICONS');
await writeFile("public/app.js", app);
console.log(Object.keys(SYMBOLS).length, "small icons,", rows.length, "clue icons");
