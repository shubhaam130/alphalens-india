import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { shortSymbol } from "../lib/format";

function AnimNum({ target, decimals = 2, prefix = "", suffix = "" }) {
  const [val, setVal] = useState(0);
  const ref = useRef(null);
  useEffect(() => {
    let start = null, from = 0;
    const dur = 1100;
    const tick = (ts) => {
      if (!start) start = ts;
      const p = Math.min((ts - start) / dur, 1);
      const ease = 1 - Math.pow(1 - p, 3);
      setVal(from + (target - from) * ease);
      if (p < 1) ref.current = requestAnimationFrame(tick);
    };
    ref.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(ref.current);
  }, [target]);
  return <>{prefix}{val.toFixed(decimals)}{suffix}</>;
}

export default function SummaryCards({ stocks }) {
  if (!stocks?.length) return null;
  const bullish  = stocks.filter(s => s.label === "bullish").length;
  const bearish  = stocks.filter(s => s.label === "bearish").length;
  const avg      = stocks.reduce((a, s) => a + (s.sentiment_7d_avg || 0), 0) / stocks.length;
  const top      = [...stocks].sort((a, b) => (b.change_pct || 0) - (a.change_pct || 0))[0];

  const cards = [
    { label: "Market Sentiment", value: avg, color: avg > 0.1 ? "var(--al-bullish)" : avg < -0.1 ? "var(--al-bearish)" : "var(--al-neutral)",
      display: <AnimNum target={avg} decimals={3} prefix={avg >= 0 ? "+" : ""} />, hint: "Avg 7d score · 20 stocks" },
    { label: "Bullish",  value: bullish, color: "var(--al-bullish)",
      display: <AnimNum target={bullish} decimals={0} />, hint: `${((bullish/stocks.length)*100).toFixed(0)}% of universe` },
    { label: "Bearish",  value: bearish, color: "var(--al-bearish)",
      display: <AnimNum target={bearish} decimals={0} />, hint: `${((bearish/stocks.length)*100).toFixed(0)}% of universe` },
    { label: "Top Mover", color: (top?.change_pct || 0) >= 0 ? "var(--al-bullish)" : "var(--al-bearish)",
      display: <><span style={{ fontSize: "1.1rem" }}>{shortSymbol(top?.symbol)}</span></>,
      hint: `${(top?.change_pct || 0) >= 0 ? "+" : ""}${(top?.change_pct || 0).toFixed(2)}% today` },
  ];

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 16 }}>
      {cards.map((c, i) => (
        <motion.div
          key={c.label}
          className="al-card"
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{
            type: "spring",
            stiffness: 100,
            damping: 15,
            delay: i * 0.1,
          }}
          whileHover={{ y: -4, scale: 1.02 }}
          style={{
            padding: "1.25rem",
            position: "relative",
            overflow: "hidden",
            cursor: "pointer",
          }}>
          <motion.div
            initial={{ width: "0%" }}
            animate={{ width: "100%" }}
            transition={{ delay: 0.2 + i * 0.1, duration: 0.6 }}
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              height: 2,
              background: `linear-gradient(90deg, ${c.color}, transparent 80%)`,
            }}
          />
          <div style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.2em",
            color: "var(--al-fg-muted)", fontWeight: 500, marginBottom: 8, position: "relative", zIndex: 1 }}>
            {c.label}
          </div>
          <motion.div
            className="font-mono-num"
            animate={{ color: c.color }}
            style={{
              fontSize: "1.9rem",
              fontWeight: 600,
              lineHeight: 1,
              position: "relative",
              zIndex: 1,
            }}>
            {c.display}
          </motion.div>
          <div style={{ fontSize: 11, color: "var(--al-fg-muted)", marginTop: 8, position: "relative", zIndex: 1 }}>
            {c.hint}
          </div>
        </motion.div>
      ))}
    </div>
  );
}
