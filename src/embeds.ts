import { formatPct, formatPrice, formatUsdCompact } from "./analytics";
import type { AssetMarketSnapshot, PulseAnalyticsReport } from "./types";

function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function buildSparklinePath(
  values: number[],
  x: number,
  y: number,
  w: number,
  h: number,
): string {
  if (values.length < 2) {
    return `M ${x} ${y + h / 2} L ${x + w} ${y + h / 2}`;
  }
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = Math.max(max - min, 1e-12);
  return values
    .map((v, i) => {
      const px = x + (i / (values.length - 1)) * w;
      const py = y + h - ((v - min) / span) * h;
      return `${i === 0 ? "M" : "L"} ${px.toFixed(1)} ${py.toFixed(1)}`;
    })
    .join(" ");
}

export function renderPulseEmbedSvg(report: PulseAnalyticsReport): string {
  const solColor = (report.solChange24hPct ?? 0) >= 0 ? "#10b981" : "#ef4444";
  const rows = report.sectors
    .slice(0, 5)
    .map((s, idx) => {
      const y = 132 + idx * 36;
      const barW = Math.max(8, Math.min(180, s.volumeSharePct * 2.2));
      const chgColor = (s.avgChange24hPct ?? 0) >= 0 ? "#10b981" : "#ef4444";
      return `
        <text x="28" y="${y}" fill="#e2e8f0" font-size="13" font-weight="600">${idx + 1}. ${esc(s.label)}</text>
        <rect x="215" y="${y - 11}" width="${barW.toFixed(1)}" height="12" rx="4" fill="#38bdf8" fill-opacity="0.78" />
        <text x="415" y="${y}" fill="${chgColor}" font-size="13" font-weight="700">${esc(formatPct(s.avgChange24hPct))}</text>
        <text x="510" y="${y}" fill="#94a3b8" font-size="12">${esc(formatUsdCompact(s.totalVolume24hUsd))} vol</text>
        <text x="630" y="${y}" fill="#cbd5e1" font-size="12">Top: ${esc(s.leaderSymbol)}</text>
      `;
    })
    .join("");

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="760" height="340" viewBox="0 0 760 340" font-family="Inter, system-ui, -apple-system, sans-serif">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0b1020"/>
      <stop offset="100%" stop-color="#111827"/>
    </linearGradient>
  </defs>
  <rect width="760" height="340" rx="16" fill="url(#bg)" stroke="#1e293b" stroke-width="1.5"/>
  <text x="28" y="38" fill="#38bdf8" font-size="12" font-weight="700" letter-spacing="1.2">SOLPULSE · LIVE SOLANA NARRATIVE ROTATION</text>
  <text x="28" y="64" fill="#f8fafc" font-size="20" font-weight="800">${esc(report.regimeHeadline.slice(0, 56))}</text>
  <rect x="556" y="20" width="176" height="44" rx="10" fill="#0f172a" stroke="#1e293b"/>
  <text x="570" y="39" fill="#94a3b8" font-size="11">SOL BENCHMARK</text>
  <text x="570" y="56" fill="#f8fafc" font-size="14" font-weight="700">${esc(formatPrice(report.solPriceUsd))} <tspan fill="${solColor}">${esc(formatPct(report.solChange24hPct))}</tspan></text>
  <line x1="28" y1="86" x2="732" y2="86" stroke="#1e293b"/>
  <text x="28" y="106" fill="#94a3b8" font-size="11" font-weight="700">SECTOR RANK</text>
  <text x="215" y="106" fill="#94a3b8" font-size="11" font-weight="700">VOLUME SHARE</text>
  <text x="415" y="106" fill="#94a3b8" font-size="11" font-weight="700">AVG 24H</text>
  <text x="510" y="106" fill="#94a3b8" font-size="11" font-weight="700">24H VOLUME</text>
  <text x="630" y="106" fill="#94a3b8" font-size="11" font-weight="700">LEADER</text>
  ${rows}
  <line x1="28" y1="296" x2="732" y2="296" stroke="#1e293b"/>
  <text x="28" y="320" fill="#94a3b8" font-size="11">Solana Mainnet Epoch ${esc(String(report.network.epoch ?? "n/a"))} · ${esc(String(report.network.liveTps ?? "n/a"))} TPS · Updated ${esc(report.generatedAtUtc.slice(0, 16).replace("T", " "))} UTC</text>
  <text x="595" y="320" fill="#38bdf8" font-size="11" font-weight="700">Data by Coingecko API</text>
</svg>`;
}

export function renderTokenEmbedSvg(
  asset: AssetMarketSnapshot,
  generatedAtUtc: string,
): string {
  const isUp = (asset.change24hPct ?? 0) >= 0;
  const stroke = isUp ? "#10b981" : "#ef4444";
  const pathD = buildSparklinePath(asset.sparkline7d, 26, 98, 468, 72);

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="520" height="220" viewBox="0 0 520 220" font-family="Inter, system-ui, -apple-system, sans-serif">
  <rect width="520" height="220" rx="14" fill="#0b1020" stroke="#1e293b" stroke-width="1.5"/>
  <text x="24" y="32" fill="#38bdf8" font-size="11" font-weight="700">${esc(asset.sectorLabel.toUpperCase())} · SOLANA</text>
  <text x="24" y="58" fill="#f8fafc" font-size="22" font-weight="800">${esc(asset.name)} (${esc(asset.symbol)})</text>
  <text x="345" y="42" fill="#f8fafc" font-size="20" font-weight="800" text-anchor="end" transform="translate(150,0)">${esc(formatPrice(asset.priceUsd))}</text>
  <text x="495" y="62" fill="${stroke}" font-size="13" font-weight="700" text-anchor="end">${esc(formatPct(asset.change24hPct))} (24h)</text>
  <rect x="24" y="88" width="472" height="90" rx="10" fill="#0f172a" stroke="#1e293b"/>
  <path d="${pathD}" fill="none" stroke="${stroke}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="24" y="202" fill="#94a3b8" font-size="11">24h Vol: ${esc(formatUsdCompact(asset.volume24hUsd))} · MCap: ${esc(formatUsdCompact(asset.marketCapUsd))} · ${esc(generatedAtUtc.slice(0, 10))}</text>
  <text x="496" y="202" fill="#38bdf8" font-size="11" font-weight="700" text-anchor="end">Data by Coingecko API</text>
</svg>`;
}
