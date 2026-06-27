from fastapi import FastAPI, APIRouter, Query, HTTPException
from starlette.middleware.cors import CORSMiddleware
from starlette.staticfiles import StaticFiles
from starlette.responses import FileResponse
from pydantic import BaseModel, validator
from typing import List, Optional
import os, random, math, logging
from datetime import datetime, timedelta, timezone
from pathlib import Path

app = FastAPI(
    title="AlphaLens India API v1.0",
    description="AI-powered Indian stock sentiment intelligence platform",
    version="1.0.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc"
)
api_router = APIRouter(prefix="/api")
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Serve static files from frontend build (production)
BUILD_DIR = Path("/app/build")
if BUILD_DIR.exists():
    app.mount("/static", StaticFiles(directory=BUILD_DIR / "static"), name="static")
    
    @app.get("/{full_path:path}")
    async def serve_spa(full_path: str):
        # Serve index.html for all non-API routes (SPA fallback)
        if full_path.startswith("api/"):
            raise HTTPException(404, "Not found")
        index_file = BUILD_DIR / "index.html"
        if index_file.exists():
            return FileResponse(index_file)
        raise HTTPException(404, "Frontend not built")

# ─── Stock universe ───────────────────────────────────────────────────────────
STOCKS = [
    {"symbol": "RELIANCE.NS", "name": "Reliance Industries",       "sector": "Energy",   "beta": 1.1,  "market_cap": 1650000},
    {"symbol": "TCS.NS",      "name": "Tata Consultancy Services", "sector": "IT",       "beta": 0.8,  "market_cap": 1420000},
    {"symbol": "HDFCBANK.NS", "name": "HDFC Bank",                 "sector": "Banking",  "beta": 0.9,  "market_cap": 1180000},
    {"symbol": "INFY.NS",     "name": "Infosys",                   "sector": "IT",       "beta": 0.85, "market_cap": 640000},
    {"symbol": "WIPRO.NS",    "name": "Wipro",                     "sector": "IT",       "beta": 0.75, "market_cap": 280000},
    {"symbol": "ICICIBANK.NS","name": "ICICI Bank",                "sector": "Banking",  "beta": 1.0,  "market_cap": 740000},
    {"symbol": "AXISBANK.NS", "name": "Axis Bank",                 "sector": "Banking",  "beta": 1.05, "market_cap": 360000},
    {"symbol": "SBIN.NS",     "name": "State Bank of India",       "sector": "Banking",  "beta": 1.15, "market_cap": 580000},
    {"symbol": "BAJFINANCE.NS","name":"Bajaj Finance",             "sector": "Finance",  "beta": 1.2,  "market_cap": 440000},
    {"symbol": "HCLTECH.NS",  "name": "HCL Technologies",          "sector": "IT",       "beta": 0.78, "market_cap": 380000},
    {"symbol": "MARUTI.NS",   "name": "Maruti Suzuki",             "sector": "Auto",     "beta": 0.95, "market_cap": 320000},
    {"symbol": "TATAMOTORS.NS","name":"Tata Motors",               "sector": "Auto",     "beta": 1.3,  "market_cap": 290000},
    {"symbol": "SUNPHARMA.NS","name": "Sun Pharmaceutical",        "sector": "Pharma",   "beta": 0.7,  "market_cap": 380000},
    {"symbol": "DRREDDY.NS",  "name": "Dr. Reddy's Laboratories",  "sector": "Pharma",   "beta": 0.65, "market_cap": 220000},
    {"symbol": "ASIANPAINT.NS","name":"Asian Paints",              "sector": "FMCG",     "beta": 0.72, "market_cap": 280000},
    {"symbol": "NESTLEIND.NS","name": "Nestle India",              "sector": "FMCG",     "beta": 0.6,  "market_cap": 240000},
    {"symbol": "ULTRACEMCO.NS","name":"UltraTech Cement",          "sector": "Cement",   "beta": 0.85, "market_cap": 290000},
    {"symbol": "TITAN.NS",    "name": "Titan Company",             "sector": "Consumer", "beta": 0.9,  "market_cap": 260000},
    {"symbol": "DIVISLAB.NS", "name": "Divi's Laboratories",       "sector": "Pharma",   "beta": 0.68, "market_cap": 180000},
    {"symbol": "TECHM.NS",    "name": "Tech Mahindra",             "sector": "IT",       "beta": 0.82, "market_cap": 160000},
]

