// TASK 1 - Path-finding with BFS (or A*). Used by the path rule, the greedy AI
// and the evaluation function. Pawns are ignored: only walls block a path.
import { goalRow } from './state.js';
import { canStep, DIRECTIONS, step } from './rules.js';

/** @typedef {import('./state.js').GameState} GameState */
/** @typedef {import('./state.js').Player} Player */
/** @typedef {import('./state.js').Cell} Cell */

/**
 * Breadth-first search from the player's pawn. It visits squares in order of
 * distance, so the first goal square it meets is the closest one.
 * @typedef {{cell: Cell, distance: number, previous: Node | null}} Node
 * @param {GameState} state
 * @param {Player} player
 * @returns {Node | null} the goal square found, linked back to the start
 */
function searchGoal(state, player) {
  const { size } = state;
  const goal = goalRow(size, player);
  const start = state.pawns[player];

  const visited = new Array(size * size).fill(false);
  visited[start.row * size + start.col] = true;
  const queue = [{ cell: start, distance: 0, previous: null }];

  // Reading by index is faster than queue.shift(), which moves every element.
  for (let i = 0; i < queue.length; i++) {
    const node = queue[i];
    if (node.cell.row === goal) return node;

    for (const direction of DIRECTIONS) {
      const next = step(node.cell, direction);
      const index = next.row * size + next.col;
      if (!canStep(state, node.cell, next) || visited[index]) continue;
      visited[index] = true;
      queue.push({ cell: next, distance: node.distance + 1, previous: node });
    }
  }
  return null;
}

/**
 * @param {GameState} state
 * @param {Player} player
 * @returns {Cell[] | null} squares from the pawn to the goal row, both included;
 *   null when there is no path
 */
export function shortestPath(state, player) {
  const found = searchGoal(state, player);
  if (!found) return null;

  // Walk back from the goal to the pawn, then reverse.
  const path = [];
  for (let node = found; node !== null; node = node.previous) path.push(node.cell);
  return path.reverse();
}

/**
 * Number of steps to the goal row, without building the path. The AI calls this
 * at every leaf, so it decides how deep the Hard AI can search.
 * @param {GameState} state
 * @param {Player} player
 * @returns {number} 8 at the start, 0 on the goal row, Infinity when blocked
 */
export function shortestDistance(state, player) {
  const found = searchGoal(state, player);
  return found ? found.distance : Infinity;
}

/**
 * @param {GameState} state
 * @param {Player} player
 * @returns {boolean}
 */
export function hasPathToGoal(state, player) {
  return searchGoal(state, player) !== null;
}
