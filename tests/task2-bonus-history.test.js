import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialState } from '../src/game/state.js';
import { createHistory, deserializeState, pushState, redo, serializeState, undo } from '../src/game/history.js';

test('undo and redo', () => {
  const first = createInitialState();
  const second = { ...first, turn: 1 };
  const history = pushState(createHistory(first), second);
  assert.deepEqual(undo(history).present, first);
  assert.deepEqual(redo(undo(history)).present, second);
  assert.deepEqual(undo(createHistory(first)).present, first);
  assert.deepEqual(redo(pushState(undo(history), first)).present, first);
});

test('save and load', () => {
  const state = createInitialState();
  assert.deepEqual(deserializeState(serializeState(state)), state);
  assert.throws(() => deserializeState('not a game'));
  assert.throws(() => deserializeState('{}'));
});
