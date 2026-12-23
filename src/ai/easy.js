// TASK 2 - The two simple players. The experiments need both of them.
import { notImplemented } from '../notImplemented.js';

/** @typedef {import('../game/state.js').GameState} GameState */
/** @typedef {import('../game/state.js').Move} Move */

/**
 * A random legal move. Choosing uniformly from getLegalMoves() places walls
 * almost every turn (128 of 131 moves), so decide what "random" means for your
 * team and write it in the report.
 * @param {GameState} state
 * @param {() => number} [random] returns a number in [0, 1), replaceable in tests
 * @returns {Move}
 */
export function randomMove(state, random = Math.random) {
  return notImplemented(2, 'randomMove');
}

/**
 * The pawn move that leaves the shortest distance to the goal. Break ties with
 * random(). Compare distances after each legal pawn move instead of following
 * shortestPath(): the next square of the path may hold the opponent.
 * @param {GameState} state
 * @param {() => number} [random]
 * @returns {Move}
 */
export function greedyMove(state, random = Math.random) {
  return notImplemented(2, 'greedyMove');
}
