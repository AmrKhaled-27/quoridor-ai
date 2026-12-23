// TASK 2 (BONUS) - Undo/redo and save/load. Do this only after the required work.
import { notImplemented } from '../notImplemented.js';

/** @typedef {import('./state.js').GameState} GameState */
/**
 * Immutable, like GameState.
 * @typedef {{past: GameState[], present: GameState, future: GameState[]}} History
 */

/** @param {GameState} state @returns {History} */
export function createHistory(state) {
  return notImplemented(2, 'createHistory');
}

/** Add a new state and clear the redo list. @returns {History} */
export function pushState(history, state) {
  return notImplemented(2, 'pushState');
}

/** @returns {History} the same history when there is nothing to undo */
export function undo(history) {
  return notImplemented(2, 'undo');
}

/** @returns {History} the same history when there is nothing to redo */
export function redo(history) {
  return notImplemented(2, 'redo');
}

/** @param {GameState} state @returns {string} JSON text */
export function serializeState(state) {
  return notImplemented(2, 'serializeState');
}

/**
 * @param {string} text
 * @returns {GameState}
 * @throws {Error} when the text is not a valid saved game
 */
export function deserializeState(text) {
  return notImplemented(2, 'deserializeState');
}
