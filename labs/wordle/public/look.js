/*
 * One game, two looks: Paper (/paper/, flat and quiet) and Playground (/, the
 * 3D world). They share rooms, words and progress, so you can change in the
 * middle of a round. Both pages load this file, which holds:
 *   - the fold: tiles are drawn over the old page, the page is swapped while
 *     both show exactly the same picture, then the tiles settle into the new one
 *   - the two cards in the menu
 *   - Hunch's one peek into Paper
 * Each page says where its tiles are through Look.page.
 */
(function () {
  var PAPER = location.pathname.indexOf("/paper") === 0;
  var HERE = PAPER ? "paper" : "playground";
  var root = document.documentElement;
  var still = matchMedia("(prefers-reduced-motion: reduce)");
  // ---------- iPad and other tablets ----------
  // A big touch screen gets a layout of its own (see "iPad" in the styles):
  // in landscape the scene takes the left and panels stand on the right; in
  // portrait panels float above the bottom edge. iPadOS Safari says it's a Mac,
  // so it's told apart by its touch screen. ?tablet tries the layout anywhere.
  var ua = navigator.userAgent;
  var TABLET = /[?&]tablet\b/.test(location.search) || (navigator.maxTouchPoints > 1 && (/iPad|Macintosh/.test(ua) || (/Android/.test(ua) && !/Mobile/.test(ua))));
  root.classList.toggle("tablet", TABLET);
  var SIDE = matchMedia("(min-width: 760px) and (min-aspect-ratio: 11/10)"); // keep in step with world.css
  /** Panels on the right, scene on the left: a tablet held sideways. */
  var side = function () { return TABLET && SIDE.matches; };
  var dark = function () { return root.getAttribute("data-theme") === "dark"; };
  var bold = function () { try { return localStorage.getItem("wd_hc") === "1"; } catch (e) { return false; } };

  // ---------- The tiles, as each look draws them ----------
  var EASE = "cubic-bezier(.3, .9, .3, 1)"; var SPRING = "cubic-bezier(.3, 1.5, .5, 1)";
  var colours = {
    paper: function (k) {
      var d = dark(); var c = bold() ? { correct: "#f5793a", present: "#85c0f9" } : d ? { correct: "#538d4e", present: "#b59f3b" } : { correct: "#6aaa64", present: "#c9b458" };
      if (c[k]) return [c[k], "#fff"]; if (k === "empty") return ["transparent", "transparent", d ? "#3a3a3c" : "#d3d6da"]; if (k === "typed") return ["transparent", d ? "#f5f5f0" : "#181818", d ? "#6a6a6c" : "#878a8c"];
      return [d ? "#3a3a3c" : "#787c7e", "#fff"];
    },
    playground: function (k) {
      var c = bold() ? { correct: "#f5793a", present: "#85c0f9" } : { correct: "#2fb86e", present: "#ffb71f" };
      return k === "correct" ? [c.correct, "#fff"] : k === "present" ? [c.present, "#4a2c00"] : k === "purple" ? ["#8b5cff", "#fff"] : k === "typed" ? ["#fff", "#2b1a4d"] : k === "empty" ? ["rgba(255,255,255,.55)", "transparent"] : [dark() ? "#5d4d8c" : "#9d92b8", "#fff"];
    },
  };
  var css = document.createElement("style");
  css.textContent =
    '@font-face { font-family: "Fredoka Fold"; font-weight: 300 700; src: url("/fonts/fredoka-latin-variable.woff2") format("woff2"); }' +
    "html.folding body *, html.folding body *::before, html.folding body *::after { animation-duration: 0s !important; animation-delay: 0s !important; transition: none !important; } html.folding .say { visibility: hidden; }" +
    ".fold { position: fixed; inset: 0; z-index: 2147483000; overflow: hidden; } .fold-bg { position: absolute; inset: 0; background: #f5f5f0; } [data-theme=dark] .fold-bg { background: #1b1917; }" +
    ".fold-t { position: absolute; left: 0; top: 0; width: 100px; height: 100px; transform-origin: 0 0; } .fold-f { position: absolute; inset: 0; display: grid; place-items: center; box-sizing: border-box; line-height: 1; }" +
    '.fold-paper { border-radius: 4px; font: 700 50px "IBM Plex Sans", system-ui, sans-serif; } .fold-playground { border-radius: 18px; font: 700 62px "Fredoka Fold", Fredoka, system-ui, sans-serif; box-shadow: inset 0 -9px 0 rgba(25, 10, 70, .13), inset 0 5px 0 rgba(255, 255, 255, .28); }' +
    /* The cards */
    ".looks { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; } .look-card { display: grid; gap: 8px; padding: 8px 8px 10px; border: 0; border-radius: 20px; background: var(--surface); color: var(--fg); font: inherit; text-align: left; cursor: pointer; box-shadow: inset 0 0 0 1px var(--border); -webkit-tap-highlight-color: transparent; transition: transform .12s, box-shadow .2s; }" +
    ".look-card:active { transform: scale(.975); } .look-card[aria-checked=true] { box-shadow: inset 0 0 0 3px var(--grape, var(--fg)); cursor: default; } .look-card:focus-visible { outline: 3px solid var(--grape, var(--fg)); outline-offset: 3px; }" +
    ".look-pic { position: relative; display: block; height: 84px; border-radius: 14px; overflow: hidden; } .look-pic img { width: 100%; height: 100%; object-fit: cover; display: block; transition: transform .5s " + SPRING + "; } .look-card:hover .look-pic img { transform: scale(1.06); }" +
    ".look-flat { background: #f5f5f0; display: grid; place-content: center; gap: 4px; } [data-theme=dark] .look-flat { background: #1b1917; box-shadow: inset 0 0 0 1px rgba(255, 255, 255, .08); } .look-flat span { display: flex; gap: 4px; } .look-flat i { width: 22px; height: 22px; display: grid; place-items: center; font: 700 12px \"IBM Plex Sans\", system-ui, sans-serif; color: #fff; background: #787c7e; border-radius: 2px; transition: transform .3s; } .look-flat .c { background: #6aaa64; } .look-flat .p { background: #c9b458; }" +
    ".look-card b { display: block; padding-left: 4px; font-size: 15px; font-weight: 600; line-height: 1.2; } .look-card small { display: block; padding-left: 4px; font-size: 13px; line-height: 1.25; color: var(--fg-secondary); }" +
    /* Hunch, peeking into Paper */
    ".peek { position: fixed; right: 0; bottom: calc(26px + env(safe-area-inset-bottom)); z-index: 60; width: 92px; height: 92px; padding: 0; border: 0; background: none; cursor: pointer; transform: translateX(105%) rotate(-14deg); transition: transform .7s " + SPRING + "; -webkit-tap-highlight-color: transparent; } .peek img { width: 92px; height: 92px; display: block; } .peek.in { transform: translateX(30%) rotate(-14deg); } .peek.in:hover { transform: translateX(16%) rotate(-10deg); }" +
    ".peek span { position: absolute; right: 84px; bottom: -2px; width: max-content; padding: 9px 14px; border-radius: 16px; background: #8b5cff; color: #fff; font: 600 14px/1.3 system-ui, sans-serif; transform: rotate(14deg) scale(0); transform-origin: 100% 100%; transition: transform .35s .55s " + SPRING + "; } .peek.in span { transform: rotate(14deg) scale(1); } .peek:focus-visible { outline: 3px solid #8b5cff; border-radius: 20px; }" +
    "@media (prefers-reduced-motion: reduce) { .peek, .peek span, .look-card, .look-pic img { transition: none; } }";
  document.head.appendChild(css);

  function face(look, t) {
    var f = document.createElement("span"); var c = colours[look](t.k); f.className = "fold-f fold-" + look; f.textContent = t.ch || ""; f.style.background = c[0]; f.style.color = c[1];
    if (c[2]) f.style.boxShadow = "inset 0 0 0 3px " + c[2]; return f;
  }
  var place = function (t) { return "translate(" + t.x.toFixed(2) + "px, " + t.y.toFixed(2) + "px) scale(" + (t.s / 100).toFixed(4) + ")"; };
  function draw(tiles, look, bg) {
    var box = document.createElement("div"); box.className = "fold"; box.setAttribute("aria-hidden", "true");
    var back = document.createElement("div"); back.className = "fold-bg"; back.style.opacity = bg; box.appendChild(back);
    var list = tiles.map(function (t) { var el = document.createElement("div"); el.className = "fold-t"; el.style.transform = place(t); var f = face(look, t); el.appendChild(f); box.appendChild(el); return { el: el, f: f, t: t }; });
    (document.body || root).appendChild(box); return { box: box, back: back, list: list };
  }
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var onScreen = function (t) { return t.y > -t.s && t.y < (window.gwHeight || innerHeight) && t.x > -t.s && t.x < innerWidth; };

  /** Paper settling: a soft rustle that falls when folding, and rises when popping up. */
  function rustle(ctx, up) {
    if (!ctx) return; var n = Math.floor(ctx.sampleRate * 0.55); var b = ctx.createBuffer(1, n, ctx.sampleRate); var d = b.getChannelData(0);
    for (var i = 0; i < n; i += 1) { var t = i / n; d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * Math.pow(t, up ? 1.5 : 0.6)) * (0.55 + 0.45 * Math.sin(t * 60 + Math.sin(t * 23) * 3)); }
    var s = ctx.createBufferSource(); var f = ctx.createBiquadFilter(); var g = ctx.createGain(); var now = ctx.currentTime; s.buffer = b; f.type = "bandpass"; f.Q.value = 0.7;
    f.frequency.setValueAtTime(up ? 900 : 3800, now); f.frequency.exponentialRampToValueAtTime(up ? 4200 : 700, now + 0.5); g.gain.value = 0.16; s.connect(f); f.connect(g); g.connect(ctx.destination); s.start();
  }

  // ---------- Arriving ----------
  var flight = null; var sheet = null;
  try { flight = JSON.parse(sessionStorage.getItem("gw_fold") || "null"); sessionStorage.removeItem("gw_fold"); } catch (e) { /* no storage */ }
  if (flight && Date.now() - flight.at > 15000) flight = null;
  if (flight) { root.classList.add("folding"); sheet = draw(flight.tiles, flight.from, 1); setTimeout(function () { if (sheet) done(); }, 7000); }
  function done() { if (sheet) sheet.box.remove(); sheet = null; root.classList.remove("folding"); }

  /** The new page is drawn underneath: move the tiles to `tiles` and uncover it. */
  async function land(tiles, reveal) {
    if (!sheet) return; var now = sheet; var goal = {}; tiles.filter(onScreen).forEach(function (t) { goal[t.r + ":" + t.c] = t; });
    await wait(40);
    now.list.forEach(function (o, i) {
      var g = goal[o.t.r + ":" + o.t.c]; var late = Math.min(160, i * 9); var fill = "forwards";
      if (!g) { o.el.animate([{ transform: place(o.t), opacity: 1 }, { transform: place({ x: o.t.x + o.t.s * 0.2, y: o.t.y + o.t.s * 0.2, s: o.t.s * 0.6 }), opacity: 0 }], { duration: 240, delay: late, easing: "ease-in", fill: fill }); return; }
      var f = face(HERE, g); f.style.opacity = 0; o.el.appendChild(f);
      o.el.animate([{ transform: place(o.t) }, { transform: place(g) }], { duration: 560, delay: late, easing: PAPER ? EASE : "cubic-bezier(.3, 1.25, .4, 1)", fill: fill });
      f.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, delay: late + 120, fill: fill }); o.f.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, delay: late + 260, fill: fill });
    });
    await wait(now.list.length ? 330 : 60);
    if (sheet !== now) return; root.classList.remove("folding"); if (reveal) reveal();
    now.back.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420, easing: "ease-out", fill: "forwards" });
    await wait(now.list.length ? 420 : 430);
    now.list.forEach(function (o) { o.el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: PAPER ? 90 : 200, fill: "forwards" }); }); await wait(210);
    if (sheet === now) done();
  }

  // ---------- Leaving ----------
  var page = {}; var going = false;
  async function go() {
    if (going) return; going = true; var to = PAPER ? "playground" : "paper";
    var url = (to === "paper" ? "/paper/" : "/") + location.search;
    var leave = function () { try { localStorage.setItem("gw_look", to); } catch (e) { /* not remembered */ } if (page.keep) page.keep(); location.replace(url); };
    if (still.matches || !root.animate) { leave(); return; }
    try {
      if (page.settle) await page.settle();
      var tiles = (page.tiles ? page.tiles() : []).filter(onScreen); var now = draw(tiles, HERE, 0);
      if (page.audio) rustle(page.audio(), to === "playground");
      now.list.forEach(function (o) { o.el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160, fill: "both" }); });
      if (page.fold) page.fold();
      // The camera may still be coming back from the menu: stay on the blocks.
      var until = performance.now() + (PAPER ? 0 : 720);
      (function follow() { if (performance.now() > until) return; page.tiles().forEach(function (t) { var o = now.list.find(function (q) { return q.t.r === t.r && q.t.c === t.c; }); if (o) { o.t = t; o.el.style.transform = place(t); } }); requestAnimationFrame(follow); })();
      now.back.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 340, delay: PAPER ? 60 : 420, easing: "ease-in-out", fill: "both" });
      await wait(PAPER ? 420 : 790);
      sessionStorage.setItem("gw_fold", JSON.stringify({ at: Date.now(), from: HERE, tiles: now.list.map(function (o) { return o.t; }), carry: page.carry ? page.carry() : null }));
      setTimeout(function () { now.box.remove(); going = false; if (page.unfold) page.unfold(); }, 6000); // only if the page never changes
    } catch (e) { /* the picture is a nicety: change anyway */ }
    leave();
  }

  /** Fetch the other look ahead of time, so changing doesn't wait. */
  var fetched = false;
  function warm() {
    if (fetched) return; fetched = true;
    (PAPER ? ["/app.js", "/buddy.js", "/vendor/play.js", "/styles.css", "/play.css", "/world.css"] : ["/paper/app.js", "/paper/styles.css"]).forEach(function (h) { var l = document.createElement("link"); l.rel = "prefetch"; l.href = h; document.head.appendChild(l); });
  }

  // ---------- The cards in the menu ----------
  function cards() {
    document.querySelectorAll("[data-looks]").forEach(function (el) {
      el.className = "looks"; el.setAttribute("role", "radiogroup"); el.setAttribute("aria-label", "How the game looks");
      var row = function (w, k) { return "<span>" + w.split("").map(function (c, i) { return '<i class="' + k[i] + '">' + c + "</i>"; }).join("") + "</span>"; };
      [["paper", "Paper", "Quiet and simple", '<span class="look-pic look-flat">' + row("CALM", "apac") + row("WORD", "cccc") + "</span>"], ["playground", "Playground", "A world with Hunch", '<span class="look-pic"><img src="/icons/look-playground.webp" alt="" loading="lazy" /></span>']].forEach(function (c) {
        var b = document.createElement("button"); b.type = "button"; b.className = "look-card"; b.setAttribute("role", "radio"); b.setAttribute("aria-checked", String(c[0] === HERE)); b.innerHTML = c[3] + "<span><b>" + c[1] + "</b><small>" + c[2] + "</small></span>";
        b.addEventListener("click", function () { if (c[0] !== HERE) go(); }); el.appendChild(b);
      });
      if ("IntersectionObserver" in window) new IntersectionObserver(function (l, o) { if (l[0].isIntersecting) { warm(); o.disconnect(); } }).observe(el);
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", cards); else cards();

  /** Once ever: Hunch looks in from the side of Paper's first screen. */
  function peek() {
    try { if (!PAPER || flight || localStorage.getItem("gw_peeked")) return; localStorage.setItem("gw_peeked", "1"); } catch (e) { return; }
    var b = document.createElement("button"); b.type = "button"; b.className = "peek"; b.setAttribute("aria-label", "Try Playground, the version with Hunch"); b.innerHTML = '<img src="/icons/3d/solo.webp" alt="" /><span>Psst. Want to see<br>my world?</span>';
    var away = function () { b.classList.remove("in"); setTimeout(function () { b.remove(); }, 800); };
    b.addEventListener("click", function () { away(); go(); }); document.body.appendChild(b);
    setTimeout(function () { b.classList.add("in"); warm(); }, 60); setTimeout(away, 11000);
    document.addEventListener("click", function (e) { if (!b.contains(e.target)) away(); }, { once: true });
  }

  // ---------- iPhone: behind Safari's bars ----------
  // From iOS 26 Safari draws its bars over the page, but hides pinned (fixed)
  // content there under a flat colour. Ordinary content shows through. So the
  // page is made a little taller than the screen, parked 100px down and locked,
  // and nothing that touches an edge is fixed: see html.under in the styles.
  function park() {
    var v = /iPhone/.test(navigator.userAgent) && /Version\/(\d+)/.exec(navigator.userAgent);
    var able = v && +v[1] >= 26 && !navigator.standalone;
    var field = null; var last = ""; var full = 0; var typing = false; var kbd = 0; var fullW = 0;
    // What's really between the bars. Browsers disagree about innerHeight, and
    // some change their bars, or shrink the page for the keyboard, without
    // saying so. A pinned box always knows; it's checked again all the time.
    var gauge = document.createElement("div"); gauge.setAttribute("aria-hidden", "true"); gauge.style.cssText = "position:fixed;inset:0;visibility:hidden;pointer-events:none;z-index:-9"; document.body.appendChild(gauge);
    var hold = function () { if (root.classList.contains("under") && Math.abs(scrollY - 100) > 1) scrollTo(0, 100); };
    var fit = function () {
      var box = gauge.getBoundingClientRect(); var vv = window.visualViewport; var free = Math.min(box.height, vv && vv.scale < 1.02 ? vv.height : box.height);
      // A focused field isn't enough: wait for the keyboard to take its share.
      // Turning the screen with a field still focused: the old full height no longer counts.
      if (!field || Math.round(box.width) !== fullW) { full = field ? Math.max(box.height, free) : free; fullW = Math.round(box.width); }
      var keys = Boolean(field) && full - free > 120; if (keys !== typing) { typing = keys; root.classList.toggle("typing", keys); mark(keys); if (keys) window.dispatchEvent(new Event("gwtyping")); }
      // Not parked (an iPad): how much of the bottom of the screen the keyboard covers, so panels can stand on it.
      // Safari scrolls the Playground's unscrollable page up to show the field; on a tablet it's put back, as the
      // panel itself moves up instead, and the scene stays where it was. Paper is an ordinary page: Safari's scroll stands.
      var flat = typing && vv && !root.classList.contains("under");
      var covered = flat ? Math.max(0, Math.round(box.height - vv.height - (TABLET ? 0 : vv.offsetTop))) : 0;
      if (covered !== kbd) { kbd = covered; root.style.setProperty("--kbd", covered + "px"); window.dispatchEvent(new Event("gwfit")); }
      if (TABLET && !PAPER && !root.classList.contains("under") && (window.scrollY || (vv && vv.offsetTop > 1))) window.scrollTo(0, 0);
      if (!able) return;
      var on = field ? root.classList.contains("under") : box.height > box.width;
      // While typing, the page is only as tall as the part the keyboard leaves.
      var h = Math.round(field && vv && vv.scale < 1.02 ? Math.min(box.height, vv.height) : box.height); var top = field && on && vv && vv.scale < 1.02 && Math.abs(scrollY - 100) < 2 ? Math.max(0, Math.round(vv.pageTop) - 100) : 0; // if Safari has slid the view on its own
      var now = [on, h, top, box.width].join(); if (now === last) { hold(); return; } last = now;
      root.classList.toggle("under", on); window.gwBleed = on ? { top: 72, bottom: 130 } : null; window.gwHeight = on ? h : 0;
      root.style.setProperty("--uh", h + "px"); document.body.style.top = on && top ? top + "px" : ""; void root.offsetHeight; hold();
      window.dispatchEvent(new Event("gwfit")); if (typing && (PAPER || field.closest(".local-names-grid"))) show();
    };
    // Scrolls the form only. scrollIntoView would move the page as well, and Safari keeps that.
    var show = function () { var f = field; setTimeout(function () {
      var box = f && f === field && f.closest(PAPER ? ".main-shell" : ".setup"); if (!box) return; var a = f.getBoundingClientRect(); var b = document.body.getBoundingClientRect();
      box.scrollBy({ top: a.top + a.height / 2 - (b.top + b.height * 0.5), behavior: "smooth" });
    }, 60); };

    // ---------- Typing on a phone ----------
    // Only the field and its button stay, right above the keyboard.
    var phone = function () { return TABLET || matchMedia("(pointer: coarse) and (max-width: 640px)").matches; };
    var mark = function (on) { document.querySelectorAll(".typing-keep, .typing-trim").forEach(function (e) { e.classList.remove("typing-keep", "typing-trim"); }); if (!on) return;
      var top = field.closest(".setup, .invite-join-panel"); if (!top) return; var e = field.closest(".local-names-grid") || field.closest(".name-tag, .field-group") || field;
      while (e && e !== top) { e.classList.add("typing-keep"); e.parentElement.classList.add("typing-trim"); e = e.parentElement; } };
    document.addEventListener("focusin", function (e) {
      var t = e.target; if (!/^(INPUT|TEXTAREA)$/.test(t.tagName) || /^(checkbox|range|radio|button)$/.test(t.type) || t.readOnly || !phone()) return;
      field = t; if (typing) mark(true); fit();
    });
    document.addEventListener("focusout", function () { setTimeout(function () { var a = document.activeElement; if (a && a !== field && /^(INPUT|TEXTAREA)$/.test(a.tagName)) return; if (a === field) return; field = null; fit(); }, 80); });
    document.addEventListener("keydown", function (e) { if (field && e.key === "Enter" && e.target === field) setTimeout(function () { if (field) field.blur(); }, 0); });

    try { if (able) history.scrollRestoration = "manual"; } catch (e) { /* old */ }
    fit(); addEventListener("resize", fit); if (window.visualViewport) { visualViewport.addEventListener("resize", fit); if (!able) visualViewport.addEventListener("scroll", fit); } if (!able) return;
    addEventListener("scroll", hold, { passive: true }); addEventListener("pageshow", fit); addEventListener("load", fit);
    if (window.visualViewport) { visualViewport.addEventListener("scroll", fit); }
    if (window.ResizeObserver) new ResizeObserver(fit).observe(gauge);
    setInterval(function () { if (!document.hidden) fit(); }, 400);
    document.querySelectorAll("html > .fold").forEach(function (f) { document.body.appendChild(f); });
  }

  window.Look = { side: side, tablet: TABLET, park: park, here: HERE, page: page, go: go, land: land, peek: peek, arriving: Boolean(flight), carried: flight ? flight.carry : null };
})();
