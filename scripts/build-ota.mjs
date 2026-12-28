import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const wwwDir = path.join(rootDir, 'www');
const otaDir = path.join(rootDir, 'ota');
const bundlePath = path.join(otaDir, 'bundle.zip');
const manifestPath = path.join(otaDir, 'manifest.json');

const pkg = JSON.parse(fs.readFileSync(path.join(rootDir, 'package.json'), 'utf8'));
const version = pkg.version || '6.0.0';
const minNativeVersionCode = 410;

// 1. Rebuild clean www/ runtime assets
execFileSync(process.execPath, [path.join(__dirname, 'prepare-web.mjs')], {
  cwd: rootDir,
  stdio: 'inherit'
});

// 2. Pack www/ deterministically into ota/bundle.zip using Python stdlib zipfile
fs.mkdirSync(otaDir, { recursive: true });
const pyZip = `
import os, sys, zipfile
src, out = sys.argv[1], sys.argv[2]
files = []
for root, _, names in os.walk(src):
    for n in names:
        full = os.path.join(root, n)
        rel = os.path.relpath(full, src).replace(os.sep, '/')
        files.append((rel, full))
files.sort(key=lambda x: x[0])
with zipfile.ZipFile(out, 'w', compression=zipfile.ZIP_DEFLATED, compresslevel=9) as zf:
    for rel, full in files:
        zi = zipfile.ZipInfo(rel, date_time=(2026, 1, 1, 0, 0, 0))
        zi.compress_type = zipfile.ZIP_DEFLATED
        with open(full, 'rb') as f:
            zf.writestr(zi, f.read())
print(f'Packed {len(files)} web files into {out}')
`;
execFileSync('python3', ['-c', pyZip, wwwDir, bundlePath], { cwd: rootDir, stdio: 'inherit' });

// 3. Compute SHA-256 digest and write ota/manifest.json
const zipBytes = fs.readFileSync(bundlePath);
const sha256 = crypto.createHash('sha256').update(zipBytes).digest('hex');

const manifest = {
  version,
  minNativeVersionCode,
  bundleUrl: 'https://laodhiroran.github.io/macrovivo/ota/bundle.zip',
  apkUrl: `https://laodhiroran.github.io/macrovivo/download/MacroVivo-v${version}.apk`,
  sha256,
  size: zipBytes.length,
  releasedAt: new Date().toISOString(),
  notes: 'MacroVivo v6.0.0: Inspirado en los líderes de Google Play. Incluye Coach metabólico adaptativo (TDEE real + tendencia EMA de peso), Ayuno intermitente (12:12 a 20:4 con fases metabólicas), Macros rápidos, Calidad nutricional diaria (0-100) y fuentes principales de proteína, Calendario de consistencia 28 días, series de calentamiento automáticas (W), superseries (A/B/C), notas persistentes por ejercicio, gráfica histórica de 1RM y tarjetas PNG compartibles.'
};

fs.writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
console.log(`OTA manifest ready: v${version} (${zipBytes.length} bytes, sha256=${sha256.slice(0, 12)}...)`);
