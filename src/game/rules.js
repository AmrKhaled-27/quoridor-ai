// TASK 1 - The complete Quoridor ruleset (PDF section 2). No UI or AI code here.
import { goalRow, isOnBoard, opponentOf, wallIndex } from './state.js';
import { hasPathToGoal } from './pathfinding.js';

/** @typedef {import('./state.js').GameState} GameState */
/** @typedef {import('./state.js').Player} Player */
/** @typedef {import('./state.js').Cell} Cell */
/** @typedef {import('./state.js').Wall} Wall */
/** @typedef {import('./state.js').Move} Move */

/** Up, down, left, right. */
export const DIRECTIONS = [
  { row: -1, col: 0 },
  { row: 1, col: 0 },
  { row: 0, col: -1 },
  { row: 0, col: 1 },
];

/** The square one step away. It may be off the board. */
export function step(cell, direction) {
  return { row: cell.row + direction.row, col: cell.col + direction.col };
}

/** Can a pawn pass between these adjacent squares? Ignores the other pawn. */
export function canStep(state, from, to) {
  return isOnBoard(state.size, to.row, to.col) && !isWallBetween(state, from, to);
}

function sameCell(a, b) {
  return a.row === b.row && a.col === b.col;
}

/** Is a wall stored at this anchor? False when the anchor is off the board. */
function hasWall(state, orientation, row, col) {
  const last = state.size - 2;
  if (row < 0 || col < 0 || row > last || col > last) return false;
  const walls = orientation === 'h' ? state.hWalls : state.vWalls;
  return walls[wallIndex(state.size, row, col)] === 1;
}

/**
 * Is there a wall between two orthogonally adjacent squares?
 * Each edge can be covered by two different wall anchors, so check both.
 * Called very often by the AI: keep it fast.
 * @param {GameState} state
 * @param {Cell} from
 * @param {Cell} to
 * @returns {boolean}
 */
export function isWallBetween(state, from, to) {
  if (from.col === to.col) {
    // Vertical step: a horizontal wall may start at this column or one to the left.
    const row = Math.min(from.row, to.row);
    return hasWall(state, 'h', row, from.col) || hasWall(state, 'h', row, from.col - 1);
  }
  // Horizontal step: a vertical wall may start at this row or one above.
  const col = Math.min(from.col, to.col);
  return hasWall(state, 'v', from.row, col) || hasWall(state, 'v', from.row - 1, col);
}

/**
 * Every square the player's pawn may move to: normal steps, the straight jump,
 * and the diagonal moves allowed only when a wall or the board edge blocks the
 * straight jump.
 * @param {GameState} state
 * @param {Player} [player]
 * @returns {Cell[]}
 */
export function getPawnMoves(state, player = state.turn) {
  const me = state.pawns[player];
  const opponent = state.pawns[opponentOf(player)];
  const moves = [];

  for (const direction of DIRECTIONS) {
    const next = step(me, direction);
    if (!canStep(state, me, next)) continue;

    if (!sameCell(next, opponent)) {
      moves.push(next);
      continue;
    }

    // The opponent is on the next square: try to jump straight over.
    const landing = step(opponent, direction);
    if (canStep(state, opponent, landing)) {
      moves.push(landing);
      continue;
    }

    // The straight jump is blocked: go to the squares beside the opponent.
    for (const side of DIRECTIONS) {
      const isPerpendicular = (side.row === 0) !== (direction.row === 0);
      const diagonal = step(opponent, side);
      if (isPerpendicular && canStep(state, opponent, diagonal)) moves.push(diagonal);
    }
  }
  return moves;
}

/**
 * Does the wall fit: on the board, not overlapping and not crossing another wall?
 * Ignores walls left and the path rule.
 * @param {GameState} state
 * @param {Wall} wall
 * @returns {boolean}
 */
export function wallFits(state, wall) {
  const { row, col, orientation } = wall;
  const last = state.size - 2;
  if (row < 0 || col < 0 || row > last || col > last) return false;

  // Same anchor: the walls would be identical or would cross.
  if (hasWall(state, 'h', row, col) || hasWall(state, 'v', row, col)) return false;

  // Neighbouring anchor in the wall's own direction: they would share one edge.
  if (orientation === 'h') {
    return !hasWall(state, 'h', row, col - 1) && !hasWall(state, 'h', row, col + 1);
  }
  return !hasWall(state, 'v', row - 1, col) && !hasWall(state, 'v', row + 1, col);
}

/**
 * Full legality for the player to move: has walls left, wallFits(), and both
 * players still have a path afterwards (hasPathToGoal in pathfinding.js).
 * @param {GameState} state
 * @param {Wall} wall
 * @returns {boolean}
 */
export function isLegalWall(state, wall) {
  if (state.wallsLeft[state.turn] === 0 || !wallFits(state, wall)) return false;

  // Path rule: place the wall on a copy and check both players.
  const after = applyMove(state, { type: 'wall', ...wall });
  return hasPathToGoal(after, 0) && hasPathToGoal(after, 1);
}

/**
 * All legal moves of the player to move, pawn moves first.
 * The starting position has 3 pawn moves + 128 walls = 131.
 * @param {GameState} state
 * @returns {Move[]}
 */
export function getLegalMoves(state) {
  const moves = getPawnMoves(state).map((cell) => ({ type: 'pawn', ...cell }));

  for (const orientation of ['h', 'v']) {
    for (let row = 0; row < state.size - 1; row++) {
      for (let col = 0; col < state.size - 1; col++) {
        const wall = { row, col, orientation };
        if (isLegalWall(state, wall)) moves.push({ type: 'wall', ...wall });
      }
    }
  }
  return moves;
}

/**
 * Check one move without generating all of them (used by the UI).
 * @param {GameState} state
 * @param {Move} move
 * @returns {boolean}
 */
export function isLegalMove(state, move) {
  if (move.type === 'wall') return isLegalWall(state, move);
  return getPawnMoves(state).some((cell) => sameCell(cell, move));
}

/**
 * Play a move and pass the turn. Must NOT change the given state.
 * Does not check legality: the UI calls isLegalMove first, and the AI only uses
 * generated moves.
 * @param {GameState} state
 * @param {Move} move
 * @returns {GameState}
 */
export function applyMove(state, move) {
  const player = state.turn;
  const next = { ...state, turn: opponentOf(player) };

  // { ...state } still shares the inner arrays, so copy each one before changing it.
  if (move.type === 'pawn') {
    next.pawns = [...state.pawns];
    next.pawns[player] = { row: move.row, col: move.col };
  } else {
    const walls = move.orientation === 'h' ? 'hWalls' : 'vWalls';
    next[walls] = [...state[walls]];
    next[walls][wallIndex(state.size, move.row, move.col)] = 1;
    next.wallsLeft = [...state.wallsLeft];
    next.wallsLeft[player] -= 1;
  }
  return next;
}

/**
 * @param {GameState} state
 * @returns {Player | null} the winner, or null while the game is running
 */
export function getWinner(state) {
  if (state.pawns[0].row === goalRow(state.size, 0)) return 0;
  if (state.pawns[1].row === goalRow(state.size, 1)) return 1;
  return null;
}
