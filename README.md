# EMBERFALL — Ashes of the Ninth Bell

[![make.fun bounty](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/picusoi466-bit/deckbuilder-game/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/picusoi466-bit/deckbuilder-game/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

A roguelike deckbuilder. The tower-city burns, and you are its last
bell-ringer. Climb seven floors of ash and choir-husks, draft a deck of
tolls and embers, read enemy intents, and silence the Warden of the
Ninth Bell.

## How to play

- **Begin the Climb**, then pick a glowing room on the branching map:
  battles, elites (relic rewards), rests (heal or forge), shops, events,
  and the boss at the top.
- In battle you draw 5 cards a turn and spend **3 Energy** to play them.
  Click a card (or press **1–5**); targeted attacks then ask you to click
  an enemy. **E** or **Space** ends your turn.
- Icons above enemies show their **intent** — attack damage, block, buffs,
  curses, burn. Block expires at the start of your turn, so time your Wards.
- Statuses matter: **Vulnerable** (+50% damage taken), **Weak** (−25%
  damage dealt), **Burn** (damage each turn), **Strength** (harder hits).
- Win fights to draft 1 of 3 cards (common / uncommon / rare), earn gold,
  buy relics and potions, and build combos — Vulnerable into Judgment Toll,
  Block into Resonant Toll, draw into Cascade of Tolls.
- Runs are seeded: add `?seed=yourword` to the URL to replay or share a
  tower. Death is permanent; the next bell-ringer starts fresh.

## Run it

Static site, no build step, no network, no external assets:

```sh
node serve.ts 8080   # then open http://localhost:8080/
```

Screenshot states for the dossier live behind `?shot=cover|battle|map|reward`
(see `shots.json`).

## Source layout

- `game/src/cards.js` — 24 cards, rarities, potions, draft rolls
- `game/src/enemies.js` — 8 enemies + elite + boss, intent cycles
- `game/src/relics.js` — 8 relics with real hooks
- `game/src/state.js` — run state and branching map generation
- `game/src/battle.js` — combat engine: turns, statuses, intents
- `game/src/render-battle.js` / `render-map.js` / `render-screens.js` — UI
- `game/src/rng.js` — seeded RNG · `game/src/audio.js` — synthesized bleeps
- `main.ts` — copies `game/` + `screenshots/` out and writes the dossier
