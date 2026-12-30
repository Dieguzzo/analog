package it.dieguzzo.analog;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.ContentResolver;
import android.content.ContentUris;
import android.content.SharedPreferences;
import android.database.Cursor;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.media.AudioAttributes;
import android.media.MediaMetadataRetriever;
import android.media.MediaPlayer;
import android.net.Uri;
import android.os.Build;
import android.provider.MediaStore;
import android.util.Base64;
import android.util.Size;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

/**
 * The music on the phone, read from Android's media library. Each album is a CD; you choose up to twelve for the drawer.
 * Playback is a plain MediaPlayer, so the music goes on while you use other apps.
 */
class Music {
    static final int MAX = 12;
    private static final int COVER = 1200;
    private final Activity a;
    private MediaPlayer mp;
    private Runnable onEnd;

    Music(Activity a) { this.a = a; }

    /** Every album on the phone: [{id, album, artist, year, n}] */
    List<JSONObject> allAlbums() {
        List<JSONObject> out = new ArrayList<>();
        String[] cols = {MediaStore.Audio.Albums._ID, MediaStore.Audio.Albums.ALBUM, MediaStore.Audio.Albums.ARTIST,
                MediaStore.Audio.Albums.NUMBER_OF_SONGS, MediaStore.Audio.Albums.FIRST_YEAR};
        try (Cursor c = a.getContentResolver().query(MediaStore.Audio.Albums.EXTERNAL_CONTENT_URI, cols, null, null,
                MediaStore.Audio.Albums.ALBUM + " COLLATE NOCASE ASC")) {
            if (c == null) return out;
            while (c.moveToNext()) {
                JSONObject o = new JSONObject();
                o.put("id", c.getLong(0));
                o.put("key", String.valueOf(c.getLong(0))); // up to 63 bits, JavaScript would round the number
                o.put("album", c.getString(1) == null ? "" : c.getString(1));
                o.put("artist", c.getString(2) == null ? "" : c.getString(2));
                o.put("n", c.getInt(3));
                o.put("year", c.isNull(4) ? 0 : c.getInt(4));
                out.add(o);
            }
        } catch (Exception ignored) { }
        return out;
    }

    private SharedPreferences prefs() { return a.getSharedPreferences("analog", Activity.MODE_PRIVATE); }

    Set<String> chosen() { return new HashSet<>(prefs().getStringSet("cd", new HashSet<>())); }

    /** The albums in the drawer, with tracks and a small cover; the first six if you have not chosen yet. */
    String myAlbums() {
        JSONArray arr = new JSONArray();
        try {
            List<JSONObject> all = allAlbums();
            Set<String> ch = chosen();
            for (JSONObject o : all) {
                if (!ch.isEmpty() && !ch.contains(String.valueOf(o.getLong("id")))) continue;
                if (ch.isEmpty() && arr.length() >= 6) break;
                o.put("tracks", tracks(o.getLong("id")));
                o.put("art", art(o.getLong("id")));
                arr.put(o);
                if (arr.length() >= MAX) break;
            }
        } catch (Exception ignored) { }
        return arr.toString();
    }

    JSONArray tracks(long album) {
        JSONArray t = new JSONArray();
        String[] cols = {MediaStore.Audio.Media._ID, MediaStore.Audio.Media.TITLE, MediaStore.Audio.Media.DURATION, MediaStore.Audio.Media.TRACK};
        try (Cursor c = a.getContentResolver().query(MediaStore.Audio.Media.EXTERNAL_CONTENT_URI, cols,
                MediaStore.Audio.Media.ALBUM_ID + "=? AND " + MediaStore.Audio.Media.IS_MUSIC + "!=0", new String[]{String.valueOf(album)},
                MediaStore.Audio.Media.TRACK + " ASC")) {
            if (c == null) return t;
            while (c.moveToNext()) {
                JSONObject o = new JSONObject();
                o.put("id", c.getLong(0));
                o.put("title", c.getString(1) == null ? "" : c.getString(1));
                o.put("ms", c.getLong(2));
                t.put(o);
            }
        } catch (Exception ignored) { }
        return t;
    }

    /** Cover as a small JPEG data URL, or "" if the album has none. */
    String art(long album) {
        try {
            Bitmap b = null;
            Uri u = ContentUris.withAppendedId(MediaStore.Audio.Albums.EXTERNAL_CONTENT_URI, album);
            if (Build.VERSION.SDK_INT >= 29) {
                try { b = a.getContentResolver().loadThumbnail(u, new Size(96, 96), null); } catch (Exception ignored) { }
            } else {
                try (Cursor c = a.getContentResolver().query(u, new String[]{MediaStore.Audio.Albums.ALBUM_ART}, null, null, null)) {
                    if (c != null && c.moveToFirst() && c.getString(0) != null) b = BitmapFactory.decodeFile(c.getString(0));
                }
            }
            if (b == null) return "";
            Bitmap s = Bitmap.createScaledBitmap(b, 64, 64, true);
            ByteArrayOutputStream o = new ByteArrayOutputStream();
            s.compress(Bitmap.CompressFormat.JPEG, 85, o);
            return "data:image/jpeg;base64," + Base64.encodeToString(o.toByteArray(), Base64.NO_WRAP);
        } catch (Exception e) {
            return "";
        }
    }

