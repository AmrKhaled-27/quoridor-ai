# Quoridor with Classical AI

**CSE472s — Artificial Intelligence Term Project | Fall 2026**

Quoridor is a two-player strategy game played on a 9 × 9 board. On each turn, a player either moves their pawn one legal step toward the opposite side or places a wall to change the available routes. A player wins by reaching the opponent's home row. Walls may delay an opponent, but a legal wall must always leave both players at least one path to their goal.

This project provides:
- Human vs Human gameplay.
- Human vs Computer gameplay with Easy, Medium, and Hard AI levels.
- Legal pawn movement, jumps, wall placement, and shortest-path validation.
- Undo, redo, save, and load controls.
- A browser-based interface rendered on an HTML5 canvas.
- Automated tests and command-line AI experiments.

## Demo video

[Watch the Quoridor project demo](https://drive.google.com/file/d/1MKpJdpg82d1z7VwtVCK8unUE6YjjPr1K/view?usp=sharing)

## Screenshots

### Human vs Human

![Human vs Human game](docs/screenshots/human-vs-human.png)

### Human vs Computer

![Human vs Computer game](docs/screenshots/vs-computer.png)

### Winner screen

![Winner screen](docs/screenshots/winner.png)

## Requirements

- Node.js 20 or newer.
- npm (included with Node.js).
- A modern web browser.

The project uses Node.js built-in functionality and does not require third-party packages to run.

## Run the game

1. Clone the repository:

   ```bash
   git clone https://github.com/AmrKhaled-27/quoridor-ai.git
   ```

2. Open the project folder:

   ```bash
   cd quoridor-ai
   ```

3. Start the local web server:

   ```bash
   npm start
   ```

4. Open the following address in your browser:

   [http://localhost:3000](http://localhost:3000)

> **Important:** Do not open `index.html` directly using `file://`. The game uses JavaScript modules and should be served over the local HTTP server started by `npm start`.

To stop the server, focus the terminal and press `Ctrl + C`.

## How to play

- The board contains 9 × 9 squares.
- Each player starts with one pawn and 10 walls.
- Player 1 starts at the bottom and aims to reach the top row.
- Player 2 starts at the top and aims to reach the bottom row.
- Players take turns moving one square or placing one wall.
- A wall blocks movement across the gap it occupies. Walls cannot overlap, cross, or completely block every route to a player's goal.
- The first player to reach their target row wins.

## Controls

| Action | How to use it |
| --- | --- |
| Move a pawn | Click one of the highlighted legal destination squares. |
| Place a wall | Click a gap between squares to place a horizontal or vertical wall. |
| Change game mode | Select **Human vs Human** or **Human vs Computer** from the Mode menu. |
| Choose AI difficulty | Select **Easy**, **Medium**, or **Hard** from the Computer level menu. |
| Start a new game | Click **New game**. |
| Undo a move | Click **Undo**. In Human vs Computer mode, undo returns to the human player's turn. |
| Redo a move | Click **Redo** to reapply an undone move. |
| Save a game | Click **Save game** to save the current position in the browser. |
| Load a game | Click **Load game** to restore the saved position. |

## Computer players

| Level | Main approach |
| --- | --- |
| Easy | Greedy selection based on shortest-path progress. |
| Medium | Minimax search with a fixed depth of 3 plies. |
| Hard | Alpha-beta pruning with iterative deepening, move ordering, and a time limit of approximately 1.8 seconds per move by default (below the 2-second project limit). |

The AI evaluates positions using shortest-path distance, remaining walls, pawn progress, mobility, and central position. The feature values are combined using the weights defined in `src/ai/evaluation.js`.

## Tests

Run the complete test suite:

```bash
npm test
```

Run the tests for an individual task:

```bash
npm run test:1
npm run test:2
npm run test:3
npm run test:4
npm run test:5
```

The task-specific commands help identify which part of the project a failing test belongs to. The complete test suite also includes all task groups.

## Experiments

The experiment runner writes CSV result files to `experiments/results/`.

Run the match experiments specified in the project plan:

```bash
# Easy vs Medium
npm run experiment -- match easy medium 50

# Easy vs Hard
npm run experiment -- match easy hard 50

# Medium vs Hard
npm run experiment -- match medium hard 50

# Random vs Hard
npm run experiment -- match random hard 50

# Compare minimax and alpha-beta on 20 positions at depth 3
npm run experiment -- pruning 20 3
```

The Hard agent is computationally more expensive. The full 50-game comparisons can take a long time, so the project plan recommends trying a two-game run first. For example:

```bash
npm run experiment -- match easy hard 2
```

The default Hard search time limit is 1800 ms per move. It can be changed for an experiment using the `QUORIDOR_HARD_TIME_MS` environment variable.

PowerShell example:

```powershell
$env:QUORIDOR_HARD_TIME_MS = "150"
npm run experiment -- match easy hard 10
```

The reduced time limit above is useful for quick pilot runs, but results produced with a reduced limit should not be compared directly with full-budget results.

### Current recorded experiment results

The repository currently includes the following recorded pilot match results:

| Match | Games | Wins for first AI | Wins for second AI | Draws | First AI win rate |
| --- | ---: | ---: | ---: | ---: | ---: |
| Easy vs Medium | 10 | 5 | 5 | 0 | 50% |
| Easy vs Hard | 10 | 1 | 9 | 0 | 10% |
| Random vs Hard | 10 | 0 | 10 | 0 | 0% |

The recorded pruning experiment used 20 positions at depth 3:

| Measurement | Result |
| --- | ---: |
| Average nodes — Minimax without pruning | 6,828.45 |
| Average nodes — Alpha-beta | 370.80 |
| Average node reduction | 94.57% |

**Experiment status:** These match results are pilot samples of 10 games each, not the 50-game samples requested in the project specification. A Medium-vs-Hard result is not currently included. The recorded Hard pilot matches used a reduced time budget, so the results are preliminary and should not be presented as final statistical strength measurements. The CSV files in `experiments/results/` are the source for the values above.

## Project structure

| Path | Description |
| --- | --- |
| `src/game/` | Game state, rules, legal moves, and shortest-path logic. |
| `src/ai/easy.js` | Random and greedy AI move selection. |
| `src/ai/evaluation.js` | Position features and weighted evaluation function. |
| `src/ai/search.js` | Candidate moves, minimax, alpha-beta, move ordering, and iterative deepening. |
| `src/ai/players.js` | Selects and invokes the requested AI level. |
| `src/ui/` | Canvas geometry, rendering, controller, browser setup, and AI worker client. |
| `experiments/` | AI match simulation, pruning comparison, command-line runner, and CSV results. |
| `experiments/results/` | Recorded experiment output in CSV format. |
| `tests/` | Automated tests organized by task. |
| `docs/screenshots/` | Screenshots used in this README. |

## Team members and task allocation

| Student | Student ID | Contribution |
| --- | ---: | --- |
| Chris Mina Kamal | 2300350 | Task 2 — Easy AI, evaluation function, and history/save-load bonus |
| Amr Emad Lotfy | 2300379 | Task 4 — User interface and demo video |
| Abdelrahman Ashour Hassan | 2101736 | Task 3 — Medium and Hard AI search |
| Amr Khaled Mohamed | 2200136 | Task 1 — Game rules and pathfinding |
| Eslam Eldemerdash | 2300723 | Task 5 — Experiments and report |

## Repository

[AmrKhaled-27/quoridor-ai](https://github.com/AmrKhaled-27/quoridor-ai)

## Acknowledgements and AI-tool disclosure

Generative AI tools were used as assistance during parts of project development, debugging, documentation, and report preparation. The project specification also identifies the initial project structure, tests, page setup, and Task 1 as AI-generated. All team members are responsible for understanding, checking, and being able to explain the code and results they submit.
