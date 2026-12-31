package com.ranjithkb.radionative

import android.content.Intent
import android.net.Uri
import android.os.Bundle
import androidx.media3.common.AudioAttributes
import androidx.media3.common.C
import androidx.media3.common.MediaItem
import androidx.media3.common.MediaMetadata
import androidx.media3.common.Metadata
import androidx.media3.common.PlaybackException
import androidx.media3.common.ForwardingPlayer
import androidx.media3.common.Player
import androidx.media3.cast.CastPlayer
import androidx.media3.cast.SessionAvailabilityListener
import androidx.media3.session.SessionCommand
import androidx.media3.session.SessionResult
import androidx.media3.exoplayer.ExoPlayer
import androidx.media3.extractor.metadata.icy.IcyInfo
import androidx.media3.session.LibraryResult
import androidx.media3.session.MediaLibraryService
import androidx.media3.session.MediaLibraryService.LibraryParams
import androidx.media3.session.MediaLibraryService.MediaLibrarySession
import androidx.media3.session.MediaSession
import com.google.common.collect.ImmutableList
import com.google.common.util.concurrent.Futures
import com.google.common.util.concurrent.ListenableFuture
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.cancel
import kotlinx.coroutines.guava.future
import kotlinx.coroutines.launch
import kotlinx.coroutines.async

/** Station <-> player item. The stream list rides along in the metadata extras. */
fun Station.toItem(language: String): MediaItem {
    // Data saver: the lightest link first (the others stay as backups, lightest next)
    val streams = if (DataSaver.isOn && br.isNotEmpty()) DataSaver.order(streams, br) else streams
    val ex = Bundle().apply { putStringArrayList("streams", ArrayList(streams)); putInt("try", 0); putString("station", name); putString("lang", language) }
    return MediaItem.Builder()
        .setMediaId("st|$key")
        .setUri(streams[0])
        .setRequestMetadata(MediaItem.RequestMetadata.Builder().setMediaUri(Uri.parse(streams[0])).build())
        .setMediaMetadata(MediaMetadata.Builder().setTitle(name).setArtist(language).setStation(name)
            .setIsPlayable(true).setIsBrowsable(false).setMediaType(MediaMetadata.MEDIA_TYPE_RADIO_STATION)
            .setArtworkUri(CarArt.uriFor(key, name))      // the Android Auto picture: logo in a Velvet frame, or a badge
            .setExtras(ex).build())
        .build()
}

/**
 * A station remembered in an alarm or in the last-played list; null when it has no streams or has since been taken off
 * Radio Velvet (2.11: an old alarm kept ringing a removed station). Keeps the bitrates, so Data saver works. Pure.
 */
internal fun rememberedStation(o: org.json.JSONObject): Station? = runCatching {
    val key = o.getString("id").removePrefix("st|")
    val col = if (o.has("col")) o.getString("col") else key.substringBefore(':')
    val s = Station.fromJson(org.json.JSONObject(o.toString()).put("id", if (o.has("col")) key else key.substringAfter(':')), col)
    s.takeIf { it.streams.isNotEmpty() && !Removed.isRemoved(it.key) && it.streams.none { u -> Removed.isRemoved(null, u) } }
}.getOrNull()

/** The last-played list without removed stations, and where to start: the same station, or the nearest one left. Pure. */
internal fun rememberedQueue(arr: org.json.JSONArray, at: Int): Pair<List<Pair<Station, String>>, Int> {
    val all = (0 until arr.length()).map { i -> arr.getJSONObject(i).let { o -> rememberedStation(o)?.to(o.optString("lang")) } }
    val left = all.filterNotNull()
    return left to all.take(at.coerceAtLeast(0)).count { it != null }.coerceIn(0, (left.size - 1).coerceAtLeast(0))
}

/**
 * Plays in the background as a media app: notification, lock screen, headphones, Bluetooth,
 * Android Auto. Phone calls: Android's audio focus pauses for the call and resumes after it.
 */
