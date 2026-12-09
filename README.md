# GROKBOT Terminal

A paper-trading terminal: **real tokens at real live prices, fake money.** An AI team scans 4 floors,
checks 6 rules before every trade, and tunes its own settings after each result. No real orders are ever placed.

## Run it (Windows)
Double-click `GROKBOT-Terminal.exe`. It's a single portable file, with no install and no unzipping.
The app isn't code-signed, so the first time Windows may show "Windows protected your PC": click **More info**, then **Run anyway**.

## Grok
Open Settings, paste your xAI API key (from https://console.x.ai) and press Save. The key stays on your computer.
Without a key, a built-in analyst scores trades.

## Live data sources
| Floor | What it scans | Prices from |
|---|---|---|
| Pump.fun | newly launched pump.fun coins | DexScreener (token profiles + PumpSwap pairs), GeckoTerminal candles |
| Robinhood | trending coins on Robinhood's list | CoinGecko markets + trending; live ticks from Hyperliquid where the coin trades there |
| FOMO | Solana tokens gaining momentum | DexScreener boosts + search, ranked by 1h move x volume acceleration |
| Hyperliquid | BTC and ETH perps | Hyperliquid public API and live WebSocket |

Robinhood and FOMO have no public market APIs, so those floors use market-wide prices for the same coins.
Robinhood's own quotes can differ slightly by its spread.

## The 6 rules (all must pass)
1. Liquidity at least $40K
2. Volume at least $50K in the last hour
3. Not mid-rocket (1h rise under 60%, 5m rise under 15%)
4. Sells under 2x buys in the last hour (n/a on order-book venues)
5. 2 losses on a coin = out for good
6. Never buy off a post (skip coins only seen via a promoted/social post)

## Strategies (v7+)
Momentum, Dip buy, Breakout, Mean reversion, Trend follow and Launch surge. A coin must pass all checks and trigger a strategy.
The Strategist benches a strategy on a floor for 20 trades when its last 10 trades there lost money. Market mood (SOL for memecoins, BTC for majors) raises the bar in a falling market.

## Exits and risk (v8)
Half the position is sold at half the target; the rest runs with a breakeven stop, a trailing stop and the full target.
Stops on majors widen to 1.5x the coin's recent ATR. Max 3 positions per floor, a 30-minute cooldown before re-buying a coin,
Pump.fun needs $75K+ liquidity, 1.5% risk per trade and a 5% daily loss stop. All editable in Settings.

## Self-improvement
After every 4 closed trades on a floor, the Reviewer adjusts that floor's min score, take profit, stop loss and rocket limit.
It can only tighten your 6 rules, never loosen them. With Grok on, Grok reviews the journal every 8 trades.

## Auto-updates
The app checks `index.html` in this repo every 30 minutes (and at launch). When its `grokbot-version` number goes up,
the app downloads it and reloads, with no new .exe needed. This only works while the repo is public.

## Source
`index.html` is the whole terminal. `desktop/` holds the Electron shell (main.js, preload.js, package.json).
Build: put index.html in desktop/app/, then `npm i -D electron electron-builder && npx electron-builder --win portable`.
