# word-game-01
[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/alwi-betcoin/word-game-01/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/alwi-betcoin/word-game-01/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

## STAIRWORD — Climb the Word Stairs

A word game built like a staircase. One run climbs five stairs: solve a
3-letter word, then a 4, 5, 6 and finally a 7-letter word to reach the
SUMMIT. Each word allows 6 guesses, with the familiar two-pass feedback —
green for the right place, amber for the right letter in the wrong place,
grey for a letter that is not in the word at all.

The twist is the golden thread between the stairs: the last letter of every
solved word is carried up and locked, in gold, as the first letter of the
next word. It is already on the board, it starts every guess, and Backspace
can never delete it — so each solved word quietly chooses how the next one
must begin.

Scoring rewards speed and streaks: a solved word pays its length × 30, plus
20 for every unused guess, plus 25 for each word already solved before it.
Fall out of guesses on any stair and the climb ends there, with the word
revealed.

## How to play

- Press START CLIMB, then type letters and press Enter to guess.
- Backspace deletes — except the locked gold letter, which stays.
- Or click the on-screen keyboard; it colours itself from your guesses.
- The stairs panel on the right tracks the climb: solved words with a
  check, the glowing active stair, and the ones still waiting above.

## Run it locally

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. No build step, no
dependencies: vanilla JavaScript and CSS, ES modules, fully offline.

## Screenshots

The four images in `screenshots/` are real renders of the game staged
deterministically (`?shot=start|play|climb|end&seed=7`): the start screen
with the rules and the twist, an early climb with the gold letter locked,
a run three stairs up on the 6-letter word, and the end screen after a
fall on the fourth stair.

<sub>Entered on [make.fun](https://make.fun/?ref=quiet-condor-22-1902&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
