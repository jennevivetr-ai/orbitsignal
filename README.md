# Aetheris
Solana decision intelligence: detect risk, calculate conditional outcomes, compare controls, verify evidence. Created for the CoinGecko Long Tail Analytics, Data & Media hackathon.

## Run locally
Node.js 22+; no third-party runtime dependencies. Copy `.env.example` to `.env` and privately set `COINGECKO_API_KEY`. Run `npm test` and `npm start`, then open http://localhost:3000. Without a key, the server reports that live data is not configured; it never substitutes synthetic pools. Never commit credentials. Tests use controlled fixtures only.

## Product
- Workspace: prioritized pool rows, clickable summary filters, search/sort/pagination, optional inline risk and mitigation layers, direct pool evidence and source links, JSON review export.
- Market map (`/map`): log reserve axis, optional signed-log compressed 24h price change axis (signed log of 1 + absolute change / 10), exact values in labels/tooltips; zoom to 400%, filter by status and score, individually hide/restore and inspect pools. Bubble size scales with reported volume within the visible sample.
- Research (`/research`): session observations, matched-pool comparisons and a deterministic intelligence brief.
- Stress lab (`/stress`): configurable reserve floor, conditional reserve and volume shocks, affected-first filter, search and pagination.
- Browser-local snapshot time, on-demand provenance, live review distribution, responsive navigation and reduced-motion support.

## CoinGecko and Solana
The backend calls CoinGecko Pro `/onchain/networks/solana/trending_pools?page=1` with the private `x-cg-pro-api-key` header. A shared two-minute cache, single-flight and retry backoff limit requests. Live market sample is only the first page of trending Solana DEX pools, not the entire market. On failure, the most recent successful snapshot is marked stale, or an explicit error is returned. Pool-specific market links open GeckoTerminal; independent account links open Solana Explorer. External pages may show newer values than the snapshot.

In each pool's Evidence panel, **Check history & Solana** requests up to 91 daily OHLCV candles and checks the pool account via finalized Solana mainnet RPC. Historical statistics use completed adjacent-day closes, excluding the current day; at least ten valid returns are required. Account existence is not proof of asset safety, reserve accuracy, or identity. Evidence checks are restricted to the last market sample, cached five minutes, capped at eight starts per minute and three concurrent requests.

## Calculations and controls
Fixed baseline score weights: reserves below $25k (35), 24h turnover above 10× (20), price decline at least 25% (20), observed reserve decline at least 20% (25). Normalize flagged weights over available indicator weights. Coverage is availability, not statistical confidence. The workspace's adjustable policy is separate from this fixed score; its defaults ($25k reserve floor, 30% reserve shock, 75% coverage) are illustrative review settings, not validated safe limits. The stress target is `floor / (1 - shock/100)` for shocks below 100%; no finite target exists at 100%. The controls recommend evidence and human review conditions, not automatic transactions or guarantees. Positive returns do not establish safety. Scenario values are conditional arithmetic, not predictions, probabilities, or real market observations. Matched-pool USD reserve changes can reflect repricing. Session snapshots are temporary, and pool totals can overlap.

## Deployment and testing
The existing Render Blueprint uses the free plan, `npm test` as its build gate, `npm start`, `/healthz`, and a private environment variable. Free instances can sleep. `/healthz` checks server configuration; `/api/pools` must return `mode: live` to confirm authentication. No wallet signing, paid service, or client-side API key is required. The original repository/service identifiers remain unchanged to preserve deployment continuity; the visible product identity is Aetheris.

Validation: Node calculation/API-contract tests and Chromium content-harness tests with mocked responses. Local HTTP routes and missing-key failure checked. Live hosted behavior, production API calls and actual Solana responses must be independently verified after the update. Browser fixtures are not deployed market data. See DELIVERY.md for submission guidance.

Data by [CoinGecko API](https://www.coingecko.com/en/api).
