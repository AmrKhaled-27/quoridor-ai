// TASK 4 - Drawing on the canvas. Only reads the state, never changes it.
import { notImplemented } from '../notImplemented.js';

/** @typedef {import('../game/state.js').GameState} GameState */
/** @typedef {import('../game/state.js').Cell} Cell */
/** @typedef {import('../game/state.js').Wall} Wall */
/** @typedef {import('./geometry.js').Layout} Layout */

/** Draw the empty squares. @param {CanvasRenderingContext2D} ctx */
export function drawBoard(ctx, layout, size) {
  return notImplemented(4, 'drawBoard');
}

/** Mark the squares the current player can move to. @param {Cell[]} cells */
export function drawHighlights(ctx, layout, cells) {
  return notImplemented(4, 'drawHighlights');
}

/** @param {GameState} state */
export function drawWalls(ctx, layout, state) {
  return notImplemented(4, 'drawWalls');
}

/** @param {GameState} state */
export function drawPawns(ctx, layout, state) {
  return notImplemented(4, 'drawPawns');
}

/** Wall under the mouse; use a different colour when it is illegal. @param {Wall} wall */
export function drawWallPreview(ctx, layout, wall, legal) {
  return notImplemented(4, 'drawWallPreview');
}

/**
 * Clear the canvas and draw everything in order.
 * @param {{state: GameState, highlights: Cell[], preview: {wall: Wall, legal: boolean} | null}} view
 */
export function render(ctx, layout, { state, highlights, preview }) {
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  drawBoard(ctx, layout, state.size);
  drawHighlights(ctx, layout, highlights);
  drawWalls(ctx, layout, state);
  if (preview) drawWallPreview(ctx, layout, preview.wall, preview.legal);
  drawPawns(ctx, layout, state);
}
