package com.ranjithkb.radionative

import android.content.Context
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.basicMarquee
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.combinedClickable
import androidx.compose.foundation.gestures.detectHorizontalDragGestures
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material.icons.outlined.FavoriteBorder
import androidx.compose.material.icons.outlined.Info
import androidx.compose.material.icons.outlined.PushPin
import androidx.compose.material.icons.outlined.Add
import androidx.compose.material.icons.outlined.Mic
import androidx.compose.material.icons.outlined.Radio
import androidx.compose.material.icons.outlined.Home
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.layout.onSizeChanged
import kotlinx.coroutines.launch
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.draw.scale
import androidx.compose.foundation.interaction.collectIsPressedAsState
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.luminance
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.semantics.CustomAccessibilityAction
import androidx.compose.ui.semantics.customActions
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

/* The Prada-style look in Radio Velvet colours: Jost throughout, small letter-spaced capitals for labels,
   hairline dividers, fine-line icons, gold used sparingly. Compact, with every button still 44–48 dp. */

val Serif = Poppins    // one typeface everywhere (Jost)

internal val Title get() = Theme.pal.ink
internal val AccentText get() = Theme.pal.accentText
internal val Line get() = Theme.pal.line
internal val Soft get() = Theme.pal.soft
internal val BarBg get() = Theme.pal.bar
internal val PlayerBg get() = Theme.pal.playerBg
internal val ArtBg get() = Theme.pal.artBg
internal val GoldC get() = Theme.pal.gold
private val BarInk get() = Theme.pal.barInk
private val BarSoft get() = Theme.pal.barSoft
/** Gold on the bottom bar, or the bar's own text colour where gold wouldn't stand out (pale bars). */
private val BarGold get() = if (Palettes.contrast(GoldC, BarBg) >= 2.6f) GoldC else BarInk

private val Pad = 24.dp

/** Small letter-spaced capitals, the label style used across every page. */
@Composable
fun Label(text: String, color: Color = Soft, size: Int = 10, modifier: Modifier = Modifier, weight: FontWeight = FontWeight.Medium) =
    // 2 points larger than the design's sizes and a third less spacing: easier to read, same width
    // Malayalam and Hindi: no extra letter spacing (it would pull the joined letters apart)
    Text(text.uppercase(), modifier, fontSize = (size + 2).sp, letterSpacing = if (Lang.code == "en") ((size + 2) * 0.15f).sp else 0.sp, fontWeight = weight, color = color,
        maxLines = 1, overflow = TextOverflow.Ellipsis)

@Composable
fun LineIcon(id: Int, desc: String?, size: Int = 22, tint: Color = Title) =
    Icon(painterResource(id), desc, Modifier.size(size.dp), tint = tint)

/** The small logo and RADIO VELVET in spaced capitals, with search. */
@Composable
fun Header(onSearch: () -> Unit, onSettings: () -> Unit = {}, onAddOwn: (() -> Unit)? = null) {
    Row(Modifier.fillMaxWidth().padding(start = Pad, end = 10.dp, top = 12.dp), verticalAlignment = Alignment.CenterVertically) {
        Icon(painterResource(R.drawable.ic_logo_mark), null, Modifier.size(30.dp), tint = if (Theme.dark) GoldC else Title)
        Spacer(Modifier.width(10.dp))
        Text("RADIO VELVET", Modifier.weight(1f), fontSize = 13.sp, letterSpacing = 4.4.sp, fontWeight = FontWeight.Medium, color = Title)
        // add your own station: a small + beside Settings (tester's idea, 26 Nov 2026), so Favourites keep their room
        if (onAddOwn != null) IconButton(onAddOwn, Modifier.size(48.dp)) {
            Icon(Icons.Outlined.Add, t("Add your own station"), Modifier.size(24.dp), tint = Title) }
        IconButton(onSettings, Modifier.size(48.dp)) { LineIcon(R.drawable.ln_gear, "Settings", 22) }
        IconButton(onSearch, Modifier.size(48.dp)) { LineIcon(R.drawable.ln_search, "Search all stations", 22) }
    }
}

/** The Velvet Selection mark: the Velvet logo in the ink colour (gold in dark mode) with a big gold star. */
@Composable
fun VelvetStar(label: String?, size: Int) = Box(Modifier.size(size.dp).then(if (label != null) Modifier.semantics { contentDescription = label } else Modifier)) {
    Icon(painterResource(R.drawable.ic_logo_star), null, Modifier.fillMaxSize(), tint = if (Theme.dark) GoldC else Title)
    Icon(painterResource(R.drawable.ic_star_sel), null, Modifier.fillMaxSize(), tint = GoldC)
}

/** Inside the star tab: one quiet line saying where you are (the tab itself has no words), the same height as the
 *  ALL · FM · … row on the language tabs, so the list starts in the same place. */
@Composable
fun PicksHeading(empty: Boolean) = Row(Modifier.fillMaxWidth().heightIn(min = 44.dp).padding(horizontal = Pad)
    .semantics(mergeDescendants = true) { heading() }, verticalAlignment = Alignment.CenterVertically) {
    Label(t("Velvet Selection"), Title, 9, weight = FontWeight.SemiBold)
    Text("  ·  " + t(if (empty) "coming soon" else "hand-picked stations"), fontSize = 13.sp, color = Soft, maxLines = 1,
        overflow = androidx.compose.ui.text.style.TextOverflow.Ellipsis)
}

class LangTab(val id: String, val label: String, val pinned: Boolean = false, val star: Boolean = false, val icon: Boolean = false, val pinnable: Boolean = false)

/** Languages in spaced capitals; a fine line under the one you're on. Press and hold to pin, move or remove. */
@OptIn(androidx.compose.foundation.ExperimentalFoundationApi::class)
@Composable
fun LangTabs(tabs: List<LangTab>, selected: String, onClick: (LangTab) -> Unit, onLong: (LangTab) -> Unit, onPin: (LangTab) -> Unit = {}) {
    val haptic = androidx.compose.ui.platform.LocalHapticFeedback.current
    val ctx = androidx.compose.ui.platform.LocalContext.current
    Column(Modifier.padding(horizontal = Pad)) {
        LazyRow(Modifier.padding(top = 8.dp), horizontalArrangement = Arrangement.spacedBy(20.dp)) {
            items(tabs, key = { it.id }) { t ->
                val on = t.id == selected
                Column((if (t.star) Modifier.tourTarget("star") else Modifier).width(IntrinsicSize.Max).heightIn(min = 44.dp).widthIn(min = if (t.star) 44.dp else 0.dp)
                    .combinedClickable(onClick = { onClick(t) },
                    onLongClickLabel = if (t.star) "Show its name" else "Pin, move or remove", onLongClick = {
                        haptic.performHapticFeedback(androidx.compose.ui.hapticfeedback.HapticFeedbackType.LongPress)
                        // the star tab is just the logo: holding it says what it is
                        if (t.star) android.widget.Toast.makeText(ctx, t.label, android.widget.Toast.LENGTH_SHORT).show() else onLong(t) }),
                    verticalArrangement = Arrangement.Bottom, horizontalAlignment = Alignment.CenterHorizontally) {
                    Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.padding(bottom = if (t.star) 6.dp else 9.dp)) {
                        // the Velvet Selection: the Velvet logo with a star (TalkBack still reads its name)
                        if (t.star) VelvetStar(t.label, 28)
                        else {
                            Label(t.label, if (on) Title else Soft, 10, weight = if (on) FontWeight.SemiBold else FontWeight.Medium)
                            // a language you're on but haven't pinned: a small pin to keep it in the row
                            if (!t.pinned && t.pinnable) Box(Modifier.size(32.dp).clickable(onClickLabel = "Pin ${t.label} to your row") { onPin(t) },
                                contentAlignment = Alignment.Center) {
                                Icon(Icons.Outlined.PushPin, null, Modifier.size(15.dp), tint = AccentText) }
                        }
                    }
                    Box(Modifier.height(1.dp).fillMaxWidth().background(if (on) Title else Color.Transparent))
                }
            }
        }
        HorizontalDivider(color = Line)
    }
}

/** 2.10: the filters read as one sentence, e.g. "All kinds · most heard first". Each dotted word opens a short
 *  list; choosing applies at once. Quieter than a row of chips and a sort button, and it says what is set. */
@OptIn(ExperimentalLayoutApi::class)
@Composable
fun SentenceFilter(kind: String, onKind: () -> Unit, order: String, onOrder: () -> Unit) {
    // reads as one sentence (agreed on the canvas): "Showing all kinds, most heard first"; the underlined words change it
    FlowRow(Modifier.fillMaxWidth().padding(start = 20.dp, end = Pad, top = 2.dp, bottom = 4.dp), verticalArrangement = Arrangement.Center) {
        Text(t("Showing") + " ", fontSize = 15.5.sp, color = Soft, modifier = Modifier.align(Alignment.CenterVertically))
        FilterWord(if (Lang.code == "en") kind.lowercase() else kind, "Kind of station: $kind. Change", onKind)
        Text(", ", fontSize = 15.5.sp, color = Soft, modifier = Modifier.align(Alignment.CenterVertically))
        FilterWord(order, "Order: $order. Change", onOrder)
    }
}

