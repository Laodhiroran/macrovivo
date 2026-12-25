package com.macrovivo.app;

import android.app.Activity;
import android.content.Context;
import android.content.SharedPreferences;
import android.content.pm.PackageInfo;
import android.os.Build;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.plugin.WebView;
import java.io.BufferedInputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;
import java.util.Locale;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;

@CapacitorPlugin(name = "OtaUpdater")
public class OtaUpdaterPlugin extends Plugin {

    public static final String OTA_PREFS = "macrovivo_ota_prefs";
    public static final String KEY_ACTIVE_VERSION = "active_ota_version";
    public static final String KEY_PENDING_PATH = "pending_ota_path";
    public static final String KEY_PENDING_VERSION = "pending_ota_version";

    private static final String[] ALLOWED_PREFIXES = new String[] {
        "https://laodhiroran.github.io/macrovivo/",
        "https://raw.githubusercontent.com/Laodhiroran/macrovivo/"
    };
    private static final long MAX_BUNDLE_BYTES = 25L * 1024L * 1024L;
    private static final int MAX_ZIP_ENTRIES = 500;

    private final ExecutorService executor = Executors.newSingleThreadExecutor();

    @PluginMethod
    public void getInfo(PluginCall call) {
        Context ctx = getContext();
        SharedPreferences otaPrefs = ctx.getSharedPreferences(OTA_PREFS, Activity.MODE_PRIVATE);
        SharedPreferences capPrefs = ctx.getSharedPreferences(WebView.WEBVIEW_PREFS_NAME, Activity.MODE_PRIVATE);

        String nativeVersionName = "4.1.0";
        long nativeVersionCode = 410L;
        try {
            PackageInfo pi = ctx.getPackageManager().getPackageInfo(ctx.getPackageName(), 0);
            if (pi.versionName != null) {
                nativeVersionName = pi.versionName;
            }
            nativeVersionCode = Build.VERSION.SDK_INT >= 28 ? pi.getLongVersionCode() : pi.versionCode;
        } catch (Exception ignored) {
            // Fall back to defaults
        }

        String persistedPath = capPrefs.getString(WebView.CAP_SERVER_PATH, "");
        boolean isUsingOta = persistedPath != null && !persistedPath.isEmpty() && isValidBundleDir(new File(persistedPath));
        String activeOtaVersion = isUsingOta ? otaPrefs.getString(KEY_ACTIVE_VERSION, "") : "";
        String pendingVersion = otaPrefs.getString(KEY_PENDING_VERSION, "");

        JSObject ret = new JSObject();
        ret.put("nativeVersionName", nativeVersionName);
        ret.put("nativeVersionCode", nativeVersionCode);
        ret.put("activeOtaVersion", activeOtaVersion);
        ret.put("pendingVersion", pendingVersion);
        ret.put("isUsingOta", isUsingOta);
        ret.put("serverBasePath", bridge != null ? bridge.getServerBasePath() : "");
        call.resolve(ret);
    }

