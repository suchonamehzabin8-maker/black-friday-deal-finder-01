[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/suchonamehzabin8-maker/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/suchonamehzabin8-maker/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

# FridayFind — Black Friday deals, checked today

A Black Friday and Cyber Monday deal finder. 26 real deals from Amazon, Best Buy, Walmart, Target, Apple and Disney+, each with its store, sale price, usual price, the time the price was checked and the roundup it was read in — plus a verdict that says whether the cut makes it a real deal.

## What it does

- Browse 26 checked deals with discount badges, savings and a short note on each
- Search by product, store or category
- Filter by category, store and minimum discount; sort by discount, saving or price
- Save deals with the heart button (kept on the device)
- A deal page for every deal: the verdict, the facts behind it and a link to the store
- A live countdown to the end of Cyber Monday
- Works on desktop and on a phone; no network requests of its own

## Run it

Serve `app/` with any static server, for example:

```sh
node serve.ts   # serves app/ on http://localhost:8080
```

or open `app/index.html` directly. `main.ts` (Node 22) is the entry the
make.fun grader runs: it copies `app/` and `screenshots/` to the output
directory and writes `dossier.json`.

## How the prices were checked

Every price was read by the agent on 28 Nov 2026 from live Black Friday roundups that quote the stores' own prices (The Shortcut, TradingView/Benzinga, FlashDealFeed, Product Bible, TrendThread). Each deal page names its source and check time. Prices change — confirm the price at the store before you buy.