@Composable
private fun FilterWord(text: String, label: String, onClick: () -> Unit) {
    val dots = AccentText.copy(alpha = 0.5f)
    Row(Modifier.heightIn(min = 44.dp).clickable(onClickLabel = label, onClick = onClick).padding(horizontal = 4.dp)
        .drawBehind {
            val y = size.height / 2 + 13.dp.toPx()
            drawLine(dots, androidx.compose.ui.geometry.Offset(4.dp.toPx(), y), androidx.compose.ui.geometry.Offset(size.width - 18.dp.toPx(), y),
                strokeWidth = 1.5.dp.toPx(), pathEffect = androidx.compose.ui.graphics.PathEffect.dashPathEffect(floatArrayOf(2.dp.toPx(), 3.dp.toPx())))
        }, verticalAlignment = Alignment.CenterVertically) {
        Text(text, fontSize = 15.5.sp, color = AccentText, fontWeight = FontWeight.Medium, maxLines = 1)
        Text(" ▾", fontSize = 11.sp, color = dots)
    }
}

/** "first" words for the order in the sentence filter. */
fun orderPhrase(sort: String, picks: Boolean): String = when (sort) {
    "az" -> t("A to Z")
    "heard" -> t("most heard first")
    "loved", "rated" -> t("most loved first")
    "light" -> t("lightest first")
    else -> if (picks) t("Velvet's order") else t("usual order")
}

/** Kind of station: All, Favourites here, FM, Akashvani… and TV channels. Choosing closes the sheet. */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun KindSheet(cats: List<Triple<String, String, Int>>, selected: String, onPick: (String) -> Unit, close: () -> Unit) {
    ModalBottomSheet(onDismissRequest = close, containerColor = Paper, scrimColor = Color.Black.copy(alpha = 0.35f)) {
        Column(Modifier.padding(start = Pad, end = Pad, bottom = 24.dp).verticalScroll(rememberScrollState())) {
            Text(t("Which kind?"), fontSize = 22.sp, color = Title, modifier = Modifier.padding(bottom = 10.dp))
            val (kinds, tags) = cats.partition { !it.first.startsWith("tag:") }
            @Composable fun KindRows(list: List<Triple<String, String, Int>>) = Group {
                list.forEachIndexed { i, (k, label, n) ->
                    val on = k == selected
                    if (i > 0) RowLine()
                    Row(Modifier.fillMaxWidth().heightIn(min = 54.dp).background(if (on) AccentSoft else Color.Transparent)
                        .semantics { this.selected = on; role = Role.RadioButton }
                        .clickable(onClickLabel = label) { onPick(k); close() }.padding(horizontal = 16.dp), verticalAlignment = Alignment.CenterVertically) {
                        Text(label, Modifier.weight(1f), fontSize = 16.sp, color = if (on) AccentText else Title,
                            fontWeight = if (on) FontWeight.Medium else FontWeight.Normal)
                        if (n >= 0) Text("$n", fontSize = 14.sp, color = Soft)
                        if (on) Text("  ✓", fontSize = 16.sp, color = AccentText)
                    }
                }
            }
            KindRows(kinds)
            if (tags.isNotEmpty()) { GroupHead(t("MOODS & ERAS")); KindRows(tags) }
        }
    }
}

/** ALL · FM · AKASHVANI · ONLINE (and favourites in this language), with A–Z. */
@Composable
fun CatRow(cats: List<Triple<String, String, Int>>, selected: String, onSelect: (String) -> Unit, sortLabel: String, onSort: () -> Unit) {
    Row(Modifier.fillMaxWidth().padding(start = Pad - 8.dp, end = Pad - 8.dp), verticalAlignment = Alignment.CenterVertically) {
        LazyRow(Modifier.weight(1f)) {
            items(cats, key = { it.first }) { (k, label, n) ->
                val on = k == selected
                Box(Modifier.heightIn(min = 44.dp).clickable { onSelect(k) }.padding(horizontal = 8.dp), contentAlignment = Alignment.Center) {
                    Label(if (k == "fav") "♥ $label" + (if (n >= 0) " $n" else "") else if (n >= 0) "$label $n" else label,
                        if (on) Title else Soft, 9, weight = if (on) FontWeight.SemiBold else FontWeight.Medium)
                }
            }
        }
        Box(Modifier.heightIn(min = 44.dp).clickable(onClickLabel = "Sort: $sortLabel. Change", onClick = onSort)
            .padding(horizontal = 8.dp), contentAlignment = Alignment.Center) {
            Row(Modifier.border(1.dp, Line).padding(horizontal = 8.dp, vertical = 6.dp), verticalAlignment = Alignment.CenterVertically) {
                Text("⇅ ", fontSize = 12.sp, color = AccentText)
                Label(sortLabel, AccentText, 9, weight = FontWeight.SemiBold)
            }
        }
    }
}

/** Pause / play of the station you're on (set by the app once it has the player). */
object NowControl { var toggle: () -> Unit = {} }

/** Station logos for the rows: the list from the website, pictures kept in memory and on the phone. */
object RowLogos {
    // by size, not count (about 24 MB): a whole language list of tile-sized logos stays in memory while you scroll
    private val mem = object : android.util.LruCache<String, androidx.compose.ui.graphics.ImageBitmap>(24 * 1024) {
        override fun sizeOf(key: String, value: androidx.compose.ui.graphics.ImageBitmap) = maxOf(1, value.width * value.height * 4 / 1024)
    }
    /** Each logo's edge colour, so a logo that doesn't cover its whole picture still fills the tile edge to edge. */
    private val edge = android.util.LruCache<String, Int>(400)
    fun edgeColour(key: String): Int? = edge.get(key)
    /** Logos that are a full picture (a photo, a coloured square): they cover the whole tile, no room around them. */
    private val bleeds = android.util.LruCache<String, Boolean>(400)
    fun bleeds(key: String): Boolean = bleeds.get(key) == true
    private val none = java.util.Collections.synchronizedSet(HashSet<String>())
    fun cached(key: String) = mem.get(key)
    internal fun put(key: String, b: androidx.compose.ui.graphics.ImageBitmap) { mem.put(key, b) }   // tests
    internal fun drop(key: String) { mem.remove(key) }
    suspend fun load(ctx: android.content.Context, key: String): androidx.compose.ui.graphics.ImageBitmap? =
        kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) {
            mem.get(key)?.let { return@withContext it }
            if (key in none) return@withContext null
            val url = CarArt.logoUrl(ctx, key) ?: run { none += key; return@withContext null }
            val f = java.io.File(java.io.File(ctx.cacheDir, "row-logos").apply { mkdirs() }, key.replace(Regex("[^a-zA-Z0-9._-]"), "_") + ".png")
            val bmp = try {
                // downloaded to a side file first: a half-finished download never becomes a broken logo
                if (!f.exists()) { val tmp = java.io.File(f.path + ".part")
                    java.net.URL(url).openStream().use { inp -> tmp.outputStream().use { inp.copyTo(it) } }; tmp.renameTo(f) }
                android.graphics.BitmapFactory.decodeFile(f.path, android.graphics.BitmapFactory.Options().apply { inSampleSize = 2 })
            } catch (e: Exception) { null }
            // the logo files carry a white margin of their own (the logo script centres each one on a white square, small ones
            // smaller still): cut it off here, so the logo itself fills the tile (his report 30 Dec 2026: "a lot of white space")
            val shown = bmp?.let { b -> val e = edgeOf(b); edge.put(key, e)
                val (t, full) = trimLogo(b, e); bleeds.put(key, full); t }
            // made ready for the screen here, off the main thread, so a row coming into view doesn't wait for it
            shown?.asImageBitmap()?.also { it.prepareToDraw(); mem.put(key, it) } ?: run { none += key; null }
        }

    /** Fetch the logos of the rows just below the screen while you scroll, so they are there when they arrive. */
    suspend fun prefetch(ctx: android.content.Context, keys: List<String>) { for (k in keys) if (mem.get(k) == null && k !in none) load(ctx, k) }
}

/** The colour around a logo: the most common of its four corners (transparent corners count as white). Pure-ish. */
internal fun edgeOf(b: android.graphics.Bitmap): Int {
    if (b.width < 4 || b.height < 4) return android.graphics.Color.WHITE
    val m = 1
    val px = listOf(b.getPixel(m, m), b.getPixel(b.width - 1 - m, m), b.getPixel(m, b.height - 1 - m), b.getPixel(b.width - 1 - m, b.height - 1 - m))
        .map { if (android.graphics.Color.alpha(it) < 128) android.graphics.Color.WHITE else (it or 0xFF000000.toInt()) }
    return px.groupingBy { it }.eachCount().maxByOrNull { it.value }!!.key
}

/** True when two colours are within [tol] of each other on every channel. Pure. */
internal fun near(a: Int, b: Int, tol: Int): Boolean =
    Math.abs(android.graphics.Color.red(a) - android.graphics.Color.red(b)) <= tol &&
    Math.abs(android.graphics.Color.green(a) - android.graphics.Color.green(b)) <= tol &&
    Math.abs(android.graphics.Color.blue(a) - android.graphics.Color.blue(b)) <= tol

/**
 * Where the logo really is inside its picture: left, top, right, bottom (exclusive), leaving out the rows and columns
 * that are only the surrounding colour [edge] (transparent counts as white). Null when there is nothing to cut. Pure.
 */
