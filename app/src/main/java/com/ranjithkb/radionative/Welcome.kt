package com.ranjithkb.radionative

import androidx.compose.material3.OutlinedTextField
import androidx.compose.ui.draw.alpha
import android.content.Context
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Icon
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
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

/**
 * The one-time welcome (2.10.2, agreed on the canvas 5–6 Dec 2026, mainly for older listeners who won't go into Settings):
 * step 1 the app's language, asked in all three (Malayalam, English, Hindi); step 2 the language you listen in;
 * step 3 Simple or Full; step 4 (Full only) how the radio looks, as big pictures.
 * New installs see it first; everyone else sees it once after this update, with their current choices ticked, so
 * one tap keeps them. New installs start on the 1970s hi-fi receiver (his choice), everyone else keeps their look.
 */
object Welcome {
    const val VERSION = 1
    private fun p(ctx: Context) = ctx.getSharedPreferences("welcome", Context.MODE_PRIVATE)
    fun shouldShow(ctx: Context) = p(ctx).getInt("seen", 0) < VERSION
    fun done(ctx: Context) = p(ctx).edit().putInt("seen", VERSION).apply()
    /** The look a listener starts on: the 1970s receiver on a new install, otherwise the one they have. Pure. */
    fun startLook(newInstall: Boolean, current: String) = if (newInstall) "receiver" else current
    /** How many languages can be picked (2.11, his choice). */
    const val MAX = 7
    /** Tap a language: off if it was on, on if there's room. The order of tapping is kept: the first is the main one. Pure. */
    fun toggle(picks: List<String>, id: String): List<String> =
        if (id in picks) picks - id else if (picks.size < MAX) picks + id else picks
    /** What's ticked when the question opens: the pinned languages; on a new install the app's language, nothing for English. Pure. */
    fun startPicks(newInstall: Boolean, pinned: List<String>, appLang: String): List<String> =
        if (!newInstall) pinned.take(MAX) else when (appLang) { "ml" -> listOf("malayalam"); "hi" -> listOf("hindi"); else -> emptyList() }
    /** The pinned row after the welcome: the picks first, then pins that weren't on offer here. Pure. */
    fun pins(newInstall: Boolean, picks: List<String>, before: List<String>): List<String> =
        (picks + if (newInstall) emptyList() else before.drop(MAX)).distinct()
    /** The languages offered as big buttons: the current one, then the site's first ones (Malayalam first). Pure. */
    fun offered(cols: List<Collection>, current: String, n: Int = 5): List<Collection> {
        val list = cols.filter { it.id != PICKS && it.id != ALL }
        val cur = list.firstOrNull { it.id == current }
        return (listOfNotNull(cur) + list.filter { it.id != current }).take(n)
    }
}

@Composable
private fun BigChoice(title: String, sub: String?, selected: Boolean, mod: Modifier = Modifier, many: Boolean = false, enabled: Boolean = true, onClick: () -> Unit) {
    Row(mod.fillMaxWidth().heightIn(min = 64.dp).clip(RoundedCornerShape(16.dp))
        .background(if (selected) AccentSoft else Paper2)
        .border(if (selected) 2.dp else 1.dp, if (selected) AccentText else Line, RoundedCornerShape(16.dp))
        .clickable(enabled = enabled, role = if (many) Role.Checkbox else Role.RadioButton, onClick = onClick).semantics { this.selected = selected }
        .alpha(if (enabled) 1f else 0.4f)
        .padding(horizontal = 18.dp, vertical = 10.dp), verticalAlignment = Alignment.CenterVertically) {
        Column(Modifier.weight(1f)) {
            Text(title, fontSize = 21.sp, color = Title)
            if (!sub.isNullOrBlank()) Text(sub, fontSize = 14.sp, color = Soft)
        }
        if (selected) Box(Modifier.size(30.dp).clip(CircleShape).background(AccentText), contentAlignment = Alignment.Center) {
            Text("✓", color = Color.White, fontSize = 17.sp) }
        else Box(Modifier.size(28.dp).clip(CircleShape).border(1.5.dp, Line, CircleShape))
    }
}

@Composable
private fun StepDots(step: Int, of: Int = 2) = Row(Modifier.fillMaxWidth().padding(top = 12.dp), horizontalArrangement = Arrangement.Center) {
    repeat(of) { i -> Box(Modifier.padding(horizontal = 4.dp).size(if (i == step) 22.dp else 8.dp, 8.dp).clip(RoundedCornerShape(4.dp))
        .background(if (i == step) AccentText else Line)) }
}

