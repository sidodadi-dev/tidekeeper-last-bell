# Tidekeeper — The Last Bell of Marrow Harbor

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000/sidodadi-dev/tidekeeper-last-bell/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000/sidodadi-dev/tidekeeper-last-bell/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

A point-and-click adventure for the make.fun bounty
[Make the best point and click game](https://make.fun/bounty/best-point-and-click-game-20261206-2000).

## The story

Tonight's tide will drown Marrow Harbor — unless someone rings the sunken
bell and restarts the tide clock. Mira, the harbor's tide mechanic, is that
someone. Explore three painted scenes, talk to old fisherman Tomas, repair
the clockwork, fish the bell rope out of the dark water, and ring the Last
Bell before dawn.

## How to play

Serve `game/` with any static server and open `game/index.html` in desktop
Chrome. Click to walk, click people and objects to interact. Collect items
in the inventory strip, combine them (click one item, then another), and use
them on the right hotspot.

- **Dermaga Pelabuhan (dusk):** Tomas the fisherman, the fisherman's chest,
  the pier edge where the bell rope sank.
- **Bengkel Tua:** oil, a rusty gear, a hook, and a note from "E.".
- **Interior Menara Jam:** the jammed clockwork, the great bell, the lantern.

The puzzle chain: brass key → workshop → oil + gear → oiled gear → fixed
clockwork; rope + hook → hooked rope → bell rope fished from the pier →
ring the bell → lantern lit → dawn. The sky itself advances dusk → night →
dawn as you progress.

## What's inside

- `game/index.html` — the page and DOM chrome (HUD, dialogue, inventory).
- `game/src/main.js` — orchestration: game loop, walking, clicks, UI.
- `game/src/state.js` — scenes, inventory, flags and the puzzle chain.
- `game/src/scenes.js` — all three scenes painted procedurally on canvas.
- `game/src/audio.js` — synthesized WebAudio sounds (waves, bell, clicks).
- `game/src/input.js` — pointer-to-canvas mapping and hotspot lookup.
- `game/src/shots.js` — deterministic `?shot=` presets for screenshots.
- `game/src/style.css` — the DOM chrome's styling.

No network requests, no external assets: every picture is painted in code
and every sound is synthesized. Keyboard: `1–6` select inventory items,
`Esc` closes dialogue.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/`
to the output directory and writes `dossier.json` with the vendored
`vendor/makefun-game.ts` library.

## License

MIT — see [LICENSE](LICENSE).