internal fun logoBox(px: IntArray, w: Int, h: Int, edge: Int, tol: Int = 30): IntArray? {
    fun bg(c: Int) = if (android.graphics.Color.alpha(c) < 128) near(android.graphics.Color.WHITE, edge, tol) else near(c or 0xFF000000.toInt(), edge, tol)
    fun rowBg(y: Int) = (0 until w).all { bg(px[y * w + it]) }
    fun colBg(x: Int, t: Int, b: Int) = (t until b).all { bg(px[it * w + x]) }
    var t = 0; while (t < h && rowBg(t)) t++
    if (t == h) return null                                   // all one colour
    var b = h; while (b > t && rowBg(b - 1)) b--
    var l = 0; while (l < w && colBg(l, t, b)) l++
    var r = w; while (r > l && colBg(r - 1, t, b)) r--
    if (l == 0 && t == 0 && r == w && b == h) return null    // nothing around it
    if ((r - l) * 5 < w || (b - t) * 5 < h) return null       // a speck: keep the picture as it is
    return intArrayOf(l, t, r, b)
}

/** Share of a box's outline that is not the surrounding colour: high for a photo or a coloured square. Pure. */
internal fun bleedShare(px: IntArray, w: Int, box: IntArray, edge: Int, tol: Int = 30): Float {
    val (l, t, r, b) = box.toList(); var n = 0; var off = 0
    fun look(x: Int, y: Int) { n++; val c = px[y * w + x]; if (android.graphics.Color.alpha(c) >= 128 && !near(c or 0xFF000000.toInt(), edge, tol)) off++ }
    for (x in l until r) { look(x, t); look(x, b - 1) }
    for (y in t until b) { look(l, y); look(r - 1, y) }
    return if (n == 0) 0f else off.toFloat() / n
}

/**
 * The logo without the margin around it, and whether it is a full picture that should cover the tile. A full picture
 * covers the tile (cropped to it) unless it is wider or taller than 3:2; a logo drawn on a plain colour gets a little room
 * back in the tile, so its lettering doesn't touch the rounded corners.
 */
internal fun trimLogo(b: android.graphics.Bitmap, edge: Int): Pair<android.graphics.Bitmap, Boolean> {
    val w = b.width; val h = b.height
    val px = IntArray(w * h); b.getPixels(px, 0, w, 0, 0, w, h)
    val box = logoBox(px, w, h, edge) ?: intArrayOf(0, 0, w, h)
    val full = bleedShare(px, w, box, edge) > 0.6f
    val bw = box[2] - box[0]; val bh = box[3] - box[1]
    // photos up to 3:2 either way fill the tile (a portrait like KS Chitra's loses a little top and bottom)
    val square = bw.toFloat() / bh in 0.66f..1.5f
    val out = if (bw == w && bh == h) b else android.graphics.Bitmap.createBitmap(b, box[0], box[1], bw, bh)
    return out to (full && square)
}

/**
 * Station icons in one colour from the theme (his choice B, 13 Dec 2026): each logo's lightness mapped between the
 * theme's deep accent and its soft accent, like Android's themed app icons. Pure (colours in, matrix out).
 */
internal fun themedMatrix(lo: Color, hi: Color): androidx.compose.ui.graphics.ColorMatrix {
    val w = floatArrayOf(0.299f, 0.587f, 0.114f)
    fun row(a: Float, b: Float) = floatArrayOf(w[0] * (b - a), w[1] * (b - a), w[2] * (b - a), 0f, a * 255f)
    return androidx.compose.ui.graphics.ColorMatrix(row(lo.red, hi.red) + row(lo.green, hi.green) + row(lo.blue, hi.blue) +
        floatArrayOf(0f, 0f, 0f, 1f, 0f))
}

/** The theme's two ends for themed icons: the darker and the lighter of Accent and AccentSoft. */
@Composable
internal fun themedEnds(): Pair<Color, Color> {
    val a = Accent; val b = AccentSoft
    return if (a.luminance() < b.luminance()) a to b else b to a
}

/**
 * The station's picture at the start of a row: its own logo when it has one, otherwise two letters on a soft tile
 * ("Radio Mango" → RM; he chose this, 27 Nov 2026). The space is kept while the logo loads, so names don't jump.
 */
@Composable
fun StationLogo(key: String, size: Int, name: String = "", gap: Boolean = true, corner: Int = 10) {
    val ctx = androidx.compose.ui.platform.LocalContext.current
    // null = still looking; then the logo, or "none"
    // A tile can be handed a new station (Home after changing language): always start again from that station's own
    // logo, never keep the last one's (2.10.2, his report 5 Dec 2026: "names change but logos don't").
    val state by produceState<Any?>(RowLogos.cached(key), key) {
        value = RowLogos.cached(key)
        if (value == null) value = RowLogos.load(ctx, key) ?: "none"
    }
    // the logo fills its tile edge to edge (his choice A, 13 Dec 2026): no white box around it; the space a logo doesn't
    // cover takes the logo's own edge colour, so wide logos keep all their lettering. Themed: one colour from the theme (B).
    val themed = Theme.icons == "theme"
    val (lo, hi) = themedEnds()
    val matrix = remember(themed, lo, hi) { if (themed) themedMatrix(lo, hi) else null }
    val logoBg = (state as? androidx.compose.ui.graphics.ImageBitmap)?.let {
        val c = Color(RowLogos.edgeColour(key) ?: android.graphics.Color.WHITE)
        if (themed) { val l = 0.299f * c.red + 0.587f * c.green + 0.114f * c.blue; androidx.compose.ui.graphics.lerp(lo, hi, l) } else c
    }
    Box(Modifier.then(if (gap) Modifier.padding(end = 12.dp) else Modifier).size(size.dp).clip(RoundedCornerShape(corner.dp))
        .background(logoBg ?: AccentSoft), contentAlignment = Alignment.Center) {
        when (val v = state) {
            is androidx.compose.ui.graphics.ImageBitmap -> {
                // a full picture covers the tile; a logo on a plain colour fills it with a little room (8 %) round it
                val full = RowLogos.bleeds(key)
                androidx.compose.foundation.Image(v, null,
                    if (full) Modifier.fillMaxSize() else Modifier.fillMaxSize().padding((size * 0.08f).dp),
                    contentScale = if (full) androidx.compose.ui.layout.ContentScale.Crop else androidx.compose.ui.layout.ContentScale.Fit,
                    colorFilter = matrix?.let { androidx.compose.ui.graphics.ColorFilter.colorMatrix(it) }) }
            "none" -> if (name.isNotBlank()) Text(CarArt.letters(name), fontSize = (size * 0.36f).sp, color = AccentText,
                fontWeight = FontWeight.Medium, letterSpacing = 0.5.sp, maxLines = 1)
            else -> {}
        }
    }
}

/**
 * One station as a card (2.10, agreed on the canvas): name, a line under it, the ♡ inline and a round play button.
 * The one you're on glows in the theme's colour with a thin outline; no letter badge and no logo.
 * Row size (Compact · Comfortable · Expanded) changes the card's height and the gaps between cards.
 */
@Composable
fun StationRow(s: Station, sub: String, fav: Boolean, current: Boolean, playing: Boolean, onPlay: () -> Unit, onFav: () -> Unit,
               highlight: String = "", badge: Boolean = false) {
    val (minH, vPad, gap) = when (Theme.spacing) { 0 -> Triple(56, 6, 6); 2 -> Triple(80, 14, 12); else -> Triple(68, 10, 10) }
    val shape = RoundedCornerShape(18.dp)
    val src = remember { androidx.compose.foundation.interaction.MutableInteractionSource() }
    val pressed by src.collectIsPressedAsState()
    val scale by androidx.compose.animation.core.animateFloatAsState(if (pressed) 0.985f else 1f, label = "press")
    val bg by androidx.compose.animation.animateColorAsState(if (current) AccentSoft else CardBg, label = "cardBg")
    Box(Modifier.padding(start = 16.dp, end = 16.dp, bottom = gap.dp)) {
        Row(Modifier.fillMaxWidth().graphicsLayer { scaleX = scale; scaleY = scale }.heightIn(min = minH.dp)
            .then(if (current) Modifier.border(1.5.dp, Accent, shape) else Modifier.shadow(2.dp, shape, ambientColor = Accent.copy(alpha = 0.18f), spotColor = Accent.copy(alpha = 0.12f)))
            .clip(shape).background(bg)
            .clickable(src, androidx.compose.material3.ripple(), onClickLabel = "Play ${s.name}", onClick = onPlay)
            .padding(start = 14.dp, end = 4.dp, top = vPad.dp, bottom = vPad.dp),
            verticalAlignment = Alignment.CenterVertically) {
            // the station's own logo when it has one (his wish, 27 Nov 2026); nothing in its place when it hasn't
            StationLogo(s.key, if (Theme.spacing == 0) 36 else 44, s.name)
            Column(Modifier.weight(1f).padding(start = 4.dp)) {
                Text(highlighted(s.name, highlight, badge, s.tv, s.col == MINE), fontSize = (if (Theme.spacing == 2) 18 else 17).sp, lineHeight = 21.sp,
                    fontWeight = FontWeight.Medium, color = if (s.offline) Soft else Title,
                    maxLines = if (Theme.spacing == 0) 1 else 2, overflow = TextOverflow.Ellipsis)
                val note = listOf(if (current) (if (playing) t("Playing") else t("Paused")) else "", sub,
                    if (s.offline) "Not working today" else s.geoNote).filter { it.isNotBlank() }.joinToString(" · ")
                if (note.isNotBlank()) Text(note, fontSize = 14.sp, lineHeight = 18.sp, color = if (current) AccentText else Soft,
                    maxLines = 1, overflow = TextOverflow.Ellipsis, modifier = Modifier.padding(top = 2.dp))
            }
            // only the heart: tapping the card plays it (he found the round play button one control too many, 27 Nov 2026)
            IconButton(onFav, Modifier.size(48.dp)) {
                LineIcon(if (fav) R.drawable.ln_heart_fill else R.drawable.ln_heart,
                    if (fav) "Remove ${s.name} from favourites" else "Add ${s.name} to favourites", 20, if (fav) AccentText else Soft)
            }
        }
    }
}

