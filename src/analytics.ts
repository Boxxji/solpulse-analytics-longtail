import type {
  AssetMarketSnapshot,
  DailyBriefOutput,
  MarketRegime,
  PulseAnalyticsReport,
  SectorRotationSummary,
  SolanaNetworkTelemetry,
  SolanaSectorId,
} from "./types";

const SECTOR_ORDER: Array<{ id: SolanaSectorId; label: string }> = [
  { id: "defi", label: "Solana DeFi" },
  { id: "lst", label: "Liquid Staking (LST)" },
  { id: "memes", label: "Solana Memes" },
  { id: "depin_ai", label: "DePIN & Infra" },
  { id: "stable_rwa", label: "Stablecoins & RWA" },
];

export function formatUsdCompact(n: number | null): string {
  if (n === null || !Number.isFinite(n)) return "n/a";
  if (Math.abs(n) >= 1_000_000_000) return `$${(n / 1_000_000_000).toFixed(2)}B`;
  if (Math.abs(n) >= 1_000_000) return `$${(n / 1_000_000).toFixed(2)}M`;
  if (Math.abs(n) >= 1_000) return `$${(n / 1_000).toFixed(1)}K`;
  return `$${n.toFixed(2)}`;
}

export function formatPrice(n: number): string {
  if (!Number.isFinite(n) || n <= 0) return "$0.00";
  if (n >= 100) return `$${n.toFixed(2)}`;
  if (n >= 1) return `$${n.toFixed(3)}`;
  if (n >= 0.01) return `$${n.toFixed(4)}`;
  return `$${n.toFixed(7)}`;
}

export function formatPct(n: number | null): string {
  if (n === null || !Number.isFinite(n)) return "n/a";
  return `${n >= 0 ? "+" : ""}${n.toFixed(2)}%`;
}

export function computeSectorRotation(
  assets: AssetMarketSnapshot[],
): SectorRotationSummary[] {
  const grandTotalVol = assets.reduce((s, a) => s + Math.max(0, a.volume24hUsd), 0);

  const summaries: SectorRotationSummary[] = SECTOR_ORDER.map(({ id, label }) => {
    const group = assets.filter((a) => a.sector === id);
    const totalVolume24hUsd = group.reduce((s, a) => s + Math.max(0, a.volume24hUsd), 0);
    const totalMarketCapUsd = group.reduce((s, a) => s + Math.max(0, a.marketCapUsd ?? 0), 0);
    const volumeSharePct = grandTotalVol > 0 ? (totalVolume24hUsd / grandTotalVol) * 100 : 0;

    const validChanges = group.filter((a) => a.change24hPct !== null);
    const avgChange24hPct =
      validChanges.length > 0
        ? validChanges.reduce((s, a) => s + (a.change24hPct ?? 0), 0) / validChanges.length
        : null;

    const turnoverVelocityPct =
      totalMarketCapUsd > 0 ? (totalVolume24hUsd / totalMarketCapUsd) * 100 : 0;

    // Composite momentum score: blends 24h return with capital turnover velocity
    const momentumScore =
      (avgChange24hPct ?? 0) * 1.4 + Math.min(25, turnoverVelocityPct * 0.45);

    const sortedByChange = [...group].sort(
      (a, b) => (b.change24hPct ?? -999) - (a.change24hPct ?? -999),
    );
    const leader = sortedByChange[0] ?? group[0];

    return {
      sector: id,
      label,
      assetCount: group.length,
      totalVolume24hUsd,
      totalMarketCapUsd,
      volumeSharePct,
      avgChange24hPct,
      turnoverVelocityPct,
      momentumScore,
      leaderSymbol: leader ? leader.symbol : "N/A",
      leaderChange24hPct: leader ? leader.change24hPct : null,
    };
  });

  return summaries.sort((a, b) => b.momentumScore - a.momentumScore);
}

