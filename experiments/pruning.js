// TASK 5 - Nodes searched with and without alpha-beta (PDF section 3.5).
import { notImplemented } from '../src/notImplemented.js';

/**
 * Search the same positions at the same depth with searchFixedDepth(), once with
 * pruning false and once with true. Use positions from different game stages.
 * @param {number} [positions] at least 20 for the report
 * @param {number} [depth]
 * @returns {{positions: number, depth: number, averageNodesMinimax: number,
 *   averageNodesAlphaBeta: number, savedPercent: number}}
 */
export function comparePruning(positions = 20, depth = 3) {
  return notImplemented(5, 'comparePruning');
}
