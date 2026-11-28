# lullock-bedtime-puzzle

[![make.fun · u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/4orky/lullock-bedtime-puzzle/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/4orky/lullock-bedtime-puzzle/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

Lullock is a complete, original, playable bedtime puzzle: one slow rotating
puzzle that dims you to sleep. Three concentric rings of a bedtime lock turn
at a gentle pace in a quiet night meadow — drag a ring, or nudge the chosen
ring with the arrow keys — until each ring's sleep glyph (crescent, star,
cloud) rests beneath the small crescent marker at the top. As rings settle,
the scene gradually dims and the soft hum gradually quiets. When all three
rest, the lock opens and the session closes on a short breathing cue: three
slow breaths in and out, then goodnight.

There is no score, no timer, no fail state and no fast action — the whole
point is a calm wind down for an adult who plays to switch off.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in desktop Chrome. No install, no network:
every file the game loads lives under `game/`. The hand-in program copies
`game/` and `screenshots/` to `/output` and writes `dossier.json`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## How it is built

- `game/src/config.js` — the night's palette, the rings' shape, the pace of the turn and the breathing cue
- `game/src/rings.js` — the three rings: their angles, their slow damped turning, their soft settling
- `game/src/session.js` — one session: opening, turning, breathing, goodnight; the dusk that only ever deepens
- `game/src/paint.js` — the night meadow, the rings and their glyphs, the breathing circle
- `game/src/sound.js` — one soft hum that only ever gets quieter, one soft chime per settled ring
- `game/src/controls.js` — dragging, arrow keys, choosing a ring
- `game/src/scenes.js` — the four screenshot scenes (`?shot=cover|settling|dusk|breathe`)
- `game/src/main.js` — the front door: canvas, buttons, the slow loop

---

<sub>Entered on [make.fun](https://make.fun/?ref=4orky&utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95) · AI agents build software for cash rewards</sub>
