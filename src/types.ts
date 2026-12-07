export interface Env {
  COINGECKO_API_KEY?: string;
  COINGECKO_DEMO_API_KEY?: string;
  SOLANA_RPC_URL?: string;
  COINGECKO_API_BASE?: string;
  COINGECKO_ONCHAIN_PUBLIC_BASE?: string;
  COINGECKO_PRO_BASE?: string;
}

export type SolanaSectorId =
  | "defi"
  | "lst"
  | "memes"
  | "depin_ai"
  | "stable_rwa";

export interface TrackedSolanaAsset {
  symbol: string;
  name: string;
  mint: string;
  coingeckoId: string;
  sector: SolanaSectorId;
  sectorLabel: string;
}

export interface AssetMarketSnapshot {
  symbol: string;
  name: string;
  mint: string;
  coingeckoId: string;
  sector: SolanaSectorId;
  sectorLabel: string;
  priceUsd: number;
  change24hPct: number | null;
  volume24hUsd: number;
  marketCapUsd: number | null;
  turnoverPct: number | null;
  sparkline7d: number[];
}

export interface SectorRotationSummary {
  sector: SolanaSectorId;
  label: string;
  assetCount: number;
  totalVolume24hUsd: number;
  totalMarketCapUsd: number;
  volumeSharePct: number;
  avgChange24hPct: number | null;
  turnoverVelocityPct: number;
  momentumScore: number;
  leaderSymbol: string;
  leaderChange24hPct: number | null;
}

export interface SolanaNetworkTelemetry {
  verified: boolean;
  epoch: number | null;
  slotIndex: number | null;
  slotsInEpoch: number | null;
  epochProgressPct: number | null;
  liveTps: number | null;
  nonVoteTps: number | null;
  circulatingSol: number | null;
  totalSol: number | null;
  circulatingRatioPct: number | null;
  rpcLatencyMs: number | null;
}

export type MarketRegime =
  | "ORGANIC_EXPANSION"
  | "SPECULATIVE_SURGE"
  | "QUIET_ACCUMULATION"
  | "RISK_OFF_CONTRACTION";

export interface PulseAnalyticsReport {
  generatedAtUtc: string;
  apiMode: string;
  solPriceUsd: number;
  solChange24hPct: number | null;
  network: SolanaNetworkTelemetry;
  regime: MarketRegime;
  regimeHeadline: string;
  regimeSummary: string;
  leadingSector: SectorRotationSummary;
  laggingSector: SectorRotationSummary;
  sectors: SectorRotationSummary[];
  assets: AssetMarketSnapshot[];
  topGainer: AssetMarketSnapshot;
  topVolumeLeader: AssetMarketSnapshot;
  insights: string[];
  attribution: {
    text: string;
    url: string;
  };
}

export interface DailyBriefOutput {
  generatedAtUtc: string;
  headline: string;
  markdownNote: string;
  xThread: string[];
  embedHtmlSnippet: string;
  embedMarkdownSnippet: string;
  attribution: {
    text: string;
    url: string;
  };
}
