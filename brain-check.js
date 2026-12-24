/* =====================================================================
   BRAIN CHECK
   Five short tasks that build a personal baseline.
   First round:   3 practice days (never scored) + 7 test days.
   Later rounds:  1 practice day + 7 test days, every 6 months.
   This is a personal tracker. It is not a medical test.
   ===================================================================== */
(() => {
  "use strict";

  const KEY = "pulsestudy_braincheck_v1";
  const DRAFT_KEY = "pulsestudy_braincheck_draft_v1";
  const FIRST_PRACTICE = 3, LATER_PRACTICE = 1, TEST_DAYS = 7, MONTHS_BETWEEN = 6;

  /* ---------- Small helpers ---------- */
  const rnd = n => Math.floor(Math.random() * n);
  const shuffle = arr => {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };
  const median = arr => {
    const s = [...arr].sort((a, b) => a - b), m = s.length >> 1;
    return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
  };
  const round1 = n => Math.round(n * 10) / 10;
  const pad = n => String(n).padStart(2, "0");
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parseDay = k => { const [y, m, d] = k.split("-").map(Number); return new Date(y, m - 1, d); };
  const addMonths = (k, n) => {
    const d = parseDay(k), day = d.getDate();
    d.setDate(1); d.setMonth(d.getMonth() + n);
    d.setDate(Math.min(day, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()));
    return dayKey(d);
  };
  const niceDay = k => parseDay(k).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
  const deviceId = () => {
    const kind = (navigator.userAgent.match(/iPhone|iPad|Android|Macintosh|Windows|Linux/) || ["Other"])[0];
    return `${kind} ${[screen.width, screen.height].sort((a, b) => a - b).join("x")}`;
  };

  /* ---------- Saved data ---------- */
  let store; // loaded at the bottom, once TESTS exists
  function load() {
    try {
      const d = JSON.parse(localStorage.getItem(KEY));
      if (isValid(d)) return d;
    } catch { /* fall through to an empty record */ }
    return { v: 1, sessions: [] };
  }
  function isValid(d) {
    return !!d && d.v === 1 && Array.isArray(d.sessions) && d.sessions.every(s =>
      s && /^\d{4}-\d{2}-\d{2}$/.test(s.date) && Number.isInteger(s.round) && s.round >= 1 &&
      Number.isFinite(s.ts) && (s.kind === "practice" || s.kind === "test") &&
      s.results && TESTS.every(t => Number.isFinite(s.results[t.id]?.score)));
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(store)); return true; } catch { return false; }
  }
  function getDraft() {
    try {
      const d = JSON.parse(localStorage.getItem(DRAFT_KEY));
      return d && d.date === dayKey() && d.results ? d : null;
    } catch { return null; }
  }
  function setDraft(d) {
    try { d ? localStorage.setItem(DRAFT_KEY, JSON.stringify(d)) : localStorage.removeItem(DRAFT_KEY); } catch { /* optional */ }
  }

  /* ---------- Where am I in the schedule? ---------- */
  function status() {
    const all = store.sessions, last = all[all.length - 1], today = dayKey();
    if (!last) return { round: 1, kind: "practice", n: 1, of: FIRST_PRACTICE, ready: true };
    const inRound = all.filter(s => s.round === last.round);
    const practice = inRound.filter(s => s.kind === "practice").length;
    const tests = inRound.filter(s => s.kind === "test").length;
    if (tests >= TEST_DAYS) {
      const due = addMonths(last.date, MONTHS_BETWEEN);
      return { round: last.round + 1, kind: "practice", n: 1, of: LATER_PRACTICE, ready: today >= due, due };
    }
    const need = last.round === 1 ? FIRST_PRACTICE : LATER_PRACTICE;
    const doneToday = today <= last.date;
    return practice < need
      ? { round: last.round, kind: "practice", n: practice + 1, of: need, ready: !doneToday, doneToday }
      : { round: last.round, kind: "test", n: tests + 1, of: TEST_DAYS, ready: !doneToday, doneToday };
  }
  const testScores = (round, id) => store.sessions
    .filter(s => s.round === round && s.kind === "test").map(s => s.results[id].score);
  const finishedRounds = () => [...new Set(store.sessions.map(s => s.round))]
    .filter(r => store.sessions.filter(s => s.round === r && s.kind === "test").length >= TEST_DAYS);

  /* ---------- Cancellable waiting ----------
     Leaving the screen or the app stops a task cleanly, so no timer keeps running. */
  const STOP = Symbol("stop");
  let run = null;
  function newRun() { stop(); run = { dead: false, kill: new Set(), hidden: false }; return run; }
  function stop() {
    if (!run) return;
    run.dead = true;
    [...run.kill].forEach(k => k());
    run = null;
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
  const frame = r => wait(r, done => { const f = requestAnimationFrame(() => done(performance.now())); return () => cancelAnimationFrame(f); });
  const click = (r, sel) => wait(r, done => {
    const el = root().querySelector(sel);
    el.addEventListener("click", done);
    return () => el.removeEventListener("click", done);
  });
  // Two-button answer, timed from the moment the picture appeared.
  const choose = (r, onset, limit) => wait(r, done => {
    const btns = [...root().querySelectorAll("[data-c]")];
    const answer = (c, t) => { if (t >= onset) done({ c, rt: t - onset }); };
    const down = e => answer(Number(e.currentTarget.dataset.c), e.timeStamp);
    const key = e => {
      if (e.repeat) return;
      if (e.key === "ArrowLeft") answer(0, e.timeStamp);
      if (e.key === "ArrowRight") answer(1, e.timeStamp);
    };
    btns.forEach(b => b.addEventListener("pointerdown", down));
    document.addEventListener("keydown", key);
    const t = setTimeout(() => done({ c: null, rt: limit }), limit);
    return () => {
      clearTimeout(t);
      btns.forEach(b => b.removeEventListener("pointerdown", down));
      document.removeEventListener("keydown", key);
    };
  });

  /* ---------- Shared task screens ---------- */
  const root = () => document.getElementById("view-brain");
  const $ = sel => root().querySelector(sel);
  function draw(html) { root().innerHTML = `<div class="bc">${html}</div>`; }
  function stage(title, body) {
    draw(`<div class="bc-top"><b>${title}</b><button class="bc-link" data-quit>Stop</button></div>
      <div class="bc-bar"><i id="bc-bar"></i></div>${body}`);
    $("[data-quit]").onclick = () => { stop(); hub(); };
  }
  const progress = f => { $("#bc-bar").style.width = `${Math.round(f * 100)}%`; };

  async function twoChoice(r, { title, left, right, trials, warmups, limit, show, gap }) {
    stage(title, `<div class="bc-stage"><div id="bc-cue"></div><div id="bc-stim"></div><div id="bc-note"></div></div>
      <div class="bc-two"><button data-c="0" aria-label="${left.label}">${left.html}</button>
      <button data-c="1" aria-label="${right.label}">${right.html}</button></div>`);
    const out = [];
    const one = async (t, warm) => {
      $("#bc-stim").innerHTML = ""; $("#bc-cue").innerHTML = "";
      $("#bc-note").textContent = warm ? "Warm-up" : "";
      await sleep(r, gap());
      if (t.cue) { $("#bc-cue").textContent = t.cue; await sleep(r, 250); }
      show($("#bc-stim"), t);
      const a = await choose(r, await frame(r), limit);
      const ok = a.c === t.answer && a.rt >= 150; // faster than 150 ms is a guess
      if (warm) {
        $("#bc-note").textContent = ok ? "Correct" : a.c === null ? "Too slow" : "Not that one";
        await sleep(r, 700);
      }
      return { ok, missed: a.c === null, rt: a.rt, type: t.type };
    };
    for (const t of warmups) await one(t, true);
    $("#bc-stim").innerHTML = ""; $("#bc-cue").innerHTML = "";
    $("#bc-note").textContent = "Now for real";
    await sleep(r, 1200);
    for (let i = 0; i < trials.length; i++) { out.push(await one(trials[i], false)); progress((i + 1) / trials.length); }

    // Wrong answers cancel right ones, so tapping fast at random scores about zero.
    const right_ = out.filter(o => o.ok).length, wrong = out.filter(o => !o.ok && !o.missed).length;
    const secs = out.reduce((s, o) => s + o.rt, 0) / 1000;
    const typeRt = type => { const v = out.filter(o => o.ok && o.type === type).map(o => o.rt); return v.length ? Math.round(median(v)) : null; };
    const types = [...new Set(out.map(o => o.type))];
    return {
      score: round1(Math.max(0, (right_ - wrong) / secs * 60)),
      detail: { correct: right_, wrong, missed: out.length - right_ - wrong, medianMs: Object.fromEntries(types.map(t => [t, typeRt(t)])) }
    };
  }

  // Tap tiles in order. Tapping a numbered tile takes it back out.
  async function tapInOrder(r, items, prompt, needAll) {
    const picked = [];
    $("#bc-area").innerHTML = `<p class="bc-ask">${prompt}</p><div class="bc-grid">${items.map((x, i) =>
      `<button class="bc-tile" data-i="${i}">${x}<span></span></button>`).join("")}</div>
      <button class="bc-main" data-done disabled>Done</button>`;
    const tiles = [...root().querySelectorAll(".bc-tile")];
    const paint = () => {
      tiles.forEach((t, i) => {
        const n = picked.indexOf(i);
        t.classList.toggle("on", n >= 0);
        t.lastElementChild.textContent = n >= 0 ? n + 1 : "";
      });
      $("[data-done]").disabled = needAll ? picked.length < items.length : !picked.length;
    };
    tiles.forEach((t, i) => t.onclick = () => {
      const n = picked.indexOf(i);
      if (n >= 0) picked.splice(n, 1); else picked.push(i);
      paint();
    });
    await click(r, "[data-done]");
    return picked.map(i => items[i]);
  }
  async function flash(r, items, ms) {
    for (const x of items) {
      $("#bc-area").innerHTML = `<div class="bc-big">${x}</div>`;
      await sleep(r, ms);
      $("#bc-area").innerHTML = `<div class="bc-big"></div>`;
      await sleep(r, 200);
    }
  }

  /* ---------- 1. Picture Order: remembering a sequence ---------- */
  const PICTURES = [..."🍎🍌🍇🍉🍕🍩🥕🌽🎈🎁🎸🎺🥁🎨📷📚🔑🔔💡🔦🔨🧲🧭⏰☔⚓⛵🚀🚲🚂🚁🚜🌵🌻🌲🍄🐢🐙🦋🐝🐧🦉🦊🐸🐬🦀🐘🦒👑👒👟🧤🧦👓🎩💍⚽🏀🎾🏈🎯🎲🧩🪁🏠⛺🗼🌈⭐🌙🔥⛄"];
  async function pictureOrder(r, ctx) {
    // Skip anything used in the last two sessions, so old sequences can't help or interfere.
    const recent = new Set(store.sessions.slice(-2).flatMap(s => s.results.pictures.detail?.used || []));
    const pool = shuffle(PICTURES.filter(p => !recent.has(p)));
    const sets = [pool.slice(0, 12), pool.slice(12, 24)];
    stage("Picture Order", `<div id="bc-area"></div>`);
    let pairs = 0;
    for (let s = 0; s < sets.length; s++) {
      $("#bc-area").innerHTML = `<div class="bc-big bc-word">Set ${s + 1} of 2</div>`;
      await sleep(r, 1200);
      await flash(r, sets[s], 1300);
      const got = await tapInOrder(r, shuffle(sets[s]), "Tap all 12 in the order you saw them. Guess if you need to.", true);
      // One point for each pair of neighbours put back side by side, in order.
      for (let i = 0; i < 11; i++) if (got.indexOf(sets[s][i + 1]) === got.indexOf(sets[s][i]) + 1) pairs++;
      progress((s + 1) / 2);
    }
    return { score: pairs, detail: { used: sets.flat() } };
  }

  /* ---------- 2. Arrows: ignoring distractions ---------- */
  const arrow = d => `<svg viewBox="0 0 40 40" width="46" height="46"><path d="${d ? "M12 6l14 14-14 14" : "M28 6L14 20l14 14"}" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  function arrows(r) {
    const make = n => shuffle(Array.from({ length: n }, (_, i) => ({ answer: i % 2, type: i % 4 < 2 ? "same" : "mixed" })));
    return twoChoice(r, {
      title: "Arrows", left: { label: "Left", html: arrow(0) }, right: { label: "Right", html: arrow(1) },
      warmups: make(4), trials: make(32), limit: 2000, gap: () => 400 + rnd(400),
      show: (el, t) => {
        const side = t.type === "same" ? t.answer : 1 - t.answer;
        el.innerHTML = `<div class="bc-arrows" data-answer="${t.answer}">${[side, side, t.answer, side, side].map(arrow).join("")}</div>`;
      }
    });
  }

  /* ---------- 3. Size Sort: holding and rearranging ---------- */
  const ANIMALS = [..."🐜🐝🐁🐇🐺🐎🐘🐋"];                    // small to large
  const THINGS = [..."📌🔑📕🪑🚗🚌"].concat(["✈️", "🚢"]);    // small to large
  async function sizeSort(r) {
    stage("Size Sort", `<div id="bc-area"></div>`);
    const trial = async len => {
      const nA = len % 2 ? (len >> 1) + rnd(2) : len / 2;
      const a = shuffle(ANIMALS).slice(0, nA), t = shuffle(THINGS).slice(0, len - nA);
      const want = [...ANIMALS.filter(x => a.includes(x)), ...THINGS.filter(x => t.includes(x))];
      await flash(r, shuffle(want), 1000);
      const got = await tapInOrder(r, shuffle([...ANIMALS, ...THINGS]),
        "Tap what you saw: <b>animals</b> small to large, then <b>things</b> small to large.", false);
      return { ok: got.join() === want.join(), want };
    };
    $("#bc-area").innerHTML = `<div class="bc-big bc-word">Warm-up</div>`;
    await sleep(r, 1200);
    const w = await trial(2);
    $("#bc-area").innerHTML = `<div class="bc-big bc-word">${w.ok ? "Correct" : `It was ${w.want.join(" ")}`}<br>Now for real</div>`;
    await sleep(r, 2000);
    let correct = 0, longest = 0;
    for (let len = 3; len <= 8; len++) {
      let hits = 0;
      for (let k = 0; k < 2; k++) {
        $("#bc-area").innerHTML = `<div class="bc-big bc-word">Ready…</div>`;
        await sleep(r, 900);
        if ((await trial(len)).ok) { hits++; correct++; longest = len; }
      }
      progress((len - 2) / 6);
      if (!hits) break; // two misses at one length ends the task
    }
    return { score: correct, detail: { longest } };
  }

  /* ---------- 4. Switch: changing rules ---------- */
  const figure = (color, shape, size) => `<svg viewBox="0 0 100 100" width="${size}" height="${size}" fill="${color === "blue" ? "#2563eb" : "#f97316"}">${shape === "circle" ? `<circle cx="50" cy="50" r="42"/>` : `<rect x="10" y="10" width="80" height="80" rx="8"/>`}</svg>`;
  function switching(r) {
    // Left button is a blue square, right is an orange circle. Every picture
    // matches one button by color and the other by shape, so the rule decides.
    const make = n => {
      const change = shuffle(Array.from({ length: n }, (_, i) => i % 2 === 1));
      let rule = rnd(2);
      return change.map((c, i) => {
        if (i && c) rule = 1 - rule;
        const color = rnd(2) ? "blue" : "orange", shape = color === "blue" ? "circle" : "square";
        const answer = rule ? (color === "blue" ? 0 : 1) : (shape === "square" ? 0 : 1);
        return { cue: rule ? "COLOR" : "SHAPE", color, shape, answer, type: i && c ? "switch" : "stay" };
      });
    };
    return twoChoice(r, {
      title: "Switch", left: { label: "Blue square", html: figure("blue", "square", 62) }, right: { label: "Orange circle", html: figure("orange", "circle", 62) },
      warmups: make(6), trials: make(32), limit: 3000, gap: () => 350,
      show: (el, t) => { el.innerHTML = `<div data-answer="${t.answer}">${figure(t.color, t.shape, 120)}</div>`; }
    });
  }

  /* ---------- 5. Match: quick comparing ---------- */
  const MATCH_MS = 45000;
  async function matching(r) {
    stage("Match", `<div class="bc-stage"><div id="bc-stim"></div><div id="bc-note"></div></div>
      <div class="bc-two"><button data-c="0">Same</button><button data-c="1">Different</button></div>`);
    const grid = on => `<div class="bc-cells">${Array.from({ length: 16 }, (_, i) => `<i class="${on.has(i) ? "on" : ""}"></i>`).join("")}</div>`;
    const trial = async limit => {
      $("#bc-stim").innerHTML = "";
      await sleep(r, 120);
      const cells = shuffle([...Array(16).keys()]), a = new Set(cells.slice(0, 6)), b = new Set(a), answer = rnd(2);
      if (answer) { b.delete(cells[0]); b.add(cells[6]); } // one square moves
      $("#bc-stim").innerHTML = `<div class="bc-pair" data-answer="${answer}">${grid(a)}${grid(b)}</div>`;
      const c = await choose(r, await frame(r), limit);
      return c.c === null ? null : c.c === answer && c.rt >= 150;
    };
    for (let i = 0; i < 3; i++) {
      $("#bc-note").textContent = "Warm-up";
      const ok = await trial(10000);
      $("#bc-note").textContent = ok ? "Correct" : "Not that one";
      await sleep(r, 700);
    }
    $("#bc-stim").innerHTML = ""; $("#bc-note").textContent = "Now for real: 45 seconds";
    await sleep(r, 1500);
    $("#bc-note").textContent = "";
    const start = performance.now();
    let right = 0, wrong = 0, left;
    while ((left = MATCH_MS - (performance.now() - start)) > 150) {
      const ok = await trial(left - 130);
      if (ok) right++; else if (ok === false) wrong++;
      progress((performance.now() - start) / MATCH_MS);
    }
    return { score: Math.max(0, right - wrong), detail: { correct: right, wrong } };
  }

  const TESTS = [
    { id: "pictures", name: "Picture Order", skill: "Memory for events", unit: "pairs kept in order, out of 22", max: 22, run: pictureOrder,
      how: "You'll see 12 pictures, one at a time. Then tap them in the same order. There are 2 sets." },
    { id: "arrows", name: "Arrows", skill: "Attention and self-control", unit: "speed and accuracy points", run: arrows,
      how: "Five arrows appear. Tap the direction of the <b>middle</b> one and ignore the rest. Be quick, but accurate." },
    { id: "sort", name: "Size Sort", skill: "Working memory", unit: "lists correct, out of 12", max: 12, run: sizeSort,
      how: `You'll see animals and things, one at a time. Then tap the <b>animals</b> from small to large, followed by the <b>things</b> from small to large.
        <span class="bc-line">${ANIMALS.join("")}</span><span class="bc-line">${THINGS.join("")}</span>Lists get longer until you miss two in a row at one length. Everyone hits a limit.` },
    { id: "switch", name: "Switch", skill: "Mental flexibility", unit: "speed and accuracy points", run: switching,
      how: "A word tells you to match by <b>COLOR</b> or by <b>SHAPE</b>. Tap the button that matches the picture that way. The rule keeps changing." },
    { id: "match", name: "Match", skill: "Processing speed", unit: "right minus wrong, in 45 seconds", run: matching,
      how: "Two patterns appear side by side. Tap <b>Same</b> or <b>Different</b>. Do as many as you can in 45 seconds." }
  ];

  /* ---------- Session flow ---------- */
  function begin() {
    const st = status();
    if (!st.ready) return hub();
    if (navigator.storage?.persist) navigator.storage.persist().catch(() => {});
    const d = getDraft();
    d ? session(d) : checkIn();
  }

  function checkIn() {
    const qs = [
      ["sleep", "Sleep last night", ["Under 5h", "5–6h", "7–8h", "9h+"]],
      ["stress", "Stress right now", ["Low", "Medium", "High"]],
      ["ill", "Feeling sick?", ["No", "Yes"]]
    ];
    const ans = {};
    draw(`<button class="bc-link" data-back>‹ Back</button><h2>Before you start</h2>
      <p class="bc-sub">These help explain an unusual day later.</p>
      ${qs.map(([k, q, o]) => `<div class="bc-card"><p class="bc-q">${q}</p><div class="bc-opts">${o.map(x =>
        `<button data-k="${k}" data-v="${x}">${x}</button>`).join("")}</div></div>`).join("")}
      <p class="bc-sub">Find a quiet spot and silence notifications. This takes about 6 to 8 minutes.</p>
      <button class="bc-main" data-go disabled>Continue</button>`);
    $("[data-back]").onclick = hub;
    root().querySelectorAll("[data-k]").forEach(b => b.onclick = () => {
      ans[b.dataset.k] = b.dataset.v;
      root().querySelectorAll(`[data-k="${b.dataset.k}"]`).forEach(x => x.classList.toggle("on", x === b));
      $("[data-go]").disabled = Object.keys(ans).length < qs.length;
    });
    $("[data-go]").onclick = () => {
      const d = { date: dayKey(), factors: ans, results: {} };
      setDraft(d); session(d);
    };
  }

  async function session(d) {
    for (let i = 0; i < TESTS.length; i++) {
      const t = TESTS[i];
      let note = "";
      while (!d.results[t.id]) {
        const r = newRun();
        draw(`<div class="bc-top"><span class="bc-sub">Task ${i + 1} of ${TESTS.length}</span><button class="bc-link" data-quit>Stop</button></div>
          ${note ? `<p class="bc-warn">${note}</p>` : ""}
          <div class="bc-card"><p class="bc-skill">${t.skill}</p><h2>${t.name}</h2><p class="bc-how">${t.how}</p></div>
          <button class="bc-main" data-go>Begin</button>`);
        $("[data-quit]").onclick = () => { stop(); hub(); };
        try {
          await click(r, "[data-go]");
          r.active = true;
          d.results[t.id] = await t.run(r);
          r.active = false;
          setDraft(d);
        } catch (e) {
          if (e !== STOP) throw e;
          if (!r.hidden) return; // left on purpose; finished tasks stay saved for today
          note = "You left the app mid-task, so this one starts over. Finished tasks are saved.";
        }
      }
    }
    finish(d);
  }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && run?.active) { run.hidden = true; stop(); }
  });

  function finish(d) {
    const st = status();
    store.sessions.push({ date: d.date, ts: Date.now(), round: st.round, kind: st.kind, factors: d.factors, device: deviceId(), results: d.results });
    const saved = save();
    setDraft(null); stop(); refreshPill();
    if (st.kind === "test" && st.n === TEST_DAYS) {
      hub();
      if (!saved) alert("This device couldn't save today's session. Export a backup now.");
      return;
    }
    const next = st.kind === "practice" && st.n === st.of ? "Practice is finished. Scored days start next time." : "Come back tomorrow at about the same time.";
    draw(`<div class="bc-done"><div class="bc-tick">✓</div><h2>${st.kind === "practice" ? "Practice" : "Test"} day ${st.n} of ${st.of} done</h2>
      <p class="bc-sub">${next} If you miss a day, just carry on with the next one.</p>
      ${saved ? "" : `<p class="bc-warn">This device couldn't save today's session. Export a backup before closing the app.</p>`}
      <button class="bc-main" data-hub>Done</button></div>`);
    $("[data-hub]").onclick = hub;
  }

  /* ---------- Main Brain Check screen ---------- */
  function hub() {
    const st = status(), d = getDraft(), rounds = finishedRounds(), last = store.sessions[store.sessions.length - 1];
    const dots = st.due ? "" : `<div class="bc-dots">${Array.from({ length: st.of }, (_, i) => `<i class="${i < st.n - 1 ? "on" : ""}"></i>`).join("")}</div>`;
    let head, text;
    if (st.due && !st.ready) { head = "All done for now"; text = `Your next check is due ${niceDay(st.due)}.`; }
    else if (st.doneToday) { head = "Done for today"; text = `Next is ${st.kind} day ${st.n} of ${st.of}.`; }
    else {
      head = `${st.kind === "practice" ? "Practice" : "Test"} day ${st.n} of ${st.of}`;
      text = st.kind === "practice" ? "Practice days don't count. They let you learn the tasks first, so getting used to them doesn't look like improvement."
        : "Today counts toward your results. Aim for the same time of day and the same device.";
      if (last && st.n + st.round > 2) text += ` Last time you started around ${new Date(last.ts).toLocaleTimeString(undefined, { hour: "numeric" })}.`;
    }
    draw(`<button class="bc-link" data-home>‹ Home</button>
      <h2>Brain Check</h2><p class="bc-sub">Five short tasks that track your thinking against your own baseline.</p>
      <div class="bc-card"><h3>${head}</h3>${dots}<p class="bc-sub">${text}</p>
        ${st.ready ? `<button class="bc-main" data-start>${d ? "Continue today's session" : "Start"}</button>` : ""}</div>
      ${rounds.length ? results(rounds) : `<div class="bc-card"><h3>Your results</h3>
        <p class="bc-sub">These appear after ${TEST_DAYS} test days. Single days bounce around too much to mean anything, so they stay hidden.</p></div>`}
      <div class="bc-card"><h3>Backup</h3><p class="bc-sub">Results live only on this device. Save a copy now and then. This is separate from the study card export.</p>
        <div class="bc-row"><button data-export ${store.sessions.length ? "" : "disabled"}>Export</button>
        <label>Import<input type="file" accept=".json,application/json" data-import hidden></label>
        <button class="bc-red" data-reset ${store.sessions.length ? "" : "disabled"}>Erase</button></div></div>
      <p class="bc-fine">Brain Check is a personal tracker, not a medical test. It can't find or rule out dementia. If you notice changes in daily life, talk to a doctor whatever it shows.</p>`);
    $("[data-home]").onclick = () => goHome();
    if (st.ready) $("[data-start]").onclick = begin;
    $("[data-export]").onclick = exportData;
    $("[data-import]").onchange = importData;
    $("[data-reset]").onclick = () => {
      if (!confirm("Erase all Brain Check results on this device? This can't be undone.")) return;
      store = { v: 1, sessions: [] }; save(); setDraft(null); refreshPill(); hub();
    };
  }

  function results(rounds) {
    const now = rounds[rounds.length - 1], later = now !== rounds[0];
    const devices = new Set(store.sessions.filter(s => s.kind === "test" && rounds.includes(s.round)).map(s => s.device));
    let below = false;
    const rows = TESTS.map(t => {
      const base = testScores(rounds[0], t.id), lo = Math.min(...base), hi = Math.max(...base), mid = median(base);
      const cur = later ? median(testScores(now, t.id)) : mid;
      const top = t.max || Math.max(hi, cur) * 1.25 || 1, pct = v => Math.min(100, v / top * 100);
      const verdict = cur < lo ? "Below your baseline range" : cur > hi ? "Above your baseline range" : "Within your baseline range";
      if (cur < lo) below = true;
      return `<div class="bc-res"><div class="bc-top"><b>${t.skill}</b><b>${round1(cur)}</b></div>
        <div class="bc-track"><i style="left:${pct(lo)}%;width:${Math.max(1.5, pct(hi) - pct(lo))}%"></i><em style="left:${pct(cur)}%"></em></div>
        <p class="bc-fine">${t.name}: ${t.unit}. Baseline ${round1(mid)}, range ${round1(lo)} to ${round1(hi)}.${later ? ` <b>${verdict}.</b>` : ""}</p></div>`;
    }).join("");
    return `<div class="bc-card"><h3>${later ? `Check ${now} against your baseline` : "Your baseline"}</h3>
      <p class="bc-sub">The shaded band is your lowest to highest baseline day. The line is your middle score${later ? " this time" : ""}. Scores can't be compared between tasks.</p>${rows}
      ${later ? `<p class="bc-fine">Small gains often come from having done the tasks before.</p>` : ""}
      ${below ? `<p class="bc-warn">A lower score has many ordinary causes, such as poor sleep, stress, illness or a new phone. If you've also noticed changes in daily life, talk to a doctor.</p>` : ""}
      ${devices.size > 1 ? `<p class="bc-warn">Some test days used a different device. That can shift the timed scores.</p>` : ""}</div>`;
  }

  /* ---------- Backup ---------- */
  async function exportData() {
    const name = `brain-check-${dayKey()}.json`, text = JSON.stringify(store, null, 2);
    const file = new File([text], name, { type: "application/json" });
    if (matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [file] })) {
      try { await navigator.share({ files: [file] }); return; }
      catch (e) { if (e.name === "AbortError") return; }
    }
    const url = URL.createObjectURL(file), a = document.createElement("a");
    a.href = url; a.download = name; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  async function importData(e) {
    const f = e.target.files[0];
    if (!f) return;
    let d = null;
    try { d = JSON.parse(await f.text()); } catch { /* handled below */ }
    if (!isValid(d)) { alert("That isn't a Brain Check backup. Nothing was changed."); e.target.value = ""; return; }
    if (store.sessions.length && !confirm(`Replace the ${store.sessions.length} sessions on this device with the ${d.sessions.length} in this file?`)) { e.target.value = ""; return; }
    store = { v: 1, sessions: d.sessions }; setDraft(null);
    if (!save()) alert("This device couldn't save the imported results.");
    refreshPill(); hub();
  }

  /* ---------- Home screen label ---------- */
  function refreshPill() {
    const el = document.getElementById("stat-brain-pill");
    if (!el) return;
    const st = status();
    el.textContent = st.due && !st.ready ? `Next: ${parseDay(st.due).toLocaleDateString(undefined, { month: "short", year: "numeric" })}`
      : st.doneToday ? "Done today" : `${st.kind === "practice" ? "Practice" : "Day"} ${st.n}/${st.of}`;
  }

  /* ---------- Styles (kept here so tasks never wait on Tailwind) ---------- */
  const css = document.createElement("style");
  css.textContent = `
  .bc{--card:#fff;--soft:#f1f5f9;--line:#e2e8f0;--mute:#64748b;--main:#7c3aed;--tint:#ddd6fe;--link:#2563eb;display:flex;flex-direction:column;gap:16px;touch-action:manipulation}
  .dark .bc{--card:#1C1C1E;--soft:#2C2C2E;--line:#334155;--mute:#94a3b8;--tint:#5b21b6;--link:#60a5fa}
  .bc *{box-sizing:border-box}.bc p,.bc h2,.bc h3{margin:0}
  .bc button,.bc label{font:inherit;color:inherit;border:0;background:none;cursor:pointer;touch-action:manipulation}
  .bc h2{font-size:1.5rem;font-weight:800;letter-spacing:-.02em}.bc h3{font-size:1.1rem;font-weight:700}
  .bc-sub{font-size:.875rem;color:var(--mute);line-height:1.45}.bc-fine{font-size:.75rem;color:var(--mute);line-height:1.45}
  .bc-warn{font-size:.8125rem;line-height:1.45;padding:10px 12px;border-radius:12px;background:#fef3c7;color:#78350f}
  .bc .bc-link{color:var(--link);font-weight:600;font-size:.875rem;padding:6px 0;align-self:flex-start}
  .bc-card{background:var(--card);border:1px solid var(--line);border-radius:24px;padding:20px;display:flex;flex-direction:column;gap:12px}
  .bc .bc-main{width:100%;padding:16px;border-radius:16px;background:var(--main);color:#fff;font-weight:700}
  .bc button:disabled{opacity:.4;cursor:default}
  .bc-top{display:flex;justify-content:space-between;align-items:center;gap:12px}
  .bc-bar{height:6px;border-radius:9px;background:var(--line);overflow:hidden}.bc-bar i{display:block;height:100%;width:0;background:var(--main)}
  .bc-skill{font-size:.75rem;font-weight:700;color:var(--main)}.dark .bc-skill{color:#c4b5fd}
  .bc-how{line-height:1.55}.bc-line{display:block;font-size:1.45rem;letter-spacing:.12em;margin:8px 0;white-space:nowrap}
  .bc-q{font-weight:600}.bc-opts,.bc-row{display:flex;gap:8px}
  .bc-opts button,.bc-row button,.bc-row label{flex:1;padding:11px 4px;border-radius:12px;background:var(--soft);font-size:.8125rem;font-weight:600;text-align:center}
  .bc-opts .on{background:var(--main);color:#fff}.bc-row .bc-red{color:#dc2626}.dark .bc-row .bc-red{color:#f87171}
  .bc-dots{display:flex;gap:6px}.bc-dots i{flex:1;height:8px;border-radius:9px;background:var(--line)}.bc-dots .on{background:var(--main)}
  .bc-stage{height:250px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px}
  #bc-cue{height:32px;font-size:1.5rem;font-weight:800;letter-spacing:.08em}#bc-stim{height:130px;display:flex;align-items:center;justify-content:center}#bc-note{height:24px;font-weight:600;color:var(--mute)}
  .bc-arrows{display:flex;gap:2px}
  .bc-two{display:grid;grid-template-columns:1fr 1fr;gap:12px}
  .bc-two button{height:112px;border-radius:24px;background:var(--card);border:1px solid var(--line);font-weight:700;font-size:1.1rem;display:flex;align-items:center;justify-content:center}
  .bc-two button:active,.bc-tile:active{background:var(--soft)!important}
  .bc-pair{display:flex;gap:28px}.bc-cells{display:grid;grid-template-columns:repeat(4,1fr);gap:3px;width:122px;height:122px}
  .bc-cells i{border-radius:4px;background:var(--line)}.bc-cells .on{background:var(--main)}.dark .bc-cells .on{background:#a78bfa}
  .bc-big{height:300px;display:flex;align-items:center;justify-content:center;font-size:7rem;line-height:1}.bc-word{font-size:1.4rem;font-weight:700;line-height:1.7;text-align:center}
  #bc-area{display:flex;flex-direction:column;gap:14px}.bc-ask{line-height:1.45}
  .bc-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
  .bc .bc-tile{position:relative;height:74px;border-radius:16px;background:var(--card);border:2px solid var(--line);font-size:2.1rem;line-height:1}
  .bc .bc-tile.on{border-color:var(--main)}.bc-tile span{position:absolute;top:3px;right:3px;min-width:20px;height:20px;border-radius:10px;font-size:.75rem;font-weight:700;line-height:20px;color:#fff}
  .bc-tile.on span{background:var(--main)}
  .bc-res{display:flex;flex-direction:column;gap:6px;padding-top:12px;border-top:1px solid var(--line)}
  .bc-track{position:relative;height:12px;border-radius:9px;background:var(--soft)}.bc-track i{position:absolute;top:0;bottom:0;border-radius:9px;background:var(--tint)}
  .bc-track em{position:absolute;top:-3px;bottom:-3px;width:4px;margin-left:-2px;border-radius:4px;background:var(--main)}.dark .bc-track em{background:#c4b5fd}
  .bc-done{display:flex;flex-direction:column;gap:16px;text-align:center;padding-top:40px}
  .bc-tick{width:64px;height:64px;margin:0 auto;border-radius:20px;background:var(--main);color:#fff;font-size:2rem;line-height:64px}`;
  document.head.appendChild(css);

  store = load();
  window.BrainCheck = {
    open() { stop(); hub(); showView("view-brain"); },
    stop, refreshPill
  };
})();
