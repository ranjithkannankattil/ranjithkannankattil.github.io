package com.ranjithkb.radionative

import android.Manifest
import android.content.ComponentName
import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.os.Build
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.Image
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontStyle
import androidx.compose.ui.text.style.TextAlign
import sh.calvin.reorderable.ReorderableItem
import sh.calvin.reorderable.rememberReorderableLazyListState
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.combinedClickable
import androidx.compose.foundation.gestures.detectHorizontalDragGestures
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material.icons.outlined.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.zIndex
import androidx.compose.ui.draw.shadow
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import androidx.lifecycle.lifecycleScope
import androidx.media3.common.MediaMetadata
import androidx.media3.common.Player
import androidx.media3.session.MediaController
import androidx.media3.session.SessionCommand
import androidx.media3.session.SessionToken
import com.google.common.util.concurrent.MoreExecutors
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.coroutines.flow.collectLatest
import kotlinx.coroutines.withContext
import java.net.URL

/** Colours of the chosen theme (Settings), light or dark. */
internal val Paper get() = Theme.pal.paper
internal val Paper2 get() = Theme.pal.paper2
internal val Ink get() = Theme.pal.ink
internal val InkSoft get() = Theme.pal.inkSoft
internal val Accent get() = Theme.pal.accent
internal val AccentSoft get() = Theme.pal.accentSoft
internal val Velvet get() = Theme.pal.bar
private val Gold get() = Theme.pal.gold

/** Signed-in name (null = signed out) and a counter that bumps when favourites change from the account. */
object Session { var name by mutableStateOf<String?>(null); var favsVersion by mutableIntStateOf(0); var busy by mutableStateOf(false); var noteShown = false }

private val T = Typography()
val PoppinsType: Typography get() = Typography(
    displayLarge = T.displayLarge.copy(fontFamily = Poppins), displayMedium = T.displayMedium.copy(fontFamily = Poppins),
    displaySmall = T.displaySmall.copy(fontFamily = Poppins), headlineLarge = T.headlineLarge.copy(fontFamily = Poppins),
    headlineMedium = T.headlineMedium.copy(fontFamily = Poppins), headlineSmall = T.headlineSmall.copy(fontFamily = Poppins),
    titleLarge = T.titleLarge.copy(fontFamily = Poppins), titleMedium = T.titleMedium.copy(fontFamily = Poppins),
    titleSmall = T.titleSmall.copy(fontFamily = Poppins), bodyLarge = T.bodyLarge.copy(fontFamily = Poppins, fontSize = 15.sp, lineHeight = 22.sp),
    bodyMedium = T.bodyMedium.copy(fontFamily = Poppins, fontSize = 14.sp), bodySmall = T.bodySmall.copy(fontFamily = Poppins),
    labelLarge = T.labelLarge.copy(fontFamily = Poppins), labelMedium = T.labelMedium.copy(fontFamily = Poppins),
    labelSmall = T.labelSmall.copy(fontFamily = Poppins))

class MainActivity : ComponentActivity() {
    private var controller by mutableStateOf<MediaController?>(null)

    override fun onNewIntent(intent: android.content.Intent) {
        super.onNewIntent(intent); setIntent(intent); handleSignIn(intent)
        controller?.let { playShortcut(it) }     // a home-screen shortcut tapped while the app was already open
    }

    /** A home-screen shortcut (2.13) opened the app: play its station, once. */
    private fun playShortcut(c: MediaController): Boolean {
        val (s, lang) = Shortcuts.stationOf(intent) ?: return false
        intent?.action = null                       // turning the phone or coming back mustn't start it again
        c.setMediaItems(listOf(s.toItem(lang)), 0, 0); c.prepare(); c.play()
        return true
    }

    private fun handleSignIn(intent: android.content.Intent?) {
        val u = intent?.data ?: return
        if (u.scheme?.startsWith("com.ranjithkb.radio") != true || u.host != "auth") return
        val q = android.net.Uri.parse("x://x?" + (u.encodedFragment ?: ""))
        val id = q.getQueryParameter("id_token") ?: ""; val at = q.getQueryParameter("access_token") ?: ""
        if (id.isEmpty() && at.isEmpty()) { android.widget.Toast.makeText(this, "Sign-in cancelled", android.widget.Toast.LENGTH_SHORT).show(); return }
        Session.busy = true
        lifecycleScope.launch {
            try {
                Account.finishSignIn(this@MainActivity, id, at)
                Account.sync(this@MainActivity, Favs(this@MainActivity))
                Session.name = Account.name(this@MainActivity); Session.favsVersion++
                android.widget.Toast.makeText(this@MainActivity, "Signed in — favourites saved to your account", android.widget.Toast.LENGTH_LONG).show()
            } catch (e: Exception) {
                android.widget.Toast.makeText(this@MainActivity, "Couldn't sign in — please try again", android.widget.Toast.LENGTH_LONG).show()
            } finally { Session.busy = false }
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        // On a TV (Fire TV, Google TV) the phone screens can't be used with a remote: always open the TV app instead.
        // Fire TV's Downloader "Open" button and some launchers start this phone screen (his report, 6 Dec 2026). 2.10.2
        if (isTv(this)) { startActivity(android.content.Intent(this, TvActivity::class.java)
            .addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK)); finish(); return }
        freshLaunch = savedInstanceState == null
        enableEdgeToEdge()
        if (Build.VERSION.SDK_INT >= 33) requestPermissions(arrayOf(Manifest.permission.POST_NOTIFICATIONS), 1)
        Session.name = Account.name(this)
        handleSignIn(intent)
        Theme.load(this); CarArt.init(this); DataSaver.load(this); DataUse.init(this); Lang.load(this)
        Crash.sendSaved(this, lifecycleScope)
        setContent {
            val sysDark = androidx.compose.foundation.isSystemInDarkTheme()
            SideEffect { Theme.sysDark = sysDark }
            if (Theme.sysDark != sysDark) Theme.sysDark = sysDark   // first frame: before anything is drawn
            val view = androidx.compose.ui.platform.LocalView.current
            SideEffect {   // status bar and navigation bar icons follow the app's light / dark choice, not just the phone's
                androidx.core.view.WindowCompat.getInsetsController(window, view).apply {
                    isAppearanceLightStatusBars = !Theme.dark; isAppearanceLightNavigationBars = !Theme.dark } }
            val scheme = if (Theme.dark) darkColorScheme(primary = Accent, onPrimary = Color.White, background = Paper,
                surface = Paper, onSurface = Ink, onBackground = Ink, secondaryContainer = AccentSoft, onSecondaryContainer = Ink,
                surfaceVariant = Paper2, onSurfaceVariant = InkSoft, outline = InkSoft, surfaceContainer = Paper2,
                surfaceContainerHigh = Paper2, surfaceContainerHighest = AccentSoft)
                else lightColorScheme(primary = Accent, onPrimary = Color.White, background = Paper,
                surface = Paper, onSurface = Ink, onBackground = Ink, secondaryContainer = AccentSoft,
                surfaceVariant = Paper2, outline = InkSoft)
            val d = androidx.compose.ui.platform.LocalDensity.current
            // Settings → Text size scales every text evenly, on top of the phone's own font size
            androidx.compose.runtime.CompositionLocalProvider(androidx.compose.ui.platform.LocalDensity provides
                androidx.compose.ui.unit.Density(d.density, d.fontScale * Theme.textScale)) {
                MaterialTheme(typography = PoppinsType, colorScheme = scheme) {
                    Surface(Modifier.fillMaxSize(), color = Paper) { App(controller) }
                }
            }
        }
    }

    /** Set when the app is opened afresh: "Play the last station on opening" may start it. */
    private var freshLaunch = false
    /** When the app last went out of sight (0 = never). Coming back after [AWAY_MS] also counts as opening it. */
    private var stoppedAt = 0L

    override fun onStart() {
        super.onStart()
        // "opening the app" = a fresh start, or coming back after being away a while (Back now only sends the app
        // to the background, so reopening it isn't a fresh start; he found the setting did nothing, 27 Nov 2026).
        // A quick return (a sign-in page, the share sheet, turning the phone) doesn't count.
        val opened = freshLaunch || (stoppedAt > 0 && android.os.SystemClock.elapsedRealtime() - stoppedAt > AWAY_MS)
        freshLaunch = false
        val token = SessionToken(this, ComponentName(this, PlaybackService::class.java))
        val f = MediaController.Builder(this, token).buildAsync()
        f.addListener({ val c = f.get(); controller = c
            if (playShortcut(c)) return@addListener
            if (opened && shouldAutoPlay(Theme.prefs(this).getBoolean("autoPlay", false), c.isPlaying, intent?.data != null,
                    intent?.action)) {
                AutoPlayLog.last = if (c.mediaItemCount > 0) "play" else "resume"
                // paused with the station still loaded: just play it; nothing loaded: bring back the last station
                if (c.mediaItemCount > 0) c.play()
                else c.sendCustomCommand(SessionCommand(PlaybackService.RESUME, android.os.Bundle.EMPTY), android.os.Bundle.EMPTY)
            } }, MoreExecutors.directExecutor())
    }

    override fun onStop() {
        Lang.applyToPhone(this)   // a language picked in Settings reaches the phone now, out of sight (no flash)
        stoppedAt = android.os.SystemClock.elapsedRealtime()
        // the stations offered when the app icon is held: first favourites, then recent ones (2.13)
        val app = applicationContext
        lifecycleScope.launch(Dispatchers.IO) { Shortcuts.update(app) { st -> st.col.replace('-', ' ').replaceFirstChar { it.uppercase() } } }
        controller?.release(); controller = null
        super.onStop()
    }

    companion object {
        const val AWAY_MS = 20_000L
        /** Pure, so it can be tested: start the last station when the app is opened? */
        // (an alarm opens the app with its own action, and a ringing alarm is already playing)
        fun shouldAutoPlay(on: Boolean, playing: Boolean, openedByLink: Boolean, action: String?) =
            on && !playing && !openedByLink && action in listOf(null, android.content.Intent.ACTION_MAIN)
    }
}

/** What the player is doing, as Compose state. */
class NowState(val c: MediaController?) {
    var playing by mutableStateOf(c?.isPlaying == true)
    var buffering by mutableStateOf(false)
    var md by mutableStateOf(c?.mediaMetadata ?: MediaMetadata.EMPTY)
    var id by mutableStateOf(c?.currentMediaItem?.mediaId)
    var error by mutableStateOf<String?>(null)
}

@Composable
fun rememberNow(c: MediaController?): NowState {
    val s = remember(c) { NowState(c) }
    DisposableEffect(c) {
        val l = object : Player.Listener {
            override fun onEvents(p: Player, e: Player.Events) {
                s.playing = p.isPlaying; s.md = p.mediaMetadata; s.id = p.currentMediaItem?.mediaId
                s.buffering = p.playbackState == Player.STATE_BUFFERING
                s.error = p.playerError?.let { "Station not answering — try another" }
            }
        }
        c?.addListener(l)
        onDispose { c?.removeListener(l) }
    }
    return s
}