private fun catLabel(c: String) = mapOf("fm" to "FM", "air" to "Akashvani", "am" to "AM").getOrElse(c) { c.replaceFirstChar { it.uppercase() } }

private fun highlighted(name: String, q: String, badge: Boolean = false, tv: Boolean = false, yours: Boolean = false) = buildAnnotatedString {
    val i = if (q.isBlank()) -1 else name.indexOf(q, ignoreCase = true)
    if (i < 0) append(name) else {
        append(name.substring(0, i))
        withStyle(SpanStyle(background = Theme.pal.highlight)) { append(name.substring(i, i + q.length)) }
        append(name.substring(i + q.length))
    }
    // gold ◆: one of the three most heard (all time) in this list
    if (badge) withStyle(SpanStyle(color = GoldC, fontSize = 11.sp)) { append("  ◆") }
    // the sound of a TV channel: a small outlined-looking "TV" in the accent colour
    if (tv) withStyle(SpanStyle(color = AccentText, fontSize = 10.sp, fontWeight = FontWeight.Medium, letterSpacing = 1.sp)) { append("  TV") }
    // a station you added yourself
    if (yours) withStyle(SpanStyle(color = GoldC, fontSize = 10.sp, fontWeight = FontWeight.Medium, letterSpacing = 1.sp)) { append("  " + t("YOURS")) }
}

/** Station and song with an outlined gold play button; ♡ ⏮ ⏭ sleep cast below (✕ appears only while paused). Swipe to change station. */
@Composable
fun MiniPlayer(now: NowState, c: androidx.media3.session.MediaController?, isFav: Boolean, onFav: () -> Unit, onClose: () -> Unit,
               cast: CastUi, onCast: () -> Unit, onSleep: () -> Unit, open: () -> Unit) {
    var drag by remember { mutableFloatStateOf(0f) }
    val station = now.md.station?.toString() ?: ""
    val song = now.md.title?.toString() ?: ""
    val hasSong = song.isNotBlank() && song != station
    val artist = (now.md.artist?.toString() ?: "").split(" · ").filter { it != station }.joinToString(" · ")
    // Half the old height (his idea, 27 Nov 2026, like JioSaavn): picture, station and song, play / pause.
    // Heart, next and cast live in the big player, one tap away (sleep is here too since 2.13.1); swipe sideways to change station.
    // from NowState (watched by Compose), not the controller directly: that never redrew the picture (fixed 2.10.1)
    val key = now.id?.takeIf { "st|" in it }?.substringAfterLast("st|")   // collection:station
    Surface(color = BarBg, shadowElevation = 8.dp) {
        Row(Modifier.fillMaxWidth().heightIn(min = 64.dp).clickable(onClickLabel = t("Open the player"), onClick = open)
            .pointerInput(c) { detectHorizontalDragGestures(onDragEnd = {
                if (drag < -120) c?.nextStation() else if (drag > 120) c?.prevStation(); drag = 0f },
                onDragCancel = { drag = 0f }) { _, d -> drag += d } }
            .padding(start = 12.dp, end = 8.dp, top = 8.dp, bottom = 8.dp), verticalAlignment = Alignment.CenterVertically) {
            // the song's cover, else the station's logo, else nothing
            val cover = artBitmap(now.md.artworkUri?.toString()?.takeUnless(CarArt::isStationArt))
            if (cover != null) androidx.compose.foundation.Image(cover.asImageBitmap(), null,
                Modifier.padding(end = 12.dp).size(44.dp).clip(RoundedCornerShape(8.dp)), contentScale = androidx.compose.ui.layout.ContentScale.Crop)
            else if (key != null || station.isNotBlank()) Box(Modifier.testTag("mini-logo")) { StationLogo(key ?: "", 44, station) }
            Column(Modifier.weight(1f).padding(end = 8.dp)) {
                Text(if (cast.connected) "$station · " + t("on your TV / speaker") else station, fontSize = 14.sp, color = BarGold,
                    fontWeight = FontWeight.Medium, maxLines = 1, overflow = TextOverflow.Ellipsis)
                val status = now.error ?: if (now.buffering) t("Connecting…") else null
                Text(buildAnnotatedString {
                    append(if (hasSong) song else status ?: t("Live radio"))
                    if (hasSong && artist.isNotBlank()) withStyle(SpanStyle(fontWeight = FontWeight.Light, color = BarSoft)) { append(" — $artist") }
                }, fontSize = 15.sp, color = BarInk, maxLines = 1, overflow = TextOverflow.Ellipsis)
            }
            // ✕ only while paused, so a stray tap can't stop the radio
            if (!now.playing && !now.buffering) IconButton(onClose, Modifier.size(44.dp)) {
                LineIcon(R.drawable.ln_close, "Stop and close the player", 16, BarInk.copy(alpha = 0.8f)) }
            // sleep timer one tap away (his ask, 1 Jan 2027): the moon turns gold and shows the minutes left while it runs
            val sleepOn = SleepTimer.at > 0
            Column(Modifier.size(44.dp).clip(CircleShape).clickable(onClickLabel = if (sleepOn) t("Sleep timer") + ": " + sleepLeft() else t("Sleep timer"),
                onClick = onSleep).testTag("mini-sleep"), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.Center) {
                LineIcon(R.drawable.ln_sleep, null, if (sleepOn) 16 else 19, if (sleepOn) BarGold else BarInk.copy(alpha = 0.85f))
                if (sleepOn) Text(sleepLeft().replace(" min", "m").replace(" h ", "h"), fontSize = 9.sp, color = BarGold, maxLines = 1)
            }
            Spacer(Modifier.width(4.dp))
            Box(Modifier.size(44.dp).clip(CircleShape).border(1.dp, BarGold, CircleShape)
                .clickable(onClickLabel = if (now.playing) "Pause" else "Play") {
                    c?.let { if (it.isPlaying) it.pause() else { it.prepare(); it.play() } } },
                contentAlignment = Alignment.Center) {
                LineIcon(if (now.playing) R.drawable.ln_pause else R.drawable.ln_play, if (now.playing) "Pause" else "Play", 18, BarGold)
            }
        }
    }
}

/** How the main screen is laid out on wide screens (a phone on its side, car stereos, tablets on their side). Pure. */
object MainLayout {
    /** Tabs on a rail at the left instead of along the bottom. */
    fun rail(w: Int, h: Int) = w > h && (h < 500 || w >= 840)
    /** What's playing stands at the right of the lists instead of taking height from them (2.11: in the car, Favourites
     *  couldn't be reached while a station played). */
    fun side(w: Int, h: Int) = rail(w, h) && w >= 700
    fun sideWidth(w: Int) = (w * 0.27f).coerceIn(210f, 340f)
}

/** What's playing, standing at the right on wide screens: cover, station, song, big controls. Tap the cover for the big player. */
@Composable
fun NowPanel(now: NowState, c: androidx.media3.session.MediaController?, isFav: Boolean, onFav: () -> Unit, onClose: () -> Unit,
             width: Float, open: () -> Unit) {
    val station = now.md.station?.toString() ?: ""
    val song = now.md.title?.toString() ?: ""
    val hasSong = song.isNotBlank() && song != station
    val artist = (now.md.artist?.toString() ?: "").split(" · ").filter { it != station }.joinToString(" · ")
    val key = now.id?.takeIf { "st|" in it }?.substringAfterLast("st|")
    Box(Modifier.width(width.dp).fillMaxHeight().background(BarBg).statusBarsPadding().navigationBarsPadding().testTag("now-panel")) {
        BoxWithConstraints(Modifier.fillMaxSize().padding(horizontal = 14.dp, vertical = 10.dp)) {
            val art = minOf(maxWidth.value - 20f, maxHeight.value - 210f, 220f)
            Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).heightIn(min = maxHeight), verticalArrangement = Arrangement.SpaceEvenly,
                horizontalAlignment = Alignment.CenterHorizontally) {
                Column(Modifier.fillMaxWidth().clickable(onClickLabel = t("Open the player"), onClick = open), horizontalAlignment = Alignment.CenterHorizontally) {
                    val cover = artBitmap(now.md.artworkUri?.toString()?.takeUnless(CarArt::isStationArt))
                    if (art >= 56f) {
                        if (cover != null) Image(cover.asImageBitmap(), null, Modifier.size(art.dp).clip(RoundedCornerShape(12.dp)), contentScale = ContentScale.Crop)
                        else Box(Modifier.padding(start = 12.dp)) { StationLogo(key ?: "", art.toInt(), station) }
                    }
                    Text(station, fontSize = 15.sp, color = BarGold, fontWeight = FontWeight.Medium, maxLines = 1, overflow = TextOverflow.Ellipsis,
                        textAlign = TextAlign.Center, modifier = Modifier.padding(top = 10.dp))
                    Text(if (hasSong) song else now.error ?: if (now.buffering) t("Connecting…") else t("Live radio"), fontSize = 17.sp, color = BarInk,
                        maxLines = 1, overflow = TextOverflow.Ellipsis, textAlign = TextAlign.Center, modifier = Modifier.padding(top = 2.dp))
                    if (hasSong && artist.isNotBlank()) Text(artist, fontSize = 13.sp, color = BarSoft, maxLines = 1, overflow = TextOverflow.Ellipsis)
                }
                Row(Modifier.padding(top = 8.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    IconButton({ c?.prevStation() }, Modifier.size(56.dp)) { LineIcon(R.drawable.ln_prev, "Previous station", 26, BarInk) }
                    Box(Modifier.size(64.dp).clip(CircleShape).border(1.5.dp, BarGold, CircleShape)
                        .clickable(onClickLabel = if (now.playing) "Pause" else "Play") {
                            c?.let { if (it.isPlaying) it.pause() else { it.prepare(); it.play() } } }, contentAlignment = Alignment.Center) {
                        LineIcon(if (now.playing) R.drawable.ln_pause else R.drawable.ln_play, if (now.playing) "Pause" else "Play", 24, BarGold) }
                    IconButton({ c?.nextStation() }, Modifier.size(56.dp)) { LineIcon(R.drawable.ln_next, "Next station", 26, BarInk) }
                }
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(16.dp)) {
                    IconButton(onFav, Modifier.size(52.dp)) { LineIcon(if (isFav) R.drawable.ln_heart_fill else R.drawable.ln_heart,
                        if (isFav) "Remove $station from favourites" else "Add $station to favourites", 24, if (isFav) BarGold else BarInk) }
                    if (!now.playing && !now.buffering) IconButton(onClose, Modifier.size(52.dp)) {
                        LineIcon(R.drawable.ln_close, "Stop and close the player", 18, BarInk.copy(alpha = 0.8f)) }
                }
            }
        }
    }
}

