// TASK 4 - Conversion between canvas pixels and board positions. No drawing here.
import { notImplemented } from '../notImplemented.js';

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
  return notImplemented(4, 'cellToPixel');
}

/**
 * @returns {Cell | null} the square at this pixel, or null in a gap or off the board
 */
export function pixelToCell(layout, size, x, y) {
  return notImplemented(4, 'pixelToCell');
}

/**
 * The wall the user is pointing at. Horizontal gap = 'h', vertical gap = 'v'.
 * Near the right/bottom edge, clamp row and col to size - 2.
 * @returns {Wall | null} null when the pixel is not in a gap
 */
export function pixelToWall(layout, size, x, y) {
  return notImplemented(4, 'pixelToWall');
}
