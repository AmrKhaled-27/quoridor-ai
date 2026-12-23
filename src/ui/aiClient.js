// Talks to the AI worker.
let worker = null;

/** Stop the current search. Call it on reset so an old move never arrives. */
export function cancelAiMove() {
  worker?.terminate();
  worker = null;
}

/**
 * @param {import('../game/state.js').GameState} state
 * @param {'easy'|'medium'|'hard'} level
 * @returns {Promise<{move: import('../game/state.js').Move, depth?: number, nodes?: number}>}
 *   never settles if the search is cancelled
 */
export function requestAiMove(state, level) {
  cancelAiMove();
  worker = new Worker(new URL('../ai/worker.js', import.meta.url), { type: 'module' });
  return new Promise((resolve, reject) => {
    worker.onmessage = ({ data }) => (data.error ? reject(new Error(data.error)) : resolve(data.result));
    worker.onerror = (event) => reject(new Error(event.message || 'The AI worker failed'));
    worker.postMessage({ state, level });
  });
}
