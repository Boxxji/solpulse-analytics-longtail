import { describe, expect, it } from "vitest";
import { buildDailyBrief, buildPulseAnalyticsReport, computeSectorRotation } from "../src/analytics";
import { TRACKED_SOLANA_ASSETS } from "../src/coingecko";
import { handleRequest } from "../src/index";
import type { AssetMarketSnapshot, SolanaNetworkTelemetry } from "../src/types";

const SAMPLE_NETWORK: SolanaNetworkTelemetry = {
  verified: true,
  epoch: 710,
  slotIndex: 216_000,
  slotsInEpoch: 432_000,
  epochProgressPct: 50.0,
  liveTps: 3400,
  nonVoteTps: 1120,
  circulatingSol: 475_000_000,
  totalSol: 589_000_000,
  circulatingRatioPct: 80.64,
  rpcLatencyMs: 42,
};

const SAMPLE_ASSETS: AssetMarketSnapshot[] = TRACKED_SOLANA_ASSETS.map((a, idx) => ({
  ...a,
  priceUsd: a.sector === "stable_rwa" ? 1 : 0.5 + idx * 0.4,
  change24hPct:
    a.sector === "defi" ? 8.5 : a.sector === "memes" ? 3.2 : a.sector === "depin_ai" ? -1.4 : 0.1,
  volume24hUsd: a.sector === "defi" ? 180_000_000 : 40_000_000,
  marketCapUsd: a.sector === "defi" ? 900_000_000 : 1_200_000_000,
  turnoverPct: a.sector === "defi" ? 20 : 3.33,
  sparkline7d: [1, 1.02, 1.05, 1.04, 1.09],
}));

describe("SolPulse Analytics, Regime Classification & Brief Studio", () => {
  it("ranks sectors by momentum & turnover velocity and detects ORGANIC_EXPANSION", () => {
    const sectors = computeSectorRotation(SAMPLE_ASSETS);
    expect(sectors[0]?.sector).toBe("defi");
    expect(sectors[0]?.turnoverVelocityPct).toBeCloseTo(20, 1);

    const report = buildPulseAnalyticsReport({
      solPriceUsd: 165.4,
      solChange24hPct: 4.2,
      assets: SAMPLE_ASSETS,
      network: SAMPLE_NETWORK,
      apiMode: "coingecko_pro_api",
      nowIso: "2026-12-07T11:40:00Z",
    });
    expect(report.regime).toBe("ORGANIC_EXPANSION");
    expect(report.leadingSector.sector).toBe("defi");
    expect(report.insights.length).toBeGreaterThanOrEqual(4);
    expect(report.attribution.text).toBe("Data by Coingecko API");

    const brief = buildDailyBrief(report, "https://solpulse-analytics-longtail.boxxon.workers.dev");
    expect(brief.xThread.length).toBe(5);
    expect(brief.markdownNote).toContain("Data by Coingecko API");
    expect(brief.embedMarkdownSnippet).toContain("/api/embed/pulse.svg");
  });
});

