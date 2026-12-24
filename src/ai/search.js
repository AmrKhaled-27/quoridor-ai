// TASK 3 - Minimax, alpha-beta pruning and iterative deepening (PDF section 3.3).
import { goalRow, opponentOf, sameMove } from '../game/state.js';
import { applyMove, getLegalMoves, getPawnMoves, getWinner, isLegalWall } from '../game/rules.js';
import { shortestDistance, shortestPath } from '../game/pathfinding.js';
import { DEFAULT_WEIGHTS, evaluate, WIN_SCORE } from './evaluation.js';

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

/** Upper bound for searchIterative, leaving a margin below the 2000 ms limit. */
const MAX_TIME_MS = 1900;

const wallKey = ({ row, col, orientation }) => `${orientation}${row},${col}`;

/**
 * The walls that would cut a step of the player's shortest path. They ignore
 * wall overlaps and legality: getCandidateMoves checks those.
 * @param {GameState} state
 * @param {Player} player
 * @returns {Map<string, import('../game/state.js').Wall>}
 */
function pathWalls(state, player) {
  const path = shortestPath(state, player) ?? [];
  const walls = new Map();
  const last = state.size - 2;

  const add = (orientation, row, col) => {
    if (row < 0 || col < 0 || row > last || col > last) return;
    const wall = { row, col, orientation };
    walls.set(wallKey(wall), wall);
  };

  for (let i = 1; i < path.length; i++) {
    const from = path[i - 1];
    const to = path[i];
    // Two wall positions cover each edge between adjacent squares.
    if (from.col === to.col) {
      const row = Math.min(from.row, to.row);
      add('h', row, from.col);
      add('h', row, from.col - 1);
    } else {
      const col = Math.min(from.col, to.col);
      add('v', from.row, col);
      add('v', from.row - 1, col);
    }
  }
  return walls;
}

/** Score of a finished game. More depth left means the game ended sooner. */
function terminalScore(winner, depth, ctx) {
  return winner === ctx.rootPlayer ? WIN_SCORE + depth : -(WIN_SCORE + depth);
}

/**
 * The top level of both searches, which also remembers the best move.
 * @param {GameState} state running game
 * @param {Move[]} moves not empty; on equal scores the earlier move wins
 * @param {number} depth at least 1
 * @param {SearchContext} ctx
 * @param {boolean} pruning
 * @returns {{move: Move, score: number}}
 */
function searchRoot(state, moves, depth, ctx, pruning) {
  let best = { move: moves[0], score: -Infinity };
  for (const move of moves) {
    const next = applyMove(state, move);
    const score = pruning
      ? alphaBeta(next, depth - 1, best.score, Infinity, ctx)
      : minimax(next, depth - 1, ctx);
    if (score > best.score) best = { move, score };
  }
  return best;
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
  const moves = getPawnMoves(state).map((cell) => ({ type: 'pawn', ...cell }));

  if (state.wallsLeft[state.turn] > 0) {
    // Both players' walls, merged so that a wall on both paths appears once.
    const walls = new Map([...pathWalls(state, 0), ...pathWalls(state, 1)]);
    for (const wall of walls.values()) {
      if (isLegalWall(state, wall)) moves.push({ type: 'wall', ...wall });
    }
  }

  // A boxed-in pawn with no useful wall may still have other legal walls.
  return moves.length > 0 ? moves : getLegalMoves(state);
}

/**
 * Most promising moves first, so that alpha-beta cuts more.
 * @param {GameState} state
 * @param {Move[]} moves not modified
 * @param {Move | null} [bestFirst] best move of the previous depth, tried first
 * @returns {Move[]} the same moves in a new order
 */
