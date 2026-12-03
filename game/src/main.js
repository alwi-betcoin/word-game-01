// main.js — bootstrap: parse ?seed / ?shot, stage or start the game.
import { createRun } from "./game.js";
import { render } from "./render.js";
import { attachInput } from "./input.js";
import { stageShot } from "./shots.js";

const params = new URLSearchParams(location.search);
const shot = params.get("shot");
const seedParam = Number.parseInt(params.get("seed") ?? "", 10);
const seed = Number.isFinite(seedParam) ? seedParam : Date.now() % 100000;

let state = createRun(seed);
let started = shot !== null; // screenshots skip the start screen flow
const ui = { started: false };

function rerender() {
  ui.started = started || state.status !== "playing";
  render(state, ui);
}

if (shot) {
  stageShot(state, shot);
  ui.started = shot !== "start";
  render(state, ui);
} else {
  rerender();
}

attachInput({
  getState: () => state,
  rerender,
  interactive: !shot,
  onStart() {
    started = true;
    rerender();
  },
  onAgain() {
    if (shot) return;
    state = createRun(Date.now() % 100000);
    started = true;
    rerender();
  },
});
