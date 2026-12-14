// Arus Emas hand-in program.
// It stages the playable folder and the four cover images, then asks the
// kit library to describe that exact staging as the judge's dossier.
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const destination = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');

const stagedFolders = ['game', 'screenshots'] as const;

function requireFolder(name: string): string {
  const path = join(here, name);
  if (!existsSync(path) || !statSync(path).isDirectory()) {
    throw new Error(`Arus Emas cannot be handed in: ${name}/ is missing`);
  }
  return path;
}

function countFiles(path: string): number {
  let total = 0;
  for (const entry of readdirSync(path, { withFileTypes: true })) {
    total += entry.isDirectory() ? countFiles(join(path, entry.name)) : 1;
  }
  return total;
}

function stageFolder(name: string): void {
  const source = requireFolder(name);
  const target = join(destination, name);
  rmSync(target, { recursive: true, force: true });
  cpSync(source, target, { recursive: true, dereference: false });
  if (countFiles(target) === 0) {
    throw new Error(`Arus Emas cannot be handed in: ${name}/ staged empty`);
  }
}

mkdirSync(destination, { recursive: true });
for (const folder of stagedFolders) stageFolder(folder);

const dossier = buildDossier(destination, {
  text_max_bytes: 163_840,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1_000,
});

writeFileSync(join(destination, 'dossier.json'), dossier);
console.log(`Arus Emas ready: ${dossier.byteLength} dossier bytes staged at ${destination}`);
