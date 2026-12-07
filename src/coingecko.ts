import type { AssetMarketSnapshot, Env, TrackedSolanaAsset } from "./types";

const UA = "SolPulse/1.0 (+https://github.com/Boxxji/solpulse-analytics-longtail)";

export const SOL_BENCHMARK_MINT = "So11111111111111111111111111111111111111112";

export const TRACKED_SOLANA_ASSETS: TrackedSolanaAsset[] = [
  // DeFi
  {
    symbol: "JUP",
    name: "Jupiter",
    mint: "JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN",
    coingeckoId: "jupiter-exchange-solana",
    sector: "defi",
    sectorLabel: "Solana DeFi",
  },
  {
    symbol: "RAY",
    name: "Raydium",
    mint: "4k3Dyjzvzp8eMZWUXbBCjEvwSkkk59S5iCNLY3QrkX6R",
    coingeckoId: "raydium",
    sector: "defi",
    sectorLabel: "Solana DeFi",
  },
  {
    symbol: "ORCA",
    name: "Orca",
    mint: "orcaEKTdK7LKz57vaAYr9QeNsVEPfiu6QeMU1kektZE",
    coingeckoId: "orca",
    sector: "defi",
    sectorLabel: "Solana DeFi",
  },
  // LSTs
  {
    symbol: "JitoSOL",
    name: "Jito Staked SOL",
    mint: "J1toso1uCk3RLmjorhTtrVwY9HJ7X8V9yYac6Y7kGCPn",
    coingeckoId: "jito-staked-sol",
    sector: "lst",
    sectorLabel: "Liquid Staking (LST)",
  },
  {
    symbol: "mSOL",
    name: "Marinade Staked SOL",
    mint: "mSoLzYCxHdYgdzU16g5QSh3i5K3z3KZK7ytfqcJm7So",
    coingeckoId: "msol",
    sector: "lst",
    sectorLabel: "Liquid Staking (LST)",
  },
  // Memes
  {
    symbol: "BONK",
    name: "Bonk",
    mint: "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263",
    coingeckoId: "bonk",
    sector: "memes",
    sectorLabel: "Solana Memes",
  },
  {
    symbol: "WIF",
    name: "dogwifhat",
    mint: "EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm",
    coingeckoId: "dogwifcoin",
    sector: "memes",
    sectorLabel: "Solana Memes",
  },
  // DePIN & AI / Infra
  {
    symbol: "RENDER",
    name: "Render",
    mint: "rndrizKT3MK1iimdxRdWabcF7Zg7AR5T4nud4EkHBof",
    coingeckoId: "render-token",
    sector: "depin_ai",
    sectorLabel: "DePIN & Infra",
  },
  {
    symbol: "PYTH",
    name: "Pyth Network",
    mint: "HZ1JovNiVvGrGNiiYvEozEVgZ58xaU3RKwX8eACQBCt3",
    coingeckoId: "pyth-network",
    sector: "depin_ai",
    sectorLabel: "DePIN & Infra",
  },
  {
    symbol: "HNT",
    name: "Helium",
    mint: "hntyVP6YFm1Hg25TN9WGLqM12b8TQmcknKrdu1oxWux",
    coingeckoId: "helium",
    sector: "depin_ai",
    sectorLabel: "DePIN & Infra",
  },
  // Stablecoins & RWA
  {
    symbol: "USDC",
    name: "USD Coin",
    mint: "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",
    coingeckoId: "usd-coin",
    sector: "stable_rwa",
    sectorLabel: "Stablecoins & RWA",
  },
  {
    symbol: "PYUSD",
    name: "PayPal USD",
    mint: "2b1kV6DkPAnxd5ixfnxCpjxmKwqjjaYmCZfHsFu24GXo",
    coingeckoId: "paypal-usd",
    sector: "stable_rwa",
    sectorLabel: "Stablecoins & RWA",
  },
];

function parseNum(v: unknown): number | null {
  if (typeof v === "number" && Number.isFinite(v)) return v;
  if (typeof v === "string" && v.trim() !== "") {
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  }
  return null;
}

function getCoinGeckoConfig(env: Env): {
  baseUrl: string;
  headers: Record<string, string>;
  mode: string;
} {
  const proKey = env.COINGECKO_API_KEY?.trim();
  if (proKey) {
    return {
      baseUrl: (env.COINGECKO_PRO_BASE || "https://pro-api.coingecko.com/api/v3").replace(/\/$/, ""),
      headers: {
        Accept: "application/json",
        "User-Agent": UA,
        "x-cg-pro-api-key": proKey,
      },
      mode: "coingecko_pro_api",
    };
  }
  const demoKey = env.COINGECKO_DEMO_API_KEY?.trim();
  const baseUrl = (env.COINGECKO_API_BASE || "https://api.coingecko.com/api/v3").replace(/\/$/, "");
  const headers: Record<string, string> = { Accept: "application/json", "User-Agent": UA };
  if (demoKey) {
    headers["x-cg-demo-api-key"] = demoKey;
    return { baseUrl, headers, mode: "coingecko_demo_api" };
  }
  return { baseUrl, headers, mode: "coingecko_public_api" };
}

