// Stick-figure diagrams and tap-to-reveal answers for the study flashcards
(() => {
  const esc = t => t.replace(/&/g, "&amp;").replace(/</g, "&lt;");

  // A grey box inside a drawing that hides a label until tapped
  const tag = (x, y, w, text) => `
    <g data-reveal role="button" tabindex="0" aria-label="Hidden label">
      <rect x="${x}" y="${y}" width="${w}" height="22" rx="5"/>
      <text x="${x + w / 2}" y="${y + 15}" text-anchor="middle">${esc(text)}</text>
    </g>`;
  // The same for ordinary text
  const chip = text => `<span data-reveal role="button" tabindex="0" aria-label="Hidden answer">${esc(text)}</span>`;

  const line = (d, extra = "") => `<path d="${d}" ${extra}/>`;
  const dash = 'stroke-dasharray="6 5"';
  const dot = (x, y) => `<circle cx="${x}" cy="${y}" r="3" fill="currentColor" stroke="none"/>`;
  const head = (x, y, angle) =>
    `<path d="M0 0L-9 -5L-9 5Z" transform="translate(${x} ${y}) rotate(${angle})" fill="currentColor" stroke="none"/>`;
  const svg = (h, body) =>
    `<svg viewBox="0 0 320 ${h}" class="diagram" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
  const person = `<g stroke-width="4">
    <circle cx="160" cy="50" r="21"/>
    <path d="M160 72V220M125 100H195M125 100L85 220M195 100L235 220M160 220L135 350L120 358M160 220L185 350L200 358"/></g>`;

  const directional = () => svg(395, `${person}
    ${line("M160 20V245", dash)} ${dot(160, 26)} ${line("M160 26H112")} ${tag(32, 15, 80, "Midline")}
    ${dot(142, 100)} ${dot(178, 100)} ${line("M142 100V83H215M178 100V83")} ${tag(215, 72, 103, "Midclavicular")}
    ${line("M248 142H166")} ${head(162, 142, 180)} ${tag(248, 131, 66, "Medial")}
    ${line("M160 185H248")} ${head(192, 185, 0)} ${tag(248, 174, 66, "Lateral")}
    ${line("M103 103L70 208")} ${head(103, 103, -72)} ${head(70, 208, 108)}
    ${tag(6, 115, 76, "Proximal")} ${tag(2, 180, 62, "Distal")}
    ${tag(56, 338, 58, "Right")} ${tag(205, 318, 52, "Left")}
    ${dot(192, 354)} ${line("M192 354L228 372H236")} ${tag(236, 361, 64, "Dorsal")}`)
  + svg(395, `
    <g stroke-width="4">
      <circle cx="162" cy="70" r="21"/><path d="M182 66L191 73L182 77"/>
      <path d="M160 92V220L157 355H187M160 110L170 165L174 222"/></g>
    ${line("M160 14V368", dash)}
    ${line("M160 14H121")} ${head(117, 14, 180)} ${tag(2, 3, 114, "Posterior (dorsal)")}
    ${line("M160 14H199")} ${head(203, 14, 0)} ${tag(204, 3, 114, "Anterior (ventral)")}
    ${line("M50 46H160", dash)} ${tag(30, 52, 82, "Superior")}
    ${line("M71 110V84")} ${head(71, 80, -90)}
    ${line("M50 368H160", dash)} ${tag(30, 340, 82, "Inferior")}
    ${line("M71 304V330")} ${head(71, 334, 90)}
    ${dot(160, 196)} ${line("M160 196H106")} ${tag(4, 185, 102, "Midaxillary")}`);

  const planes = () => svg(390, `
    <rect x="58" y="82" width="204" height="204" fill="#a855f7" fill-opacity=".22" stroke="#a855f7"/>
    ${person}
    <path d="M136 84L192 52V308L136 342Z" fill="#3b82f6" fill-opacity=".28" stroke="#3b82f6"/>
    <path d="M38 224L104 190H282L216 224Z" fill="#22c55e" fill-opacity=".28" stroke="#22c55e"/>
    ${line("M80 36V82")} ${tag(2, 14, 150, "Frontal (coronal) plane")}
    ${line("M192 52L214 34")} ${tag(166, 12, 152, "Sagittal (median) plane")}
    ${line("M250 207V364")} ${tag(100, 364, 210, "Transverse (horizontal) plane")}`);

  const organs = {
    "Patient's upper right": ["Right upper quadrant (RUQ)", "Liver", "Right kidney", "Colon", "Pancreas", "Gallbladder"],
    "Patient's upper left": ["Left upper quadrant (LUQ)", "Liver", "Spleen", "Left kidney", "Stomach", "Colon", "Pancreas"],
    "Patient's lower right": ["Right lower quadrant (RLQ)", "Right kidney", "Colon", "Small intestines", "Appendix", "Ureter", "Bladder", "Major artery and vein to the right leg"],
    "Patient's lower left": ["Left lower quadrant (LLQ)", "Left kidney", "Colon", "Small intestines", "Ureter", "Bladder", "Major artery and vein to the left leg"]
  };

  const quadrants = () => svg(270, `
    <g stroke-width="4">
      <circle cx="160" cy="30" r="21"/>
      <path d="M160 52V65M112 70H208M112 70L82 190M208 70L238 190M116 70L122 235H198L204 70M140 235L134 265M180 235L186 265"/></g>
    ${line("M118 125Q139 104 160 118Q181 104 202 125", dash)}
    ${line("M160 130V232M108 180H212")}
    ${dot(190, 113)} ${line("M190 113L228 98")} ${tag(228, 86, 88, "Diaphragm")}
    ${line("M64 156H135")} ${dot(138, 156)} ${tag(12, 145, 52, "RUQ")}
    ${line("M256 156H185")} ${dot(182, 156)} ${tag(256, 145, 52, "LUQ")}
    ${line("M64 209H135")} ${dot(138, 209)} ${tag(12, 198, 52, "RLQ")}
    ${line("M256 209H185")} ${dot(182, 209)} ${tag(256, 198, 52, "LLQ")}`)
  + `<div class="grid grid-cols-2 gap-2 w-full text-left text-xs">` +
    Object.entries(organs).map(([where, [name, ...list]]) => `
      <div class="rounded-xl border border-slate-600 p-2 flex flex-col items-start gap-1">
        <span class="font-bold text-blue-300">${esc(where)}</span>
        ${chip(name)}${list.map(chip).join("")}
      </div>`).join("") + `</div>`;

  const positions = () => `<div class="w-full space-y-3 text-left">` + [
    ["Supine", "Laying on the back"],
    ["Prone", "Laying on the stomach"],
    ["Lateral recumbent", "Laying on the side. Remember for pregnant women position on the left (Left Alive)"]
  ].map(([term, def]) => `<p class="leading-relaxed"><strong>${term}:</strong> ${chip(def)}</p>`).join("") + `</div>`;

  const vitals = card => `<p class="text-lg font-bold">${esc(card.q)}</p>
    <table class="vitals"><tbody>${(card.vitals || []).map(([label, value]) =>
      `<tr><th scope="row">${esc(label)}</th><td><div data-reveal role="button" tabindex="0" aria-label="Hidden ${esc(label)}">${esc(value)}</div></td></tr>`).join("")}</tbody></table>`;

  const milestones = card => `<p class="text-lg font-bold">${esc(card.q)}</p>
    <table class="vitals milestones"><thead><tr><th scope="col">Age</th><th scope="col">Characteristics</th></tr></thead><tbody>${(card.rows || []).map(([age, list]) =>
      `<tr><th scope="row">${esc(age)}</th><td>${list.map(item =>
        `<div data-reveal role="button" tabindex="0" aria-label="Hidden characteristic">${esc(item)}</div>`).join("")}</td></tr>`).join("")}</tbody></table>`;

  const kinds = { directional, planes, quadrants, positions, vitals, milestones };

  const inner = document.getElementById("flashcard-inner");
  const faces = () => inner.querySelectorAll(".card-face");
  const show = item => { item.classList.add("revealed"); item.removeAttribute("aria-label"); };

  // Any card side with two or more hidden answers gets a "Reveal all redacted" button
  const refresh = () => faces().forEach(face => {
    const button = face.querySelector("[data-reveal-all]");
    button.classList.toggle("hidden", face.querySelectorAll("[data-reveal]").length < 2);
    button.style.visibility = face.querySelector("[data-reveal]:not(.revealed)") ? "" : "hidden";
  });

  // Only the side facing you responds; a tap anywhere else still flips the card
  const reveal = e => {
    const target = e.target.closest?.("[data-reveal], [data-reveal-all]");
    const face = target?.closest(".card-face");
    if (!face || face.classList.contains("card-back") !== inner.classList.contains("is-flipped")) return;
    e.preventDefault();
    e.stopPropagation();
    if (target.hasAttribute("data-reveal-all")) face.querySelectorAll("[data-reveal]").forEach(show);
    else show(target);
    refresh();
  };
  inner.addEventListener("click", reveal);
  inner.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") reveal(e); });

  window.Diagrams = {
    html: card => kinds[card.diagram]?.(card) || "",
    front: card => card.age ? chip(card.age) : "",
    refresh
  };
})();