@Composable
fun App(c: MediaController?) {
    val ctx = LocalContext.current
    val prefs = remember { ctx.getSharedPreferences("app", Context.MODE_PRIVATE) }
    val favs = remember { Favs(ctx) }
    var favList by remember { mutableStateOf(favs.all()) }
    var ownFromFavs by remember { mutableStateOf(false) }
    AppNote()
    val scope = rememberCoroutineScope()
    fun refreshFavs() {
        favList = favs.all()
        if (Account.signedIn(ctx)) scope.launch { try { Account.saveFavs(ctx, favList.map { it.key }) } catch (e: Exception) { } }
    }
    LaunchedEffect(Session.favsVersion) { favList = favs.all() }
    LaunchedEffect(Unit) {
        if (Account.signedIn(ctx)) try { Account.sync(ctx, favs); favList = favs.all() } catch (e: Exception) { }
        // favourites whose station has been taken off the lists (e.g. it played the wrong language) are removed
        val gone = ArrayList<Station>()
        favs.all().groupBy { it.col }.forEach { (c, l) ->
            val fresh = Repo.stations(ctx, c, fresh = true)
            if (fresh.isNotEmpty()) gone += l.filter { s -> fresh.none { it.id == s.id } }
        }
        if (gone.isNotEmpty()) {
            gone.forEach { favs.remove(it.key) }; refreshFavs()
            android.widget.Toast.makeText(ctx, "Removed from favourites (no longer listed): " + gone.joinToString(", ") { it.name },
                android.widget.Toast.LENGTH_LONG).show()
        }
    }
    var update by remember { mutableStateOf<Update?>(null) }
    LaunchedEffect(Unit) { update = checkUpdate(ctx) }
    var cols by remember { mutableStateOf<List<Collection>>(emptyList()) }
    var colId by remember { mutableStateOf(prefs.getString("col", "malayalam")!!) }
    var lastCol by remember { mutableStateOf(prefs.getString("lastCol", "malayalam")!!) }
    LaunchedEffect(lastCol) { prefs.edit().putString("lastCol", lastCol).apply() }
    // languages you've listened to, most recent first (shown as quick buttons on Stations)
    var recent by remember { mutableStateOf(prefs.getString("recent", "")!!.split(',').filter { it.isNotBlank() }) }
    // languages pinned to the row, in the listener's own order (always shown)
    // Malayalam is pinned for you at the start (2.10); it can be unpinned or moved like any other language
    var pinned by remember { mutableStateOf((prefs.getString("pinned", null) ?: "malayalam").split(',').filter { it.isNotBlank() }) }
    val myLangs = pinned.filter { id -> cols.isEmpty() || cols.any { it.id == id } }.take(Welcome.MAX)      // "Mine" (2.11)
    fun savePins(l: List<String>) { pinned = l; prefs.edit().putString("pinned", l.joinToString(",")).apply() }
    fun saveRecent(l: List<String>) { recent = l; prefs.edit().putString("recent", l.joinToString(",")).apply() }
    LaunchedEffect(colId) {
        if (colId != PICKS && colId != ALL && colId != MYLANGS) saveRecent((listOf(colId) + recent.filter { it != colId }).take(5))
    }
    var pillMenu by remember { mutableStateOf<Collection?>(null) }
    var arrangePins by remember { mutableStateOf(false) }
    var stations by remember { mutableStateOf<List<Station>>(emptyList()) }
    var loading by remember { mutableStateOf(true) }
    // tabs: 3 Home (2.10, where the app opens), 0 Stations, 1 Favourites, 2 You
    var tab by androidx.compose.runtime.saveable.rememberSaveable { mutableIntStateOf(HOME) }
    var cat by remember { mutableStateOf("all") }
    var q by remember { mutableStateOf("") }
    var pickLang by remember { mutableStateOf(false) }
    var full by remember { mutableStateOf(false) }
    val now = rememberNow(c)

    // "Try again" and the automatic retry below bump this to load the list again
    var reload by remember { mutableIntStateOf(0) }
    // a kind to open on Stations after Home's "See all" / a mood, once that language's list has loaded
    var pendingCat by remember { mutableStateOf<String?>(null) }
    LaunchedEffect(reload) { if (cols.isEmpty()) cols = Repo.collections(ctx) }
    LaunchedEffect(colId, reload, if (colId == MYLANGS) myLangs else null) {
        loading = true; if (reload == 0) cat = "all"; prefs.edit().putString("col", colId).apply()
        stations = when (colId) { PICKS -> Repo.picks(ctx); ALL -> Repo.allStations(ctx, cols.ifEmpty { Repo.collections(ctx) })
            MYLANGS -> Repo.several(ctx, myLangs); else -> Repo.stations(ctx, colId) }; loading = false
        pendingCat?.let { cat = it; pendingCat = null }
        // show the saved copy at once, then fetch today's list (stations are added, fixed and removed every day)
        if (colId != PICKS && colId != ALL) { val id = colId
            val fresh = if (id == MYLANGS) Repo.several(ctx, myLangs, fresh = true) else Repo.stations(ctx, id, fresh = true)
            if (id == colId && fresh.isNotEmpty() && fresh != stations) stations = fresh }
        else if (colId == PICKS) { val fresh = Repo.picks(ctx, fresh = true); if (colId == PICKS && fresh.isNotEmpty()) stations = fresh }
    }
    // Nothing came (very weak signal and nothing saved yet): try again by itself, sooner at first (Chandu, Dec 2026)
    LaunchedEffect(colId, loading, stations.isEmpty(), cols.isEmpty()) {
        if (!loading && ((stations.isEmpty() && colId != PICKS) || cols.isEmpty())) {
            kotlinx.coroutines.delay(if (reload < 3) 8_000L else 30_000L); reload++
        }
    }
    val col = when (colId) { PICKS -> PICKS_COL; ALL -> ALL_COL; MYLANGS -> MYLANGS_COL; else -> cols.find { it.id == colId } }
    fun langOf(s: Station) = if (s.col == MINE) t("Yours") else cols.find { it.id == s.col }?.name ?: ""
    SideEffect { NowControl.toggle = { c?.let { if (it.isPlaying) it.pause() else it.play() } } }
    fun play(list: List<Station>, s: Station) {
        val ctl = c ?: return
        val live = list.filter { !it.offline || it.key == s.key }
        ctl.setMediaItems(live.map { it.toItem(langOf(it)) }, live.indexOfFirst { it.key == s.key }.coerceAtLeast(0), 0)
        ctl.prepare(); ctl.play()
    }

    fun go(t: Int) { tab = t; prefs.edit().putInt("tab", t).apply() }
    // Home's own language (the rows), its stations, and a kind to open on Stations after "See all" / a mood
    var homeCol by remember { mutableStateOf(prefs.getString("homeCol", null) ?: colId.takeIf { it != PICKS && it != ALL && it != MYLANGS } ?: "malayalam") }
    // the one language on Home's third chip, also while Mine or All is chosen
    var homeLang by remember { mutableStateOf(prefs.getString("homeLang", null) ?: homeCol.takeIf { it != MYLANGS && it != ALL } ?: pinned.firstOrNull() ?: "malayalam") }
    var homeStations by remember { mutableStateOf<List<Station>>(emptyList()) }
    var homeLoading by remember { mutableStateOf(true) }
    var pickHome by remember { mutableStateOf(false) }
    LaunchedEffect(homeCol, reload, if (homeCol == MYLANGS) myLangs else null, homeCol == ALL && cols.isEmpty()) {
        if (homeCol != MYLANGS && homeCol != ALL) homeLang = homeCol
        prefs.edit().putString("homeCol", homeCol).putString("homeLang", homeLang).apply()
        homeLoading = true
        homeStations = when (homeCol) { ALL -> Repo.allStations(ctx, cols.ifEmpty { Repo.collections(ctx) }); MYLANGS -> Repo.several(ctx, myLangs)
            else -> Repo.stations(ctx, homeCol) }
        homeLoading = false
        if (homeCol != ALL) (if (homeCol == MYLANGS) Repo.several(ctx, myLangs, fresh = true) else Repo.stations(ctx, homeCol, fresh = true)).takeIf { it.isNotEmpty() && it != homeStations }?.let { homeStations = it }
    }
    var moods by remember { mutableStateOf(Moods.mem ?: Moods.BUILT_IN) }
    LaunchedEffect(Unit) { moods = Moods.get(ctx) }
    // your favourites count as hearts (once per phone; after that every ♡ / ♥ sends its own)
    LaunchedEffect(Unit) { Hearts.backfill(ctx, favs.keys().filter { !it.startsWith("$MINE:") }) }
    // Sort: usual · az · heard · rated (A–Z was the old default, so it stays the default)
    var sort by remember { mutableStateOf((prefs.getString("sort", null) ?: if (prefs.getBoolean("az", true)) "az" else "usual")
        .let { if (it == "rated") "loved" else it }) }   // Top rated became Most loved in 2.10
    var sortSheet by remember { mutableStateOf(false) }
    // Velvet Selection has its own order choice; "usual" there = Velvet's hand-picked order (24 Nov)
    var picksSort by remember { mutableStateOf(prefs.getString("picksSort", "usual") ?: "usual") }
    var kindSheet by remember { mutableStateOf(false) }
    var stats by remember { mutableStateOf<Stats.Data?>(null) }
    LaunchedEffect(Unit) { stats = Stats.get(ctx) }
    // saveable: changing the app language rebuilds the screen, and you should stay on the page you were on
    var page by androidx.compose.runtime.saveable.rememberSaveable { mutableStateOf<String?>(null) }      // settings · themes · eq · viz · alarm · request
    var recentPlayed by remember { mutableStateOf(Recent.all(ctx)) }
    LaunchedEffect(now.id) { kotlinx.coroutines.delay(500); recentPlayed = Recent.all(ctx) }
    LaunchedEffect(Unit) { Removed.refresh(ctx) }      // stations taken off on purpose leave favourites, recent and Simple too
    LaunchedEffect(Unit) { Review.maybeAsk(ctx) }
    LaunchedEffect(Unit) { (ctx as? android.app.Activity)?.let { PlayUpdate.check(it) } }   // Google Play's in-app update
    var search by remember { mutableStateOf(false) }
    // Back (tester, 26 Nov 2026: on a car screen Back kept closing the app). Pages, search and the big player close
    // themselves first (their own handlers come later, so they win); then Favourites / You go back to Stations, and
    // only a second Back within 2.5 s on Stations leaves the app.
    var lastBack by remember { mutableLongStateOf(0L) }
    androidx.activity.compose.BackHandler {
        when {
            full -> { full = false; BackStep.last = "player" }
            page != null -> { page = null; BackStep.last = "page" }
            tab != HOME -> { go(HOME); BackStep.last = "tab" }
            System.currentTimeMillis() - lastBack < 2500 -> { BackStep.last = "leave"
                // the screen's context can be wrapped (language), so find the activity underneath; the radio keeps playing
                var cx: Context? = ctx
                while (cx is android.content.ContextWrapper && cx !is android.app.Activity) cx = cx.baseContext
                (cx as? android.app.Activity)?.let { if (!it.moveTaskToBack(true)) it.finish() }
            }
            else -> { lastBack = System.currentTimeMillis(); BackStep.last = "note"
                android.widget.Toast.makeText(ctx, t("Press back again to leave"), android.widget.Toast.LENGTH_SHORT).show() }
        }
    }
    // the one-time welcome (language, then the radio): new installs, and everyone once after 2.10.2
    val newInstall = remember { !prefs.contains("col") && !prefs.contains("homeCol") }
    var welcome by remember { mutableStateOf(Welcome.shouldShow(ctx)) }
    // first-time tour (fresh installs only; Info → Quick tour replays it)
    var tourStep by remember { mutableIntStateOf(if (Tour.shouldShow(ctx)) 0 else -1) }
    fun endTour() { tourStep = -1; Tour.done(ctx) }
    var barSleep by remember { mutableStateOf(false) }
    if (barSleep) SleepDialog { barSleep = false }
    val cast = rememberCast()
    val favKeys = favList.map { it.key }.toSet()
    // ✕ (shown only while paused): stop, clear and remove the notification
    fun closeAll() {
        full = false
        val ctl = c ?: return
        try { ctl.sendCustomCommand(androidx.media3.session.SessionCommand(PlaybackService.CLOSE, Bundle.EMPTY), Bundle.EMPTY) }
        catch (e: Exception) { SleepTimer.off(); ctl.stop(); ctl.clearMediaItems() }
    }
    fun toggleFavKey(key: String?) {
        val st = favList.find { it.key == key } ?: stations.find { it.key == key }
        if (st != null) { favs.toggle(st); refreshFavs() }
        else if (key != null) scope.launch {
            Repo.stations(ctx, key.substringBefore(':')).find { it.key == key }?.let { favs.toggle(it); refreshFavs() } }
    }
    // wide, short screens (phone on its side, car stereos): tabs move to a rail on the left so the lists keep their height
    val conf = androidx.compose.ui.platform.LocalConfiguration.current
    val rail = MainLayout.rail(conf.screenWidthDp, conf.screenHeightDp)
    val side = MainLayout.side(conf.screenWidthDp, conf.screenHeightDp)
    // edge to edge (Android 15+ always draws under the bars): on its side, the navigation buttons and the camera notch
    // sit at the left or right, so the whole screen keeps clear of them there (Play Console note, Dec 2026)
    Row(Modifier.fillMaxSize().windowInsetsPadding(WindowInsets.safeDrawing.only(WindowInsetsSides.Horizontal))) {
    if (rail) Box(Modifier.tourTarget("nav")) { SideRail(tab, favList.size, ::go) }
    Column(Modifier.weight(1f).fillMaxHeight().statusBarsPadding()) {
        Box(Modifier.tourTarget("header")) { Header(onSearch = { search = true }, onSettings = { page = "settings" },
            onAddOwn = { ownFromFavs = true; page = "own" }) }
        update?.let { u ->
            Row(Modifier.fillMaxWidth().padding(top = 10.dp).background(AccentSoft).padding(start = 24.dp, end = 12.dp, top = 6.dp, bottom = 6.dp),
                verticalAlignment = Alignment.CenterVertically) {
                Text("Radio Velvet ${u.version} is out", Modifier.weight(1f), fontWeight = FontWeight.SemiBold, fontSize = 15.sp)
                TextButton({ go(2) }) { Text(t("What's new")) }
                UpdateButton(u, "Update")
            }
        }
        Box(Modifier.weight(1f)) {
            if (tab == HOME) HomeTab(cols, homeCol, homeStations, homeLoading, stats, recentPlayed, now.playing || now.buffering, onPickLang = { pickHome = true },
                onPlay = { l, s -> play(l, s) }, onRecent = { r -> play(recentPlayed.map { it.station }, r.station) },
                oneLang = homeLang,
                // Mine with a single language: show the languages, to pin more
                onScope = { if (it == MYLANGS && myLangs.size < 2) pickHome = true else homeCol = it },
                onBrowse = { target ->
                    // "See all" / a mood: open Stations on Home's language (or Mine, or All), in that order or kind
                    when (target) {
                        "heard", "loved" -> { sort = target; prefs.edit().putString("sort", target).apply() }
                    }
                    val k = if (target.startsWith("tag:")) target else "all"
                    if (colId == homeCol) cat = k else { pendingCat = k; colId = homeCol }
                    go(0)
                })
            else if (tab == 2) InfoTab(cols.size, update, onPage = { if (it == "tour") { go(0); tourStep = 1 } else page = it }, onSignIn = { openUrl(ctx, Account.signInUrl(ctx)) },
                onSignOut = { Account.signOut(ctx); Session.name = null })
            else if (tab == 0) {
                // A–Z in every list except the Velvet Selection (hand-picked order) and Favourites (your own order)
                val shown = stations.filter { cat == "all" || it.category == cat || (cat == "fav" && it.key in favKeys) || (cat == "tv" && it.tv)
                        || (cat.startsWith("tag:") && cat.removePrefix("tag:") in Moods.of(it, moods, stats?.tags ?: emptyMap())) }
                    .let { l -> Stats.sort(l, if (colId == PICKS) picksSort else sort, stats) }
                    .sortedBy { it.offline }
                Column {
                    val stState = rememberLazyListState()
                    // the language row and the filter line fold away while you scroll down, and come back on the way up
                    var headShown by remember { mutableStateOf(true) }
                    LaunchedEffect(stState) {
                        var li = 0; var lo = 0
                        snapshotFlow { stState.firstVisibleItemIndex to stState.firstVisibleItemScrollOffset }.collect { (i, o) ->
                            when {
                                i == 0 && o < 60 -> headShown = true
                                i > li || (i == li && o > lo + 24) -> headShown = false
                                i < li || (i == li && o < lo - 24) -> headShown = true
                            }
                            li = i; lo = o
                        }
                    }
                    androidx.compose.animation.AnimatedVisibility(headShown || tourStep >= 0,
                        enter = androidx.compose.animation.expandVertically() + androidx.compose.animation.fadeIn(),
                        exit = androidx.compose.animation.shrinkVertically() + androidx.compose.animation.fadeOut()) {
                    Column {
                    val tabs = listOf(LangTab(PICKS, t("Velvet Selection"), star = true)) +
                        (if (colId == MYLANGS) listOf(LangTab(MYLANGS, t("Your languages"))) else emptyList()) +
                        // pinned languages, then the one you're on if it isn't pinned (it shows a pin to keep it)
                        (pinned + listOf(colId).filter { it !in pinned }).mapNotNull { id -> cols.find { it.id == id } }.map { LangTab(it.id, it.name, it.id in pinned, pinnable = true) } +
                        (if (colId == ALL) listOf(LangTab(ALL, t("Every station"))) else emptyList()) +
                        listOf(LangTab("_langs", t("All languages"), icon = true))
                    Box(Modifier.tourTarget("langs")) {
                        LangTabs(tabs, colId, onClick = { t -> if (t.id == "_langs") pickLang = true else colId = t.id },
                            onPin = { t -> savePins(pinned + t.id) },
                            onLong = { t -> cols.find { it.id == t.id }?.let { pillMenu = it } }) }
                    val favHere = stations.count { it.key in favKeys }
                    val cats = buildList {
                        add(Triple("all", t("All"), stations.size))
                        if (favHere > 0) add(Triple("fav", t("Favourites"), favHere))
                        col?.cats?.filter { (k, _) -> stations.any { it.category == k } }?.forEach { (k, label) -> add(Triple(k, label, -1)) }
                    }
                    val cats2 = (if (stations.any { it.tv }) cats + Triple("tv", t("TV channels"), stations.count { it.tv }) else cats) +
                        // tags by name (Retro, 90s…): their labels start with "#" so the sheet shows them under "By name"
                        Moods.present(stations, moods, colId, stats?.tags ?: emptyMap(), stats?.moodsExtra ?: emptyMap())
                            .map { (tag, n) -> Triple("tag:$tag", t(tag), n) }
                    if (kindSheet) KindSheet(cats2, cat, { cat = it }) { kindSheet = false }
                    val kindWord = cats2.find { it.first == cat }?.second?.let { if (cat == "all") t("All kinds") else it } ?: t("All kinds")
                    if (colId == PICKS && !loading && stations.isEmpty()) PicksHeading(true)
                    else Box(Modifier.tourTarget("sort")) {
                        SentenceFilter(kindWord, { kindSheet = true }, orderPhrase(if (colId == PICKS) picksSort else sort, colId == PICKS)) { sortSheet = true } }
                    }
                    }
                    if (loading) LinearProgressIndicator(Modifier.fillMaxWidth().padding(top = 8.dp), color = Accent)
                    if (shown.isEmpty() && colId != PICKS && cat == "all" && q.isBlank())
                        ListEmpty(loading) { reload++ }
                    LaunchedEffect(colId, cat, sort) { stState.scrollToItem(0) }
                    val saving = remember(DataSaver.mode) { DataSaver.refresh(ctx) }
                    val curSort = if (colId == PICKS) picksSort else sort
                    val top3 = remember(shown, curSort, stats) { if (curSort == "heard") Stats.top3(shown, stats) else emptySet() }
                    // logos for the next rows are fetched while you scroll (not with Data saver on: no extra data)
                    LaunchedEffect(shown, saving) {
                        if (!saving) androidx.compose.runtime.snapshotFlow { stState.firstVisibleItemIndex }.collectLatest { i ->
                            RowLogos.prefetch(ctx, shown.drop(i).take(24).map { it.key }) }
                    }
                    Box(Modifier.fillMaxSize()) {
                        LazyColumn(state = stState, contentPadding = PaddingValues(bottom = 16.dp)) {
                            items(shown, key = { it.key }) { s ->
                                val base = if (colId == PICKS || colId == ALL || colId == MYLANGS) langOf(s) else col?.cats?.find { it.first == s.category }?.second ?: ""
                                val sub = when {
                                    curSort == "heard" -> listOf(Stats.heardLabel(stats?.total?.get(s.key)), base).filter { it.isNotBlank() }.joinToString(" · ")
                                    curSort == "loved" -> listOf(Stats.lovedLabel(stats?.hearts?.get(s.key)), base).filter { it.isNotBlank() }.joinToString(" · ")
                                    else -> base }.let { t ->
                                        // Data saver (or "Lightest first"): how heavy the station is
                                        val w = if (curSort == "light" || saving) DataSaver.label(DataSaver.lightest(s.br)) else ""
                                        listOf(w, t).filter { it.isNotBlank() }.joinToString(" · ") }
                                // a new list (another language, kind or order) fades in instead of jumping (2.10 motion)
                                Box(Modifier.animateItem(fadeInSpec = androidx.compose.animation.core.tween(260))
                                    .then(if (s.key == shown.firstOrNull()?.key) Modifier.tourTarget("row") else Modifier)) {
                                    StationRow(s, sub, s.key in favKeys, "st|${s.key}" == now.id, now.playing,
                                        onPlay = { play(shown, s) }, onFav = { favs.toggle(s); refreshFavs() }, badge = s.key in top3) }
                            }
                        }
                        ScrollButtons(stState, Modifier.align(Alignment.BottomEnd))
                    }
                }
            } else {
                Column {
                    // the sign-in note can be closed for the day (tester's idea, 26 Nov 2026): more room for the list
                    val today = java.text.SimpleDateFormat("yyyy-MM-dd", java.util.Locale.US).format(java.util.Date())
                    var hidSignIn by remember { mutableStateOf(prefs.getString("signInHidden", "") == today) }
                    if (Session.name == null && !hidSignIn) Row(Modifier.fillMaxWidth().padding(top = 10.dp).background(AccentSoft)
                        .padding(start = 24.dp, end = 4.dp, top = 8.dp, bottom = 8.dp),
                        verticalAlignment = Alignment.CenterVertically) {
                        Text(if (Session.busy) t("Signing in…") else t("Sign in to keep your favourites on every device and on ranjithkb.com."),
                            Modifier.weight(1f), fontSize = 15.sp)
                        if (!Session.busy) Button({ openUrl(ctx, Account.signInUrl(ctx)) }, Modifier.heightIn(min = 48.dp)) { Text(t("Sign in")) }
                        IconButton({ hidSignIn = true; prefs.edit().putString("signInHidden", today).apply() }, Modifier.size(48.dp)) {
                            Icon(Icons.Outlined.Close, t("Hide for today"), tint = InkSoft) }
                    }
                    FavsTab(favList, now, langOf = ::langOf, onPlay = { s -> play(favList, s) },
                        recent = recentPlayed, onRecent = { r -> play(recentPlayed.map { it.station }, r.station) },
                        onChanged = { refreshFavs() }, favs = favs, onPicks = { if (colId != PICKS) lastCol = colId; colId = PICKS; go(0) },
                        onAddOwn = { ownFromFavs = true; page = "own" })
                }
            }
        }
        if (now.id != null && !side) {
            val key = now.id?.removePrefix("st|")
            // on a rail screen nothing below the bar keeps it clear of the navigation buttons
            Box(Modifier.tourTarget("player").then(if (rail) Modifier.background(BarBg).navigationBarsPadding() else Modifier)) {
                MiniPlayer(now, c, isFav = favList.any { it.key == key }, onFav = { toggleFavKey(key) }, onClose = { closeAll() },
                    cast = cast, onCast = { Cast.open(ctx, Theme.dark) }, onSleep = { barSleep = true }) { full = true } }
        } else if (now.id == null) Tour.targets.remove("player")
        if (!rail) Box(Modifier.tourTarget("nav")) { BottomNav(tab, favList.size, ::go) }
        else if (side || now.id == null) Spacer(Modifier.navigationBarsPadding())
    }
    if (side && now.id != null) { val key = now.id?.removePrefix("st|")
        Box(Modifier.tourTarget("player")) {
            NowPanel(now, c, isFav = favList.any { it.key == key }, onFav = { toggleFavKey(key) }, onClose = { closeAll() },
                width = MainLayout.sideWidth(conf.screenWidthDp)) { full = true } } }
    }
    pillMenu?.let { c ->
        val isPin = c.id in pinned; val i = pinned.indexOf(c.id)
        fun done() { pillMenu = null }
        AlertDialog(onDismissRequest = { done() }, title = { Text(c.name) },
            text = { Column {
                TextButton({ savePins(if (isPin) pinned - c.id else pinned + c.id); done() }, Modifier.fillMaxWidth().heightIn(min = 48.dp)) {
                    Icon(Icons.Filled.PushPin, null); Spacer(Modifier.width(10.dp))
                    Text(if (isPin) "Unpin" else "Pin, so it always stays in the row", Modifier.weight(1f)) }
                if (isPin && i > 0) TextButton({ savePins(pinned.toMutableList().apply { add(i - 1, removeAt(i)) }); done() },
                    Modifier.fillMaxWidth().heightIn(min = 48.dp)) {
                    Icon(Icons.Filled.ChevronLeft, null); Spacer(Modifier.width(10.dp)); Text(t("Move left"), Modifier.weight(1f)) }
                if (isPin && i < pinned.size - 1) TextButton({ savePins(pinned.toMutableList().apply { add(i + 1, removeAt(i)) }); done() },
                    Modifier.fillMaxWidth().heightIn(min = 48.dp)) {
                    Icon(Icons.Filled.ChevronRight, null); Spacer(Modifier.width(10.dp)); Text(t("Move right"), Modifier.weight(1f)) }
                if (pinned.size > 1) TextButton({ done(); arrangePins = true }, Modifier.fillMaxWidth().heightIn(min = 48.dp)) {
                    Icon(Icons.Filled.DragHandle, null); Spacer(Modifier.width(10.dp)); Text(t("Arrange pinned languages"), Modifier.weight(1f)) }
                TextButton({ savePins(pinned - c.id); saveRecent(recent - c.id); done() }, Modifier.fillMaxWidth().heightIn(min = 48.dp)) {
                    Icon(Icons.Filled.Close, null); Spacer(Modifier.width(10.dp)); Text(t("Remove from the row"), Modifier.weight(1f)) }
            } },
            confirmButton = { TextButton({ done() }) { Text(t("Cancel")) } })
    }
    if (pickHome) LanguageDialog(cols.filter { it.id != PICKS }, homeLang, { if (it != PICKS && it != ALL) homeCol = it; pickHome = false },
        pinned = pinned, onPin = { id -> savePins(if (id in pinned) pinned - id else pinned + id) }, onArrange = { pickHome = false; arrangePins = true }) {
        pickHome = false }
    if (arrangePins) ArrangePins(pinned.mapNotNull { id -> cols.find { it.id == id } }, onSave = { savePins(it) }) { arrangePins = false }
    if (pickLang) LanguageDialog(cols, colId, { if (it == PICKS && colId != PICKS) lastCol = colId; colId = it; go(0); pickLang = false },
        pinned = pinned, onPin = { id -> savePins(if (id in pinned) pinned - id else pinned + id) }, onArrange = { pickLang = false; arrangePins = true }) { pickLang = false }
    if (full) { val fk = now.id?.removePrefix("st|")
        FullPlayer(now, c, cast, onCloseAll = { closeAll() }, isFav = favList.any { it.key == fk }, onFav = { toggleFavKey(fk) }) { full = false } }
    if (sortSheet) {
        val forPicks = colId == PICKS
        SortSheet(if (forPicks) picksSort else sort, {
            if (forPicks) { picksSort = it; prefs.edit().putString("picksSort", it).apply() } else { sort = it; prefs.edit().putString("sort", it).apply() }
            if (it == "heard" || it == "loved") scope.launch { stats = Stats.get(ctx) } }, { sortSheet = false }, picks = forPicks)
    }
    // Settings remembers how far down you were while you visit one of its pages; it opens at the top again next time
    val settingsScroll = androidx.compose.foundation.rememberScrollState()
    LaunchedEffect(page) { if (page == null) settingsScroll.scrollTo(0) }
    page?.let { pg ->
        Box(Modifier.fillMaxSize()) {
            when (pg) {
                "settings" -> SettingsScreen({ page = null }, settingsScroll, update) { page = it }
                "listening" -> ListeningScreen { page = null }
                "faq" -> FaqScreen { page = null }
                "own" -> OwnStationsScreen({ page = if (ownFromFavs) null else "settings"; ownFromFavs = false }) { refreshFavs() }
                "text" -> TextFontScreen { page = "settings" }
                "feature", "thanks" -> FeedbackScreen(pg) { page = "settings" }
                "themes" -> ThemesScreen { page = "settings" }
                "look" -> PlayerLookScreen { page = "settings" }
                "eq" -> EqualiserScreen { page = "settings" }
                "viz" -> VisualiserScreen { page = "settings" }
                "data" -> DataSaverScreen { page = "settings" }
                "alarm" -> AlarmScreen((favList + recentPlayed.map { it.station }).distinctBy { it.key }.map { it to langOf(it) }) { page = null }
                "request" -> RequestScreen { page = "settings" }
                else -> page = null
            }
        }
    }
    if (welcome) {
        WelcomeFlow(cols, pinned, newInstall) { picks, look, simple ->
            savePins(Welcome.pins(newInstall, picks, pinned))
            colId = picks.first(); homeLang = picks.first(); homeCol = if (picks.size > 1) MYLANGS else picks.first(); Theme.look = if (simple) "receiver" else look; Theme.simple = simple
            if (simple) Theme.text = maxOf(Theme.text, 1)
            Theme.save(ctx); Welcome.done(ctx); welcome = false; go(HOME)
            if (simple) Tour.done(ctx)              // the tour explains the full app; Simple mode needs none
        }
    }
    // the new version has downloaded in the background: one tap restarts into it (2.10.3)
    var laterUpdate by remember { mutableStateOf(false) }
    if (PlayUpdate.ready && !laterUpdate && !welcome) Box(Modifier.fillMaxSize().statusBarsPadding().padding(12.dp).zIndex(5f),
        contentAlignment = Alignment.TopCenter) {
        Row(Modifier.fillMaxWidth().clip(RoundedCornerShape(16.dp)).background(Title).testTag("update-ready")
            .padding(start = 16.dp, top = 6.dp, bottom = 6.dp, end = 6.dp), verticalAlignment = Alignment.CenterVertically) {
            Text(t("A new version is ready"), color = PlayerBg, fontSize = 15.sp, modifier = Modifier.weight(1f))
            Text(t("Later"), color = PlayerBg.copy(alpha = 0.7f), fontSize = 15.sp, modifier = Modifier.heightIn(min = 44.dp)
                .clickable { laterUpdate = true }.padding(horizontal = 10.dp, vertical = 12.dp))
            Text(t("Restart"), color = GoldC, fontSize = 15.sp, fontWeight = FontWeight.Medium, modifier = Modifier.heightIn(min = 44.dp)
                .clickable { PlayUpdate.restart(ctx) }.padding(horizontal = 10.dp, vertical = 12.dp))
        }
    }
    // Simple mode: one big-button screen over everything (the player service, car and alarms carry on as usual)
    if (!welcome && Theme.simple) SimpleApp(cols, now, c, stats?.week ?: emptyMap(), homeLang, ::play, myLangs.ifEmpty { listOf(homeLang) }) { Theme.simple = false; Theme.save(ctx) }
    if (!welcome && !Theme.simple && tourStep >= 0 && page == null && !search && !full) {
        LaunchedEffect(Unit) { if (tab != 0) go(0) }
        TourOverlay(tourStep, onStep = { tourStep = it }, onEnd = ::endTour)
    }
    if (search) {
        var all by remember { mutableStateOf<List<Station>?>(null) }
        LaunchedEffect(Unit) { all = Repo.allStations(ctx, cols.ifEmpty { Repo.collections(ctx) }) }
        var voice by remember { mutableStateOf<String?>(null) }
        val voiceIntent = remember { android.content.Intent(android.speech.RecognizerIntent.ACTION_RECOGNIZE_SPEECH)
            .putExtra(android.speech.RecognizerIntent.EXTRA_LANGUAGE_MODEL, android.speech.RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
            .putExtra(android.speech.RecognizerIntent.EXTRA_PROMPT, "Say a station name") }
        val canVoice = remember { voiceIntent.resolveActivity(ctx.packageManager) != null }
        val listen = androidx.activity.compose.rememberLauncherForActivityResult(androidx.activity.result.contract.ActivityResultContracts.StartActivityForResult()) { r ->
            voice = r.data?.getStringArrayListExtra(android.speech.RecognizerIntent.EXTRA_RESULTS)?.firstOrNull() }
        androidx.activity.compose.BackHandler { search = false }
        Box(Modifier.fillMaxSize()) {
            SearchContent(all, if (colId == PICKS || colId == ALL || colId == MYLANGS) "" else col?.name ?: "", ::langOf, favKeys, now.id, now.playing,
                onPlay = { _, s, _ -> play((all ?: emptyList()).filter { it.col == s.col }, s); search = false },
                onFav = { favs.toggle(it); refreshFavs() },
                onPicks = { if (colId != PICKS) lastCol = colId; colId = PICKS; go(0); search = false },
                onSurprise = { (all ?: emptyList()).filter { !it.offline }.randomOrNull()?.let { s ->
                    play((all ?: emptyList()).filter { it.col == s.col }, s); search = false } },
                onVoice = if (canVoice) ({ listen.launch(voiceIntent) }) else null, voiceText = voice, close = { search = false })
        }
    }
}

/**
 * Favourites as tiles (Settings → Favourites → Tiles): three or more to a row, each with the station's initials,
 * its name and language. Tap to play; the small ♥ takes it out of Favourites (with Undo, like the list).
 */
@OptIn(androidx.compose.foundation.ExperimentalFoundationApi::class)
@Composable
fun FavTiles(list: List<Station>, now: NowState, langOf: (Station) -> String, onPlay: (Station) -> Unit,
             onRemove: (Int, Station) -> Unit) {
    androidx.compose.foundation.lazy.grid.LazyVerticalGrid(
        androidx.compose.foundation.lazy.grid.GridCells.Adaptive(104.dp), Modifier.fillMaxSize(),
        contentPadding = PaddingValues(start = 12.dp, end = 12.dp, top = 4.dp, bottom = 84.dp),
        horizontalArrangement = Arrangement.spacedBy(10.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        items(list.size, key = { list[it].key }) { i ->
            val s = list[i]
            val current = "st|${s.key}" == now.id
            val on = current && now.playing
            Box(Modifier.animateItem().fillMaxWidth().clip(RoundedCornerShape(12.dp))
                .background(if (current) AccentSoft else Paper2)
                .border(if (current) 2.dp else 1.dp, if (current) Accent else Line, RoundedCornerShape(12.dp))
                .clickable(onClickLabel = t("Play")) { onPlay(s) }
                .semantics(mergeDescendants = true) { contentDescription = s.name + ", " + langOf(s) + (if (on) ", " + t("Now playing") else "") }) {
                Column(Modifier.fillMaxWidth().padding(10.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                    Spacer(Modifier.height(6.dp))
                    if (on) Tile(s.name, on, 64) else StationLogo(s.key, 64, s.name, gap = false, corner = 12)
                    Spacer(Modifier.height(8.dp))
                    // every name gets room for two lines, so all tiles are the same height at any text size
                    Text(s.name, fontWeight = FontWeight.SemiBold, fontSize = 14.sp, lineHeight = 17.sp, minLines = 2, maxLines = 2,
                        overflow = TextOverflow.Ellipsis, textAlign = androidx.compose.ui.text.style.TextAlign.Center, color = Title)
                    Spacer(Modifier.height(4.dp))
                    Text(langOf(s), fontSize = 11.sp, color = InkSoft, maxLines = 1, overflow = TextOverflow.Ellipsis)
                }
                Box(Modifier.align(Alignment.TopEnd).size(44.dp).clickable(onClickLabel = t("Remove from favourites")) { onRemove(i, s) },
                    contentAlignment = Alignment.Center) {
                    Icon(Icons.Filled.Favorite, t("Remove from favourites") + " " + s.name, Modifier.size(16.dp), tint = Accent) }
            }
        }
    }
}

@Composable
fun Tile(name: String, on: Boolean, size: Int = 44) {
    val ini = name.split(Regex("[^\\p{L}\\p{N}]+")).filter { it.isNotEmpty() }.take(2).joinToString("") { it.take(1) }.uppercase()
    Box(Modifier.size(size.dp).clip(RoundedCornerShape(4.dp)).background(if (on) Accent else AccentSoft), contentAlignment = Alignment.Center) {
        if (on) Icon(Icons.Filled.GraphicEq, null, tint = Color.White)
        else Text(ini, color = Accent, fontWeight = FontWeight.SemiBold, fontSize = (size / 3).sp)
    }
}

@Composable
fun FavsTab(list: List<Station>, now: NowState, langOf: (Station) -> String, onPlay: (Station) -> Unit,
            recent: List<Recent.Item> = emptyList(), onRecent: (Recent.Item) -> Unit = {},
            onChanged: () -> Unit, favs: Favs, onPicks: () -> Unit, onAddOwn: () -> Unit = {}) {
    val ctx = LocalContext.current
    val scope = rememberCoroutineScope()
    var edit by remember { mutableStateOf(false) }
    var undo by remember { mutableStateOf<Pair<Station, Int>?>(null) }
    LaunchedEffect(undo) { if (undo != null) { delay(8000); undo = null } }
    // while editing, the list is reordered here and saved when a drag ends
    var order by remember(list, edit) { mutableStateOf(list) }
    val listState = rememberLazyListState()
    val reorder = rememberReorderableLazyListState(listState) { from, to ->
        order = order.toMutableList().apply { add(to.index, removeAt(from.index)) }
    }
    fun commit() { favs.replaceAll(order); onChanged() }
    // Recently played and the "N favourites" line scroll away with the list (wide, short screens like car stereos
    // had no room left for the favourites when these stayed fixed on top). Tiles and Reorder keep them on top.
    val headInList = !edit && !Theme.favTiles
    @Composable fun Head() = Column {
        if (!edit) RecentStrip(recent, now.id?.removePrefix("st|"), onRecent)
        Row(Modifier.fillMaxWidth().padding(start = 20.dp, end = 8.dp, top = 2.dp, bottom = 2.dp), verticalAlignment = Alignment.CenterVertically) {
            Text(if (list.isEmpty()) "No favourites yet. Tap ♡ on any station, in any language."
                 else if (edit) "Drag ≡ to move a station" else "${list.size} " + t("favourites"), Modifier.weight(1f), color = Soft, fontSize = 14.sp)
            // quiet: a small icon, so it doesn't draw the eye away from the stations (tester, 26 Nov 2026)
            if (list.isNotEmpty()) {
                if (edit) TextButton({ edit = false }, Modifier.heightIn(min = 48.dp)) { Text(t("Done"), color = AccentText, fontWeight = FontWeight.Medium) }
                else IconButton({ edit = true }, Modifier.size(48.dp)) { Icon(Icons.Outlined.SwapVert, t("Reorder / remove"), tint = Soft) }
            }
        }
        if (list.isEmpty()) OutlinedButton(onPicks, Modifier.padding(horizontal = 16.dp).heightIn(min = 48.dp)) {
            Icon(Icons.Filled.Star, null, tint = Accent); Spacer(Modifier.width(8.dp)); Text(t("Start with the Velvet Selection"))
        }

        if (Account.isOwner(ctx) && list.isNotEmpty() && !edit) {
            var busy by remember { mutableStateOf(false) }
            TextButton({ if (!busy) scope.launch { busy = true
                val msg = try { Account.publishPicks(ctx, list.map { it.key }); "Shared: everyone now sees these ${list.size} stations as the Velvet Selection." }
                    catch (e: Exception) { "Couldn't share the picks. " + (if (e.message?.contains("403") == true) "The database rules need publishing first." else "Try again.") }
                busy = false; android.widget.Toast.makeText(ctx, msg, android.widget.Toast.LENGTH_LONG).show() } },
                Modifier.padding(horizontal = 8.dp).heightIn(min = 48.dp)) {
                Icon(Icons.Filled.Star, null, tint = Accent); Spacer(Modifier.width(6.dp))
                Text(if (busy) "Sharing…" else "Share this list as the Velvet Selection", color = Accent)
            }
        }
    }
    Column {
        if (!headInList) Head()
        undo?.let { (s, at) ->
            Row(Modifier.fillMaxWidth().background(AccentSoft).padding(16.dp, 4.dp), verticalAlignment = Alignment.CenterVertically) {
                Text("Removed ${s.name}", Modifier.weight(1f))
                TextButton({ favs.insert(s, at); undo = null; onChanged() }) { Text(t("Undo")) }
            }
        }
        Box(Modifier.fillMaxSize()) {
if (Theme.favTiles && !edit) FavTiles(list, now, langOf, onPlay) { i, s -> undo = s to i; favs.remove(s.key); onChanged() }
else LazyColumn(state = listState, contentPadding = PaddingValues(bottom = 72.dp)) {
            if (headInList) item(key = "head") { Head() }
            if (!edit) itemsIndexed(list, key = { _, s -> s.key }) { i, s ->
                StationRow(s, langOf(s), true, "st|${s.key}" == now.id, now.playing,
                    onPlay = { onPlay(s) }, onFav = { undo = s to i; favs.remove(s.key); onChanged() })
            } else itemsIndexed(order, key = { _, s -> s.key }) { i, s ->
                ReorderableItem(reorder, key = s.key) { dragging ->
                    Surface(color = if (dragging) AccentSoft else Paper, shadowElevation = if (dragging) 8.dp else 0.dp) {
                        Row(Modifier.fillMaxWidth().heightIn(min = 64.dp).padding(start = 4.dp, end = 4.dp),
                            verticalAlignment = Alignment.CenterVertically) {
                            Icon(Icons.Filled.DragHandle, "Drag to move ${s.name}", tint = Accent,
                                modifier = Modifier.draggableHandle(onDragStopped = { commit() }).size(56.dp).padding(14.dp))
                            Text("${i + 1}", color = Accent, fontWeight = FontWeight.SemiBold, modifier = Modifier.width(30.dp))
                            Column(Modifier.weight(1f)) {
                                Text(s.name, fontWeight = FontWeight.SemiBold, maxLines = 1, overflow = TextOverflow.Ellipsis)
                                Text(langOf(s), fontSize = 13.sp, color = InkSoft)
                            }
                            IconButton({ order = listOf(s) + order.filter { it.key != s.key }; commit() }, enabled = i > 0,
                                modifier = Modifier.size(48.dp)) { Icon(Icons.Filled.VerticalAlignTop, "Move ${s.name} to the top") }
                            IconButton({ order = order.filter { it.key != s.key } + s; commit() }, enabled = i < order.size - 1,
                                modifier = Modifier.size(48.dp)) { Icon(Icons.Filled.VerticalAlignBottom, "Move ${s.name} to the bottom") }
                            IconButton({ undo = s to i; favs.remove(s.key); onChanged() }, Modifier.size(48.dp)) {
                                Icon(Icons.Filled.Close, "Remove ${s.name}", tint = Color(0xFF9B2C2C)) }
                        }
                    }
                }
                HorizontalDivider(color = Paper2)
            }
        }
ScrollButtons(listState, Modifier.align(Alignment.BottomEnd))
}
    }
}

@Composable
fun LanguageDialog(cols: List<Collection>, current: String, onPick: (String) -> Unit, pinned: List<String> = emptyList(),
                   onPin: (String) -> Unit = {}, onArrange: () -> Unit = {}, onClose: () -> Unit) {
    var q by remember { mutableStateOf("") }
    val ctx = LocalContext.current
    // number of stations in each language (loaded in the background; cached for a few hours)
    var counts by remember { mutableStateOf<Map<String, Int>>(emptyMap()) }
    LaunchedEffect(cols) { if (cols.isNotEmpty()) counts = Repo.counts(ctx, cols) }
    Dialog(onClose, DialogProperties(usePlatformDefaultWidth = false)) {
        Surface(Modifier.fillMaxSize(), color = Paper) {
            Column(Modifier.statusBarsPadding()) {
                Row(Modifier.padding(8.dp), verticalAlignment = Alignment.CenterVertically) {
                    IconButton(onClose) { Icon(Icons.Filled.Close, "Close") }
                    OutlinedTextField(q, { q = it }, Modifier.weight(1f), placeholder = { Text(t("Find a language")) }, singleLine = true)
                }
                LazyColumn {
                    if (q.isBlank()) item {
                        Row(Modifier.fillMaxWidth().clickable { onPick(PICKS) }.heightIn(min = 60.dp)
                            .background(if (current == PICKS) AccentSoft else Color.Transparent).padding(horizontal = 16.dp),
                            verticalAlignment = Alignment.CenterVertically) {
                            Icon(Icons.Filled.Star, null, tint = Accent); Spacer(Modifier.width(10.dp))
                            Column(Modifier.weight(1f)) {
                                Text(t("Velvet Selection"), fontWeight = FontWeight.SemiBold)
                                Text(t("Hand-picked stations from every language"), fontSize = 13.sp, color = InkSoft)
                            }
                        }
                    }
                    val shown = cols.filter { q.isBlank() || it.name.contains(q, true) || it.native.contains(q, true) }
                    val first = shown.filter { it.id == "malayalam" } + shown.filter { it.group.equals("English", true) }
                    val rest = shown.filter { it !in first }
                    @Composable fun LangRow(c: Collection) {
                        Row(Modifier.fillMaxWidth().clickable { onPick(c.id) }.heightIn(min = 52.dp)
                            .background(if (c.id == current) AccentSoft else Color.Transparent).padding(horizontal = 16.dp),
                            verticalAlignment = Alignment.CenterVertically) {
                            Column(Modifier.weight(1f)) {
                                Text(c.name, fontWeight = FontWeight.SemiBold)
                                if (c.native.isNotBlank()) Text(c.native, color = InkSoft, fontSize = 13.sp)
                            }
                            counts[c.id]?.let { Text("$it", color = Accent, fontWeight = FontWeight.SemiBold, fontSize = 14.sp) }
                            // Pin: keeps the language in your top row (filled = pinned; tap again to unpin)
                            val on = c.id in pinned
                            IconButton({ onPin(c.id) }, Modifier.size(48.dp)) {
                                Icon(if (on) Icons.Filled.PushPin else Icons.Outlined.PushPin,
                                    if (on) "Unpin ${c.name}" else "Pin ${c.name} to your row", tint = if (on) Accent else Soft) }
                        }
                    }
                    if (q.isBlank() && pinned.isNotEmpty()) {
                        item { Row(Modifier.fillMaxWidth().padding(16.dp, 14.dp, 8.dp, 2.dp), verticalAlignment = Alignment.CenterVertically) {
                            Text(t("PINNED TO YOUR ROW"), Modifier.weight(1f), fontSize = 12.sp, color = InkSoft, letterSpacing = 1.sp)
                            if (pinned.size > 1) TextButton(onArrange, Modifier.heightIn(min = 44.dp)) { Text(t("Arrange"), color = AccentText) }
                        } }
                        items(pinned.mapNotNull { id -> cols.find { it.id == id } }, key = { "pin-" + it.id }) { LangRow(it) }
                        item { Text(t("Tap a pin to keep a language in your top row, or to take it out."),
                            Modifier.padding(16.dp, 4.dp, 16.dp, 8.dp), fontSize = 13.sp, color = InkSoft) }
                    }
                    items(first, key = { it.id }) { LangRow(it) }
                    if (q.isBlank()) item {
                        Row(Modifier.fillMaxWidth().clickable { onPick(ALL) }.heightIn(min = 60.dp)
                            .background(if (current == ALL) AccentSoft else Color.Transparent).padding(horizontal = 16.dp),
                            verticalAlignment = Alignment.CenterVertically) {
                            Icon(Icons.Filled.Language, null, tint = Accent); Spacer(Modifier.width(10.dp))
                            Column(Modifier.weight(1f)) {
                                Text(t("Every station"), fontWeight = FontWeight.SemiBold)
                                Text(t("All languages in one list"), fontSize = 13.sp, color = InkSoft)
                            }
                            if (counts.isNotEmpty()) Text("${counts.values.sum()}", color = Accent, fontWeight = FontWeight.SemiBold, fontSize = 14.sp)
                        }
                    }
                    rest.groupBy { it.group.ifBlank { "Languages" } }.forEach { (g, cs) ->
                        item { Text(g.uppercase(), Modifier.padding(16.dp, 14.dp, 16.dp, 4.dp), fontSize = 12.sp, color = InkSoft, letterSpacing = 1.sp) }
                        items(cs, key = { it.id }) { LangRow(it) }
                    }
                }
            }
        }
    }
}

@Composable
fun artBitmap(uri: String?): Bitmap? {
    val b by produceState<Bitmap?>(null, uri) {
        value = null      // a new station or song: drop the old cover at once, so the logo shows meanwhile
        value = if (uri == null) null else withContext(Dispatchers.IO) {
            try { URL(uri).openStream().use { BitmapFactory.decodeStream(it) } } catch (e: Exception) { null }
        }
    }
    return b
}

@Composable
fun Art(now: NowState, size: Int) {
    val bmp = artBitmap(now.md.artworkUri?.toString()?.takeUnless(CarArt::isStationArt))
    if (bmp != null) Image(bmp.asImageBitmap(), null, Modifier.size(size.dp).clip(RoundedCornerShape(6.dp)), contentScale = ContentScale.Crop)
    else Tile(now.md.station?.toString() ?: now.md.title?.toString() ?: "", false, size)
}

/** The big player as a full screen, with the share and sleep menus on top of it. */
@Composable
fun FullPlayer(now: NowState, c: MediaController?, cast: CastUi, onCloseAll: () -> Unit, isFav: Boolean = false, onFav: (() -> Unit)? = null, close: () -> Unit) {
    val scope = rememberCoroutineScope()
    val ctx = LocalContext.current
    var share by remember { mutableStateOf(false) }
    var sleep by remember { mutableStateOf(false) }
    val station = now.md.station?.toString() ?: ""
    val song = now.md.title?.toString() ?: ""
    val hasSong = song.isNotBlank() && song != station
    val artist = (now.md.artist?.toString() ?: "").split(" · ").filter { it != station }.joinToString(" · ")
    // drawn over the main screen (not a separate window) so it fits between the phone's status bar and navigation bar
    androidx.activity.compose.BackHandler(onBack = close)
    // while it's open, an original radio's page colours apply (the big player covers everything else)
    DisposableEffect(Unit) { Theme.playerOpen = true; onDispose { Theme.playerOpen = false } }
    Box(Modifier.fillMaxSize()) {
        PlayerContent(now, c, now.md.extras?.getString("lang") ?: "", cast, onCast = { Cast.open(ctx, Theme.dark) },
            onShare = { share = true }, onSpotify = if (hasSong) ({ scope.launch { openInSpotify(ctx, song, artist) } }) else null,
            onSleep = { sleep = true }, onCloseAll = onCloseAll, collapse = close, isFav = isFav, onFav = onFav, onDedicate = {
                val key = now.id?.removePrefix("st|")
                val link = key?.takeIf { !it.startsWith("$MINE:") }?.let { stationLink(it) } ?: "https://ranjithkb.com/radio.html"
                dedicate(ctx, dedicateText(if (hasSong) song else null, artist, station, link)) }) {
            // 2.10: hearts, listening now and moods & eras instead of star ratings (his choice, 4 Dec 2026)
            now.id?.removePrefix("st|")?.let { k -> if (k.contains(':')) LoveRow(k, isFav, onFav ?: {}) }
        }
        if (share) ShareMenu(now) { share = false }
        if (sleep) SleepDialog { sleep = false }
    }
}

@OptIn(androidx.compose.foundation.ExperimentalFoundationApi::class)
@Composable
fun InfoTab(languages: Int, update: Update?, onPage: (String) -> Unit = {}, onSignIn: () -> Unit, onSignOut: () -> Unit) {
    // 2.10 "You" (was Info): you, your listening, three places to go, share, about. Version and feedback live in Settings.
    val ctx = LocalContext.current
    var about by remember { mutableStateOf<String?>(null) }
    var account by remember { mutableStateOf(false) }
    var ask by remember { mutableStateOf(false) }
    val scope = rememberCoroutineScope()
    Box(Modifier.fillMaxSize()) {
    LazyColumn(contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 18.dp, bottom = 28.dp)) {
        item {
            val name = Session.name
            Row(Modifier.fillMaxWidth().clip(RoundedCornerShape(18.dp))
                .clickable(onClickLabel = if (name != null) t("Your account") else t("Sign in with Google")) { if (name != null) account = !account else onSignIn() }
                .padding(6.dp), verticalAlignment = Alignment.CenterVertically) {
                Box(Modifier.size(64.dp).clip(CircleShape).background(Accent), contentAlignment = Alignment.Center) {
                    if (name != null) Text(name.take(1).uppercase(), color = Color.White, fontSize = 26.sp, fontWeight = FontWeight.Medium)
                    else Icon(painterResource(R.drawable.ic_logo_mark), null, Modifier.size(40.dp), tint = Gold)
                }
                Column(Modifier.padding(start = 16.dp).weight(1f)) {
                    Text(name ?: t("Sign in with Google"), fontSize = 22.sp, color = Title)
                    Text(if (name != null) t("Favourites saved to your Google account") else t("Keep your favourites on every phone and on the website"),
                        fontSize = 14.sp, color = Soft, lineHeight = 19.sp)
                }
                Text("›", fontSize = 22.sp, color = Soft)
            }
            AnimatedVisibility(account && Session.name != null) {
                Row(Modifier.padding(top = 10.dp, start = 6.dp), verticalAlignment = Alignment.CenterVertically) {
                    OutlinedButton(onSignOut, Modifier.heightIn(min = 48.dp)) { Text(t("Sign out")) }
                    TextButton({ ask = true }, Modifier.padding(start = 8.dp).heightIn(min = 48.dp)) { Text(t("Delete account"), color = InkSoft) }
                }
            }
            if (ask) AlertDialog(onDismissRequest = { ask = false },
                title = { Text(t("Delete your account?")) },
                text = { Text(t("This removes your saved favourites and your sign-in from Radio Velvet and ranjithkb.com. Favourites on this phone stay until you remove them.")) },
                confirmButton = { TextButton({ ask = false; scope.launch { Account.deleteAccount(ctx); Session.name = null } }) { Text(t("Delete")) } },
                dismissButton = { TextButton({ ask = false }) { Text(t("Cancel")) } })
        }
        item { ListeningTiles { onPage("listening") } }
        item {
            Group(modifier = Modifier.padding(top = 20.dp)) {
                NavItem(t("Settings"), sub = t("Colours, text, sound, data saver, feedback"), drawable = R.drawable.ln_gear) { onPage("settings") }
                RowLine()
                val alarms = remember { Alarm.all(ctx) }
                val up = remember(alarms) { Alarm.upcoming(java.util.Calendar.getInstance(), alarms) }
                NavItem(t("Alarms"), sub = if (up != null) t("Next") + ": " + Alarm.timeLabel(up.first.hour, up.first.minute,
                        android.text.format.DateFormat.is24HourFormat(ctx)) else t("Wake up to the radio"),
                    icon = Icons.Outlined.Alarm) { onPage("alarm") }
                RowLine()
                NavItem(t("Quick tour"), sub = t("A short walk through the app"), drawable = R.drawable.ln_star) { onPage("tour") }
                RowLine()
                NavItem(t("Help and FAQ"), sub = t("Answers, and how to set up the car, TV and iPhone"), icon = Icons.Outlined.HelpOutline) { onPage("faq") }
            }
        }
        item {
            ActionButton(t("Share Radio Velvet"), Icons.Outlined.Share, Modifier.padding(top = 20.dp)) {
                try { ctx.startActivity(android.content.Intent.createChooser(android.content.Intent(android.content.Intent.ACTION_SEND)
                    .setType("text/plain").putExtra(android.content.Intent.EXTRA_TEXT,
                        "Radio Velvet: free radio from Kerala and around the world. https://ranjithkb.com/radio.html"), "Share Radio Velvet"))
                } catch (e: Exception) { } }
        }
        item {   // the Radio Velvet WhatsApp channel (his, 10 Dec 2026)
            ActionButton(t("Follow on WhatsApp"), Icons.Outlined.Groups, Modifier.padding(top = 10.dp)) {
                try { ctx.startActivity(android.content.Intent(android.content.Intent.ACTION_VIEW,
                    android.net.Uri.parse("https://whatsapp.com/channel/0029Vb9lJKUFsn0jlWhPSt3v")))
                } catch (e: Exception) { } }
        }
        item {
            Group(t("About")) {
                NavItem(t("What the app can do"), icon = Icons.Outlined.AutoAwesome) { about = "can" }
                RowLine()
                NavItem(t("Which stations play"), drawable = R.drawable.ln_radio) { about = "stations" }
                RowLine()
                NavItem(t("Privacy policy"), icon = Icons.Outlined.Lock) { openUrl(ctx, "https://ranjithkb.com/privacy.html#radio-velvet") }
                RowLine()
                NavItem(t("Credits"), icon = Icons.Outlined.Favorite) { about = "credits" }
                RowLine()
                NavItem(t("Radio on ranjithkb.com"), icon = Icons.Outlined.Language) { openUrl(ctx, "https://ranjithkb.com/radio.html") }
            }
        }
    }
    when (about) {
        "can" -> SubPage(t("What the app can do"), { about = null }) {
            listOf("Plays with the screen off; controls on the lock screen, headphones and Bluetooth.",
                "Pauses for calls and comes back on afterwards.",
                "Song name and cover appear when the station sends them. Share them as a song card from the player.",
                "Works in Android Auto: Favourites and every language list. Casts to a TV or speaker.",
                "Several alarms (workdays, weekend…). If a station doesn't answer, another plays, then the phone's alarm sound.",
                "Data saver for ships, villages and patchy signal: the lightest links and no song covers.",
                "Swipe the cover in the big player to change its look, from a 1930s radio to a 1990s tuner.")
                .forEach { Text("• $it", fontSize = 15.sp, lineHeight = 22.sp, color = Title, modifier = Modifier.padding(top = 10.dp)) }
        }
        "stations" -> SubPage(t("Which stations play"), { about = null }) {
            Text("${if (languages > 0) "$languages lists" else "70+ languages"} and over 5,000 live stations, each tested twice a day. Stations marked \"Not working today\" failed the last test. A few broadcasters only stream to listeners in their own country, so a station can be silent where you are even when it's working.", fontSize = 15.sp, lineHeight = 22.sp,
                color = Title, modifier = Modifier.padding(top = 8.dp))
            Text(t("If a station doesn't start, Radio Velvet tries its other sources, then you can skip to the next one."),
                Modifier.padding(top = 12.dp), color = InkSoft, fontSize = 14.sp, lineHeight = 20.sp)
        }
        "credits" -> SubPage(t("Credits"), { about = null }) {
            TextButton({ openUrl(ctx, "https://www.facebook.com/share/1CFLUukqxQ/") }, Modifier.heightIn(min = 48.dp), contentPadding = PaddingValues(0.dp)) {
                Text(t("Logo by Jai Sachith Chittilapilly"), color = AccentText) }
            Text(t("Station names and logos belong to their owners. Logos are shown only on the Android Auto screen, to recognise a station at a glance; a station that prefers otherwise can write to hello@ranjithkb.com."),
                fontSize = 14.sp, lineHeight = 20.sp, color = InkSoft, modifier = Modifier.padding(top = 6.dp))
        }
    }
    }
}

/** You → three numbers: this week, all your listening, favourites. Counted on this phone (or your account when signed in). */
@Composable
fun ListeningTiles(open: () -> Unit = {}) {
    val ctx = LocalContext.current
    var mine by remember { mutableStateOf(Listen.local(ctx)) }
    LaunchedEffect(Session.name) { Listen.account(ctx)?.let { mine = it } }
    val favs = remember { Favs(ctx).all().size }
    Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.Bottom) {
        GroupHead(t("Your listening"), Modifier.padding(top = 10.dp).weight(1f))
        TextButton(open, Modifier.heightIn(min = 44.dp)) { Text(t("See all") + " ›", color = AccentText) }
    }
    Row(Modifier.fillMaxWidth().clip(RoundedCornerShape(16.dp)).clickable(onClickLabel = t("Your listening"), onClick = open),
        horizontalArrangement = Arrangement.spacedBy(10.dp)) {
        @Composable fun Tile(n: String, label: String) = Column(Modifier.weight(1f).shadow(2.dp, RoundedCornerShape(16.dp))
            .clip(RoundedCornerShape(16.dp)).background(CardBg).padding(vertical = 14.dp, horizontal = 8.dp),
            horizontalAlignment = Alignment.CenterHorizontally) {
            Text(n, fontSize = 26.sp, fontWeight = FontWeight.Light, color = AccentText, maxLines = 1)
            Text(label, fontSize = 13.sp, color = Soft, textAlign = androidx.compose.ui.text.style.TextAlign.Center, lineHeight = 17.sp)
        }
        // the numbers count up when You opens (2.10 motion)
        Tile(Listen.short(countUp(mine.week)), t("this week"))
        Tile(Listen.short(countUp(mine.total)), t("in all"))
        Tile("${countUp(favs.toLong())}", t("favourites"))
    }
    if (mine.top.isNotEmpty()) InfoText(t("Your top station") + ": " + mine.top.first().first)
}

@Composable
fun Section(title: String, body: @Composable ColumnScope.() -> Unit) {
    Column {
        Label(title, AccentText, 10, Modifier.padding(bottom = 8.dp))
        body()
    }
}


@Composable
fun UpdateButton(u: Update, label: String) {
    val ctx = LocalContext.current
    val scope = rememberCoroutineScope()
    val p = Updater.progress
    when {
        p != null && p >= 0 -> Column(Modifier.width(150.dp)) {
            Text("Downloading $p%", fontSize = 13.sp)
            LinearProgressIndicator(progress = { p / 100f }, Modifier.fillMaxWidth(), color = Accent)
        }
        else -> Button({ scope.launch { Updater.install(ctx, u.url) } }, Modifier.heightIn(min = 48.dp)) {
            Text(if (p == -1) "Try again" else label)
        }
    }
}

const val PICKS = "picks"
/** The Home tab's number (the others: 0 Stations, 1 Favourites, 2 You). */
const val HOME = 3
val PICKS_COL = Collection(PICKS, "Velvet Selection", "", "", emptyList())

/** Floating jump buttons for long lists: ↑ to the top, ↓ to the bottom (like the website's scroll arrows). */
@Composable
fun ScrollButtons(state: androidx.compose.foundation.lazy.LazyListState, modifier: Modifier = Modifier) {
    val scope = rememberCoroutineScope()
    val total = state.layoutInfo.totalItemsCount
    if (total < 15) return
    val atTop = state.firstVisibleItemIndex == 0 && state.firstVisibleItemScrollOffset == 0
    val atEnd = !state.canScrollForward
    Column(modifier.padding(end = 60.dp, bottom = 12.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {   // clear of the ♡ buttons
        if (!atTop) SmallFloatingActionButton({ scope.launch { state.animateScrollToItem(0) } },
            containerColor = Paper, contentColor = Accent, modifier = Modifier.size(48.dp)) {
            Icon(Icons.Filled.KeyboardArrowUp, "Back to the top") }
        if (!atEnd) SmallFloatingActionButton({ scope.launch { state.scrollToItem((total - 1).coerceAtLeast(0)) } },
            containerColor = Paper, contentColor = Accent, modifier = Modifier.size(48.dp)) {
            Icon(Icons.Filled.KeyboardArrowDown, "Jump to the bottom") }
    }
}

/** A language button: tap to open, press and hold to pin, move or remove it. */
@OptIn(androidx.compose.foundation.ExperimentalFoundationApi::class)
@Composable
fun LangPill(label: String, selected: Boolean, pinned: Boolean, onClick: () -> Unit, onLongClick: () -> Unit) {
    val haptic = androidx.compose.ui.platform.LocalHapticFeedback.current
    Surface(shape = RoundedCornerShape(8.dp), color = if (selected) Accent else Color.Transparent,
        border = if (selected) null else BorderStroke(1.dp, Color(0x33000000)),
        modifier = Modifier.heightIn(min = 44.dp).padding(vertical = 4.dp).clip(RoundedCornerShape(8.dp))
            .combinedClickable(onClick = onClick, onLongClickLabel = "Pin, move or remove", onLongClick = {
                haptic.performHapticFeedback(androidx.compose.ui.hapticfeedback.HapticFeedbackType.LongPress); onLongClick() })) {
        Row(Modifier.padding(horizontal = 14.dp, vertical = 6.dp), verticalAlignment = Alignment.CenterVertically) {
            if (pinned) { Icon(Icons.Filled.PushPin, "Pinned", Modifier.size(14.dp), tint = if (selected) Gold else Accent); Spacer(Modifier.width(5.dp)) }
            Text(label, fontWeight = FontWeight.SemiBold, fontSize = 14.sp, color = if (selected) Color.White else Ink)
        }
    }
}

const val ALL = "all"
/** Home's "Mine" chip: all the listener's pinned languages together (not [MINE], their own added stations). */
const val MYLANGS = "_mylangs"
val MYLANGS_COL = Collection(MYLANGS, "Your languages", "", "", emptyList())
val ALL_COL = Collection(ALL, "Every station", "", "", emptyList())

/** Time left on the sleep timer, e.g. "25 min" or "1 h 05 min"; ticks while shown. */
@Composable
fun sleepLeft(): String {
    var nowMs by remember { mutableLongStateOf(System.currentTimeMillis()) }
    LaunchedEffect(SleepTimer.at) { while (SleepTimer.at > 0) { nowMs = System.currentTimeMillis(); delay(10_000) } }
    val min = ((SleepTimer.at - nowMs).coerceAtLeast(0) / 60_000 + 1).toInt()
    return if (min >= 60) "${min / 60} h ${"%02d".format(min % 60)} min" else "$min min"
}

/** Sleep timer buttons: 15 / 30 / 60 minutes, Custom, and Off while it's running. */
@OptIn(ExperimentalLayoutApi::class)
@Composable
fun SleepChoices(onCustom: () -> Unit, dark: Boolean, after: () -> Unit = {}) {
    val fg = if (dark) Color.White else Ink
    val line = if (dark) Color(0x66FFFFFF) else Color(0x33000000)
    FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp, Alignment.CenterHorizontally), verticalArrangement = Arrangement.spacedBy(8.dp),
        modifier = Modifier.padding(top = 8.dp, bottom = 12.dp)) {
        listOf(15, 30, 60).forEach { m ->
            OutlinedButton({ SleepTimer.set(m); after() }, Modifier.heightIn(min = 48.dp), border = BorderStroke(1.dp, line),
                contentPadding = PaddingValues(horizontal = 12.dp)) { Text("$m min", color = fg) }
        }
        OutlinedButton(onCustom, Modifier.heightIn(min = 48.dp), border = BorderStroke(1.dp, line),
            contentPadding = PaddingValues(horizontal = 12.dp)) { Text(t("Custom"), color = fg) }
        if (SleepTimer.at > 0) OutlinedButton({ SleepTimer.off(); after() }, Modifier.heightIn(min = 48.dp), border = BorderStroke(1.dp, Gold),
            contentPadding = PaddingValues(horizontal = 12.dp)) { Text(t("Off"), color = if (dark) Gold else Accent) }
    }
}

/** Sleep timer chooser (from the bottom bar), with a custom length from 5 minutes to 4 hours. */
@Composable
fun SleepDialog(customOnly: Boolean = false, close: () -> Unit) {
    var custom by remember { mutableStateOf(customOnly) }
    var mins by remember { mutableFloatStateOf(45f) }
    AlertDialog(onDismissRequest = close,
        title = { Text(if (custom) "Stop the radio after" else "Sleep timer") },
        text = { Column(horizontalAlignment = Alignment.CenterHorizontally) {
            if (!custom) {
                Text(if (SleepTimer.at > 0) "Stops in ${sleepLeft()}" else "Turn the radio off by itself after:", color = InkSoft)
                SleepChoices(onCustom = { custom = true }, dark = false, after = close)
            } else {
                val m = (mins.toInt() / 5) * 5
                Text(if (m >= 60) "${m / 60} h ${"%02d".format(m % 60)} min" else "$m min", fontSize = 28.sp, fontWeight = FontWeight.SemiBold, color = Accent)
                Slider(mins, { mins = it }, valueRange = 5f..240f, steps = 46, modifier = Modifier.padding(top = 8.dp))
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    listOf(-15, -5, 5, 15).forEach { d ->
                        OutlinedButton({ mins = (mins + d).coerceIn(5f, 240f) }, Modifier.heightIn(min = 44.dp),
                            contentPadding = PaddingValues(horizontal = 10.dp)) { Text((if (d > 0) "+" else "−") + "${kotlin.math.abs(d)}") }
                    }
                }
            }
        } },
        confirmButton = { if (custom) Button({ SleepTimer.set((mins.toInt() / 5) * 5); close() }) { Text(t("Start")) } },
        dismissButton = { TextButton(close) { Text(t("Cancel")) } })
}

