import test from 'node:test';
import assert from 'node:assert/strict';
import { getWinner } from '../src/game/rules.js';
import { createOpening, playGame, runMatch } from '../experiments/match.js';
import { comparePruning } from '../experiments/pruning.js';

test('createOpening', () => {
  const state = createOpening(4);
  assert.equal(state.turn, 0);
  assert.equal(getWinner(state), null);
});

test('playGame finishes', () => {
  const game = playGame(['greedy', 'greedy'], createOpening(2));
  assert.ok([0, 1, null].includes(game.winner));
  assert.ok(game.plies > 0);
  assert.equal(game.depths.length, 2);
});

test('runMatch: results add up and greedy beats random', () => {
  const result = runMatch('greedy', 'random', 10);
  assert.equal(result.winsA + result.winsB + result.draws, 10);
  assert.ok(result.winsA > result.winsB);
  assert.equal(result.winRateA, result.winsA / 10);
});

test('comparePruning: alpha-beta searches fewer nodes', () => {
  const result = comparePruning(2, 2);
  assert.ok(result.averageNodesAlphaBeta < result.averageNodesMinimax);
  assert.ok(result.savedPercent > 0 && result.savedPercent < 100);
});
