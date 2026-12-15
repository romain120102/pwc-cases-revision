const params = new URLSearchParams(location.search);
let session = params.get("s") || "all";
let order = [];
let i = 0;
let score = 0;
let answered = 0;

const tabs = document.getElementById("qz-tabs");
const stage = document.getElementById("qz-stage");

function shuffle(arr){
  const a = arr.slice();
  for (let k = a.length - 1; k > 0; k--){
    const j = Math.floor(Math.random() * (k + 1));
    [a[k], a[j]] = [a[j], a[k]];
  }
  return a;
}

function start(){
  const pool = BANK.filter(q => session === "all" || String(q.s) === String(session));
  order = shuffle(pool);
  i = 0; score = 0; answered = 0;
  renderTabs();
  show();
}

function renderTabs(){
  const items = [["all","All"],["1","S1 · PPA"],["2","S2 · GAAP"],["3","S3 · Data"],["4","S4 · M&A"]];
  tabs.innerHTML = items.map(([id,label]) =>
    `<button type="button" data-s="${id}" class="${session===id?"on":""}">${label}</button>`
  ).join("");
  tabs.querySelectorAll("button").forEach(b => b.addEventListener("click", () => {
    session = b.dataset.s;
    history.replaceState(null, "", session === "all" ? "qcm.html" : "qcm.html?s=" + session);
    start();
  }));
}

function show(){
  stage.dataset.lock = "0";
  if (i >= order.length){
    stage.innerHTML = `<div class="qcard"><h2>Done.</h2><p class="score">${score} / ${order.length} on the first try.</p><p>Wrong ones are the pages to reread. The correction is on the chapter, not in the score.</p><div class="qnav"><button type="button" id="again">Start again</button></div></div>`;
    document.getElementById("again").addEventListener("click", start);
    return;
  }
  const q = order[i];
  const multi = !!q.multi;
  stage.innerHTML = `
    <div class="qcard">
      <div class="qmeta">Question ${i+1} / ${order.length} · Session ${q.s}${multi ? " · several answers" : ""} · score ${score}</div>
      <h2>${q.q}</h2>
      <div id="opts"></div>
      <div class="why" id="why" hidden></div>
      <div class="qnav">
        <span></span>
        ${multi ? '<button type="button" class="check" id="check">Check</button>' : ""}
        <button type="button" id="next" hidden>Next</button>
      </div>
    </div>`;
  const opts = document.getElementById("opts");
  const picked = new Set();
  q.choices.forEach((text, idx) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "opt";
    b.textContent = text;
    b.addEventListener("click", () => {
      if (stage.dataset.lock === "1") return;
      if (!multi){
        grade([idx]);
        return;
      }
      if (picked.has(idx)){ picked.delete(idx); b.classList.remove("pick"); }
      else { picked.add(idx); b.classList.add("pick"); }
    });
    b.dataset.idx = String(idx);
    opts.appendChild(b);
  });
  const check = document.getElementById("check");
  if (check) check.addEventListener("click", () => grade([...picked]));
}

function grade(picked){
  if (stage.dataset.lock === "1") return;
  stage.dataset.lock = "1";
  const q = order[i];
  const want = q.answer.slice().sort().join(",");
  const got = picked.slice().sort().join(",");
  const ok = want === got && picked.length > 0;
  if (ok) score++;
  answered++;
  stage.querySelectorAll(".opt").forEach(b => {
    const idx = Number(b.dataset.idx);
    const good = q.answer.includes(idx);
    if (good) b.classList.add("good");
    else if (picked.includes(idx)) b.classList.add("bad");
    b.disabled = true;
  });
  const why = document.getElementById("why");
  why.hidden = false;
  why.innerHTML = `<strong>${ok ? "Yes." : "Not quite."}</strong> ${q.why}`;
  const next = document.getElementById("next");
  next.hidden = false;
  const check = document.getElementById("check");
  if (check) check.hidden = true;
  next.addEventListener("click", () => { stage.dataset.lock = "0"; i++; show(); });
}

start();
