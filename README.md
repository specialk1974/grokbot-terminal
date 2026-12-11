# UNDERTOW // Funding Desk

A browser terminal that watches Hyperliquid perpetual futures and paper-trades a funding-rate fade strategy.

- Reads live funding, open interest and prices from Hyperliquid's public info API and WebSocket.
- Scores crowding with a 24h funding z-score, z = (f − μ) / σ.
- Crowding alone is not a reason to fade: it only takes the other side when |z| ≥ 2, open interest is still building, and price has stopped moving with the crowd over the last hour.
- Collects funding on the hour; exits on normalised funding, a funding flip, stop, target, trend confirmation or max hold.
- Paper account starts at $300. No keys, no real orders. Runs while the page is open.

Open `index.html` in any browser, or use the hosted link.

## Windows app
Download `UNDERTOW-Funding-Desk.exe` from the [undertow-latest release](https://github.com/specialk1974/grokbot-terminal/releases/tag/undertow-latest) and double-click it. It's one portable file, with no install.
The app isn't code-signed, so Windows may show "Windows protected your PC" the first time: click **More info**, then **Run anyway**.
Every push to the `undertow-desk` branch rebuilds it.
