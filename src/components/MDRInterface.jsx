import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import NumberGrid from './NumberGrid';
import Bins from './Bins';
import ProgressBar from './ProgressBar';
import Coordinates from './Coordinates';
import MilestoneReward, { MILESTONES } from './MilestoneReward';
import ThumbsDown from './ThumbsDown';
import Screensaver from './Screensaver';
import { generateGrid, TEMPERS } from '../utils/grid';
import '../styles/MDRInterface.css';

const PAN_SPEED = 12;
const TARGET_PER_TEMPER = 25;
const IDLE_TIMEOUT = 60000; // 60 seconds

function createEmptyBins() {
  return Array.from({ length: 5 }, () => ({
    tempers: { WO: 0, FC: 0, DR: 0, MA: 0 },
    targetPerTemper: TARGET_PER_TEMPER,
    items: [],
  }));
}

export default function MDRInterface({ fileName }) {
  const [gridData, setGridData] = useState(null);
  const [viewport, setViewport] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [mousePos, setMousePos] = useState({ x: null, y: null });
  const [selection, setSelection] = useState(null);
  const [bins, setBins] = useState(createEmptyBins);
  const [openBinIndex, setOpenBinIndex] = useState(null);
  const [animatingNumbers, setAnimatingNumbers] = useState([]);
  const [refinedCells, setRefinedCells] = useState(new Set());
  const [showThumbsDown, setShowThumbsDown] = useState(false);
  const [activeMilestone, setActiveMilestone] = useState(null);
  const [shownMilestones, setShownMilestones] = useState(new Set());
  const [showScreensaver, setShowScreensaver] = useState(false);
  const [loading, setLoading] = useState(true);

  const keysPressed = useRef(new Set());
  const idleTimerRef = useRef(null);

  // Generate grid on mount
  useEffect(() => {
    const seed = fileName.split('').reduce((a, c) => a + c.charCodeAt(0), 0) * 1337;
    const timer = setTimeout(() => {
      const data = generateGrid(300, seed);
      setGridData(data);
      // Start viewport roughly centered
      setViewport({ x: 100 * 32, y: 100 * 32 });
      setLoading(false);
    }, 800);
    return () => clearTimeout(timer);
  }, [fileName]);

  // Calculate progress
  const progress = useMemo(() => {
    const totalNeeded = 5 * 4 * TARGET_PER_TEMPER; // 5 bins * 4 tempers * target each
    const totalFilled = bins.reduce((sum, bin) =>
      sum + Object.values(bin.tempers).reduce((a, b) => a + b, 0), 0);
    return (totalFilled / totalNeeded) * 100;
  }, [bins]);

  // Check milestones
  useEffect(() => {
    const milestoneThresholds = [10, 25, 75, 100];
    for (const threshold of milestoneThresholds) {
      if (progress >= threshold && !shownMilestones.has(threshold)) {
        setActiveMilestone(threshold);
        setShownMilestones(prev => new Set([...prev, threshold]));
        break;
      }
    }
  }, [progress, shownMilestones]);

  // Keyboard panning
  useEffect(() => {
    const handleKeyDown = (e) => {
      keysPressed.current.add(e.key);
      resetIdleTimer();

      // 'B' to release selection into open bin
      if (e.key === 'b' || e.key === 'B') {
        if (selection && selection.committed && openBinIndex !== null) {
          releaseIntoBin(openBinIndex);
        }
      }

      // 'Escape' to cancel selection
      if (e.key === 'Escape') {
        setSelection(null);
        setOpenBinIndex(null);
      }

      // Number keys 1-5 to open bins
      if (e.key >= '1' && e.key <= '5') {
        const binIdx = parseInt(e.key) - 1;
        setOpenBinIndex(prev => prev === binIdx ? null : binIdx);
      }
    };

    const handleKeyUp = (e) => {
      keysPressed.current.delete(e.key);
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [selection, openBinIndex]);

  // Pan animation loop
  useEffect(() => {
    let running = true;
    const panLoop = () => {
      if (!running) return;
      const keys = keysPressed.current;
      let dx = 0, dy = 0;
      if (keys.has('ArrowLeft') || keys.has('a') || keys.has('A')) dx -= PAN_SPEED;
      if (keys.has('ArrowRight') || keys.has('d') || keys.has('D')) dx += PAN_SPEED;
      if (keys.has('ArrowUp') || keys.has('w') || keys.has('W')) dy -= PAN_SPEED;
      if (keys.has('ArrowDown') || keys.has('s') || keys.has('S')) dy += PAN_SPEED;

      if (keys.has('=') || keys.has('+')) {
        setZoom(z => Math.min(3, z + 0.02));
      }
      if (keys.has('-') || keys.has('_')) {
        setZoom(z => Math.max(0.3, z - 0.02));
      }

      if (dx !== 0 || dy !== 0) {
        setViewport(v => ({
          x: Math.max(0, v.x + dx),
          y: Math.max(0, v.y + dy),
        }));
      }
      requestAnimationFrame(panLoop);
    };
    requestAnimationFrame(panLoop);
    return () => { running = false; };
  }, []);

  // Idle timer for screensaver
  const resetIdleTimer = useCallback(() => {
    if (showScreensaver) return;
    if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    idleTimerRef.current = setTimeout(() => setShowScreensaver(true), IDLE_TIMEOUT);
  }, [showScreensaver]);

  useEffect(() => {
    resetIdleTimer();
    const handleActivity = () => resetIdleTimer();
    window.addEventListener('mousemove', handleActivity);
    window.addEventListener('keydown', handleActivity);
    return () => {
      window.removeEventListener('mousemove', handleActivity);
      window.removeEventListener('keydown', handleActivity);
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    };
  }, [resetIdleTimer]);

  // Selection handlers
  const handleSelectionStart = useCallback((gx, gy) => {
    setSelection({ startX: gx, startY: gy, endX: gx, endY: gy, dragging: true, committed: false, cells: [] });
  }, []);

  const handleSelectionMove = useCallback((gx, gy) => {
    setSelection(prev => {
      if (!prev || !prev.dragging) return prev;
      return { ...prev, endX: gx, endY: gy };
    });
  }, []);

  const handleSelectionEnd = useCallback(() => {
    setSelection(prev => {
      if (!prev) return null;

      if (!gridData) return null;

      // Collect selected active cells
      const sx1 = Math.min(prev.startX, prev.endX);
      const sy1 = Math.min(prev.startY, prev.endY);
      const sx2 = Math.max(prev.startX, prev.endX);
      const sy2 = Math.max(prev.startY, prev.endY);

      const selectedCells = [];
      for (let y = sy1; y <= sy2; y++) {
        for (let x = sx1; x <= sx2; x++) {
          if (x < 0 || x >= gridData.size || y < 0 || y >= gridData.size) continue;
          const cell = gridData.grid[y * gridData.size + x];
          if (cell && cell.isActive && !cell.refined && !refinedCells.has(`${x},${y}`)) {
            selectedCells.push(cell);
          }
        }
      }

      if (selectedCells.length === 0) return null;

      return { ...prev, dragging: false, committed: true, cells: selectedCells };
    });
  }, [gridData, refinedCells]);

  // Release selected numbers into a bin
  const releaseIntoBin = useCallback((binIndex) => {
    if (!selection || !selection.committed || selection.cells.length === 0) return;

    const cells = selection.cells;
    // Check if majority of cells share same temper
    const temperCounts = {};
    cells.forEach(c => {
      temperCounts[c.temper] = (temperCounts[c.temper] || 0) + 1;
    });
    const dominantTemper = Object.entries(temperCounts).sort((a, b) => b[1] - a[1])[0];
    const dominantRatio = dominantTemper[1] / cells.length;

    if (dominantRatio < 0.6) {
      // Mixed cluster — thumbs down
      setShowThumbsDown(true);
      setSelection(null);
      return;
    }

    const temper = dominantTemper[0];

    // Animate numbers flying to bin
    const newAnimating = cells.slice(0, 20).map((cell, i) => ({
      id: `${cell.x}-${cell.y}-${Date.now()}`,
      digit: cell.digit,
      temper: cell.temper,
      targetBin: binIndex,
      x: '50%',
      y: '-50px',
    }));
    setAnimatingNumbers(newAnimating);

    // Mark cells as refined
    setRefinedCells(prev => {
      const next = new Set(prev);
      cells.forEach(c => next.add(`${c.x},${c.y}`));
      return next;
    });

    // Update bin
    setBins(prev => {
      const next = [...prev];
      next[binIndex] = {
        ...next[binIndex],
        tempers: {
          ...next[binIndex].tempers,
          [temper]: next[binIndex].tempers[temper] + cells.length,
        },
        items: [...next[binIndex].items, ...cells],
      };
      return next;
    });

    // Mark cells refined in grid data
    if (gridData) {
      cells.forEach(c => { c.refined = true; });
    }

    setSelection(null);
    setOpenBinIndex(null);

    // Clean up animation
    setTimeout(() => setAnimatingNumbers([]), 800);
  }, [selection, gridData]);

  const handleBinClick = useCallback((index) => {
    if (selection && selection.committed) {
      releaseIntoBin(index);
    } else {
      setOpenBinIndex(prev => prev === index ? null : index);
    }
  }, [selection, releaseIntoBin]);

  // Calculate grid position for coordinates
  const gridX = Math.floor(viewport.x / (32 * zoom));
  const gridY = Math.floor(viewport.y / (32 * zoom));

  if (loading) {
    return (
      <div className="mdr-loading">
        <div className="loading-text">Loading {fileName}...</div>
        <div className="loading-bar">
          <div className="loading-fill" />
        </div>
      </div>
    );
  }

  if (showScreensaver) {
    return <Screensaver onDismiss={() => setShowScreensaver(false)} />;
  }

  return (
    <div className="mdr-interface">
      {/* Top bar */}
      <div className="mdr-top-bar">
        <ProgressBar progress={progress} fileName={fileName} />
      </div>

      {/* Main content area */}
      <div className="mdr-main">
        {gridData && (
          <NumberGrid
            gridData={gridData}
            viewport={viewport}
            onViewportChange={setViewport}
            zoom={zoom}
            onZoomChange={setZoom}
            mousePos={mousePos}
            onMouseMove={setMousePos}
            selection={selection}
            onSelectionStart={handleSelectionStart}
            onSelectionEnd={handleSelectionEnd}
            onSelectionMove={handleSelectionMove}
            refinedCells={refinedCells}
          />
        )}

        {/* Selection info */}
        {selection && selection.committed && (
          <div className="selection-info">
            <div className="selection-count">{selection.cells.length} numbers selected</div>
            <div className="selection-hint">Click a bin or press 1-5 to assign, then B to confirm</div>
          </div>
        )}
      </div>

      {/* Bottom bar with bins */}
      <div className="mdr-bottom-bar">
        <Bins
          bins={bins}
          openBinIndex={openBinIndex}
          onBinClick={handleBinClick}
          animatingNumbers={animatingNumbers}
        />
      </div>

      {/* Coordinates overlay */}
      <Coordinates x={gridX} y={gridY} zoom={zoom} />

      {/* Thumbs down overlay */}
      {showThumbsDown && (
        <ThumbsDown onDone={() => setShowThumbsDown(false)} />
      )}

      {/* Milestone reward */}
      {activeMilestone && (
        <MilestoneReward
          milestone={activeMilestone}
          onDismiss={() => setActiveMilestone(null)}
        />
      )}

      {/* Keyboard hints */}
      <div className="keyboard-hints">
        <span>WASD/Arrows: Pan</span>
        <span>+/-: Zoom</span>
        <span>Click+Drag: Select</span>
        <span>1-5: Open Bin</span>
        <span>B: Deposit</span>
        <span>Esc: Cancel</span>
      </div>
    </div>
  );
}
