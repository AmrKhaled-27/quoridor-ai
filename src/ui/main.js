// Page start-up: finds the elements and connects events to the controller.
import { GameController } from './controller.js';
import { deserializeState, serializeState } from '../game/history.js';

const byId = (id) => document.getElementById(id);
const canvas = byId('board');
const message = byId('message');

const controller = new GameController({
  canvas,
  message,
  wallCounts: [byId('walls-0'), byId('walls-1')],
  players: [byId('player-0'), byId('player-1')],
  names: [byId('name-0'), byId('name-1')],
  undoButton: byId('undo'),
  redoButton: byId('redo'),
});

/** Run a UI action and show any error, including unfinished stubs, on the page. */
function run(action) {
  try {
    action();
  } catch (error) {
    message.textContent = error.message;
    console.error(error);
  }
}

/** Mouse position in canvas pixels, also when CSS shrinks the canvas. */
function canvasPoint(event) {
  const box = canvas.getBoundingClientRect();
  // box includes the CSS border; clientLeft, clientTop and clientWidth exclude it.
  return [
    ((event.clientX - box.left - canvas.clientLeft) * canvas.width) / canvas.clientWidth,
    ((event.clientY - box.top - canvas.clientTop) * canvas.height) / canvas.clientHeight,
  ];
}

const startGame = () => controller.startGame({ mode: byId('mode').value, level: byId('level').value });

canvas.addEventListener('click', (event) => run(() => controller.handleClick(...canvasPoint(event))));
canvas.addEventListener('mousemove', (event) => {
  if (controller.state) run(() => controller.handleHover(...canvasPoint(event)));
});
byId('new-game').addEventListener('click', () => run(startGame));

canvas.addEventListener('mouseleave', () => run(() => controller.clearPreview()));
byId('mode').addEventListener('change', () => run(startGame));
byId('level').addEventListener('change', () => run(startGame));
byId('undo').addEventListener('click', () => run(() => controller.undo()));
byId('redo').addEventListener('click', () => run(() => controller.redo()));

byId('save').addEventListener('click', () => {
  const link = document.createElement('a');
  const text = serializeState(controller.state);
  link.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  link.download = 'quoridor-save.json';
  link.click();
  URL.revokeObjectURL(link.href);
});

byId('load').addEventListener('click', () => byId('load-file').click());
byId('load-file').addEventListener('change', async ({ target }) => {
  const [file] = target.files;
  if (!file) return;
  try {
    controller.loadState(deserializeState(await file.text()));
  } catch (error) {
    message.textContent = `Could not load the game. ${error.message}`;
  }
  target.value = ''; // lets the same file be chosen again
});

run(startGame);
