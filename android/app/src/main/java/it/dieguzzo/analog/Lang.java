package it.dieguzzo.analog;

import android.content.Context;

import java.util.Locale;

/** The two languages of Analog for the few words Android writes by itself: the one chosen in Settings, or the one of the phone. */
final class Lang {
    private Lang() { }

    /** Called by the page when it starts, so notifications and dialogs speak the same language as the room. */
    static void set(Context c, String lang) {
        c.getSharedPreferences("lang", Context.MODE_PRIVATE).edit().putString("lang", "it".equals(lang) ? "it" : "en").apply();
    }

    static String t(Context c, String it, String en) {
        String l = c.getSharedPreferences("lang", Context.MODE_PRIVATE).getString("lang", Locale.getDefault().getLanguage());
        return "it".equals(l) ? it : en;
    }
}
