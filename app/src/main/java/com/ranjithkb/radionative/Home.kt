package com.ranjithkb.radionative

import androidx.compose.ui.semantics.selected
import android.content.Context
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.indication
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import java.net.HttpURLConnection
import java.net.URL

/* 2.10 (his choices, 4 Dec 2026): a Home tab with rows, hearts instead of star ratings, "listening now", and
   Moods & eras that listeners tick for a station (from a fixed list per language, plus one of their own words);
   he approves them on his owner page. The lists live on the website (js/station-moods.json), so they can grow
   without an app update. */

/** Moods & eras: the lists per language, and which ones a station has. */
object Moods {
    class Lists(val eras: List<String>, val moods: List<String>, val styles: Map<String, List<String>>,
                val match: Map<String, Regex>, val cats: Map<String, String>)

    internal fun parse(j: JSONObject): Lists {
        fun list(a: JSONArray?) = if (a == null) emptyList() else List(a.length()) { a.getString(it) }
        val st = j.optJSONObject("styles") ?: JSONObject()
        val m = j.optJSONObject("match") ?: JSONObject()
        val c = j.optJSONObject("categories") ?: JSONObject()
        return Lists(list(j.optJSONArray("eras")), list(j.optJSONArray("moods")),
            st.keys().asSequence().associateWith { list(st.optJSONArray(it)) },
            m.keys().asSequence().mapNotNull { k -> runCatching { k to Regex(m.getString(k), RegexOption.IGNORE_CASE) }.getOrNull() }.toMap(),
            c.keys().asSequence().associateWith { c.getString(it) })
    }

    /** Used until the website's list has loaded once (and if it never can). */
    val BUILT_IN: Lists = parse(JSONObject("""{"eras":["60s","70s","80s","90s","2000s","Retro","Today's hits"],
        "moods":["Melody","Romantic","Chill","Party","Instrumental","Devotional","Kids","News & talk"],
        "styles":{"malayalam":["Film songs","Old film songs","Mappila songs","Carnatic","Light music"],
                  "default":["Pop","Rock","Jazz","Classical","Folk","Dance","Hip-hop","Talk"]},
        "match":{"60s":"\\b(60s|sixties|1960s)\\b","70s":"\\b(70s|seventies|1970s)\\b","80s":"\\b(80s|eighties|1980s)\\b",
                 "90s":"\\b(90s|nineties|1990s)\\b","2000s":"\\b(2000s|00s|noughties)\\b",
                 "Retro":"\\b(retro|oldies?|old\\s*(songs?|gold|hits)|classics?|evergreen|golden|nostalgi\\w*|vintage)\\b",
                 "Melody":"\\b(melod\\w*)\\b","Devotional":"\\b(devotional|bhakti|bhajan|christian|gospel|quran|islamic)\\b",
                 "Kids":"\\b(kids?|children)\\b","News & talk":"\\b(news|talk)\\b"},
        "categories":{"devotional":"Devotional","news":"News & talk","talk":"News & talk"}}"""))

    @Volatile var mem: Lists? = null
    private const val URL_ = "https://ranjithkb.com/js/station-moods.json"

    /** The list from the website, saved on the phone for 3 hours (and kept if the network fails). A new style he adds
     *  (Folk, 1 Jan 2027) used to wait up to a day. */
    suspend fun get(ctx: Context): Lists = withContext(Dispatchers.IO) {
        mem?.let { return@withContext it }
        val f = File(ctx.cacheDir, "station-moods.json")
        val text = if (f.exists() && System.currentTimeMillis() - f.lastModified() < 3 * 3_600_000L) f.readText()
            else try {
                (URL(URL_).openConnection() as HttpURLConnection).run {
                    connectTimeout = 8000; readTimeout = 12000; setRequestProperty("Referer", "https://ranjithkb.com/")
                    inputStream.bufferedReader().use { it.readText() } }.also { if (it.trimStart().startsWith("{")) f.writeText(it) }
            } catch (e: Exception) { if (f.exists()) f.readText() else null }
        (text?.let { runCatching { parse(JSONObject(it)) }.getOrNull() } ?: BUILT_IN).also { mem = it }
    }