export function orderMoves(state, moves, bestFirst = null) {
  const player = state.turn;
  const opponent = opponentOf(player);
  const distance = shortestDistance(state, player);
  const ownWalls = pathWalls(state, player);
  const opponentWalls = pathWalls(state, opponent);
  const target = state.pawns[opponent];

  const priority = (move) => {
    if (bestFirst && sameMove(move, bestFirst)) return Infinity;

    if (move.type === 'pawn') {
      if (move.row === goalRow(state.size, player)) return WIN_SCORE;
      const gain = distance - shortestDistance(applyMove(state, move), player);
      return (gain > 0 ? 300 : 100) + gain;
    }

    // Walls are not played out here: a BFS for each one would cost too much.
    const key = wallKey(move);
    const hitsOpponent = opponentWalls.has(key);
    const hitsSelf = ownWalls.has(key);
    const closeness = 2 * state.size - Math.abs(move.row - target.row) - Math.abs(move.col - target.col);
    if (hitsOpponent && !hitsSelf) return 200 + closeness;
    return (hitsOpponent ? 50 : 0) + closeness;
  };

  return moves
    .map((move) => ({ move, value: priority(move) }))
    .sort((a, b) => b.value - a.value)
    .map((entry) => entry.move);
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
  ctx.nodes++;

  const winner = getWinner(state);
  if (winner !== null) return terminalScore(winner, depth, ctx);
  if (depth <= 0) return evaluate(state, ctx.rootPlayer, ctx.weights);

  const moves = getCandidateMoves(state);
  if (moves.length === 0) return evaluate(state, ctx.rootPlayer, ctx.weights);

  const maximizing = state.turn === ctx.rootPlayer;
  let best = maximizing ? -Infinity : Infinity;
  for (const move of moves) {
    const score = minimax(applyMove(state, move), depth - 1, ctx);
    best = maximizing ? Math.max(best, score) : Math.min(best, score);
  }
  return best;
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
  ctx.nodes++;
  if (performance.now() >= ctx.deadline) throw new SearchTimeout();

  const winner = getWinner(state);
  if (winner !== null) return terminalScore(winner, depth, ctx);
  if (depth <= 0) return evaluate(state, ctx.rootPlayer, ctx.weights);

  const moves = orderMoves(state, getCandidateMoves(state));
  if (moves.length === 0) return evaluate(state, ctx.rootPlayer, ctx.weights);

  const maximizing = state.turn === ctx.rootPlayer;
  let best = maximizing ? -Infinity : Infinity;
  for (const move of moves) {
    const score = alphaBeta(applyMove(state, move), depth - 1, alpha, beta, ctx);
    if (maximizing) {
      best = Math.max(best, score);
      alpha = Math.max(alpha, best);
    } else {
      best = Math.min(best, score);
      beta = Math.min(beta, best);
    }
    // The player one level up already has a choice at least this good.
    if (alpha >= beta) break;
  }
  return best;
}

/**
 * Medium AI, and the function measured in the pruning experiment.
 * @param {GameState} state
 * @param {{depth?: number, pruning?: boolean, weights?: typeof DEFAULT_WEIGHTS}} [options]
 *   pruning false = minimax(), true = alphaBeta()
 * @returns {SearchResult}
 */
export function searchFixedDepth(state, { depth = 3, pruning = false, weights = DEFAULT_WEIGHTS } = {}) {
  const start = performance.now();
  const ctx = createContext(state.turn, { weights });
  const moves = getWinner(state) === null ? orderMoves(state, getCandidateMoves(state)) : [];

  // Nothing to search: the game is over or there is no legal move.
  if (moves.length === 0) {
    const winner = getWinner(state);
    const score = winner === null ? evaluate(state, ctx.rootPlayer, weights) : terminalScore(winner, depth, ctx);
    return { move: null, score, depth: 0, nodes: 0, timeMs: performance.now() - start };
  }

  const { move, score } = searchRoot(state, moves, depth, ctx, pruning);
  return { move, score, depth, nodes: ctx.nodes, timeMs: performance.now() - start };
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
  const start = performance.now();
  // Stop early enough that unwinding the search stays under the 2000 ms limit.
  const deadline = start + Math.min(timeLimitMs, MAX_TIME_MS);
  const ctx = createContext(state.turn, { weights, deadline });

  const winner = getWinner(state);
  let moves = winner === null ? orderMoves(state, getCandidateMoves(state)) : [];

  // The fallback: the most promising move, used if not even depth 1 finishes.
  let move = moves[0] ?? null;
  let score = winner === null ? evaluate(state, ctx.rootPlayer, weights) : terminalScore(winner, 0, ctx);
  let depth = 0;

  try {
    // A forced win or loss cannot change with more depth, so stop there.
    while (moves.length > 0 && Math.abs(score) < WIN_SCORE) {
      const result = searchRoot(state, moves, depth + 1, ctx, true);
      ({ move, score } = result);
      depth++;
      moves = orderMoves(state, moves, move);
    }
  } catch (error) {
    if (!(error instanceof SearchTimeout)) throw error;
  }

  return { move, score, depth, nodes: ctx.nodes, timeMs: performance.now() - start };
}
