package com.ranjithkb.radionative

import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.graphics.BitmapFactory
import android.media.AudioAttributes
import android.media.AudioFocusRequest
import android.media.AudioManager
import android.os.Build
import android.os.Bundle
import android.util.Log
import androidx.media3.common.MediaItem
import androidx.media3.session.MediaBrowser
import androidx.media3.session.SessionCommand
import androidx.media3.session.SessionToken
import androidx.test.ext.junit.runners.AndroidJUnit4
import androidx.test.platform.app.InstrumentationRegistry
import org.junit.After
import org.junit.Assert.*
import org.junit.Before
import org.junit.FixMethodOrder
import org.junit.Test
import org.junit.runner.RunWith
import org.junit.runners.MethodSorters
import java.util.concurrent.TimeUnit

/**
 * The real app on a real Android system (emulator): the player service as Android Auto and the phone app use it,
 * real streams over the internet, losing the signal, another app taking the sound, the alarm, the widget,
 * the equaliser and visualiser, car pictures and crash reports. Each step logs "VELVET-TEST" lines.
 */
@RunWith(AndroidJUnit4::class)
@FixMethodOrder(MethodSorters.NAME_ASCENDING)
class DeviceTest {
    private val inst = InstrumentationRegistry.getInstrumentation()
    private val ctx: Context = inst.targetContext
    private lateinit var b: MediaBrowser

    private fun log(s: String) = Log.i("VELVET-TEST", s)
    private fun <T> main(block: () -> T): T { var r: Any? = null; inst.runOnMainSync { r = block() }; @Suppress("UNCHECKED_CAST") return r as T }
    private fun waitFor(ms: Long, what: String, cond: () -> Boolean): Boolean {
        val end = System.currentTimeMillis() + ms
        while (System.currentTimeMillis() < end) { if (main(cond)) return true; Thread.sleep(250) }
        log("timed out waiting for: $what"); return false
    }
    private fun shell(cmd: String): String = inst.uiAutomation.executeShellCommand(cmd).let { pfd ->
        android.os.ParcelFileDescriptor.AutoCloseInputStream(pfd).bufferedReader().use { it.readText() } }

    @Before fun connect() {
        Welcome.done(ctx)                                            // 2.10.2: the one-time welcome would cover every screen
        val tok = SessionToken(ctx, ComponentName(ctx, PlaybackService::class.java))
        b = main { MediaBrowser.Builder(ctx, tok).buildAsync() }.get(20, TimeUnit.SECONDS)
    }
    @After fun done() { main { b.pause(); b.release() } }

    private fun children(id: String): List<MediaItem> = main { b.getChildren(id, 0, 500, null) }.get(40, TimeUnit.SECONDS).value!!.toList()

    /** Plays the first station in [col] that really starts within 20 s. Returns the list and where it is. */
    private fun playSomething(col: String = "col|english-news"): Pair<List<MediaItem>, Int> {
        val list = children(col)
        assertTrue("$col has stations", list.size >= 5)
        for (i in 0 until minOf(10, list.size)) {
            main { b.setMediaItem(list[i]); b.prepare(); b.play() }
            if (waitFor(20_000, "${list[i].mediaMetadata.title} to play") { b.isPlaying }) {
                log("playing ${list[i].mediaMetadata.title}"); return list to i
            }
            log("did not play: ${list[i].mediaMetadata.title}")
        }
        fail("none of the first 10 stations in $col played"); throw IllegalStateException()
    }

    /** Connects the way Android Auto and Bluetooth do (the older media browser). */
    private fun carController(): android.support.v4.media.session.MediaControllerCompat {
        var mb: android.support.v4.media.MediaBrowserCompat? = null
        val done = java.util.concurrent.CountDownLatch(1)
        inst.runOnMainSync {
            mb = android.support.v4.media.MediaBrowserCompat(ctx, ComponentName(ctx, PlaybackService::class.java),
                object : android.support.v4.media.MediaBrowserCompat.ConnectionCallback() { override fun onConnected() { done.countDown() } }, null)
            mb!!.connect()
        }
        assertTrue("car-style connection", done.await(20, TimeUnit.SECONDS))
        return android.support.v4.media.session.MediaControllerCompat(ctx, mb!!.sessionToken)
    }

    @Test fun t01_car_browse_tree() {
        val root = main { b.getLibraryRoot(null) }.get(20, TimeUnit.SECONDS).value!!
        val top = children(root.mediaId)
        log("top folders: ${top.size} (${top.take(5).map { it.mediaMetadata.title }})")
        assertTrue(top.any { it.mediaId == "favs" } && top.any { it.mediaId == "picks" })
        assertTrue("languages listed", top.count { it.mediaId.startsWith("col|") } >= 60)
        val ml = children("col|malayalam")
        log("malayalam in the car: ${ml.size} stations")
        assertTrue(ml.size >= 50)
        // since 2.10 a car item carries the list it was shown in: "col|malayalam>st|malayalam:<id>"
        assertTrue(ml.all { it.mediaMetadata.isPlayable == true && it.mediaId.startsWith("col|malayalam>st|malayalam:") })
    }