    /** What a listener can tick for a station in this language: eras, moods, this language's styles (else the
     *  general ones), and any styles he added from listeners' suggestions. */
    fun listFor(l: Lists, col: String, extra: Map<String, List<String>> = emptyMap()): List<String> =
        (l.eras + l.moods + (l.styles[col] ?: l.styles["default"] ?: emptyList()) + (extra[col] ?: emptyList())).distinct()

    /** A station's moods & eras: the ones he approved, plus those its name or kind gives away. */
    fun of(s: Station, l: Lists, approved: Map<String, List<String>> = emptyMap()): List<String> {
        val out = LinkedHashSet<String>()
        approved[s.key]?.let { out.addAll(it) }
        l.match.forEach { (tag, re) -> if (re.containsMatchIn(s.name)) out.add(tag) }
        l.cats[s.category]?.let { out.add(it) }
        return out.toList()
    }

    /** Tags present in a list of stations, with how many have each, in the language's list order. */
    fun present(stations: List<Station>, l: Lists, col: String, approved: Map<String, List<String>>,
                extra: Map<String, List<String>> = emptyMap()): List<Pair<String, Int>> {
        val counts = HashMap<String, Int>()
        stations.forEach { s -> of(s, l, approved).forEach { counts[it] = (counts[it] ?: 0) + 1 } }
        val order = listFor(l, col, extra)
        return (order + counts.keys.filter { it !in order }).mapNotNull { tag -> counts[tag]?.let { tag to it } }
    }
}

/** Writes to the shared database (Firestore REST), as the listener's anonymous id. Best effort: never in the way. */
internal object Shared {
    const val BASE = "projects/ranjithkb-radio/databases/(default)/documents"
    fun docKey(stationKey: String) = stationKey.replaceFirst(':', '~')
    fun commit(token: String, writes: JSONArray) =
        Account.http("${Account.DOCS}:commit", "POST", JSONObject().put("writes", writes).toString(), bearer = token)
    fun stamp(field: String) = JSONArray().put(JSONObject().put("fieldPath", field).put("setToServerValue", "REQUEST_TIME"))
}

/**
 * Hearts: a station in your Favourites counts as one heart (hearts/<station>/fans/<anonymous id>), so the app can show
 * "♥ 120 people love it" and a Most loved row. Only an anonymous id and a time; counted every night on the website.
 */
object Hearts {
    private fun p(ctx: Context) = ctx.getSharedPreferences("hearts", Context.MODE_PRIVATE)

    suspend fun set(ctx: Context, stationKey: String, on: Boolean) { setChecked(ctx, stationKey, on) }

    /** true when the database took it. */
    internal suspend fun setChecked(ctx: Context, stationKey: String, on: Boolean): Boolean = withContext(Dispatchers.IO) {
        try {
            val (uid, tok) = Ratings.anon(ctx)
            val name = "${Shared.BASE}/hearts/${Shared.docKey(stationKey)}/fans/$uid"
            val w = if (on) JSONObject().put("update", JSONObject().put("name", name).put("fields", JSONObject()))
                    .put("updateTransforms", Shared.stamp("ts"))
                else JSONObject().put("delete", name)
            Shared.commit(tok, JSONArray().put(w))
            true
        } catch (e: Exception) { android.util.Log.w("VELVET-HEARTS", "heart not saved: ${e.message}"); false }
    }

    /** Once per phone: the favourites you already had count too. */
    suspend fun backfill(ctx: Context, keys: kotlin.collections.Collection<String>) = withContext(Dispatchers.IO) {
        if (p(ctx).getBoolean("done", false) || keys.isEmpty()) return@withContext
        try {
            val (uid, tok) = Ratings.anon(ctx)
            keys.chunked(400).forEach { part ->
                val writes = JSONArray()
                part.forEach { k -> writes.put(JSONObject().put("update", JSONObject()
                    .put("name", "${Shared.BASE}/hearts/${Shared.docKey(k)}/fans/$uid").put("fields", JSONObject()))
                    .put("updateTransforms", Shared.stamp("ts"))) }
                Shared.commit(tok, writes)
            }
            p(ctx).edit().putBoolean("done", true).apply()
        } catch (e: Exception) { }
    }