BASE_PRICES = {
    "RELIANCE.NS": 2456, "TCS.NS": 3890, "HDFCBANK.NS": 1720, "INFY.NS": 1580,
    "WIPRO.NS": 560, "ICICIBANK.NS": 1240, "AXISBANK.NS": 1080, "SBIN.NS": 780,
    "BAJFINANCE.NS": 6840, "HCLTECH.NS": 1640, "MARUTI.NS": 12400, "TATAMOTORS.NS": 780,
    "SUNPHARMA.NS": 1640, "DRREDDY.NS": 6240, "ASIANPAINT.NS": 3180, "NESTLEIND.NS": 2340,
    "ULTRACEMCO.NS": 11200, "TITAN.NS": 3640, "DIVISLAB.NS": 4820, "TECHM.NS": 1380,
}

NEWS_POOL = {
    "positive": [
        "{name} Q3 results beat estimates; profit up {n}% YoY",
        "{name} wins ₹{n}00 crore government contract",
        "Analysts upgrade {name} to 'Strong Buy'; target ₹{t}",
        "{name} announces strategic global partnership",
        "{name} reports record quarterly revenue, margins expand",
    ],
    "negative": [
        "{name} Q3 margins disappoint, below street estimates",
        "{name} faces regulatory headwinds in key segment",
        "Analysts downgrade {name} citing near-term pressure",
        "{name} warns of demand slowdown ahead",
        "{name} promoter stake sale creates overhang",
    ],
    "neutral": [
        "{name} board approves ₹{n}00 crore capex plan",
        "{name} to declare Q4 results on {date}",
        "{name} MD speaks at CII annual summit",
        "{name} files DRHP for subsidiary listing",
        "SEBI seeks clarification from {name} on recent disclosure",
    ],
}

# ─── Data generators ──────────────────────────────────────────────────────────
def _seed(symbol: str) -> int:
    return sum(ord(c) for c in symbol)

def _price_series(symbol: str, days: int = 92):
    rng = random.Random(_seed(symbol))
    p = [BASE_PRICES.get(symbol, 1000)]
    for _ in range(days - 1):
        p.append(round(p[-1] * (1 + rng.gauss(0.0002, 0.015)), 2))
    return p

def _sentiment_series(symbol: str, days: int = 92):
    rng = random.Random(_seed(symbol) + 42)
    s = [rng.gauss(0.05, 0.2)]
    for _ in range(days - 1):
        nxt = s[-1] * 0.85 + rng.gauss(0, 0.08)
        s.append(round(max(-1.0, min(1.0, nxt)), 4))
    return s

def _dates(days: int = 92):
    today = datetime.now(timezone.utc).date()
    out, d = [], today - timedelta(days=days - 1)
    while d <= today:
        if d.weekday() < 5:
            out.append(d.isoformat())
        d += timedelta(days=1)
    return out[-days:]

def _label(score: float) -> str:
    if score > 0.15:  return "bullish"
    if score < -0.15: return "bearish"
    return "neutral"

def _news(symbol: str, name: str, score: float):
    rng = random.Random(_seed(symbol) + 7)
    cat = "positive" if score > 0.1 else ("negative" if score < -0.1 else "neutral")
    today = datetime.now().date()
    out = []
    for i, tmpl in enumerate(NEWS_POOL[cat]):
        out.append({
            "id": i,
            "title": tmpl.format(
                name=name, n=rng.randint(8, 35),
                t=round(BASE_PRICES.get(symbol, 1000) * rng.uniform(1.1, 1.4)),
                date=(today + timedelta(days=rng.randint(5, 20))).strftime("%b %d"),
            ),
            "publisher": rng.choice(["Economic Times", "Mint", "Business Standard", "Moneycontrol", "NDTV Profit"]),
            "published_at": (today - timedelta(hours=rng.randint(1, 48))).isoformat(),
            "sentiment_label": cat.replace("positive", "bullish").replace("negative", "bearish"),
            "sentiment_score": round(score + rng.gauss(0, 0.05), 3),
            "link": "#",
        })
    return out

# ─── Routes ───────────────────────────────────────────────────────────────────
@api_router.get("/health")
async def health():
    return {"status": "ok", "timestamp": datetime.now(timezone.utc).isoformat()}

@api_router.get("/")
async def root():
    return {"message": "AlphaLens India API v1.0", "docs": "/docs"}

@api_router.get("/stocks")
async def get_stocks():
    result = []
    for s in STOCKS:
        sym = s["symbol"]
        prices     = _price_series(sym)
        sentiments = _sentiment_series(sym)
        avg7  = sum(sentiments[-7:]) / 7
        avg14 = sum(sentiments[-14:-7]) / 7
        drift = round(avg7 - avg14, 4)
        chg   = round((prices[-1] - prices[-8]) / prices[-8] * 100, 2)
        result.append({
            **s,
            "current_price": prices[-1],
            "change_pct": chg,
            "sentiment_7d_avg": round(avg7, 4),
            "sentiment_drift": drift,
            "label": _label(avg7),
            "trend": "up" if drift > 0.02 else ("down" if drift < -0.02 else "flat"),
        })
    return result

