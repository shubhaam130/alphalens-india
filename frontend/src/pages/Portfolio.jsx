import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { Upload, Download, ArrowUpRight, ArrowDownRight, FileText } from "lucide-react";
import { api } from "../lib/api";
import { fmtINR, fmtPct, fmtScore, sentimentColor, shortSymbol } from "../lib/format";

const SAMPLE_CSV = `symbol,quantity,avg_buy_price
RELIANCE,10,2800
TCS,5,3800
HDFCBANK,20,1500
INFY,15,1600
MARUTI,3,11500
TATAMOTORS,25,900
SUNPHARMA,12,1650
ASIANPAINT,8,2400`;

function parseCsv(text) {
  const lines = text.trim().split("\n");
  const headers = lines[0].toLowerCase().replace(/\s/g,"_").split(",");
  return lines.slice(1).map(l => {
    const vals = l.split(",");
    const row = {};
    headers.forEach((h, i) => row[h.trim()] = vals[i]?.trim());
    return { symbol: (row.symbol||"").toUpperCase(), quantity: Number(row.quantity||0), avg_buy_price: Number(row.avg_buy_price||0) };
  }).filter(r => r.symbol && r.quantity > 0 && r.avg_buy_price > 0);
}

const recColor = r => r?.includes("Strong Buy") ? "var(--al-bullish)" : r?.includes("Bearish") ? "var(--al-bearish)" : "var(--al-neutral)";

