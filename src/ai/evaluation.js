// TASK 2 - The evaluation function (PDF section 3.4).
import { goalRow, opponentOf } from '../game/state.js';
import { getPawnMoves } from '../game/rules.js';
import { shortestDistance } from '../game/pathfinding.js';

/** @typedef {import('../game/state.js').GameState} GameState */
/** @typedef {import('../game/state.js').Player} Player */

/** Larger than any normal evaluation. */
export const WIN_SCORE = 100000;

/**
 * One weight per feature, calibrated for Quoridor strategy:
 *   path (10):     Primary objective; 1 step advantage = +10.
 *   walls (6):     0.6 of a step; discourages spending a wall for only a +1
 *                  detour, while rewarding walls that add +2 or more steps.
 *   progress (2):  Breaks shortest-path ties in favor of advancing rows toward
 *                  the goal line.
 *   mobility (1.5): Rewards open squares and jump opportunities, avoiding traps.
 *   center (0.5):  Mild preference for central columns, which are harder to
 *                  wall off than board edges.
 */
export const DEFAULT_WEIGHTS = {
  path: 10,
  walls: 6,
  progress: 2,
  mobility: 1.5,
  center: 0.5,
};

/**
 * The raw features, each from the player's point of view (positive = good) and
 * antisymmetric with respect to swapping players: f(state, 0) === -f(state, 1).
 *   path:     opponent's shortest distance - player's shortest distance
 *   walls:    player's walls left - opponent's walls left
 *   progress: player's row progress toward goal - opponent's row progress
 *   mobility: player's legal pawn moves - opponent's legal pawn moves
 *   center:   opponent's distance from center column - player's distance
 * @param {GameState} state
 * @param {Player} player
 * @returns {{path: number, walls: number, progress: number, mobility: number, center: number}}
 */
export function getFeatures(state, player) {
  const opponent = opponentOf(player);
  const { size } = state;

  const myDistance = shortestDistance(state, player);
  const opponentDistance = shortestDistance(state, opponent);
  const path = opponentDistance - myDistance;

  const walls = state.wallsLeft[player] - state.wallsLeft[opponent];

  const myRowDist = Math.abs(goalRow(size, player) - state.pawns[player].row);
  const opponentRowDist = Math.abs(goalRow(size, opponent) - state.pawns[opponent].row);
  const progress = opponentRowDist - myRowDist;

  const mobility = getPawnMoves(state, player).length - getPawnMoves(state, opponent).length;

  const centerCol = (size - 1) / 2;
  const myCenterDist = Math.abs(state.pawns[player].col - centerCol);
  const opponentCenterDist = Math.abs(state.pawns[opponent].col - centerCol);
  const center = opponentCenterDist - myCenterDist;

  return { path, walls, progress, mobility, center };
}

/**
 * Weighted sum of the features. Does not handle finished games: the search
 * checks getWinner() first and uses WIN_SCORE.
 * @param {GameState} state
 * @param {Player} player
 * @param {typeof DEFAULT_WEIGHTS} [weights]
 * @returns {number} higher is better for player
 */
export function evaluate(state, player, weights = DEFAULT_WEIGHTS) {
  const features = getFeatures(state, player);
  let score = 0;
  for (const key of Object.keys(features)) {
    score += features[key] * (weights[key] ?? 0);
  }
  return score;
}
