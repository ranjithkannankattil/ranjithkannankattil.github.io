package com.ranjithkb.radionative

import android.app.Activity
import android.content.Context

/** The website APK isn't installed from Google Play, so there's no in-app update. */
object PlayUpdate {
    val ready = false
    fun dueFor(lastVersion: Int, lastAt: Long, version: Int, now: Long) = false
    fun check(act: Activity) {}
    fun restart(ctx: Context) {}
}