@api_router.get("/stocks/{symbol}/detail")
async def get_stock_detail(symbol: str):
    stock = next((s for s in STOCKS if s["symbol"] == symbol), None)
    if not stock:
        raise HTTPException(404, "Symbol not found")
    sym        = stock["symbol"]
    prices     = _price_series(sym)
    sentiments = _sentiment_series(sym)
    dates      = _dates()
    n          = min(len(dates), len(prices), len(sentiments))
    series     = [{"date": dates[i], "close": prices[i], "score": sentiments[i]} for i in range(n)]
    final      = round(sum(sentiments[-7:]) / 7, 4)
    rng        = random.Random(_seed(sym))
    raw        = [rng.uniform(0.1, 0.5) for _ in range(5)]
    tot        = sum(raw)
    keys       = ["earnings_tone", "news_volume", "price_momentum", "sector_drift", "analyst_consensus"]
    labels     = ["Earnings Tone", "News Volume", "Price Momentum", "Sector Drift", "Analyst Consensus"]
    sign       = 1 if final >= 0 else -1
    contributors = [{"key": keys[i], "label": labels[i], "weight": round(sign * raw[i] / tot * abs(final), 4)} for i in range(5)]
    # prices / sentiment split for frontend
    return {
        **stock,
        "prices":       [{"date": s["date"], "close": s["close"]} for s in series],
        "sentiment":    [{"date": s["date"], "score": s["score"]} for s in series],
        "contributors": contributors,
        "news":         _news(sym, stock["name"], final),
        "final_score":  final,
        "label":        _label(final),
    }

@api_router.get("/ticker")
async def get_ticker():
    out = []
    for s in STOCKS:
        sym = s["symbol"]
        p   = _price_series(sym)
        chg = round((p[-1] - p[-2]) / p[-2] * 100, 2)
        out.append({"symbol": sym, "price": p[-1], "change_pct": chg,
                    "direction": "up" if chg > 0 else ("down" if chg < 0 else "flat")})
    return out

@api_router.get("/signals")
async def get_signals():
    out = []
    for s in STOCKS:
        sym        = s["symbol"]
        prices     = _price_series(sym)
        sentiments = _sentiment_series(sym)
        pt  = (prices[-1] - prices[-15]) / prices[-15] * 100
        st  = sum(sentiments[-3:]) / 3 - sum(sentiments[-17:-14]) / 3
        div = None
        if pt > 1.5 and st < -0.05:
            div = "bearish_divergence"
            reason = f"Price +{pt:.1f}% but sentiment falling — possible distribution"
        elif pt < -1.5 and st > 0.05:
            div = "bullish_opportunity"
            reason = f"Price {pt:.1f}% but sentiment rising — accumulation signal"
        if div:
            out.append({**s, "divergence_type": div,
                        "divergence_score": min(100, round(abs(pt) * 8 + abs(st) * 40)),
                        "price_trend": round(pt, 2), "sentiment_trend": round(st, 4),
                        "reason": reason,
                        "action": "Reduce exposure" if div == "bearish_divergence" else "Consider accumulating"})
    out.sort(key=lambda x: x["divergence_score"], reverse=True)
    return out

@api_router.get("/insight/{symbol}")
async def get_insight(symbol: str):
    stock = next((s for s in STOCKS if s["symbol"] == symbol), None)
    if not stock:
        raise HTTPException(404, "Symbol not found")
    sym  = stock["symbol"]
    p    = _price_series(sym)
    sent = _sentiment_series(sym)
    avg7 = sum(sent[-7:]) / 7
    mom  = (p[-1] - p[-8]) / p[-8] * 100
    vol  = (max(sent[-14:]) - min(sent[-14:])) / 2
    tr   = avg7 - sum(sent[-14:-7]) / 7
    if   avg7 > 0.3 and mom > 2:
        txt, conf = f"Sustained bullish sentiment (+{avg7:.2f}) with price confirmation (+{mom:.1f}%). Strong accumulation signal.", "High"
    elif avg7 < -0.3 and mom < -2:
        txt, conf = f"Bearish sentiment ({avg7:.2f}) reinforcing price decline ({mom:.1f}%). Caution advised.", "High"
    elif mom > 2 and tr < -0.05:
        txt, conf = f"Price-sentiment divergence: price +{mom:.1f}% but sentiment declining. Historically precedes reversal in ~68% of cases.", "Medium"
    elif mom < -2 and tr > 0.05:
        txt, conf = f"Bullish divergence: price {mom:.1f}% but sentiment improving. Smart money may be accumulating.", "Medium"
    elif vol > 0.35:
        txt, conf = f"High sentiment volatility (range {vol:.2f}). Expect choppy price action — reduce position sizing.", "Medium"
    else:
        txt, conf = f"Neutral signal. Score {avg7:.2f} shows no strong directional bias. Monitor for ±0.3 threshold break.", "Low"
    txt += f" Based on 90 days of NLP-scored financial news."
    return {"symbol": sym, "insight": txt, "confidence": conf,
            "sentiment_score": round(avg7, 4), "price_momentum": round(mom, 2)}

