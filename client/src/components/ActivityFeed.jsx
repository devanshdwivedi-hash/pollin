import { useEffect, useRef } from "react";

function timeAgo(ts) {
  const s = Math.round((Date.now() - new Date(ts).getTime()) / 1000);
  if (s < 5) return "just now";
  if (s < 60) return `${s}s ago`;
  return `${Math.round(s / 60)}m ago`;
}

export default function ActivityFeed({ log }) {
  const listRef = useRef(null);
  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = 0;
  }, [log.length]);

  return (
    <div style={{
      marginTop: 28, background: "var(--surface2)", border: "1px solid var(--border)",
      borderRadius: "var(--radius)", padding: "16px 20px",
      maxHeight: 150, overflowY: "auto",
    }}>
      <div style={{ fontSize: "0.78rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--text-muted)", marginBottom: 10 }}>
        Live Activity
      </div>
      <div ref={listRef}>
        {log.length === 0 && (
          <div style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>No votes yet — be first! 🎯</div>
        )}
        {log.slice(0, 10).map((item, i) => (
          <div
            key={i}
            className="fade-in"
            style={{ display: "flex", alignItems: "center", gap: 8, fontSize: "0.83rem", color: "var(--text-muted)", padding: "3px 0" }}
          >
            <div style={{ width: 6, height: 6, borderRadius: "50%", background: item.color, flexShrink: 0 }} />
            <span>
              <strong style={{ color: "var(--text)" }}>{item.name}</strong> voted for <em>"{item.optText}"</em>
            </span>
            <span style={{ marginLeft: "auto", fontSize: "0.75rem", flexShrink: 0 }}>{timeAgo(item.ts)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
