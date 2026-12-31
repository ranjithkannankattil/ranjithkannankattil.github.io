package com.ranjithkb.radionative

import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Paint
import androidx.core.content.pm.ShortcutInfoCompat
import androidx.core.content.pm.ShortcutManagerCompat
import androidx.core.graphics.drawable.IconCompat
import androidx.media3.common.C
import androidx.media3.common.audio.AudioProcessor
import androidx.media3.common.audio.BaseAudioProcessor
import org.json.JSONObject
import java.nio.ByteBuffer
import java.nio.ByteOrder

/*
 * 2.13 (a listener's list, 31 Dec 2026): Mono for one earbud, a quick switch back to the last station, and home
 * screen shortcuts that play a station with one tap.
 */

/** Settings → Sound → Mono: both ears hear the same sound, for listening with one earbud. Off by default. */
object Mono {
    @Volatile var on = false
    fun load(ctx: Context) { on = Theme.prefs(ctx).getBoolean("mono", false) }
    fun set(ctx: Context, v: Boolean) { on = v; Theme.prefs(ctx).edit().putBoolean("mono", v).apply() }

    /** Left and right mixed into one, in place, for 16-bit stereo. Pure, so it is tested without a phone. */
    fun mix(l: Short, r: Short): Short = ((l.toInt() + r.toInt()) / 2).toShort()
}

/** The audio step for [Mono]: stereo 16-bit in; both channels carry their average when Mono is on, else untouched. */
class MonoProcessor : BaseAudioProcessor() {
    override fun onConfigure(input: AudioProcessor.AudioFormat): AudioProcessor.AudioFormat =
        if (input.encoding == C.ENCODING_PCM_16BIT && input.channelCount == 2) input else AudioProcessor.AudioFormat.NOT_SET

    override fun queueInput(inputBuffer: ByteBuffer) {
        val n = inputBuffer.remaining()
        if (n == 0) return
        val out = replaceOutputBuffer(n)
        val inp = inputBuffer.order(ByteOrder.LITTLE_ENDIAN)
        if (!Mono.on) { out.put(inp); out.flip(); return }
        out.order(ByteOrder.LITTLE_ENDIAN)
        val start = inp.position(); val frames = n / 4
        for (i in 0 until frames) {
            val m = Mono.mix(inp.getShort(start + i * 4), inp.getShort(start + i * 4 + 2))
            out.putShort(m); out.putShort(m)
        }
        inp.position(inp.limit())
        out.flip()
    }
}

/** "Back to …": the station played just before the one on now, so two stations can be flipped with one tap. */
object QuickSwitch {
    /** Pure: the most recent station that isn't [nowKey] (null when there is none). */
    fun other(recent: List<Recent.Item>, nowKey: String?): Recent.Item? =
        recent.firstOrNull { it.station.key != nowKey && !Removed.isRemoved(it.station.key) }
}

/**
 * Home screen shortcuts: hold the app icon to see your first favourites (then recent stations), and "Add to home
 * screen" pins one station as its own icon. A tap opens the app and plays that station.
 */
object Shortcuts {
    const val ACTION = "com.ranjithkb.radio.PLAY_STATION"
    private const val MAX = 4