    /** "♥ 120" style label, or "" when nobody yet. */
    fun label(n: Int) = if (n <= 0) "" else "♥ " + String.format(java.util.Locale.UK, "%,d", n)
}

/**
 * Listening now: while a station plays, one small record (live/<anonymous id> = station + time) is refreshed every
 * 8 minutes, or at once on a new station, and removed when it stops. "Listening now" counts records of the last 10 min (sent every 8, read every 10: 11 Dec 2026).
 */
object Live {
    private var lastKey: String? = null
    private var lastAt = 0L
    const val WINDOW_MS = 10 * 60_000L   // his choice (11 Dec 2026): check every 10 min to stay inside the free database allowance
    const val EVERY_MS = 8 * 60_000L
    const val READ_MS = 10 * 60_000L

    /** True when it's time to send again (a new station, or 8 minutes since the last time). */
    internal fun due(key: String, now: Long, lastKey: String?, lastAt: Long) = key != lastKey || now - lastAt >= EVERY_MS

    /** The velvet-live Cloudflare Worker (worker/velvet-live.js on the website repo), which replaced the Firestore
     *  query on 11 Dec 2026: that query used up the free database allowance. */
    const val LIVE = "https://velvet-live.ranjeethkkb.workers.dev"

    /** An anonymous id kept on this phone just for "listening now" (no sign-in needed). */
    private fun id(ctx: Context): String {
        val p = ctx.getSharedPreferences("live", Context.MODE_PRIVATE)
        return p.getString("id", null) ?: ("a" + java.util.UUID.randomUUID().toString().replace("-", "").take(20)).also {
            p.edit().putString("id", it).apply() }
    }

    private fun post(path: String, body: JSONObject) {
        val c = URL("$LIVE$path").openConnection() as HttpURLConnection
        c.requestMethod = "POST"; c.connectTimeout = 8000; c.readTimeout = 10000; c.doOutput = true
        c.setRequestProperty("Content-Type", "application/json")
        c.outputStream.use { it.write(body.toString().toByteArray()) }
        val code = c.responseCode; c.disconnect()
        if (code !in 200..299) throw java.io.IOException("HTTP $code")
    }

    suspend fun beat(ctx: Context, stationKey: String) = withContext(Dispatchers.IO) {
        val now = System.currentTimeMillis()
        if (!due(stationKey, now, lastKey, lastAt)) return@withContext
        try {
            post("/beat", JSONObject().put("id", id(ctx)).put("key", stationKey))
            lastKey = stationKey; lastAt = now
        } catch (e: Exception) { android.util.Log.w("VELVET-LIVE", "not sent: ${e.message}") }
    }

    suspend fun stop(ctx: Context) = withContext(Dispatchers.IO) {
        if (lastKey == null) return@withContext
        try { post("/stop", JSONObject().put("id", id(ctx))) } catch (e: Exception) { }
        lastKey = null; lastAt = 0
    }

    @Volatile private var cache: Pair<Long, Map<String, Int>>? = null

    /** The same without the memory (checks). */
    internal suspend fun countsFresh(): Map<String, Int> { cache = null; return counts() }

    /** How many are listening to each station right now (read at most every 10 minutes). */
    suspend fun counts(): Map<String, Int> = withContext(Dispatchers.IO) {
        cache?.let { (at, m) -> if (System.currentTimeMillis() - at < READ_MS - 5_000) return@withContext m }
        try {
            val c = URL("$LIVE/counts").openConnection() as HttpURLConnection
            c.connectTimeout = 8000; c.readTimeout = 10000
            val o = JSONObject(c.inputStream.bufferedReader().use { it.readText() }).optJSONObject("counts") ?: JSONObject()
            parseLive(o).also { cache = System.currentTimeMillis() to it }
        } catch (e: Exception) { cache?.second ?: emptyMap() }
    }

    /** Pure: {"malayalam:kjyesudas": 3, ...} from the Worker. */
    internal fun parseLive(o: JSONObject): Map<String, Int> =
        o.keys().asSequence().mapNotNull { k -> o.optInt(k, 0).takeIf { it > 0 && k.contains(':') }?.let { k to it } }.toMap()

