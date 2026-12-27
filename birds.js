// Bird of the Day: one bird from the United States and one from abroad.
// Text comes from each bird's eBird page. Photos and sounds are Macaulay Library (Cornell Lab) embeds, so they need internet.
(() => {
  const START = [2026, 12, 27];
  // Add new birds at the END of a list.
  // page = eBird code, photo/sound = [Macaulay Library number, contributor]
  const US = [
    { name: "Northern Cardinal", sci: "Cardinalis cardinalis", page: "norcar", photo: [257386271, "Suzie McCann"], sound: [176241, "Geoffrey A. Keller"], heard: "Song recorded in Brown County, Indiana",
      place: "Most of eastern North America, the southwestern U.S. and much of Mexico.", fact: "Males are entirely red with a black face. Females are mostly brownish with redder wings and tail." },
    { name: "American Robin", sci: "Turdus migratorius", page: "amerob", photo: [222821411, "Alex Eberts"], sound: [230104131, "Jay McGowan"], heard: "Song recorded in Tompkins County, New York",
      place: "Common across North America in gardens, parks, yards, fields and woods.", fact: "In fall and winter, robins form large flocks and gather in trees to roost or eat berries." },
    { name: "Bald Eagle", sci: "Haliaeetus leucocephalus", page: "baleag", photo: [285750461, "Mason Maron"], sound: [92022701, "Paul Marvin"], heard: "Calls recorded in Brevard County, Florida",
      place: "Hunts and scavenges near bodies of water.", fact: "Young eagles pass through several plumage stages, from fully dark brown to mottled with large white patches." },
    { name: "Blue Jay", sci: "Cyanocitta cristata", page: "blujay", photo: [84878861, "Scott Martin"], sound: [232827071, "Wil Hershberger"], heard: "\"Pump-handle\" calls recorded in Berkeley County, West Virginia",
      place: "Year-round throughout most of eastern North America.", fact: "Blue Jays often give themselves away with loud, harsh \"jay\" calls, and can be aggressive at bird feeders." },
    { name: "Black-capped Chickadee", sci: "Poecile atricapillus", page: "bkcchi", photo: [47337851, "Scott Martin"], sound: [217850561, "Jay McGowan"], heard: "Dawn song recorded in Tompkins County, New York",
      place: "Woodlands and backyards in the northern U.S. and Canada.", fact: "Its short, stubby bill is used to hammer open seeds." },
    { name: "Great Horned Owl", sci: "Bubo virginianus", page: "grhowl", photo: [63942211, "Mary Rumple"], sound: [22874, "William R. Fish"], heard: "Song of a pair recorded in Monterey County, California",
      place: "Dense woods, prairies, deserts with some trees, and wooded towns and suburbs.", fact: "Males and females often hoot back and forth in haunting duets." },
    { name: "Common Loon", sci: "Gavia immer", page: "comloo", photo: [245172211, "Christian Hagenlocher"], sound: [72725, "David C. Evers"], heard: "Yodels recorded at Isle Royale, Michigan",
      place: "Widespread in North America. Breeds on lakes and ponds in northern forests.", fact: "Breeding adults have a black head with an iridescent sheen and a boldly checkered back." }
  ];
  const ABROAD = [
    { name: "European Robin", sci: "Erithacus rubecula", page: "eurrob1", photo: [34750391, "Ryan Schain"], sound: [546479051, "Miguel Aguilar"], heard: "Song recorded in Madrid, Spain",
      place: "Forests, gardens, farmland hedges and heathland. This recording is from Spain.", fact: "It hops perkily on the ground, often flicking its wings and cocking its tail." },
    { name: "Indian Peafowl", sci: "Pavo cristatus", page: "compea", photo: [42442871, "Bhaskar pandeti"], sound: [64792161, "Rajesh Radhakrishnan"], heard: "Calls recorded in Kerala, India",
      place: "Forest, forest edge and farmland. This recording is from India.", fact: "Its loud, screaming \"may-yow\" calls are hard to miss." },
    { name: "Common Cuckoo", sci: "Cuculus canorus", page: "comcuc", photo: [39678671, "Biju PB"], sound: [99000091, "Lakshminarasimha Ranganathan"], heard: "Calls recorded in Himachal Pradesh, India",
      place: "Woodland, heathland, farmland and marshes. This recording is from India.", fact: "It lays its eggs in other birds' nests, especially those of pipits and reed warblers, which raise the young cuckoos." },
    { name: "Superb Lyrebird", sci: "Menura novaehollandiae", page: "suplyr1", photo: [91564691, "John Daniels"], sound: [8003, "Newton Hobbs"], heard: "Song with mimicry recorded in the Australian Capital Territory",
      place: "Rainforests of southeastern Australia.", fact: "It has a very powerful song and is known for mimicking other species." },
    { name: "Rufous-bellied Kookaburra", sci: "Dacelo gaudichaud", page: "rubkoo1", photo: [47132531, "Nigel Voaden"], sound: [639588654, "Andrew Spencer"], heard: "Calls of a pair recorded in West Papua, Indonesia",
      place: "Lowland forest. This recording is from Indonesia.", fact: "It waits in the lower levels of the forest, scanning for lizards and insects to catch." },
    { name: "Channel-billed Toucan", sci: "Ramphastos vitellinus", page: "chbtou1", photo: [46778271, "Kacau Oliveira"], sound: [115315, "Curtis Marantz"], heard: "Song recorded in Espírito Santo, Brazil",
      place: "Widespread across the lowlands of South America.", fact: "Throat color ranges from white to orange, and the bare skin around the eye from blue to red, depending on the population." },
    { name: "Green Peafowl", sci: "Pavo muticus", page: "grepea1", photo: [177541701, ""], sound: [70666, "Arnoud B. van den Berg"], heard: "Calls recorded in East Java, Indonesia",
      place: "Open tropical forests, often near water. This recording is from Indonesia.", fact: "Both sexes have glittering green necks, dark wings and a dark green crest held straight up." }
  ];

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

  const card = (label, b) => `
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
