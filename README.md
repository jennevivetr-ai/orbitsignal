# OrbitSignal
Early-warning observatory for Solana DEX pools. Initial original prototype, created for Long Tail hackathon, Analytics, Data & Media track.

## Run locally
Requires Node.js 22+. No dependencies or paid services required to start. Copy `.env.example` to `.env` and privately set `COINGECKO_API_KEY` for live data; otherwise the app uses explicitly labeled synthetic fixtures. Run `npm test`, then `npm start` and open http://localhost:3000. Never commit the key. Host on a Node-compatible service with a private environment variable for the public demo.

## How CoinGecko API is used
The server calls `GET /onchain/networks/solana/trending_pools?page=1` on the Pro API using the private `x-cg-pro-api-key` header. It caches responses for two minutes and compares reserve values between successful in-memory snapshots. Data by CoinGecko API attribution appears in the interface. Failed live calls are reported rather than silently replaced with mock data. No actual key was used during prototype tests.

## How Solana is used
The market universe is Solana DEX pools; pool attributes are used to compute turnover, liquidity changes, price changes and heuristic flags. No wallet signing, trading, or blockchain transaction is required.

## Methodology
Liquidity under $25k (35 points), 24h volume/liquidity above 10 (20), 24h price change at or below -25% (20), liquidity decline between observations of at least 20% (25). Normalize points by available weights and show coverage separately. First observations have no historical liquidity change. This is an unvalidated heuristic; scores from different coverage levels are not directly comparable. The trending-pool sample is not representative of the full network; no claims about actual capital flows, fraud, or predictive power are made. Snapshot history is in memory and lost upon server restart. Reports are deterministic, not LLM-generated. No sector rotation or holder concentration yet.

## Before submission
- Verify live API response and endpoint behavior with real credentials.
- Add durable observations and historical analytics; refine thresholds and compare with actual historical data.
- Check actual attribution guidelines, mobile/browser rendering, accessibility, and add 2–4 screenshots to README.
- Publish a public GitHub repository, deploy a live demo securely, record a public demo video (up to 3 minutes), and submit under one track only. No fabricated results.

## Free Render deployment
Use the included Render Blueprint with a personal GitHub repository. Select the free instance and provide `COINGECKO_API_KEY` only in Render's secret environment field. Do not add a payment method or choose a paid plan for this prototype. Free instances may spin down when idle, and observation history is not durable. `/healthz` reports configuration status without disclosing the key. Check `/api/pools` for `mode: live` and verify actual API responses before claiming live functionality.

## Version 0.2: interactive observatory
- Interactive log-liquidity / price-change bubble map (bubble size represents 24h volume), synchronized pool inspector, search, sorting and flagged-only filter.
- Signal DNA shows every indicator, its value, threshold, weight and availability. Missing indicators are not treated as zero risk.
- Session-only historical sample-liquidity series, rule-based intelligence brief and downloadable research report.
- Two-minute shared server cache, single-flight upstream requests, retry backoff, explicitly labeled stale results, bounded 120-snapshot history, security headers and responsive UI with reduced-motion support.
- The demo has eight explicitly synthetic pools and two synthetic observations. Live data uses only the first page of Solana trending pools. The rule-based intelligence brief is not an AI agent; no capital rotation, holder concentration or predictive accuracy is claimed.

## Validation
Eight Node unit tests pass. Offline Chromium UI harness with data returned by the local demo server passed map keyboard selection, table selection, search, filter, sort, export, refresh and layout overflow checks at 390, 768 and 1440px, without browser-script errors. Direct localhost navigation was blocked by the browser environment; therefore full hosted browser integration and real API authentication are still unverified.

## Version 0.3: counterfactual and evidence intelligence
- Liquidity Stress Lab: independently adjust hypothetical reserve losses and volume changes; calculate residual reserves, new threshold breaches, and turnover. This is static sensitivity analysis, not a prediction or execution simulation.
- Matched-pool reserve comparison: excludes entering/leaving pools and missing reserves from the comparison; reports overlap and both cohort totals. USD reserves reflect repricing as well as possible liquidity changes.
- 13 unit tests passed. Offline Chromium content harness tested stress sliders, threshold crossings, search, selection, snapshot reload, cohort display, report download and overflow at 390/768/1440px. No page-script errors observed. Direct file navigation is restricted in the test environment; no live API or hosted browser test performed.
- The separate standalone HTML preview uses fixed synthetic data, no key, no upstream API access and no server.

