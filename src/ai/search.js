// TASK 3 - Minimax, alpha-beta pruning and iterative deepening (PDF section 3.3).
import { notImplemented } from '../notImplemented.js';
import { DEFAULT_WEIGHTS } from './evaluation.js';

/** @typedef {import('../game/state.js').GameState} GameState */
/** @typedef {import('../game/state.js').Player} Player */
/** @typedef {import('../game/state.js').Move} Move */

/**
 * Shared by all calls of one search.
 * @typedef {Object} SearchContext
 * @property {Player} rootPlayer  scores are always from this player's view
 * @property {typeof DEFAULT_WEIGHTS} weights
 * @property {number} nodes       add 1 at the start of every minimax/alphaBeta call
 * @property {number} deadline    performance.now() value; Infinity = no limit
 *
 * @typedef {Object} SearchResult
 * @property {Move} move
 * @property {number} score
 * @property {number} depth       last fully completed depth
 * @property {number} nodes
 * @property {number} timeMs
 */

/** Throw this inside alphaBeta() when ctx.deadline has passed. */
export class SearchTimeout extends Error {}

/** @returns {SearchContext} */
export function createContext(rootPlayer, { weights = DEFAULT_WEIGHTS, deadline = Infinity } = {}) {
  return { rootPlayer, weights, nodes: 0, deadline };
}

/**
 * The moves the search looks at: all pawn moves plus the walls worth trying.
 * With all ~131 moves, depth 3 is about 2 million positions, so keep only useful
 * walls (for example those touching a shortest path or close to a pawn).
 * Every returned move must be legal. Explain your choice in the report.
 * @param {GameState} state
 * @returns {Move[]} never empty
 */
export function getCandidateMoves(state) {
  return notImplemented(3, 'getCandidateMoves');
}

/**
 * Most promising moves first, so that alpha-beta cuts more.
 * @param {GameState} state
 * @param {Move[]} moves not modified
 * @param {Move | null} [bestFirst] best move of the previous depth, tried first
 * @returns {Move[]} the same moves in a new order
 */
export function orderMoves(state, moves, bestFirst = null) {
  return notImplemented(3, 'orderMoves');
}

/**
 * Plain minimax WITHOUT pruning. A finished game scores +/-(WIN_SCORE + depth),
 * so quicker wins score higher. At depth 0 use evaluate().
 * @param {GameState} state
 * @param {number} depth plies left
 * @param {SearchContext} ctx
 * @returns {number} score for ctx.rootPlayer
 */
export function minimax(state, depth, ctx) {
  return notImplemented(3, 'minimax');
}

/**
 * Minimax with alpha-beta pruning. Must give the same root score as minimax().
 * @param {GameState} state
 * @param {number} depth
 * @param {number} alpha
 * @param {number} beta
 * @param {SearchContext} ctx
 * @returns {number} score for ctx.rootPlayer
 * @throws {SearchTimeout}
 */
export function alphaBeta(state, depth, alpha, beta, ctx) {
  return notImplemented(3, 'alphaBeta');
}

/**
 * Medium AI, and the function measured in the pruning experiment.
 * @param {GameState} state
 * @param {{depth?: number, pruning?: boolean, weights?: typeof DEFAULT_WEIGHTS}} [options]
 *   pruning false = minimax(), true = alphaBeta()
 * @returns {SearchResult}
 */
export function searchFixedDepth(state, { depth = 3, pruning = false, weights = DEFAULT_WEIGHTS } = {}) {
  return notImplemented(3, 'searchFixedDepth');
}

/**
 * Hard AI: alpha-beta at depth 1, 2, 3... until the time is over. On
 * SearchTimeout, return the best move of the last COMPLETED depth. Prepare a
 * legal fallback before depth 1 so that a move is always returned.
 * The default stays under 2000 ms because the 2 seconds are a hard limit.
 * @param {GameState} state
 * @param {{timeLimitMs?: number, weights?: typeof DEFAULT_WEIGHTS}} [options]
 * @returns {SearchResult}
 */
export function searchIterative(state, { timeLimitMs = 1800, weights = DEFAULT_WEIGHTS } = {}) {
  return notImplemented(3, 'searchIterative');
}
