// Runs the AI in a background thread so the page does not freeze while it thinks.
import { chooseMove } from './players.js';

self.onmessage = ({ data: { state, level } }) => {
  try {
    self.postMessage({ result: chooseMove(level, state) });
  } catch (error) {
    self.postMessage({ error: error.message });
  }
};
