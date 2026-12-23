import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialState } from '../src/game/state.js';
import { hasPathToGoal, shortestDistance, shortestPath } from '../src/game/pathfinding.js';
import { position } from './helpers.js';

test('open board', () => {
  const state = createInitialState();
  assert.equal(shortestDistance(state, 0), 8);
  assert.equal(shortestDistance(state, 1), 8);
  const path = shortestPath(state, 0);
  assert.equal(path.length, 9);
  assert.deepEqual(path[0], { row: 8, col: 4 });
  assert.equal(path.at(-1).row, 0);
});

test('walls make the path longer', () => {
  // The wall covers columns 4 and 5 above the pawn, so one step aside is needed.
  assert.equal(shortestDistance(position({ walls: ['h74'] }), 0), 9);
});

test('distance on the goal row is 0', () => {
  assert.equal(shortestDistance(position({ pawns: [[0, 0], [4, 4]] }), 0), 0);
});

test('closed area has no path', () => {
  const state = position({ pawns: [[8, 4], [0, 0]], walls: ['h10', 'v00'] });
  assert.equal(shortestDistance(state, 1), Infinity);
  assert.equal(shortestPath(state, 1), null);
  assert.equal(hasPathToGoal(state, 1), false);
  assert.equal(hasPathToGoal(state, 0), true);
});
