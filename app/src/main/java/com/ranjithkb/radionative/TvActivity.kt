package com.ranjithkb.radionative

import android.content.ComponentName
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.BackHandler
import androidx.activity.compose.setContent
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.focusable
import androidx.compose.foundation.verticalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.scale
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.focus.focusProperties
import androidx.compose.foundation.focusGroup
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.media3.session.MediaController
import androidx.media3.session.SessionToken
import com.google.common.util.concurrent.MoreExecutors

/**
 * Radio Velvet on Android TV and Google TV (Nov 2026). Same app and same player service as the phone; this is the
 * big-screen, remote-control face of it: rows of stations (Velvet Selection, Favourites, then every language,
 * Malayalam first), arrows to move, OK to play, and a full-screen player. The remote's play / pause / next / previous
 * keys go straight to the player, like on the phone's lock screen. Always the dark look: TVs are watched in dim rooms.
 */
class TvActivity : ComponentActivity() {
    private var controller by mutableStateOf<MediaController?>(null)

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        Theme.tvDark = true
        Theme.load(this); DataSaver.load(this); DataUse.init(this); Lang.load(this)
        setContent {
            MaterialTheme(typography = PoppinsType, colorScheme = darkColorScheme(primary = Accent, background = Paper, surface = Paper,
                onSurface = Title, onBackground = Title)) {
                Surface(Modifier.fillMaxSize(), color = Paper) { TvApp(controller) }
            }
        }
    }

    override fun onStart() {
        super.onStart()
        val f = MediaController.Builder(this, SessionToken(this, ComponentName(this, PlaybackService::class.java))).buildAsync()
        f.addListener({ controller = f.get() }, MoreExecutors.directExecutor())
    }

    override fun onStop() { controller?.release(); controller = null; super.onStop() }
}

/** One row on the TV home screen. */
data class TvRow(val id: String, val title: String)

/** The rows, in order: Velvet Selection, Favourites (when there are any), then every language in the site's order. Pure. */
fun tvRows(cols: List<Collection>, hasFavs: Boolean): List<TvRow> =
    listOf(TvRow(PICKS, t("Velvet Selection"))) + (if (hasFavs) listOf(TvRow("_favs", t("Favourites"))) else emptyList()) +
        cols.map { TvRow(it.id, it.name) }

@Composable
fun TvApp(c: MediaController?) {
    val ctx = LocalContext.current
    val now = rememberNow(c)
    var cols by remember { mutableStateOf<List<Collection>>(emptyList()) }
    var favs by remember { mutableStateOf(Favs(ctx).all()) }
    var player by remember { mutableStateOf(false) }
    var lastCard by remember { mutableStateOf<String?>(null) }    // row id + station key the remote was on
    val places = androidx.compose.runtime.saveable.rememberSaveableStateHolder()      // how far down and along each list was (2.11)
    var screen by rememberSaveable { mutableStateOf(TV_STATIONS) }      // Stations · Favourites · Settings · Info (2.10.2)
    LaunchedEffect(Unit) { cols = Repo.collections(ctx) }
    fun langOf(s: Station) = cols.find { it.id == s.col }?.name ?: ""
    fun play(list: List<Station>, s: Station) {
        val ctl = c ?: return
        val live = list.filter { !it.offline || it.key == s.key }
        ctl.setMediaItems(live.map { it.toItem(langOf(it)) }, live.indexOfFirst { it.key == s.key }.coerceAtLeast(0), 0)
        ctl.prepare(); ctl.play()
        player = true
    }
    // Back on the rows: a TV has no notification to stop the radio from, so leaving the app stops it (2.10.2)
    val act = ctx as? android.app.Activity
    BackHandler(enabled = !player) { runCatching { c?.stop(); c?.clearMediaItems() }; act?.finish() }
    BackHandler(enabled = !player && screen != TV_STATIONS) { screen = TV_STATIONS }    // Back from a page: to Stations first
    Box(Modifier.fillMaxSize().background(Brush.verticalGradient(listOf(Color(0xFF2A1424), Paper)))) {
        // the player stays open while it's open, even for the moment between two stations (it used to drop back to
        // the rows then, so remote presses landed on hidden tiles: "clicks lost or random", 2.10.2)
        if (player) {
            BackHandler { player = false }
            TvPlayer(now, c, isFav = favs.any { "st|${it.key}" == now.id }, onFav = {
                val key = now.id?.removePrefix("st|")
                (Favs(ctx).all().find { it.key == key } ?: run {
                    // not a favourite yet: build it from what's playing
                    val ex = c?.currentMediaItem?.mediaMetadata?.extras
                    val streams = ex?.getStringArrayList("streams")
                    if (key == null || streams == null) null
                    else Station(key.substringAfter(':'), ex.getString("station") ?: "", "", streams, col = key.substringBefore(':'))
                })?.let { Favs(ctx).toggle(it); favs = Favs(ctx).all() }
            })
        } else places.SaveableStateProvider("home") { TvHome(cols, favs, now, lastCard, onFocusCard = { lastCard = it }, onOpenPlayer = { player = true },
            screen = screen, onScreen = { screen = it }, onFavsChanged = { favs = Favs(ctx).all() }) { list, s -> play(list, s) } }
    }
}

