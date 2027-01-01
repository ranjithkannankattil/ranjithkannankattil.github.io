# ranjithkb.com — notes for Claude

Ranjith Kannankattil's personal "master site": writing, photography, publications, and a set of
everyday tools (Radio, Movies, Trip planner, Workbench tools, an expat guide for Milan).
Plain HTML/CSS/JS served by GitHub Pages from `main` (no build step); custom domain ranjithkb.com
(DNS on Cloudflare, registered at Namecheap). README.md has the file-by-file structure.

## Rules the owner has set (don't break these)
- **No personal email or phone anywhere** on the site or in public repo files. The only contact is
  `hello@ranjithkb.com` (Cloudflare Email Routing).
- **CV page stays hidden** (unlinked from nav and Home, `noindex`) until he asks to bring it back.
  Its wording stays neutral ("international experience", "right to work in India and the UK").
- **Keep the existing design system**: tokens in `css/style.css`, one accent colour per section via
  `[data-section]`, fonts Space Grotesk / Source Serif 4 / IBM Plex Mono / Manjari (Malayalam),
  the ◆ diamond divider. Don't introduce new visual styles for one page.
- Menu groups are **Hello · Words & Pictures · Daily Life · Workbench** (`js/nav.js`).
- **Photography**: photos are in colour (no grayscale); only crowd/scene shots, no close street
  portraits where a recognisable stranger is the subject.
- **Writings**: never state how many pieces he wrote or over which years; keep descriptions generic.
  Blog version of a post is canonical over the Facebook copy.
- **Copyheart**: his own work is free to copy (say so for his work only, not everything on the site).
- The site is English-only — no translated pages (one exception he asked for: the Radio FAQ will offer Malayalam and Hindi).
- **All media goes to Cloudflare R2**, served from `https://media.ranjithkb.com/` — photos, book
  PDFs, link-preview cards, audio, video and any other new images or files. Never commit media to
  the repo for the site to serve. To add some: commit it under `media-incoming/<path>`; the
  "Media upload" workflow copies it to R2 at the same `<path>` and removes it from the repo, then
  link to `https://media.ranjithkb.com/<path>`. (Small UI icons and favicons in `assets/icons/` stay.)

## How to work here
- His main phone is a **Pixel 10a** (Chrome/Brave and the Radio Android app); he also uses an
  iPhone 15 (Brave/Safari, iPhone Radio app). Test every UI change at phone width (412 px, 390 px
  and 360 px) with touch, as well as desktop. Buttons ≥ 44 px, nothing
  hidden under the floating scroll arrows (`.scroll-nav`) or the Radio player bar.
- **Cache-busting**: when you change a CSS/JS file, bump its `?v=N` in every HTML page that loads it.
  `sw.js` is an offline cache — don't let it cache large or frequently-changing files.
- Pages deploys in about a minute after a push; phones may hold the old version up to ~10 minutes.
- Several workflows commit to `main` on a schedule (stream checks, cinema, scholarships). Always
  `git fetch` + rebase before pushing, and never hand-edit generated files mid-run.
- Commit messages: plain English, say what changed for a visitor and why.
- Explain things to him in plain words; he isn't a developer and often works from his phone.
- **Posters** (Radio Velvet milestones, daily music poster, promo cards): always the light theme (cream background,
  plum text, gold accents), his standing choice of 12 Dec 2026.

## Radio (radio.html, js/radio.js, js/stations/*.js)
- The page is branded **Radio Velvet** like the app: section accent is the app's plum (#6B2D5C), the
  Android app card sits at the top with details folded under "About the app". Menu label stays "Radio".
