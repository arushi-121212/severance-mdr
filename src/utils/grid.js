import { createNoise2D } from 'simplex-noise';

const TEMPERS = ['WO', 'FC', 'DR', 'MA'];
const TEMPER_INFO = {
  WO: { name: 'Woe', color: '#4a7aff', emotion: 'Melancholy, despair' },
  FC: { name: 'Frolic', color: '#4aff7a', emotion: 'Joy, gaiety, ecstasy' },
  DR: { name: 'Dread', color: '#ff4a7a', emotion: 'Fear, anxiety, apprehension' },
  MA: { name: 'Malice', color: '#ffa64a', emotion: 'Rage, desire to do harm' },
};

export { TEMPERS, TEMPER_INFO };

export function generateGrid(size = 300, seed = Date.now()) {
  const noise2D = createNoise2D(() => {
    // Simple seeded random
    let s = seed;
    return () => {
      s = (s * 16807 + 0) % 2147483647;
      return (s - 1) / 2147483646;
    };
  });

  // Second noise for temper assignment
  const temperNoise = createNoise2D(() => {
    let s = seed + 999;
    return () => {
      s = (s * 16807 + 0) % 2147483647;
      return (s - 1) / 2147483646;
    };
  });

  const grid = new Array(size * size);
  const clusterMap = new Float32Array(size * size);
  const temperMap = new Uint8Array(size * size);
  const digitMap = new Uint8Array(size * size);

  const noiseScale = 0.04;
  const temperNoiseScale = 0.02;
  const threshold = 0.25;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      const noiseVal = noise2D(x * noiseScale, y * noiseScale);
      clusterMap[idx] = noiseVal;

      // Determine if this cell is "active" (part of a cluster)
      const isActive = noiseVal > threshold;

      // Assign temper based on second noise layer
      const tn = temperNoise(x * temperNoiseScale, y * temperNoiseScale);
      // Map noise (-1,1) to 4 tempers
      const temperIdx = Math.floor(((tn + 1) / 2) * 4);
      temperMap[idx] = Math.min(temperIdx, 3);

      // Random digit 0-9
      const digit = Math.floor(Math.abs(noise2D(x * 0.5, y * 0.5) * 13.7 + noiseVal * 7.3) * 10) % 10;
      digitMap[idx] = digit;

      grid[idx] = {
        x,
        y,
        digit,
        noiseVal,
        isActive,
        temper: TEMPERS[temperMap[idx]],
        refined: false,
        animPhase: Math.random() * Math.PI * 2,
        animSpeed: 0.5 + Math.random() * 1.5,
      };
    }
  }

  return { grid, size, clusterMap, temperMap, digitMap };
}

export function getCellAt(gridData, x, y) {
  if (x < 0 || x >= gridData.size || y < 0 || y >= gridData.size) return null;
  return gridData.grid[y * gridData.size + x];
}

// Find connected cluster from a starting cell
export function floodFillCluster(gridData, startX, startY, maxSize = 200) {
  const startCell = getCellAt(gridData, startX, startY);
  if (!startCell || !startCell.isActive || startCell.refined) return [];

  const temper = startCell.temper;
  const visited = new Set();
  const cluster = [];
  const queue = [[startX, startY]];

  while (queue.length > 0 && cluster.length < maxSize) {
    const [cx, cy] = queue.shift();
    const key = `${cx},${cy}`;
    if (visited.has(key)) continue;
    visited.add(key);

    const cell = getCellAt(gridData, cx, cy);
    if (!cell || !cell.isActive || cell.refined || cell.temper !== temper) continue;

    cluster.push(cell);

    // 4-directional neighbors
    queue.push([cx + 1, cy], [cx - 1, cy], [cx, cy + 1], [cx, cy - 1]);
  }

  return cluster;
}