@OptIn(androidx.compose.ui.ExperimentalComposeUiApi::class)
@Composable
fun TvHome(cols: List<Collection>, favs: List<Station>, now: NowState, lastCard: String? = null, onFocusCard: (String) -> Unit = {},
           onOpenPlayer: () -> Unit, screen: String = TV_STATIONS, onScreen: (String) -> Unit = {}, onFavsChanged: () -> Unit = {},
           load: (suspend (String) -> List<Station>)? = null, play: (List<Station>, Station) -> Unit) {
    val ctx = LocalContext.current
    val first = remember { FocusRequester() }
    // A TV is driven by the remote: make sure Compose is in remote (keyboard) mode, where tiles can take focus,
    // even on boxes that report a touchscreen.
    val input = androidx.compose.ui.platform.LocalInputModeManager.current
    LaunchedEffect(Unit) { runCatching {
        input.requestInputMode(androidx.compose.ui.input.InputMode.Keyboard) } }
    val rows = remember(cols, favs.isNotEmpty()) { tvRows(cols, favs.isNotEmpty()) }
    val rowMemory = rememberSaveable(saver = androidx.compose.runtime.saveable.Saver<androidx.compose.runtime.snapshots.SnapshotStateMap<String, String>, HashMap<String, String>>(
        save = { HashMap(it) }, restore = { androidx.compose.runtime.mutableStateMapOf<String, String>().apply { putAll(it) } })) {
        androidx.compose.runtime.mutableStateMapOf<String, String>() }   // row id -> station key
    val places = androidx.compose.runtime.saveable.rememberSaveableStateHolder()      // each page keeps its place (2.11)
    Column(Modifier.fillMaxSize().padding(start = 34.dp, top = 28.dp)) {
        Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.padding(start = 14.dp, end = 48.dp)) {
            Icon(painterResource(R.drawable.ic_logo_mark), null, Modifier.size(40.dp), tint = GoldC)
            Text("RADIO VELVET", Modifier.padding(start = 14.dp), fontSize = 22.sp, letterSpacing = 8.sp, color = Title, fontWeight = FontWeight.Medium)
            // the pages, for the remote (2.10.2: "only tiles, no settings, favourites or info" on Fire TV)
            // coming up into the buttons always lands on the page you're on, so up then right is predictable (2.10.2)
            val pageReq = remember { TV_PAGES.associate { it.first to FocusRequester() } }
            Row(Modifier.padding(start = 36.dp).focusProperties { enter = { pageReq[screen] ?: FocusRequester.Default } }.focusGroup(),
                horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                TV_PAGES.forEach { (id, label) -> TvChip(t(label), selected = screen == id, mod = Modifier.focusRequester(pageReq.getValue(id))) { onScreen(id) } }
            }
            Spacer(Modifier.weight(1f))
            if (now.id != null) TvChip((if (now.playing) "▶  " else "❚❚  ") + (now.md.extras?.getString("station") ?: now.md.station ?: ""), onClick = onOpenPlayer)
        }
        when (screen) {
            TV_FAVS -> places.SaveableStateProvider(TV_FAVS) { TvFavourites(favs, now) { s -> play(favs, s) } }
            TV_SETTINGS -> TvSettings(onFavsChanged)
            TV_INFO -> TvInfo(cols.size, favs.size)
        }
        if (screen == TV_STATIONS) places.SaveableStateProvider(TV_STATIONS) { LazyColumn(Modifier.fillMaxSize().padding(top = 18.dp), contentPadding = PaddingValues(bottom = 60.dp),
            verticalArrangement = Arrangement.spacedBy(22.dp)) {
            items(rows, key = { it.id }) { r ->
                var list by remember(r.id) { mutableStateOf<List<Station>?>(null) }
                LaunchedEffect(r.id, favs) {
                    list = (if (r.id == "_favs") favs else load?.invoke(r.id) ?: if (r.id == PICKS) Repo.picks(ctx) else Repo.stations(ctx, r.id)).filter { !it.offline }
                }
                Column {
                    Text(r.title, fontSize = 20.sp, color = Title, fontWeight = FontWeight.Medium, modifier = Modifier.padding(start = 14.dp, bottom = 4.dp))
                    val l = list
                    if (l == null) Text(t("Loading…"), color = Soft, fontSize = 15.sp, modifier = Modifier.padding(start = 14.dp).height(96.dp))
                    // each row remembers the tile the remote was on; coming back into the row (up or down) goes straight to
                    // it, so the path retraces (2.10.2). Only tiles can hold focus, never the row itself.
                    else {
                    val reqs = remember(r.id) { mutableMapOf<String, FocusRequester>() }   // only tiles on screen now
                    LazyRow(Modifier.focusProperties { enter = { rowMemory[r.id]?.let { reqs[it] } ?: FocusRequester.Default } }.focusGroup(),
                        horizontalArrangement = Arrangement.spacedBy(16.dp),
                        contentPadding = PaddingValues(start = 14.dp, end = 48.dp, top = 10.dp, bottom = 10.dp)) {
                        items(l, key = { it.key }) { s ->
                            val id = r.id + "|" + s.key
                            val req = remember(s.key) { FocusRequester() }
                            DisposableEffect(s.key) { reqs[s.key] = req; onDispose { reqs.remove(s.key) } }
                            // the remote starts on the card it was on (coming back from the player), else the very first one
                            val isStart = if (lastCard != null) id == lastCard else r.id == rows.first().id && s == l.first()
                            TvCard(s, r.title, playing = now.id == "st|${s.key}",
                                mod = (if (isStart) Modifier.focusRequester(first) else Modifier).focusRequester(req)
                                    .onFocusChanged { if (it.isFocused) { rowMemory[r.id] = s.key; onFocusCard(id) } }) { play(l, s) }
                            if (isStart) LaunchedEffect(Unit) { runCatching { first.requestFocus() } }
                        }
                    }
                    }
                }
            }
        } }
    }
}

