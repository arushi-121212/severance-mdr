import '../styles/ProgressBar.css';

export default function ProgressBar({ progress, fileName }) {
  return (
    <div className="progress-container">
      <div className="progress-file-name">{fileName}</div>
      <div className="progress-bar-wrapper">
        <div className="progress-track">
          <div
            className="progress-fill"
            style={{ width: `${Math.min(progress, 100)}%` }}
          />
        </div>
        <span className="progress-text">{progress.toFixed(1)}%</span>
      </div>
    </div>
  );
}
