import { useState, useEffect, useCallback } from 'react';
import { getRandomFiles } from '../utils/fileNames';
import '../styles/Rolodex.css';

export default function Rolodex({ typedName, onSelectFile }) {
  const [files] = useState(() => {
    const randomFiles = getRandomFiles(7);
    // Ensure the typed name is in the list
    if (!randomFiles.includes(typedName)) {
      randomFiles[Math.floor(Math.random() * randomFiles.length)] = typedName;
    }
    return randomFiles.sort();
  });
  const [activeIndex, setActiveIndex] = useState(0);
  const [isFlipping, setIsFlipping] = useState(false);

  const handleKeyDown = useCallback((e) => {
    if (isFlipping) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      setIsFlipping(true);
      setActiveIndex(prev => Math.min(prev + 1, files.length - 1));
      setTimeout(() => setIsFlipping(false), 200);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      setIsFlipping(true);
      setActiveIndex(prev => Math.max(prev - 1, 0));
      setTimeout(() => setIsFlipping(false), 200);
    } else if (e.key === 'Enter') {
      onSelectFile(files[activeIndex]);
    }
  }, [activeIndex, files, isFlipping, onSelectFile]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  return (
    <div className="rolodex-container">
      <div className="rolodex-header">FILE DIRECTORY</div>
      <div className="rolodex-subtitle">Use arrow keys to browse. Press ENTER to select.</div>

      <div className="rolodex-card-area">
        {/* Tab strip */}
        <div className="rolodex-tabs">
          {files.map((file, i) => (
            <div
              key={file}
              className={`rolodex-tab ${i === activeIndex ? 'active' : ''} ${i < activeIndex ? 'behind' : ''}`}
              onClick={() => { setActiveIndex(i); }}
            >
              <span className="tab-label">{file.charAt(0).toUpperCase()}</span>
            </div>
          ))}
        </div>

        {/* Main card */}
        <div className="rolodex-card" key={activeIndex}>
          <div className="card-border">
            <div className="card-content">
              <div className="card-label">PROJECT FILE</div>
              <div className="card-name">{files[activeIndex]}</div>
              <div className="card-details">
                <div className="card-detail-row">
                  <span className="detail-label">STATUS:</span>
                  <span className="detail-value">UNREFINED</span>
                </div>
                <div className="card-detail-row">
                  <span className="detail-label">CLASS:</span>
                  <span className="detail-value">MACRODATA</span>
                </div>
                <div className="card-detail-row">
                  <span className="detail-label">SECTOR:</span>
                  <span className="detail-value">{String(activeIndex + 1).padStart(2, '0')}</span>
                </div>
              </div>
              <div className="card-footer">
                LUMON INDUSTRIES - CONFIDENTIAL
              </div>
            </div>
          </div>
        </div>

        <div className="rolodex-counter">
          {activeIndex + 1} / {files.length}
        </div>
      </div>
    </div>
  );
}
