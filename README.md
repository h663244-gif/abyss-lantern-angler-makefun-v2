# Abyss Lantern Angler

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/h663244-gif/abyss-lantern-angler-makefun-v2/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/h663244-gif/abyss-lantern-angler-makefun-v2/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

A deep-sea night fishing game. You are alone in a small wooden boat, one
lantern lit, over water that glows back. Drop a line into the shallows, the
midwater drift or the crushing abyss; jig in rhythm to draw bioluminescent
fish to your lure; strike on the bite; then reel against stamina, depth
pressure and line strain — ease off when the fish surges or the line snaps.
Every catch lands in your journal with its weight and coin value. Sell the
night's haul at the harbour shop, buy a braided deep-line, a brighter lantern
and a master lure case, and go back down for the legendary Abyssal
Anglerfish before dawn ends the night.

Species: Glass Minnow, Lanternfish, Moon Jelly Trout, Ember Grouper,
Starlight Tuna, Violet Ray, Crystal Eel, Dusk Squid — and the Abyssal
Anglerfish, which carries its own lantern and fights like it means it.

## How to play

- **Depth zone** — keys `1` `2` `3` or click: Shallows (12–30 m), Midwater
  (45–95 m), The Abyss (130–230 m). Deeper water pays more and fights harder.
- **Lure** — keys `Q` `W` `E` or click: Glow Worm, Silver Jig, Lantern Bait.
  Each lure attracts different species.
- **Drop / jig / strike** — `Space` (or click): drop the line, then jig when
  the ring closes on the lure to fill the attraction meter. When **BITE!**
  flashes, strike instantly.
- **Reel** — hold `Space` (or hold the mouse) to reel. Watch line strain:
  during a surge, release or the line snaps.
- **Shop** — `S`: sell the catch, buy upgrades.
- **Night timer** — three minutes of darkness, then a dawn summary with your
  grade. `R` fishes another night.

Sound is generated with WebAudio — no audio files. The whole game is plain
static files with zero network requests.

## Layout

- `game/` — the playable site (`index.html` + ES modules in `game/src/`:
  config, random, state, render, input, shots, audio, main).
- `screenshots/` — four staged captures (cover first): the legendary
  anglerfish on the line, a surging tuna mid-reel, the harbour shop, and the
  dawn summary. Reproduce them with `?shot=cover|reel|shop|end&seed=1`.
- `main.ts` — hand-in program: copies `game/` and `screenshots/` to the
  output directory, self-checks the scorer's caps, writes `dossier.json`.
- `serve.ts` — local static server (`node serve.ts`).
- `vendor/makefun-game.ts` — the vendored make.fun dossier library, unmodified.
- `shots.json` — the screenshot staging manifest.

## Run it

```sh
node serve.ts          # then open the printed address
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # dossier dry-run
```
