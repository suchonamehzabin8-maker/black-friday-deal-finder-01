// FridayFind — a Black Friday deal finder, handed in as a make.fun entry.
//
// The site is the static files in app/ beside this file: plain HTML, CSS and
// ES modules, no build step and no network request of its own. The deals it
// shows live in app/data.js with the store, the sale and usual prices, a link
// to the product at the store, and the time and source of the price check.
//
// What this program does when the grader runs it (Node 22, standard library
// only, no network, a read-only copy of this repository and a writable
// /output — or MAKEFUN_OUTPUT_DIR outside the grader):
//   1. copies app/ and screenshots/ into the output directory, and
//   2. writes /output/dossier.json with the vendored make.fun library, so the
//      judge can read the entry's screenshots, its first load and its source.
//
// vendor/makefun-frontend.ts is the kit's own file, copied unchanged: the
// scorer requires dossier.json to be byte for byte what its copy writes.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function copyTree(name) {
  const from = join(repoRoot, name);
  if (!existsSync(from)) return;
  cpSync(from, join(outDir, name), { recursive: true });
}

mkdirSync(outDir, { recursive: true });
copyTree('app');
copyTree('screenshots');

writeFileSync(
  join(outDir, 'dossier.json'),
  buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
