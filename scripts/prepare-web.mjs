import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const outDir = path.join(rootDir, 'www');

const FILES_TO_COPY = [
  'index.html',
  'index.css',
  'favicon.svg',
  'manifest.json',
  'sw.js'
];

const DIRS_TO_COPY = [
  'data',
  'js',
  'fonts',
  'icons'
];

fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

for (const file of FILES_TO_COPY) {
  const src = path.join(rootDir, file);
  const dst = path.join(outDir, file);
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, dst);
  }
}

for (const dir of DIRS_TO_COPY) {
  const src = path.join(rootDir, dir);
  const dst = path.join(outDir, dir);
  if (fs.existsSync(src)) {
    fs.cpSync(src, dst, { recursive: true });
  }
}

console.log('Prepared clean web bundle in www/ for Capacitor Android.');
