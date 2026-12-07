# SolPulse — Solana Narrative Rotation, Network-vs-Market Intelligence & Live Media Studio

Built for the **Solana × CoinGecko « Long Tail » Hackathon — Analytics, Data & Media Track**.

> **Insight over raw tables:** SolPulse correlates live **Solana Mainnet RPC telemetry** (TPS, non-vote TPS, Epoch progress, circulating SOL ratio) with **CoinGecko Solana ecosystem market flows** to surface which narratives are actually attracting capital — then turns that intelligence into **live auto-updating SVG embeds** for newsletters/blogs and **1-click daily X threads**.

Every screen, API payload, SVG embed, and generated brief displays **Data by Coingecko API**.

## Live Demo & Endpoints

- **Dashboard & Media Studio:** `https://solpulse-analytics-longtail.boxxon.workers.dev`
- **Live Pulse JSON:** `GET /api/pulse`
- **Daily Market Brief & 5-Post X Thread:** `GET /api/brief` (or `GET /api/brief?format=markdown`)
- **Embeddable Narrative Rotation SVG (always live):** `GET /api/embed/pulse.svg`
- **Embeddable Token 7d Sparkline Card SVG:** `GET /api/embed/token.svg?symbol=JUP`
- **Health Check:** `GET /health`

## Screenshots

![SolPulse Live Solana Narrative Rotation & Mainnet RPC Telemetry Dashboard](docs/screenshots/solpulse-dashboard.png)

![SolPulse Live Auto-Updating SVG Media Studio & 5-Post X Thread Generator](docs/screenshots/solpulse-embeds-and-brief.png)

## How CoinGecko API Is Used

- **Solana Ecosystem Markets & 7d Sparklines (`/coins/markets?vs_currency=usd&ids=...&sparkline=true&price_change_percentage=24h`):** Pulls live USD prices, 24h returns, 24h trading volumes, market caps, and 7-day sparklines across 12 flagship Solana assets organized into 5 narrative sectors (**Solana DeFi**, **Liquid Staking (LST)**, **Solana Memes**, **DePIN & Infra**, and **Stablecoins & RWA**) plus the **SOL** benchmark.
- **Sector Rotation & Regime Classification:** Computes capital turnover velocity (`24h Volume / Market Cap`), volume share across narratives, and a composite momentum score to classify the market into `ORGANIC_EXPANSION`, `SPECULATIVE_SURGE`, `QUIET_ACCUMULATION`, or `RISK_OFF_CONTRACTION`.
- **Pro, Demo & Zero-502 Edge Resilience:** Automatically uses `x-cg-pro-api-key` (`COINGECKO_API_KEY`) or `x-cg-demo-api-key` (`COINGECKO_DEMO_API_KEY`) when attached via Wrangler secrets, shields quotas with Cloudflare `caches.default` TTL caching, and falls back seamlessly to Raydium v3 + Kraken if unauthenticated shared-IP requests are rate-limited.

## How Solana Is Used

- **Live Solana Mainnet RPC Telemetry (`src/solana.ts`):** Queries `getEpochInfo`, `getRecentPerformanceSamples`, and `getSupply` directly on Solana Mainnet (`https://api.mainnet-beta.solana.com`) to compute real-time total TPS, non-vote user TPS, epoch completion percentage, and circulating SOL supply ratio.
- **Network-vs-Market Correlation:** Combines live Mainnet throughput with CoinGecko market breadth to distinguish organic on-chain expansion from purely speculative memecoin churn.

## Embed Live Charts in Your Newsletter or README

```markdown
[![Solana Daily Pulse — Data by Coingecko API](https://solpulse-analytics-longtail.boxxon.workers.dev/api/embed/pulse.svg)](https://solpulse-analytics-longtail.boxxon.workers.dev)
```

## Local Setup & Verification

```bash
cp .env.example .env
npm install
npm run typecheck
npm test

# Optional live Solana Mainnet RPC + CoinGecko E2E test:
LIVE_E2E=1 npm test

# Local dev server:
npm run dev

# Deploy to Cloudflare Workers:
npx wrangler secret put COINGECKO_API_KEY      # optional Analyst/Pro key
npx wrangler secret put COINGECKO_DEMO_API_KEY # optional free Demo key
npm run deploy
```

## Attribution

**Data by Coingecko API** — [https://www.coingecko.com/en/api](https://www.coingecko.com/en/api)