/** The radio looks as big pictures (the real drawings, still), two across; tapping one picks it. */
@Composable
fun LookTiles(selected: String, suggested: String? = null, columns: Int = 2, onPick: (String) -> Unit) {
    val still = remember { NowState(null) }
    val ids = listOf("receiver", "std") + Eras.LIST.map { it.id }.filter { it != "receiver" }
    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        ids.chunked(columns).forEach { row ->
            Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                row.forEach { id ->
                    val sel = id == selected
                    val era = Eras.byId(id)
                    val name = era?.name?.let { t(it) } ?: t("Simple")
                    val dec = era?.decade ?: t("Standard")
                    Column(Modifier.weight(1f).clip(RoundedCornerShape(18.dp)).background(if (sel) AccentSoft else Paper2)
                        .border(if (sel) 2.5.dp else 1.dp, if (sel) AccentText else Line, RoundedCornerShape(18.dp))
                        .clickable(role = Role.RadioButton) { onPick(id) }.semantics { this.selected = sel; contentDescription = "$dec $name" }
                        .testTag("look-$id").padding(12.dp)) {
                        Box(Modifier.fillMaxWidth().height(110.dp), contentAlignment = Alignment.Center) {
                            if (era != null) {
                                val w = 140f; val h = minOf(110f, w * era.h / era.w)
                                Box(Modifier.size(w.dp, h.dp)) {
                                    EraRadio(era, still, null, Modifier.fillMaxSize())
                                    Box(Modifier.matchParentSize().clickable(role = Role.RadioButton) { onPick(id) })   // knobs don't turn here
                                }
                            } else Box(Modifier.size(90.dp).clip(RoundedCornerShape(14.dp)).background(ArtBg), contentAlignment = Alignment.Center) {
                                Icon(painterResource(R.drawable.ic_logo_mark), null, Modifier.size(40.dp), tint = GoldC) }
                            if (sel) Box(Modifier.align(Alignment.TopEnd).size(26.dp).clip(CircleShape).background(AccentText),
                                contentAlignment = Alignment.Center) { Text("✓", color = Color.White, fontSize = 14.sp) }
                        }
                        Text(name, fontSize = 17.sp, color = Title, modifier = Modifier.padding(top = 8.dp))
                        Text(dec + if (id == suggested) " · " + t("suggested") else "", fontSize = 13.sp, color = Soft)
                    }
                }
                if (row.size < columns) Spacer(Modifier.weight((columns - row.size).toFloat()))
            }
        }
    }
}

