import test from 'node:test';
import assert from 'node:assert/strict';
import { cellToPixel, createLayout, pixelToCell, pixelToWall } from '../src/ui/geometry.js';

// 50 px squares and 10 px gaps on a 530 px board.
const layout = createLayout(530, 9);

test('cellToPixel', () => {
  const { x, y } = cellToPixel(layout, { row: 2, col: 3 });
  assert.ok(Math.abs(x - 180) < 0.001 && Math.abs(y - 120) < 0.001);
});

test('pixelToCell', () => {
  assert.deepEqual(pixelToCell(layout, 9, 200, 140), { row: 2, col: 3 });
  assert.equal(pixelToCell(layout, 9, 55, 20), null);
  assert.equal(pixelToCell(layout, 9, 600, 20), null);
  assert.equal(pixelToCell(layout, 9, -5, 20), null);
});

test('pixelToWall', () => {
  assert.deepEqual(pixelToWall(layout, 9, 200, 175), { row: 2, col: 3, orientation: 'h' });
  assert.deepEqual(pixelToWall(layout, 9, 235, 140), { row: 2, col: 3, orientation: 'v' });
  assert.deepEqual(pixelToWall(layout, 9, 500, 55), { row: 0, col: 7, orientation: 'h' });
  assert.equal(pixelToWall(layout, 9, 200, 140), null);
});