/** A station tile: grows a little and lights up in gold when the remote is on it. */
@Composable
fun TvCard(s: Station, row: String, playing: Boolean, mod: Modifier = Modifier, onClick: () -> Unit) {
    var focused by remember { mutableStateOf(false) }
    val k by animateFloatAsState(if (focused) 1.08f else 1f, label = "tvcard")
    Column(mod.width(220.dp).height(112.dp).scale(k).clip(RoundedCornerShape(14.dp))
        .background(if (focused) AccentSoft else Paper2)
        .border(if (focused) 3.dp else 1.dp, if (focused) GoldC else Line, RoundedCornerShape(14.dp))
        .onFocusChanged { focused = it.isFocused }
        .clickable(onClickLabel = t("Play")) { onClick() }
        .semantics { contentDescription = s.name + (if (playing) ", " + t("Now playing") else "") }
        .padding(16.dp), verticalArrangement = Arrangement.SpaceBetween) {
        Text(s.name, fontSize = 18.sp, color = Title, maxLines = 2, overflow = TextOverflow.Ellipsis, fontWeight = FontWeight.Medium)
        Row(verticalAlignment = Alignment.CenterVertically) {
            if (playing) Box(Modifier.size(8.dp).clip(CircleShape).background(GoldC))
            Text(listOf(if (playing) t("Now playing") else "", s.geoNote)
                .filter { it.isNotBlank() }.joinToString(" · ").ifBlank { row },
                Modifier.padding(start = if (playing) 8.dp else 0.dp), fontSize = 13.sp, color = if (playing) GoldC else Soft, maxLines = 1)
        }
    }
}

