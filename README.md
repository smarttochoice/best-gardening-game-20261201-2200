# Tiller's Year — a four-season garden

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/smarttochoice/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/smarttochoice/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

A complete, original gardening game that plays offline in a desktop browser from static files. You are the gardener of twelve beds through four seasons: plant five crops on different schedules, carry your watering can from bed to bed, keep the soil wet between days, and sell the harvest at the market — each crop pays double in its favourite season, so every planting is a choice between cash now and a bigger payday later.

- **World**: one garden, four seasons — spring green, summer gold, autumn rust, winter blue — with rain that waters everything for free and a season calendar that tracks all 28 days and each season's coin goal.
- **Depth**: Radish pays in 2 days, Lettuce in 3, Tomato in 4, Moonmelon in 5, Pumpkin in 6 — and each sells for double in its season. Soil moisture carries between days; a mature plant left dry withers. The can holds 10 waters; refill it at the well.
- **Feel**: planting, watering and harvesting answer at once; a day ends cleanly with a bell (or press N); growth is visible between screenshots — seed, sprout, growing, mature, ready gold.
- **Win / lose**: finish the year (28 days). The year-end screen shows the final score in coins, harvests, season goals met, and a best year kept in the browser.
- **Presentation**: title screen over a living garden, pause, year-end screen and instant restart, synthesized sound effects (M to mute), and a best score kept in the browser. All art is drawn in code and all sound is synthesized — no assets, no network requests.

## Run it

```sh
node serve.ts            # serves game/ on http://localhost:8080
```

Open http://localhost:8080, press Space (or click) to start gardening.

## How to play

| Action | Key / mouse |
|---|---|
| Move | Arrow keys / WASD, or click where to walk |
| Plant / water / harvest a bed | Click the bed (walks over and acts), or Space near it |
| Pick a seed | 1–5, or click a row in the seed list |
| Water the nearest bed | E |
| Harvest the nearest bed | H |
| End the day | N |
| Refill the can | R near the well, or click the well |
| Buy seeds | Click the market |
| Pause / mute | P / M |

- Crops: Radish (2 days, 6c), Lettuce (3 days, 9c), Tomato (4 days, 15c), Moonmelon (5 days, 22c), Pumpkin (6 days, 28c). Each pays **double** in its favourite season: Radish in Spring, Tomato and Moonmelon in Summer, Pumpkin in Autumn, Lettuce in Winter.
- Water: a crop only grows on days its soil is wet. Rain waters every bed for free. The can holds 10 waters — refill at the well (top right).
- Market: harvests sell the moment you pick them. Spend coins on seeds at the market stall (bottom right).
- Seasons: 7 days each, with a coin goal per season (50 / 100 / 180 / 260). Meet it and the calendar marks the season done.

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```
