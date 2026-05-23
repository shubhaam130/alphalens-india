import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { TrendingUp, TrendingDown, AlertTriangle } from "lucide-react";
import { api } from "../lib/api";
import { shortSymbol, fmtPct, fmtScore } from "../lib/format";
import { CardSkeleton } from "../components/Skeletons";

const TYPE_CONFIG = {
  bullish_opportunity: { label: "Bullish Opportunity", color: "var(--al-bullish)", Icon: TrendingUp },
  bearish_divergence:  { label: "Bearish Divergence",  color: "var(--al-bearish)", Icon: TrendingDown },
};

export default function Signals() {
  const [signals, setSignals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter,  setFilter]  = useState("all");

  useEffect(() => {
    api.signals().then(setSignals).finally(() => setLoading(false));
  }, []);

  const shown = filter === "all" ? signals :
    filter === "bullish" ? signals.filter(s => s.divergence_type === "bullish_opportunity") :
    signals.filter(s => s.divergence_type === "bearish_divergence");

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
          Divergence Scanner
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
          Price vs sentiment{" "}
          <span style={{ color: "var(--al-bullish)" }}>divergences</span>.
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
          When price moves one way and sentiment moves another, a reversal is often near.
          These are the stocks where conviction and price have parted ways.
        </motion.p>
      </motion.div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        style={{
          display: "flex",
          gap: 8,
          marginBottom: "1.5rem",
          alignItems: "center",
        }}>
        {[
          ["all", "All Signals"],
          ["bullish", "Bullish Only"],
          ["bearish", "Bearish Only"],
        ].map(([k, lbl], i) => (
          <motion.button
            key={k}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 + i * 0.05 }}
            onClick={() => setFilter(k)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            style={{
              padding: "6px 16px",
              borderRadius: 8,
              border: "none",
              cursor: "pointer",
              fontSize: 12,
              fontWeight: filter === k ? 600 : 400,
              background: filter === k ? "var(--al-bullish)" : "var(--al-panel)",
              color: filter === k ? "white" : "var(--al-fg-soft)",
              transition: "all 0.2s",
            }}>
            {lbl}
          </motion.button>
        ))}
        <span style={{ marginLeft: "auto", fontSize: 12, color: "var(--al-fg-muted)" }}>
          {shown.length} signal{shown.length !== 1 ? "s" : ""} found
        </span>
      </motion.div>

      {loading ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {[1, 2, 3].map((i) => (
            <CardSkeleton key={i} height={100} />
          ))}
        </div>
      ) : shown.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="al-card"
          style={{
            padding: "3rem",
            textAlign: "center",
            color: "var(--al-fg-muted)",
          }}>
          <AlertTriangle size={32} style={{ margin: "0 auto 1rem", opacity: 0.4 }} />
          <p>No divergences detected in current market conditions.</p>
        </motion.div>
      ) : (
        <motion.div
          layout
          style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {shown.map((s, i) => {
            const cfg = TYPE_CONFIG[s.divergence_type] || TYPE_CONFIG.bearish_divergence;
            return (
              <motion.div
                key={s.symbol}
                layout
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{
                  type: "spring",
                  stiffness: 100,
                  damping: 15,
                  delay: i * 0.05,
                }}
                whileHover={{ scale: 1.02, x: 8 }}
                className="al-card"
                style={{
                  padding: "1.25rem",
                  borderLeft: `4px solid ${cfg.color}`,
                  cursor: "pointer",
                }}>
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: 12,
                    alignItems: "flex-start",
                  }}>
                  {/* Rank + symbol */}
                  <div style={{ display: "flex", alignItems: "center", gap: 12, flex: "0 0 auto" }}>
                    <div
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: 8,
                        background: `${cfg.color}22`,
                        display: "grid",
                        placeItems: "center",
                        color: cfg.color,
                        fontWeight: 700,
                        fontSize: 13,
                      }}>
                      {i + 1}
                    </div>
                    <div>
                      <div className="font-display" style={{ fontSize: 17, fontWeight: 600 }}>
                        {shortSymbol(s.symbol)}
                      </div>
                      <div style={{ fontSize: 11, color: "var(--al-fg-muted)" }}>{s.sector}</div>
                    </div>
                  </div>

                  {/* Type badge */}
                  <span
                    style={{
                      padding: "4px 12px",
                      borderRadius: 6,
                      fontSize: 11,
                      fontWeight: 700,
                      textTransform: "uppercase",
                      letterSpacing: "0.12em",
                      background: `${cfg.color}22`,
                      color: cfg.color,
                      border: `1px solid ${cfg.color}44`,
                      display: "flex",
                      alignItems: "center",
                      gap: 5,
                      alignSelf: "center",
                    }}>
                    <cfg.Icon size={12} /> {cfg.label}
                  </span>

                  {/* Score bar */}
                  <div style={{ flex: 1, minWidth: 140 }}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        fontSize: 10,
                        color: "var(--al-fg-muted)",
                        marginBottom: 4,
                      }}>
                      <span>Divergence Score</span>
                      <span style={{ color: cfg.color, fontWeight: 600 }}>
                        {s.divergence_score}/100
                      </span>
                    </div>
                    <div style={{ height: 6, background: "var(--al-panel)", borderRadius: 3, overflow: "hidden" }}>
                      <motion.div
                        initial={{ width: "0%" }}
                        animate={{ width: `${s.divergence_score}%` }}
                        transition={{
                          type: "spring",
                          stiffness: 50,
                          damping: 20,
                          delay: 0.2 + i * 0.05,
                        }}
                        style={{
                          height: "100%",
                          background: cfg.color,
                          borderRadius: 3,
                        }}
                      />
                    </div>
                  </div>

                  {/* Stats */}
                  <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
                    {[
                      ["Price Trend", fmtPct(s.price_trend)],
                      ["Sent. Trend", fmtScore(s.sentiment_trend)],
                    ].map(([k, v]) => (
                      <div key={k}>
                        <div
                          style={{
                            fontSize: 9,
                            textTransform: "uppercase",
                            letterSpacing: "0.15em",
                            color: "var(--al-fg-muted)",
                          }}>
                          {k}
                        </div>
                        <div className="font-mono-num" style={{ fontSize: 14, fontWeight: 600, color: "var(--al-fg)" }}>
                          {v}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Reason + Action */}
                <div style={{ marginTop: 12, display: "flex", gap: 12, flexWrap: "wrap" }}>
                  <div
                    style={{
                      flex: 1,
                      fontSize: 13,
                      color: "var(--al-fg-soft)",
                      lineHeight: 1.5,
                    }}>
                    💡 {s.reason}
                  </div>
                  <div
                    style={{
                      padding: "5px 14px",
                      borderRadius: 8,
                      fontSize: 12,
                      fontWeight: 600,
                      background: `${cfg.color}18`,
                      color: cfg.color,
                      border: `1px solid ${cfg.color}33`,
                      alignSelf: "center",
                      whiteSpace: "nowrap",
                    }}>
                    {s.action}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      )}
    </div>
  );
}
