package com.ranjithkb.radionative

import android.content.Context
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.async
import kotlinx.coroutines.awaitAll
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import java.net.HttpURLConnection
import java.net.URL
import java.net.URLEncoder

/** One language list, e.g. Malayalam (js/collections.js on ranjithkb.com). */
data class Collection(val id: String, val name: String, val native: String, val group: String,
                      val cats: List<Pair<String, String>>)

/** One station (js/stations/<collection>.js). */
data class Station(val id: String, val name: String, val category: String, val streams: List<String>,
                   val col: String, val offline: Boolean = false, val geo: String = "",
                   /** kbps of each stream, same order (0 = not known): for Data saver. */
                   val br: List<Int> = emptyList(),
                   /** the sound of a TV channel (Asianet, Aaj Tak…): shows a small TV tag */
                   val tv: Boolean = false,
                   /** the day it joined the lists ("2026-11-23"), for New stations on Home; "" when not known */
                   val added: String = "") {
    /** "Only plays in the UAE" for stations that stream inside one country only. */
    val geoNote get() = if (geo.isBlank()) "" else "Only plays in " + (mapOf("AE" to "the UAE", "QA" to "Qatar", "BH" to "Bahrain",
        "OM" to "Oman", "SA" to "Saudi Arabia", "KW" to "Kuwait", "IN" to "India", "US" to "the USA", "GB" to "the UK")[geo] ?: geo)
    val key get() = "$col:$id"
    fun toJson(): JSONObject = JSONObject().put("id", id).put("name", name).put("category", category)
        .put("streams", JSONArray(streams)).put("col", col).put("geo", geo).put("br", JSONArray(br)).put("tv", tv).put("added", added)
    companion object {
        fun fromJson(o: JSONObject, col: String = o.optString("col")) = Station(
            o.getString("id"), o.getString("name"), o.optString("category"),
            List(o.getJSONArray("streams").length()) { o.getJSONArray("streams").getString(it) },
            col, o.optBoolean("offline") || o.optBoolean("hidden"), o.optString("geo"),
            o.optJSONArray("br")?.let { a -> List(a.length()) { a.optInt(it) } } ?: emptyList(), o.optBoolean("tv"), o.optString("added"))
    }
}

/**
 * Station data comes from the website (the same lists the twice-daily check keeps healthy),
 * cached on the phone so the app opens instantly and works on a weak signal.
 */
object Repo {
    private const val SITE = "https://ranjithkb.com"

    /** Longest a whole download may take: on a very weak signal (in the car) a list can trickle in for minutes. */
    const val FETCH_LIMIT_MS = 30_000L

    private fun fetch(url: String): String {
        val c = URL(url).openConnection() as HttpURLConnection
        c.connectTimeout = 10000; c.readTimeout = 15000
        c.setRequestProperty("User-Agent", "RanjithkbRadio-Android"); c.setRequestProperty("Referer", "https://ranjithkb.com/")
        val start = System.currentTimeMillis()
        try {
            if (c.responseCode !in 200..299) throw java.io.IOException("HTTP ${c.responseCode}")
            val out = StringBuilder(); val buf = CharArray(16 * 1024)
            c.inputStream.bufferedReader().use { r ->
                while (true) {
                    val n = r.read(buf); if (n < 0) break
                    out.append(buf, 0, n)
                    if (System.currentTimeMillis() - start > FETCH_LIMIT_MS) throw java.io.IOException("too slow")
                }
            }
            return out.toString()
        } finally { c.disconnect() }
    }

    /** Background refreshes of old saved lists (the saved copy is shown meanwhile). */
    private val refresher = kotlinx.coroutines.CoroutineScope(kotlinx.coroutines.SupervisorJob() + Dispatchers.IO)
    private val refreshing = java.util.Collections.synchronizedSet(HashSet<String>())

    /** A download is kept only if it looks like the real file: a weak network or hotel Wi-Fi page must never
     *  replace a good saved list with an empty one (Chandu, Dec 2026). */
    internal fun looksRight(name: String, text: String): Boolean = when {
        name.endsWith(".js") -> "window." in text && '[' in text
        name.endsWith(".json") -> text.trimStart().startsWith("{") || text.trimStart().startsWith("[")
        else -> text.isNotBlank()
    }

    private fun download(f: File, url: String): String? =
        try { fetch(url).takeIf { looksRight(f.name, it) }?.also { f.writeText(it) } } catch (e: Exception) { null }

