import { useState, useCallback } from "react";
import { BrowserRouter, Routes, Route, useNavigate } from "react-router-dom";
import CreatePoll  from "./components/CreatePoll.jsx";
import VoteScreen  from "./components/VoteScreen.jsx";
import ResultsScreen from "./components/ResultsScreen.jsx";
import Confetti    from "./components/Confetti.jsx";

// ── Theme toggle helper ───────────────────────────────────
function useTheme() {
  const [dark, setDark] = useState(true);
  const toggle = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.setAttribute("data-theme", next ? "dark" : "light");
  };
  return { dark, toggle };
}

// ── Shell (header + layout wrapper) ──────────────────────
function Shell({ children, dark, onToggleTheme }) {
  const navigate = useNavigate();
  return (
    <div className="app-shell">
      <header className="site-header">
        <button className="logo btn" onClick={() => navigate("/")} aria-label="Pollin home">
          <div className="logo-icon">📊</div>
          Pollin
        </button>
        <div className="header-actions">
          <button
            id="theme-toggle-btn"
            className="btn btn-icon"
            onClick={onToggleTheme}
            aria-label="Toggle theme"
            title="Toggle light/dark theme"
          >
            {dark ? "🌙" : "☀️"}
          </button>
          <button
            id="new-poll-header-btn"
            className="btn btn-ghost"
            onClick={() => navigate("/")}
          >
            + New Poll
          </button>
        </div>
      </header>
      {children}
    </div>
  );
}

// ── Root App ──────────────────────────────────────────────
export default function App() {
  const { dark, toggle } = useTheme();
  const [confetti, setConfetti] = useState(false);

  const triggerConfetti = useCallback(() => {
    setConfetti(true);
    setTimeout(() => setConfetti(false), 4000);
  }, []);

  return (
    <BrowserRouter>
      <Confetti active={confetti} />
      <Routes>
        <Route
          path="/"
          element={
            <Shell dark={dark} onToggleTheme={toggle}>
              <CreatePoll />
            </Shell>
          }
        />
        <Route
          path="/vote/:pollId"
          element={
            <Shell dark={dark} onToggleTheme={toggle}>
              <VoteScreen onVoted={triggerConfetti} />
            </Shell>
          }
        />
        <Route
          path="/results/:pollId"
          element={
            <Shell dark={dark} onToggleTheme={toggle}>
              <ResultsScreen />
            </Shell>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
