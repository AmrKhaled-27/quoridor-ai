// TASK 5 - AI against AI games (PDF section 3.5).
import { notImplemented } from '../src/notImplemented.js';

/** @typedef {import('../src/game/state.js').GameState} GameState */

/** Two AIs can repeat moves forever, so stop and count a draw. */
export const MAX_PLIES = 200;

/**
 * A position after a few random legal moves. Needed because Medium and Hard are
 * nearly deterministic: without it, 50 games could be the same game 50 times.
 * @param {number} plies use an even number so player 0 is to move
 * @param {() => number} [random]
 * @returns {GameState} not finished
 */
export function createOpening(plies, random = Math.random) {
  return notImplemented(5, 'createOpening');
}

/**
 * Play one game with chooseMove().
 * @param {[string, string]} levels level of player 0 and of player 1
 * @param {GameState} opening
 * @returns {{winner: 0 | 1 | null, plies: number, depths: [number[], number[]]}}
 *   winner null = draw; depths = search depth of each move, per player
 */
export function playGame(levels, opening) {
  return notImplemented(5, 'playGame');
}

/**
 * Play each opening twice with the sides swapped.
 * @param {string} levelA
 * @param {string} levelB
 * @param {number} [games] even, at least 50 for the report
 * @returns {{levelA: string, levelB: string, games: number, winsA: number, winsB: number,
 *   draws: number, winRateA: number, averageDepthA: number | null, averageDepthB: number | null}}
 *   winRateA is 0..1 over all games; average depth is null when the level has none
 */
export function runMatch(levelA, levelB, games = 50) {
  return notImplemented(5, 'runMatch');
}
