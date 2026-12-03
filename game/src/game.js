// game.js — STAIRWORD pure game logic. No DOM, no I/O.
import { ROUTES, WORDS } from "./words.js";
import { mulberry32, pick } from "./random.js";

export const LENGTHS = [3, 4, 5, 6, 7];
export const MAX_GUESSES = 6;

export function createRun(seed) {
  const rng = mulberry32(seed >>> 0);
  const route = [...pick(rng, ROUTES)];
  return {
    route,
    stepIndex: 0,
    guesses: [],
    current: "",
    score: 0,
    streak: 0,
    solvedWords: [],
    status: "playing",
    carriedLetter: null,
    message: "",
    failedAnswer: null,
    seed: seed >>> 0,
  };
}

export function currentAnswer(state) {
  return state.route[state.stepIndex];
}

export function scoreWord(len, guessesUsed, streakBefore) {
  return len * 30 + (MAX_GUESSES - guessesUsed) * 20 + 25 * streakBefore;
}

export function scoreGuess(answer, guess) {
  const a = String(answer).toUpperCase();
  const g = String(guess).toUpperCase();
  const result = new Array(a.length).fill("miss");
  const counts = {};
  for (const ch of a) counts[ch] = (counts[ch] || 0) + 1;
  // Pass 1: exact position matches.
  for (let i = 0; i < a.length; i++) {
    if (g[i] === a[i]) {
      result[i] = "right";
      counts[g[i]] -= 1;
    }
  }
  // Pass 2: right letter, wrong place, while counts remain.
  for (let i = 0; i < a.length; i++) {
    if (result[i] === "right") continue;
    if (counts[g[i]] > 0) {
      result[i] = "near";
      counts[g[i]] -= 1;
    }
  }
  return result;
}

export function applyGuess(state, word) {
  if (state.status !== "playing") return state;
  const guess = String(word || "").toUpperCase();
  const answer = currentAnswer(state);
  const len = answer.length;
  if (guess.length !== len || !WORDS[len].includes(guess)) {
    state.message = guess.length !== len
      ? `Guesses must be ${len} letters`
      : "Not in the word list";
    return state;
  }
  const marks = scoreGuess(answer, guess);
  state.guesses.push({ word: guess, marks });
  state.current = "";
  if (guess === answer) {
    const used = state.guesses.length;
    state.score += scoreWord(len, used, state.streak);
    state.streak += 1;
    state.solvedWords.push({ word: answer, guesses: used });
    state.carriedLetter = answer[answer.length - 1];
    if (state.stepIndex === LENGTHS.length - 1) {
      state.status = "summit";
      state.message = "Summit reached!";
    } else {
      state.stepIndex += 1;
      state.guesses = [];
      state.message = "Climbed! Next word starts with " + state.carriedLetter;
    }
    return state;
  }
  if (state.guesses.length >= MAX_GUESSES) {
    state.status = "fallen";
    state.failedAnswer = answer;
    state.message = "Out of guesses — the word was " + answer;
    return state;
  }
  state.message = "";
  return state;
}

const RANK = { miss: 0, near: 1, right: 2 };

export function letterStates(state) {
  const best = {};
  for (const entry of state.guesses) {
    for (let i = 0; i < entry.word.length; i++) {
      const ch = entry.word[i];
      const mark = entry.marks[i];
      if (!(ch in best) || RANK[mark] > RANK[best[ch]]) best[ch] = mark;
    }
  }
  return best;
}