/** Share the song or station: picture card, text with a link, or copy the text and link. */
@Composable
fun ShareMenu(now: NowState, close: () -> Unit) {
    val ctx = LocalContext.current
    val scope = rememberCoroutineScope()
    val station = now.md.station?.toString() ?: ""
    val song = now.md.title?.toString() ?: ""
    val hasSong = song.isNotBlank() && song != station
    val artist = (now.md.artist?.toString() ?: "").split(" · ").filter { it != station }.joinToString(" · ")
    val link = now.id?.removePrefix("st|")?.let { stationLink(it) } ?: "https://ranjithkb.com/radio.html"
    val text = if (hasSong) "Listening to $song${if (artist.isNotBlank()) " by $artist" else ""} on $station · Radio Velvet\n$link"
        else "Listening to $station live on Radio Velvet\n$link"
    AlertDialog(onDismissRequest = close,
        title = { Text(if (hasSong) "Share this song" else "Share this station") },
        text = { Column {
            // runs in the activity's scope: closing this menu must not cancel the card while it's being drawn
            TextButton({ close(); (ctx as? androidx.activity.ComponentActivity)?.lifecycleScope?.launch {
                try { shareSongCard(ctx, if (hasSong) song else station, artist, station, if (hasSong) now.md.artworkUri?.toString()?.takeUnless(CarArt::isStationArt) else null, link) }
                catch (e: Exception) { android.widget.Toast.makeText(ctx, "Couldn't make the picture card", android.widget.Toast.LENGTH_SHORT).show() } } },
                Modifier.fillMaxWidth().heightIn(min = 48.dp)) {
                Icon(Icons.Filled.Image, null); Spacer(Modifier.width(10.dp)); Text(t("Picture card with link"), Modifier.weight(1f)) }
            TextButton({ close(); shareTextOnly(ctx, text) }, Modifier.fillMaxWidth().heightIn(min = 48.dp)) {
                Icon(Icons.Filled.Share, null); Spacer(Modifier.width(10.dp)); Text(t("Text with link"), Modifier.weight(1f)) }
            TextButton({ close(); copyText(ctx, text) }, Modifier.fillMaxWidth().heightIn(min = 48.dp)) {
                Icon(Icons.Filled.ContentCopy, null); Spacer(Modifier.width(10.dp)); Text(t("Copy text and link"), Modifier.weight(1f)) }
        } },
        confirmButton = { TextButton(close) { Text(t("Cancel")) } })
}