    /** Pure: the old Firestore query's answer (kept for its test). */
    internal fun parseCounts(a: JSONArray): Map<String, Int> {
        val out = HashMap<String, Int>()
        for (i in 0 until a.length()) {
            val k = a.optJSONObject(i)?.optJSONObject("document")?.optJSONObject("fields")?.optJSONObject("key")
                ?.optString("stringValue")?.takeIf { it.contains('~') }?.replaceFirst('~', ':') ?: continue
            out[k] = (out[k] ?: 0) + 1
        }
        return out
    }
}

/** Sends a listener's moods & eras for a station (ticks from the list, and one in their own words). */
object TagSuggest {
    /** null when sent, or a short message. */
    suspend fun send(ctx: Context, stationKey: String, tags: List<String>, other: String): String? = withContext(Dispatchers.IO) {
        val own = other.trim().take(30)
        if (tags.isEmpty() && own.isEmpty()) return@withContext t("Tick at least one, or write one.")
        try {
            val (uid, tok) = Ratings.anon(ctx)   // the phone's own anonymous id, like hearts: a signed-in session that can't refresh no longer stops it
            val fields = JSONObject().put("uid", JSONObject().put("stringValue", uid))
                .put("key", JSONObject().put("stringValue", Shared.docKey(stationKey)))
                .put("tags", JSONObject().put("arrayValue", JSONObject().put("values",
                    JSONArray().apply { tags.take(12).forEach { put(JSONObject().put("stringValue", it)) } })))
                .put("from", JSONObject().put("stringValue", "app"))
            if (own.isNotEmpty()) fields.put("other", JSONObject().put("stringValue", own))
            val writes = JSONArray()
                .put(JSONObject().put("update", JSONObject().put("name", "${Shared.BASE}/tagSuggest/${uid}__${System.currentTimeMillis()}")
                    .put("fields", fields)).put("updateTransforms", Shared.stamp("ts")))
                .put(JSONObject().put("update", JSONObject().put("name", "${Shared.BASE}/limits/$uid").put("fields", JSONObject()))
                    .put("updateMask", JSONObject().put("fieldPaths", JSONArray()))
                    .put("updateTransforms", Shared.stamp("lastTag")))
            Shared.commit(tok, writes)
            null
        } catch (e: Exception) {
            // A listener on 2.10.4 (11 Dec 2026) only ever saw "Couldn't send": note what really happened in the play log
            // (Info → hold the version line) and show the error's code, so the next report says why.
            PlayLog.note(ctx, "tag not sent: " + (e.message ?: e.javaClass.simpleName).take(160))
            val code = Regex("HTTP (\\d{3})").find(e.message ?: "")?.groupValues?.get(1)
            if (code == "403") t("Please wait a few seconds and try again.")
            else t("Couldn't send. Check the internet and try again.") + (code?.let { " ($it)" } ?: "")
        }
    }
}

// ---------------------------------------------------------------- the player's line: hearts, listening now, tags

@OptIn(ExperimentalLayoutApi::class)
/** Under the song in the big player (replaces the star ratings): ♥ count (tap = favourite), listening now, this
 *  station's moods & eras and "+ Tag mood or era". */
