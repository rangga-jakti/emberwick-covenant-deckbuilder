# EMBERWICK: burn your own cards to overheat, every attack +3 while the candle bites back 2 HP. 20 cards (40 forms), pick 1 of 3 from a 17-card pool (680 trios), 7 enemies, 23 intents, 6 relics, 12 rooms + boss.

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/rangga-jakti/emberwick-covenant-deckbuilder/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/rangga-jakti/emberwick-covenant-deckbuilder/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

An original roguelike deckbuilder. You are the candle keeper of a violet
reliquary, and the covenant is simple: the one candle must never go out.
Climb a branching map of 12 rooms (battles, elites, rests, a wax merchant)
to the Unlit Saint, building your deck one reward at a time.

The signature verb is **KINDLE**: instead of playing a card, burn it.
Kindling deals the card's Burn value to the enemy and raises your Heat.
At Heat 6 you are **OVERHEATED**: every attack hits +3, the screen edge
and your card borders crack with fire, and the candle bites you for 2 HP
at each turn end. Some cards are born to be burned (Tinder Bundle,
Kindlebrand), some only pay off while overheated (Little Pyre, Covenant
Inferno), so your hand is always a choice between playing and feeding
the flame.

No libraries, no network, no external assets: hand-written JavaScript,
canvas rendering, and synthesized WebAudio sounds.

## How to play

```
node serve.ts
```

Then open http://localhost:8080. `?shot=cover|map|reward|boss` stages
the deterministic screenshot scenes used for the entry screenshots.

## Controls

| Input | Action |
| --- | --- |
| Click a card, or 1-9 | Play it |
| K, then click a card | Kindle it: Burn damage and +1 Heat |
| E, or END TURN | End turn, enemy intent resolves |
| Click a glowing room | Travel the map |
| R | New run after victory or defeat |

## The run

- **20 cards (40 forms)** across starter, common, uncommon and rare,
  every one with a Kindle Burn value printed on its face, and a `+`
  upgrade from rests. Rewards pick 1 of 3 from a 17-card pool, so
  680 different reward trios can be offered.
- **7 enemies, 23 intents**: a huge ATTACK / BLOCK / STRENGTH bubble
  over each silhouette tells you exactly what is coming.
- **12 rooms plus the boss**: 4 tiers of 3 branching rooms, then the
  Unlit Saint with a halo of unlit candles.
- **6 relics** from elites and the shop, gold, healing, card rewards,
  and a deck that visibly grows.
- **Readable in half a second**: bone-white card text on violet, ember
  orange for everything interactive, the Heat gauge is a candle whose
  wax level and flame are the number. Overheating burns the screen
  edge and cracks every card border, so the risk state is visible
  before you read a single digit.
- **A complete run in about ten minutes**: title, map, battles with
  intents, card rewards, rest upgrades, a shop, elites with relics,
  the boss, and victory or defeat stats, all with synthesized sound.

## Layout

- `game/` static game: `index.html`, `style.css`, and `src/` modules
  (`data` content tables, `engine` rules, `render` canvas drawing,
  `audio` synth, `shots` screenshot scenes, `main` input and loop).
- `main.ts` hands the entry in: copies `game/` and `screenshots/` to
  the output and writes `dossier.json` with `vendor/makefun-game.ts`.
- `screenshots/` four real browser renders of the game itself.
- `playtest.js` drives a greedy bot through 60 full runs headlessly
  (`node playtest.js`): every run terminates, the bot wins about half.

## License

MIT, see `LICENSE`.
