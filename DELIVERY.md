# Aetheris — release and submission checklist

**Track:** Long Tail — Analytics, Data & Media. Deadline 15 December 2026 23:59 UTC (16 December, 07:59 PHT).

## Deploy and verify (no paid plan)
1. Publish all source files, including `.env.example`, README, tests and screenshots, in the public personal `jennevivetr-ai/orbitsignal` repository. Never upload `.env` or API credentials.
2. In Render, create a free Web Service or Blueprint from the repository; use Node 22 or later, build `npm test`, start `npm start`, health `/healthz`. Add `COINGECKO_API_KEY` privately in Environment. Check the free plan before confirming. If a paid plan or payment method is required, stop.
3. Open the public HTTPS URL. Verify `/healthz` returns configured:true, then `/api/pools` returns mode:live and a recent timestamp. Confirm real named Solana pools; the status must not say DEMO or STALE.
4. Toggle Show risks and Show mitigation, change reserve threshold and scenario, verify arithmetic against observed values. Check a pool's Evidence → Check history & Solana. Verify historical data and finalized account slot independently; if missing, confirm the UI states that correctly. Confirm exported JSON includes attribution, observations, scenario, controls and any checked evidence.
5. Test public URL in incognito Chrome, mobile and a second browser. Recheck live status immediately before recording. Verify no API key in browser network requests, response bodies, source or git history. Do not claim unavailable evidence is verified.
6. Record the real working application using the following script. Upload to YouTube unlisted, Loom or X, check access from an incognito session. Submit live URL, public repository and demo URL through Superteam Earn. Do not submit a synthetic-only project as a live entry.

## Three-minute demo script (target 2:40)
0:00–0:20 — Show actual live source indicator and snapshot timestamp. “Market trackers tell us what moved. Aetheris helps Solana researchers identify which pool conditions need review, why, and what reserve conditions would satisfy their controls.”
0:20–0:55 — Filter Needs attention. Pick a real observed pool. Explain its current reserve depth, 24-hour volume and price movement using tooltips. Show only verified values.
0:55–1:25 — Reveal Risks in the same row. Set a hypothetical reserve decline. Explain the modeled remaining reserves and signed margin. No forecast or guarantee.
1:25–1:55 — Reveal Mitigation beside the risk. Explain the reserve condition, shortfall or residual headroom, then read the inline actions and verification conditions. Change the minimum requirement to show how the decision responds.
1:55–2:20 — Open Evidence; run the historical and Solana checks. Show actual completed daily-return sample and finalized account slot if available. Distinguish price history from reserve changes, account existence from safety.
2:20–2:40 — Export the review. Hide both layers to return to the compact market view. Show the mobile layout. End on the product promise: “One workspace. Transparent evidence. Calculated controls.”

## Submission description (use only after live verification)
Aetheris is a decision-intelligence workspace for Solana DEX researchers and risk operators. Instead of showing isolated risk scores, it brings current market data, conditional stress outcomes, control requirements and verification steps into the same row. CoinGecko pool data and historical candles supply traceable evidence, while read-only Solana RPC checks independently confirm whether observed pool accounts exist. The user controls the complexity through optional risk and mitigation layers. Every calculation is explainable, and unknown information is labeled rather than fabricated. The tool does not trade, enforce on-chain controls, predict returns or guarantee safety.
