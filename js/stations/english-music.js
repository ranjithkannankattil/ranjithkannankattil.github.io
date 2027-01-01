/* English Music radio stations for radio.html — every stream was play-tested on ranjithkb.com.
   Checked twice a day by scripts/check_streams.py (GitHub Actions).
   streams: tried in order; offline: set by the check when none work */
window.STATIONS = [
  {
    "id": "classic-vinyl-hd",
    "name": "Classic Vinyl HD",
    "category": "pop",
    "streams": [
      "https://icecast.walmradio.com:8443/classic_opus",
      "https://icecast.walmradio.com:8443/classic"
    ],
    "where": "US",
    "br": [
      192,
      320
    ]
  },
  {
    "id": "101-smooth-jazz",
    "name": "101 Smooth Jazz",
    "category": "jazz",
    "streams": [
      "https://jking.cdnstream1.com/b22139_128mp3"
    ],
    "where": "US",
    "br": [
      192
    ]
  },
  {
    "id": "heart-80s",
    "name": "Heart 80s",
    "category": "pop",
    "streams": [
      "https://media-ssl.musicradio.com/Heart80sMP3"
    ],
    "where": "UK",
    "br": [
      128
    ]
  },
  {
    "id": "capital-uk",
    "name": "Capital UK",
    "category": "pop",
    "streams": [
      "https://media-ssl.musicradio.com/CapitalUK"
    ],
    "where": "UK",
    "br": [
      48
    ]
  },
  {
    "id": "adroit-jazz-underground",
    "name": "Adroit Jazz Underground",
    "category": "jazz",
    "streams": [
      "https://icecast.walmradio.com:8443/jazz_opus"
    ],
    "where": "US",
    "br": [
      192
    ]
  },
  {
    "id": "classic-fm",
    "name": "Classic FM",
    "category": "classical",
    "streams": [
      "https://ice-the.musicradio.com/ClassicFMMP3",
      "https://ice-sov.musicradio.com/ClassicFMHD?hdauth=:2000000000:a290d4b39a16153061d4c743008b9fe8d424a7e5ec6469d40acf51fdcd336e80"
    ],
    "where": "UK",
    "br": [
      128,
      192
    ]
  },
  {
    "id": "102-7-kiis-fm-los-angeles",
    "name": "102.7 KIIS FM Los Angeles",
    "category": "pop",
    "streams": [
      "https://stream.revma.ihrhls.com/zc185"
    ],
    "where": "US"
  },
  {
    "id": "your-classical-relax",
    "name": "Your Classical – Relax",
    "category": "classical",
    "streams": [
      "https://relax.stream.publicradio.org/relax.mp3"
    ],
    "where": "US",
    "br": [
      128
    ]
  },
  {
    "id": "capital-fm-london",
    "name": "Capital FM London",
    "category": "pop",
    "streams": [
      "https://media-ice.musicradio.com/CapitalMP3"
    ],
    "where": "UK",
    "br": [
      128
    ]
  },
  {
    "id": "gold",
    "name": "Gold",
    "category": "pop",
    "streams": [
      "https://media-ssl.musicradio.com/GoldMP3"
    ],
    "where": "UK",
    "br": [
      128
    ]
  },
  {
    "id": "bbc-radio-6-music",
    "name": "BBC Radio 6 Music",
    "category": "eclectic",
    "streams": [
      "https://as-hls-ww-live.akamaized.net/pool_81827798/live/ww/bbc_6music/bbc_6music.isml/bbc_6music-audio%3d320000.norewind.m3u8"
    ],
    "where": "UK"
  },
  {
    "id": "airport-lounge-radio",
    "name": "Airport Lounge Radio",
    "category": "jazz",
    "streams": [
      "https://az1.mediacp.eu/listen/airport-lounge-radio/radio.mp3"
    ],
    "where": "Canada",
    "br": [
      128
    ]
  },
  {
    "id": "z100-new-york",
    "name": "Z100 New York",
    "category": "pop",
    "streams": [
      "https://stream.revma.ihrhls.com/zc1469"
    ],
    "where": "US"
  },
  {
    "id": "heart-90s",
    "name": "Heart 90s",
    "category": "pop",
    "streams": [
      "https://media-ssl.musicradio.com/Heart90sMP3"
    ],
    "where": "UK",
    "br": [
      128
    ]
  },
  {
    "id": "heart-dance",
    "name": "Heart Dance",
    "category": "pop",
    "streams": [
      "https://media-ssl.musicradio.com/HeartDanceMP3"
    ],
    "where": "UK",
    "br": [
      128
    ]
  },
  {
    "id": "somafm-secret-agent",
    "name": "Soma FM Secret Agent",
    "category": "jazz",
    "streams": [
      "https://ice5.somafm.com/secretagent-128-mp3"
    ],
    "where": "US",
    "br": [
      128
    ]
  },
  {
    "id": "big-r-radio-80s-metal",
    "name": "Big R Radio – 80s Metal",
    "category": "rock",
    "streams": [
      "https://bigrradio.cdnstream1.com/5186_128"
    ],
    "where": "US",
    "br": [
      128
    ]
  },
  {
    "id": "80s-drive",
    "name": "80s Drive",
    "category": "pop",
    "streams": [
      "https://samcloud.spacial.com/api/listen?sid=111415&m=sc&rid=293634&t=ssl?&80sradio128mp3stereo44"
    ],
    "where": "US",
    "br": [
      128
    ]
  },
  {
    "id": "bbc-radio-3",
    "name": "BBC Radio 3",
    "category": "classical",
    "streams": [
      "https://as-hls-ww-live.akamaized.net/pool_23461179/live/ww/bbc_radio_three/bbc_radio_three.isml/bbc_radio_three-audio%3d128000.norewind.m3u8"
    ],
    "where": "UK"
  },
  {
    "id": "radio-paradise-rock-mix",
    "name": "Radio Paradise Rock Mix",
    "category": "rock",
    "streams": [
      "https://stream.radioparadise.com/rock-320"
    ],
    "where": "US",
    "br": [
      320
    ]
  },
  {
    "id": "classic-fm-calm",
    "name": "Classic FM Calm",
    "category": "classical",
    "streams": [
      "https://media-ice.musicradio.com/ClassicFMCalmMP3"
    ],
    "where": "UK",
    "br": [
      128
    ]
  },
  {
    "id": "magic-radio",
    "name": "Magic Radio",
    "category": "pop",
    "streams": [
      "https://stream-mz.hellorayo.co.uk/magicnational.mp3?direct=true&aw_0_1st.playerid=BMUK_TuneIn&aw_0_1st.skey=7374499933&stationCode=mag"
    ],
    "where": "UK",
    "br": [
      112
    ]
  },
  {
    "id": "radio-x",
    "name": "Radio X",
    "category": "rock",
    "streams": [
      "https://media-the.musicradio.com/RadioXUK"
    ],
    "where": "UK",
    "br": [
      48
    ]
  },
  {
    "id": "hard-rock-heaven",
    "name": "Hard Rock Heaven",
    "category": "rock",
    "streams": [
      "https://ais-sa2.cdnstream1.com/1521_128",
      "https://hydra.cdnstream.com/1521_128"
    ],
    "where": "US",
    "br": [
      128,
      128
    ]
  },
  {
    "id": "kexp-seattle",
    "name": "KEXP Seattle",
    "category": "eclectic",
    "streams": [
      "https://kexp.streamguys1.com/kexp160.aac?listenerid=f4bcb5c771d830fbdd4195088a946ea6&awparams=companionAds%3Atrue"
    ],
    "where": "US",
    "br": [
      162
    ]
  },
  {
    "id": "planet-rock",
    "name": "Planet Rock",
    "category": "rock",
    "streams": [
      "https://stream-mz.hellorayo.co.uk/planetrock.aac?direct=true&aw_0_1st.playerid=BMUK_Airable&aw_0_1st.skey=6778249992"
    ],
    "where": "UK",
    "br": [
      47
    ]
  },
  {
    "id": "100-acid-jazz",
    "name": "100% Acid Jazz",
    "category": "jazz",
    "streams": [
      "https://mpc1.mediacp.eu:8356/stream"
    ],
    "where": "Canada",
    "br": [
      128
    ]
  },
  {
    "id": "somafm-indie-pop-rocks",
    "name": "Soma FM Indie Pop Rocks!",
    "category": "rock",
    "streams": [
      "https://ice6.somafm.com/indiepop-128-aac"
    ],
    "where": "US",
    "br": [
      128
    ]
  },
  {
    "id": "101-smooth-jazz-mellow-mix",
    "name": "101 Smooth Jazz Mellow Mix",
    "category": "jazz",
    "streams": [
      "https://streaming.live365.com/b48071_128mp3"
    ],
    "where": "US",
    "br": [
      192
    ]
  },
  {
    "id": "a-mississippi-blues",
    "name": "A Mississippi Blues",
    "category": "jazz",
    "streams": [
      "https://cast1.torontocast.com:4450/;?type=http&nocache=1745625391"
    ],
    "where": "Canada",
    "br": [
      320
    ]
  },
  {
    "id": "somafm-underground-80s",
    "name": "Soma FM Underground 80s",
    "category": "pop",
    "streams": [
      "https://ice6.somafm.com/u80s-128-mp3"
    ],
    "where": "US",
    "br": [
      128
    ]
  },
  {
    "id": "somafm-left-coast-70s",
    "name": "Soma FM Left Coast 70s",
    "category": "rock",
    "streams": [
      "https://ice2.somafm.com/seventies-320-mp3"
    ],
    "where": "US",
    "br": [
      320
    ]
  },
  {
    "id": "smooth-jazz-24-7",
    "name": "Smooth Jazz 24/7",
    "category": "jazz",
    "streams": [
      "https://jking.cdnstream1.com/b75154_128mp3"
    ],
    "where": "US",
    "br": [
      192
    ]
  },
  {
    "id": "80s-90s-super-pop-hits",
    "name": "80s 90s Super Pop Hits",
    "category": "pop",
    "streams": [
      "https://s4.myradiostream.com:7344/listen.mp3?"
    ],
    "where": "Australia",
    "br": [
      192
    ]
  },
  {
    "id": "heart",
    "name": "Heart",
    "category": "pop",
    "streams": [
      "https://media-the.musicradio.com/HeartNorthLancsCumbria"
    ],
    "where": "UK",
    "br": [
      48
    ]
  },
  {
    "id": "somafm-heavyweight-reggae",
    "name": "Soma FM Heavyweight Reggae",
    "category": "eclectic",
    "streams": [
      "https://ice2.somafm.com/reggae-256-mp3"
    ],
    "where": "US",
    "br": [
      320
    ]
  },
  {
    "id": "walm-2-hd",
    "name": "WALM 2 HD",
    "category": "classical",
    "streams": [
      "https://icecast.walmradio.com:8443/walm2"
    ],
    "added": "2026-10-22",
    "where": "US",
    "br": [
      320
    ]
  },
  {
    "id": "walm-2",
    "name": "WALM 2",
    "category": "classical",
    "streams": [
      "https://icecast.walmradio.com:8443/walm2_opus"
    ],
    "added": "2026-10-22",
    "where": "US",
    "br": [
      192
    ]
  },
  {
    "id": "bbc-radio-2",
    "name": "BBC Radio 2",
    "category": "pop",
    "streams": [
      "https://a.files.bbci.co.uk/ms6/live/3441A116-B12E-4D2F-ACA8-C1984642FA4B/audio/simulcast/hls/nonuk/pc_hd_abr_v2/cf/bbc_radio_two.m3u8"
    ],
    "added": "2026-10-22",
    "where": "UK",
    "br": [
      102
    ]
  },
  {
    "id": "outlaw-country-music-radio",
    "name": "Outlaw – Country Music Radio",
    "category": "country",
    "streams": [
      "https://r.bgp.rodeo/listen/outlaw/radio.mp3"
    ],
    "added": "2026-10-22",
    "where": "US",
    "br": [
      320
    ]
  },
  {
    "id": "96-7-kiss-fm-khfi-fm-austin",
    "name": "96.7 KISS FM - KHFI-FM Austin",
    "category": "pop",
    "streams": [
      "https://stream.revma.ihrhls.com/zc2173"
    ],
    "added": "2026-10-22",
    "where": "US"
  },
  {
    "id": "only-hits-k-pop",
    "name": "Only Hits K-Pop",
    "category": "pop",
    "streams": [
      "https://kpop.onlyhit.us/play"
    ],
    "added": "2026-10-22",
    "where": "US",
    "br": [
      128
    ]
  },
  {
    "id": "kiss-the-best-vibes-energy",
    "name": "KISS - The Best Vibes & Energy",
    "category": "pop",
    "streams": [
      "https://live-bauerkiss.sharp-stream.com/kissnational.aac?direct=true&aw_0_1st.skey=1602676850&rp_source=1&=&&___cb=60456375243858"
    ],
    "added": "2026-10-23",
    "where": "UK",
    "br": [
      48
    ]
  },
  {
    "id": "181-fm-kickin-country",
    "name": "181.FM - Kickin' Country",
    "category": "country",
    "streams": [
      "https://listen.181fm.com/181-kickincountry_128k.mp3"
    ],
    "added": "2026-10-23",
    "where": "US",
    "br": [
      128
    ]
  },
  {
    "id": "181-fm-80-s-country",
    "name": "181.FM - 80's Country",
    "category": "country",
    "streams": [
      "https://listen.181fm.com/181-80scountry_128k.mp3"
    ],
    "added": "2026-10-23",
    "where": "US",
    "br": [
      128
    ]
  },
  {
    "id": "rock-fm-classic-rock",
    "name": "ROCK FM Classic Rock",
    "category": "rock",
    "streams": [
      "https://audiotainment-sw.streamabc.net/atsw-classicrock-mp3-128-2538548?"
    ],
    "added": "2026-10-23",
    "where": "US",
    "br": [
      128
    ]
  },
  {
    "id": "heart-70s",
    "name": "Heart 70s",
    "category": "pop",
    "streams": [
      "https://media-ssl.musicradio.com/Heart70sMP3"
    ],
    "added": "2026-10-23",
    "where": "UK",
    "br": [
      128
    ]
  },
  {
    "id": "181-fm-90-s-country",
    "name": "181.FM - 90's Country",
    "category": "country",
    "streams": [
      "https://listen.181fm.com/181-90scountry_128k.mp3"
    ],
    "added": "2026-10-23",
    "where": "US",
    "br": [
      128
    ]
  },
  {
    "id": "nu-metal-radio",
    "name": "Nu Metal Radio",
    "category": "rock",
    "streams": [
      "https://stream.revma.ihrhls.com/zc9483/hls.m3u8"
    ],
    "added": "2026-10-24",
    "where": "US",
    "br": [
      24
    ]
  },
  {
    "id": "classic-fm-movies",
    "name": "Classic FM Movies",
    "category": "classical",
    "streams": [
      "https://media-ice.musicradio.com/ClassicFMMoviesMP3"
    ],
    "added": "2026-10-24",
    "where": "UK",
    "br": [
      128
    ]
  },
  {
    "id": "1-oldies",
    "name": "1 Oldies",
    "category": "rock",
    "streams": [
      "https://80sexitos.stream.laut.fm/80sexitos"
    ],
    "added": "2026-10-24",
    "where": "US",
    "br": [
      128
    ]
  },
  {
    "id": "metal-rock-radio",
    "name": "Metal Rock Radio",
    "category": "rock",
    "streams": [
      "https://kathy.torontocast.com:2800/;"
    ],
    "added": "2026-10-24",
    "where": "US",
    "br": [
      128
    ]
  },
  {
    "id": "static-90s-2000s-alt-rock",
    "name": "Static – 90s & 2000s Alt Rock",
    "category": "rock",
    "streams": [
      "https://r.bgp.rodeo/listen/static/radio.mp3"
    ],
    "added": "2026-10-24",
    "where": "US",
    "br": [
      320
    ]
  },
  {
    "id": "erotica-lounge",
    "name": "Erotica Lounge",
    "category": "jazz",
    "streams": [
      "https://stream.zeno.fm/89asra0sfa0uv"
    ],
    "added": "2026-10-25",
    "where": "US",
    "br": [
      128
    ]
  },
  {
    "id": "bbc-radio-1-dance",
    "name": "BBC Radio 1 Dance",
    "category": "pop",
    "streams": [
      "https://as-hls-ww-live.akamaized.net/pool_62063831/live/ww/bbc_radio_one_dance/bbc_radio_one_dance.isml/bbc_radio_one_dance-audio%3d128000.norewind.m3u8"
    ],
    "added": "2026-10-25",
    "where": "UK"
  },
  {
    "id": "sensual-lounge-radio",
    "name": "Sensual Lounge Radio",
    "category": "jazz",
    "streams": [
      "https://kathy.torontocast.com:3590/;?type=http&nocache=1739707069"
    ],
    "added": "2026-10-25",
    "where": "Canada",
    "br": [
      320
    ]
  },
  {
    "id": "bbc-radio-1xtra",
    "name": "BBC Radio 1Xtra",
    "category": "pop",
    "streams": [
      "https://as-hls-ww-live.akamaized.net/pool_92079267/live/ww/bbc_1xtra/bbc_1xtra.isml/bbc_1xtra-audio%3d128000.norewind.m3u8"
    ],
    "added": "2026-10-25",
    "where": "UK"
  },
  {
    "id": "heart-uk",
    "name": "Heart UK",
    "category": "pop",
    "streams": [
      "https://media-ice.musicradio.com/HeartUKMP3"
    ],
    "added": "2026-10-25",
    "where": "UK",
    "br": [
      128
    ]
  },
  {
    "id": "94-7-kumu",
    "name": "94.7 KUMU",
    "category": "rock",
    "streams": [
      "https://pacificmedia.cdnstream1.com/2783_128.mp3"
    ],
    "added": "2026-10-25",
    "where": "US",
    "br": [
      128
    ]
  },
  {
    "id": "jfsr-jazz-funk-soul-radio",
    "name": "JFSR - Jazz Funk Soul Radio",
    "category": "jazz",
    "streams": [
      "https://s2.radio.co/s22ae5a8a6/listen"
    ],
    "added": "2026-10-26",
    "where": "UK",
    "br": [
      320
    ]
  },
  {
    "id": "hd-radio-classic-rock-usa",
    "name": "HD Radio - Classic Rock (USA)",
    "category": "rock",
    "streams": [
      "https://hdradioclassicrock-rfritschka.radioca.st/;"
    ],
    "added": "2026-10-26",
    "where": "US",
    "br": [
      128
    ]
  },
  {
    "id": "181-fm-highway-181",
    "name": "181.FM - Highway 181",
    "category": "country",
    "streams": [
      "https://listen.181fm.com/181-highway_128k.mp3"
    ],
    "added": "2026-10-26",
    "where": "US",
    "br": [
      128
    ]
  },
  {
    "id": "somafm-metal-detector",
    "name": "Soma FM Metal Detector",
    "category": "rock",
    "streams": [
      "https://ice5.somafm.com/metal-128-aac"
    ],
    "added": "2026-10-26",
    "where": "US",
    "br": [
      128
    ]
  },
  {
    "id": "kexp-90-3-fm-seattle",
    "name": "KEXP 90.3 FM Seattle",
    "category": "rock",
    "streams": [
      "https://kexp-mp3-128.streamguys1.com/kexp128.mp3"
    ],
    "added": "2026-10-26",
    "where": "US",
    "offline": true
  },
  {
    "id": "101-1-wjrr-orlando-s-rock-station",
    "name": "101.1 WJRR Orlando's Rock Station",
    "category": "rock",
    "streams": [
      "https://stream.revma.ihrhls.com/zc593"
    ],
    "added": "2026-10-26",
    "where": "US"
  },
  {
    "id": "100-covers-lounge",
    "name": "100 % Covers Lounge",
    "category": "jazz",
    "streams": [
      "https://az1.mediacp.eu/listen/100coverslounge/radio.mp3"
    ],
    "added": "2026-10-27",
    "where": "Canada",
    "br": [
      128
    ]
  },
  {
    "id": "somafm-poptron",
    "name": "Soma FM PopTron",
    "category": "rock",
    "streams": [
      "https://ice2.somafm.com/poptron-128-mp3"
    ],
    "added": "2026-10-27",
    "where": "US",
    "br": [
      128
    ]
  },
  {
    "id": "smoothjazz-com",
    "name": "SmoothJazz.com",
    "category": "jazz",
    "streams": [
      "https://smoothjazz.cdnstream1.com/2585_128.mp3"
    ],
    "added": "2026-10-27",
    "where": "US",
    "br": [
      128
    ]
  },
  {
    "id": "bbc-radio-3-unwind",
    "name": "BBC Radio 3 Unwind",
    "category": "classical",
    "streams": [
      "https://as-hls-ww-live.akamaized.net/pool_30624046/live/ww/bbc_radio_three_unwind/bbc_radio_three_unwind.isml/bbc_radio_three_unwind-audio%3d128000.norewind.m3u8"
    ],
    "added": "2026-10-27",
    "where": "UK"
  },
  {
    "id": "classic-fm-video-game-music",
    "name": "Classic FM Video Game Music",
    "category": "classical",
    "streams": [
      "https://icecast.thisisdax.com/ClassicFM-M-Gaming"
    ],
    "added": "2026-10-27",
    "where": "UK",
    "br": [
      48
    ]
  },
  {
    "id": "radio-x-classic-rock",
    "name": "Radio X Classic Rock",
    "category": "rock",
    "streams": [
      "https://media-ice.musicradio.com/RadioXClassicRockMP3"
    ],
    "added": "2026-10-28",
    "where": "UK",
    "br": [
      128
    ]
  },
  {
    "id": "capital-anthems-the-songs-capital-made-f",
    "name": "CAPITAL ANTHEMS: The Songs Capital Made Famous",
    "category": "rock",
    "streams": [
      "https://media-ssl.musicradio.com/CapitalAnthemsMP3"
    ],
    "added": "2026-10-28",
    "where": "UK",
    "br": [
      128
    ]
  },
  {
    "id": "tmm-1",
    "name": "TMM 1",
    "category": "rock",
    "streams": [
      "https://listen-msmn.sharp-stream.com/nme1.mp3"
    ],
    "added": "2026-10-28",
    "where": "UK",
    "br": [
      128
    ]
  },
  {
    "id": "cbc-music-atlantic-halifax-mp3-stream",
    "name": "CBC Music Atlantic (Halifax) MP3 Stream",
    "category": "jazz",
    "streams": [
      "https://26183.live.streamtheworld.com/CBH_CBC_SC",
      "https://17813.live.streamtheworld.com/CBH_CBC_SC"
    ],
    "added": "2026-10-28",
    "where": "Canada",
    "br": [
      128,
      128
    ]
  },
  {
    "id": "hot-gold",
    "name": "Hot Gold",
    "category": "pop",
    "streams": [
      "https://stream1.hippynet.co.uk/stream/hotgold/dorset"
    ],
    "added": "2026-10-28",
    "where": "UK",
    "br": [
      160
    ]
  },
  {
    "id": "181-fm-the-eagle-classic",
    "name": "181.FM - The Eagle (Classic)",
    "category": "rock",
    "streams": [
      "https://listen.181fm.com/181-eagle_128k.mp3"
    ],
    "added": "2026-10-29",
    "where": "US",
    "br": [
      128
    ]
  },
  {
    "id": "jazu-japanese-jazz",
    "name": "JAZU - Japanese Jazz",
    "category": "jazz",
    "streams": [
      "https://tunein-live-b.cdnstream1.com/3885_128.mp3?aw_0_1st.skey=1733919523&lat=37.751&lon=-97.822&aw_0_1st.abtest=&aw_0_1st.stationId=s321092&aw_0_1st.premium=false&source=TuneIn&aw_0_req.gdpr=true&aw_0_1st.platform=tunein&aw_0_1st.genre_id=g11&aw_0_1st.class=music&aw_0_1st.ads_partner_alias=ce.Other&aw_0_azn.planguage=en&aw_0_1st.is_ondemand=false&aw_0_1st.topicId=na&aw_0_1st.affiliateIds=a38725%2ca40075&aw_0_1st.bandId=16"
    ],
    "added": "2026-10-29",
    "where": "Canada",
    "br": [
      128
    ]
  },
  {
    "id": "london-soul-radio",
    "name": "London Soul Radio",
    "category": "jazz",
    "streams": [
      "https://londonsoulradio.out.airtime.pro:8000/londonsoulradio_a"
    ],
    "added": "2026-10-29",
    "where": "UK",
    "br": [
      128
    ]
  },
  {
    "id": "z100-whtz-fm-100-3-new-york",
    "name": "Z100 - WHTZ-FM 100.3 New York",
    "category": "pop",
    "streams": [
      "https://stream.revma.ihrhls.com/zc2509"
    ],
    "added": "2026-10-29",
    "where": "US"
  },
  {
    "id": "channel-955",
    "name": "Channel 955",
    "category": "pop",
    "streams": [
      "https://stream.revma.ihrhls.com/zc1145"
    ],
    "added": "2026-10-29",
    "where": "US"
  },
  {
    "id": "ancient-fm",
    "name": "Ancient FM",
    "category": "classical",
    "streams": [
      "https://mediaserv73.live-streams.nl:18058/stream"
    ],
    "added": "2026-10-29",
    "where": "Canada",
    "br": [
      128
    ]
  },
  {
    "id": "cbc-music-pacific-vancouver-mp3-stream",
    "name": "CBC Music Pacific (Vancouver) MP3 Stream",
    "category": "jazz",
    "streams": [
      "https://26733.live.streamtheworld.com/CBUFM_CBC_SC",
      "https://17813.live.streamtheworld.com/CBUFM_CBC_SC"
    ],
    "added": "2026-10-30",
    "where": "Canada",
    "br": [
      128,
      128
    ]
  },
  {
    "id": "christian-rock-dot-net",
    "name": "Christian Rock Dot Net",
    "category": "rock",
    "streams": [
      "https://listen.christianrock.net/stream/11/"
    ],
    "added": "2026-10-30",
    "where": "US",
    "br": [
      136
    ]
  },
  {
    "id": "classic-fm-essential-classical",
    "name": "Classic FM Essential Classical",
    "category": "classical",
    "streams": [
      "https://icecast.thisisdax.com/ClassicFM-M-Essential"
    ],
    "added": "2026-10-30",
    "where": "UK",
    "br": [
      48
    ]
  },
  {
    "id": "classic-hits-109",
    "name": "Classic Hits 109",
    "category": "rock",
    "streams": [
      "https://broadcast.classichits109.com/70s-90s"
    ],
    "added": "2026-10-31",
    "where": "US",
    "br": [
      128
    ]
  },
  {
    "id": "radio-x-90s",
    "name": "Radio X 90s",
    "category": "rock",
    "streams": [
      "https://media-ice.musicradio.com/RadioX90sMP3"
    ],
    "added": "2026-10-31",
    "where": "UK",
    "br": [
      128
    ]
  },
  {
    "id": "kiss-uk",
    "name": "KISS UK",
    "category": "pop",
    "streams": [
      "https://live-kiss.sharp-stream.com/kiss100.mp3"
    ],
    "added": "2026-10-31",
    "where": "UK",
    "br": [
      112
    ]
  },
  {
    "id": "clyde-1",
    "name": "Clyde 1",
    "category": "pop",
    "streams": [
      "https://stream.apollo.audio/cl1/hi/aac/?direct=true",
      "https://stream.apollo.audio/cl1/hi/mp3/?direct=true",
      "https://stream.apollo.audio/cl1/low/aac/?direct=true"
    ],
    "added": "2026-12-11",
    "where": "Glasgow, Scotland",
    "geo": "GB",
    "br": [
      48,
      128,
      32
    ]
  },
  {
    "id": "hard-rock-halloween",
    "name": "Hard Rock Halloween",
    "category": "rock",
    "streams": [
      "https://streaming.live365.com/a10373"
    ],
    "added": "2026-10-31",
    "where": "US",
    "br": [
      192
    ]
  },
  {
    "id": "181-fm-beatles",
    "name": "181.FM - Beatles",
    "category": "rock",
    "streams": [
      "https://listen.181fm.com/181-beatles_128k.mp3"
    ],
    "added": "2026-10-31",
    "where": "US",
    "br": [
      128
    ]
  },
  {
    "id": "abc-jazz",
    "name": "ABC Jazz",
    "category": "jazz",
    "streams": [
      "https://mediaserviceslive.akamaized.net/hls/live/2038319/abcjazz/index.m3u8"
    ],
    "added": "2026-11-01",
    "where": "Australia",
    "br": [
      140
    ]
  },
  {
    "id": "sbs-popasia",
    "name": "SBS PopAsia",
    "category": "pop",
    "streams": [
      "https://sbs-ice.streamguys1.com/sbs-popasia-sbs-web"
    ],
    "added": "2026-11-01",
    "where": "Australia",
    "br": [
      96
    ]
  },
  {
    "id": "181-fm-the-rock-hardrock",
    "name": "181.FM - The Rock! (HardRock)",
    "category": "rock",
    "streams": [
      "https://listen.181fm.com/181-hardrock_128k.mp3"
    ],
    "added": "2026-11-01",
    "where": "US",
    "br": [
      128
    ]
  },
  {
    "id": "jazz-88-minneapolis-kbem",
    "name": "Jazz 88 Minneapolis KBEM",
    "category": "jazz",
    "streams": [
      "https://kbem-live.streamguys1.com/kbem_aac"
    ],
    "added": "2026-11-01",
    "where": "US"
  },
  {
    "id": "wwoz-new-orleans-public-radio",
    "name": "WWOZ - New Orleans Public Radio",
    "category": "jazz",
    "streams": [
      "https://www.wwoz.org/listen/hi"
    ],
    "added": "2026-11-01",
    "where": "US",
    "br": [
      128
    ]
  },
  {
    "id": "christmas-fm-classical-carols",
    "name": "Christmas FM Classical & Carols",
    "category": "classical",
    "streams": [
      "https://christmasfm.cdnstream1.com/2549_64.aac"
    ],
    "added": "2026-11-01",
    "where": "Ireland",
    "br": [
      64
    ]
  },
  {
    "id": "102-5-wdve",
    "name": "102.5 WDVE",
    "category": "rock",
    "streams": [
      "https://stream.revma.ihrhls.com/zc2017"
    ],
    "added": "2026-11-02",
    "where": "US"
  },
  {
    "id": "97-3-the-rock",
    "name": "97.3 The Rock",
    "category": "rock",
    "streams": [
      "https://us9.maindigitalstream.com/ssl/kgrr"
    ],
    "added": "2026-11-02",
    "where": "US",
    "br": [
      128
    ]
  },
  {
    "id": "smooth-jazz-wnua-95-5-chicago-il",
    "name": "Smooth Jazz WNUA 95.5 Chicago, IL",
    "category": "jazz",
    "streams": [
      "https://vip2.fastcast4u.com/proxy/wnua?mp=/1"
    ],
    "added": "2026-11-02",
    "where": "US",
    "br": [
      128
    ]
  },
  {
    "id": "rautemusik-country",
    "name": "RauteMusik Country",
    "category": "country",
    "streams": [
      "https://country-high.rautemusik.fm/"
    ],
    "where": "Germany",
    "added": "2026-11-02",
    "br": [
      192
    ]
  },
  {
    "id": "0nlineradio-country",
    "name": "0nlineradio Country",
    "category": "country",
    "streams": [
      "https://stream.0nlineradio.com/country"
    ],
    "where": "Germany",
    "added": "2026-11-02",
    "br": [
      192
    ]
  },
  {
    "id": "country-108",
    "name": "Country 108",
    "category": "country",
    "streams": [
      "https://icepool.silvacast.com/COUNTRY108.mp3"
    ],
    "where": "Denmark",
    "added": "2026-11-02",
    "br": [
      128
    ]
  },
  {
    "id": "backroad-country-radio",
    "name": "Backroad Country Radio",
    "category": "country",
    "streams": [
      "https://stream.backroadcountryradio.com/listen/backroad/radio.mp3"
    ],
    "where": "Germany",
    "added": "2026-11-02",
    "br": [
      128
    ]
  },
  {
    "id": "smooth-country",
    "name": "Smooth Country",
    "category": "country",
    "streams": [
      "https://media-ssl.musicradio.com/SmoothCountry"
    ],
    "where": "UK",
    "added": "2026-11-02",
    "br": [
      48
    ]
  },
  {
    "id": "abc-country",
    "name": "ABC Country",
    "category": "country",
    "streams": [
      "https://mediaserviceslive.akamaized.net/hls/live/2038322/abccountry/index.m3u8"
    ],
    "where": "Australia",
    "added": "2026-11-02",
    "br": [
      140
    ]
  },
  {
    "id": "somafm-boot-liquor",
    "name": "Soma FM Boot Liquor",
    "category": "country",
    "streams": [
      "https://ice5.somafm.com/bootliquor-128-aac",
      "https://ice6.somafm.com/bootliquor-320-mp3"
    ],
    "where": "US",
    "added": "2026-11-02",
    "br": [
      128,
      320
    ]
  },
  {
    "id": "181-fm-real-country",
    "name": "181.FM - Real Country",
    "category": "country",
    "streams": [
      "https://listen.181fm.com/181-realcountry_128k.mp3"
    ],
    "where": "US",
    "added": "2026-11-02",
    "br": [
      128
    ]
  },
  {
    "id": "181-fm-front-porch",
    "name": "181.FM - Front Porch (Bluegrass)",
    "category": "folk",
    "streams": [
      "https://listen.181fm.com/181-frontporch_128k.mp3"
    ],
    "where": "US",
    "added": "2026-11-02",
    "br": [
      128
    ]
  },
  {
    "id": "hpr1-traditional-classic-country",
    "name": "HPR1 Traditional Classic Country",
    "category": "country",
    "streams": [
      "https://us2.maindigitalstream.com/ssl/7713"
    ],
    "where": "US",
    "added": "2026-11-02",
    "br": [
      128
    ]
  },
  {
    "id": "highway-country-radio",
    "name": "Highway Country Radio",
    "category": "country",
    "streams": [
      "https://puma.streemlion.com:2125/stream"
    ],
    "where": "Canada",
    "added": "2026-11-02",
    "br": [
      128
    ]
  },
  {
    "id": "radio-country-live-new-york",
    "name": "Radio Country Live New York",
    "category": "country",
    "streams": [
      "https://streaming.radiostreamlive.com/radiocountrylive_devices"
    ],
    "where": "US",
    "added": "2026-11-02",
    "br": [
      128
    ]
  },
  {
    "id": "folk-alley-freshgrass",
    "name": "Folk Alley FreshGrass",
    "category": "folk",
    "streams": [
      "https://freshgrass.streamguys1.com/ss1-128mp3"
    ],
    "where": "US",
    "added": "2026-11-02",
    "br": [
      128
    ]
  },
  {
    "id": "the-bluegrass-jamboree",
    "name": "The Bluegrass Jamboree",
    "category": "folk",
    "streams": [
      "https://the-bluegrass-jamboree.radiocult.fm/stream"
    ],
    "where": "US",
    "added": "2026-11-02",
    "br": [
      192
    ]
  },
  {
    "id": "exclusively-shania-twain",
    "name": "Exclusively Shania Twain",
    "category": "country",
    "streams": [
      "https://streaming.exclusive.radio/er/shaniatwain/icecast.audio"
    ],
    "added": "2026-11-02",
    "br": [
      128
    ]
  },
  {
    "id": "exclusively-george-strait",
    "name": "Exclusively George Strait",
    "category": "country",
    "streams": [
      "https://nl4.mystreaming.net/er/georgestrait/icecast.audio"
    ],
    "added": "2026-11-02",
    "br": [
      128
    ]
  },
  {
    "id": "exclusively-randy-travis",
    "name": "Exclusively Randy Travis",
    "category": "country",
    "streams": [
      "https://nl4.mystreaming.net/er/randytravis/icecast.audio"
    ],
    "added": "2026-11-02",
    "br": [
      128
    ]
  },
  {
    "id": "top-hits",
    "name": "Top Hits",
    "category": "pop",
    "streams": [
      "https://api.onlyhit.us/tophits"
    ],
    "added": "2026-11-02",
    "where": "US",
    "br": [
      128
    ]
  },
  {
    "id": "rte-lyric-fm",
    "name": "RTÉ lyric FM",
    "category": "classical",
    "streams": [
      "https://icecast.rte.ie/lyric"
    ],
    "added": "2026-11-02",
    "where": "Ireland",
    "br": [
      160
    ]
  },
  {
    "id": "bbc-radio-1",
    "name": "BBC Radio 1",
    "category": "pop",
    "streams": [
      "https://as-hls-ww-live.akamaized.net/pool_01505109/live/ww/bbc_radio_one/bbc_radio_one.isml/bbc_radio_one-audio%3d128000.norewind.m3u8"
    ],
    "added": "2026-11-02",
    "where": "UK"
  },
  {
    "id": "triple-j-nsw",
    "name": "triple j (NSW)",
    "category": "rock",
    "streams": [
      "https://mediaserviceslive.akamaized.net/hls/live/2038308/triplejnsw/master.m3u8"
    ],
    "added": "2026-11-02",
    "where": "Australia",
    "br": [
      140
    ]
  },
  {
    "id": "indie-x-fm",
    "name": "Indie X FM",
    "category": "rock",
    "streams": [
      "https://kathy.torontocast.com:2695/stream",
      "https://kathy.torontocast.com:2145/stream"
    ],
    "added": "2026-11-02",
    "where": "US",
    "br": [
      320,
      128
    ]
  },
  {
    "id": "gritty-rock-radio",
    "name": "Gritty Rock Radio",
    "category": "rock",
    "streams": [
      "https://www.radioking.com/play/gritty-rock",
      "https://listen.radioking.com/radio/10713/stream/224413"
    ],
    "added": "2026-11-02",
    "where": "Canada",
    "br": [
      128,
      192
    ]
  },
  {
    "id": "70-80-90-vibrazioni-rock-radio",
    "name": "70 80 90 Vibrazioni Rock Radio",
    "category": "rock",
    "streams": [
      "https://maggie.torontocast.com:2020/stream/vibrazionirockradio"
    ],
    "added": "2026-11-03",
    "where": "Canada",
    "br": [
      128
    ]
  },
  {
    "id": "181-fm-the-mix",
    "name": "181.FM - The Mix",
    "category": "pop",
    "streams": [
      "https://listen.181fm.com/181-themix_128k.mp3"
    ],
    "added": "2026-11-03",
    "where": "US",
    "br": [
      128
    ]
  },
  {
    "id": "midnite-radio-the-original",
    "name": "Midnite Radio - The Original!",
    "category": "rock",
    "streams": [
      "https://a7.asurahosting.com:7510/radio.mp3"
    ],
    "added": "2026-11-03",
    "where": "US",
    "br": [
      128
    ]
  },
  {
    "id": "radio-essex",
    "name": "Radio Essex",
    "category": "pop",
    "streams": [
      "https://stream.aiir.com/ujzy590c3stvv"
    ],
    "added": "2026-11-03",
    "where": "UK",
    "br": [
      256
    ]
  },
  {
    "id": "truckers-radio-usa",
    "name": "Truckers Radio USA",
    "category": "country",
    "streams": [
      "https://streamer.radio.co/s81d30349a/low"
    ],
    "added": "2026-11-03",
    "where": "US",
    "br": [
      64
    ]
  },
  {
    "id": "heart-london-106-2",
    "name": "Heart London 106.2",
    "category": "rock",
    "streams": [
      "https://media-ice.musicradio.com/HeartLondon"
    ],
    "added": "2026-11-03",
    "where": "UK",
    "br": [
      48
    ]
  },
  {
    "id": "abc-triple-j-queensland-20220701",
    "name": "ABC Triple J Queensland 20220701",
    "category": "rock",
    "streams": [
      "https://mediaserviceslive.akamaized.net/hls/live/2038347/triplejqld/masterhq.m3u8"
    ],
    "added": "2026-11-04",
    "where": "Australia",
    "br": [
      140
    ]
  },
  {
    "id": "only-hits",
    "name": "Only Hits",
    "category": "pop",
    "streams": [
      "https://api.onlyhit.us/play"
    ],
    "added": "2026-11-04",
    "where": "US",
    "br": [
      128
    ]
  },
  {
    "id": "all-classical-portland",
    "name": "All Classical Portland",
    "category": "classical",
    "streams": [
      "https://allclassical.streamguys1.com/ac96k"
    ],
    "added": "2026-11-04",
    "where": "US",
    "br": [
      96
    ]
  },
  {
    "id": "suite-jazz-radio",
    "name": "Suite Jazz Radio",
    "category": "jazz",
    "streams": [
      "https://jenny.torontocast.com:2000/stream/suitejazzradio"
    ],
    "added": "2026-11-04",
    "where": "Canada",
    "br": [
      128
    ]
  },
  {
    "id": "neuro-21-station",
    "name": "Neuro 21 Station",
    "category": "rock",
    "streams": [
      "https://radio.twinskaraoke.com/listen/neuro_21/radio.mp3"
    ],
    "added": "2026-11-04",
    "where": "US",
    "br": [
      320
    ]
  },
  {
    "id": "crucial-velocity-radio",
    "name": "Crucial Velocity Radio",
    "category": "rock",
    "streams": [
      "https://ais-sa2.cdnstream1.com/1369_128"
    ],
    "added": "2026-11-04",
    "where": "Canada",
    "br": [
      192
    ]
  },
  {
    "id": "hearme-classic-hard-rock",
    "name": "HearMe - Classic Hard Rock",
    "category": "rock",
    "streams": [
      "https://radio.hearme.fm:8250/stream"
    ],
    "added": "2026-11-05",
    "where": "UK",
    "br": [
      320
    ]
  },
  {
    "id": "truckersfm",
    "name": "Truckers FM",
    "category": "pop",
    "streams": [
      "https://radio.truckers.fm/"
    ],
    "added": "2026-11-05",
    "where": "UK",
    "br": [
      320
    ]
  },
  {
    "id": "70s-classics-sydney",
    "name": "70s Classics - Sydney",
    "category": "rock",
    "streams": [
      "https://stream.zeno.fm/glsntnn7et8vv"
    ],
    "added": "2026-11-05",
    "where": "Australia",
    "br": [
      128
    ]
  },
  {
    "id": "today-fm",
    "name": "Today FM",
    "category": "rock",
    "streams": [
      "https://stream.audioxi.com/TD"
    ],
    "added": "2026-11-05",
    "where": "Ireland",
    "br": [
      128
    ]
  },
  {
    "id": "absolute-classic-rock",
    "name": "Absolute Classic Rock",
    "category": "rock",
    "streams": [
      "https://stream-ar.hellorayo.co.uk/absoluteclassicrock.aac?aw_0_1st.skey=1602676850&direct=true&rp_source=1"
    ],
    "added": "2026-11-05",
    "where": "UK",
    "br": [
      48
    ]
  },
  {
    "id": "classic-fm-uk",
    "name": "Classic FM UK",
    "category": "classical",
    "streams": [
      "https://media-the.musicradio.com/ClassicFM"
    ],
    "added": "2026-11-05",
    "where": "UK",
    "br": [
      48
    ]
  },
  {
    "id": "cafe-80-s",
    "name": "Cafe 80's",
    "category": "rock",
    "streams": [
      "https://streams.loudspeaker.org/listen/cafe-80s/channel_8"
    ],
    "added": "2026-11-06",
    "where": "US",
    "br": [
      96
    ]
  },
  {
    "id": "bbc-radio-1-anthems",
    "name": "BBC Radio 1 Anthems",
    "category": "pop",
    "streams": [
      "https://as-hls-ww-live.akamaized.net/pool_11351741/live/ww/bbc_radio_one_anthems/bbc_radio_one_anthems.isml/bbc_radio_one_anthems-audio%3d128000.norewind.m3u8"
    ],
    "added": "2026-11-06",
    "where": "UK"
  },
  {
    "id": "cbc-music-eastern-toronto-mp3-stream",
    "name": "CBC Music Eastern (Toronto) MP3 Stream",
    "category": "jazz",
    "streams": [
      "https://22983.live.streamtheworld.com/CBLFM_CBC_SC",
      "https://26373.live.streamtheworld.com/CBLFM_CBC_SC"
    ],
    "added": "2026-11-06",
    "where": "Canada",
    "br": [
      128,
      128
    ]
  },
  {
    "id": "calm-radio-bach",
    "name": "Calm Radio - Bach",
    "category": "classical",
    "streams": [
      "https://streams.calmradio.com:6828/stream"
    ],
    "added": "2026-11-06",
    "where": "Canada",
    "br": [
      128
    ]
  },
  {
    "id": "the-jazz-groove-west",
    "name": "The Jazz Groove (West)",
    "category": "jazz",
    "streams": [
      "https://west-aac-64.streamthejazzgroove.com/stream"
    ],
    "added": "2026-11-06",
    "where": "US",
    "br": [
      64
    ]
  },
  {
    "id": "80-hits",
    "name": "80 HITS",
    "category": "rock",
    "streams": [
      "https://stream.laut.fm/80sexitos"
    ],
    "added": "2026-11-06",
    "where": "US",
    "br": [
      128
    ]
  },
  {
    "id": "bbc-asian-network",
    "name": "BBC Asian Network",
    "category": "pop",
    "streams": [
      "https://as-hls-ww-live.akamaized.net/pool_22108647/live/ww/bbc_asian_network/bbc_asian_network.isml/bbc_asian_network-audio%3d128000.norewind.m3u8"
    ],
    "added": "2026-11-07",
    "where": "UK"
  },
  {
    "id": "teenage-kicks-radio",
    "name": "Teenage Kicks Radio",
    "category": "rock",
    "streams": [
      "https://onlineradiobox.com/json/fr/teenagekicks/play"
    ],
    "added": "2026-11-07",
    "where": "UK",
    "br": [
      128
    ]
  },
  {
    "id": "chaos-fm",
    "name": "Chaos FM",
    "category": "rock",
    "streams": [
      "https://chaosfm.com:8443/stream"
    ],
    "added": "2026-11-07",
    "where": "UK",
    "offline": true,
    "hidden": true
  },
  {
    "id": "progressive-rock-azusa",
    "name": "Progressive Rock AZUSA",
    "category": "rock",
    "streams": [
      "https://streaming.live365.com/a38225"
    ],
    "added": "2026-11-07",
    "where": "US",
    "br": [
      192
    ]
  },
  {
    "id": "absolute-radio",
    "name": "Absolute Radio",
    "category": "rock",
    "streams": [
      "https://stream-ar.hellorayo.co.uk/absoluteradio.aac?aw_0_1st.skey=1602676850&direct=true&rp_source=1"
    ],
    "added": "2026-11-07",
    "where": "UK",
    "br": [
      47
    ]
  },
  {
    "id": "psychedelicized-radio-music-for-your-hea",
    "name": "Psychedelicized Radio – Music For Your Head!",
    "category": "rock",
    "streams": [
      "https://stream.psychedelicized.com/listen/psychedelicized/radio.mp3"
    ],
    "added": "2026-11-07",
    "where": "UK",
    "br": [
      128
    ]
  },
  {
    "id": "dream-catcher-radio",
    "name": "Dream Catcher Radio",
    "category": "eclectic",
    "streams": [
      "https://streamer.radio.co/s754077bf4/listen"
    ],
    "added": "2026-12-30",
    "br": [
      128
    ]
  },
  {
    "id": "atl-radio-x",
    "name": "ATL Radio X (The X)",
    "category": "rock",
    "streams": [
      "https://streaming.live365.com/a15683"
    ],
    "added": "2026-12-30",
    "br": [
      128
    ]
  },
  {
    "id": "celtic-music-radio",
    "name": "Celtic Music Radio",
    "category": "folk",
    "streams": [
      "https://uksoutha.streaming.broadcast.radio/celtic"
    ],
    "added": "2027-01-01",
    "br": [
      128
    ]
  },
  {
    "id": "celtcast",
    "name": "CeltCast",
    "category": "folk",
    "streams": [
      "https://caster04.streampakket.com/proxy/8982/CeltCast"
    ],
    "added": "2027-01-01",
    "br": [
      192
    ]
  },
  {
    "id": "somafm-folk-forward",
    "name": "SomaFM Folk Forward",
    "category": "folk",
    "streams": [
      "https://ice2.somafm.com/folkfwd-128-mp3",
      "https://ice6.somafm.com/folkfwd-128-aac"
    ],
    "added": "2027-01-01",
    "br": [
      128,
      128
    ]
  },
  {
    "id": "somafm-thistle-radio",
    "name": "SomaFM Thistle Radio",
    "category": "folk",
    "streams": [
      "https://ice4.somafm.com/thistle-128-aac"
    ],
    "added": "2027-01-01",
    "br": [
      128
    ]
  },
  {
    "id": "kiwi-folk-radio",
    "name": "Kiwi Folk Radio",
    "category": "folk",
    "streams": [
      "https://streamer.radio.co/sde527a41e/listen"
    ],
    "added": "2027-01-01",
    "br": [
      128
    ]
  },
  {
    "id": "exclusively-bob-dylan",
    "name": "Exclusively Bob Dylan",
    "category": "folk",
    "streams": [
      "https://streaming.exclusive.radio/er/bobdylan/icecast.audio"
    ],
    "added": "2027-01-01",
    "br": [
      128
    ]
  }
];
window.STATIONS_CHECKED = "2027-01-01T21:38Z";
