// TEST SITE ONLY. Never copy this file to novum123.com.
//
// The live Novum server only accepts the game from novum123.com, so on this page a small practice server inside the
// browser answers instead. It gives every tester a made-up account that is kept in their own browser.
// Worlds and voice are real, under a separate version name, so testers meet each other and never real players.
(function () {
  "use strict";
  var API = "https://api.novum123.com", STATE_KEY = "novum.test.state", ASSETS = "TestSite/";
  var PARTS = window.NOVUM_TEST_PARTS; // { file, parts, bytes, tag }
  var realFetch = window.fetch.bind(window);
  var page = new URL(".", document.baseURI).href;
  var log = [], sockets = {}, photos = {}, unity = null, ready = false, leavingAllowed = false;

  function uuid() {
    var b = crypto.getRandomValues(new Uint8Array(16)); b[6] = b[6] & 15 | 64; b[8] = b[8] & 63 | 128;
    return Array.from(b, function (x) { return (x + 256).toString(16).slice(1); }).join("").replace(/^(.{8})(.{4})(.{4})(.{4})/, "$1-$2-$3-$4-");
  }
  function now(plusDays) { return new Date(Date.now() + (plusDays || 0) * 864e5).toISOString(); }

  // ---------- the tester's made-up account ----------
  var state = null;
  try { state = JSON.parse(localStorage.getItem(STATE_KEY)); } catch (e) {}
  if (!state || state.v !== 1) state = { v: 1, id: uuid(), name: "", gender: "male", coins: 500, xp: 0, events: {}, avatar: {}, profile: {}, chats: {}, friends: ["ava", "omar"], incoming: ["lena"], outgoing: [], applications: [], attempts: {} };
  function save() { try { localStorage.setItem(STATE_KEY, JSON.stringify(state)); } catch (e) {} }

  function profile() {
    return Object.assign({ id: state.id, accountId: state.id, fullName: state.name, displayName: state.name, bio: "Practice account for testing", title: "Tester", location: "Test",
      gender: state.gender, contactNumber: "+10000000000", education: "Test school", field: "Technology", countryCode: "US", countryName: "United States", employerName: "Test Company",
      nationality: "US", profileImageAssetId: "practice-photo", profileImageUrl: API + "/practice/photo.jpg", isSearchable: true, emailVisible: false, contactNumberVisible: false,
      jobs: [], interests: [] }, state.profile);
  }
  function progression() {
    return { id: state.id, accountId: state.id, coins: state.coins, respectPoints: 0, rank: null, xp: state.xp, level: 1 + Math.floor(state.xp / 100), badges: [], achievements: [], createdAt: now(), updatedAt: now() };
  }

  // ---------- made-up people, companies, jobs ----------
  var people = {};
  [["ava", "Ava Practice", "Designer"], ["omar", "Omar Practice", "Engineer"], ["lena", "Lena Practice", "Recruiter"], ["marco", "Marco Practice", "Writer"]].forEach(function (p) {
    people[p[0]] = { accountId: p[0], username: p[0], displayName: p[1], fullName: p[1], profileImageUrl: API + "/practice/photo.jpg", title: p[2], field: "Technology", countryCode: "US", countryName: "United States" };
  });
  function me() { return Object.assign({}, people.ava, { accountId: state.id, username: "tester", displayName: state.name, fullName: state.name, title: "Tester" }); }
  function friendship(id, incoming) {
    return { id: "f-" + id, requesterAccountId: incoming ? id : state.id, addresseeAccountId: incoming ? state.id : id, status: "pending", requestedAt: now(), createdAt: now(), updatedAt: now(),
      requester: incoming ? people[id] : me(), addressee: incoming ? me() : people[id] };
  }
  function chat(id) {
    var list = state.chats[id] || [];
    return { id: "c-" + id, type: "direct", title: null, createdByAccountId: state.id, createdAt: now(-1), updatedAt: list.length ? list[list.length - 1].createdAt : now(-1), unreadCount: 0,
      members: [{ id: "m1", accountId: state.id, account: me(), joinedAt: now(-1) }, { id: "m2", accountId: id, account: people[id], joinedAt: now(-1) }], lastMessage: list[list.length - 1] || null };
  }
  function message(id, from, body) {
    var m = { id: uuid(), conversationId: "c-" + id, senderAccountId: from, body: body, messageType: "text", createdAt: now(), updatedAt: now(), sender: from === state.id ? me() : people[from] };
    (state.chats[id] = state.chats[id] || []).push(m); if (state.chats[id].length > 60) state.chats[id].shift();
    return m;
  }

  var companies = [["northwind", "Northwind Practice", "Technology"], ["bluebay", "Blue Bay Practice", "Design"], ["greenleaf", "Greenleaf Practice", "Education"]];
  var questions = [["What does QA stand for?", ["Quality assurance", "Quick answer", "Quiet area"], 0], ["Which key opens a booth?", ["E", "F12", "Delete"], 0]];
  function test(id) {
    return { id: "t-" + id, companyId: id, boothId: "b-" + id, jobId: "j-" + id, title: "Practice test", description: "Two easy questions, for testing only.", testType: "mcq", status: "published", durationSeconds: 600,
      maxAttemptsPerUser: 50, passingScore: 1, questionCount: questions.length, availableFrom: now(-1), availableUntil: now(30),
      questions: questions.map(function (q, i) { return { id: "q" + i, prompt: q[0], questionType: "single_choice", points: 1, sortOrder: i,
        options: q[1].map(function (o, k) { return { id: "q" + i + "o" + k, optionId: "q" + i + "o" + k, label: o, value: o, sortOrder: k }; }) }; }) };
  }
  function booth(c) {
    var logo = API + "/practice/advert.jpg", offers = ["Practice product", "Practice service"], text = "A made-up company for testing booths.";
    var company = { id: c[0], name: c[1], industry: c[2], businessField: c[2], purpose: "Testing", description: text, websiteUrl: "https://example.com", logoUrl: logo, status: "active" };
    return { id: "b-" + c[0], companyId: c[0], name: c[1], slug: "b-" + c[0], logoUrl: logo, slogan: "For testing only", description: text, websiteUrl: "https://example.com", offerings: offers,
      firstScreen: { logoUrl: logo, slogan: "For testing only", description: text, websiteUrl: "https://example.com", offerings: offers }, primaryAction: { type: "website", label: "Visit website", url: "https://example.com" },
      status: "published", publishedAt: now(-2), capacity: 20, activeMemberCount: 0, currentUserCount: 0, company: company, companyLocation: "Test city", companySize: "11-50", foundedYear: 2020,
      culture: "Friendly", hiringProcess: "Apply, then a short test.", faqs: [{ question: "Is this company real?", answer: "No, it is only for testing." }] };
  }
  function job(c, withTest) {
    return { id: "j-" + c[0], companyId: c[0], boothId: "b-" + c[0], testId: withTest ? "t-" + c[0] : null, applicationMethod: withTest ? "test" : "cv", title: "Practice " + c[2].toLowerCase() + " job", slug: "j-" + c[0],
      description: "A made-up job for testing.", summary: "A made-up job for testing.", employmentType: "full_time", jobType: "full_time", location: "Remote", workplaceType: "remote", experienceLevel: "mid",
      responsibilities: ["Test the game"], requirements: ["Patience"], salaryMin: 1000, salaryMax: 2000, salaryCurrency: "USD", benefits: ["None, it is made up"], applicationDeadline: now(30), status: "published",
      publishedAt: now(-2), createdAt: now(-2), updatedAt: now(-2), test: withTest ? test(c[0]) : null, booth: booth(c), company: booth(c).company };
  }
  var jobs = companies.map(function (c, i) { return job(c, i === 0); });

  // ---------- the practice server ----------
  function json(code, body) { return new Response(JSON.stringify(body), { status: code, headers: { "Content-Type": "application/json" } }); }
  function ok(data) { return json(200, { ok: true, data: data }); }
  function missing(path) { return json(404, { ok: false, error: { code: "NOT_IN_TEST_SITE", message: "This part does not work on the test site." } }); }
  function find(list, id) { return list.find(function (x) { return x.id === id || x.slug === id; }); }
  function upload(prefix, extra) { var id = prefix + "-" + uuid(); return ok(Object.assign({ asset: { id: id, status: "pending" }, upload: { method: "PUT", uploadUrl: API + "/practice/upload/" + id, headers: {} } }, extra)); }

  function answer(method, url, body) {
    var path = decodeURIComponent(url.pathname), data = {}, m;
    try { data = JSON.parse(body || "{}") || {}; } catch (e) {}
    if (path === "/practice/photo.jpg" || path === "/practice/advert.jpg") return realFetch(page + ASSETS + path.slice(10));
    if ((m = path.match(/^\/practice\/file\/(.+)$/))) return photos[m[1]] ? new Response(photos[m[1]], { status: 200 }) : realFetch(page + ASSETS + "photo.jpg");
    if (path === "/socket.io/") return socket(method, url, body || "");
    if (path.indexOf("/api/v1/") !== 0) return missing(path);
    path = path.slice(7);
    var is = function (verb, p) { return method === verb && path === p; };

    if (is("POST", "/game/session")) return ok({ gameSession: { accessToken: "practice-token", tokenType: "Bearer", expiresAt: new Date(Date.now() + 4 * 36e5).toISOString() },
      playerSession: { accountId: state.id, email: "tester@example.com", username: "tester", displayName: state.name, employerName: "Test Company", nationality: "US" } });
    if (path === "/me/profile") {
      if (method === "PATCH") { Object.keys(data).forEach(function (k) { if (data[k] !== null) state.profile[k] = data[k]; }); save(); }
      return ok({ profile: profile() });
    }
    if (is("POST", "/me/profile-image/uploads")) return upload("photo");
    if ((m = path.match(/^\/me\/profile-image\/uploads\/(.+)\/complete$/))) {
      state.profile.profileImageAssetId = m[1]; state.profile.profileImageUrl = API + "/practice/file/" + m[1]; save();
      return ok({ asset: { id: m[1], status: "ready", publicUrl: state.profile.profileImageUrl }, profile: profile() });
    }
    if (path === "/me/personal-room") return ok({ room: { id: "practice-room" } });
    if (path.indexOf("/me/presence") === 0 || /^\/rooms\/[^/]+\/join$/.test(path)) return ok({ presence: { roomId: "practice-room" } });
    if (path.indexOf("/me/online/") === 0) return ok({ online: true });
    if (path === "/me/avatar") { if (method !== "GET") { state.avatar = data.customization || data; save(); } return ok({ avatar: { customization: state.avatar } }); }
    if (is("GET", "/me/progression")) return ok({ progression: progression() });
    if (is("POST", "/me/progression/events")) {
      var again = !!state.events[data.clientEventId], coins = again ? 0 : Math.max(0, Math.min(1000, data.coinsAwarded || 0));
      state.events[data.clientEventId] = 1; state.coins += coins; state.xp += again ? 0 : 10; save();
      return ok({ progression: progression(), replayed: again, event: { id: uuid(), accountId: state.id, clientEventId: data.clientEventId, eventType: data.eventType, coinsDelta: coins, respectPointsDelta: 0, xpDelta: again ? 0 : 10, createdAt: now() } });
    }
    if (is("POST", "/me/game-attempts")) return ok({ online: true, replayed: false, attempt: { id: uuid(), clientAttemptId: data.clientAttemptId, gameType: data.gameType, status: "active", startedAt: now() } });
    if ((m = path.match(/^\/me\/game-attempts\/([^/]+)\/(complete|abandon)$/))) return ok({ online: true, replayed: false, attempt: { id: m[1], status: m[2] === "complete" ? "completed" : "abandoned", completedAt: now() } });

    if (path === "/adverts") return ok({ adverts: [1, 2, 3, 4, 5].map(function (p) { return { id: "ad-" + p, kind: "media", title: "Practice advert " + p, caption: "If you can read this, adverts work.", place: p,
      imageUrl: API + "/practice/advert.jpg", websiteUrl: "https://example.com", startsAt: now(-1), endsAt: now(30), highlights: ["For testing"], socialLinks: [], company: { id: "ad-co", name: "Practice company", logoUrl: "" } }; }) });

    if (path === "/booths") return ok({ booths: companies.map(booth), pageInfo: { nextCursor: null, hasNextPage: false }, filters: {} });
    if ((m = path.match(/^\/booths\/([^/]+)(\/.*)?$/))) {
      var c = companies.find(function (x) { return "b-" + x[0] === m[1]; }); if (!c) return missing(path);
      if (!m[2]) return ok({ booth: booth(c) });
      if (m[2] === "/join") return ok({ visit: { id: uuid(), boothId: m[1], joinedAt: now(), expiresAt: now(1) }, booth: booth(c), replayed: false });
      if (m[2] === "/tests") return ok({ tests: c === companies[0] ? [test(c[0])] : [] });
      if (m[2] === "/agent/messages") return ok({ conversationId: data.conversationId || uuid(), reply: "This is a practice answer. The real assistant only works on novum123.com.", jobIds: [], suggestedQuestions: ["What do you do?"] });
      if (m[2] === "/cv/uploads") return upload("cv");
      if (/\/complete$/.test(m[2])) return ok({ cv: { hasUploadedCv: true } });
    }
    if (path === "/jobs") { var at = url.searchParams.get("boothId"); return ok({ jobs: jobs.filter(function (j) { return !at || j.boothId === at; }), pageInfo: { nextCursor: null, hasNextPage: false } }); }
    if ((m = path.match(/^\/jobs\/([^/]+)\/applications$/)) && find(jobs, m[1])) {
      var a = state.applications.find(function (x) { return x.jobId === m[1]; }), had = !!a;
      if (!a) { a = { id: uuid(), jobId: m[1], accountId: state.id, status: "submitted", coverNote: data.coverNote || "", submittedAt: now(), createdAt: now(), updatedAt: now() }; state.applications.push(a); save(); }
      return ok({ application: Object.assign({ job: find(jobs, m[1]) }, a), replayed: had });
    }
    if (path === "/me/applications") return ok({ applications: state.applications.map(function (x) { return Object.assign({ job: find(jobs, x.jobId) }, x); }), pageInfo: { nextCursor: null, hasNextPage: false } });
    if (path === "/test-attempts") return ok({ attempts: [], pageInfo: { nextCursor: null } });
    if ((m = path.match(/^\/tests\/t-([^/]+)(\/.*)?$/))) {
      if (!m[2]) return ok({ test: test(m[1]) });
      if (m[2] === "/attempts/current") return missing(path);
      if (m[2] === "/attempts") { var t = { id: uuid(), testId: "t-" + m[1], status: "in_progress", startedAt: now(), test: test(m[1]) }; state.attempts[t.id] = m[1]; save(); return ok({ attempt: t }); }
    }
    if ((m = path.match(/^\/test-attempts\/([^/]+)(\/submit)?$/)) && state.attempts[m[1]]) {
      var given = {}; (data.answers || []).forEach(function (x) { given[x.questionId] = (x.selectedOptionIds || [])[0]; });
      var score = questions.filter(function (q, i) { return given["q" + i] === "q" + i + "o" + q[2]; }).length;
      return ok({ attempt: { id: m[1], testId: "t-" + state.attempts[m[1]], status: m[2] ? "submitted" : "in_progress", reviewStatus: "final", startedAt: now(), score: score, maxScore: questions.length, passed: score > 0, test: test(state.attempts[m[1]]) } });
    }

    if (path === "/profiles") { var s = (url.searchParams.get("search") || url.searchParams.get("q") || "").toLowerCase(); return ok({ profiles: Object.keys(people).map(function (k) { return people[k]; }).filter(function (p) { return p.displayName.toLowerCase().indexOf(s) >= 0; }), pageInfo: {} }); }
    if ((m = path.match(/^\/profiles\/([^/]+)\/public$/))) return ok({ profile: Object.assign({ summary: "A made-up person for testing.", jobs: [], projects: [] }, people[m[1]] || me()) });
    if (is("GET", "/friends")) return ok({ friends: state.friends.map(function (f) { return { friendshipId: "f-" + f, account: people[f], status: "accepted", friendsSince: now(-9), presence: { online: f === "ava", currentRoomId: null, currentRoomName: null, lastSeenAt: now() } }; }) });
    if (is("GET", "/friends/requests")) return ok({ incoming: state.incoming.map(function (f) { return friendship(f, true); }), outgoing: state.outgoing.map(function (f) { return friendship(f, false); }) });
    if (is("POST", "/friends/requests") && people[data.accountId]) { if (state.outgoing.indexOf(data.accountId) < 0) state.outgoing.push(data.accountId); save(); return ok({ friendship: friendship(data.accountId, false), request: friendship(data.accountId, false) }); }
    if ((m = path.match(/^\/friends\/requests\/f-([^/]+)(?:\/(accept|reject))?$/)) && people[m[1]]) {
      state.incoming = state.incoming.filter(function (f) { return f !== m[1]; }); state.outgoing = state.outgoing.filter(function (f) { return f !== m[1]; });
      if (m[2] === "accept") state.friends.push(m[1]); save(); return ok({ friendship: friendship(m[1], true) });
    }
    if (method === "DELETE" && (m = path.match(/^\/friends\/(?:f-)?([^/]+)$/))) { state.friends = state.friends.filter(function (f) { return f !== m[1]; }); save(); return ok({}); }
    if (is("GET", "/messages/conversations")) return ok({ conversations: Object.keys(state.chats).map(chat) });
    if (is("POST", "/messages/conversations/direct") && people[data.accountId]) { state.chats[data.accountId] = state.chats[data.accountId] || []; save(); return ok({ conversation: chat(data.accountId) }); }
    if ((m = path.match(/^\/messages\/conversations\/c-([^/]+)\/(messages|read)$/)) && people[m[1]]) {
      if (m[2] === "read") return ok({});
      if (method === "GET") return ok({ messages: state.chats[m[1]] || [], pageInfo: {} });
      var sent = message(m[1], state.id, String(data.body || "")); message(m[1], m[1], "Practice reply: I got your message."); save();
      return ok({ message: sent });
    }
    if (is("GET", "/rooms")) return ok({ rooms: [], pageInfo: {} });
    return missing(path);
  }

  // The part of the live-status connection the game uses. Like the live server, it refuses a login without a token.
  function socket(method, url, text) {
    var plain = function (s) { return new Response(s, { status: 200, headers: { "Content-Type": "text/plain" } }); };
    var sid = url.searchParams.get("sid");
    if (!sid) { sid = uuid(); sockets[sid] = []; return plain("0" + JSON.stringify({ sid: sid, upgrades: [], pingInterval: 25000, pingTimeout: 20000 })); }
    var queue = sockets[sid] = sockets[sid] || [];
    if (method === "POST") {
      if (text.indexOf("40") === 0) {
        var good = false; try { good = JSON.parse(text.slice(2) || "{}").token === "practice-token"; } catch (e) {}
        qa.liveStatusLogin = good ? "accepted" : "refused"; queue.push(good ? '40{"sid":"practice"}' : '44{"message":"UNAUTHORIZED"}');
      }
      return plain("ok");
    }
    return new Promise(function (done) {
      var end = Date.now() + 20000;
      (function look() { if (queue.length || Date.now() > end) done(plain(queue.splice(0).join("\x1e") || "2")); else setTimeout(look, 250); })();
    });
  }

  // ---------- requests from the game ----------
  function headerOf(init, name) { var h = init && init.headers; if (!h) return null; return h.get ? h.get(name) : h[name] || h[name.toLowerCase()] || null; }

  // GitHub refuses files over 100 MB, so the game's data file is stored in pieces and joined here.
  function joined(init) {
    var headers = { "Content-Length": String(PARTS.bytes), "Content-Type": "application/octet-stream", ETag: PARTS.tag };
    if (init && init.method === "HEAD") return Promise.resolve(new Response(null, { status: 200, headers: headers }));
    if (headerOf(init, "If-None-Match") === PARTS.tag) return Promise.resolve(new Response(null, { status: 304, headers: headers }));
    var next = 0, reader = null;
    function open() {
      return realFetch(page + "Build/" + PARTS.file + ".part" + next++ + "?v=" + encodeURIComponent(PARTS.tag)).then(function (r) { if (!r.ok) throw new Error("Download failed: " + r.status); reader = r.body.getReader(); });
    }
    return open().then(function () {
      return new Response(new ReadableStream({
        pull: function step(c) {
          return reader.read().then(function (r) {
            if (!r.done) { c.enqueue(r.value); return; }
            if (next >= PARTS.parts) { c.close(); return; }
            return open().then(function () { return step(c); });
          });
        }
      }), { status: 200, headers: headers });
    });
  }

  window.fetch = function (input, init) {
    var url; try { url = new URL(typeof input === "string" ? input : input.url || String(input), document.baseURI); } catch (e) { return realFetch(input, init); }
    if (url.href.split("?")[0] === page + "Build/" + PARTS.file) return joined(init);
    if (/playfab/i.test(url.host)) return Promise.reject(new TypeError("Switched off on the test site")); // Never write to the live accounts.
    if (url.origin !== API) return realFetch(input, init);
    var method = ((init && init.method) || (input && input.method) || "GET").toUpperCase(), body = init && init.body;
    qa.calls++;
    var up = url.pathname.match(/^\/practice\/upload\/(.+)$/);
    return (body ? new Response(body).blob() : Promise.resolve(null)).then(function (blob) {
      if (up) { photos[up[1]] = blob; return new Response("", { status: 200 }); }
      return blob ? blob.text() : "";
    }).then(function (text) {
      return typeof text === "string" ? answer(method, url, text) : text;
    }).catch(function (e) { console.warn("[Test site] " + method + " " + url.pathname, e); return json(500, { ok: false }); }).then(function (r) {
      log.push(r.status + " " + method + " " + url.pathname); if (log.length > 300) log.shift();
      if (r.status === 404) qa.missing[method + " " + url.pathname] = 1;
      return r;
    });
  };

  // ---------- start card, badge, leave warning ----------
  function enter() { if (ready && unity) unity.SendMessage("GameSessionBridge", "ReceiveLaunchTicket", "practice-ticket"); }
  var waiting = false;
  window.NovumUnityBridge = {
    onReady: function () { waiting = true; var t = setInterval(function () { if (ready && unity) { clearInterval(t); enter(); } }, 100); },
    requestSessionRenewal: enter
  };
  var badge;
  var qa = window.novumTest = {
    calls: 0, missing: {}, liveStatusLogin: "none", log: log,
    setGame: function (instance) { unity = instance; },
    memory: function () { var m = unity.GetMetricsInfo(), mb = function (b) { return Math.round(b / 1048576); }; return { total: mb(m.totalWASMHeapSize), used: mb(m.usedWASMHeapSize), fps: Math.round(m.movingAverageFps) }; },
    reset: function () { localStorage.removeItem(STATE_KEY); leavingAllowed = true; location.reload(); }
  };

  // The game listens for keys on the window and would swallow what is typed on this page. This listener is added first.
  ["keydown", "keyup", "keypress"].forEach(function (t) {
    window.addEventListener(t, function (e) { if (e.target && e.target.closest && e.target.closest("#novum-test-card")) e.stopImmediatePropagation(); }, true);
  });
  function card() {
    var box = document.createElement("form");
    box.id = "novum-test-card";
    box.innerHTML = '<h1>Novum test version</h1><p>Practice account, nothing is saved to the real Novum. You will meet other testers, not real players. You choose your avatar on the next screens.</p>' +
      '<label for="nt-name">Your name</label><input id="nt-name" maxlength="24" autocomplete="off" required>' +
      '<button type="submit">Start testing</button><p class="small">Best in Chrome or Edge on a computer. The first load downloads about 113 MB.</p>';
    document.body.appendChild(box);
    var name = box.querySelector("#nt-name");
    name.value = state.name; name.focus();
    box.addEventListener("submit", function (e) {
      e.preventDefault(); var typed = name.value.trim(); if (!typed) return;
      state.name = typed; delete state.profile.fullName; delete state.profile.displayName; save();
      ready = true; box.remove(); var canvas = document.querySelector("#unity-canvas"); if (canvas) canvas.focus();
    });
  }
  function showMemory() {
    if (!unity) return;
    try { var m = qa.memory(); badge.textContent = "TEST  ·  memory " + m.total + " of 2048 MB  ·  " + m.fps + " fps"; badge.style.color = m.total > 1700 ? "#ffb0a8" : "#fff"; } catch (e) {}
  }
  document.addEventListener("DOMContentLoaded", function () {
    badge = document.createElement("div"); badge.id = "novum-test-badge"; badge.textContent = "TEST"; document.body.appendChild(badge);
    setInterval(showMemory, 2000); card();
  });
  // Ctrl+W is easy to press by accident while walking forward.
  window.addEventListener("beforeunload", function (e) {
    if (!ready || leavingAllowed || document.getElementById("novum-crash")) return;
    e.preventDefault(); e.returnValue = "";
  });
})();
