// TASK 4 - Conversion between canvas pixels and board positions. No drawing here.
/** @typedef {import('../game/state.js').Cell} Cell */
/** @typedef {import('../game/state.js').Wall} Wall */

/**
 * The board is squares separated by gaps, and walls are drawn in the gaps.
 * There is no outer margin: square (0, 0) starts at pixel (0, 0).
 * @typedef {{cell: number, gap: number}} Layout sizes in pixels
 */

/** Fit size squares and size - 1 gaps into the canvas; a gap is 1/5 of a square. */
export function createLayout(canvasSize, size) {
  const cell = canvasSize / (size + (size - 1) / 5);
  return { cell, gap: cell / 5 };
}

/** @param {Layout} layout @param {Cell} cell @returns {{x: number, y: number}} top-left pixel */
export function cellToPixel(layout, cell) {
  const step = layout.cell + layout.gap;
  return { x: cell.col * step, y: cell.row * step };
}

/**
 * Where a pixel falls along one axis: the square index and whether it is in the
 * gap after that square. null when off the board.
 */
function locate(layout, size, position) {
  const length = size * layout.cell + (size - 1) * layout.gap;
  if (position < 0 || position >= length) return null;
  const step = layout.cell + layout.gap;
  const index = Math.floor(position / step);
  return { index, inGap: position - index * step >= layout.cell };
}

/**
 * @returns {Cell | null} the square at this pixel, or null in a gap or off the board
 */
export function pixelToCell(layout, size, x, y) {
  const col = locate(layout, size, x);
  const row = locate(layout, size, y);
  if (!col || !row || col.inGap || row.inGap) return null;
  return { row: row.index, col: col.index };
}

/**
 * The wall the user is pointing at. Horizontal gap = 'h', vertical gap = 'v'.
 * Where two gaps cross, 'h' is chosen.
 * Near the right/bottom edge, clamp row and col to size - 2.
 * @returns {Wall | null} null when the pixel is not in a gap
 */
export function pixelToWall(layout, size, x, y) {
  const col = locate(layout, size, x);
  const row = locate(layout, size, y);
  if (!col || !row || (!col.inGap && !row.inGap)) return null;
  return {
    row: Math.min(row.index, size - 2),
    col: Math.min(col.index, size - 2),
    orientation: row.inGap ? 'h' : 'v',
  };
}
