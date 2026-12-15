# Twin Lanterns — Spot the Difference

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/ty-kepo/spot-the-difference-game/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/ty-kepo/spot-the-difference-game/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

Two pictures hang side by side like twin lanterns — almost the same, but a
few quiet things changed while you weren't looking. A bird slipped away, a
lantern changed colour, the cat's tail curled. **Click each difference on
either picture** and it rings green on both, the counter ticks down, and
the found-pips fill in. Clear all three hand-drawn scenes before the
lantern clock burns down.

## The scenes

1. **Lantern Harbour** — dusk over the water: lighthouse, sailboats, a
   pier cat. 8 differences, 2:30 on the clock.
2. **Garden Market** — fruit and pottery stalls under bunting. 9
   differences, 2:30.
3. **Aurora Village** — a snow cabin under northern lights, snowman
   included. 10 differences, 2:50.

27 differences in all. Every scene is drawn procedurally on canvas — no
image files — and every change is a small story: things vanish, flip,
change colour, or appear where they shouldn't.

## How to play

- **Mouse / touch:** click a difference on either picture. Found ones ring
  green on both pictures with a ✓ badge; the big counter shows how many
  remain.
- **Wrong clicks** shake the frame, break your streak, and cost **5
  seconds**.
- **Streaks** pay bonus points (+25 per chained find, up to +200).
- **H** spends one of 3 hints per scene: a pulsing gold ring circles a
  remaining difference on both pictures (−50 points).
- **P** pause · **R** restart scene · **M** mute. Clearing a scene banks
  a time bonus of 5 points per second left.

Sound is synthesized live with WebAudio — chimes that climb with your
streak, a low buzz for misses, a little fanfare per scene. No audio files.

## Run it

Static files, no build step, no network. Serve `game/` with any static
server:

```sh
node serve.ts        # then open http://localhost:8080
```

`main.ts` hands the entry in: it copies `game/` and `screenshots/` to
`/output` and writes the dossier with the vendored make.fun library.
Screenshot staging: `game/index.html?shot=cover|play|win`.
