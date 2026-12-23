import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialState } from '../src/game/state.js';
import {
  applyMove, getLegalMoves, getPawnMoves, getWinner, isLegalMove, isLegalWall, isWallBetween, wallFits,
} from '../src/game/rules.js';
import { cells, position, wall } from './helpers.js';

test('isWallBetween: a wall covers two edges, in both directions', () => {
  const state = position({ walls: ['h44', 'v00'] });
  const at = (row, col) => ({ row, col });
  assert.equal(isWallBetween(state, at(4, 4), at(5, 4)), true);
  assert.equal(isWallBetween(state, at(5, 5), at(4, 5)), true);
  assert.equal(isWallBetween(state, at(4, 6), at(5, 6)), false);
  assert.equal(isWallBetween(state, at(0, 0), at(0, 1)), true);
  assert.equal(isWallBetween(state, at(1, 1), at(1, 0)), true);
  assert.equal(isWallBetween(state, at(2, 0), at(2, 1)), false);
});

test('getPawnMoves: normal steps, edges and walls', () => {
  assert.deepEqual(cells(getPawnMoves(createInitialState())), ['7,4', '8,3', '8,5']);
  assert.deepEqual(cells(getPawnMoves(position({ walls: ['h74'] }))), ['8,3', '8,5']);
});

test('getPawnMoves: straight jump, without diagonals', () => {
  const state = position({ pawns: [[5, 4], [4, 4]] });
  assert.deepEqual(cells(getPawnMoves(state)), ['3,4', '5,3', '5,5', '6,4']);
});

test('getPawnMoves: diagonals when a wall is behind the opponent', () => {
  const state = position({ pawns: [[5, 4], [4, 4]], walls: ['h34'] });
  assert.deepEqual(cells(getPawnMoves(state)), ['4,3', '4,5', '5,3', '5,5', '6,4']);
});

test('getPawnMoves: a wall beside the opponent blocks that diagonal', () => {
  const state = position({ pawns: [[5, 4], [4, 4]], walls: ['h34', 'v34'] });
  assert.deepEqual(cells(getPawnMoves(state)), ['4,3', '5,3', '5,5', '6,4']);
});

test('getPawnMoves: diagonals when the board edge is behind the opponent', () => {
  const state = position({ pawns: [[4, 7], [4, 8]] });
  assert.deepEqual(cells(getPawnMoves(state)), ['3,7', '3,8', '4,6', '5,7', '5,8']);
});

test('getPawnMoves: no jump through a wall between the pawns', () => {
  const state = position({ pawns: [[5, 4], [4, 4]], walls: ['h44'] });
  assert.deepEqual(cells(getPawnMoves(state)), ['5,3', '5,5', '6,4']);
});

test('wallFits: rejects overlap, crossing and off-board walls', () => {
  const state = position({ walls: ['h44'] });
  for (const bad of [wall('h', 4, 4), wall('h', 4, 3), wall('h', 4, 5), wall('v', 4, 4), wall('h', 8, 0), wall('v', 0, 8), wall('h', -1, 0)]) {
    assert.equal(wallFits(state, bad), false, JSON.stringify(bad));
  }
  for (const good of [wall('h', 4, 6), wall('h', 4, 2), wall('h', 5, 4), wall('v', 3, 4), wall('v', 4, 5)]) {
    assert.equal(wallFits(state, good), true, JSON.stringify(good));
  }
});

test('isLegalWall: needs walls left and must keep a path for both players', () => {
  assert.equal(isLegalWall(position({ wallsLeft: [0, 10] }), wall('h', 4, 4)), false);
  // Player 1 is in the top-left corner; v00 closes its last exit.
  const state = position({ pawns: [[8, 4], [0, 0]], walls: ['h10'] });
  assert.equal(isLegalWall(state, wall('h', 4, 4)), true);
  assert.equal(isLegalWall(state, wall('v', 0, 0)), false);
});

test('getLegalMoves and isLegalMove agree', () => {
  const state = createInitialState();
  const moves = getLegalMoves(state);
  assert.equal(moves.length, 131);
  assert.ok(moves.slice(0, 3).every((move) => move.type === 'pawn'));
  assert.ok(moves.every((move) => isLegalMove(state, move)));
  assert.equal(isLegalMove(state, { type: 'pawn', row: 6, col: 4 }), false);
});

test('applyMove: returns a new state and leaves the old one unchanged', () => {
  const state = createInitialState();
  const before = structuredClone(state);
  const moved = applyMove(state, { type: 'pawn', row: 7, col: 4 });
  assert.deepEqual(moved.pawns[0], { row: 7, col: 4 });
  assert.equal(moved.turn, 1);
  const walled = applyMove(moved, { type: 'wall', ...wall('v', 2, 3) });
  assert.deepEqual(walled.wallsLeft, [10, 9]);
  assert.equal(wallFits(walled, wall('v', 2, 3)), false);
  assert.equal(walled.turn, 0);
  assert.deepEqual(state, before);
});

test('getWinner', () => {
  assert.equal(getWinner(createInitialState()), null);
  assert.equal(getWinner(position({ pawns: [[0, 2], [3, 3]] })), 0);
  assert.equal(getWinner(position({ pawns: [[4, 4], [8, 0]] })), 1);
});
