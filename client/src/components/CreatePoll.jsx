import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const COLORS = ["#7c6ffa", "#00d4aa", "#ff7b54", "#f050c8"];
const MIN_OPTIONS = 3;
const MAX_OPTIONS = 4;

function OptionRow({ index, value, onChange, onRemove, canRemove, color }) {
  return (
    <div className="option-row slide-in" style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
      <div style={{ width: 12, height: 12, borderRadius: "50%", background: color, flexShrink: 0 }} />
      <input
        id={`option-input-${index}`}
        type="text"
        className="input"
        value={value}
        onChange={(e) => onChange(index, e.target.value)}
        placeholder={`Option ${index + 1}`}
        maxLength={120}
        autoComplete="off"
      />
      <button
        type="button"
        onClick={() => onRemove(index)}
        disabled={!canRemove}
        title="Remove option"
        style={{
          width: 36, height: 36, background: "none", border: "none",
          color: canRemove ? "var(--text-muted)" : "transparent",
          cursor: canRemove ? "pointer" : "not-allowed",
          borderRadius: 8, fontSize: "1.1rem", display: "flex",
          alignItems: "center", justifyContent: "center", flexShrink: 0,
          transition: "all var(--trans)",
        }}
        onMouseEnter={e => { if (canRemove) e.currentTarget.style.color = "#ff6464"; }}
        onMouseLeave={e => { e.currentTarget.style.color = canRemove ? "var(--text-muted)" : "transparent"; }}
        aria-label={`Remove option ${index + 1}`}
      >
        ✕
      </button>
    </div>
  );
}

export default function CreatePoll() {
  const navigate = useNavigate();
  const [question, setQuestion] = useState("");
  const [questionError, setQuestionError] = useState(false);
  const [options, setOptions] = useState(["", "", ""]);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState("");
  const [polls, setPolls] = useState([]);

  // Load session history from localStorage
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("pollin_history") || "[]");
      setPolls(saved);
    } catch { /* ignore */ }
  }, []);

  const addOption = () => {
    if (options.length >= MAX_OPTIONS) return;
    setOptions([...options, ""]);
  };

  const removeOption = (idx) => {
    if (options.length <= MIN_OPTIONS) return;
    setOptions(options.filter((_, i) => i !== idx));
  };

  const updateOption = (idx, val) => {
    const next = [...options];
    next[idx] = val;
    setOptions(next);
  };

  const handleCreate = async () => {
    setApiError("");
    if (!question.trim()) { setQuestionError(true); return; }
    setQuestionError(false);
    setLoading(true);
    try {
      const res = await fetch("/api/polls", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: question.trim(),
          options: options.map((o, i) => o.trim() || `Option ${i + 1}`),
        }),
      });
      if (!res.ok) { const e = await res.json(); throw new Error(e.error || "Failed to create poll"); }
      const poll = await res.json();

      // Save to local history
      const entry = { id: poll.id, question: poll.question, createdAt: poll.createdAt };
      const updated = [entry, ...polls.filter(p => p.id !== poll.id)].slice(0, 10);
      setPolls(updated);
      localStorage.setItem("pollin_history", JSON.stringify(updated));

      navigate(`/vote/${poll.id}`);
    } catch (err) {
      setApiError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const goToPoll = (id) => navigate(`/results/${id}`);

  return (
    <div className="view-enter">
      <div className="card">
        <h1 style={{ fontSize: "1.4rem", fontWeight: 800, marginBottom: 4 }}>Create a Poll</h1>
        <p style={{ color: "var(--text-muted)", fontSize: "0.9rem", marginBottom: 28 }}>
          Ask a question and let the votes roll in 🚀
        </p>

        <div className="input-group">
          <label className="input-label" htmlFor="poll-question">Your Question</label>
          <input
            id="poll-question"
            type="text"
            className={`input${questionError ? " error" : ""}`}
            value={question}
            onChange={(e) => { setQuestion(e.target.value); if (e.target.value.trim()) setQuestionError(false); }}
            onKeyDown={(e) => { if (e.key === "Enter") handleCreate(); }}
            placeholder="e.g. What should we have for lunch?"
            maxLength={200}
            autoComplete="off"
          />
          {questionError && <div className="error-msg">Please enter a question.</div>}
        </div>

        <div style={{ fontSize: "0.78rem", fontWeight: 600, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 12 }}>
          Answer Options
        </div>

        {options.map((val, i) => (
          <OptionRow
            key={i}
            index={i}
            value={val}
            color={COLORS[i]}
            onChange={updateOption}
            onRemove={removeOption}
            canRemove={options.length > MIN_OPTIONS}
          />
        ))}

        {options.length < MAX_OPTIONS && (
          <button
            id="add-option-btn"
            type="button"
            onClick={addOption}
            style={{
              display: "flex", alignItems: "center", gap: 8,
              background: "none", border: "1.5px dashed var(--border)",
              borderRadius: "var(--radius-sm)", color: "var(--text-muted)",
              fontFamily: "inherit", fontSize: "0.9rem", fontWeight: 500,
              padding: "10px 16px", cursor: "pointer", width: "100%",
              marginTop: 4, transition: "all var(--trans)",
            }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = "var(--c1)"; e.currentTarget.style.color = "var(--c1)"; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.color = "var(--text-muted)"; }}
          >
            <span>＋</span> Add option
          </button>
        )}

        {apiError && <div className="error-msg" style={{ marginTop: 12 }}>⚠️ {apiError}</div>}

        <button
          id="create-poll-btn"
          type="button"
          className="btn btn-primary btn-lg"
          onClick={handleCreate}
          disabled={loading}
          style={{ marginTop: 24 }}
        >
          {loading ? "Creating…" : "🚀 Create Poll"}
        </button>
      </div>

      {polls.length > 0 && (
        <div style={{ marginTop: 32 }}>
          <div style={{ fontSize: "0.78rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--text-muted)", marginBottom: 12 }}>
            Your polls this session
          </div>
          {polls.map((p) => (
            <div
              key={p.id}
              onClick={() => goToPoll(p.id)}
              style={{
                display: "flex", alignItems: "center", justifyContent: "space-between",
                background: "var(--surface2)", border: "1px solid var(--border)",
                borderRadius: "var(--radius-sm)", padding: "12px 16px",
                marginBottom: 8, cursor: "pointer", transition: "all var(--trans)",
              }}
              onMouseEnter={e => e.currentTarget.style.borderColor = "var(--c1)"}
              onMouseLeave={e => e.currentTarget.style.borderColor = "var(--border)"}
              tabIndex={0}
              role="button"
              aria-label={`View poll: ${p.question}`}
              onKeyDown={e => { if (e.key === "Enter") goToPoll(p.id); }}
            >
              <span style={{ fontWeight: 500, fontSize: "0.9rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", flex: 1 }}>
                {p.question}
              </span>
              <span style={{ fontSize: "0.8rem", color: "var(--text-muted)", flexShrink: 0, marginLeft: 12 }}>View →</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
