package com.ranjithkb.radionative

import android.graphics.Bitmap
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.asAndroidBitmap
import androidx.compose.ui.semantics.getOrNull
import androidx.compose.ui.test.*
import androidx.compose.ui.test.captureToImage
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import androidx.compose.ui.test.onRoot
import androidx.compose.ui.unit.sp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.Alignment
import androidx.compose.ui.input.nestedscroll.nestedScroll
import androidx.compose.foundation.clickable
import androidx.compose.ui.platform.testTag
import androidx.media3.common.MediaMetadata
import org.junit.Rule
import org.junit.Assert.*
import androidx.compose.ui.geometry.Offset
import androidx.compose.runtime.getValue
import androidx.compose.runtime.setValue
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.runtime.mutableStateOf
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import java.io.File

/** Draws the main screens (no phone needed) so the look can be checked: PNG files in build/screens. */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [34], qualifiers = "w390dp-h844dp-xxhdpi")
class ScreensTest {
    @get:Rule val rule = createAndroidComposeRule<androidx.activity.ComponentActivity>()

    private var promo = false     // promo shots: no Radio Mango (paused at Manorama's request, 7 Dec 2026), a different song
    private val sts get() = if (promo) allSts.filter { it.id != "radiomango" } else allSts
    private val allSts = listOf(
        Station("radiomalabar", "Radio Malabar", "online", listOf("x"), "malayalam"),
        Station("radiomango", "Radio Mango", "fm", listOf("x"), "malayalam"),
        Station("homefm", "Home FM", "fm", listOf("x"), "malayalam"),
        Station("hit967", "Hit 96.7", "fm", listOf("x"), "malayalam", geo = "AE"),
        Station("airananthapuri", "AIR Ananthapuri", "air", listOf("x"), "malayalam"),
        Station("clubfm", "Club FM 94.3", "fm", listOf("x"), "malayalam"),
        Station("radiosuno", "Radio Suno", "fm", listOf("x"), "malayalam"),
        Station("sunobahrain", "Suno Bahrain", "fm", listOf("x"), "malayalam"),
        Station("radiolemon", "Radio Lemon UK", "online", listOf("x"), "malayalam"),
        Station("akashvanikochi", "AIR Kochi FM", "air", listOf("x"), "malayalam"))
    // the real catalogue size, so the search screen reads "Search all 5,3xx stations"
    private val every = allSts + (1..5310).map { Station("s$it", "Station $it", "online", listOf("x"), "other") }

    private fun now(playing: Boolean = true, song: Boolean = true) = NowState(null).apply {
        this.playing = playing; id = "st|malayalam:radiomalabar"
        md = MediaMetadata.Builder().setStation("Radio Malabar").setTitle(if (!song) "Radio Malabar" else if (promo) "Alliyilam Poovo" else "Karunamaya")
            .setArtist(if (!song) "Malayalam" else if (promo) "Mangalam Nerunnu · Radio Malabar" else "K. S. Chithra · Radio Malabar")
            .setExtras(android.os.Bundle().apply { putString("lang", "Malayalam") }).build()
    }

    private fun shot(name: String, dark: Boolean, theme: String = "velvet", text: Int = 0, font: String = "jost", spacing: Int = 0,
                     viz: String = "off", animated: Boolean = false, look: String = "std", lookColours: String = "original",
                     content: @Composable () -> Unit) {
        Theme.look = look; Theme.lookColours = lookColours; Theme.playerOpen = look != "std"
        Theme.mode = "phone"; Theme.sysDark = dark; Theme.themeId = theme; Theme.text = text; Theme.font = font; Theme.spacing = spacing; Theme.viz = viz
        if (animated) rule.mainClock.autoAdvance = false
        rule.setContent {
            val d = androidx.compose.ui.platform.LocalDensity.current
            androidx.compose.runtime.CompositionLocalProvider(androidx.compose.ui.platform.LocalDensity provides
                androidx.compose.ui.unit.Density(d.density, d.fontScale * Theme.textScale)) {
                MaterialTheme(typography = PoppinsType) { Surface(Modifier.fillMaxSize(), color = Paper) { content() } }
            }
        }
        if (animated) rule.mainClock.advanceTimeBy(1200) else rule.waitForIdle()
        capture(name)
    }

    private fun capture(name: String) {
        val root = rule.activity.window.decorView.rootView
        val bmp = Bitmap.createBitmap(root.width, root.height, Bitmap.Config.ARGB_8888)
        root.draw(android.graphics.Canvas(bmp))
        val dir = File("build/screens").apply { mkdirs() }
        File(dir, "$name.png").outputStream().use { bmp.compress(Bitmap.CompressFormat.PNG, 100, it) }
    }

    private val stats = Stats.Data(mapOf("malayalam:radiomalabar" to 11100, "malayalam:radiomango" to 3000, "malayalam:homefm" to 480,
        "malayalam:clubfm" to 45), mapOf("malayalam:radiomango" to (4.6 to 38), "malayalam:clubfm" to (4.5 to 7), "malayalam:homefm" to (5.0 to 2),
        "malayalam:radiomalabar" to (4.8 to 12)), "2026-11-15",
        hearts = mapOf("malayalam:radiomango" to 120, "malayalam:radiomalabar" to 64, "malayalam:clubfm" to 9),
        tags = mapOf("malayalam:radiomango" to listOf("Today's hits", "2000s")))

    @Composable private fun Stations(playing: Boolean, sortBy: String = "az", tab: Int = 0) = Column(Modifier.fillMaxSize()) {
        Box(Modifier.tourTarget("header")) { Header(onSearch = {}, onAddOwn = {}) }
        Box(Modifier.tourTarget("langs")) {
        LangTabs(listOf(LangTab(PICKS, t("Velvet Selection"), star = true), LangTab("malayalam", "Malayalam", true),
            LangTab("english", "English"), LangTab("tamil", "Tamil"), LangTab("_langs", t("All languages"), icon = true)), "malayalam", {}, {}) }
        Box(Modifier.tourTarget("sort")) {
        // as in the app since 2.10: one sentence under the languages
        SentenceFilter(t("All kinds"), {}, orderPhrase(sortBy, false)) {} }
        val shown = Stats.sort(sts, sortBy, stats)
        val top = if (sortBy == "heard") Stats.top3(shown, stats) else emptySet()
        LazyColumn(Modifier.weight(1f)) {
            items(shown) { s ->
                val base = mapOf("fm" to "FM", "air" to "Akashvani", "online" to "Online")[s.category] ?: ""
                val sub = when (sortBy) { "heard" -> Stats.heardLabel(stats.week[s.key]) + " · " + base
                    "loved" -> Stats.lovedLabel(stats.hearts[s.key]) + " · " + base; else -> base }
                Box(if (s == shown.first()) Modifier.tourTarget("row") else Modifier) {
                StationRow(s, sub, s.id == "radiomango", s.id == "radiomalabar", playing, {}, {}, badge = s.key in top) } }
        }
        Box(Modifier.tourTarget("player")) { MiniPlayer(now(playing), null, true, {}, {}, CastUi(true, false), {}, {}) {} }
        Box(Modifier.tourTarget("nav")) { BottomNav(tab, 12) {} }
    }

    private fun hasClickLabel(l: String) = SemanticsMatcher("click label $l") {
        it.config.getOrNull(androidx.compose.ui.semantics.SemanticsActions.OnClick)?.label == l }

    // ---- 2.7: star tab, soft pill, several alarms, first-time tour
    private fun twoAlarms() {
        val ctx = rule.activity
        ctx.getSharedPreferences("alarm", 0).edit().clear().commit()
        val mango = Alarm.stationJson(sts[1], "Malayalam")
        Alarm.save(ctx, Alarm.Setup(true, 6, 30, Alarm.WORKDAYS, mango, 60, 70, id = 1, name = "Work"))
        Alarm.save(ctx, Alarm.Setup(true, 8, 15, Alarm.WEEKEND, Alarm.stationJson(sts[0], "Malayalam"), 120, 60, id = 2, name = "Weekend", backup = "tone"))
        Alarm.save(ctx, Alarm.Setup(false, 22, 0, emptySet(), null, 0, 50, id = 3))
    }
    @Composable private fun Picks(dark: Boolean = false) = Column(Modifier.fillMaxSize()) {
        Header(onSearch = {})
        LangTabs(listOf(LangTab(PICKS, t("Velvet Selection"), star = true), LangTab("malayalam", "Malayalam", true),
            LangTab("english", "English"), LangTab("tamil", "Tamil"), LangTab("_langs", t("All languages"), icon = true)), PICKS, {}, {})
        PicksHeading(false)
        LazyColumn(Modifier.weight(1f)) { items(sts.take(7)) { s ->
            StationRow(s, if (s.id == "hit967") "Malayalam · Only plays in the UAE" else "Malayalam", s.id == "radiomango", s.id == "radiomalabar", true, {}, {}) } }
        MiniPlayer(now(true), null, true, {}, {}, CastUi(true, false), {}, {}) {}
        BottomNav(0, 12) {}
    }
    @Test fun v31_velvet_selection() = shot("v31-velvet-selection", false) { Picks() }
    @Test fun v32_velvet_selection_dark() = shot("v32-velvet-selection-dark", true) { Picks() }
    // ---- Google Play phone screenshots: the real screen at true phone proportions, 1080 × 2160 (Play's tallest allowed, 2:1)
    private fun exactOk() { org.robolectric.shadows.ShadowAlarmManager.setCanScheduleExactAlarms(true) }
    @Test @Config(qualifiers = "w360dp-h720dp-xxhdpi") fun p01() = shot("play-p01-stations", false) { Stations(true, "heard") }
    @Test @Config(qualifiers = "w360dp-h720dp-xxhdpi") fun p02() = shot("play-p02-velvet-selection", false) { Picks() }
    @Test @Config(qualifiers = "w360dp-h720dp-xxhdpi") fun p03() = shot("play-p03-player-bars", false, viz = "bars", animated = true) { Player(true) }
    @Test @Config(qualifiers = "w360dp-h720dp-xxhdpi") fun p04() = shot("play-p04-player-waves-dark", true, viz = "waves", animated = true) { Player(true) }
    @Test @Config(qualifiers = "w360dp-h720dp-xxhdpi") fun p05() = shot("play-p05-valve-radio", false, look = "valve", animated = true) { Player(true) }
    @Test @Config(qualifiers = "w360dp-h720dp-xxhdpi") fun p06() = shot("play-p06-boombox-dark", true, look = "boombox", animated = true) { Player(true) }
    @Test @Config(qualifiers = "w360dp-h720dp-xxhdpi") fun p07() = shot("play-p07-colour-themes", false) { ThemesScreen {} }
    @Test @Config(qualifiers = "w360dp-h720dp-xxhdpi") fun p08() { Eq.save(rule.activity, true, "Music", Eq.PRESETS["Music"]!!.copyOf())
        shot("play-p08-equaliser", false) { EqualiserScreen {} } }
    @Test @Config(qualifiers = "w360dp-h720dp-xxhdpi") fun p09() { exactOk(); twoAlarms()
        shot("play-p09-alarms", false) { AlarmScreen(sts.map { it to "Malayalam" }) {} } }
    @Test @Config(qualifiers = "w360dp-h720dp-xxhdpi") fun p10() { exactOk(); twoAlarms()
        shot("play-p10-alarm-edit", false) { AlarmEdit(Alarm.byId(rule.activity, 1)!!, false, sts.map { it to "Malayalam" }) {} } }
    @Test @Config(qualifiers = "w360dp-h720dp-xxhdpi") fun p11() = shot("play-p11-visualiser", false, viz = "circle", animated = true) { VisualiserScreen {} }
    @Test @Config(qualifiers = "w360dp-h720dp-xxhdpi") fun p12() = shot("play-p12-stations-kaavu-dark", true, theme = "kaavu") { Stations(true) }
    @Test @Config(qualifiers = "w360dp-h720dp-xxhdpi") fun p13() = shot("play-p13-player-sandhya", false, theme = "sandhya", viz = "bars", animated = true) { Player(true) }
    // 2.10 store screenshots: the new Home tab, light and dark
    @Test @Config(qualifiers = "w360dp-h720dp-xxhdpi") fun p14() = shot("play-p14-home", false) { Home() }
    @Test @Config(qualifiers = "w360dp-h720dp-xxhdpi") fun p15() = shot("play-p15-home-dark", true) { Home() }

