import { useEffect, useState } from "react";
import { X, Newspaper, Zap, BarChart2 } from "lucide-react";
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip,
  CartesianGrid, ReferenceLine, BarChart, Bar, Cell,
} from "recharts";
import { api } from "../lib/api";
import { fmtDate, fmtINR, fmtPct, fmtScore, sentimentColor, shortSymbol } from "../lib/format";

const AXIS = { fontSize: 10, fontFamily: "JetBrains Mono, monospace", fill: "var(--al-fg-muted)" };

function ChartTip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="al-glass" style={{ padding: "8px 12px", borderRadius: 8, fontSize: 11 }}>
      <div style={{ color: "var(--al-fg-muted)", marginBottom: 4 }}>{fmtDate(label)}</div>
      {payload.map(p => (
        <div key={p.dataKey} style={{ color: p.color, display: "flex", alignItems: "center", gap: 6 }}>
          <span style={{ width: 6, height: 6, borderRadius: "50%", background: p.color, display: "inline-block" }} />
          {p.name}: {p.dataKey === "close" ? fmtINR(p.value) : Number(p.value).toFixed(4)}
        </div>
      ))}
    </div>
  );
}

export default function StockDetailPanel({ symbol, onClose }) {
  const [detail,  setDetail]  = useState(null);
  const [insight, setInsight] = useState(null);
  const [loading, setLoading] = useState(false);
  const [tab, setTab]         = useState("chart"); // chart | insight

  useEffect(() => {
    if (!symbol) return;
    setLoading(true); setDetail(null); setInsight(null);
    Promise.all([api.stockDetail(symbol), api.insight(symbol)])
      .then(([d, ins]) => { setDetail(d); setInsight(ins); })
      .finally(() => setLoading(false));
  }, [symbol]);

  // merge series
  const merged = detail ? (() => {
    const pm = Object.fromEntries((detail.prices || []).map(p => [p.date, p.close]));
    return (detail.sentiment || []).map(s => ({ date: s.date, score: s.score, close: pm[s.date] ?? null }));
  })() : [];

  const lColor = detail ? sentimentColor(detail.label) : "var(--al-neutral)";

  if (!symbol) return null;

  return (
    <>
      {/* Scrim */}
      <div onClick={onClose} style={{ position: "fixed", inset: 0, zIndex: 40,
        background: "rgba(10,10,25,0.7)", backdropFilter: "blur(4px)" }} />

      {/* Panel */}
      <div style={{ position: "fixed", right: 0, top: 0, bottom: 0, zIndex: 50,
        width: "min(680px, 100vw)", overflowY: "auto",
        background: "var(--al-card)", borderLeft: "1px solid var(--al-border-strong)",
        animation: "slideIn 0.28s cubic-bezier(0.22,1,0.36,1) forwards" }}>

        <style>{`
          @keyframes slideIn { from { transform: translateX(100%); } to { transform: translateX(0); } }
        `}</style>

        {/* Header */}
        <div className="al-glass" style={{ position: "sticky", top: 0, zIndex: 10, padding: "1rem 1.25rem",
          display: "flex", justifyContent: "space-between", alignItems: "center",
          borderBottom: "1px solid var(--al-border)" }}>
          <div>
            <div style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.2em", color: "var(--al-fg-muted)" }}>
              {detail?.sector || "Loading…"}
            </div>
            <div className="font-display" style={{ fontSize: 20, fontWeight: 600, color: "var(--al-fg)" }}>
              {detail ? `${shortSymbol(detail.symbol)} · ${detail.name}` : shortSymbol(symbol)}
            </div>
          </div>
          <button onClick={onClose} style={{ width: 36, height: 36, borderRadius: 8, display: "grid",
            placeItems: "center", background: "var(--al-panel)", border: "none", cursor: "pointer", color: "var(--al-fg)" }}>
            <X size={16} />
          </button>
        </div>

        {loading && (
          <div style={{ padding: "1.25rem", display: "flex", flexDirection: "column", gap: 12 }}>
            {[200, 280, 160, 120].map((h, i) => <div key={i} className="al-skeleton" style={{ height: h }} />)}
          </div>
        )}

        {detail && (
          <div style={{ padding: "1.25rem", display: "flex", flexDirection: "column", gap: 16 }}>

            {/* Score hero */}
            <div className="al-card" style={{ padding: "1.25rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.2em", color: "var(--al-fg-muted)" }}>7-Day Sentiment Score</div>
                <div className="font-mono-num" style={{ fontSize: "2.8rem", fontWeight: 600, color: lColor, lineHeight: 1.1, marginTop: 4 }}>
                  {fmtScore(detail.final_score)}
                </div>
              </div>
              <div>
                <span style={{ padding: "4px 14px", borderRadius: 8, fontSize: 11, fontWeight: 700, textTransform: "uppercase",
                  letterSpacing: "0.15em", background: `${lColor}22`, color: lColor, border: `1px solid ${lColor}44` }}>
                  {detail.label}
                </span>
                <div className="font-mono-num" style={{ fontSize: 24, fontWeight: 600, color: "var(--al-fg)", marginTop: 8, textAlign: "right" }}>
                  {fmtINR(detail.prices?.[detail.prices.length - 1]?.close)}
                </div>
              </div>
            </div>

            {/* Tabs */}
            <div style={{ display: "flex", gap: 6, padding: "4px", background: "var(--al-panel)", borderRadius: 10 }}>
              {[["chart", "Price vs Sentiment", BarChart2], ["insight", "AI Insight", Zap]].map(([k, lbl, Icon]) => (
                <button key={k} onClick={() => setTab(k)}
                  style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
                    padding: "6px 12px", borderRadius: 8, border: "none", cursor: "pointer", fontSize: 12, fontWeight: 600,
                    background: tab === k ? "var(--al-card)" : "transparent",
                    color: tab === k ? "var(--al-fg)" : "var(--al-fg-soft)" }}>
                  <Icon size={13} /> {lbl}
                </button>
              ))}
            </div>

            {/* Dual-axis chart */}
            {tab === "chart" && (
              <>
                <div className="al-card" style={{ padding: "1rem" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                    <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.18em",
                      color: "var(--al-fg-soft)", fontWeight: 600 }}>Price vs Sentiment · 90d</div>
                    <div style={{ display: "flex", gap: 12, fontSize: 10, color: "var(--al-fg-muted)" }}>
                      <span>━ Price</span>
                      <span style={{ color: lColor }}>╌ Sentiment</span>
                    </div>
                  </div>
                  <ResponsiveContainer width="100%" height={250}>
                    <LineChart data={merged} margin={{ top: 4, right: 8, left: -12, bottom: 0 }}>
                      <CartesianGrid stroke="var(--al-border)" strokeDasharray="3 3" />
                      <XAxis dataKey="date" tickFormatter={fmtDate} tick={AXIS} stroke="var(--al-border)" minTickGap={28} />
                      <YAxis yAxisId="l" tick={AXIS} stroke="var(--al-border)" domain={["dataMin - 20", "dataMax + 20"]} />
                      <YAxis yAxisId="r" orientation="right" tick={AXIS} stroke="var(--al-border)" domain={[-1, 1]} />
                      <Tooltip content={<ChartTip />} />
                      <ReferenceLine yAxisId="r" y={0} stroke="var(--al-border-strong)" strokeDasharray="2 2" />
                      <Line yAxisId="l" type="monotone" dataKey="close"  name="Price"     stroke="#ffffff" strokeWidth={1.8} dot={false} />
                      <Line yAxisId="r" type="monotone" dataKey="score"  name="Sentiment" stroke={lColor} strokeWidth={1.5} strokeDasharray="5 3" dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>

                {/* SHAP */}
                <div className="al-card" style={{ padding: "1rem" }}>
                  <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.18em",
                    color: "var(--al-fg-soft)", fontWeight: 600, marginBottom: 12 }}>Signal Contributors</div>
                  <ResponsiveContainer width="100%" height={190}>
                    <BarChart data={detail.contributors} layout="vertical" margin={{ top: 0, right: 16, left: 8, bottom: 0 }}>
                      <CartesianGrid stroke="var(--al-border)" strokeDasharray="2 2" horizontal={false} />
                      <XAxis type="number" domain={[-0.5, 0.5]} tick={AXIS} stroke="var(--al-border)" />
                      <YAxis type="category" dataKey="label" tick={{ ...AXIS, fill: "var(--al-fg-soft)" }}
                        stroke="var(--al-border)" width={130} />
                      <Tooltip cursor={{ fill: "rgba(255,255,255,0.04)" }}
                        content={({ active, payload }) => {
                          if (!active || !payload?.length) return null;
                          const p = payload[0].payload;
                          return <div className="al-glass" style={{ padding: "6px 10px", borderRadius: 6, fontSize: 11 }}>
                            <div style={{ color: "var(--al-fg-muted)" }}>{p.label}</div>
                            <div style={{ color: p.weight >= 0 ? "var(--al-bullish)" : "var(--al-bearish)" }}>{fmtScore(p.weight)}</div>
                          </div>;
                        }} />
                      <ReferenceLine x={0} stroke="var(--al-border-strong)" />
                      <Bar dataKey="weight" radius={[3, 3, 3, 3]}>
                        {(detail.contributors || []).map((c, i) => (
                          <Cell key={i} fill={c.weight >= 0 ? "var(--al-bullish)" : "var(--al-bearish)"} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </>
            )}

            {/* Insight tab */}
            {tab === "insight" && insight && (
              <div className="al-card" style={{ padding: "1.25rem", borderLeft: `4px solid var(--al-purple)` }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                  <Zap size={14} color="var(--al-purple)" />
                  <span style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase",
                    letterSpacing: "0.18em", color: "var(--al-purple)" }}>AlphaLens Insight</span>
                  <span style={{ marginLeft: "auto", fontSize: 10, padding: "2px 8px", borderRadius: 6,
                    background: insight.confidence === "High" ? "var(--al-bullish)33" : "var(--al-neutral)33",
                    color: insight.confidence === "High" ? "var(--al-bullish)" : "var(--al-neutral)",
                    fontWeight: 600, textTransform: "uppercase" }}>
                    {insight.confidence} Confidence
                  </span>
                </div>
                <p style={{ fontSize: 14, lineHeight: 1.7, color: "var(--al-fg)" }}>{insight.insight}</p>
                <div style={{ display: "flex", gap: 16, marginTop: 16 }}>
                  {[["Sentiment Score", fmtScore(insight.sentiment_score)],
                    ["Price Momentum", fmtPct(insight.price_momentum)]].map(([k, v]) => (
                    <div key={k} style={{ flex: 1, background: "var(--al-panel)", borderRadius: 8, padding: "10px 12px" }}>
                      <div style={{ fontSize: 10, color: "var(--al-fg-muted)", textTransform: "uppercase", letterSpacing: "0.15em" }}>{k}</div>
                      <div className="font-mono-num" style={{ fontSize: 18, fontWeight: 600, color: "var(--al-fg)", marginTop: 4 }}>{v}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* News */}
            <div className="al-card" style={{ padding: "1rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, fontWeight: 600,
                textTransform: "uppercase", letterSpacing: "0.18em", color: "var(--al-fg-soft)", marginBottom: 12 }}>
                <Newspaper size={13} /> Recent Headlines
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {(detail.news || []).map(n => {
                  const nc = sentimentColor(n.sentiment_label);
                  return (
                    <div key={n.id} style={{ display: "flex", gap: 10, padding: "10px 12px", borderRadius: 8,
                      background: "var(--al-panel)", border: "1px solid var(--al-border)" }}>
                      <div style={{ width: 6, height: 6, borderRadius: "50%", background: nc, marginTop: 5, flexShrink: 0 }} />
                      <div>
                        <div style={{ fontSize: 13, color: "var(--al-fg)", lineHeight: 1.5 }}>{n.title}</div>
                        <div style={{ fontSize: 10, color: "var(--al-fg-muted)", marginTop: 4, display: "flex", gap: 8 }}>
                          <span>{n.publisher}</span><span>·</span><span>{fmtDate(n.published_at)}</span>
                          <span style={{ marginLeft: "auto", color: nc, fontWeight: 600, textTransform: "uppercase" }}>
                            {n.sentiment_label} {fmtScore(n.sentiment_score)}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
