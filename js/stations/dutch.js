/* Dutch radio stations for radio.html — from radio-browser.info, kept only if the stream plays.
   Checked twice a day by scripts/check_streams.py (GitHub Actions).
   streams: tried in order; offline: set by the check when none work */
window.STATIONS = [
  {
    "id": "npo-radio-1",
    "name": "NPO Radio 1",
    "category": "news",
    "streams": [
      "https://icecast.omroep.nl/radio1-bb-mp3",
      "https://icecast.omroep.nl/radio1-sb-aac"
    ],
    "br": [
      192,
      32
    ]
  },
  {
    "id": "npo-radio-2",
    "name": "NPO Radio 2",
    "category": "news",
    "streams": [
      "https://icecast.omroep.nl/radio2-bb-mp3",
      "https://icecast.omroep.nl/radio2-sb-aac"
    ],
    "br": [
      192,
      32
    ]
  },
  {
    "id": "intense-radio-we-love-dance",
    "name": "Intense Radio - We love Dance",
    "category": "music",
    "streams": [
      "https://secure.live-streams.nl/main"
    ],
    "br": [
      256
    ]
  },
  {
    "id": "qmusic-belgium",
    "name": "Qmusic Belgium",
    "category": "music",
    "streams": [
      "https://icecast-qmusicbe-cdp.triple-it.nl/qmusic.aac"
    ],
    "br": [
      95
    ]
  },
  {
    "id": "radio-10",
    "name": "Radio 10",
    "category": "music",
    "streams": [
      "https://playerservices.streamtheworld.com/api/livestream-redirect/RADIO10.mp3"
    ],
    "br": [
      128
    ]
  },
  {
    "id": "kink",
    "name": "KINK",
    "category": "music",
    "streams": [
      "https://playerservices.streamtheworld.com/api/livestream-redirect/KINK.mp3",
      "https://29033.live.streamtheworld.com/KINKAAC2_SC"
    ],
    "br": [
      192,
      96
    ]
  },
  {
    "id": "joe",
    "name": "JOE",
    "category": "music",
    "streams": [
      "https://stream.joe.nl/joe/aachigh",
      "https://icecast-qmusicbe-cdp.triple-it.nl/joe.mp3",
      "https://icecast-qmusicnl-cdp.triple-it.nl/Joe_nl.mp3"
    ],
    "br": [
      96,
      128,
      128
    ]
  },
  {
    "id": "slam",
    "name": "SLAM!",
    "category": "music",
    "streams": [
      "https://stream.slam.nl/slam"
    ],
    "br": [
      128
    ]
  },
  {
    "id": "vrt-radio-1",
    "name": "VRT Radio 1",
    "category": "news",
    "streams": [
      "https://icecast.vrtcdn.be/radio1-high.mp3",
      "https://icecast.vrtcdn.be/radio1.aac",
      "https://f8e0a3fc90d142e68cd424a56b220f0d.mediatailor.us-east-1.amazonaws.com/v1/manifest/7c1b669ef36eb1e845184b6345b06cd264fc4eb7/5bzs1cW9_vrt-audio-only-v1/d65e4279-e3bc-4151-af02-02ffe699135d/0.m3u8"
    ],
    "br": [
      128,
      0,
      0
    ]
  },
  {
    "id": "npo-radio-5",
    "name": "NPO Radio 5",
    "category": "music",
    "streams": [
      "https://icecast.omroep.nl/radio5-bb-mp3",
      "https://icecast.omroep.nl/radio5-sb-aac"
    ],
    "br": [
      192,
      32
    ]
  },
  {
    "id": "mnm",
    "name": "MNM",
    "category": "music",
    "streams": [
      "https://icecast.vrtcdn.be/mnm-high.mp3"
    ],
    "br": [
      128
    ]
  },
  {
    "id": "100-nl",
    "name": "100% NL",
    "category": "music",
    "streams": [
      "https://stream.100p.nl/100pctnl.mp3"
    ],
    "br": [
      128
    ]
  },
  {
    "id": "studio-brussel",
    "name": "Studio Brussel",
    "category": "music",
    "streams": [
      "https://icecast.vrtcdn.be/stubru-mid.mp3",
      "https://icecast.vrtcdn.be/stubru-high.mp3",
      "https://icecast.vrtcdn.be/stubru.aac"
    ],
    "br": [
      128,
      128,
      0
    ]
  },
  {
    "id": "bnr-nieuwsradio",
    "name": "BNR Nieuwsradio",
    "category": "news",
    "streams": [
      "https://stream.bnr.nl/bnr_mp3_128_20",
      "https://stream.bnr.nl/bnr_aac_96_20"
    ],
    "br": [
      128,
      96
    ]
  },
  {
    "id": "sky-radio-101-fm",
    "name": "Sky Radio 101 FM",
    "category": "music",
    "streams": [
      "https://playerservices.streamtheworld.com/api/livestream-redirect/SKYRADIO.mp3",
      "https://playerservices.streamtheworld.com/api/livestream-redirect/SKYRADIOAAC.aac"
    ],
    "br": [
      128,
      64
    ]
  },
  {
    "id": "nostalgie-vlaanderen",
    "name": "Nostalgie Vlaanderen",
    "category": "music",
    "streams": [
      "https://playerservices.streamtheworld.com/api/livestream-redirect/NOSTALGIEWHATAFEELING.mp3?dist=radiobrowser"
    ],
    "br": [
      192
    ]
  },
  {
    "id": "radio-veronica",
    "name": "Radio Veronica",
    "category": "music",
    "streams": [
      "https://playerservices.streamtheworld.com/api/livestream-redirect/VERONICA"
    ]
  },
  {
    "id": "qmusic",
    "name": "Qmusic",
    "category": "music",
    "streams": [
      "https://icecast-qmusicnl-cdp.triple-it.nl/Qmusic_nl_live.mp3",
      "https://stream.qmusic.nl/qmusic/aac"
    ],
    "br": [
      128,
      96
    ]
  },
  {
    "id": "sky-radio-christmas",
    "name": "Sky Radio Christmas",
    "category": "music",
    "streams": [
      "https://playerservices.streamtheworld.com/api/livestream-redirect/SRGSTR08.mp3"
    ],
    "br": [
      128
    ]
  },
  {
    "id": "npo-3fm",
    "name": "NPO 3FM",
    "category": "music",
    "streams": [
      "https://icecast.omroep.nl/3fm-sb-aac"
    ],
    "br": [
      32
    ]
  },
  {
    "id": "de-tijdloze",
    "name": "De Tijdloze",
    "category": "music",
    "streams": [
      "https://icecast.vrtcdn.be/stubru_tijdloze-high.mp3"
    ],
    "br": [
      128
    ]
  },
  {
    "id": "klara",
    "name": "Klara",
    "category": "music",
    "streams": [
      "https://icecast.vrtcdn.be/klara-high.mp3"
    ],
    "br": [
      128
    ]
  },
  {
    "id": "willy",
    "name": "Willy",
    "category": "music",
    "streams": [
      "https://streams.radio.dpgmedia.cloud/redirect/willy_be/aac",
      "https://icecast-qmusicbe-cdp.triple-it.nl/willy.mp3"
    ],
    "br": [
      95,
      128
    ]
  },
  {
    "id": "qmusic-non-stop",
    "name": "Qmusic Non-Stop",
    "category": "music",
    "streams": [
      "https://icecast-qmusicnl-cdp.triple-it.nl/Qmusic_nl_nonstop_96.mp3"
    ],
    "br": [
      96
    ]
  },
  {
    "id": "classic-nl",
    "name": "Classic NL",
    "category": "music",
    "streams": [
      "https://classic.nl/streams/?s=main"
    ],
    "br": [
      192
    ]
  },
  {
    "id": "538-top-50",
    "name": "538 TOP 50",
    "category": "music",
    "streams": [
      "https://playerservices.streamtheworld.com/api/livestream-redirect/TLPSTR13AAC.aac"
    ],
    "br": [
      96
    ]
  },
  {
    "id": "omroep-brabant",
    "name": "Omroep Brabant",
    "category": "news",
    "streams": [
      "https://streaming.omroepbrabant.nl/mp3hq"
    ],
    "br": [
      256
    ]
  },
  {
    "id": "mnm-hits",
    "name": "MNM Hits",
    "category": "music",
    "streams": [
      "https://icecast.vrtcdn.be/mnm_hits-high.mp3"
    ],
    "br": [
      128
    ]
  },
  {
    "id": "npo-klassiek",
    "name": "NPO Klassiek",
    "category": "music",
    "streams": [
      "https://icecast.omroep.nl/radio4-bb-mp3"
    ],
    "br": [
      192
    ]
  },
  {
    "id": "deep-radio",
    "name": "Deep Radio",
    "category": "music",
    "streams": [
      "https://stream.deep.radio/hd"
    ],
    "br": [
      320
    ]
  },
  {
    "id": "joe-80-s-90-s",
    "name": "Joe 80's & 90's",
    "category": "music",
    "streams": [
      "https://icecast-qmusicbe-cdp.triple-it.nl/joe_80s_90s.mp3"
    ],
    "br": [
      128
    ]
  },
  {
    "id": "sky-radio-80-s-hits",
    "name": "Sky Radio 80's Hits",
    "category": "music",
    "streams": [
      "https://playerservices.streamtheworld.com/api/livestream-redirect/SRGSTR04.mp3"
    ],
    "br": [
      128
    ]
  },
  {
    "id": "npo-3fm-serious-radio",
    "name": "NPO 3FM Serious Radio",
    "category": "music",
    "streams": [
      "https://icecast.omroep.nl/3fm-bb-mp3"
    ],
    "br": [
      192
    ]
  },
  {
    "id": "radio-rijnmond",
    "name": "Radio Rijnmond",
    "category": "news",
    "streams": [
      "https://d2e9xgjjdd9cr5.cloudfront.net/icecast/rijnmond/radio-mp3"
    ],
    "br": [
      160
    ]
  },
  {
    "id": "hardcore-power-radio",
    "name": "Hardcore Power Radio",
    "category": "music",
    "streams": [
      "https://hardcorepower.beheerstream.nl/8012/stream"
    ],
    "br": [
      192
    ]
  },
  {
    "id": "sterren-nl",
    "name": "Sterren.nl",
    "category": "music",
    "streams": [
      "https://icecast.omroep.nl/radio2-sterrennl-mp3"
    ],
    "br": [
      192
    ]
  },
  {
    "id": "538-classics",
    "name": "538 Classics",
    "category": "music",
    "streams": [
      "https://playerservices.streamtheworld.com/api/livestream-redirect/TLPSTR08.mp3"
    ],
    "br": [
      128
    ]
  },
  {
    "id": "arrow-classic-rock",
    "name": "Arrow Classic Rock",
    "category": "music",
    "streams": [
      "https://stream.gal.io/arrow"
    ],
    "br": [
      192
    ]
  },
  {
    "id": "qmusic-het-foute-uur",
    "name": "Qmusic Het Foute Uur",
    "category": "music",
    "streams": [
      "https://icecast-qmusicnl-cdp.triple-it.nl/Qmusic_nl_fouteuur_96.mp3"
    ],
    "br": [
      96
    ]
  },
  {
    "id": "radionl",
    "name": "RADIONL",
    "category": "music",
    "streams": [
      "https://stream.radionl.fm/radionl"
    ],
    "br": [
      192
    ]
  },
  {
    "id": "tukker-fm",
    "name": "Tukker FM",
    "category": "music",
    "streams": [
      "https://stream.tukkerfm.nl/tukkerfm"
    ],
    "added": "2026-10-22",
    "br": [
      192
    ]
  },
  {
    "id": "classicnl-opera",
    "name": "Classicnl Opera",
    "category": "music",
    "streams": [
      "https://classic.nl/streams/?s=opera"
    ],
    "added": "2026-10-22",
    "br": [
      256
    ]
  },
  {
    "id": "real-hardstyle-radio",
    "name": "Real Hardstyle Radio",
    "category": "music",
    "streams": [
      "https://stream.realhardstyle.nl/"
    ],
    "added": "2026-10-22",
    "br": [
      192
    ]
  },
  {
    "id": "klara-continuo",
    "name": "Klara Continuo",
    "category": "music",
    "streams": [
      "https://icecast.vrtcdn.be/klaracontinuo-high.mp3"
    ],
    "added": "2026-10-22",
    "br": [
      128
    ]
  },
  {
    "id": "sky-radio-lounge",
    "name": "Sky Radio Lounge",
    "category": "music",
    "streams": [
      "https://28983.live.streamtheworld.com/SRGSTR07AAC_SC"
    ],
    "added": "2026-10-22",
    "br": [
      64
    ]
  },
  {
    "id": "veronica-rock-radio",
    "name": "Veronica Rock Radio",
    "category": "music",
    "streams": [
      "https://21223.live.streamtheworld.com/VERONICAAAC.aac"
    ],
    "added": "2026-10-22",
    "br": [
      64
    ]
  },
  {
    "id": "slam-housuh-in-de-pauzuh",
    "name": "SLAM! Housuh In De Pauzuh",
    "category": "music",
    "streams": [
      "https://stream.slam.nl/WEB16_MP3"
    ],
    "added": "2026-10-22",
    "br": [
      128
    ]
  },
  {
    "id": "sky-radio-hits",
    "name": "Sky Radio Hits",
    "category": "music",
    "streams": [
      "https://playerservices.streamtheworld.com/api/livestream-redirect/SRGSTR01.mp3?dist=skyradio_web&ttag=talpa_consent:0&gdpr=1&gdpr_consent=BO2svb6O2svb6ADABANLDTAAAAAxKAAA"
    ],
    "added": "2026-10-22",
    "br": [
      128
    ]
  },
  {
    "id": "all-oldies-channel",
    "name": "All Oldies Channel",
    "category": "music",
    "streams": [
      "https://radio.alloldieschannel.com:8000/stream"
    ],
    "added": "2026-10-22",
    "br": [
      192
    ]
  },
  {
    "id": "vrt-radio-2-west-vlaanderen",
    "name": "VRT Radio 2 West-Vlaanderen",
    "category": "music",
    "streams": [
      "https://icecast.vrtcdn.be/ra2wvl-high.mp3"
    ],
    "added": "2026-10-23",
    "br": [
      128
    ]
  },
  {
    "id": "slam-non-stop",
    "name": "SLAM! Non Stop",
    "category": "music",
    "streams": [
      "https://stream.radiocorp.nl/web10_mp3"
    ],
    "added": "2026-10-23",
    "br": [
      128
    ]
  },
  {
    "id": "qmusic-foute-uur",
    "name": "Qmusic Foute Uur",
    "category": "music",
    "streams": [
      "https://stream.qmusic.nl/fouteuur/aac"
    ],
    "added": "2026-10-23",
    "br": [
      96
    ]
  },
  {
    "id": "538",
    "name": "538",
    "category": "music",
    "streams": [
      "https://playerservices.streamtheworld.com/api/livestream-redirect/TLPSTR09.mp3"
    ],
    "added": "2026-10-23",
    "br": [
      128
    ]
  },
  {
    "id": "rtv-noord",
    "name": "RTV Noord",
    "category": "music",
    "streams": [
      "https://media.rtvnoord.nl/icecast/rtvnoord/radio"
    ],
    "added": "2026-10-23",
    "br": [
      192
    ]
  },
  {
    "id": "radio-gelderland",
    "name": "Radio Gelderland",
    "category": "news",
    "streams": [
      "https://d2od87akyl46nm.cloudfront.net/icecast/omroepgelderland/radiogelderland"
    ],
    "added": "2026-10-23",
    "br": [
      192
    ]
  },
  {
    "id": "vrt-radio-2-vlaams-brabant",
    "name": "VRT Radio 2 Vlaams-Brabant",
    "category": "music",
    "streams": [
      "https://icecast.vrtcdn.be/ra2vlb.aac"
    ],
    "added": "2026-10-24"
  },
  {
    "id": "alternative-rock-radio",
    "name": "Alternative Rock Radio",
    "category": "music",
    "streams": [
      "https://25243.live.streamtheworld.com/KINK_SC"
    ],
    "added": "2026-10-24",
    "br": [
      192
    ]
  },
  {
    "id": "omroep-zeeland-radio",
    "name": "Omroep Zeeland Radio",
    "category": "news",
    "streams": [
      "https://d3isaxd2t6q8zm.cloudfront.net/icecast/omroepzeeland/omroepzeeland_radio"
    ],
    "added": "2026-10-24",
    "br": [
      128
    ]
  },
  {
    "id": "joe-70s-80s",
    "name": "Joe 70s & 80s",
    "category": "music",
    "streams": [
      "https://icecast-qmusicnl-cdp.triple-it.nl/Joe_nl_high.aac"
    ],
    "added": "2026-10-24",
    "br": [
      96
    ]
  },
  {
    "id": "radio-m-utrecht",
    "name": "Radio M Utrecht",
    "category": "news",
    "streams": [
      "https://d18rwjdhpr8dcw.cloudfront.net/icecast/rtvutrecht/radiomutrecht-bb-mp3"
    ],
    "added": "2026-10-24",
    "br": [
      192
    ]
  },
  {
    "id": "willy-class-x",
    "name": "Willy Class X",
    "category": "music",
    "streams": [
      "https://streams.radio.dpgmedia.cloud/redirect/willy_be_class_x/aac"
    ],
    "added": "2026-10-24",
    "br": [
      96
    ]
  },
  {
    "id": "radio-noordzee",
    "name": "Radio Noordzee",
    "category": "music",
    "streams": [
      "https://playerservices.streamtheworld.com/api/livestream-redirect/TLPSTR17.mp3"
    ],
    "added": "2026-10-25",
    "br": [
      128
    ]
  },
  {
    "id": "npo-funx-nl",
    "name": "NPO FunX NL",
    "category": "music",
    "streams": [
      "https://icecast.omroep.nl/funx-bb-mp3"
    ],
    "added": "2026-10-25",
    "br": [
      192
    ]
  },
  {
    "id": "npo-blend",
    "name": "NPO Blend",
    "category": "music",
    "streams": [
      "https://icecast.omroep.nl/npoblend-bb-mp3"
    ],
    "added": "2026-10-25",
    "br": [
      192
    ]
  },
  {
    "id": "piraten-fm-1",
    "name": "Piraten.FM - 1",
    "category": "music",
    "streams": [
      "https://piraten.fm/top/1"
    ],
    "added": "2026-10-25",
    "br": [
      192
    ]
  },
  {
    "id": "vrt-radio-2-bene-bene",
    "name": "VRT Radio 2 Bene Bene",
    "category": "music",
    "streams": [
      "https://icecast.vrtcdn.be/radio2_benebene-high.mp3"
    ],
    "added": "2026-10-25",
    "br": [
      128
    ]
  },
  {
    "id": "studio-brussel-vuurland",
    "name": "Studio Brussel - Vuurland",
    "category": "music",
    "streams": [
      "https://icecast.vrtcdn.be/stubru_tgs.aac"
    ],
    "added": "2026-10-25"
  },
  {
    "id": "alleen-klassiek",
    "name": "Alleen Klassiek",
    "category": "music",
    "streams": [
      "https://playerservices.streamtheworld.com/api/livestream-redirect/SERVICE06.mp3"
    ],
    "added": "2026-10-26",
    "br": [
      192
    ]
  },
  {
    "id": "grand-prix-radio",
    "name": "Grand Prix Radio",
    "category": "music",
    "streams": [
      "https://playerservices.streamtheworld.com/api/livestream-redirect/GRAND_PRIX_RADIO.mp3"
    ],
    "added": "2026-10-26",
    "br": [
      192
    ]
  },
  {
    "id": "sky-radio-lovesongs",
    "name": "Sky Radio Lovesongs",
    "category": "music",
    "streams": [
      "https://22723.live.streamtheworld.com/SRGSTR03AAC_SC"
    ],
    "added": "2026-10-26",
    "br": [
      64
    ]
  },
  {
    "id": "pinguin-classics",
    "name": "Pinguin Classics",
    "category": "music",
    "streams": [
      "https://streams.pinguinradio.com/PinguinClassics192.mp3"
    ],
    "added": "2026-10-27",
    "br": [
      192
    ]
  },
  {
    "id": "groot-nieuws-radio",
    "name": "Groot Nieuws Radio",
    "category": "devotional",
    "streams": [
      "https://playerservices.streamtheworld.com/api/livestream-redirect/GNR.mp3"
    ],
    "added": "2026-10-27",
    "br": [
      192
    ]
  },
  {
    "id": "kink-90-s",
    "name": "Kink 90's",
    "category": "music",
    "streams": [
      "https://22663.live.streamtheworld.com/KINK_90S_SC"
    ],
    "added": "2026-10-27",
    "br": [
      192
    ]
  },
  {
    "id": "only-80-s-radio",
    "name": "Only 80's Radio",
    "category": "music",
    "streams": [
      "https://server-28.stream-server.nl:8850/stream"
    ],
    "added": "2026-10-27",
    "br": [
      192
    ]
  },
  {
    "id": "jesus-is-lord-radio",
    "name": "JESUS IS LORD radio",
    "category": "devotional",
    "streams": [
      "https://stream-285.surfernetwork.com/thdtw5xd9eiuv?zt=eyJhbGciOiJIUzI1NiJ9.eyJzdHJlYW0iOiJ0aGR0dzV4ZDllaXV2IiwiaG9zdCI6InN0cmVhbS0yODUuc3VyZmVybmV0d29yay5jb20iLCJydHRsIjo1LCJqdGkiOiI0OUMxUU9PMFIyeTl5SThnTno0VTB3IiwiaWF0IjoxNzg1OTU0NjI0LCJleHAiOjE3ODU5NTQ2ODR9.TEC2qyYYTCv3OjNepwCqgyWWPAoxPRanj5XLmznekcA"
    ],
    "added": "2026-10-27",
    "offline": true,
    "hidden": true
  },
  {
    "id": "vrt-radio-1-classics",
    "name": "VRT Radio 1 Classics",
    "category": "music",
    "streams": [
      "https://icecast.vrtcdn.be/radio1_classics-high.mp3",
      "https://icecast.vrtcdn.be/radio1_classics.aac"
    ],
    "added": "2026-10-27",
    "br": [
      128,
      0
    ]
  },
  {
    "id": "538-90s",
    "name": "538 90s",
    "category": "music",
    "streams": [
      "https://playerservices.streamtheworld.com/api/livestream-redirect/TLPSTR21AAC.aac"
    ],
    "added": "2026-10-28",
    "br": [
      96
    ]
  },
  {
    "id": "slam-housuh-in-de-pauzuh-96",
    "name": "SLAM! Housuh In De Pauzuh 96",
    "category": "music",
    "streams": [
      "https://stream.slam.nl/WEB16_AAC"
    ],
    "added": "2026-10-28",
    "br": [
      96
    ]
  },
  {
    "id": "studio-brussel-untz",
    "name": "Studio Brussel UNTZ",
    "category": "music",
    "streams": [
      "https://icecast.vrtcdn.be/stubru_untz.aac"
    ],
    "added": "2026-10-28"
  },
  {
    "id": "538-dance-departmetn",
    "name": "538 Dance Departmetn",
    "category": "music",
    "streams": [
      "https://playerservices.streamtheworld.com/api/livestream-redirect/TLPSTR01.mp3"
    ],
    "added": "2026-10-28",
    "br": [
      128
    ]
  },
  {
    "id": "slam-mixmarathon",
    "name": "Slam! Mixmarathon",
    "category": "music",
    "streams": [
      "https://stream.radiocorp.nl/web13_mp3"
    ],
    "added": "2026-10-28",
    "br": [
      128
    ]
  },
  {
    "id": "sublime-soul-classics",
    "name": "Sublime Soul Classics",
    "category": "music",
    "streams": [
      "https://stream.sublime.nl/web22_mp3"
    ],
    "added": "2026-10-28",
    "br": [
      128
    ]
  },
  {
    "id": "alswin-ambient-music",
    "name": "Alswin Ambient Music",
    "category": "music",
    "streams": [
      "https://server7.radio-streams.net/proxy/jwoiiktx/stream"
    ],
    "added": "2026-10-29",
    "br": [
      64
    ]
  },
  {
    "id": "mega-hit-fm",
    "name": "Mega Hit FM",
    "category": "music",
    "streams": [
      "https://megahitfm.krioyohosting.com:1012/stream"
    ],
    "added": "2026-10-29",
    "br": [
      128
    ]
  },
  {
    "id": "radio-2-antwerpen",
    "name": "Radio 2 Antwerpen",
    "category": "music",
    "streams": [
      "https://icecast.vrtcdn.be/ra2ant-high.mp3"
    ],
    "added": "2026-10-29",
    "br": [
      128
    ]
  },
  {
    "id": "brf2-radio",
    "name": "BRF2 Radio",
    "category": "music",
    "streams": [
      "https://streaming.brf.be/brf2-high.mp3"
    ],
    "added": "2026-10-29",
    "br": [
      128
    ]
  },
  {
    "id": "q-music-belgie",
    "name": "Q Music België",
    "category": "music",
    "streams": [
      "https://streams.radio.dpgmedia.cloud/redirect/qmusic_be/aac"
    ],
    "added": "2026-10-29",
    "br": [
      95
    ]
  },
  {
    "id": "radio-2-limburg",
    "name": "Radio 2 Limburg",
    "category": "music",
    "streams": [
      "https://icecast.vrtcdn.be/ra2lim-high.mp3"
    ],
    "added": "2026-10-29",
    "br": [
      128
    ]
  },
  {
    "id": "npo-funx-hip-hop",
    "name": "NPO FunX Hip Hop",
    "category": "music",
    "streams": [
      "https://icecast.omroep.nl/funx-hiphopfb-bb-mp3"
    ],
    "added": "2026-10-30",
    "br": [
      192
    ]
  },
  {
    "id": "npo-radio-4",
    "name": "NPO Radio 4",
    "category": "music",
    "streams": [
      "https://icecast.omroep.nl/radio4-sb-aac"
    ],
    "added": "2026-10-30",
    "br": [
      32
    ]
  },
  {
    "id": "npo-radio-4-concerten",
    "name": "NPO Radio 4 - Concerten",
    "category": "music",
    "streams": [
      "https://icecast.omroep.nl/radio4-eigentijds-mp3"
    ],
    "added": "2026-10-30",
    "br": [
      192
    ]
  },
  {
    "id": "slam-hardstyle",
    "name": "Slam! Hardstyle",
    "category": "music",
    "streams": [
      "https://streaming.slam.nl/web11_mp3"
    ],
    "added": "2026-10-31",
    "br": [
      128
    ]
  },
  {
    "id": "1achterhoek",
    "name": "1Achterhoek",
    "category": "music",
    "streams": [
      "https://nlpo.stream.vip/achterhoek/mp3-192/nlpo.stream.vip/"
    ],
    "added": "2026-10-31",
    "br": [
      192
    ]
  },
  {
    "id": "radio-538-party",
    "name": "Radio 538 Party",
    "category": "music",
    "streams": [
      "https://28553.live.streamtheworld.com/TLPSTR16_SC",
      "https://22533.live.streamtheworld.com/TLPSTR16_SC"
    ],
    "added": "2026-10-31",
    "br": [
      128,
      128
    ]
  },
  {
    "id": "kink-classics",
    "name": "KINK Classics",
    "category": "music",
    "streams": [
      "https://28553.live.streamtheworld.com/KINK_DNA_SC",
      "https://25243.live.streamtheworld.com/KINK_DNA_SC"
    ],
    "added": "2026-10-31",
    "br": [
      192,
      192
    ]
  },
  {
    "id": "radio-2-oost-vlaanderen",
    "name": "Radio 2 Oost-Vlaanderen",
    "category": "music",
    "streams": [
      "https://icecast.vrtcdn.be/ra2ovl-high.mp3"
    ],
    "added": "2026-10-31",
    "br": [
      128
    ]
  },
  {
    "id": "the-finest-amsterdam",
    "name": "The Finest Amsterdam",
    "category": "music",
    "streams": [
      "https://live.thefinest.amsterdam/hq"
    ],
    "added": "2026-10-31",
    "br": [
      256
    ]
  },
  {
    "id": "kink80s",
    "name": "KINK80s",
    "category": "music",
    "streams": [
      "https://29043.live.streamtheworld.com/KINK_DNA_SC"
    ],
    "added": "2026-11-01",
    "br": [
      192
    ]
  },
  {
    "id": "pinguin-on-the-rocks",
    "name": "Pinguin On the Rocks",
    "category": "music",
    "streams": [
      "https://streams.pinguinradio.com/PinguinOnTheRocks192.mp3"
    ],
    "added": "2026-11-01",
    "br": [
      192
    ]
  },
  {
    "id": "joe-all-the-way",
    "name": "Joe - All the way",
    "category": "music",
    "streams": [
      "https://playerservices.streamtheworld.com/api/livestream-redirect/JOE.mp3"
    ],
    "added": "2026-11-01",
    "br": [
      128
    ]
  },
  {
    "id": "sublime-jazz",
    "name": "Sublime Jazz",
    "category": "music",
    "streams": [
      "https://stream.sublime.nl/web21_mp3"
    ],
    "added": "2026-11-01",
    "br": [
      128
    ]
  },
  {
    "id": "nostalgie-extra-what-a-feeling",
    "name": "Nostalgie Extra (What a Feeling)",
    "category": "music",
    "streams": [
      "https://playerservices.streamtheworld.com/api/livestream-redirect/NOSTALGIEWAFEXTRA.mp3"
    ],
    "added": "2026-11-01",
    "br": [
      192
    ]
  },
  {
    "id": "sky-radio-smooth-hits",
    "name": "Sky Radio Smooth Hits",
    "category": "music",
    "streams": [
      "https://25223.live.streamtheworld.com/SRGSTR15AAC_SC",
      "https://22673.live.streamtheworld.com/SRGSTR15AAC_SC"
    ],
    "added": "2026-11-01",
    "br": [
      64,
      64
    ]
  },
  {
    "id": "radio-veronica-de-beste-90-s",
    "name": "Radio Veronica – De Beste 90's",
    "category": "music",
    "streams": [
      "https://21633.live.streamtheworld.com/DAB02_AAC.aac"
    ],
    "added": "2026-11-02",
    "br": [
      96
    ]
  },
  {
    "id": "q-foute-radio",
    "name": "Q-Foute Radio",
    "category": "music",
    "streams": [
      "https://streams.radio.dpgmedia.cloud/redirect/foute_radio_be/mp3"
    ],
    "added": "2026-11-02",
    "br": [
      128
    ]
  },
  {
    "id": "fantasy-radio-italo-disco",
    "name": "Fantasy Radio - Italo Disco",
    "category": "music",
    "streams": [
      "https://italo.live-streams.nl/fantasy"
    ],
    "added": "2026-11-02",
    "br": [
      256
    ]
  },
  {
    "id": "groot-nieuws-radio-blijde-klanken",
    "name": "Groot Nieuws Radio Blijde Klanken",
    "category": "music",
    "streams": [
      "https://playerservices.streamtheworld.com/api/livestream-redirect/GNRBK.mp3"
    ],
    "added": "2026-11-02",
    "br": [
      192
    ]
  },
  {
    "id": "vrt-radio-2-oost-vlaanderen",
    "name": "VRT Radio 2 Oost-Vlaanderen",
    "category": "music",
    "streams": [
      "https://icecast.vrtcdn.be/ra2ovl.aac"
    ],
    "added": "2026-11-02"
  },
  {
    "id": "radio-rgr-dance-rotselaar-be",
    "name": "Radio RGR Dance Rotselaar, Be",
    "category": "music",
    "streams": [
      "https://stream2.rgrfm.be/"
    ],
    "added": "2026-11-02",
    "br": [
      192
    ]
  },
  {
    "id": "tis-vloms-affligem-be-ns",
    "name": "'tis Vloms - Affligem, be (ns)",
    "category": "music",
    "streams": [
      "https://cast1.torontocast.com:4605/stream"
    ],
    "added": "2026-11-02",
    "br": [
      128
    ]
  },
  {
    "id": "radio-texel",
    "name": "Radio Texel",
    "category": "news",
    "streams": [
      "https://cast6.asurahosting.com/proxy/radiotex/stream"
    ],
    "added": "2026-11-02",
    "br": [
      192
    ]
  },
  {
    "id": "opsinjoor-volksradio",
    "name": "Opsinjoor Volksradio",
    "category": "music",
    "streams": [
      "https://media2.hostin.cc/volksradio.mp3"
    ],
    "added": "2026-11-02",
    "br": [
      192
    ]
  },
  {
    "id": "radio-538-ibiza",
    "name": "Radio 538 Ibiza",
    "category": "music",
    "streams": [
      "https://22613.live.streamtheworld.com/TLPSTR19_SC"
    ],
    "added": "2026-11-03",
    "br": [
      128
    ]
  },
  {
    "id": "bnl",
    "name": "BNL",
    "category": "music",
    "streams": [
      "https://stream.bnlradio.be/stream.mp3"
    ],
    "added": "2026-11-03",
    "br": [
      192
    ]
  },
  {
    "id": "citymusic",
    "name": "CityMusic",
    "category": "music",
    "streams": [
      "https://play.citymusic.be/citymusic.mp3"
    ],
    "added": "2026-11-03",
    "br": [
      192
    ]
  },
  {
    "id": "192-radio-hq",
    "name": "192 Radio (HQ)",
    "category": "music",
    "streams": [
      "https://server-27.stream-server.nl:8192/stream"
    ],
    "added": "2026-11-03",
    "br": [
      320
    ]
  },
  {
    "id": "radio-continu",
    "name": "Radio Continu",
    "category": "music",
    "streams": [
      "https://stream.radiocontinu.nl/radio-continu",
      "https://stream.radiocontinu.nl/radiocontinu"
    ],
    "added": "2026-11-03",
    "br": [
      96,
      192
    ]
  },
  {
    "id": "vlaamse-wonderjaren",
    "name": "Vlaamse Wonderjaren",
    "category": "music",
    "streams": [
      "https://cast1.torontocast.com:3305/stream"
    ],
    "added": "2026-11-03",
    "br": [
      128
    ]
  },
  {
    "id": "translation-of-the-quran-in-dutch",
    "name": "Translation of the Quran in Dutch",
    "category": "devotional",
    "streams": [
      "https://serverkw.quran-uni.com:8382/;"
    ],
    "added": "2026-11-04",
    "br": [
      128
    ]
  },
  {
    "id": "boo",
    "name": "Boo",
    "category": "music",
    "streams": [
      "https://stream03.level27.be/;stream.mp3"
    ],
    "added": "2026-11-04",
    "br": [
      320
    ]
  },
  {
    "id": "vrt-radio-bene",
    "name": "VRT Radio Bene",
    "category": "music",
    "streams": [
      "https://icecast.vrtcdn.be/radiobene.aac"
    ],
    "added": "2026-11-04"
  },
  {
    "id": "candlelight-radio",
    "name": "Candlelight Radio",
    "category": "music",
    "streams": [
      "https://candlelight.nl/candlelight.mp3"
    ],
    "added": "2026-11-04",
    "br": [
      128
    ]
  },
  {
    "id": "simone-fm",
    "name": "Simone FM",
    "category": "music",
    "streams": [
      "https://stream.simone.nl/simone"
    ],
    "added": "2026-11-04",
    "br": [
      192
    ]
  },
  {
    "id": "qmusic-maximum-hits",
    "name": "Qmusic Maximum Hits",
    "category": "music",
    "streams": [
      "https://audio-streaming.qmusic.be/q-maximum-hits.aac"
    ],
    "added": "2026-11-04",
    "br": [
      95
    ]
  },
  {
    "id": "vrt-radio-1-low",
    "name": "VRT Radio 1 (low)",
    "category": "news",
    "streams": [
      "https://icecast.vrtcdn.be/radio1-mid.mp3"
    ],
    "added": "2026-11-05",
    "br": [
      128
    ]
  },
  {
    "id": "funx-slow-jamz",
    "name": "FunX Slow Jamz",
    "category": "music",
    "streams": [
      "https://icecast.omroep.nl/funx-slowjamzfb-bb-mp3"
    ],
    "added": "2026-11-05",
    "br": [
      192
    ]
  },
  {
    "id": "radio-hulchul",
    "name": "Radio Hulchul",
    "category": "music",
    "streams": [
      "https://everestcast.live-streams.nl:18015/stream"
    ],
    "added": "2026-11-05",
    "br": [
      320
    ]
  },
  {
    "id": "frenchcore24fm-radio",
    "name": "FRENCHCORE24FM Radio",
    "category": "music",
    "streams": [
      "https://a8.asurahosting.com:7890/radio.mp3"
    ],
    "added": "2026-11-05",
    "br": [
      128
    ]
  },
  {
    "id": "qmusic-10s",
    "name": "Qmusic 10s",
    "category": "music",
    "streams": [
      "https://stream.qmusic.nl/10s/aac"
    ],
    "added": "2026-11-05",
    "br": [
      96
    ]
  },
  {
    "id": "br6-radio",
    "name": "BR6 Radio",
    "category": "news",
    "streams": [
      "https://qxjr001.digiplay.nl/stream/9160/stream"
    ],
    "added": "2026-11-05",
    "br": [
      192
    ]
  },
  {
    "id": "funx",
    "name": "FunX",
    "category": "music",
    "streams": [
      "https://icecast.omroep.nl/funx-sb-aac"
    ],
    "added": "2026-11-06",
    "br": [
      32
    ]
  },
  {
    "id": "rivierenland-radio",
    "name": "Rivierenland Radio",
    "category": "news",
    "streams": [
      "https://server-28.stream-server.nl:8802/stream"
    ],
    "added": "2026-11-06",
    "br": [
      320
    ]
  },
  {
    "id": "qmusic-q-allstars",
    "name": "Qmusic Q-Allstars",
    "category": "music",
    "streams": [
      "https://icecast-qmusicbe-cdp.triple-it.nl/q-allstars.aac"
    ],
    "added": "2026-11-06",
    "br": [
      95
    ]
  },
  {
    "id": "100-nl-liefde",
    "name": "100% NL Liefde",
    "category": "music",
    "streams": [
      "https://www.mp3streams.nl/zender/100-nl-liefde/stream/105-aac-96"
    ],
    "added": "2026-11-06",
    "br": [
      96
    ]
  },
  {
    "id": "nrj-belgie",
    "name": "NRJ België",
    "category": "music",
    "streams": [
      "https://playerservices.streamtheworld.com/api/livestream-redirect/NRJBELGIE.mp3?dist=radiobrowser"
    ],
    "added": "2026-11-06",
    "br": [
      192
    ]
  },
  {
    "id": "omrop-fryslan-radio",
    "name": "Omrop Fryslân Radio",
    "category": "music",
    "streams": [
      "https://d3pvma9xb2775h.cloudfront.net/icecast/omropfryslan/radio.mp3"
    ],
    "added": "2026-11-06",
    "br": [
      192
    ]
  },
  {
    "id": "christmas-hits-radio-nl",
    "name": "Christmas Hits Radio NL",
    "category": "music",
    "streams": [
      "https://stream06.dotpoint.nl:8006/stream"
    ],
    "added": "2026-11-07",
    "br": [
      128
    ]
  },
  {
    "id": "npo-funx-arab",
    "name": "NPO Funx Arab",
    "category": "music",
    "streams": [
      "https://icecast.omroep.nl/funx-arabfb-bb-mp3"
    ],
    "added": "2026-11-07",
    "br": [
      192
    ]
  },
  {
    "id": "soulradio",
    "name": "SoulRadio",
    "category": "music",
    "streams": [
      "https://29093.live.streamtheworld.com/SOULRADIOAAC_SC",
      "https://20073.live.streamtheworld.com/SOULRADIOAAC_SC"
    ],
    "added": "2026-11-07",
    "br": [
      96,
      96
    ]
  },
  {
    "id": "radio-538-verruckte-stunde",
    "name": "Radio 538 Verrückte Stunde",
    "category": "music",
    "streams": [
      "https://22713.live.streamtheworld.com/TLPSTR21_SC"
    ],
    "added": "2026-11-07",
    "br": [
      128
    ]
  },
  {
    "id": "bnr-business-beats",
    "name": "BNR Business Beats",
    "category": "music",
    "streams": [
      "https://playerservices.streamtheworld.com/api/livestream-redirect/BNR_BUSINESS_BEATS.mp3"
    ],
    "added": "2026-11-07",
    "br": [
      128
    ]
  },
  {
    "id": "pinguin-radio",
    "name": "Pinguin Radio",
    "category": "music",
    "streams": [
      "https://streams.pinguinradio.com/PinguinRadio320.mp3"
    ],
    "added": "2026-11-07",
    "br": [
      320
    ]
  },
  {
    "id": "mixstream-radio-dance",
    "name": "MixStream Radio - Dance",
    "category": "music",
    "streams": [
      "https://radio.mixstream.nl/dance.mp3"
    ],
    "added": "2026-11-08",
    "br": [
      192
    ]
  },
  {
    "id": "amsterdam-funk-channel-afc-low-bandwidth",
    "name": "Amsterdam Funk Channel (AFC) low bandwidth",
    "category": "music",
    "streams": [
      "https://stream.afc.fm/index.html?sid=2"
    ],
    "added": "2026-11-08",
    "br": [
      256
    ]
  },
  {
    "id": "veronica-goud-van-oud",
    "name": "Veronica Goud van oud",
    "category": "music",
    "streams": [
      "https://21633.live.streamtheworld.com/DAB01_AAC.aac"
    ],
    "added": "2026-11-08",
    "br": [
      96
    ]
  },
  {
    "id": "sinterklaas-radio",
    "name": "Sinterklaas Radio",
    "category": "music",
    "streams": [
      "https://stream.tbmp.nl:8000/sinterklaasradiohigh.mp3"
    ],
    "added": "2026-11-08",
    "br": [
      320
    ]
  },
  {
    "id": "pinguin-pluche",
    "name": "Pinguin Pluche",
    "category": "music",
    "streams": [
      "https://samcloud.spacial.com/api/listen?sid=98569&m=sc&rid=174384"
    ],
    "added": "2026-11-08",
    "br": [
      192
    ]
  },
  {
    "id": "rtv-oost-radio",
    "name": "RTV Oost Radio",
    "category": "news",
    "streams": [
      "https://streams.rtvoost.nl/audio/oost/mp3"
    ],
    "added": "2026-11-08",
    "br": [
      128
    ]
  },
  {
    "id": "l1-radio",
    "name": "L1 Radio",
    "category": "music",
    "streams": [
      "https://d34pj260kw1xmk.cloudfront.net/icecast/l1/radio-bb-mp3"
    ],
    "added": "2026-11-09",
    "br": [
      256
    ]
  },
  {
    "id": "jazz-de-ville-easy",
    "name": "Jazz de Ville - Easy",
    "category": "music",
    "streams": [
      "https://stream.jazzradiobymaestro.com/easy"
    ],
    "added": "2026-11-09",
    "br": [
      128
    ]
  },
  {
    "id": "jazz-de-ville-jazzy",
    "name": "Jazz de Ville - Jazzy",
    "category": "music",
    "streams": [
      "https://stream.jazzradiobymaestro.com/jazzy"
    ],
    "added": "2026-11-09",
    "br": [
      128
    ]
  }
];
window.STATIONS_CHECKED = "2026-12-26T18:58Z";
