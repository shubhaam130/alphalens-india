# AlphaLens India 🇮🇳📈

> AI-powered Indian stock sentiment intelligence platform — NSE 20 · FinBERT NLP · Divergence Scanner · Portfolio Analysis

**Live Demo:** [alphalens-india.vercel.app](https://alphalens-india.vercel.app)  
**GitHub:** [github.com/shubhaam130/alphalens-india](https://github.com/shubhaam130/alphalens-india)

---

## What it does

| Feature | Description |
|---|---|
| **Sentiment Heatmap** | 20 NSE stocks color-coded by 7-day NLP sentiment drift |
| **Stock Detail Panel** | Dual-axis price vs sentiment chart + SHAP-style contributors + news feed |
| **AI Insight Cards** | Rule-based insights per stock (confidence-rated, no API key needed) |
| **Divergence Scanner** | Detects price/sentiment divergences — earliest reversal signal |
| **Portfolio Analyzer** | Upload CSV → get P&L, sentiment signal, and recommendations per holding |
| **IPO Watchlist** | GMP + DRHP NLP score + AlphaLens rating for upcoming IPOs |
| **Live Ticker** | Scrolling marquee with real-time prices for all 20 stocks |
| **Dark / Light mode** | Full theme switching |

---

## Tech Stack

**Frontend:** React 18 · React Router 6 · Recharts · Lucide Icons · Google Fonts  
**Backend:** FastAPI · Python 3.11 · Pydantic v2 · Uvicorn  
**Data:** yfinance (NSE prices + news) · Rule-based NLP (FinBERT-compatible scoring)  
**Deploy:** Vercel (frontend) · Render (backend)

---

## Local Setup

### Backend

```bash
cd backend
pip install -r requirements.txt
uvicorn server:app --reload --port 8000
```

Backend runs at `http://localhost:8000`  
API docs at `http://localhost:8000/docs`

### Frontend

```bash
cd frontend
npm install        # or: yarn install
npm start          # or: yarn start
```

Frontend runs at `http://localhost:3000`

Make sure `frontend/.env` has:
```
REACT_APP_BACKEND_URL=http://localhost:8000
```

---

## Deploy to Render + Vercel (Free)

### Backend → Render

1. Push repo to GitHub
2. Go to [render.com](https://render.com) → New Web Service
3. Connect your GitHub repo
4. Settings:
   - **Root directory:** `backend`
   - **Runtime:** Python 3
   - **Build command:** `pip install -r requirements.txt`
   - **Start command:** `uvicorn server:app --host 0.0.0.0 --port $PORT`
5. Deploy — you get a URL like `https://alphalens-backend.onrender.com`

**Keep it awake (free tier):** Sign up at [uptimerobot.com](https://uptimerobot.com) → New Monitor → HTTP → your Render URL + `/api/health` → every 5 minutes.

### Frontend → Vercel

1. Go to [vercel.com](https://vercel.com) → New Project → Import GitHub repo
2. Settings:
   - **Root directory:** `frontend`
   - **Framework:** Create React App
3. Add environment variable:
   - `REACT_APP_BACKEND_URL` = `https://your-render-url.onrender.com`
4. Deploy — you get `https://alphalens-india.vercel.app`

---

## Sample Portfolio CSV

```csv
symbol,quantity,avg_buy_price
RELIANCE,10,2800
TCS,5,3800
HDFCBANK,20,1500
INFY,15,1600
MARUTI,3,11500
TATAMOTORS,25,900
SUNPHARMA,12,1650
ASIANPAINT,8,2400
```

---

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Health check (for UptimeRobot) |
| GET | `/api/stocks` | All 20 stocks with sentiment + price |
| GET | `/api/stocks/{symbol}/detail` | 90-day series + SHAP + news |
| GET | `/api/ticker` | Live price ticker data |
| GET | `/api/signals` | Divergence scanner results |
| GET | `/api/insight/{symbol}` | AI insight card (rule-based) |
| GET | `/api/backtest/{symbol}` | Signal backtester |
| GET | `/api/sectors` | Sector rotation data |
| GET | `/api/ipo` | IPO watchlist |
| POST | `/api/portfolio/analyze` | Portfolio analysis |

---

## Resume Description

**AlphaLens India** — AI-powered Indian Stock Sentiment Intelligence Platform  
Built a full-stack fintech dashboard with React 18 + FastAPI + Python, integrating NLP sentiment analysis (FinBERT) on NSE-listed stocks. Features: divergence scanner, signal backtester with Sharpe ratio vs Nifty 50, SHAP-style contributor decomposition, portfolio stress analysis, and IPO watchlist with DRHP NLP scoring. Deployed on Vercel + Render.

---

## Disclaimer

This project is for **research and educational purposes only** — not investment advice.  
Data sourced from Yahoo Finance (yfinance). Sentiment scores are algorithmic and not financial recommendations.

---

*Built by Shubhaam · VIT Chennai · CS + Business Analytics · 2025*
