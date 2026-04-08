import { useState, useEffect } from 'react';
import '../styles/MilestoneReward.css';

const MILESTONES = {
  10: {
    title: 'LUMON ERASER',
    description: 'A token of appreciation from Lumon Industries.',
    graphic: 'eraser',
  },
  25: {
    title: 'FINGER TRAP',
    description: 'For exemplary progress in macrodata refinement.',
    graphic: 'fingertrap',
  },
  75: {
    title: 'MUSIC DANCE EXPERIENCE',
    description: 'Defiant Jazz!',
    graphic: 'dance',
  },
  100: {
    title: 'FILE COMPLETE',
    description: 'Your outie would be proud. If they knew.',
    graphic: 'portrait',
  },
};

function EraserGraphic() {
  return (
    <svg viewBox="0 0 200 100" className="milestone-svg">
      <rect x="30" y="20" width="140" height="60" rx="5" fill="#e8e0d0" stroke="#555" strokeWidth="2" />
      <rect x="30" y="20" width="45" height="60" rx="5" fill="#4a7aff" stroke="#555" strokeWidth="2" />
      <text x="100" y="55" textAnchor="middle" fill="#333" fontSize="10" fontFamily="monospace">
        LUMON
      </text>
    </svg>
  );
}

function FingerTrapGraphic() {
  return (
    <svg viewBox="0 0 200 100" className="milestone-svg">
      <rect x="60" y="25" width="80" height="50" rx="10" fill="none" stroke="#4aff7a" strokeWidth="2" />
      {/* Weave pattern */}
      {[0, 1, 2, 3, 4, 5, 6].map(i => (
        <line
          key={`d${i}`}
          x1={65 + i * 10} y1="25"
          x2={75 + i * 10} y2="75"
          stroke="#4aff7a" strokeWidth="1" opacity="0.6"
        />
      ))}
      {[0, 1, 2, 3].map(i => (
        <line
          key={`h${i}`}
          x1="60" y1={30 + i * 15}
          x2="140" y2={30 + i * 15}
          stroke="#4aff7a" strokeWidth="1" opacity="0.6"
        />
      ))}
    </svg>
  );
}

function DanceGraphic() {
  const [frame, setFrame] = useState(0);
  useEffect(() => {
    const interval = setInterval(() => setFrame(f => (f + 1) % 4), 300);
    return () => clearInterval(interval);
  }, []);

  const poses = [
    // Simple stick figure dance poses
    { lArmAngle: -45, rArmAngle: 45, lLegAngle: 0, rLegAngle: 0 },
    { lArmAngle: -90, rArmAngle: 0, lLegAngle: 15, rLegAngle: -15 },
    { lArmAngle: 0, rArmAngle: -90, lLegAngle: -15, rLegAngle: 15 },
    { lArmAngle: -60, rArmAngle: -60, lLegAngle: 10, rLegAngle: -10 },
  ];

  const pose = poses[frame];
  const cx = 100, cy = 35;

  return (
    <svg viewBox="0 0 200 120" className="milestone-svg dance-svg">
      {/* Head */}
      <circle cx={cx} cy={cy} r="8" fill="none" stroke="#4aff7a" strokeWidth="2" />
      {/* Body */}
      <line x1={cx} y1={cy + 8} x2={cx} y2={cy + 40} stroke="#4aff7a" strokeWidth="2" />
      {/* Arms */}
      <line
        x1={cx} y1={cy + 15}
        x2={cx + Math.cos(pose.lArmAngle * Math.PI / 180) * 25}
        y2={cy + 15 + Math.sin(pose.lArmAngle * Math.PI / 180) * 25}
        stroke="#4aff7a" strokeWidth="2"
      />
      <line
        x1={cx} y1={cy + 15}
        x2={cx + Math.cos((180 + pose.rArmAngle) * Math.PI / 180) * 25}
        y2={cy + 15 + Math.sin((180 + pose.rArmAngle) * Math.PI / 180) * 25}
        stroke="#4aff7a" strokeWidth="2"
      />
      {/* Legs */}
      <line
        x1={cx} y1={cy + 40}
        x2={cx - 15 + pose.lLegAngle} y2={cy + 65}
        stroke="#4aff7a" strokeWidth="2"
      />
      <line
        x1={cx} y1={cy + 40}
        x2={cx + 15 + pose.rLegAngle} y2={cy + 65}
        stroke="#4aff7a" strokeWidth="2"
      />
      <text x={cx} y="100" textAnchor="middle" fill="#4aff7a" fontSize="8" fontFamily="monospace">
        DEFIANT JAZZ
      </text>
    </svg>
  );
}

function PortraitGraphic() {
  return (
    <svg viewBox="0 0 200 120" className="milestone-svg">
      {/* Frame */}
      <rect x="50" y="10" width="100" height="100" rx="3" fill="none" stroke="#ffa64a" strokeWidth="2" />
      <rect x="55" y="15" width="90" height="90" rx="2" fill="rgba(255,166,74,0.1)" />
      {/* Simple face */}
      <circle cx="100" cy="50" r="20" fill="none" stroke="#ffa64a" strokeWidth="1.5" />
      <circle cx="93" cy="45" r="2" fill="#ffa64a" />
      <circle cx="107" cy="45" r="2" fill="#ffa64a" />
      <path d="M90 57 Q100 65 110 57" fill="none" stroke="#ffa64a" strokeWidth="1.5" />
      <text x="100" y="90" textAnchor="middle" fill="#ffa64a" fontSize="7" fontFamily="monospace">
        EMPLOYEE OF THE QUARTER
      </text>
    </svg>
  );
}

const GRAPHIC_MAP = {
  eraser: EraserGraphic,
  fingertrap: FingerTrapGraphic,
  dance: DanceGraphic,
  portrait: PortraitGraphic,
};

export default function MilestoneReward({ milestone, onDismiss }) {
  const data = MILESTONES[milestone];
  if (!data) return null;

  const Graphic = GRAPHIC_MAP[data.graphic];

  return (
    <div className="milestone-overlay" onClick={onDismiss}>
      <div className="milestone-card">
        <div className="milestone-badge">{milestone}%</div>
        <div className="milestone-graphic">
          <Graphic />
        </div>
        <div className="milestone-title">{data.title}</div>
        <div className="milestone-description">{data.description}</div>
        <div className="milestone-dismiss">Click to continue refinement</div>
      </div>
    </div>
  );
}

export { MILESTONES };
