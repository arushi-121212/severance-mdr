import { useState, useEffect, useRef, useCallback } from 'react';
import '../styles/BootSequence.css';

const BOOT_LINES = [
  'LUMON INDUSTRIES TERMINAL v4.7.2',
  'Copyright (c) Lumon Industries. All rights reserved.',
  '',
  'BIOS Date 03/15/83 Ver: 04.72.00',
  'CPU: Lumon LM-4700 Processor @ 4.7 GHz',
  'Memory Test: 262144K OK',
  '',
  'Detecting Primary Master... Lumon HDD-470',
  'Detecting Primary Slave... None',
  'Detecting Secondary Master... Lumon ODD-200',
  '',
  'PnP Init Completed',
  'USB Device(s): 1 Keyboard, 1 Trackball',
  '',
  'Loading LUMON OS...',
  'Initializing kernel modules...',
  'Mount /dev/lmn0 on /lumon ... OK',
  'Mount /dev/lmn1 on /data ... OK',
  'Starting network services... SEVERED',
  'Loading Macrodata Refinement Suite v2.1.4...',
  'Calibrating emotional resonance detectors...',
  'Initializing temper classification matrices...',
  'Loading bin allocation subsystem...',
  'Perlin noise field generator... ONLINE',
  'Haptic feedback array... STANDBY',
  '',
  'All systems nominal.',
  'Welcome to Macrodata Refinement.',
  '',
  '> READY',
];

export default function BootSequence({ onComplete }) {
  const [phase, setPhase] = useState('scrolling'); // scrolling, logo, input, rolodex
  const [visibleLines, setVisibleLines] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [cursorVisible, setCursorVisible] = useState(true);
  const [logoOpacity, setLogoOpacity] = useState(0);
  const [logoRotation, setLogoRotation] = useState(-180);
  const containerRef = useRef(null);
  const inputRef = useRef(null);

  // Boot text scrolling
  useEffect(() => {
    if (phase !== 'scrolling') return;
    let lineIdx = 0;
    const interval = setInterval(() => {
      if (lineIdx < BOOT_LINES.length) {
        setVisibleLines(prev => [...prev, BOOT_LINES[lineIdx]]);
        lineIdx++;
      } else {
        clearInterval(interval);
        setTimeout(() => setPhase('logo'), 400);
      }
    }, 60);
    return () => clearInterval(interval);
  }, [phase]);

  // Auto-scroll boot text
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [visibleLines]);

  // Logo spin animation
  useEffect(() => {
    if (phase !== 'logo') return;
    let start = null;
    const duration = 1500;
    const animate = (ts) => {
      if (!start) start = ts;
      const progress = Math.min((ts - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setLogoOpacity(eased);
      setLogoRotation(-180 + eased * 180);
      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        setTimeout(() => setPhase('input'), 800);
      }
    };
    requestAnimationFrame(animate);
  }, [phase]);

  // Cursor blink
  useEffect(() => {
    const interval = setInterval(() => setCursorVisible(v => !v), 530);
    return () => clearInterval(interval);
  }, []);

  // Focus input when in input phase
  useEffect(() => {
    if (phase === 'input' && inputRef.current) {
      inputRef.current.focus();
    }
  }, [phase]);

  const handleInputSubmit = useCallback((e) => {
    e.preventDefault();
    if (inputValue.trim()) {
      onComplete(inputValue.trim());
    }
  }, [inputValue, onComplete]);

  return (
    <div className="boot-container" ref={containerRef}>
      {phase === 'scrolling' && (
        <div className="boot-text">
          {visibleLines.map((line, i) => (
            <div key={i} className="boot-line">{line || '\u00A0'}</div>
          ))}
          <span className={`cursor ${cursorVisible ? 'visible' : ''}`}>_</span>
        </div>
      )}

      {phase === 'logo' && (
        <div className="logo-container">
          <div
            className="lumon-logo"
            style={{
              opacity: logoOpacity,
              transform: `rotateY(${logoRotation}deg)`,
            }}
          >
            <svg viewBox="0 0 200 200" className="logo-svg">
              <circle cx="100" cy="100" r="90" fill="none" stroke="#ffffff" strokeWidth="2" />
              <circle cx="100" cy="100" r="70" fill="none" stroke="#ffffff" strokeWidth="1" />
              {/* Lumon-style geometric logo */}
              <path d="M100 30 L100 170" stroke="#ffffff" strokeWidth="1.5" />
              <path d="M30 100 L170 100" stroke="#ffffff" strokeWidth="1.5" />
              <circle cx="100" cy="100" r="15" fill="#ffffff" />
              <text x="100" y="195" textAnchor="middle" fill="#ffffff" fontSize="12" fontFamily="monospace">
                LUMON INDUSTRIES
              </text>
            </svg>
          </div>
        </div>
      )}

      {phase === 'input' && (
        <div className="input-container">
          <div className="lumon-header-small">
            <svg viewBox="0 0 200 50" className="header-logo">
              <circle cx="25" cy="25" r="20" fill="none" stroke="#ffffff" strokeWidth="1.5" />
              <circle cx="25" cy="25" r="8" fill="#ffffff" />
              <text x="55" y="30" fill="#ffffff" fontSize="14" fontFamily="monospace">
                LUMON INDUSTRIES
              </text>
            </svg>
          </div>
          <div className="input-prompt">
            <div className="prompt-label">MACRODATA REFINEMENT TERMINAL</div>
            <div className="prompt-sublabel">Enter file name to begin refinement:</div>
            <form onSubmit={handleInputSubmit} className="file-input-form">
              <span className="prompt-caret">&gt; </span>
              <input
                ref={inputRef}
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                className="file-input"
                placeholder="Type file name..."
                autoFocus
              />
              <span className={`cursor input-cursor ${cursorVisible ? 'visible' : ''}`}>_</span>
            </form>
            <div className="input-hint">Press ENTER to load file</div>
          </div>
        </div>
      )}
    </div>
  );
}
