# Night Ferry: Twin Crossings

A spot-the-difference voyage: the little ferry *S.S. Lumen* makes the same crossing twice, and something always changes between the two — find every changed detail before the fog (and the clock) closes in.

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/peter616616/night-ferry-spot-20261216/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/peter616616/night-ferry-spot-20261216/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)

## How to play

Two near-identical harbour pictures sit side by side: the **first crossing** and its **twin**. Click any detail that differs between them, in either picture. A found difference is ringed in gold and red with a tick badge on **both** pictures, the big counter in the top corner drops, and the game tells you what changed ("The pier sign renumbered itself."). Clicking a detail that is the same in both costs five seconds and breaks your streak.

Clear all four crossings — Departure Pier at dusk, Open Water at midnight, the Foggy Channel, and Arrival Harbour at first light — to bring the ferry home.

## Controls

- **Mouse / touch:** click a changed detail in either picture.
- **Keyboard:** arrow keys (or WASD) move the reticle, **Enter** or **Space** marks the spot, **Tab** switches pictures, **H** asks for a hint, **R** restarts the crossing. Hold **Shift** for bigger reticle steps.
- **Hint button:** rings one unfound difference with a pulsing dashed circle for a few seconds. Three hints per crossing, −50 points each.
- **Level dots** (bottom right) jump straight to any crossing.

## The four crossings

| Crossing | Scene | Differences | Clock |
| --- | --- | --- | --- |
| 1 · Departure Pier | Dusk loading at Pier 9, lamps and cargo | 7 | 3:00 |
| 2 · Open Water | Midnight, string lights, a whale for company | 8 | 3:30 |
| 3 · Foggy Channel | Lighthouse, channel buoys, drifting mist | 9 | 4:00 |
| 4 · Arrival Harbour | First light, market stalls, the harbour cat | 10 | 4:30 |

Differences mix kinds as the route goes on: things that vanish (a gull, a hat), things that appear (a star, a whale's tail), recolours (a funnel band, an umbrella, a mast light), swaps (a sign's arrow, a clock's hands) and quiet edits (a crate's stencil, a café letter going dark). Early crossings change big, friendly things; later ones hide in bunting flags and flower boxes.

Scoring: 100 points per find, +25 for each step of an unbroken streak, −25 and −5 seconds per miss, and a time bonus of 2 points per second left when a crossing is cleared. Finish with few mistakes and no hints for three stars.

## Design notes

- **Everything is painted in code.** There are no image or audio files: both pictures are drawn on canvas by the same procedural painters, with seeded randomness for stars, waves and skyline windows. Because the two panels run identical code on the same clock, the only pixels that differ are the intended differences — animated water and drifting fog can never create a false one.
- **One job per file.** `game/src/levels.js` holds the crossings and difference circles, `scenes.js` paints the four harbours, `paint-helpers.js` is the shared brush box, `audio.js` synthesises the harbour-bell sounds with WebAudio, and `game.js` owns state, input, markers, hints, the clock and the settlement overlay.
- **Fair clicks.** Each difference has a generous circular target, overlapping targets resolve to the nearest centre, and the remaining counter is deliberately the largest thing on the page.
- **Offline by construction.** Static files only, no build step, no network requests, no libraries. URL parameters such as `?level=2&found=3&hint=1` pose a mid-game state (that is how the screenshots below were taken); opening the page plainly starts a normal game.

## Run it locally

Serve the `game/` folder with any static file server, or use the bundled one (Node 22+):

```sh
node serve.ts
# then open http://localhost:8080
```

To produce the hand-in output (`game/`, `screenshots/` and `dossier.json`) the way the grader does:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Screenshots

Real renders of the game in Chrome, taken from the poses named in each file:

1. `screenshots/1-cover.jpg` — Departure Pier mid-hunt: three differences ringed on both pictures, four still to find.
2. `screenshots/2-open-water-hint.jpg` — Open Water with a hint ring pulsing around the stern flag.
3. `screenshots/3-foggy-channel.jpg` — Foggy Channel, five of nine found.
4. `screenshots/4-arrival-complete.jpg` — the home-harbour settlement after the final crossing.

## License

MIT — see [LICENSE](LICENSE). The ferry, her crew, the harbour cat and every changed detail are original to this entry.
