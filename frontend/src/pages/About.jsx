import { TrendingUp, Brain, Database, Zap, Github, Linkedin } from "lucide-react";

const FEATURES = [
  { Icon: TrendingUp, title: "Sentiment Heatmap",       desc: "4×5 grid of NSE majors colour-coded by 7-day sentiment drift. Click any tile to open the full stock detail panel." },
  { Icon: Brain,      title: "FinBERT NLP Pipeline",    desc: "Pre-computed FinBERT scores (ProsusAI/finbert) backstopped by live rule-based scoring on yfinance news headlines." },
  { Icon: Database,   title: "90-Day Price × Sentiment",desc: "Dual-axis chart with SHAP-style signal contributor decomposition showing exactly why each score was assigned." },
  { Icon: Zap,        title: "Divergence Scanner",       desc: "Detects stocks where price trend and sentiment trend have diverged — the earliest signal of a potential reversal." },
];

const STACK = [
  "React 18", "React Router 6", "Recharts", "Framer Motion", "Tailwind CSS",
  "FastAPI", "Python 3.11", "Pydantic v2", "yfinance", "FinBERT (ProsusAI)",
  "Render (backend)", "Vercel (frontend)", "IBM Plex Sans", "Space Grotesk", "JetBrains Mono",
];

export default function About() {
  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: "2rem 1.5rem" }}>

      {/* Hero */}
      <div style={{ marginBottom: "3rem" }}>
        <div style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.3em",
          fontWeight: 600, color: "var(--al-bullish)", marginBottom: 12 }}>
          About AlphaLens India
        </div>
        <h1 className="font-display" style={{ fontSize: "clamp(2rem,5vw,3.5rem)", fontWeight: 700,
          lineHeight: 1.15, margin: 0, color: "var(--al-fg)" }}>
          We turn headlines into{" "}
          <span style={{ color: "var(--al-bullish)" }}>conviction</span>.
        </h1>
        <p style={{ marginTop: 18, fontSize: 15, color: "var(--al-fg-soft)", maxWidth: 700, lineHeight: 1.75 }}>
          AlphaLens India is a portfolio-grade sentiment intelligence platform for the Indian equity market.
          It ingests financial news via Yahoo Finance, scores every headline with a financial-domain NLP model
          (FinBERT), and fuses that stream with 90 days of NSE price action — so you see where institutional
          conviction is building <em>before</em> the tape reflects it.
        </p>
        <p style={{ marginTop: 12, fontSize: 15, color: "var(--al-fg-soft)", maxWidth: 700, lineHeight: 1.75 }}>
          Built as a research and portfolio project by a CS + Business Analytics student at VIT Chennai,
          AlphaLens demonstrates end-to-end productionisation of an NLP pipeline: from raw text ingestion
          through FinBERT classification, SHAP-style signal decomposition, divergence detection, and a live
          React dashboard with portfolio analysis.
        </p>
      </div>

      {/* Feature cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))", gap: 14, marginBottom: "3rem" }}>
        {FEATURES.map((f, i) => (
          <div key={f.title} className="al-card" style={{ padding: "1.4rem",
            animation: `count-up 0.4s ease-out ${i*70}ms forwards`, opacity: 0 }}>
            <div style={{ width: 42, height: 42, borderRadius: 10, display: "grid", placeItems: "center",
              background: "rgba(29,158,117,0.15)", color: "var(--al-bullish)", marginBottom: 14 }}>
              <f.Icon size={20} strokeWidth={2} />
            </div>
            <h3 className="font-display" style={{ fontSize: 16, fontWeight: 600, margin: "0 0 8px", color: "var(--al-fg)" }}>
              {f.title}
            </h3>
            <p style={{ fontSize: 13, color: "var(--al-fg-soft)", lineHeight: 1.65, margin: 0 }}>{f.desc}</p>
          </div>
        ))}
      </div>

      {/* Tech stack */}
      <div className="al-card" style={{ padding: "1.75rem", marginBottom: "2rem" }}>
        <h2 className="font-display" style={{ fontSize: 22, fontWeight: 600, margin: "0 0 1rem", color: "var(--al-fg)" }}>
          Tech Stack
        </h2>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {STACK.map(t => (
            <span key={t} className="font-mono-num" style={{ padding: "4px 12px", borderRadius: 20, fontSize: 11,
              background: "var(--al-panel)", color: "var(--al-fg-soft)", border: "1px solid var(--al-border)" }}>
              {t}
            </span>
          ))}
        </div>

        <div style={{ marginTop: "1.5rem", paddingTop: "1.5rem", borderTop: "1px solid var(--al-border)" }}>
          <h3 className="font-display" style={{ fontSize: 16, fontWeight: 600, margin: "0 0 10px", color: "var(--al-fg)" }}>
            Methodology
          </h3>
          <div style={{ fontSize: 13, color: "var(--al-fg-soft)", lineHeight: 1.8, maxWidth: 720 }}>
            <p style={{ margin: "0 0 10px" }}>
              <strong style={{ color: "var(--al-fg)" }}>Data ingestion:</strong> yfinance pulls 90 days of OHLCV data
              and news headlines for 20 NSE-listed Nifty 50 stocks daily. News items are scored individually using
              ProsusAI/finbert (positive / negative / neutral) then aggregated into a daily sentiment score per stock.
            </p>
            <p style={{ margin: "0 0 10px" }}>
              <strong style={{ color: "var(--al-fg)" }}>Divergence detection:</strong> A 14-day rolling comparison
              of price momentum vs sentiment momentum flags stocks where the two series have moved in opposite
              directions — a divergence score (0–100) is computed as a weighted sum of the absolute divergence magnitudes.
            </p>
            <p style={{ margin: 0 }}>
              <strong style={{ color: "var(--al-fg)" }}>SHAP contributors:</strong> Signal contributor bars decompose
              each stock's aggregate score into five factors (Earnings Tone, News Volume, Price Momentum, Sector Drift,
              Analyst Consensus) using weighted attribution, making the model's reasoning transparent and auditable.
            </p>
          </div>
        </div>
      </div>

      {/* Links */}
      <div className="al-card" style={{ padding: "1.5rem" }}>
        <h2 className="font-display" style={{ fontSize: 20, fontWeight: 600, margin: "0 0 1rem", color: "var(--al-fg)" }}>
          Links
        </h2>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
          <a href="https://github.com/shubhaam130/alphalens-india" target="_blank" rel="noreferrer"
            style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 18px", borderRadius: 8,
              background: "var(--al-panel)", color: "var(--al-fg)", textDecoration: "none", fontSize: 13, fontWeight: 600,
              border: "1px solid var(--al-border)" }}>
            <Github size={15} /> GitHub Repository
          </a>
          <a href="https://linkedin.com/in/shubhaam" target="_blank" rel="noreferrer"
            style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 18px", borderRadius: 8,
              background: "rgba(29,158,117,0.15)", color: "var(--al-bullish)", textDecoration: "none", fontSize: 13, fontWeight: 600,
              border: "1px solid rgba(29,158,117,0.3)" }}>
            <Linkedin size={15} /> LinkedIn Profile
          </a>
        </div>
        <p style={{ marginTop: 16, fontSize: 12, color: "var(--al-fg-muted)", lineHeight: 1.6 }}>
          Data sources: Yahoo Finance (yfinance) · NewsAPI.org (optional) · Finnhub.io (optional).<br />
          Sentiment model: ProsusAI/finbert via HuggingFace Transformers with rule-based fallback.<br />
          <strong>This product is for research and education — not investment advice.</strong>
        </p>
      </div>
    </div>
  );
}
