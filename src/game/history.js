// TASK 2 (BONUS) - Undo/redo and save/load. Do this only after the required work.
import { isOnBoard } from './state.js';

/** @typedef {import('./state.js').GameState} GameState */
/**
 * Immutable, like GameState.
 * @typedef {{past: GameState[], present: GameState, future: GameState[]}} History
 */

/** @param {GameState} state @returns {History} */
export function createHistory(state) {
  return { past: [], present: state, future: [] };
}

/** Add a new state and clear the redo list. @returns {History} */
export function pushState(history, state) {
  return {
    past: [...history.past, history.present],
    present: state,
    future: [],
  };
}

/** @returns {History} the same history when there is nothing to undo */
export function undo(history) {
  if (history.past.length === 0) return history;
  const previous = history.past[history.past.length - 1];
  return {
    past: history.past.slice(0, -1),
    present: previous,
    future: [history.present, ...history.future],
  };
}

/** @returns {History} the same history when there is nothing to redo */
export function redo(history) {
  if (history.future.length === 0) return history;
  const [next, ...rest] = history.future;
  return {
    past: [...history.past, history.present],
    present: next,
    future: rest,
  };
}

/** @param {GameState} state @returns {string} JSON text */
export function serializeState(state) {
  return JSON.stringify(state);
}

function isValidWallGrid(grid, expectedLength) {
  return (
    Array.isArray(grid) &&
    grid.length === expectedLength &&
    grid.every((value) => value === 0 || value === 1)
  );
}

function isValidCell(cell, size) {
  return (
    cell !== null &&
    typeof cell === 'object' &&
    Number.isInteger(cell.row) &&
    Number.isInteger(cell.col) &&
    isOnBoard(size, cell.row, cell.col)
  );
}

/**
 * @param {string} text
 * @returns {GameState}
 * @throws {Error} when the text is not a valid saved game
 */
export function deserializeState(text) {
  if (typeof text !== 'string') throw new Error('Saved game must be a JSON string');

  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error('Saved game is not valid JSON');
  }

  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('Saved game must be a JSON object');
  }

  const { size, pawns, wallsLeft, hWalls, vWalls, turn } = data;
  if (!Number.isInteger(size) || size < 3) {
    throw new Error('Invalid board size');
  }

  if (!Array.isArray(pawns) || pawns.length !== 2 || !pawns.every((cell) => isValidCell(cell, size))) {
    throw new Error('Invalid pawn positions');
  }

  if (
    !Array.isArray(wallsLeft) ||
    wallsLeft.length !== 2 ||
    !wallsLeft.every((count) => Number.isInteger(count) && count >= 0)
  ) {
    throw new Error('Invalid wall counts');
  }

  const wallSlots = (size - 1) * (size - 1);
  if (!isValidWallGrid(hWalls, wallSlots) || !isValidWallGrid(vWalls, wallSlots)) {
    throw new Error('Invalid wall grids');
  }

  if (turn !== 0 && turn !== 1) {
    throw new Error('Invalid turn value');
  }

  return {
    size,
    pawns: [
      { row: pawns[0].row, col: pawns[0].col },
      { row: pawns[1].row, col: pawns[1].col },
    ],
    wallsLeft: [wallsLeft[0], wallsLeft[1]],
    hWalls: [...hWalls],
    vWalls: [...vWalls],
    turn,
  };
}