/** STATIONS · FAVOURITES · YOU, with fine-line icons. */
@Composable
fun BottomNav(tab: Int, favCount: Int, go: (Int) -> Unit) {
    Column(Modifier.background(Paper).navigationBarsPadding()) {
        HorizontalDivider(color = Line)
        Row(Modifier.fillMaxWidth().height(58.dp)) {
            listOf(Triple(R.drawable.ln_home, t("Home"), HOME), Triple(R.drawable.ln_radio, t("Stations"), 0), Triple(R.drawable.ln_heart, t("Favourites"), 1),   // 4 tabs since 2.10: no count, it didn't fit
                Triple(R.drawable.ln_person, t("You"), 2)).forEach { (icon, label, i) ->
                val on = tab == i
                // the tab you're on sits in a soft pill of the theme's colour, so it's easy to see at a glance
                val pillInk = if (Theme.dark) GoldC else AccentText
                Column(Modifier.weight(1f).fillMaxHeight().clickable(onClickLabel = label) { go(i) }
                    .semantics { selected = on },
                    horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.Center) {
                    Box(Modifier.size(58.dp, 30.dp).clip(RoundedCornerShape(15.dp))
                        .background(if (on) pillInk.copy(alpha = if (Theme.dark) 0.20f else 0.13f) else Color.Transparent),
                        contentAlignment = Alignment.Center) {
                        LineIcon(if (on && i == 1) R.drawable.ln_heart_fill else icon, null, 21, if (on) pillInk else Soft)
                    }
                    Label(label, if (on) pillInk else Soft, 9, Modifier.padding(top = 3.dp), if (on) FontWeight.SemiBold else FontWeight.Medium)
                }
            }
        }
    }
}

/** The same three tabs as [BottomNav], standing on the left of wide, short screens. */
@Composable
fun SideRail(tab: Int, favCount: Int, go: (Int) -> Unit) {
    Row(Modifier.fillMaxHeight().background(Paper).statusBarsPadding().navigationBarsPadding()) {
        Column(Modifier.width(96.dp).fillMaxHeight(), verticalArrangement = Arrangement.Center) {
            listOf(Triple(R.drawable.ln_home, t("Home"), HOME), Triple(R.drawable.ln_radio, t("Stations"), 0), Triple(R.drawable.ln_heart, t("Favourites"), 1),
                Triple(R.drawable.ln_person, t("You"), 2)).forEach { (icon, label, i) ->
                val on = tab == i
                val pillInk = if (Theme.dark) GoldC else AccentText
                Column(Modifier.fillMaxWidth().heightIn(min = 72.dp).clickable(onClickLabel = label) { go(i) }.semantics { selected = on },
                    horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.Center) {
                    Box(Modifier.size(56.dp, 32.dp).clip(RoundedCornerShape(16.dp))
                        .background(if (on) pillInk.copy(alpha = if (Theme.dark) 0.20f else 0.13f) else Color.Transparent),
                        contentAlignment = Alignment.Center) {
                        LineIcon(if (on && i == 1) R.drawable.ln_heart_fill else icon, null, 22, if (on) pillInk else Soft)
                    }
                    Label(label, if (on) pillInk else Soft, 9, Modifier.padding(top = 3.dp),
                        if (on) FontWeight.SemiBold else FontWeight.Medium)
                }
            }
        }
        VerticalDivider(color = Line)
    }
}