/** Drag the pinned languages into the order they appear in the row. */
@Composable
fun ArrangePins(list: List<Collection>, onSave: (List<String>) -> Unit, close: () -> Unit) {
    var order by remember { mutableStateOf(list) }
    val state = rememberLazyListState()
    val re = rememberReorderableLazyListState(state) { from, to -> order = order.toMutableList().apply { add(to.index, removeAt(from.index)) } }
    Dialog({ onSave(order.map { it.id }); close() }) {
        Surface(shape = RoundedCornerShape(16.dp), color = Paper) {
            Column(Modifier.padding(vertical = 16.dp)) {
                Text(t("Arrange pinned languages"), Modifier.padding(horizontal = 20.dp), fontWeight = FontWeight.SemiBold, fontSize = 18.sp)
                Text(t("Drag ≡ to change the order in the row."), Modifier.padding(20.dp, 4.dp), color = InkSoft, fontSize = 14.sp)
                LazyColumn(state = state, modifier = Modifier.heightIn(max = 420.dp)) {
                    items(order, key = { it.id }) { c ->
                        ReorderableItem(re, key = c.id) { dragging ->
                            Surface(color = if (dragging) AccentSoft else Paper, shadowElevation = if (dragging) 6.dp else 0.dp) {
                                Row(Modifier.fillMaxWidth().heightIn(min = 56.dp).padding(horizontal = 8.dp), verticalAlignment = Alignment.CenterVertically) {
                                    Icon(Icons.Filled.DragHandle, "Drag to move ${c.name}", tint = Accent,
                                        modifier = Modifier.draggableHandle().size(52.dp).padding(14.dp))
                                    Text(c.name, fontWeight = FontWeight.SemiBold)
                                }
                            }
                        }
                    }
                }
                Row(Modifier.fillMaxWidth().padding(horizontal = 12.dp), horizontalArrangement = Arrangement.End) {
                    Button({ onSave(order.map { it.id }); close() }, Modifier.heightIn(min = 48.dp)) { Text(t("Done")) }
                }
            }
        }
    }
}

