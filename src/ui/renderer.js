// TASK 4 - Drawing on the canvas. Only reads the state, never changes it.
import { wallIndex } from '../game/state.js';
import { cellToPixel } from './geometry.js';

/** @typedef {import('../game/state.js').GameState} GameState */
/** @typedef {import('../game/state.js').Cell} Cell */
/** @typedef {import('../game/state.js').Wall} Wall */
/** @typedef {import('./geometry.js').Layout} Layout */

/** Same player colours as in style.css. */
const COLORS = {
  grooves: '#4a2f22',
  square: '#8a5a3b',
  goal: ['rgba(63,127,191,0.5)', 'rgba(201,76,56,0.5)'],
  pawns: ['#3f7fbf', '#c94c38'],
  pawnEdge: '#fff6e6',
  highlight: 'rgba(255,230,170,0.75)',
  wall: '#e8c38a',
  legal: 'rgba(232,195,138,0.6)',
  illegal: 'rgba(230,50,50,0.8)',
};

/** Draw the empty squares. @param {CanvasRenderingContext2D} ctx */
export function drawBoard(ctx, layout, size) {
  ctx.fillStyle = COLORS.grooves;
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  for (let row = 0; row < size; row++) {
    for (let col = 0; col < size; col++) {
      const { x, y } = cellToPixel(layout, { row, col });
      ctx.fillStyle = COLORS.square;
      ctx.fillRect(x, y, layout.cell, layout.cell);
      // Tint each player's goal row: player 0 aims for the top, player 1 for the bottom.
      if (row === 0 || row === size - 1) {
        ctx.fillStyle = COLORS.goal[row === 0 ? 0 : 1];
        ctx.fillRect(x, y, layout.cell, layout.cell);
      }
    }
  }
}

function fillCircle(ctx, x, y, radius, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

function center(layout, cell) {
  const { x, y } = cellToPixel(layout, cell);
  return [x + layout.cell / 2, y + layout.cell / 2];
}

/** Mark the squares the current player can move to. @param {Cell[]} cells */
export function drawHighlights(ctx, layout, cells) {
  for (const cell of cells) {
    fillCircle(ctx, ...center(layout, cell), layout.cell * 0.18, COLORS.highlight);
  }
}

/** A wall covers two squares and the gap between them. */
function fillWall(ctx, layout, wall, color) {
  const { x, y } = cellToPixel(layout, wall);
  const length = layout.cell * 2 + layout.gap;
  ctx.fillStyle = color;
  if (wall.orientation === 'h') ctx.fillRect(x, y + layout.cell, length, layout.gap);
  else ctx.fillRect(x + layout.cell, y, layout.gap, length);
}

/** @param {GameState} state */
export function drawWalls(ctx, layout, state) {
  const { size } = state;
  for (let row = 0; row < size - 1; row++) {
    for (let col = 0; col < size - 1; col++) {
      const index = wallIndex(size, row, col);
      if (state.hWalls[index]) fillWall(ctx, layout, { row, col, orientation: 'h' }, COLORS.wall);
      if (state.vWalls[index]) fillWall(ctx, layout, { row, col, orientation: 'v' }, COLORS.wall);
    }
  }
}

/** @param {GameState} state */
export function drawPawns(ctx, layout, state) {
  state.pawns.forEach((pawn, player) => {
    const [x, y] = center(layout, pawn);
    fillCircle(ctx, x, y, layout.cell * 0.38, COLORS.pawnEdge);
    fillCircle(ctx, x, y, layout.cell * 0.31, COLORS.pawns[player]);
    ctx.fillStyle = COLORS.pawnEdge;
    ctx.font = `bold ${Math.round(layout.cell * 0.34)}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(player + 1), x, y + 1);
  });
}

/** Wall under the mouse; use a different colour when it is illegal. @param {Wall} wall */
export function drawWallPreview(ctx, layout, wall, legal) {
  fillWall(ctx, layout, wall, legal ? COLORS.legal : COLORS.illegal);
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
