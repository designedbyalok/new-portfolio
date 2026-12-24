/*!
 * edge-to-edge: fill the whole phone screen, behind the browser's bars, with
 * nothing clipped. MIT, Alok Kumar, https://designedbyalok.com/ideas/edge-to-edge
 *
 *   edgeToEdge.start({ top: 72, bottom: 130 })  first thing in <body>; returns stop()
 *   edgeToEdge.height()   px free between the bars (and above the keyboard)
 *   edgeToEdge.bleed()    { top, bottom }: extra px drawn behind the bars
 *   edgeToEdge.active()   is the page parked?
 *   edgeToEdge.typing()   is the on-screen keyboard open?
 *
 * Options: top, bottom (px drawn behind each bar), park (false: keyboard only),
 * scrollRoot (selector of the box that scrolls while parked: keeps the place on rotation)
 *
 * Sets --e2e-height, --e2e-top, --e2e-bottom and --e2e-keyboard on <html>, the classes `e2e`
 * (parked) and `e2e-typing` (keyboard open), and fires `e2echange` on window.
 */
(function (root, make) {
  var api = make(); if (typeof module === "object" && module.exports) module.exports = api; root.edgeToEdge = api;
})(typeof window === "undefined" ? globalThis : window, function () {
  "use strict";
  var PARK = 100; // how far down the page is parked: must match the CSS
  var state = { on: false, height: 0, top: 0, bottom: 0, typing: false };
  var stop = null;

  /** Where bars are drawn over the page: iPhone, iOS 26 on, in a browser tab. */
  function overlaid() {
    var ua = navigator.userAgent;
    if (!/iPhone/.test(ua) || navigator.standalone) return false;
    var safari = /Version\/(\d+)/.exec(ua);
    if (safari) return Number(safari[1]) >= 26;
    // Chrome replaces Safari's Version token. Some iPhones also freeze the OS
    // token at 18, so check for the newer WebKit layout engine in that case.
    var os = /iPhone OS (\d+)/.exec(ua);
    return /CriOS\//.test(ua) && (Number(os && os[1]) >= 26 ||
      (CSS.supports("-webkit-touch-callout", "none") && CSS.supports("anchor-name", "--qd")));
  }
  function isField(el) {
    return Boolean(el) && /^(INPUT|TEXTAREA)$/.test(el.tagName) && !/^(checkbox|radio|range|button|submit|reset|color|file)$/.test(el.type) && !el.readOnly;
  }

  function start(options) {
    if (typeof window === "undefined" || !document.body) return function () {};
    if (stop) stop();
    var opts = options || {}; var html = document.documentElement; var vv = window.visualViewport;
    var able = opts.park !== false && overlaid(); var field = null; var rest = 0; var last = ""; var wide = 0; var seen = 0; var offs = [];
    var listen = function (target, type, fn, o) { target.addEventListener(type, fn, o); offs.push(function () { target.removeEventListener(type, fn, o); }); };

    // Browsers disagree about innerHeight, and some resize their bars without
    // saying so. A pinned box always has the true size, so measure that.
    var gauge = document.createElement("div"); gauge.setAttribute("aria-hidden", "true");
    gauge.style.cssText = "position:fixed;inset:0;visibility:hidden;pointer-events:none;z-index:-1"; document.body.appendChild(gauge);

    function hold() { if (state.on && Math.abs(window.scrollY - PARK) > 1) window.scrollTo(0, PARK); }

    function fit() {
      // Closing a sheet can queue a focusout just before a new scene starts.
      if (!gauge.isConnected) return;
      var box = gauge.getBoundingClientRect(); var zoomed = vv && vv.scale > 1.02;
      var free = Math.round(vv && !zoomed ? Math.min(box.height, vv.height) : box.height);
      if (!field) rest = free;
      // A focused field isn't proof of a keyboard: wait until space has gone.
      var typing = Boolean(field) && rest - free > 120;
      var on = able && (field ? state.on : box.height > box.width);
      var height = Math.round(field ? free : box.height);
      // If Safari slid the view by itself, follow it.
      var slid = on && field && vv && !zoomed && Math.abs(window.scrollY - PARK) < 2 ? Math.max(0, Math.round(vv.pageTop) - PARK) : 0;
      // Not parked: how much of a fixed element at the bottom the keyboard covers.
      var covered = typing && !on && vv ? Math.max(0, Math.round(box.height - vv.height - vv.offsetTop)) : 0;
      var now = [on, height, typing, slid, covered, Math.round(box.width)].join();
      if (now === last) { hold(); return; }
      // Turning the phone moves scrolling between the window and scrollRoot. Read
      // the place before the styles change. PARK is never part of it.
      var panel = state.on !== on && opts.scrollRoot && document.querySelector(opts.scrollRoot);
      // Safari has already reset the window by now, so fall back to what was seen.
      var place = panel ? (on ? window.scrollY || seen : panel.scrollTop) : 0;
      if (panel) seen = 0;
      wide = window.innerWidth; last = now; state.on = on; state.height = height; state.typing = typing;
      state.top = on ? (opts.top == null ? 72 : opts.top) : 0; state.bottom = on ? (opts.bottom == null ? 130 : opts.bottom) : 0;
      html.classList.toggle("e2e", on); html.classList.toggle("e2e-typing", typing);
      html.style.setProperty("--e2e-height", height + "px"); html.style.setProperty("--e2e-top", state.top + "px"); html.style.setProperty("--e2e-bottom", state.bottom + "px"); html.style.setProperty("--e2e-keyboard", covered + "px");
      document.body.style.top = slid ? slid + "px" : ""; html.style.setProperty("--e2e-slid", slid + "px");
      void html.offsetHeight; hold();
      if (panel) { if (on) panel.scrollTop = place; else window.scrollTo(0, place); }
      window.dispatchEvent(new CustomEvent("e2echange", { detail: { active: on, height: height, typing: typing } }));
      if (typing) reveal();
    }

    /** Brings the field into view by moving its own scrolling box, never the page. */
    function reveal() {
      var f = field; window.setTimeout(function () {
        var box = gauge.isConnected && f && f === field && f.closest(".e2e-scroll"); if (!box) return;
        var a = f.getBoundingClientRect(); var middle = document.body.getBoundingClientRect().top + state.height / 2;
        box.scrollBy({ top: a.top + a.height / 2 - middle, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      }, 60);
    }

    listen(document, "focusin", function (e) { if (!isField(e.target)) return; field = e.target; fit(); if (state.typing) reveal(); });
    listen(document, "focusout", function () { window.setTimeout(function () { if (isField(document.activeElement)) return; field = null; fit(); }, 80); });
    listen(window, "resize", fit); listen(window, "pageshow", fit); listen(window, "load", fit);
    if (vv) { listen(vv, "resize", fit); listen(vv, "scroll", fit); }
    if (able) {
      listen(window, "scroll", function () { if (!state.on && window.innerWidth === wide) seen = window.scrollY; hold(); }, { passive: true });
      try { history.scrollRestoration = "manual"; } catch (e) { /* older browsers */ }
      // The safety net for bars that change size in silence.
      var timer = window.setInterval(function () { if (!document.hidden) fit(); }, 400); offs.push(function () { window.clearInterval(timer); });
    }
    if (window.ResizeObserver) { var ro = new ResizeObserver(fit); ro.observe(gauge); offs.push(function () { ro.disconnect(); }); }
    fit();

    stop = function () {
      offs.forEach(function (f) { f(); }); gauge.remove(); stop = null; state.on = state.typing = false; state.top = state.bottom = 0;
      html.classList.remove("e2e", "e2e-typing"); ["--e2e-height", "--e2e-top", "--e2e-bottom", "--e2e-keyboard", "--e2e-slid"].forEach(function (p) { html.style.removeProperty(p); }); document.body.style.top = "";
    };
    return stop;
  }

  return {
    start: start,
    active: function () { return state.on; },
    typing: function () { return state.typing; },
    height: function () { return state.height || (typeof window === "undefined" ? 0 : window.innerHeight); },
    bleed: function () { return { top: state.top, bottom: state.bottom }; },
  };
});
