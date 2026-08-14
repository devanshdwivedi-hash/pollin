import { useEffect, useRef, useState } from "react";

export default function ResultBar({ option, totalVotes, isWinner }) {
  const pct = totalVotes > 0 ? Math.round((option.votes / totalVotes) * 100) : 0;
  const [width, setWidth] = useState(0);
  const mountedRef = useRef(false);

  useEffect(() => {
    // Initial mount: animate after a brief delay
    if (!mountedRef.current) {
      mountedRef.current = true;
      const t = setTimeout(() => setWidth(pct), 80);
      return () => clearTimeout(t);
    }
    setWidth(pct);
  }, [pct]);

  // Lighten color helper
  const lighten = (hex) => {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgb(${Math.min(255, r + 70)},${Math.min(255, g + 70)},${Math.min(255, b + 70)})`;
  };

  return (
    <div style={{ marginBottom: 18 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 7, gap: 8 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 500, fontSize: "0.95rem", minWidth: 0 }}>
          <div style={{ width: 12, height: 12, borderRadius: "50%", background: option.color, flexShrink: 0 }} />
          <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{option.text}</span>
          {isWinner && <span className="winner-badge">🏆 LEADING</span>}
        </div>
        <div style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--text-muted)", whiteSpace: "nowrap", flexShrink: 0 }}>
          {option.votes} vote{option.votes !== 1 ? "s" : ""} · <strong style={{ color: "var(--text)" }}>{pct}%</strong>
        </div>
      </div>
      <div style={{ height: 12, background: "var(--surface2)", borderRadius: 999, overflow: "hidden" }}>
        <div
          id={`bar-${option.id}`}
          style={{
            height: "100%",
            borderRadius: 999,
            width: `${width}%`,
            background: `linear-gradient(90deg, ${option.color}, ${lighten(option.color)})`,
            boxShadow: isWinner ? `0 0 12px ${option.color}` : "none",
            transition: "width 0.8s cubic-bezier(0.34,1.56,0.64,1)",
          }}
        />
      </div>
    </div>
  );
}
