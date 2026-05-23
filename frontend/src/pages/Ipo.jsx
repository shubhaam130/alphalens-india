import { useEffect, useMemo, useState } from "react";
import { Star, Building2, Filter } from "lucide-react";
import { api } from "../lib/api";
import { fmtScore, sentimentColor } from "../lib/format";
import { CardSkeleton } from "../components/Skeletons";

function Stars({ n }) {
  return (
    <div style={{ display: "flex", gap: 2 }}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} size={13} fill={i < n ? "var(--al-bullish)" : "none"}
          stroke={i < n ? "var(--al-bullish)" : "var(--al-fg-muted)"} strokeWidth={1.5} />
      ))}
    </div>
  );
}

export default function Ipo() {
  const [ipos,     setIpos]     = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [sector,   setSector]   = useState("all");
  const [minRating,setMinRating]= useState(1);

  useEffect(() => { api.ipos().then(setIpos).finally(() => setLoading(false)); }, []);

  const sectors = useMemo(() => ["all", ...new Set(ipos.map(i => i.sector))], [ipos]);
  const shown   = ipos.filter(i =>
    (sector === "all" || i.sector === sector) && (i.rating || 0) >= minRating
  );

  return (
    <div style={{ maxWidth: 1600, margin: "0 auto", padding: "2rem 1.5rem" }}>
      <div style={{ marginBottom: "2rem" }}>
        <div style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.3em",
          fontWeight: 600, color: "var(--al-bullish)", marginBottom: 10 }}>
          IPO Watchlist · NLP Scored
        </div>
        <h1 className="font-display" style={{ fontSize: "clamp(1.8rem,4vw,3rem)", fontWeight: 700, margin: 0 }}>
          Tomorrow's listings, <span style={{ color: "var(--al-bullish)" }}>analysed today</span>.
        </h1>
        <p style={{ marginTop: 12, fontSize: 14, color: "var(--al-fg-soft)", maxWidth: 580, lineHeight: 1.7 }}>
          Grey-market premium, DRHP-NLP sentiment and AlphaLens conviction rating for India's
          most anticipated upcoming and recent IPOs.
        </p>
      </div>

      {/* Filters */}
      <div className="al-card" style={{ padding: "1rem 1.25rem", marginBottom: "1.5rem",
        display: "flex", flexWrap: "wrap", gap: 16, alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6, color: "var(--al-fg-soft)", fontSize: 12 }}>
          <Filter size={13} /> Filter
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {sectors.map(s => (
            <button key={s} onClick={() => setSector(s)}
              style={{ padding: "5px 12px", borderRadius: 8, border: "none", cursor: "pointer", fontSize: 12,
                fontWeight: sector === s ? 600 : 400,
                background: sector === s ? "var(--al-bullish)" : "var(--al-panel)",
                color: sector === s ? "white" : "var(--al-fg-soft)" }}>
              {s === "all" ? "All Sectors" : s}
            </button>
          ))}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginLeft: "auto" }}>
          <span style={{ fontSize: 11, color: "var(--al-fg-muted)" }}>Min rating</span>
          <div style={{ display: "flex", gap: 4 }}>
            {[1,2,3,4,5].map(r => (
              <button key={r} onClick={() => setMinRating(r)}
                style={{ width: 30, height: 30, borderRadius: 6, border: "none", cursor: "pointer", fontSize: 11,
                  fontWeight: 600, background: minRating === r ? "var(--al-bullish)" : "var(--al-panel)",
                  color: minRating === r ? "white" : "var(--al-fg-soft)" }}>
                {r}+
              </button>
            ))}
          </div>
        </div>
      </div>

      {loading ? (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(320px,1fr))", gap: 14 }}>
          {[1,2,3,4,5,6].map(i => <CardSkeleton key={i} height={200} />)}
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(320px,1fr))", gap: 14 }}>
          {shown.map((ipo, i) => {
            const sColor = sentimentColor(ipo.sentiment_score > 0.3 ? "bullish" : ipo.sentiment_score < -0.1 ? "bearish" : "neutral");
            return (
              <div key={ipo.id} className="al-card" style={{ padding: "1.25rem", position: "relative", overflow: "hidden",
                borderLeft: `4px solid ${sColor}`,
                animation: `count-up 0.4s ease-out ${i*50}ms forwards`, opacity: 0 }}>

                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
                  <div style={{ display: "flex", gap: 12 }}>
                    <div style={{ width: 44, height: 44, borderRadius: 10, background: "var(--al-panel)",
                      display: "grid", placeItems: "center", flexShrink: 0 }}>
                      <Building2 size={20} color="var(--al-fg-soft)" />
                    </div>
                    <div>
                      <div className="font-display" style={{ fontSize: 16, fontWeight: 600, lineHeight: 1.2 }}>{ipo.company}</div>
                      <div style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.15em",
                        color: "var(--al-fg-muted)", marginTop: 2 }}>{ipo.sector}</div>
                      <div style={{ marginTop: 6 }}><Stars n={ipo.rating} /></div>
                    </div>
                  </div>
                  <div style={{ textAlign: "right", flexShrink: 0 }}>
                    <div style={{ fontSize: 9, textTransform: "uppercase", letterSpacing: "0.15em", color: "var(--al-fg-muted)" }}>GMP</div>
                    <div className="font-mono-num" style={{ fontSize: 20, fontWeight: 700,
                      color: (ipo.gmp || 0) >= 0 ? "var(--al-bullish)" : "var(--al-bearish)" }}>
                      {(ipo.gmp || 0) >= 0 ? "+" : ""}₹{ipo.gmp}
                    </div>
                  </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 16 }}>
                  <div style={{ background: "var(--al-panel)", borderRadius: 8, padding: "10px 12px" }}>
                    <div style={{ fontSize: 9, textTransform: "uppercase", letterSpacing: "0.15em", color: "var(--al-fg-muted)" }}>DRHP Sentiment</div>
                    <div className="font-mono-num" style={{ fontSize: 17, fontWeight: 600, color: sColor, marginTop: 4 }}>
                      {fmtScore(ipo.sentiment_score)}
                    </div>
                  </div>
                  <div style={{ background: "var(--al-panel)", borderRadius: 8, padding: "10px 12px" }}>
                    <div style={{ fontSize: 9, textTransform: "uppercase", letterSpacing: "0.15em", color: "var(--al-fg-muted)" }}>Issue Size</div>
                    <div className="font-mono-num" style={{ fontSize: 17, fontWeight: 600, color: "var(--al-fg)", marginTop: 4 }}>
                      ₹{(ipo.size_cr || 0).toLocaleString("en-IN")} Cr
                    </div>
                  </div>
                </div>

                <div style={{ marginTop: 12, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: 12, fontWeight: 600, color: sColor }}>{ipo.recommendation}</span>
                  <div style={{ display: "flex", gap: 4 }}>
                    {Array.from({ length: ipo.rating }).map((_, j) => (
                      <div key={j} style={{ width: 6, height: 6, borderRadius: "50%", background: sColor }} />
                    ))}
                    {Array.from({ length: 5 - ipo.rating }).map((_, j) => (
                      <div key={j} style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--al-panel)" }} />
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
          {shown.length === 0 && (
            <div className="al-card" style={{ padding: "3rem", textAlign: "center",
              color: "var(--al-fg-muted)", gridColumn: "1/-1" }}>
              No IPOs match the current filters.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