/** 🎲 Spin: tap for a random station from the list you're on; press and hold for one from anywhere. */
@OptIn(androidx.compose.foundation.ExperimentalFoundationApi::class)
@Composable
fun SpinPill(onClick: () -> Unit, onLongClick: () -> Unit) {
    val haptic = androidx.compose.ui.platform.LocalHapticFeedback.current
    Surface(shape = RoundedCornerShape(8.dp), color = Color.Transparent, border = BorderStroke(1.dp, Gold),
        modifier = Modifier.heightIn(min = 44.dp).padding(vertical = 4.dp).clip(RoundedCornerShape(8.dp))
            .combinedClickable(onClick = onClick, onLongClickLabel = "Random station from anywhere", onLongClick = {
                haptic.performHapticFeedback(androidx.compose.ui.hapticfeedback.HapticFeedbackType.LongPress); onLongClick() })) {
        Row(Modifier.padding(horizontal = 14.dp, vertical = 6.dp), verticalAlignment = Alignment.CenterVertically) {
            Icon(Icons.Filled.Casino, null, Modifier.size(18.dp), tint = Gold); Spacer(Modifier.width(6.dp))
            Text(t("Spin"), fontWeight = FontWeight.SemiBold, fontSize = 14.sp, color = Ink)
        }
    }
}