    @Test fun t02_car_pictures_open() {
        val ml = children("col|malayalam")
        var logos = 0; var badges = 0
        for (it in ml.take(40)) {
            val u = it.mediaMetadata.artworkUri ?: fail("no picture for ${it.mediaMetadata.title}").let { return }
            assertTrue(CarArt.isStationArt(u.toString()))
            val bmp = ctx.contentResolver.openInputStream(u)!!.use { s -> BitmapFactory.decodeStream(s) }
            assertNotNull("picture decodes: $u", bmp); assertEquals(512, bmp.width); assertEquals(512, bmp.height)
            // a framed logo has a white middle; a badge has the theme colour there
            if (bmp.getPixel(256, 60) == android.graphics.Color.WHITE) logos++ else badges++
        }
        log("car pictures: $logos logos, $badges badges in the first 40 Malayalam stations")
        assertTrue("some real logos", logos > 0); assertTrue("some badges", badges > 0)
        // anything else is refused
        assertNull(runCatching { ctx.contentResolver.openInputStream(android.net.Uri.parse("content://${ctx.packageName}.carart/etc/passwd")) }.getOrNull())
    }

    @Test fun t03_plays_and_car_next_previous() {
        val (list, i) = playSomething()
        val first = main { b.currentMediaItem!!.mediaId }
        main { b.seekToNextMediaItem() }
        assertTrue("next changes station", waitFor(5_000, "next") { b.currentMediaItem?.mediaId != first })
        val second = main { b.currentMediaItem!!.mediaId }
        log("next: ${first} -> ${second}")
        main { b.seekToPreviousMediaItem() }
        assertTrue("previous goes back (not restart)", waitFor(5_000, "previous") { b.currentMediaItem?.mediaId == first })
        assertTrue("plays again after previous", waitFor(25_000, "replay") { b.isPlaying })
        // the phone app's and widget's ⏭ / ⏮: wrap round at the ends of the list
        main { b.seekToDefaultPosition(b.mediaItemCount - 1) }
        assertTrue(waitFor(5_000, "at last") { b.currentMediaItemIndex == b.mediaItemCount - 1 })
        main { b.nextStation() }
        assertTrue("app ⏭ from the last goes to the first", waitFor(5_000, "wrap") { b.currentMediaItemIndex == 0 })
        main { b.prevStation() }
        assertTrue("app ⏮ from the first goes to the last", waitFor(5_000, "wrap back") { b.currentMediaItemIndex == b.mediaItemCount - 1 })
        // the car's and Bluetooth buttons (Android Auto talks to the player the older way, MediaControllerCompat)
        val compat = carController()
        compat.transportControls.skipToNext()
        assertTrue("car ⏭ from the last goes to the first", waitFor(5_000, "car wrap") { b.currentMediaItemIndex == 0 })
        compat.transportControls.skipToPrevious()
        assertTrue("car ⏮ goes back a station (not restart)", waitFor(5_000, "car prev") { b.currentMediaItemIndex == b.mediaItemCount - 1 })
        log("list ${list.size}, started at $i, wrap ok (app and car)")
    }

    @Test fun t04_lost_signal_comes_back() {
        playSomething()
        shell("cmd connectivity airplane-mode enable"); log("airplane mode ON")
        Thread.sleep(40_000)
        log("after 40 s without signal: playing=${main { b.isPlaying }} state=${main { b.playbackState }}")
        shell("cmd connectivity airplane-mode disable"); log("airplane mode OFF")
        assertTrue("plays again by itself once the signal is back", waitFor(60_000, "reconnect") { b.isPlaying })
        log("reconnected by itself")
    }

    @Test fun t05_short_dropout_is_bridged() {
        playSomething()
        shell("cmd connectivity airplane-mode enable"); Thread.sleep(6_000); shell("cmd connectivity airplane-mode disable")
        assertTrue("still or again playing after a 6 s drop-out", waitFor(30_000, "after short drop") { b.isPlaying })
    }

