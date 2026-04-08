import '../styles/Coordinates.css';

export default function Coordinates({ x, y, zoom }) {
  return (
    <div className="coordinates">
      <span className="coord-label">POS</span>
      <span className="coord-value">{String(Math.floor(x)).padStart(4, '0')}</span>
      <span className="coord-sep">,</span>
      <span className="coord-value">{String(Math.floor(y)).padStart(4, '0')}</span>
      <span className="coord-zoom">Z:{zoom.toFixed(1)}x</span>
    </div>
  );
}
