import { buildDailyBrief, buildPulseAnalyticsReport } from "./analytics";
import { fetchSolanaEcosystemMarkets } from "./coingecko";
import { renderPulseEmbedSvg, renderTokenEmbedSvg } from "./embeds";
import { fetchSolanaNetworkTelemetry } from "./solana";
import type { Env, PulseAnalyticsReport } from "./types";
import { renderHtmlApp } from "./ui";

const JSON_HEADERS: Record<string, string> = {
  "Content-Type": "application/json; charset=utf-8",
  "Access-Control-Allow-Origin": "*",
  "Cache-Control": "public, max-age=60",
};

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body, null, 2), {
    status,
    headers: JSON_HEADERS,
  });
}

async function computeLivePulse(
  env: Env,
  fetcher: typeof fetch = fetch,
): Promise<PulseAnalyticsReport> {
  const [markets, network] = await Promise.all([
    fetchSolanaEcosystemMarkets(env, fetcher),
    fetchSolanaNetworkTelemetry(env, fetcher),
  ]);
  return buildPulseAnalyticsReport({
    solPriceUsd: markets.solPriceUsd,
    solChange24hPct: markets.solChange24hPct,
    assets: markets.assets,
    network,
    apiMode: markets.apiMode,
  });
}

export async function handleRequest(
  request: Request,
  env: Env,
  fetcher: typeof fetch = fetch,
): Promise<Response> {
  const url = new URL(request.url);
  const path = url.pathname;

  if (request.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, OPTIONS",
      },
    });
  }

  if (path === "/health") {
    return jsonResponse({
      status: "ok",
      service: "solpulse-analytics-longtail",
      apiMode: env.COINGECKO_API_KEY
        ? "coingecko_pro_api"
        : env.COINGECKO_DEMO_API_KEY
          ? "coingecko_demo_api"
          : "coingecko_public_api",
      attribution: "Data by Coingecko API",
    });
  }

  if (path === "/api/pulse") {
    const report = await computeLivePulse(env, fetcher);
    return jsonResponse(report);
  }

  if (path === "/api/brief") {
    const report = await computeLivePulse(env, fetcher);
    const brief = buildDailyBrief(report, url.origin);
    const format = (url.searchParams.get("format") || "json").toLowerCase();
    if (format === "markdown" || format === "md") {
      return new Response(brief.markdownNote, {
        status: 200,
        headers: {
          "Content-Type": "text/markdown; charset=utf-8",
          "Access-Control-Allow-Origin": "*",
          "Cache-Control": "public, max-age=60",
        },
      });
    }
    return jsonResponse(brief);
  }

  if (path === "/api/embed/pulse.svg") {
    const report = await computeLivePulse(env, fetcher);
    return new Response(renderPulseEmbedSvg(report), {
      status: 200,
      headers: {
        "Content-Type": "image/svg+xml; charset=utf-8",
        "Access-Control-Allow-Origin": "*",
        "Cache-Control": "public, max-age=120",
      },
    });
  }

  if (path === "/api/embed/token.svg") {
    const report = await computeLivePulse(env, fetcher);
    const mintOrSym = (url.searchParams.get("mint") || url.searchParams.get("symbol") || "JUP").trim();
    const asset =
      report.assets.find(
        (a) =>
          a.mint === mintOrSym ||
          a.symbol.toLowerCase() === mintOrSym.toLowerCase(),
      ) ?? report.assets[0];
    return new Response(renderTokenEmbedSvg(asset, report.generatedAtUtc), {
      status: 200,
      headers: {
        "Content-Type": "image/svg+xml; charset=utf-8",
        "Access-Control-Allow-Origin": "*",
        "Cache-Control": "public, max-age=120",
      },
    });
  }

  if (path === "/" || path === "/index.html") {
    return new Response(renderHtmlApp(), {
      status: 200,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "public, max-age=60",
      },
    });
  }

  return jsonResponse({ error: "Not found" }, 404);
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    return handleRequest(request, env, fetch);
  },
};