/** The big player: cover, song, rating, controls and SHARE · SPOTIFY · SLEEP · CAST. Fills the screen evenly. */
@OptIn(androidx.compose.foundation.ExperimentalFoundationApi::class)
@Composable
fun PlayerContent(now: NowState, c: androidx.media3.session.MediaController?, language: String, cast: CastUi,
                  onCast: () -> Unit, onShare: () -> Unit, onSpotify: (() -> Unit)?, onSleep: () -> Unit,
                  onCloseAll: () -> Unit, collapse: () -> Unit, isFav: Boolean = false, onFav: (() -> Unit)? = null,
                  onDedicate: (() -> Unit)? = null, rating: @Composable () -> Unit) {
    val station = now.md.station?.toString() ?: ""
    val song = now.md.title?.toString() ?: ""
    val hasSong = song.isNotBlank() && song != station
    val artist = (now.md.artist?.toString() ?: "").split(" · ").filter { it != station }.joinToString(" · ")
    BoxWithConstraints(Modifier.fillMaxSize().background(PlayerBg).pointerInput(Unit) { detectTapGestures { } }
        .statusBarsPadding().navigationBarsPadding().displayCutoutPadding()) {
        val h = maxHeight; val fullW = maxWidth
        // Wide (a phone on its side, a car screen): cover or radio on the left, everything else on the right, so nothing
        // needs scrolling (his car screen, Nov 2026: controls were below the fold with empty space at both sides)
        val wide = PlayerLayout.wide(fullW.value, h.value)
        val leftW = if (wide) PlayerLayout.leftWidth(fullW.value, h.value) else fullW.value
        val art = if (wide) minOf(leftW - 24f, h.value - 100f).coerceAtLeast(110f)   // room for the visualiser switch
                  else minOf(260f, maxWidth.value - 80f, h.value * 0.32f).coerceAtLeast(110f)
        // every look gets the same room, so the station, song and buttons stay in exactly the same place
        // whichever look you swipe to, and nothing is pushed off the bottom (he saw both, 26 Nov 2026)
        val slot = if (wide) h.value - 12f else maxOf(h.value * 0.42f, art + 66f)
        val visW = if (wide) leftW - 16f else fullW.value - 48f
        // a tall-enough phone shows the whole player on one screen, no scrolling: the picture takes whatever room the
        // rest leaves (his ask, 19 Dec 2026: the Share · Dedicate row was cut off under the radio). Very short screens still scroll.
        val fit = !wide && h.value >= 560f
        val pctx = androidx.compose.ui.platform.LocalContext.current
        var lookSheet by remember { mutableStateOf(false) }
        if (lookSheet) LookSheet { lookSheet = false }
        // the first few times the player opens: a hint and a gentle nudge of the picture (2.10.2, for older listeners)
        var hint by remember { mutableStateOf(PlayerHint.shouldShow(pctx)) }
        val nudge = remember { androidx.compose.animation.core.Animatable(0f) }
        LaunchedEffect(Unit) {
            if (!hint) return@LaunchedEffect
            PlayerHint.shown(pctx)
            kotlinx.coroutines.delay(900)
            repeat(2) {
                nudge.animateTo(-26f, androidx.compose.animation.core.tween(380))
                nudge.animateTo(10f, androidx.compose.animation.core.tween(300))
                nudge.animateTo(0f, androidx.compose.animation.core.tween(260))
                kotlinx.coroutines.delay(500)
            }
        }
        val headerPart: @Composable () -> Unit = {
                Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                    IconButton(collapse, Modifier.size(48.dp).offset(x = (-12).dp)) { LineIcon(R.drawable.ln_down, "Back to the stations", 24) }
                    Box(Modifier.weight(1f), contentAlignment = Alignment.Center) {
                        // just the language now that the Radio look button shares the line (2.10.2)
                        Label(language.ifBlank { "Now playing" }, Soft, 10) }
                    // the looks, straight from the player (2.10.2: older listeners won't find them in Settings)
                    Row(Modifier.heightIn(min = 44.dp).clip(RoundedCornerShape(22.dp)).border(1.dp, Line, RoundedCornerShape(22.dp))
                        .clickable(onClickLabel = t("Radio look")) { lookSheet = true }.testTag("look-button").padding(horizontal = 12.dp),
                        verticalAlignment = Alignment.CenterVertically) {
                        LineIcon(R.drawable.ln_radio, null, 18, AccentText)
                        Text(t("Radio look"), fontSize = 13.sp, color = AccentText, modifier = Modifier.padding(start = 6.dp))
                    }
                    if (!now.playing && !now.buffering) IconButton(onCloseAll, Modifier.size(48.dp).offset(x = 12.dp)) {
                        LineIcon(R.drawable.ln_close, "Stop and close the player", 20, Soft) }
                    else Spacer(Modifier.size(48.dp))
                }
        }
        val visualPart: @Composable () -> Unit = {
                val era = Eras.byId(Theme.look)
                // swiping the cover (or the radio, away from its knobs) flips through the player looks: Standard and the six radios
                val ctx = androidx.compose.ui.platform.LocalContext.current
                var shown by remember { mutableStateOf<String?>(null) }
                LaunchedEffect(shown) { if (shown != null) { kotlinx.coroutines.delay(1400); shown = null } }
                val flip: (Int) -> Unit = { dir -> Theme.look = Eras.step(Theme.look, dir); Theme.save(ctx); shown = Eras.name(Theme.look) }
                val slide = rememberLookSlide()
                BoxWithConstraints(Modifier.fillMaxWidth().then(if (fit) Modifier.fillMaxHeight() else Modifier), contentAlignment = Alignment.Center) {
                // every look gets the same room, so the station, song and buttons below stay in exactly the same place
                // whichever look you swipe to, and nothing is pushed off the bottom (he saw both, 26 Nov 2026)
                val room = if (fit) maxHeight.value else slot
                val artNow = if (fit) minOf(art, room - 66f).coerceAtLeast(96f) else art
                Column(Modifier.fillMaxWidth().height(room.dp).offset(x = nudge.value.dp).lookSlide(slide), horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.Center) {
                if (era != null) {
                    // a radio from one era: it takes the cover's place (its own needles and meters replace the visualiser)
                    val rw = visW
                    val tone = if (Eras.hasTone(era.id)) 44f else 0f            // room for "Reset knobs" under the radio
                    val rh = minOf(room - 6f - tone, rw * era.h / era.w).coerceAtLeast(96f) + tone
                    Box(Modifier.padding(top = 6.dp).fillMaxWidth().height(rh.dp), contentAlignment = Alignment.Center) {
                        EraRadio(era, now, c, Modifier.fillMaxSize(), onSwipe = flip, slide = slide)
                    }
                } else {
                    Box(Modifier.padding(top = 10.dp).size(artNow.dp).background(ArtBg).themeSwipe(flip, slide), contentAlignment = Alignment.Center) {
                        val bmp = artBitmap(now.md.artworkUri?.toString()?.takeUnless(CarArt::isStationArt))
                        if (bmp != null) Image(bmp.asImageBitmap(), null, Modifier.fillMaxSize(), contentScale = ContentScale.Crop,
                            alpha = if (Theme.viz == "circle") 0.35f else 1f)
                        // the visualiser gets its own space on the cover, so it never runs over the logo or the station's name
                        val band = Theme.viz == "bars" || Theme.viz == "waves"
                        val nameColor = if (Palettes.luma(ArtBg) < 0.5f) Color(0xFFE6DCE2) else Title
                        if (bmp == null) Box(Modifier.fillMaxSize().padding(12.dp).border(1.dp, GoldC.copy(alpha = 0.5f))) {
                            Column(Modifier.fillMaxSize().padding(horizontal = 10.dp, vertical = 10.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                                Spacer(Modifier.weight(1f))
                                // the station's own logo on a white tile (2.10.1, his ask); the Velvet mark only when it has none
                                val logoKey = now.id?.takeIf { "st|" in it }?.substringAfterLast("st|")
                                val ctx = androidx.compose.ui.platform.LocalContext.current
                                val logo by produceState<androidx.compose.ui.graphics.ImageBitmap?>(logoKey?.let { RowLogos.cached(it) }, logoKey) {
                                    value = logoKey?.let { RowLogos.cached(it) }
                                    if (value == null) value = logoKey?.let { RowLogos.load(ctx, it) } }
                                val l = logo
                                if (l != null) Box(Modifier.size((artNow * (if (band) 0.3f else 0.4f)).dp).clip(RoundedCornerShape(14.dp))
                                    .background(Color.White).testTag("player-logo"), contentAlignment = Alignment.Center) {
                                    Image(l, null, Modifier.fillMaxSize().padding(8.dp), contentScale = ContentScale.Fit) }
                                else Icon(painterResource(R.drawable.ic_logo_mark), null, Modifier.size((artNow * (if (band) 0.2f else 0.26f)).dp), tint = GoldC)
                                // the station name on the cover (not with the circle, which draws round the logo; it's shown below anyway)
                                if (Theme.viz != "circle") Label(station, nameColor, 9, Modifier.padding(top = 10.dp, start = 4.dp, end = 4.dp))
                                Spacer(Modifier.weight(1f))
                                if (band) VizView(Theme.viz, now.playing, Modifier.fillMaxWidth().height((artNow * 0.30f).dp).padding(horizontal = 4.dp))
                            }
                            if (Theme.viz == "circle") VizView("circle", now.playing, Modifier.fillMaxSize().padding(4.dp))
                        } else {
                            if (Theme.viz == "circle") VizView("circle", now.playing, Modifier.fillMaxSize().padding(8.dp))
                            else if (band) Box(Modifier.align(Alignment.BottomCenter).fillMaxWidth().height((artNow * 0.34f).dp)
                                .background(ArtBg.copy(alpha = 0.72f))) {   // a soft band over the song's cover picture
                                VizView(Theme.viz, now.playing, Modifier.fillMaxSize().padding(horizontal = 14.dp, vertical = 8.dp))
                            }
                        }
                    }
                    VizSwitcher()   // off: a quiet "Visualiser" switch; on: Bars · Waves · Circle · Off
                }
                }
                ThemeToast(slide.peek ?: shown)   // one name pop-up over both: the coming look while sliding, then the new one
                }
        }
        val infoPart: @Composable () -> Unit = {
                if (hint) Row(Modifier.fillMaxWidth().padding(top = 10.dp).clip(RoundedCornerShape(16.dp)).background(Title.copy(alpha = 0.92f))
                    .testTag("player-hint").padding(start = 14.dp, top = 8.dp, bottom = 8.dp, end = 4.dp), verticalAlignment = Alignment.CenterVertically) {
                    Text(t(PlayerHint.text(Theme.look)), fontSize = 14.sp, lineHeight = 19.sp, color = PlayerBg, modifier = Modifier.weight(1f))
                    Text(t("Got it"), fontSize = 15.sp, color = GoldC, modifier = Modifier.heightIn(min = 44.dp)
                        .clickable { hint = false; PlayerHint.gotIt(pctx) }.padding(horizontal = 12.dp, vertical = 12.dp))
                }
                Column(Modifier.fillMaxWidth().padding(top = if (wide) 0.dp else if (fit) 8.dp else 16.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                    // the ♡ sits right by the station's name, within thumb reach (agreed 26 Nov)
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Label(if (hasSong) "On $station" else station, AccentText, 10, Modifier.weight(1f, fill = false))
                        if (onFav != null) IconButton(onFav, Modifier.size(44.dp)) {
                            LineIcon(if (isFav) R.drawable.ln_heart_fill else R.drawable.ln_heart,
                                if (isFav) "Remove $station from favourites" else "Add $station to favourites", 22, if (isFav) AccentText else Soft) }
                    }
                    val big = if (hasSong) song else station
                    // one line that glides sideways when it's too long to fit (his ask, 19 Dec 2026), instead of two lines and "…"
                    Text(big, fontSize = 24.sp, lineHeight = 30.sp, fontWeight = FontWeight.Light, letterSpacing = 0.5.sp, color = Title,
                        textAlign = TextAlign.Center, maxLines = 1, softWrap = false,
                        modifier = Modifier.padding(top = if (wide) 2.dp else 6.dp).fillMaxWidth()
                            .basicMarquee(iterations = Int.MAX_VALUE, initialDelayMillis = 1500, repeatDelayMillis = 2000, velocity = 34.dp)
                            .testTag("player-title"))
                    val second = now.error ?: if (now.buffering) "Connecting…" else if (hasSong) artist else if (cast.connected) "Playing on your TV / speaker" else "Live radio"
                    if (second.isNotBlank()) Text(second, fontSize = 15.sp, fontWeight = FontWeight.Light, color = Soft, textAlign = TextAlign.Center,
                        maxLines = 1, softWrap = false, modifier = Modifier.padding(top = 2.dp).fillMaxWidth()
                            .basicMarquee(iterations = Int.MAX_VALUE, initialDelayMillis = 2500, repeatDelayMillis = 2000, velocity = 30.dp))
                    // side by side: the stars and Comments share one line when the player is laid out wide
                    if (wide) Row(verticalAlignment = Alignment.CenterVertically) { rating() } else rating()
                    // 2.13 (a listener's ask): back to the station before this one with one tap, and home-screen pinning
                    val nowKey = now.id?.removePrefix("st|")
                    val other = remember(nowKey) { QuickSwitch.other(Recent.all(pctx), nowKey) }
                    val pinOk = remember { Shortcuts.canPin(pctx) }
                    if (other != null || (pinOk && nowKey != null)) Row(Modifier.padding(top = if (wide) 2.dp else 6.dp),
                        horizontalArrangement = Arrangement.spacedBy(10.dp), verticalAlignment = Alignment.CenterVertically) {
                        if (other != null) Row(Modifier.heightIn(min = 44.dp).clip(RoundedCornerShape(22.dp)).border(1.dp, Line, RoundedCornerShape(22.dp))
                            .clickable(onClickLabel = t("Back to") + " " + other.station.name) {
                                c?.let { ctl -> ctl.setMediaItems(listOf(other.station.toItem(other.lang)), 0, 0); ctl.prepare(); ctl.play() } }
                            .testTag("quick-switch").padding(horizontal = 14.dp), verticalAlignment = Alignment.CenterVertically) {
                            Text("⇄", fontSize = 16.sp, color = AccentText)
                            Text(t("Back to") + " " + other.station.name, fontSize = 13.sp, color = AccentText, maxLines = 1,
                                overflow = androidx.compose.ui.text.style.TextOverflow.Ellipsis,
                                modifier = Modifier.padding(start = 6.dp).widthIn(max = 170.dp))
                        }
                        if (pinOk && nowKey != null) {
                            val here = remember(nowKey) { Recent.all(pctx).firstOrNull { it.station.key == nowKey } }
                            // with words when it has the line to itself; just the icon beside "Back to …" so both fit on a 360 dp phone
                            if (here != null) Row(Modifier.heightIn(min = 44.dp).widthIn(min = 44.dp).clip(RoundedCornerShape(22.dp))
                                .border(1.dp, Line, RoundedCornerShape(22.dp))
                                .clickable(onClickLabel = t("Add to home screen")) {
                                    if (!Shortcuts.pin(pctx, here.station, here.lang))
                                        android.widget.Toast.makeText(pctx, t("Your home screen doesn't allow this"), android.widget.Toast.LENGTH_SHORT).show() }
                                .testTag("pin-home").padding(horizontal = if (other == null) 14.dp else 12.dp),
                                verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.Center) {
                                Icon(Icons.Outlined.Home, if (other == null) null else t("Add to home screen"), Modifier.size(18.dp), tint = AccentText)
                                if (other == null) Text(t("Add to home screen"), fontSize = 13.sp, color = AccentText, modifier = Modifier.padding(start = 6.dp))
                            }
                        }
                    }
                }
        }
        val controlsPart: @Composable () -> Unit = {
                Row(Modifier.padding(top = if (wide) 2.dp else 6.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(if (wide) 32.dp else 40.dp)) {
                    // with words under them, so the station buttons are found (2.10.2, for older listeners)
                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        IconButton({ c?.prevStation() }, Modifier.size(56.dp)) { LineIcon(R.drawable.ln_prev, "Previous station", 26) }
                        Text(t("Previous station").replaceFirst(" ", "\n"), fontSize = 11.sp, lineHeight = 13.sp, color = Soft, textAlign = TextAlign.Center, modifier = Modifier.width(72.dp))
                    }
                    val ring = if (Theme.dark) GoldC else Title
                    Box(Modifier.size(if (wide) 64.dp else 80.dp).clip(CircleShape).border(1.dp, ring, CircleShape)
                        .clickable(onClickLabel = if (now.playing) "Pause" else "Play") { c?.let { if (it.isPlaying) it.pause() else { it.prepare(); it.play() } } },
                        contentAlignment = Alignment.Center) {
                        LineIcon(if (now.playing) R.drawable.ln_pause else R.drawable.ln_play, if (now.playing) "Pause" else "Play", 26, ring)
                    }
                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        IconButton({ c?.nextStation() }, Modifier.size(56.dp)) { LineIcon(R.drawable.ln_next, "Next station", 26) }
                        Text(t("Next station").replaceFirst(" ", "\n"), fontSize = 11.sp, lineHeight = 13.sp, color = Soft, textAlign = TextAlign.Center, modifier = Modifier.width(72.dp))
                    }
                }
        }
        val cellsPart: @Composable () -> Unit = {
                Row(Modifier.fillMaxWidth().padding(top = if (wide) 8.dp else 14.dp).drawBehind {
                    drawLine(Line, Offset(0f, 0f), Offset(size.width, 0f), 1.dp.toPx())
                    drawLine(Line, Offset(0f, size.height), Offset(size.width, size.height), 1.dp.toPx()) }.height(if (wide) 54.dp else 66.dp)) {
                    @Composable fun Cell(label: String, enabled: Boolean, first: Boolean, onClick: () -> Unit, icon: Int, tint: Color = Title) =
                        Column(Modifier.weight(1f).fillMaxHeight().drawBehind { if (!first) drawLine(Line, Offset(0f, 0f), Offset(0f, size.height), 1.dp.toPx()) }
                            .clickable(enabled = enabled, onClickLabel = label, onClick = onClick).alpha(if (enabled) 1f else 0.35f),
                            horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.Center) {
                            LineIcon(icon, null, 20, tint)
                            Label(label, Title, if (onDedicate != null && cast.available) 8 else 9, Modifier.padding(top = 7.dp))
                        }
                    Cell("Share", true, true, onShare, R.drawable.ln_share)
                    if (onDedicate != null) Cell(t("Dedicate"), true, false, onDedicate, R.drawable.ln_gift)
                    Cell("Spotify", onSpotify != null, false, { onSpotify?.invoke() }, R.drawable.ln_spotify)
                    val sleepOn = SleepTimer.at > 0
                    Cell(if (sleepOn) sleepLeft() else "Sleep", true, false, onSleep, R.drawable.ln_sleep, if (sleepOn) GoldC else Title)
                    if (cast.available) Cell(if (cast.connected) "Casting" else "Cast", true, false, onCast, R.drawable.ln_cast, if (cast.connected) GoldC else Title)
                }
        }
        if (wide) Row(Modifier.fillMaxSize().padding(start = Pad, end = Pad).testTag("player-wide"), verticalAlignment = Alignment.CenterVertically) {
            Box(Modifier.width(leftW.dp).fillMaxHeight(), contentAlignment = Alignment.Center) { visualPart() }
            Spacer(Modifier.width(16.dp))
            // still scrolls on a very short screen rather than cut anything off, but is laid out to fit without it
            Column(Modifier.weight(1f).fillMaxHeight().verticalScroll(rememberScrollState()).padding(top = 2.dp, bottom = 6.dp),
                verticalArrangement = Arrangement.SpaceEvenly, horizontalAlignment = Alignment.CenterHorizontally) {
                headerPart(); infoPart(); controlsPart(); cellsPart()
            }
        } else if (fit) Column(Modifier.fillMaxSize().padding(start = Pad, end = Pad, top = 4.dp, bottom = 10.dp).testTag("player-fit"),
            horizontalAlignment = Alignment.CenterHorizontally) {
            headerPart()
            Box(Modifier.fillMaxWidth().weight(1f), contentAlignment = Alignment.Center) { visualPart() }
            infoPart(); controlsPart(); cellsPart()
        } else Column(Modifier.fillMaxWidth().verticalScroll(rememberScrollState()).heightIn(min = h)
            .padding(start = Pad, end = Pad, top = 6.dp, bottom = 18.dp),
            verticalArrangement = Arrangement.SpaceBetween, horizontalAlignment = Alignment.CenterHorizontally) {
            headerPart(); visualPart(); infoPart(); controlsPart(); cellsPart()
        }
    }
}