async function fetchWithEdgeCacheAndRetry(
  url: string,
  headers: Record<string, string>,
  fetcher: typeof fetch,
  ttlSeconds = 120,
): Promise<Response> {
  const useDefaultFetcher = fetcher === fetch;
  const edgeCache =
    useDefaultFetcher && typeof caches !== "undefined" && "default" in caches
      ? (caches as unknown as { default: Cache }).default
      : null;

  const cacheReq = edgeCache
    ? new Request(url, { method: "GET", headers: { Accept: headers.Accept ?? "application/json" } })
    : null;

  if (edgeCache && cacheReq) {
    try {
      const cached = await edgeCache.match(cacheReq);
      if (cached) return cached;
    } catch {
      // Ignore cache lookup errors outside Workers runtime.
    }
  }

  let res = await fetcher(url, { headers });
  if (res.status === 429 || res.status === 503) {
    await new Promise((r) => setTimeout(r, 250));
    res = await fetcher(url, { headers });
  }

  if (edgeCache && cacheReq && res.ok) {
    try {
      const toCache = new Response(res.clone().body, {
        status: res.status,
        headers: {
          "content-type": res.headers.get("content-type") ?? "application/json",
          "cache-control": `public, max-age=${ttlSeconds}`,
        },
      });
      await edgeCache.put(cacheReq, toCache);
    } catch {
      // Ignore cache write errors.
    }
  }
  return res;
}

const KRAKEN_TICKER_MAP: Record<string, string> = {
  SOL: "SOLUSD",
  JUP: "JUPUSD",
  RAY: "RAYUSD",
  ORCA: "ORCAUSD",
  BONK: "BONKUSD",
  WIF: "WIFUSD",
  RENDER: "RENDERUSD",
  PYTH: "PYTHUSD",
  HNT: "HNTUSD",
  USDC: "USDCUSD",
  PYUSD: "PYUSDUSD",
};

async function fetchRaydiumAndKrakenFallback(
  fetcher: typeof fetch,
): Promise<{
  solPriceUsd: number;
  solChange24hPct: number | null;
  assets: AssetMarketSnapshot[];
  apiMode: string;
}> {
  const allMints = [SOL_BENCHMARK_MINT, ...TRACKED_SOLANA_ASSETS.map((a) => a.mint)].join(",");
  const krakenPairs = Object.values(KRAKEN_TICKER_MAP).join(",");

  const [rayPriceRes, krakenRes] = await Promise.all([
    fetchWithEdgeCacheAndRetry(
      `https://api-v3.raydium.io/mint/price?mints=${encodeURIComponent(allMints)}`,
      { Accept: "application/json", "User-Agent": UA },
      fetcher,
      90,
    ).catch(() => null),
    fetchWithEdgeCacheAndRetry(
      `https://api.kraken.com/0/public/Ticker?pair=${encodeURIComponent(krakenPairs)}`,
      { Accept: "application/json", "User-Agent": UA },
      fetcher,
      90,
    ).catch(() => null),
  ]);

  let rayPrices: Record<string, string | number> = {};
  if (rayPriceRes && rayPriceRes.ok) {
    try {
      const rj = (await rayPriceRes.json()) as { data?: Record<string, string | number> };
      rayPrices = rj.data ?? {};
    } catch {
      rayPrices = {};
    }
  }

  let krakenResult: Record<string, Record<string, unknown>> = {};
  if (krakenRes && krakenRes.ok) {
    try {
      const kj = (await krakenRes.json()) as { result?: Record<string, Record<string, unknown>> };
      krakenResult = kj.result ?? {};
    } catch {
      krakenResult = {};
    }
  }

  const findKrakenTicker = (symbol: string): {
    price: number | null;
    change24hPct: number | null;
    vol24hUsd: number;
  } => {
    const expected = KRAKEN_TICKER_MAP[symbol];
    if (!expected) return { price: null, change24hPct: null, vol24hUsd: 0 };
    const matchedKey = Object.keys(krakenResult).find(
      (k) => k === expected || k.replace(/^X|^Z/, "").includes(expected.replace("USD", "")),
    );
    const t = matchedKey ? krakenResult[matchedKey] : undefined;
    if (!t) return { price: null, change24hPct: null, vol24hUsd: 0 };
    const cArr = Array.isArray(t.c) ? t.c : [];
    const vArr = Array.isArray(t.v) ? t.v : [];
    const last = parseNum(cArr[0]);
    const open = parseNum(t.o);
    const volBase = parseNum(vArr[1]) ?? 0;
    const change24hPct =
      last !== null && open !== null && open > 0 ? ((last - open) / open) * 100 : null;
    return {
      price: last,
      change24hPct,
      vol24hUsd: last !== null ? volBase * last : 0,
    };
  };

  const solKraken = findKrakenTicker("SOL");
  const solPriceUsd =
    parseNum(rayPrices[SOL_BENCHMARK_MINT]) ?? solKraken.price ?? 0;

  const assets: AssetMarketSnapshot[] = TRACKED_SOLANA_ASSETS.map((a) => {
    const kt = findKrakenTicker(a.symbol);
    const rayPrice = parseNum(rayPrices[a.mint]);
    const priceUsd = rayPrice ?? kt.price ?? (a.sector === "stable_rwa" ? 1 : 0);
    const change24hPct =
      kt.change24hPct ?? (a.sector === "lst" ? solKraken.change24hPct : 0);
    const volume24hUsd = kt.vol24hUsd;
    return {
      symbol: a.symbol,
      name: a.name,
      mint: a.mint,
      coingeckoId: a.coingeckoId,
      sector: a.sector,
      sectorLabel: a.sectorLabel,
      priceUsd,
      change24hPct,
      volume24hUsd,
      marketCapUsd: null,
      turnoverPct: null,
      sparkline7d: priceUsd > 0 ? [priceUsd * 0.99, priceUsd * 1.01, priceUsd] : [],
    };
  });

  return {
    solPriceUsd,
    solChange24hPct: solKraken.change24hPct,
    assets,
    apiMode: "raydium_v3_plus_kraken_fallback",
  };
}