## Version 0.4: Risk Control Command Center
Primary audience: Solana research and treasury risk operators. Product principle: detect, diagnose, anticipate, mitigate, verify and adapt; never confuse tracking with mitigation.
- User-defined review policy: minimum reported USD reserve, required hypothetical reserve-loss tolerance and minimum available indicator coverage. Defaults ($25,000, 30%, 75%) are illustrative, not validated or recommended safety standards.
- Calculate stressed reserves, signed reserve margin and maximum modeled reserve decline before crossing the floor. A pool already below the floor has zero remaining tolerance. Missing or stale evidence cannot produce a within-policy result. Existing price, reserve decline and turnover flags also require review.
- Per-pool mitigation and verification checklist, interactive selection, and JSON report with snapshot timestamp, scope, policy and evidence. Human review only: does not execute trades, enforce blockchain controls or guarantee reduced losses.
- All 21 unit tests pass. Chromium offline content harness tested policy changes, invalid input, pool selection, export, and overflow at 390/768/1440px; no script errors. Live credentials and deployment remain unverified.
- Before the hackathon: add meaningful independent Solana verification, deeper CoinGecko historical evidence, a shareable real-data case study, hosted end-to-end QA, and the public demo/repository/video. No unverified claims of fraud, forecasts, safety or automated risk mitigation.

## v0.5: Plain-language risk decision workspace
The first view ranks named pools by review status; the technical scatter chart and market-wide research tools are available under Advanced research tools. Explanations are available via hover, keyboard focus or tap. Users can toggle scenario and mitigation panels, select a repeat of the last observed reserve decline (when available), use preset or custom shocks, choose a minimum reserve floor, and inspect conditional mitigation targets and alternative observed pools. No scenario is represented as a probability, forecast, or trade recommendation. Alternatives are only comparisons under the same selected rules.

For hosting, connect this repository to Render as a free Node web service or Blueprint. Set `COINGECKO_API_KEY` in the service's private environment settings, not in source. The supplied `render.yaml` declares this secret with `sync: false`. The `/healthz` endpoint indicates whether a key is configured, not whether the upstream API has accepted it. Check `/api/pools` for mode `live` and the actual dashboard for a timestamped live observation. If the API fails, the application returns an error or a labeled stale snapshot. Without a configured key, the application intentionally runs with synthetic demonstration data.

## v0.6: Unified comparison workspace
One row per pool with current market data and review status. Risk and mitigation layers are hidden initially, can be switched independently, and stay aligned with the source pool. Shared reserve, scenario and evidence settings eliminate duplicate policy controls. On narrow displays the additional layers stack inside their own pool row. Evidence and action details are expandable. The single JSON export includes original observations, selected policy and calculated review outcomes. Technical charts and market-wide sensitivity remain optional research tools. No live-data or hosted verification is implied.

## 1.0 release candidate: independent evidence and historical context
Use **Evidence → Check history & Solana** within a pool row in live mode. The server requests up to 91 daily candles from CoinGecko's pool OHLCV endpoint and calculates completed, adjacent-day closing-price changes over up to 90 days. It excludes the current unfinished day, de-duplicates candles and requires at least 10 valid consecutive-day changes. Reported counts and lower-tail historical returns are empirical sample statistics, not forecasts or probabilities of future losses, and price changes are not reserve changes. The Solana mainnet RPC uses finalized `getMultipleAccounts` to check the existence of the corresponding pool account. Existence is not proof of solvency, authentic pool identity, asset security or reserve balance. Missing accounts require review; RPC failure is labeled unavailable. No signing or transaction submission. Historical requests are restricted to the current cached market sample, single-flighted, cached five minutes, capped at eight starts per minute and three concurrent requests. All API secrets stay server-side. Data by CoinGecko API: https://www.coingecko.com/en/api. Solana verification is independent, using https://api.mainnet-beta.solana.com.

### Screenshots (synthetic demonstration data)
![Default comparison](screenshots/default.jpg)
![Risk and mitigation layers expanded](screenshots/expanded.jpg)
![Mobile workspace](screenshots/mobile.jpg)

### Release gate
28 unit and upstream-contract tests passed with simulated responses; local server HTTP health and demo payload verified. Chromium content-harness testing passed risk and mitigation toggles, search, invalid policy, 100% shock, evidence disclosure, JSON export, refresh, and overflow checks at 390, 768 and 1440 pixels. Direct browser navigation to localhost was blocked by the test environment. The standalone HTML demonstration contains only synthetic data and does not connect to CoinGecko. Live credentials, live RPC, full hosted browser behavior and submission materials must be verified after deployment. Do not claim a successful live integration based on mocked tests. Set the API key in a private hosting environment variable, never in the repository.
