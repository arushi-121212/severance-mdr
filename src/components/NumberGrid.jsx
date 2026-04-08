import { useRef, useEffect, useState, useCallback, useMemo } from 'react';
import { TEMPER_INFO } from '../utils/grid';
import '../styles/NumberGrid.css';

const CELL_SIZE = 32;
const LENS_RADIUS = 80;
const MAX_MAGNIFICATION = 2.2;
const JITTER_AMOUNT = 1.5;
const ACTIVE_JITTER = 4;

export default function NumberGrid({
  gridData,
  viewport,
  onViewportChange,
  zoom,
  onZoomChange,
  mousePos,
  onMouseMove,
  selection,
  onSelectionStart,
  onSelectionEnd,
  onSelectionMove,
  refinedCells,
}) {
  const canvasRef = useRef(null);
  const animFrameRef = useRef(null);
  const timeRef = useRef(0);
  const lastFrameRef = useRef(0);
  const containerRef = useRef(null);

  const effectiveCellSize = CELL_SIZE * zoom;

  // Compute visible range
  const getVisibleRange = useCallback(() => {
    if (!containerRef.current) return { startX: 0, startY: 0, endX: 20, endY: 20 };
    const w = containerRef.current.clientWidth;
    const h = containerRef.current.clientHeight;
    const startX = Math.floor(viewport.x / effectiveCellSize);
    const startY = Math.floor(viewport.y / effectiveCellSize);
    const endX = Math.min(startX + Math.ceil(w / effectiveCellSize) + 2, gridData.size);
    const endY = Math.min(startY + Math.ceil(h / effectiveCellSize) + 2, gridData.size);
    return {
      startX: Math.max(0, startX),
      startY: Math.max(0, startY),
      endX,
      endY,
    };
  }, [viewport, effectiveCellSize, gridData.size]);

  // Calculate lens magnification for a cell
  const getLensMagnification = useCallback((cellScreenX, cellScreenY, mx, my) => {
    const dx = cellScreenX - mx;
    const dy = cellScreenY - my;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist > LENS_RADIUS + effectiveCellSize) return 1;

    // Area-based overlap approximation
    const cellHalf = effectiveCellSize / 2;
    const overlapDist = LENS_RADIUS - dist + cellHalf;
    if (overlapDist <= 0) return 1;

    const overlapRatio = Math.min(overlapDist / (cellHalf * 2), 1);
    const smoothRatio = overlapRatio * overlapRatio * (3 - 2 * overlapRatio); // smoothstep
    return 1 + (MAX_MAGNIFICATION - 1) * smoothRatio;
  }, [effectiveCellSize]);

  // Main render loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !gridData) return;
    const ctx = canvas.getContext('2d');

    const render = (timestamp) => {
      const dt = (timestamp - lastFrameRef.current) / 1000;
      lastFrameRef.current = timestamp;
      timeRef.current += dt;
      const time = timeRef.current;

      const container = containerRef.current;
      if (!container) return;

      const w = container.clientWidth;
      const h = container.clientHeight;
      const dpr = window.devicePixelRatio || 1;

      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Clear
      ctx.fillStyle = '#0a0a0f';
      ctx.fillRect(0, 0, w, h);

      const range = getVisibleRange();
      const offsetX = -(viewport.x % effectiveCellSize);
      const offsetY = -(viewport.y % effectiveCellSize);

      // Draw grid lines (very subtle)
      ctx.strokeStyle = 'rgba(255,255,255,0.03)';
      ctx.lineWidth = 0.5;
      for (let gx = range.startX; gx <= range.endX; gx++) {
        const sx = offsetX + (gx - range.startX) * effectiveCellSize;
        ctx.beginPath();
        ctx.moveTo(sx, 0);
        ctx.lineTo(sx, h);
        ctx.stroke();
      }
      for (let gy = range.startY; gy <= range.endY; gy++) {
        const sy = offsetY + (gy - range.startY) * effectiveCellSize;
        ctx.beginPath();
        ctx.moveTo(0, sy);
        ctx.lineTo(w, sy);
        ctx.stroke();
      }

      // Draw numbers
      for (let gy = range.startY; gy < range.endY; gy++) {
        for (let gx = range.startX; gx < range.endX; gx++) {
          const idx = gy * gridData.size + gx;
          const cell = gridData.grid[idx];
          if (!cell || cell.refined || refinedCells.has(`${gx},${gy}`)) continue;

          const screenX = offsetX + (gx - range.startX) * effectiveCellSize + effectiveCellSize / 2;
          const screenY = offsetY + (gy - range.startY) * effectiveCellSize + effectiveCellSize / 2;

          // Magnification
          let mag = 1;
          if (mousePos.x !== null) {
            mag = getLensMagnification(screenX, screenY, mousePos.x, mousePos.y);
          }

          // Animation - jitter and breathe
          const phase = cell.animPhase + time * cell.animSpeed;
          const isActive = cell.isActive;
          const isHovered = mag > 1.1;
          const jitterScale = isActive ? (isHovered ? ACTIVE_JITTER * 1.5 : ACTIVE_JITTER) : JITTER_AMOUNT;

          const jitterX = Math.sin(phase * 1.3) * jitterScale * (isHovered ? 1.5 : 0.5);
          const jitterY = Math.cos(phase * 0.9) * jitterScale * (isHovered ? 1.5 : 0.5);
          const breathe = 1 + Math.sin(phase * 0.7) * (isActive ? 0.08 : 0.03);

          const finalSize = effectiveCellSize * 0.5 * mag * breathe;

          // Color
          let alpha = isActive ? 0.95 : 0.4;
          let color;
          if (isActive) {
            const info = TEMPER_INFO[cell.temper];
            color = info.color;
            if (isHovered) {
              alpha = 1;
            }
          } else {
            color = '#ffffff';
          }

          // Selection highlight
          if (selection && !selection.committed) {
            const sx1 = Math.min(selection.startX, selection.endX);
            const sy1 = Math.min(selection.startY, selection.endY);
            const sx2 = Math.max(selection.startX, selection.endX);
            const sy2 = Math.max(selection.startY, selection.endY);
            if (gx >= sx1 && gx <= sx2 && gy >= sy1 && gy <= sy2) {
              if (isActive) {
                // Draw selection highlight
                ctx.fillStyle = `rgba(255,255,255,0.08)`;
                ctx.fillRect(
                  screenX - effectiveCellSize / 2,
                  screenY - effectiveCellSize / 2,
                  effectiveCellSize,
                  effectiveCellSize
                );
                alpha = 1;
              }
            }
          }

          ctx.font = `${Math.round(finalSize)}px "JetBrains Mono", "Courier New", monospace`;
          ctx.fillStyle = color;
          ctx.globalAlpha = alpha;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(
            String(cell.digit),
            screenX + jitterX,
            screenY + jitterY
          );
          ctx.globalAlpha = 1;
        }
      }

      // Draw selection rectangle
      if (selection && !selection.committed) {
        const sx1 = Math.min(selection.startX, selection.endX);
        const sy1 = Math.min(selection.startY, selection.endY);
        const sx2 = Math.max(selection.startX, selection.endX);
        const sy2 = Math.max(selection.startY, selection.endY);

        const rx = offsetX + (sx1 - range.startX) * effectiveCellSize;
        const ry = offsetY + (sy1 - range.startY) * effectiveCellSize;
        const rw = (sx2 - sx1 + 1) * effectiveCellSize;
        const rh = (sy2 - sy1 + 1) * effectiveCellSize;

        ctx.strokeStyle = 'rgba(255,255,255,0.6)';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 4]);
        ctx.strokeRect(rx, ry, rw, rh);
        ctx.setLineDash([]);
      }

      animFrameRef.current = requestAnimationFrame(render);
    };

    animFrameRef.current = requestAnimationFrame(render);
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [gridData, viewport, zoom, mousePos, selection, refinedCells, effectiveCellSize, getVisibleRange, getLensMagnification]);

  // Mouse handlers
  const handleMouseMove = useCallback((e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    onMouseMove({ x, y });

    if (selection && selection.dragging) {
      const range = getVisibleRange();
      const gx = range.startX + Math.floor((x + (viewport.x % effectiveCellSize)) / effectiveCellSize);
      const gy = range.startY + Math.floor((y + (viewport.y % effectiveCellSize)) / effectiveCellSize);
      onSelectionMove(gx, gy);
    }
  }, [onMouseMove, selection, getVisibleRange, viewport, effectiveCellSize, onSelectionMove]);

  const handleMouseDown = useCallback((e) => {
    if (e.button !== 0) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const range = getVisibleRange();
    const gx = range.startX + Math.floor((x + (viewport.x % effectiveCellSize)) / effectiveCellSize);
    const gy = range.startY + Math.floor((y + (viewport.y % effectiveCellSize)) / effectiveCellSize);
    onSelectionStart(gx, gy);
  }, [getVisibleRange, viewport, effectiveCellSize, onSelectionStart]);

  const handleMouseUp = useCallback(() => {
    if (selection && selection.dragging) {
      onSelectionEnd();
    }
  }, [selection, onSelectionEnd]);

  const handleWheel = useCallback((e) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.1 : 0.1;
    onZoomChange(Math.max(0.3, Math.min(3, zoom + delta)));
  }, [zoom, onZoomChange]);

  return (
    <div className="grid-container" ref={containerRef}>
      <canvas
        ref={canvasRef}
        className="number-canvas"
        onMouseMove={handleMouseMove}
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        onMouseLeave={() => onMouseMove({ x: null, y: null })}
        onWheel={handleWheel}
      />
    </div>
  );
}