    fun intent(ctx: Context, s: Station, lang: String): Intent = Intent(ctx, MainActivity::class.java).setAction(ACTION)
        .putExtra("station", s.toJson().toString()).putExtra("lang", lang)
        .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP)

    /** The station a shortcut asks for (null for any other way of opening the app, or a station since taken off). */
    fun stationOf(i: Intent?): Pair<Station, String>? = runCatching {
        if (i?.action != ACTION) return null
        val s = Station.fromJson(JSONObject(i.getStringExtra("station") ?: return null))
        // only web links: another app can't make the radio open anything else
        if (s.streams.isEmpty() || s.streams.any { !it.startsWith("https://") && !it.startsWith("http://") } || Removed.isRemoved(s.key)) null
        else s to (i.getStringExtra("lang") ?: "")
    }.getOrNull()

    /** Pure: which stations the app icon offers — favourites in his order first, then recent ones, no repeats. */
    fun pick(favs: List<Station>, recent: List<Recent.Item>, max: Int = MAX): List<Pair<Station, String?>> {
        val out = LinkedHashMap<String, Pair<Station, String?>>()
        favs.filter { it.streams.isNotEmpty() && !Removed.isRemoved(it.key) }.forEach { if (out.size < max) out.putIfAbsent(it.key, it to null) }
        recent.filter { !Removed.isRemoved(it.station.key) }.forEach { if (out.size < max) out.putIfAbsent(it.station.key, it.station to it.lang) }
        return out.values.toList()
    }

    private fun info(ctx: Context, s: Station, lang: String, rank: Int) =
        ShortcutInfoCompat.Builder(ctx, "st-" + s.key).setShortLabel(s.name.take(24)).setLongLabel(s.name.take(40))
            .setIcon(IconCompat.createWithAdaptiveBitmap(badge(s.name))).setIntent(intent(ctx, s, lang)).setRank(rank).build()

    /** Refresh the stations shown when the app icon is held. Quiet: a launcher that has no shortcuts just ignores it. */
    fun update(ctx: Context, langOf: (Station) -> String) = runCatching {
        val l = pick(Favs(ctx).all(), Recent.all(ctx))
        ShortcutManagerCompat.setDynamicShortcuts(ctx, l.mapIndexed { i, (s, lang) -> info(ctx, s, lang ?: langOf(s), i) })
    }

    fun canPin(ctx: Context) = ShortcutManagerCompat.isRequestPinShortcutSupported(ctx)
    fun pin(ctx: Context, s: Station, lang: String) = runCatching { ShortcutManagerCompat.requestPinShortcut(ctx, info(ctx, s, lang, 0), null) }.isSuccess

    /** The icon: the station's initials, gold on the Velvet plum, drawn for adaptive icons (108 dp, the middle 72 dp seen). */
    private fun badge(name: String): Bitmap {
        val px = 216; val b = Bitmap.createBitmap(px, px, Bitmap.Config.ARGB_8888); val c = Canvas(b)
        c.drawColor(0xFF6B2D5C.toInt())
        val p = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = 0xFFE9C46A.toInt(); textAlign = Paint.Align.CENTER; textSize = px * 0.26f
            typeface = android.graphics.Typeface.create(android.graphics.Typeface.SANS_SERIF, android.graphics.Typeface.BOLD) }
        val txt = initials(name)
        c.drawText(txt, px / 2f, px / 2f - (p.descent() + p.ascent()) / 2, p)
        return b
    }

    /** Pure: two letters for a station's icon ("Radio Mirchi" -> "RM", "Mala90" -> "MA"). */
    fun initials(name: String): String {
        val w = name.split(Regex("[\\s\\-·|]+")).filter { it.any(Char::isLetterOrDigit) && it.lowercase() !in setOf("radio", "fm", "the") }
        return when {
            w.size >= 2 -> "${w[0].first { c -> c.isLetterOrDigit() }}${w[1].first { c -> c.isLetterOrDigit() }}"
            w.size == 1 -> w[0].filter(Char::isLetterOrDigit).take(2)
            else -> name.filter(Char::isLetterOrDigit).take(2)
        }.uppercase().ifBlank { "RV" }
    }
}

/** Settings search (2.13): does a setting match what was typed? Matches the English and the shown (translated) words. Pure. */
object SettingsSearch {
    fun matches(q: String, vararg words: String): Boolean {
        val k = q.trim(); if (k.isEmpty()) return true
        return words.any { w -> w.contains(k, ignoreCase = true) || w.split(' ').any { it.startsWith(k, ignoreCase = true) } }
    }
}
