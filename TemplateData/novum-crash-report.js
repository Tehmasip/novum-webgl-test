// Keeps a short record of how the game is doing, so a crash on a player's computer leaves something to look at.
//
// - Shows a clear message with "Reload game" and "Copy details" when the game stops.
// - Keeps the last reports in this browser. In the browser console: novumCrash.reports()
// - Notices on the next visit when the whole tab died, which no page can report while it happens.
// - Sends reports only if window.NOVUM_CRASH_REPORT_URL is set (see index.html).
//
// A page other than this template's index.html needs the same calls: start(canvas) before the game loads,
// errorHandler: novumCrash.onError in the config, loaded() at progress 1, setGame(instance) in then, onStartFailed in catch.
//
// Reports hold no account data. Link parameters, tokens and email addresses are removed.
window.novumCrash = (function () {
  "use strict";

  var REPORTS_KEY = "novum.crash.reports";
  var SESSION_KEY = "novum.crash.session.";
  var MAX_REPORTS = 5;
  var SAMPLE_MS = 10000;
  var DEAD_AFTER_MS = 5 * 60000; // Only for browsers without navigator.locks.

  var startedAt = Date.now();
  var id = startedAt.toString(36) + Math.random().toString(36).slice(2, 8);
  var unity = null;
  var leaving = false;
  var loaded = false;
  var openBox = null; // { box, kind, canContinue }
  var latest = null;
  var history = []; // About one memory reading per minute.
  var logs = [];
  var seen = {};
  var minorCount = 0;
  var gpu = "";

  function clean(value, max) {
    var text;
    try { text = String(value); } catch (e) { text = "unreadable"; }
    return text
      .slice(0, 8000)
      .replace(/((?:https?|wss?):\/\/[^\s?#"')]+)[?#][^\s"')]*/g, "$1")
      .replace(/\beyJ[\w-]+\.[\w-]+(\.[\w-]*)?/g, "[token]")
      .replace(/\b(bearer|otp)(\s+)[^\s"'\\,;&}]+/gi, "$1$2[removed]")
      .replace(/([\w-]{0,40}(?:token|ticket|password|secret|otp|authorization|api_?key)[\w-]{0,40})((?:\\*["'])?\s*[:=]\s*(?:\\*["'])?)[^\s"'\\,;&}]+/gi, "$1$2[removed]")
      .replace(/[^\s@"'<>=:]+@[^\s@"'<>]+\.[a-z]{2,}/gi, "[email]")
      .slice(0, max || 2000);
  }

  function store(key, value) {
    try {
      if (value === null) localStorage.removeItem(key);
      else localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {} // Private window or full storage.
  }
  function load(key) {
    try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; }
  }
  function megabytes(bytes) { return Math.round(bytes / 1048576); }

  function sample() {
    var now = { minute: Math.round((Date.now() - startedAt) / 6000) / 10 };
    try {
      if (unity) {
        var m = unity.GetMetricsInfo();
        now.gameMemoryMB = megabytes(m.totalWASMHeapSize);
        now.gameMemoryUsedMB = megabytes(m.usedWASMHeapSize);
        now.fps = Math.round(m.movingAverageFps);
      }
    } catch (e) {}
    try { if (performance.memory) now.pageMemoryMB = megabytes(performance.memory.usedJSHeapSize); } catch (e) {}
    // After a crash the game can no longer be asked, so the reading before it stays the latest one.
    if (latest && latest.gameMemoryMB && !now.gameMemoryMB) return latest;
    latest = now;
    var last = history[history.length - 1];
    if (!last || now.minute - last.minute >= 0.95) {
      history.push(now);
      if (history.length > 90) history.splice(1, 1); // Keep the first reading to compare with.
    }
    return now;
  }

  function describe(kind, message, stack) {
    return {
      kind: kind,
      message: clean(message, 1000),
      stack: clean(stack || "", 2000),
      when: new Date().toISOString(),
      minutesPlayed: Math.round((Date.now() - startedAt) / 6000) / 10,
      latest: latest,
      history: history,
      tabHidden: document.hidden,
      page: location.origin + location.pathname,
      build: document.lastModified,
      browser: navigator.userAgent,
      gpu: gpu,
      deviceMemoryGB: navigator.deviceMemory || null,
      screen: innerWidth + "x" + innerHeight + " @" + (window.devicePixelRatio || 1),
      recentErrors: logs.slice()
    };
  }

  function keep(report) {
    var all = load(REPORTS_KEY);
    if (!Array.isArray(all)) all = [];
    all.push(report);
    while (all.length > MAX_REPORTS) {
      // Small errors and tabs closed in the background go first, so they never push out a real crash.
      var minor = all.findIndex(function (r) { return r.kind === "minor" || r.kind === "closed in the background"; });
      all.splice(Math.max(minor, 0), 1);
    }
    store(REPORTS_KEY, all);

    var url = window.NOVUM_CRASH_REPORT_URL;
    if (!url) return;
    try {
      // Plain text, so the browser does not need a CORS preflight. The body is JSON.
      var body = new Blob([JSON.stringify(report)], { type: "text/plain" });
      if (!navigator.sendBeacon || !navigator.sendBeacon(url, body))
        fetch(url, { method: "POST", body: body, keepalive: true, credentials: "omit" }).catch(function () {});
    } catch (e) {}
  }

  function show(title, text, report, canContinue) {
    // A final stop replaces a box that still offers to go on.
    if (openBox && (canContinue || !openBox.canContinue)) return;
    closeBox();
    try { if (document.exitPointerLock) document.exitPointerLock(); } catch (e) {}

    var box = document.createElement("div");
    box.id = "novum-crash";
    box.setAttribute("role", "alertdialog");
    box.setAttribute("aria-label", title);
    box.style.cssText = "position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;" +
      "background:rgba(12,16,34,.82);font:16px/1.5 system-ui,sans-serif;color:#fff";
    var card = document.createElement("div");
    card.style.cssText = "box-sizing:border-box;width:min(440px,92vw);padding:28px;border-radius:16px;background:#232a4a;text-align:center";
    var heading = document.createElement("div");
    heading.textContent = title;
    heading.style.cssText = "font-size:21px;font-weight:600;margin-bottom:8px";
    var body = document.createElement("div");
    body.textContent = text;
    body.style.cssText = "margin-bottom:20px;color:#d5daf0";
    card.appendChild(heading);
    card.appendChild(body);

    function button(label, color, click) {
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = label;
      b.style.cssText = "margin:4px;padding:10px 18px;border:0;border-radius:10px;font:inherit;cursor:pointer;color:#fff;background:" + color;
      b.addEventListener("click", function () { click(b); });
      card.appendChild(b);
      return b;
    }
    var first = button("Reload game", "#5468ff", function () { location.reload(); });
    if (canContinue) button(report.kind === "start" ? "Keep waiting" : "Keep playing", "#46507d", closeBox);
    button("Copy details", "#46507d", function (b) {
      var details = JSON.stringify(report, null, 1);
      function manual() {
        var area = document.createElement("textarea");
        area.value = details;
        area.readOnly = true;
        area.style.cssText = "display:block;box-sizing:border-box;width:100%;height:120px;margin-top:12px";
        card.appendChild(area);
        area.select();
        b.remove();
      }
      if (!navigator.clipboard) { manual(); return; }
      navigator.clipboard.writeText(details).then(function () { b.textContent = "Copied"; }, manual);
    });
    box.appendChild(card);
    // Unity listens for keys on the window and would swallow Tab and Enter.
    ["keydown", "keyup", "keypress"].forEach(function (type) {
      box.addEventListener(type, function (e) { e.stopPropagation(); });
    });
    (document.fullscreenElement && document.fullscreenElement !== canvasElement() ? document.fullscreenElement : document.body).appendChild(box);
    if (document.fullscreenElement && document.fullscreenElement === canvasElement()) document.exitFullscreen().catch(function () {});
    openBox = { box: box, kind: report.kind, canContinue: !!canContinue };
    first.focus();
  }
  function closeBox() {
    if (openBox) openBox.box.remove();
    openBox = null;
  }
  function canvasElement() { return document.querySelector("#unity-canvas"); }

  function isMemory(text) {
    return /out of memory|cannot enlarge memory|could not allocate|invalid (typed )?array( buffer)? length|array buffer allocation failed|\bOOM\b/i.test(text);
  }
  function isBroken(text) {
    return /RuntimeError|memory access out of bounds|table index|null function/i.test(text);
  }
  // Unity reports an abort as text. The game never draws another frame after it.
  function isAbort(text) { return /\babort(ed)?\(/i.test(text.split("\n")[0]); }

  function stopped(kind, message, stack, canContinue) {
    sample();
    var report = describe(kind, message, stack);
    keep(report);
    if (kind === "memory")
      show("Novum ran out of memory", "Reload to go back in. Closing other tabs can help.", report, canContinue);
    else if (kind === "graphics")
      show("The graphics stopped", "Your browser stopped drawing the game. Reload to go back in.", report);
    else if (kind === "start")
      show("Novum could not start", clean(message, 200), report, canContinue);
    else if (kind === "broken")
      show("Something went wrong", "The game may not work correctly from here. Reloading is safest.", report, canContinue);
    else
      show("Novum stopped working", "Sorry about that. Reload to go back in.", report);
  }

  // Unity calls this in two ways: with the raw error when its main loop has stopped for good, and with a text for
  // an abort (also final) and every other error on the page. Returning true tells Unity not to show its own alert box.
  function onError(error, file, line) {
    if (leaving) return true;
    var raw = typeof error !== "string";
    var stack = raw && error && error.stack ? error.stack : "";
    var text = raw ? String((error && error.message) || error) : error;
    var name = raw && error && error.name ? error.name + ": " : "";

    var final = raw || isAbort(text);

    // The same error arrives again as text after the main loop has stopped. A final stop is never skipped.
    var key = errorKey(text);
    if (!final && seen[key]) return true;
    seen[key] = true;

    if (isMemory(final ? text + " " + logs.slice(-5).join(" ") : text)) stopped("memory", name + text, stack, !final);
    else if (final) stopped("halted", name + text, stack);
    else if (isBroken(text)) stopped("broken", text, "", true);
    else if (minorCount++ < 10) {
      // The game is still running, for example after a refused mouse lock. Record it and do not disturb the player.
      sample();
      keep(describe("minor", text + (file ? "\nat " + file + ":" + (line || 0) : ""), ""));
      console.warn("[Novum] Error outside the game loop, the game goes on: " + clean(text, 300));
    }
    return true;
  }

  function errorKey(text) { return clean(text).split("\n")[0].replace(/^(Uncaught )?(\w*Error: )?/, "").slice(0, 120); }

  // createUnityInstance failed. Loading may still go on underneath, so the player can wait, and loaded() removes the box.
  function onStartFailed(message) {
    var text = String((message && message.message) || message);
    if (loaded) onError(text);
    else if (!leaving) stopped(isMemory(text) ? "memory" : "start", text, message && message.stack, true);
  }

  // Until the game is ready, Unity gives up on starting after any error on the page, also one that has nothing to do
  // with it: a browser extension, or a refused mouse lock. Record those here and keep them away from Unity.
  function whileStarting(e) {
    if (unity || leaving) return;
    var error = e.reason || e.error;
    var text = String(error || e.message || "");
    var where = (e.filename || "") + " " + ((error && error.stack) || "");
    var elsewhere = /\w+:\/\//.test(where) && !/\/Build\//.test(where);
    if (isMemory(text) || isBroken(text) || isAbort(text)) return;
    if (!loaded && !elsewhere) return;
    e.stopImmediatePropagation();
    onError(text, e.filename, e.lineno);
  }

  // ---- a tab that died: its record is still here, and nobody holds its lock

  function saveSession() {
    store(SESSION_KEY + id, { seen: Date.now(), report: describe("tab closed unexpectedly", "The tab, browser or computer stopped without warning.") });
  }
  function checkEarlierSessions(alive) {
    var keys = [];
    try { for (var i = 0; i < localStorage.length; i++) keys.push(localStorage.key(i)); } catch (e) { return; }
    keys.forEach(function (key) {
      if (!key || key.indexOf(SESSION_KEY) !== 0) return;
      var other = key.slice(SESSION_KEY.length);
      if (other === id) return;
      var record = load(key);
      if (alive ? alive[SESSION_KEY + other] : record && Date.now() - record.seen < DEAD_AFTER_MS) return;
      store(key, null);
      if (record && record.report) {
        record.report.when = new Date(record.seen).toISOString();
        // Phones close background pages without a word. That is not a crash during play.
        if (record.report.tabHidden) record.report.kind = "closed in the background";
        keep(record.report);
      }
    });
  }

  function start(canvas) {
    try {
      var probe = document.createElement("canvas").getContext("webgl");
      var info = probe && probe.getExtension("WEBGL_debug_renderer_info");
      if (info) gpu = clean(probe.getParameter(info.UNMASKED_RENDERER_WEBGL), 200);
      var release = probe && probe.getExtension("WEBGL_lose_context");
      if (release) release.loseContext();
    } catch (e) {}

    var consoleError = console.error;
    console.error = function () {
      try {
        logs.push(clean(Array.prototype.map.call(arguments, String).join(" "), 300));
        if (logs.length > 15) logs.shift();
      } catch (e) {}
      return consoleError.apply(console, arguments);
    };

    // Before Unity adds its own listeners, so these run first.
    window.addEventListener("error", whileStarting);
    window.addEventListener("unhandledrejection", whileStarting);

    canvas.addEventListener("webglcontextlost", function () {
      // Leaving the page also releases the graphics.
      setTimeout(function () { if (!leaving) stopped("graphics", "WebGL context lost"); }, 0);
    });

    window.addEventListener("pagehide", function () { leaving = true; store(SESSION_KEY + id, null); });
    document.addEventListener("visibilitychange", function () { if (!leaving) { sample(); saveSession(); } });
    window.addEventListener("pageshow", function (e) { if (e.persisted) { leaving = false; saveSession(); } });

    if (navigator.locks && navigator.locks.query) {
      navigator.locks.request(SESSION_KEY + id, function () { return new Promise(function () {}); }).catch(function () {});
      navigator.locks.query().then(function (state) {
        var alive = {};
        (state.held || []).forEach(function (lock) { alive[lock.name] = true; });
        checkEarlierSessions(alive);
      }).catch(function () { checkEarlierSessions(null); });
    } else checkEarlierSessions(null);

    sample();
    saveSession();
    setInterval(function () { if (!leaving) { sample(); saveSession(); } }, SAMPLE_MS);
  }

  return {
    start: start,
    onError: onError,
    onStartFailed: onStartFailed,
    loaded: function () { loaded = true; if (openBox && openBox.kind === "start") closeBox(); },
    setGame: function (instance) { unity = instance; sample(); },
    reports: function () { return load(REPORTS_KEY) || []; },
    clear: function () { store(REPORTS_KEY, null); }
  };
})();
