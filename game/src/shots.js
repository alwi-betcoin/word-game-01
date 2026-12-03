// shots.js — deterministic screenshot staging (?shot=start|play|climb|end).
// Every guess played here is a real dictionary word applied through
// applyGuess, so the staged boards are boards a player could truly reach.
// Wrong guesses on later steps honour the twist: they must start with the
// carried letter, exactly like a locked gold first tile demands.
import { WORDS } from "./words.js";
import { applyGuess, currentAnswer } from "./game.js";

// Valid wrong guesses for the current step, dictionary order.
function wrongPool(state) {
  const answer = currentAnswer(state);
  return WORDS[answer.length].filter((w) =>
    w !== answer &&
    (state.stepIndex === 0 || w.startsWith(state.carriedLetter)));
}

function playWrongs(state, n) {
  for (const w of wrongPool(state).slice(0, n)) applyGuess(state, w);
}

function solveStep(state, wrongsFirst) {
  playWrongs(state, wrongsFirst);
  applyGuess(state, currentAnswer(state));
}

export function stageShot(state, scene) {
  if (scene === "start") return state;
  if (scene === "play") {
    solveStep(state, 1);                    // step 1 done in 2 guesses
    playWrongs(state, 3);                   // step 2: 3 scored guesses
    state.current = currentAnswer(state).slice(0, 3); // typing the 4th row
    state.message = "";
    return state;
  }
  if (scene === "climb") {
    solveStep(state, 2);
    solveStep(state, 2);
    solveStep(state, 1);                    // only 1 valid wrong exists here
    playWrongs(state, 2);                   // step 4 (6 letters) under way
    state.message = "";
    return state;
  }
  if (scene === "end") {
    solveStep(state, 1);
    solveStep(state, 1);
    solveStep(state, 1);
    playWrongs(state, 6);                   // step 4: out of guesses
    return state;
  }
  return state;
}