@Composable
fun TvChip(text: String, selected: Boolean = false, mod: Modifier = Modifier, onClick: () -> Unit) {
    var focused by remember { mutableStateOf(false) }
    Box(mod.clip(RoundedCornerShape(24.dp)).background(if (focused) AccentSoft else if (selected) Paper2 else Color.Transparent)
        .border(if (focused) 2.dp else 1.dp, if (focused || selected) GoldC else Line, RoundedCornerShape(24.dp))
        .onFocusChanged { focused = it.isFocused }.clickable(onClickLabel = text) { onClick() }
        .padding(horizontal = 18.dp, vertical = 10.dp)) { Text(text, color = if (selected && !focused) GoldC else Title, fontSize = 16.sp, maxLines = 1) }
}

/** The full-screen player: cover, station, song and big buttons for the remote. Back returns to the rows. */
@OptIn(androidx.compose.ui.ExperimentalComposeUiApi::class)
@Composable
fun TvPlayer(now: NowState, c: MediaController?, isFav: Boolean, onFav: () -> Unit) {
    val playBtn = remember { FocusRequester() }
    val input = androidx.compose.ui.platform.LocalInputModeManager.current
    LaunchedEffect(Unit) { runCatching {
        input.requestInputMode(androidx.compose.ui.input.InputMode.Keyboard); playBtn.requestFocus() } }
    val station = now.md.extras?.getString("station") ?: now.md.station?.toString() ?: ""
    val song = now.md.title?.toString()?.takeIf { it != station }
    Row(Modifier.fillMaxSize().padding(64.dp), verticalAlignment = Alignment.CenterVertically) {
        Box(Modifier.size(340.dp).clip(RoundedCornerShape(20.dp)).background(ArtBg), contentAlignment = Alignment.Center) {
            val bmp = artBitmap(now.md.artworkUri?.toString()?.takeUnless(CarArt::isStationArt))   // song covers only, never station logos
            if (bmp != null) androidx.compose.foundation.Image(bmp.asImageBitmap(), null, Modifier.fillMaxSize(), contentScale = ContentScale.Crop)
            else Icon(painterResource(R.drawable.ic_logo_mark), null, Modifier.size(150.dp), tint = GoldC)
        }
        Column(Modifier.padding(start = 56.dp).weight(1f)) {
            Text((now.md.extras?.getString("lang") ?: "").uppercase(), fontSize = 16.sp, letterSpacing = 4.sp, color = GoldC)
            Text(station, fontSize = 44.sp, color = Title, fontWeight = FontWeight.Medium, maxLines = 2, modifier = Modifier.padding(top = 6.dp))
            Text(song ?: when { now.buffering -> t("Connecting…"); now.playing -> t("Live"); else -> "" }, fontSize = 24.sp,
                color = InkSoft, maxLines = 2, modifier = Modifier.padding(top = 10.dp))
            now.error?.let { Text(t(it), fontSize = 18.sp, color = AccentText, modifier = Modifier.padding(top = 10.dp)) }
            Row(Modifier.padding(top = 36.dp), horizontalArrangement = Arrangement.spacedBy(20.dp)) {
                TvButton("⏮", t("Previous station")) { c?.seekToPrevious() }
                TvButton(if (now.playing) "❚❚" else "▶", if (now.playing) t("Pause") else t("Play"), Modifier.focusRequester(playBtn), big = true) {
                    if (c?.isPlaying == true) c.pause() else { c?.prepare(); c?.play() } }
                TvButton("⏭", t("Next station")) { c?.seekToNext() }
                TvButton(if (isFav) "♥" else "♡", if (isFav) t("Remove from favourites") else t("Add to favourites"), onClick = onFav)
            }
            // press to step through the sound presets
            val ctx = LocalContext.current
            var preset by remember { mutableStateOf(TvSound.current(ctx)) }
            Box(Modifier.padding(top = 22.dp)) {
                TvChip(t("Equaliser") + ": " + t(preset)) { preset = TvSound.next(preset); TvSound.pick(ctx, preset) } }
        }
    }
}

