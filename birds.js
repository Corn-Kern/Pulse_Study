// Bird of the Day: one bird from the United States and one from abroad.
// The birds are in birds-data.js. Photos and sounds load from Wikimedia Commons, so they need internet.
(() => {
  const START = [2026, 12, 27];
  const { US, ABROAD } = window.BIRD_DATA;

  const dateOf = i => new Date(START[0], START[1] - 1, START[2] + i);
  const dateText = i => dateOf(i).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
  function todayIndex() {
    const n = new Date();
    return Math.max(0, (Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()) - Date.UTC(START[0], START[1] - 1, START[2])) / 86400000);
  }
  const pair = i => [US[i % US.length], ABROAD[i % ABROAD.length]];
  const asset = id => `https://macaulaylibrary.org/asset/${id}`;
  const link = (url, text) => `<a class="block text-blue-600 dark:text-blue-400 underline py-1" href="${url}" target="_blank" rel="noopener">${text}</a>`;
  const heading = text => `<h4 class="text-[11px] font-bold uppercase tracking-wider text-slate-400">${text}</h4>`;
  const frame = (id, title) => `<iframe src="${asset(id)}/embed" title="${title}" loading="lazy" allow="autoplay; encrypted-media" class="w-full rounded-2xl bg-slate-100 dark:bg-slate-800" style="height:420px;border:0"></iframe>`;
  const credit = ([id, who]) => `${who ? who + " / " : ""}Macaulay Library at the Cornell Lab (ML${id})`;

  const embedCard = (label, b) => `
    <div class="bg-white dark:bg-iosCardDark rounded-3xl p-5 shadow-md border border-slate-200/80 dark:border-slate-800 space-y-4">
      <div class="text-center">${heading(label)}<h3 class="text-2xl font-extrabold">${b.name}</h3><p class="italic text-sm text-slate-500 dark:text-slate-400">${b.sci}</p></div>
      <div class="space-y-1">${heading("Photo")}${frame(b.photo[0], `Photo of ${b.name}`)}<p class="text-xs text-slate-500 dark:text-slate-400">${credit(b.photo)}</p></div>
      <div class="space-y-1">${heading("Sound")}${frame(b.sound[0], `Sound of ${b.name}`)}<p class="text-xs text-slate-500 dark:text-slate-400">${b.heard}. ${credit(b.sound)}</p></div>
      <div>${heading("Location")}<p class="mt-1 leading-relaxed">${b.place}</p></div>
      <div>${heading("Fact")}<p class="mt-1 leading-relaxed">${b.fact}</p></div>
      <div class="text-sm">${heading("Sources")}
        ${link(`https://ebird.org/species/${b.page}`, `eBird: ${b.name}`)}
        ${link(asset(b.photo[0]), "Photo on Macaulay Library")}
        ${link(asset(b.sound[0]), "Sound on Macaulay Library")}</div>
    </div>`;

  // Openly licensed entry: photo/sound = [file URL, Commons page, credit, license, license URL]
  const esc = t => String(t || "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const by = ([, page, who, lic, licUrl]) => `<p class="text-xs text-slate-500 dark:text-slate-400">${esc(who)} / <a class="underline" href="${esc(page)}" target="_blank" rel="noopener">Wikimedia Commons</a> / ${licUrl ? `<a class="underline" href="${esc(licUrl)}" target="_blank" rel="noopener">${esc(lic)}</a>` : esc(lic)}</p>`;
  const offline = what => `this.outerHTML='<p class=&quot;text-sm text-slate-500 py-4 text-center&quot;>${what} could not load. Check your internet connection.</p>'`;
  const block = (title, text) => `<div>${heading(title)}<p class="mt-1 leading-relaxed">${esc(text)}</p></div>`;

  const openCard = (label, b) => `
    <div class="bg-white dark:bg-iosCardDark rounded-3xl p-5 shadow-md border border-slate-200/80 dark:border-slate-800 space-y-4">
      <div class="text-center">${heading(label)}<h3 class="text-2xl font-extrabold">${esc(b.name)}</h3><p class="italic text-sm text-slate-500 dark:text-slate-400">${esc(b.sci)}</p></div>
      <div class="space-y-1">${heading("Photo")}<img src="${esc(b.photo[0])}" alt="Photo of ${esc(b.name)}" class="w-full rounded-2xl bg-slate-100 dark:bg-slate-800 object-contain" style="max-height:420px" onerror="${offline("Photo")}">${by(b.photo)}</div>
      <div class="space-y-1">${heading("Sound")}<audio controls preload="none" src="${esc(b.sound[0])}" class="w-full" aria-label="Sound of ${esc(b.name)}" onerror="${offline("Sound")}"></audio>${by(b.sound)}</div>
      ${block("Location", b.place)}
      ${block("Biome", b.biome)}
      ${block("Fact", b.fact)}
      <div class="text-sm">${heading("Sources")}
        ${link(esc(b.wiki), `Wikipedia: ${esc(b.name)} (CC BY-SA 4.0)`)}
        ${b.xc ? link(esc(b.xc), "Recording on xeno-canto") : ""}
        ${link("https://doi.org/10.1111/ele.13898", "Habitat and range check: AVONET")}</div>
    </div>`;
  const card = (label, b) => b.wiki ? openCard(label, b) : embedCard(label, b);

  const el = id => document.getElementById(id);
  let index = 0;

  function show(i) {
    index = Math.min(Math.max(i, 0), todayIndex());
    const [us, abroad] = pair(index);
    el("bird-date").textContent = dateText(index);
    el("bird-cards").innerHTML = card("United States", us) + card("From abroad", abroad);
    el("bird-older").disabled = index === 0;
    el("bird-newer").disabled = index === todayIndex();
  }

  function drawHistory() {
    const rows = [];
    for (let i = todayIndex(); i >= 0; i--) {
      const b = document.createElement("button");
      b.className = "w-full text-left bg-white dark:bg-iosCardDark p-4 rounded-2xl border border-slate-200/70 dark:border-slate-800 active:scale-[0.98] transition";
      b.innerHTML = `<span class="block text-xs font-semibold text-slate-500 dark:text-slate-400">${dateText(i)}</span><span class="block font-bold">${pair(i).map(x => x.name).join(" · ")}</span>`;
      b.onclick = () => { show(i); window.scrollTo(0, 0); };
      rows.push(b);
    }
    el("bird-history").replaceChildren(...rows);
  }

  window.BirdOfDay = {
    open() { drawHistory(); show(todayIndex()); showView("view-bird"); },
    older: () => show(index - 1),
    newer: () => show(index + 1),
    // Removing the players stops any sound when you leave the screen
    stop: () => el("bird-cards").replaceChildren()
  };
})();