/** Listening time: yours (this device, or every device when signed in) and everyone's total. */
@Composable
fun ListeningSection() {
    val ctx = LocalContext.current
    var mine by remember { mutableStateOf(Listen.local(ctx)) }
    var synced by remember { mutableStateOf(false) }
    var all by remember { mutableStateOf<Long?>(null) }
    LaunchedEffect(Session.name) {
        Listen.account(ctx)?.let { mine = it; synced = true }
        all = Listen.everyone(ctx)
    }
    Text(if (mine.total < 60_000) t("Nothing yet — your listening time starts counting now.") else t("You've listened for") + " ${Listen.hm(mine.total)}",
        fontWeight = FontWeight.SemiBold)
    if (mine.total >= 60_000) Text("This week: ${Listen.hm(mine.week)}" + if (synced) " · all your devices" else " · on this phone",
        color = InkSoft, fontSize = 14.sp)
    if (mine.top.isNotEmpty()) {
        Text(t("Your top stations"), Modifier.padding(top = 8.dp), fontWeight = FontWeight.Medium, fontSize = 14.sp)
        mine.top.forEach { (n, ms) -> Text("$n · ${Listen.hm(ms)}", fontSize = 14.sp, color = InkSoft) }
    }
    all?.let { m -> Text("Listeners have enjoyed ${"%,d".format(m / 60)} hours of radio on Radio Velvet.",
        Modifier.padding(top = 10.dp), color = Accent, fontSize = 14.sp, fontWeight = FontWeight.Medium) }
}

