// Guesswork streak card: drawn on a canvas so it can be shared as an image.
// Two formats: "story" (1080×1920, Instagram/WhatsApp status) and "post"
// (1080×1350, feeds and chats). Spoiler-free: it shows how the day went,
// never the words.
(function () {
  const W = 1080;
  const C = {
    bg: "#1B1917",
    cream: "#FCF2E1",
    dim: "rgba(252, 242, 225, 0.62)",
    faint: "rgba(252, 242, 225, 0.38)",
    line: "rgba(252, 242, 225, 0.12)",
    panel: "rgba(252, 242, 225, 0.05)",
    correct: "#5f9e5a",
    present: "#c9a23c",
    absent: "#4a4540",
    a: "#8c5ae2",
    b: "#ff1597",
    c: "#ff892a",
  };
  const SANS = '"IBM Plex Sans", -apple-system, "Segoe UI", sans-serif';
  const SERIF = '"Averia Serif Libre", Georgia, serif';

  // Positions for each format (y in px). The story has room for everything;
  // the post drops the eyebrow spacing and tightens the gaps.
  const LAYOUT = {
    story: {
      H: 1920, mark: 150, tile: 74, eyebrow: 330, line: 410,
      number: 800, numberSize: 420, label: 900, week: 1010, weekTile: 104,
      today: 1250, todayH: 250, stats: 1600, cta: 1790, url: 1848,
    },
    post: {
      H: 1350, mark: 96, tile: 62, eyebrow: 222, line: 286,
      number: 600, numberSize: 330, label: 680, week: 760, weekTile: 92,
      today: 0, todayH: 0, stats: 1060, cta: 1220, url: 1272,
    },
  };

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function glow(ctx, x, y, r, color, alpha) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, hexA(color, alpha));
    g.addColorStop(1, hexA(color, 0));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, 4000);
  }

  function hexA(hex, a) {
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
  }

  function brandGradient(ctx, x0, x1) {
    const g = ctx.createLinearGradient(x0, 0, x1, 0);
    g.addColorStop(0, C.a);
    g.addColorStop(0.55, C.b);
    g.addColorStop(1, C.c);
    return g;
  }

  function text(ctx, str, x, y, { font, color = C.cream, align = "center", spacing = 0 } = {}) {
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = "alphabetic";
    if ("letterSpacing" in ctx) ctx.letterSpacing = `${spacing}px`;
    ctx.fillText(str, x, y);
    if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
  }

  function wordmark(ctx, y, size) {
    const letters = "GUESSWORK".split("");
    const kinds = ["c", "a", "p", "c", "c", "a", "c", "p", "c"];
    const gap = Math.round(size * 0.13);
    const total = letters.length * size + (letters.length - 1) * gap;
    let x = (W - total) / 2;
    letters.forEach((ch, i) => {
      ctx.fillStyle = kinds[i] === "c" ? C.correct : kinds[i] === "p" ? C.present : C.absent;
      roundRect(ctx, x, y, size, size, size * 0.16);
      ctx.fill();
      text(ctx, ch, x + size / 2, y + size * 0.69, { font: `600 ${Math.round(size * 0.52)}px ${SANS}`, color: "#fff" });
      x += size + gap;
    });
  }

  function check(ctx, cx, cy, s, color) {
    ctx.strokeStyle = color;
    ctx.lineWidth = s * 0.14;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.28, cy + s * 0.02);
    ctx.lineTo(cx - s * 0.06, cy + s * 0.24);
    ctx.lineTo(cx + s * 0.3, cy - s * 0.22);
    ctx.stroke();
  }

  function weekRow(ctx, y, size, week) {
    const gap = Math.round(size * 0.18);
    const total = week.length * size + (week.length - 1) * gap;
    let x = (W - total) / 2;
    week.forEach((d) => {
      text(ctx, d.label, x + size / 2, y, { font: `500 ${Math.round(size * 0.27)}px ${SANS}`, color: d.today ? C.cream : C.faint });
      const ty = y + size * 0.28;
      if (d.state === "named" || d.state === "played") {
        ctx.fillStyle = d.state === "named" ? C.correct : C.present;
        roundRect(ctx, x, ty, size, size, size * 0.18);
        ctx.fill();
        check(ctx, x + size / 2, ty + size / 2, size * 0.5, "#fff");
      } else {
        ctx.strokeStyle = d.today ? C.cream : d.state === "missed" ? "rgba(252,242,225,0.22)" : "rgba(252,242,225,0.1)";
        ctx.lineWidth = d.today ? 4 : 3;
        roundRect(ctx, x + 1.5, ty + 1.5, size - 3, size - 3, size * 0.18);
        ctx.stroke();
      }
      x += size + gap;
    });
  }

  function todayPanel(ctx, y, h, r) {
    const pw = 860;
    const px = (W - pw) / 2;
    ctx.fillStyle = C.panel;
    roundRect(ctx, px, y, pw, h, 36);
    ctx.fill();
    ctx.strokeStyle = C.line;
    ctx.lineWidth = 2;
    roundRect(ctx, px + 1, y + 1, pw - 2, h - 2, 36);
    ctx.stroke();

    text(ctx, `TODAY · #${r.number}`, px + 56, y + 74, { font: `600 26px ${SANS}`, color: C.dim, align: "left", spacing: 5 });
    // Five rising bars: 4 to 8 letters, green when solved.
    const barW = 46;
    const gap = 16;
    const base = y + h - 56;
    r.slots.forEach((st, i) => {
      const bh = 52 + i * 22;
      const bx = px + 56 + i * (barW + gap);
      ctx.fillStyle = st === "won" ? C.correct : C.absent;
      roundRect(ctx, bx, base - bh, barW, bh, 10);
      ctx.fill();
    });
    const solved = r.slots.filter((s) => s === "won").length;
    const rx = px + pw - 56;
    text(ctx, `${solved}/5 words`, rx, y + 120, { font: `italic 700 64px ${SERIF}`, align: "right" });
    text(ctx, r.themeCorrect ? "Theme named ✓" : "Theme missed", rx, y + 182, {
      font: `500 34px ${SANS}`, color: r.themeCorrect ? "#8fd18a" : C.dim, align: "right",
    });
  }

  function stats(ctx, y, s) {
    const cols = [
      [String(s.best), "best streak"],
      [String(s.played), s.played === 1 ? "day played" : "days played"],
      [String(s.themes), s.themes === 1 ? "theme named" : "themes named"],
    ];
    const colW = 300;
    const x0 = (W - colW * 3) / 2;
    cols.forEach(([v, l], i) => {
      const cx = x0 + colW * i + colW / 2;
      text(ctx, v, cx, y, { font: `italic 700 78px ${SERIF}` });
      text(ctx, l, cx, y + 50, { font: `500 28px ${SANS}`, color: C.dim });
      if (i > 0) {
        ctx.fillStyle = C.line;
        ctx.fillRect(x0 + colW * i, y - 70, 2, 120);
      }
    });
  }

  /**
   * data: { number, streak, best, played, themes, week: [{label, state, today}], result }
   */
  async function draw(data, format = "story") {
    const L = LAYOUT[format] || LAYOUT.story;
    try {
      await Promise.all([
        document.fonts.load(`italic 700 100px ${SERIF}`),
        document.fonts.load(`600 40px ${SANS}`),
        document.fonts.load(`500 40px ${SANS}`),
      ]);
    } catch { /* fall back to system fonts */ }

    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = L.H;
    const ctx = canvas.getContext("2d");

    // Warm dark ground with the brand glow.
    ctx.fillStyle = C.bg;
    ctx.fillRect(0, 0, W, L.H);
    glow(ctx, 0, 0, L.H * 0.62, C.a, 0.55);
    glow(ctx, W, L.H, L.H * 0.6, C.c, 0.42);
    glow(ctx, W * 0.85, L.H * 0.28, L.H * 0.32, C.b, 0.22);

    wordmark(ctx, L.mark, L.tile);

    text(ctx, `DAILY THREAD #${data.number}`, W / 2, L.eyebrow, { font: `600 30px ${SANS}`, color: C.dim, spacing: 8 });
    const line = data.streak > 1 ? "I've cracked the daily thread" : "I cracked today's thread";
    text(ctx, line, W / 2, L.line, { font: `500 40px ${SANS}`, color: C.cream });

    // The streak, big, in the brand gradient.
    const num = String(data.streak);
    ctx.font = `italic 700 ${L.numberSize}px ${SERIF}`;
    const nw = ctx.measureText(num).width;
    ctx.save();
    ctx.shadowColor = hexA(C.b, 0.35);
    ctx.shadowBlur = 80;
    text(ctx, num, W / 2, L.number, { font: `italic 700 ${L.numberSize}px ${SERIF}`, color: brandGradient(ctx, W / 2 - nw / 2, W / 2 + nw / 2) });
    ctx.restore();
    text(ctx, data.streak === 1 ? "day streak, day one" : "day streak", W / 2, L.label, { font: `italic 700 64px ${SERIF}` });

    weekRow(ctx, L.week, L.weekTile, data.week);

    if (L.todayH && data.result) todayPanel(ctx, L.today, L.todayH, data.result);

    stats(ctx, L.stats, data);

    text(ctx, "Five words. One hidden theme. Your turn.", W / 2, L.cta, { font: `500 36px ${SANS}` });
    text(ctx, "guesswork.designedbyalok.com", W / 2, L.url, { font: `600 32px ${SANS}`, color: brandGradient(ctx, W / 2 - 260, W / 2 + 260) });

    return canvas;
  }

  window.GuessworkShareCard = { draw };
})();