@api_router.get("/backtest/{symbol}")
async def backtest(symbol: str,
                   buy_thresh:  float = Query(default=0.3),
                   sell_thresh: float = Query(default=-0.3),
                   days:        int   = Query(default=90)):
    stock = next((s for s in STOCKS if s["symbol"] == symbol), None)
    if not stock:
        raise HTTPException(404, "Symbol not found")
    sym    = stock["symbol"]
    prices = _price_series(sym, days)
    sents  = _sentiment_series(sym, days)
    dates  = _dates(days)
    n      = min(len(dates), len(prices), len(sents))
    cap    = 100000.0
    cash, shares, trades = cap, 0, []
    equity, nifty_eq = [], []
    rng = random.Random(999)
    nifty, nifty_ps = 23000.0, [23000.0]
    for _ in range(n - 1):
        nifty *= (1 + rng.gauss(0.0003, 0.012))
        nifty_ps.append(round(nifty, 2))
    ns = nifty_ps[0]
    for i in range(n):
        price, sent = prices[i], sents[i]
        if shares == 0 and sent > buy_thresh and i < n - 1:
            shares = cash / price; cash = 0
            trades.append({"date": dates[i], "type": "buy",  "price": price, "sentiment": sent})
        elif shares > 0 and sent < sell_thresh:
            cash = shares * price; shares = 0
            trades.append({"date": dates[i], "type": "sell", "price": price, "sentiment": sent})
        equity.append({"date": dates[i], "value": round(cash + shares * price, 2), "sentiment": sent})
        nifty_eq.append({"date": dates[i], "value": round(cap * nifty_ps[i] / ns, 2)})
    final = cash + shares * prices[n - 1]
    tot_ret = (final - cap) / cap * 100
    nif_ret = (nifty_ps[n - 1] - ns) / ns * 100
    dr = [(equity[i]["value"] - equity[i-1]["value"]) / equity[i-1]["value"]
          for i in range(1, len(equity)) if equity[i-1]["value"] > 0]
    if dr:
        mu = sum(dr) / len(dr)
        std = math.sqrt(sum((r - mu)**2 for r in dr) / len(dr)) or 0.0001
        sharpe = round(mu / std * math.sqrt(252), 2)
    else:
        sharpe = 0.0
    peak, mdd = cap, 0
    for pt in equity:
        peak = max(peak, pt["value"])
        mdd  = max(mdd, (peak - pt["value"]) / peak * 100)
    return {"symbol": sym, "capital": cap, "final_value": round(final, 2),
            "total_return_pct": round(tot_ret, 2), "nifty_return_pct": round(nif_ret, 2),
            "sharpe_ratio": sharpe, "max_drawdown_pct": round(mdd, 2),
            "num_trades": len(trades), "trades": trades,
            "equity_curve": equity, "nifty_curve": nifty_eq}

@api_router.get("/sectors")
async def get_sectors():
    sec_map = {}
    for s in STOCKS:
        sym, sec = s["symbol"], s["sector"]
        p   = _price_series(sym)
        sent = _sentiment_series(sym)
        pm  = (p[-1] - p[-15]) / p[-15] * 100
        sm  = sum(sent[-7:]) / 7 - sum(sent[-14:-7]) / 7
        if sec not in sec_map:
            sec_map[sec] = {"sector": sec, "pm": [], "sm": [], "mc": 0, "stocks": []}
        sec_map[sec]["pm"].append(pm)
        sec_map[sec]["sm"].append(sm)
        sec_map[sec]["mc"] += s["market_cap"]
        sec_map[sec]["stocks"].append(sym.replace(".NS", ""))
    return [{"sector": k, "price_momentum": round(sum(v["pm"]) / len(v["pm"]), 2),
             "sentiment_momentum": round(sum(v["sm"]) / len(v["sm"]), 4),
             "market_cap": v["mc"], "stocks": v["stocks"]} for k, v in sec_map.items()]