- **Primary audience: Keralites** — in Kerala, the Gulf and the diaspora. Malayalam comes first everywhere
  (default language, top of lists, Spin's default, first in quality checks), Gulf Malayalam stations matter as
  much as Kerala ones, and streams must play from India, the Gulf and Europe, not just the US.
- **radio.ranjithkb.com** is a Cloudflare redirect rule (proxied A record 192.0.2.1) to `ranjithkb.com/radio.html`.
- Stations that stream only inside one country carry `"geo": "AE"` (etc.): the page and app say "Only plays in …",
  and `check_streams.py` skips them (its US servers can't judge them).
- Stations that are the sound of a TV channel carry `"tv": true` (47 marked 23 Nov 2026): the page shows an outlined **TV** tag
  after the name; the app shows it and offers a "TV channels" kind in its filter from 2.10. Mark new TV audio streams the same way.
- `"keep": true` = he confirmed the station plays; the stream checks never mark it offline or hidden (Utsav Live Radio,
  whose only link is http). Stations with only http links play in the app (cleartext allowed) but are left off the https website.
- ~6,500 stations in 70+ languages, one file per collection in `js/stations/`, list of collections in
  `js/collections.js`. Favourites are stored as `"<collection>:<station id>"` in `mr-favs2`, in his
  chosen order, and synced to Firestore when signed in (`js/radio-sync.js`).
- **Home tab** (website, his choice "A" of the mock-ups, 10 Dec 2026): the page opens on Home (`?c=home`; a link with ?c=<language>, favs or info still opens that). `renderHome()` in radio.js: language picker (`mr-home`, else the default language), Continue listening (last of `mr-played`), Top this week (station-stats `week`), Most loved (`hearts`), Moods & eras (approved `tags` + `station-moods.json` name patterns/categories; tapping one shows its stations), New stations (`added` in the last 21 days). Square letter tiles, no logos (the logo file is for Android Auto only).
- **A day in Indian music** (his ask, 11 Dec 2026; automatic, no Claude): `music-day.yml` just after midnight IST runs `scripts/music_day.py`:
  people from `js/music-calendar.json` (Indian singers/composers/musicians known in 6+ Wikipedias with an exact birth or death date,
  rebuilt monthly from Wikidata; only those described as musicians, not Pakistani etc.; Malayalam first), poster 1080×1920 on R2
  `radio/days/<date>.png`, `radio-day.html` share page, in-app note `day-<date>` (twice, that day). Days with nobody are skipped.
  Try a day without publishing: run the workflow with mode `try`.
  **Paused by him on 19 Dec 2026** (workflow disabled in GitHub Actions); turn it back on only when he says to resume.
- **Listening now** (11 Dec 2026): Cloudflare Worker `velvet-live` (worker/velvet-live.js, free plan, D1 database `velvet-live`
  bound as DB; set up from his dashboard that day) at https://live.ranjithkb.com (the app uses https://velvet-live.ranjeethkkb.workers.dev, so keep that address on): POST /beat {id,key}, POST /stop {id},
  GET /counts (last 10 min, cached 1 min). The Radio page uses it now; the app from 2.10.5 (until then the app still reads Firestore,
  whose free daily allowance ran out on 11 Dec). Never go back to a per-listener Firestore query.
- **Most heard / Top rated**: the page and the app add anonymous minutes per station per day to Firestore
  `listens/<day>/s/<collection:station>`; every night `station-stats.yml` runs `scripts/build_station_stats.py` (no Claude)
  and writes `js/station-stats.json` (this week's minutes, star averages). Both read that file; `sw.js` never caches it.
  Runs at 08:25 and 14:10 UTC, after Firestore's free daily allowance renews (08:00 UTC); the old early run failed 17-19 Dec 2026.
- **Station audit** (23 Dec 2026): `python3 scripts/audit_stations.py [collections] [--json f] [--fail-on kinds]` reports dead, duplicate,
  misfiled, http-only and untidy stations offline from the repo's files; `scripts/fix_station_names.py [--write]` makes only safe name
  tidy-ups (ids never change). Station names for the stats page live in `js/station-names.json` (nightly), not in station-stats.json.
  Same day: 17 same-stream duplicates merged in 14 languages (kept the name the stream gives itself); still doubled: CGTN/China Radio-1,
  NCAC/Radio Pakistan Lahore, Adoro Flashback/Fita Cassete, CCTV-2/CNR-1 (unclear) and the two Malayalam pairs (his call).
- **Station coverage scan** (his ask 23 Dec 2026, by hand only): "Station coverage scan" workflow runs `scripts/coverage_scan.py`
  (Radio Browser by Indian state / single-language country + the Icecast directory; tests each stream; report in the run summary,
  changes nothing). Open directories only: never copy Radio Garden, TuneIn or SHOUTcast lists (their terms), and never add
  radio.garden/api links. First run added 69 stations in 12 languages after a by-hand language check. Unofficial openstream.co copies
  of Radio Mirchi / Radio City / Hello FM were left out (like Radio Mango: commercial FM, permission first).
- **Radio Velvet in numbers** (`radio-stats.html`, his ask 19 Dec 2026): public page of everyone's listening from station-stats.json
  (incl. `names`) + the velvet-live Worker counts only; no Firestore reads. Linked from the Radio page's Info. Listeners' own links (`mine:`) and removed stations aren't listed.
- **Settings** (page: `js/radio-settings.js`, localStorage `rv-settings`; app: Settings.kt): 15 colour themes with Malayalam
  names, each light + dark, text size, spacing, visualiser. Defaults = the original look. The page keeps the site's fonts.
- **Request a station** and app **crash reports** go to Firestore `requests` / `crashes` (owner-only read; one a minute).
- Every hour `scripts/recheck_offline.py` (recheck-offline-stations.yml; each run stays on for ~5 hourly rounds because GitHub drops many hourly schedules) re-tests only the Malayalam stations marked
  not working and switches back on any that play again; it never marks a station as not working.
- `scripts/check_streams.py` tests every stream twice a day (GitHub Actions) and
  `scripts/discover_stations.py` adds new ones. **The check runs from US servers**: US broadcasters
  that stream only to US listeners (iHeart, StreamTheWorld, StreamOn, cdnstream1, SecureNet) pass the
  check but are silent in Europe/India. Prefer stations that stream worldwide.
- **Moods & eras (2.10)**: fixed lists per language in `js/station-moods.json` (eras + moods for all, styles per language,
  name patterns that tag automatically). Approved tags per station in Firestore `tags/<collection~station>`, copied nightly
  into station-stats.json; listeners' suggestions in `tagSuggest`, approved on the owner page. **Bulk tagging** on the owner
  page (radio-admin.html → Tag stations in bulk); **Gemini suggestions** (free key, no Claude) from
  `scripts/suggest_station_tags.py` (suggest-station-tags.yml: by hand per language, Sundays for new stations) in
  `js/tag-suggestions/<collection>.json`, shown in italics there until he accepts them.
- Phone behaviour that took real-device debugging to get right — don't regress it:
  media-session "pause" must only pause and "play" only play (never a toggle — iOS sends "pause"
  when a call starts); pauses the page didn't make are held, never auto-reconnected over a call;
  lock-screen seek arrows change station.
- Sign-in uses Firebase (project `ranjithkb-radio`). Inside the apps it goes through
  `auth-app.html` (Apple sign-in sheet / Chrome Custom Tab) because Google blocks sign-in in an
  app's built-in browser. `firestore.rules` changes must also be published by hand in the Firebase
  console; tests in `scripts/rules-test/` run on push.

## Radio Velvet — the Android app (branch `radio-native`)
- Native Kotlin + Jetpack Compose + Media3 app named **Radio Velvet** ("Elegant sounds, always free"),
  app id `com.ranjithkb.radio` (it replaced the old Capacitor wrapper in place, versionCode 2000+run).
  Reads stations from the live site, plays in a MediaLibraryService (lock screen, calls, Android Auto),
  live song info (ICY) + iTunes cover art, shareable song card, Google sign-in via `auth-app.html`
  → Firebase REST, favourites synced with `users/{uid}` like the website.
- Every push to `radio-native` builds and publishes release `radio-app-v<APP_VERSION>` (version in
  `.github/workflows/build-native.yml`, notes written there), signed with the permanent key in repo
  secrets `RADIO_KEYSTORE_B64` / `RADIO_KEYSTORE_PASSWORD`. Bump `APP_VERSION` for each release.
  The Radio page's download card, the old app's update banner and the app's own Info/Update banner
  all read those releases.
- **Google Play**: app "Radio Velvet" (`com.ranjithkb.radio`) in Play Console, signed with the same key (Play app signing,
  existing key uploaded). Closed tests: **Alpha** (email list "Velvet testers", friends) and **Early access** (Google Group
  `radio-velvet-testers@googlegroups.com`, anyone can join; joined from the Radio page's Info → app card, the
  `.ra-play` box). Every build on `radio-native` uploads the Play bundle via `scripts/play_upload.py` (secret
  `PLAY_SERVICE_ACCOUNT`, service account play-uploader@ranjithkb-radio, testing tracks + Manage store presence) to all closed tracks;
  Google reviews each release. The .aab is no longer attached to public releases (phones can't install it).
- **In-app notes**: the app (2.3.5+) shows messages from `radio-notes.json` on the site (id, to web/play/all, times,
  until, title, text, button, link; `whatsapp:<text>` opens a chat with him). His WhatsApp number comes only from the
  private build secret `RADIO_WA_NUMBER`; never put it in code or on the site.
- **Pictures in notes** (from 2.12.2, his ask 25 Dec 2026, no app update per picture): add `"image"` (must be
  `https://media.ranjithkb.com/...`; put the poster in `media-incoming/radio/notes/<name>.png`, the Media upload workflow moves
  it to R2), `"imageAlt"` (what it shows), and `"share": true` + `"shareText"` for a Share picture button. `title` and `text`
  may be empty for a picture-only note. Apps before 2.12.2 ignore the picture and show only the text, so give picture notes
  some text while older versions are around. Posters stay in the light theme (cream / plum / gold).
- **Player look** (2.6.0+, `Eras.kt`): Settings → Player look draws the big player as a radio from one era (1930s cathedral, 1950s valve,
  1960s transistor, 1970s hi-fi receiver, 1980s boombox, 1990s digital tuner); Standard stays the default. Colours: Original radio
  (period materials, its own light/dark page while the player is open) or My colour theme. Knobs work (tuning = station, volume =
  phone media volume, bass/mid/treble = equaliser). Only the picture repaints each frame; a paused radio stops drawing once still.
  Device tests `EraDeviceTest` drive the clock by hand (the radio animates while music plays). App only, not on the website.
- **2.7.0** (sent to Google 19 Nov 2026, code 2031; approved and out 20 Nov): the Velvet Selection tab is the Velvet logo with a gold star, with one quiet
  line "VELVET SELECTION · hand-picked stations" inside (he didn't want a second logo and big heading: "3 layer titles");
  chosen bottom tab on a soft pill; first-launch tour (`Tour.kt`, 8 steps, fresh installs only, replay from Info → Quick tour);
  several alarms (`Alarm.kt`: list in prefs "alarm"/"list", 2.6's single alarm migrates) with a safety net: the station's other
  links → backup (favourites / a chosen station / "tone") → the phone's alarm sound within 20 s; Stop / Snooze 10 min
  notification; a quiet stream check 2 min before; AlarmLog keeps the last 30 lines. Plus round-turning knobs, swipe the cover
  for the player look, Reset knobs.
- **2.8.0** (sent to Google 20 Nov 2026, code 2032): Data saver (`DataSaver.kt`: Off / Mobile
  data / Always; lightest link first from the site's `br` weights, HLS capped at 64 kbps, no covers; this month's data use
  counted by the player), smoother player-look swipe (`LookSlide` in Look.kt), tidier Info tab, the app in Malayalam and
  Hindi (`Lang.kt` table + `t()`; Settings → App language; phone per-app language via locales_config; Manjari bundled), and
  the fix for "paused, then it played again by itself" in the car (every pause now cancels the resume-after-other-apps
  helper and reconnecting; an error while paused never moves to the next link). Info → hold the version line shows
  `PlayLog` (what started/stopped the radio and which app asked) for testers.
- **Play store screenshots**: real app screens (ScreensTest `p01`–`p13`, 1080 × 2160) captioned on a light cream background,
  1080 × 1920; the chosen 8 are on R2 at `radio/play/<version>/play-01..08.png`. The Play key now also has "Manage store
  presence" (he granted it 19 Nov 2026): run the "Play store screenshots" workflow on main (input: version) to put them on the
  listing (2.7.0's went up that day). Keep listing changes out of the release
  upload (a failed commit there would lose the release).
- **Going public**: production access granted 26 Nov 2026 (applied 25 Nov). 2.9.0 (code 2033) sent to Google for production
  review the same evening: full rollout, all 177 countries + rest of world. **Live on Google Play 4 Dec 2026** (after a support
  ticket on day 8); the Radio page's app card leads with "Get it on Google Play". The big redesign follows as 2.10.
- **2.10.0** (sent to Google 4 Dec 2026, code 2034, production full rollout + both test tracks): Home tab (the app opens on it),
  hearts and "listening now" instead of star ratings, Moods & eras tagging, two-column player on its side / car screens,
  station list never blank on a weak signal, no flash on language change, album art when casting, R8 shrinking. Google Play
  only: no APK any more (releases now tagged `radio-velvet-v…` so old APK apps don't offer a broken download; they get an
  in-app note pointing to Play). The uploader (play-uploader) may release to **production** since 4 Dec 2026, so every push to
  `radio-native` now goes to production too (`PLAY_PRODUCTION=1`). 2.10.4 approved 10 Dec 2026; `radio-web-2.10` merged into main
  the same day (Radio page without ratings, Most loved, FAQ updated).
- **"Latest" GitHub release must stay `radio-app-v2.9.0`** (fixed 5 Dec 2026): downloaded apps 2.0–2.8 fetch
  `releases/latest/download/Radio.apk`; 2.9.0 then shows them the move-to-Play note. Play releases are created with
  `--latest=false` (build-native.yml, on radio-native-dev until the next release); "Mark a release as latest" workflow resets it.
- **2.10.1** (sent to Google 4 Dec 2026, code 2035, replacing 2.10.0 in review, with the TV opt-in and the "Android TV" line in
  the description): station logo in the mini player and on the big player's cover (Velvet mark only without a logo), Home's
  Continue listening hidden while playing, and after a call the radio stays silent until the phone leaves call mode, then
  fades in (`softReturn` in PlaybackService; device test t36). **When approved**: still merge `radio-web-2.10` into main.
- **2.10.2** (sent to Google 6 Dec 2026, code 2036, production + both test tracks, replacing 2.10.1 in review):
  one-time welcome (`Welcome.kt`: app language asked in ml/en/hi, stations' language, Simple or Full, radio look;
  new installs start on the 1970s receiver), **Simple mode** (`Simple.kt`, `Theme.simple`: the 1970s receiver with VU
  meters, big Previous · Stop · Next, Softer · Louder, My stations; its Settings has "Switch to the full app"; full
  Settings has a Simple mode switch), Radio look button on the player (`LookSheet`), first-time hint (`PlayerHint`),
  labelled station buttons; TV pages Stations · Favourites · Settings · Info, remote paths that retrace, Back closes
  and stops; on a TV the phone screen hands over to TvActivity (`isTv`); swiping the app away closes the radio
  (`SwipeAway`, except car / casting / alarm); Home logos follow the language; knob decides turn-or-swipe once per
  touch (`Rotary.Touch`); Dev sign-in returns to the Dev app (`&app=dev` on auth-app.html). TV listing pictures:
  R2 `radio/play/tv-2.10.2/` (run "Play store screenshots" with that name). Fire TV Downloader code for the Dev build:
  4883941 (aftv.news, points at the velvet-dev APK).
- **2.10.3** (sent to Google 6 Dec 2026, replacing 2.10.2 in review): Google Play in-app update (`PlayUpdate`, play flavour
  `Update.kt` with app-update-ktx; web flavour stub): Google's sheet offers a newer version at most once every 2 days per
  version, it downloads in the background, then a bar "A new version is ready · Later · Restart". Also optimised resource
  shrinking (gradle.properties) and no android:statusBarColor in the theme (Play Console's R8 / edge-to-edge notes).
  The 1.15% crash rate in Play Console is one 2.9.0 crash (casting ending → switchTo), already fixed in 2.10.
- **2.10.4** (sent to Google 7 Dec 2026, code 2038, replacing 2.10.3 in review): stations taken off on purpose are listed in
  `js/stations-removed.json` (Radio Mango, 7 Dec 2026, pending Manorama's written permission); the app reads it at start, drops
  them from favourites / recently played / Simple mode and refuses to play them (`Removed` in Data.kt). To take a station off
  in future, add it there and remove it from its `js/stations/*.js` file and add its name to BLOCK in build_collections.py; no app update needed.
- **2.11.0** (sent to Google 13 Dec 2026, code 2039, production + both test tracks): up to 7 languages with Mine / All on Home,
  player beside the lists on car screens, Dedicate, TV keeps its place + sound presets, Follow on WhatsApp; fixes: radio restarting on
  the phone after the car is off, the song-info crash (3 users on 2.10.4), mood tags not saving, pasted links; Listening now via the
  velvet-live Worker and listening minutes in 10-minute batches (the Firestore free allowance ran out on 11 and 12 Dec).
  The smoke test now reacts to the welcome / in-app notes whenever they appear (both had blocked it).
- **2.12.0** (sent to Google 20 Dec 2026, code 2040, production + both test tracks): the big player fits one screen (no scrolling
  on phones >= 560 dp tall; the picture takes the room left), song titles scroll on one line (basicMarquee), realistic radios
  (walnut grain, brushed aluminium, spun-metal knobs, back-lit meters under glass; Skin.material), station icons A+B
  (Settings -> Station icons: Original colours / Theme colour, logos fill their tiles), "????" dropped from titles (Titles.unmangle),
  everyone's hours fixed, and the visualiser's sound analysis only while the app is in front (WatchViz; Samsung battery warning).
- **2.12.1** (sent to Google 23 Dec 2026, code 2042, production + both test tracks; live on Google Play 24 Dec 2026):
  only the app itself may send the alarm / resume / close commands (`onConnect` checks the package), typed dots stay in Your own
  stations' link box (`OwnStations.typed`; only pastes are cleaned), and the Mine / All / language pills on Home ripple inside the pill.
- **2.12.2** (sent to Google 26 Dec 2026, code 2044, production + both test tracks): smoother scrolling (logo list parsed once,
  logos prepared off the main thread, size-based cache, next rows prefetched unless Data saver), stations marked `hidden` left out of
  every list (`Repo.listed`; favourites keep theirs), and pictures in in-app notes (`NotePicture`; see Pictures in notes).
- **2.12.3 + 2.13.0** (sent to Google 31 Dec 2026 as 2.13.0, code 2045, production + both test tracks): a tap on any button of an in-app
  note retires it for good; station logos lose the white margin baked into their files (`trimLogo` in Look.kt: photos cover the tile,
  logos on white keep 8 % room); from a listener's list: "Back to <last station>" + "Add to home screen" in the player (`Quick.kt`:
  QuickSwitch, Shortcuts with action `com.ranjithkb.radio.PLAY_STATION`, web links only), Settings → Sound → Mono (`MonoProcessor`, off by
  default), the app icon's long-press offers the first favourites then recent stations, and a search box in Settings (`SettingsSearch`).
  Still to do from that list: several favourites lists, notification / lock-screen choices, "switch for 3 minutes" during ads.
- **2.13.1** (sent to Google 1 Jan 2027, production + both test tracks): sleep timer moon on the mini player (gold with minutes left while on;
  `mini-sleep`), Moods & eras list refreshed every 3 h instead of daily (a new style like Folk reached phones a day late).
- **Owner composer for in-app notes** (his ask, 31 Dec 2026): radio-admin.html → "Messages to listeners" (`js/radio-notes-admin.js`):
  title, text, picture (shrunk to 1080 px JPEG on the phone), button (WhatsApp channel / web link / `whatsapp:` chat / Google Play / none),
  start + end day, times, audience, live preview drawn like the app's box, lists of live and scheduled messages with Edit / Take down.
  Publishing writes `radio-notes.json` through the GitHub contents API with **his own fine-grained key** (Contents: read and write on this
  repo only), kept in that browser's localStorage `rv-gh-key`; pictures go to `media-incoming/radio/notes/` and the note is written only
  once the picture loads from R2. By default a new message replaces the ones showing ("Keep the messages already showing" to add).
  Later start days wait in `radio-notes-scheduled.json`; `scheduled-notes.yml` (hourly, no Claude) runs `scripts/publish_scheduled_notes.py`
  to move them in once the day has begun in India.
- **One exception he allowed (31 Dec 2026)**: the `new-year-2027` note links straight to his +91 WhatsApp (wa.me) for the New Year
  "Say Hi to Dev" button. Only for that note; take it out when the note ends (after 2 Jan 2027). Everything else keeps the no-phone rule.
- **In-app notes show once** (his rule, 31 Dec 2026): new notes get `"times": 1` unless he says otherwise.
- **Android TV** (on `radio-native-dev`, not released yet): `TvActivity.kt` (rows of stations for the remote, big player, always dark),
  its own LEANBACK launcher entry and banner. `tv-test.yml` drives it on an Android TV emulator (screenshots + video to branch
  `velvet-tv-results`). Play Console: Android TV form factor added by him 20 Nov 2026; TV screenshots + 1280×720 banner are on R2 at
  `radio/play/tv/` and went on the listing (run "Play store screenshots" with `tv`). He opted in to Android TV under Form factors on
  4 Dec 2026 (Google restarted the review; TV review is separate). The "Android TV" line went into the description the same day
  ("Play store screenshots" workflow: read prints the store text, tv-text adds the line).
- **2.9.0** (sent to Google 21 Nov 2026, code 2033, replacing 2.8.0 in review; he chose to send it before 2.8.0 was approved): Android TV, Favourites as tiles (Settings → Favourites), Settings keeps its
  scroll place, alarm Save in the top bar, and the alarm fix from his silent 7:50 alarm (21 Nov 2026): another app taking the
  sound no longer ends a ringing alarm (only Stop / Snooze / his own pause do), and a guard 40 s after firing
  (`AlarmReceiver.GUARD`) rings the alarm sound from an insistent notification if nothing played. Device test t22.
- **Code shrinking (from 2.10, Google's request of 2 Dec 2026)**: release builds use R8 (`app/proguard-rules.pro`; keep
  `VelvetCastOptions`); `play_upload.py` uploads `mapping.txt` with each release and the build keeps it as an Actions artifact.
  Emulator checks: the full suite runs on the normal build (tests call Media3 by name, which shrinking renames) and
  `scripts/smoke_test.py` plays a station on the shrunk release APK (open, play, rotate, media button, no crash).
- Old Capacitor wrapper: branch `radio-app` (don't push there — it would publish a 1.x release).
  iPhone: still that wrapper, installed from his Mac with Xcode (free Apple ID, re-run every 7 days);
  no iPhone app for other people — the site says so.

## Scholarship finder (productivity/scholarships.html, js/scholarships-data.js)
Runs without the owner on GitHub. Don't add scheduled Claude tasks: he doesn't want to spend Claude tokens.
`scripts/check_scholarships.py` runs daily and writes `js/scholarships-status.json`; the page shows when
each official page was last read and flags a card if its page changed after the record's `checked` date.
`scripts/refresh_scholarships.py` then asks Gemini (the free `GEMINI_API_KEY`, no page cap;
it stops for the day if the free limit is hit) for new deadlines. A date is used only if its exact quote is on the page and it's in the future.
Dates only: amounts and rules change when he asks.
Pages that block GitHub are retried, tried with curl, then read by Gemini's URL tool (`via: gemini` in the watch file;
those are compared by dates only and never auto-update deadlines). Every Monday `discover-scholarships.yml` runs
`scripts/discover_scholarships.py`: Gemini + Google Search suggests missing scholarships, the official page is read
from GitHub, and a card goes **straight onto the page** (he chose this) only if the page quotes that Indians can apply
and quotes every date. Max 5 a week; such cards carry `found:` and show an "Added by the weekly search" note. If the free limit is hit, move the job to every 3 days,
as he suggested. Keep the disclaimer at the top of the page.

## Nursing jobs abroad (productivity/nursing.html, js/tool-nursing.js, js/nursing-jobs.json)
His ask of 18 Dec 2026: nursing (and, same evening, caregiver) jobs abroad from reliable sources only, in Malayalam, checked at least weekly. The page is
Malayalam first with an English switch (his request, an exception to English-only). Sources are government recruiters only:
NORKA Roots (nifl.norkaroots.org WordPress feed), ODEPC (job/get-job feed + job pages) and OMCL Tamil Nadu (current-openings).
`check-nursing-jobs.yml` runs `scripts/check_nursing_jobs.py` every Monday and Thursday (no Claude): Gemini (free key) turns
each new or changed nursing notice into an English + Malayalam card from the notice text only; a closing date needs its exact
quote on the notice, or the recruiter's own "Apply by" / URL deadline. Closed jobs drop off; undated ones after 120 days.
Unchanged notices aren't sent to Gemini again. Same evening he asked for overseas governments' own job sites too:
NHS Jobs (UK; only adverts with the "Skilled worker sponsorship ... welcome" line, nurse/midwife searches) and Canada's
Job Bank (only postings whose employer asked for an LMIA, `fskl=101010`). Their fields are read straight from the advert
(`flag: sponsor|lmia`), no Gemini per job; titles get one batched Malayalam translation (cached in `titles`).
**Only jobs Indians can apply for** (his rule, 18 Dec 2026): Job Bank postings must also say "with or without a valid Canadian
work permit"; SEHA (Abu Dhabi; reader `seha()` still in the script) is not listed because its adverts don't say who may apply.
Job Bank writes dates as YYYY-MM-DD and answers 503 at busy moments (retried; the old card is kept). Looked at and left out that day:
Health NZ (JS-only job board), HSE Ireland (no overseas signal in adverts), Germany's BA (403), Australian state boards
(403/JS), Workforce Australia (JS), DHA / Hamad / Saudi MOH (no reachable job list), EURES (API not found).
Don't add private agencies or commercial job boards. Keep the disclaimer and MEA scam box.

## Milan expat guide (expat/milan/, built by scripts/build_expat.py)
Edit the content in `scripts/expat/milan/<topic>.html`, then run `python3 scripts/build_expat.py` and commit both.
The Milan hub shows public holidays for the next 12 months from `scripts/expat/milan/holidays.json`; a small
script on the page redraws the list from today, so it rolls forward on its own. On the 1st of each month
`check-expat-sources.yml` runs `scripts/check_expat_sources.py`: it re-reads every source (topic links plus
`sources.html`, where `<li data-topics>` says which topics a source backs), lets Gemini (free key, no Claude)
fix only figures/dates whose new value is quoted on the source page, checks the holiday list, moves the
"Checked <month>" line on and opens a GitHub issue for anything a person must look at. Don't add a scheduled
Claude task for it.

## News (archived)
Archived by the owner: unlinked, `noindex`, and `build-news.yml` runs by hand only. `news.html` is a short
note; the full page is saved at `docs/archived/news-page.html` and the code is still in the repo.

## Internship finder (dropped)
Built and then dropped by the owner in Nov 2026 (in-browser search on students' free Gemini keys was unreliable:
free keys have no Google Search, tiny daily limits, and free page readers get blocked). Removed from the menu,
Workbench and sitemap; `productivity/internships.html` is a short noindex note. The code is in git history
(last full version: commit 3ed989b). Don't rebuild it unless he asks.

## Energy projects monitor (productivity/energy.html, js/tool-energy.js, js/energy-data.json)
His ask of 13 Dec 2026: LNG, FLNG, FPSO, oil, shale, coal, electricity and data-centre dashboards from public
information only, drill-down by country / owner / contractor / yard / stage, every figure linked to its source,
and the "based on public information, use at your own risk" note everywhere (top box, every panel, CSV).
Data lives in `js/energy-data.json` (`sources` registry + `lng`, `fpso`, `datacentres`, `outlook`); rows cite
source ids in `src`. Fields not in a source stay empty ("Not in sources"), never guessed. Derived numbers are
labelled "derived". Every Sunday `check-energy-sources.yml` runs `scripts/check_energy_sources.py` (no Claude):
re-reads all sources into `js/energy-status.json` (403/429 = not read, only 404/410 = broken), and Gemini
(free key) proposes newer project news; a change is saved only if the page it names, read from GitHub,
contains the exact quote with the new year. `sw.js` never caches `/js/energy-*`.

## Poster Studio (productivity/poster.html, js/tool-poster.js, js/poster-fonts.js, js/poster-templates.js)
His ask of 20 Dec 2026: a free, simple Canva-style poster designer, Malayalam first, every SMC and RIT font, fonts grouped
(Ornamental & display · Traditional script · Modern · Handwritten; English: Ornamental · Elegant serif · Modern sans · Script),
for WhatsApp/Facebook posters up to club and art-fest posters and banners. Elegance and simplicity are the brief.
- Rendering is our own canvas code: each text line goes to `fillText` whole, so the browser shapes Malayalam (don't switch to
  Fabric.js or per-character drawing — conjuncts break). Handles, snapping and the inline text box are DOM over the canvas.
- **Fonts are the one exception to "media goes to R2"**: the woff2 files live in `fonts/ml/` (same origin, so canvas export
  works with no CORS setup). SMC fonts come from Debian's fonts-smc-* packages (converted to woff2, licences in
  `fonts/ml/SMC-licences/`); RIT/Nupuram/Malini/Manjari/Gayathri/Chilanka from the npm package `malayalam-fonts`. Each is
  registered as "PS <id>" with FontFace only when shown or picked. English fonts load from Google Fonts on demand.
- Designs autosave to IndexedDB (`poster-studio` / `designs`), last one in localStorage `ps-last`; "Template" stars a design
  as a reusable starting point; design files (`.poster.json`, images inlined) move designs between devices or people.
- Templates are light theme (cream / plum / gold), his standing poster choice. Sizes: social presets, A5–A2, banners;
  print sizes keep `phys` (unit + size) and export at a chosen dpi, capped at ~16.7 MP on iPhones.
- jsPDF and qrcode-generator load from cdnjs only when PDF / QR is used.
- **Photo tools** (his ask of 23 Dec 2026; `js/poster-photo.js` = pure helpers, UI in tool-poster.js): *Remove background* dialog
  (`#psCutDlg`) is built in-house and works offline, nothing is uploaded: auto plain-colour background removal (flood fill from the
  edges), Keep / Remove scribbles (geodesic distance on a small grid), Pick colour, Erase / Bring back brushes, Trim edge + Soft edge.
  The cut-out is a new PNG asset; the original stays in `it.orig` ("Restore original", old box in `it.cutPrev`). No AI model on
  purpose as the main path; at his ask (23 Dec 2026) a "Smart cut-out (AI)" button was added: it loads transformers.js 3.3.3 from jsDelivr and
  the `briaai/RMBG-1.4` model (~45 MB, only when tapped, runs in the browser; that model's licence is non-commercial, fine for this free
  personal site, revisit if the site is ever monetised). Written from the documented API but never run against the live CDN (the build
  sandbox blocks it): check it once on a phone, and if it fails the dialog says so and the manual tools still work.
  *Convert to SVG* (dialog `#psSvgDlg`): in-browser tracing (`PosterPhoto.traceSvg`: k-means colours or black line art, marching-squares
  outlines) → an SVG asset (`it.rasterOf` keeps the picture for "Back to the picture"), downloadable as .svg.
  *Fade edges*: `it.fade = {shape, amt, sides}` (frame, oval, diamond, heart, star, arch, hexagon, triangle, blob), drawn through an
  offscreen canvas + mask. *Vectors*: SVG uploads are sanitised (`svgPrepare`, no scripts/external links) and every line / fill colour
  can be changed (`it.vc`); PNG/JPG are not vectors, so only SVG gets colour controls. Also free position sliders, Stretch fit,
  flip upside-down, "Stretch freely" corners (`it.free`).

## New releases (movies.html#/new, js/movies-new.js)
His ask of 25 Dec 2026: Malayalam and English films out in cinemas and on OTT, with dates and platforms for India, the UK, Italy
and China, updated daily. `build-releases.yml` runs `scripts/build_releases.py` twice a day (no Claude, no Gemini): it reads
`/releases` and `/release/{id}` on the movies-api Worker and publishes to the `releases-data` branch. `seen.json` there keeps the
first day each film was seen on a platform (OTT dates marked *): never delete that branch, those dates can't be rebuilt. JustWatch doesn't cover
China, so China shows dates and a Douban search link, no platforms. Film details (`x` in the list: director, cast, story, ratings) are
read from `/movie/{id}` every 2 days for new films and weekly for older ones, to stay inside OMDb's 1,000 a day; budget and gross
come from the Wikipedia infobox, matched by IMDb id. Changes to `worker/movies-api.js` must be pasted into Cloudflare by hand.

## Adding a Workbench tool
See "Adding a productivity tool" in README.md (registry in `js/tools.js`, page in `productivity/`,
`js/tool-<id>.js` + `css/tool-<id>.css`, nav entry, link-preview card, sitemap).