export default function Portfolio() {
  const [result,  setResult]  = useState(null);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState(null);
  const fileRef = useRef(null);

  const run = async (holdings) => {
    setLoading(true); setError(null);
    try { setResult(await api.analyzePortfolio(holdings)); }
    catch (e) { setError(e?.response?.data?.detail || "Analysis failed. Check symbol names."); }
    finally { setLoading(false); }
  };

  const handleFile = f => {
    const reader = new FileReader();
    reader.onload = e => {
      const holdings = parseCsv(e.target.result);
      if (!holdings.length) { setError("No valid rows found. Format: symbol,quantity,avg_buy_price"); return; }
      run(holdings);
    };
    reader.readAsText(f);
  };

  const downloadSample = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([SAMPLE_CSV], { type: "text/csv" }));
    a.download = "alphalens_sample_portfolio.csv";
    a.click();
  };

  const downloadReport = () => {
    if (!result) return;
    const html = `<!DOCTYPE html><html><head><title>AlphaLens Portfolio Report</title>
    <style>body{font-family:sans-serif;padding:2rem;background:#fff;color:#111}
    h1{color:#1D9E75}table{border-collapse:collapse;width:100%}
    th,td{border:1px solid #ddd;padding:8px 12px;text-align:left}
    th{background:#f5f5f5}.bull{color:#158a60}.bear{color:#c04a22}</style></head>
    <body><h1>AlphaLens India — Portfolio Report</h1>
    <p>Generated: ${new Date().toLocaleString()}</p>
    <h2>Summary</h2>
    <p>Portfolio Value: ${fmtINR(result.total_value)} | P&L: ${fmtPct(result.total_pnl_pct)} |
    Sentiment: ${fmtScore(result.weighted_sentiment)} | Bullish: ${result.bullish_count} | Bearish: ${result.bearish_count}</p>
    <h2>Holdings</h2><table><tr><th>Symbol</th><th>Qty</th><th>Avg Buy</th><th>Current</th><th>P&L %</th><th>Sentiment</th><th>Recommendation</th></tr>
    ${result.rows.map(r => `<tr><td><b>${shortSymbol(r.symbol)}</b></td><td>${r.quantity}</td>
    <td>${fmtINR(r.avg_buy)}</td><td>${fmtINR(r.current_price)}</td>
    <td class="${r.pnl_pct>=0?'bull':'bear'}">${fmtPct(r.pnl_pct)}</td>
    <td>${fmtScore(r.sentiment)}</td><td>${r.recommendation}</td></tr>`).join("")}
    </table><br/><small>AlphaLens India · For research use only — not investment advice</small></body></html>`;
    const w = window.open("", "_blank");
    w.document.write(html); w.document.close(); w.print();
  };

  return (
    <div style={{ maxWidth: 1600, margin: "0 auto", padding: "2rem 1.5rem" }}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 80, damping: 20 }}
        style={{ marginBottom: "2rem" }}>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
          style={{
            fontSize: 10,
            textTransform: "uppercase",
            letterSpacing: "0.3em",
            fontWeight: 600,
            color: "var(--al-bullish)",
            marginBottom: 10,
          }}>
          Portfolio Intelligence
        </motion.div>
        <motion.h1
          className="font-display"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          style={{
            fontSize: "clamp(1.8rem,4vw,3rem)",
            fontWeight: 700,
            margin: 0,
          }}>
          Your holdings,{" "}
          <span style={{ color: "var(--al-bullish)" }}>sentiment-weighted</span>.
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          style={{
            marginTop: 12,
            fontSize: 14,
            color: "var(--al-fg-soft)",
            maxWidth: 580,
            lineHeight: 1.7,
          }}>
          Upload a CSV with your holdings to get per-stock signals, P&L analysis, weighted sentiment score,
          and recommendations.
        </motion.p>
      </motion.div>

      {/* Upload panel */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.3, type: "spring", stiffness: 100, damping: 15 }}
        className="al-card"
        style={{ padding: "1.5rem", marginBottom: "1.5rem" }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
          <motion.button
            onClick={() => fileRef.current?.click()}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              padding: "10px 20px",
              borderRadius: 8,
              background: "var(--al-bullish)",
              color: "white",
              border: "none",
              cursor: "pointer",
              fontSize: 13,
              fontWeight: 600,
            }}>
            <Upload size={15} /> Upload CSV
          </motion.button>
          <input
            ref={fileRef}
            type="file"
            accept=".csv"
            style={{ display: "none" }}
            onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
          />
          <motion.button
            onClick={() => run(parseCsv(SAMPLE_CSV))}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            style={{
              padding: "10px 20px",
              borderRadius: 8,
              background: "var(--al-panel)",
              color: "var(--al-fg)",
              border: "none",
              cursor: "pointer",
              fontSize: 13,
              fontWeight: 600,
            }}>
            Load Sample Portfolio
          </motion.button>
          <motion.button
            onClick={downloadSample}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              padding: "8px 14px",
              borderRadius: 8,
              background: "transparent",
              color: "var(--al-fg-soft)",
              border: "1px solid var(--al-border)",
              cursor: "pointer",
              fontSize: 12,
            }}>
            <Download size={13} /> sample.csv
          </motion.button>
          {result && (
            <motion.button
              onClick={downloadReport}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                padding: "8px 14px",
                borderRadius: 8,
                background: "transparent",
                color: "var(--al-purple)",
                border: "1px solid var(--al-purple)",
                cursor: "pointer",
                fontSize: 12,
                fontWeight: 600,
                marginLeft: "auto",
              }}>
              <FileText size={13} /> Download Report
            </motion.button>
          )}
        </div>
        <div style={{ marginTop: 8, fontSize: 11, color: "var(--al-fg-muted)" }}>
          CSV format:{" "}
          <code
            style={{
              background: "var(--al-panel)",
              padding: "1px 6px",
              borderRadius: 4,
            }}>
            symbol,quantity,avg_buy_price
          </code>
        </div>
        {error && (
          <div
            style={{
              marginTop: 10,
              padding: "10px 14px",
              borderRadius: 8,
              fontSize: 13,
              background: "rgba(216,90,48,0.12)",
              color: "var(--al-bearish)",
              border: "1px solid rgba(216,90,48,0.3)",
            }}>
            {error}
          </div>
        )}
      </motion.div>

      {loading && (
        <div className="al-skeleton" style={{ height: 300, borderRadius: 12 }} />
      )}

      {result && !loading && (
        <>
          {/* Summary */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 14, marginBottom: "1.5rem" }}>
            {[
              { label: "Portfolio Value", val: fmtINR(result.total_value), color: "var(--al-fg)" },
              { label: "Total P&L", val: fmtPct(result.total_pnl_pct), color: result.total_pnl_pct >= 0 ? "var(--al-bullish)" : "var(--al-bearish)" },
              { label: "Weighted Sentiment", val: fmtScore(result.weighted_sentiment),
                color: result.weighted_sentiment > 0.1 ? "var(--al-bullish)" : result.weighted_sentiment < -0.1 ? "var(--al-bearish)" : "var(--al-neutral)" },
              { label: "Bullish / Bearish", val: `${result.bullish_count} / ${result.bearish_count}`, color: "var(--al-fg)" },
            ].map((c, i) => (
              <div key={c.label} className="al-card" style={{ padding: "1.1rem",
                animation: `count-up 0.4s ease-out ${i*60}ms forwards`, opacity: 0 }}>
                <div style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.18em",
                  color: "var(--al-fg-muted)", fontWeight: 500, marginBottom: 6 }}>{c.label}</div>
                <div className="font-mono-num" style={{ fontSize: "1.6rem", fontWeight: 600, color: c.color }}>{c.val}</div>
              </div>
            ))}
          </div>

          {/* Table */}
          <div className="al-card" style={{ overflow: "hidden" }}>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                <thead>
                  <tr style={{ background: "var(--al-panel)" }}>
                    {["Symbol","Qty","Avg Buy","Current","P&L %","Sentiment","Signal","Recommendation"].map(h => (
                      <th key={h} style={{ padding: "10px 14px", textAlign: "left", fontSize: 10,
                        textTransform: "uppercase", letterSpacing: "0.16em", color: "var(--al-fg-soft)", fontWeight: 600 }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {result.rows.map((r, i) => {
                    const pColor = r.pnl_pct >= 0 ? "var(--al-bullish)" : "var(--al-bearish)";
                    const sColor = sentimentColor(r.sentiment_label);
                    return (
                      <tr key={r.symbol} style={{ borderTop: "1px solid var(--al-border)",
                        animation: `count-up 0.35s ease-out ${i*40}ms forwards`, opacity: 0 }}
                        onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.03)"}
                        onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                        <td style={{ padding: "12px 14px" }}>
                          <div className="font-display" style={{ fontWeight: 600, fontSize: 14 }}>{shortSymbol(r.symbol)}</div>
                          <div style={{ fontSize: 11, color: "var(--al-fg-muted)" }}>{r.name}</div>
                        </td>
                        <td className="font-mono-num" style={{ padding: "12px 14px" }}>{r.quantity}</td>
                        <td className="font-mono-num" style={{ padding: "12px 14px" }}>{fmtINR(r.avg_buy)}</td>
                        <td className="font-mono-num" style={{ padding: "12px 14px" }}>{fmtINR(r.current_price)}</td>
                        <td className="font-mono-num" style={{ padding: "12px 14px", color: pColor, fontWeight: 600 }}>
                          <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                            {r.pnl_pct >= 0 ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                            {fmtPct(r.pnl_pct)}
                          </span>
                        </td>
                        <td className="font-mono-num" style={{ padding: "12px 14px", color: sColor }}>{fmtScore(r.sentiment)}</td>
                        <td style={{ padding: "12px 14px" }}>
                          <span style={{ padding: "2px 8px", borderRadius: 6, fontSize: 10, fontWeight: 700,
                            textTransform: "uppercase", letterSpacing: "0.12em",
                            background: `${sColor}22`, color: sColor, border: `1px solid ${sColor}44` }}>
                            {r.sentiment_label}
                          </span>
                        </td>
                        <td style={{ padding: "12px 14px", fontSize: 12, fontWeight: 600, color: recColor(r.recommendation) }}>
                          {r.recommendation}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