export function classifyMarketRegime(params: {
  solChange24hPct: number | null;
  leadingSector: SectorRotationSummary;
  network: SolanaNetworkTelemetry;
}): {
  regime: MarketRegime;
  headline: string;
  summary: string;
} {
  const solChg = params.solChange24hPct ?? 0;
  const nonVoteTps = params.network.nonVoteTps ?? params.network.liveTps ?? 0;
  const highActivity = nonVoteTps >= 800;

  if (solChg >= 1.5 && params.leadingSector.sector === "memes") {
    return {
      regime: "SPECULATIVE_SURGE",
      headline: "Risk-On Memecoin Velocity Leading Solana Flows",
      summary: `SOL is up ${formatPct(solChg)} while ${params.leadingSector.label} leads ecosystem momentum (${formatPct(params.leadingSector.avgChange24hPct)} avg, ${params.leadingSector.volumeSharePct.toFixed(1)}% tracked volume share).`,
    };
  }
  if (solChg >= 1.0 && highActivity) {
    return {
      regime: "ORGANIC_EXPANSION",
      headline: "Organic On-Chain Expansion: Throughput + Price Aligned",
      summary: `Live Solana Mainnet throughput (${nonVoteTps.toLocaleString()} non-vote TPS) confirms positive market breadth led by ${params.leadingSector.label} (${formatPct(params.leadingSector.avgChange24hPct)}).`,
    };
  }
  if (solChg <= -2.0) {
    return {
      regime: "RISK_OFF_CONTRACTION",
      headline: "Defensive Rotation: Drawdown Across Risk Sectors",
      summary: `SOL pulled back ${formatPct(solChg)}; watch relative strength in ${params.leadingSector.label} (${formatPct(params.leadingSector.avgChange24hPct)}) and stablecoin settlement liquidity.`,
    };
  }
  return {
    regime: "QUIET_ACCUMULATION",
    headline: "Consolidation Regime: Selective Sector Rotation",
    summary: `SOL is range-bound (${formatPct(solChg)}) while capital rotates selectively into ${params.leadingSector.label} (${params.leadingSector.leaderSymbol} ${formatPct(params.leadingSector.leaderChange24hPct)}).`,
  };
}

export function buildPulseAnalyticsReport(params: {
  solPriceUsd: number;
  solChange24hPct: number | null;
  assets: AssetMarketSnapshot[];
  network: SolanaNetworkTelemetry;
  apiMode: string;
  nowIso?: string;
}): PulseAnalyticsReport {
  const sectors = computeSectorRotation(params.assets);
  const leadingSector = sectors[0];
  const laggingSector = sectors[sectors.length - 1];

  const nonStable = params.assets.filter((a) => a.sector !== "stable_rwa");
  const topGainer =
    [...(nonStable.length > 0 ? nonStable : params.assets)].sort(
      (a, b) => (b.change24hPct ?? -999) - (a.change24hPct ?? -999),
    )[0] ?? params.assets[0];

  const topVolumeLeader =
    [...(nonStable.length > 0 ? nonStable : params.assets)].sort(
      (a, b) => b.volume24hUsd - a.volume24hUsd,
    )[0] ?? params.assets[0];

  const { regime, headline, summary } = classifyMarketRegime({
    solChange24hPct: params.solChange24hPct,
    leadingSector,
    network: params.network,
  });

  const insights: string[] = [
    `Narrative leader: ${leadingSector.label} ranks #1 in momentum (avg ${formatPct(leadingSector.avgChange24hPct)}, ${leadingSector.turnoverVelocityPct.toFixed(1)}% daily turnover velocity), led by ${leadingSector.leaderSymbol} (${formatPct(leadingSector.leaderChange24hPct)}).`,
    `Relative laggard: ${laggingSector.label} trails the basket at ${formatPct(laggingSector.avgChange24hPct)} average 24h performance.`,
    `Liquidity magnet: ${topVolumeLeader.symbol} commands ${formatUsdCompact(topVolumeLeader.volume24hUsd)} in 24h non-stablecoin volume at ${formatPrice(topVolumeLeader.priceUsd)}.`,
  ];

  if (params.network.verified && params.network.epoch !== null) {
    insights.push(
      `Solana Mainnet telemetry: Epoch ${params.network.epoch} is ${params.network.epochProgressPct?.toFixed(1) ?? "n/a"}% complete with ${params.network.liveTps?.toLocaleString() ?? "n/a"} total TPS (${params.network.nonVoteTps?.toLocaleString() ?? "n/a"} non-vote TPS) and ${params.network.circulatingRatioPct?.toFixed(1) ?? "n/a"}% circulating SOL supply.`,
    );
  }

  return {
    generatedAtUtc: params.nowIso ?? new Date().toISOString(),
    apiMode: params.apiMode,
    solPriceUsd: params.solPriceUsd,
    solChange24hPct: params.solChange24hPct,
    network: params.network,
    regime,
    regimeHeadline: headline,
    regimeSummary: summary,
    leadingSector,
    laggingSector,
    sectors,
    assets: params.assets,
    topGainer,
    topVolumeLeader,
    insights,
    attribution: {
      text: "Data by Coingecko API",
      url: "https://www.coingecko.com/en/api",
    },
  };
}