    @Test fun v40_data_saver() { DataSaver.save(rule.activity, DataSaver.MOBILE)
        rule.activity.getSharedPreferences("datause", 0).edit().clear().commit()
        DataUse.add(rule.activity, DataUse.monthKey(), 412_000_000, 1_830_000_000)
        shot("v40-data-saver", false) { DataSaverScreen {} }; DataSaver.save(rule.activity, DataSaver.OFF) }
    @Test fun v41_data_saver_dark() { DataSaver.save(rule.activity, DataSaver.ON)
        shot("v41-data-saver-dark", true) { DataSaverScreen {} }; DataSaver.save(rule.activity, DataSaver.OFF) }
    // ---- the tidier Info tab
    @Composable private fun Info() = Column(Modifier.fillMaxSize()) { Box(Modifier.weight(1f)) { InfoTab(73, null, {}, {}, {}) }; BottomNav(2, 12) {} }
    @Test fun v50_info_tab() = shot("v50-info", false) { Info() }
    @Test fun v51_info_tab_dark() = shot("v51-info-dark", true) { Info() }
    @Test fun v52_info_tab_scrolled() { shot("v52-info-x", false) { Info() }
        rule.onNode(hasScrollToNodeAction()).performScrollToNode(hasText("Credits")); rule.waitForIdle(); capture("v52-info-scrolled") }
    @Test fun v53_info_about_page() { shot("v53-info-y", false) { Info() }
        rule.onNode(hasScrollToNodeAction()).performScrollToNode(hasText("What the app can do"))
        rule.onNodeWithText("What the app can do").performClick(); rule.waitForIdle(); capture("v53-info-what-it-can-do")
        rule.onNodeWithText("Data saver", substring = true).assertExists() }
    @Test @Config(qualifiers = "w360dp-h740dp-xxhdpi") fun v54_info_large_text_360() = shot("v54-info-large-360", false, text = 2) { Info() }
    // ---- the app in Malayalam and Hindi
    private fun inLang(c: String, name: String, dark: Boolean = false, body: @Composable () -> Unit) {
        Lang.code = c; try { shot(name, dark, content = body) } finally { Lang.code = "en" } }
    @Test fun v60_ml_stations() = inLang("ml", "v60-ml-stations") { Stations(true) }
    @Test fun v61_ml_info() = inLang("ml", "v61-ml-info") { Info() }
    @Test fun v62_ml_settings() = inLang("ml", "v62-ml-settings") { SettingsScreen({}) {} }
    @Test fun v63_ml_alarm_edit() { twoAlarms(); inLang("ml", "v63-ml-alarm-edit") { AlarmEdit(Alarm.byId(rule.activity, 1)!!, false, sts.map { it to "Malayalam" }) {} } }
    @Test fun v64_ml_tour() { var st by androidx.compose.runtime.mutableIntStateOf(1)
        inLang("ml", "v64-ml-tour") { Box(Modifier.fillMaxSize()) { Stations(true); TourOverlay(st, { st = it }) {} } } }
    @Test fun v65_ml_data_saver_dark() = inLang("ml", "v65-ml-data-saver-dark", true) { DataSaverScreen {} }
    @Test fun v66_hi_stations() = inLang("hi", "v66-hi-stations") { Stations(true) }
    @Test fun v67_hi_settings() = inLang("hi", "v67-hi-settings") { SettingsScreen({}) {} }
    @Test @Config(qualifiers = "w360dp-h740dp-xxhdpi") fun v68_ml_info_360_large() { Lang.code = "ml"; try { shot("v68-ml-info-360-large", false, text = 2) { Info() } } finally { Lang.code = "en" } }

    // ---- Android TV / Google TV
    private val tvCols = listOf(Collection("malayalam", "Malayalam", "മലയാളം", "", emptyList()), Collection("english-news", "English news", "", "", emptyList()),
        Collection("tamil", "Tamil", "", "", emptyList()), Collection("hindi", "Hindi", "", "", emptyList()))
    @Composable private fun Tv() = Box(Modifier.fillMaxSize().background(Paper)) {
        TvHome(tvCols, sts.take(3), now(true), onOpenPlayer = {}, load = { sts }) { _, _ -> } }
    @Test @Config(qualifiers = "w960dp-h540dp-land-television-xhdpi") fun tv01_home() = shot("tv01-home", true) { Tv() }
    @Test @Config(qualifiers = "w960dp-h540dp-land-television-xhdpi") fun tv02_player() = shot("tv02-player", true) { Box(Modifier.fillMaxSize().background(Paper)) { TvPlayer(now(true), null, isFav = true) {} } }
    // 2.10.2: the TV's own pages (Favourites, Settings, Info), reached from the buttons at the top
    @Composable private fun TvPage(p: String) = Box(Modifier.fillMaxSize().background(Paper)) {
        TvHome(tvCols, sts.take(6), now(true), onOpenPlayer = {}, screen = p, load = { sts }) { _, _ -> } }
    @Test @Config(qualifiers = "w960dp-h540dp-land-television-xhdpi") fun tv04_favourites() {
        shot("tv04-favourites", true) { TvPage(TV_FAVS) }; assertTrue(rule.onAllNodesWithText("Favourites", useUnmergedTree = true).fetchSemanticsNodes().size >= 2) }
    @Test @Config(qualifiers = "w960dp-h540dp-land-television-xhdpi") fun tv05_settings() {
        shot("tv05-settings", true) { TvPage(TV_SETTINGS) }
        rule.onNodeWithText("Sleep timer").assertExists(); rule.onNodeWithText("Even volume").assertExists() }
    @Test @Config(qualifiers = "w960dp-h540dp-land-television-xhdpi") fun tv06_info() {
        shot("tv06-info", true) { TvPage(TV_INFO) }; rule.onNodeWithText("hello@ranjithkb.com").assertExists() }
    @Test @Config(qualifiers = "w960dp-h540dp-land-television-xhdpi") fun tv03_home_malayalam() = inLang("ml", "tv03-home-ml", true) { Tv() }
    @Test @Config(qualifiers = "w960dp-h540dp-land-television-xhdpi") fun tv04_player_hindi() = inLang("hi", "tv04-player-hi", true) { Box(Modifier.fillMaxSize().background(Paper)) { TvPlayer(now(false), null, isFav = false) {} } }
    @Test @Config(qualifiers = "w960dp-h540dp-land-television-xhdpi") fun tv05_first_station_has_focus() {
        shot("tv05-x", true) { Tv() }
        rule.waitForIdle()
        assertTrue("the remote starts on the first station", rule.onAllNodes(androidx.compose.ui.test.isFocused()).fetchSemanticsNodes().isNotEmpty())
    }

