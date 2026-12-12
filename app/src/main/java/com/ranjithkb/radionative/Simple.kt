package com.ranjithkb.radionative

import android.content.Context
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.media3.session.MediaController
import org.json.JSONArray

/**
 * Simple mode (2.10.2, agreed on the canvas 6 Dec 2026, for older listeners): one screen with big letters and buttons:
 * what's playing with Previous · Stop · Next and Softer · Louder, then "My stations" as big rows. Settings holds only
 * letter size, language, start-on-open, sleep timer, the stations, and "Switch to the full app" (the full app's
 * Settings → Simple mode brings it back). The radio itself is the same: lock screen, car and alarms all work.
 */
object Simple {
    private fun p(ctx: Context) = ctx.getSharedPreferences("simple", Context.MODE_PRIVATE)
    fun stations(ctx: Context): List<Station>? = p(ctx).getString("list", null)?.let { s ->
        runCatching { val a = JSONArray(s); List(a.length()) { Station.fromJson(a.getJSONObject(it)) } }.getOrNull() }
    fun save(ctx: Context, list: List<Station>) =
        p(ctx).edit().putString("list", JSONArray(list.map { it.toJson().put("col", it.col) }).toString()).apply()
    /** The stations a new Simple listener starts with: their favourites, else the language's most listened this week. Pure. */
    fun starting(favs: List<Station>, language: List<Station>, week: Map<String, Int>, n: Int = 4): List<Station> =
        if (favs.isNotEmpty()) favs.take(8)
        else {
            // several languages (2.11): the best of each in turn, so none is left out
            val each = language.filter { !it.offline }.groupBy { it.col }.values.map { l -> l.sortedByDescending { week[it.key] ?: 0 } }
            val most = maxOf(n, each.size)
            (0 until most).flatMap { i -> each.mapNotNull { it.getOrNull(i) } }.take(most)
        }
    /** Most listened first, then the list's own order (for the pick screen). Pure. */
    fun byListening(list: List<Station>, week: Map<String, Int>) =
        list.filter { !it.offline }.withIndex().sortedWith(compareBy({ -(week[it.value.key] ?: 0) }, { it.index })).map { it.value }
}

@Composable
private fun BigButton(text: String, mod: Modifier = Modifier, filled: Boolean = true, onClick: () -> Unit) =
    Box(mod.fillMaxWidth().heightIn(min = 64.dp).clip(RoundedCornerShape(32.dp))
        .background(if (filled) AccentText else Color.Transparent).border(2.dp, AccentText, RoundedCornerShape(32.dp))
        .clickable(onClick = onClick), contentAlignment = Alignment.Center) {
        Text(text, color = if (filled) Color.White else AccentText, fontSize = 21.sp, textAlign = TextAlign.Center)
    }

/** The whole Simple app. [play] starts a station from a list (next/previous go through the same list). */
@Composable
fun SimpleApp(cols: List<Collection>, now: NowState, c: MediaController?, week: Map<String, Int>, homeCol: String,
              play: (List<Station>, Station) -> Unit, langs: List<String> = listOf(homeCol), onFull: () -> Unit) {
    val ctx = LocalContext.current
    var page by rememberSaveable { mutableStateOf("home") }
    var mine by remember { mutableStateOf(Simple.stations(ctx)) }
    LaunchedEffect(Unit) {
        if (mine == null) mine = Simple.starting(Favs(ctx).all(), langs.flatMap { Repo.stations(ctx, it) }, week).also { Simple.save(ctx, it) }
    }
    androidx.activity.compose.BackHandler(page != "home") { page = "home" }
    Box(Modifier.fillMaxSize().background(Paper).statusBarsPadding().navigationBarsPadding().testTag("simple")) {
        when (page) {
            "pick" -> SimplePick(cols, homeCol, mine.orEmpty(), week) { picked -> mine = picked; Simple.save(ctx, picked); page = "home" }
            "settings" -> SimpleSettings(onStations = { page = "pick" }, onFull = onFull, close = { page = "home" })
            else -> SimpleHome(now, c, mine.orEmpty(), play, onAdd = { page = "pick" }, onSettings = { page = "settings" })
        }
    }
}