    /** The cover in full quality: the picture inside the first song that has one, or the biggest Android can give. Slow, never on the UI thread. */
    String cover(long album) {
        try {
            JSONArray t = tracks(album);
            Bitmap b = null;
            for (int i = 0; i < Math.min(3, t.length()) && b == null; i++) b = embedded(t.getJSONObject(i).getLong("id"));
            if (b == null && Build.VERSION.SDK_INT >= 29) {
                Uri u = ContentUris.withAppendedId(MediaStore.Audio.Albums.EXTERNAL_CONTENT_URI, album);
                b = a.getContentResolver().loadThumbnail(u, new Size(COVER, COVER), null);
            }
            if (b == null) return "";
            ByteArrayOutputStream o = new ByteArrayOutputStream();
            b.compress(Bitmap.CompressFormat.JPEG, 93, o);
            return "data:image/jpeg;base64," + Base64.encodeToString(o.toByteArray(), Base64.NO_WRAP);
        } catch (Exception e) {
            return "";
        }
    }

    /** The picture stored in a song, never smaller than the screen needs and never bigger than about twice that. */
    private Bitmap embedded(long track) {
        MediaMetadataRetriever r = new MediaMetadataRetriever();
        try {
            r.setDataSource(a, ContentUris.withAppendedId(MediaStore.Audio.Media.EXTERNAL_CONTENT_URI, track));
            byte[] p = r.getEmbeddedPicture();
            if (p == null) return null;
            BitmapFactory.Options o = new BitmapFactory.Options();
            o.inJustDecodeBounds = true;
            BitmapFactory.decodeByteArray(p, 0, p.length, o);
            o.inSampleSize = 1;
            while (Math.min(o.outWidth, o.outHeight) / (o.inSampleSize * 2) >= COVER) o.inSampleSize *= 2;
            o.inJustDecodeBounds = false;
            return BitmapFactory.decodeByteArray(p, 0, p.length, o);
        } catch (Exception e) {
            return null;
        } finally {
            try { r.release(); } catch (Exception ignored) { }
        }
    }

    /** "Burn" the CDs: a list of your albums, tick up to twelve. */
    void pick(Runnable done) {
        a.runOnUiThread(() -> {
            List<JSONObject> all = allAlbums();
            if (all.isEmpty()) {
                new AlertDialog.Builder(a, android.R.style.Theme_DeviceDefault_Dialog_Alert).setTitle(Lang.t(a, "Nessun album", "No albums"))
                        .setMessage(Lang.t(a, "Non trovo musica sul telefono. Copia i file in Musica e riprova.", "No music found on the phone. Copy your files into Music and try again.")).setPositiveButton("Ok", null).show();
                return;
            }
            String[] names = new String[all.size()];
            boolean[] on = new boolean[all.size()];
            Set<String> ch = chosen();
            for (int i = 0; i < all.size(); i++) {
                JSONObject o = all.get(i);
                names[i] = o.optString("album") + " · " + o.optString("artist");
                on[i] = ch.contains(String.valueOf(o.optLong("id")));
            }
            AlertDialog d = new AlertDialog.Builder(a, android.R.style.Theme_DeviceDefault_Dialog_Alert)
                    .setTitle(Lang.t(a, "Scegli fino a " + MAX + " CD", "Choose up to " + MAX + " CDs"))
                    .setMultiChoiceItems(names, on, (dialog, which, checked) -> {
                        int count = 0;
                        for (boolean x : on) if (x) count++;
                        if (checked && count > MAX) {
                            on[which] = false;
                            ((AlertDialog) dialog).getListView().setItemChecked(which, false);
                        }
                    })
                    .setPositiveButton(Lang.t(a, "Masterizza", "Burn"), (dialog, w) -> {
                        Set<String> s = new HashSet<>();
                        for (int i = 0; i < on.length; i++) if (on[i]) s.add(String.valueOf(all.get(i).optLong("id")));
                        prefs().edit().putStringSet("cd", s).apply();
                        done.run();
                    })
                    .setNegativeButton(Lang.t(a, "Annulla", "Cancel"), null).create();
            d.show();
        });
    }

    // ---------- playback ----------
    void play(long track, int posMs, Runnable end) {
        onEnd = end;
        try {
            if (mp == null) {
                mp = new MediaPlayer();
                mp.setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA).setContentType(AudioAttributes.CONTENT_TYPE_MUSIC).build());
            } else mp.reset();
            mp.setDataSource(a, ContentUris.withAppendedId(MediaStore.Audio.Media.EXTERNAL_CONTENT_URI, track));
            mp.prepare();
            if (posMs > 0) mp.seekTo(posMs);
            mp.setOnCompletionListener(m -> { if (onEnd != null) onEnd.run(); });
            try { mp.setVolume(vol, vol); } catch (Exception ignored) { }
            mp.start();
        } catch (Exception ignored) { }
    }

    private float vol = 1f;
    /** The volume wheel of the Discman. */
    void volume(float v) { vol = Math.max(0f, Math.min(1f, v)); try { if (mp != null) mp.setVolume(vol, vol); } catch (Exception ignored) { } }

    void pause() { try { if (mp != null && mp.isPlaying()) mp.pause(); } catch (Exception ignored) { } }
    void resume() { try { if (mp != null && !mp.isPlaying()) mp.start(); } catch (Exception ignored) { } }
    void stop() { try { if (mp != null) { mp.reset(); } } catch (Exception ignored) { } }
    void seek(int ms) { try { if (mp != null) mp.seekTo(Math.max(0, ms)); } catch (Exception ignored) { } }
    int pos() { try { return mp == null ? 0 : mp.getCurrentPosition(); } catch (Exception e) { return 0; } }
    boolean playing() { try { return mp != null && mp.isPlaying(); } catch (Exception e) { return false; } }
}
