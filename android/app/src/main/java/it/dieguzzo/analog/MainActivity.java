package it.dieguzzo.analog;

import android.Manifest;
import android.app.Activity;
import android.app.AlertDialog;
import android.content.ActivityNotFoundException;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.database.Cursor;
import android.graphics.Color;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.location.Location;
import android.location.LocationManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.provider.AlarmClock;
import android.provider.MediaStore;
import android.provider.Settings;
import androidx.core.content.FileProvider;
import org.json.JSONObject;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import androidx.webkit.WebViewAssetLoader;

import org.json.JSONArray;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Locale;

/**
 * Analog launcher: a Home screen that shows the Analog room (the same web prototype, bundled in assets)
 * and opens the real apps after the friction of the room's computer.
 * The page is served from https://appassets.androidplatform.net so it is a secure context:
 * microphone, motion sensors and battery work like in Chrome.
 */
public class MainActivity extends Activity {
    private WebView web;
    private static MainActivity current;
    private Music music;
    private final Cover cover = new Cover();
    private PermissionRequest micAsk;

    /** Called by the notification service: the page reloads its letters. */
    static void notifsChanged() {
        MainActivity a = current;
        if (a != null && a.web != null) a.runOnUiThread(() -> a.web.evaluateJavascript("window.analogNotifsChanged&&window.analogNotifsChanged()", null));
    }

