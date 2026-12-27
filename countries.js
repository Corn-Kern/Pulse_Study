/* =====================================================================
   COUNTRIES OF THE WORLD
   World Map:           explore, learn 5 at a time, and quiz, by continent
                        or with every country together.
   Country of the Day:  one country per calendar day, counted from START.
   Map shapes, capitals and facts live in countries-data.json.
   Borders come from Natural Earth (public domain).
   ===================================================================== */
(() => {
  "use strict";

  const KEY = "pulsestudy_countries_v1";
  const START = [2026, 12, 25];          // first Country of the Day: year, month, day
  const ALL = "Countries of the World";  // the "everything together" entry
  const REGIONS = { "Africa": "#d97706", "Europe": "#6366f1", "Asia": "#e11d48", "North America": "#0d9488", "South America": "#059669", "Oceania": "#7c3aed" };
  const LABEL_AT = { "Africa": [525, 265], "Europe": [528, 115], "Asia": [735, 150], "North America": [215, 130], "South America": [305, 320], "Oceania": [855, 345] };
  const AREAS = { "Africa": ["North", "West", "Central", "East", "Southern"], "Europe": ["North", "West", "South", "East"], "Asia": ["Western", "Central", "South", "East", "Southeast"], "North America": ["Mainland", "Caribbean"] };

  /* ---------- Small helpers ---------- */
  const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const shuffle = arr => {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };
  const list = names => names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}` : names[0];
  const root = () => document.getElementById("view-countries");
  const $ = (sel, el = root()) => el.querySelector(sel);
  function draw(html) { root().innerHTML = `<div class="cw">${html}</div>`; window.scrollTo(0, 0); }
  // Buttons say what they do with data-a, and may carry a value in data-v.
  const act = (el, handlers) => el.querySelectorAll("[data-a]").forEach(b => { b.onclick = () => handlers[b.dataset.a](b.dataset.v, b); });
  const back = (label, action) => `<button class="link" data-a="${action}">‹ ${label}</button>`;

  /* ---------- Data and progress ---------- */
  let data = null, loading = null, C = null;
  function load() {
    return loading ??= fetch("countries-data.json")
      .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(d => { data = d; C = d.countries; })
      .catch(e => { loading = null; throw e; });
  }
  // 1 = learning, 2 = known. A country that isn't listed is new.
  let known = {};
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    for (const k in saved?.known) if (/^[A-Z]{3}$/.test(k) && [1, 2].includes(saved.known[k])) known[k] = saved.known[k];
  } catch { /* start fresh */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ v: 1, known })); } catch { /* storage full or off */ } refreshPill(); };
  const inRegion = (k, r) => !!C[k] && (r === ALL || C[k].r === r);
  const ids = (r, area = "All") => Object.keys(C).filter(k => inRegion(k, r) && (area === "All" || C[k].g === area));
  const count = l => l.filter(k => known[k] === 2).length;
  const flag = k => String.fromCodePoint(...[...C[k].a].map(c => 127397 + c.charCodeAt(0)));
  const neighbours = k => C[k].b.map(x => C[x].n).sort((a, b) => a.localeCompare(b));

  let region = null, area = "All", selected = null, session = null, map = null, showNames = false, timer = null;
  function stop() { clearTimeout(timer); session = null; map = null; }

  /* ---------- Section menu ---------- */
  let fromDaily = false; // Country of the Day can also be opened from the Daily section
  const openDay = () => open(true);
  async function open(daySection) {
    fromDaily = daySection === true;
    const start = () => fromDaily ? showDay(todayIndex()) : menu();
    stop();
    showView("view-countries");
    if (!data) {
      draw(`${back("Home", "home")}<h2>${ALL}</h2><p class="sub">Loading the maps…</p>`);
      act(root(), { home: () => goHome() });
      try { await load(); } catch {
        if (!root().classList.contains("hidden")) {
          draw(`${back("Home", "home")}<h2>${ALL}</h2><p>The maps didn't load. Connect to the internet and try again.</p><button class="go" data-a="retry">Try again</button>`);
          act(root(), { home: () => goHome(), retry: () => open(fromDaily) });
        }
        return;
      }
      if (root().classList.contains("hidden")) return; // left while it was loading
    }
    start();
  }
  function menu() {
    stop();
    const all = Object.keys(C), today = daily(todayIndex());
    draw(`${back("Home", "home")}<h2>${ALL}</h2>
      <button class="choice" data-a="map">${ICON.globe}<span><b>World Map</b><span class="sub">Learn where every country is</span><span class="tag">${count(all)} of ${all.length} known</span></span></button>
      <button class="choice" data-a="day">${ICON.day}<span><b>Country of the Day</b><span class="sub">Meet one new country each day</span><span class="tag">${esc(C[today].n)}</span></span></button>`);
    act(root(), { home: () => goHome(), map: worldMap, day: () => showDay(todayIndex()) });
  }

  /* ---------- World Map: choose a place ---------- */
  function worldMap() {
    stop();
    const all = Object.keys(C), names = Object.keys(REGIONS);
    const row = (r, color) => { const l = ids(r), n = count(l); return `<button class="row" data-a="open" data-v="${r}"><b>${r}</b><span class="sub">${n} of ${l.length}</span><span class="meter"><i style="width:${n / l.length * 100}%;background:${color}"></i></span></button>`; };
    draw(`${back(ALL, "menu")}<h2>World Map</h2><p class="sub">Tap a continent, or put every country together.</p>
      <svg class="overview" viewBox="0 0 1000 425" role="img" aria-label="World map of six continents">
        ${names.map(r => `<path d="${data.world[r]}" fill="${REGIONS[r]}" transform="scale(.5)" data-a="open" data-v="${r}"/>`).join("")}
        ${names.map(r => `<text x="${LABEL_AT[r][0]}" y="${LABEL_AT[r][1]}">${r}</text>`).join("")}</svg>
      <div class="rows">${row(ALL, "var(--main)")}${names.map(r => row(r, REGIONS[r])).join("")}</div>
      ${all.some(k => known[k]) ? `<button class="link" data-a="reset">Reset map progress</button>` : ""}
      <p class="fine">Covers the 193 UN members, plus Vatican City, Palestine, Kosovo and Taiwan. Borders show who controls the land, so some are disputed.</p>`);
    act(root(), { menu, open: r => openRegion(r), reset: () => { if (confirm("Erase your World Map progress on this device? This can't be undone.")) { known = {}; save(); worldMap(); } } });
  }

  /* ---------- Explore one continent, or the whole world ---------- */
  function openRegion(r, a = "All") {
    stop();
    region = r; area = a; selected = null;
    draw(`${back("World Map", "up")}<div class="bar"><h2>${r}</h2><span class="sub" id="cw-count"></span></div>
      ${AREAS[r] ? `<div class="chips">${["All", ...AREAS[r]].map(x => `<button data-a="area" data-v="${x}">${x}</button>`).join("")}</div>` : ""}
      <div class="map" id="cw-map"></div><div class="panel" id="cw-info" aria-live="polite"></div>
      <div class="two"><button class="go wide" data-a="learn" id="cw-learn"></button><button class="go alt" data-a="find">Quiz: find it</button><button class="go alt" data-a="name">Quiz: name it</button></div>
      <div class="key fine"><span><i style="background:var(--land)"></i>New</span><span><i style="background:var(--some)"></i>Learning</span><span><i style="background:var(--main)"></i>Known</span></div>`);
    act(root(), { up: worldMap, area: v => { area = v; selected = null; paintArea(); }, learn, find: () => quiz("find"), name: () => quiz("name") });
    map = makeMap($("#cw-map"), r, tapExplore);
    paintArea();
  }
  function paintArea() {
    const l = ids(region, area), left = l.filter(k => known[k] !== 2).length;
    root().querySelectorAll(".chips button").forEach(b => b.classList.toggle("on", b.dataset.v === area));
    $("#cw-count").textContent = `${count(l)} of ${l.length} known`;
    $("#cw-learn").textContent = left ? `Learn ${Math.min(5, left)} ${left === 1 ? "country" : "countries"}` : "Practice 5 again";
    map.active(l); map.frame(l); map.hot(selected ? [selected] : []); info();
  }
  const about = k => { const b = neighbours(k); return `<p class="big">${esc(C[k].n)}</p><p class="sub">${b.length ? `Next to ${esc(list(b))}` : "No land borders with other countries on this list"}</p>`; };
  function info(territory) {
    $("#cw-info").innerHTML = territory ? `<p class="big">${esc(territory)}</p><p class="sub">Not one of the countries on your list.</p>`
      : selected ? about(selected)
      : `<p><b>Tap any country to see its name.</b></p><p class="sub">${region === ALL ? "In crowded spots, the first tap zooms in. Tap again to choose." : "Pinch or use + and − to zoom. Small countries show as dots."}</p>`;
  }
  function tapExplore(k, territory) {
    if (!k) { if (territory) { selected = null; map.hot([]); info(territory); } return; }
    selected = k;
    if (area !== "All" && C[k].g !== area) { area = C[k].g; paintArea(); return; }
    map.hot([k]); info();
  }

  /* ---------- Learn and quiz ---------- */
  const distance = (a, b) => Math.hypot(map.at(a)[0] - map.at(b)[0], map.at(a)[1] - map.at(b)[1]);
  const nearest = (l, k) => [...l].sort((a, b) => distance(a, k) - distance(b, k));

  function learn() {
    const l = ids(region, area), learning = shuffle(l.filter(k => known[k] === 1)), fresh = shuffle(l.filter(k => !known[k]));
    // Up to two you missed before, then new ones close together so they form one picture.
    let set = learning.slice(0, 2);
    const seed = set[0] || fresh[0];
    set = [...set, ...(seed ? nearest(fresh, seed) : [])].slice(0, 5);
    if (set.length < 5) set = [...new Set([...set, ...learning])].slice(0, 5);
    if (!set.length) set = shuffle(l).slice(0, 5);
    begin({ title: "Learn", set, repeat: true, steps: [...set.map(k => ["meet", k]), ...shuffle(set).map(k => ["find", k]), ...shuffle(set).map(k => ["name", k])] });
  }
  function quiz(kind) {
    const set = shuffle(ids(region, area)).slice(0, 10);
    begin({ title: kind === "find" ? "Find it" : "Name it", kind, set, steps: set.map(k => [kind, k]) });
  }
  function begin(s) {
    session = { ...s, i: 0, missed: new Set(), locked: false };
    draw(`<div class="bar"><b>${s.title} · ${region}${area === "All" ? "" : `, ${area}`}</b><button class="link" data-a="quit">Stop</button></div>
      <span class="meter"><i id="cw-done" style="width:0;background:var(--main)"></i></span>
      <div class="panel" id="cw-ask" aria-live="polite"></div><div class="map" id="cw-map"></div><div class="two pick" id="cw-pick"></div>`);
    act(root(), { quit: () => openRegion(region, area) });
    map = makeMap($("#cw-map"), region, tapAnswer, true);
    map.active(ids(region, area));
    step();
  }
  function step() {
    const s = session;
    if (!s) return;
    if (s.i >= s.steps.length) return finish();
    const [kind, k] = s.steps[s.i], l = ids(region, area), near = [k, ...C[k].b.filter(x => inRegion(x, region))];
    s.locked = false;
    $("#cw-done").style.width = `${s.i / s.steps.length * 100}%`;
    const ask = $("#cw-ask"), choices = $("#cw-pick");
    choices.innerHTML = "";
    if (kind === "meet") {
      map.frame(near, l); map.hot([k]);
      ask.innerHTML = about(k);
      choices.innerHTML = `<button class="go wide" data-a="next">Next</button>`;
      act(choices, { next: () => { s.i++; step(); } });
    } else if (kind === "find") {
      map.frame(area !== "All" || region === ALL && !s.repeat ? l : s.repeat ? s.set : ids(region, C[k].g));
      map.hot([]);
      ask.innerHTML = `<p class="sub">Tap this country</p><p class="big">${esc(C[k].n)}</p>`;
    } else {
      map.frame(near, l); map.hot([k]);
      ask.innerHTML = `<p class="big">Which country is orange?</p>`;
      const others = shuffle(nearest(l.filter(x => x !== k), k).slice(0, 7)).slice(0, 3);
      choices.innerHTML = shuffle([k, ...others]).map(x => `<button class="go alt" data-a="pick" data-v="${x}">${esc(C[x].n)}</button>`).join("");
      act(choices, { pick: (v, b) => {
        if (s.locked) return;
        choices.querySelector(`[data-v="${k}"]`).classList.add("right");
        if (v !== k) b.classList.add("wrong");
        mark(v === k, v === k ? "" : `That's <b>${esc(C[k].n)}</b>, not ${esc(C[v].n)}.`);
      } });
    }
  }
  function tapAnswer(k, territory) {
    const s = session;
    if (!s || s.locked || !s.steps[s.i]) return;
    const [kind, want] = s.steps[s.i];
    if (kind !== "find" || (!k && !territory)) return;
    if (k === want) { map.hot([k]); return mark(true, ""); }
    map.hot([want], k ? [k] : []);
    map.reveal(k ? [want, k] : [want]);
    mark(false, `That was ${esc(k ? C[k].n : territory)}. <b>${esc(C[want].n)}</b> is in orange.`);
  }
  function mark(ok, message) {
    const s = session, [kind, k] = s.steps[s.i];
    s.locked = true;
    if (!ok) {
      s.missed.add(k);
      if (s.repeat) s.steps.splice(Math.min(s.i + 3, s.steps.length), 0, [kind, k]); // ask again soon
    }
    $("#cw-ask").innerHTML = ok ? `<p class="big ok">Right, ${esc(C[k].n)}</p>` : `<p class="big no">Not quite</p><p>${message}</p>`;
    const next = () => { if (session === s) { s.i++; step(); } };
    if (ok) { timer = setTimeout(next, 850); return; }
    const b = document.createElement("button");
    b.className = "go wide"; b.textContent = "Next"; b.onclick = next;
    $("#cw-pick").append(b); b.scrollIntoView({ block: "nearest" });
  }
  function finish() {
    const s = session, r = region, a = area;
    // A clean Learn round makes a country Known. In a quiz it moves up one step.
    s.set.forEach(k => { known[k] = s.missed.has(k) ? 1 : s.repeat || known[k] ? 2 : 1; });
    save();
    draw(`<h2>${s.set.length - s.missed.size} of ${s.set.length} with no misses</h2>
      <p class="sub">${s.missed.size ? "Countries you missed go back to Learning, so they come up again." : "All of these moved up."}</p>
      <div class="map" id="cw-map"></div>
      <div class="panel results">${s.set.map(k => `<p><b>${esc(C[k].n)}</b><span class="${s.missed.has(k) ? "no" : "ok"}">${known[k] === 2 ? "Known" : "Learning"}</span></p>`).join("")}</div>
      <button class="go" data-a="more">${s.repeat ? "Learn 5 more" : "Another round"}</button><button class="go alt" data-a="done">Back to ${r}</button>`);
    session = null;
    map = makeMap($("#cw-map"), r, () => {});
    map.active(ids(r, a)); map.frame(s.set);
    act(root(), { more: () => s.repeat ? learn() : quiz(s.kind), done: () => openRegion(r, a) });
  }

  /* ---------- Map: drag, pinch, and dots for tiny countries ---------- */
  function makeMap(box, r, onTap, hideNames) {
    const world = r === ALL, W = world ? 3000 : 1000, H = world ? 1300 : 1000, EDGE = 150;
    const DOT = world ? 4 : 6, SMALL = world ? 7 : 15, MAX = 14;
    const items = data.maps[world ? "World" : r], by = Object.fromEntries(items.map(i => [i.id, i])), mine = items.filter(i => inRegion(i.id, r));
    let live = new Set(), hots = [], bads = [], v = { k: .3, x: 0, y: 0 }, w = box.clientWidth, h = box.clientHeight;
    box.innerHTML = `<svg aria-label="Map of ${r}"><g class="g"><g transform="scale(${world ? 1 : .5})">${items.map(i => `<path d="${i.d}" data-k="${i.id}"/>`).join("")}</g><g class="dots"></g></g><g class="labels"></g></svg>
      <div class="zoom"><button aria-label="Zoom out">−</button><button aria-label="Zoom in">+</button></div>${hideNames ? "" : `<button class="names" aria-pressed="${showNames}">Names</button>`}`;
    const svg = $("svg", box), g = $(".g", box), dots = $(".dots", box), labels = $(".labels", box), path = {};
    box.querySelectorAll("path").forEach(p => { path[p.dataset.k] = p; });
    const state = k => `${known[k] ? ` s${known[k]}` : ""}${hots.includes(k) ? " hot" : ""}${bads.includes(k) ? " bad" : ""}`;
    const small = i => i.s * v.k < SMALL;
    const screen = i => [i.c[0] * v.k + v.x, i.c[1] * v.k + v.y];

    function paint() {
      for (const i of items) path[i.id].setAttribute("class", inRegion(i.id, r) ? `t${state(i.id)}${live.has(i.id) ? "" : " off"}` : "");
      place();
    }
    function place() {
      const min = Math.min(.2, w / W * .9);
      v.k = Math.max(min, Math.min(MAX, v.k));
      const fit = (pos, size, len) => (len + 2 * EDGE) * v.k < size ? (size - len * v.k) / 2 : Math.max(size - (len + EDGE) * v.k, Math.min(EDGE * v.k, pos));
      v.x = fit(v.x, w, W); v.y = fit(v.y, h, H);
      g.setAttribute("transform", `translate(${v.x} ${v.y}) scale(${v.k})`);
      dots.innerHTML = mine.filter(i => small(i) && (live.has(i.id) || hots.includes(i.id) || bads.includes(i.id))).map(i =>
        `<circle cx="${i.c[0]}" cy="${i.c[1]}" r="${DOT / v.k}" class="${state(i.id)}"/>${hots.includes(i.id) ? `<circle class="ring" cx="${i.c[0]}" cy="${i.c[1]}" r="${15 / v.k}"/>` : ""}`).join("");
      let text = "";
      if (showNames && !hideNames) {
        const used = [];
        for (const i of mine.filter(i => live.has(i.id)).sort((a, b) => b.s - a.s)) {
          const [x, y0] = screen(i), y = y0 + (small(i) ? -10 : 4), n = C[i.id].n, wide = n.length * 6.6;
          if (x < 0 || y < 0 || x > w || y > h || used.some(u => Math.abs(u[0] - x) < (u[2] + wide) / 2 && Math.abs(u[1] - y) < 13)) continue;
          used.push([x, y, wide]);
          text += `<text x="${x}" y="${y}" font-size="12" stroke-width="3">${esc(n)}</text>`;
        }
      }
      labels.innerHTML = text;
    }
    const bounds = l => {
      const b = l.map(k => by[k]?.x).filter(Boolean);
      return [Math.min(...b.map(q => q[0])), Math.min(...b.map(q => q[1])), Math.max(...b.map(q => q[2])), Math.max(...b.map(q => q[3]))];
    };
    // Fit these countries on screen. "within" stops a tiny one from being zoomed so far that you lose your place.
    function frame(l, within) {
      let [a, b, c, d] = world && l.length === mine.length ? [0, 0, W, H] : bounds(l);
      if (within) {
        const [e, f, m, n] = bounds(within), mw = Math.min((m - e) * .45, 230), mh = Math.min((n - f) * .45, 230);
        if (c - a < mw) { const x = (a + c) / 2; a = x - mw / 2; c = x + mw / 2; }
        if (d - b < mh) { const y = (b + d) / 2; b = y - mh / 2; d = y + mh / 2; }
      }
      const whole = c - a === W;
      v.k = Math.min((w - (whole ? 8 : 44)) / (c - a || 1), (h - (whole ? 8 : 100)) / (d - b || 1), 9);
      v.x = w / 2 - (a + c) / 2 * v.k; v.y = (h - 56) / 2 - (b + d) / 2 * v.k;
      place();
    }
    function zoom(f, x = w / 2, y = h / 2) {
      const k = Math.max(Math.min(.2, w / W * .9), Math.min(MAX, v.k * f));
      v.x = x - (x - v.x) * k / v.k; v.y = y - (y - v.y) * k / v.k; v.k = k;
      place();
    }
    const [out, into] = box.querySelectorAll(".zoom button");
    out.onclick = () => zoom(1 / 1.6); into.onclick = () => zoom(1.6);
    const names = $(".names", box);
    if (names) names.onclick = () => { showNames = !showNames; names.setAttribute("aria-pressed", showNames); place(); };

    function tap(x, y, e) {
      // On the whole-world map, a tap in a crowded spot zooms in instead of guessing.
      if (world && v.k < 1.1 && mine.filter(i => live.has(i.id) && Math.hypot(screen(i)[0] - x, screen(i)[1] - y) < 26).length >= 3) return zoom(2.6, x, y);
      let best = null, gap = 20;
      for (const i of mine) if (small(i) && live.has(i.id)) { const [cx, cy] = screen(i), d = Math.hypot(cx - x, cy - y); if (d < gap) { gap = d; best = i.id; } }
      const k = document.elementsFromPoint(e.clientX, e.clientY).find(q => q.dataset?.k && svg.contains(q))?.dataset.k;
      // On a full-size country, a neighbour's dot needs a close tap.
      if (best && (gap < 9 || best === k || !live.has(k) || small(by[k]))) return onTap(best);
      if (k) inRegion(k, r) ? onTap(k) : onTap(null, by[k].n);
    }
    const fingers = new Map();
    let moved = 0, pinched = false;
    const at = e => { const q = svg.getBoundingClientRect(); return [e.clientX - q.left, e.clientY - q.top]; };
    svg.onpointerdown = e => {
      try { svg.setPointerCapture(e.pointerId); } catch { /* not vital */ }
      if (!fingers.size) { moved = 0; pinched = false; }
      fingers.set(e.pointerId, at(e));
      if (fingers.size > 1) pinched = true;
    };
    svg.onpointermove = e => {
      const from = fingers.get(e.pointerId);
      if (!from) return;
      const to = at(e);
      fingers.set(e.pointerId, to);
      if (fingers.size === 1) {
        moved += Math.hypot(to[0] - from[0], to[1] - from[1]);
        if (moved > 7) { v.x += to[0] - from[0]; v.y += to[1] - from[1]; place(); }
        return;
      }
      const other = [...fingers].find(p => p[0] !== e.pointerId)[1];
      const mid0 = [(from[0] + other[0]) / 2, (from[1] + other[1]) / 2], mid1 = [(to[0] + other[0]) / 2, (to[1] + other[1]) / 2];
      v.x += mid1[0] - mid0[0]; v.y += mid1[1] - mid0[1];
      zoom(Math.hypot(to[0] - other[0], to[1] - other[1]) / (Math.hypot(from[0] - other[0], from[1] - other[1]) || 1), ...mid1);
    };
    svg.onpointercancel = e => { fingers.delete(e.pointerId); pinched = true; };
    svg.onpointerup = e => { if (fingers.delete(e.pointerId) && !fingers.size && !pinched && moved <= 7) tap(...at(e), e); };
    svg.addEventListener("wheel", e => { e.preventDefault(); zoom(Math.exp(-e.deltaY * .0022), ...at(e)); }, { passive: false });
    const resize = new ResizeObserver(() => {
      if (!box.isConnected) return resize.disconnect();
      const nw = box.clientWidth, nh = box.clientHeight;
      if (!nw || (nw === w && nh === h)) return;
      v.x += (nw - w) / 2; v.y += (nh - h) / 2; w = nw; h = nh; place();
    });
    resize.observe(box);

    return {
      active(l) { live = new Set(l); paint(); },
      hot(l, wrong = []) { hots = l; bads = wrong; paint(); },
      frame, at: k => by[k].c,
      reveal(l) { // after a miss, make sure the right answer is on screen
        if (l.some(k => { const [x, y] = screen(by[k]); return x < 15 || y < 15 || x > w - 15 || y > h - 60; })) frame(l, mine.map(i => i.id));
      }
    };
  }

  /* ---------- Country of the Day ---------- */
  function todayIndex() {
    const n = new Date();
    return Math.max(0, (Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()) - Date.UTC(START[0], START[1] - 1, START[2])) / 86400000);
  }
  const daily = i => data.daily[i % data.daily.length];
  const dateOf = i => new Date(START[0], START[1] - 1, START[2] + i).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });

  function showDay(i) {
    stop();
    const today = todayIndex(), k = daily(i), c = C[k], b = neighbours(k);
    const fields = [["Capital", c.c], ["Neighbors", b.length ? list(b) : "No land borders with other countries on this list"], ["People", `About ${c.p} (${c.py} estimate)`], ["Good to know", c.f]];
    const past = [];
    for (let d = today; d >= 0 && past.length < data.daily.length; d--) past.push(d);
    draw(`${fromDaily ? back("Daily", "daily") : back(ALL, "menu")}<h2>Country of the Day</h2>
      <div class="panel day"><span class="flag" role="img" aria-label="Flag of ${esc(c.n)}">${flag(k)}</span><div><p class="big">${esc(c.n)}</p><p class="sub">${c.r} · ${dateOf(i)}</p></div></div>
      <div class="map short" id="cw-map"></div>
      <button class="go" data-a="all">Reveal all redacted</button>
      <div class="facts">${fields.map(([label], n) => `<button class="fact" data-a="show" data-v="${n}"><span class="fine">${label}</span><span class="sub">Tap to reveal</span></button>`).join("")}</div>
      <div class="two"><button class="go alt" data-a="older" ${i ? "" : "disabled"}>← Older</button><button class="go alt" data-a="newer" ${i < today ? "" : "disabled"}>Newer →</button></div>
      <h3>All countries so far</h3>
      <div class="past">${past.map(d => `<button class="row" data-a="day" data-v="${d}"><b>${esc(C[daily(d)].n)}</b><span class="sub">${dateOf(d)}</span></button>`).join("")}</div>`);
    map = makeMap($("#cw-map"), c.r, () => {});
    map.active(ids(c.r));
    map.frame([k, ...c.b.filter(x => C[x].r === c.r)], ids(c.r));
    map.hot([k]);
    act(root(), {
      menu, daily: () => openDaily(), older: () => showDay(i - 1), newer: () => showDay(i + 1), day: d => showDay(Number(d)),
      all: (v, el) => { root().querySelectorAll(".fact").forEach(f => f.click()); el.style.visibility = "hidden"; },
      show: (n, el) => { el.lastChild.textContent = fields[n][1]; el.lastChild.className = "told"; }
    });
  }

  /* ---------- Home screen label ---------- */
  function refreshPill() {
    const el = document.getElementById("stat-countries-pill");
    if (el) el.textContent = `${Object.values(known).filter(x => x === 2).length} known`;
  }

  const ICON = {
    globe: `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3.500 6 3.500 9s-.5 6-3.500 9c-3-3-3.500-6-3.500-9s.5-6 3.500-9z"/></svg>`,
    day: `<svg viewBox="0 0 24 24"><path d="M5 21V4M5 5c5-3 8 3 14 0v9c-6 3-9-3-14 0"/></svg>`
  };

  /* ---------- Styles, all inside .cw so nothing else in the app changes ---------- */
  const css = document.createElement("style");
  css.textContent = `
  .cw{--card:#fff;--soft:#e6eaf0;--line:#dbe1e8;--ink:#0f172a;--mute:#566176;--main:#0f766e;--on:#fff;--sea:#cfe6ec;--land:#fff;--ctx:#b9cdd2;--edge:#7c98a0;--some:#8ed3c9;--halo:#ffffffd9;--bad:#b91c1c;--hot:#f97316;display:flex;flex-direction:column;gap:14px;color:var(--ink)}
  .dark .cw{--card:#1c1c1e;--soft:#2c2c2e;--line:#36383d;--ink:#f1f5f9;--mute:#a3adbd;--main:#14b8a6;--on:#04201d;--sea:#0d2a35;--land:#4b626c;--ctx:#1f3d48;--edge:#0d2a35;--some:#2c8a7f;--halo:#0b222bd9;--bad:#fca5a5}
  .cw *{box-sizing:border-box;min-width:0}.cw h2,.cw h3,.cw p{margin:0}
  .cw h2{font-size:1.6rem;line-height:1.15;font-weight:800;letter-spacing:-.02em}.cw h3{font-size:1.1rem;font-weight:700}
  .cw button{font:inherit;color:inherit;border:0;background:none;cursor:pointer;touch-action:manipulation}.cw button:disabled{opacity:.4;cursor:default}
  .cw .sub{color:var(--mute);font-size:.9rem;line-height:1.45}.cw .fine{color:var(--mute);font-size:.8125rem;line-height:1.45}
  .cw .link{color:var(--main);font-weight:600;font-size:.9rem;min-height:40px;padding:0;text-align:left;align-self:flex-start}.cw .bar .link{align-self:auto}
  .cw .bar{display:flex;align-items:center;justify-content:space-between;gap:12px}.cw #cw-count{flex:none}
  .cw .go{min-height:50px;padding:10px 14px;border-radius:16px;font-weight:700;background:var(--main);color:var(--on)}.cw .alt{background:var(--card);color:var(--ink);border:1px solid var(--line)}
  .cw .choice{display:flex;align-items:center;gap:16px;text-align:left;padding:20px;border-radius:24px;background:var(--card);border:1px solid var(--line)}
  .cw .choice>span{display:flex;flex-direction:column;gap:3px}.cw .choice b{font-size:1.1rem}.cw .tag{font-size:.8125rem;font-weight:600;color:var(--main)}
  .cw .choice svg{width:52px;height:52px;padding:11px;flex:none;border-radius:16px;background:var(--soft);color:var(--main);fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
  .cw .overview{display:block;width:calc(100% + 32px);max-width:none;margin:0 -16px;background:var(--sea)}
  .cw .overview path{stroke:var(--sea);stroke-width:1;cursor:pointer}.cw .overview text{font-size:34px;font-weight:700;fill:#fff;text-anchor:middle;pointer-events:none;paint-order:stroke;stroke:rgb(15 23 42/.45);stroke-width:5px;stroke-linejoin:round}
  .cw .rows,.cw .past,.cw .facts{display:grid;gap:10px}
  .cw .row{display:grid;grid-template-columns:1fr auto;align-items:center;gap:8px 12px;text-align:left;background:var(--card);border:1px solid var(--line);border-radius:18px;padding:14px 16px}
  .cw .meter{grid-column:1/-1;display:block;height:8px;border-radius:9px;background:var(--soft);overflow:hidden}.cw .meter i{display:block;height:100%}
  .cw .chips{display:flex;gap:8px;overflow-x:auto;margin:0 -16px;padding:2px 16px;scrollbar-width:none}.cw .chips::-webkit-scrollbar{display:none}
  .cw .chips button{flex:none;min-height:42px;padding:0 16px;border-radius:21px;background:var(--card);border:1px solid var(--line);font-weight:600;font-size:.9rem}.cw .chips .on{background:var(--main);border-color:var(--main);color:var(--on)}
  .cw .map{position:relative;height:min(50vh,460px);min-height:280px;border-radius:24px;overflow:hidden;background:var(--sea)}.cw .map.short{height:280px}
  .cw .map svg{display:block;width:100%;height:100%;touch-action:none;cursor:grab;-webkit-user-select:none;user-select:none}
  .cw .map path{fill:var(--ctx);stroke:var(--edge);stroke-width:.8;vector-effect:non-scaling-stroke;stroke-linejoin:round}
  .cw .map .t{fill:var(--land)}.cw .map .s1{fill:var(--some)}.cw .map .s2{fill:var(--main)}.cw .map .off{opacity:.55}
  .cw .map circle{fill:var(--land);stroke:var(--ink);stroke-width:1.5;vector-effect:non-scaling-stroke}.cw .map circle.s1{fill:var(--some)}.cw .map circle.s2{fill:var(--main)}
  .cw .map .hot{fill:var(--hot);opacity:1}.cw .map circle.hot{fill:var(--hot)}.cw .map .bad,.cw .map circle.bad{fill:#dc2626;opacity:1}
  .cw .map circle.ring{fill:none;stroke:var(--hot);stroke-width:3;animation:cw-pulse 1.3s ease-out infinite}@keyframes cw-pulse{50%{opacity:.25}}
  .cw .map text{fill:var(--ink);text-anchor:middle;font-weight:600;pointer-events:none;paint-order:stroke;stroke:var(--halo);stroke-linejoin:round}
  .cw .zoom{position:absolute;right:10px;bottom:10px;display:flex;gap:6px}.cw .zoom button,.cw .names{width:44px;height:44px;border-radius:14px;background:var(--card);border:1px solid var(--line);font-size:1.3rem;font-weight:600;line-height:1}
  .cw .names{position:absolute;left:10px;bottom:10px;width:auto;padding:0 14px;font-size:.875rem}.cw .names[aria-pressed=true]{background:var(--ink);color:var(--card)}
  .cw .panel{background:var(--card);border:1px solid var(--line);border-radius:22px;padding:16px 18px;display:flex;flex-direction:column;gap:6px;min-height:100px;justify-content:center}
  .cw .big{font-size:1.45rem;font-weight:800;line-height:1.15;letter-spacing:-.01em}.cw .ok{color:var(--main)}.cw .no{color:var(--bad)}
  .cw .two{display:grid;grid-template-columns:1fr 1fr;gap:10px}.cw .wide{grid-column:1/-1}.cw .pick button{min-height:56px}.cw .pick .right{background:var(--main);color:var(--on)}.cw .pick .wrong{background:#dc2626;color:#fff}
  .cw .key{display:flex;flex-wrap:wrap;gap:4px 16px}.cw .key span{display:flex;align-items:center;gap:6px}.cw .key i{width:14px;height:14px;border-radius:4px;border:1px solid var(--edge)}
  .cw .results p{display:flex;justify-content:space-between;gap:12px;padding:8px 0}.cw .results p+p{border-top:1px solid var(--line)}
  .cw .day{flex-direction:row;align-items:center;justify-content:flex-start;gap:16px}.cw .flag{font-size:3.2rem;line-height:1;flex:none}
  .cw .fact{display:flex;flex-direction:column;gap:2px;text-align:left;padding:13px 16px;border-radius:18px;background:var(--card);border:1px solid var(--line)}.cw .fact .fine{font-weight:600}.cw .told{line-height:1.45;font-weight:500}
  @media(min-width:672px){.cw .overview{width:100%;margin:0;border-radius:24px}.cw .rows{grid-template-columns:1fr 1fr}.cw .rows .row:first-child{grid-column:1/-1}}
  @media(prefers-reduced-motion:reduce){.cw .map circle.ring{animation:none}}`;
  document.head.appendChild(css);

  window.Countries = { open, openDay, stop, refreshPill };
})();