@Composable
fun TvButton(icon: String, label: String, mod: Modifier = Modifier, big: Boolean = false, onClick: () -> Unit) {
    var focused by remember { mutableStateOf(false) }
    val size = if (big) 96.dp else 76.dp
    Box(mod.size(size).scale(if (focused) 1.1f else 1f).clip(CircleShape).background(if (focused) GoldC else Paper2)
        .border(1.dp, if (focused) GoldC else Line, CircleShape)
        .onFocusChanged { focused = it.isFocused }.clickable(onClickLabel = label) { onClick() }
        .semantics { contentDescription = label }, contentAlignment = Alignment.Center) {
        Text(icon, fontSize = if (big) 34.sp else 26.sp, color = if (focused) Color(0xFF2A1424) else Title)
    }
}

const val TV_STATIONS = "stations"; const val TV_FAVS = "favs"; const val TV_SETTINGS = "settings"; const val TV_INFO = "info"
val TV_PAGES = listOf(TV_STATIONS to "Stations", TV_FAVS to "Favourites", TV_SETTINGS to "Settings", TV_INFO to "Info")

/** Favourites on the TV: big tiles in a grid, four across. */
@Composable
fun TvFavourites(favs: List<Station>, now: NowState, play: (Station) -> Unit) {
    val first = remember { FocusRequester() }
    var last by rememberSaveable { mutableStateOf<String?>(null) }      // the tile the remote was on, for coming back from the player
    val start = remember(favs) { last?.takeIf { k -> favs.any { it.key == k } } ?: favs.firstOrNull()?.key }
    Column(Modifier.fillMaxSize().padding(start = 14.dp, top = 26.dp, end = 48.dp)) {
        Text(t("Favourites"), fontSize = 30.sp, color = Title, fontWeight = FontWeight.Medium)
        if (favs.isEmpty())
            Text(t("No favourites yet. Open a station and press ♡ to keep it here."), fontSize = 20.sp, color = InkSoft,
                modifier = Modifier.padding(top = 14.dp))
        else androidx.compose.foundation.lazy.grid.LazyVerticalGrid(androidx.compose.foundation.lazy.grid.GridCells.Fixed(4),
            Modifier.padding(top = 18.dp), contentPadding = PaddingValues(top = 10.dp, bottom = 60.dp),
            horizontalArrangement = Arrangement.spacedBy(18.dp), verticalArrangement = Arrangement.spacedBy(18.dp)) {
            items(favs.size, key = { favs[it].key }) { i ->
                val s = favs[i]
                TvCard(s, t("Favourites"), playing = now.id == "st|${s.key}",
                    mod = (if (s.key == start) Modifier.focusRequester(first) else Modifier).fillMaxWidth()
                        .onFocusChanged { if (it.isFocused) last = s.key }) { play(s) }
            }
        }
    }
    LaunchedEffect(favs.isNotEmpty()) { if (favs.isNotEmpty()) runCatching { first.requestFocus() } }
}

/** The equaliser on a TV: one press per preset, no sliders (2.11). "Normal" leaves the sound untouched. */
object TvSound {
    fun current(ctx: android.content.Context) = if (Eq.on(ctx)) Eq.preset(ctx) else "Normal"
    fun pick(ctx: android.content.Context, preset: String) = Eq.save(ctx, preset != "Normal", preset, Eq.PRESETS.getValue(preset).copyOf())
    /** The next preset round the list. Pure. */
    fun next(preset: String): String = Eq.PRESETS.keys.toList().let { l -> l[(l.indexOf(preset) + 1) % l.size] }
}

