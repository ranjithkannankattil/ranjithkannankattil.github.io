"""Smoke test of the exact app people install (shrunk release build) on the emulator.

The full device suite drives the player library by its class names, which code shrinking renames, so it runs on the
normal build. This script instead treats the shrunk app like a person would: open it, tap a station, check Android
says it is playing, turn the phone on its side, pause with the media button, and check nothing crashed.
Usage: python3 scripts/smoke_test.py <apk>
"""
import re, subprocess, sys, time

PKG = "com.ranjithkb.radio"
apk = sys.argv[1]


def sh(cmd, check=False):
    r = subprocess.run(cmd, shell=True, capture_output=True, text=True)
    if check and r.returncode:
        sys.exit(f"FAILED: {cmd}\n{r.stdout}\n{r.stderr}")
    return r.stdout


def nodes():
    sh("adb shell uiautomator dump /sdcard/ui.xml")
    xml = sh("adb shell cat /sdcard/ui.xml")
    out = []
    for m in re.finditer(r'<node [^>]*>', xml):
        n = m.group(0)
        b = re.search(r'bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"', n)
        if not b:
            continue
        text = (re.search(r' text="([^"]*)"', n) or [None, ""])[1]
        desc = (re.search(r'content-desc="([^"]*)"', n) or [None, ""])[1]
        out.append((text, desc, tuple(int(x) for x in b.groups())))
    return out


def tap(b):
    sh(f"adb shell input tap {(b[0] + b[2]) // 2} {(b[1] + b[3]) // 2}")


def state():
    """Our session's playback state from Android (3 = playing, 2 = paused), or None."""
    # Android 14 writes "state=PlaybackState {state=PLAYING(3), …"; older ones "state=PlaybackState {state=3, …"
    d = sh("adb shell dumpsys media_session")
    i = d.find(PKG)
    if i < 0:
        return None
    m = re.search(r"state=PlaybackState \{state=(?:[A-Z_]+\()?(\d+)", d[i:i + 6000])
    return int(m.group(1)) if m else None


def screen(note):
    """What is on screen, as text, plus a picture in the results (to tell a test slip from an app fault)."""
    ns = nodes()
    print(f"--- screen ({note}):")
    for t, d, b in ns:
        if t or d:
            print(f"   {t!r} {d!r} {b}")
    sh(f"adb exec-out screencap -p > /tmp/smoke-{note.replace(' ', '-')}.png")


def wait(what, cond, secs):
    end = time.time() + secs
    while time.time() < end:
        if cond():
            print("ok:", what); return
        time.sleep(2)
    crash_check()
    screen("failed")
    sys.exit(f"FAILED: {what} (waited {secs} s)")


def crash_check():
    log = sh("adb logcat -d -b crash")
    if f"Process: {PKG}" in log:
        print(log[-6000:])
        sys.exit("FAILED: the shrunk app crashed")


sh(f"adb uninstall {PKG}")
sh(f"adb install -r -g '{apk}'", check=True)
sh("adb logcat -b crash -c")
sh("adb shell settings put system accelerometer_rotation 0; adb shell settings put system user_rotation 0")
sh(f"adb shell am start -W -n {PKG}/com.ranjithkb.radionative.MainActivity", check=True)
time.sleep(8)

# the one-time welcome (it can appear a little after Home, once the language list has loaded) and any note on top:
# act on whatever is showing until Home stays clear of them for a while
def texts(ns):
    return {t.lower() for t, d, b in ns}

def tap_text(ns, label):
    hit = [b for t, d, b in ns if t.lower() == label]
    if hit:
        tap(hit[-1]); time.sleep(2)
    return bool(hit)

end, clear_since, seen = time.time() + 120, None, False
while time.time() < end:
    ns = nodes(); tx = texts(ns)
    if "choose your language" in tx:                          # step 0: the app's language (English is fine)
        seen = True; clear_since = None; tap_text(ns, "next"); continue
    if "tap at least one language" in tx:                     # step 1: tick Malayalam first
        seen = True; clear_since = None; tap_text(ns, "malayalam"); continue
    if "start listening" in tx:
        seen = True; clear_since = None; tap_text(ns, "start listening"); continue
    if any(x in tx for x in ("which languages do you listen in?", "simple", "full")) and "next" in tx:
        seen = True; clear_since = None; tap_text(ns, "next"); continue
    if any(tap_text(ns, x) for x in ("not now", "no thanks", "skip", "ok")):   # "ok": a note with no link
        clear_since = None; continue
    if "home" in tx and "stations" in tx:
        clear_since = clear_since or time.time()
        if time.time() - clear_since > (6 if seen else 20):
            break
    time.sleep(2)
screen("after welcome")

# the station list (Malayalam by default) must fill in: a row has a heart "Add … to favourites"
heart = []
def has_rows():
    global heart
    heart = [b for t, d, b in nodes() if re.match(r"(Add|Remove) .+ (to|from) favourites", d)]
    return bool(heart)
# the app opens on Home; the full list with hearts is on Stations
if not has_rows():
    for _ in range(5):
        tab = [b for t, d, b in nodes() if t.lower() == "stations" or d.lower() == "stations"]
        if tab:
            tap(tab[-1]); time.sleep(3); break
        time.sleep(1)
wait("the station list shows stations", has_rows, 60)

# tap the row (left of its heart) to play
b = heart[0]
sh(f"adb shell input tap {max(40, b[0] - 300)} {(b[1] + b[3]) // 2}")
wait("Android reports the station playing", lambda: state() == 3, 45)
time.sleep(5)
crash_check()

# phone on its side (the two-column player and the rail layout), then back
sh("adb shell settings put system user_rotation 1"); time.sleep(5)
crash_check()
wait("still playing on its side", lambda: state() == 3, 20)
sh("adb shell settings put system user_rotation 0"); time.sleep(3)

# the media button (car / headphones): pause only pauses, play only plays
sh("adb shell cmd media_session dispatch pause")
wait("media button pauses", lambda: state() == 2, 20)
sh("adb shell cmd media_session dispatch play")
wait("media button plays again", lambda: state() == 3, 45)

crash_check()

# a picture of Home with its big logo tiles, for checking the logos by eye (his ask, 30 Dec 2026); never fails the test
try:
    tab = [b for t, d, b in nodes() if t.lower() == "home" or d.lower() == "home"]
    if tab:
        tap(tab[-1]); time.sleep(10); screen("home")
except Exception as e:
    print("home picture skipped:", e)
# and the big player (its new Back to / home-screen row, 2.13), opened from the mini player; never fails the test
try:
    mini = [b for t, d, b in nodes() if t.lower() in ("live radio", "connecting…")]
    if mini:
        tap(mini[-1]); time.sleep(6); screen("player")
        sh("adb shell input keyevent KEYCODE_BACK"); time.sleep(2)
except Exception as e:
    print("player picture skipped:", e)
print("SMOKE TEST PASSED on the shrunk app")
