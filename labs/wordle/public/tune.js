// DialKit tuning panel — dev only, same idea as the portfolio's DialKitRoot.
// Loads on localhost (or with ?tune) and drives the motion / tile / gradient
// CSS variables in styles.css live. In production the server never serves
// /__dialkit, and this file exits before requesting it.
const isLocal = ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname);
const forced = new URLSearchParams(location.search).has("tune");
// On phone widths the panel's handle would sit on the keyboard; use ?tune to force it.
const wanted = forced || (isLocal && !matchMedia("(max-width: 640px)").matches);

if (wanted) {
  const css = document.createElement("link");
  css.rel = "stylesheet";
  css.href = "/__dialkit/styles.css";
  document.head.appendChild(css);

  const script = document.createElement("script");
  script.src = "/__dialkit/browser.global.js";
  script.onload = () => {
    const { createDialKit, createDialRoot } = window.DialKit ?? {};
    if (!createDialKit) return;
    createDialRoot({ position: "bottom-left", defaultOpen: false });
    const root = document.documentElement;
    const kit = createDialKit("Guesswork", {
      motion: {
        flipMs: [520, 200, 1200, 10],
        flipStep: [230, 60, 500, 10],
        popMs: [140, 60, 400, 10],
        sheetMs: [420, 150, 900, 10],
        glimmerMs: [2800, 800, 6000, 100],
      },
      tiles: {
        radius: [8, 0, 20, 1],
        gap: [6, 2, 14, 1],
        maxSize: [62, 40, 84, 1],
      },
      gradient: {
        from: "#8c5ae2",
        via: "#ff1597",
        to: "#ff892a",
      },
    });
    kit.subscribe((v) => {
      root.style.setProperty("--flip-ms", `${v.motion.flipMs}ms`);
      root.style.setProperty("--flip-step", String(v.motion.flipStep));
      root.style.setProperty("--pop-ms", `${v.motion.popMs}ms`);
      root.style.setProperty("--sheet-ms", `${v.motion.sheetMs}ms`);
      root.style.setProperty("--glimmer-ms", `${v.motion.glimmerMs}ms`);
      root.style.setProperty("--tile-radius", `${v.tiles.radius}px`);
      root.style.setProperty("--tile-gap", `${v.tiles.gap}px`);
      root.style.setProperty("--tile-max", `${v.tiles.maxSize}px`);
      root.style.setProperty("--grad-a", v.gradient.from);
      root.style.setProperty("--grad-b", v.gradient.via);
      root.style.setProperty("--grad-c", v.gradient.to);
    });
  };
  document.head.appendChild(script);
}
