// ---------------------------------------------------------------
// Chart data: malicious-class F1 (%) per model, from Table 2 of
// arXiv:2606.20436 (mean over five runs).
// ---------------------------------------------------------------
const DATA = [
  { model: "Gemini 2.5 Flash-Lite", ghidra: 75.0, retdec: 73.4, combined: 88.9 },
  { model: "Llama 3.3 70B",         ghidra: 75.0, retdec: 81.0, combined: 88.9 },
  { model: "GPT-5.4 mini",          ghidra: 71.8, retdec: 61.1, combined: 79.5 },
  { model: "Claude Haiku 4.5",      ghidra: 88.9, retdec: 88.9, combined: 92.5 },
  { model: "Qwen3 35B-A3B",         ghidra: 79.5, retdec: 66.7, combined: 78.0 },
];

function renderChart() {
  const el = document.getElementById("chart");
  if (!el) return;

  el.innerHTML = DATA.map((d) => {
    const best = Math.max(d.ghidra, d.retdec);
    const delta = d.combined - best;
    const sign = delta >= 0 ? "+" : "−";
    const deltaText = `${sign}${Math.abs(delta).toFixed(1)}`;
    const label =
      `${d.model}: Ghidra ${d.ghidra.toFixed(1)}, RetDec ${d.retdec.toFixed(1)}, ` +
      `both views ${d.combined.toFixed(1)} (${deltaText} over the best single view)`;
    return `
      <div class="chart-row" tabindex="0" title="${label}" aria-label="${label}">
        <span class="model">${d.model}</span>
        <span class="bars">
          <span class="bar ghidra" data-w="${d.ghidra}"></span>
          <span class="bar retdec" data-w="${d.retdec}"></span>
          <span class="bar combined" data-w="${d.combined}"></span>
        </span>
        <span class="delta${delta < 0 ? " neg" : ""}">${deltaText}</span>
      </div>`;
  }).join("");

  const note = document.getElementById("chart-note");
  if (note) {
    note.textContent =
      "Right-hand figure: both views against the better single decompiler. Hover a row for exact values. Source: Table 2 of the paper.";
  }

  // Grow bars when the chart scrolls into view.
  const grow = () =>
    el.querySelectorAll(".bar").forEach((b) => (b.style.width = b.dataset.w + "%"));
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { grow(); io.disconnect(); }
    }, { threshold: 0.3 });
    io.observe(el);
  } else {
    grow();
  }
}

function setupBibtex() {
  const toggle = document.getElementById("bibtex-toggle");
  const box = document.getElementById("bibtex");
  const copy = document.getElementById("bibtex-copy");
  if (!toggle || !box) return;

  toggle.addEventListener("click", () => {
    const open = box.hidden;
    box.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
  });

  copy?.addEventListener("click", async () => {
    const text = document.getElementById("bibtex-code").textContent;
    try {
      await navigator.clipboard.writeText(text);
      copy.textContent = "Copied";
    } catch {
      copy.textContent = "Select and copy";
    }
    setTimeout(() => (copy.textContent = "Copy"), 1600);
  });
}

// ---------------------------------------------------------------
// Intro: "I am a ___" typewriter. The first role types in on load;
// add more roles to the list and they will cycle.
// ---------------------------------------------------------------
const ROLES = ["Student"];

function typewriter() {
  const el = document.getElementById("role");
  if (!el) return;
  // No animation for people who ask for less motion: the role is already in the HTML.
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  let i = 0;
  (async function loop() {
    el.textContent = "";
    await sleep(400);
    for (let n = 1; n <= ROLES[0].length; n++) { el.textContent = ROLES[0].slice(0, n); await sleep(90); }
    if (ROLES.length < 2) return;
    await sleep(2200);
    for (;;) {
      const current = ROLES[i];
      for (let n = current.length; n >= 0; n--) { el.textContent = current.slice(0, n); await sleep(35); }
      i = (i + 1) % ROLES.length;
      const next = ROLES[i];
      await sleep(250);
      for (let n = 1; n <= next.length; n++) { el.textContent = next.slice(0, n); await sleep(70); }
      await sleep(2200);
    }
  })();
}

// ---------------------------------------------------------------
// Chesster preview: draw a board from a FEN string.
// ---------------------------------------------------------------
const CHESS_FEN = "r1bqkbnr/1ppp1ppp/p1n5/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R"; // after 3...a6
const LAST_MOVE = ["a7", "a6"];

function renderBoard() {
  const el = document.getElementById("chess-board");
  if (!el) return;
  // Solid glyphs for both sides, coloured by CSS; \uFE0E asks for text, not emoji.
  const glyph = { k: "\u265A", q: "\u265B", r: "\u265C", b: "\u265D", n: "\u265E", p: "\u265F" };
  const files = "abcdefgh";
  let html = "";
  CHESS_FEN.split("/").forEach((row, r) => {
    let f = 0;
    for (const ch of row) {
      if (/\d/.test(ch)) {
        for (let i = 0; i < +ch; i++) html += cell(r, f++, "");
      } else {
        const side = ch === ch.toUpperCase() ? "w" : "b";
        html += cell(r, f++, `<span class="pc-${side}">${glyph[ch.toLowerCase()]}\uFE0E</span>`);
      }
    }
  });
  el.innerHTML = html;

  function cell(r, f, inner) {
    const name = files[f] + (8 - r);
    const shade = (r + f) % 2 === 0 ? "l" : "d";
    const last = LAST_MOVE.includes(name) ? " last" : "";
    return `<span class="sq ${shade}${last}">${inner}</span>`;
  }
}

renderBoard();
typewriter();
document.getElementById("year").textContent = new Date().getFullYear();
renderChart();
setupBibtex();
