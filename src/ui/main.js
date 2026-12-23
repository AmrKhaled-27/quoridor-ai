// Page start-up: finds the elements and connects events to the controller.
import { GameController } from './controller.js';

const byId = (id) => document.getElementById(id);
const canvas = byId('board');
const message = byId('message');

const controller = new GameController({
  canvas,
  message,
  wallCounts: [byId('walls-0'), byId('walls-1')],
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
  return [
    ((event.clientX - box.left) * canvas.width) / box.width,
    ((event.clientY - box.top) * canvas.height) / box.height,
  ];
}

const startGame = () => controller.startGame({ mode: byId('mode').value, level: byId('level').value });

canvas.addEventListener('click', (event) => run(() => controller.handleClick(...canvasPoint(event))));
canvas.addEventListener('mousemove', (event) => {
  if (controller.state) run(() => controller.handleHover(...canvasPoint(event)));
});
byId('new-game').addEventListener('click', () => run(startGame));

run(startGame);