export async function fetchSolanaEcosystemMarkets(
  env: Env,
  fetcher: typeof fetch = fetch,
): Promise<{
  solPriceUsd: number;
  solChange24hPct: number | null;
  assets: AssetMarketSnapshot[];
  apiMode: string;
}> {
  const { baseUrl, headers, mode } = getCoinGeckoConfig(env);
  const allIds = ["solana", ...TRACKED_SOLANA_ASSETS.map((a) => a.coingeckoId)].join(",");
  const url = `${baseUrl}/coins/markets?vs_currency=usd&ids=${encodeURIComponent(allIds)}&order=market_cap_desc&per_page=50&page=1&sparkline=true&price_change_percentage=24h`;

  const res = await fetchWithEdgeCacheAndRetry(url, headers, fetcher, 120).catch(
    () => null,
  );

  if (!res || !res.ok) {
    return fetchRaydiumAndKrakenFallback(fetcher);
  }

  let rows: Array<Record<string, unknown>> = [];
  try {
    const parsed = await res.json();
    if (Array.isArray(parsed)) rows = parsed as Array<Record<string, unknown>>;
  } catch {
    return fetchRaydiumAndKrakenFallback(fetcher);
  }

  const byId = new Map<string, Record<string, unknown>>();
  for (const r of rows) {
    if (typeof r.id === "string") byId.set(r.id, r);
  }

  const solRow = byId.get("solana");
  const solPriceUsd = parseNum(solRow?.current_price) ?? 0;
  const solChange24hPct = parseNum(solRow?.price_change_percentage_24h);

  const assets: AssetMarketSnapshot[] = TRACKED_SOLANA_ASSETS.map((a) => {
    const row = byId.get(a.coingeckoId);
    const priceUsd = parseNum(row?.current_price) ?? 0;
    const change24hPct = parseNum(row?.price_change_percentage_24h);
    const volume24hUsd = parseNum(row?.total_volume) ?? 0;
    const marketCapUsd = parseNum(row?.market_cap);
    const turnoverPct =
      marketCapUsd && marketCapUsd > 0 ? (volume24hUsd / marketCapUsd) * 100 : null;
    const rawSpark = ((row?.sparkline_in_7d as { price?: unknown[] } | undefined)?.price ??
      []) as unknown[];
    const sparkline7d = rawSpark
      .map((p) => parseNum(p))
      .filter((p): p is number => p !== null && p > 0)
      .slice(-28);

    return {
      symbol: a.symbol,
      name: a.name,
      mint: a.mint,
      coingeckoId: a.coingeckoId,
      sector: a.sector,
      sectorLabel: a.sectorLabel,
      priceUsd,
      change24hPct,
      volume24hUsd,
      marketCapUsd,
      turnoverPct,
      sparkline7d,
    };
  });

  if (assets.every((a) => a.priceUsd <= 0)) {
    return fetchRaydiumAndKrakenFallback(fetcher);
  }

  return {
    solPriceUsd,
    solChange24hPct,
    assets,
    apiMode: mode,
  };
}
