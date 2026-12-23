# Team plan

**Deadline: Thursday 24 December 2026, 11:59 PM Cairo time.**

## How to work

1. Read `src/game/state.js` first. It defines the board, walls and moves for everyone.
2. Find your functions: they call `notImplemented(<task number>, ...)`. The comment
   above each one says what it receives and returns. Replace that line with your code.
3. Run your tests with `npm run test:<task number>`.
4. Work on your own branch, commit after each working function, and merge through a
   pull request. Every member needs regular commits from their own account.
5. Do not change a function's inputs or outputs without telling the team.

## Task 1 - Rules and path-finding

Files: `src/game/rules.js`, `src/game/pathfinding.js`

- [ ] `isWallBetween`, `getPawnMoves`, `applyMove`, `getWinner`
- [ ] `shortestPath`, `shortestDistance`, `hasPathToGoal`
- [ ] `wallFits`, `isLegalWall`, `getLegalMoves`, `isLegalMove`
- [ ] Report: rules implementation, path rule, assumptions

**Everyone needs this task, so push each function as soon as it works.**

## Task 2 - Easy AI and evaluation function

Files: `src/ai/easy.js`, `src/ai/evaluation.js`, bonus `src/game/history.js`

- [ ] `randomMove`, `greedyMove`
- [ ] `getFeatures`, `evaluate`
- [ ] Choose the weights by testing and write down how you chose them
- [ ] Find one position where changing a weight changes the AI's move
- [ ] Report: each feature, its weight, and that example
- [ ] Bonus, last: undo/redo and save/load (Task 4 adds the buttons)

## Task 3 - Medium and Hard AI

File: `src/ai/search.js`

- [ ] `getCandidateMoves`, `minimax`, `searchFixedDepth` (Medium)
- [ ] `alphaBeta`, `orderMoves`
- [ ] `searchIterative` (Hard, always under 2 seconds)
- [ ] Report: explanation of each AI level, candidate walls, move ordering

## Task 4 - User interface and video

Files: `src/ui/geometry.js`, `src/ui/renderer.js`, `src/ui/controller.js`, `style.css`

- [ ] `geometry.js` and `renderer.js` (these do not need Task 1)
- [ ] `controller.js`: both modes, messages, winner, reset
- [ ] Visual design
- [ ] Screenshots for the README
- [ ] Record the demo video once all three AI levels work, and put its link in the
      README and the report. Do not record on a computer that is running experiments
- [ ] Report: design and architecture of the UI

## Task 5 - Experiments and report

Files: `experiments/match.js`, `experiments/pruning.js`, `README.md`

- [ ] `createOpening`, `playGame`, `runMatch`, `comparePruning`
- [ ] Run the experiments below and make the tables and charts
- [ ] Report: experiments and discussion; collect all parts into one PDF

| Experiment | Command |
| --- | --- |
| Easy vs Medium | `npm run experiment -- match easy medium 50` |
| Easy vs Hard, also Hard vs Greedy (target 70%) | `npm run experiment -- match easy hard 50` |
| Medium vs Hard | `npm run experiment -- match medium hard 50` |
| Hard vs Random (target 90%) | `npm run experiment -- match random hard 50` |
| Pruning, 20 positions | `npm run experiment -- pruning 20 3` |

The matches with Hard are slow, up to about an hour each. Try 2 games first. Close
other programs while they run, because Hard searches less deeply on a busy computer.
`averageDepthB` in the Hard matches is the "average depth reached" the PDF asks for.

## Order of work (24 December, Cairo time)

| Until | Goal |
| --- | --- |
| 10:00 | Task 1 pushed. Tasks 2 to 5 write their code against the function comments |
| 14:00 | All functions done, tests pass, Human vs Human and Easy work in the browser |
| 16:00 | Weights chosen, AI code frozen, experiments start |
| 19:00 | Results ready, everyone's report part written, video recorded |
| 21:00 | Report PDF finished and read by everyone |
| 22:00 | Submitted, leaving two hours for problems |

## Submission checklist

- [ ] GitHub repository the graders can open, with commits from every member
- [ ] README: description, screenshots, run instructions, controls, video link
- [ ] Video of 3 to 5 minutes: setup and UI, Human vs Human, and each AI level
- [ ] Report PDF of 6 to 10 pages, with:
  - [ ] names and IDs on the first page, repository link and video link
  - [ ] design and architecture; challenges and solutions
  - [ ] each AI level; evaluation function, weights and the weight example
  - [ ] win rates (table and chart), strength targets, pruning, average depth, discussion
  - [ ] assumptions and references, including any AI tools used (this starting
        structure, its tests, page setup and Task 1 were AI-generated)
- [ ] One member uploads the PDF to the LMS

Every member must be able to explain any part of the code.