@Composable
fun LoveRow(stKey: String, isFav: Boolean, onFav: () -> Unit) {
    val ctx = LocalContext.current
    var stats by remember { mutableStateOf<Stats.Data?>(null) }
    var lists by remember { mutableStateOf(Moods.mem ?: Moods.BUILT_IN) }
    var live by remember(stKey) { mutableIntStateOf(0) }
    var station by remember(stKey) { mutableStateOf<Station?>(null) }
    var tagging by remember { mutableStateOf(false) }
    LaunchedEffect(stKey) {
        stats = Stats.get(ctx); lists = Moods.get(ctx)
        station = Repo.stations(ctx, stKey.substringBefore(':')).find { it.key == stKey }
        while (true) { live = Live.counts()[stKey] ?: 0; kotlinx.coroutines.delay(Live.READ_MS) }
    }
    // tonight's count, with your own heart counted at once (the nightly count catches up)
    val base = stats?.hearts?.get(stKey) ?: 0
    val hearts = (if (isFav && base == 0) 1 else base)
    Column(Modifier.padding(top = 10.dp), horizontalAlignment = Alignment.CenterHorizontally) {
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            OutlinedButton(onFav, Modifier.heightIn(min = 44.dp).testTag("hearts"),
                colors = ButtonDefaults.outlinedButtonColors(containerColor = if (isFav) AccentSoft else androidx.compose.ui.graphics.Color.Transparent),
                border = androidx.compose.foundation.BorderStroke(1.dp, if (isFav) Accent else Line)) {
                Icon(painterResource(if (isFav) R.drawable.ln_heart_fill else R.drawable.ln_heart), null, tint = AccentText, modifier = Modifier.size(18.dp))
                Spacer(Modifier.width(8.dp))
                Text(when { hearts <= 0 -> t("Love this station"); hearts == 1 -> t("1 person loves it")
                    else -> t("%s people love it").replace("%s", String.format(java.util.Locale.UK, "%,d", hearts)) },
                    color = AccentText, fontSize = 14.sp)
            }
            if (live > 0) Row(verticalAlignment = Alignment.CenterVertically) {
                Box(Modifier.size(8.dp).clip(CircleShape).background(Accent))
                Spacer(Modifier.width(6.dp))
                Text(t("%s listening now").replace("%s", live.toString()), color = AccentText, fontSize = 13.sp)
            }
        }
        val mine = station?.let { Moods.of(it, lists, stats?.tags ?: emptyMap()) } ?: emptyList()
        FlowRow(Modifier.padding(top = 8.dp), horizontalArrangement = Arrangement.spacedBy(6.dp, Alignment.CenterHorizontally),
            verticalArrangement = Arrangement.spacedBy(6.dp)) {
            mine.take(4).forEach { tag ->
                Text(t(tag), Modifier.border(1.dp, Line, RoundedCornerShape(14.dp)).padding(horizontal = 12.dp, vertical = 4.dp),
                    fontSize = 13.sp, color = Soft) }
            TextButton({ tagging = true }, Modifier.heightIn(min = 44.dp).testTag("tag-open")) {
                Text("+ " + t("Tag mood or era"), color = AccentText, fontSize = 13.sp) }
        }
    }
    if (tagging) TagSheet(stKey, station?.name ?: "", station?.col ?: stKey.substringBefore(':'),
        already = moodsOf(station, lists, stats)) { tagging = false }
}

private fun moodsOf(s: Station?, l: Moods.Lists, st: Stats.Data?) = s?.let { Moods.of(it, l, st?.tags ?: emptyMap()) } ?: emptyList()

/** "Which moods or eras fit?": tick from this language's list, or write one (up to 30 letters). */
@OptIn(ExperimentalMaterial3Api::class, ExperimentalLayoutApi::class)
@Composable
fun TagSheet(stKey: String, name: String, col: String, already: List<String>, close: () -> Unit) {
    val ctx = LocalContext.current
    val scope = rememberCoroutineScope()
    var lists by remember { mutableStateOf(Moods.mem ?: Moods.BUILT_IN) }
    var extra by remember { mutableStateOf<Map<String, List<String>>>(emptyMap()) }
    LaunchedEffect(Unit) { lists = Moods.get(ctx); extra = Stats.get(ctx)?.moodsExtra ?: emptyMap() }
    var picked by remember { mutableStateOf(setOf<String>()) }
    var own by remember { mutableStateOf("") }
    var busy by remember { mutableStateOf(false) }
    var msg by remember { mutableStateOf<String?>(null) }
    var sent by remember { mutableStateOf(false) }
    ModalBottomSheet(onDismissRequest = close, containerColor = Paper) {
        Column(Modifier.fillMaxWidth().verticalScroll(rememberScrollState()).padding(start = 22.dp, end = 22.dp, bottom = 26.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp)) {
            Label(name, color = GoldC, size = 11)
            Text(t("Which moods or eras fit?"), fontSize = 24.sp, fontWeight = FontWeight.Light, color = Title)
            if (sent) {
                Text(t("Thank you."), fontSize = 16.sp, color = Title)
                Button(close, Modifier.fillMaxWidth().heightIn(min = 52.dp)) { Text(t("Close")) }
            } else {
                Text(t("Tick the ones that fit this station. It helps other listeners find it."), fontSize = 14.sp, color = Soft)
                FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Moods.listFor(lists, col, extra).forEach { tag ->
                        val on = tag in picked || tag in already
                        FilterChip(on, { if (tag !in already) picked = if (tag in picked) picked - tag else picked + tag },
                            { Text(t(tag), fontSize = 14.sp) }, Modifier.heightIn(min = 44.dp),
                            enabled = tag !in already)
                    }
                }
                OutlinedTextField(own, { own = it.take(30) }, Modifier.fillMaxWidth(), singleLine = true,
                    label = { Text(t("Not in the list? Suggest one")) }, placeholder = { Text(t("e.g. Mappila songs")) })
                msg?.let { Text(it, color = Soft, fontSize = 14.sp) }
                Button({ busy = true; scope.launch {
                        msg = TagSuggest.send(ctx, stKey, picked.toList(), own); busy = false; if (msg == null) sent = true } },
                    Modifier.fillMaxWidth().heightIn(min = 52.dp), enabled = !busy && (picked.isNotEmpty() || own.isNotBlank())) {
                    Text(if (busy) t("Sending…") else t("Save")) }
            }
        }
    }
}

