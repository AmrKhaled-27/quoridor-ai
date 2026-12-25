// TASK 4 - Connects clicks, rules, AI and drawing. Rules stay in src/game.
import { createInitialState } from '../game/state.js';
import { applyMove, getPawnMoves, getWinner, isLegalMove, isLegalWall, wallFits } from '../game/rules.js';
import { createHistory, pushState, redo, undo } from '../game/history.js';
import { cancelAiMove, requestAiMove } from './aiClient.js';
import { createLayout, pixelToCell, pixelToWall } from './geometry.js';
import { render } from './renderer.js';

/** @typedef {import('../game/state.js').GameState} GameState */
/** @typedef {import('../game/state.js').Move} Move */

const COMPUTER = 1;

/**
 * @typedef {Object} Elements
 * @property {HTMLCanvasElement} canvas
 * @property {HTMLElement} message
 * @property {[HTMLElement, HTMLElement]} wallCounts
 * @property {[HTMLElement, HTMLElement]} players  one box per player, marked on their turn
 * @property {[HTMLElement, HTMLElement]} names
 * @property {HTMLButtonElement} undoButton
 * @property {HTMLButtonElement} redoButton
 */

export class GameController {
  /** @param {Elements} elements */
  constructor(elements) {
    this.elements = elements;
    /** @type {GameState | null} */
    this.state = null;
    this.mode = 'hvh';
    this.level = 'easy';
    this.preview = null;
    this.history = null;
    this.thinking = false;
  }

  /**
   * Start or reset a game. In 'hvc' the human is player 0 and the computer is player 1.
   * @param {{mode: 'hvh'|'hvc', level: 'easy'|'medium'|'hard'}} settings
   */
  startGame({ mode, level }) {
    this.mode = mode;
    this.level = level;
    this.loadState(createInitialState());
  }

  /** Begin from any position (new game or loaded game). @param {GameState} state */
  loadState(state) {
    cancelAiMove();
    this.thinking = false;
    this.preview = null;
    this.state = state;
    this.history = createHistory(state);
    this.refresh();
    this.startComputerIfNeeded();
  }

  isComputerTurn() {
    return this.mode === 'hvc' && this.state.turn === COMPUTER && getWinner(this.state) === null;
  }

  /** True when it is a human's turn and the game is not over. @returns {boolean} */
  canHumanPlay() {
    return this.state !== null && getWinner(this.state) === null && !this.isComputerTurn();
  }

  /** Square = pawn move, gap = wall. Illegal: show a message, change nothing. */
  handleClick(x, y) {
    if (!this.canHumanPlay()) return;
    const { size } = this.state;
    const layout = this.layout();
    const cell = pixelToCell(layout, size, x, y);
    const wall = pixelToWall(layout, size, x, y);
    if (!cell && !wall) return;

    const move = cell ? { type: 'pawn', ...cell } : { type: 'wall', ...wall };
    if (isLegalMove(this.state, move)) this.playMove(move);
    else this.elements.message.textContent = this.explainIllegal(move);
  }

  /** @param {Move} move an illegal move @returns {string} */
  explainIllegal(move) {
    if (move.type === 'pawn') return 'Invalid move. Choose a marked square.';
    if (this.state.wallsLeft[this.state.turn] === 0) return 'No walls left. Move your pawn.';
    if (!wallFits(this.state, move)) return 'Invalid wall. It overlaps or crosses another wall.';
    return 'Invalid wall. Each player must keep a path to the goal.';
  }

  /** Update this.preview for the wall under the mouse. */
  handleHover(x, y) {
    const wall = this.canHumanPlay() ? pixelToWall(this.layout(), this.state.size, x, y) : null;
    this.preview = wall && { wall, legal: isLegalWall(this.state, wall) };
    this.draw();
  }

  clearPreview() {
    this.preview = null;
    this.draw();
  }

  /** Apply a legal move, refresh, then start the computer's turn if needed. @param {Move} move */
  playMove(move) {
    this.state = applyMove(this.state, move);
    this.history = pushState(this.history, this.state);
    this.preview = null;
    this.refresh();
    this.startComputerIfNeeded();
  }

  startComputerIfNeeded() {
    if (this.isComputerTurn()) this.playComputerTurn();
  }

  /** Show "thinking", await requestAiMove(), then playMove(). */
  async playComputerTurn() {
    this.thinking = true;
    this.refresh();
    try {
      // A cancelled search never settles, so an old move cannot arrive here.
      const { move } = await requestAiMove(this.state, this.level);
      this.thinking = false;
      this.playMove(move);
    } catch (error) {
      this.thinking = false;
      this.elements.message.textContent = `The computer could not move: ${error.message}`;
      console.error(error);
    }
  }

  /** Against the computer, keep stepping until it is the human's turn again. */
  travel(step) {
    cancelAiMove();
    this.thinking = false;
    let history = step(this.history);
    while (this.mode === 'hvc' && history.present.turn === COMPUTER) {
      const next = step(history);
      if (next === history) break;
      history = next;
    }
    this.history = history;
    this.state = history.present;
    this.preview = null;
    this.refresh();
    this.startComputerIfNeeded();
  }

  undo() {
    this.travel(undo);
  }

  redo() {
    this.travel(redo);
  }

  layout() {
    return createLayout(this.elements.canvas.width, this.state.size);
  }

  draw() {
    const highlights = this.canHumanPlay() ? getPawnMoves(this.state) : [];
    render(this.elements.canvas.getContext('2d'), this.layout(), {
      state: this.state,
      highlights,
      preview: this.preview,
    });
  }

  playerName(player) {
    if (this.mode === 'hvh') return `Player ${player + 1}`;
    return player === COMPUTER ? `Computer (${this.level})` : 'You';
  }

  statusText() {
    const winner = getWinner(this.state);
    if (winner !== null) {
      const name = this.playerName(winner);
      return name === 'You' ? 'You win!' : `${name} wins!`;
    }
    if (this.thinking) return 'The computer is thinking…';
    const name = this.playerName(this.state.turn);
    return name === 'You' ? 'Your turn.' : `${name}’s turn.`;
  }

  /** Redraw the board, wall counts and message (turn or winner). */
  refresh() {
    const { message, wallCounts, players, names, undoButton, redoButton } = this.elements;
    const running = getWinner(this.state) === null;
    for (const player of [0, 1]) {
      wallCounts[player].textContent = this.state.wallsLeft[player];
      names[player].textContent = this.playerName(player);
      players[player].classList.toggle('active', running && this.state.turn === player);
    }
    message.textContent = this.statusText();
    undoButton.disabled = this.history.past.length === 0;
    redoButton.disabled = this.history.future.length === 0;
    this.draw();
  }
}
