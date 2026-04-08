import { useEffect, useState } from 'react';
import '../styles/ThumbsDown.css';

export default function ThumbsDown({ onDone }) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
      onDone();
    }, 1500);
    return () => clearTimeout(timer);
  }, [onDone]);

  if (!visible) return null;

  return (
    <div className="thumbs-down-overlay">
      <div className="thumbs-down-icon">
        <svg viewBox="0 0 100 100" width="120" height="120">
          <circle cx="50" cy="50" r="45" fill="none" stroke="#ff4a4a" strokeWidth="3" />
          {/* Thumbs down */}
          <g transform="translate(50,50) scale(1,-1) translate(-50,-50)">
            <rect x="35" y="25" width="20" height="30" rx="3" fill="none" stroke="#ff4a4a" strokeWidth="2.5" />
            <rect x="30" y="55" width="30" height="12" rx="3" fill="none" stroke="#ff4a4a" strokeWidth="2.5" />
            <line x1="38" y1="55" x2="38" y2="67" stroke="#ff4a4a" strokeWidth="1.5" />
            <line x1="45" y1="55" x2="45" y2="67" stroke="#ff4a4a" strokeWidth="1.5" />
            <line x1="52" y1="55" x2="52" y2="67" stroke="#ff4a4a" strokeWidth="1.5" />
          </g>
        </svg>
      </div>
      <div className="thumbs-down-text">INCORRECT CLASSIFICATION</div>
    </div>
  );
}
