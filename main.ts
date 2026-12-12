// Emberfall entry builder: copies the static game and screenshots into the
// output directory, then writes the dossier manifest. Deterministic output:
// the same repo tree always produces byte-identical output, so the dossier
// a judge sees is exactly the game that was playtested locally.
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

mkdirSync(outputDir, { recursive: true });
for (const part of ['game', 'screenshots']) {
  rmSync(join(outputDir, part), { recursive: true, force: true });
  cpSync(join(here, part), join(outputDir, part), { recursive: true });
}

const dossier = await buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
const dossierPath = join(outputDir, 'dossier.json');
if (!existsSync(dossierPath) && dossier !== undefined) {
  writeFileSync(dossierPath, dossier instanceof Uint8Array || typeof dossier === 'string'
    ? dossier
    : JSON.stringify(dossier, null, 2) + '\n');
}
console.log(`Emberfall dossier written to ${outputDir}`);
