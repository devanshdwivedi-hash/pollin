import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";

export default function VoteScreen({ onVoted }) {
  const { pollId } = useParams();
  const navigate   = useNavigate();
  const [poll, setPoll]         = useState(null);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading]   = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError]       = useState("");

  useEffect(() => {
    fetch(`/api/polls/${pollId}`)
      .then(r => { if (!r.ok) throw new Error("Poll not found"); return r.json(); })
      .then(p => { setPoll(p); setLoading(false); })
      .catch(() => { setError("Poll not found or server unavailable."); setLoading(false); });
  }, [pollId]);

  const submit = async () => {
    if (!selected) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/polls/${pollId}/vote`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ optionId: selected, voterName: "You" }),
      });
      if (!res.ok) { const e = await res.json(); throw new Error(e.error); }
      onVoted?.();
      navigate(`/results/${pollId}?voted=1`);
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  };

  if (loading) return (
    <div className="card view-enter" style={{ textAlign: "center", color: "var(--text-muted)" }}>
      Loading poll…
    </div>
  );
  if (error) return (
    <div className="card view-enter" style={{ textAlign: "center" }}>
      <div style={{ fontSize: "2rem", marginBottom: 12 }}>😕</div>
      <div style={{ color: "#ff6464" }}>{error}</div>
      <button className="btn btn-ghost" style={{ marginTop: 16 }} onClick={() => navigate("/")}>← Back</button>
    </div>
  );
  if (poll.isClosed) return (
    <div className="card view-enter" style={{ textAlign: "center" }}>
      <div style={{ fontSize: "2rem", marginBottom: 12 }}>🔒</div>
      <p style={{ color: "var(--text-muted)", marginBottom: 16 }}>This poll is closed.</p>
      <button className="btn btn-primary" onClick={() => navigate(`/results/${pollId}`)}>See Results</button>
    </div>
  );

  return (
    <div className="card view-enter">
      <h1 style={{ fontSize: "1.6rem", fontWeight: 800, lineHeight: 1.2, marginBottom: 8, letterSpacing: "-0.5px" }}>
        {poll.question}
      </h1>
      <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", marginBottom: 28 }}>
        {poll.options.length} options · Select one and submit
      </p>

      {poll.options.map((opt) => {
        const isSelected = selected === opt.id;
        return (
          <div
            key={opt.id}
            id={`vote-opt-${opt.id}`}
            role="radio"
            aria-checked={isSelected}
            tabIndex={0}
            onClick={() => setSelected(opt.id)}
            onKeyDown={e => { if (e.key === "Enter" || e.key === " ") setSelected(opt.id); }}
            style={{
              display: "flex", alignItems: "center", gap: 14,
              background: isSelected
                ? `color-mix(in srgb, ${opt.color} 12%, var(--surface2))`
                : "var(--surface2)",
              border: `2px solid ${isSelected ? opt.color : "var(--border)"}`,
              borderRadius: "var(--radius)", padding: "16px 20px",
              marginBottom: 12, cursor: "pointer", transition: "all var(--trans)",
              userSelect: "none",
            }}
            onMouseEnter={e => { if (!isSelected) { e.currentTarget.style.borderColor = opt.color; e.currentTarget.style.transform = "translateX(4px)"; }}}
            onMouseLeave={e => { if (!isSelected) { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.transform = "none"; }}}
          >
            {/* Radio circle */}
            <div style={{
              width: 22, height: 22, borderRadius: "50%", flexShrink: 0,
              border: `2px solid ${isSelected ? opt.color : "var(--border)"}`,
              background: isSelected ? opt.color : "transparent",
              display: "flex", alignItems: "center", justifyContent: "center",
              transition: "all var(--trans)",
            }}>
              {isSelected && (
                <div style={{ width: 8, height: 8, background: "#fff", borderRadius: "50%" }} />
              )}
            </div>
            <span style={{ fontWeight: 500, fontSize: "1rem" }}>{opt.text}</span>
          </div>
        );
      })}

      {error && <div className="error-msg" style={{ marginBottom: 12 }}>⚠️ {error}</div>}

      <button
        id="submit-vote-btn"
        className="btn btn-primary btn-lg"
        onClick={submit}
        disabled={!selected || submitting}
        style={{ marginTop: 8 }}
      >
        {submitting ? "Submitting…" : "Submit Vote"}
      </button>
    </div>
  );
}
