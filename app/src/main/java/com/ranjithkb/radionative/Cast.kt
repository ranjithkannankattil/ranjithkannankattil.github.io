package com.ranjithkb.radionative

import android.content.Context
import android.view.ContextThemeWrapper
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.platform.LocalContext
import androidx.media3.common.MediaItem
import androidx.media3.common.MimeTypes
import androidx.mediarouter.app.MediaRouteChooserDialog
import androidx.mediarouter.app.MediaRouteControllerDialog
import com.google.android.gms.cast.CastMediaControlIntent
import com.google.android.gms.cast.framework.CastContext
import com.google.android.gms.cast.framework.CastOptions
import com.google.android.gms.cast.framework.CastState
import com.google.android.gms.cast.framework.CastStateListener
import com.google.android.gms.cast.framework.OptionsProvider
import com.google.android.gms.cast.framework.SessionProvider

/** Cast uses Google's standard receiver: it plays the station's stream address directly. */
class VelvetCastOptions : OptionsProvider {
    override fun getCastOptions(context: Context): CastOptions = CastOptions.Builder()
        .setReceiverApplicationId(CastMediaControlIntent.DEFAULT_MEDIA_RECEIVER_APPLICATION_ID)
        .setStopReceiverApplicationWhenEndingSession(true)
        .build()
    override fun getAdditionalSessionProviders(context: Context): List<SessionProvider>? = null
}

object Cast {
    /** null on phones without Google Play services (then there's no Cast button). */
    fun context(ctx: Context): CastContext? = try {
        @Suppress("DEPRECATION") CastContext.getSharedInstance(ctx.applicationContext)
    } catch (e: Throwable) { null }

    /** Opens the list of TVs and speakers (or, while casting, the cast controls with "Stop casting"). */
    fun open(ctx: Context, dark: Boolean) {
        val cc = context(ctx) ?: return
        val themed = ContextThemeWrapper(ctx, if (dark) androidx.appcompat.R.style.Theme_AppCompat_NoActionBar
            else androidx.appcompat.R.style.Theme_AppCompat_Light_NoActionBar)
        try {
            if (cc.castState == CastState.CONNECTED) MediaRouteControllerDialog(themed).show()
            else MediaRouteChooserDialog(themed).apply { routeSelector = cc.mergedSelector ?: return; show() }
        } catch (e: Throwable) {
            android.widget.Toast.makeText(ctx, "Cast isn't available on this phone", android.widget.Toast.LENGTH_SHORT).show()
        }
    }

    /** Back from a TV / speaker: rebuild a station for the phone's player from what the phone knows ([lookup] by id),
     *  because the speaker's copy has lost its stream address (the 2.9.0 crash, 28 Nov 2026). null if it can't. */
    fun forPhone(item: MediaItem, lookup: (String) -> MediaItem?): MediaItem? {
        val k = lookup(item.mediaId)
        val uri = item.localConfiguration?.uri ?: item.requestMetadata.mediaUri ?: k?.requestMetadata?.mediaUri
            ?: k?.localConfiguration?.uri
            ?: item.mediaMetadata.extras?.getStringArrayList("streams")?.firstOrNull()?.let(android.net.Uri::parse)
            ?: return null
        return (k ?: item).buildUpon().setUri(uri).setMimeType(null).build()
    }

    /** The cast receiver needs to be told what kind of stream it is. */
    fun forCast(item: MediaItem): MediaItem {
        val uri = item.localConfiguration?.uri ?: item.requestMetadata.mediaUri ?: return item
        val type = when {
            uri.toString().contains(".m3u8", true) -> MimeTypes.APPLICATION_M3U8
            uri.toString().contains("aac", true) -> MimeTypes.AUDIO_AAC
            else -> MimeTypes.AUDIO_MPEG
        }
        return item.buildUpon().setUri(uri).setMimeType(type).setMediaMetadata(speakerArt(item.mediaId, item.mediaMetadata)).build()
    }

    /** The Velvet logo on the website: what a speaker shows for a station without its own logo. */
    const val VELVET_ART = "https://ranjithkb.com/assets/icons/radio-velvet-512.png"

    /**
     * A Chromecast / Nest speaker fetches the picture itself from the internet, so a picture inside the phone
     * (content://…carart/…, the Android Auto picture) never showed there (his report, 3 Dec 2026: no album art while
     * casting). It gets a public link instead: the song's cover if it already has one, else the station's logo, else
     * the Velvet logo.
     */
    internal fun speakerArt(mediaId: String, md: androidx.media3.common.MediaMetadata): androidx.media3.common.MediaMetadata {
        val art = md.artworkUri?.toString()
        if (art != null && art.startsWith("https://")) return md
        val logo = CarArt.cachedLogoUrl(mediaId.removePrefix("st|"))?.takeIf { it.startsWith("https://") }
        return md.buildUpon().setArtworkUri(android.net.Uri.parse(logo ?: VELVET_ART)).setArtworkData(null, null).build()
    }
}

/** Cast state for the UI: has Cast at all, and is it casting now. */
class CastUi(val available: Boolean, val connected: Boolean)

@Composable
fun rememberCast(): CastUi {
    val ctx = LocalContext.current
    val cc = remember { Cast.context(ctx) }
    var state by remember { mutableStateOf(cc?.castState ?: CastState.NO_DEVICES_AVAILABLE) }
    DisposableEffect(cc) {
        val l = CastStateListener { state = it }
        cc?.addCastStateListener(l)
        onDispose { cc?.removeCastStateListener(l) }
    }
    return CastUi(cc != null, state == CastState.CONNECTED || state == CastState.CONNECTING)
}