/** The welcome: languages (up to 7 since 2.11), then the radio. [onDone] gets the chosen station languages, main one first, and the look. */
@Composable
fun WelcomeFlow(cols: List<Collection>, pinned: List<String>, newInstall: Boolean,
                onDone: (picks: List<String>, look: String, simple: Boolean) -> Unit) {
    val ctx = LocalContext.current
    var step by rememberSaveable { mutableIntStateOf(0) }
    var picked by rememberSaveable { mutableStateOf<ArrayList<String>?>(null) }       // null until a language is tapped
    val picks: List<String> = picked ?: Welcome.startPicks(newInstall, pinned, Lang.code)
    var more by rememberSaveable { mutableStateOf(false) }
    var find by rememberSaveable { mutableStateOf("") }
    var look by rememberSaveable { mutableStateOf(Welcome.startLook(newInstall, Theme.look)) }
    var simple by rememberSaveable { mutableStateOf(Theme.simple) }
    val last = if (simple) 2 else 3          // Simple mode has no radio looks to pick
    androidx.activity.compose.BackHandler(step > 0) { step -= 1 }
    Column(Modifier.fillMaxSize().background(Paper).statusBarsPadding().navigationBarsPadding().testTag("welcome")
        .padding(horizontal = 22.dp, vertical = 16.dp)) {
        Column(Modifier.weight(1f).verticalScroll(rememberScrollState()), horizontalAlignment = Alignment.CenterHorizontally) {
            Label("Radio Velvet", AccentText, 11, Modifier.padding(top = 18.dp))
            if (step == 0) {
                // asked first, in all three of the app's languages (his ask, 6 Dec 2026)
                Text("Choose your language", fontSize = 28.sp, color = Title, textAlign = TextAlign.Center, modifier = Modifier.padding(top = 10.dp))
                Text("ഭാഷ തിരഞ്ഞെടുക്കുക", fontSize = 26.sp, color = Title, textAlign = TextAlign.Center)
                Text("भाषा चुनें", fontSize = 24.sp, color = Title, textAlign = TextAlign.Center)
                Column(Modifier.padding(top = 26.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    listOf("ml", "en", "hi").forEach { code ->
                        BigChoice(Lang.NAMES[code] ?: code, Lang.NAMES_EN[code]?.takeIf { it != Lang.NAMES[code] }, Lang.code == code,
                            Modifier.heightIn(min = 84.dp).testTag("app-lang-$code")) { Lang.set(ctx, code) }
                    }
                }
            } else if (step == 1) {
                Text(t("Which languages do you listen in?"), fontSize = 30.sp, lineHeight = 35.sp, fontWeight = FontWeight.Light, color = Title,
                    textAlign = TextAlign.Center, modifier = Modifier.padding(top = 10.dp))
                Text(t("Pick up to 7. Home mixes their stations, and you can change them any time."), fontSize = 16.sp, color = Soft,
                    textAlign = TextAlign.Center, modifier = Modifier.padding(top = 6.dp))
                Column(Modifier.padding(top = 22.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    // the list stays in one order while you tap, so nothing jumps under your finger
                    val first = remember(cols) { Welcome.offered(cols, pinned.firstOrNull() ?: "malayalam") }
                    val rest = cols.filter { c -> c.id != PICKS && c.id != ALL && first.none { it.id == c.id } }
                    @Composable fun Choice(c: Collection) = BigChoice(c.native.ifBlank { c.name }, if (c.native.isNotBlank() && c.native != c.name) c.name else null,
                        c.id in picks, Modifier.testTag("lang-${c.id}"), many = true, enabled = c.id in picks || picks.size < Welcome.MAX) {
                        picked = ArrayList(Welcome.toggle(picks, c.id)) }
                    first.forEach { Choice(it) }
                    if (!more) {
                        rest.filter { it.id in picks }.forEach { Choice(it) }
                        Text(t("More languages") + " ▾", fontSize = 17.sp, color = AccentText, modifier = Modifier.align(Alignment.CenterHorizontally)
                            .heightIn(min = 48.dp).clickable { more = true }.testTag("more-langs").padding(12.dp))
                    } else {
                        OutlinedTextField(find, { find = it }, Modifier.fillMaxWidth(), placeholder = { Text(t("Find a language")) }, singleLine = true)
                        rest.filter { find.isBlank() || it.name.contains(find.trim(), true) || it.native.contains(find.trim(), true) }.forEach { Choice(it) }
                    }
                }
            } else if (step == 2) {
                Text(t("How would you like the radio?"), fontSize = 30.sp, lineHeight = 35.sp, fontWeight = FontWeight.Light, color = Title,
                    textAlign = TextAlign.Center, modifier = Modifier.padding(top = 10.dp))
                Text(t("You can change this any time."), fontSize = 16.sp, color = Soft, textAlign = TextAlign.Center, modifier = Modifier.padding(top = 6.dp))
                Column(Modifier.padding(top = 22.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    BigChoice(t("Simple"), t("Big buttons and big letters. Just your stations: play, stop, next."), simple,
                        Modifier.heightIn(min = 96.dp).testTag("mode-simple")) { simple = true }
                    BigChoice(t("Full"), t("Everything: Home, moods, all languages, settings."), !simple,
                        Modifier.heightIn(min = 96.dp).testTag("mode-full")) { simple = false }
                }
                Text(t("Setting this up for someone else? Choose Simple, then pick their stations."), fontSize = 15.sp, color = Soft,
                    textAlign = TextAlign.Center, modifier = Modifier.padding(top = 16.dp))
            } else {
                Text(t("Pick your radio"), fontSize = 30.sp, fontWeight = FontWeight.Light, color = Title, textAlign = TextAlign.Center,
                    modifier = Modifier.padding(top = 10.dp))
                Text(t("This is how the player looks. Its knobs really work."), fontSize = 16.sp, color = Soft,
                    textAlign = TextAlign.Center, modifier = Modifier.padding(top = 6.dp, bottom = 20.dp))
                LookTiles(look, suggested = "receiver") { look = it }
                Text(t("You can change it later with the Radio look button on the player."), fontSize = 14.sp, color = Soft,
                    textAlign = TextAlign.Center, modifier = Modifier.padding(top = 14.dp))
            }
        }
        val ready = step != 1 || picks.isNotEmpty()
        if (step == 1) Text(if (picks.isEmpty()) t("Tap at least one language") else t("%d of 7 picked").replace("%d", picks.size.toString()),
            fontSize = 15.sp, color = Soft, modifier = Modifier.align(Alignment.CenterHorizontally).padding(vertical = 8.dp).testTag("picked-count"))
        Box(Modifier.fillMaxWidth().heightIn(min = 58.dp).clip(RoundedCornerShape(29.dp)).background(AccentText.copy(alpha = if (ready) 1f else 0.4f))
            .clickable(enabled = ready) { if (step < last) step += 1 else onDone(picks, look, simple) }.testTag("welcome-next"), contentAlignment = Alignment.Center) {
            Text(if (step < last) t("Next") else t("Start listening"), color = Color.White, fontSize = 19.sp)
        }
        if (step > 0) Text(t("Back"), fontSize = 16.sp, color = Soft, modifier = Modifier.align(Alignment.CenterHorizontally)
            .heightIn(min = 44.dp).clickable { step -= 1 }.padding(10.dp))
        StepDots(step, of = last + 1)
    }
}

/** "Radio look" from the player: the looks as tiles, tap to try (it changes straight away), Original colours, Done. */
@Composable
fun LookSheet(onClose: () -> Unit) {
    val ctx = LocalContext.current
    androidx.compose.ui.window.Dialog(onClose, androidx.compose.ui.window.DialogProperties(usePlatformDefaultWidth = false)) {
        Box(Modifier.fillMaxSize().clickable(onClick = onClose), contentAlignment = Alignment.BottomCenter) {
            Column(Modifier.fillMaxWidth().clip(RoundedCornerShape(topStart = 26.dp, topEnd = 26.dp)).background(Paper)
                .clickable(enabled = false) {}.navigationBarsPadding().padding(horizontal = 18.dp, vertical = 14.dp).testTag("look-sheet")) {
                Box(Modifier.align(Alignment.CenterHorizontally).size(40.dp, 4.dp).clip(RoundedCornerShape(2.dp)).background(Line))
                Text(t("Radio look"), fontSize = 26.sp, fontWeight = FontWeight.Light, color = Title, modifier = Modifier.padding(top = 10.dp))
                Text(t("Tap one to try it. It changes straight away."), fontSize = 15.sp, color = Soft)
                Column(Modifier.heightIn(max = 460.dp).verticalScroll(rememberScrollState()).padding(top = 12.dp)) {
                    LookTiles(Theme.look, columns = 3) { Theme.look = it; Theme.save(ctx) }
                }
                if (Theme.look != "std") Row(Modifier.fillMaxWidth().padding(top = 10.dp), verticalAlignment = Alignment.CenterVertically) {
                    Text(t("Original colours"), fontSize = 17.sp, color = Title, modifier = Modifier.weight(1f))
                    Switch(Theme.lookColours == "original", { Theme.lookColours = if (it) "original" else "theme"; Theme.save(ctx) })
                }
                Box(Modifier.padding(top = 12.dp).fillMaxWidth().heightIn(min = 54.dp).clip(RoundedCornerShape(27.dp)).background(AccentText)
                    .clickable(onClick = onClose), contentAlignment = Alignment.Center) { Text(t("Done"), color = Color.White, fontSize = 18.sp) }
            }
        }
    }
}

/** A gentle hint on the player, the first few times it opens, so people find the station buttons and the radio look. */
object PlayerHint {
    const val TIMES = 3
    private fun p(ctx: Context) = ctx.getSharedPreferences("welcome", Context.MODE_PRIVATE)
    fun shouldShow(ctx: Context) = p(ctx).getInt("hint", 0) < TIMES
    fun shown(ctx: Context) = p(ctx).edit().putInt("hint", p(ctx).getInt("hint", 0) + 1).apply()
    fun gotIt(ctx: Context) = p(ctx).edit().putInt("hint", TIMES).apply()
    /** What it says: on a radio the Tuning knob changes station; on the cover, swiping changes the look. Pure. */
    fun text(look: String) = if (look == "std") "Tap Next station for another station. Swipe the cover to try a radio look."
        else "Turn the Tuning knob, or tap Next station, for another station. Swipe the radio for another look."
}
