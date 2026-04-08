import { useState, useCallback, useRef, useEffect } from 'react';
import { TEMPERS, TEMPER_INFO } from '../utils/grid';
import '../styles/Bins.css';

function BinLid({ isOpen }) {
  const [angle, setAngle] = useState(0);
  const animRef = useRef(null);

  useEffect(() => {
    const targetAngle = isOpen ? 75 : 0;
    let current = angle;
    const animate = () => {
      const diff = targetAngle - current;
      if (Math.abs(diff) < 0.5) {
        setAngle(targetAngle);
        return;
      }
      current += diff * 0.15;
      setAngle(current);
      animRef.current = requestAnimationFrame(animate);
    };
    animRef.current = requestAnimationFrame(animate);
    return () => { if (animRef.current) cancelAnimationFrame(animRef.current); };
  }, [isOpen]);

  // Create 3D flap effect with SVG parallelogram
  const lidHeight = 20;
  const lidWidth = 100;
  const perspective = Math.cos((angle * Math.PI) / 180);
  const skew = Math.sin((angle * Math.PI) / 180) * lidHeight;

  return (
    <svg className="bin-lid" viewBox={`0 0 ${lidWidth} ${lidHeight + 5}`} preserveAspectRatio="none">
      <polygon
        points={`0,${lidHeight} ${lidWidth},${lidHeight} ${lidWidth - skew * 0.3},${lidHeight - lidHeight * perspective} ${skew * 0.3},${lidHeight - lidHeight * perspective}`}
        fill="rgba(255,255,255,0.12)"
        stroke="rgba(255,255,255,0.4)"
        strokeWidth="1"
      />
    </svg>
  );
}

function TemperBar({ temper, value, max }) {
  const pct = max > 0 ? Math.min((value / max) * 100, 100) : 0;
  const info = TEMPER_INFO[temper];

  return (
    <div className="temper-bar">
      <span className="temper-label" style={{ color: info.color }}>{temper}</span>
      <div className="temper-track">
        <div
          className="temper-fill"
          style={{ width: `${pct}%`, backgroundColor: info.color }}
        />
      </div>
    </div>
  );
}

export default function Bins({ bins, openBinIndex, onBinClick, animatingNumbers }) {
  return (
    <div className="bins-container">
      {bins.map((bin, i) => {
        const isOpen = openBinIndex === i;
        const totalItems = Object.values(bin.tempers).reduce((a, b) => a + b, 0);

        return (
          <div
            key={i}
            className={`bin ${isOpen ? 'open' : ''}`}
            onClick={() => onBinClick(i)}
          >
            <BinLid isOpen={isOpen} />
            <div className="bin-body">
              <div className="bin-label">{String(i + 1).padStart(2, '0')}</div>
              <div className="bin-tempers">
                {TEMPERS.map(t => (
                  <TemperBar
                    key={t}
                    temper={t}
                    value={bin.tempers[t]}
                    max={bin.targetPerTemper}
                  />
                ))}
              </div>
              <div className="bin-count">{totalItems} items</div>
            </div>

            {/* Animating numbers flying in */}
            {animatingNumbers
              .filter(an => an.targetBin === i)
              .map(an => (
                <div
                  key={an.id}
                  className="flying-number"
                  style={{
                    left: an.x,
                    top: an.y,
                    color: TEMPER_INFO[an.temper]?.color || '#fff',
                  }}
                >
                  {an.digit}
                </div>
              ))}
          </div>
        );
      })}
    </div>
  );
}
