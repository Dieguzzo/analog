package it.dieguzzo.analog;

import android.app.ActivityOptions;
import android.app.Notification;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageManager;
import android.os.Build;
import android.os.Bundle;
import android.service.notification.NotificationListenerService;
import android.service.notification.StatusBarNotification;

import org.json.JSONArray;
import org.json.JSONObject;

import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;

/**
 * Reads the phone's notifications (once the user allows it in Android settings) so the room can show them
 * as letters in the letterbox, and can knock at the door while a call is ringing.
 */
public class NotifService extends NotificationListenerService {
    static NotifService live;

    @Override public void onListenerConnected() { live = this; MainActivity.notifsChanged(); }
    @Override public void onListenerDisconnected() { live = null; }

    @Override
    public void onNotificationPosted(StatusBarNotification sbn) {
        Notification n = sbn.getNotification();
        if (Notification.CATEGORY_CALL.equals(n.category) && (n.flags & Notification.FLAG_ONGOING_EVENT) != 0) {
            CharSequence who = n.extras.getCharSequence(Notification.EXTRA_TITLE);
            MainActivity.ringing(who == null ? "" : who.toString());
        }
        MainActivity.notifsChanged();
    }

    @Override public void onNotificationRemoved(StatusBarNotification sbn) { MainActivity.notifsChanged(); }

    /** Letters to show: clearable notifications of other apps, newest first, no group summaries. */
    static String list(PackageManager pm, String self) {
        JSONArray a = new JSONArray();
        NotifService s = live;
        if (s == null) return a.toString();
        try {
            StatusBarNotification[] all = s.getActiveNotifications();
            java.util.Arrays.sort(all, (x, y) -> Long.compare(y.getPostTime(), x.getPostTime()));
            SimpleDateFormat hm = new SimpleDateFormat("HH:mm", Locale.ITALY);
            for (StatusBarNotification sbn : all) {
                if (sbn.getPackageName().equals(self) || !sbn.isClearable()) continue;
                Notification n = sbn.getNotification();
                if ((n.flags & Notification.FLAG_GROUP_SUMMARY) != 0) continue;
                Bundle e = n.extras;
                CharSequence title = e.getCharSequence(Notification.EXTRA_TITLE);
                CharSequence text = e.getCharSequence(Notification.EXTRA_BIG_TEXT);
                if (text == null) text = e.getCharSequence(Notification.EXTRA_TEXT);
                if (title == null && text == null) continue;
                String app = sbn.getPackageName();
                try {
                    ApplicationInfo ai = pm.getApplicationInfo(app, 0);
                    app = pm.getApplicationLabel(ai).toString();
                } catch (Exception ignored) { }
                JSONObject o = new JSONObject();
                o.put("key", sbn.getKey());
                o.put("app", app);
                o.put("title", title == null ? "" : title.toString());
                o.put("text", text == null ? "" : text.toString());
                o.put("time", hm.format(new Date(sbn.getPostTime())));
                a.put(o);
            }
        } catch (Exception ignored) { }
        return a.toString();
    }

    /**
     * Opens what the notification points to, like tapping it in the shade, then clears it.
     * If it points to nothing, or Android refuses, it opens the app that wrote it. False when nothing opened.
     */
    static boolean open(Context c, String key) {
        NotifService s = live;
        if (s == null) return false;
        try {
            for (StatusBarNotification sbn : s.getActiveNotifications()) {
                if (!sbn.getKey().equals(key)) continue;
                boolean ok = send(c, sbn.getNotification().contentIntent) || launch(c, sbn.getPackageName());
                if (ok && sbn.isClearable()) s.cancelNotification(key);
                return ok;
            }
        } catch (Exception ignored) { }
        return false;
    }

    private static boolean send(Context c, PendingIntent pi) {
        if (pi == null) return false;
        try {
            Bundle opt = null;
            // from Android 14 who sends the intent has to say that it may open a screen, or nothing happens
            if (Build.VERSION.SDK_INT >= 34)
                opt = ActivityOptions.makeBasic()
                        .setPendingIntentBackgroundActivityStartMode(ActivityOptions.MODE_BACKGROUND_ACTIVITY_START_ALLOWED).toBundle();
            pi.send(c, 0, null, null, null, null, opt);
            return true;
        } catch (PendingIntent.CanceledException e) {
            return false;
        }
    }

    private static boolean launch(Context c, String pkg) {
        Intent i = c.getPackageManager().getLaunchIntentForPackage(pkg);
        if (i == null) return false;
        c.startActivity(i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
        return true;
    }
}
