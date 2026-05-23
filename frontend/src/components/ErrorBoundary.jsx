import React from "react";
import { AlertCircle } from "lucide-react";

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Error caught by boundary:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ 
          maxWidth: 1600, 
          margin: "0 auto", 
          padding: "2rem 1.5rem",
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center"
        }}>
          <div className="al-card" style={{ padding: "2rem", textAlign: "center", maxWidth: 500 }}>
            <AlertCircle size={48} color="var(--al-bearish)" style={{ margin: "0 auto 1rem" }} />
            <h1 className="font-display" style={{ fontSize: "1.5rem", color: "var(--al-fg)", margin: "0 0 1rem" }}>
              Oops! Something went wrong
            </h1>
            <p style={{ color: "var(--al-fg-soft)", marginBottom: "1.5rem", lineHeight: 1.6 }}>
              {this.state.error?.message || "An unexpected error occurred. Please refresh the page."}
            </p>
            <button
              onClick={() => window.location.reload()}
              style={{
                padding: "10px 20px",
                borderRadius: 8,
                border: "none",
                background: "var(--al-bullish)",
                color: "white",
                cursor: "pointer",
                fontSize: 13,
                fontWeight: 600
              }}>
              Refresh Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
