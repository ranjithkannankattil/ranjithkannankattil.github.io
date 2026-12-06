package com.ranjithkb.radionative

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
 * The one-time welcome (2.10.2, agreed on the canvas 5 Dec 2026, mainly for older listeners who won't go into Settings):
 * step 1 the language you listen in (and the app's own words), step 2 how the radio looks, as big pictures.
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
    /** The languages offered as big buttons: the current one, then the site's first ones (Malayalam first). Pure. */
    fun offered(cols: List<Collection>, current: String, n: Int = 5): List<Collection> {
        val list = cols.filter { it.id != PICKS && it.id != ALL }
        val cur = list.firstOrNull { it.id == current }
        return (listOfNotNull(cur) + list.filter { it.id != current }).take(n)
    }
}

@Composable
private fun BigChoice(title: String, sub: String?, selected: Boolean, mod: Modifier = Modifier, onClick: () -> Unit) {
    Row(mod.fillMaxWidth().heightIn(min = 64.dp).clip(RoundedCornerShape(16.dp))
        .background(if (selected) AccentSoft else Paper2)
        .border(if (selected) 2.dp else 1.dp, if (selected) AccentText else Line, RoundedCornerShape(16.dp))
        .clickable(role = Role.RadioButton, onClick = onClick).semantics { this.selected = selected }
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

/** The welcome: language, then the radio. [onDone] gets the chosen station language and look. */
@Composable
fun WelcomeFlow(cols: List<Collection>, currentCol: String, newInstall: Boolean, onMoreLanguages: (onPick: (String) -> Unit) -> Unit,
                onDone: (col: String, look: String) -> Unit) {
    val ctx = LocalContext.current
    var step by rememberSaveable { mutableIntStateOf(0) }
    var col by rememberSaveable { mutableStateOf(currentCol) }
    var look by rememberSaveable { mutableStateOf(Welcome.startLook(newInstall, Theme.look)) }
    androidx.activity.compose.BackHandler(step > 0) { step = 0 }
    Column(Modifier.fillMaxSize().background(Paper).statusBarsPadding().navigationBarsPadding().testTag("welcome")
        .padding(horizontal = 22.dp, vertical = 16.dp)) {
        Column(Modifier.weight(1f).verticalScroll(rememberScrollState()), horizontalAlignment = Alignment.CenterHorizontally) {
            Label("Radio Velvet", AccentText, 11, Modifier.padding(top = 18.dp))
            if (step == 0) {
                Text(t("Which language do you listen in?"), fontSize = 30.sp, lineHeight = 35.sp, fontWeight = FontWeight.Light, color = Title,
                    textAlign = TextAlign.Center, modifier = Modifier.padding(top = 10.dp))
                Text(t("We'll open on these stations. You can change it any time."), fontSize = 16.sp, color = Soft,
                    textAlign = TextAlign.Center, modifier = Modifier.padding(top = 6.dp))
                Column(Modifier.padding(top = 22.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Welcome.offered(cols, col).forEach { c ->
                        BigChoice(c.native.ifBlank { c.name }, if (c.native.isNotBlank() && c.native != c.name) c.name else null, c.id == col) { col = c.id }
                    }
                    Text(t("More languages") + " ▾", fontSize = 17.sp, color = AccentText, modifier = Modifier.align(Alignment.CenterHorizontally)
                        .heightIn(min = 48.dp).clickable { onMoreLanguages { col = it } }.padding(12.dp))
                }
                Column(Modifier.fillMaxWidth().padding(top = 6.dp)) {
                    Text(t("Show the app's words in"), fontSize = 15.sp, color = Soft)
                    Row(Modifier.padding(top = 8.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Lang.CODES.forEach { code ->
                            val sel = Lang.code == code
                            Box(Modifier.weight(1f).heightIn(min = 52.dp).clip(RoundedCornerShape(14.dp)).background(if (sel) AccentSoft else Paper2)
                                .border(if (sel) 2.dp else 1.dp, if (sel) AccentText else Line, RoundedCornerShape(14.dp))
                                .clickable(role = Role.RadioButton) { Lang.set(ctx, code) }.semantics { selected = sel },
                                contentAlignment = Alignment.Center) { Text(Lang.NAMES[code] ?: code, fontSize = 17.sp, color = if (sel) AccentText else Title) }
                        }
                    }
                }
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
        Box(Modifier.fillMaxWidth().heightIn(min = 58.dp).clip(RoundedCornerShape(29.dp)).background(AccentText)
            .clickable { if (step == 0) step = 1 else onDone(col, look) }.testTag("welcome-next"), contentAlignment = Alignment.Center) {
            Text(if (step == 0) t("Next") else t("Start listening"), color = Color.White, fontSize = 19.sp)
        }
        if (step == 1) Text(t("Back"), fontSize = 16.sp, color = Soft, modifier = Modifier.align(Alignment.CenterHorizontally)
            .heightIn(min = 44.dp).clickable { step = 0 }.padding(10.dp))
        StepDots(step)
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