describe("SolPulse HTTP Routes, Embeds & 429 Zero-502 Resilience", () => {
  const mockFetcher: typeof fetch = async (input, init) => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
    if (url.includes("mainnet-beta.solana.com")) {
      const body = JSON.parse(String(init?.body ?? "{}")) as { method?: string };
      if (body.method === "getEpochInfo") {
        return new Response(
          JSON.stringify({ result: { epoch: 710, slotIndex: 216_000, slotsInEpoch: 432_000 } }),
          { status: 200 },
        );
      }
      if (body.method === "getRecentPerformanceSamples") {
        return new Response(
          JSON.stringify({
            result: [{ numTransactions: 204_000, numNonVoteTransactions: 67_200, samplePeriodSecs: 60 }],
          }),
          { status: 200 },
        );
      }
      if (body.method === "getSupply") {
        return new Response(
          JSON.stringify({
            result: { value: { circulating: 475_000_000e9, total: 589_000_000e9 } },
          }),
          { status: 200 },
        );
      }
    }
    if (url.includes("/coins/markets")) {
      return new Response(
        JSON.stringify([
          { id: "solana", current_price: 165.4, price_change_percentage_24h: 3.1, total_volume: 4_000_000_000, market_cap: 78_000_000_000 },
          ...TRACKED_SOLANA_ASSETS.map((a, idx) => ({
            id: a.coingeckoId,
            current_price: 1 + idx * 0.25,
            price_change_percentage_24h: a.sector === "defi" ? 7.4 : 1.1,
            total_volume: 85_000_000,
            market_cap: 600_000_000,
            sparkline_in_7d: { price: [1, 1.03, 1.06, 1.08] },
          })),
        ]),
        { status: 200 },
      );
    }
    return new Response(JSON.stringify({ error: "not mocked" }), { status: 404 });
  };

  it("serves /, /api/pulse, /api/brief, /api/embed/pulse.svg and /api/embed/token.svg with Data by Coingecko API", async () => {
    const htmlRes = await handleRequest(new Request("https://solpulse.example.dev/"), {}, mockFetcher);
    expect(htmlRes.status).toBe(200);
    expect(await htmlRes.text()).toContain("Data by Coingecko API");

    const pulseRes = await handleRequest(new Request("https://solpulse.example.dev/api/pulse"), {}, mockFetcher);
    expect(pulseRes.status).toBe(200);
    const pulse = (await pulseRes.json()) as { network: { verified: boolean; liveTps: number }; sectors: unknown[] };
    expect(pulse.network.verified).toBe(true);
    expect(pulse.network.liveTps).toBe(3400);
    expect(pulse.sectors.length).toBe(5);

    const svgRes = await handleRequest(new Request("https://solpulse.example.dev/api/embed/pulse.svg"), {}, mockFetcher);
    expect(svgRes.status).toBe(200);
    expect(svgRes.headers.get("Content-Type")).toContain("image/svg+xml");
    const svg = await svgRes.text();
    expect(svg).toContain("Data by Coingecko API");
    expect(svg).toContain("SOLPULSE");

    const tokSvgRes = await handleRequest(
      new Request("https://solpulse.example.dev/api/embed/token.svg?symbol=JUP"),
      {},
      mockFetcher,
    );
    expect(tokSvgRes.status).toBe(200);
    expect(await tokSvgRes.text()).toContain("Jupiter (JUP)");

    const mdRes = await handleRequest(
      new Request("https://solpulse.example.dev/api/brief?format=markdown"),
      {},
      mockFetcher,
    );
    expect(mdRes.status).toBe(200);
    expect(await mdRes.text()).toContain("# Solana Daily Pulse");
  });

  it("recovers with HTTP 200 via Raydium v3 + Kraken + Solana RPC when CoinGecko returns 429", async () => {
    const rlFetcher: typeof fetch = async (input, init) => {
      const url = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
      if (url.includes("coingecko.com")) {
        return new Response(JSON.stringify({ error: "rate limited" }), { status: 429 });
      }
      if (url.includes("api-v3.raydium.io/mint/price")) {
        return new Response(
          JSON.stringify({
            success: true,
            data: {
              So11111111111111111111111111111111111111112: "62.5",
              JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN: "0.22",
            },
          }),
          { status: 200 },
        );
      }
      if (url.includes("api.kraken.com/0/public/Ticker")) {
        return new Response(
          JSON.stringify({
            result: {
              SOLUSD: { c: ["62.5", "1"], o: "60.0", v: ["10000", "500000"] },
              JUPUSD: { c: ["0.22", "1"], o: "0.20", v: ["100000", "8000000"] },
            },
          }),
          { status: 200 },
        );
      }
      return mockFetcher(input, init);
    };

    const res = await handleRequest(new Request("https://solpulse.example.dev/api/pulse"), {}, rlFetcher);
    expect(res.status).toBe(200);
    const body = (await res.json()) as { apiMode: string; solPriceUsd: number; network: { verified: boolean } };
    expect(body.apiMode).toBe("raydium_v3_plus_kraken_fallback");
    expect(body.solPriceUsd).toBeGreaterThan(0);
    expect(body.network.verified).toBe(true);
  });
});

describe.runIf(process.env.LIVE_E2E === "1")("Live Solana Mainnet RPC + CoinGecko E2E", () => {
  it("builds a live Solana narrative pulse & embeddable SVG from real Mainnet + CoinGecko APIs", async () => {
    const res = await handleRequest(new Request("https://solpulse-analytics-longtail.boxxon.workers.dev/api/pulse"), {});
    expect(res.status).toBe(200);
    const body = (await res.json()) as {
      apiMode: string;
      solPriceUsd: number;
      regime: string;
      leadingSector: { label: string };
      network: { verified: boolean; epoch: number | null; liveTps: number | null };
      attribution: { text: string };
    };
    console.log(
      `[LIVE SOLPULSE] mode=${body.apiMode} sol=$${body.solPriceUsd.toFixed(2)} regime=${body.regime} leader=${body.leadingSector.label} epoch=${body.network.epoch} tps=${body.network.liveTps}`,
    );
    expect(body.solPriceUsd).toBeGreaterThan(0);
    expect(body.network.verified).toBe(true);
    expect(body.attribution.text).toBe("Data by Coingecko API");
  }, 15_000);
});
