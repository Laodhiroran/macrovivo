import test from 'node:test';
import assert from 'node:assert/strict';
import {
  APP_VERSION,
  OTA_MANIFEST_URL,
  compareSemver,
  isAllowedOtaUrl,
  isValidSha256,
  evaluateOtaManifest
} from '../js/ota.js';

const VALID_SHA = 'a'.repeat(64);
const VALID_URL = 'https://laodhiroran.github.io/macrovivo/ota/bundle.zip';

test('APP_VERSION and OTA_MANIFEST_URL are defined cleanly', () => {
  assert.match(APP_VERSION, /^\d+\.\d+\.\d+$/);
  assert.equal(isAllowedOtaUrl(OTA_MANIFEST_URL), true);
});

test('compareSemver compares major, minor, and patch numbers accurately', () => {
  assert.equal(compareSemver('4.1.0', '4.1.0'), 0);
  assert.equal(compareSemver('4.2.0', '4.1.0'), 1);
  assert.equal(compareSemver('4.10.0', '4.2.0'), 1);
  assert.equal(compareSemver('4.1.2', '4.1.10'), -1);
  assert.equal(compareSemver('5.0.0', '4.99.99'), 1);
  assert.equal(compareSemver('v4.1.1', '4.1.0'), 1);
  assert.equal(compareSemver('invalid', '4.1.0'), -1);
});

test('isAllowedOtaUrl enforces HTTPS allowlist and rejects untrusted hosts', () => {
  assert.equal(isAllowedOtaUrl('https://laodhiroran.github.io/macrovivo/ota/bundle.zip'), true);
  assert.equal(isAllowedOtaUrl('https://raw.githubusercontent.com/Laodhiroran/macrovivo/main/ota/bundle.zip'), true);
  assert.equal(isAllowedOtaUrl('http://laodhiroran.github.io/macrovivo/ota/bundle.zip'), false);
  assert.equal(isAllowedOtaUrl('https://evil.example.com/bundle.zip'), false);
  assert.equal(isAllowedOtaUrl('https://laodhiroran.github.io/other-repo/bundle.zip'), false);
  assert.equal(isAllowedOtaUrl('javascript:alert(1)'), false);
  assert.equal(isAllowedOtaUrl(''), false);
});

test('isValidSha256 validates 64-character hex digests', () => {
  assert.equal(isValidSha256(VALID_SHA), true);
  assert.equal(isValidSha256('ABCDEF0123456789'.repeat(4)), true);
  assert.equal(isValidSha256('abc123'), false);
  assert.equal(isValidSha256('g'.repeat(64)), false);
  assert.equal(isValidSha256(null), false);
});

test('evaluateOtaManifest returns up-to-date when remote version is not newer', () => {
  const res = evaluateOtaManifest(
    { version: '4.1.0', minNativeVersionCode: 410, bundleUrl: VALID_URL, sha256: VALID_SHA },
    { currentVersion: '4.1.0', nativeVersionCode: 410 }
  );
  assert.equal(res.status, 'up-to-date');
});

test('evaluateOtaManifest returns ota-available for valid newer manifest', () => {
  const res = evaluateOtaManifest(
    {
      version: '4.2.0',
      minNativeVersionCode: 410,
      bundleUrl: VALID_URL,
      sha256: VALID_SHA,
      notes: 'Nuevas recetas peruanas'
    },
    { currentVersion: '4.1.0', nativeVersionCode: 410 }
  );
  assert.equal(res.status, 'ota-available');
  assert.equal(res.version, '4.2.0');
  assert.equal(res.bundleUrl, VALID_URL);
  assert.equal(res.sha256, VALID_SHA);
});

test('evaluateOtaManifest returns apk-required when minNativeVersionCode exceeds installed APK', () => {
  const res = evaluateOtaManifest(
    {
      version: '5.0.0',
      minNativeVersionCode: 500,
      bundleUrl: VALID_URL,
      sha256: VALID_SHA,
      apkUrl: 'https://laodhiroran.github.io/macrovivo/download/MacroVivo-v5.0.apk'
    },
    { currentVersion: '4.1.0', nativeVersionCode: 410 }
  );
  assert.equal(res.status, 'apk-required');
  assert.equal(res.version, '5.0.0');
});

test('evaluateOtaManifest rejects manifests with untrusted bundle URL or missing sha256', () => {
  const badUrl = evaluateOtaManifest(
    { version: '4.2.0', minNativeVersionCode: 410, bundleUrl: 'https://evil.test/x.zip', sha256: VALID_SHA },
    { currentVersion: '4.1.0', nativeVersionCode: 410 }
  );
  assert.equal(badUrl.status, 'invalid');

  const badHash = evaluateOtaManifest(
    { version: '4.2.0', minNativeVersionCode: 410, bundleUrl: VALID_URL, sha256: 'short' },
    { currentVersion: '4.1.0', nativeVersionCode: 410 }
  );
  assert.equal(badHash.status, 'invalid');

  const nullManifest = evaluateOtaManifest(null, { currentVersion: '4.1.0', nativeVersionCode: 410 });
  assert.equal(nullManifest.status, 'invalid');
});
