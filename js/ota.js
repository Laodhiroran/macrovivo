export const APP_VERSION = '4.1.0';
export const OTA_MANIFEST_URL = 'https://laodhiroran.github.io/macrovivo/ota/manifest.json';

const ALLOWED_OTA_PREFIXES = [
  'https://laodhiroran.github.io/macrovivo/',
  'https://raw.githubusercontent.com/Laodhiroran/macrovivo/'
];

/**
 * Parse a semver string ("4.1.0" or "v4.1.0") into [major, minor, patch].
 */
function parseSemver(raw) {
  if (typeof raw !== 'string') return null;
  const clean = raw.trim().replace(/^v/i, '');
  const match = clean.match(/^(\d+)\.(\d+)\.(\d+)$/);
  if (!match) return null;
  return [Number(match[1]), Number(match[2]), Number(match[3])];
}

/**
 * Compare two semver strings. Returns 1 if a > b, -1 if a < b, 0 if equal.
 */
export function compareSemver(a, b) {
  const pa = parseSemver(a);
  const pb = parseSemver(b);
  if (!pa && !pb) return 0;
  if (!pa) return -1;
  if (!pb) return 1;
  for (let i = 0; i < 3; i++) {
    if (pa[i] > pb[i]) return 1;
    if (pa[i] < pb[i]) return -1;
  }
  return 0;
}

/**
 * Ensure OTA manifest and bundle URLs stay strictly on trusted HTTPS origins.
 */
export function isAllowedOtaUrl(url) {
  if (typeof url !== 'string' || !url.trim()) return false;
  try {
    const parsed = new URL(url.trim());
    if (parsed.protocol !== 'https:') return false;
    const normalized = parsed.href;
    return ALLOWED_OTA_PREFIXES.some(prefix => normalized.startsWith(prefix));
  } catch {
    return false;
  }
}

/**
 * Validate a 64-character lowercase or uppercase SHA-256 hex digest.
 */
export function isValidSha256(hash) {
  return typeof hash === 'string' && /^[a-f0-9]{64}$/i.test(hash.trim());
}

/**
 * Evaluate a remote OTA manifest against the currently installed version and APK binary code.
 */
export function evaluateOtaManifest(manifest, localInfo = {}) {
  if (!manifest || typeof manifest !== 'object') {
    return { status: 'invalid', reason: 'Manifiesto de actualización vacío o inválido.' };
  }

  const remoteVersion = typeof manifest.version === 'string' ? manifest.version.trim() : '';
  const currentVersion = localInfo.currentVersion || APP_VERSION;
  const nativeVersionCode = Number(localInfo.nativeVersionCode) || 0;
  const minNativeVersionCode = Number(manifest.minNativeVersionCode) || 0;

  if (!parseSemver(remoteVersion)) {
    return { status: 'invalid', reason: 'Versión remota inválida.' };
  }

  if (compareSemver(remoteVersion, currentVersion) <= 0) {
    return { status: 'up-to-date', version: currentVersion };
  }

  if (minNativeVersionCode > 0 && nativeVersionCode > 0 && nativeVersionCode < minNativeVersionCode) {
    const apkUrl = isAllowedOtaUrl(manifest.apkUrl) ? manifest.apkUrl : '';
    return {
      status: 'apk-required',
      version: remoteVersion,
      apkUrl,
      notes: typeof manifest.notes === 'string' ? manifest.notes : ''
    };
  }

  if (!isAllowedOtaUrl(manifest.bundleUrl)) {
    return { status: 'invalid', reason: 'Origen del paquete OTA no permitido.' };
  }

  if (!isValidSha256(manifest.sha256)) {
    return { status: 'invalid', reason: 'Firma SHA-256 ausente o inválida.' };
  }

  return {
    status: 'ota-available',
    version: remoteVersion,
    bundleUrl: manifest.bundleUrl.trim(),
    sha256: manifest.sha256.trim().toLowerCase(),
    size: Number(manifest.size) || 0,
    notes: typeof manifest.notes === 'string' ? manifest.notes : ''
  };
}

/**
 * Fetch the live OTA manifest bypassing HTTP caches.
 */
export async function fetchOtaManifest(manifestUrl = OTA_MANIFEST_URL) {
  if (!isAllowedOtaUrl(manifestUrl)) {
    throw new Error('URL de manifiesto OTA no permitida.');
  }
  const sep = manifestUrl.includes('?') ? '&' : '?';
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 10000);
  try {
    const resp = await fetch(`${manifestUrl}${sep}t=${Date.now()}`, {
      cache: 'no-store',
      signal: controller.signal
    });
    if (!resp.ok) {
      throw new Error(`HTTP ${resp.status}`);
    }
    return await resp.json();
  } finally {
    clearTimeout(timeoutId);
  }
}
