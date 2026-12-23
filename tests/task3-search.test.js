import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialState, sameMove } from '../src/game/state.js';
import { getPawnMoves, isLegalMove } from '../src/game/rules.js';
import { getCandidateMoves, orderMoves, searchFixedDepth, searchIterative } from '../src/ai/search.js';
import { position } from './helpers.js';

const middleGame = position({ pawns: [[5, 4], [3, 4]], walls: ['h43', 'v52', 'h26'], wallsLeft: [8, 9] });

test('getCandidateMoves: legal, and includes every pawn move', () => {
  for (const state of [createInitialState(), middleGame]) {
    const moves = getCandidateMoves(state);
    assert.ok(moves.every((move) => isLegalMove(state, move)));
    assert.equal(moves.filter((move) => move.type === 'pawn').length, getPawnMoves(state).length);
  }
});

test('orderMoves: same moves, with bestFirst at the front', () => {
  const moves = getCandidateMoves(middleGame);
  const best = moves.at(-1);
  const ordered = orderMoves(middleGame, moves, best);
  assert.equal(ordered.length, moves.length);
  assert.ok(sameMove(ordered[0], best));
  assert.ok(moves.every((move) => ordered.some((other) => sameMove(move, other))));
});

test('alpha-beta gives the minimax score with fewer nodes', () => {
  for (const state of [createInitialState(), middleGame]) {
    const plain = searchFixedDepth(state, { depth: 2, pruning: false });
    const pruned = searchFixedDepth(state, { depth: 2, pruning: true });
    assert.equal(pruned.score, plain.score);
    assert.ok(pruned.nodes < plain.nodes);
  }
});

test('takes a win in one move', () => {
  const state = position({ pawns: [[1, 2], [6, 6]] });
  assert.equal(searchFixedDepth(state, { depth: 2 }).move.row, 0);
  assert.equal(searchIterative(state, { timeLimitMs: 300 }).move.row, 0);
});

test('searchIterative: legal move inside the time limit', () => {
  for (const state of [createInitialState(), middleGame]) {
    const start = performance.now();
    const result = searchIterative(state, { timeLimitMs: 500 });
    assert.ok(performance.now() - start < 700, 'exceeded the time limit');
    assert.ok(isLegalMove(state, result.move));
    assert.ok(result.depth >= 1);
  }
});

test('searchIterative: still legal with almost no time', () => {
  assert.ok(isLegalMove(middleGame, searchIterative(middleGame, { timeLimitMs: 0 }).move));
});
