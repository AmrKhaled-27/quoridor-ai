import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialState } from '../src/game/state.js';
import { applyMove, getWinner, isLegalMove } from '../src/game/rules.js';
import { greedyMove, randomMove } from '../src/ai/easy.js';
import { DEFAULT_WEIGHTS, evaluate, getFeatures } from '../src/ai/evaluation.js';
import { position } from './helpers.js';

test('randomMove is always legal', () => {
  let state = createInitialState();
  for (let i = 0; i < 60 && getWinner(state) === null; i++) {
    const move = randomMove(state);
    assert.ok(isLegalMove(state, move));
    state = applyMove(state, move);
  }
});

test('greedyMove follows the shortest path and jumps', () => {
  assert.deepEqual(greedyMove(createInitialState()), { type: 'pawn', row: 7, col: 4 });
  assert.deepEqual(greedyMove(position({ pawns: [[5, 4], [4, 4]] })), { type: 'pawn', row: 3, col: 4 });
});

test('getFeatures has one value per weight', () => {
  const features = getFeatures(createInitialState(), 0);
  assert.deepEqual(Object.keys(features).sort(), Object.keys(DEFAULT_WEIGHTS).sort());
});

test('evaluate: equal position is 0, being closer is better, and it is symmetric', () => {
  assert.equal(Math.abs(evaluate(createInitialState(), 0)), 0);
  const ahead = position({ pawns: [[4, 4], [0, 4]] });
  assert.ok(evaluate(ahead, 0) > 0);
  assert.equal(evaluate(ahead, 0), -evaluate(ahead, 1));
});
