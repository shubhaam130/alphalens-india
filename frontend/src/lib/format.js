export const fmtINR = (v) =>
  v == null ? "—" : "₹" + Number(v).toLocaleString("en-IN", { maximumFractionDigits: 2 });

export const fmtPct = (v, dec = 2) =>
  v == null ? "—" : `${Number(v) >= 0 ? "+" : ""}${Number(v).toFixed(dec)}%`;

export const fmtScore = (v) =>
  v == null ? "—" : `${Number(v) >= 0 ? "+" : ""}${Number(v).toFixed(3)}`;

export const fmtDate = (d) => {
  if (!d) return "";
  const dt = new Date(d);
  return isNaN(dt) ? d : dt.toLocaleDateString("en-IN", { day: "2-digit", month: "short" });
};

export const shortSymbol = (sym) =>
  (sym || "").replace(".NS", "").replace(".BO", "");

export const sentimentColor = (labelOrScore) => {
  if (typeof labelOrScore === "number") {
    if (labelOrScore > 0.15)  return "var(--al-bullish)";
    if (labelOrScore < -0.15) return "var(--al-bearish)";
    return "var(--al-neutral)";
  }
  if (labelOrScore === "bullish" || labelOrScore === "positive") return "var(--al-bullish)";
  if (labelOrScore === "bearish" || labelOrScore === "negative") return "var(--al-bearish)";
  return "var(--al-neutral)";
};