/**
 * Messages for app users, read from ranjithkb.com/radio-notes.json so new ones need no app update.
 * Each note: id, title, text, optional button + link, "to" (web / play / all), "times" (how often it
 * may show, once per app start), optional "until" (yyyy-mm-dd) and "sayTimes" (adds "shown N times").
 * A link "whatsapp:<message>" opens a WhatsApp chat with the owner; the number comes from a private
 * build secret, never from the code or the website. One note shows per app start, the first one due.
 * Pictures (his ask, 25 Dec 2026): "image" = a picture on media.ranjithkb.com (a poster, any size; shown whole above the
 * text), "imageAlt" = what it shows, for screen readers; "share": true adds "Share picture" (with "shareText" as the
 * caption). A note may be a picture only (no text). If the picture can't be fetched in 15 s the note shows without it,
 * or waits for the next start when it has no text.
 */
@Composable
fun AppNote() {
    val ctx = LocalContext.current
    val prefs = remember { ctx.getSharedPreferences("notes", Context.MODE_PRIVATE) }
    var note by remember { mutableStateOf<org.json.JSONObject?>(null) }
    var pic by remember { mutableStateOf<Pair<java.io.File, androidx.compose.ui.graphics.ImageBitmap>?>(null) }
    var n by remember { mutableStateOf(0) }
    LaunchedEffect(Unit) {
        if (Session.noteShown) return@LaunchedEffect
        val arr = try { org.json.JSONObject(Repo.notes() ?: return@LaunchedEffect).optJSONArray("notes") } catch (e: Exception) { null } ?: return@LaunchedEffect
        val today = java.text.SimpleDateFormat("yyyy-MM-dd", java.util.Locale.ROOT).format(java.util.Date())
        val me = if (BuildConfig.SELF_UPDATE) "web" else "play"
        for (k in 0 until arr.length()) {
            val o = arr.optJSONObject(k) ?: continue
            val id = o.optString("id"); if (id.isBlank()) continue
            val to = o.optString("to", "all"); if (to != "all" && to != me) continue
            val until = o.optString("until"); if (until.isNotBlank() && today > until) continue
            val times = o.optInt("times", 1); val seen = prefs.getInt(id, 0); if (seen >= times) continue
            if (o.optString("link").startsWith("whatsapp:") && BuildConfig.WA_NUMBER.isBlank()) continue
            val img = NotePicture.url(o)
            if (img != null) pic = NotePicture.fetch(ctx, id, img)
            if (img != null && pic == null && o.optString("text").isBlank()) continue   // a picture-only note waits for its picture
            n = seen + 1; prefs.edit().putInt(id, n).apply(); Session.noteShown = true; note = o; break
        }
    }
    val o = note ?: return
    val close = { note = null }
    // a tap on any of the note's buttons answers it: it never comes back (his ask, 29 Dec 2026); only closing it with
    // Back or a tap outside leaves it to show again, up to "times"
    val answered = { prefs.edit().putInt(o.optString("id"), 1_000_000).apply(); note = null }
    val times = o.optInt("times", 1)
    AlertDialog(onDismissRequest = close,
        title = { if (o.optString("title").isNotBlank()) Text(o.optString("title")) },
        text = { Column(Modifier.verticalScroll(rememberScrollState())) {
            pic?.let { (file, bmp) ->
                androidx.compose.foundation.Image(bmp, o.optString("imageAlt").ifBlank { o.optString("title") },
                    Modifier.fillMaxWidth().heightIn(max = 460.dp).clip(RoundedCornerShape(12.dp)),
                    contentScale = androidx.compose.ui.layout.ContentScale.Fit)
                if (o.optBoolean("share")) TextButton({ NotePicture.share(ctx, file, o.optString("shareText")) },
                    Modifier.heightIn(min = 44.dp)) { Text(t("Share picture")) }
                Spacer(Modifier.height(10.dp))
            }
            o.optString("text").split("\n\n").filter { it.isNotBlank() }.forEachIndexed { i, para ->
                Text(para, if (i > 0) Modifier.padding(top = 10.dp) else Modifier) }
            if (o.optBoolean("sayTimes")) Text("This note is shown only $times times (this is $n of $times).",
                Modifier.padding(top = 10.dp), color = InkSoft, fontSize = 13.sp)
        } },
        confirmButton = {
            val link = o.optString("link"); val label = o.optString("button")
            if (link.isNotBlank() && label.isNotBlank()) Button({
                val url = if (link.startsWith("whatsapp:"))
                    "https://wa.me/${BuildConfig.WA_NUMBER}?text=" + android.net.Uri.encode(link.removePrefix("whatsapp:")) else link
                try { ctx.startActivity(android.content.Intent(android.content.Intent.ACTION_VIEW, android.net.Uri.parse(url))
                    .addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK)) } catch (e: Exception) { openUrl(ctx, url) }
                answered()
            }, Modifier.heightIn(min = 44.dp)) { Text(label) }
            else TextButton(answered, Modifier.heightIn(min = 44.dp)) { Text(t("OK")) }
        },
        dismissButton = { if (o.optString("link").isNotBlank() && o.optString("button").isNotBlank())
            TextButton(answered, Modifier.heightIn(min = 44.dp)) { Text(t("Not now")) } })
}

