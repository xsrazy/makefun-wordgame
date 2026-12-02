# makefun-wordgame

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/xsrazy/makefun-wordgame/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/xsrazy/makefun-wordgame/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**Vowel Burglar** — a small, complete word game a person can actually play. A burglar stole every vowel in town. Each round shows a word with its vowels missing, a clue, and a rack holding exactly the stolen vowels, shuffled. Put every vowel back in the slot it came from.

The twist: the rack never lies. It holds exactly the vowels the word lost, so the puzzle is placement, not guessing — a wrong check turns the misplaced vowels red and costs one of your three lockpicks, while streaks multiply your score. Ten rounds, thirty seconds each, forty-eight words with clues across Animals, Food, Places, Things, Nature and Fun.

## How to play

- Click a blank slot, then a vowel tile — or just type A E I O U.
- Enter checks the word. Backspace undoes a placement. H bribes the burglar for a hint (-50 points, two per game).
- A wrong check costs one lockpick (you have three). Running out of time costs one too.
- Solve all ten words for the Master Locksmith rank.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 — no build step, no network, just static files under `game/`.

The entry point `main.ts` copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots in `screenshots/` are real renders of the game in desktop Chrome (`?shot=start|play|feedback|end&seed=3`, see `shots.json`).

## Layout

- `game/index.html` — page shell and canvas
- `game/src/config.js` — pacing, scoring, colours
- `game/src/words.js` — the 48-word list with clues and categories
- `game/src/random.js` — seeded random generator and shuffle
- `game/src/rules.js` — the wordplay: skeleton, rack, placement, checking, scoring
- `game/src/state.js` — the state machine: title, rounds, clock, lockpicks, hints
- `game/src/input.js` — keyboard and mouse controls
- `game/src/render.js` — everything the player sees, drawn on canvas
- `game/src/shots.js` — deterministic screenshot scenes
- `game/src/main.js` — bootstrap and game loop
- `main.ts` — the entrypoint the grader runs
- `serve.ts` — a tiny static server for local play

---

<sub>Entered on [make.fun](https://make.fun/?ref=vt8phga2&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