    // 2.11: Back from the player returns to the same station, far down and far along
    @Test @Config(qualifiers = "w960dp-h540dp-land-television-xhdpi") fun tv07_back_keeps_your_place() {
        val many = (1..12).map { Collection("c$it", "Language $it", "", "", emptyList()) }
        fun list(id: String) = (1..20).map { Station("s$it", "$id station $it", "", listOf("x"), id) }
        val player = mutableStateOf(false); var last: String? = null
        rule.setContent { val places = androidx.compose.runtime.saveable.rememberSaveableStateHolder()
            if (!player.value) places.SaveableStateProvider("home") { TvHome(many, emptyList(), now(true), last, { last = it }, {}, load = { list(it) }) { _, _ -> } } }
        rule.waitForIdle()
        fun key(k: android.view.KeyEvent.() -> Unit = {}, code: Int) { rule.activity.dispatchKeyEvent(android.view.KeyEvent(0, code))
            rule.activity.dispatchKeyEvent(android.view.KeyEvent(1, code)); rule.waitForIdle() }
        repeat(8) { key(code = android.view.KeyEvent.KEYCODE_DPAD_DOWN) }; repeat(9) { key(code = android.view.KeyEvent.KEYCODE_DPAD_RIGHT) }
        val before = last
        assertTrue("moved far from the start: $before", before != null && before.startsWith("c") && before.endsWith("s10"))
        player.value = true; rule.waitForIdle(); player.value = false; rule.waitForIdle()
        assertEquals(before, last)
        rule.onNode(androidx.compose.ui.test.isFocused()).assertExists()
            .assertContentDescriptionContains(before!!.substringBefore('|') + " station 10")
    }
    @Test @Config(qualifiers = "w960dp-h540dp-land-television-xhdpi") fun tv08_sound_presets() {
        Eq.save(rule.activity, false, "Normal", IntArray(5))
        shot("tv08-player-sound", true) { Box(Modifier.fillMaxSize().background(Paper)) { TvPlayer(now(true), null, isFav = true) {} } }
        rule.onNodeWithText("Equaliser: Normal").performClick(); rule.waitForIdle()
        rule.onNodeWithText("Equaliser: Voice & news").assertExists(); assertTrue(Eq.on(rule.activity))
        Eq.save(rule.activity, false, "Normal", IntArray(5))
    }
    // 2.11: car stereos. What plays stands at the right, so Favourites keeps its full height
    @Composable private fun Car(w: Int) = Row(Modifier.fillMaxSize()) { SideRail(1, 12) {}
        Column(Modifier.weight(1f)) { Header(onSearch = {}, onAddOwn = {})
            FavsTab(sts, now(true), langOf = { "Malayalam" }, onPlay = {}, recent = sts.drop(3).map { Recent.Item(it, "Malayalam", 1L) }, onRecent = {},
                onChanged = {}, favs = Favs(rule.activity), onPicks = {}, onAddOwn = {}) }
        NowPanel(now(true), null, true, {}, {}, MainLayout.sideWidth(w)) {} }
    private fun car(name: String, w: Int) {
        shot(name, false) { Car(w) }
        rule.onNodeWithText("Home FM").assertIsDisplayed(); rule.onNodeWithTag("now-panel").assertIsDisplayed()
        rule.onNodeWithContentDescription("Next station").assertIsDisplayed(); rule.onNodeWithContentDescription("Pause").assertIsDisplayed()
    }
    @Test @Config(qualifiers = "w1280dp-h720dp-land-mdpi") fun car01_1280x720() = car("car01-1280x720", 1280)
    @Test @Config(qualifiers = "w1024dp-h600dp-land-mdpi") fun car02_1024x600() = car("car02-1024x600", 1024)
    @Test @Config(qualifiers = "w800dp-h480dp-land-mdpi") fun car03_800x480() = car("car03-800x480", 800)
    @Test @Config(qualifiers = "w915dp-h412dp-land-xxhdpi") fun car04_phone_landscape() = car("car04-phone-landscape", 915)
    @Test fun ded01_player_with_dedicate() {
        var n = 0
        shot("ded01-player-dedicate", false) { PlayerContent(now(true), null, "Malayalam", CastUi(true, false), {}, {}, {}, {}, {}, {}, true, {}, { n++ }) {} }
        rule.onNodeWithText("DEDICATE").performScrollTo().performClick(); assertEquals(1, n)
    }
    @Test fun v01_pill_light() = shot("v01-pill-light", false) { Stations(true) }
    @Test fun v02_pill_dark() = shot("v02-pill-dark", true) { Stations(true) }
    @Test fun v03_pill_favourites_dark_rosewood() = shot("v03-pill-favs-rosewood-dark", true, theme = "rosewood") { Stations(true, tab = 1) }
    @Test fun v04_alarms_list() { twoAlarms(); shot("v04-alarms-list", false) { AlarmScreen(sts.map { it to "Malayalam" }) {} } }
    @Test fun v05_alarms_list_dark() { twoAlarms(); shot("v05-alarms-list-dark", true) { AlarmScreen(sts.map { it to "Malayalam" }) {} } }
    @Test fun v06_alarms_empty() { rule.activity.getSharedPreferences("alarm", 0).edit().clear().commit()
        shot("v06-alarms-empty", false) { AlarmScreen(sts.map { it to "Malayalam" }) {} } }
    @Test fun v07_alarm_edit() { twoAlarms(); shot("v07-alarm-edit", false) {
        AlarmEdit(Alarm.byId(rule.activity, 2)!!, false, sts.map { it to "Malayalam" }) {} } }
    @Test @Config(qualifiers = "w360dp-h740dp-xxhdpi") fun v08_alarm_edit_large_360() { twoAlarms()
        shot("v08-alarm-edit-large-360", false, text = 2) { AlarmEdit(Alarm.byId(rule.activity, 1)!!, false, sts.map { it to "Malayalam" }) {} } }
    @Test fun v09_add_weekend_alarm_by_touch() {
        twoAlarms()
        shot("v09a-before-add", false) { AlarmScreen(sts.map { it to "Malayalam" }) {} }
        rule.onNode(hasClickLabel("Add an alarm")).performScrollTo().performClick(); rule.waitForIdle()
        rule.onNodeWithText("Weekend").performClick(); rule.waitForIdle()
        rule.onNodeWithText("The last station I played").assertExists()
        capture("v09b-new-alarm-weekend")
        rule.onNodeWithText("A favourite that's working").performClick(); rule.waitForIdle()
        capture("v09c-backup-choices")
        rule.onNodeWithText("The phone's alarm sound").performClick(); rule.waitForIdle()
        rule.onNode(hasClickLabel("Save alarm")).assertIsDisplayed().performClick(); rule.waitForIdle()
        val l = Alarm.all(rule.activity)
        assertEquals(4, l.size)
        val n = l.first { it.id == 4 }
        assertEquals(Alarm.WEEKEND, n.days); assertEquals("tone", n.backup); assertTrue(n.on)
        capture("v09d-list-after-add")
    }
    @Test fun v10_back_leaves_alarm_unchanged() {
        twoAlarms()
        shot("v10-x", false) { AlarmScreen(sts.map { it to "Malayalam" }) {} }
        rule.onAllNodes(hasClickLabel("Edit the alarm"))[0].performClick(); rule.waitForIdle()
        rule.onNodeWithText("Every day").performClick(); rule.waitForIdle()
        rule.onAllNodes(hasContentDescription("Back")).onLast().performClick(); rule.waitForIdle()
        assertEquals(Alarm.WORKDAYS, Alarm.byId(rule.activity, 1)!!.days)
    }
    @Test fun v11_delete_alarm() {
        twoAlarms()
        shot("v11-x", false) { AlarmScreen(sts.map { it to "Malayalam" }) {} }
        rule.onAllNodes(hasClickLabel("Edit the alarm"))[1].performClick(); rule.waitForIdle()
        rule.onNode(hasClickLabel("Delete alarm")).performScrollTo().performClick(); rule.waitForIdle()
        assertNull(Alarm.byId(rule.activity, 2)); assertEquals(2, Alarm.all(rule.activity).size)
    }
    @Test fun v12_switch_alarm_off_in_list() {
        twoAlarms()
        shot("v12-x", false) { AlarmScreen(sts.map { it to "Malayalam" }) {} }
        rule.onNode(hasContentDescription(":15", substring = true)).performClick(); rule.waitForIdle()
        assertFalse(Alarm.byId(rule.activity, 2)!!.on)
    }

    /** One tour step drawn over the Stations screen (the overlay finds the parts by their measured place). */
    private fun tourShot(step: Int, dark: Boolean = false) {
        var st by androidx.compose.runtime.mutableIntStateOf(step)
        shot("v2${step}-tour-${step + 1}" + if (dark) "-dark" else "", dark) {
            Box(Modifier.fillMaxSize()) { Stations(true); if (st >= 0) TourOverlay(st, { st = it }) { st = -1 } } }
    }
    @Test fun v20_tour_1() = tourShot(0)
    @Test fun v21_tour_2() = tourShot(1)
    @Test fun v22_tour_3() = tourShot(2)
    @Test fun v23_tour_4() = tourShot(3)
    @Test fun v24_tour_5() = tourShot(4)
    @Test fun v25_tour_6() = tourShot(5)
    @Test fun v26_tour_7() = tourShot(6)
    @Test fun v27_tour_8() = tourShot(7)
    @Test fun v28_tour_dark() = tourShot(1, dark = true)
    @Test fun v29_tour_walk_through_and_skip() {
        var st by androidx.compose.runtime.mutableIntStateOf(0); var ended = 0
        shot("v29-x", false) { Box(Modifier.fillMaxSize()) { Stations(true); if (st >= 0) TourOverlay(st, { st = it }) { st = -1; ended++ } } }
        rule.onNode(hasClickLabel("Show me")).performClick(); rule.waitForIdle(); assertEquals(1, st)
        repeat(6) { rule.onNode(hasClickLabel("Next")).performClick(); rule.waitForIdle() }
        assertEquals(7, st)
        rule.onNode(hasClickLabel("Back")).performClick(); rule.waitForIdle(); assertEquals(6, st)
        rule.onNode(hasClickLabel("Next")).performClick(); rule.waitForIdle()
        rule.onNode(hasClickLabel("Done")).performClick(); rule.waitForIdle()
        assertEquals(-1, st); assertEquals(1, ended)
        // and once more, skipping half way
        st = 3; rule.waitForIdle()
        rule.onNode(hasClickLabel("Skip the tour")).performClick(); rule.waitForIdle()
        assertEquals(-1, st); assertEquals(2, ended)
        // "No thanks" on the welcome
        st = 0; rule.waitForIdle()
        rule.onNode(hasClickLabel("No thanks")).performClick(); rule.waitForIdle()
        assertEquals(-1, st); assertEquals(3, ended)
    }
    @Test fun v30_tour_lights_the_right_parts() {
        shot("v30-x", false) { Stations(true) }
        listOf("star", "langs", "sort", "row", "header", "player", "nav").forEach {
            assertTrue("$it is measured", Tour.targets[it]?.let { r -> r.width > 0 && r.height > 0 } == true) }
        val star = Tour.targets["star"]!!; val langs = Tour.targets["langs"]!!
        assertTrue("star inside the language row", langs.contains(star.center))
        assertTrue("nav at the bottom", Tour.targets["nav"]!!.top > Tour.targets["player"]!!.top)
    }

    @Composable private fun Player(playing: Boolean, song: Boolean = true) = PlayerContent(now(playing, song), null, "Malayalam", CastUi(true, false),
        {}, {}, if (song) ({}) else null, {}, {}, {}) { Text("♥  120 people love it", fontSize = 15.sp, color = Soft) }

    // ---- next update: sort, settings, sound, alarm, request, comments, recently played, widget, every theme
    @Test fun n01_most_heard() = shot("n01-most-heard", false) { Stations(true, "heard") }
    @Test fun n02_most_loved() = shot("n02-most-loved", false) { Stations(true, "loved") }
    @Test fun n03_most_heard_dark() = shot("n03-most-heard-dark", true) { Stations(true, "heard") }
    @Test fun n04_settings() = shot("n04-settings", false) { SettingsScreen({}) {} }
    @Test fun n05_settings_dark() = shot("n05-settings-dark", true) { SettingsScreen({}) {} }
    @Test fun n06_themes() = shot("n06-themes", false) { ThemesScreen {} }
    @Test fun n07_equaliser() = shot("n07-equaliser", false) { EqualiserScreen {} }
    @Test fun n08_visualiser_settings() = shot("n08-visualiser", false, viz = "bars", animated = true) { VisualiserScreen {} }
    @Test fun n09_player_bars() = shot("n09-player-bars", false, viz = "bars", animated = true) { Player(true) }
    @Test fun n10_player_waves_dark() = shot("n10-player-waves-dark", true, viz = "waves", animated = true) { Player(true) }
    @Test fun n11_player_circle() = shot("n11-player-circle", false, viz = "circle", animated = true) { Player(true) }
    @Test fun n12_alarm() = shot("n12-alarm", false) { AlarmScreen(sts.map { it to "Malayalam" }) {} }
    @Test fun n13_request() = shot("n13-request", false) { RequestScreen {} }
    @Test fun n14_comments() = shot("n14-comments", false) { CommentsScreen("malayalam:radiomango", "Radio Mango") {} }
    @Test fun n15_favourites_recent() = shot("n15-favourites-recent", false) { Column(Modifier.fillMaxSize()) {
        Header(onSearch = {})
        FavsTab(sts.take(4), now(), { "Malayalam" }, {}, recent = sts.take(5).mapIndexed { i, s -> Recent.Item(s, "Malayalam",
            System.currentTimeMillis() - i * 30 * 3_600_000L) }, onRecent = {}, onChanged = {}, favs = Favs(rule.activity), onPicks = {}) } }
    // Settings → Data saver → back: Settings stays where you were (it jumped to the top before, his report 21 Nov 2026)
    @Test fun s01_settings_keeps_its_place_after_a_sub_page() {
        var page by androidx.compose.runtime.mutableStateOf("settings")
        val sc = androidx.compose.foundation.ScrollState(0)
        rule.setContent { Box(Modifier.fillMaxSize()) { when (page) {
            "settings" -> SettingsScreen({}, sc) { page = it }
            "data" -> DataSaverScreen { page = "settings" }
        } } }
        rule.onNodeWithText("Data saver").performScrollTo().performClick(); rule.waitForIdle()
        val y = sc.value
        assertTrue("Settings should have scrolled down to Data saver", y > 0)
        rule.onNodeWithText("Always").performClick()                 // change the setting, as he did
        rule.onNodeWithContentDescription("Back").performClick(); rule.waitForIdle()
        rule.onNodeWithText("Data saver").assertExists()
        assertEquals(y, sc.value)
        DataSaver.save(rule.activity, DataSaver.OFF)
    }