/** Pictures in app notes: only from his own media address, fetched once, kept for sharing. */
object NotePicture {
    /** Pure: the note's picture link, or null when it has none or it isn't on media.ranjithkb.com (https). */
    fun url(o: org.json.JSONObject): String? = o.optString("image").trim()
        .takeIf { it.startsWith("https://media.ranjithkb.com/") && !it.contains("..") }
    suspend fun fetch(ctx: Context, id: String, url: String): Pair<java.io.File, androidx.compose.ui.graphics.ImageBitmap>? =
        withContext(Dispatchers.IO) { runCatching { kotlinx.coroutines.withTimeout(15_000) {
            val dir = java.io.File(ctx.cacheDir, "cards").apply { mkdirs() }
            val f = java.io.File(dir, "note-" + id.replace(Regex("[^A-Za-z0-9_-]"), "_") + "." + (url.substringAfterLast('.', "png").substringBefore('?').take(4)))
            if (!f.exists() || f.length() == 0L) { val tmp = java.io.File(f.path + ".part")
                val c = java.net.URL(url).openConnection() as java.net.HttpURLConnection
                c.connectTimeout = 8000; c.readTimeout = 10000; c.setRequestProperty("User-Agent", "RanjithkbRadio-Android")
                c.inputStream.use { inp -> tmp.outputStream().use { inp.copyTo(it) } }; tmp.renameTo(f) }
            // posters can be big: shrunk to at most about 1440 px wide for the screen; the shared file stays full size
            val o = android.graphics.BitmapFactory.Options().apply { inJustDecodeBounds = true }
            android.graphics.BitmapFactory.decodeFile(f.path, o)
            var sample = 1; while (o.outWidth / (sample * 2) >= 1080) sample *= 2
            val b = android.graphics.BitmapFactory.decodeFile(f.path, android.graphics.BitmapFactory.Options().apply { inSampleSize = sample })
                ?: return@withTimeout null
            f to b.asImageBitmap().also { it.prepareToDraw() }
        } }.getOrNull() }
    fun share(ctx: Context, file: java.io.File, caption: String) {
        val uri = androidx.core.content.FileProvider.getUriForFile(ctx, ctx.packageName + ".files", file)
        val type = if (file.name.endsWith(".jpg") || file.name.endsWith(".jpeg")) "image/jpeg" else "image/png"
        val send = android.content.Intent(android.content.Intent.ACTION_SEND).setType(type)
            .putExtra(android.content.Intent.EXTRA_STREAM, uri).addFlags(android.content.Intent.FLAG_GRANT_READ_URI_PERMISSION)
            .apply { if (caption.isNotBlank()) putExtra(android.content.Intent.EXTRA_TEXT, caption)
                clipData = android.content.ClipData.newRawUri("picture", uri) }
        try { ctx.startActivity(android.content.Intent.createChooser(send, "Share").addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK)) }
        catch (e: Exception) { }
    }
}

/** What the last Back did (player / page / tab / note / leave), for the device check t30. */
object BackStep { @Volatile var last = "" }

/** What "Play the last station on opening" last did ("play" / "resume"), for the device check t32. */
object AutoPlayLog { @Volatile var last = "" }

/** What the Stations list shows instead of a blank page while it loads or when the network failed (Chandu, Dec 2026). */
@Composable
fun ListEmpty(loading: Boolean, retry: () -> Unit) {
    Column(Modifier.fillMaxWidth().padding(horizontal = 24.dp, vertical = 32.dp).semantics(mergeDescendants = true) { },
        horizontalAlignment = Alignment.CenterHorizontally) {
        if (loading) {
            Text(t("Loading stations…"), fontSize = 16.sp, color = Title)
            Text(t("This can take a moment on a weak signal."), fontSize = 14.sp, color = Soft, modifier = Modifier.padding(top = 6.dp))
        } else {
            Text(t("Couldn't load the stations"), fontSize = 16.sp, color = Title)
            Text(t("The signal may be weak. The app keeps trying by itself."), fontSize = 14.sp, color = Soft,
                modifier = Modifier.padding(top = 6.dp))
            OutlinedButton(retry, Modifier.padding(top = 14.dp).heightIn(min = 48.dp)) { Text(t("Try again")) }
        }
    }
}

/** A television: Android TV / Google TV (leanback), Fire TV, or anything that reports TV mode. */
fun isTv(ctx: android.content.Context): Boolean {
    val pm = ctx.packageManager
    return pm.hasSystemFeature(android.content.pm.PackageManager.FEATURE_LEANBACK) ||
        pm.hasSystemFeature("amazon.hardware.fire_tv") ||
        (ctx.getSystemService(android.content.Context.UI_MODE_SERVICE) as? android.app.UiModeManager)?.currentModeType ==
            android.content.res.Configuration.UI_MODE_TYPE_TELEVISION
}
