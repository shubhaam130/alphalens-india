import axios from "axios";

const BASE = process.env.REACT_APP_BACKEND_URL || "http://localhost:8000";
const client = axios.create({ baseURL: `${BASE}/api`, timeout: 20000 });

export const api = {
  health:          ()         => client.get("/health").then(r => r.data),
  stocks:          ()         => client.get("/stocks").then(r => r.data),
  stockDetail:     (symbol)   => client.get(`/stocks/${encodeURIComponent(symbol)}/detail`).then(r => r.data),
  ticker:          ()         => client.get("/ticker").then(r => r.data),
  signals:         ()         => client.get("/signals").then(r => r.data),
  insight:         (symbol)   => client.get(`/insight/${encodeURIComponent(symbol)}`).then(r => r.data),
  backtest:        (symbol, params) => client.get(`/backtest/${encodeURIComponent(symbol)}`, { params }).then(r => r.data),
  sectors:         ()         => client.get("/sectors").then(r => r.data),
  ipos:            ()         => client.get("/ipo").then(r => r.data),
  analyzePortfolio:(holdings) => client.post("/portfolio/analyze", { holdings }).then(r => r.data),
};
