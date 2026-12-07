export function renderHtmlApp(): string {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>SolPulse — Solana Narrative Rotation &amp; Live Media Studio</title>
  <meta name="description" content="Track Solana sector rotation, correlate live Solana Mainnet RPC throughput with market flows, embed auto-updating SVG charts, and generate daily X threads. Data by Coingecko API." />
  <style>
    :root {
      --bg: #070b14;
      --surface: #0f172a;
      --surface2: #111c33;
      --border: #1e293b;
      --text: #f8fafc;
      --muted: #94a3b8;
      --accent: #38bdf8;
      --green: #10b981;
      --red: #ef4444;
      --amber: #f59e0b;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: Inter, ui-sans-serif, system-ui, -apple-system, sans-serif;
      background: radial-gradient(circle at top right, #0f2140, var(--bg) 52%);
      color: var(--text);
      line-height: 1.5;
    }
    .wrap { max-width: 1120px; margin: 0 auto; padding: 24px 18px 64px; }
    header {
      display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between;
      gap: 12px; padding-bottom: 18px; border-bottom: 1px solid var(--border);
    }
    .brand { display: flex; align-items: center; gap: 10px; }
    .logo {
      width: 34px; height: 34px; border-radius: 9px;
      background: linear-gradient(135deg, #38bdf8, #818cf8);
      display: grid; place-items: center; font-weight: 800; color: #070b14;
    }
    h1 { margin: 0; font-size: 1.25rem; letter-spacing: -0.02em; }
    .sub { color: var(--muted); font-size: 0.85rem; }
    .cg-badge {
      display: inline-flex; align-items: center; gap: 6px;
      padding: 6px 12px; border-radius: 999px; font-size: 0.8rem; font-weight: 700;
      background: rgba(56, 189, 248, 0.12); color: var(--accent);
      border: 1px solid rgba(56, 189, 248, 0.35); text-decoration: none;
    }
    .grid { display: grid; gap: 16px; margin-top: 20px; }
    .grid-4 { grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); }
    .grid-2 { grid-template-columns: repeat(auto-fit, minmax(340px, 1fr)); }
    .card {
      background: rgba(15, 23, 42, 0.88); border: 1px solid var(--border);
      border-radius: 14px; padding: 18px;
    }
    .label { font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.06em; color: var(--muted); font-weight: 700; }
    .metric { font-size: 1.45rem; font-weight: 800; margin-top: 4px; }
    .pos { color: var(--green); }
    .neg { color: var(--red); }
    .pill {
      display: inline-block; padding: 3px 10px; border-radius: 999px; font-size: 0.75rem;
      font-weight: 700; background: rgba(56, 189, 248, 0.15); color: var(--accent);
      border: 1px solid rgba(56, 189, 248, 0.35);
    }
    table { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 0.88rem; }
    th, td { text-align: left; padding: 10px 8px; border-bottom: 1px solid var(--border); }
    th { color: var(--muted); font-size: 0.74rem; text-transform: uppercase; letter-spacing: 0.05em; }
    .bar-bg { width: 100%; max-width: 130px; height: 8px; border-radius: 99px; background: #1e293b; overflow: hidden; }
    .bar-fg { height: 100%; background: linear-gradient(90deg, #38bdf8, #818cf8); border-radius: 99px; }
    .btn {
      cursor: pointer; border: 1px solid var(--border); background: var(--surface2);
      color: var(--text); padding: 8px 14px; border-radius: 8px; font-size: 0.82rem; font-weight: 600;
    }
    .btn-primary { background: var(--accent); color: #070b14; border-color: var(--accent); }
    .btn:hover { opacity: 0.92; }
    pre {
      margin: 10px 0 0; padding: 12px; border-radius: 10px; background: #060a12;
      border: 1px solid var(--border); overflow-x: auto; font-size: 0.78rem; color: #cbd5e1;
      white-space: pre-wrap;
    }
    .thread-post {
      background: #060a12; border: 1px solid var(--border); border-radius: 10px;
      padding: 12px; margin-top: 10px; font-size: 0.86rem; white-space: pre-wrap;
    }
    .embed-img { width: 100%; height: auto; border-radius: 12px; border: 1px solid var(--border); margin-top: 10px; }
    select {
      background: #060a12; color: var(--text); border: 1px solid var(--border);
      padding: 7px 10px; border-radius: 8px; font-size: 0.84rem;
    }
    footer {
      margin-top: 36px; padding-top: 18px; border-top: 1px solid var(--border);
      display: flex; flex-wrap: wrap; justify-content: space-between; gap: 10px;
      color: var(--muted); font-size: 0.82rem;
    }
    footer a { color: var(--accent); text-decoration: none; }
  </style>
</head>
<body>
  <div class="wrap">
    <header>
      <div class="brand">
        <div class="logo">SP</div>
        <div>
          <h1>SolPulse — Solana Narrative Rotation &amp; Media Studio</h1>
          <div class="sub">Real-time Solana sector analytics, Mainnet RPC telemetry, live embeddable SVG charts &amp; daily X threads</div>
        </div>
      </div>
      <a class="cg-badge" href="https://www.coingecko.com/en/api" target="_blank" rel="noopener">Data by Coingecko API</a>
    </header>

    <section class="card" style="margin-top:20px" id="regime-card">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
        <span class="pill" id="regime-pill">LOADING LIVE PULSE...</span>
        <div style="display:flex;gap:8px;align-items:center">
          <span class="sub" id="updated-at">Syncing CoinGecko + Solana Mainnet RPC</span>
          <button class="btn" id="refresh-btn">Refresh Live</button>
        </div>
      </div>
      <h2 id="regime-headline" style="margin:10px 0 6px;font-size:1.35rem">Correlating Solana Mainnet throughput with narrative capital rotation...</h2>
      <p id="regime-summary" class="sub" style="margin:0;font-size:0.95rem"></p>
      <ul id="insights-list" style="margin:14px 0 0;padding-left:20px;font-size:0.9rem;color:#cbd5e1"></ul>
    </section>

    <section class="grid grid-4" id="kpi-grid">
      <div class="card"><div class="label">SOL Benchmark</div><div class="metric" id="kpi-sol">--</div><div class="sub" id="kpi-sol-chg">24h change</div></div>
      <div class="card"><div class="label">Solana Mainnet TPS</div><div class="metric" id="kpi-tps">--</div><div class="sub" id="kpi-nonvote">Non-vote TPS (live RPC)</div></div>
      <div class="card"><div class="label">Mainnet Epoch</div><div class="metric" id="kpi-epoch">--</div><div class="sub" id="kpi-supply">Circulating SOL ratio</div></div>
      <div class="card"><div class="label">Leading Narrative</div><div class="metric" id="kpi-leader">--</div><div class="sub" id="kpi-leader-sub">Momentum rank #1</div></div>
    </section>

    <section class="card" style="margin-top:18px">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
        <div>
          <div class="label">Sector Rotation Leaderboard</div>
          <div class="sub">Ranked by composite 24h momentum &amp; capital turnover velocity</div>
        </div>
        <span class="sub">Data by Coingecko API</span>
      </div>
      <div style="overflow-x:auto">
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Narrative Sector</th>
              <th>Avg 24h</th>
              <th>24h Volume</th>
              <th>Vol Share</th>
              <th>Turnover</th>
              <th>Sector Leader</th>
            </tr>
          </thead>
          <tbody id="sectors-body">
            <tr><td colspan="7" class="sub">Loading sector data...</td></tr>
          </tbody>
        </table>
      </div>
    </section>

    <section class="grid grid-2">
      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
          <div>
            <div class="label">Live Embeddable Media Studio</div>
            <div class="sub">Drop into Substack, Mirror, Ghost, Notion or GitHub — stays live after publishing</div>
          </div>
        </div>
        <img id="pulse-svg-preview" class="embed-img" src="/api/embed/pulse.svg" alt="Solana Daily Pulse Live Chart — Data by Coingecko API" />
        <div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap">
          <button class="btn btn-primary" id="copy-md-embed">Copy Markdown Embed</button>
          <button class="btn" id="copy-html-embed">Copy HTML Embed</button>
        </div>
        <pre id="embed-snippet"></pre>

        <div style="margin-top:16px;padding-top:14px;border-top:1px solid var(--border)">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
            <span class="label">Live Token Sparkline Card</span>
            <select id="token-select"></select>
          </div>
          <img id="token-svg-preview" class="embed-img" alt="Live Solana Token Card — Data by Coingecko API" />
        </div>
      </div>

      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
          <div>
            <div class="label">Daily Market Brief &amp; X Thread Studio</div>
            <div class="sub">1-click shareable data story compiled from live CoinGecko + Solana RPC data</div>
          </div>
          <div style="display:flex;gap:6px">
            <button class="btn btn-primary" id="copy-thread-btn">Copy X Thread</button>
            <button class="btn" id="copy-note-btn">Copy Markdown Brief</button>
          </div>
        </div>
        <div id="thread-container"></div>
        <details style="margin-top:14px">
          <summary class="sub" style="cursor:pointer;font-weight:600">Preview full Markdown Newsletter Note</summary>
          <pre id="markdown-note"></pre>
        </details>
      </div>
    </section>

    <footer>
      <div>Built for Solana × CoinGecko « Long Tail » Hackathon (Analytics, Data &amp; Media Track)</div>
      <div><a href="https://www.coingecko.com/en/api" target="_blank" rel="noopener">Data by Coingecko API</a> · Solana Mainnet RPC · Zero-Key Edge Resilient</div>
    </footer>
  </div>

  <script>
    const fmtUsd = (n) => {
      if (n == null || !isFinite(n)) return "n/a";
      if (Math.abs(n) >= 1e9) return "$" + (n / 1e9).toFixed(2) + "B";
      if (Math.abs(n) >= 1e6) return "$" + (n / 1e6).toFixed(2) + "M";
      if (Math.abs(n) >= 1e3) return "$" + (n / 1e3).toFixed(1) + "K";
      return "$" + n.toFixed(2);
    };
    const fmtPrice = (n) => {
      if (!n || !isFinite(n)) return "$0.00";
      if (n >= 100) return "$" + n.toFixed(2);
      if (n >= 1) return "$" + n.toFixed(3);
      if (n >= 0.01) return "$" + n.toFixed(4);
      return "$" + n.toFixed(7);
    };
    const fmtPct = (n) => (n == null || !isFinite(n)) ? "n/a" : (n >= 0 ? "+" : "") + n.toFixed(2) + "%";

    let latestBrief = null;

    async function loadAll() {
      const [pulseRes, briefRes] = await Promise.all([
        fetch("/api/pulse"),
        fetch("/api/brief")
      ]);
      const pulse = await pulseRes.json();
      const brief = await briefRes.json();
      latestBrief = brief;

      document.getElementById("regime-pill").textContent = pulse.regime + " · " + pulse.apiMode;
      document.getElementById("regime-headline").textContent = pulse.regimeHeadline;
      document.getElementById("regime-summary").textContent = pulse.regimeSummary;
      document.getElementById("updated-at").textContent = "Updated " + pulse.generatedAtUtc.slice(0, 19).replace("T", " ") + " UTC";

      const ul = document.getElementById("insights-list");
      ul.innerHTML = (pulse.insights || []).map((t) => "<li>" + t + "</li>").join("");

      document.getElementById("kpi-sol").textContent = fmtPrice(pulse.solPriceUsd);
      const solChg = document.getElementById("kpi-sol-chg");
      solChg.textContent = fmtPct(pulse.solChange24hPct) + " (24h)";
      solChg.className = "sub " + ((pulse.solChange24hPct ?? 0) >= 0 ? "pos" : "neg");

      document.getElementById("kpi-tps").textContent = pulse.network.liveTps != null ? pulse.network.liveTps.toLocaleString() : "n/a";
      document.getElementById("kpi-nonvote").textContent = (pulse.network.nonVoteTps != null ? pulse.network.nonVoteTps.toLocaleString() + " non-vote TPS" : "Solana Mainnet RPC");
      document.getElementById("kpi-epoch").textContent = pulse.network.epoch != null ? "Epoch " + pulse.network.epoch : "n/a";
      document.getElementById("kpi-supply").textContent = (pulse.network.epochProgressPct != null ? pulse.network.epochProgressPct.toFixed(1) + "% done · " : "") + (pulse.network.circulatingRatioPct != null ? pulse.network.circulatingRatioPct.toFixed(1) + "% circ." : "");

      document.getElementById("kpi-leader").textContent = pulse.leadingSector.label;
      document.getElementById("kpi-leader-sub").textContent = fmtPct(pulse.leadingSector.avgChange24hPct) + " avg · Top: " + pulse.leadingSector.leaderSymbol;

      const tbody = document.getElementById("sectors-body");
      tbody.innerHTML = pulse.sectors.map((s, i) => {
        const cls = (s.avgChange24hPct ?? 0) >= 0 ? "pos" : "neg";
        return "<tr>" +
          "<td>" + (i + 1) + "</td>" +
          "<td><strong>" + s.label + "</strong></td>" +
          "<td class='" + cls + "'><strong>" + fmtPct(s.avgChange24hPct) + "</strong></td>" +
          "<td>" + fmtUsd(s.totalVolume24hUsd) + "</td>" +
          "<td><div class='bar-bg'><div class='bar-fg' style='width:" + Math.min(100, s.volumeSharePct).toFixed(1) + "%'></div></div><span class='sub'>" + s.volumeSharePct.toFixed(1) + "%</span></td>" +
          "<td>" + s.turnoverVelocityPct.toFixed(1) + "%</td>" +
          "<td>" + s.leaderSymbol + " <span class='" + ((s.leaderChange24hPct ?? 0) >= 0 ? "pos" : "neg") + "'>" + fmtPct(s.leaderChange24hPct) + "</span></td>" +
          "</tr>";
      }).join("");

      const sel = document.getElementById("token-select");
      if (sel.options.length === 0) {
        pulse.assets.forEach((a) => {
          const opt = document.createElement("option");
          opt.value = a.mint;
          opt.textContent = a.symbol + " — " + a.name + " (" + a.sectorLabel + ")";
          sel.appendChild(opt);
        });
        sel.addEventListener("change", () => {
          document.getElementById("token-svg-preview").src = "/api/embed/token.svg?mint=" + encodeURIComponent(sel.value);
        });
      }
      if (sel.value) {
        document.getElementById("token-svg-preview").src = "/api/embed/token.svg?mint=" + encodeURIComponent(sel.value);
      }

      document.getElementById("embed-snippet").textContent = brief.embedMarkdownSnippet;
      document.getElementById("markdown-note").textContent = brief.markdownNote;
      document.getElementById("thread-container").innerHTML = brief.xThread
        .map((post) => "<div class='thread-post'>" + post.replace(/</g, "&lt;") + "</div>")
        .join("");
    }

    document.getElementById("refresh-btn").addEventListener("click", () => {
      document.getElementById("pulse-svg-preview").src = "/api/embed/pulse.svg?t=" + Date.now();
      loadAll();
    });
    document.getElementById("copy-md-embed").addEventListener("click", () => {
      if (latestBrief) {
        navigator.clipboard?.writeText(latestBrief.embedMarkdownSnippet);
        document.getElementById("embed-snippet").textContent = latestBrief.embedMarkdownSnippet;
      }
    });
    document.getElementById("copy-html-embed").addEventListener("click", () => {
      if (latestBrief) {
        navigator.clipboard?.writeText(latestBrief.embedHtmlSnippet);
        document.getElementById("embed-snippet").textContent = latestBrief.embedHtmlSnippet;
      }
    });
    document.getElementById("copy-thread-btn").addEventListener("click", () => {
      if (latestBrief) navigator.clipboard?.writeText(latestBrief.xThread.join("\\n\\n---\\n\\n"));
    });
    document.getElementById("copy-note-btn").addEventListener("click", () => {
      if (latestBrief) navigator.clipboard?.writeText(latestBrief.markdownNote);
    });

    loadAll();
  </script>
</body>
</html>`;
}
