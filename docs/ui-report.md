# User interface: design and architecture

The interface is plain HTML, CSS and JavaScript with an HTML5 canvas. It is split so
that each file has one job, and no game rule is written in the UI.

| File | Responsibility |
| --- | --- |
| `geometry.js` | Converts between canvas pixels and squares or walls. Pure functions, unit tested. |
| `renderer.js` | Draws a state on the canvas. Reads the state and never changes it. |
| `controller.js` | Holds the current state, checks moves with `src/game`, runs turns, undo and redo. |
| `main.js` | Finds page elements and connects events, saving and loading to the controller. |
| `aiClient.js` | Runs the AI in a Web Worker so the page does not freeze. |

**Flow of a turn.** A click is converted to a square or a wall, checked with `isLegalMove`,
applied with `applyMove`, stored in the history, and the board is redrawn. In Human vs
Computer mode the controller then asks the worker for a move. Starting, loading or undoing
terminates the worker, so a late move can never reach a different position.

**Input.** The board is 9 squares and 8 gaps, each gap one fifth of a square. Clicking a
square moves the pawn and clicking a gap places a wall that starts at that square.

**Feedback.** Legal pawn moves are marked, the wall under the mouse is previewed (red when
illegal), the active player is outlined, and a message explains why a move was refused.
Each goal row is tinted with its player's color, and pawns are numbered so that color is
not the only difference.

**Challenges and solutions.**
- The CSS border around the canvas shifted mouse coordinates. They are now measured from
  inside the border and scaled to the canvas size.
- The computer's search would freeze the page, so it runs in a worker.
- Undo against the computer would return to the computer's turn, so it steps back to the
  human's turn.
