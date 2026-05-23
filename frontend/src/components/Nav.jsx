import { NavLink } from "react-router-dom";
import { motion } from "framer-motion";
import { Sun, Moon, TrendingUp } from "lucide-react";
import { useTheme } from "../lib/theme";

const LINKS = [
  { to: "/",         label: "Dashboard", end: true },
  { to: "/signals",  label: "Signals"              },
  { to: "/portfolio",label: "Portfolio"             },
  { to: "/ipo",      label: "IPO"                  },
  { to: "/about",    label: "About"                },
];

export default function Nav() {
  const { theme, toggle } = useTheme();
  return (
    <header className="sticky top-0 z-40 al-glass border-b" style={{ borderColor: "var(--al-border)" }}>
      <div className="max-w-[1600px] mx-auto px-4 md:px-8 h-16 flex items-center justify-between">
        {/* Brand */}
        <motion.div
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}>
          <NavLink to="/" className="flex items-center gap-2.5">
            <motion.div
              animate={{ rotateZ: [0, 5, -5, 0] }}
              transition={{ duration: 4, repeat: Infinity }}
              className="h-9 w-9 rounded-lg grid place-items-center"
              style={{
                background: "linear-gradient(135deg, var(--al-bullish), #0d7a5a)",
                boxShadow: "0 4px 18px rgba(29,158,117,0.4)",
              }}>
              <TrendingUp size={18} color="white" strokeWidth={2.5} />
            </motion.div>
            <div className="flex flex-col leading-none">
              <span className="font-display text-[17px] font-semibold" style={{ color: "var(--al-fg)" }}>
                AlphaLens
              </span>
              <span className="text-[10px] tracking-[0.2em] uppercase" style={{ color: "var(--al-fg-muted)" }}>
                India · Sentiment Intel
              </span>
            </div>
          </NavLink>
        </motion.div>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-1">
          {LINKS.map((l, i) => (
            <motion.div
              key={l.to}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}>
              <NavLink
                to={l.to}
                end={l.end}
                className={({ isActive }) =>
                  `px-4 py-2 text-sm rounded-lg transition-all duration-200 relative group ${
                    isActive ? "font-semibold" : ""
                  }`
                }
                style={({ isActive }) => ({
                  background: isActive ? "var(--al-panel)" : "transparent",
                  color: isActive ? "var(--al-fg)" : "var(--al-fg-soft)",
                })}>
                {({ isActive }) => (
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}>
                    {l.label}
                    {isActive && (
                      <motion.div
                        layoutId="underline"
                        className="absolute left-0 right-0 h-0.5 bottom-0"
                        style={{ background: "var(--al-bullish)" }}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ type: "spring", stiffness: 200, damping: 20 }}
                      />
                    )}
                  </motion.div>
                )}
              </NavLink>
            </motion.div>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <motion.div
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-mono-num"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            whileHover={{ scale: 1.05 }}
            style={{ background: "var(--al-panel)", color: "var(--al-fg-soft)" }}>
            <motion.span
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="h-1.5 w-1.5 rounded-full"
              style={{ background: "var(--al-bullish)" }}
            />
            NSE · LIVE
          </motion.div>
          <motion.button
            onClick={toggle}
            whileHover={{ scale: 1.1, rotate: 20 }}
            whileTap={{ scale: 0.95 }}
            className="h-9 w-9 rounded-lg grid place-items-center transition-all"
            style={{ background: "var(--al-panel)", color: "var(--al-fg)" }}>
            {theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
          </motion.button>
        </div>
      </div>
      {/* Mobile nav */}
      <nav className="md:hidden flex gap-1 px-4 pb-3 overflow-x-auto">
        {LINKS.map((l, i) => (
          <motion.div
            key={l.to}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}>
            <NavLink
              to={l.to}
              end={l.end}
              className="px-3 py-1.5 text-xs rounded-lg whitespace-nowrap transition-all"
              style={({ isActive }) => ({
                background: isActive ? "rgba(29,158,117,0.2)" : "var(--al-panel)",
                color: isActive ? "var(--al-bullish)" : "var(--al-fg-soft)",
                border: isActive ? "1px solid var(--al-bullish)" : "1px solid transparent",
                fontWeight: isActive ? 600 : 400,
              })}>
              {({ isActive }) => (
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  {l.label}
                </motion.div>
              )}
            </NavLink>
          </motion.div>
        ))}
      </nav>
    </header>
  );
}