    /** Messages for app users, from ranjithkb.com/radio-notes.json (edited without an app update). */
    suspend fun notes(): String? = withContext(Dispatchers.IO) {
        try { fetch("$SITE/radio-notes.json?t=${System.currentTimeMillis() / 600_000}") } catch (e: Exception) { null }
    }

    /** The JSON array assigned in a `window.X = [...]` script. */
    private fun arrayIn(js: String, name: String): JSONArray {
        val start = js.indexOf("window.$name")
        val open = js.indexOf('[', start)
        var depth = 0; var inStr = false; var esc = false
        for (i in open until js.length) {
            val ch = js[i]
            if (inStr) { if (esc) esc = false else if (ch == '\\') esc = true else if (ch == '"') inStr = false; continue }
            when (ch) { '"' -> inStr = true; '[' -> depth++; ']' -> { depth--; if (depth == 0) return JSONArray(js.substring(open, i + 1)) } }
        }
        return JSONArray()
    }

    /**
     * The saved copy comes back at once, however old (Chandu, Dec 2026: on a very slow network in the car the list
     * stayed empty while the app waited for the download); an old copy is refreshed in the background for next time.
     * Only with no saved copy at all, or when asked for [fresh], does it wait for the network.
     */
    private suspend fun cached(ctx: Context, name: String, url: String, fresh: Boolean): String? = withContext(Dispatchers.IO) {
        val f = File(ctx.cacheDir, name)
        if (!fresh && f.exists()) {
            if (System.currentTimeMillis() - f.lastModified() > 6 * 3600_000 && refreshing.add(name))
                refresher.launch { try { download(f, url) } finally { refreshing.remove(name) } }
            return@withContext f.readText()
        }
        download(f, url) ?: if (f.exists()) f.readText() else null
    }

    /** True when a station list is saved on the phone (so it can open without the network). */
    fun hasSaved(ctx: Context, col: String) = File(ctx.cacheDir, "st-$col.js").exists()

    /** Several languages as one list (Home → Mine, 2.11), in the listener's own order. */
    suspend fun several(ctx: Context, ids: List<String>, fresh: Boolean = false): List<Station> =
        ids.flatMap { stations(ctx, it, fresh = fresh) }.distinctBy { it.key }

    suspend fun collections(ctx: Context, fresh: Boolean = false): List<Collection> {
        val js = cached(ctx, "collections.js", "$SITE/js/collections.js?d=${System.currentTimeMillis() / 3600_000}", fresh) ?: return emptyList()
        val a = arrayIn(js, "RADIO_COLLECTIONS")
        return List(a.length()) { i ->
            val o = a.getJSONObject(i)
            val cats = o.optJSONArray("cats") ?: JSONArray()
            Collection(o.getString("id"), o.getString("name"), o.optString("native"), o.optString("group"),
                List(cats.length()) { cats.getJSONArray(it).getString(0) to cats.getJSONArray(it).getString(1) })
        }
    }

    /** Stations taken off on purpose (e.g. Radio Mango at Manorama's request, 7 Dec 2026): js/stations-removed.json. */
    suspend fun removed(ctx: Context): Pair<Set<String>, Set<String>> {
        val js = cached(ctx, "stations-removed.json", "$SITE/js/stations-removed.json?d=${System.currentTimeMillis() / 3600_000}", false)
            ?: return emptySet<String>() to emptySet()
        return Removed.parse(js)
    }

    /** The listener FAQ (same file the Radio page uses), cached like the station lists. */
    suspend fun faq(ctx: Context, fresh: Boolean = false): String? =
        cached(ctx, "radio-faq.json", "$SITE/radio-faq.json?d=${System.currentTimeMillis() / 3600_000}", fresh)

    suspend fun stations(ctx: Context, col: String, fresh: Boolean = false): List<Station> {
        if (col == MINE) return OwnStations.list(ctx)
        val js = cached(ctx, "st-$col.js", "$SITE/js/stations/$col.js?d=${System.currentTimeMillis() / 3600_000}", fresh) ?: return emptyList()
        return listed(arrayIn(js, "STATIONS"), col)
    }

    /** Pure: the stations a list shows. A station the stream checks have switched off for good ("hidden": silent for
     *  weeks) is left out, as on the website; it comes back by itself once it plays again. Favourites keep their own
     *  copy, so a favourite that goes quiet stays in Favourites. (Njan Malayali Bhakthi, his report 25 Dec 2026.) */
    fun listed(a: JSONArray, col: String): List<Station> =
        (0 until a.length()).map { a.getJSONObject(it) }.filter { !it.optBoolean("hidden") }
            .map { Station.fromJson(it, col) }.filter { it.streams.isNotEmpty() }

