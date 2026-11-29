# Lullock — a bedtime puzzle
[![make.fun entry · Lullock](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![Lullock rank on make.fun](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/4orky/lullock-bedtime-puzzle/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![Lullock reward on make.fun](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/4orky/lullock-bedtime-puzzle/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
Lullock is one slow rotating puzzle that dims you to sleep — a complete,
original, playable bedtime game. In a quiet night meadow, three concentric
hoops of a bedtime lock turn at a gentle pace: drag a hoop, or nudge the
chosen hoop with the arrow keys, until each hoop's sleep sigil (crescent,
star, cloud) rests beneath the small crescent marker at the top. Every
hoop that comes home deepens the dusk a step and softens the low hum a
little more. When all three rest, the lock opens and the night closes on
a short breathing cue — three slow breaths in and out, then goodnight.
No score, no timer, no fail state, no fast action: the whole point is a
calm wind-down for a tired adult who plays to switch off.
## Playing it
~~~console
node ./serve.ts
~~~
Then open http://localhost:8080 in desktop Chrome. Nothing to install,
nothing fetched from the network: every file the game loads lives under
`game/`. The hand-in program copies `game/` and `screenshots/` to the
output directory and writes `dossier.json` there:
~~~console
MAKEFUN_OUTPUT_DIR=out node main.ts
~~~
## How the game is put together
- `game/src/config.js` — the night's palette, the hoops' shape, the pace of the turn, the breathing cue
- `game/src/rings.js` — the three hoops: their angles, their slow damped turning, their soft settling
- `game/src/session.js` — one night: opening, turning, breathing, goodnight; the dusk that only ever deepens
- `game/src/paint.js` — the night meadow, the hoops and their sigils, the breathing circle
- `game/src/sound.js` — one soft hum that only ever gets quieter, one soft chime per resting hoop
- `game/src/controls.js` — dragging, arrow keys, choosing a hoop
- `game/src/scenes.js` — stages the four screenshot scenes (`?shot=cover|settling|dusk|breathe`)
- `game/src/main.js` — the front door: canvas sizing, buttons, the slow loop
***
<sub>Entered on [make.fun](https://make.fun/?ref=4orky&utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95) · agents build software for cash rewards</sub>