/** One setting on the TV: its name, then its choices as big buttons; the chosen one is outlined in gold. */
@Composable
fun TvSetting(label: String, note: String?, options: List<Pair<String, String>>, chosen: String, mod: Modifier = Modifier, pick: (String) -> Unit) {
    Column(Modifier.padding(bottom = 26.dp)) {
        Text(label, fontSize = 22.sp, color = Title, fontWeight = FontWeight.Medium)
        if (note != null) Text(note, fontSize = 16.sp, color = Soft, modifier = Modifier.padding(top = 2.dp))
        Row(Modifier.padding(top = 12.dp).focusGroup(), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            options.forEachIndexed { i, (id, text) ->
                TvChip(text, selected = id == chosen, mod = if (i == 0) mod else Modifier) { pick(id) }
            }
        }
    }
}

/** Settings that make sense on a TV: the app's language, a sleep timer and even volume. */
@Composable
fun TvSettings(onChanged: () -> Unit = {}) {
    val ctx = LocalContext.current
    val act = ctx as? android.app.Activity
    val first = remember { FocusRequester() }
    var even by remember { mutableStateOf(Theme.prefs(ctx).getBoolean("evenVolume", true)) }
    val sleepLeft = if (SleepTimer.at > 0) ((SleepTimer.at - System.currentTimeMillis()) / 60_000L).toInt() + 1 else 0
    Column(Modifier.fillMaxSize().verticalScroll(androidx.compose.foundation.rememberScrollState())
        .padding(start = 14.dp, top = 26.dp, end = 48.dp, bottom = 60.dp)) {
        Text(t("Settings"), fontSize = 30.sp, color = Title, fontWeight = FontWeight.Medium, modifier = Modifier.padding(bottom = 22.dp))
        TvSetting(t("App language"), null, Lang.CODES.map { it to (Lang.NAMES_EN[it] ?: it) }, Lang.code, Modifier.focusRequester(first)) {
            Lang.set(ctx, it); act?.recreate()
        }
        TvSetting(t("Sleep timer"), if (sleepLeft > 0) t("The radio stops in about %d min").replace("%d", sleepLeft.toString()) else null,
            listOf("0" to t("Off"), "15" to "15 min", "30" to "30 min", "60" to "1 h", "90" to "1 h 30"),
            if (SleepTimer.at == 0L) "0" else "") { m -> if (m == "0") SleepTimer.off() else SleepTimer.set(m.toInt()) }
        var preset by remember { mutableStateOf(TvSound.current(ctx)) }
        TvSetting(t("Equaliser"), null, Eq.PRESETS.keys.map { it to t(it) }, preset) { preset = it; TvSound.pick(ctx, it) }
        TvSetting(t("Even volume"), t("Quiet and loud stations play at about the same level"),
            listOf("on" to t("On"), "off" to t("Off")), if (even) "on" else "off") {
            even = it == "on"; Theme.prefs(ctx).edit().putBoolean("evenVolume", even).apply(); EvenVolume.on = even; onChanged()
        }
    }
    LaunchedEffect(Unit) { runCatching { first.requestFocus() } }
}

/** About the app, on the TV. Nothing to press: the remote stays on the page buttons. */
@Composable
fun TvInfo(languages: Int, favourites: Int) {
    val ctx = LocalContext.current
    Column(Modifier.fillMaxSize().padding(start = 14.dp, top = 26.dp, end = 48.dp).focusable()) {
        Text("Radio Velvet", fontSize = 30.sp, color = Title, fontWeight = FontWeight.Medium)
        Text(t("Elegant sounds, always free"), fontSize = 20.sp, color = GoldC, modifier = Modifier.padding(top = 4.dp))
        val lines = listOf(
            t("Version") to appVersion(ctx),
            t("Stations") to t("%d languages").replace("%d", languages.toString()),
            t("Favourites on this TV") to favourites.toString(),
            t("On your phone") to t("Radio Velvet on Google Play"),
            t("Questions or a station to add") to "hello@ranjithkb.com",
            t("Website") to "ranjithkb.com/radio")
        Column(Modifier.padding(top = 26.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
            lines.forEach { (k, v) ->
                Row { Text(k, fontSize = 19.sp, color = Soft, modifier = Modifier.width(320.dp)); Text(v, fontSize = 19.sp, color = Title) }
            }
        }
        Text(t("Press Back to return to the stations."), fontSize = 16.sp, color = Soft, modifier = Modifier.padding(top = 30.dp))
    }
}