class PlaybackService : MediaLibraryService() {
    private lateinit var player: ExoPlayer
    private lateinit var session: MediaLibrarySession
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.Main)
    private val known = HashMap<String, MediaItem>()   // items shown to Android Auto, by id
    private val siblings = HashMap<String, List<String>>()   // station id -> ids of the list it was picked from
    private var castPlayer: CastPlayer? = null
    private lateinit var local: Player

    /**
     * Cars, Bluetooth buttons and Android Auto send "next" / "previous". For music, "previous" after 3 seconds
     * restarts the song; for live radio that only reconnects the same station. Here they always change station,
     * and wrap round at the ends of the list.
     */
    private class StationSkipper(p: Player, private val onPause: () -> Unit = {}, private val onPlay: () -> Unit = {}) : ForwardingPlayer(p) {
        // Every pause the listener asks for (phone, lock screen, car, Bluetooth, Android Auto) lands here, even when the
        // radio was already stopped by something else: it must cancel any plan to start the sound again later.
        override fun pause() { onPause(); super.pause() }
        override fun setPlayWhenReady(playWhenReady: Boolean) { if (playWhenReady) onPlay() else onPause(); super.setPlayWhenReady(playWhenReady) }
        override fun play() { onPlay(); super.play() }
        private val skips = listOf(Player.COMMAND_SEEK_TO_NEXT, Player.COMMAND_SEEK_TO_PREVIOUS,
            Player.COMMAND_SEEK_TO_NEXT_MEDIA_ITEM, Player.COMMAND_SEEK_TO_PREVIOUS_MEDIA_ITEM)
        override fun getAvailableCommands(): Player.Commands = super.getAvailableCommands().let { c ->
            if (mediaItemCount > 1) c.buildUpon().addAll(*skips.toIntArray()).build() else c }
        override fun isCommandAvailable(command: Int) =
            (mediaItemCount > 1 && command in skips) || super.isCommandAvailable(command)
        override fun hasNextMediaItem() = mediaItemCount > 1
        override fun hasPreviousMediaItem() = mediaItemCount > 1
        private fun go(d: Int) {
            val n = mediaItemCount; if (n < 2) return
            seekToDefaultPosition(((currentMediaItemIndex + d) % n + n) % n)
        }
        override fun seekToNext() = go(1)
        override fun seekToNextMediaItem() = go(1)
        override fun seekToPrevious() = go(-1)
        override fun seekToPreviousMediaItem() = go(-1)
    }

    /** How long to wait between reconnect attempts, and when to stop. Pure, so it can be tested. */
    object Reconnect {
        const val LIMIT_MS = 15 * 60_000L
        private val WAITS = longArrayOf(1_500, 3_000, 5_000, 8_000, 12_000, 20_000, 30_000)
        fun delayMs(n: Int): Long = WAITS[n.coerceIn(0, WAITS.size - 1)]
    }
    companion object {
        // Android Auto's own keys for how a folder's stations are shown (list or grid of tiles)
        const val CONTENT_STYLE_PLAYABLE = "android.media.browse.CONTENT_STYLE_PLAYABLE_HINT"; const val STYLE_LIST = 1; const val STYLE_GRID = 2
        const val STUCK_MS = 25_000L; const val COVER_WAIT_MS = 1_500L; const val CLOSE = "velvet.close"; const val ALARM = "velvet.alarm"; const val ALARM_STOP = "velvet.alarm.stop"; const val ALARM_START = "velvet.alarm.start"; const val RESUME = "velvet.resume"
        /** Sound outputs that mean "the car or a Bluetooth device": when one goes away, the radio pauses. */
        val CAR_OUTPUTS = setOf(android.media.AudioDeviceInfo.TYPE_BLUETOOTH_A2DP, android.media.AudioDeviceInfo.TYPE_BLE_HEADSET,
            android.media.AudioDeviceInfo.TYPE_BLE_SPEAKER, android.media.AudioDeviceInfo.TYPE_USB_DEVICE,
            android.media.AudioDeviceInfo.TYPE_USB_ACCESSORY, android.media.AudioDeviceInfo.TYPE_BUS,
            android.media.AudioDeviceInfo.TYPE_HEARING_AID) }
    private lateinit var eq: EqEngine
    private lateinit var resumer: ResumeWatcher
    private var tone: android.media.Ringtone? = null
    private var alarmUntil = 0L
    private val prefListener = android.content.SharedPreferences.OnSharedPreferenceChangeListener { _, k ->
        if (k != null && k.startsWith("eq")) eq.apply()
        if (k == "theme" || k == "mode") VelvetWidget.refresh(this)
        // list ↔ tiles: tell the car to redraw its folders (it keeps them otherwise)
        if (k == "favTiles" && ::session.isInitialized) session.notifyChildrenChanged("root", 100, null)
    }

    /**
     * An alarm starts the player directly (not through a controller): it becomes a foreground service at once,
     * showing the alarm notification, so Android gives it the sound and doesn't freeze it (Android 15+).
     */
    override fun onStartCommand(intent: android.content.Intent?, flags: Int, startId: Int): Int {
        if (intent?.action == ALARM_START) {
            val args = intent.extras ?: Bundle()
            val setup = Alarm.byId(this, args.getInt("id", 1))
            val n = setup?.let { Alarm.ringingNotification(this, it, tone = false) }
            if (n != null) try {
                if (android.os.Build.VERSION.SDK_INT >= 29)
                    startForeground(Alarm.NOTE_ID, n, android.content.pm.ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK)
                else startForeground(Alarm.NOTE_ID, n)
                alarmForeground = true
            } catch (e: Exception) { AlarmLog.note(this, "couldn't become a foreground service: $e") }
            ring(args)
            return START_NOT_STICKY
        }
        return super.onStartCommand(intent, flags, startId)
    }
    private var alarmForeground = false
    /** Keeps the phone awake while an alarm rings (it may still be connecting or trying backups with the screen off). */
    private var ringLock: android.os.PowerManager.WakeLock? = null

    // His 9:13 test (21 Nov 2026): when the alarm moved to a backup station the player dropped out of the foreground
    // for a moment and Android froze it. While an alarm rings, it stays in the foreground whatever the player does.
    override fun onUpdateNotification(session: MediaSession, startInForegroundRequired: Boolean) =
        super.onUpdateNotification(session, startInForegroundRequired || ringing)
    private var focusJob: kotlinx.coroutines.Job? = null

    // His report (4 Dec 2026): "when audio comes back after a call it's scratchy for a couple of secs". Android hands the
    // sound back the moment the call ends, while the phone (and a Bluetooth headset or car, which used the call's
    // low-quality link) is still switching back to music. So the radio stays silent until the phone is out of call
    // mode, waits a moment more, then fades in over about a second. Not during an alarm (it has its own fade).
    private var wasSuppressed = false
    private var returnJob: kotlinx.coroutines.Job? = null
    private fun softReturn() {
        if (ringing || System.currentTimeMillis() < alarmUntil) return
        val am = getSystemService(android.media.AudioManager::class.java)
        returnJob?.cancel()
        player.volume = 0f
        returnJob = scope.launch {
            try {
                val t0 = System.currentTimeMillis()
                while (am != null && am.mode != android.media.AudioManager.MODE_NORMAL && System.currentTimeMillis() - t0 < 6_000)
                    kotlinx.coroutines.delay(100)
                kotlinx.coroutines.delay(SoftReturn.SETTLE_MS)
                PlayLog.note(this@PlaybackService, "sound back after a call or another app: fading in")
                for (i in 1..SoftReturn.STEPS) { player.volume = SoftReturn.level(i); kotlinx.coroutines.delay(SoftReturn.STEP_MS) }
            } finally { if (!ringing && System.currentTimeMillis() >= alarmUntil) player.volume = 1f }
        }
    }

    override fun onCreate() {
        super.onCreate()
        Removed.load(this)
        Crash.install(this); CarArt.init(this); DataUse.init(this); DataSaver.refresh(this); EvenVolume.load(this); Mono.load(this)
        // any other app making a sound (a WhatsApp sticker, a notification): Even volume holds still meanwhile
        runCatching { getSystemService(android.media.AudioManager::class.java)?.registerAudioPlaybackCallback(otherSounds, null) }
        player = ExoPlayer.Builder(this, VelvetRenderers(this))
            .setAudioAttributes(AudioAttributes.Builder().setUsage(C.USAGE_MEDIA)
                .setContentType(C.AUDIO_CONTENT_TYPE_MUSIC).build(), /* handleAudioFocus = */ true)
            .setHandleAudioBecomingNoisy(true)          // headphones out: pause
            .setWakeMode(C.WAKE_MODE_NETWORK)
            // short drop-outs (a bridge, a few seconds without signal) are retried quietly while the buffer keeps
            // playing, instead of stopping at the first failed read
            .setMediaSourceFactory(androidx.media3.exoplayer.source.DefaultMediaSourceFactory(
                    androidx.media3.datasource.DefaultDataSource.Factory(this).setTransferListener(DataUse))   // counts this month's data
                .setLoadErrorHandlingPolicy(androidx.media3.exoplayer.upstream.DefaultLoadErrorHandlingPolicy(10)))
            .build()
        applyDataSaver()
        getSystemService(android.media.AudioManager::class.java)?.registerAudioDeviceCallback(outputs, null)
        runCatching { carConn = androidx.car.app.connection.CarConnection(this).also { it.type.observeForever(carObserver) } }
        player.addListener(object : Player.Listener {
            override fun onMetadata(metadata: Metadata) {
                for (i in 0 until metadata.length()) {
                    val e = metadata[i]
                    if (e is IcyInfo && !e.title.isNullOrBlank()) nowPlaying(e.title!!)
                }
            }
            override fun onPlayerError(error: PlaybackException) {
                if (ringing) AlarmLog.note(this@PlaybackService, "station error: ${error.errorCodeName}")
                onFailed(error)
            }
            override fun onAudioSessionIdChanged(audioSessionId: Int) = eq.attach(audioSessionId)
            // "Connecting…" for ever (2.10): some streams answer but never send sound, so no error ever comes.
            // After 25 s of connecting: the station's next link; failing that one fresh try; then stop trying.
            override fun onPlaybackStateChanged(state: Int) {
                stuckJob?.cancel()
                if (state == Player.STATE_READY) stuckTries = 0
                if (state == Player.STATE_BUFFERING && player.playWhenReady) armStuck()
            }
            override fun onPlayWhenReadyChanged(playWhenReady: Boolean, reason: Int) {
                if (reason != Player.PLAY_WHEN_READY_CHANGE_REASON_USER_REQUEST)
                    PlayLog.note(this@PlaybackService, (if (playWhenReady) "playing" else "stopped") + " (" + when (reason) {
                        Player.PLAY_WHEN_READY_CHANGE_REASON_AUDIO_FOCUS_LOSS -> "another app took the sound"
                        Player.PLAY_WHEN_READY_CHANGE_REASON_AUDIO_BECOMING_NOISY -> "headphones or car unplugged"
                        Player.PLAY_WHEN_READY_CHANGE_REASON_END_OF_MEDIA_ITEM -> "stream ended"
                        Player.PLAY_WHEN_READY_CHANGE_REASON_REMOTE -> "cast device"
                        else -> "reason $reason" } + ")")
                if (playWhenReady) return
                // His 7:50 alarm (21 Nov 2026): another app took the sound the moment it rang, and that used to end
                // the alarm and its backups. An alarm only ends with Stop, Snooze or a pause you press: here the radio
                // asks for the sound back, and if it can't have it the alarm sound rings (the ring loop sees to that).
                if (ringing && reason == Player.PLAY_WHEN_READY_CHANGE_REASON_AUDIO_FOCUS_LOSS) {
                    AlarmLog.note(this@PlaybackService, "another app took the sound; the alarm carries on")
                    focusJob?.cancel()
                    focusJob = scope.launch {         // belongs to this alarm only: Stop or the next alarm cancels it
                        kotlinx.coroutines.delay(2_000)
                        if (ringing && !session.player.playWhenReady) session.player.play()
                        kotlinx.coroutines.delay(6_000)
                        if (ringing && !session.player.isPlaying) startTone()
                    }
                    return
                }
                stopTone(); giveUpReconnect(); returnJob?.cancel()
                if (ringing) stopRing(pause = false)
                if (System.currentTimeMillis() > alarmUntil) player.volume = 1f
                // another app (a video, a game) took the sound for good: start again once it's quiet, if allowed
                if (reason == Player.PLAY_WHEN_READY_CHANGE_REASON_AUDIO_FOCUS_LOSS) resumer.lostForGood() else resumer.cancel()
            }
            // for the volume jump he heard when posting a WhatsApp sticker (27 Nov 2026): note every time another app
            // briefly takes the sound, and every volume change, so the play log shows what happened
            override fun onPlaybackSuppressionReasonChanged(reason: Int) {
                EvenVolume.hold(if (reason == Player.PLAYBACK_SUPPRESSION_REASON_NONE) 3_000 else 60_000)
                if (reason != Player.PLAYBACK_SUPPRESSION_REASON_NONE) wasSuppressed = true
                else if (wasSuppressed) { wasSuppressed = false; softReturn() }
                PlayLog.note(this@PlaybackService, if (reason == Player.PLAYBACK_SUPPRESSION_REASON_NONE) "sound back from another app"
                    else "another app took the sound for a moment (reason $reason)")
            }
            override fun onVolumeChanged(volume: Float) {
                PlayLog.note(this@PlaybackService, "player volume %.2f · even volume %s %.1f dB".format(java.util.Locale.UK, volume,
                    if (EvenVolume.on) "on" else "off", EvenVolume.leveller.gainDb))
            }
            override fun onEvents(p: Player, events: Player.Events) {
                val item = p.currentMediaItem
                val station = item?.mediaMetadata?.extras?.getString("station") ?: item?.mediaMetadata?.station?.toString()
                val title = item?.mediaMetadata?.title?.toString()
                VelvetWidget.update(this@PlaybackService, station, title?.takeIf { it != station }, p.playWhenReady && item != null)
            }
            // listening time: count only while sound is actually playing
            override fun onIsPlayingChanged(isPlaying: Boolean) {
                if (isPlaying) { stopTone(); onAir(); if (ringing) { Alarm.markAnswered(this@PlaybackService); AlarmLog.note(this@PlaybackService, "on air: " + (player.currentMediaItem?.mediaId ?: "")) } }
                val item = player.currentMediaItem
                if (isPlaying && item != null) Listen.start(this@PlaybackService, item.mediaId.removePrefix("st|"),
                    item.mediaMetadata.extras?.getString("station") ?: item.mediaMetadata.station?.toString() ?: "")
                else { Listen.stop(this@PlaybackService); scope.launch { Listen.flushStations(this@PlaybackService, all = true) } }
                liveBeat()
            }
            override fun onMediaItemTransition(mediaItem: MediaItem?, reason: Int) {
                saveQueue(); applyDataSaver()
                // another station (not just the same one reloaded on a different source): start afresh
                if (mediaItem?.mediaId != lastId) { lastId = mediaItem?.mediaId; playedOk = false; giveUpReconnect()
                    EvenVolume.switchTo(this@PlaybackService, mediaItem?.mediaId?.removePrefix("st|")) }
                mediaItem?.let { Recent.add(this@PlaybackService, it) }
                if (System.currentTimeMillis() > alarmUntil) player.volume = 1f
                if (player.isPlaying && mediaItem != null) Listen.start(this@PlaybackService, mediaItem.mediaId.removePrefix("st|"),
                    mediaItem.mediaMetadata.extras?.getString("station") ?: "")
                liveBeat()
            }
        })
        eq = EqEngine(this); eq.attach(player.audioSessionId)
        resumer = ResumeWatcher(this, scope) { session.player }
        Theme.prefs(this).registerOnSharedPreferenceChangeListener(prefListener)
        local = StationSkipper(player,
            onPause = { PlayLog.note(this, "pause by " + PlayLog.who); resumer.cancel(); giveUpReconnect(); if (ringing) stopRing(pause = false) },
            onPlay = { PlayLog.note(this, "play by " + PlayLog.who) })
        // tapping the player on the lock screen or in the notification opens the app (it did nothing before 2.10)
        val openApp = android.app.PendingIntent.getActivity(this, 11, Intent(this, MainActivity::class.java)
            .setAction(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER)
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP),
            android.app.PendingIntent.FLAG_IMMUTABLE or android.app.PendingIntent.FLAG_UPDATE_CURRENT)
        session = MediaLibrarySession.Builder(this, local, Callback()).setSessionActivity(openApp).build()
        SleepTimer.pause = { session.player.pause() }
        // Cast: when a TV or speaker is picked, the same list carries on there; back on the phone when casting stops
        Cast.context(this)?.let { cc -> try {
            castPlayer = CastPlayer(cc).also { cp -> val castSkip = StationSkipper(cp); cp.setSessionAvailabilityListener(object : SessionAvailabilityListener {
                override fun onCastSessionAvailable() = switchTo(castSkip)
                override fun onCastSessionUnavailable() = switchTo(local)
            }) }
        } catch (e: Throwable) { castPlayer = null } }
        scope.launch { while (true) { kotlinx.coroutines.delay(60_000); Listen.tick(this@PlaybackService); liveBeat() } }
    }

    /** "Listening now" (2.10): while a station plays, its small anonymous record is kept fresh; once you pause or
     *  stop (not a moment of buffering) it's taken away. Your own stations are never sent. */
    private fun liveBeat() {
        val key = player.currentMediaItem?.mediaId?.removePrefix("st|")
        when {
            player.isPlaying && key != null && key.contains(':') && !key.startsWith("$MINE:") ->
                scope.launch { Live.beat(this@PlaybackService, key) }
            !player.playWhenReady -> scope.launch { Live.stop(this@PlaybackService) }
        }
    }

    // ---- resume: the car (Android Auto), Bluetooth play button or the system media controls can start
    // the last station again even when the app isn't running, like Spotify does.
    private fun qp() = getSharedPreferences("queue", MODE_PRIVATE)
    private fun saveQueue() {
        val n = player.mediaItemCount; if (n == 0) return
        val from = (player.currentMediaItemIndex - 150).coerceAtLeast(0); val to = (from + 300).coerceAtMost(n)
        val arr = org.json.JSONArray()
        for (i in from until to) {
            val it = player.getMediaItemAt(i); val md = it.mediaMetadata
            val streams = md.extras?.getStringArrayList("streams") ?: continue
            arr.put(org.json.JSONObject().put("id", it.mediaId)
                .put("name", md.extras?.getString("station") ?: md.station?.toString() ?: md.title?.toString() ?: "")
                .put("lang", md.extras?.getString("lang") ?: "")
                .put("streams", org.json.JSONArray(streams)))
        }
        qp().edit().putString("items", arr.toString()).putInt("at", player.currentMediaItemIndex - from).apply()
    }
    private fun savedQueue(): MediaSession.MediaItemsWithStartPosition? = try {
        val arr = org.json.JSONArray(qp().getString("items", null) ?: return null)
        val (left, at) = rememberedQueue(arr, qp().getInt("at", 0))
        if (left.isEmpty()) null
        else MediaSession.MediaItemsWithStartPosition(left.map { (s, lang) -> s.toItem(lang) }, at, C.TIME_UNSET)
    } catch (e: Exception) { null }

    /** Move playback between the phone and a Cast device, keeping the list and the station. */
    private fun switchTo(target: Player) {
        val from = session.player
        if (from === target) return
        val n = from.mediaItemCount
        if (n > 0) {
            val toCast = target !== local
            val at = from.currentMediaItemIndex.coerceAtLeast(0)
            val lo = if (toCast) (at - 50).coerceAtLeast(0) else 0
            val hi = if (toCast) (at + 50).coerceAtMost(n) else n
            // Coming back from a TV / speaker, the speaker's copies have lost their stream address, and the phone's
            // player crashed on them (Play crash report, 2.9.0: "switchTo … NullPointerException", 28 Nov 2026).
            // Each one is rebuilt from what the phone knows about that station; any it can't rebuild is left out.
            val items = (lo until hi).map { from.getMediaItemAt(it) }
                .mapNotNull { if (toCast) Cast.forCast(it) else forPhone(it) }
            val play = toCast && from.playWhenReady
            val cur = from.getMediaItemAt(at).mediaId
            from.stop()
            if (items.isNotEmpty()) {
                val start = items.indexOfFirst { it.mediaId == cur }.takeIf { it >= 0 } ?: (at - lo).coerceIn(0, items.size - 1)
                target.setMediaItems(items, start, C.TIME_UNSET); target.prepare(); target.playWhenReady = play
            }
        }
        session.player = target
    }

    /** A station as the phone's player needs it: its stream address and details, from what the phone already knows
     *  (the speaker's copy of an item has lost them). null if the station can't be rebuilt. */
    private fun forPhone(it: MediaItem): MediaItem? = Cast.forPhone(it) { id -> known[plainId(id)] ?: known[id] }

    /** While casting, stations picked on the phone must be told their stream type for the speaker (and a long list
     *  is cut to the 100 around the station, as when casting starts); otherwise the speaker ignored them (28 Nov 2026). */
    private fun casting() = session.player !== local
    private fun forSpeaker(r: MediaSession.MediaItemsWithStartPosition): MediaSession.MediaItemsWithStartPosition {
        if (!casting()) return r
        val at = r.startIndex.coerceAtLeast(0); val lo = (at - 50).coerceAtLeast(0); val hi = (at + 50).coerceAtMost(r.mediaItems.size)
        return MediaSession.MediaItemsWithStartPosition(r.mediaItems.subList(lo, hi).map(Cast::forCast), at - lo, r.startPositionMs)
    }

    /** Close (✕ while paused): stop, clear the list and remove the notification. The last station is kept for resuming. */
    private fun closeAll() {
        SleepTimer.off(); resumer.cancel(); stopRing(pause = false); stopTone(); giveUpReconnect()
        val p = session.player
        p.stop(); p.clearMediaItems()
        if (p !== local) { player.stop(); player.clearMediaItems() }
        stopSelf()
    }

    // ---- the alarm, with a safety net so it always wakes you
    // The chosen station (or the last one) fades in. If it doesn't play: its other links, then the backup (your
    // favourites / one chosen station / straight to the alarm sound). The phone's alarm sound starts at the latest
    // Alarm.TONE_AFTER_MS after the alarm time, whatever happens, and stops on its own once the radio is on air.
    // It keeps going until Stop / Snooze / pause, at most Alarm.RING_MAX_MS.
    private var ringing = false

    // ---- leaving the car: pause, and don't let a stray "play" from the car start it on the phone speaker ----
    @Volatile private var carGoneAt = 0L
    @Volatile private var carAutoDone = false
    private val otherSounds = object : android.media.AudioManager.AudioPlaybackCallback() {
        override fun onPlaybackConfigChanged(configs: MutableList<android.media.AudioPlaybackConfiguration>) {
            if (configs.size > 1) { EvenVolume.hold(3_000); PlayLog.note(this@PlaybackService, "another sound playing (${configs.size}): even volume holds") }
        }
    }
    private var carType = -1
    private var carConn: androidx.car.app.connection.CarConnection? = null
    private val carObserver = androidx.lifecycle.Observer<Int> { type ->
        val proj = androidx.car.app.connection.CarConnection.CONNECTION_TYPE_PROJECTION
        if (carType == proj && type != proj) carGone("Android Auto disconnected")
        carType = type; CarNow.projection = type == proj
    }
    private val outputs = object : android.media.AudioDeviceCallback() {
        override fun onAudioDevicesRemoved(removed: Array<out android.media.AudioDeviceInfo>) {
            val car = removed.firstOrNull { it.isSink && it.type in CAR_OUTPUTS } ?: return
            carGone("sound output gone (type ${car.type})")
        }
    }
    private fun carGone(why: String) {
        carGoneAt = android.os.SystemClock.elapsedRealtime(); carAutoDone = false   // next drive may start the last station again
        // The car often takes the sound as it shuts down (so the radio is "already paused" by then, waiting to come back once
        // it's quiet). Forget that: with the car gone it would come back on the phone's speaker (listener's report, 11 Dec 2026).
        if (!ringing) { resumer.cancel(); giveUpReconnect() }
        if (ringing || !player.playWhenReady) { PlayLog.note(this, "$why: already paused, won't resume"); return }
        PlayLog.who = why; player.pause()
    }
    /** True for a play request that arrives in the first 10 s after the car / Bluetooth went away. */
    private fun strayPlay(from: String): Boolean {
        val recent = android.os.SystemClock.elapsedRealtime() - carGoneAt < 10_000
        if (recent && !player.playWhenReady && from != packageName) { PlayLog.note(this, "ignored play from $from right after the car left"); return true }
        return false
    }
    private var ringId = 0
    private var ringJob: kotlinx.coroutines.Job? = null
    private var candidateAt = 0L
    private val candidates = ArrayDeque<MediaItem>()

    private fun itemOf(o: org.json.JSONObject?): MediaItem? = o?.let { rememberedStation(it)?.toItem(it.optString("lang")) }

    /** Who to try after the alarm's station: pure order rules, testable. */
    private fun backups(backup: String, primaryKey: String?): List<MediaItem> {
        if (backup == "tone") return emptyList()
        val picked = if (backup != "auto") itemOf(runCatching { org.json.JSONObject(backup) }.getOrNull()) else null
        val favs = Favs(this).all().filter { !Removed.isRemoved(it.key) }.map { it.toItem("") }
        val recent = Recent.all(this).filter { !Removed.isRemoved(it.station.key) }.map { it.station.toItem(it.lang) }
        val l = (listOfNotNull(picked) + favs + recent).distinctBy { it.mediaId }.filter { it.mediaId != primaryKey }
        return l.take(6)
    }

    private fun ring(args: Bundle) {
        stopRing(pause = false)
        resumer.cancel(); giveUpReconnect()
        ringing = true; ringId = args.getInt("id", 1)
        runCatching {
            ringLock?.let { if (it.isHeld) it.release() }
            ringLock = getSystemService(android.os.PowerManager::class.java)
                .newWakeLock(android.os.PowerManager.PARTIAL_WAKE_LOCK, "velvet:alarm")
                .apply { acquire(Alarm.RING_MAX_MS + 6 * 60_000L) }        // never longer than the alarm can ring
        }
        val p = session.player
        // a chosen station that has been taken off Radio Velvet: straight to the backups, never to it (2.11)
        val chosen = args.getString("station")?.let { runCatching { org.json.JSONObject(it) }.getOrNull() }
        val primary = if (chosen != null) itemOf(chosen) else savedQueue()?.let { q -> q.mediaItems.getOrNull(q.startIndex) }
        candidates.clear()
        val backup = args.getString("backup") ?: "auto"
        candidates.addAll(backups(backup, primary?.mediaId))
        val down = args.getBoolean("down")
        if (down && primary != null) candidates.addLast(primary)        // the check said it's down: backups first, it last
        val first = if (primary != null && !down) primary else candidates.removeFirstOrNull()
        AlarmLog.note(this, "ring ${ringId}: " + (first?.mediaId ?: "tone") + (if (down) " (station was down)" else "") + ", ${candidates.size} backups")
        val target = (args.getInt("volume", 70).coerceIn(20, 100)) / 100f
        val fade = args.getInt("fade", 60).coerceIn(0, 300)
        val start = System.currentTimeMillis()
        alarmUntil = start + fade * 1000L + Alarm.RING_MAX_MS
        if (first == null) startTone()
        else {
            if (p === local) player.volume = if (fade > 0) 0.05f else target
            p.setMediaItem(first); candidateAt = start; p.prepare(); p.play()
        }
        ringJob = scope.launch {
            val steps = fade * 4
            var i = 0
            var lastNote = 0L
            while (ringing) {
                kotlinx.coroutines.delay(250)
                val now = System.currentTimeMillis()
                val pl = session.player
                if (pl.isPlaying) { if (pl === local && i < steps) { i++; player.volume = 0.05f + (target - 0.05f) * i / steps } }
                else {
                    if ((now - start) / 10_000 != lastNote) { lastNote = (now - start) / 10_000
                        AlarmLog.note(this@PlaybackService, "${(now - start) / 1000} s: not on air yet (" + when (pl.playbackState) {
                            Player.STATE_BUFFERING -> "connecting"; Player.STATE_IDLE -> "idle"; Player.STATE_ENDED -> "ended"; else -> "ready" } +
                            (if (pl.playWhenReady) "" else ", paused") + ")") }
                    // this station has had its chance (stuck connecting): the next one
                    if (now - candidateAt > 9_000 && candidates.isNotEmpty()) nextCandidate()
                    if (now - start > Alarm.TONE_AFTER_MS && !toneOn) startTone()
                }
                // nobody stopped it: the alarm sound ends; a radio that's playing carries on as normal listening
                if (now - start > Alarm.RING_MAX_MS) { stopRing(pause = !pl.isPlaying); break }
            }
        }
    }

    /** The alarm's station and its links all failed (or got stuck): the next backup, or the alarm sound. */
    private fun nextCandidate(): Boolean {
        val n = candidates.removeFirstOrNull()
        if (n == null) { startTone(); return false }
        AlarmLog.note(this, "trying ${n.mediaId}")
        val p = session.player
        p.setMediaItem(n); candidateAt = System.currentTimeMillis(); p.prepare(); p.play()
        return true
    }

    /** Stop / Snooze / pause: everything about the alarm ends (the radio too, unless [pause] is false). */
    private fun stopRing(pause: Boolean) {
        val was = ringing
        ringing = false; ringJob?.cancel(); ringJob = null; focusJob?.cancel(); focusJob = null
        runCatching { ringLock?.let { if (it.isHeld) it.release() } }; ringLock = null; candidates.clear(); stopTone(); alarmUntil = 0
        if (was) { AlarmLog.note(this, "stopped"); if (pause) { session.player.pause(); player.volume = 1f } }
        // the alarm's own foreground notification: let go of it (the radio, if it plays on, has its usual notification)
        if (alarmForeground) { alarmForeground = false
            if (!session.player.isPlaying) runCatching { stopForeground(STOP_FOREGROUND_DETACH) } }
        if (was) Alarm.clearRinging(this)
    }

    private var toneOn = false
    private fun startTone() {
        if (toneOn) return
        toneOn = true
        try {
            val uri = android.media.RingtoneManager.getActualDefaultRingtoneUri(this, android.media.RingtoneManager.TYPE_ALARM)
                ?: android.media.RingtoneManager.getDefaultUri(android.media.RingtoneManager.TYPE_ALARM)
                ?: android.media.RingtoneManager.getDefaultUri(android.media.RingtoneManager.TYPE_RINGTONE)
            tone = android.media.RingtoneManager.getRingtone(this, uri)?.apply {
                audioAttributes = android.media.AudioAttributes.Builder().setUsage(android.media.AudioAttributes.USAGE_ALARM).build()
                if (android.os.Build.VERSION.SDK_INT >= 28) isLooping = true
                play() }
            if (ringing) Alarm.byId(this, ringId)?.let { Alarm.showRinging(this, it, tone = true) }
            if (tone?.isPlaying != false) Alarm.markAnswered(this)      // if the sound didn't start, the guard still rings
            AlarmLog.note(this, "tone" + if (tone?.isPlaying == false) " (didn't start)" else "")
        } catch (e: Exception) {
            AlarmLog.note(this, "alarm sound failed: $e")
            // the notification rings it instead (works without the player)
            if (ringing) Alarm.byId(this, ringId)?.let { Alarm.showRinging(this, it, tone = true, sound = true) }
        }
    }
    private fun stopTone() { try { tone?.stop() } catch (e: Exception) { }; tone = null; toneOn = false }

    /** "Artist - Song" from the stream: show it, and look up the cover. */
    private fun nowPlaying(sent: String) {
        val raw = Titles.unmangle(sent)
        if (raw.isBlank()) return
        val item = player.currentMediaItem ?: return
        val station = item.mediaMetadata.extras?.getString("station") ?: item.mediaMetadata.station?.toString() ?: ""
        val parts = raw.split(" - ", limit = 2).map { it.trim() }
        var (artist, song) = if (parts.size == 2) parts[0] to parts[1] else "" to raw.trim()
        // Usual order is "Artist - Song"; some (e.g. Radio Mango) send "Song - Singer, Singer"
        if (parts.size == 2 && song.contains(',') && !artist.contains(',')) { val t = artist; artist = song; song = t }
        if (song.isBlank() || song.equals(station, true)) return
        // the same song sent again (many stations repeat it every few seconds): nothing to change, no picture swap
        if (item.mediaMetadata.title?.toString() == song && item.mediaMetadata.artworkUri?.toString()?.startsWith("http") == true) return
        fun update(art: String?) {
            val cur = player.currentMediaItem ?: return
            if (cur.mediaId != item.mediaId) return
            val md = cur.mediaMetadata.buildUpon().setTitle(song)
                .setArtist(listOf(artist, station).filter { it.isNotBlank() }.joinToString(" · "))
                // the song's cover when found, else the station's picture for the car
                .setArtworkUri(art?.let(Uri::parse) ?: CarArt.uriFor(item.mediaId.removePrefix("st|"), station)).build()
            // the index at the time of the song can be stale by the time the cover arrives (the station list was
            // replaced meanwhile): crashed 2.10.4 for 3 listeners on 11 Dec 2026 (ArrayIndexOutOfBounds in Media3)
            val now = player.currentMediaItemIndex
            if (now < 0 || now >= player.mediaItemCount) return
            try { player.replaceMediaItem(now, cur.buildUpon().setMediaMetadata(md).build()) }
            catch (e: Exception) { PlayLog.note(this, "song info not updated: ${e.javaClass.simpleName}") }
        }
        // Android Auto showed the station picture and then the cover a moment later (a flicker on every song).
        // Wait up to 1.5 s for the cover and set the picture once; only if it's slow does the station picture go
        // up first, and the cover follows when it arrives.
        scope.launch {
            val look = async { Repo.artwork(artist, song) }
            val quick = kotlinx.coroutines.withTimeoutOrNull(COVER_WAIT_MS) { look.await() }
            if (quick != null) update(quick)
            else { update(null); look.await()?.let { update(it) } }
        }
    }

    // ---- staying on air through tunnels and patchy signal
    // A station that was playing and loses the network keeps trying, the moment the phone is back online and
    // every few seconds, for up to 15 minutes (then it stops, to save battery and data). Only while the listener
    // still wants it playing: their own pause, another station or closing ends it.
    private var playedOk = false
    private var lastId: String? = null
    private var lostAt = 0L
    private var retryN = 0
    private var retryJob: kotlinx.coroutines.Job? = null
    private var netCb: android.net.ConnectivityManager.NetworkCallback? = null

    private fun onAir() { playedOk = true; lostAt = 0; retryN = 0; retryJob?.cancel(); retryJob = null; unwatchNet() }

    private var stuckJob: kotlinx.coroutines.Job? = null
    private var stuckTries = 0

    /** Starts (again) the 25 s watch on "Connecting…". Re-armed by itself after a fresh try, because a retry that
     *  stays in "connecting" doesn't report a new state (the emulator check t27 caught that). */
    private fun armStuck() {
        stuckJob?.cancel()
        stuckJob = scope.launch {
            kotlinx.coroutines.delay(STUCK_MS)
            if (player.playbackState != Player.STATE_BUFFERING || !player.playWhenReady || player.isPlaying) return@launch
            PlayLog.note(this@PlaybackService, "still connecting after ${STUCK_MS / 1000} s")
            when {
                nextSource() -> armStuck()
                ringing -> nextCandidate()
                stuckTries++ < 1 -> { player.stop(); player.prepare(); player.play(); armStuck() }
                else -> { stuckTries = 0; PlayLog.who = "no sound from the station"; player.pause() }
            }
        }
    }

    private fun onFailed(error: PlaybackException) {
        val network = error.errorCode in 2000..2999
        if (!player.playWhenReady && !ringing) {                     // paused by the listener: an error now must not start the sound
            PlayLog.note(this, "error while paused (${error.errorCodeName}): stays paused"); return }
        if (playedOk && network) { reconnectLater(); return }        // it was on air: the signal, not the station
        if (nextSource()) return
        if (ringing) { nextCandidate(); return }                     // an alarm can't wait: the next station
        if (network || playedOk) reconnectLater()
    }

    private fun reconnectLater() {
        if (!player.playWhenReady || player.currentMediaItem == null) return
        val now = System.currentTimeMillis()
        if (lostAt == 0L) lostAt = now
        if (now - lostAt > Reconnect.LIMIT_MS) { giveUpReconnect(); return }
        watchNet()
        retryJob?.cancel()
        retryJob = scope.launch { kotlinx.coroutines.delay(Reconnect.delayMs(retryN++)); retryNow() }
    }

    private fun retryNow() {
        retryJob?.cancel(); retryJob = null
        if (!player.playWhenReady || player.playbackState != Player.STATE_IDLE) return
        PlayLog.note(this, "reconnecting after the signal dropped")
        val i = player.currentMediaItemIndex
        val item = player.currentMediaItem ?: return
        val ex = item.mediaMetadata.extras
        val first = ex?.getStringArrayList("streams")?.firstOrNull()
        if (first != null && ex.getInt("try") != 0) {   // start again from the station's main stream
            player.replaceMediaItem(i, item.buildUpon().setUri(first)
                .setMediaMetadata(item.mediaMetadata.buildUpon().setExtras(Bundle(ex).apply { putInt("try", 0) }).build()).build())
        }
        player.prepare(); player.play()
    }

    /** Data saver: HLS streams (Akashvani…) play their lowest level; the setting can change while the radio plays. */
    private fun applyDataSaver() {
        DataSaver.refresh(this)
        val cap = if (DataSaver.isOn) DataSaver.HLS_CAP else Int.MAX_VALUE
        if (player.trackSelectionParameters.maxAudioBitrate != cap)
            player.trackSelectionParameters = player.trackSelectionParameters.buildUpon().setMaxAudioBitrate(cap).build()
    }

    private fun giveUpReconnect() { retryJob?.cancel(); retryJob = null; lostAt = 0; retryN = 0; unwatchNet() }

    /** Back online: try straight away instead of waiting for the next attempt. */
    private fun watchNet() {
        if (netCb != null) return
        val cm = getSystemService(android.net.ConnectivityManager::class.java) ?: return
        val cb = object : android.net.ConnectivityManager.NetworkCallback() {
            override fun onAvailable(network: android.net.Network) {
                android.os.Handler(mainLooper).postDelayed({ if (lostAt != 0L) retryNow() }, 800)
            }
        }
        try { cm.registerDefaultNetworkCallback(cb); netCb = cb } catch (e: Exception) { }
    }
    private fun unwatchNet() {
        val cb = netCb ?: return; netCb = null
        try { getSystemService(android.net.ConnectivityManager::class.java)?.unregisterNetworkCallback(cb) } catch (e: Exception) { }
    }

    /** A stream failed: try the station's next source, if it has one. False when there are no more. */
    private fun nextSource(): Boolean {
        if (!player.playWhenReady && !ringing) return false
        val i = player.currentMediaItemIndex
        val item = player.currentMediaItem ?: return false
        val ex = item.mediaMetadata.extras ?: return false
        val streams = ex.getStringArrayList("streams") ?: return false
        val t = ex.getInt("try") + 1
        if (t >= streams.size) return false
        val nex = Bundle(ex).apply { putInt("try", t) }
        PlayLog.note(this, "trying the station's link ${t + 1} of ${streams.size}")
        player.replaceMediaItem(i, item.buildUpon().setUri(streams[t])
            .setMediaMetadata(item.mediaMetadata.buildUpon().setExtras(nex).build()).build())
        player.prepare(); player.play()
        return true
    }

    private inner class Callback : MediaLibrarySession.Callback {
        // who sent the last command (for the play log): the app, the lock screen, the car, Android Auto, Bluetooth…
        override fun onPlayerCommandRequest(s: MediaSession, c: MediaSession.ControllerInfo, playerCommand: Int): Int {
            if (playerCommand == Player.COMMAND_PLAY_PAUSE && strayPlay(c.packageName)) return SessionResult.RESULT_ERROR_PERMISSION_DENIED
            PlayLog.who = c.packageName; return super.onPlayerCommandRequest(s, c, playerCommand)
        }
        override fun onMediaButtonEvent(s: MediaSession, c: MediaSession.ControllerInfo, intent: android.content.Intent): Boolean {
            val key = androidx.core.content.IntentCompat.getParcelableExtra(intent, android.content.Intent.EXTRA_KEY_EVENT, android.view.KeyEvent::class.java)
            if (key != null && key.keyCode in intArrayOf(android.view.KeyEvent.KEYCODE_MEDIA_PLAY, android.view.KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE, android.view.KeyEvent.KEYCODE_HEADSETHOOK)
                && strayPlay("button:" + c.packageName)) return true
            PlayLog.who = "button:" + c.packageName; return super.onMediaButtonEvent(s, c, intent)
        }
        // Close / alarm / resume are only for Radio Velvet's own screens and alarm: another app on the phone
        // (or a car / watch) gets the normal play-pause-skip commands and nothing more.
        override fun onConnect(s: MediaSession, c: MediaSession.ControllerInfo): MediaSession.ConnectionResult {
            if (c.packageName != packageName) return MediaSession.ConnectionResult.AcceptedResultBuilder(s).build()
            return MediaSession.ConnectionResult.AcceptedResultBuilder(s)
                .setAvailableSessionCommands(MediaSession.ConnectionResult.DEFAULT_SESSION_AND_LIBRARY_COMMANDS.buildUpon()
                    .add(SessionCommand(CLOSE, Bundle.EMPTY)).add(SessionCommand(ALARM, Bundle.EMPTY)).add(SessionCommand(ALARM_STOP, Bundle.EMPTY))
                    .add(SessionCommand(RESUME, Bundle.EMPTY)).build())
                .build()
        }

        override fun onCustomCommand(s: MediaSession, c: MediaSession.ControllerInfo, cmd: SessionCommand, args: Bundle)
                : ListenableFuture<SessionResult> {
            if (c.packageName != packageName) return super.onCustomCommand(s, c, cmd, args)
            if (cmd.customAction == CLOSE) { closeAll(); return Futures.immediateFuture(SessionResult(SessionResult.RESULT_SUCCESS)) }
            if (cmd.customAction == ALARM) { ring(args); return Futures.immediateFuture(SessionResult(SessionResult.RESULT_SUCCESS)) }
            if (cmd.customAction == ALARM_STOP) { stopRing(pause = true); return Futures.immediateFuture(SessionResult(SessionResult.RESULT_SUCCESS)) }
            if (cmd.customAction == RESUME) {
                savedQueue()?.let { q -> val p = session.player
                    p.setMediaItems(q.mediaItems, q.startIndex, q.startPositionMs); p.prepare(); p.play() }
                return Futures.immediateFuture(SessionResult(SessionResult.RESULT_SUCCESS))
            }
            return super.onCustomCommand(s, c, cmd, args)
        }

        override fun onPlaybackResumption(s: MediaSession, c: MediaSession.ControllerInfo)
                : ListenableFuture<MediaSession.MediaItemsWithStartPosition> =
            savedQueue()?.let { Futures.immediateFuture(it) }
                ?: Futures.immediateFailedFuture(UnsupportedOperationException("Nothing played yet"))

        // Android Auto hands over only the station that was tapped. Play it inside the list it came from
        // (Favourites, Velvet Selection or a language), so the car's next / previous buttons work.
        override fun onSetMediaItems(s: MediaSession, c: MediaSession.ControllerInfo, items: MutableList<MediaItem>,
                                     startIndex: Int, startPositionMs: Long)
                : ListenableFuture<MediaSession.MediaItemsWithStartPosition> {
            if (items.size == 1) {
                // a car item carries the list it was shown in ("favs>st|col:id"), so next / previous stay in that list
                val tapped = items[0].mediaId
                val plain = plainId(tapped)
                val ids = siblings[tapped]
                val list = ids?.mapNotNull { id -> known[id]?.let { k -> k.buildUpon().setUri(k.requestMetadata.mediaUri).build() } }
                val at = list?.indexOfFirst { it.mediaId == plain } ?: -1
                if (list != null && list.size > 1 && at >= 0)
                    return Futures.immediateFuture(forSpeaker(MediaSession.MediaItemsWithStartPosition(list, at, C.TIME_UNSET)))
            }
            return com.google.common.util.concurrent.Futures.transform(super.onSetMediaItems(s, c, items, startIndex, startPositionMs),
                { forSpeaker(it!!) }, com.google.common.util.concurrent.MoreExecutors.directExecutor())
        }

        // Items from the phone app / Android Auto arrive without their stream address: restore it.
        override fun onAddMediaItems(s: MediaSession, c: MediaSession.ControllerInfo, items: MutableList<MediaItem>)
                : ListenableFuture<MutableList<MediaItem>> = Futures.immediateFuture(items.filter {
            // a station taken off Radio Velvet (e.g. a broadcaster's request) never plays, even from an old favourite
            val id = plainId(it.mediaId).substringAfter("st|")
            !Removed.isRemoved(id, it.requestMetadata.mediaUri?.toString() ?: it.localConfiguration?.uri?.toString())
        }.map {
            val id = plainId(it.mediaId)
            val uri = it.requestMetadata.mediaUri ?: known[id]?.requestMetadata?.mediaUri
            val base = known[id] ?: it.buildUpon().setMediaId(id).build()
            base.buildUpon().setUri(uri).build()
        }.toMutableList())

        override fun onGetLibraryRoot(s: MediaLibrarySession, b: MediaSession.ControllerInfo, p: LibraryParams?)
                : ListenableFuture<LibraryResult<MediaItem>> {
            // "Play the last station on opening" (2.10): Radio Velvet opened in Android Auto starts the last station,
            // once per drive, only when nothing else is playing and not for the car's own "recent" check
            if (b.packageName.contains("projection.gearhead") && p?.isRecent != true && !carAutoDone
                && Theme.prefs(this@PlaybackService).getBoolean("autoPlay", false)
                && !player.isPlaying && getSystemService(android.media.AudioManager::class.java)?.isMusicActive != true) {
                carAutoDone = true
                savedQueue()?.let { q -> scope.launch { PlayLog.who = "opened in the car (Play the last station on opening)"
                    player.setMediaItems(q.mediaItems, q.startIndex, q.startPositionMs); player.prepare(); player.play() } }
            }
            return Futures.immediateFuture(LibraryResult.ofItem(folder("root", "Radio"), p))
        }

        override fun onGetItem(s: MediaLibrarySession, b: MediaSession.ControllerInfo, id: String)
                : ListenableFuture<LibraryResult<MediaItem>> =
            Futures.immediateFuture((known[id] ?: known[plainId(id)])?.let { LibraryResult.ofItem(it, null) } ?: LibraryResult.ofError(LibraryResult.RESULT_ERROR_BAD_VALUE))

        override fun onGetChildren(s: MediaLibrarySession, b: MediaSession.ControllerInfo, parent: String,
                                   page: Int, size: Int, p: LibraryParams?)
                : ListenableFuture<LibraryResult<ImmutableList<MediaItem>>> = scope.future {
            val ctx = this@PlaybackService
            val cols = Repo.collections(ctx)
            val list: List<MediaItem> = when {
                parent == "root" -> listOf(folder("favs", "Favourites", grid = Theme.prefs(this@PlaybackService).getBoolean("favTiles", false)), folder("picks", "Velvet Selection")) + cols.map { folder("col|${it.id}", it.name) }
                parent == "favs" -> Favs(ctx).all().map { st -> st.toItem(cols.find { it.id == st.col }?.name ?: "") }
                parent == "picks" -> Repo.picks(ctx).map { st -> st.toItem(cols.find { it.id == st.col }?.name ?: "") }
                parent.startsWith("col|") -> {
                    val id = parent.removePrefix("col|")
                    Repo.stations(ctx, id).filter { !it.offline }.map { it.toItem(cols.find { c -> c.id == id }?.name ?: "") }
                }
                else -> emptyList()
            }
            list.forEach { known[it.mediaId] = it }
            val playable = list.filter { it.mediaMetadata.isPlayable == true }.map { it.mediaId }
            // Each list gets its own ids for the car ("favs>st|…", "picks>st|…"): a station in both Favourites and
            // Velvet Selection then knows which list it was tapped in (the car loads every tab, so one shared id
            // used to end up with whichever list loaded last).
            val shown = list.map { item ->
                if (item.mediaMetadata.isPlayable != true) item
                else item.buildUpon().setMediaId("$parent>${item.mediaId}").build().also { sc ->
                    known[sc.mediaId] = sc; siblings[sc.mediaId] = playable }
            }
            LibraryResult.ofItemList(ImmutableList.copyOf(shown), p)
        }
    }

    /** The station's own id from a car item's list-scoped id ("favs>st|col:id" → "st|col:id"). */
    private fun plainId(id: String) = id.substringAfter('>')

    /** A folder for the car. [grid] asks Android Auto to show its stations as tiles instead of a list
     *  (Favourites, when Settings → Favourites is set to Tiles; a tester saw a list on his Pioneer, 26 Nov 2026). */
    private fun folder(id: String, title: String, grid: Boolean = false) = MediaItem.Builder().setMediaId(id)
        .setMediaMetadata(MediaMetadata.Builder().setTitle(title).setIsBrowsable(true).setIsPlayable(false)
            .setMediaType(MediaMetadata.MEDIA_TYPE_FOLDER_RADIO_STATIONS)
            .setExtras(android.os.Bundle().apply { putInt(CONTENT_STYLE_PLAYABLE, if (grid) STYLE_GRID else STYLE_LIST) })
            .build()).build()
        .also { known[id] = it }

    override fun onGetSession(controllerInfo: MediaSession.ControllerInfo) = session

    // App swiped away: if the radio is paused (or nothing is loaded) close fully, so the notification goes too
    // (some phones, e.g. Samsung Galaxy A14, otherwise keep it). While playing, it carries on as before.
    // Swiping the app away from recent apps closes the radio (his ask, 6 Dec 2026: "it doesn't close if I swipe it
    // away"). It keeps playing only where there's no app screen to swipe: in the car (Android Auto), while casting to a
    // speaker or TV, or while an alarm rings.
    override fun onTaskRemoved(rootIntent: android.content.Intent?) {
        val p = session.player
        val inCar = carType == androidx.car.app.connection.CarConnection.CONNECTION_TYPE_PROJECTION
        val casting = castPlayer != null && p === castPlayer
        if (!SwipeAway.keepPlaying(p.playWhenReady && p.mediaItemCount > 0, inCar, casting, ringing)) {
            PlayLog.note(this, "app swiped away: radio closed")
            giveUpReconnect(); p.stop(); p.clearMediaItems(); stopSelf()
        }
    }

    override fun onDestroy() {
        runCatching { getSystemService(android.media.AudioManager::class.java)?.unregisterAudioPlaybackCallback(otherSounds) }
        Theme.prefs(this).unregisterOnSharedPreferenceChangeListener(prefListener)
        getSystemService(android.media.AudioManager::class.java)?.unregisterAudioDeviceCallback(outputs)
        carConn?.type?.removeObserver(carObserver)
        stopTone(); eq.release(); giveUpReconnect()
        scope.cancel(); SleepTimer.pause = null
        castPlayer?.setSessionAvailabilityListener(null); castPlayer?.release()
        session.release(); player.release()
        super.onDestroy()
    }
}

