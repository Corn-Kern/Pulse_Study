/* =====================================================================
   BRAIN TRAINING
   Quick Glance:   visual speed and divided attention. Gets faster and busier.
   Memory Palace:  a recall strategy, with walks repeated over several days.
   Kept separate from brain-check.js so training never changes the tests.
   ===================================================================== */
(() => {
  "use strict";

  const KEY = "pulsestudy_braintraining_v1";
  const CHECK_KEY = "pulsestudy_braincheck_v1"; // read only
  const LOOKS = 40;                              // looks per Quick Glance round
  const MIN_STOPS = 5, MAX_STOPS = 20;
  const REVIEW_DAYS = [1, 3, 7];                 // gaps between later recalls

  /* ---------- Small helpers ---------- */
  const rnd = n => Math.floor(Math.random() * n);
  const shuffle = arr => {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };
  const median = arr => { const s = [...arr].sort((a, b) => a - b); return s[s.length >> 1]; };
  const pad = n => String(n).padStart(2, "0");
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const addDays = (k, n) => { const [y, m, d] = k.split("-").map(Number); return dayKey(new Date(y, m - 1, d + n)); };
  const niceDay = k => { const [y, m, d] = k.split("-").map(Number); return new Date(y, m - 1, d).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" }); };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));

  /* ---------- Saved data ---------- */
  const isDay = d => typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d);
  const isText = s => typeof s === "string" && s.length > 0;
  const blank = () => ({ v: 1, glance: { level: 0, rounds: [] }, palace: { size: MIN_STOPS, list: [], walks: [] } });
  function isValid(d) {
    return !!d && d.v === 1 && Number.isInteger(d.glance?.level) && d.glance.level >= 0 && d.glance.level < LEVELS &&
      Array.isArray(d.glance.rounds) && d.glance.rounds.every(r => r && isDay(r.date) && Number.isInteger(r.typical) && r.typical >= 0 && r.typical < LEVELS) &&
      Number.isInteger(d.palace?.size) && d.palace.size >= MIN_STOPS && d.palace.size <= MAX_STOPS &&
      Array.isArray(d.palace.walks) && d.palace.walks.every(w => w && isDay(w.date) && Number.isInteger(w.got) && Number.isInteger(w.size)) &&
      Array.isArray(d.palace.list) && d.palace.list.every(p => p && isText(p.id) && isText(p.name) &&
        Array.isArray(p.stops) && p.stops.length >= MIN_STOPS && p.stops.length <= MAX_STOPS && p.stops.every(isText) &&
        (p.walk === null || (isDay(p.walk?.due) && isDay(p.walk.made) && Number.isInteger(p.walk.step) && p.walk.step >= 0 && p.walk.step <= REVIEW_DAYS.length &&
          Array.isArray(p.walk.items) && p.walk.items.length > 0 && p.walk.items.every(x => x && isText(x.place) && isText(x.word)))));
  }
  let store;
  function load() {
    try { const d = JSON.parse(localStorage.getItem(KEY)); if (isValid(d)) return d; } catch { /* start fresh */ }
    return blank();
  }
  let warned = false;
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(store)); }
    catch { if (!warned) { warned = true; alert("This device couldn't save your training. Export a backup before closing the app."); } }
    refreshPill();
  }
  function daysThisWeek() {
    const now = new Date(), monday = addDays(dayKey(now), -((now.getDay() + 6) % 7));
    return new Set([...store.glance.rounds, ...store.palace.walks].map(x => x.date).filter(d => d >= monday)).size;
  }
  const duePalaces = () => store.palace.list.filter(p => p.walk && p.walk.due <= dayKey());
  function baselineDone() {
    try { return JSON.parse(localStorage.getItem(CHECK_KEY)).sessions.filter(s => s.round === 1 && s.kind === "test").length >= 7; }
    catch { return false; }
  }

  /* ---------- Cancellable waiting (stops cleanly when you leave) ---------- */
  const STOP = Symbol("stop");
  let run = null;
  function newRun() { stop(); return (run = { dead: false, kill: new Set() }); }
  function stop() {
    if (!run) return;
    const r = run; run = null; r.dead = true;
    [...r.kill].forEach(k => k());
  }
  function wait(r, setup) {
    return new Promise((res, rej) => {
      if (r.dead) return rej(STOP);
      let undo;
      const end = (f, v) => { r.kill.delete(kill); if (undo) undo(); f(v); };
      const kill = () => end(rej, STOP);
      r.kill.add(kill);
      undo = setup(v => end(res, v));
    });
  }
  const sleep = (r, ms) => wait(r, done => { const t = setTimeout(done, ms); return () => clearTimeout(t); });
  const frame = r => wait(r, done => { const f = requestAnimationFrame(done); return () => cancelAnimationFrame(f); });
  const pick = (r, sel) => wait(r, done => {
    const els = [...root().querySelectorAll(sel)], on = e => done(e.currentTarget);
    els.forEach(b => b.addEventListener("click", on));
    return () => els.forEach(b => b.removeEventListener("click", on));
  });
  // Runs one activity. Leaving it on purpose is normal, anything else is a real error.
  async function play(fn) {
    const r = newRun();
    try { await fn(r); } catch (e) { if (e !== STOP) throw e; }
  }

  /* ---------- Screens ---------- */
  const root = () => document.getElementById("view-train");
  const $ = sel => root().querySelector(sel);
  function draw(html) { root().innerHTML = `<div class="bc bt">${html}</div>`; window.scrollTo(0, 0); }
  const on = (sel, fn) => root().querySelectorAll(sel).forEach(el => { el.onclick = () => fn(el); });
  const top = (title, label = "Stop") => `<div class="bc-top"><b>${title}</b><button class="bc-link" data-quit>${label}</button></div>`;

  function hub() {
    stop();
    const n = daysThisWeek(), due = duePalaces().length;
    draw(`<button class="bc-link" data-home>‹ Home</button>
      <h2>Brain Training</h2><p class="bc-sub">Choose a game. About 20 minutes, 3 or 4 days a week, is plenty.</p>
      ${baselineDone() ? "" : `<p class="bc-warn">Try the games whenever you like, but finish your 7 Brain Check test days before training regularly. That keeps your baseline a true "before".</p>`}
      <button class="bc-card bt-game" data-go="glance">${ICON.eye}<span><b>Quick Glance</b><span class="bc-sub">Visual speed and divided attention</span>
        <span class="bt-tag">Level ${store.glance.level + 1} of ${LEVELS}</span></span></button>
      <button class="bc-card bt-game" data-go="palace">${ICON.home}<span><b>Memory Palace</b><span class="bc-sub">Remember lists by placing them along a route</span>
        <span class="bt-tag">${due ? `${due} ${due > 1 ? "walks" : "walk"} to recall` : `Lists of ${store.palace.size}`}</span></span></button>
      <div class="bc-card"><h3>This week</h3><div class="bc-dots">${[0, 1, 2, 3].map(i => `<i class="${i < n ? "on" : ""}"></i>`).join("")}</div>
        <p class="bc-sub">${n ? `${n} training ${n > 1 ? "days" : "day"} so far.` : "No training yet this week."} Weeks start on Monday.</p></div>
      <div class="bc-card"><h3>Backup</h3><p class="bc-sub">Your training lives only on this device. This is separate from the Brain Check backup.</p>
        <div class="bc-row"><button data-export>Export</button><label>Import<input type="file" accept=".json,application/json" data-import hidden></label>
        <button class="bc-red" data-reset>Erase</button></div></div>
      <p class="bc-fine">These games practice specific skills. No game is proven to prevent dementia.</p>`);
    on("[data-home]", () => goHome());
    on("[data-go]", b => b.dataset.go === "glance" ? glanceHome() : palaceHome());
    on("[data-export]", exportData);
    $("[data-import]").onchange = importData;
    on("[data-reset]", () => {
      if (!confirm("Erase all Brain Training progress and palaces on this device? This can't be undone.")) return;
      store = blank(); save(); hub();
    });
  }

  /* =====================================================================
     QUICK GLANCE
     Each look shows a shape in the middle and a star near the edge, then a
     mask. Three stages of clutter, each with eight flash lengths.
     Three right in a row moves up a level. One miss moves down.
     ===================================================================== */
  const FLASH = [500, 350, 250, 180, 130, 100, 67, 50]; // milliseconds
  const CLUTTER = ["no clutter", "some clutter", "full clutter"];
  const LEVELS = FLASH.length * CLUTTER.length;
  const describe = l => `${FLASH[l % 8]} ms flash, ${CLUTTER[l >> 3]}`;

  const HEART = "M12 21C5 15.5 3 12.500 3 8.800A4.600 4.600 0 0 1 12 6.600 4.600 4.600 0 0 1 21 8.800C21 12.500 19 15.500 12 21Z";
  const HOUSE = "M12 3L21.500 11.500H19V21H5V11.500H2.500Z";
  const shape = (d, size) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="currentColor"><path d="${d}"/></svg>`;
  const spot = (dir, ring) => { // dir 0 is straight up, going clockwise
    const a = dir * Math.PI / 4, d = [19, 31, 43][ring];
    return [50 + d * Math.sin(a), 50 - d * Math.cos(a)];
  };
  const star = ([x, y]) => `<polygon points="${Array.from({ length: 10 }, (_, i) => {
    const a = i * Math.PI / 5, d = i % 2 ? 2.1 : 5; return `${(x + d * Math.sin(a)).toFixed(2)},${(y - d * Math.cos(a)).toFixed(2)}`;
  }).join(" ")}"/>`;
  const triangle = ([x, y]) => `<polygon points="${x},${y - 4.4} ${x + 4.3},${y + 3.4} ${x - 4.3},${y + 3.4}"/>`;

  function picture(mid, dir, stage) {
    let s = `<svg x="42" y="42" width="16" height="16" viewBox="0 0 24 24"><path d="${mid ? HOUSE : HEART}"/></svg>${star(spot(dir, 2))}`;
    for (let ring = stage === 2 ? 0 : 2; stage && ring < 3; ring++)
      for (let d = 0; d < 8; d++) if (ring < 2 || d !== dir) s += triangle(spot(d, ring));
    return s;
  }
  function mask() { // jumbled lines that wipe the after-image
    let s = "";
    const blob = (x, y, size) => { for (let i = 0; i < 5; i++) {
      const p = () => ((Math.random() - .5) * size).toFixed(1);
      s += `<path d="M${x} ${y}m${p()} ${p()}l${p()} ${p()}" />`; } };
    blob(50, 50, 18);
    for (let ring = 0; ring < 3; ring++) for (let d = 0; d < 8; d++) blob(...spot(d, ring), 11);
    return `<g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">${s}</g>`;
  }

  function glanceHome(note = "") {
    stop();
    const g = store.glance, recent = g.rounds.slice(-12);
    draw(`<button class="bc-link" data-back>‹ Brain Training</button><h2>Quick Glance</h2>
      ${note ? `<p class="bc-warn">${note}</p>` : ""}
      <div class="bc-card"><p class="bc-how">A picture flashes for a moment. Keep your eyes on the center, then answer two questions:</p>
        <div class="bt-steps"><p>${shape(HEART, 26)}${shape(HOUSE, 26)}<span>Which shape was in the <b>middle</b>?</span></p>
        <p><svg viewBox="44 44 12 12" width="26" height="26" fill="currentColor">${star([50, 50])}</svg><span>Where was the <b>star</b> near the edge?</span></p></div>
        <p class="bc-sub">Get both right three times in a row to go up a level. One miss takes you down. Missing about one in five is how it should feel.</p>
        <p class="bc-sub"><b>Level ${g.level + 1} of ${LEVELS}:</b> ${describe(g.level)}. A round is ${LOOKS} looks, about 4 minutes.</p>
        <button class="bc-main" data-start>Start round</button></div>
      ${recent.length ? `<div class="bc-card"><h3>Recent rounds</h3><div class="bt-bars">${recent.map(r =>
        `<i style="height:${Math.round((r.typical + 1) / LEVELS * 100)}%"></i>`).join("")}</div>
        <p class="bc-sub">Each bar is your typical level for one round. Last round: level ${recent[recent.length - 1].typical + 1}.</p></div>` : ""}
      <p class="bc-fine">Hold your phone upright at your usual reading distance. The images flash briefly, so skip this game if flashing images affect you.</p>`);
    on("[data-back]", hub);
    on("[data-start]", () => play(glanceRound));
  }

  async function glanceRound(r) {
    r.pauseOnHide = true;
    draw(`${top("Quick Glance")}<div class="bc-bar"><i></i></div>
      <div class="bt-field"><svg viewBox="0 0 100 100" id="bt-pic" fill="currentColor"></svg><svg viewBox="0 0 100 100" id="bt-mask"></svg>
        <span class="bt-dot"></span>${Array.from({ length: 8 }, (_, d) => { const [x, y] = spot(d, 2);
          return `<button class="bt-spot" data-d="${d}" aria-label="Spot ${d + 1}" style="left:${x}%;top:${y}%"></button>`; }).join("")}</div>
      <p class="bt-ask"></p><div class="bc-two bt-mid"><button data-m="0" aria-label="Heart">${shape(HEART, 48)}</button><button data-m="1" aria-label="House">${shape(HOUSE, 48)}</button></div>`);
    on("[data-quit]", () => glanceHome());
    const field = $(".bt-field"), pic = $("#bt-pic"), wipe = $("#bt-mask"), ask = $(".bt-ask"), mid = $(".bt-mid"), bar = $(".bc-bar i");
    const phase = p => { field.dataset.phase = p; mid.classList.toggle("off", p !== "mid"); };

    const look = async (level, ms) => {
      const m = rnd(2), dir = rnd(8);
      pic.innerHTML = picture(m, dir, level >> 3); wipe.innerHTML = mask();
      field.dataset.answer = `${m},${dir}`;
      phase("ready"); ask.textContent = "Look at the dot";
      await sleep(r, 700 + rnd(500));
      const shown = await frame(r); phase("flash");
      while (await frame(r) - shown < ms - 4); // count real screen frames
      phase("mask"); await sleep(r, 250);
      phase("mid"); ask.textContent = "Which shape was in the middle?";
      const okMid = Number((await pick(r, "[data-m]")).dataset.m) === m;
      phase("edge"); ask.textContent = "Where was the star?";
      const chosen = await pick(r, "[data-d]"), okEdge = Number(chosen.dataset.d) === dir, ok = okMid && okEdge;
      phase("answer");
      field.classList.toggle("good", ok); field.classList.toggle("bad", !ok);
      ask.textContent = ok ? "Both right" : okEdge ? "Star right, middle missed" : okMid ? "Middle right, star missed" : "Missed both";
      await sleep(r, ok ? 550 : 1100);
      field.classList.remove("good", "bad");
      return ok;
    };

    // Two slow looks to settle in. They don't count.
    for (let i = 0; i < 2; i++) await look(store.glance.level, 1000);
    const g = store.glance, levels = [];
    let streak = 0, right = 0;
    for (let i = 0; i < LOOKS; i++) {
      levels.push(g.level);
      if (await look(g.level, FLASH[g.level % 8])) {
        right++;
        if (++streak === 3) { streak = 0; g.level = Math.min(LEVELS - 1, g.level + 1); }
      } else { streak = 0; g.level = Math.max(0, g.level - 1); }
      bar.style.width = `${(i + 1) / LOOKS * 100}%`;
      save();
    }
    const typical = median(levels.slice(-20)), before = g.rounds.slice(-1)[0];
    g.rounds.push({ date: dayKey(), ts: Date.now(), typical, right, looks: LOOKS });
    save();
    draw(`<div class="bc-done"><div class="bc-tick">✓</div><h2>Round done</h2>
      <p>Typical level <b>${typical + 1}</b> of ${LEVELS}<br><span class="bc-sub">${describe(typical)}</span></p>
      <p class="bc-sub">${right} of ${LOOKS} looks fully right.${before ? ` Last round's typical level was ${before.typical + 1}.` : ""} The game adjusts to you, so watch the level, not the number right.</p>
      <button class="bc-main" data-again>Play another round</button><button class="bc-link bt-mid-link" data-done>Done</button></div>`);
    on("[data-again]", () => play(glanceRound));
    on("[data-done]", () => glanceHome());
  }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && run?.pauseOnHide) glanceHome("You left mid-round, so that round wasn't recorded. Your level was kept.");
  });

  /* =====================================================================
     MEMORY PALACE
     Pick a real route, place one word at each stop, recall it after a short
     distraction, then again 1, 3 and 7 days later.
     ===================================================================== */
  const WORDS = ("anchor apron axe bagel balloon barrel basket bathtub beard bell blanket blender bone bottle bowl bracelet brick bridge broom bubble bucket " +
    "butter button cactus camera candle cannon canoe carpet castle chain cheese chimney cigar clock cloud coconut coffin comb compass cookie crown cushion " +
    "diamond dinosaur donkey dragon drill drum eagle envelope feather fence flag flute fountain garlic ghost glacier globe glue goose gorilla guitar hammer " +
    "hammock harp helmet honey hook iceberg igloo jelly jewel kangaroo kettle kite knight ladder lantern lawnmower lemon lion lobster magnet mailbox mammoth " +
    "marble mattress medal mermaid microscope mirror moose mop mustard needle nest noodle oyster paintbrush pancake parachute parrot peacock pearl pepper piano " +
    "pickle pillow pirate popcorn potato pumpkin puppet pyramid radio rake raft robot rope saddle sandwich saxophone scarecrow scissors shark shovel skeleton " +
    "skis sled soap spider sponge spoon statue submarine suitcase swan sword syrup teapot telescope tent throne toaster tornado tractor treadmill trophy trumpet " +
    "turkey typewriter umbrella vacuum vase vest violin volcano waffle wagon walrus wallet waterfall whistle wig windmill wizard wreath yogurt zebra zipper").split(" ");
  const ABSTRACT = ("advice anger beauty chance courage danger dream energy failure freedom future gossip growth habit honor hunger idea justice kindness knowledge " +
    "laughter luck memory mercy mystery patience peace pride promise rumor secret silence speed success surprise truth victory warmth wisdom worry").split(" ");

  function newWords(n) {
    const used = new Set(store.palace.list.flatMap(p => p.walk ? p.walk.items.map(i => i.word) : []).concat(store.palace.recent || []));
    const hard = n >= 10 ? n >> 2 : 0; // longer lists mix in words that are harder to picture
    const take = (pool, k) => shuffle(pool.filter(w => !used.has(w))).slice(0, k);
    const words = shuffle([...take(WORDS, n - hard), ...take(ABSTRACT, hard)]);
    store.palace.recent = [...(store.palace.recent || []), ...words].slice(-60);
    return words;
  }

  function palaceHome() {
    stop();
    const P = store.palace, today = dayKey();
    draw(`<button class="bc-link" data-back>‹ Brain Training</button><h2>Memory Palace</h2>
      ${P.list.length ? `<p class="bc-sub">Your lists are ${P.size} words long. Recall a whole new list and the next one gets longer.</p>` : `
      <div class="bc-card"><h3>How it works</h3><div class="bc-how bt-list"><p><b>1.</b> Pick a route you know by heart, like walking through your home.</p>
        <p><b>2.</b> At each stop, picture one word there. A guitar at the front door? Imagine it blocking the way, playing itself.</p>
        <p><b>3.</b> To remember, walk the route in your mind and see what's waiting at each stop.</p></div>
        <p class="bc-sub">Strange, oversized, noisy pictures stick best.</p></div>`}
      ${P.list.map(p => { const w = p.walk, ready = w && w.due <= today; return `<div class="bc-card">
        <div class="bc-top"><h3>${esc(p.name)}</h3><button class="bc-link" data-edit="${esc(p.id)}">Edit</button></div>
        <p class="bc-sub">${p.stops.length} stops. ${!w ? "Ready for a new list." : ready ? (w.step ? `Recall ${w.step + 1} of ${REVIEW_DAYS.length + 1} is ready.` : "This list is waiting for its first recall.")
          : `Next recall: ${niceDay(w.due)}. Try not to peek before then.`}</p>
        ${ready ? `<button class="bc-main" data-recall="${esc(p.id)}">Walk it and recall</button>` : `<button class="${w ? "bt-soft" : "bc-main"}" data-new="${esc(p.id)}">Place a new list</button>`}</div>`; }).join("")}
      <button class="${P.list.length ? "bt-soft" : "bc-main"}" data-add>${P.list.length ? "Add another palace" : "Build your first palace"}</button>
      ${P.list.length ? `<p class="bc-fine">Two or three palaces work well. While one list is waiting for its next recall, use a different palace for the new one.</p>` : ""}`);
    const find = id => P.list.find(p => p.id === id);
    on("[data-back]", hub);
    on("[data-add]", () => editPalace());
    on("[data-edit]", b => editPalace(find(b.dataset.edit)));
    on("[data-recall]", b => play(r => recall(r, find(b.dataset.recall))));
    on("[data-new]", b => {
      const p = find(b.dataset.new);
      if (p.walk && !confirm(`"${p.name}" still has a list waiting for its next recall. Replace that list?`)) return;
      play(r => placeList(r, p));
    });
  }

  function editPalace(p) {
    draw(`<button class="bc-link" data-back>‹ Memory Palace</button><h2>${p ? "Edit palace" : "New palace"}</h2>
      <label class="bt-label">Name<input id="bt-name" maxlength="40" autocomplete="off" placeholder="My home" value="${esc(p?.name || "")}"></label>
      <label class="bt-label">Stops, one per line<textarea id="bt-stops" rows="10" autocomplete="off" placeholder="Front door&#10;Coat rack&#10;Kitchen sink&#10;Fridge&#10;Couch">${esc(p?.stops.join("\n") || "")}</textarea></label>
      <p class="bc-sub">Write ${MIN_STOPS} to ${MAX_STOPS} real spots in the order you'd walk past them. Ten or more gives you room to grow. Choose spots that look different from each other.</p>
      <p class="bc-warn" id="bt-err" hidden></p>
      <button class="bc-main" data-save>Save palace</button>
      ${p ? `<button class="bc-link bc-red bt-mid-link" data-del>Delete this palace</button>` : ""}`);
    on("[data-back]", palaceHome);
    on("[data-save]", () => {
      const name = $("#bt-name").value.trim() || "My palace";
      const stops = $("#bt-stops").value.split("\n").map(s => s.trim().slice(0, 60)).filter(Boolean);
      const err = stops.length < MIN_STOPS ? `Add at least ${MIN_STOPS} stops. You have ${stops.length}.`
        : stops.length > MAX_STOPS ? `Use ${MAX_STOPS} stops at most. You have ${stops.length}.`
        : new Set(stops.map(s => s.toLowerCase())).size < stops.length ? "Two stops have the same name. Make each one different." : "";
      if (err) { $("#bt-err").textContent = err; $("#bt-err").hidden = false; return; }
      if (p) { p.name = name; p.stops = stops; } // a list already placed keeps its old stops
      else store.palace.list.push({ id: `p${Date.now()}`, name, stops, walk: null });
      save(); palaceHome();
    });
    on("[data-del]", () => {
      if (!confirm(`Delete "${p.name}"${p.walk ? " and the list placed in it" : ""}? This can't be undone.`)) return;
      store.palace.list = store.palace.list.filter(x => x !== p); save(); palaceHome();
    });
  }

  async function placeList(r, p) {
    const n = Math.min(store.palace.size, p.stops.length);
    const items = newWords(n).map((word, i) => ({ place: p.stops[i], word }));
    for (let i = 0; i < n; i++) {
      draw(`${top(esc(p.name))}<div class="bc-bar"><i style="width:${i / n * 100}%"></i></div>
        <div class="bt-scene"><p class="bc-sub">Stop ${i + 1} of ${n}</p><p class="bt-place">${esc(items[i].place)}</p><p class="bt-word">${items[i].word}</p>
        <p class="bc-sub">Picture them together. Make it huge, silly or loud.</p></div>
        <button class="bc-main" data-next disabled>I can see it</button>`);
      on("[data-quit]", palaceHome);
      await sleep(r, 2000); // a moment to actually build the picture
      $("[data-next]").disabled = false;
      await pick(r, "[data-next]");
    }
    p.walk = { items, made: dayKey(), step: 0, due: dayKey() }; save();
    await distract(r, p);
    await recall(r, p);
  }

  // Simple sums for 30 seconds, so you recall from the palace and not by repeating the words.
  async function distract(r, p) {
    draw(`${top(esc(p.name))}<div class="bc-bar"><i></i></div>
      <div class="bt-scene"><p class="bc-sub">Quick distraction: is this right?</p><p class="bt-word" id="bt-sum"></p></div>
      <div class="bc-two"><button data-y>Yes</button><button data-y>No</button></div>`);
    on("[data-quit]", palaceHome);
    const next = () => { const a = 3 + rnd(15), b = 3 + rnd(15); $("#bt-sum").textContent = `${a} + ${b} = ${a + b + [0, 0, 1, -1, 2, -2][rnd(6)]}`; };
    on("[data-y]", next); next();
    for (let i = 1; i <= 30; i++) { await sleep(r, 1000); $(".bc-bar i").style.width = `${i / 30 * 100}%`; }
  }

  async function recall(r, p) {
    const w = p.walk, n = w.items.length, missed = [];
    draw(`${top(esc(p.name))}<div class="bt-scene"><p class="bt-place">Now walk your route</p>
      <p class="bc-sub">At each stop, name the word before you show it. Only count it if you had it first.</p></div><button class="bc-main" data-next>Start walking</button>`);
    on("[data-quit]", palaceHome);
    await pick(r, "[data-next]");
    for (let i = 0; i < n; i++) {
      const { place, word } = w.items[i];
      draw(`${top(esc(p.name))}<div class="bc-bar"><i style="width:${i / n * 100}%"></i></div>
        <div class="bt-scene"><p class="bc-sub">Stop ${i + 1} of ${n}</p><p class="bt-place">${esc(place)}</p><p class="bt-word" id="bt-ans">?</p></div>
        <div id="bt-act"><button class="bc-main" data-show>Show the word</button></div>`);
      on("[data-quit]", palaceHome);
      await pick(r, "[data-show]");
      $("#bt-ans").textContent = word;
      $("#bt-act").innerHTML = `<div class="bc-two bt-short"><button data-got="0">Missed it</button><button data-got="1">Got it</button></div>`;
      if ((await pick(r, "[data-got]")).dataset.got === "0") missed.push(w.items[i]);
    }

    const got = n - missed.length, first = w.step === 0, P = store.palace;
    P.walks.push({ date: dayKey(), ts: Date.now(), got, size: n, step: w.step });
    let size = "";
    if (first) { // only the first recall changes list length
      if (!missed.length && n === P.size && P.size < MAX_STOPS) { P.size++; size = `Your next list will have ${P.size} words.`; }
      else if (got / n < .6 && n <= P.size && P.size > MIN_STOPS) { P.size--; size = `Your next list will have ${P.size} words.`; }
      if (P.size > p.stops.length) size += ` Add a stop to ${esc(p.name)} to fit it.`;
    }
    const gap = REVIEW_DAYS[w.step];
    if (gap) { w.step++; w.due = addDays(dayKey(), gap); } else p.walk = null;
    save();
    draw(`<div class="bc-done"><div class="bc-tick">✓</div><h2>${got} of ${n} recalled</h2>
      <p class="bc-sub">${size} ${gap ? `Walk this route again on ${niceDay(w.due)}, without peeking.` : "That was this list's last recall. The palace is free for a new one."}</p></div>
      ${missed.length ? `<div class="bc-card"><h3>Strengthen these</h3><p class="bc-sub">Give each one a stranger picture.</p>
        ${missed.map(m => `<p><b>${esc(m.word)}</b> at ${esc(m.place)}</p>`).join("")}</div>` : ""}
      <button class="bc-main" data-done>Done</button>`);
    on("[data-done]", palaceHome);
  }

  /* ---------- Backup ---------- */
  async function exportData() {
    const name = `brain-training-${dayKey()}.json`;
    const file = new File([JSON.stringify(store, null, 2)], name, { type: "application/json" });
    if (matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [file] })) {
      try { await navigator.share({ files: [file] }); return; } catch (e) { if (e.name === "AbortError") return; }
    }
    const url = URL.createObjectURL(file), a = document.createElement("a");
    a.href = url; a.download = name; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  async function importData(e) {
    const input = e.target, f = input.files[0];
    if (!f) return;
    let d = null;
    try { d = JSON.parse(await f.text()); } catch { /* handled below */ }
    input.value = "";
    if (!isValid(d)) { alert("That isn't a Brain Training backup. Nothing was changed."); return; }
    if (!confirm("Replace the training progress and palaces on this device with the ones in this file?")) return;
    store = { v: 1, glance: d.glance, palace: { ...d.palace, recent: Array.isArray(d.palace.recent) ? d.palace.recent : [] } };
    // Words are drawn as text, so clean any that didn't come from this app.
    store.palace.list.forEach(p => p.walk?.items.forEach(i => { i.word = i.word.replace(/[<>&"]/g, ""); }));
    save(); hub();
  }

  /* ---------- Home screen label ---------- */
  function refreshPill() {
    const el = document.getElementById("stat-train-pill");
    if (el) el.textContent = duePalaces().length ? "Recall ready" : `${daysThisWeek()} this week`;
  }

  const ICON = {
    eye: `<svg class="bt-icon" viewBox="0 0 24 24"><path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12Z"/><circle cx="12" cy="12" r="3"/></svg>`,
    home: `<svg class="bt-icon" viewBox="0 0 24 24"><path d="M3 21h18M5 21V9l7-5 7 5v12M10 21v-6h4v6"/></svg>`
  };

  /* ---------- Styles. Colors and buttons come from brain-check.js. ---------- */
  const css = document.createElement("style");
  css.textContent = `
  .bt [hidden]{display:none}.bt .bc-red{color:#dc2626}.dark .bt .bc-red{color:#f87171}
  .bt .bt-game{flex-direction:row;align-items:center;gap:16px;text-align:left;background:var(--card);border:1px solid var(--line)}
  .bt-game>span{display:flex;flex-direction:column;gap:4px}.bt-game b{font-size:1.1rem}
  .bt-icon{width:52px;height:52px;padding:11px;border-radius:16px;flex:none;background:var(--soft);color:var(--main);fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
  .dark .bt-icon,.dark .bt-tag{color:#c4b5fd}.bt-tag{font-size:.8125rem;font-weight:600;color:var(--main)}
  .bt .bt-soft{width:100%;padding:14px;border-radius:16px;background:var(--soft);border:1px solid var(--line);font-weight:600}
  .bt .bt-mid-link{align-self:center}.bt .bc-top .bc-link{align-self:auto}
  .bt-steps,.bt-list{display:flex;flex-direction:column;gap:10px}.bt-steps p{display:flex;align-items:center;gap:8px}.bt-steps svg{flex:none}
  .bt-bars{height:90px;display:flex;align-items:flex-end;gap:6px;border-bottom:1px solid var(--line)}.bt-bars i{flex:1;max-width:28px;min-height:3px;border-radius:5px 5px 0 0;background:var(--main)}
  .bt-field{position:relative;width:min(100%,46vh,420px);min-width:270px;aspect-ratio:1;margin:0 auto;border-radius:24px;background:var(--card);border:2px solid var(--line)}
  .bt-field.good{border-color:#16a34a}.bt-field.bad{border-color:#ea580c}
  .bt-field>svg{position:absolute;inset:0;width:100%;height:100%;visibility:hidden}
  #bt-mask{color:var(--mute)}
  .bt-field[data-phase=flash] #bt-pic,.bt-field[data-phase=answer] #bt-pic,.bt-field[data-phase=mask] #bt-mask{visibility:visible}
  .bt-dot{position:absolute;left:50%;top:50%;width:10px;height:10px;margin:-5px;border-radius:50%;background:var(--main);visibility:hidden}
  .bt-field[data-phase=ready] .bt-dot{visibility:visible}
  .bt .bt-spot{position:absolute;width:15%;height:15%;min-width:44px;min-height:44px;transform:translate(-50%,-50%);border-radius:50%;background:var(--soft);border:2px solid var(--mute);visibility:hidden}
  .bt-field[data-phase=edge] .bt-spot{visibility:visible}.bt .bt-spot:active{background:var(--main)}
  .bt-ask{text-align:center;font-weight:600;min-height:1.5em}.bt-mid button{height:88px}.bt-mid.off{visibility:hidden}.bt-short button{height:64px}
  .bt-scene{min-height:270px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;text-align:center}
  .bt-place{font-size:1.3rem;font-weight:700}.bt-word{font-size:2.4rem;font-weight:800;line-height:1.15;color:var(--main);overflow-wrap:anywhere}.dark .bt-word{color:#c4b5fd}
  .bc .bt-label{display:flex;flex-direction:column;gap:6px;font-weight:600;cursor:auto}
  .bt-label input,.bt-label textarea{width:100%;font:inherit;font-weight:400;font-size:16px;line-height:1.6;padding:12px 14px;border-radius:14px;border:1px solid var(--line);background:var(--card);color:inherit;-webkit-user-select:text;user-select:text}`;
  document.head.appendChild(css);

  store = load();
  window.BrainTraining = {
    open() { hub(); showView("view-train"); },
    stop, refreshPill
  };
})();