    // ---- Favourites as tiles (Settings → Favourites → Tiles)
    private fun tiles(name: String, dark: Boolean, lang: String = "en") {
        Theme.favTiles = true; Lang.code = lang
        try { shot(name, dark) { Column(Modifier.fillMaxSize()) { Header(onSearch = {})
            FavsTab(sts, now(true), { "Malayalam" }, {}, recent = emptyList(), onRecent = {}, onChanged = {}, favs = Favs(rule.activity), onPicks = {}) } } }
        finally { Theme.favTiles = false; Lang.code = "en" }
    }
    @Test fun f01_fav_tiles() = tiles("f01-fav-tiles", false)
    @Test fun f02_fav_tiles_dark() = tiles("f02-fav-tiles-dark", true)
    @Test @Config(qualifiers = "w360dp-h740dp-xxhdpi") fun f03_fav_tiles_360() = tiles("f03-fav-tiles-360", false)
    @Test fun f04_fav_tiles_malayalam() = tiles("f04-fav-tiles-ml", false, "ml")
    @Test fun f05_fav_tiles_tap_plays_and_heart_removes() {
        Theme.favTiles = true
        var played: String? = null; var removed: String? = null
        try {
            rule.setContent { FavTiles(sts, now(false), { "Malayalam" }, { played = it.name }) { _, s -> removed = s.name } }
            rule.onNodeWithContentDescription(sts[1].name + ", Malayalam").performClick()
            assertEquals(sts[1].name, played)
            rule.onNodeWithContentDescription("Remove from favourites " + sts[2].name).performClick()
            assertEquals(sts[2].name, removed)
        } finally { Theme.favTiles = false }
    }
    @Test @Config(qualifiers = "w360dp-h740dp-xxhdpi") fun n16_extra_large_text_360() = shot("n16-extra-large-360", false, text = 2) { Stations(true, "heard") }
    @Test fun n17_classic_serif_spacious() = shot("n17-serif-spacious", false, font = "serif", spacing = 2) { Stations(true) }
    @Test @Config(qualifiers = "w360dp-h740dp-xxhdpi") fun n18_settings_large_360() = shot("n18-settings-large-360", false, text = 2) { SettingsScreen({}) {} }
    /** One screen drawn in every theme (light and dark): the screen is set once and the theme changed between pictures. */
    private fun everyTheme(prefix: String, darkToo: Boolean, viz: String, content: @Composable () -> Unit) {
        Theme.look = "std"; Theme.playerOpen = false
        Theme.viz = viz; Theme.text = 0; Theme.font = "jost"; Theme.spacing = 0
        rule.mainClock.autoAdvance = false
        Theme.mode = "phone"
        rule.setContent {
            MaterialTheme(typography = PoppinsType) { Surface(Modifier.fillMaxSize(), color = Paper) { content() } }
        }
        THEMES.forEach { t -> (if (darkToo) listOf(false, true) else listOf(false)).forEach { dk ->
            // changed from outside the screen, the way Settings changes them: everything must repaint
            Theme.themeId = t.id; Theme.sysDark = dk
            androidx.compose.runtime.snapshots.Snapshot.sendApplyNotifications()
            rule.mainClock.advanceTimeBy(900)
            capture("$prefix-${t.id}-${if (dk) "dark" else "light"}")
        } }
    }
    @Test fun n22_force_dark_on_light_phone() {
        Theme.sysDark = false; Theme.themeId = "velvet"; Theme.viz = "off"; Theme.text = 0; Theme.font = "jost"; Theme.spacing = 0
        Theme.mode = "phone"
        rule.mainClock.autoAdvance = false
        rule.setContent { MaterialTheme(typography = PoppinsType) { Surface(Modifier.fillMaxSize(), color = Paper) { Stations(true) } } }
        rule.mainClock.advanceTimeBy(500); capture("n22-a-phone-light")
        Theme.mode = "dark"; androidx.compose.runtime.snapshots.Snapshot.sendApplyNotifications(); rule.mainClock.advanceTimeBy(500)
        capture("n22-b-forced-dark")
        val root = rule.activity.window.decorView.rootView
        val bmp = Bitmap.createBitmap(root.width, root.height, Bitmap.Config.ARGB_8888); root.draw(android.graphics.Canvas(bmp))
        val px = bmp.getPixel(root.width / 2, root.height / 2)
        val lum = (android.graphics.Color.red(px) + android.graphics.Color.green(px) + android.graphics.Color.blue(px)) / 3
        org.junit.Assert.assertTrue("forced dark should paint a dark page, got $lum", lum < 80)
        Theme.mode = "phone"
    }
    @Test fun n23_share_cards() {
        val ctx = rule.activity
        listOf(Triple("velvet", false, "off"), Triple("velvet", true, "bars"), Triple("kadal", false, "waves"), Triple("ila", true, "circle"),
            Triple("kasavu", false, "bars"), Triple("manju", false, "off")).forEachIndexed { i, (t, dk, vz) ->
            val font = listOf("jost", "jost", "serif", "jost", "phone", "jost")[i]
            val b = drawSongCard(ctx, "Yaar Intha Saalaiyoram", "G. V. Prakash Kumar, Saindhavi", "Radio Mango", null,
                "ranjithkb.com/radio.html?c=malayalam&s=radiomango", Palettes.of(t, dk), vz, font, null)
            File(File("build/screens").apply { mkdirs() }, "n23-card-$t-${if (dk) "dark" else "light"}-$vz-$font.png")
                .outputStream().use { b.compress(Bitmap.CompressFormat.PNG, 100, it) }
        }
    }
    // Share card in the player's own look (mockups for him, 22 Nov 2026)
    @Test fun sc01_share_cards_in_the_player_look() {
        val ctx = rule.activity
        val out = File("build/screens").apply { mkdirs() }
        fun save(name: String, b: Bitmap) = File(out, "$name.png").outputStream().use { b.compress(Bitmap.CompressFormat.PNG, 100, it) }
        val song = "Aaro Viral Meetiya"; val artist = "Shreya Ghoshal"; val st = "Radio Mango 91.9"; val link = "ranjithkb.com/radio.html?c=malayalam&s=radiomango"
        save("sc01-standard", drawSongCard(ctx, song, artist, st, null, link, Palettes.of("velvet", true), "bars", "jost", null))
        save("sc02-valve-original-light", drawLookCard(ctx, "valve", true, false, "velvet", song, artist, st, link))
        save("sc03-boombox-original-dark", drawLookCard(ctx, "boombox", true, true, "velvet", song, artist, st, link))
        save("sc04-valve-mytheme-dark", drawLookCard(ctx, "valve", false, true, "velvet", song, artist, st, link))
        save("sc05-cathedral-original-dark", drawLookCard(ctx, "cathedral", true, true, "velvet", song, artist, st, link))
        save("sc07-receiver-original-light", drawLookCard(ctx, "receiver", true, false, "velvet", song, artist, st, link))
        save("sc08-receiver-mytheme-light", drawLookCard(ctx, "receiver", false, false, "velvet", song, artist, st, link))
        save("sc06-digital-mytheme-kadal", drawLookCard(ctx, "digital", false, false, "kadal", song, artist, st, link))
    }
    @Test fun n24_player_visualiser_off_switch() = shot("n24-player-viz-off", false, viz = "off") { Player(true) }
    @Test fun n25_every_font() {
        rule.mainClock.autoAdvance = false
        Theme.mode = "phone"; Theme.sysDark = false; Theme.themeId = "velvet"; Theme.viz = "off"; Theme.text = 0; Theme.spacing = 0
        rule.setContent {
            val d = androidx.compose.ui.platform.LocalDensity.current
            androidx.compose.runtime.CompositionLocalProvider(androidx.compose.ui.platform.LocalDensity provides
                androidx.compose.ui.unit.Density(d.density, d.fontScale * Theme.textScale)) {
                MaterialTheme(typography = PoppinsType) { Surface(Modifier.fillMaxSize(), color = Paper) { Stations(true) } } }
        }
        FONTS.forEach { f -> Theme.font = f.id; androidx.compose.runtime.snapshots.Snapshot.sendApplyNotifications()
            rule.mainClock.advanceTimeBy(600); capture("n25-font-${f.id}") }
        Theme.font = "jost"
    }
    @Test fun n26_settings_fonts() = shot("n26-settings-fonts", false) { SettingsScreen({}) {} }
    @Test fun n27_car_pictures() {
        val ctx = rule.activity
        // a stand-in logo (a red circle on white with a word), drawn here: real logos come from the weekly job
        val logo = Bitmap.createBitmap(400, 400, Bitmap.Config.ARGB_8888).apply { eraseColor(android.graphics.Color.WHITE)
            val c = android.graphics.Canvas(this); val p = android.graphics.Paint(android.graphics.Paint.ANTI_ALIAS_FLAG).apply { color = 0xFFD62828.toInt() }
            c.drawCircle(200f, 170f, 110f, p); p.color = 0xFF222222.toInt(); p.textSize = 54f; p.textAlign = android.graphics.Paint.Align.CENTER
            c.drawText("LOGO FM", 200f, 360f, p) }
        listOf(Triple("Radio Mango", null, "velvet"), Triple("Club FM 94.3", null, "velvet"), Triple("Ahalia FM", logo, "velvet"),
            Triple("BBC Radio 4", null, "kadal"), Triple("Hit 96.7", logo, "kasavu")).forEachIndexed { i, (n, l, t) ->
            val b = CarArt.draw(ctx, n, l, Palettes.of(t, false))
            File(File("build/screens").apply { mkdirs() }, "n27-car-$i-${n.replace(' ', '_')}-$t.png").outputStream().use { b.compress(Bitmap.CompressFormat.PNG, 100, it) }
        }
    }
    // ---- player looks: every era, original and theme colours, light and dark
    private fun everyEra(prefix: String, theme: String, content: @Composable () -> Unit) {
        Theme.viz = "off"; Theme.text = 0; Theme.font = "jost"; Theme.spacing = 0; Theme.mode = "phone"; Theme.themeId = theme
        Theme.playerOpen = true
        rule.mainClock.autoAdvance = false
        rule.setContent { MaterialTheme(typography = PoppinsType) { Surface(Modifier.fillMaxSize(), color = Paper) { content() } } }
        Eras.LIST.forEach { e -> listOf("original", "theme").forEach { col -> listOf(false, true).forEach { dk ->
            Theme.look = e.id; Theme.lookColours = col; Theme.sysDark = dk
            androidx.compose.runtime.snapshots.Snapshot.sendApplyNotifications()
            rule.mainClock.advanceTimeBy(900)
            capture("$prefix-${e.id}-$col-${if (dk) "dark" else "light"}")
        } } }
        Theme.look = "std"; Theme.playerOpen = false
    }
    @Test fun n28_every_era() = everyEra("era", "velvet") { Player(true) }
    @Test fun n29_every_era_kadal_theme() = everyEra("erak", "kadal") { Player(true) }
    @Test @Config(qualifiers = "w360dp-h640dp-xxhdpi") fun n30_every_era_small_phone() = everyEra("eras", "velvet") { Player(true) }
    @Test fun n31_player_look_settings() = shot("n31-player-look", false, look = "receiver") { Theme.playerOpen = false; PlayerLookScreen {} }
    @Test fun n32_player_look_settings_dark_theme_colours() = shot("n32-player-look-dark", true, look = "boombox", lookColours = "theme") {
        Theme.playerOpen = false; PlayerLookScreen {} }
    @Test fun n33_era_paused_no_song() = shot("n33-era-paused", false, look = "valve") { Player(false, song = false) }
    @Test fun n34_settings_with_look_row() = shot("n34-settings-look", false, look = "cathedral") { Theme.playerOpen = false; SettingsScreen({}) {} }
    // ---- swiping the cover changes the player look (Standard and the six radios)
    private fun swipeLook(start: String, prefix: String) {
        Theme.themeId = "velvet"; Theme.look = start; Theme.lookColours = "original"; Theme.playerOpen = true
        Theme.viz = "off"; Theme.mode = "light"; Theme.sysDark = false
        rule.mainClock.autoAdvance = false   // the radio moves while music plays: the test moves the clock itself
        // state changed by a gesture reaches the screen once the change is announced (Android does this by itself in the app)
        val tick = { androidx.compose.runtime.snapshots.Snapshot.sendApplyNotifications(); rule.mainClock.advanceTimeBy(600) }
        rule.setContent { MaterialTheme(typography = PoppinsType) { Surface(Modifier.fillMaxSize(), color = Paper) { Player(true) } } }
        val pic = { rule.onAllNodes(SemanticsMatcher("next look") { n ->
            n.config.getOrNull(androidx.compose.ui.semantics.SemanticsActions.CustomActions)?.any { it.label == "Next radio look" } == true })[0] }
        tick()
        val next = Eras.step(start, +1)
        // half-way through a swipe: the look follows the finger, and the coming look's name shows
        pic().performTouchInput { down(center); moveBy(Offset(-width * 0.18f, 0f)); moveBy(Offset(-width * 0.18f, 0f)) }
        tick()
        assertEquals("not changed until you let go", start, Theme.look)
        assertTrue("the coming look's name shows while sliding",
            rule.onAllNodesWithText(Eras.name(next), useUnmergedTree = true).fetchSemanticsNodes().isNotEmpty())
        capture("$prefix-mid-swipe")
        pic().performTouchInput { moveBy(Offset(width * 0.36f, 0f)); up() }        // back where it started: springs back
        tick(); assertEquals(start, Theme.look)
        pic().performTouchInput { swipeLeft(startX = right - 10f, endX = left + 10f) }
        tick()
        assertEquals(next, Theme.look)
        // its name shows (on failure: print what is on screen)
        val found = rule.onAllNodesWithText(Eras.name(next), useUnmergedTree = true).fetchSemanticsNodes().size
        if (found != 1) println("LOOKSWIPE " + rule.onRoot(useUnmergedTree = true).printToString())
        assertEquals("pop-up with ${Eras.name(next)}", 1, found)
        capture("$prefix-swiped")
        pic().performTouchInput { swipeRight(startX = left + 10f, endX = right - 10f) }
        tick(); assertEquals(start, Theme.look)
        pic().performTouchInput { swipeRight(startX = left + 10f, endX = right - 10f) }
        tick(); assertEquals(Eras.step(start, -1), Theme.look)
        pic().performTouchInput { swipeLeft(startX = right - 10f, endX = right - 60f) }   // too short: nothing
        tick(); assertEquals(Eras.step(start, -1), Theme.look)
        assertEquals("velvet", Theme.themeId)                                       // colours untouched
        rule.mainClock.advanceTimeBy(2000); tick()
        rule.onNodeWithText(Eras.name(Eras.step(start, -1))).assertDoesNotExist()   // the name goes away
        Theme.look = "std"; Theme.playerOpen = false; Theme.mode = "phone"
    }
    @Test fun n35_swipe_standard_cover_to_a_radio() = swipeLook("std", "n35-cover")
    @Test fun n36_swipe_between_radios() = swipeLook("valve", "n36-radio")
    @Test fun n19_every_theme() = everyTheme("t", true, "off") { Stations(true, "heard") }
    @Test fun n20_every_theme_player() = everyTheme("tp", false, "bars") { Player(true) }
    @Test fun n21_widgets() {
        val ctx = rule.activity
        listOf(false, true).forEach { playing ->
            VelvetWidget.update(ctx, "Radio Mango", if (playing) "Malare · Vijay Yesudas" else null, playing)
            listOf(R.layout.widget_large to VelvetWidget::class.java, R.layout.widget_small to VelvetWidgetSmall::class.java).forEach { (lay, cls) ->
                val v = VelvetWidget.views(ctx, lay, cls).apply(ctx, android.widget.FrameLayout(ctx))
                val w = (if (lay == R.layout.widget_large) 360 else 300) * 3; val h = (if (lay == R.layout.widget_large) 130 else 64) * 3
                v.measure(android.view.View.MeasureSpec.makeMeasureSpec(w, android.view.View.MeasureSpec.EXACTLY),
                    android.view.View.MeasureSpec.makeMeasureSpec(h, android.view.View.MeasureSpec.EXACTLY))
                v.layout(0, 0, w, h)
                val bmp = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888); bmp.eraseColor(0xFF3A4458.toInt())
                v.draw(android.graphics.Canvas(bmp))
                File(File("build/screens").apply { mkdirs() }, "n21-widget-${if (lay == R.layout.widget_large) "large" else "small"}-${if (playing) "playing" else "paused"}.png")
                    .outputStream().use { bmp.compress(Bitmap.CompressFormat.PNG, 100, it) }
            }
        }
    }

    @Test fun stations_light() = shot("1-stations-light", false) { Stations(true) }
    @Test fun stations_dark() = shot("2-stations-dark", true) { Stations(true) }
    @Test fun stations_paused() = shot("3-stations-paused", false) { Stations(false) }
    @Test @Config(qualifiers = "w360dp-h740dp-xxhdpi") fun stations_small() = shot("4-stations-360", false) { Stations(true) }
    @Test fun player_light() = shot("5-player-light", false) { Player(true) }
    @Test fun player_dark() = shot("6-player-dark", true) { Player(true) }
    @Test fun player_paused_nosong() = shot("7-player-paused", false) { Player(false, song = false) }
    @Test @Config(qualifiers = "w360dp-h640dp-xxhdpi") fun player_small() = shot("8-player-360x640", false) { Player(true) }
    @Test fun search_empty() = shot("9-search", false) {
        SearchContent(every, "Malayalam", { "Malayalam" }, emptySet(), null, false, { _, _, _ -> }, {}, {}, {}, {}, null) {} }
    @Test fun search_dark() = shot("10-search-dark", true) {
        SearchContent(sts, "Malayalam", { "Malayalam" }, setOf("malayalam:radiomango"), null, false, { _, _, _ -> }, {}, {}, {}, {}, "radio") {} }

    // ---------------- 2.10 pages
    private fun someListening() {
        val ctx = rule.activity
        val c = java.util.Calendar.getInstance()
        listOf(40, 75, 20, 95, 130, 60, 110).forEachIndexed { i, m ->
            val d = (c.clone() as java.util.Calendar).apply { add(java.util.Calendar.DAY_OF_YEAR, i - 6) }
            History.add(ctx, if (i % 2 == 0) "malayalam:club-fm" else "malayalam:radio-mango", m * 60_000L, d)
            if (i % 3 == 0) History.add(ctx, "hindi:mirchi", 25 * 60_000L, d)
        }
    }
    @Test fun x01_your_listening() { someListening(); shot("x01-your-listening", false) { ListeningScreen {} } }
    @Test fun x02_your_listening_dark() { someListening(); shot("x02-your-listening-dark", true) { ListeningScreen {} } }
    @Test fun x03_listening_card() {
        val bmp = drawListeningCard(rule.activity, "Month", 52 * 3_600_000L,
            List(30) { (if (it % 5 == 0) "${it + 1}" else "") to (it * 37 % 11 + 1) * 600_000L }, listOf("Club FM", "Radio Mango", "Mirchi"), "Malayalam",
            Theme.pal, Theme.font)
        val dir = java.io.File("build/screens").apply { mkdirs() }
        java.io.File(dir, "x03-listening-card.png").outputStream().use { bmp.compress(android.graphics.Bitmap.CompressFormat.PNG, 100, it) }
    }
    @Test fun x04_own_stations() { OwnStations.add(rule.activity, "Our church radio", "https://example.com/live.mp3")
        shot("x04-own-stations", false) { OwnStationsScreen({}, {}) } }
    @Test @Config(qualifiers = "w800dp-h400dp-mdpi") fun x05_landscape_rail() = shot("x05-landscape-800x400", false) {
        Row(Modifier.fillMaxSize()) { SideRail(0, 12) {}; Box(Modifier.weight(1f)) { Stations(true) } } }
    @Test fun x06_ml_you() = inLang("ml", "x06-ml-you") { Info() }

    // ---------------- 2.10 regressions: each bug or wish he reported stays fixed
    @Test fun r01_filter_reads_as_a_sentence() { shot("r01-sentence", false) { Stations(true, "heard") }
        rule.onNodeWithText("Showing", substring = true).assertExists()
        rule.onNodeWithText("most heard first", substring = true).assertExists() }
    @Test fun r02_reorder_is_a_small_icon() { shot("r02-favs-reorder-icon", false) {
            FavsTab(sts.take(4), now(), { "Malayalam" }, {}, recent = emptyList(), onRecent = {}, onChanged = {}, favs = Favs(rule.activity), onPicks = {}) }
        rule.onNodeWithContentDescription("Reorder / remove").assertExists()
        rule.onNodeWithText("Reorder / remove").assertDoesNotExist()
        rule.onNodeWithText("Add your own station").assertDoesNotExist() }       // moved to the + beside Settings
    @Test fun r03_add_own_station_beside_settings() { shot("r03-header-plus", false) { Header({}, {}, {}) }
        rule.onNodeWithContentDescription("Add your own station").assertExists() }
    @Test fun r04_tour_says_you_not_info() {
        assertTrue(Tour.STEPS.none { it.title.contains("Info") || it.text.contains("Info ") })
        assertTrue(Tour.STEPS.any { it.title == "Stations, Favourites, You" }) }
    // 27 Nov 2026: he asked for the round play button to go (the card plays) and only the heart to stay
    @Test fun r05_station_rows_have_heart_but_no_play_button() { shot("r05-cards", false) { Stations(true) }
        assertEquals("only the card plays", 1, rule.onAllNodes(hasClickLabel("Play Radio Mango")).fetchSemanticsNodes().size)
        rule.onNodeWithContentDescription("Remove Radio Mango from favourites", useUnmergedTree = true).assertExists() }   // Mango is a favourite here
    @Test fun r06_settings_has_every_210_switch() { shot("r06-settings", false) { SettingsScreen({}) {} }
        listOf("Even volume", "Play the last station on opening", "Your own stations", "Carry on after videos")
            .forEach { rule.onNodeWithText(it).performScrollTo().assertExists() } }
    @Test fun r07_every_new_wording_is_translated() {
        val missing = listOf("ml", "hi").flatMap { code -> Lang.code = code
            listOf("Showing", "Play the last station on opening", "Hide for today", "Your own stations", "Even volume", "Help and FAQ",
                "Stations, Favourites, You", "Playing", "Paused", "Your listening").filter { t(it) == it }.map { "$code: $it" } }
        Lang.code = "en"
        assertTrue("not translated: $missing", missing.isEmpty()) }

    /** He saw the song and buttons jump between player looks, and Share / Cast cut off at the bottom (26 Nov 2026). */
    private fun sameSpotInEveryLook(tag: String) {
        Theme.viz = "off"; Theme.text = 0; Theme.font = "jost"; Theme.spacing = 1; Theme.playerOpen = true
        PlayerHint.gotIt(androidx.test.core.app.ApplicationProvider.getApplicationContext())   // the first-time hint is checked in w04
        rule.mainClock.autoAdvance = false
        rule.setContent { MaterialTheme(typography = PoppinsType) { Surface(Modifier.fillMaxSize(), color = Paper) { Player(true) } } }
        val tops = HashMap<String, Float>()
        (listOf("std") + Eras.LIST.map { it.id }).forEach { id ->
            Theme.look = id; androidx.compose.runtime.snapshots.Snapshot.sendApplyNotifications(); rule.mainClock.advanceTimeBy(900)
            tops[id] = rule.onNodeWithText("Karunamaya").getBoundsInRoot().top.value
            val cast = rule.onNodeWithText("CAST", ignoreCase = true, substring = true).getBoundsInRoot()
            val root = rule.onRoot().getBoundsInRoot()
            assertTrue("$tag $id: Cast fully on screen (${cast.bottom} ≤ ${root.bottom})", cast.bottom.value <= root.bottom.value + 0.5f)
            capture("r08-$tag-$id")
        }
        Theme.look = "std"; Theme.playerOpen = false
        val spread = tops.values.max() - tops.values.min()
        assertTrue("$tag: song title moves ${spread}dp between looks: $tops", spread < 1f)
    }
    @Test fun r08_player_text_stays_put() = sameSpotInEveryLook("phone")
    @Test @Config(qualifiers = "w360dp-h640dp-xxhdpi") fun r09_player_text_stays_put_small() = sameSpotInEveryLook("small")

    // every look in "My colour theme" (Kaavu, green), light and dark: none may keep the default plum.
    // The radio animates while it plays, so the clock is wound by hand (like the other look tests).
    private fun themedLook(era: String, dark: Boolean) {
        Theme.mode = "phone"; Theme.sysDark = dark; Theme.themeId = "kaavu"; Theme.viz = "off"; Theme.text = 0
        Theme.font = "jost"; Theme.spacing = 1; Theme.look = era; Theme.lookColours = "theme"; Theme.playerOpen = true
        rule.mainClock.autoAdvance = false
        rule.setContent { MaterialTheme(typography = PoppinsType) { Surface(Modifier.fillMaxSize(), color = Paper) { Player(true) } } }
        rule.mainClock.advanceTimeBy(1200)
        capture((if (dark) "r11-theme-dark-" else "r10-theme-") + era)
        Theme.look = "std"; Theme.playerOpen = false; Theme.themeId = "velvet"; Theme.mode = "phone"; Theme.sysDark = false
    }
    @Test fun r100_theme_cathedral() = themedLook("cathedral", false)
    @Test fun r110_theme_dark_cathedral() = themedLook("cathedral", true)
    @Test fun r101_theme_valve() = themedLook("valve", false)
    @Test fun r111_theme_dark_valve() = themedLook("valve", true)
    @Test fun r102_theme_transistor() = themedLook("transistor", false)
    @Test fun r112_theme_dark_transistor() = themedLook("transistor", true)
    @Test fun r103_theme_receiver() = themedLook("receiver", false)
    @Test fun r113_theme_dark_receiver() = themedLook("receiver", true)
    @Test fun r104_theme_boombox() = themedLook("boombox", false)
    @Test fun r114_theme_dark_boombox() = themedLook("boombox", true)
    @Test fun r105_theme_digital() = themedLook("digital", false)
    @Test fun r115_theme_dark_digital() = themedLook("digital", true)

    // 27 Nov 2026: the player bar is about half its old height (like JioSaavn); every control is in the big player
    @Test fun r12_player_bar_is_slim() { shot("r12-player-bar", false) { Stations(true) }
        val bar = rule.onNodeWithContentDescription("Pause", useUnmergedTree = true).getBoundsInRoot()
        val open = rule.onAllNodes(hasClickLabel("Open the player")).onFirst().getBoundsInRoot()
        val h = open.bottom.value - open.top.value
        assertTrue("bar $h dp tall", h <= 84f)
        rule.onNodeWithContentDescription("Next station").assertDoesNotExist()
        rule.onNodeWithContentDescription("Sleep timer").assertDoesNotExist()
        assertTrue(bar.right.value > bar.left.value) }

    // Dec 2026: on its side (phone, car screen) the big player is two columns and everything fits without scrolling
    private fun fitsWide(name: String, look: String = "std") {
        shot(name, false, look = look, animated = look != "std") { Player(true) }
        rule.onNodeWithTag("player-wide").assertExists()
        val root = rule.onRoot().getBoundsInRoot()
        listOf(rule.onNodeWithContentDescription("Next station").getBoundsInRoot(),
               rule.onNodeWithContentDescription("Previous station").getBoundsInRoot(),
               rule.onAllNodes(hasClickLabel("Pause")).onFirst().getBoundsInRoot(),
               rule.onAllNodes(hasClickLabel("Share")).onFirst().getBoundsInRoot(),
               rule.onAllNodes(hasClickLabel("Sleep")).onFirst().getBoundsInRoot()).forEach { b ->
            assertTrue("$name: control ends at ${b.bottom} below the screen ${root.bottom}", b.bottom.value <= root.bottom.value + 0.5f)
            assertTrue("$name: control starts above the screen", b.top.value >= root.top.value - 0.5f)
        }
    }
    @Test @Config(qualifiers = "w915dp-h412dp-land-xxhdpi") fun r13_player_landscape_phone() = fitsWide("r13-player-landscape-phone")
    @Test @Config(qualifiers = "w800dp-h400dp-land-mdpi") fun r13b_player_car_800x480() = fitsWide("r13b-player-car-800")
    @Test @Config(qualifiers = "w1280dp-h480dp-land-mdpi") fun r13c_player_car_wide() = fitsWide("r13c-player-car-wide")
    @Test @Config(qualifiers = "w915dp-h412dp-land-xxhdpi") fun r13d_valve_landscape() = fitsWide("r13d-valve-landscape", "valve")
    @Test @Config(qualifiers = "w915dp-h412dp-land-xxhdpi") fun r13e_receiver_landscape() = fitsWide("r13e-receiver-landscape", "receiver")
    @Test fun r13f_player_portrait_stays_one_column() { shot("r13f-player-portrait", false) { Player(true) }
        rule.onNodeWithTag("player-wide").assertDoesNotExist() }

    // Dec 2026 (Chandu, slow network in the car): never a blank list; it says it's loading, or offers Try again
    @Test fun r14_list_loading_text() { shot("r14-list-loading", false) { ListEmpty(true) {} }
        rule.onNodeWithText("Loading stations…").assertExists() }
    @Test fun r14b_list_failed_try_again() { var n = 0
        shot("r14b-list-failed", false) { ListEmpty(false) { n++ } }
        rule.onNodeWithText("Couldn't load the stations").assertExists()
        rule.onNodeWithText("Try again").performClick(); assertTrue("Try again reloads", n == 1) }

    // ---- 2.10 (his choices, 4 Dec 2026): Home tab, hearts instead of stars, moods & eras
    private val homeSts get() = sts.mapIndexed { i, st -> if (i < 3) st.copy(added = "2026-11-2$i") else st }
    @Composable private fun Home() = Column(Modifier.fillMaxSize()) {
        Header(onSearch = {}, onAddOwn = {})
        Box(Modifier.weight(1f)) {
            HomeTab(listOf(Collection("malayalam", "Malayalam", "", "", emptyList())), "malayalam", homeSts, false, stats,
                emptyList(), false, {}, { _, _ -> }, {}, {}) }
        MiniPlayer(now(true), null, true, {}, {}, CastUi(true, false), {}, {}) {}
        BottomNav(HOME, 12) {}
    }
    @Test fun r15_home_rows() {
        shot("r15-home", false) { Home() }
        listOf("Top this week", "Most loved", "Moods & eras").forEach { rule.onNodeWithText(it).assertExists() }
        rule.onNodeWithText("Browse all Malayalam stations ›").assertExists()
        rule.onNodeWithText("HOME").assertExists()          // the bottom bar writes labels in capitals
    }
    @Test fun r15b_home_dark() = shot("r15b-home-dark", true) { Home() }
    @Test @Config(qualifiers = "w915dp-h412dp-land-xxhdpi") fun r15c_home_landscape() = shot("r15c-home-landscape", false) { Row(Modifier.fillMaxSize()) {
        SideRail(HOME, 12) {}; Box(Modifier.weight(1f)) { HomeTab(listOf(Collection("malayalam", "Malayalam", "", "", emptyList())), "malayalam",
            homeSts, false, stats, emptyList(), false, {}, { _, _ -> }, {}, {}) } } }
    @Test fun r15d_home_in_malayalam() { Lang.code = "ml"; try { shot("r15d-home-ml", false) { Home() } } finally { Lang.code = "en" } }
    // 2.10.1 (his report, 4 Dec 2026): "Continue listening" stayed after he pressed play; the mini player had no logo
    @Composable private fun homeWith(playing: Boolean) = Column(Modifier.fillMaxSize()) {
        Box(Modifier.weight(1f)) {
            HomeTab(listOf(Collection("malayalam", "Malayalam", "", "", emptyList())), "malayalam", homeSts, false, stats,
                listOf(Recent.Item(homeSts[1], "Malayalam", 1L)), playing, {}, { _, _ -> }, {}, {}) }
        if (playing) MiniPlayer(now(true), null, true, {}, {}, CastUi(false, false), {}, {}) {}
        BottomNav(HOME, 12) {}
    }
    // station icons (his choices A and B, 13 Dec 2026): logos fill the tile; optional one theme colour
    private fun fakeLogos(): List<String> {
        val cols = listOf(0xFFD7261E to 0xFFFFD400, 0xFFF29A1F to 0xFF7A2E0E, 0xFF0B3D91 to 0xFF3EC1F3, 0xFFE8F5E1 to 0xFF2E8B3E,
            0xFF5B1A8E to 0xFFE0B3FF, 0xFF111111 to 0xFFFF2D55)
        return homeSts.mapIndexed { i, st ->
            val (bg, fg) = cols[i % cols.size]
            val b = android.graphics.Bitmap.createBitmap(120, 120, android.graphics.Bitmap.Config.ARGB_8888)
            val c = android.graphics.Canvas(b); c.drawColor(bg.toInt())
            c.drawCircle(60f, 52f, 30f, android.graphics.Paint().apply { color = fg.toInt(); isAntiAlias = true })
            c.drawRect(14f, 92f, 106f, 104f, android.graphics.Paint().apply { color = fg.toInt() })
            RowLogos.put(st.key, b.asImageBitmap()); st.key
        }
    }
    @Test fun icons01_home_logos_fill() { val k = fakeLogos(); try { Theme.icons = "original"; shot("icons01-home-fill", false) { homeWith(false) } } finally { k.forEach { RowLogos.drop(it) } } }
    @Test fun icons02_home_theme_light() { val k = fakeLogos(); try { Theme.icons = "theme"; shot("icons02-home-theme", false) { homeWith(false) } } finally { Theme.icons = "original"; k.forEach { RowLogos.drop(it) } } }
    @Test fun icons03_home_theme_dark() { val k = fakeLogos(); try { Theme.icons = "theme"; shot("icons03-home-theme-dark", true) { homeWith(false) } } finally { Theme.icons = "original"; k.forEach { RowLogos.drop(it) } } }
    @Test fun icons04_settings() { shot("icons04-settings", false) { SettingsScreen({}) {} }; rule.onNodeWithText("Station icons").assertExists() }
    @Test fun r17_continue_listening_only_when_nothing_plays() {
        shot("r17-home-stopped", false) { homeWith(false) }
        rule.onNodeWithText("CONTINUE LISTENING", ignoreCase = true).assertExists()
    }
    @Test fun r17b_home_while_playing_no_continue_card_and_mini_player_has_a_picture() {
        shot("r17b-home-playing", false) { homeWith(true) }
        rule.onAllNodesWithText("CONTINUE LISTENING", ignoreCase = true).assertCountEquals(0)
        rule.onNodeWithTag("mini-logo", useUnmergedTree = true).assertExists()   // Radio Malabar's logo (letters when none)
    }
    @Test fun r17c_big_player_shows_the_station_logo() {
        val b = android.graphics.Bitmap.createBitmap(120, 60, android.graphics.Bitmap.Config.ARGB_8888).apply { eraseColor(0xFFC0392B.toInt()) }
        RowLogos.put("malayalam:radiomalabar", b.asImageBitmap())
        try { shot("r17c-player-logo", false) { Player(true, song = false) }
            rule.onNodeWithTag("player-logo", useUnmergedTree = true).assertExists()
        } finally { RowLogos.drop("malayalam:radiomalabar") }
    }
    // 2.10.2, his report 5 Dec 2026: changing Home's language changed the names but tiles kept the old logos
    @Test fun r17d_logo_follows_a_new_station_in_the_same_tile() {
        val b = android.graphics.Bitmap.createBitmap(60, 60, android.graphics.Bitmap.Config.ARGB_8888).apply { eraseColor(0xFF2255AA.toInt()) }
        RowLogos.put("english:oldstation", b.asImageBitmap())
        val key = mutableStateOf("english:oldstation"); val name = mutableStateOf("Old Station")
        try {
            rule.setContent { StationLogo(key.value, 64, name.value) }
            rule.waitForIdle()
            rule.onAllNodesWithText("NS").assertCountEquals(0)
            key.value = "zz-test:new-station-without-logo"; name.value = "New Station"
            rule.waitUntil(5_000) { rule.onAllNodesWithText("NS").fetchSemanticsNodes().isNotEmpty() }
            rule.onNodeWithText("NS").assertExists()               // the new station's letters, not the old logo
        } finally { RowLogos.drop("english:oldstation") }
    }
    // 2.10.2: the one-time welcome (language, then the radio), the Radio look sheet and the player's hint
    private val wCols = listOf(Collection("malayalam", "Malayalam", "മലയാളം", "", emptyList()), Collection("tamil", "Tamil", "தமிழ்", "", emptyList()),
        Collection("hindi", "Hindi", "हिन्दी", "", emptyList()), Collection("english-news", "English news", "", "", emptyList()))
    @Test fun w01_welcome_language() {
        shot("w01-welcome-language", false) { WelcomeFlow(wCols, emptyList(), true) { _, _, _ -> } }
        rule.onNodeWithText("Choose your language").assertExists()
        rule.onNodeWithText("ഭാഷ തിരഞ്ഞെടുക്കുക").assertExists(); rule.onNodeWithText("भाषा चुनें").assertExists()
        rule.onNodeWithTag("welcome-next").performClick(); rule.waitForIdle()
        rule.onNodeWithText("Which languages do you listen in?").assertExists()
    }
    @Test fun w02_welcome_radio_new_install_starts_on_the_1970s() {
        var got: Pair<String, String>? = null
        rule.setContent { WelcomeFlow(wCols, emptyList(), true) { c, l, _ -> got = c.joinToString(",") to l } }
        rule.onNodeWithTag("welcome-next").performClick(); rule.waitForIdle()
        rule.onNodeWithTag("welcome-next").assertIsNotEnabled()                  // nothing ticked yet: at least one language
        listOf("tamil", "malayalam", "hindi", "hindi").forEach { rule.onNodeWithTag("lang-$it").performScrollTo().performClick(); rule.waitForIdle() }
        rule.onNodeWithText("2 of 7 picked").assertExists()
        repeat(2) { rule.onNodeWithTag("welcome-next").performClick(); rule.waitForIdle() }     // languages, Full
        rule.onNodeWithText("Pick your radio").assertExists()
        rule.onNodeWithTag("look-receiver").assertIsSelected()
        rule.onNodeWithTag("welcome-next").performClick(); rule.waitForIdle()
        assertEquals("tamil,malayalam" to "receiver", got)
    }
    // 2.11: up to 7 languages, then no more can be ticked
    @Test fun w06_up_to_seven_languages() {
        val many = listOf("Malayalam", "Tamil", "Hindi", "Telugu", "Kannada", "Arabic", "Bengali", "Punjabi", "French")
            .map { Collection(it.lowercase(), it, "", "", emptyList()) }
        shot("w06-welcome-seven", false) { WelcomeFlow(many, many.take(7).map { it.id }, false) { _, _, _ -> } }
        rule.onNodeWithTag("welcome-next").performClick(); rule.waitForIdle()
        capture("w06-welcome-seven")
        rule.onNodeWithText("7 of 7 picked").assertExists()
        rule.onNodeWithTag("more-langs").performScrollTo().performClick(); rule.waitForIdle()
        rule.onNodeWithTag("lang-french").performScrollTo().assertIsNotEnabled()
        rule.onNodeWithTag("lang-tamil").performScrollTo().performClick(); rule.waitForIdle()
        rule.onNodeWithTag("lang-french").performScrollTo().assertIsEnabled()
    }
    @Test fun r15e_home_mine_and_all_chips() {
        var got = ""
        val two = listOf(Collection("malayalam", "Malayalam", "", "", emptyList()), Collection("tamil", "Tamil", "", "", emptyList()))
        shot("r15e-home-mine", false) { HomeTab(two, MYLANGS, homeSts, false, stats, emptyList(), false, {}, { _, _ -> }, {}, {}, "malayalam", { got = it }) }
        rule.onNodeWithTag("scope-mine").assertIsSelected(); rule.onNodeWithTag("scope-lang").assertIsNotSelected()
        rule.onNodeWithText("Browse stations in all your languages ›").assertExists()
        rule.onNodeWithTag("scope-all").performClick(); assertEquals(ALL, got)
    }
    @Test fun w05_choosing_simple_skips_the_radio_looks() {
        var got: Triple<String, String, Boolean>? = null
        rule.setContent { WelcomeFlow(wCols, emptyList(), true) { c, l, simple -> got = Triple(c.first(), l, simple) } }
        rule.onNodeWithTag("welcome-next").performClick(); rule.waitForIdle()
        rule.onNodeWithTag("lang-malayalam").performScrollTo().performClick(); rule.waitForIdle()
        rule.onNodeWithTag("welcome-next").performClick(); rule.waitForIdle()
        rule.onNodeWithTag("mode-simple").performClick(); rule.waitForIdle()
        rule.onNodeWithText("Start listening").assertExists()                 // no radio step in Simple mode
        rule.onNodeWithTag("welcome-next").performClick(); rule.waitForIdle()
        assertEquals(true, got?.third)
    }
    // 2.10.2 Simple mode (canvas, 6 Dec 2026)
    private val simpleSts get() = sts.take(4)
    @Test fun s01_simple_home_playing() {
        shot("s01-simple-home", false) { SimpleHome(now(false, false).apply { id = "st|" + simpleSts[0].key }, null, simpleSts, { _, _ -> }, {}, {}) }   // paused: the meters rest
        rule.onNodeWithTag("simple-play").assertExists(); rule.onNodeWithText("Softer", substring = true).assertExists()
        rule.onNodeWithTag("simple-radio").assertExists()                       // the 1970s receiver with its VU meters
        // only the rows on screen exist (the list is lazy): scroll through all of them
        simpleSts.forEachIndexed { i, s -> rule.onNode(hasScrollToNodeAction()).performScrollToNode(hasTestTag("simple-row") and hasText(s.name))
            rule.onNode(hasTestTag("simple-row") and hasText(s.name)).assertExists("station ${i + 1}") }
    }
    @Test fun s02_simple_pick() = shot("s02-simple-pick", false) { SimplePick(wCols, "malayalam", sts.take(2), emptyMap()) {} }
    @Test fun s03_simple_settings_has_the_way_back() {
        shot("s03-simple-settings", false) { SimpleSettings({}, {}, {}) }
        rule.onNodeWithTag("simple-full").assertExists()
    }
    @Test fun w03_look_sheet() = shot("w03-look-sheet", false) { LookSheet {} }
    @Test fun w04_player_with_hint_and_look_button() {
        shot("w04-player-hint", false) { Player(true, song = false) }
        rule.onNodeWithTag("look-button").assertExists()
        rule.onNodeWithTag("player-hint", useUnmergedTree = true).assertExists()
        rule.onAllNodesWithText("Next\nstation").assertCountEquals(1)
    }
    @Test fun r16_tag_sheet_has_the_list_and_a_box_for_your_own() {
        shot("r16-tag-sheet", false) { TagSheet("malayalam:radiomango", "Radio Mango", "malayalam", listOf("Today's hits")) {} }
        rule.onNodeWithText("Which moods or eras fit?").assertExists()
        rule.onNodeWithText("Not in the list? Suggest one").assertExists()
        rule.onNodeWithText("Mappila songs").assertExists()
        rule.onAllNodesWithText("Jazz").assertCountEquals(0)          // not offered for Malayalam
    }
    @Test fun r16b_player_hearts_no_stars() {
        shot("r16b-player-hearts", false) { Column { LoveRow("malayalam:radiomango", true) {} } }
        rule.onNodeWithTag("hearts").assertExists()
        rule.onNodeWithTag("tag-open").assertExists()
        rule.onAllNodesWithContentDescription("Rate 5 out of 5").assertCountEquals(0)
    }

    // ---- Promo pictures for his post about 2.10 (10 Dec 2026): the app in English (his choice), "Alliyilam Poovo" playing,
    // no Radio Mango anywhere. Phone frame as the Play pictures (1080 × 2160).
    private fun promoShot(name: String, dark: Boolean = false, look: String = "std", viz: String = "off", animated: Boolean = false,
                          body: @Composable () -> Unit) {
        promo = true; Lang.code = "en"; PlayerHint.gotIt(rule.activity)
        try { shot("promo-$name", dark, look = look, viz = viz, animated = animated, content = body) } finally { Lang.code = "en" }
    }
    @Test @Config(qualifiers = "w360dp-h720dp-xxhdpi") fun promo01() = promoShot("01-home") { homeWith(true) }
    @Test @Config(qualifiers = "w360dp-h720dp-xxhdpi") fun promo02() = promoShot("02-player-bars", viz = "bars", animated = true) { Player(true) }
    @Test @Config(qualifiers = "w360dp-h720dp-xxhdpi") fun promo03() = promoShot("03-receiver-1970s", look = "receiver", animated = true) { Player(true) }
    @Test @Config(qualifiers = "w360dp-h720dp-xxhdpi") fun promo04() = promoShot("04-radio-look-sheet") { LookSheet {} }
    @Test @Config(qualifiers = "w360dp-h720dp-xxhdpi") fun promo05() = promoShot("05-welcome-language") { WelcomeFlow(wCols, emptyList(), true) { _, _, _ -> } }
    @Test @Config(qualifiers = "w360dp-h720dp-xxhdpi") fun promo06() = promoShot("06-simple-mode", animated = true) {
        SimpleHome(now(true).apply { id = "st|" + sts[0].key }, null, sts.take(4), { _, _ -> }, {}, {}) }
    @Test @Config(qualifiers = "w360dp-h720dp-xxhdpi") fun promo07() {
        OwnStations.list(rule.activity).forEach { OwnStations.remove(rule.activity, it.id) }
        OwnStations.add(rule.activity, "My Village Radio", "https://stream.example.org/live.mp3")
        promoShot("07-own-station") { OwnStationsScreen({}) {} } }
    @Test @Config(qualifiers = "w360dp-h720dp-xxhdpi") fun promo08() = promoShot("08-home-dark", dark = true) { homeWith(true) }
    @Test @Config(qualifiers = "w360dp-h720dp-xxhdpi") fun promo09() = promoShot("09-valve-dark", dark = true, look = "valve", animated = true) { Player(true) }
    @Test @Config(qualifiers = "w960dp-h540dp-land-television-xhdpi") fun promo10() = promoShot("10-tv", dark = true) { Tv() }
    @Test @Config(qualifiers = "w360dp-h720dp-xxhdpi") fun promo11() = promoShot("11-tags-hearts") { TagSheet("malayalam:radiomalabar", "Radio Malabar", "malayalam", listOf("80s", "Retro")) {} }

    // ---- 19 Dec 2026: the whole player on one screen, the song title scrolling, radios with real materials
    private fun longNow() = now(true).apply {
        md = MediaMetadata.Builder().setStation("Radio Me").setTitle("Udane Jumailath | Shahaja Malappuram | Moyeenkutty Vaidyar Mappila Song")
            .setArtist("Ishal Gallery").setExtras(android.os.Bundle().apply { putString("lang", "Malayalam") }).build()
    }
    @Composable private fun RealPlayer() = PlayerContent(longNow().also { PlayerHint.gotIt(rule.activity) }, null, "Malayalam", CastUi(true, false), {}, {}, {}, {}, {}, {}, true, {}, {}) {
        // as tall as the real hearts + tags lines
        Column(Modifier.padding(top = 10.dp), horizontalAlignment = Alignment.CenterHorizontally) {
            Text("♡  5 people love it    ● 1 listening now", fontSize = 14.sp, color = Soft, modifier = Modifier.heightIn(min = 44.dp).padding(top = 12.dp))
            Text("Film songs    + Tag mood or era", fontSize = 13.sp, color = Soft, modifier = Modifier.heightIn(min = 44.dp).padding(top = 12.dp))
        }
    }
    private fun shareOnScreen() {
        val b = rule.onNode(hasClickLabel("Share")).fetchSemanticsNode().boundsInRoot
        val h = rule.activity.window.decorView.rootView.height
        assertTrue("Share row on screen (bottom ${b.bottom} of $h)", b.bottom <= h)
        // the radio sits in the middle of the screen (he saw them off to one side, 19 Dec 2026)
        val era = Eras.byId(Theme.look) ?: return
        val r = rule.onNode(hasContentDescription("${era.name} radio", substring = true)).fetchSemanticsNode().boundsInRoot
        val w = rule.activity.window.decorView.rootView.width
        assertEquals("${era.name} centred", w / 2f, r.center.x, 3f)
    }
    @Test @Config(qualifiers = "w412dp-h840dp-xxhdpi") fun real01() { shot("real01-receiver", false, look = "receiver", animated = true) { RealPlayer() }; shareOnScreen() }
    @Test @Config(qualifiers = "w412dp-h840dp-xxhdpi") fun real02() { shot("real02-receiver-velvet", false, look = "receiver", lookColours = "theme", animated = true) { RealPlayer() }; shareOnScreen() }
    @Test @Config(qualifiers = "w412dp-h840dp-xxhdpi") fun real03() { shot("real03-valve", false, look = "valve", animated = true) { RealPlayer() }; shareOnScreen() }
    @Test @Config(qualifiers = "w412dp-h840dp-xxhdpi") fun real04() { shot("real04-cathedral", false, look = "cathedral", animated = true) { RealPlayer() }; shareOnScreen() }
    @Test @Config(qualifiers = "w412dp-h840dp-xxhdpi") fun real05() { shot("real05-transistor", false, look = "transistor", animated = true) { RealPlayer() }; shareOnScreen() }
    @Test @Config(qualifiers = "w412dp-h840dp-xxhdpi") fun real06() { shot("real06-boombox-dark", true, look = "boombox", animated = true) { RealPlayer() }; shareOnScreen() }
    @Test @Config(qualifiers = "w412dp-h840dp-xxhdpi") fun real07() { shot("real07-digital-dark", true, look = "digital", animated = true) { RealPlayer() }; shareOnScreen() }
    @Test @Config(qualifiers = "w412dp-h840dp-xxhdpi") fun real08() { shot("real08-standard", false, viz = "bars", animated = true) { RealPlayer() }; shareOnScreen() }
    @Test @Config(qualifiers = "w360dp-h640dp-xxhdpi") fun real09() { shot("real09-receiver-small", false, look = "receiver", animated = true) { RealPlayer() }; shareOnScreen() }
    @Test @Config(qualifiers = "w412dp-h840dp-xxhdpi") fun real10() { shot("real10-receiver-dark", true, look = "receiver", animated = true) { RealPlayer() }; shareOnScreen() }

    // 19 Dec 2026: at the bottom of a long list the folding header looped, the rows jumped, and a tap played the station below
    @Test fun fold01_bottom_of_the_list_stays_still() {
        lateinit var st: androidx.compose.foundation.lazy.LazyListState
        lateinit var fold: FoldingHead
        var tapped = -1
        rule.setContent {
            st = androidx.compose.foundation.lazy.rememberLazyListState(); fold = rememberFoldingHead(st)
            Column(Modifier.fillMaxSize()) {
                androidx.compose.animation.AnimatedVisibility(fold.shown) { Box(Modifier.fillMaxWidth().height(120.dp).background(androidx.compose.ui.graphics.Color.Gray)) }
                Box(Modifier.fillMaxWidth().weight(1f).nestedScroll(fold.connection).testTag("list")) {
                    LazyColumn(state = st) { items(80) { i ->
                        Text("Station $i", Modifier.fillMaxWidth().height(64.dp).testTag("row$i").clickable { tapped = i }) } }
                }
            }
        }
        rule.waitForIdle()
        // scroll down to the very end with the finger, then keep pushing at the end as people do
        repeat(14) { rule.onNodeWithTag("list").performTouchInput { swipeUp(durationMillis = 120) }; rule.waitForIdle() }
        assertFalse("can't scroll further", st.canScrollForward)
        assertFalse("the header folded away", fold.shown)
        repeat(4) { rule.onNodeWithTag("list").performTouchInput { swipeUp(startY = centerY, endY = centerY - 80f, durationMillis = 200) }; rule.waitForIdle() }
        // left alone, nothing moves: no header coming and going, no rows jumping
        rule.mainClock.autoAdvance = false
        val pos = st.firstVisibleItemIndex to st.firstVisibleItemScrollOffset
        var flips = 0; var last = fold.shown
        repeat(90) { rule.mainClock.advanceTimeByFrame(); if (fold.shown != last) { flips++; last = fold.shown } }
        assertEquals("the header stays put at the bottom", 0, flips)
        assertEquals("the rows stay put at the bottom", pos, st.firstVisibleItemIndex to st.firstVisibleItemScrollOffset)
        rule.mainClock.autoAdvance = true
        rule.onNodeWithTag("row78").performClick(); rule.waitForIdle()
        assertEquals("the tapped station is the one chosen", 78, tapped)
        // and a scroll up brings the header back
        rule.onNodeWithTag("list").performTouchInput { swipeDown(startY = centerY - 100f, endY = centerY + 100f, durationMillis = 200) }; rule.waitForIdle()
        assertTrue("header back on the way up", fold.shown)
    }

    // The old way (header following the list's position), kept only to show in the test log whether it looped. Never fails.
    @Test fun fold00_old_way_for_the_record() = foldRecord(old = true)
    @Test fun fold02_new_way_for_the_record() = foldRecord(old = false)
    /** Scroll to the end, then push at the end 4 times as people do, counting every header change and every jump of
     *  the rows, frame by frame (the old way, following the list's position, or the new FoldingHead). Logs; never fails. */
    private fun foldRecord(old: Boolean) {
        lateinit var st: androidx.compose.foundation.lazy.LazyListState
        val shownOld = androidx.compose.runtime.mutableStateOf(true)
        lateinit var fold: FoldingHead
        rule.setContent {
            st = androidx.compose.foundation.lazy.rememberLazyListState(); fold = rememberFoldingHead(st)
            if (old) androidx.compose.runtime.LaunchedEffect(st) {
                var li = 0; var lo = 0
                androidx.compose.runtime.snapshotFlow { st.firstVisibleItemIndex to st.firstVisibleItemScrollOffset }.collect { (i, o) ->
                    when { i == 0 && o < 60 -> shownOld.value = true
                        i > li || (i == li && o > lo + 24) -> shownOld.value = false
                        i < li || (i == li && o < lo - 24) -> shownOld.value = true }
                    li = i; lo = o }
            }
            Column(Modifier.fillMaxSize()) {
                androidx.compose.animation.AnimatedVisibility(if (old) shownOld.value else fold.shown) { Box(Modifier.fillMaxWidth().height(120.dp)) }
                Box(Modifier.fillMaxWidth().weight(1f).testTag("list").then(if (old) Modifier else Modifier.nestedScroll(fold.connection))) {
                    LazyColumn(state = st) { items(80) { i -> Text("Station $i", Modifier.fillMaxWidth().height(64.dp).testTag("row$i")) } } }
            }
        }
        rule.waitForIdle()
        repeat(14) { rule.onNodeWithTag("list").performTouchInput { swipeUp(durationMillis = 120) }; rule.waitForIdle() }
        rule.mainClock.autoAdvance = false
        val shown = { if (old) shownOld.value else fold.shown }
        var flips = 0; var last = shown(); val tops = mutableListOf<Float>()
        fun frames(n: Int) = repeat(n) {
            rule.mainClock.advanceTimeByFrame()
            if (shown() != last) { flips++; last = shown() }
            tops += runCatching { rule.onNodeWithTag("row78").fetchSemanticsNode().boundsInRoot.top }.getOrDefault(-1f)
        }
        repeat(4) {
            // a little way back up (the header comes back), then down to the end again, as when looking for a station
            rule.onNodeWithTag("list").performTouchInput { down(center); repeat(8) { moveBy(androidx.compose.ui.geometry.Offset(0f, 14f)); advanceEventTime(16) }; up() }
            frames(30)
            rule.onNodeWithTag("list").performTouchInput { down(center); repeat(8) { moveBy(androidx.compose.ui.geometry.Offset(0f, -14f)); advanceEventTime(16) }; up() }
            frames(30)
        }
        val jumps = tops.zipWithNext().count { (a, b) -> kotlin.math.abs(a - b) > 20f }
        rule.mainClock.autoAdvance = true
        println("${if (old) "OLD" else "NEW"}-WAY header changes=$flips, big row jumps=$jumps, row 78 top went ${tops.minOrNull()}..${tops.maxOrNull()}")
    }
}
