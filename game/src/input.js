// input.js — physical keys, on-screen keys and overlay buttons.
// The carried letter is a hard floor: on steps after the first the current
// word always begins with it and Backspace stops at length 1.
import { LENGTHS, applyGuess } from "./game.js";
import { displayCurrent } from "./render.js";

function prefixLen(state) {
  return state.stepIndex > 0 && state.carriedLetter ? 1 : 0;
}

function clearError(state) {
  if (state.message === "Not in the word list" ||
      state.message.startsWith("Guesses must be")) state.message = "";
}

// hooks: { getState(), rerender(), onStart(), onAgain(), interactive }
export function pressKey(hooks, key) {
  const state = hooks.getState();
  if (!hooks.interactive || state.status !== "playing") return;
  state.current = displayCurrent(state);
  const len = LENGTHS[state.stepIndex];
  if (/^[a-zA-Z]$/.test(key)) {
    clearError(state);
    if (state.current.length < len) {
      state.current += key.toUpperCase();
    }
  } else if (key === "Backspace") {
    clearError(state);
    if (state.current.length > prefixLen(state)) {
      state.current = state.current.slice(0, -1);
    }
  } else if (key === "Enter") {
    applyGuess(state, state.current);
  } else {
    return;
  }
  hooks.rerender();
}

export function attachInput(hooks) {
  document.addEventListener("keydown", (ev) => {
    if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
    if (ev.key === "Enter" || ev.key === "Backspace" ||
        /^[a-zA-Z]$/.test(ev.key)) {
      ev.preventDefault();
      pressKey(hooks, ev.key);
    }
  });
  document.getElementById("keyboard").addEventListener("click", (ev) => {
    const btn = ev.target.closest("[data-key]");
    if (!btn) return;
    const k = btn.dataset.key;
    pressKey(hooks, k === "BACK" ? "Backspace" : k);
  });
  document.getElementById("overlay").addEventListener("click", (ev) => {
    const btn = ev.target.closest("[data-action]");
    if (!btn) return;
    if (btn.dataset.action === "start") hooks.onStart();
    if (btn.dataset.action === "again") hooks.onAgain();
  });
}
