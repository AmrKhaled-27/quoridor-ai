/**
 * A square. Row 0 is the top of the screen, column 0 is the left.
 * @typedef {{row: number, col: number}} Cell
 *
 * A wall is named by the TOP-LEFT square of the 2x2 block it runs through, so
 * row and col go from 0 to size - 2.
 *   'h': below (row, col) and (row, col + 1)
 *   'v': to the right of (row, col) and (row + 1, col)
 * @typedef {{row: number, col: number, orientation: 'h'|'v'}} Wall
 *
 * @typedef {{type: 'pawn', row: number, col: number}} PawnMove  row/col = destination
 * @typedef {{type: 'wall', row: number, col: number, orientation: 'h'|'v'}} WallMove
 * @typedef {PawnMove | WallMove} Move
 *
 * Player 0 starts at the bottom and moves up; player 1 starts at the top.
 * @typedef {0 | 1} Player
 *
 * Plain data only, so it can be sent to the AI worker and saved as JSON.
 * Never modify a state: applyMove() returns a new one.
 * @typedef {Object} GameState
 * @property {number} size          squares per side
 * @property {[Cell, Cell]} pawns   pawn of player 0, pawn of player 1
 * @property {[number, number]} wallsLeft
 * @property {number[]} hWalls      1 where a horizontal wall exists; use wallIndex()
 * @property {number[]} vWalls      1 where a vertical wall exists; use wallIndex()
 * @property {Player} turn          player to move
 */

export const BOARD_SIZE = 9;
export const WALLS_PER_PLAYER = 10;

/** @returns {GameState} the starting position */
export function createInitialState(size = BOARD_SIZE, wallsPerPlayer = WALLS_PER_PLAYER) {
  const middle = Math.floor(size / 2);
  const wallSlots = (size - 1) * (size - 1);
  return {
    size,
    pawns: [{ row: size - 1, col: middle }, { row: 0, col: middle }],
    wallsLeft: [wallsPerPlayer, wallsPerPlayer],
    hWalls: new Array(wallSlots).fill(0),
    vWalls: new Array(wallSlots).fill(0),
    turn: 0,
  };
}

/** Position of wall (row, col) inside hWalls / vWalls. */
export function wallIndex(size, row, col) {
  return row * (size - 1) + col;
}

/** @returns {Player} */
export function opponentOf(player) {
  return 1 - player;
}

/** The row this player must reach to win. */
export function goalRow(size, player) {
  return player === 0 ? 0 : size - 1;
}

export function isOnBoard(size, row, col) {
  return row >= 0 && row < size && col >= 0 && col < size;
}

export function sameMove(a, b) {
  return a.type === b.type && a.row === b.row && a.col === b.col && a.orientation === b.orientation;
}
