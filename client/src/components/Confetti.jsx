import { useEffect, useRef } from "react";

const COLORS = ["#7c6ffa","#00d4aa","#ff7b54","#f050c8","#ffd700","#ffffff"];

export default function Confetti({ active }) {
  const containerRef = useRef(null);

  useEffect(() => {
    if (!active || !containerRef.current) return;
    const container = containerRef.current;
    const pieces = [];

    for (let i = 0; i < 90; i++) {
      const el = document.createElement("div");
      const color = COLORS[Math.floor(Math.random() * COLORS.length)];
      const size  = Math.random() * 9 + 6;
      const dur   = Math.random() * 2 + 1.5;
      const delay = Math.random() * 0.9;
      const x     = Math.random() * 100;
      el.style.cssText = [
        "position:absolute", "top:-10px",
        `left:${x}%`,
        `width:${size}px`, `height:${size}px`,
        `background:${color}`,
        `border-radius:${Math.random() > 0.5 ? "50%" : "2px"}`,
        `animation:confetti-fall ${dur}s ${delay}s linear forwards`,
      ].join(";");
      container.appendChild(el);
      pieces.push({ el, removeAt: (dur + delay) * 1000 + 200 });
    }

    const timers = pieces.map(({ el, removeAt }) =>
      setTimeout(() => { if (container.contains(el)) container.removeChild(el); }, removeAt)
    );
    return () => timers.forEach(clearTimeout);
  }, [active]);

  return (
    <>
      <style>{`
        @keyframes confetti-fall {
          0%   { transform: translateY(0) rotate(0deg) scale(1); opacity: 1; }
          100% { transform: translateY(110vh) rotate(720deg) scale(0.4); opacity: 0; }
        }
      `}</style>
      <div
        ref={containerRef}
        style={{ position: "fixed", top: 0, left: 0, right: 0, height: 0, pointerEvents: "none", zIndex: 9999, overflow: "visible" }}
        aria-hidden="true"
      />
    </>
  );
}
