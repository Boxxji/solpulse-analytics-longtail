import type { Env, SolanaNetworkTelemetry } from "./types";

const BASE58_RE = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
const LAMPORTS_PER_SOL = 1_000_000_000;

export function isValidSolanaAddress(address: string): boolean {
  return BASE58_RE.test(address.trim());
}

async function rpcCall<T>(
  rpcUrl: string,
  method: string,
  params: unknown[],
  fetcher: typeof fetch,
  timeoutMs = 2500,
): Promise<T | null> {
  try {
    const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
    try {
      const res = await fetcher(rpcUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
        signal: controller?.signal,
      });
      if (!res.ok) return null;
      const json = (await res.json()) as { result?: T; error?: unknown };
      if (json.error || json.result === undefined) return null;
      return json.result;
    } finally {
      if (timer) clearTimeout(timer);
    }
  } catch {
    return null;
  }
}

export async function fetchSolanaNetworkTelemetry(
  env: Env,
  fetcher: typeof fetch = fetch,
): Promise<SolanaNetworkTelemetry> {
  const rpcUrl = (env.SOLANA_RPC_URL || "https://api.mainnet-beta.solana.com").trim();
  const startedAt = Date.now();

  const [epochInfo, perfSamples, supplyResp] = await Promise.all([
    rpcCall<{
      epoch?: number;
      slotIndex?: number;
      slotsInEpoch?: number;
    }>(rpcUrl, "getEpochInfo", [], fetcher),
    rpcCall<
      Array<{
        numTransactions?: number;
        numNonVoteTransactions?: number;
        samplePeriodSecs?: number;
      }>
    >(rpcUrl, "getRecentPerformanceSamples", [3], fetcher),
    rpcCall<{
      value?: {
        circulating?: number;
        total?: number;
      };
    }>(rpcUrl, "getSupply", [{ excludeNonCirculatingAccountsList: true }], fetcher),
  ]);

  const rpcLatencyMs = Date.now() - startedAt;

  const epoch = typeof epochInfo?.epoch === "number" ? epochInfo.epoch : null;
  const slotIndex =
    typeof epochInfo?.slotIndex === "number" ? epochInfo.slotIndex : null;
  const slotsInEpoch =
    typeof epochInfo?.slotsInEpoch === "number" ? epochInfo.slotsInEpoch : null;
  const epochProgressPct =
    slotIndex !== null && slotsInEpoch !== null && slotsInEpoch > 0
      ? (slotIndex / slotsInEpoch) * 100
      : null;

  let liveTps: number | null = null;
  let nonVoteTps: number | null = null;
  if (Array.isArray(perfSamples) && perfSamples.length > 0) {
    let totalTx = 0;
    let totalNonVote = 0;
    let totalSecs = 0;
    let hasNonVote = false;
    for (const s of perfSamples) {
      if (typeof s.samplePeriodSecs === "number" && s.samplePeriodSecs > 0) {
        totalSecs += s.samplePeriodSecs;
        totalTx += Number(s.numTransactions ?? 0);
        if (typeof s.numNonVoteTransactions === "number") {
          totalNonVote += s.numNonVoteTransactions;
          hasNonVote = true;
        }
      }
    }
    if (totalSecs > 0) {
      liveTps = Math.round(totalTx / totalSecs);
      if (hasNonVote) nonVoteTps = Math.round(totalNonVote / totalSecs);
    }
  }

  const circLamports = supplyResp?.value?.circulating;
  const totalLamports = supplyResp?.value?.total;
  const circulatingSol =
    typeof circLamports === "number" ? circLamports / LAMPORTS_PER_SOL : null;
  const totalSol =
    typeof totalLamports === "number" ? totalLamports / LAMPORTS_PER_SOL : null;
  const circulatingRatioPct =
    circulatingSol !== null && totalSol !== null && totalSol > 0
      ? (circulatingSol / totalSol) * 100
      : null;

  const verified = epoch !== null || liveTps !== null || circulatingSol !== null;

  return {
    verified,
    epoch,
    slotIndex,
    slotsInEpoch,
    epochProgressPct,
    liveTps,
    nonVoteTps,
    circulatingSol,
    totalSol,
    circulatingRatioPct,
    rpcLatencyMs,
  };
}
