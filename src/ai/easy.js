// TASK 2 - The two simple players. The experiments need both of them.
import { applyMove, getPawnMoves, isLegalWall } from '../game/rules.js';
import { shortestDistance } from '../game/pathfinding.js';

/** @typedef {import('../game/state.js').GameState} GameState */
/** @typedef {import('../game/state.js').Move} Move */

/**
 * Probability of attempting a random wall placement when walls remain.
 * Choosing uniformly from getLegalMoves() places walls ~97.7% of the time
 * (128 of 131 moves at the start), so we sample move type first: 70% pawn
 * move and 30% wall placement (falling back to a pawn move if no wall is legal).
 */
const RANDOM_WALL_PROBABILITY = 0.3;

/** Pick one element uniformly using the provided RNG. */
function pickRandom(items, random) {
  const index = Math.min(items.length - 1, Math.floor(random() * items.length));
  return items[index];
}

/** Collect all legal wall moves for the current player. */
function getLegalWallMoves(state) {
  const walls = [];
  for (const orientation of ['h', 'v']) {
    for (let row = 0; row < state.size - 1; row++) {
      for (let col = 0; col < state.size - 1; col++) {
        const wall = { row, col, orientation };
        if (isLegalWall(state, wall)) walls.push({ type: 'wall', ...wall });
      }
    }
  }
  return walls;
}

/**
 * A random legal move. Decides between a pawn move (70%) and a wall placement
 * (30%, when walls remain), then chooses uniformly among legal moves of that
 * type. Falls back to a random pawn move if no legal wall exists.
 * @param {GameState} state
 * @param {() => number} [random] returns a number in [0, 1), replaceable in tests
 * @returns {Move}
 */
export function randomMove(state, random = Math.random) {
  if (state.wallsLeft[state.turn] > 0 && random() < RANDOM_WALL_PROBABILITY) {
    const wallMoves = getLegalWallMoves(state);
    if (wallMoves.length > 0) return pickRandom(wallMoves, random);
  }

  const pawnMoves = getPawnMoves(state).map((cell) => ({ type: 'pawn', ...cell }));
  return pickRandom(pawnMoves, random);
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
  const player = state.turn;
  const pawnMoves = getPawnMoves(state, player).map((cell) => ({ type: 'pawn', ...cell }));

  let bestDistance = Infinity;
  let bestMoves = [];

  for (const move of pawnMoves) {
    const next = applyMove(state, move);
    const distance = shortestDistance(next, player);

    if (distance < bestDistance) {
      bestDistance = distance;
      bestMoves = [move];
    } else if (distance === bestDistance) {
      bestMoves.push(move);
    }
  }

  return pickRandom(bestMoves, random);
}
