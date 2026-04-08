import { useState, useEffect, useRef } from 'react';
import '../styles/Screensaver.css';

export default function Screensaver({ onDismiss }) {
  const [pos, setPos] = useState({ x: 100, y: 100 });
  const velRef = useRef({ vx: 1.5, vy: 1.2 });
  const containerRef = useRef(null);

  useEffect(() => {
    const logoW = 200;
    const logoH = 80;

    const animate = () => {
      setPos(prev => {
        const container = containerRef.current;
        if (!container) return prev;
        const w = container.clientWidth;
        const h = container.clientHeight;

        let { vx, vy } = velRef.current;
        let nx = prev.x + vx;
        let ny = prev.y + vy;

        if (nx <= 0 || nx + logoW >= w) {
          vx = -vx;
          nx = Math.max(0, Math.min(nx, w - logoW));
        }
        if (ny <= 0 || ny + logoH >= h) {
          vy = -vy;
          ny = Math.max(0, Math.min(ny, h - logoH));
        }
        velRef.current = { vx, vy };
        return { x: nx, y: ny };
      });
    };

    const interval = setInterval(animate, 16);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="screensaver" ref={containerRef} onClick={onDismiss}>
      <div
        className="screensaver-logo"
        style={{ left: pos.x, top: pos.y }}
      >
        <svg viewBox="0 0 200 80" width="200" height="80">
          <circle cx="40" cy="40" r="30" fill="none" stroke="#ffffff" strokeWidth="1.5" />
          <circle cx="40" cy="40" r="18" fill="none" stroke="#ffffff" strokeWidth="1" />
          <circle cx="40" cy="40" r="6" fill="#ffffff" />
          <line x1="40" y1="10" x2="40" y2="70" stroke="#ffffff" strokeWidth="0.8" />
          <line x1="10" y1="40" x2="70" y2="40" stroke="#ffffff" strokeWidth="0.8" />
          <text x="80" y="35" fill="#ffffff" fontSize="14" fontFamily="monospace" fontWeight="bold">
            LUMON
          </text>
          <text x="80" y="52" fill="rgba(255,255,255,0.6)" fontSize="9" fontFamily="monospace">
            INDUSTRIES
          </text>
        </svg>
      </div>
      <div className="screensaver-hint">Click anywhere to return</div>
    </div>
  );
}