/** When the big player goes side by side (landscape phones, car screens), and how wide its picture side is. */
object PlayerLayout {
    fun wide(w: Float, h: Float) = w > h * 1.2f
    fun leftWidth(w: Float, h: Float) = minOf(w * 0.46f, h + 40f).coerceAtLeast(160f)
}

/** Search every station in every language. Recent searches and quick ideas before you type. */
@OptIn(ExperimentalLayoutApi::class)
@Composable
fun SearchContent(all: List<Station>?, currentLang: String, langOf: (Station) -> String, favKeys: Set<String>, nowId: String?, playing: Boolean,
                  onPlay: (List<Station>, Station, String) -> Unit, onFav: (Station) -> Unit, onPicks: () -> Unit, onSurprise: () -> Unit,
                  onVoice: (() -> Unit)?, voiceText: String?, close: () -> Unit) {
    val ctx = LocalContext.current
    val prefs = remember { ctx.getSharedPreferences("app", Context.MODE_PRIVATE) }
    var recent by remember { mutableStateOf(prefs.getString("searches", "")!!.split('\n').filter { it.isNotBlank() }) }
    fun saveRecent(l: List<String>) { recent = l; prefs.edit().putString("searches", l.joinToString("\n")).apply() }
    var q by remember { mutableStateOf("") }
    var cat by remember { mutableStateOf<Pair<String, String>?>(null) }     // quick idea: (category, label)
    LaunchedEffect(voiceText) { if (!voiceText.isNullOrBlank()) { q = voiceText; cat = null } }
    val results = remember(q, cat, all) {
        val l = all ?: emptyList()
        when {
            cat != null -> l.filter { (it.category == cat!!.first || (cat!!.first == "news" && it.col.contains("news"))) && !it.offline }
            q.isBlank() -> emptyList()
            else -> l.filter { it.name.contains(q.trim(), true) }.sortedWith(compareBy({ it.offline }, { !it.name.startsWith(q.trim(), true) }, { it.name.lowercase() }))
        }.take(150)
    }
    Column(Modifier.fillMaxSize().background(Paper).pointerInput(Unit) { detectTapGestures { } }
        .statusBarsPadding().navigationBarsPadding().displayCutoutPadding().imePadding()) {
        Row(Modifier.padding(start = 10.dp, end = 20.dp, top = 12.dp), verticalAlignment = Alignment.CenterVertically) {
            IconButton(close, Modifier.size(52.dp)) { LineIcon(R.drawable.ln_back, "Back", 24) }
            Label(t("Search"), Title, 13, weight = FontWeight.Medium)
        }
        Row(Modifier.padding(start = Pad, end = Pad, top = 8.dp).fillMaxWidth().height(52.dp)
            .drawBehind { drawLine(Title, Offset(0f, size.height - 0.5.dp.toPx()), Offset(size.width, size.height - 0.5.dp.toPx()), 1.dp.toPx()) }
            .padding(start = 2.dp, end = 0.dp), verticalAlignment = Alignment.CenterVertically) {
            LineIcon(R.drawable.ln_search, null, 20)
            Spacer(Modifier.width(12.dp))
            val focus = remember { androidx.compose.ui.focus.FocusRequester() }
            LaunchedEffect(Unit) { try { focus.requestFocus() } catch (e: Exception) { } }
            Box(Modifier.weight(1f)) {
                if (q.isEmpty()) Text(cat?.second ?: "Station name", fontSize = 17.sp, fontWeight = FontWeight.Light, color = Soft)
                BasicTextField(q, { q = it; cat = null }, Modifier.fillMaxWidth().focusRequester(focus), singleLine = true,
                    textStyle = TextStyle(fontSize = 17.sp, color = Title, fontFamily = Poppins), cursorBrush = SolidColor(AccentText))
            }
            if (q.isNotEmpty() || cat != null) IconButton({ q = ""; cat = null }, Modifier.size(52.dp)) {
                LineIcon(R.drawable.ln_close, "Clear search", 18) }
            else if (onVoice != null) IconButton(onVoice, Modifier.size(52.dp)) {
                Icon(Icons.Outlined.Mic, "Search by voice", Modifier.size(22.dp), tint = AccentText) }
        }
        val searching = q.isNotBlank() || cat != null
        androidx.compose.foundation.lazy.LazyColumn(Modifier.fillMaxSize(), contentPadding = PaddingValues(bottom = 24.dp)) {
            item {
                Text(when {
                    all == null -> "Loading every station…"
                    searching -> "${results.size} station${if (results.size == 1) "" else "s"} found"
                    else -> "Search all ${"%,d".format(all.size)} stations, any language."
                }, Modifier.padding(start = Pad, end = Pad, top = 12.dp), fontSize = 13.sp, color = Soft)
            }
            if (!searching) {
                if (recent.isNotEmpty()) {
                    item { Label(t("Recent searches"), AccentText, 10, Modifier.padding(start = Pad, top = 26.dp, bottom = 4.dp)) }
                    items(recent, key = { "r|$it" }) { r ->
                        Row(Modifier.fillMaxWidth().heightIn(min = 52.dp).clickable { q = r }.padding(start = Pad, end = 8.dp),
                            verticalAlignment = Alignment.CenterVertically) {
                            Icon(Icons.Filled.History, null, Modifier.size(22.dp), tint = Soft); Spacer(Modifier.width(14.dp))
                            Text(r, Modifier.weight(1f), fontSize = 16.5.sp, color = Title, maxLines = 1)
                            IconButton({ saveRecent(recent - r) }, Modifier.size(48.dp)) { Icon(Icons.Filled.Close, "Remove $r from recent searches", Modifier.size(18.dp), tint = Soft) }
                        }
                        HorizontalDivider(Modifier.padding(horizontal = Pad), color = Line)
                    }
                }
                item {
                    Label(t("Try"), AccentText, 10, Modifier.padding(start = Pad, top = 26.dp, bottom = 12.dp))
                    FlowRow(Modifier.padding(horizontal = Pad), horizontalArrangement = Arrangement.spacedBy(10.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        @Composable fun Chip(label: String, gold: Boolean = false, onClick: () -> Unit) =
                            Surface(shape = RoundedCornerShape(0.dp), color = Color.Transparent, border = BorderStroke(1.dp, if (gold) GoldC else Line),
                                modifier = Modifier.heightIn(min = 44.dp).clickable(onClick = onClick)) {
                                Row(Modifier.padding(horizontal = 18.dp, vertical = 12.dp), verticalAlignment = Alignment.CenterVertically) {
                                    if (gold) { Icon(Icons.Filled.Star, null, Modifier.size(15.dp), tint = GoldC); Spacer(Modifier.width(6.dp)) }
                                    Label(label, Title, 10)
                                }
                            }
                        Chip("Velvet Selection", gold = true, onClick = onPicks)
                        Chip("Akashvani") { cat = "air" to "Akashvani stations" }
                        Chip("Devotional") { cat = "devotional" to "Devotional stations" }
                        Chip("News") { cat = "news" to "News stations" }
                        Chip("Surprise me", onClick = onSurprise)
                    }
                }
            } else {
                val here = results.filter { langOf(it) == currentLang && currentLang.isNotBlank() }
                val other = results - here.toSet()
                fun pick(s: Station) { if (q.isNotBlank()) saveRecent((listOf(q.trim()) + recent.filter { !it.equals(q.trim(), true) }).take(5)); onPlay(results, s, q) }
                if (here.isNotEmpty()) {
                    item { Label(currentLang, AccentText, 10, Modifier.padding(start = Pad, top = 20.dp)) }
                    items(here, key = { "h|" + it.key }) { s ->
                        StationRow(s, catLabel(s.category), s.key in favKeys, "st|${s.key}" == nowId, playing,
                            onPlay = { pick(s) }, onFav = { onFav(s) }, highlight = q.trim())
                    }
                }
                if (other.isNotEmpty()) {
                    item { Label(if (here.isEmpty()) "Results" else "Other languages", AccentText, 10, Modifier.padding(start = Pad, top = 20.dp)) }
                    items(other, key = { "o|" + it.key }) { s ->
                        StationRow(s, langOf(s), s.key in favKeys, "st|${s.key}" == nowId, playing,
                            onPlay = { pick(s) }, onFav = { onFav(s) }, highlight = q.trim())
                    }
                }
                if (all != null && results.isEmpty()) item {
                    Text(t("No station by that name. Try part of the name, like \"Mango\" or \"AIR\"."), Modifier.padding(Pad), fontSize = 15.sp, color = Soft)
                }
            }
        }
    }
}

/**
 * The player look follows the finger while swiping (smooth and fluid, his ask Nov 2026): it slides and fades a little
 * with the drag; let go past the threshold (or flick) and the next look glides in from that side with a soft spring;
 * a short swipe springs back. [x] is the slide in pixels, [peek] the name of the look that's coming.
 */
class LookSlide(val scope: kotlinx.coroutines.CoroutineScope) {
    val x = androidx.compose.animation.core.Animatable(0f)
    var width = 1f
    var peek by mutableStateOf<String?>(null)
    /** How far along the slide is, 0…1 (for the fade and the slight shrink). */
    val frac get() = (kotlin.math.abs(x.value) / width).coerceIn(0f, 1f)
    fun drag(d: Float, next: (Int) -> String?) = scope.launch {
        x.snapTo(x.value + d * (if (kotlin.math.abs(x.value) > width * 0.5f) 0.4f else 0.85f))   // a little resistance further out
        peek = if (kotlin.math.abs(x.value) > width * 0.12f) next(if (x.value < 0) +1 else -1) else null
    }
    /** Let go: [dir] is the look change (0 = none). The new look enters from the side the finger went towards. */
    fun release(dir: Int) = scope.launch {
        peek = null
        if (dir != 0) x.snapTo(dir * width * 0.42f)
        x.animateTo(0f, androidx.compose.animation.core.spring(dampingRatio = 0.86f, stiffness = 380f))
    }
}

@Composable
fun rememberLookSlide(): LookSlide { val sc = rememberCoroutineScope(); return remember { LookSlide(sc) } }

/** The slide on whatever shows the look (the cover or a radio). */
fun Modifier.lookSlide(s: LookSlide?): Modifier = if (s == null) this else this
    .onSizeChanged { s.width = it.width.toFloat().coerceAtLeast(1f) }
    .graphicsLayer {
        translationX = s.x.value
        val f = s.frac
        alpha = 1f - 0.65f * f
        scaleX = 1f - 0.05f * f; scaleY = 1f - 0.05f * f
    }

/** Sideways swipe of at least 64 dp (or a flick): left = next player look, right = previous. TalkBack gets the same as actions. */
fun Modifier.themeSwipe(flip: (Int) -> Unit, slide: LookSlide? = null): Modifier = this
    .pointerInput(slide) {
        var drag = 0f
        val th = 64.dp.toPx()
        val flick = 900.dp.toPx()                     // px per second
        val vt = androidx.compose.ui.input.pointer.util.VelocityTracker()
        detectHorizontalDragGestures(onDragStart = { drag = 0f; vt.resetTracking() },
            onDragEnd = {
                val v = vt.calculateVelocity().x
                val dir = when { drag < -th || (v < -flick && drag < 0) -> +1; drag > th || (v > flick && drag > 0) -> -1; else -> 0 }
                if (dir != 0) flip(dir)
                slide?.release(dir); drag = 0f
            },
            onDragCancel = { drag = 0f; slide?.release(0) }) { ch, d ->
            ch.consume(); drag += d
            vt.addPosition(ch.uptimeMillis, ch.position)
            slide?.drag(d) { Eras.name(Eras.step(Theme.look, it)) }
        }
    }
    .semantics { customActions = listOf(CustomAccessibilityAction("Next radio look") { flip(+1); true },
        CustomAccessibilityAction("Previous radio look") { flip(-1); true }) }

/** The new look's name, shown for a moment over the cover. */
@Composable
fun BoxScope.ThemeToast(t: String?) {
    androidx.compose.animation.AnimatedVisibility(t != null, Modifier.align(Alignment.Center),
        enter = androidx.compose.animation.fadeIn(), exit = androidx.compose.animation.fadeOut()) {
        val d = t ?: return@AnimatedVisibility
        Box(Modifier.background(Color(0xE6140D12)).padding(horizontal = 20.dp, vertical = 12.dp)) {
            Text(d, color = Color(0xFFF3E6C8), fontSize = 17.sp)
        }
    }
}
