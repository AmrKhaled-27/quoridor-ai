# Quoridor with Classical AI

Term project for CSE472s: Artificial Intelligence, Fall 2026.

Quoridor is a two-player board game on a 9x9 board. Each turn you move your pawn
one square or place a wall, and the first player to reach the opposite side wins.
Play against another person or against a computer with three levels.

**Demo video:** TODO

## Screenshots

TODO: add images to `docs/screenshots` and show them here.

## Run the game

You need [Node.js](https://nodejs.org) 20 or newer. There is nothing to install.

```
npm start
```

Then open http://localhost:3000. Opening `index.html` directly does not work,
because browsers block JavaScript modules on `file://` pages.

## Controls

| Action | How |
| --- | --- |
| Move the pawn | Click a highlighted square |
| Place a wall | Click a gap between squares |
| Start again | **New game** |

## Computer levels

| Level | Algorithm |
| --- | --- |
| Easy | Greedy move along the shortest path |
| Medium | Minimax with a fixed depth of 3 |
| Hard | Alpha-beta pruning with iterative deepening, at most 2 seconds per move |

## Tests and experiments

```
npm test
npm run experiment -- match easy hard 50
npm run experiment -- pruning 20 3
```

Results are saved in `experiments/results`.

## Project structure

| Folder | Content |
| --- | --- |
| `src/game` | Rules, path-finding and the game state |
| `src/ai` | Computer players, evaluation function and search |
| `src/ui` | Canvas drawing and controls |
| `experiments` | AI against AI games and the pruning comparison |
| `tests` | Automatic tests, one group per task |

## Team

TODO: names and IDs
