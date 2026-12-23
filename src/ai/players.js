// One entry point for every computer player, used by the UI and the experiments.
import { greedyMove, randomMove } from './easy.js';
import { searchFixedDepth, searchIterative } from './search.js';

const PLAYERS = {
  random: (state) => ({ move: randomMove(state) }),
  greedy: (state) => ({ move: greedyMove(state) }),
  medium: (state, options) => searchFixedDepth(state, { depth: 3, ...options }),
  hard: (state, options) => searchIterative(state, options),
};

// The PDF allows Easy to be random or greedy. Greedy means that the
// "Easy vs Hard" games are also the "Hard vs Greedy" strength test.
PLAYERS.easy = PLAYERS.greedy;

/**
 * @param {'easy'|'medium'|'hard'|'random'|'greedy'} level
 * @param {import('../game/state.js').GameState} state
 * @param {object} [options] passed to the search (weights, depth, timeLimitMs)
 * @returns {{move: import('../game/state.js').Move, score?: number, depth?: number,
 *   nodes?: number, timeMs?: number}}
 */
export function chooseMove(level, state, options = {}) {
  const player = PLAYERS[level];
  if (!player) throw new Error(`Unknown AI level: ${level}`);
  return player(state, options);
}