    @Test fun t06_resumes_after_another_apps_video() {
        playSomething()
        val am = ctx.getSystemService(AudioManager::class.java)
        val req = AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN)
            .setAudioAttributes(AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA).setContentType(AudioAttributes.CONTENT_TYPE_MOVIE).build())
            .setOnAudioFocusChangeListener { }.build()
        assertEquals(AudioManager.AUDIOFOCUS_REQUEST_GRANTED, am.requestAudioFocus(req))
        assertTrue("radio stops for the video", waitFor(5_000, "stop for video") { !b.playWhenReady })
        Thread.sleep(4_000)
        am.abandonAudioFocusRequest(req)
        assertTrue("radio comes back after the video", waitFor(20_000, "resume after video") { b.isPlaying })
        log("resumed after another app's sound")
    }

    @Test fun t07_own_pause_is_respected() {
        playSomething()
        main { b.pause() }
        Thread.sleep(15_000)
        assertFalse("stays paused", main { b.playWhenReady })
    }

    @Test fun t08_equaliser_on_off_keeps_playing() {
        playSomething()
        for ((on, preset) in listOf(true to "Bass boost", true to "Voice & news", true to "Normal", false to "Bass boost", true to "Classical", false to "Normal")) {
            Eq.save(ctx, on, preset, Eq.PRESETS[preset]!!)
            Thread.sleep(1_500)
            assertTrue("still playing with equaliser $on / $preset", main { b.isPlaying })
        }
        // rapid slider moves
        repeat(30) { k -> Eq.save(ctx, true, "Custom", intArrayOf(k % 12, -k % 12, 0, 3, -3)); Thread.sleep(40) }
        Thread.sleep(1_500)
        assertTrue("still playing after fast slider moves", main { b.isPlaying })
        Eq.save(ctx, false, "Normal", Eq.PRESETS["Normal"]!!)
    }

    @Test fun t09_visualiser_hears_the_music() {
        playSomething()
        Viz.watching = true
        try {
            Thread.sleep(3_000)
            val fresh = System.currentTimeMillis() - Viz.stamp < 1_000
            val level = Viz.bands.max(); val peak = Viz.peak
            log("visualiser: fresh=$fresh, loudest band=$level, loudest sample=$peak")
            assertTrue("sound levels arrive", fresh)
            // the bars follow the sound: loud sound gives tall bars, near silence low ones
            if (peak > 0.05f) assertTrue("bars rise with real sound (peak $peak, bars $level)", level > 0.3f)
            else log("the stream was nearly silent in the emulator (peak $peak): bars correctly stay low ($level)")
        } finally { Viz.watching = false }
    }

    @Test fun t10_alarm_rings_and_fades_in() {
        Alarm.all(ctx).forEach { Alarm.remove(ctx, it.id) }      // earlier tests' alarms, also cancelled with Android
        ctx.getSharedPreferences("alarm", 0).edit().clear().commit()
        val (list, i) = playSomething()
        val st = list[i]
        main { b.pause() }
        val ex = st.mediaMetadata.extras!!
        val station = Alarm.stationJson(Station(st.mediaId.removePrefix("st|").substringAfter(':'), ex.getString("station")!!, "",
            ex.getStringArrayList("streams")!!, col = st.mediaId.removePrefix("st|").substringBefore(':')), "English")
        main { b.sendCustomCommand(SessionCommand(PlaybackService.ALARM, Bundle.EMPTY),
            Bundle().apply { putString("station", station.toString()); putInt("fade", 30); putInt("volume", 80) }) }
        assertTrue("alarm starts the station", waitFor(25_000, "alarm") { b.isPlaying })
        // scheduling: next alarm is set with the system (exact alarms allowed for the test)
        shell("appops set ${ctx.packageName} SCHEDULE_EXACT_ALARM allow")
        val am = ctx.getSystemService(android.app.AlarmManager::class.java)
        val granted = Build.VERSION.SDK_INT < 31 || (0 until 40).any { am.canScheduleExactAlarms() || run { Thread.sleep(250); false } }
        log("exact alarms allowed: $granted")
        Alarm.save(ctx, Alarm.Setup(true, 6, 30, (2..6).toSet(), station, 60, 70))
        val next = ctx.getSystemService(android.app.AlarmManager::class.java).nextAlarmClock
        log("next alarm clock: ${next?.triggerTime}")
        assertNotNull("alarm is set with Android", next)
        Alarm.save(ctx, Alarm.load(ctx).copy(on = false))
        // Android updates its "next alarm" a moment after the cancel, so give it up to 5 s (failed once without, 20 Dec 2026)
        assertTrue("alarm off clears it", waitFor(5_000, "alarm cleared") { ctx.getSystemService(android.app.AlarmManager::class.java).nextAlarmClock == null })
    }

    // ---- 2.7: several alarms and the safety net
    private val dead = listOf("https://127.0.0.1:9/dead.mp3", "https://nothing.invalid/stream")
    private fun deadStation() = Alarm.stationJson(Station("deadtest", "Dead Test FM", "", dead, col = "english-news"), "English")
    private fun asStation(it: MediaItem): Station { val ex = it.mediaMetadata.extras!!; val k = it.mediaId.removePrefix("st|")
        return Station(k.substringAfter(':'), ex.getString("station")!!, "", ex.getStringArrayList("streams")!!, col = k.substringBefore(':')) }
    private fun lastLog() = AlarmLog.all(ctx).firstOrNull() ?: ""
    private fun ringing() = ctx.getSystemService(android.app.NotificationManager::class.java).activeNotifications.any { it.id == Alarm.NOTE_ID }

    @Test fun t14_dead_station_falls_back_to_a_favourite() {
        val (list, i) = playSomething(); main { b.pause() }
        val good = asStation(list[i])
        val keepFavs = Favs(ctx).all(); Favs(ctx).replaceAll(listOf(good))
        try {
            val t0 = System.currentTimeMillis()
            main { b.sendCustomCommand(SessionCommand(PlaybackService.ALARM, Bundle.EMPTY),
                Bundle().apply { putString("station", deadStation().toString()); putInt("fade", 0); putInt("volume", 80); putString("backup", "auto") }) }
            assertTrue("a favourite plays instead", waitFor(25_000, "backup plays") { b.isPlaying })
            val took = System.currentTimeMillis() - t0
            log("dead station → ${main { b.currentMediaItem?.mediaId }} in ${took} ms; log: ${AlarmLog.all(ctx).take(3)}")
            assertEquals("st|${good.key}", main { b.currentMediaItem?.mediaId })
            assertTrue("within 20 s", took < 20_000)
        } finally { Favs(ctx).replaceAll(keepFavs) }
    }

    @Test fun t15_nothing_plays_so_the_alarm_sound_rings_then_stop() {
        shell("pm grant ${ctx.packageName} android.permission.POST_NOTIFICATIONS")
        ctx.getSharedPreferences("alarm", 0).edit().clear().commit()
        Alarm.save(ctx, Alarm.Setup(true, 6, 0, Alarm.EVERY_DAY, deadStation(), 0, 60, id = 7, name = "Test", backup = "tone"))
        val t0 = System.currentTimeMillis()
        ctx.sendBroadcast(Intent(ctx, AlarmReceiver::class.java).setAction(AlarmReceiver.RING).putExtra("id", 7))
        // the safety net rings within 20 s of the alarm firing; Android can take a few seconds to deliver the alarm itself
        assertTrue("the alarm sound rings", waitFor(32_000, "tone") { lastLog().contains("tone") })
        log("tone after ${System.currentTimeMillis() - t0} ms; log: ${AlarmLog.all(ctx).take(4)}")
        assertTrue("Stop / Snooze notification is up", waitFor(5_000, "notification") { ringing() })
        assertFalse("no radio playing", main { b.isPlaying })
        ctx.sendBroadcast(Intent(ctx, AlarmReceiver::class.java).setAction(AlarmReceiver.STOP).putExtra("id", 7))
        assertTrue("Stop ends it", waitFor(10_000, "stopped") { lastLog().contains("stopped") })
        assertTrue("notification gone", waitFor(5_000, "notification gone") { !ringing() })
        assertTrue("still set for tomorrow", Alarm.byId(ctx, 7)!!.on)
        Alarm.remove(ctx, 7)
    }

    @Test fun t16_snooze_rings_again_in_ten_minutes() {
        ctx.getSharedPreferences("alarm", 0).edit().clear().commit()
        Alarm.save(ctx, Alarm.Setup(true, 6, 0, emptySet(), deadStation(), 0, 60, id = 8, backup = "tone"))
        ctx.sendBroadcast(Intent(ctx, AlarmReceiver::class.java).setAction(AlarmReceiver.RING).putExtra("id", 8))
        assertTrue("rings", waitFor(22_000, "tone") { lastLog().contains("tone") })
        assertFalse("a one-off alarm switches itself off", Alarm.byId(ctx, 8)!!.on)
        ctx.sendBroadcast(Intent(ctx, AlarmReceiver::class.java).setAction(AlarmReceiver.SNOOZE).putExtra("id", 8))
        assertTrue("snooze stops the sound", waitFor(10_000, "stopped") { lastLog().contains("stopped") })
        assertTrue("snooze is set", waitFor(5_000, "snooze set") { Alarm.snoozeSet(ctx, 8) })
        // the snoozed alarm rings even though the one-off is now off
        ctx.sendBroadcast(Intent(ctx, AlarmReceiver::class.java).setAction(AlarmReceiver.SNOOZED).putExtra("id", 8))
        assertTrue("snoozed alarm rings again", waitFor(22_000, "tone again") { lastLog().contains("tone") })
        ctx.sendBroadcast(Intent(ctx, AlarmReceiver::class.java).setAction(AlarmReceiver.STOP).putExtra("id", 8))
        assertTrue(waitFor(10_000, "stopped") { lastLog().contains("stopped") })
        Alarm.remove(ctx, 8)
    }

    @Test fun t17_several_alarms_android_rings_the_earliest() {
        shell("appops set ${ctx.packageName} SCHEDULE_EXACT_ALARM allow")
        val am = ctx.getSystemService(android.app.AlarmManager::class.java)
        (0 until 40).any { am.canScheduleExactAlarms() || run { Thread.sleep(250); false } }
        ctx.getSharedPreferences("alarm", 0).edit().clear().commit()
        val now = java.util.Calendar.getInstance()
        val a = Alarm.Setup(true, (now.get(java.util.Calendar.HOUR_OF_DAY) + 3) % 24, 10, Alarm.EVERY_DAY, null, 60, 70, id = 1, name = "Soon")
        val b2 = Alarm.Setup(true, (now.get(java.util.Calendar.HOUR_OF_DAY) + 7) % 24, 40, Alarm.EVERY_DAY, null, 60, 70, id = 2, name = "Later")
        Alarm.save(ctx, b2); Alarm.save(ctx, a)
        val want = Alarm.upcoming(java.util.Calendar.getInstance(), Alarm.all(ctx))!!
        val got = am.nextAlarmClock
        log("next alarm: want ${want.first.name} ${want.second.time}, Android has ${got?.triggerTime?.let { java.util.Date(it) }}")
        assertEquals("Soon", want.first.name)
        assertEquals(want.second.timeInMillis, got!!.triggerTime)
        Alarm.save(ctx, a.copy(on = false))
        val next = Alarm.upcoming(java.util.Calendar.getInstance(), Alarm.all(ctx))!!.second.timeInMillis
        waitFor(5_000, "Android's next alarm updates") { am.nextAlarmClock?.triggerTime == next }   // Android updates it a moment later
        assertEquals("the other one is next once the first is off", next, am.nextAlarmClock!!.triggerTime)
        Alarm.remove(ctx, 1); Alarm.remove(ctx, 2)
        waitFor(5_000, "no alarm left") { am.nextAlarmClock == null }
        assertNull("none left", am.nextAlarmClock)
    }

    @Test fun t18_quiet_check_before_the_alarm() {
        val (list, i) = playSomething(); main { b.pause() }
        val good = asStation(list[i])
        val ok = Alarm.streamAnswers(good.streams); val bad = Alarm.streamAnswers(dead)
        log("quiet check: working station $ok, dead one $bad")
        assertTrue(ok); assertFalse(bad)
    }

    @Test fun t19_known_down_goes_straight_to_the_backup() {
        val (list, i) = playSomething(); main { b.pause() }
        val good = asStation(list[i]); val other = asStation(list[(i + 1) % list.size])
        // the alarm's station "is down" (the check said so): the chosen backup plays first
        main { b.sendCustomCommand(SessionCommand(PlaybackService.ALARM, Bundle.EMPTY), Bundle().apply {
            putString("station", Alarm.stationJson(other, "English").toString()); putInt("fade", 0); putInt("volume", 80)
            putString("backup", Alarm.stationJson(good, "English").toString()); putBoolean("down", true) }) }
        assertTrue(waitFor(25_000, "backup plays") { b.isPlaying })
        assertEquals("st|${good.key}", main { b.currentMediaItem?.mediaId })
    }

    @Test fun t20_pausing_ends_the_alarm() {
        val (list, i) = playSomething(); main { b.pause() }
        main { b.sendCustomCommand(SessionCommand(PlaybackService.ALARM, Bundle.EMPTY), Bundle().apply {
            putString("station", Alarm.stationJson(asStation(list[i]), "English").toString()); putInt("fade", 0); putInt("volume", 80) }) }
        assertTrue(waitFor(25_000, "plays") { b.isPlaying })
        main { b.pause() }
        assertTrue("pause ends the alarm (no sound later)", waitFor(5_000, "stopped") { lastLog().contains("stopped") })
        Thread.sleep(22_000)
        assertFalse("no alarm sound after a pause", lastLog().contains("tone"))
        assertFalse(main { b.isPlaying })
    }

    // ---- his 7:50 alarm (21 Nov 2026): another app took the sound the moment it rang, and the alarm ended in silence
    @Test fun t22_alarm_survives_another_app_taking_the_sound() {
        val (list, i) = playSomething(); main { b.pause() }
        ctx.getSharedPreferences("alarmlog", 0).edit().clear().commit()
        main { b.sendCustomCommand(SessionCommand(PlaybackService.ALARM, Bundle.EMPTY), Bundle().apply {
            putString("station", Alarm.stationJson(asStation(list[i]), "English").toString()); putInt("fade", 0); putInt("volume", 80) }) }
        val am = ctx.getSystemService(AudioManager::class.java)
        val req = AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN)
            .setAudioAttributes(AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA).build())
            .setOnAudioFocusChangeListener { }.build()
        Thread.sleep(300)                                    // right as it starts, like at 7:50
        am.requestAudioFocus(req)
        try {
            assertTrue("the radio gave way to the other app", waitFor(5_000, "gave way") { !b.playWhenReady })
            assertTrue("the radio comes back or the alarm sound rings",
                waitFor(30_000, "alarm carries on") { b.isPlaying || AlarmLog.all(ctx).any { it.contains("tone") } })
            assertFalse("the alarm was not ended by the other app", AlarmLog.all(ctx).take(4).any { it.endsWith("stopped") })
            log("alarm after another app took the sound: playing=${main { b.isPlaying }}, log=${AlarmLog.all(ctx).take(4)}")
        } finally {
            am.abandonAudioFocusRequest(req)
            main { b.sendCustomCommand(SessionCommand(PlaybackService.ALARM_STOP, Bundle.EMPTY), Bundle.EMPTY) }
            Thread.sleep(1_000)
        }
    }

    // ---- "Jost should be the base font" (21 Nov 2026): in Malayalam, Jost for English and numbers, Manjari for Malayalam
    @Test fun t23_malayalam_keeps_jost_for_english() {
        Theme.load(ctx)
        val mixed = MixedFonts.with(FONTS.first { it.id == "jost" })
        log("mixed Jost + Manjari font built: ${mixed != null} (Android ${Build.VERSION.SDK_INT})")
        if (Build.VERSION.SDK_INT >= 29) assertNotNull("Jost with Manjari for Malayalam letters", mixed)
    }

    // ---- his 8:52 alarm (21 Nov 2026): woken in the background, the player was refused the sound (Android 15+ rule)
    // and frozen. Now the alarm starts the player as a foreground service first.
    @Test fun t24_alarm_from_the_background_plays_as_a_foreground_service() {
        val (list, i) = playSomething(); main { b.pause() }
        ctx.getSharedPreferences("alarmlog", 0).edit().clear().commit()
        val st = Alarm.stationJson(asStation(list[i]), "English")
        val a = Alarm.fresh(ctx).copy(days = emptySet(), station = st, fadeSec = 0, volume = 80)
        Alarm.save(ctx, a)
        shell("input keyevent KEYCODE_HOME"); Thread.sleep(1_500)          // the app in the background, like at 8:52
        try {
            ctx.sendBroadcast(android.content.Intent(ctx, AlarmReceiver::class.java).setAction(AlarmReceiver.RING).putExtra("id", a.id))
            assertTrue("the alarm's station plays", waitFor(30_000, "alarm from background") { b.isPlaying })
            val fg = shell("dumpsys activity services ${ctx.packageName}/com.ranjithkb.radionative.PlaybackService")
            log("alarm from background: log=${AlarmLog.all(ctx).take(4)}; foreground=${fg.contains("isForeground=true")}")
            assertTrue("the player runs as a foreground service", fg.contains("isForeground=true"))
            assertFalse("Android didn't take the sound away", AlarmLog.all(ctx).any { it.contains("another app took the sound") })
        } finally {
            main { b.sendCustomCommand(SessionCommand(PlaybackService.ALARM_STOP, Bundle.EMPTY), Bundle.EMPTY) }
            Thread.sleep(1_000); Alarm.remove(ctx, a.id)
        }
    }

    // ---- his car bug (Nov 2026): after pressing pause, the radio started again by itself
    @Test fun t21_pause_stays_paused() {
        playSomething()
        main { b.pause() }
        assertTrue(waitFor(5_000, "paused") { !b.isPlaying })
        main { b.pause() }                                  // pressing pause again (car screens can lag): still fine
        Thread.sleep(45_000)                                // long enough for any reconnect / resume helper to fire
        assertFalse("still paused 45 s later", main { b.playWhenReady })
        log("play log: ${PlayLog.all(ctx).take(6)}")
        assertTrue("the pause is in the play log", PlayLog.all(ctx).any { it.contains("pause by") })
    }

    @Test fun t11_widget_play_button() {
        playSomething(); main { b.pause() }
        assertTrue(waitFor(5_000, "paused") { !b.isPlaying })
        ctx.sendBroadcast(Intent(ctx, VelvetWidget::class.java).setAction(VelvetWidget.PLAY))
        assertTrue("widget ▶ starts playing", waitFor(25_000, "widget play") { b.isPlaying })
        ctx.sendBroadcast(Intent(ctx, VelvetWidget::class.java).setAction(VelvetWidget.PLAY))
        assertTrue("widget ⏸ pauses", waitFor(8_000, "widget pause") { !b.isPlaying })
        val p = ctx.getSharedPreferences("widget", 0)
        log("widget shows: ${p.getString("station", null)} playing=${p.getBoolean("playing", true)}")
        assertNotNull(p.getString("station", null))
    }

    @Test fun t12_crash_report_saved_and_sent() {
        Crash.record(ctx, IllegalStateException("TEST crash from the automated device check — please delete"))
        assertTrue(ctx.getSharedPreferences("crash", 0).contains("error"))
        main { Crash.sendSaved(ctx, kotlinx.coroutines.GlobalScope) }
        assertTrue("sent and cleared", waitFor(30_000, "crash sent") { !ctx.getSharedPreferences("crash", 0).contains("error") })
    }

    @Test fun t13_stats_and_logos_files_load() {
        val d = kotlinx.coroutines.runBlocking { Stats.get(ctx) }
        assertNotNull("station-stats.json loads", d); log("stats: ${d!!.week.size} heard, ${d.ratings.size} rated")
        assertNotNull("logo list has Radio Macfast", CarArt.logoUrl(ctx, "malayalam:radiomacfast"))
    }

    // ---------------- 2.10: every bug reported so far gets a check here, so it can't come back

    /** Tester's car bug (25 Nov 2026): ⏭ in Favourites played the next Velvet Selection station instead. */
    @Test fun t25_car_next_stays_in_favourites() {
        val ml = children("col|malayalam").take(6)
        val st = runBlockingStations("malayalam").filter { s -> ml.any { it.mediaId.endsWith(":" + s.id) } }.take(4)
        assertTrue("4 favourites to test with", st.size == 4)
        Favs(ctx).replaceAll(st)
        val favs = children("favs")
        log("car favourites: ${favs.map { it.mediaId }}")
        assertEquals(4, favs.count { it.mediaMetadata.isPlayable == true })
        val compat = carController()
        compat.transportControls.playFromMediaId(favs[1].mediaId, null)
        assertTrue("2nd favourite is on", waitFor(10_000, "fav 2") { b.currentMediaItem?.mediaId?.endsWith(":" + st[1].id) == true })
        compat.transportControls.skipToNext()
        assertTrue("⏭ goes to the 3rd favourite", waitFor(8_000, "fav 3") { b.currentMediaItem?.mediaId?.endsWith(":" + st[2].id) == true })
        compat.transportControls.skipToPrevious()
        assertTrue("⏮ back to the 2nd favourite", waitFor(8_000, "fav 2 again") { b.currentMediaItem?.mediaId?.endsWith(":" + st[1].id) == true })
        assertEquals("the queue is the favourites only", 4, main { b.mediaItemCount })
        // the same station shown in the Malayalam list must play inside that list, not favourites
        val inLang = children("col|malayalam").first { it.mediaId.endsWith(":" + st[1].id) }
        compat.transportControls.playFromMediaId(inLang.mediaId, null)
        assertTrue("from a language list the queue is that language", waitFor(10_000, "lang queue") { b.mediaItemCount > 4 })
        Favs(ctx).replaceAll(emptyList())
    }
    private fun runBlockingStations(col: String) = kotlinx.coroutines.runBlocking { Repo.stations(ctx, col) }

    /** Tester's idea (25 Nov 2026), even volume: switching it on and off never stops the sound. */
    @Test fun t26_even_volume_on_off_keeps_playing() {
        playSomething()
        listOf(true, false, true, false, true).forEach { on ->
            EvenVolume.set(ctx, on); Thread.sleep(1_500)
            assertTrue("still playing with even volume $on", main { b.isPlaying })
        }
        main { b.seekToNextMediaItem() }
        assertTrue("next station plays with even volume on", waitFor(25_000, "next with even volume") { b.isPlaying })
    }

    /** "Connecting…" for ever (2.10): a stream that answers but never sends sound must not hang the player. */
    @Test fun t27_silent_stream_moves_to_the_next_link() {
        val server = java.net.ServerSocket(0)
        val t = Thread { try { while (!server.isClosed) { val c = server.accept()
            Thread { runCatching { c.getOutputStream().write("HTTP/1.1 200 OK\r\nContent-Type: audio/mpeg\r\n\r\n".toByteArray()); c.getOutputStream().flush()
                Thread.sleep(120_000); c.close() } }.start() } } catch (e: Exception) { } }.apply { isDaemon = true; start() }
        try {
            val (list, i) = playSomething()
            val good = main { b.currentMediaItem!! }
            val streams = good.mediaMetadata.extras!!.getStringArrayList("streams")!!
            val silent = "http://127.0.0.1:${server.localPort}/silent.mp3"
            val st = Station("silenttest", "Silent test", "", listOf(silent) + streams, "english-news")
            main { b.setMediaItem(st.toItem("English")); b.prepare(); b.play() }
            assertTrue("after ~25 s of silence the next link plays", waitFor(70_000, "fallback link") { b.isPlaying })
            log("play log: ${PlayLog.all(ctx).take(5)}")
            assertTrue(PlayLog.all(ctx).any { it.contains("still connecting") })
            // only the silent link: it gives up and pauses instead of 'Connecting…' for ever
            val only = Station("silentonly", "Silent only", "", listOf(silent), "english-news")
            main { b.setMediaItem(only.toItem("English")); b.prepare(); b.play() }
            assertTrue("gives up and pauses", waitFor(90_000, "give up") { !b.playWhenReady })
            log("list ${list.size} at $i")
        } finally { server.close() }
    }

    /** Tester's idea (24 Nov 2026), your own station: it plays, sits in the car's Favourites, and stays off the account. */
    @Test fun t28_own_station_plays_and_shows_in_the_car() {
        playSomething()
        val link = main { b.currentMediaItem!!.mediaMetadata.extras!!.getStringArrayList("streams")!!.first() }
        main { b.pause() }
        val mine = OwnStations.add(ctx, "My test station", link)
        Favs(ctx).replaceAll(listOf(mine))
        val favs = children("favs")
        assertTrue("own station is in the car's Favourites", favs.any { it.mediaId.endsWith("$MINE:${mine.id}") })
        assertEquals("loads like any list", mine.id, runBlockingStations(MINE).single().id)
        val compat = carController()
        compat.transportControls.playFromMediaId(favs.first { it.mediaId.endsWith(mine.id) }.mediaId, null)
        assertTrue("own station plays", waitFor(25_000, "own plays") { b.isPlaying })
        OwnStations.remove(ctx, mine.id); Favs(ctx).replaceAll(emptyList())
    }

    /** Tester's idea (26 Nov 2026): "Play the last station on opening" — the RESUME command starts the last station. */
    @Test fun t29_resume_last_station() {
        playSomething()
        val last = main { b.currentMediaItem!!.mediaId }
        main { b.stop(); b.clearMediaItems() }
        assertTrue(waitFor(5_000, "cleared") { b.mediaItemCount == 0 })
        main { b.sendCustomCommand(SessionCommand(PlaybackService.RESUME, Bundle.EMPTY), Bundle.EMPTY) }
        assertTrue("the last station starts again", waitFor(25_000, "resume") { b.isPlaying && b.currentMediaItem?.mediaId == last })
        // the lock-screen / notification player opens the app when tapped (he asked, 26 Nov 2026)
        assertNotNull("tapping the lock-screen player opens the app", main { b.sessionActivity })
    }

    /** Tester on a car screen (26 Nov 2026): Back closed the app. Now Favourites → Stations first; leaving needs two Backs. */
    /** 2.10: the app opens on Home; Back on Home shows the note, a second Back leaves. (Other tabs go back to Home:
     *  the same one-line rule, checked by the screens tests.) */
    @Test fun t30_back_goes_back_before_leaving() {
        Tour.done(ctx); Welcome.done(ctx)                                               // the first-run tour opens on Stations and catches Back itself
        val sc = androidx.test.core.app.ActivityScenario.launch(MainActivity::class.java)
        try {
            Thread.sleep(3_000)
            fun back() { sc.onActivity { it.onBackPressedDispatcher.onBackPressed() }; Thread.sleep(600) }
            back()
            assertEquals("one Back on Home only shows the note", "note", BackStep.last)
            assertEquals("the app is still open", androidx.lifecycle.Lifecycle.State.RESUMED, sc.state)
            back()
            assertEquals("a second Back within 2.5 s leaves", "leave", BackStep.last)
            log("after leaving, the screen is ${sc.state}")
        } finally { sc.close() }
    }
    private fun waitForState(sc: androidx.test.core.app.ActivityScenario<MainActivity>): Boolean {
        repeat(20) { if (sc.state != androidx.lifecycle.Lifecycle.State.RESUMED) return true; Thread.sleep(250) }
        return false
    }

    /** Tester on a Pioneer screen (26 Nov 2026): Favourites set to Tiles still showed as a list in Android Auto. */
    @Test fun t31_car_favourites_follow_tiles_setting() {
        val prefs = Theme.prefs(ctx)
        prefs.edit().putBoolean("favTiles", true).commit()
        var favs = children("root").first { it.mediaId == "favs" }
        assertEquals("tiles asked for", PlaybackService.STYLE_GRID, favs.mediaMetadata.extras?.getInt(PlaybackService.CONTENT_STYLE_PLAYABLE))
        prefs.edit().putBoolean("favTiles", false).commit()
        favs = children("root").first { it.mediaId == "favs" }
        assertEquals("list asked for", PlaybackService.STYLE_LIST, favs.mediaMetadata.extras?.getInt(PlaybackService.CONTENT_STYLE_PLAYABLE))
    }

    /** He turned on "Play the last station on opening", left the app, cleared the notification, opened it: nothing. */
    @Test fun t32_play_last_station_on_opening() {
        Tour.done(ctx); Welcome.done(ctx)
        playSomething()
        val last = main { b.currentMediaItem!!.mediaId }
        Theme.prefs(ctx).edit().putBoolean("autoPlay", true).commit()
        try {
            // 1) nothing loaded (notification cleared): a fresh open brings back the last station
            main { b.stop(); b.clearMediaItems() }
            assertTrue(waitFor(5_000, "cleared") { b.mediaItemCount == 0 })
            AutoPlayLog.last = ""
            var sc = androidx.test.core.app.ActivityScenario.launch(MainActivity::class.java)
            assertTrue("a fresh open starts the last station", waitFor(30_000, "autoplay fresh") { b.isPlaying && b.currentMediaItem?.mediaId == last })
            assertEquals("resume", AutoPlayLog.last)
            sc.close()
            // 2) paused with the station still loaded, app opened again: it plays
            main { b.pause() }
            assertTrue(waitFor(5_000, "paused") { !b.isPlaying })
            AutoPlayLog.last = ""
            sc = androidx.test.core.app.ActivityScenario.launch(MainActivity::class.java)
            assertTrue("opening while paused plays", waitFor(25_000, "autoplay paused") { b.isPlaying })
            assertEquals("play", AutoPlayLog.last)
            sc.close()
            // 3) switched off: opening the app does nothing
            main { b.pause() }
            Theme.prefs(ctx).edit().putBoolean("autoPlay", false).commit()
            sc = androidx.test.core.app.ActivityScenario.launch(MainActivity::class.java)
            Thread.sleep(6_000)
            assertFalse("off means off", main { b.isPlaying })
            sc.close()
        } finally { Theme.prefs(ctx).edit().putBoolean("autoPlay", false).commit() }
    }

    /** Chandu, Dec 2026: on a very slow network in the car the station list stayed empty while the app waited for the
     *  download. An old saved list must come back at once (and a junk download must never replace it). */
    @Test fun t33_old_saved_list_opens_at_once() {
        val f = java.io.File(ctx.cacheDir, "st-zz-test.js")
        f.writeText("window.STATIONS = [{\"id\":\"one\",\"name\":\"Saved One\",\"streams\":[\"https://example.com/a.mp3\"]}];")
        f.setLastModified(System.currentTimeMillis() - 7L * 24 * 3600_000)        // a week old
        try {
            val t0 = System.currentTimeMillis()
            val l = kotlinx.coroutines.runBlocking { Repo.stations(ctx, "zz-test") }
            val ms = System.currentTimeMillis() - t0
            assertEquals("the saved list comes back", listOf("Saved One"), l.map { it.name })
            assertTrue("without waiting for the network ($ms ms)", ms < 1_500)
            Thread.sleep(3_000)     // the background refresh (this list doesn't exist on the site) must leave it alone
            assertTrue("a failed refresh keeps the saved list", f.readText().contains("Saved One"))
        } finally { f.delete() }
    }

    /** His report, 2 Dec 2026: changing the app language flashed the whole screen black. The screen must now stay the
     *  same one (no restart), keep its place, and just show the new words. */
    @Test fun t34_language_change_keeps_the_screen() {
        Tour.done(ctx); Welcome.done(ctx)
        val sc = androidx.test.core.app.ActivityScenario.launch(MainActivity::class.java)
        try {
            Thread.sleep(2_500)
            var first = 0; sc.onActivity { first = System.identityHashCode(it) }
            for (lang in listOf("ml", "hi", "en")) {
                sc.onActivity { Lang.set(it, lang) }
                Thread.sleep(2_000)
                var now = 0; sc.onActivity { now = System.identityHashCode(it) }
                assertEquals("$lang: the language is set", lang, Lang.code)
                assertEquals("$lang: the screen was not restarted (that is what flashed)", first, now)
                assertEquals(androidx.lifecycle.Lifecycle.State.RESUMED, sc.state)
            }
            // leaving the app hands the choice to the phone (Settings → Apps → Language shows it too)
            sc.onActivity { Lang.set(it, "ml") }
            sc.moveToState(androidx.lifecycle.Lifecycle.State.CREATED)
            Thread.sleep(1_500)
            if (android.os.Build.VERSION.SDK_INT >= 33) assertEquals("the phone knows the app is in Malayalam", "ml",
                ctx.getSystemService(android.app.LocaleManager::class.java).applicationLocales.get(0)?.language)
        } finally { Lang.set(ctx, "en"); Lang.applyToPhone(ctx); sc.close() }
    }

    /** 2.10: "listening now" and hearts really reach the shared database and come back (the live service, not a
     *  copy). The test station's records are removed again at the end. */
    @Test fun t35_listening_now_and_hearts_reach_the_database() {
        val key = "malayalam:zz-ci-test"
        kotlinx.coroutines.runBlocking {
            Live.beat(ctx, key)
            var n = 0
            // the Worker keeps its counts for 60 s, so a change can take over a minute to show
            for (i in 0 until 60) { n = Live.countsFresh()[key] ?: 0; if (n > 0) break; Thread.sleep(1500) }
            log("listening now for the test station: $n")
            assertTrue("this phone counts as listening", n >= 1)
            Live.stop(ctx)
            var gone = false
            for (i in 0 until 60) { gone = (Live.countsFresh()[key] ?: 0) == 0; if (gone) break; Thread.sleep(1500) }
            assertTrue("stopping takes it away", gone)
            assertTrue("a heart is saved", Hearts.setChecked(ctx, key, true))
            assertTrue("and taken back", Hearts.setChecked(ctx, key, false))
        }
    }

    // His report (4 Dec 2026): after a call the sound was scratchy for a couple of seconds. Now the radio stays silent
    // while the phone is still in call mode, then fades in.
    @Test fun t36_after_a_call_it_waits_for_the_phone_then_fades_in() {
        playSomething()
        val am = ctx.getSystemService(AudioManager::class.java)
        val call = AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT)
            .setAudioAttributes(AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_VOICE_COMMUNICATION)
                .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build())
            .setOnAudioFocusChangeListener { }.build()
        try {
            am.mode = AudioManager.MODE_IN_COMMUNICATION
            assertEquals(AudioManager.AUDIOFOCUS_REQUEST_GRANTED, am.requestAudioFocus(call))
            Thread.sleep(4_000)
            am.abandonAudioFocusRequest(call)              // the call app lets go while the phone is still in call mode
            Thread.sleep(2_000)
            log("still in call mode: volume " + main { b.volume })
            assertTrue("silent while the phone is still in call mode", main { b.volume } < 0.01f)
            am.mode = AudioManager.MODE_NORMAL
            assertTrue("fades back to full", waitFor(5_000, "fade in") { b.volume > 0.99f })
            assertTrue("still playing", main { b.isPlaying })
        } finally { am.mode = AudioManager.MODE_NORMAL; am.abandonAudioFocusRequest(call) }
    }
}
