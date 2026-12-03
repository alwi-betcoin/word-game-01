// render.js — redraws the whole DOM from game state. Pure view: it never
// mutates the run except reading it; input.js owns every state change.
import { LENGTHS, MAX_GUESSES, letterStates } from "./game.js";

const $ = (id) => document.getElementById(id);

// The text in the active row: on steps after the first, the carried letter
// is locked in front, so a stored current that lacks it gains it here.
export function displayCurrent(state) {
  const cur = (state.current || "").toUpperCase();
  if (state.stepIndex > 0 && state.carriedLetter) {
    return cur.startsWith(state.carriedLetter)
      ? cur
      : state.carriedLetter + cur;
  }
  return cur;
}

function renderHud(state) {
  const left = state.status === "playing"
    ? MAX_GUESSES - state.guesses.length : 0;
  $("hud").innerHTML =
    `<div class="hud-cell"><div class="hud-label">SCORE</div>` +
    `<div class="hud-value">${state.score}</div></div>` +
    `<div class="hud-cell"><div class="hud-label">STEP</div>` +
    `<div class="hud-value">${Math.min(state.stepIndex + 1, 5)} / 5</div></div>` +
    `<div class="hud-cell"><div class="hud-label">STREAK</div>` +
    `<div class="hud-value">${state.streak}</div></div>` +
    `<div class="hud-cell"><div class="hud-label">GUESSES LEFT</div>` +
    `<div class="hud-value">${left}</div></div>`;
  $("status").textContent = state.message || "";
}

function tileHtml(ch, cls) {
  return `<div class="tile ${cls}">${ch || ""}</div>`;
}

function renderBoard(state) {
  const len = LENGTHS[state.stepIndex];
  const rows = [];
  for (const g of state.guesses) {
    const tiles = g.word.split("").map((ch, i) =>
      tileHtml(ch, g.marks[i])).join("");
    rows.push(`<div class="row revealed">${tiles}</div>`);
  }
  if (state.status === "playing" && state.guesses.length < MAX_GUESSES) {
    const cur = displayCurrent(state);
    const bad = state.message === "Not in the word list" ||
      state.message.startsWith("Guesses must be");
    let tiles = "";
    for (let i = 0; i < len; i++) {
      const locked = state.stepIndex > 0 && i === 0 && state.carriedLetter;
      const cls = locked ? "locked" : (cur[i] ? "filled" : "");
      tiles += tileHtml(cur[i] || "", cls);
    }
    rows.push(`<div class="row active${bad ? " shake" : ""}">${tiles}</div>`);
  }
  while (rows.length < MAX_GUESSES) {
    rows.push(`<div class="row">${tileHtml("", "").repeat(len)}</div>`);
  }
  $("board").innerHTML = rows.join("");
}

function renderStairs(state) {
  const cells = LENGTHS.map((len, i) => {
    const solved = state.solvedWords[i];
    let cls = "step", word = "", mark = "";
    if (solved) {
      cls += " done"; word = solved.word; mark = "&#10003;";
    } else if (i === state.stepIndex && state.status === "playing") {
      cls += " active";
      word = `<span class="dots">${"·".repeat(len)}</span>`;
      mark = "&#9654;";
    } else if (i === state.stepIndex && state.status === "fallen") {
      cls += " failed"; word = state.failedAnswer || ""; mark = "&#10007;";
    } else {
      word = `<span class="dots">${"·".repeat(len)}</span>`;
    }
    return `<div class="${cls}"><div class="step-head">` +
      `<span>STEP ${i + 1} · ${len} LETTERS</span>` +
      `<span class="step-check">${mark}</span></div>` +
      `<div class="step-word">${word}</div></div>`;
  });
  $("stairs").innerHTML = cells.join("");
}

const KB_ROWS = ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"];

function renderKeyboard(state) {
  const marks = letterStates(state);
  const rows = KB_ROWS.map((letters, r) => {
    let keys = letters.split("").map((ch) =>
      `<button class="key ${marks[ch] || ""}" data-key="${ch}">${ch}</button>`
    ).join("");
    if (r === 2) {
      keys = `<button class="key wide" data-key="ENTER">ENTER</button>` +
        keys + `<button class="key wide" data-key="BACK">⌫ DEL</button>`;
    }
    return `<div class="kb-row">${keys}</div>`;
  });
  $("keyboard").innerHTML = rows.join("");
}

function startOverlay() {
  const demo = ["C", "A", "T"].map((c) => tileHtml(c, "right")).join("") +
    tileHtml("T", "locked") + tileHtml("O", "filled") +
    tileHtml("E", "filled") + tileHtml("S", "filled");
  return `<div class="card">
    <h1>STAIRWORD</h1>
    <p class="tagline">Climb the Word Stairs — five words, one golden thread.</p>
    <div class="mini-stairs">${demo}</div>
    <div class="howto"><h3>HOW TO PLAY</h3><ul>
      <li>Climb five stairs: solve a 3-letter word, then 4, 5, 6 and
        finally 7 letters to reach the SUMMIT.</li>
      <li>You get 6 guesses per word. Run out and the climb ends.</li>
      <li>Green = right place, amber = wrong place, grey = not in the word.</li>
      <li><span class="gold">THE TWIST:</span> the last letter of a solved
        word is carried up and <span class="gold">locked in gold</span> as
        the first letter of the next word — it can never be deleted.</li>
      <li>Score: word length × 30, plus 20 for every unused guess, plus a
        streak bonus of 25 for each word solved before it.</li>
      <li>Controls: Type letters · Enter = guess · Backspace = delete —
        or click the keys.</li>
    </ul></div>
    <button class="big-btn" data-action="start">START CLIMB</button>
  </div>`;
}

function endOverlay(state) {
  const summit = state.status === "summit";
  const list = state.solvedWords.map((s) =>
    `<li><span>${s.word}</span><span class="tries">` +
    `${s.guesses} ${s.guesses === 1 ? "guess" : "guesses"}</span></li>`).join("");
  const failed = summit ? "" :
    `<p class="failed-word">The word was <strong>${state.failedAnswer}</strong></p>`;
  return `<div class="card">
    <h2>${summit ? "SUMMIT!" : "THE CLIMB ENDS"}</h2>
    <p class="tagline">${summit
      ? "Every stair climbed. Take in the view."
      : "The stairs win this time — the view is still there."}</p>
    <p class="end-score-label" style="margin-top:14px">FINAL SCORE</p>
    <p class="end-score">${state.score}</p>
    <ul class="solved-list">${list}</ul>
    ${failed}
    <button class="big-btn" data-action="again">PLAY AGAIN</button>
  </div>`;
}

// ui.started: false shows the start overlay; shots pass true to skip it.
export function render(state, ui) {
  renderHud(state);
  renderBoard(state);
  renderStairs(state);
  renderKeyboard(state);
  const ov = $("overlay");
  if (!ui.started) ov.innerHTML = startOverlay();
  else if (state.status !== "playing") ov.innerHTML = endOverlay(state);
  else ov.innerHTML = "";
}
