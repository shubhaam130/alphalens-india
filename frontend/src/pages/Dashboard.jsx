import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { api } from "../lib/api";
import { shortSymbol } from "../lib/format";
import StockTile from "../components/StockTile";
import SummaryCards from "../components/SummaryCards";
import StockDetailPanel from "../components/StockDetailPanel";
import { TileSkeleton } from "../components/Skeletons";

const FILTERS = ["all", "bullish", "neutral", "bearish"];

export default function Dashboard() {
  const [stocks,  setStocks]  = useState([]);
  const [loading, setLoading] = useState(true);
  const [active,  setActive]  = useState(null);
  const [filter,  setFilter]  = useState("all");

  useEffect(() => {
    api.stocks().then(setStocks).finally(() => setLoading(false));
  }, []);

  const shown = filter === "all" ? stocks : stocks.filter(s => s.label === filter);

  return (
    <div style={{ maxWidth: 1600, margin: "0 auto", padding: "2rem 1.5rem" }}>

      {/* Ticker tape */}
      {!loading && stocks.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 100, damping: 15 }}
          style={{
            overflow: "hidden",
            borderTop: "1px solid var(--al-border)",
            borderBottom: "1px solid var(--al-border)",
            padding: "10px 0",
            marginBottom: "2rem",
          }}>
          <div className="al-marquee-track font-mono-num" style={{ fontSize: 12, gap: "2rem", display: "inline-flex" }}>
            {[...stocks, ...stocks].map((s, i) => (
              <motion.span
                key={i}
                whileHover={{ scale: 1.05 }}
                style={{ display: "flex", alignItems: "center", gap: 10, color: "var(--al-fg-soft)" }}>
                <span style={{ fontWeight: 700, color: "var(--al-fg)" }}>{shortSymbol(s.symbol)}</span>
                <span>₹{s.current_price?.toFixed(2)}</span>
                <span style={{ color: (s.change_pct || 0) >= 0 ? "var(--al-bullish)" : "var(--al-bearish)" }}>
                  {(s.change_pct || 0) >= 0 ? "▲" : "▼"} {Math.abs(s.change_pct || 0).toFixed(2)}%
                </span>
                <span style={{ color: "var(--al-border-strong)" }}>│</span>
              </motion.span>
            ))}
          </div>
        </motion.div>
      )}

      {/* Hero section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          type: "spring",
          stiffness: 80,
          damping: 20,
          duration: 0.6,
        }}
        style={{ marginBottom: "2.5rem" }}>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1, duration: 0.4 }}
          style={{
            fontSize: 10,
            textTransform: "uppercase",
            letterSpacing: "0.3em",
            fontWeight: 600,
            color: "var(--al-bullish)",
            marginBottom: 12,
          }}>
          Sentiment Intelligence · NSE 20
        </motion.div>
        <motion.h1
          className="font-display"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, duration: 0.6 }}
          style={{
            fontSize: "clamp(2rem, 5vw, 3.5rem)",
            fontWeight: 700,
            lineHeight: 1.15,
            color: "var(--al-fg)",
            margin: 0,
          }}>
          The pulse of Indian markets,<br />
          <motion.span
            animate={{ color: ["var(--al-bullish)", "#5DCAA5", "var(--al-bullish)"] }}
            transition={{ duration: 3, repeat: Infinity }}
            style={{ color: "var(--al-bullish)" }}>
            decoded
          </motion.span>{" "}
          in real time.
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          style={{
            marginTop: 16,
            fontSize: 15,
            color: "var(--al-fg-soft)",
            maxWidth: 620,
            lineHeight: 1.7,
          }}>
          AlphaLens fuses 90 days of price action with news-level NLP sentiment across
          twenty of India's most traded tickers — so you see conviction before the tape moves.
        </motion.p>
      </motion.div>

      {/* Summary cards */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3, duration: 0.5 }}
        style={{ marginBottom: "2rem" }}>
        <SummaryCards stocks={stocks} />
      </motion.div>

      {/* Filter bar + heatmap */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.5 }}
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 12,
          marginBottom: 16,
        }}>
        <h2
          className="font-display"
          style={{ fontSize: "1.4rem", fontWeight: 600, margin: 0, color: "var(--al-fg)" }}>
          Sentiment Heatmap
        </h2>
        <motion.div
          layout
          style={{
            display: "flex",
            gap: 4,
            background: "var(--al-panel)",
            padding: 4,
            borderRadius: 10,
          }}>
          {FILTERS.map((f, i) => (
            <motion.button
              key={f}
              onClick={() => setFilter(f)}
              layout
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 + i * 0.05 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              style={{
                padding: "5px 14px",
                borderRadius: 8,
                border: "none",
                cursor: "pointer",
                fontSize: 12,
                fontWeight: filter === f ? 600 : 400,
                textTransform: "capitalize",
                background: filter === f ? "var(--al-bullish)" : "transparent",
                color: filter === f ? "white" : "var(--al-fg-soft)",
                transition: "all 0.15s",
              }}>
              {f === "all" ? "All" : f}
            </motion.button>
          ))}
        </motion.div>
      </motion.div>

      <motion.div
        layout
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(170px, 1fr))",
          gap: 14,
        }}>
        {loading ? (
          <TileSkeleton count={20} />
        ) : (
          shown.map((s, i) => (
            <motion.div
              key={s.symbol}
              layout
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: i * 0.02 }}>
              <StockTile stock={s} index={i} onClick={() => setActive(s.symbol)} />
            </motion.div>
          ))
        )}
      </motion.div>

      <StockDetailPanel symbol={active} onClose={() => setActive(null)} />
    </div>
  );
}