export function buildDailyBrief(
  report: PulseAnalyticsReport,
  originUrl: string,
): DailyBriefOutput {
  const dateLabel = report.generatedAtUtc.slice(0, 10);
  const pulseSvgUrl = `${originUrl}/api/embed/pulse.svg`;
  const headline = `Solana Daily Pulse (${dateLabel}): ${report.regimeHeadline}`;

  const sectorRows = report.sectors
    .map(
      (s, i) =>
        `| ${i + 1} | ${s.label} | ${formatPct(s.avgChange24hPct)} | ${formatUsdCompact(s.totalVolume24hUsd)} | ${s.leaderSymbol} (${formatPct(s.leaderChange24hPct)}) |`,
    )
    .join("\n");

  const markdownNote = [
    `# ${headline}`,
    "",
    `> **Regime:** \`${report.regime}\` — ${report.regimeSummary}`,
    "",
    `![Solana Live Narrative Pulse](${pulseSvgUrl})`,
    "",
    "## Live Solana Network & Benchmark",
    `- **SOL Price:** ${formatPrice(report.solPriceUsd)} (${formatPct(report.solChange24hPct)} 24h)`,
    `- **Solana Mainnet Epoch:** ${report.network.epoch ?? "n/a"} (${report.network.epochProgressPct?.toFixed(1) ?? "n/a"}% complete)`,
    `- **Live Throughput:** ${report.network.liveTps?.toLocaleString() ?? "n/a"} total TPS (${report.network.nonVoteTps?.toLocaleString() ?? "n/a"} non-vote TPS)`,
    "",
    "## Sector Rotation Leaderboard",
    "| Rank | Sector | Avg 24h | 24h Volume | Sector Leader |",
    "| ---: | --- | ---: | ---: | --- |",
    sectorRows,
    "",
    "## Key Takeaways",
    ...report.insights.map((ins) => `- ${ins}`),
    "",
    "*Auto-generated by SolPulse · Data by Coingecko API & Solana Mainnet RPC.*",
  ].join("\n");

  const xThread = [
    `1/5 Solana Daily Pulse (${dateLabel}) — ${report.regimeHeadline}.\n\nSOL: ${formatPrice(report.solPriceUsd)} (${formatPct(report.solChange24hPct)} 24h)\nRegime: ${report.regime}\n\nData by Coingecko API + Solana Mainnet RPC 🧵👇`,
    `2/5 Narrative Rotation:\n🥇 Leading: ${report.leadingSector.label} (${formatPct(report.leadingSector.avgChange24hPct)} avg, led by $${report.leadingSector.leaderSymbol} ${formatPct(report.leadingSector.leaderChange24hPct)})\n🔻 Lagging: ${report.laggingSector.label} (${formatPct(report.laggingSector.avgChange24hPct)})`,
    `3/5 Movers & Liquidity:\n🚀 Top Gainer: $${report.topGainer.symbol} at ${formatPrice(report.topGainer.priceUsd)} (${formatPct(report.topGainer.change24hPct)})\n💧 Volume Magnet: $${report.topVolumeLeader.symbol} (${formatUsdCompact(report.topVolumeLeader.volume24hUsd)} 24h vol)`,
    `4/5 On-Chain Network Telemetry (Solana Mainnet RPC):\n⚡ Live TPS: ${report.network.liveTps?.toLocaleString() ?? "n/a"} (${report.network.nonVoteTps?.toLocaleString() ?? "n/a"} non-vote)\n⏱️ Epoch ${report.network.epoch ?? "n/a"} (${report.network.epochProgressPct?.toFixed(1) ?? "n/a"}% complete)`,
    `5/5 Embed live auto-updating Solana charts in your newsletter or blog (always fresh after publishing):\n${originUrl}\n\nData by Coingecko API`,
  ];

  const embedHtmlSnippet = `<a href="${originUrl}" target="_blank" rel="noopener"><img src="${pulseSvgUrl}" alt="Solana Daily Pulse — Data by Coingecko API" width="760" /></a>`;
  const embedMarkdownSnippet = `[![Solana Daily Pulse — Data by Coingecko API](${pulseSvgUrl})](${originUrl})`;

  return {
    generatedAtUtc: report.generatedAtUtc,
    headline,
    markdownNote,
    xThread,
    embedHtmlSnippet,
    embedMarkdownSnippet,
    attribution: report.attribution,
  };
}