    @PluginMethod
    public void downloadAndApply(PluginCall call) {
        String urlStr = call.getString("url", "");
        String version = call.getString("version", "");
        String expectedSha256 = call.getString("sha256", "");
        boolean applyImmediately = Boolean.TRUE.equals(call.getBoolean("applyImmediately", false));

        if (!isAllowedUrl(urlStr)) {
            call.reject("URL de actualización no permitida.");
            return;
        }
        String safeVersion = sanitizeVersion(version);
        if (safeVersion.isEmpty()) {
            call.reject("Versión OTA inválida.");
            return;
        }
        if (expectedSha256 == null || !expectedSha256.trim().matches("^[a-fA-F0-9]{64}$")) {
            call.reject("Hash SHA-256 inválido.");
            return;
        }
        final String targetHash = expectedSha256.trim().toLowerCase(Locale.ROOT);

        executor.execute(() -> {
            File tmpZip = null;
            File stagingDir = null;
            try {
                Context ctx = getContext();
                File otaRoot = new File(ctx.getFilesDir(), "ota");
                File tmpDir = new File(ctx.getFilesDir(), "ota_tmp");
                if (!otaRoot.exists() && !otaRoot.mkdirs()) {
                    throw new IOException("No se pudo crear directorio OTA.");
                }
                if (!tmpDir.exists() && !tmpDir.mkdirs()) {
                    throw new IOException("No se pudo crear directorio temporal OTA.");
                }

                tmpZip = new File(tmpDir, "bundle-" + safeVersion + ".zip");
                String actualHash = downloadAndHash(urlStr, tmpZip);
                if (!actualHash.equals(targetHash)) {
                    throw new SecurityException("Verificación SHA-256 fallida.");
                }

                stagingDir = new File(tmpDir, "extract-" + safeVersion + "-" + System.currentTimeMillis());
                extractZipSafely(tmpZip, stagingDir);

                if (!isValidBundleDir(stagingDir)) {
                    throw new IOException("Paquete OTA incompleto (faltan archivos principales).");
                }

                File finalDir = new File(otaRoot, "v_" + safeVersion);
                if (finalDir.exists()) {
                    deleteRecursively(finalDir);
                }
                if (!stagingDir.renameTo(finalDir)) {
                    throw new IOException("No se pudo activar el directorio OTA.");
                }
                stagingDir = null;

                // Persist in Capacitor's native serverBasePath so next launch loads updated bundle automatically
                SharedPreferences capPrefs = ctx.getSharedPreferences(WebView.WEBVIEW_PREFS_NAME, Activity.MODE_PRIVATE);
                capPrefs.edit().putString(WebView.CAP_SERVER_PATH, finalDir.getAbsolutePath()).apply();

                SharedPreferences otaPrefs = ctx.getSharedPreferences(OTA_PREFS, Activity.MODE_PRIVATE);
                otaPrefs.edit()
                    .putString(KEY_ACTIVE_VERSION, safeVersion)
                    .putString(KEY_PENDING_PATH, finalDir.getAbsolutePath())
                    .putString(KEY_PENDING_VERSION, applyImmediately ? "" : safeVersion)
                    .apply();

                cleanupOldBundles(otaRoot, finalDir.getName());

                if (applyImmediately && bridge != null) {
                    final String targetPath = finalDir.getAbsolutePath();
                    bridge.getActivity().runOnUiThread(() -> bridge.setServerBasePath(targetPath));
                }

                JSObject res = new JSObject();
                res.put("version", safeVersion);
                res.put("path", finalDir.getAbsolutePath());
                res.put("applied", applyImmediately);
                call.resolve(res);
            } catch (Exception e) {
                call.reject("Error al instalar actualización OTA: " + e.getMessage());
            } finally {
                if (tmpZip != null && tmpZip.exists()) {
                    tmpZip.delete();
                }
                if (stagingDir != null && stagingDir.exists()) {
                    deleteRecursively(stagingDir);
                }
            }
        });
    }

    @PluginMethod
    public void applyPending(PluginCall call) {
        Context ctx = getContext();
        SharedPreferences capPrefs = ctx.getSharedPreferences(WebView.WEBVIEW_PREFS_NAME, Activity.MODE_PRIVATE);
        SharedPreferences otaPrefs = ctx.getSharedPreferences(OTA_PREFS, Activity.MODE_PRIVATE);

        String path = capPrefs.getString(WebView.CAP_SERVER_PATH, "");
        if (path == null || path.isEmpty() || !isValidBundleDir(new File(path))) {
            call.reject("No hay ninguna actualización lista para aplicar.");
            return;
        }

        otaPrefs.edit().putString(KEY_PENDING_VERSION, "").apply();
        if (bridge != null) {
            bridge.getActivity().runOnUiThread(() -> bridge.setServerBasePath(path));
        }
        JSObject res = new JSObject();
        res.put("applied", true);
        call.resolve(res);
    }

    @PluginMethod
    public void resetToBuiltin(PluginCall call) {
        Context ctx = getContext();
        SharedPreferences capPrefs = ctx.getSharedPreferences(WebView.WEBVIEW_PREFS_NAME, Activity.MODE_PRIVATE);
        SharedPreferences otaPrefs = ctx.getSharedPreferences(OTA_PREFS, Activity.MODE_PRIVATE);

        capPrefs.edit().remove(WebView.CAP_SERVER_PATH).apply();
        otaPrefs.edit().clear().apply();

        if (bridge != null) {
            bridge.getActivity().runOnUiThread(() -> bridge.setServerAssetPath("public"));
        }
        JSObject res = new JSObject();
        res.put("reset", true);
        call.resolve(res);
    }

    public static boolean isValidBundleDir(File dir) {
        return dir != null
            && dir.isDirectory()
            && new File(dir, "index.html").isFile()
            && new File(dir, "index.css").isFile()
            && new File(dir, "js/app.js").isFile();
    }

