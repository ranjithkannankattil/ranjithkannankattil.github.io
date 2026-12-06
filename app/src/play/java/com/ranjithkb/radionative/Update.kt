package com.ranjithkb.radionative

import android.app.Activity
import android.content.Context
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import com.google.android.play.core.appupdate.AppUpdateManagerFactory
import com.google.android.play.core.appupdate.AppUpdateOptions
import com.google.android.play.core.install.InstallStateUpdatedListener
import com.google.android.play.core.install.model.AppUpdateType
import com.google.android.play.core.install.model.InstallStatus
import com.google.android.play.core.install.model.UpdateAvailability

/**
 * Google Play's in-app update (2.10.3, his ask 6 Dec 2026: fixes reach people sooner). When a newer version is on Play,
 * Google's own sheet offers it; it downloads in the background while the radio plays, then a small bar says
 * "A new version is ready · Restart". Asked at most once every 2 days for the same version. Nothing happens on the
 * website build (no Play).
 */
object PlayUpdate {
    var ready by mutableStateOf(false)
        private set
    private const val GAP_MS = 2L * 24 * 60 * 60 * 1000
    private var listening = false

    /** Pure: ask again for this version? Not if it was offered less than [GAP_MS] ago. */
    fun dueFor(lastVersion: Int, lastAt: Long, version: Int, now: Long) = version != lastVersion || now - lastAt >= GAP_MS

    fun check(act: Activity) {
        val m = runCatching { AppUpdateManagerFactory.create(act) }.getOrNull() ?: return
        if (!listening) {
            listening = true
            m.registerListener(InstallStateUpdatedListener { st -> if (st.installStatus() == InstallStatus.DOWNLOADED) ready = true })
        }
        m.appUpdateInfo.addOnSuccessListener { info ->
            if (info.installStatus() == InstallStatus.DOWNLOADED) { ready = true; return@addOnSuccessListener }
            if (info.updateAvailability() != UpdateAvailability.UPDATE_AVAILABLE || !info.isUpdateTypeAllowed(AppUpdateType.FLEXIBLE)) return@addOnSuccessListener
            val p = act.getSharedPreferences("update", Context.MODE_PRIVATE)
            val v = info.availableVersionCode(); val now = System.currentTimeMillis()
            if (!dueFor(p.getInt("version", 0), p.getLong("at", 0), v, now)) return@addOnSuccessListener
            p.edit().putInt("version", v).putLong("at", now).apply()
            runCatching {
                @Suppress("DEPRECATION")
                m.startUpdateFlowForResult(info, act, AppUpdateOptions.newBuilder(AppUpdateType.FLEXIBLE).build(), 4711)
            }
        }
    }

    /** Restart into the new version (Play installs it and opens the app again). */
    fun restart(ctx: Context) { runCatching { AppUpdateManagerFactory.create(ctx).completeUpdate() } }
}
