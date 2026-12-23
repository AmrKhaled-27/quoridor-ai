import { createInitialState, wallIndex } from '../src/game/state.js';

/** Build a position. pawns: [[row, col], [row, col]], walls: ['h34', 'v00'] (orientation, row, col). */
export function position({ pawns, walls = [], turn = 0, wallsLeft = [10, 10] } = {}) {
  const state = createInitialState();
  if (pawns) state.pawns = pawns.map(([row, col]) => ({ row, col }));
  for (const [orientation, row, col] of walls) {
    const grid = orientation === 'h' ? state.hWalls : state.vWalls;
    grid[wallIndex(state.size, Number(row), Number(col))] = 1;
  }
  return { ...state, turn, wallsLeft };
}

/** Sorted 'row,col' strings, for comparing squares in any order. */
export const cells = (list) => list.map(({ row, col }) => `${row},${col}`).sort();

export const wall = (orientation, row, col) => ({ row, col, orientation });