    /** A call is ringing: someone knocks at the door. */
    static void ringing(String who) {
        MainActivity a = current;
        if (a != null && a.web != null) a.runOnUiThread(() -> a.web.evaluateJavascript("window.analogCall&&window.analogCall(" + JSONObject.quote(who) + ")", null));
    }
    private static final String URL = "https://appassets.androidplatform.net/assets/index.html";

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS);
        // draw under the camera hole too: the room reaches the very top of the screen
        if (Build.VERSION.SDK_INT >= 28) {
            WindowManager.LayoutParams lp = getWindow().getAttributes();
            lp.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(lp);
        }
        getWindow().setStatusBarColor(Color.BLACK);
        getWindow().setNavigationBarColor(Color.BLACK);

        web = new WebView(this);
        web.setBackgroundColor(Color.BLACK);
        setContentView(web);
        immersive();

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setTextZoom(100);

        final WebViewAssetLoader loader = new WebViewAssetLoader.Builder()
                .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this))
                .build();
        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                return loader.shouldInterceptRequest(request.getUrl());
            }
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return !request.getUrl().getHost().equals("appassets.androidplatform.net");
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onPermissionRequest(final PermissionRequest request) {
                runOnUiThread(() -> {
                    if (granted(Manifest.permission.RECORD_AUDIO)) { request.grant(request.getResources()); return; }
                    // the page asks the first time you open a dusty CD: only then Android asks you
                    micAsk = request;
                    requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, 5);
                });
            }
            @Override
            public void onPermissionRequestCanceled(PermissionRequest request) { if (micAsk == request) micAsk = null; }
        });
        web.addJavascriptInterface(new Bridge(), "AnalogAndroid");

        List<String> ask = new ArrayList<>();
        if (checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION) != PackageManager.PERMISSION_GRANTED) ask.add(Manifest.permission.ACCESS_COARSE_LOCATION);
        String audio = Build.VERSION.SDK_INT >= 33 ? "android.permission.READ_MEDIA_AUDIO" : Manifest.permission.READ_EXTERNAL_STORAGE;
        if (checkSelfPermission(audio) != PackageManager.PERMISSION_GRANTED) ask.add(audio);
        if (!ask.isEmpty()) requestPermissions(ask.toArray(new String[0]), 1);

        current = this;
        music = new Music(this);
        web.loadUrl(URL);
    }

    @Override
    public void onRequestPermissionsResult(int code, String[] perms, int[] res) {
        super.onRequestPermissionsResult(code, perms, res);
        if (code == 5) {
            PermissionRequest r = micAsk;
            micAsk = null;
            if (r == null) return;
            if (granted(Manifest.permission.RECORD_AUDIO)) r.grant(r.getResources()); else r.deny();
            return;
        }
        if (code == 3) { js("window.analogMediaChanged&&analogMediaChanged()"); return; }
        if (web != null) web.evaluateJavascript("window.analogAlbumsChanged&&analogAlbumsChanged()", null);
    }

    @Override
    protected void onDestroy() {
        if (current == this) current = null;
        if (music != null) music.stop();
        super.onDestroy();
    }

    private void immersive() {
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            WindowInsetsController c = getWindow().getInsetsController();
            if (c != null) {
                c.hide(WindowInsets.Type.statusBars() | WindowInsets.Type.navigationBars());
                c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            }
        } else {
            getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                    | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                    | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE);
        }
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) immersive();
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (web != null) {
            web.onResume();
            web.resumeTimers();
        }
    }

    @Override
    protected void onPause() {
        cover.stop();
        // a launcher should not keep drawing and playing in the background
        if (web != null) {
            web.evaluateJavascript("try{if(typeof AC!=='undefined'&&AC)AC.suspend();}catch(e){}", null);
            web.onPause();
        }
        super.onPause();
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        // Home pressed while already in Analog: go back one level, never leave
        if (web != null) web.evaluateJavascript("window.analogBack&&window.analogBack()", null);
    }

    @Override
    public void onBackPressed() {
        // the Home screen never closes: back goes up one level inside the room
        if (web != null) web.evaluateJavascript("window.analogBack&&window.analogBack()", null);
    }

    private boolean start(Intent i) {
        try {
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            startActivity(i);
            return true;
        } catch (ActivityNotFoundException | SecurityException e) {
            return false;
        }
    }

    private static final String REPO = "https://api.github.com/repos/Dieguzzo/analog/releases/";

    private static String get(String url) throws Exception {
        HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
        c.setRequestProperty("Accept", "application/vnd.github+json");
        c.setConnectTimeout(10000);
        c.setReadTimeout(15000);
        try (InputStream in = c.getInputStream()) {
            java.io.ByteArrayOutputStream b = new java.io.ByteArrayOutputStream();
            byte[] buf = new byte[8192];
            int n;
            while ((n = in.read(buf)) > 0) b.write(buf, 0, n);
            return b.toString("UTF-8");
        }
    }

    private void js(String code) { runOnUiThread(() -> { if (web != null) web.evaluateJavascript(code, null); }); }

    private void download(String url, File to) throws Exception {
        HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
        c.setInstanceFollowRedirects(true);
        c.setConnectTimeout(15000);
        c.setReadTimeout(60000);
        long total = c.getContentLengthLong(), done = 0, last = 0;
        try (InputStream in = c.getInputStream(); OutputStream out = new FileOutputStream(to)) {
            byte[] buf = new byte[65536];
            int n;
            while ((n = in.read(buf)) > 0) {
                out.write(buf, 0, n);
                done += n;
                long now = System.currentTimeMillis();
                if (total > 0 && now - last > 150) { last = now; js("window.analogUpdProgress&&analogUpdProgress(" + ((double) done / total) + ")"); }
            }
        }
    }

    /** Nightly compares its build number with the one written in the "nightly" release, stable compares version tags. */
    private JSONObject findUpdate() throws Exception {
        boolean nightly = !"stable".equals(BuildConfig.CHANNEL);
        JSONObject rel = new JSONObject(get(REPO + (nightly ? "tags/nightly" : "latest")));
        int remote;
        String version;
        if (nightly) {
            Matcher m = Pattern.compile("build (\\d+)").matcher(rel.optString("body"));
            remote = m.find() ? Integer.parseInt(m.group(1)) : 0;
            version = "build " + remote;
        } else {
            version = rel.optString("tag_name").replaceFirst("^v", "");
            String[] p = version.split("[.-]");
            remote = Integer.parseInt(p[0]) * 10000 + Integer.parseInt(p[1]) * 100 + Integer.parseInt(p[2]);
        }
        String url = "";
        JSONArray as = rel.optJSONArray("assets");
        if (as != null) for (int k = 0; k < as.length(); k++) {
            JSONObject a = as.getJSONObject(k);
            if (a.optString("name").endsWith(".apk")) { url = a.optString("browser_download_url"); break; }
        }
        JSONObject r = new JSONObject();
        r.put("available", remote > BuildConfig.VERSION_CODE && !url.isEmpty());
        r.put("version", version);
        r.put("url", url);
        r.put("current", BuildConfig.VERSION_CODE);
        return r;
    }

    private Intent category(String cat) {
        return Intent.makeMainSelectorActivity(Intent.ACTION_MAIN, cat);
    }

    /** Opens the default app of a category. Some galleries (Samsung) are not marked as a default, so Android
     *  does not find them by itself: then the first app that declares the category is opened by name. */
    private boolean openCategory(String cat) {
        if (start(category(cat))) return true;
        for (ResolveInfo r : getPackageManager().queryIntentActivities(new Intent(Intent.ACTION_MAIN).addCategory(cat), 0)) {
            Intent i = new Intent(Intent.ACTION_MAIN).setClassName(r.activityInfo.packageName, r.activityInfo.name);
            if (start(i)) return true;
        }
        return false;
    }

    private boolean granted(String permission) {
        return checkSelfPermission(permission) == PackageManager.PERMISSION_GRANTED;
    }

    /** True only when every photo and video can be counted, not just a few chosen ones. */
    private boolean canCountMedia() {
        if (Build.VERSION.SDK_INT >= 33) return granted("android.permission.READ_MEDIA_IMAGES") && granted("android.permission.READ_MEDIA_VIDEO");
        return granted(Manifest.permission.READ_EXTERNAL_STORAGE);
    }

    private int countMedia(Uri uri) {
        try (Cursor c = getContentResolver().query(uri, new String[]{MediaStore.MediaColumns._ID}, null, null, null)) {
            return c == null ? 0 : c.getCount();
        } catch (Exception e) {
            return 0;
        }
    }

    /**
     * A hand over the phone, to stop the alarm. The proximity sensor says it; some phones only have a simulated one,
     * so a sudden dark on the light sensor counts too. The hand has to arrive: a phone already covered (in a pocket,
     * face down) does not stop anything. Both sensors are off when the alarm is not ringing.
     */
    private class Cover implements SensorEventListener {
        private boolean on, far;
        private float light;

        void start() {
            if (on) return;
            SensorManager m = (SensorManager) getSystemService(Context.SENSOR_SERVICE);
            if (m == null) return;
            far = false;
            light = 0;
            Sensor p = m.getDefaultSensor(Sensor.TYPE_PROXIMITY), l = m.getDefaultSensor(Sensor.TYPE_LIGHT);
            if (p != null) on = m.registerListener(this, p, SensorManager.SENSOR_DELAY_UI);
            if (l != null) on |= m.registerListener(this, l, SensorManager.SENSOR_DELAY_UI);
        }

        void stop() {
            if (!on) return;
            on = false;
            SensorManager m = (SensorManager) getSystemService(Context.SENSOR_SERVICE);
            if (m != null) m.unregisterListener(this);
        }

        @Override
        public void onSensorChanged(SensorEvent e) {
            if (!on) return;
            float v = e.values[0];
            boolean covered = false;
            if (e.sensor.getType() == Sensor.TYPE_PROXIMITY) {
                boolean near = v < Math.min(5f, e.sensor.getMaximumRange());
                covered = near && far;
                if (!near) far = true;
            } else {
                covered = light > 12 && v < light * 0.15f;
                light = Math.max(v, light * 0.98f);
            }
            if (covered) {
                stop();
                js("window.analogCovered&&analogCovered()");
            }
        }

        @Override
        public void onAccuracyChanged(Sensor s, int accuracy) { }
    }

    /** What the page can ask the phone. */
    public class Bridge {
        @JavascriptInterface
        public void vibrate(String json) {
            try {
                Vibrator v = (Vibrator) getSystemService(Context.VIBRATOR_SERVICE);
                if (v == null) return;
                json = json.trim();
                if (json.startsWith("[")) {
                    JSONArray a = new JSONArray(json);
                    long[] p = new long[a.length() + 1];
                    p[0] = 0;
                    for (int k = 0; k < a.length(); k++) p[k + 1] = a.getLong(k);
                    v.vibrate(VibrationEffect.createWaveform(p, -1));
                } else {
                    long ms = (long) Double.parseDouble(json);
                    if (ms > 0) v.vibrate(VibrationEffect.createOneShot(ms, VibrationEffect.DEFAULT_AMPLITUDE));
                }
            } catch (Exception ignored) { }
        }

        /** Opens the real app behind one of the computer's programs. */
        @JavascriptInterface
        public boolean openRole(String name) {
            switch (name) {
                case "MESSAGGI": return openCategory(Intent.CATEGORY_APP_MESSAGING);
                case "MAPPE": return openCategory(Intent.CATEGORY_APP_MAPS);
                case "FOTO": return openCategory(Intent.CATEGORY_APP_GALLERY)
                        || start(new Intent(Intent.ACTION_VIEW).setType("image/*"));
                case "MAIL": return openCategory(Intent.CATEGORY_APP_EMAIL);
                case "TELEFONO": return start(new Intent(Intent.ACTION_DIAL));
                case "MUSICA": return start(category(Intent.CATEGORY_APP_MUSIC));
                case "BROWSER": return start(category(Intent.CATEGORY_APP_BROWSER));
                case "IMPOSTAZIONI": return start(new Intent(Settings.ACTION_SETTINGS));
                default: return false; // the weather stays in the room: look out of the window
            }
        }

        /** How many photos and videos there are: {p: allowed, f: photos, v: videos}. Only the two numbers, and they stay on the phone. */
        @JavascriptInterface
        public String mediaCount() {
            boolean p = canCountMedia();
            int f = p ? countMedia(MediaStore.Images.Media.EXTERNAL_CONTENT_URI) : 0;
            int v = p ? countMedia(MediaStore.Video.Media.EXTERNAL_CONTENT_URI) : 0;
            return "{\"p\":" + p + ",\"f\":" + f + ",\"v\":" + v + "}";
        }

        /** Asked the first time you open the photos, never at the start. */
        @JavascriptInterface
        public void askMedia() {
            runOnUiThread(() -> requestPermissions(Build.VERSION.SDK_INT >= 33
                    ? new String[]{"android.permission.READ_MEDIA_IMAGES", "android.permission.READ_MEDIA_VIDEO"}
                    : new String[]{Manifest.permission.READ_EXTERNAL_STORAGE}, 3));
        }

        /** The exit door: every installed app, in a plain list. */
        @JavascriptInterface
        public void allApps() {
            runOnUiThread(() -> {
                final PackageManager pm = getPackageManager();
                Intent main = new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER);
                List<ResolveInfo> list = pm.queryIntentActivities(main, 0);
                final List<ResolveInfo> apps = new ArrayList<>();
                for (ResolveInfo r : list) if (!r.activityInfo.packageName.equals(getPackageName())) apps.add(r);
                Collections.sort(apps, (a, b) -> a.loadLabel(pm).toString().compareToIgnoreCase(b.loadLabel(pm).toString()));
                String[] names = new String[apps.size() + 1];
                for (int k = 0; k < apps.size(); k++) names[k] = apps.get(k).loadLabel(pm).toString();
                names[apps.size()] = Lang.t(MainActivity.this, "Cambia schermata Home", "Change Home screen");
                new AlertDialog.Builder(MainActivity.this, android.R.style.Theme_DeviceDefault_Dialog_Alert)
                        .setTitle(Lang.t(MainActivity.this, "Tutte le app", "All apps"))
                        .setItems(names, (d, which) -> {
                            if (which == apps.size()) { start(new Intent(Settings.ACTION_HOME_SETTINGS)); return; }
                            ResolveInfo r = apps.get(which);
                            Intent i = new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER)
                                    .setClassName(r.activityInfo.packageName, r.activityInfo.name);
                            start(i);
                        })
                        .show();
            });
        }

        /** Rough position for the real weather, from the last known network location. */
        @JavascriptInterface
        public String lastLocation() {
            try {
                if (checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION) != PackageManager.PERMISSION_GRANTED) return "";
                LocationManager lm = (LocationManager) getSystemService(Context.LOCATION_SERVICE);
                Location l = lm.getLastKnownLocation(LocationManager.NETWORK_PROVIDER);
                if (l == null) l = lm.getLastKnownLocation(LocationManager.PASSIVE_PROVIDER);
                if (l == null) return "";
                String city = "";
                try {
                    List<android.location.Address> ad = new android.location.Geocoder(MainActivity.this, Locale.ITALY).getFromLocation(l.getLatitude(), l.getLongitude(), 1);
                    if (ad != null && !ad.isEmpty() && ad.get(0).getLocality() != null) city = ad.get(0).getLocality().replace(",", " ");
                } catch (Exception ignored) { }
                return l.getLatitude() + "," + l.getLongitude() + "," + city;
            } catch (Exception e) {
                return "";
            }
        }

        /** Every app you can open, for the search in the Start menu: [{l: label, p: package, c: class}] sorted by name. */
        @JavascriptInterface
        public String apps() {
            try {
                PackageManager pm = getPackageManager();
                Intent main = new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER);
                List<ResolveInfo> list = pm.queryIntentActivities(main, 0);
                List<JSONObject> out = new ArrayList<>();
                for (ResolveInfo r : list) {
                    if (r.activityInfo.packageName.equals(getPackageName())) continue;
                    JSONObject o = new JSONObject();
                    o.put("l", r.loadLabel(pm).toString());
                    o.put("p", r.activityInfo.packageName);
                    o.put("c", r.activityInfo.name);
                    out.add(o);
                }
                Collections.sort(out, (a, b) -> a.optString("l").compareToIgnoreCase(b.optString("l")));
                JSONArray a = new JSONArray();
                for (JSONObject o : out) a.put(o);
                return a.toString();
            } catch (Exception e) {
                return "[]";
            }
        }

        @JavascriptInterface
        public boolean launch(String pkg, String cls) {
            Intent i = new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER).setClassName(pkg, cls);
            return start(i);
        }

        @JavascriptInterface
        public void settings() { start(new Intent(Settings.ACTION_SETTINGS)); }

        /** Pulls down the notification shade, like swiping from the top. */
        @JavascriptInterface
        public void notifications() {
            try {
                Object sb = getSystemService("statusbar");
                Class.forName("android.app.StatusBarManager").getMethod("expandNotificationsPanel").invoke(sb);
            } catch (Exception e) {
                start(new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, getPackageName()));
            }
        }

        @JavascriptInterface
        public boolean calendar() { return start(category(Intent.CATEGORY_APP_CALENDAR)); }

        /** The Braun clock sets the real alarm of the phone, so it rings even when Analog is closed. */
        @JavascriptInterface
        public void setAlarm(int hour, int minutes) {
            Intent i = new Intent(AlarmClock.ACTION_SET_ALARM)
                    .putExtra(AlarmClock.EXTRA_HOUR, hour).putExtra(AlarmClock.EXTRA_MINUTES, minutes)
                    .putExtra(AlarmClock.EXTRA_MESSAGE, "Analog").putExtra(AlarmClock.EXTRA_SKIP_UI, true);
            start(i);
        }

        /** While the alarm rings the page wants to know if a hand covers the phone (window.analogCovered). */
        @JavascriptInterface
        public void watchCover(boolean on) { runOnUiThread(() -> { if (on) cover.start(); else cover.stop(); }); }

        /** The language of the room, for the words written by Android. */
        @JavascriptInterface
        public void setLang(String lang) { Lang.set(MainActivity.this, lang); }

        /** The hourglass has its own timer: one at a time, replaced when you turn it again, rings with the screen off. */
        @JavascriptInterface
        public void setTimer(int seconds) {
            if (seconds < 1) return;
            Hourglass.schedule(MainActivity.this, seconds);
            if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission("android.permission.POST_NOTIFICATIONS") != PackageManager.PERMISSION_GRANTED)
                runOnUiThread(() -> requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, 77));
        }

        @JavascriptInterface
        public void cancelTimer() { Hourglass.cancel(MainActivity.this); }

        @JavascriptInterface
        public void dismissAlarm() {
            Intent i = new Intent(AlarmClock.ACTION_DISMISS_ALARM)
                    .putExtra(AlarmClock.EXTRA_ALARM_SEARCH_MODE, AlarmClock.ALARM_SEARCH_MODE_LABEL)
                    .putExtra(AlarmClock.EXTRA_MESSAGE, "Analog");
            start(i);
        }

        /** Height in physical pixels of the camera hole area at the top, so the page can keep its controls below it. */
        @JavascriptInterface
        public int safeTop() {
            try {
                if (Build.VERSION.SDK_INT >= 28) {
                    WindowInsets wi = getWindow().getDecorView().getRootWindowInsets();
                    if (wi != null && wi.getDisplayCutout() != null) return wi.getDisplayCutout().getSafeInsetTop();
                }
            } catch (Exception ignored) { }
            return 0;
        }

        // ---------- music from the phone ----------
        @JavascriptInterface
        public boolean hasMusic() {
            String audio = Build.VERSION.SDK_INT >= 33 ? "android.permission.READ_MEDIA_AUDIO" : Manifest.permission.READ_EXTERNAL_STORAGE;
            return checkSelfPermission(audio) == PackageManager.PERMISSION_GRANTED;
        }
        @JavascriptInterface
        public void askMusic() {
            String audio = Build.VERSION.SDK_INT >= 33 ? "android.permission.READ_MEDIA_AUDIO" : Manifest.permission.READ_EXTERNAL_STORAGE;
            runOnUiThread(() -> requestPermissions(new String[]{audio}, 2));
        }
        @JavascriptInterface
        public String myAlbums() { return music.myAlbums(); }
        /** The full cover of an album, answered later with analogCover(id, dataUrl). */
        @JavascriptInterface
        public void cover(String id) {
            new Thread(() -> {
                String src = music.cover(Long.parseLong(id));
                if (!src.isEmpty()) js("window.analogCover&&analogCover('" + Long.parseLong(id) + "','" + src + "')");
            }).start();
        }
        @JavascriptInterface
        public void pickAlbums() { music.pick(() -> js("window.analogAlbumsChanged&&analogAlbumsChanged()")); }
        @JavascriptInterface
        public void mPlay(String track, int posMs) { music.play(Long.parseLong(track), posMs, () -> js("window.analogTrackEnd&&analogTrackEnd()")); }
        @JavascriptInterface
        public void mPause() { music.pause(); }

        @JavascriptInterface
        public void mVolume(float v) { music.volume(v); }
        @JavascriptInterface
        public void mResume() { music.resume(); }
        @JavascriptInterface
        public void mStop() { music.stop(); }
        @JavascriptInterface
        public void mSeek(int ms) { music.seek(ms); }
        @JavascriptInterface
        public int mPos() { return music.pos(); }
        @JavascriptInterface
        public boolean mPlaying() { return music.playing(); }

        @JavascriptInterface
        public String version() {
            return "stable".equals(BuildConfig.CHANNEL) ? "Versione " + BuildConfig.VERSION_NAME : "Nightly " + BuildConfig.VERSION_CODE;
        }

        @JavascriptInterface
        public boolean hasNotifAccess() {
            return androidx.core.app.NotificationManagerCompat.getEnabledListenerPackages(MainActivity.this).contains(getPackageName());
        }

        @JavascriptInterface
        public void openNotifAccess() {
            Intent i;
            if (Build.VERSION.SDK_INT >= 30) {
                i = new Intent(Settings.ACTION_NOTIFICATION_LISTENER_DETAIL_SETTINGS)
                        .putExtra(Settings.EXTRA_NOTIFICATION_LISTENER_COMPONENT_NAME, new android.content.ComponentName(MainActivity.this, NotifService.class).flattenToString());
                if (start(i)) return;
            }
            start(new Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS));
        }

        @JavascriptInterface
        public String notifs() { return NotifService.list(getPackageManager(), getPackageName()); }

        @JavascriptInterface
        public boolean openNotif(String key) { return NotifService.open(MainActivity.this, key); }

        /** Looks on GitHub for a newer build of the same channel and tells the page (window.analogUpdate). */
        @JavascriptInterface
        public void checkUpdate() {
            new Thread(() -> {
                try {
                    JSONObject r = findUpdate();
                    String js = "window.analogUpdate&&window.analogUpdate(" + JSONObject.quote(r.toString()) + ")";
                    runOnUiThread(() -> web.evaluateJavascript(js, null));
                } catch (Exception ignored) { }
            }).start();
        }

        /** Downloads the newer APK and opens the Android installer on it. */
        @JavascriptInterface
        public void installUpdate() {
            new Thread(() -> {
                try {
                    JSONObject r = findUpdate();
                    if (!r.optBoolean("available")) return;
                    File dir = new File(getCacheDir(), "updates");
                    dir.mkdirs();
                    File apk = new File(dir, "Analog-update.apk");
                    download(r.getString("url"), apk);
                    js("window.analogUpdState&&analogUpdState('install')");
                    runOnUiThread(() -> {
                        // the first time Android asks to allow installs from Analog, then it installs over this version
                        Uri u = FileProvider.getUriForFile(MainActivity.this, getPackageName() + ".files", apk);
                        Intent i = new Intent(Intent.ACTION_VIEW).setDataAndType(u, "application/vnd.android.package-archive")
                                .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                        start(i);
                    });
                } catch (Exception e) {
                    js("window.analogUpdState&&analogUpdState('error')");
                }
            }).start();
        }

        @JavascriptInterface
        public void homeSettings() {
            start(new Intent(Settings.ACTION_HOME_SETTINGS));
        }
    }
}