// ---------------------------------------------------------------- the Home tab

/** New in the lists within this many days → "New stations". */
const val NEW_DAYS = 45

internal fun newStations(list: List<Station>, today: java.time.LocalDate = java.time.LocalDate.now()): List<Station> =
    list.filter { s -> s.added.isNotBlank() && !s.offline && runCatching {
        java.time.temporal.ChronoUnit.DAYS.between(java.time.LocalDate.parse(s.added), today) <= NEW_DAYS }.getOrDefault(false) }
        .sortedByDescending { it.added }

internal fun topWeek(list: List<Station>, d: Stats.Data?) =
    list.filter { !it.offline && (d?.week?.get(it.key) ?: 0) > 0 }.sortedByDescending { d?.week?.get(it.key) ?: 0 }

internal fun mostLoved(list: List<Station>, d: Stats.Data?) =
    list.filter { !it.offline && (d?.hearts?.get(it.key) ?: 0) > 0 }.sortedByDescending { d?.hearts?.get(it.key) ?: 0 }

/** A tiny chip at the top of Home: Mine, All, or one language. The chosen one is filled. */
@Composable
private fun ScopeChip(text: String, on: Boolean, label: String, mod: Modifier = Modifier, onClick: () -> Unit) {
    // the whole 44 dp row takes the tap, but the press ripple shows only inside the pill (a rectangle behind it
    // looked like a shadow box; his report, 23 Dec 2026)
    val src = androidx.compose.runtime.remember { androidx.compose.foundation.interaction.MutableInteractionSource() }
    Box(mod.heightIn(min = 44.dp).clickable(src, null, onClickLabel = label, onClick = onClick).semantics { contentDescription = label; selected = on },
        contentAlignment = Alignment.Center) {
        Box(Modifier.clip(RoundedCornerShape(16.dp)).indication(src, androidx.compose.material3.ripple())
            .background(if (on) AccentText else androidx.compose.ui.graphics.Color.Transparent)
            .border(1.dp, if (on) AccentText else Line, RoundedCornerShape(16.dp)).padding(horizontal = 12.dp, vertical = 6.dp)) {
            Text(text, fontSize = 13.sp, maxLines = 1, color = if (!on) Title else if (Palettes.luma(AccentText) < 0.5f) androidx.compose.ui.graphics.Color.White else Paper) }
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun HomeTab(cols: List<Collection>, homeCol: String, stations: List<Station>, loading: Boolean, stats: Stats.Data?,
            recent: List<Recent.Item>, playing: Boolean = false, onPickLang: () -> Unit, onPlay: (List<Station>, Station) -> Unit,
            onRecent: (Recent.Item) -> Unit, onBrowse: (cat: String) -> Unit, oneLang: String = homeCol, onScope: (String) -> Unit = {}) {
    val ctx = LocalContext.current
    var lists by remember { mutableStateOf(Moods.mem ?: Moods.BUILT_IN) }
    var live by remember { mutableStateOf<Map<String, Int>>(emptyMap()) }
    LaunchedEffect(Unit) { lists = Moods.get(ctx) }
    LaunchedEffect(Unit) { while (true) { live = Live.counts(); kotlinx.coroutines.delay(Live.READ_MS) } }
    val langName = cols.find { it.id == oneLang }?.name ?: oneLang.replaceFirstChar { it.uppercase() }
    val hour = java.util.Calendar.getInstance().get(java.util.Calendar.HOUR_OF_DAY)
    Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(bottom = 20.dp).testTag("home"),
        verticalArrangement = Arrangement.spacedBy(24.dp)) {
        // the greeting, then Mine · All · one language at the right (2.11); on a narrow phone they go on the line below
        FlowRow(Modifier.fillMaxWidth().padding(start = 20.dp, end = 16.dp, top = 10.dp), horizontalArrangement = Arrangement.SpaceBetween,
            verticalArrangement = Arrangement.spacedBy(4.dp)) {
            Text(t(when (hour) { in 5..11 -> "Good morning"; in 12..16 -> "Good afternoon"; else -> "Good evening" }),
                fontSize = 28.sp, fontWeight = FontWeight.Light, color = Title)
            Row(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalAlignment = Alignment.CenterVertically) {
                ScopeChip(t("Mine"), homeCol == MYLANGS, t("All your languages"), Modifier.testTag("scope-mine")) { onScope(MYLANGS) }
                ScopeChip(t("All"), homeCol == ALL, t("Every language in the world"), Modifier.testTag("scope-all")) { onScope(ALL) }
                ScopeChip("$langName ▾", homeCol != MYLANGS && homeCol != ALL, "Language for Home: $langName. Change", Modifier.testTag("scope-lang"), onPickLang)
            }
        }
        // only while nothing plays: once a station is on, the bar at the bottom shows it (fixed 2.10.1)
        if (!playing) recent.firstOrNull()?.let { r ->
            Row(Modifier.padding(horizontal = 16.dp).fillMaxWidth().clip(RoundedCornerShape(18.dp)).background(Velvet)
                .clickable(onClickLabel = "Play ${r.station.name}") { onRecent(r) }.padding(14.dp),
                verticalAlignment = Alignment.CenterVertically) {
                StationLogo(r.station.key, 48, r.station.name)
                Column(Modifier.weight(1f)) {
                    Label(t("Continue listening"), color = GoldC, size = 10)
                    Text(r.station.name, color = androidx.compose.ui.graphics.Color.White, fontSize = 16.sp, maxLines = 1, overflow = TextOverflow.Ellipsis)
                }
                Box(Modifier.size(48.dp).border(1.5.dp, GoldC, CircleShape), contentAlignment = Alignment.Center) {
                    Icon(painterResource(R.drawable.ln_play), null, tint = GoldC, modifier = Modifier.size(20.dp)) }
            }
        }
        if (loading && stations.isEmpty()) ListEmpty(true) {}
        val top = remember(stations, stats) { topWeek(stations, stats).take(12) }
        if (top.isNotEmpty()) HomeRow(t("Top this week"), { onBrowse("heard") }) {
            top.forEachIndexed { i, s -> Tile(s, Listen.short((stats?.week?.get(s.key) ?: 0) * 60_000L) + " " + t("this week"), i + 1) { onPlay(top, s) } } }
        val loved = remember(stations, stats) { mostLoved(stations, stats).take(12) }
        if (loved.isNotEmpty()) HomeRow(t("Most loved"), { onBrowse("loved") }) {
            loved.forEach { s -> Tile(s, Hearts.label(stats?.hearts?.get(s.key) ?: 0)) { onPlay(loved, s) } } }
        val now = remember(stations, live) { stations.filter { (live[it.key] ?: 0) > 0 }.sortedByDescending { live[it.key] ?: 0 }.take(12) }
        if (now.isNotEmpty()) HomeRow(t("Listening now"), null) {
            now.forEach { s -> Tile(s, t("%s listening").replace("%s", (live[s.key] ?: 0).toString()), live = true) { onPlay(now, s) } } }
        val tags = remember(stations, stats, lists) { Moods.present(stations, lists, homeCol, stats?.tags ?: emptyMap(), stats?.moodsExtra ?: emptyMap()) }
        if (tags.isNotEmpty()) Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Text(t("Moods & eras"), Modifier.padding(horizontal = 20.dp), fontSize = 19.sp, color = Title)
            FlowRow(Modifier.padding(horizontal = 16.dp), horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                tags.forEach { (tag, n) ->
                    OutlinedButton({ onBrowse("tag:$tag") }, Modifier.heightIn(min = 44.dp).testTag("mood-$tag")) {
                        Text(t(tag), color = Title, fontSize = 14.sp); Text("  $n", color = Soft, fontSize = 12.sp) } }
            }
        }
        val fresh = remember(stations) { newStations(stations).take(12) }
        if (fresh.isNotEmpty()) HomeRow(t("New stations"), null) {
            fresh.forEach { s -> Tile(s, t("Added") + " " + shortDate(s.added), gold = true) { onPlay(fresh, s) } } }
        OutlinedButton({ onBrowse("all") }, Modifier.padding(horizontal = 16.dp).fillMaxWidth().heightIn(min = 52.dp)) {
            Text(when (homeCol) { MYLANGS -> t("Browse stations in all your languages"); ALL -> t("Browse every station")
                else -> t("Browse all %s stations").replace("%s", langName) } + " ›", color = AccentText, fontSize = 15.sp) }
    }
}

