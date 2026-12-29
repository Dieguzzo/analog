package it.dieguzzo.analog;

import android.Manifest;
import android.app.Activity;
import android.app.AlertDialog;
import android.content.ActivityNotFoundException;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.graphics.Color;
import android.location.Location;
import android.location.LocationManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.provider.Settings;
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

/**
 * Analog launcher: a Home screen that shows the Analog room (the same web prototype, bundled in assets)
 * and opens the real apps after the friction of the room's computer.
 * The page is served from https://appassets.androidplatform.net so it is a secure context:
 * microphone, motion sensors and battery work like in Chrome.
 */
public class MainActivity extends Activity {
    private WebView web;
    private static final String URL = "https://appassets.androidplatform.net/assets/index.html";

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS);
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
                runOnUiThread(() -> request.grant(request.getResources()));
            }
        });
        web.addJavascriptInterface(new Bridge(), "AnalogAndroid");

        List<String> ask = new ArrayList<>();
        if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) ask.add(Manifest.permission.RECORD_AUDIO);
        if (checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION) != PackageManager.PERMISSION_GRANTED) ask.add(Manifest.permission.ACCESS_COARSE_LOCATION);
        if (!ask.isEmpty()) requestPermissions(ask.toArray(new String[0]), 1);

        web.loadUrl(URL);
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

    private Intent category(String cat) {
        return Intent.makeMainSelectorActivity(Intent.ACTION_MAIN, cat);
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
                case "MESSAGGI": return start(category(Intent.CATEGORY_APP_MESSAGING));
                case "MAPPE": return start(category(Intent.CATEGORY_APP_MAPS));
                case "FOTO": return start(category(Intent.CATEGORY_APP_GALLERY));
                case "MAIL": return start(category(Intent.CATEGORY_APP_EMAIL));
                case "TELEFONO": return start(new Intent(Intent.ACTION_DIAL));
                case "MUSICA": return start(category(Intent.CATEGORY_APP_MUSIC));
                case "BROWSER": return start(category(Intent.CATEGORY_APP_BROWSER));
                case "IMPOSTAZIONI": return start(new Intent(Settings.ACTION_SETTINGS));
                default: return false; // the weather stays in the room: look out of the window
            }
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
                names[apps.size()] = "Cambia schermata Home";
                new AlertDialog.Builder(MainActivity.this, android.R.style.Theme_DeviceDefault_Dialog_Alert)
                        .setTitle("Tutte le app")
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
                return l == null ? "" : l.getLatitude() + "," + l.getLongitude();
            } catch (Exception e) {
                return "";
            }
        }

        @JavascriptInterface
        public void homeSettings() {
            start(new Intent(Settings.ACTION_HOME_SETTINGS));
        }
    }
}
