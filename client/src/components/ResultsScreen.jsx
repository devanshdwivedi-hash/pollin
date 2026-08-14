import { useState, useEffect, useCallback, useRef } from "react";
import { useParams, useSearchParams, useNavigate } from "react-router-dom";
import socket from "../socket.js";
import ResultBar    from "./ResultBar.jsx";
import ActivityFeed from "./ActivityFeed.jsx";

const SIM_NAMES = ["Alex","Sam","Jordan","Taylor","Morgan","Riley","Casey","Drew","Quinn","Blake"];

export default function ResultsScreen() {
  const { pollId }        = useParams();
  const [searchParams]    = useSearchParams();
  const navigate          = useNavigate();
  const justVoted         = searchParams.get("voted") === "1";

  const [poll, setPoll]         = useState(null);
  const [activityLog, setLog]   = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState("");
  const [copied, setCopied]     = useState(false);
  const [simLoading, setSimLoading] = useState(false);
  const [velocity, setVelocity] = useState(0);
  const simIntervalRef          = useRef(null);

  // ── Initial load ──────────────────────────────────────────────
  useEffect(() => {
    fetch(`/api/polls/${pollId}`)
      .then(r => { if (!r.ok) throw new Error("Not found"); return r.json(); })
      .then(p => { setPoll(p); setLoading(false); })
      .catch(() => { setError("Poll not found or server is unavailable."); setLoading(false); });
  }, [pollId]);

  // ── Socket.IO: join room & listen for live updates ────────────
  useEffect(() => {
    socket.emit("join-poll", pollId);

    const onUpdate = (updated) => {
      setPoll(updated);
    };
    const onActivity = (item) => {
      setLog(prev => [item, ...prev].slice(0, 20));
      setVelocity(Math.floor(Math.random() * 12) + 3);
    };

    socket.on("poll-updated", onUpdate);
    socket.on("new-activity",  onActivity);

    return () => {
      socket.off("poll-updated", onUpdate);
      socket.off("new-activity",  onActivity);
    };
  }, [pollId]);

  // ── Auto-simulate votes every ~5.5 s ─────────────────────────
  const castSimVote = useCallback(async (currentPoll) => {
    if (!currentPoll || currentPoll.isClosed) return;
    // Weighted random: bias toward the leading option
    const weights = currentPoll.options.map(o => o.votes + 1);
    const total   = weights.reduce((a, b) => a + b, 0);
    let rand = Math.random() * total;
    let chosen = currentPoll.options[currentPoll.options.length - 1];
    for (let i = 0; i < currentPoll.options.length; i++) {
      rand -= weights[i];
      if (rand <= 0) { chosen = currentPoll.options[i]; break; }
    }
    const name = SIM_NAMES[Math.floor(Math.random() * SIM_NAMES.length)];
    await fetch(`/api/polls/${pollId}/vote`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ optionId: chosen.id, voterName: name }),
    });
  }, [pollId]);

  // Start / stop auto-sim interval based on poll.isClosed
  useEffect(() => {
    if (!poll) return;
    if (poll.isClosed) {
      clearInterval(simIntervalRef.current);
      return;
    }
    simIntervalRef.current = setInterval(() => {
      setPoll(p => { castSimVote(p); return p; });
    }, 5500);
    return () => clearInterval(simIntervalRef.current);
  }, [poll?.isClosed, castSimVote]);

  // ── Manual simulate ───────────────────────────────────────────
  const handleSimulate = async () => {
    if (!poll || poll.isClosed) return;
    setSimLoading(true);
    await castSimVote(poll);
    setSimLoading(false);
  };

  // ── Close / Reopen ────────────────────────────────────────────
  const handleToggleClose = async () => {
    await fetch(`/api/polls/${pollId}/close`, { method: "PATCH" });
    // server will broadcast poll-updated via socket
  };

  // ── Share link ────────────────────────────────────────────────
  const shareUrl = `${window.location.origin}/results/${pollId}`;
  const handleCopy = () => {
    navigator.clipboard.writeText(shareUrl).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // ── Derived ───────────────────────────────────────────────────
  const winner = poll?.options.reduce((a, b) => b.votes > a.votes ? b : a, poll.options[0]);

  // ── Render guards ─────────────────────────────────────────────
  if (loading) return (
    <div className="card view-enter" style={{ textAlign: "center", color: "var(--text-muted)" }}>Loading…</div>
  );
  if (error) return (
    <div className="card view-enter" style={{ textAlign: "center" }}>
      <div style={{ fontSize: "2rem", marginBottom: 12 }}>😕</div>
      <div style={{ color: "#ff6464" }}>{error}</div>
      <button className="btn btn-ghost" style={{ marginTop: 16 }} onClick={() => navigate("/")}>← Home</button>
    </div>
  );

  return (
    <div className="card view-enter">
      {/* ── Header ─────────────────────────────── */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, marginBottom: 28, flexWrap: "wrap" }}>
        <h1 style={{ fontSize: "1.5rem", fontWeight: 800, lineHeight: 1.2, letterSpacing: "-0.5px", flex: 1 }}>
          {poll.question}
        </h1>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
          {!poll.isClosed
            ? <span className="live-tag">LIVE</span>
            : <span className="closed-tag">CLOSED</span>
          }
          <div style={{
            background: "var(--surface2)", border: "1px solid var(--border)",
            borderRadius: 999, padding: "6px 14px", fontSize: "0.85rem",
            fontWeight: 600, color: "var(--text-muted)", whiteSpace: "nowrap",
          }}>
            {poll.totalVotes} vote{poll.totalVotes !== 1 ? "s" : ""}
          </div>
        </div>
      </div>

      {/* ── Voted banner ────────────────────────── */}
      {justVoted && (
        <div style={{
          display: "flex", alignItems: "center", gap: 8,
          background: "rgba(0,212,170,0.1)", border: "1px solid rgba(0,212,170,0.25)",
          borderRadius: "var(--radius-sm)", padding: "10px 14px",
          fontSize: "0.85rem", fontWeight: 500, color: "var(--c2)", marginBottom: 24,
        }}>
          ✅ Your vote has been counted!
        </div>
      )}

      {/* ── Result bars ─────────────────────────── */}
      {poll.options.map(opt => (
        <ResultBar
          key={opt.id}
          option={opt}
          totalVotes={poll.totalVotes}
          isWinner={opt.id === winner?.id && poll.totalVotes > 0 && winner?.votes > 0}
        />
      ))}

      {/* ── Velocity ────────────────────────────── */}
      {velocity > 0 && (
        <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "0.82rem", color: "var(--text-muted)", marginTop: 10 }}>
          📈 Vote velocity: <span style={{ color: "var(--c2)", fontWeight: 600 }}>{velocity} votes/min</span>
        </div>
      )}

      {/* ── Share banner ────────────────────────── */}
      <div style={{
        background: "var(--surface2)", border: "1px solid var(--border)",
        borderRadius: "var(--radius-sm)", padding: "12px 16px",
        display: "flex", alignItems: "center", gap: 10, marginTop: 20, fontSize: "0.85rem",
      }}>
        <span>🔗</span>
        <span id="share-url-display" style={{ flex: 1, color: "var(--c2)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontFamily: "monospace" }}>
          {shareUrl}
        </span>
        <button
          id="copy-link-btn"
          className="btn btn-ghost"
          onClick={handleCopy}
          style={{ padding: "6px 12px", fontSize: "0.8rem" }}
        >
          {copied ? "✓ Copied!" : "Copy"}
        </button>
      </div>

      {/* ── Actions ─────────────────────────────── */}
      <div style={{ display: "flex", gap: 10, marginTop: 24, flexWrap: "wrap" }}>
        <button
          id="simulate-vote-btn"
          className="btn btn-ghost"
          onClick={handleSimulate}
          disabled={simLoading || poll.isClosed}
          style={{ flex: 1, minWidth: 130 }}
        >
          {simLoading ? "Voting…" : "🤖 Simulate Vote"}
        </button>
        <button
          id="close-poll-btn"
          className={`btn ${poll.isClosed ? "btn-ghost" : "btn-danger"}`}
          onClick={handleToggleClose}
          style={{ flex: 1, minWidth: 130 }}
        >
          {poll.isClosed ? "🔓 Reopen Poll" : "🔒 Close Poll"}
        </button>
        <button
          id="new-poll-btn"
          className="btn btn-primary"
          onClick={() => navigate("/")}
          style={{ flex: 1, minWidth: 130 }}
        >
          ＋ New Poll
        </button>
      </div>

      {/* ── Activity feed ───────────────────────── */}
      <ActivityFeed log={activityLog} />
    </div>
  );
}
