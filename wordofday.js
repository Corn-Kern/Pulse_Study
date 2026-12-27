/* Word of the Day. One word per calendar day, counted from START. */
(() => {
  const START = [2026, 12, 24]; // first day of the history: year, month, day

  // word|part of speech|pronunciation (capitals = stress)|definition
  // Add new words at the END only, so past dates keep their words.
  const WORDS = `
ephemeral|adjective|ih-FEM-er-ul|Lasting a very short time.
benevolent|adjective|buh-NEV-uh-lunt|Kind and wishing to do good.
candor|noun|KAN-der|Honesty and openness in speaking.
mitigate|verb|MIT-ih-gayt|To make less severe or harmful.
ubiquitous|adjective|yoo-BIK-wih-tus|Found everywhere.
pragmatic|adjective|prag-MAT-ik|Dealing with things in a practical way.
alleviate|verb|uh-LEE-vee-ayt|To relieve or lessen pain or a problem.
tenacious|adjective|tuh-NAY-shus|Holding firmly; not giving up easily.
ambiguous|adjective|am-BIG-yoo-us|Open to more than one meaning.
lucid|adjective|LOO-sid|Clear and easy to understand; thinking clearly.
corroborate|verb|kuh-ROB-uh-rayt|To confirm or support with evidence.
apathy|noun|AP-uh-thee|Lack of interest or concern.
meticulous|adjective|muh-TIK-yuh-lus|Very careful about details.
exacerbate|verb|ig-ZAS-er-bayt|To make a problem worse.
frugal|adjective|FROO-gul|Careful with money or resources.
anomaly|noun|uh-NOM-uh-lee|Something that differs from what is normal.
resilient|adjective|rih-ZIL-yunt|Able to recover quickly from difficulty.
obsolete|adjective|ob-suh-LEET|No longer used; out of date.
advocate|verb|AD-vuh-kayt|To publicly support or recommend.
prudent|adjective|PROO-dunt|Showing careful good judgment.
verbose|adjective|ver-BOHS|Using more words than needed.
empathy|noun|EM-puh-thee|The ability to understand another's feelings.
scrutinize|verb|SKROO-tuh-nyz|To examine closely and carefully.
novice|noun|NOV-is|A person new to a skill or job.
arduous|adjective|AR-joo-us|Very difficult and tiring.
concise|adjective|kun-SYS|Saying much in few words.
diligent|adjective|DIL-ih-junt|Hardworking and careful.
elusive|adjective|ih-LOO-siv|Hard to find, catch, or define.
hinder|verb|HIN-der|To slow or block progress.
impartial|adjective|im-PAR-shul|Fair; not favoring either side.
innocuous|adjective|ih-NOK-yoo-us|Not harmful or offensive.
laud|verb|LAWD|To praise highly.
malleable|adjective|MAL-ee-uh-bul|Easily shaped or influenced.
nuance|noun|NOO-ahns|A small difference in meaning or tone.
ominous|adjective|OM-uh-nus|Suggesting something bad will happen.
paradox|noun|PAIR-uh-doks|A statement that seems contradictory but may be true.
quell|verb|KWEL|To put an end to; to calm.
reticent|adjective|RET-uh-sunt|Not willing to share thoughts readily.
superfluous|adjective|soo-PUR-floo-us|More than is needed.
transient|adjective|TRAN-shunt|Staying or lasting only briefly.
venerate|verb|VEN-uh-rayt|To regard with great respect.
wary|adjective|WAIR-ee|Cautious about possible danger.
zealous|adjective|ZEL-us|Full of energy and enthusiasm for a cause.
acumen|noun|AK-yuh-mun|Skill in making quick, good judgments.
adversity|noun|ad-VUR-sih-tee|Hardship or misfortune.
aesthetic|adjective|es-THET-ik|Concerned with beauty.
amiable|adjective|AY-mee-uh-bul|Friendly and pleasant.
antagonize|verb|an-TAG-uh-nyz|To make someone hostile.
arbitrary|adjective|AR-bih-trair-ee|Based on whim rather than reason.
assuage|verb|uh-SWAYJ|To ease an unpleasant feeling.
audacious|adjective|aw-DAY-shus|Bold and daring.
austere|adjective|aw-STEER|Severe or plain, without comforts.
belligerent|adjective|buh-LIJ-er-unt|Hostile and eager to fight.
bolster|verb|BOHL-ster|To support or strengthen.
brevity|noun|BREV-ih-tee|Shortness; being brief.
capricious|adjective|kuh-PRISH-us|Changing suddenly without reason.
censure|verb|SEN-sher|To criticize formally and strongly.
cogent|adjective|KOH-junt|Clear, logical, and convincing.
complacent|adjective|kum-PLAY-sunt|Too satisfied to notice problems.
conundrum|noun|kuh-NUN-drum|A confusing and difficult problem.
credulous|adjective|KREJ-uh-lus|Too ready to believe things.
cursory|adjective|KUR-suh-ree|Quick and not thorough.
dearth|noun|DURTH|A scarcity or lack.
deference|noun|DEF-er-uns|Respectful yielding to another.
deleterious|adjective|del-ih-TEER-ee-us|Causing harm.
didactic|adjective|dy-DAK-tik|Intended to teach, often preachy.
digress|verb|dy-GRES|To wander from the main subject.
disparate|adjective|DIS-per-it|Essentially different in kind.
divergent|adjective|dih-VUR-junt|Moving or developing in different directions.
eclectic|adjective|ih-KLEK-tik|Drawn from many different sources.
efficacy|noun|EF-ih-kuh-see|The ability to produce a desired result.
egregious|adjective|ih-GREE-jus|Shockingly bad.
eloquent|adjective|EL-uh-kwunt|Fluent and persuasive in speech or writing.
emulate|verb|EM-yuh-layt|To imitate in order to equal or surpass.
enervate|verb|EN-er-vayt|To drain of energy.
enigma|noun|ih-NIG-muh|A person or thing that is a mystery.
equivocal|adjective|ih-KWIV-uh-kul|Unclear, often on purpose.
erudite|adjective|AIR-yuh-dyt|Having great knowledge from study.
esoteric|adjective|es-uh-TAIR-ik|Understood by only a few.
exemplary|adjective|ig-ZEM-pluh-ree|Serving as an excellent model.
exonerate|verb|ig-ZON-uh-rayt|To clear of blame.
fastidious|adjective|fa-STID-ee-us|Very attentive to detail and hard to please.
fervent|adjective|FUR-vunt|Intensely passionate.
fortuitous|adjective|for-TOO-ih-tus|Happening by lucky chance.
garrulous|adjective|GAIR-uh-lus|Overly talkative.
gregarious|adjective|grih-GAIR-ee-us|Fond of company; sociable.
hackneyed|adjective|HAK-need|Overused and unoriginal.
haughty|adjective|HAW-tee|Arrogantly superior.
hypothesis|noun|hy-POTH-uh-sis|A proposed explanation to be tested.
iconoclast|noun|eye-KON-uh-klast|A person who attacks cherished beliefs.
imminent|adjective|IM-uh-nunt|About to happen.
impetuous|adjective|im-PECH-oo-us|Acting quickly without thought.
implicit|adjective|im-PLIS-it|Suggested but not directly stated.
inadvertent|adjective|in-ud-VUR-tunt|Not intentional.
indolent|adjective|IN-duh-lunt|Lazy.
inherent|adjective|in-HEER-unt|Existing as a natural or basic part.
insipid|adjective|in-SIP-id|Lacking flavor or interest.
intrepid|adjective|in-TREP-id|Fearless.
inundate|verb|IN-un-dayt|To flood or overwhelm.
jubilant|adjective|JOO-buh-lunt|Extremely joyful.
juxtapose|verb|JUK-stuh-pohz|To place side by side for contrast.
laconic|adjective|luh-KON-ik|Using very few words.
latent|adjective|LAY-tunt|Present but hidden or not yet active.
lethargic|adjective|luh-THAR-jik|Sluggish and lacking energy.
loquacious|adjective|loh-KWAY-shus|Very talkative.
magnanimous|adjective|mag-NAN-uh-mus|Generous and forgiving.
mendacious|adjective|men-DAY-shus|Not truthful; lying.
mercurial|adjective|mer-KYOOR-ee-ul|Subject to sudden changes of mood.
mundane|adjective|mun-DAYN|Ordinary and dull.
nefarious|adjective|nih-FAIR-ee-us|Wicked or criminal.
novel|adjective|NOV-ul|New and unusual.
obdurate|adjective|OB-duh-rit|Stubbornly refusing to change.
obfuscate|verb|OB-fuh-skayt|To make unclear on purpose.
obstinate|adjective|OB-stuh-nit|Stubborn.
opaque|adjective|oh-PAYK|Not see-through; hard to understand.
ostentatious|adjective|os-ten-TAY-shus|Showy in order to impress.
palliate|verb|PAL-ee-ayt|To ease symptoms without curing the cause.
paragon|noun|PAIR-uh-gon|A model of excellence.
parsimonious|adjective|par-suh-MOH-nee-us|Very unwilling to spend.
paucity|noun|PAW-sih-tee|A very small amount.
pedantic|adjective|puh-DAN-tik|Overly concerned with minor details.
perfunctory|adjective|per-FUNK-tuh-ree|Done with little care or effort.
pernicious|adjective|per-NISH-us|Harmful in a gradual or subtle way.
perspicacious|adjective|pur-spuh-KAY-shus|Quick to notice and understand.
placate|verb|PLAY-kayt|To calm someone's anger.
plausible|adjective|PLAW-zuh-bul|Seeming reasonable or likely.
plethora|noun|PLETH-er-uh|A large or excessive amount.
precipitate|verb|prih-SIP-ih-tayt|To cause to happen suddenly.
precocious|adjective|prih-KOH-shus|Developing abilities unusually early.
prevalent|adjective|PREV-uh-lunt|Widespread.
pristine|adjective|PRIS-teen|In original, clean condition.
prodigal|adjective|PROD-ih-gul|Wastefully extravagant.
profound|adjective|pruh-FOWND|Very deep or intense.
proliferate|verb|pruh-LIF-uh-rayt|To increase rapidly in number.
propensity|noun|pruh-PEN-sih-tee|A natural tendency.
prosaic|adjective|proh-ZAY-ik|Lacking imagination; dull.
quandary|noun|KWON-duh-ree|A state of uncertainty about what to do.
quintessential|adjective|kwin-tuh-SEN-shul|The most typical example.
rancor|noun|RANG-ker|Long-lasting bitterness.
rebuke|verb|rih-BYOOK|To scold sharply.
recalcitrant|adjective|rih-KAL-sih-trunt|Stubbornly uncooperative.
refute|verb|rih-FYOOT|To prove wrong.
relegate|verb|REL-uh-gayt|To move to a lower position.
remedial|adjective|rih-MEE-dee-ul|Intended to correct or improve.
repudiate|verb|rih-PYOO-dee-ayt|To reject or refuse to accept.
rescind|verb|rih-SIND|To cancel or take back officially.
revere|verb|rih-VEER|To deeply respect.
sagacious|adjective|suh-GAY-shus|Wise, with good judgment.
salient|adjective|SAY-lee-unt|Most noticeable or important.
sanguine|adjective|SANG-gwin|Optimistic, especially in hard times.
scrupulous|adjective|SKROO-pyuh-lus|Very honest and careful.
solicitous|adjective|suh-LIS-ih-tus|Showing concern for someone.
soporific|adjective|sop-uh-RIF-ik|Causing sleepiness.
specious|adjective|SPEE-shus|Seeming true but actually false.
spurious|adjective|SPYOOR-ee-us|False or fake.
stagnant|adjective|STAG-nunt|Not moving or developing.
stoic|adjective|STOH-ik|Enduring hardship without complaint.
substantiate|verb|sub-STAN-shee-ayt|To provide evidence for.
succinct|adjective|suk-SINGKT|Brief and clear.
supplant|verb|suh-PLANT|To take the place of.
surreptitious|adjective|sur-up-TISH-us|Done secretly.
sycophant|noun|SIK-uh-funt|A person who flatters to gain advantage.
taciturn|adjective|TAS-ih-turn|Saying little by habit.
tangential|adjective|tan-JEN-shul|Only slightly related.
temper|verb|TEM-per|To moderate or soften.
tenuous|adjective|TEN-yoo-us|Very weak or slight.
terse|adjective|TURS|Brief, sometimes rudely so.
timorous|adjective|TIM-er-us|Timid; fearful.
torpor|noun|TOR-per|A state of inactivity or sluggishness.
tractable|adjective|TRAK-tuh-bul|Easy to manage or control.
trepidation|noun|trep-ih-DAY-shun|Fear about something that may happen.
trite|adjective|TRYT|Unoriginal from overuse.
truculent|adjective|TRUK-yuh-lunt|Quick to argue or fight.
undermine|verb|un-der-MYN|To weaken gradually.
unprecedented|adjective|un-PRES-ih-den-tid|Never done or known before.
vacillate|verb|VAS-uh-layt|To waver between choices.
vehement|adjective|VEE-uh-munt|Showing strong feeling.
venerable|adjective|VEN-er-uh-bul|Respected because of age or wisdom.
veracity|noun|vuh-RAS-ih-tee|Truthfulness.
vex|verb|VEKS|To annoy or worry.
viable|adjective|VY-uh-bul|Capable of working or surviving.
vindicate|verb|VIN-dih-kayt|To clear of blame or prove right.
virulent|adjective|VEER-yuh-lunt|Extremely harmful or infectious.
volatile|adjective|VOL-uh-tul|Likely to change suddenly.
voracious|adjective|vuh-RAY-shus|Very hungry or eager.
wane|verb|WAYN|To decrease gradually.
whimsical|adjective|WIM-zih-kul|Playfully fanciful.
winsome|adjective|WIN-sum|Charming.
zenith|noun|ZEE-nith|The highest point.
`.trim().split("\n").map(line => {
    const [word, pos, say, def] = line.split("|");
    return { word, pos, say, def };
  });

  const FIELDS = [["def", "Definition"], ["say", "Pronunciation"], ["pos", "Part of speech"]];
  const el = id => document.getElementById(id);
  let index = 0; // days since START for the card on screen

  function todayIndex() {
    const n = new Date();
    const days = (Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()) - Date.UTC(START[0], START[1] - 1, START[2])) / 86400000;
    return Math.max(0, days);
  }
  const entry = i => WORDS[i % WORDS.length];
  // After the list runs out, words repeat and keep the date they first appeared
  const firstShown = i => new Date(START[0], START[1] - 1, START[2] + (i % WORDS.length))
    .toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });

  function flip(toBack) {
    el("wotd-inner").classList.toggle("is-flipped", toBack);
    el("wotd-front").inert = toBack;
    el("wotd-back").inert = !toBack;
  }

  function show(i) {
    index = Math.min(Math.max(i, 0), todayIndex());
    const w = entry(index);
    flip(false);
    el("wotd-word").textContent = el("wotd-back-word").textContent = w.word;
    el("wotd-date").textContent = `First shown ${firstShown(index)}`;

    el("wotd-fields").replaceChildren(...FIELDS.map(([key, label]) => {
      const b = document.createElement("button");
      b.className = "w-full rounded-2xl bg-white/10 px-4 py-3 text-left active:scale-[0.98] transition";
      b.innerHTML = `<span class="block text-[11px] font-bold uppercase tracking-wider text-blue-300">${label}</span><span class="block text-sm font-medium text-slate-400">Tap to reveal</span>`;
      b.onclick = e => {
        e.stopPropagation(); // revealing should not flip the card
        b.lastChild.textContent = w[key];
        b.lastChild.className = "block text-base font-medium";
      };
      return b;
    }));
    const all = document.createElement("button");
    all.className = "rounded-full bg-blue-600 px-4 py-2 text-xs font-bold text-white active:scale-95 transition";
    all.textContent = "Reveal all redacted";
    all.onclick = e => {
      e.stopPropagation();
      el("wotd-fields").querySelectorAll("button").forEach(b => { if (b !== all) b.click(); });
      all.style.visibility = "hidden";
    };
    el("wotd-fields").append(all);
    all.className += " block mx-auto";

    el("wotd-older").disabled = index === 0;
    el("wotd-newer").disabled = index === todayIndex();
  }

  function drawHistory() {
    const rows = [];
    for (let i = Math.min(todayIndex(), WORDS.length - 1); i >= 0; i--) {
      const b = document.createElement("button");
      b.className = "w-full flex items-center justify-between bg-white dark:bg-iosCardDark p-4 rounded-2xl border border-slate-200/70 dark:border-slate-800 active:scale-[0.98] transition";
      b.innerHTML = `<span class="font-bold">${entry(i).word}</span><span class="text-xs font-semibold text-slate-500 dark:text-slate-400">${firstShown(i)}</span>`;
      b.onclick = () => { show(i); window.scrollTo(0, 0); };
      rows.push(b);
    }
    el("wotd-history").replaceChildren(...rows);
  }

  function refreshPill() {
    el("stat-word-pill").textContent = entry(todayIndex()).word;
  }

  window.WordOfDay = {
    open() { drawHistory(); show(todayIndex()); showView("view-word"); },
    flip: () => flip(!el("wotd-inner").classList.contains("is-flipped")),
    older: () => show(index - 1),
    newer: () => show(index + 1),
    refreshPill
  };

  // Pick up the new word if the app was left open past midnight
  document.addEventListener("visibilitychange", () => { if (!document.hidden) refreshPill(); });
})();