@Composable
fun SimpleHome(now: NowState, c: MediaController?, mine: List<Station>, play: (List<Station>, Station) -> Unit,
               onAdd: () -> Unit, onSettings: () -> Unit) {
    val ctx = LocalContext.current
    val am = remember { ctx.getSystemService(android.media.AudioManager::class.java) }
    fun volume(dir: Int) = runCatching { am?.adjustStreamVolume(android.media.AudioManager.STREAM_MUSIC,
        if (dir > 0) android.media.AudioManager.ADJUST_RAISE else android.media.AudioManager.ADJUST_LOWER, android.media.AudioManager.FLAG_SHOW_UI) }
    val station = now.md.station?.toString() ?: ""
    val song = now.md.title?.toString()?.takeIf { it.isNotBlank() && it != station }
    val nowKey = now.id?.takeIf { "st|" in it }?.substringAfterLast("st|")
    LazyColumn(Modifier.fillMaxSize().padding(horizontal = 18.dp), contentPadding = PaddingValues(bottom = 24.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp)) {
        item {
            Row(Modifier.fillMaxWidth().padding(top = 10.dp), verticalAlignment = Alignment.CenterVertically) {
                Text("RADIO VELVET", fontSize = 15.sp, letterSpacing = 3.sp, color = Title, modifier = Modifier.weight(1f))
                Box(Modifier.heightIn(min = 52.dp).clip(RoundedCornerShape(26.dp)).border(1.5.dp, Line, RoundedCornerShape(26.dp))
                    .clickable(onClick = onSettings).testTag("simple-settings").padding(horizontal = 18.dp), contentAlignment = Alignment.Center) {
                    Text("⚙  " + t("Settings"), fontSize = 18.sp, color = Title) }
            }
        }
        if (nowKey != null) item {
            // what's playing, with the big buttons (the radio's own velvet, like the app's other dark cards)
            Column(Modifier.fillMaxWidth().padding(top = 8.dp).clip(RoundedCornerShape(28.dp)).background(Color(0xFF2A1424))
                .padding(horizontal = 18.dp, vertical = 20.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                // the 1970s hi-fi receiver with its moving VU meters (his choice for Simple mode, 6 Dec 2026); its Tuning knob
                // changes station and its volume knob the phone's volume, just as in the full player
                val era = Eras.byId("receiver")!!
                BoxWithConstraints(Modifier.fillMaxWidth()) {
                    val w = maxWidth.value; val h = w * era.h / era.w
                    Box(Modifier.size(w.dp, h.dp).testTag("simple-radio")) { EraRadio(era, now, c, Modifier.fillMaxSize()) }
                }
                Text(if (now.playing || now.buffering) t("NOW PLAYING") else t("PAUSED"), fontSize = 15.sp, letterSpacing = 2.sp,
                    color = GoldC, modifier = Modifier.padding(top = 12.dp))
                Text(station, fontSize = 30.sp, lineHeight = 34.sp, color = Color.White, textAlign = TextAlign.Center, maxLines = 2,
                    overflow = TextOverflow.Ellipsis, modifier = Modifier.padding(top = 4.dp))
                Text(now.error?.let { t(it) } ?: if (now.buffering) t("Connecting…") else song ?: "", fontSize = 19.sp, color = Color(0xFFE7D9E2),
                    textAlign = TextAlign.Center, maxLines = 2)
                Row(Modifier.fillMaxWidth().padding(top = 14.dp), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.Top) {
                    @Composable fun Small(icon: String, label: String, tag: String, onClick: () -> Unit) =
                        Column(Modifier.width(96.dp).clickable(onClick = onClick).testTag(tag), horizontalAlignment = Alignment.CenterHorizontally) {
                            Box(Modifier.size(70.dp).clip(CircleShape).border(2.dp, Color(0xFF8C6E85), CircleShape), contentAlignment = Alignment.Center) {
                                Text(icon, fontSize = 24.sp, color = Color.White) }
                            Text(label, fontSize = 17.sp, color = Color.White, modifier = Modifier.padding(top = 6.dp))
                        }
                    Small("⏮", t("Previous"), "simple-prev") { c?.prevStation() }
                    val on = now.playing || now.buffering
                    Column(Modifier.width(112.dp).clickable { c?.let { if (on) it.pause() else { it.prepare(); it.play() } } }.testTag("simple-play"),
                        horizontalAlignment = Alignment.CenterHorizontally) {
                        Box(Modifier.size(104.dp).clip(CircleShape).background(GoldC), contentAlignment = Alignment.Center) {
                            Text(if (on) "■" else "▶", fontSize = 36.sp, color = Color(0xFF2A1424)) }
                        Text(if (on) t("Stop") else t("Play"), fontSize = 19.sp, color = Color.White, fontWeight = FontWeight.Medium,
                            modifier = Modifier.padding(top = 6.dp))
                    }
                    Small("⏭", t("Next"), "simple-next") { c?.nextStation() }
                }
                Row(Modifier.fillMaxWidth().padding(top = 12.dp), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    listOf(-1 to "🔉  " + t("Softer"), 1 to "🔊  " + t("Louder")).forEach { (d, label) ->
                        Box(Modifier.weight(1f).heightIn(min = 56.dp).clip(RoundedCornerShape(28.dp)).border(2.dp, Color(0xFF8C6E85), RoundedCornerShape(28.dp))
                            .clickable { volume(d) }, contentAlignment = Alignment.Center) { Text(label, fontSize = 19.sp, color = Color.White) }
                    }
                }
            }
        }
        item {
            Row(Modifier.fillMaxWidth().padding(top = 14.dp), verticalAlignment = Alignment.CenterVertically) {
                Text(t("My stations"), fontSize = 26.sp, color = Title, modifier = Modifier.weight(1f))
                Text("+ " + t("Add"), fontSize = 19.sp, color = AccentText, modifier = Modifier.heightIn(min = 48.dp)
                    .clickable(onClick = onAdd).testTag("simple-add").padding(12.dp))
            }
        }
        if (mine.isEmpty()) item {
            Text(t("No stations yet. Tap + Add to choose some."), fontSize = 20.sp, color = Soft, modifier = Modifier.padding(top = 8.dp))
        }
        items(mine, key = { it.key }) { s ->
            val here = nowKey == s.key
            val on = here && (now.playing || now.buffering)
            Row(Modifier.fillMaxWidth().heightIn(min = 84.dp).clip(RoundedCornerShape(20.dp)).background(if (here) AccentSoft else Paper2)
                .border(if (here) 2.5.dp else 1.dp, if (here) AccentText else Line, RoundedCornerShape(20.dp))
                .clickable { if (on) c?.pause() else play(mine, s) }.testTag("simple-row").padding(10.dp),
                verticalAlignment = Alignment.CenterVertically) {
                StationLogo(s.key, 60, s.name)
                Column(Modifier.weight(1f)) {
                    Text(s.name, fontSize = 23.sp, lineHeight = 27.sp, color = Title, maxLines = 2, overflow = TextOverflow.Ellipsis)
                    Text(if (here) (if (on) t("Playing now") else t("Paused")) else s.geoNote.ifBlank { "" }, fontSize = 16.sp,
                        color = if (here) AccentText else Soft)
                }
                Box(Modifier.size(52.dp).clip(CircleShape).border(2.dp, if (here) AccentText else Title, CircleShape), contentAlignment = Alignment.Center) {
                    Text(if (on) "❚❚" else "▶", fontSize = 19.sp, color = if (here) AccentText else Title) }
            }
        }
    }
}

/** Choose the stations for Simple mode: big tick-boxes, most listened first, any language. */
@Composable
fun SimplePick(cols: List<Collection>, homeCol: String, mine: List<Station>, week: Map<String, Int>, done: (List<Station>) -> Unit) {
    val ctx = LocalContext.current
    var lang by rememberSaveable { mutableStateOf(homeCol) }
    var list by remember { mutableStateOf<List<Station>?>(null) }
    var chosen by remember { mutableStateOf(mine) }
    var other by remember { mutableStateOf(false) }
    LaunchedEffect(lang) { list = null; list = Simple.byListening(Repo.stations(ctx, lang), week) }
    if (other) LanguageDialog(cols.filter { it.id != PICKS && it.id != ALL }, lang, { lang = it; other = false }) { other = false }
    val langName = cols.find { it.id == lang }?.let { it.native.ifBlank { it.name } } ?: lang
    Column(Modifier.fillMaxSize().padding(horizontal = 18.dp)) {
        Text(t("Choose the stations"), fontSize = 30.sp, fontWeight = FontWeight.Light, color = Title, modifier = Modifier.padding(top = 18.dp))
        Text(t("Tick the ones to keep on the main screen. Most listened first."), fontSize = 18.sp, color = Soft, modifier = Modifier.padding(top = 4.dp))
        Row(Modifier.padding(top = 12.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            Box(Modifier.heightIn(min = 52.dp).clip(RoundedCornerShape(26.dp)).background(AccentSoft).border(2.dp, AccentText, RoundedCornerShape(26.dp))
                .padding(horizontal = 18.dp), contentAlignment = Alignment.Center) { Text(langName, fontSize = 18.sp, color = AccentText) }
            Box(Modifier.heightIn(min = 52.dp).clip(RoundedCornerShape(26.dp)).border(1.5.dp, Line, RoundedCornerShape(26.dp))
                .clickable { other = true }.padding(horizontal = 18.dp), contentAlignment = Alignment.Center) {
                Text(t("Other language") + " ▾", fontSize = 18.sp, color = Title) }
        }
        val l = list
        LazyColumn(Modifier.weight(1f).padding(top = 12.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            if (l == null) item { Text(t("Loading…"), fontSize = 20.sp, color = Soft) }
            else items(l, key = { it.key }) { s ->
                val on = chosen.any { it.key == s.key }
                Row(Modifier.fillMaxWidth().heightIn(min = 72.dp).clip(RoundedCornerShape(18.dp)).background(if (on) AccentSoft else Paper2)
                    .border(if (on) 2.5.dp else 1.dp, if (on) AccentText else Line, RoundedCornerShape(18.dp))
                    .clickable(role = Role.Checkbox) { chosen = if (on) chosen.filter { it.key != s.key } else chosen + s }
                    .semantics { selected = on }.testTag("pick-row").padding(horizontal = 16.dp, vertical = 8.dp), verticalAlignment = Alignment.CenterVertically) {
                    Box(Modifier.size(34.dp).clip(RoundedCornerShape(9.dp)).background(if (on) AccentText else Paper)
                        .border(2.dp, if (on) AccentText else Soft, RoundedCornerShape(9.dp)), contentAlignment = Alignment.Center) {
                        if (on) Text("✓", fontSize = 20.sp, color = Color.White) }
                    Text(s.name, fontSize = 22.sp, color = Title, maxLines = 2, overflow = TextOverflow.Ellipsis, modifier = Modifier.padding(start = 14.dp))
                }
            }
        }
        BigButton(t("Done") + " · " + t("%d stations").replace("%d", chosen.size.toString()), Modifier.padding(vertical = 14.dp).testTag("pick-done")) { done(chosen) }
    }
}

/** Simple mode's few settings, and the way back to the full app. */
@Composable
fun SimpleSettings(onStations: () -> Unit, onFull: () -> Unit, close: () -> Unit) {
    val ctx = LocalContext.current
    @Composable fun Item(title: String, sub: String, ctrl: @Composable () -> Unit) =
        Row(Modifier.fillMaxWidth().heightIn(min = 84.dp).padding(vertical = 8.dp), verticalAlignment = Alignment.CenterVertically) {
            Column(Modifier.weight(1f)) { Text(title, fontSize = 23.sp, color = Title); Text(sub, fontSize = 17.sp, color = Soft) }
            ctrl()
        }
    @Composable fun Choice(label: String, sel: Boolean, onClick: () -> Unit) =
        Box(Modifier.heightIn(min = 56.dp).widthIn(min = 56.dp).clip(RoundedCornerShape(14.dp)).background(if (sel) AccentSoft else Paper2)
            .border(if (sel) 2.5.dp else 1.5.dp, if (sel) AccentText else Line, RoundedCornerShape(14.dp))
            .clickable(role = Role.RadioButton, onClick = onClick).semantics { selected = sel }.padding(horizontal = 12.dp),
            contentAlignment = Alignment.Center) { Text(label, fontSize = 19.sp, color = if (sel) AccentText else Title) }
    Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(horizontal = 18.dp)) {
        Text("‹ " + t("Back"), fontSize = 20.sp, color = AccentText, modifier = Modifier.heightIn(min = 52.dp).clickable(onClick = close).padding(vertical = 12.dp))
        Text(t("Settings"), fontSize = 32.sp, fontWeight = FontWeight.Light, color = Title)
        Item(t("Letter size"), t("Bigger letters everywhere")) {
            Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                listOf(0 to "A", 1 to "A+", 2 to "A++").forEach { (v, l) -> Choice(l, Theme.text == v) { Theme.text = v; Theme.save(ctx) } } }
        }
        Text(t("Language"), fontSize = 23.sp, color = Title, modifier = Modifier.padding(top = 8.dp))
        Row(Modifier.padding(top = 8.dp, bottom = 8.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            Lang.CODES.forEach { code -> Choice(Lang.NAMES[code] ?: code, Lang.code == code) { Lang.set(ctx, code) } } }
        Item(t("Start playing when opened"), t("The last station plays by itself")) {
            Switch(Theme.autoPlay, { Theme.autoPlay = it; Theme.save(ctx) }) }
        Text(t("Sleep timer"), fontSize = 23.sp, color = Title, modifier = Modifier.padding(top = 8.dp))
        Row(Modifier.padding(top = 8.dp, bottom = 8.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            listOf(0 to t("Off"), 30 to "30 min", 60 to "1 h", 120 to "2 h").forEach { (m, l) ->
                Choice(l, if (m == 0) SleepTimer.at == 0L else false) { if (m == 0) SleepTimer.off() else SleepTimer.set(m) } }
        }
        if (SleepTimer.at > 0) Text(t("The radio stops in about %d min").replace("%d", (((SleepTimer.at - System.currentTimeMillis()) / 60_000L) + 1).toString()),
            fontSize = 17.sp, color = AccentText)
        Item(t("My stations"), t("Add or remove stations")) {
            Text(t("Change") + " ›", fontSize = 20.sp, color = AccentText, modifier = Modifier.heightIn(min = 48.dp).clickable(onClick = onStations).padding(12.dp)) }
        Spacer(Modifier.height(24.dp))
        BigButton(t("Switch to the full app"), Modifier.testTag("simple-full"), filled = false, onClick = onFull)
        Text(t("Everything comes back: Home, moods, all languages. Your stations stay. In the full app, Settings → Simple mode brings this back."),
            fontSize = 16.sp, color = Soft, textAlign = TextAlign.Center, modifier = Modifier.fillMaxWidth().padding(top = 10.dp, bottom = 24.dp))
    }
}
