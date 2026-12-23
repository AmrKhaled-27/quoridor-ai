// Command line for the experiments. Results go to experiments/results as CSV.
//   npm run experiment -- match easy hard 50
//   npm run experiment -- pruning 20 3
import { writeFileSync } from 'node:fs';
import { runMatch } from './match.js';
import { comparePruning } from './pruning.js';

function save(name, row) {
  const file = new URL(`./results/${name}.csv`, import.meta.url);
  writeFileSync(file, `${Object.keys(row).join(',')}\n${Object.values(row).join(',')}\n`);
  console.table([row]);
  console.log(`Saved experiments/results/${name}.csv`);
}

const [command, ...args] = process.argv.slice(2);
if (command === 'match' && args.length >= 2) {
  const [levelA, levelB, games = 50] = args;
  save(`match-${levelA}-vs-${levelB}`, runMatch(levelA, levelB, Number(games)));
} else if (command === 'pruning') {
  const [positions = 20, depth = 3] = args;
  save(`pruning-depth-${depth}`, comparePruning(Number(positions), Number(depth)));
} else {
  console.log('Usage:\n  npm run experiment -- match <levelA> <levelB> [games]\n  npm run experiment -- pruning [positions] [depth]');
  process.exitCode = 1;
}
