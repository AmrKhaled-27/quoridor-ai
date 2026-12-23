// TASK 2 - The evaluation function (PDF section 3.4).
import { notImplemented } from '../notImplemented.js';

/** @typedef {import('../game/state.js').GameState} GameState */
/** @typedef {import('../game/state.js').Player} Player */

/** Larger than any normal evaluation. */
export const WIN_SCORE = 100000;

/**
 * One weight per feature. PLACEHOLDERS: choose the real values by testing, and
 * record how you chose them for the report.
 */
export const DEFAULT_WEIGHTS = { path: 1, walls: 0, mobility: 0 };

/**
 * The raw features, each from the player's point of view (positive = good).
 *   path:     opponent's distance - player's distance
 *   walls:    player's walls left - opponent's walls left
 *   mobility: player's pawn moves - opponent's pawn moves
 * Add or remove features, but keep the names equal to DEFAULT_WEIGHTS.
 * @param {GameState} state
 * @param {Player} player
 * @returns {{path: number, walls: number, mobility: number}}
 */
export function getFeatures(state, player) {
  return notImplemented(2, 'getFeatures');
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
  return notImplemented(2, 'evaluate');
}
