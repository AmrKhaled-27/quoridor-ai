// TASK 4 - Connects clicks, rules, AI and drawing. Rules stay in src/game.
import { notImplemented } from '../notImplemented.js';

/** @typedef {import('../game/state.js').GameState} GameState */
/** @typedef {import('../game/state.js').Move} Move */

/**
 * @typedef {Object} Elements
 * @property {HTMLCanvasElement} canvas
 * @property {HTMLElement} message
 * @property {[HTMLElement, HTMLElement]} wallCounts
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
  }

  /**
   * Start or reset a game: cancelAiMove(), new state, then refresh().
   * In 'hvc' the human is player 0 and the computer is player 1.
   * @param {{mode: 'hvh'|'hvc', level: 'easy'|'medium'|'hard'}} settings
   */
  startGame({ mode, level }) {
    return notImplemented(4, 'GameController.startGame');
  }

  /** True when it is a human's turn and the game is not over. @returns {boolean} */
  canHumanPlay() {
    return notImplemented(4, 'GameController.canHumanPlay');
  }

  /** Square = pawn move, gap = wall. Illegal: show a message, change nothing. */
  handleClick(x, y) {
    return notImplemented(4, 'GameController.handleClick');
  }

  /** Update this.preview for the wall under the mouse. */
  handleHover(x, y) {
    return notImplemented(4, 'GameController.handleHover');
  }

  /** Apply a legal move, refresh, then start the computer's turn if needed. @param {Move} move */
  playMove(move) {
    return notImplemented(4, 'GameController.playMove');
  }

  /** Show "thinking", await requestAiMove(), then playMove(). */
  async playComputerTurn() {
    return notImplemented(4, 'GameController.playComputerTurn');
  }

  /** Redraw the board, wall counts and message (turn or winner). */
  refresh() {
    return notImplemented(4, 'GameController.refresh');
  }
}