    /** Every station from every language, in language order (loaded in parallel, cached like the rest). */
    suspend fun allStations(ctx: Context, cols: List<Collection>): List<Station> = kotlinx.coroutines.coroutineScope {
        cols.map { c -> async { stations(ctx, c.id) } }.awaitAll().flatten()
    }

    /** Number of stations in each language. */
    suspend fun counts(ctx: Context, cols: List<Collection>): Map<String, Int> = kotlinx.coroutines.coroutineScope {
        cols.map { c -> async { c.id to stations(ctx, c.id).count { !it.offline } } }.awaitAll().toMap()
    }

    /** "Velvet Selection": the developer's favourite stations, from every language, in his order. */
    suspend fun picks(ctx: Context, fresh: Boolean = false): List<Station> {
        val keys = withContext(Dispatchers.IO) {
            val f = File(ctx.cacheDir, "picks.json")
            val text = if (!fresh && f.exists()) f.readText()      // saved copy at once; the screen asks for a fresh one after
                else try { fetch("https://firestore.googleapis.com/v1/projects/ranjithkb-radio/databases/(default)/documents/picks/ranjith?key=AIzaSyDGsaqqamWbS6RCtyU9v54o-oqZqYzdDEo").also { if ("\"fields\"" in it) f.writeText(it) } }
                     catch (e: Exception) { if (f.exists()) f.readText() else "{}" }
            val vals = JSONObject(text).optJSONObject("fields")?.optJSONObject("favs")?.optJSONObject("arrayValue")?.optJSONArray("values") ?: JSONArray()
            List(vals.length()) { vals.getJSONObject(it).optString("stringValue") }.filter { ':' in it }
        }
        val found = HashMap<String, Station>()
        keys.groupBy { it.substringBefore(':') }.forEach { (col, ks) ->
            val list = stations(ctx, col); ks.forEach { k -> list.find { it.key == k }?.let { found[k] = it } }
        }
        return keys.mapNotNull { found[it] }
    }

    /** Cover art for "Artist - Title" from Apple's free iTunes search (no key needed). */
    suspend fun artwork(artist: String, title: String): String? = withContext(Dispatchers.IO) {
        if (DataSaver.isOn) return@withContext null            // Data saver: no song covers
        try {
            val term = URLEncoder.encode("$artist $title".trim(), "UTF-8")
            val r = JSONObject(fetch("https://itunes.apple.com/search?term=$term&entity=song&limit=1"))
            r.optJSONArray("results")?.optJSONObject(0)?.optString("artworkUrl100")
                ?.takeIf { it.isNotEmpty() }?.replace("100x100bb", "600x600bb")
        } catch (e: Exception) { null }
    }
}

/** Favourites from every language, in the listener's own order (same "<collection>:<id>" keys as the website). */
private val HEARTS_SCOPE = kotlinx.coroutines.CoroutineScope(kotlinx.coroutines.SupervisorJob() + Dispatchers.IO)

class Favs(ctx: Context) {
    private val p = ctx.getSharedPreferences("favs", Context.MODE_PRIVATE)
    fun all(): List<Station> {
        val a = JSONArray(p.getString("list", "[]"))
        return List(a.length()) { Station.fromJson(a.getJSONObject(it)) }
    }
    fun keys() = all().map { it.key }.toSet()
    private val appCtx = ctx.applicationContext
    private fun save(l: List<Station>) {
        val before = keys()
        p.edit().putString("list", JSONArray(l.map { it.toJson() }).toString()).apply()
        // 2.10: a favourite counts as a heart for the station (anonymous); taking it out takes the heart back
        val after = l.map { it.key }.toSet()
        val changes = (after - before).map { it to true } + (before - after).map { it to false }
        changes.filter { !it.first.startsWith("$MINE:") }.forEach { (k, on) -> HEARTS_SCOPE.launch { Hearts.set(appCtx, k, on) } }
    }
    fun toggle(s: Station) { val l = all(); save(if (l.any { it.key == s.key }) l.filter { it.key != s.key } else l + s) }
    fun move(key: String, to: Int) {
        val l = all().toMutableList(); val i = l.indexOfFirst { it.key == key }; if (i < 0) return
        val s = l.removeAt(i); l.add(to.coerceIn(0, l.size), s); save(l)
    }
    fun remove(key: String) = save(all().filter { it.key != key })
    fun replaceAll(l: List<Station>) = save(l)
    fun insert(s: Station, at: Int) { val l = all().filter { it.key != s.key }.toMutableList(); l.add(at.coerceIn(0, l.size), s); save(l) }
}

