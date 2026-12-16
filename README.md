# Reef in Rewind — Spot the Difference

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/hananghifari204-png/reef-in-rewind/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/hananghifari204-png/reef-in-rewind/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

Submitted to the [make.fun bounty: Best Spot-the-Difference Game](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400).

The reef rewound itself and 35 details changed. **Reef in Rewind** is an
original spot-the-difference game: two near-identical reef pictures sit side
by side — the ORIGINAL and the REWOUND — and you click every difference in
either panel before your air runs out.

![Cover: Turtle Cove mid-hunt, three differences ringed, four still hiding](screenshots/1-cover.jpg)

## How to play

- **5 scenes in order**, each hiding more differences than the last:
  1. **Coral Garden** — 5 differences, 90 seconds
  2. **Sunken Galleon** — 6 differences, 100 seconds
  3. **Turtle Cove** — 7 differences, 110 seconds
  4. **Sunken Temple** — 8 differences, 120 seconds
  5. **Abyss Glow** — 9 differences, 130 seconds
- That is **35 differences** in total. Differences are hidden by design:
  stripe counts, shell plates, spots, teeth, a flag that vanishes, a chest
  that springs open, a clam that snaps shut, a lure that changes colour.
- Click a difference in **either** picture. A teal ring and check badge mark
  it in **both** panels, the LEFT TO FIND counter drops, and the message bar
  tells you what changed.
- **Combos:** consecutive finds score 100, then 150, 200, 250… points.
  A wrong click costs **5 seconds**, breaks the combo, and leaves a red X.
- **Hint:** 3 per scene. The echo lens rings one hiding difference in gold
  for a few seconds, for −50 points.
- **Timer:** the air bar drains in real time and pulses red under 15
  seconds. Clearing a scene banks a time bonus of 10 points per second
  left. Running out of air ends the dive and rolls the score back to the
  start of the scene; retry as often as you like.
- Clearing all 5 scenes reaches the **Reef Master** finish screen with your
  final score, best combo, wrong clicks and dive time, plus play again.
- Scenes unlock as you clear them and can be replayed from the menu picker.
- **Keyboard:** arrow keys or WASD move the diver reticle, Enter or Space
  marks a difference, H is hint, P pauses, R restarts the scene.
- Sound is synthesised live with WebAudio (find chimes that rise with the
  combo, a wrong-click buzz, hint shimmer, bubble ambience) and can be
  muted. There are no audio files.

## How it is built

Everything is drawn in code — no image, font or audio assets, no external
requests, no libraries. A scene is a list of items; the left panel paints
the list as written and the right panel paints the same list with each
difference applied as data, so a difference can never drift from its marker.

- `game/index.html` — page, HUD, menus and styling
- `game/src/levels.js` — the 5 scenes, their items and their 35 differences
- `game/src/art.js` — canvas painters for every creature and prop
  (fish, turtles, octopus, jellyfish, crab, seahorse, anglerfish, galleon,
  temple pillars, serpent statue, crystals and more)
- `game/src/main.js` — game flow, input, scoring, timer, hints, effects
- `game/src/sound.js` — the WebAudio synth
- `screenshots/` — 4 real renders of the game (cover, menu, temple, victory)
- `main.ts` — hands the entry in: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json` with the kit library in
  `vendor/makefun-game.ts` (unchanged kit copy)
- `serve.ts` — zero-dependency local server for play-testing
- `LICENSE` — MIT

## Run it

Any static HTTP server works; there is no build step.

```sh
node serve.ts          # then open http://localhost:8137/game/
```

Node 22.18 or later runs the TypeScript files directly. To produce the
entry output exactly as the grader does:

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Self-test

Open `game/index.html?qa=1` in a browser: the game plays its own logic
headlessly — scene data, wrong clicks, hints, the win path through a scene,
the out-of-air lose path, and clearing the final scene — and prints a
26-check PASS/FAIL report into the page. `?shot=cover|menu|temple|victory`
freezes the real mid-action moments used for the screenshots.
