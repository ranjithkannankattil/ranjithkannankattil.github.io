#!/bin/bash
# Drives Radio Velvet Dev on an Android TV emulator with the remote's keys and saves screenshots + a video.
set -x
OUT=/tmp/tv; mkdir -p $OUT
PKG=com.ranjithkb.radio   # this test build has the normal app id
APK=$(ls app/build/outputs/apk/play/debug/*.apk | head -1)
adb install -r "$APK"
sleep 5
adb shell cmd package query-activities -a android.intent.action.MAIN -c android.intent.category.LEANBACK_LAUNCHER > $OUT/tv-launcher.txt
adb shell dumpsys package $PKG > $OUT/package.txt
shot() { adb exec-out screencap -p > $OUT/$1.png; }
key() { adb shell input keyevent "$1"; sleep "${2:-2}"; }
adb shell screenrecord --bit-rate 4000000 --time-limit 170 /sdcard/tv.mp4 &
REC=$!
sleep 2
# open it the way the TV's home screen does
adb shell am start -W -a android.intent.action.MAIN -c android.intent.category.LEANBACK_LAUNCHER -n $PKG/com.ranjithkb.radionative.TvActivity
sleep 15; shot 01-home
key DPAD_RIGHT; key DPAD_RIGHT; shot 02-right
key DPAD_DOWN 3; shot 03-down
key DPAD_DOWN 3; shot 04-down-again
key DPAD_UP 3; shot 04b-up-same-tile          # 2.10.2: must be the same tile as 03-down (his "path doesn't retrace")
key DPAD_UP 3; shot 04c-up-again-same-tile    # and back on the tile from 02-right
key DPAD_LEFT; key DPAD_LEFT; shot 05-back-to-first
key DPAD_CENTER 20; shot 06-player
adb shell dumpsys media_session > $OUT/media-session.txt
key DPAD_RIGHT; key DPAD_CENTER 15; shot 07-next-station
key DPAD_LEFT; key DPAD_CENTER 5; shot 08-paused
key DPAD_CENTER 10; shot 09-playing-again
# quick presses, like a real remote: Next three times fast, then Previous twice fast — the player must stay on screen
key DPAD_RIGHT 1; adb shell input keyevent DPAD_CENTER DPAD_CENTER DPAD_CENTER; sleep 6; shot 09b-quick-next
key DPAD_LEFT 0.3; key DPAD_LEFT 0.3; adb shell input keyevent DPAD_CENTER DPAD_CENTER; sleep 6; shot 09c-quick-previous
key BACK 3; shot 10-back-to-rows      # the card it played from is the one lit
key BACK 4; adb shell dumpsys media_session > $OUT/media-session-after-exit.txt; shot 10b-after-back-exit   # radio stopped, app closed
adb shell am start -W -a android.intent.action.MAIN -c android.intent.category.LEANBACK_LAUNCHER -n $PKG/com.ranjithkb.radionative.TvActivity; sleep 8
# 2.10.2: opening the phone screen on a TV (Fire TV's Downloader "Open" does this) must land in the TV app
adb shell am start -W -n $PKG/com.ranjithkb.radionative.MainActivity; sleep 8; shot 10c-phone-screen-opens-tv-app
adb shell dumpsys activity activities | grep -E "topResumedActivity|mResumedActivity" > $OUT/after-phone-screen.txt
# 2.10.2: the page buttons at the top — Favourites, Settings (sleep timer), Info — and Back to the stations
key DPAD_UP 2; shot 13-page-buttons
key DPAD_RIGHT; key DPAD_CENTER 3; shot 14-favourites
key DPAD_UP; key DPAD_RIGHT; key DPAD_CENTER 3; shot 15-settings
key DPAD_DOWN; key DPAD_RIGHT; key DPAD_CENTER 2; shot 16-sleep-15-min
key DPAD_UP; key DPAD_UP; key DPAD_UP 1; key DPAD_RIGHT; key DPAD_CENTER 3; shot 17-info
key BACK 3; shot 18-back-to-stations
key HOME 6; shot 11-tv-home-screen
adb shell am start -a android.settings.APPLICATION_SETTINGS >/dev/null 2>&1; sleep 1; key HOME 2
adb shell am start -n com.google.android.tvlauncher/.appsview.AppsViewActivity >/dev/null 2>&1 || true; sleep 6; shot 12-tv-apps
kill $REC; sleep 5
adb pull /sdcard/tv.mp4 $OUT/tv.mp4
adb logcat -d -s VELVET-PLAY:I AndroidRuntime:E ExoPlayerImpl:E > $OUT/log.txt || true
exit 0
