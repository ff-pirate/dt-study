/* Deutsch Trainer study mode (spike S1, D120). Plain JavaScript, no build step, no libraries.
   Reads data/cards.json (blocks made by scripts/build_miniapp_bundle.py) and lays the card out full screen. */
"use strict";
(() => {
  const tg = (window.Telegram && window.Telegram.WebApp) || null;
  const $ = (id) => document.getElementById(id);
  const MIN_SIZE = 17, MAX_SIZE = 34, EXT_SIZE = 17;
  const PAGE_VERSION = "S1.4";
  const GUESS_SAFE = 34, GUESS_CONTENT = 38;  // used in full screen when Telegram reports no insets (px)
  const LANG_LABEL = { both: "RU+EN", ru: "RU", en: "EN" }, LANG_NEXT = { both: "ru", ru: "en", en: "both" };
  const IDLE_MS = 10 * 60 * 1000;  // the screen lock is released after this long without a touch
  const OUT_MS = 90, IN_MS = 130;  // card slide: out, then in

  const state = { cards: [], i: 0, view: "f", lang: "both", awake: true, full: true, native: true, top: 0, imm: false, manifest: null, sw: "not started" };
  const diag = { layout: "not measured", wake: "not used", fullscreen: "not requested", native: "off", errors: [] };
  let lock = null, idleTimer = null, idleReleased = false, busy = false;

  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem("dt-study-2") || "{}");
      for (const key of ["i", "view", "lang", "awake", "full", "native", "top", "imm"]) if (key in saved) state[key] = saved[key];
    } catch (e) { /* storage may be unavailable; defaults are fine */ }
  }
  function save() {
    try {
      const { i, view, lang, awake, full, native, top, imm } = state;
      localStorage.setItem("dt-study-2", JSON.stringify({ i, view, lang, awake, full, native, top, imm }));
    } catch (e) { /* ignore */ }
  }

  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function lines(cls, list) {
    const box = el("div", cls);
    for (const line of list) if (line) box.appendChild(el("div", "", line));
    return box;
  }

  function renderBlock(b) {
    switch (b.t) {
      case "word": return el("div", "word", b.text);
      case "forms": return el("div", "forms", b.text);
      case "gov": return lines("gov", b.lines);
      case "meaning": return lines("meaning", b.lines);
      case "quiet": return lines("quiet", b.lines);
      case "related": return lines("related", b.lines);
      case "note": return el("div", "note", b.text);
      case "footer": return el("div", "footer", b.text);
      case "colloc": {
        const box = el("div", "colloc");
        for (const item of b.items) {
          const row = el("div", "item");
          row.appendChild(el("div", "de" + (item.key ? " key" : ""), item.de));
          row.appendChild(el("div", "tr", item.tr));
          if (item.note) row.appendChild(el("div", "note", item.note));
          box.appendChild(row);
        }
        return box;
      }
      case "example": {
        const box = el("div", "example");
        box.appendChild(el("div", "de" + (b.key ? " key" : ""), b.de));
        for (const t of b.tr) box.appendChild(el("div", "tr", t));
        if (b.note) box.appendChild(el("div", "note", b.note));
        return box;
      }
      case "question": {
        const box = el("div", "question");
        box.appendChild(el("div", "note", b.cue));
        box.appendChild(el("div", "de", b.de));
        for (const t of b.tr) box.appendChild(el("div", "tr", t));
        return box;
      }
      default: return el("div", "", "");
    }
  }

  /* Largest font size (px) at which the focus card fits without scrolling; the extended card uses a fixed size. */
  function fit(card) {
    if (state.view === "e") {
      card.classList.add("long");
      card.style.setProperty("--size", EXT_SIZE + "px");
      return EXT_SIZE;
    }
    card.classList.remove("long");
    let size = MAX_SIZE;
    for (; size > MIN_SIZE; size -= 1) {
      card.style.setProperty("--size", size + "px");
      if (card.scrollHeight <= card.clientHeight + 1) break;
    }
    card.style.setProperty("--size", size + "px");
    return size;
  }

  /* In full screen Telegram draws its own controls (status bar, Back, the menu capsule) over the page. The card
     starts below them; the small page controls sit in the free middle of Telegram's control row. */
  function layout() {
    const s = (tg && tg.safeAreaInset) || {}, c = (tg && tg.contentSafeAreaInset) || {};
    const full = !!(tg && tg.isFullscreen);
    let safe = s.top || 0, content = c.top || 0, guessed = false;
    if (full && safe + content < 40) { safe = GUESS_SAFE; content = GUESS_CONTENT; guessed = true; }
    const row = full ? Math.max(30, content + state.top) : 0;
    const root = document.documentElement.style;
    root.setProperty("--safe-top", safe + "px");
    root.setProperty("--head-h", row + "px");
    document.body.classList.toggle("shared", full);
    diag.layout = `${full ? "shared row" : "own row"}, status ${safe}px, telegram row ${content}px${guessed ? " (guessed)" : ""}, adjust ${state.top}px`;
    const label = $("topval");
    if (label) label.textContent = (state.top > 0 ? "+" : "") + state.top;
  }
  function refresh() { layout(); show(); }

  /* Immersive: the page hides its own controls (Telegram's Back pill, menu capsule and status bar stay; the page cannot
     remove them). A thin line at the bottom shows the place; double-tap the card to bring the controls back. */
  function hint(text) {
    toast(text);
    setTimeout(() => { if ($("toast").textContent === text) toast(""); }, 2800);
  }
  function applyImmersive() {
    document.body.classList.toggle("immersive", state.imm);
    applyButtons();
    show();
  }
  let lastToggle = 0;
  function setImmersive(on, announce) {
    lastToggle = Date.now();
    state.imm = on;
    save();
    applyImmersive();
    if (announce) hint(on ? "Controls hidden. Double-tap the card to show them. Swipe up for More, down for Focus." : "");
  }

  function show() {
    const data = state.cards[state.i];
    if (!data) return;
    const card = $("card");
    card.replaceChildren(...data[state.view][state.lang].map(renderBlock));
    card.scrollTop = 0;
    const size = fit(card);
    diag.lastSize = size;
    $("pos").textContent = `${state.i + 1} / ${state.cards.length}`;
    $("prog").firstElementChild.style.width = `${((state.i + 1) / state.cards.length) * 100}%`;
    $("lang").textContent = LANG_LABEL[state.lang] || "RU+EN";
    $("v-f").classList.toggle("on", state.view === "f");
    $("v-e").classList.toggle("on", state.view === "e");
    save();
  }

  function reduceMotion() {
    return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }
  /* Next / Back: the card slides out, the next one slides in from the other side. A swipe has already moved
     the card with the finger, so the slide continues from where it is. */
  function go(step) {
    const n = state.cards.length;
    if (!n || busy) return;
    const next = (state.i + step + n) % n;
    if (tg && tg.HapticFeedback) tg.HapticFeedback.impactOccurred("light");
    const card = $("card");
    if (reduceMotion() || n === 1) { state.i = next; show(); return; }
    busy = true;
    const dir = step > 0 ? -1 : 1;  // the card leaves to the left on Next
    const far = Math.round(card.clientWidth * 0.3);
    card.style.transition = `transform ${OUT_MS}ms ease-in, opacity ${OUT_MS}ms ease-in`;
    card.style.transform = `translateX(${dir * far}px)`;
    card.style.opacity = "0";
    setTimeout(() => {
      state.i = next;
      show();
      card.style.transition = "none";
      card.style.transform = `translateX(${-dir * far}px)`;
      void card.offsetWidth;  // apply the start position before the slide in
      card.style.transition = `transform ${IN_MS}ms ease-out, opacity ${IN_MS}ms ease-out`;
      card.style.transform = "";
      card.style.opacity = "";
      setTimeout(() => { card.style.transition = ""; busy = false; }, IN_MS + 20);
    }, OUT_MS);
  }
  function exit() {
    if (tg && tg.close) tg.close();
    else if (history.length > 1) history.back();
  }
  function setView(view) { state.view = view; show(); }

  /* ----- screen on ----- */
  async function awakeOn() {
    if ("wakeLock" in navigator) {
      try {
        lock = await navigator.wakeLock.request("screen");
        diag.wake = "Wake Lock held";
        lock.addEventListener("release", () => { diag.wake = "Wake Lock released"; lock = null; });
        return;
      } catch (e) { diag.wake = "Wake Lock refused (" + e.name + ")"; }
    } else {
      diag.wake = "Wake Lock API missing";
    }
    const ok = await KeepAwakeVideo.start();
    diag.wake += ok ? "; video fallback playing" : "; video fallback blocked (needs a tap)";
  }
  function awakeOff() {
    if (lock) { lock.release(); lock = null; }
    KeepAwakeVideo.stop();
    diag.wake = "off";
  }
  function toast(text) {
    const t = $("toast");
    t.textContent = text;
    t.hidden = !text;
  }
  function idleStop() {
    idleReleased = true;
    awakeOff();
    diag.wake = "released after 10 min idle (a touch turns it on again)";
    toast("Screen may sleep now (10 min without a touch). Touch the card to keep it on.");
  }
  function armIdle() {
    clearTimeout(idleTimer);
    idleTimer = state.awake ? setTimeout(idleStop, IDLE_MS) : null;
  }
  /* Any touch or key restarts the 10 minutes, and brings the lock back if the timer had released it. */
  function activity() {
    if (!state.awake) return;
    if (idleReleased) { idleReleased = false; toast(""); applyAwake(); return; }
    armIdle();
  }
  async function applyAwake() {
    idleReleased = false;
    toast("");
    if (state.awake) await awakeOn(); else awakeOff();
    armIdle();
  }

  /* ----- Telegram integration ----- */
  function nativeSupported() {
    return !!(tg && tg.MainButton && tg.SecondaryButton && tg.BackButton && tg.isVersionAtLeast && tg.isVersionAtLeast("7.10"));
  }
  function applyButtons() {
    const useNative = state.native && nativeSupported();
    $("bar").hidden = useNative;
    diag.native = useNative ? "native buttons" : (tg ? "page buttons (native off or too old)" : "page buttons (not in Telegram)");
    if (!tg || !nativeSupported()) return;
    if (useNative && !state.imm) {
      tg.MainButton.setParams({ text: "Next \u203A", is_visible: true });
      tg.SecondaryButton.setParams({ text: "\u2039 Back", is_visible: true, position: "left" });
      tg.BackButton.show();
    } else {
      tg.MainButton.hide();
      tg.SecondaryButton.hide();
      tg.BackButton.show();
    }
  }
  function applyFullscreen() {
    if (!tg) return;
    try {
      if (state.full && tg.isVersionAtLeast("8.0") && !tg.isFullscreen) { tg.requestFullscreen(); diag.fullscreen = "requested"; }
      else if (!state.full && tg.isFullscreen) { tg.exitFullscreen(); diag.fullscreen = "left"; }
    } catch (e) { diag.fullscreen = "error " + e.message; }
  }
  function startTelegram() {
    if (!tg) return;
    tg.ready();
    tg.expand();
    if (tg.disableVerticalSwipes) tg.disableVerticalSwipes();
    tg.MainButton.onClick(() => go(1));
    if (tg.SecondaryButton) tg.SecondaryButton.onClick(() => go(-1));
    tg.BackButton.onClick(exit);
    tg.onEvent("fullscreenChanged", () => { diag.fullscreen = tg.isFullscreen ? "on" : "off"; refresh(); });
    tg.onEvent("fullscreenFailed", (e) => { diag.fullscreen = "failed (" + ((e && e.error) || "?") + ")"; });
    for (const name of ["viewportChanged", "safeAreaChanged", "contentSafeAreaChanged"]) tg.onEvent(name, refresh);
    applyButtons();
    applyFullscreen();
    layout();
  }

  /* ----- report for the owner to send back ----- */
  function fitAll() {
    const card = $("card");
    const view = state.view, i = state.i;
    const sizes = [], long = [];
    state.view = "f";
    state.cards.forEach((c, idx) => { state.i = idx; card.replaceChildren(...c.f[state.lang].map(renderBlock)); sizes.push(fit(card)); });
    state.view = "e";
    state.cards.forEach((c, idx) => {
      state.i = idx; card.replaceChildren(...c.e[state.lang].map(renderBlock)); fit(card);
      if (card.scrollHeight > card.clientHeight + 1) long.push(c.lemma);
    });
    state.view = view; state.i = i; show();
    return { sizes, long };
  }
  function report() {
    const f = fitAll();
    const safe = tg && tg.safeAreaInset ? JSON.stringify(tg.safeAreaInset) : "n/a";
    const content = tg && tg.contentSafeAreaInset ? JSON.stringify(tg.contentSafeAreaInset) : "n/a";
    const out = [
      `page ${PAGE_VERSION}, data version: ${state.manifest ? state.manifest.data_version : "?"}  app ${state.manifest ? state.manifest.app_version : "?"}`,
      `Telegram: ${tg ? tg.version + " on " + tg.platform : "not inside Telegram"}`,
      `screen: ${window.innerWidth}x${window.innerHeight} px, card area ${$("card").clientHeight} px, scheme ${tg ? tg.colorScheme : "?"}`,
      `safe area ${safe}, content safe area ${content}`,
      `full screen: ${tg ? (tg.isFullscreen ? "on" : "off") : "n/a"} (${diag.fullscreen})`,
      `layout: ${diag.layout}`,
      `buttons: ${diag.native}`,
      `keep screen on: ${state.awake ? "on" : "off"}, ${diag.wake} (limit 10 min idle)`,
      `immersive: ${state.imm ? "on" : "off"} (double-tap the card)`,
      `animation: ${reduceMotion() ? "off (reduced motion)" : "on"}`,
      `offline cache: ${state.sw}, online ${navigator.onLine}`,
      `focus font size per card (max ${MAX_SIZE}, min ${MIN_SIZE}): ${f.sizes.join(" ")}`,
      `More view scrolls inside the card for ${f.long.length} of ${state.cards.length} cards (expected for long cards)`,
    ];
    if (diag.errors.length) out.push("errors: " + diag.errors.join(" | "));
    return out.join("\n");
  }

  /* ----- wiring ----- */
  function openSheet() {
    $("awake").checked = state.awake;
    $("full").checked = state.full;
    $("native").checked = state.native;
    $("imm").checked = state.imm;
    for (const b of document.querySelectorAll("#langs button")) b.classList.toggle("on", b.dataset.lang === state.lang);
    $("sheet").hidden = false;
    $("report").textContent = report();
  }
  function wire() {
    $("next").onclick = () => go(1);
    $("prev").onclick = () => go(-1);
    $("exit").onclick = exit;
    $("v-f").onclick = () => setView("f");
    $("v-e").onclick = () => setView("e");
    $("lang").onclick = () => { state.lang = LANG_NEXT[state.lang] || "both"; save(); show(); };
    $("gear").onclick = openSheet;
    $("close").onclick = () => { $("sheet").hidden = true; };
    $("copy").onclick = async () => {
      const text = $("report").textContent;
      try { await navigator.clipboard.writeText(text); $("copy").textContent = "Copied"; }
      catch (e) { $("copy").textContent = "Select and copy by hand"; }
    };
    $("awake").onchange = async (e) => { state.awake = e.target.checked; save(); await applyAwake(); $("report").textContent = report(); };
    $("full").onchange = (e) => { state.full = e.target.checked; save(); applyFullscreen(); };
    $("top-less").onclick = () => { state.top = Math.max(-16, state.top - 4); save(); refresh(); };
    $("top-more").onclick = () => { state.top = Math.min(40, state.top + 4); save(); refresh(); };
    $("imm").onchange = (e) => { setImmersive(e.target.checked, false); $("report").textContent = report(); };
    // a touch double-tap may also raise dblclick: ignore that second event
    $("card").addEventListener("dblclick", () => { if (Date.now() - lastToggle > 800) setImmersive(!state.imm, true); });
    $("native").onchange = (e) => { state.native = e.target.checked; save(); applyButtons(); show(); };
    for (const b of document.querySelectorAll("#langs button")) b.onclick = () => { state.lang = b.dataset.lang; save(); openSheet(); show(); };
    // swipe left / right: the card follows the finger, then slides away (or springs back)
    let x0 = 0, y0 = 0, t0 = 0, top0 = 0, drag = false, tracking = false, lastTap = 0, lastX = 0, lastY = 0;
    const card = $("card");
    const spring = () => {
      card.style.transition = `transform ${IN_MS}ms ease-out, opacity ${IN_MS}ms ease-out`;
      card.style.transform = "";
      card.style.opacity = "";
      setTimeout(() => { if (!busy) card.style.transition = ""; }, IN_MS + 20);
    };
    card.addEventListener("touchstart", (e) => {
      if (busy) return;
      x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; t0 = Date.now(); top0 = card.scrollTop; drag = false; tracking = true;
    }, { passive: true });
    card.addEventListener("touchmove", (e) => {
      if (!tracking || busy) return;
      const dx = e.touches[0].clientX - x0, dy = e.touches[0].clientY - y0;
      if (!drag && Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy) * 1.5) drag = true;
      if (drag && !reduceMotion()) {
        card.style.transition = "none";
        card.style.transform = `translateX(${dx * 0.6}px)`;
        card.style.opacity = String(1 - Math.min(Math.abs(dx) / card.clientWidth, 0.6));
      }
    }, { passive: true });
    card.addEventListener("touchend", (e) => {
      if (!tracking) return;
      tracking = false;
      const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
      if (Math.abs(dx) > 60 && Math.abs(dy) < 60) go(dx < 0 ? 1 : -1);
      else if (drag) spring();
      else if (state.imm && Math.abs(dy) > 80 && Math.abs(dx) < 40) {
        // hidden controls: swipe up shows More, swipe down (from the top of the card) shows Focus
        if (dy < 0 && state.view === "f") setView("e");
        else if (dy > 0 && state.view === "e" && top0 === 0) setView("f");
      } else if (Math.abs(dx) < 10 && Math.abs(dy) < 10 && Date.now() - t0 < 300) {
        const now = Date.now();
        if (now - lastTap < 350 && Math.abs(x0 - lastX) < 40 && Math.abs(y0 - lastY) < 40) { lastTap = 0; setImmersive(!state.imm, true); }
        else { lastTap = now; lastX = x0; lastY = y0; }
      }
      drag = false;
    }, { passive: true });
    card.addEventListener("touchcancel", () => { tracking = false; if (drag) spring(); drag = false; }, { passive: true });
    for (const name of ["pointerdown", "keydown"]) document.addEventListener(name, activity, { passive: true });
    document.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); });
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && state.awake) applyAwake(); });
    // a video fallback may need one touch to be allowed to play
    document.addEventListener("pointerdown", () => { if (state.awake && !lock && !KeepAwakeVideo.active()) applyAwake(); }, { once: true });
  }

  async function registerWorker() {
    if (!("serviceWorker" in navigator)) { state.sw = "service workers not supported"; return; }
    try {
      const reg = await navigator.serviceWorker.register("sw.js");
      await navigator.serviceWorker.ready;
      const names = await caches.keys();
      state.sw = `ready (${reg.active ? "active" : "waiting"}), caches: ${names.length}`;
    } catch (e) { state.sw = "failed: " + e.message; diag.errors.push("sw " + e.message); }
  }

  async function main() {
    load();
    wire();
    try {
      const res = await fetch("data/cards.json");
      state.cards = (await res.json()).cards;
      state.manifest = await (await fetch("data/manifest.json")).json();
    } catch (e) {
      $("card").textContent = "Cards could not be loaded. Open once with a connection.";
      diag.errors.push("data " + e.message);
      return;
    }
    if (state.i >= state.cards.length) state.i = 0;
    startTelegram();
    if (!tg) applyButtons();
    applyImmersive();
    refresh();
    registerWorker();
    if (state.awake) applyAwake();
  }
  main();
})();
