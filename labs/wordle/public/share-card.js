// The share card: a postcard of your climb. The world takes the picture (your
// tower in colours, never letters, with Hunch on top) and this adds the words.
// Two sizes: "story" (1080×1920) and "post" (1080×1350).
(function () {
  const W = 1080;
  const SIZES = { story: 1920, post: 1350 };
  const FONT = 'Fredoka, "Arial Rounded MT Bold", system-ui, sans-serif';
  const TILE = { correct: ["#2fb86e", "#1f8d51"], present: ["#ffb71f", "#d08c00"], absent: ["#9d92b8", "#7a6f95"], purple: ["#8b5cff", "#6a3fd9"] };

  function box(g, x, y, w, h, r, fill) { g.fillStyle = fill; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); }
  function tile(g, x, y, s, kind) { const [face, edge] = TILE[kind]; box(g, x, y + s * 0.1, s, s, s * 0.24, edge); box(g, x, y, s, s, s * 0.24, face); }
  function words(g, str, x, y, size, { color = "#fff", weight = 700, align = "center", shadow = true, max = W - 120 } = {}) {
    g.textAlign = align; g.textBaseline = "alphabetic";
    do { g.font = `${weight} ${size}px ${FONT}`; size -= 2; } while (g.measureText(str).width > max && size > 20);
    if (shadow) { g.fillStyle = "rgba(25, 20, 90, 0.34)"; g.fillText(str, x, y + Math.max(4, size * 0.07)); }
    g.fillStyle = color; g.fillText(str, x, y);
  }
  function logo(g, y, s) {
    const kinds = ["correct", "purple", "present", "correct", "purple", "purple", "correct", "present", "correct"];
    const gap = s * 0.1; let x = (W - (9 * s + 8 * gap)) / 2;
    [..."GUESSWORK"].forEach((ch, i) => { tile(g, x, y, s, kinds[i]); words(g, ch, x + s / 2, y + s * 0.71, s * 0.62, { color: kinds[i] === "present" ? "#4a2c00" : "#fff", shadow: false }); x += s + gap; });
  }
  function pill(g, str, y, size, fill, color) {
    g.font = `600 ${size}px ${FONT}`; const w = g.measureText(str).width + size * 1.8; const h = size * 2;
    box(g, (W - w) / 2, y + 8, w, h, h / 2, "rgba(25, 20, 90, 0.22)"); box(g, (W - w) / 2, y, w, h, h / 2, fill);
    words(g, str, W / 2, y + h * 0.67, size, { color, weight: 600, shadow: false });
  }
  /** Without 3D: the same tower, drawn flat. */
  function flat(g, H, rows) {
    const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, "#4db5ff"); sky.addColorStop(1, "#d4f3ff"); g.fillStyle = sky; g.fillRect(0, 0, W, H);
    g.fillStyle = "#7ed957"; g.beginPath(); g.ellipse(W / 2, H + 120, W, 480, 0, 0, Math.PI * 2); g.fill();
    const cols = Math.max(...rows.map((r) => r.length)); const s = Math.min(130, (W - 160) / cols, (H - 900) / rows.length);
    rows.forEach((r, i) => r.forEach((k, c) => tile(g, (W - r.length * s) / 2 + c * s + s * 0.04, H - 400 - (i + 1) * s, s * 0.92, k)));
  }

  /** data: { rows, title, line, badge, dare, url, picture(w, h, rows) } */
  async function draw(data, format = "story") {
    const H = SIZES[format] ?? SIZES.story; const tall = format !== "post";
    await Promise.all([document.fonts?.load?.(`700 60px Fredoka`), document.fonts?.load?.(`600 40px Fredoka`)]).catch(() => {});
    const c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d");
    const photo = data.picture?.(W, H, data.rows);
    if (photo) g.drawImage(photo, 0, 0, W, H); else flat(g, H, data.rows);
    // Calm the sky behind the words, so a passing cloud can't hide them.
    const veil = g.createLinearGradient(0, 0, 0, H * 0.34); veil.addColorStop(0, "rgba(52, 60, 190, 0.62)"); veil.addColorStop(0.7, "rgba(52, 60, 190, 0.4)"); veil.addColorStop(1, "rgba(52, 60, 190, 0)"); g.fillStyle = veil; g.fillRect(0, 0, W, H * 0.34);
    const y = tall ? 150 : 70; const s = tall ? 78 : 64;
    logo(g, y, s);
    words(g, data.title, W / 2, y + s + (tall ? 190 : 136), tall ? 128 : 100);
    words(g, data.line, W / 2, y + s + (tall ? 262 : 194), tall ? 46 : 40, { weight: 500 });
    if (data.badge) pill(g, data.badge, y + s + (tall ? 300 : 222), tall ? 38 : 32, "#ffc933", "#40260a");
    words(g, data.dare, W / 2, H - (tall ? 236 : 138), tall ? 62 : 48);
    pill(g, data.url, H - (tall ? 200 : 112), tall ? 38 : 32, "#ffffff", "#2b1a4d");
    return c;
  }
  window.GuessworkShareCard = { draw };
})();
