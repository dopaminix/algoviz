import { describe, expect, it } from 'vitest';
import { recursiveBacktracker } from './maze';

describe('recursive backtracker', () => {
  it('always builds a perfect maze: every room reached, exactly rooms - 1 openings', () => {
    const rows = 21, cols = 41, rooms = 10 * 20;
    for (let t = 0; t < 300; t++) {
      const open = new Uint8Array(rows * cols);
      for (const { open: cells } of recursiveBacktracker(rows, cols)) for (const i of cells) open[i] = 1;
      const openCount = open.reduce((s, v) => s + v, 0);
      expect(openCount).toBe(rooms + rooms - 1);

      // Flood fill from (1, 1) reaches every open cell.
      const seen = new Uint8Array(rows * cols);
      const stack = [cols + 1];
      seen[cols + 1] = 1;
      let reached = 0;
      while (stack.length) {
        const i = stack.pop();
        reached++;
        for (const n of [i - cols, i + 1, i + cols, i - 1]) {
          if (open[n] && !seen[n]) {
            seen[n] = 1;
            stack.push(n);
          }
        }
      }
      expect(reached).toBe(openCount);
    }
  });
});