private fun shortDate(iso: String) = runCatching {
    java.time.LocalDate.parse(iso).format(java.time.format.DateTimeFormatter.ofPattern("d MMM", java.util.Locale.UK)) }.getOrDefault(iso)

@Composable
private fun HomeRow(title: String, onAll: (() -> Unit)?, content: @Composable RowScope.() -> Unit) {
    Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
        Row(Modifier.fillMaxWidth().padding(start = 20.dp, end = 8.dp), verticalAlignment = Alignment.CenterVertically) {
            Text(title, Modifier.weight(1f), fontSize = 19.sp, color = Title)
            if (onAll != null) TextButton(onAll, Modifier.heightIn(min = 44.dp)) { Text(t("See all") + " ›", color = AccentText, fontSize = 14.sp) }
        }
        Row(Modifier.horizontalScroll(rememberScrollState()).padding(horizontal = 16.dp), horizontalArrangement = Arrangement.spacedBy(12.dp), content = content)
    }
}

@Composable
private fun Tile(s: Station, sub: String, rank: Int = 0, live: Boolean = false, gold: Boolean = false, onPlay: () -> Unit) {
    Column(Modifier.width(116.dp).clip(RoundedCornerShape(16.dp)).clickable(onClickLabel = "Play ${s.name}", onClick = onPlay).padding(bottom = 4.dp),
        verticalArrangement = Arrangement.spacedBy(6.dp)) {
        Box {
            Box(Modifier.size(116.dp).clip(RoundedCornerShape(18.dp)).background(CardBg), contentAlignment = Alignment.Center) {
                StationLogo(s.key, 116, s.name, gap = false, corner = 18) }      // the logo fills the tile (his choice A, 13 Dec 2026)
            if (rank > 0) Text("$rank", Modifier.padding(8.dp).clip(RoundedCornerShape(10.dp)).background(Title).padding(horizontal = 8.dp, vertical = 2.dp),
                color = Paper, fontSize = 12.sp)
        }
        Text(s.name, fontSize = 14.sp, lineHeight = 17.sp, color = Title, maxLines = 2, overflow = TextOverflow.Ellipsis)
        if (sub.isNotBlank()) Row(verticalAlignment = Alignment.CenterVertically) {
            if (live) { Box(Modifier.size(7.dp).clip(CircleShape).background(Accent)); Spacer(Modifier.width(5.dp)) }
            Text(sub, fontSize = 12.sp, color = if (gold) GoldC else if (live) AccentText else Soft, maxLines = 1, overflow = TextOverflow.Ellipsis)
        }
    }
}