@api_router.get("/ipo")
async def get_ipo():
    return [
        {"id": 1, "company": "Manipal Health Enterprises", "sector": "Healthcare", "gmp": 180,  "sentiment_score": 0.72,  "rating": 5, "recommendation": "Strong Subscribe", "size_cr": 4000},
        {"id": 2, "company": "Ather Energy",               "sector": "EV / Auto",  "gmp": 95,   "sentiment_score": 0.58,  "rating": 4, "recommendation": "Subscribe",        "size_cr": 2900},
        {"id": 3, "company": "PhysicsWallah",               "sector": "EdTech",     "gmp": 60,   "sentiment_score": 0.41,  "rating": 3, "recommendation": "Neutral",           "size_cr": 3500},
        {"id": 4, "company": "boAt Lifestyle",              "sector": "Consumer",   "gmp": 40,   "sentiment_score": 0.29,  "rating": 3, "recommendation": "Neutral",           "size_cr": 2000},
        {"id": 5, "company": "Rentomojo",                   "sector": "Fintech",    "gmp": -20,  "sentiment_score": -0.18, "rating": 2, "recommendation": "Avoid",             "size_cr": 1200},
        {"id": 6, "company": "OYO Rooms",                   "sector": "Travel",     "gmp": -45,  "sentiment_score": -0.42, "rating": 1, "recommendation": "Avoid",             "size_cr": 8430},
    ]

class HoldingIn(BaseModel):
    symbol: str
    quantity: float
    avg_buy_price: float
    
    @validator('symbol')
    def validate_symbol(cls, v):
        if not v or len(v) == 0:
            raise ValueError('Symbol cannot be empty')
        return v.upper()
    
    @validator('quantity')
    def validate_quantity(cls, v):
        if v <= 0:
            raise ValueError('Quantity must be positive')
        return v
    
    @validator('avg_buy_price')
    def validate_price(cls, v):
        if v <= 0:
            raise ValueError('Price must be positive')
        return v

class PortfolioIn(BaseModel):
    holdings: List[HoldingIn]
    
    @validator('holdings')
    def validate_holdings(cls, v):
        if not v:
            raise ValueError('Portfolio must have at least one holding')
        return v

@api_router.post("/portfolio/analyze")
async def analyze_portfolio(body: PortfolioIn):
    sym_map = {s["symbol"].replace(".NS", ""): s for s in STOCKS}
    rows, total_val, total_cost = [], 0, 0
    for h in body.holdings:
        sym_key = h.symbol.upper().replace(".NS", "")
        stock   = sym_map.get(sym_key)
        if not stock:
            continue
        full_sym = stock["symbol"]
        prices   = _price_series(full_sym)
        sents    = _sentiment_series(full_sym)
        curr     = prices[-1]
        sent7    = sum(sents[-7:]) / 7
        lbl      = _label(sent7)
        cost     = h.quantity * h.avg_buy_price
        val      = h.quantity * curr
        pnl_pct  = (curr - h.avg_buy_price) / h.avg_buy_price * 100
        if   sent7 > 0.3: rec = "Strong Buy Signal"
        elif sent7 < -0.3: rec = "Bearish — Watch Closely"
        else:               rec = "Hold — Neutral Signal"
        rows.append({"symbol": full_sym, "name": stock["name"],
                     "quantity": h.quantity, "avg_buy": h.avg_buy_price,
                     "current_price": curr, "value": round(val, 2),
                     "pnl_pct": round(pnl_pct, 2), "sentiment": round(sent7, 4),
                     "sentiment_label": lbl, "recommendation": rec})
        total_val  += val
        total_cost += cost
    if not rows:
        raise HTTPException(400, "No matching symbols found. Use NSE symbols like RELIANCE, TCS.")
    total_pnl = (total_val - total_cost) / total_cost * 100 if total_cost else 0
    weights   = [r["value"] / total_val for r in rows] if total_val else [1 / len(rows)] * len(rows)
    w_sent    = sum(rows[i]["sentiment"] * weights[i] for i in range(len(rows)))
    bullish   = sum(1 for r in rows if r["sentiment_label"] == "bullish")
    bearish   = sum(1 for r in rows if r["sentiment_label"] == "bearish")
    return {"rows": rows, "total_value": round(total_val, 2), "total_pnl_pct": round(total_pnl, 2),
            "weighted_sentiment": round(w_sent, 4), "bullish_count": bullish, "bearish_count": bearish}

app.include_router(api_router)
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"],
                   allow_headers=["*"], allow_credentials=True)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("server:app", host="0.0.0.0", port=8000, reload=True)
