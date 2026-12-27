// Joke of the Day: one for kids and one for adults, with holiday jokes on the day and the day before
(() => {
  const START = [2026, 12, 27];

  // One joke per line: setup|punchline. Add new jokes at the END of a list.
  const list = text => text.trim().split("\n").map(line => line.split("|"));

  const KIDS = list(`
Why can't a bicycle stand up by itself?|Because it's two tired.
What do you call a bear with no teeth?|A gummy bear.
Why did the student eat his homework?|The teacher said it was a piece of cake.
What do you call a fish with no eyes?|A fsh.
Why don't eggs tell jokes?|They'd crack each other up.
What did one wall say to the other wall?|I'll meet you at the corner.
Why did the banana go to the doctor?|It wasn't peeling well.
What do you call a sleeping bull?|A bulldozer.
What has ears but cannot hear?|A cornfield.
Why did the cookie go to the nurse?|It felt crummy.
What do you call cheese that isn't yours?|Nacho cheese.
How do you make an octopus laugh?|With ten tickles.
Why was six afraid of seven?|Because seven ate nine.
What do you call a dinosaur that is sleeping?|A dino-snore.
Why did the math book look sad?|It had too many problems.
What kind of tree fits in your hand?|A palm tree.
What did the ocean say to the beach?|Nothing, it just waved.
Why can't you give Elsa a balloon?|She'll let it go.
What do you call a boomerang that doesn't come back?|A stick.
Why did the golfer bring two pairs of pants?|In case he got a hole in one.
What is a cat's favorite color?|Purr-ple.
Where do cows go on Friday night?|To the moo-vies.
Why don't scientists trust atoms?|Because they make up everything.
What do you call a pig that knows karate?|A pork chop.
How does a penguin build its house?|Igloos it together.
Why did the scarecrow win an award?|He was outstanding in his field.
What has hands but can't clap?|A clock.
What do you call a snowman in July?|A puddle.
Why did the computer go to the doctor?|It caught a virus.
What did zero say to eight?|Nice belt.
Why are frogs so happy?|They eat whatever bugs them.
What do elves learn in school?|The elf-abet.
How do bees get to school?|On the school buzz.
What do you call a train that sneezes?|Achoo-choo train.
Why did the teddy bear skip dessert?|She was already stuffed.
What kind of key opens a banana?|A monkey.
Why do birds fly south?|It's too far to walk.
What did the big flower say to the little flower?|Hi, bud.
Why couldn't the pony sing?|He was a little horse.
What do you call a dog magician?|A labracadabrador.
What room does a ghost avoid?|The living room.
Why did the picture go to jail?|It was framed.
What do you call a fly without wings?|A walk.
How do you organize a space party?|You planet.
What did the traffic light say to the car?|Don't look, I'm changing.
Why did the kid bring a ladder to school?|To go to high school.
What gets wetter the more it dries?|A towel.
What do you call a funny mountain?|Hill-arious.
Why was the broom late?|It over-swept.
What do you call a shoe made from a banana?|A slipper.
Why did the melon jump into the lake?|It wanted to be a watermelon.
What do you give a sick lemon?|Lemon-aid.
Why do fish live in salt water?|Pepper makes them sneeze.
What did one plate say to the other?|Dinner is on me.
Why did the tomato blush?|It saw the salad dressing.
What animal needs a wig?|A bald eagle.
What do you call a rabbit with fleas?|Bugs Bunny.
How do you catch a squirrel?|Climb a tree and act like a nut.
What is a vampire's favorite fruit?|A neck-tarine.
Why did the stadium get so hot?|All the fans left.
`);

  const ADULTS = list(`
Why did I stop drinking for good?|Now I drink for evil.
What do you call a hangover that lasts all week?|Being over thirty.
Why is adulthood like looking both ways before crossing the street?|You still get hit by a bill from above.
My boss told me to have a good day.|So I went home.
Why don't adults play hide and seek?|Nobody wants to look for someone who owes them money.
What's the best part of being over 18?|Nothing. It was a trap.
My wallet is like an onion.|Opening it makes me cry.
Why did the married couple stop arguing about the thermostat?|One of them moved.
What do wine and a paycheck have in common?|Both are gone by Friday night.
I told my doctor I broke my arm in two places.|He told me to stop going to those places.
Why is a bartender a great listener?|You keep paying until he hears you.
What's an adult's favorite position?|Lying down, alone, for nine hours.
I said "one drink" last night.|Turns out it was one drink at a time.
Why did the man put his money in the blender?|He wanted liquid assets.
What's the difference between in-laws and outlaws?|Outlaws are wanted.
My bed and I have a special relationship.|We're perfect for each other, but my alarm clock disapproves.
Why do they call it a "happy hour"?|Because the other twenty-three are billable.
I asked my date to meet me at the gym.|Neither of us showed up. I think it's serious.
What did the adult get for their birthday?|Older, and a lower back thing.
Why did the coffee file a police report?|It got mugged.
I finally have the body of a god.|Unfortunately, it's Buddha.
How do you know you're really an adult?|You get excited about a new sponge.
Why don't taxes ever go on a diet?|They love taking a bigger bite.
My idea of a wild night now?|Staying up past the second episode.
What did one tequila shot say to the other?|This is going to end badly for him.
I'm on a seafood diet.|I see the bill and I lose my appetite.
Why did the couple bring a ladder to the bar?|They heard the drinks were on the house.
What's the fastest way to make a small fortune?|Start with a large one and get divorced.
Why was the office romance with the photocopier doomed?|It only wanted to reproduce.
I used to be a people person.|Then people ruined it.
What's the adult version of a treasure hunt?|Looking for the TV remote after wine.
Why did the man sleep under his car?|He wanted to wake up oily in the morning.
My therapist says I avoid commitment.|I'd respond, but I might not finish.
What do you call a meeting that could have been an email?|Monday.
Why is my credit card like a bad ex?|It keeps reminding me what I did last month.
I tried to flirt at the pharmacy.|She said my prescription for confidence had expired.
Why don't hangovers ever apologize?|They know you'll invite them back.
What's the best contraceptive for parents?|Their kids walking in.
I told my partner to embrace their mistakes.|I got a very long hug.
Why did the adult sit on the floor?|To get up, which was tonight's workout.
What do you call someone who is happy on a Monday?|Retired.
My boss said dress for the job you want.|Now I'm in a meeting in pajamas.
Why did the beer go to therapy?|It had too much on tap.
I don't snore.|I dream I'm a motorcycle.
What's the difference between me and a calendar?|The calendar has dates.
Why did the man bring string to the bar?|He wanted to tie one on.
How many adults does it take to make a decision about dinner?|Unknown. They're still saying "I don't care, you pick."
I joined a gym in January.|It was a very generous donation.
Why is sleep like money?|Everyone with kids is in debt.
What did the grape do when it got stepped on?|It let out a little wine.
I'm not saying I'm old.|But my back goes out more than I do.
Why did the skeleton leave the bar?|The bartender said his tab went straight through him.
What's a lawyer's favorite drink?|A subpoena colada.
I asked the bank to check my balance.|The teller pushed me.
Why do adults love naps?|It's the only time nobody asks them for anything.
My blind date was perfect.|I wish I had been.
Why did the cocktail break up with the ice?|Their relationship was too watered down.
What do you call a paycheck after rent?|A rumor.
I have a clean conscience.|It's never been used.
`);

  // [day-before joke, holiday joke] for kids, then the same for adults
  const HOLIDAYS = {
    "Christmas": {
      kids: list(`
Why does Santa have three gardens?|So he can hoe, hoe, hoe.
What do you get if you cross a snowman and a vampire?|Frostbite.`),
      adults: list(`
Why is Santa so jolly on Christmas Eve?|He knows where all the naughty people live.
What's the adult Christmas miracle?|Assembling a toy without swearing.`)
    },
    "New Year's": {
      kids: list(`
What do you say to your friend on December 31?|I haven't seen you for a whole year after tonight!
Why did the girl put her calendar in the freezer on New Year's?|She wanted to start the year off cool.`),
      adults: list(`
What's my big New Year's Eve plan?|Celebrating midnight in a time zone that happens at 9 p.m.
How long did my New Year's resolution last?|Long enough to buy the gym shorts.`)
    },
    "Groundhog Day": {
      kids: list(`
What do you call a groundhog's laundry?|Hogwash.
What happens if the groundhog sees his shadow?|He has six more weeks of being scared of it.`),
      adults: list(`
Why do adults relate to the groundhog?|One look outside and it's back to bed.
How is my job like Groundhog Day?|Same hole, same shadow, every morning.`)
    },
    "Valentine's Day": {
      kids: list(`
What did the stamp say to the envelope?|I'm stuck on you.
What did one volcano say to the other?|I lava you.`),
      adults: list(`
What's a single adult's favorite Valentine's tradition?|Half-price chocolate on the 15th.
Why did the couple skip the fancy Valentine's dinner?|The only thing they wanted to do in bed was sleep.`)
    },
    "St. Patrick's Day": {
      kids: list(`
Why don't you iron a four-leaf clover?|You don't want to press your luck.
What do you call a fake Irish stone?|A sham rock.`),
      adults: list(`
Why did the man wear green to the bar early?|To match how he'd feel tomorrow.
How can you tell St. Patrick's Day went well?|You wake up with a new friend named Seamus and no shoes.`)
    },
    "Easter": {
      kids: list(`
How does the Easter Bunny stay fit?|Egg-ercise and hare-obics.
Why shouldn't you tell an Easter egg a joke?|It might crack up.`),
      adults: list(`
What's the adult Easter egg hunt?|Finding eggs at a price you can afford.
Why did the parents hide the eggs so well?|So they'd have time to eat the chocolate.`)
    },
    "Fourth of July": {
      kids: list(`
What did one flag say to the other flag?|Nothing, it just waved.
What is red, white, blue and green?|A seasick Uncle Sam.`),
      adults: list(`
What's the most dangerous Fourth of July phrase?|"Hold my beer and hand me the lighter."
Why do dads love the Fourth of July?|It's the one day their grilling gets fireworks.`)
    },
    "Halloween": {
      kids: list(`
Why didn't the skeleton go to the party?|He had no body to go with.
What do you call a witch at the beach?|A sand-witch.`),
      adults: list(`
What's the scariest costume for an adult?|A rent notice.
Why do parents love Halloween night?|The candy tax is perfectly legal.`)
    },
    "Thanksgiving": {
      kids: list(`
Why did the turkey join a band?|It already had drumsticks.
What kind of music did the Pilgrims like?|Plymouth rock.`),
      adults: list(`
How do you survive Thanksgiving with relatives?|Keep your mouth full and your glass fuller.
Why did the turkey cross the dinner table?|To get away from your uncle's politics.`)
    }
  };

  // Easter Sunday (Gregorian calendar)
  function easter(y) {
    const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4;
    const g = Math.floor((8 * b + 13) / 25), h = (19 * a + b - d - g + 15) % 30;
    const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7;
    const m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114;
    return new Date(y, Math.floor(n / 31) - 1, (n % 31) + 1);
  }
  const thanksgiving = y => new Date(y, 10, 22 + (11 - new Date(y, 10, 1).getDay()) % 7);

  function holidayOn(date) {
    const y = date.getFullYear(), e = easter(y), t = thanksgiving(y);
    const days = [
      ["New Year's", 0, 1], ["Groundhog Day", 1, 2], ["Valentine's Day", 1, 14], ["St. Patrick's Day", 2, 17],
      ["Easter", e.getMonth(), e.getDate()], ["Fourth of July", 6, 4], ["Halloween", 9, 31],
      ["Thanksgiving", 10, t.getDate()], ["Christmas", 11, 25]
    ];
    for (const eve of [0, 1]) { // the holiday itself, then the day before one
      const d = new Date(y, date.getMonth(), date.getDate() + eve);
      const hit = days.find(([, m, day]) => d.getMonth() === m && d.getDate() === day);
      if (hit) return { name: hit[0], eve: !!eve };
    }
    return null;
  }

  const dateOf = i => new Date(START[0], START[1] - 1, START[2] + i);
  function todayIndex() {
    const n = new Date();
    return Math.max(0, (Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()) - Date.UTC(START[0], START[1] - 1, START[2])) / 86400000);
  }
  // Holiday days don't use up a regular joke
  function entry(i) {
    const holiday = holidayOn(dateOf(i));
    if (holiday) {
      const set = HOLIDAYS[holiday.name], n = holiday.eve ? 0 : 1;
      return { kid: set.kids[n], adult: set.adults[n], label: holiday.name + (holiday.eve ? " Eve" : "") };
    }
    let n = 0;
    for (let d = 0; d < i; d++) if (!holidayOn(dateOf(d))) n++;
    return { kid: KIDS[n % KIDS.length], adult: ADULTS[n % ADULTS.length], label: "" };
  }
  const dateText = i => dateOf(i).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });

  const el = id => document.getElementById(id);
  let index = 0, adultOpen = false;

  function hidden(text) {
    const s = document.createElement("span");
    s.textContent = text;
    s.dataset.reveal = "";
    s.tabIndex = 0;
    s.setAttribute("role", "button");
    s.setAttribute("aria-label", "Hidden punchline");
    s.onclick = () => { s.classList.add("revealed"); s.removeAttribute("aria-label"); refreshButton(); };
    s.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); s.onclick(); } };
    return s;
  }
  const refreshButton = () =>
    el("joke-all").style.visibility = [...el("view-joke").querySelectorAll("[data-reveal]:not(.revealed)")]
      .some(s => adultOpen || !el("joke-adult").contains(s)) ? "" : "hidden";

  function fill(id, [setup, punchline]) {
    el(id).querySelector(".joke-setup").textContent = setup;
    el(id).querySelector(".joke-punchline").replaceChildren(hidden(punchline));
  }
  function showAdult(open) {
    adultOpen = open;
    el("joke-adult-body").classList.toggle("hidden", !open);
    el("joke-adult-gate").classList.toggle("hidden", open);
    refreshButton();
  }

  function show(i) {
    index = Math.min(Math.max(i, 0), todayIndex());
    const j = entry(index);
    el("joke-date").textContent = dateText(index) + (j.label ? ` · ${j.label}` : "");
    fill("joke-kid", j.kid);
    fill("joke-adult", j.adult);
    showAdult(false);
    refreshButton();
    el("joke-older").disabled = index === 0;
    el("joke-newer").disabled = index === todayIndex();
  }

  function drawHistory() {
    const rows = [];
    for (let i = todayIndex(); i >= 0; i--) {
      const j = entry(i), b = document.createElement("button");
      b.className = "w-full text-left bg-white dark:bg-iosCardDark p-4 rounded-2xl border border-slate-200/70 dark:border-slate-800 active:scale-[0.98] transition";
      const top = document.createElement("span"), setup = document.createElement("span");
      top.className = "block text-xs font-semibold text-slate-500 dark:text-slate-400";
      top.textContent = dateText(i) + (j.label ? ` · ${j.label}` : "");
      setup.className = "block font-bold";
      setup.textContent = j.kid[0];
      b.append(top, setup);
      b.onclick = () => { show(i); window.scrollTo(0, 0); };
      rows.push(b);
    }
    el("joke-history").replaceChildren(...rows);
  }

  function refreshPill() {
    el("stat-joke-pill").textContent = holidayOn(dateOf(todayIndex()))?.name || "New today";
  }

  window.JokeOfDay = {
    open() { drawHistory(); show(todayIndex()); showView("view-joke"); },
    older: () => show(index - 1),
    newer: () => show(index + 1),
    showAdult: () => showAdult(true),
    // The 18+ joke stays behind its own button
    revealAll: () => el("view-joke").querySelectorAll("[data-reveal]").forEach(s => {
      if (adultOpen || !el("joke-adult").contains(s)) s.onclick();
    }),
    refreshPill
  };

  // Pick up the new joke if the app was left open past midnight
  document.addEventListener("visibilitychange", () => { if (!document.hidden) refreshPill(); });
})();
