import "./index.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { lazy, Suspense } from "react";
import { ThemeProvider } from "./lib/theme";
import Nav from "./components/Nav";
import { ErrorBoundary } from "./components/ErrorBoundary";

// Lazy load pages for code splitting
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Signals = lazy(() => import("./pages/Signals"));
const Portfolio = lazy(() => import("./pages/Portfolio"));
const Ipo = lazy(() => import("./pages/Ipo"));
const About = lazy(() => import("./pages/About"));

function Footer() {
  return (
    <footer style={{ maxWidth: 1600, margin: "0 auto", padding: "2rem 1.5rem",
      borderTop: "1px solid var(--al-border)", marginTop: "2rem" }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12, justifyContent: "space-between",
        fontSize: 10, color: "var(--al-fg-muted)", fontFamily: "JetBrains Mono, monospace",
        textTransform: "uppercase", letterSpacing: "0.14em" }}>
        <span>AlphaLens India · v1.0 · Sentiment Intelligence</span>
        <span>Data: yfinance · NewsAPI · Finnhub · ProsusAI/FinBERT</span>
        <span>For Research Use Only — Not Investment Advice</span>
      </div>
    </footer>
  );
}

function Shell({ children }) {
  return (
    <div style={{ minHeight: "100vh", position: "relative" }}>
      <div className="al-aurora-1" />
      <div className="al-aurora-2" />
      <div style={{ position: "relative", zIndex: 1 }}>
        <Nav />
        <main>{children}</main>
        <Footer />
      </div>
    </div>
  );
}

function PageLoader() {
  return (
    <div style={{ maxWidth: 1600, margin: "0 auto", padding: "2rem 1.5rem", minHeight: "50vh",
      display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ textAlign: "center" }}>
        <div className="al-skeleton" style={{ width: 100, height: 100, borderRadius: "50%", margin: "0 auto 1rem" }} />
        <p style={{ color: "var(--al-fg-soft)" }}>Loading...</p>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <ErrorBoundary>
        <BrowserRouter>
          <Shell>
            <Suspense fallback={<PageLoader />}>
              <Routes>
                <Route path="/"          element={<Dashboard />} />
                <Route path="/signals"   element={<Signals />}   />
                <Route path="/portfolio" element={<Portfolio />}  />
                <Route path="/ipo"       element={<Ipo />}        />
                <Route path="/about"     element={<About />}      />
              </Routes>
            </Suspense>
          </Shell>
        </BrowserRouter>
      </ErrorBoundary>
    </ThemeProvider>
  );
}
