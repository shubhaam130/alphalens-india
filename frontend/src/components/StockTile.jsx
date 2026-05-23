import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";
import { fmtINR, fmtPct, fmtScore, shortSymbol, sentimentColor } from "../lib/format";

export default function StockTile({ stock, index, onClick }) {
  const [hovered, setHovered] = useState(false);
  const color   = sentimentColor(stock.label);
  const barPct  = Math.min(100, Math.abs(stock.sentiment_7d_avg || 0) * 100);

  return (
    <motion.button
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        type: "spring",
        stiffness: 100,
        damping: 15,
        delay: index * 0.05,
      }}
      whileHover={{ scale: 1.03, y: -8 }}
      whileTap={{ scale: 0.98 }}
      style={{
        background: "var(--al-card)",
        border: `1px solid ${hovered ? color : "var(--al-border)"}`,
        borderRadius: 12,
        padding: "1rem",
        textAlign: "left",
        cursor: "pointer",
        position: "relative",
        overflow: "hidden",
        transition: "border-color 0.3s ease",
      }}>

      {/* Left accent */}
      <motion.div
        animate={{ opacity: hovered ? 1 : 0.6 }}
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          bottom: 0,
          width: 3,
          background: color,
        }}
      />

      {/* Glow on hover */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: hovered ? 1 : 0 }}
        transition={{ duration: 0.2 }}
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          background: `radial-gradient(circle at 50% 0%, ${color}22, transparent 60%)`,
        }}
      />

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10, position: "relative", zIndex: 1 }}>
        <div>
          <motion.div
            className="font-display"
            animate={{ color: hovered ? color : "var(--al-fg)" }}
            style={{ fontSize: 15, fontWeight: 600 }}
          >
            {shortSymbol(stock.symbol)}
          </motion.div>
          <div style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.16em",
            color: "var(--al-fg-muted)", marginTop: 2 }}>{stock.sector}</div>
        </div>
        <motion.div
          className="font-mono-num"
          animate={{ scale: hovered ? 1.1 : 1 }}
          style={{
            fontSize: 11,
            display: "flex",
            alignItems: "center",
            gap: 2,
            color: (stock.change_pct || 0) >= 0 ? "var(--al-bullish)" : "var(--al-bearish)",
          }}
        >
          {(stock.change_pct || 0) >= 0
            ? <ArrowUpRight size={12} strokeWidth={2.5} />
            : <ArrowDownRight size={12} strokeWidth={2.5} />}
          {fmtPct(stock.change_pct, 1)}
        </motion.div>
      </div>

      <motion.div
        className="font-mono-num"
        animate={{ scale: hovered ? 1.05 : 1 }}
        style={{ fontSize: "1.25rem", fontWeight: 600, marginBottom: 10,
          color: "var(--al-fg)", position: "relative", zIndex: 1 }}>
        {fmtINR(stock.current_price)}
      </motion.div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", position: "relative", zIndex: 1 }}>
        <div>
          <div style={{ fontSize: 9, textTransform: "uppercase", letterSpacing: "0.18em", color: "var(--al-fg-muted)" }}>7d sentiment</div>
          <motion.div
            className="font-mono-num"
            animate={{ color: hovered ? color : color }}
            style={{ fontSize: 13, fontWeight: 600, marginTop: 2 }}>
            {fmtScore(stock.sentiment_7d_avg)}
          </motion.div>
        </div>
        <motion.span
          animate={{ backgroundColor: hovered ? `${color}33` : `${color}22` }}
          style={{
            fontSize: 9,
            fontWeight: 700,
            textTransform: "uppercase",
            letterSpacing: "0.15em",
            padding: "2px 8px",
            borderRadius: 6,
            color,
            border: `1px solid ${color}44`,
          }}>
          {stock.label}
        </motion.span>
      </div>

      {/* Sentiment bar */}
      <div style={{ marginTop: 10, height: 3, borderRadius: 4, background: "var(--al-panel)", position: "relative", overflow: "hidden", zIndex: 1 }}>
        <motion.div
          initial={{ width: "0%" }}
          animate={{ width: `${barPct}%` }}
          transition={{ type: "spring", stiffness: 50, damping: 20, delay: 0.3 + index * 0.05 }}
          style={{
            position: "absolute",
            top: 0,
            height: "100%",
            background: color,
            left: stock.sentiment_7d_avg >= 0 ? "50%" : "auto",
            right: stock.sentiment_7d_avg < 0 ? "50%" : "auto",
            borderRadius: 4,
          }}
        />
        <div style={{ position: "absolute", top: 0, left: "50%", height: "100%", width: 1,
          background: "var(--al-border-strong)" }} />
      </div>
    </motion.button>
  );
}