/**
 * Tags (his idea, 27 Nov 2026): stations whose name says what they play. "Retro" finds every station with retro,
 * oldies, classic, evergreen… in its name; "90s" finds 90s / 1990s / nineties. Shown under "By name" in the kind
 * picker, only when the list has stations for that tag. Pure, so it can be tested.
 */
object Tags {
    val LIST: List<Pair<String, Regex>> = listOf(
        "Retro" to Regex("\\b(retro|oldies?|old\\s*(songs?|gold|hits)|classics?|classical hits|evergreen|golden|nostalgi\\w*|vintage|memories)\\b", RegexOption.IGNORE_CASE),
        "60s" to Regex("\\b(60'?s|1960'?s|sixties)\\b", RegexOption.IGNORE_CASE),
        "70s" to Regex("\\b(70'?s|1970'?s|seventies)\\b", RegexOption.IGNORE_CASE),
        "80s" to Regex("\\b(80'?s|1980'?s|eighties)\\b", RegexOption.IGNORE_CASE),
        "90s" to Regex("\\b(90'?s|1990'?s|nineties)\\b", RegexOption.IGNORE_CASE),
        "2000s" to Regex("\\b(2000'?s|00'?s|noughties)\\b", RegexOption.IGNORE_CASE),
        "Melody" to Regex("\\b(melod\\w*|ghazals?|romantic|love songs?)\\b", RegexOption.IGNORE_CASE),
        "Hits" to Regex("\\b(hits?|top\\s*\\d+|chartbusters?)\\b", RegexOption.IGNORE_CASE),
        "Instrumental" to Regex("\\b(instrumental|flute|veena|piano|lofi|lo-fi|chill)\\b", RegexOption.IGNORE_CASE),
        "Kids" to Regex("\\b(kids?|children|nursery)\\b", RegexOption.IGNORE_CASE),
    )
    fun matches(tag: String, name: String) = LIST.firstOrNull { it.first == tag }?.second?.containsMatchIn(name) == true
    /** Tags with at least one station in [names], with how many. */
    fun present(names: List<String>): List<Pair<String, Int>> =
        LIST.map { (tag, rx) -> tag to names.count { rx.containsMatchIn(it) } }.filter { it.second > 0 }
}

/**
 * Stations taken off Radio Velvet on purpose (2.10.4). The station lists no longer have them, but a phone keeps its own
 * copies in favourites, recent and Simple mode: those are dropped too, and the player won't play them or their links.
 */
object Removed {
    @Volatile var keys: Set<String> = emptySet(); private set
    @Volatile var urls: Set<String> = emptySet(); private set
    /** Pure: the keys and stream links in stations-removed.json. */
    fun parse(js: String): Pair<Set<String>, Set<String>> = runCatching {
        val st = JSONObject(js).getJSONObject("stations")
        val k = st.keys().asSequence().toSet()
        val u = k.flatMap { key -> st.getJSONObject(key).optJSONArray("streams")?.let { a -> List(a.length()) { a.getString(it) } }.orEmpty() }.toSet()
        k to u
    }.getOrDefault(emptySet<String>() to emptySet())
    fun isRemoved(key: String?, url: String? = null) = (key != null && key in keys) || (url != null && url in urls)
    private fun p(ctx: Context) = ctx.getSharedPreferences("removed", Context.MODE_PRIVATE)
    fun load(ctx: Context) {
        keys = p(ctx).getStringSet("keys", emptySet()).orEmpty(); urls = p(ctx).getStringSet("urls", emptySet()).orEmpty()
    }
    /** Fetch the list, remember it (so the player knows it even offline), and drop removed stations from the phone's copies. */
    suspend fun refresh(ctx: Context) {
        val (k, u) = Repo.removed(ctx)
        if (k.isEmpty()) { load(ctx); return }
        keys = k; urls = u
        p(ctx).edit().putStringSet("keys", k).putStringSet("urls", u).apply()
        val f = Favs(ctx); f.all().filter { isRemoved(it.key) }.forEach { f.remove(it.key) }
        Recent.drop(ctx, k)
        Simple.stations(ctx)?.let { l -> if (l.any { isRemoved(it.key) }) Simple.save(ctx, l.filter { !isRemoved(it.key) }) }
    }
}
