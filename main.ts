// Abyss Lantern Angler — a deep-sea night fishing game for the make.fun
// "Make the best fishing game" bounty. Node standard library only.
//
// The playable game is the static site in game/ beside this file: a lone
// lantern boat over bioluminescent water, plain ES modules on a 1280x720
// canvas, zero network requests and no assets to load. This program is the
// hand-in step: it copies game/ and screenshots/ into the output directory
// (MAKEFUN_OUTPUT_DIR locally, /output in the grader), self-checks the copy
// against the scorer's caps so a refusal is explained before submission, and
// writes dossier.json with the vendored make.fun library. The copy is a pure
// function of the files beside this one, so two runs produce a byte-identical
// dossier.
//
// Play locally:  node serve.ts        then open the printed address.
// Dry-run:       mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's caps: dossier text budget, at most 4 screenshots of 256 KiB,
// and the game tree limits (file count, total bytes, path length).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

// Self-check: walk the copied tree and name anything that would break a cap,
// instead of letting buildDossier stop at its first refusal in silence.
function selfCheck(root: string): string[] {
  const problems: string[] = [];
  let files = 0;
  let bytes = 0;
  const walk = (dir: string, rel: string) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = rel === '' ? entry.name : `${rel}/${entry.name}`;
      if (Buffer.byteLength(path) > caps.game_path_max_bytes) {
        problems.push(`game/${path}: path over ${caps.game_path_max_bytes} bytes`);
      }
      if (entry.isDirectory()) walk(join(dir, entry.name), path);
      else if (entry.isFile()) { files++; bytes += statSync(join(dir, entry.name)).size; }
      else problems.push(`game/${path}: not a plain file`);
    }
  };
  walk(join(root, 'game'), '');
  if (files > caps.game_max_files) problems.push(`game/ has ${files} files (max ${caps.game_max_files})`);
  if (bytes > caps.game_max_bytes) problems.push(`game/ is ${bytes} bytes (max ${caps.game_max_bytes})`);
  if (!existsSync(join(root, 'game', 'index.html'))) problems.push('game/index.html is missing');

  const shots = readdirSync(join(root, 'screenshots'))
    .filter((name) => !name.startsWith('.'))
    .sort();
  if (shots.length === 0) problems.push('screenshots/ holds no image');
  if (shots.length > caps.screenshots.max) {
    problems.push(`screenshots/ has ${shots.length} files (max ${caps.screenshots.max}): ${shots.join(', ')}`);
  }
  for (const name of shots) {
    const size = statSync(join(root, 'screenshots', name)).size;
    if (size > caps.screenshots.max_bytes) {
      problems.push(`screenshots/${name} is ${size} bytes (max ${caps.screenshots.max_bytes})`);
    }
  }
  return problems;
}

const problems = selfCheck(out);
if (problems.length > 0) {
  console.error('main.ts: dossier self-check failed:');
  for (const problem of problems) console.error(`  ${problem}`);
  process.exitCode = 1;
} else {
  try {
    writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
    console.log('Abyss Lantern Angler: self-check passed, dossier.json written to', out);
  } catch (err) {
    if (!(err instanceof DossierError)) throw err;
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    process.exitCode = 1;
  }
}