    private static boolean isAllowedUrl(String url) {
        if (url == null) return false;
        String trimmed = url.trim();
        for (String prefix : ALLOWED_PREFIXES) {
            if (trimmed.startsWith(prefix)) return true;
        }
        return false;
    }

    private static String sanitizeVersion(String version) {
        if (version == null) return "";
        String clean = version.trim().replaceFirst("^[vV]", "");
        return clean.matches("^[0-9]+\\.[0-9]+\\.[0-9]+$") ? clean : "";
    }

    private static String downloadAndHash(String urlStr, File destFile) throws Exception {
        HttpURLConnection conn = null;
        try {
            URL url = new URL(urlStr);
            conn = (HttpURLConnection) url.openConnection();
            conn.setConnectTimeout(15000);
            conn.setReadTimeout(30000);
            conn.setInstanceFollowRedirects(true);
            conn.setRequestProperty("Cache-Control", "no-cache");
            int status = conn.getResponseCode();
            if (status < 200 || status >= 300) {
                throw new IOException("HTTP " + status);
            }

            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            long totalRead = 0L;
            try (InputStream in = new BufferedInputStream(conn.getInputStream());
                 FileOutputStream out = new FileOutputStream(destFile)) {
                byte[] buf = new byte[8192];
                int n;
                while ((n = in.read(buf)) != -1) {
                    totalRead += n;
                    if (totalRead > MAX_BUNDLE_BYTES) {
                        throw new IOException("Paquete OTA excede el tamaño máximo permitido.");
                    }
                    digest.update(buf, 0, n);
                    out.write(buf, 0, n);
                }
            }

            byte[] hashBytes = digest.digest();
            StringBuilder sb = new StringBuilder(hashBytes.length * 2);
            for (byte b : hashBytes) {
                sb.append(String.format(Locale.ROOT, "%02x", b));
            }
            return sb.toString();
        } finally {
            if (conn != null) {
                conn.disconnect();
            }
        }
    }

    private static void extractZipSafely(File zipFile, File destDir) throws IOException {
        if (!destDir.exists() && !destDir.mkdirs()) {
            throw new IOException("No se pudo crear directorio de extracción.");
        }
        String canonicalDest = destDir.getCanonicalPath() + File.separator;
        int entryCount = 0;
        long totalUnzipped = 0L;

        try (ZipInputStream zis = new ZipInputStream(new BufferedInputStream(new FileInputStream(zipFile)))) {
            ZipEntry entry;
            byte[] buf = new byte[8192];
            while ((entry = zis.getNextEntry()) != null) {
                entryCount++;
                if (entryCount > MAX_ZIP_ENTRIES) {
                    throw new SecurityException("Demasiados archivos en el paquete OTA.");
                }
                File outFile = new File(destDir, entry.getName());
                String canonicalOut = outFile.getCanonicalPath();
                if (!canonicalOut.startsWith(canonicalDest)) {
                    throw new SecurityException("Ruta inválida dentro del ZIP OTA.");
                }
                if (entry.isDirectory()) {
                    if (!outFile.exists() && !outFile.mkdirs()) {
                        throw new IOException("No se pudo crear carpeta: " + entry.getName());
                    }
                } else {
                    File parent = outFile.getParentFile();
                    if (parent != null && !parent.exists() && !parent.mkdirs()) {
                        throw new IOException("No se pudo crear carpeta padre.");
                    }
                    try (FileOutputStream fos = new FileOutputStream(outFile)) {
                        int len;
                        while ((len = zis.read(buf)) != -1) {
                            totalUnzipped += len;
                            if (totalUnzipped > MAX_BUNDLE_BYTES) {
                                throw new IOException("Contenido descomprimido excede el límite permitido.");
                            }
                            fos.write(buf, 0, len);
                        }
                    }
                }
                zis.closeEntry();
            }
        }
    }

    private static void cleanupOldBundles(File otaRoot, String keepName) {
        File[] children = otaRoot.listFiles();
        if (children == null) return;
        for (File f : children) {
            if (!f.getName().equals(keepName)) {
                deleteRecursively(f);
            }
        }
    }

    private static void deleteRecursively(File target) {
        if (target == null || !target.exists()) return;
        if (target.isDirectory()) {
            File[] children = target.listFiles();
            if (children != null) {
                for (File child : children) {
                    deleteRecursively(child);
                }
            }
        }
        target.delete();
    }
}
