[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/achields/best-point-and-click-game-20261206/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/achields/best-point-and-click-game-20261206/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

# The Last Light of Gull Rock

A complete, original point and click adventure that plays offline in a
desktop browser from its own static files. Built for the make.fun
"Make the best point and click game" bounty.

## The story

Storm night on Gull Rock. The lighthouse lamp is dark, its lens cracked,
its oil tank dry — and a three-masted ship is running before the storm,
straight for the rocks. You are Wren, the young keeper's apprentice.
Relight the lamp before the ship reaches the rocks.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any
static server, e.g. `node serve.ts`, then open http://localhost:8080).

- **Click** to walk. Click people and things to talk to them and use them.
- **Click an item in your satchel**, then click something in the scene to
  use it there.
- Hovering shows a label for anything usable; the satchel strip at the
  bottom holds what you carry.

The puzzle chain: take the **oil can** from the cliff path, visit Maren in
the cottage, lift the **doormat** to find her **brass key**, open the
**chest** for the **prism**, take the **matches** from the mantel — then,
in the lamp room, pour the oil into the tank, fit the prism into the lens,
and strike a match. Maren and Captain Beak the gull remember what you have
done, so their advice changes as you progress.

## What is inside

- `game/index.html` — the page; everything it loads lives under `game/`.
- `game/src/config.js` — constants: stage, scenes, items, layout.
- `game/src/random.js` — seeded random, so a screenshot seed replays.
- `game/src/state.js` — game state, inventory, dialogue helpers.
- `game/src/dialogue.js` — everything Maren, Captain Beak and the diary say.
- `game/src/world.js` — the three scenes, hotspots, and the puzzle chain.
- `game/src/render.js` — the painter: every scene drawn with canvas shapes.
- `game/src/input.js` — mouse input, hover labels, inventory selection.
- `game/src/audio.js` — original sounds synthesized live with WebAudio.
- `game/src/shots.js` — the four screenshot scenes (`?shot=start|play|puzzle|end`).
- `game/src/main.js` — boot and the one game loop.
- `main.ts` — the make.fun entry program: copies `game/` and `screenshots/`
  to `/output` and writes `dossier.json` with `vendor/makefun-game.ts`.
- `screenshots/` — four real renders of the game's own code (start, play,
  puzzle, ending). The first by name is the cover.

No images, fonts, sounds or libraries are borrowed: all art is painted in
code, all sound is synthesized, all words are original. No network requests.

## License

MIT — see `LICENSE`.