/** The fade after a call (pure, for the logic tests): quiet at first, full volume after STEPS steps. */
object SoftReturn {
    const val SETTLE_MS = 700L
    const val STEPS = 10
    const val STEP_MS = 100L
    fun level(step: Int): Float { val x = (step.toFloat() / STEPS).coerceIn(0f, 1f); return x * x }
}

/** Whether swiping the app away leaves the radio playing (pure, for the logic tests). 2.10.2 */
object SwipeAway {
    fun keepPlaying(playing: Boolean, inCar: Boolean, casting: Boolean, alarm: Boolean) = playing && (inCar || casting || alarm)
}

/** Whether Android Auto is connected right now (set by the player's car watcher). */
object CarNow { @Volatile var projection = false }


/** Song titles as stations send them. */
object Titles {
    /** Some stations' encoders can't send Malayalam letters and send "????" in their place (Radio Me, 19 Dec 2026:
     *  "Udane Jumailath | ???? ????????? | Shahaja Malappuram"). Drop those parts rather than show the question marks. */
    fun unmangle(t: String): String {
        if (!t.contains("??")) return t.trim()
        val parts = t.split("|").map { p -> p.split(Regex("\\s+")).filterNot { w -> w.length >= 2 && w.all { it == '?' } }.joinToString(" ").trim() }
            .filter { p -> p.isNotBlank() && p.any { it.isLetterOrDigit() } }
        return parts.joinToString(" | ").replace(Regex("\\s+-\\s*$"), "").replace(Regex("^\\s*-\\s+"), "").trim()
    }
}
