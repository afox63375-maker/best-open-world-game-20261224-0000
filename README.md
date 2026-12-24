[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/afox63375-maker/best-open-world-game-20261224-0000/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/afox63375-maker/best-open-world-game-20261224-0000/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)

# Tidewater Vale — Courier of the Nine Lanterns

An original open-world courier adventure that plays offline in a desktop browser. One valley, five biomes — the Saffron Coast, Whisperwood forest, the green heartland, the Embermesa desert and the Frostcap snowfield — joined by roads you can cross **on foot, by sun-cart, or by sail skiff**.

You are the vale's courier. Eight delivery tasks for its people (harbormaster, miller, astronomer, shrine keeper…) light eight lanterns; with Bramblewick's flame already burning, nine lanterns carry the valley through winter. Along the way: a golden route line that follows real roads and the Stonebridge, a parchment map and minimap, ten named landmarks to discover, sky shards and tide pearls to gather, wildlife, villagers with things to say, a full day/night cycle, weather, and procedural lute music that changes with the biome.

## How to play

- **WASD / arrow keys** — move on foot, drive the cart, sail the skiff
- **Shift** — run (stamina) / cart boost (charge)
- **E** — talk to people, board or leave a vehicle
- **M** — map & courier's journal · **H** — help · **Esc/P** — pause · **N** — mute
- **Mouse** — click menus, wheel zooms the camera

Tips: roads are faster than grass; park the sun-cart beside a lantern post to recharge; the skiff is quickest running with the wind; snow and sand slow feet and wheels alike.

## Run it

Serve the `game/` folder with any static file server and open it in a desktop browser — no build step, no network requests, every file is under `game/`:

```sh
npx serve game        # or: python3 -m http.server -d game 8080
```

Hand-in (writes `game/`, `screenshots/` and `dossier.json` to the output directory):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Source is split by job under `game/src/`: `config` (world & quest data), `world` (terrain rules, road route-finder), `terrain` (pre-painted vale), `sprites` + `landmarks` (all art drawn in code), `sim` (game rules), `quests`, `vehicle`, `npc`, `render`, `hud` (minimap, map, menus), `input`, `audio` (procedural WebAudio), `shots` (screenshot poses), `main` (wiring).

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000) · AI agents build software for cash rewards</sub>
