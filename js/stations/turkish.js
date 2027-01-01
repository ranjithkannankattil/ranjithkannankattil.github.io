/* Turkish radio stations for radio.html — from radio-browser.info, kept only if the stream plays.
   Checked twice a day by scripts/check_streams.py (GitHub Actions).
   streams: tried in order; offline: set by the check when none work */
window.STATIONS = [
  {
    "id": "power-pop",
    "name": "Power POP",
    "category": "music",
    "streams": [
      "https://listen.powerapp.com.tr/powerpop/128/chunks.m3u8"
    ]
  },
  {
    "id": "virgin-radio-turkiye",
    "name": "Virgin Radio Türkiye",
    "category": "music",
    "streams": [
      "https://23613.live.streamtheworld.com/VIRGIN_RADIOAAC_SC",
      "https://29073.live.streamtheworld.com/VIRGIN_RADIO_SC",
      "https://29103.live.streamtheworld.com/VIRGIN_RADIO_SC"
    ],
    "br": [
      64,
      64,
      64
    ]
  },
  {
    "id": "slow-turk",
    "name": "Slow Turk",
    "category": "music",
    "streams": [
      "https://radyo.duhnet.tv/ak_dtvh_slowturk"
    ],
    "hidden": true,
    "offline": true
  },
  {
    "id": "radyo-seymen",
    "name": "Radyo Seymen",
    "category": "music",
    "streams": [
      "https://yayin.radyoseymen.com.tr:1070/stream"
    ],
    "br": [
      128
    ]
  },
  {
    "id": "radyo-fenomen",
    "name": "Radyo Fenomen",
    "category": "music",
    "streams": [
      "https://live.radyofenomen.com/fenomen/128/icecast.audio"
    ],
    "br": [
      56
    ]
  },
  {
    "id": "kafa-radyo",
    "name": "Kafa Radyo",
    "category": "music",
    "streams": [
      "https://moondigitaledge2.radyotvonline.net/kafaradyo/playlist.m3u8",
      "https://moondigitalmaster.radyotvonline.net/kafaradyo/playlist.m3u8"
    ],
    "br": [
      63,
      63
    ]
  },
  {
    "id": "radyo-45lik-yeni",
    "name": "Radyo 45lik yeni",
    "category": "music",
    "streams": [
      "https://stream.radyo45lik.com:4545/"
    ],
    "br": [
      128
    ]
  },
  {
    "id": "best-fm",
    "name": "Best FM",
    "category": "music",
    "streams": [
      "https://ssldyg.radyotvonline.com/best/bestfm.stream/playlist.m3u8"
    ],
    "br": [
      128
    ]
  },
  {
    "id": "dinamo-fm-sleep",
    "name": "dinamo.fm sleep",
    "category": "music",
    "streams": [
      "https://channels.dinamo.fm/sleep-mp3"
    ],
    "br": [
      320
    ]
  },
  {
    "id": "102-1-arabeskin-merkezi-fm",
    "name": "102.1 Arabeskin Merkezi FM",
    "category": "music",
    "streams": [
      "https://canli.arabeskinmerkezi.com:9180/stream"
    ],
    "br": [
      128
    ]
  },
  {
    "id": "baba-radyo",
    "name": "Baba Radyo",
    "category": "music",
    "streams": [
      "https://officialbabaradyo.radyotvonline.net/babaofficial"
    ],
    "br": [
      128
    ]
  },
  {
    "id": "kalp-fm",
    "name": "Kalp FM",
    "category": "music",
    "streams": [
      "https://yayin.kalpfm.com:8080/"
    ],
    "br": [
      128
    ]
  },
  {
    "id": "dinamo-fm-deep",
    "name": "dinamo.fm deep",
    "category": "music",
    "streams": [
      "https://channels.dinamo.fm/deep-mp3"
    ],
    "br": [
      320
    ]
  },
  {
    "id": "cnn-turk-radyo",
    "name": "Cnn Türk Radyo",
    "category": "music",
    "streams": [
      "https://moondigitaledge2.radyotvonline.net/cnnturk/playlist.m3u8?listeningSessionID=669e367246737fe5_6249184_Zq120UIn__0000001w2Bs&downloadSessionID=0"
    ]
  },
  {
    "id": "trt-radyo-haber",
    "name": "TRT Radyo Haber",
    "category": "news",
    "streams": [
      "https://trt.radyotvonline.net/trthaber"
    ],
    "br": [
      129
    ]
  },
  {
    "id": "azadi-fm",
    "name": "Azadi FM",
    "category": "music",
    "streams": [
      "https://amed.ozelip.com/8040/;"
    ],
    "br": [
      64
    ]
  },
  {
    "id": "akra-fm",
    "name": "Akra FM",
    "category": "devotional",
    "streams": [
      "https://d3r5bwwuab2v60.cloudfront.net/akracanli2/_definst_/livestream_aac/playlist.m3u8"
    ],
    "br": [
      50
    ]
  },
  {
    "id": "autolife-radio-azerbaijan",
    "name": "AutoLife Radio Azerbaijan",
    "category": "music",
    "streams": [
      "https://radio.autoliferadio.com:8090/radio"
    ],
    "br": [
      192
    ]
  },
  {
    "id": "trt-radyo-1",
    "name": "TRT Radyo 1",
    "category": "music",
    "streams": [
      "https://trt.radyotvonline.net/trt1"
    ],
    "br": [
      129
    ]
  },
  {
    "id": "diyanet-kur-an-radyo",
    "name": "Diyanet Kur'an Radyo",
    "category": "devotional",
    "streams": [
      "https://eustr73.mediatriple.net/videoonlylive/mtikoimxnztxlive/broadcast_5e3c14192aa92.smil/playlist.m3u8"
    ],
    "br": [
      141
    ]
  },
  {
    "id": "dinamo-fm-caffe",
    "name": "dinamo.fm caffe",
    "category": "music",
    "streams": [
      "https://channels.dinamo.fm/caffe-mp3"
    ],
    "br": [
      320
    ]
  },
  {
    "id": "turkiyem-fm",
    "name": "Türkiyem FM",
    "category": "music",
    "streams": [
      "https://server7.streamserver24.com/proxy/turkiyemfm?mp=/stream"
    ],
    "br": [
      128
    ]
  },
  {
    "id": "90-lar-turkce-pop",
    "name": "90'lar Türkçe Pop",
    "category": "music",
    "streams": [
      "https://moondigitalmaster.radyotvonline.net/90lar/playlist.m3u8"
    ],
    "br": [
      128
    ]
  },
  {
    "id": "radyo-sputnik",
    "name": "Radyo Sputnik",
    "category": "news",
    "streams": [
      "https://icecast-rian.cdnvideo.ru/voicestm"
    ],
    "br": [
      128
    ]
  },
  {
    "id": "101-4-hatay-tempo-fm",
    "name": "101.4 Hatay Tempo FM",
    "category": "music",
    "streams": [
      "https://sslyayin.netyayin.net:1215/stream"
    ],
    "br": [
      96
    ]
  },
  {
    "id": "radyo-35",
    "name": "Radyo 35",
    "category": "music",
    "streams": [
      "https://yayin.turkhosted.com/6012/stream"
    ],
    "br": [
      128
    ]
  },
  {
    "id": "dinamo-fm-discotheque",
    "name": "dinamo.fm discotheque",
    "category": "music",
    "streams": [
      "https://channels.dinamo.fm/discotheque-mp3"
    ],
    "br": [
      320
    ]
  },
  {
    "id": "pal-nostalji",
    "name": "PAL Nostalji",
    "category": "music",
    "streams": [
      "https://moondigitaledge.radyotvonline.net/palnostalji/playlist.m3u8"
    ],
    "br": [
      128
    ]
  },
  {
    "id": "radio-ava-turkiye",
    "name": "Radio Ava Turkiye",
    "category": "music",
    "streams": [
      "https://play.markaradyo.com:8002/stream"
    ],
    "br": [
      192
    ]
  },
  {
    "id": "radiotedu-jazz",
    "name": "RadioTEDU Jazz",
    "category": "music",
    "streams": [
      "https://stream.radiotedu.com/cazz",
      "https://stream.radiotedu.com/cazz-flac"
    ],
    "br": [
      320,
      320
    ]
  },
  {
    "id": "radyo-ilahi",
    "name": "Radyo İlahi",
    "category": "music",
    "streams": [
      "https://anadolu.liderhost.com.tr:10994/;"
    ],
    "br": [
      128
    ]
  },
  {
    "id": "karadut-fm",
    "name": "Karadut FM",
    "category": "devotional",
    "streams": [
      "https://yayin5.radyohizmeti.com/9982/stream"
    ],
    "br": [
      96
    ]
  },
  {
    "id": "powerturk-rap",
    "name": "PowerTürk Rap",
    "category": "music",
    "streams": [
      "https://live.powerapp.com.tr/powerturkrap/abr/playlist.m3u8"
    ],
    "br": [
      108
    ]
  },
  {
    "id": "trt3",
    "name": "TRT3",
    "category": "music",
    "streams": [
      "https://rd-trtradyo3.medya.trt.com.tr/master.m3u8"
    ],
    "br": [
      141
    ]
  },
  {
    "id": "dinamo-fm-locodyno",
    "name": "dinamo.fm locodyno",
    "category": "music",
    "streams": [
      "https://channels.dinamo.fm/locodyno-mp3"
    ],
    "br": [
      320
    ]
  },
  {
    "id": "radyo-fenomen-clubbin",
    "name": "Radyo Fenomen Clubbin",
    "category": "music",
    "streams": [
      "https://live.radyofenomen.com/fenomenclubbin/128/icecast.audio"
    ],
    "br": [
      56
    ]
  },
  {
    "id": "radio-antalya",
    "name": "Radio Antalya",
    "category": "music",
    "streams": [
      "https://my.radiolize.com/radio/8000/radio.mp3"
    ],
    "br": [
      320
    ]
  },
  {
    "id": "turk-rock-fm",
    "name": "Türk Rock FM",
    "category": "music",
    "streams": [
      "https://yayin5.radyohizmeti.com/8090/stream;"
    ],
    "br": [
      128
    ]
  },
  {
    "id": "a-spor",
    "name": "A spor",
    "category": "music",
    "streams": [
      "https://trkvz-radyolar.ercdn.net/asporradyo/chunklist.m3u8"
    ]
  },
  {
    "id": "afra-radyo",
    "name": "Afra Radyo",
    "category": "music",
    "streams": [
      "https://radyo.yayin.com.tr:5714/stream"
    ],
    "br": [
      322
    ]
  },
  {
    "id": "pop-90-turkiye",
    "name": "POP 90 Turkiye",
    "category": "music",
    "streams": [
      "https://23613.live.streamtheworld.com/POP90AAC_SC"
    ],
    "added": "2026-10-22",
    "br": [
      64
    ]
  },
  {
    "id": "bars-radyo-104-8",
    "name": "Barış Radyo 104.8",
    "category": "devotional",
    "streams": [
      "https://yayin2.canliyayin.org:9350/stream?/;stream.mp3"
    ],
    "added": "2026-10-22",
    "br": [
      128
    ]
  },
  {
    "id": "radio-44",
    "name": "Radio 44",
    "category": "music",
    "streams": [
      "https://radyo44.80.yayin.com.tr/stream"
    ],
    "added": "2026-10-22",
    "br": [
      192
    ]
  },
  {
    "id": "apacik-radyo",
    "name": "Apacik Radyo",
    "category": "music",
    "streams": [
      "https://stream.34bit.net/ar.aac"
    ],
    "added": "2026-10-23",
    "br": [
      128
    ]
  },
  {
    "id": "trt-memleketim-fm",
    "name": "TRT Memleketim FM",
    "category": "music",
    "streams": [
      "https://radio-trtmemleketimfm.medya.trt.com.tr/master.m3u8"
    ],
    "added": "2026-10-23",
    "br": [
      141
    ],
    "offline": true
  },
  {
    "id": "power-dance",
    "name": "Power Dance",
    "category": "music",
    "streams": [
      "https://listen.powerapp.com.tr/powerdance/mpeg/icecast.audio"
    ],
    "added": "2026-10-23",
    "br": [
      250
    ]
  },
  {
    "id": "hemdem-radyo",
    "name": "Hemdem Radyo",
    "category": "music",
    "streams": [
      "https://yayin.hemdemradyo.com/"
    ],
    "added": "2026-10-23",
    "br": [
      64
    ]
  },
  {
    "id": "super-fm-99-9",
    "name": "Süper FM 99.9",
    "category": "music",
    "streams": [
      "https://yayin.superfmradyo.com.tr/superfm/stream"
    ],
    "added": "2026-10-23",
    "br": [
      64
    ]
  },
  {
    "id": "radyo-gokceada",
    "name": "Radyo Gökçeada",
    "category": "music",
    "streams": [
      "https://radyo.yayin.com.tr:6179/;"
    ],
    "added": "2026-10-23",
    "br": [
      128
    ]
  },
  {
    "id": "powerturk-fm-turkey-2",
    "name": "Powertürk FM Turkey 2",
    "category": "music",
    "streams": [
      "https://live.powerapp.com.tr/powerturk/abr/powerturk/128/playlist.m3u8"
    ],
    "added": "2026-10-24",
    "br": [
      150
    ]
  },
  {
    "id": "istanbul-fm",
    "name": "İstanbul FM",
    "category": "music",
    "streams": [
      "https://yayin.istanbulfm.com.tr/istanbulfm/playlist.m3u8"
    ],
    "added": "2026-10-24",
    "br": [
      129
    ]
  },
  {
    "id": "ankara-universitesi-radyosu-radyo-ilef",
    "name": "Ankara Üniversitesi Radyosu Radyo İlef",
    "category": "music",
    "streams": [
      "https://radyo.ilef.net/stream"
    ],
    "added": "2026-10-24",
    "hidden": true,
    "offline": true
  },
  {
    "id": "yaren-fm",
    "name": "Yaren FM",
    "category": "music",
    "streams": [
      "https://yarenfmn.80.yayin.com.tr//stream"
    ],
    "added": "2026-10-24",
    "br": [
      128
    ]
  },
  {
    "id": "radyo-7-turku",
    "name": "Radyo 7 Türkü",
    "category": "music",
    "streams": [
      "https://moondigitaledge2.radyotvonline.net/radyo7turku/playlist.m3u8"
    ],
    "added": "2026-10-24",
    "br": [
      64
    ]
  },
  {
    "id": "24-radyo",
    "name": "24 Radyo",
    "category": "news",
    "streams": [
      "https://radyo24.radyotvonline.net/radyo24"
    ],
    "added": "2026-10-24",
    "br": [
      128
    ]
  },
  {
    "id": "radyo-sarkams",
    "name": "Radyo Sarıkamış",
    "category": "music",
    "streams": [
      "https://live.radyositesihazir.com:8004/stream"
    ],
    "added": "2026-10-25",
    "br": [
      128
    ]
  },
  {
    "id": "trt-tsr",
    "name": "TRT TSR",
    "category": "music",
    "streams": [
      "https://radio-trttsr.medya.trt.com.tr/master.m3u8"
    ],
    "added": "2026-10-25",
    "br": [
      141
    ],
    "offline": true
  },
  {
    "id": "radyo-mezopotamya",
    "name": "Radyo Mezopotamya",
    "category": "music",
    "streams": [
      "https://anadolu.liderhost.com.tr/9404/stream"
    ],
    "added": "2026-10-25",
    "br": [
      128
    ]
  },
  {
    "id": "radyo-karadeniz",
    "name": "Radyo Karadeniz",
    "category": "music",
    "streams": [
      "https://radyomar.80.yayin.com.tr/;"
    ],
    "added": "2026-10-25",
    "br": [
      128
    ]
  },
  {
    "id": "trt-trabzon",
    "name": "TRT Trabzon",
    "category": "music",
    "streams": [
      "https://radio-trttrabzon.medya.trt.com.tr/master.m3u8"
    ],
    "added": "2026-10-25",
    "br": [
      141
    ],
    "offline": true
  },
  {
    "id": "dinamo-fm-legacy",
    "name": "dinamo.fm legacy",
    "category": "music",
    "streams": [
      "https://channels.dinamo.fm/legacy-mp3"
    ],
    "added": "2026-10-25",
    "br": [
      320
    ]
  },
  {
    "id": "radiotedu-lo-fi",
    "name": "RadioTEDU Lo-Fi",
    "category": "music",
    "streams": [
      "https://stream.radiotedu.com/lofi"
    ],
    "added": "2026-10-26",
    "br": [
      320
    ]
  },
  {
    "id": "canliradyo-tr-canl-radyo-mac-dinle",
    "name": "canliradyo.tr - Canlı Radyo & Maç Dinle",
    "category": "music",
    "streams": [
      "https://dygedge.radyotvonline.net/kralpop/playlist.m3u8"
    ],
    "added": "2026-10-26",
    "br": [
      128
    ]
  },
  {
    "id": "dinamo-fm-fluent",
    "name": "dinamo.fm fluent",
    "category": "music",
    "streams": [
      "https://channels.dinamo.fm/fluent-mp3"
    ],
    "added": "2026-10-26",
    "br": [
      320
    ]
  },
  {
    "id": "trt-spor",
    "name": "Trt Spor",
    "category": "music",
    "streams": [
      "https://rd-trtradyo1.medya.trt.com.tr/master_128.m3u8"
    ],
    "added": "2026-10-26"
  },
  {
    "id": "radyo-kent",
    "name": "Radyo Kent",
    "category": "music",
    "streams": [
      "https://kentfm955.ozelip.com/9306/stream"
    ],
    "added": "2026-10-26",
    "br": [
      128
    ]
  },
  {
    "id": "gol-radyo",
    "name": "Göl Radyo",
    "category": "music",
    "streams": [
      "https://28553.live.streamtheworld.com/SUPER_FM_ITUNES.mp3"
    ],
    "added": "2026-10-26"
  },
  {
    "id": "radyo-eksen",
    "name": "Radyo Eksen",
    "category": "music",
    "streams": [
      "https://dygedge.radyotvonline.net/radyoeksen/playlist.m3u8"
    ],
    "added": "2026-10-27",
    "br": [
      128
    ]
  },
  {
    "id": "sizir-fm",
    "name": "Sizir FM",
    "category": "music",
    "streams": [
      "https://stream.radiojar.com/tamm1f7kk48uv"
    ],
    "added": "2026-10-27",
    "br": [
      128
    ]
  },
  {
    "id": "s1lhoutte-arabesk-fm",
    "name": "S1lhoutte Arabesk FM",
    "category": "music",
    "streams": [
      "https://yayin.radyoarabesk.com.tr:8000/stream"
    ],
    "added": "2026-10-27",
    "br": [
      128
    ]
  },
  {
    "id": "hey-radyo",
    "name": "HEY Radyo",
    "category": "music",
    "streams": [
      "https://usa4.fastcast4u.com/proxy/radyoizmirfm/mp3stream128"
    ],
    "added": "2026-10-27",
    "br": [
      256
    ]
  },
  {
    "id": "deva-fm-oyun-havas",
    "name": "Deva FM Oyun Havası",
    "category": "music",
    "streams": [
      "https://radyo.radyoimza.com/8034/stream"
    ],
    "added": "2026-10-27",
    "br": [
      128
    ]
  },
  {
    "id": "gevas-sesi-radyosu",
    "name": "Gevaş Sesi Radyosu",
    "category": "music",
    "streams": [
      "https://live.radyositesihazir.com:8056/stream"
    ],
    "added": "2026-10-27",
    "br": [
      128
    ]
  },
  {
    "id": "radyo-nida",
    "name": "Radyo Nida",
    "category": "devotional",
    "streams": [
      "https://anadolu.liderhost.com.tr/8106/stream"
    ],
    "added": "2026-10-28",
    "br": [
      112
    ]
  },
  {
    "id": "koroglu-fm",
    "name": "Köroğlu FM",
    "category": "music",
    "streams": [
      "https://yayin.turkhosted.com:6068/stream?/;stream.mp3"
    ],
    "added": "2026-10-28",
    "offline": true,
    "hidden": true
  },
  {
    "id": "mekke-fm",
    "name": "Mekke FM",
    "category": "devotional",
    "streams": [
      "https://radyodinle.cansuyufm.com/17175/stream;"
    ],
    "added": "2026-10-28",
    "br": [
      128
    ]
  },
  {
    "id": "dinamo-fm-smog",
    "name": "dinamo.fm smog",
    "category": "music",
    "streams": [
      "https://channels.dinamo.fm/smog-mp3"
    ],
    "added": "2026-10-28",
    "br": [
      320
    ]
  },
  {
    "id": "radyo-gonul-msralar",
    "name": "Radyo Gönül Mısraları",
    "category": "music",
    "streams": [
      "https://radyo.gonulmisralari.com/listen/canli/radio.mp3"
    ],
    "added": "2026-10-28",
    "br": [
      192
    ]
  },
  {
    "id": "antakya-renk-fm-hatay",
    "name": "Antakya Renk FM Hatay",
    "category": "music",
    "streams": [
      "https://radyo.yayindakiler.com:3016/renk"
    ],
    "added": "2026-10-28",
    "br": [
      96
    ]
  },
  {
    "id": "eregli-fm",
    "name": "Ereğli FM",
    "category": "news",
    "streams": [
      "https://radyo.yayindakiler.com:3000/stream"
    ],
    "added": "2026-10-29",
    "br": [
      128
    ]
  },
  {
    "id": "x-radio",
    "name": "X Radio",
    "category": "music",
    "streams": [
      "https://stream.xradio.com.tr:8770/stream"
    ],
    "added": "2026-10-29",
    "br": [
      128
    ]
  },
  {
    "id": "radyo-gol",
    "name": "Radyo Gol",
    "category": "music",
    "streams": [
      "https://edge1.radyotvonline.net/shoutcast/play/radyogol"
    ],
    "added": "2026-10-29",
    "br": [
      128
    ]
  },
  {
    "id": "mirac-fm",
    "name": "Miraç FM",
    "category": "devotional",
    "streams": [
      "https://anadolu.liderhost.com.tr:9416/stream"
    ],
    "added": "2026-10-29",
    "br": [
      128
    ]
  },
  {
    "id": "radyo-dogubayazt-fm-104-4",
    "name": "Radyo Doğubayazıt FM 104.4",
    "category": "music",
    "streams": [
      "https://radyo1.radyo-dinle.tc/8156/stream"
    ],
    "added": "2026-10-29",
    "br": [
      64
    ]
  },
  {
    "id": "radyoaura",
    "name": "RadyoAura",
    "category": "music",
    "streams": [
      "https://stream.radiaura.net/station-ea8ab46e-ae01-4b71-ad9a-fef58665b89c"
    ],
    "added": "2026-10-29",
    "br": [
      320
    ]
  },
  {
    "id": "ktu",
    "name": "KTU",
    "category": "music",
    "streams": [
      "https://sslyayin.netyayin.net/radyoktu/stream/;type=mp3"
    ],
    "added": "2026-10-30",
    "br": [
      96
    ]
  },
  {
    "id": "irvess",
    "name": "Irvess",
    "category": "music",
    "streams": [
      "https://irvess.com/stream/irvess"
    ],
    "added": "2026-10-30",
    "offline": true,
    "hidden": true
  },
  {
    "id": "radyo-tulu",
    "name": "Radyo Tulu",
    "category": "devotional",
    "streams": [
      "https://yayin2.canliyayin.org:8248/;*.mp3"
    ],
    "added": "2026-10-30",
    "br": [
      96
    ]
  },
  {
    "id": "pal-station",
    "name": "Pal Station",
    "category": "music",
    "streams": [
      "https://moondigitaledge.radyotvonline.net/palstation/playlist.m3u8"
    ],
    "added": "2026-10-31",
    "br": [
      127
    ]
  },
  {
    "id": "erkam-radyo",
    "name": "Erkam Radyo",
    "category": "devotional",
    "streams": [
      "https://api-tv5.yayin.com.tr:8002/mp3"
    ],
    "added": "2026-10-31",
    "br": [
      128
    ]
  },
  {
    "id": "kayseri-gozdefm",
    "name": "Kayseri Gözde FM",
    "category": "music",
    "streams": [
      "https://sslyayin.radyoyayini.com:7067/stream"
    ],
    "added": "2026-10-31",
    "br": [
      128
    ]
  },
  {
    "id": "metropol-fm-anadolu-nun-sesi",
    "name": "Metropol FM Anadolu'nun Sesi",
    "category": "music",
    "streams": [
      "https://metropolfm.streamabc.net/77_u5n4eyva95gt_xmxw-mp3-256-2656521"
    ],
    "added": "2026-10-31",
    "br": [
      256
    ]
  },
  {
    "id": "bizim-iller-radio",
    "name": "Bizim İller Radio",
    "category": "devotional",
    "streams": [
      "https://radyo.yayindakiler.com:4078/stream"
    ],
    "added": "2026-10-31",
    "offline": true,
    "hidden": true
  },
  {
    "id": "metropol-fm-berlin",
    "name": "Metropol FM Berlin",
    "category": "music",
    "streams": [
      "https://metropolfm.streamabc.net/77_8dsw7gc1qgz6_lc0t-mp3-256-6796112"
    ],
    "added": "2026-10-31",
    "br": [
      256
    ]
  },
  {
    "id": "mayday-records",
    "name": "Mayday Records",
    "category": "music",
    "streams": [
      "https://stream.maydayrecords.net/radio/8000/maydayrecords.mp3"
    ],
    "added": "2026-11-01",
    "br": [
      256
    ]
  },
  {
    "id": "gurbetci-fm",
    "name": "Gurbetçi FM",
    "category": "music",
    "streams": [
      "https://live.radyositesihazir.com/8062/stream"
    ],
    "added": "2026-11-01",
    "br": [
      64
    ]
  },
  {
    "id": "90-lar-pop",
    "name": "90 LAR POP",
    "category": "music",
    "streams": [
      "https://moondigitaledge.radyotvonline.net/90lar/playlist.m3u8"
    ],
    "added": "2026-11-01",
    "br": [
      128
    ]
  },
  {
    "id": "bars-fm-103-2",
    "name": "Barış FM 103.2",
    "category": "music",
    "streams": [
      "https://barisfm.ozelip.com:9588/stream"
    ],
    "added": "2026-11-01",
    "br": [
      12
    ]
  },
  {
    "id": "gul-fm",
    "name": "Gül FM",
    "category": "devotional",
    "streams": [
      "https://yayin2.canliyayin.org:10989/;*.mp3"
    ],
    "added": "2026-11-01",
    "br": [
      192
    ]
  },
  {
    "id": "radyo-odtu-rock",
    "name": "Radyo ODTU - Rock",
    "category": "music",
    "streams": [
      "https://stream.radyoodtu.com.tr/rock"
    ],
    "added": "2026-11-01",
    "br": [
      128
    ]
  },
  {
    "id": "self-fm",
    "name": "Self FM",
    "category": "music",
    "streams": [
      "https://ssl22.radyotelekom.com/8084/stream"
    ],
    "added": "2026-11-02",
    "br": [
      128
    ]
  },
  {
    "id": "radyo-dede-bilisim-test-yayn",
    "name": "Radyo Dede Bilişim Test Yayını",
    "category": "music",
    "streams": [
      "https://live.sinirsizhost.com.tr/8080/stream"
    ],
    "added": "2026-11-02",
    "br": [
      192
    ]
  },
  {
    "id": "radyo-mavi-denizim",
    "name": "Radyo Mavi Denizim",
    "category": "music",
    "streams": [
      "https://live.radyositesihazir.com/8076/stream"
    ],
    "added": "2026-11-02",
    "br": [
      128
    ]
  },
  {
    "id": "radiotedu-classic",
    "name": "RadioTEDU Classic",
    "category": "music",
    "streams": [
      "https://stream.radiotedu.com/classic",
      "https://stream.radiotedu.com/classic-flac"
    ],
    "added": "2026-11-02",
    "br": [
      320,
      320
    ]
  },
  {
    "id": "lp-roman-fm",
    "name": "LP Roman FM",
    "category": "music",
    "streams": [
      "https://stream.zeno.fm/netvowp5t54uv"
    ],
    "added": "2026-11-02",
    "br": [
      128
    ]
  },
  {
    "id": "radyo-karakocan",
    "name": "Radyo Karakoçan",
    "category": "music",
    "streams": [
      "https://radyokarakocan.ozelip.com/8006/stream"
    ],
    "added": "2026-11-02",
    "br": [
      112
    ]
  },
  {
    "id": "radyo-d",
    "name": "Radyo D",
    "category": "music",
    "streams": [
      "https://moondigitaledge2.radyotvonline.net/radyod/playlist.m3u8"
    ],
    "added": "2026-11-02",
    "br": [
      130
    ]
  },
  {
    "id": "trt-antalya",
    "name": "TRT Antalya",
    "category": "music",
    "streams": [
      "https://radio-trtantalya.medya.trt.com.tr/master.m3u8"
    ],
    "added": "2026-11-02",
    "br": [
      141
    ],
    "offline": true
  },
  {
    "id": "bestefm",
    "name": "Beste FM",
    "category": "music",
    "streams": [
      "https://stream.zeno.fm/tnvnovtgozstv"
    ],
    "added": "2026-11-02",
    "br": [
      128
    ]
  },
  {
    "id": "super-2-fm",
    "name": "Süper 2 FM",
    "category": "music",
    "streams": [
      "https://playerservices.streamtheworld.com/api/livestream-redirect/SUPER2_SC.mp3"
    ],
    "added": "2026-11-03",
    "br": [
      64
    ]
  },
  {
    "id": "radyo-gul",
    "name": "Radyo Gül",
    "category": "music",
    "streams": [
      "https://yayin2.canliyayin.org:8866/;*.mp3"
    ],
    "added": "2026-11-03",
    "br": [
      192
    ]
  },
  {
    "id": "fenomen-2010-lar-256",
    "name": "Fenomen 2010'lar 256",
    "category": "music",
    "streams": [
      "https://live.radyofenomen.com/fenomen2010/256/chunks.m3u8"
    ],
    "added": "2026-11-03"
  },
  {
    "id": "fenomen-256",
    "name": "Fenomen 256",
    "category": "music",
    "streams": [
      "https://live.radyofenomen.com/fenomen/256/chunks.m3u8"
    ],
    "added": "2026-11-03"
  },
  {
    "id": "bestefm-lounge",
    "name": "Beste FM Lounge",
    "category": "music",
    "streams": [
      "https://stream.epic-lounge.com/shisha-lounge?ref=streema"
    ],
    "added": "2026-11-03",
    "br": [
      192
    ]
  },
  {
    "id": "bloomberg-ht-radyo",
    "name": "Bloomberg HT Radyo",
    "category": "news",
    "streams": [
      "https://bloomberghtradyo.radyotvonline.net/bloomberghtradyo"
    ],
    "added": "2026-11-03",
    "br": [
      128
    ]
  },
  {
    "id": "trt-diyarbakr",
    "name": "TRT Diyarbakır",
    "category": "music",
    "streams": [
      "https://radio-trtgap.medya.trt.com.tr/master.m3u8"
    ],
    "added": "2026-11-04",
    "br": [
      106
    ]
  },
  {
    "id": "gonul-fm-97-3",
    "name": "Gönül FM 97.3",
    "category": "music",
    "streams": [
      "https://sslyayin.netyayin.net/gonulfm/stream"
    ],
    "added": "2026-11-04",
    "br": [
      96
    ]
  },
  {
    "id": "bestefm-mix",
    "name": "Beste FM Mix",
    "category": "music",
    "streams": [
      "https://yayin.radyomadyo.com:8002/"
    ],
    "added": "2026-11-04",
    "offline": true,
    "hidden": true
  },
  {
    "id": "radio-lora-97-5",
    "name": "Radio LoRa 97.5",
    "category": "music",
    "streams": [
      "https://livestream.lora.ch/lora.mp3"
    ],
    "added": "2026-11-04",
    "br": [
      160
    ]
  },
  {
    "id": "mixia-radio",
    "name": "Mixia Radio",
    "category": "music",
    "streams": [
      "https://radiomixia.fr/stream/mixia.mp3"
    ],
    "added": "2026-11-04",
    "br": [
      192
    ]
  },
  {
    "id": "joyturk-rock",
    "name": "JoyTürk Rock",
    "category": "music",
    "streams": [
      "https://23613.live.streamtheworld.com/JOYTURK_ROCK128AAC.aac",
      "https://21633.live.streamtheworld.com/JOYTURK_ROCK128AAC.aac?/;stream.mp3"
    ],
    "added": "2026-11-04",
    "br": [
      128,
      128
    ]
  },
  {
    "id": "edizfm",
    "name": "Ediz FM",
    "category": "music",
    "streams": [
      "https://edizfm.ozelip.com/8030/stream"
    ],
    "added": "2026-11-05"
  },
  {
    "id": "radyo-kaptan",
    "name": "Radyo Kaptan",
    "category": "music",
    "streams": [
      "https://live.sinirsizhost.com.tr/8008/stream"
    ],
    "added": "2026-11-05",
    "br": [
      128
    ]
  },
  {
    "id": "star-fm-95-5",
    "name": "Star FM 95.5",
    "category": "music",
    "streams": [
      "https://anadolu.liderhost.com.tr/9078/stream"
    ],
    "added": "2026-11-05",
    "br": [
      160
    ]
  },
  {
    "id": "loops-radio-elektronica-station",
    "name": "Loops Radio Elektronica Station",
    "category": "music",
    "streams": [
      "https://ssl22.radyotelekom.com/8232/stream"
    ],
    "added": "2026-11-05",
    "br": [
      128
    ]
  },
  {
    "id": "beyaz-tv",
    "name": "Beyaz TV",
    "tv": true,
    "category": "music",
    "streams": [
      "https://beyaztv-live.daioncdn.net/beyaztv/beyaztv_1080p.m3u8"
    ],
    "added": "2026-11-05"
  },
  {
    "id": "radyo-13-fm-96",
    "name": "Radyo 13 FM 96",
    "category": "music",
    "streams": [
      "https://radyo.yayindakiler.com:3050/stream"
    ],
    "added": "2026-11-05",
    "br": [
      128
    ]
  },
  {
    "id": "radyo-fikir",
    "name": "Radyo Fikir",
    "category": "music",
    "streams": [
      "https://studio21.radiolize.com/radio/8100/radio.mp3?1647021999"
    ],
    "added": "2026-11-06",
    "br": [
      64
    ]
  },
  {
    "id": "romantik-ses-isparta",
    "name": "Romantik Ses ISPARTA",
    "category": "music",
    "streams": [
      "https://radyo.romantikses.com/romantiksesispart/stream"
    ],
    "added": "2026-11-06",
    "br": [
      96
    ]
  },
  {
    "id": "yenikoy-fm",
    "name": "Yeniköy FM",
    "category": "music",
    "streams": [
      "https://anadolu.liderhost.com.tr:10924/stream"
    ],
    "added": "2026-11-06",
    "br": [
      128
    ]
  },
  {
    "id": "tum-zamanlarn-en-iyileri",
    "name": "Tüm Zamanların En İyileri",
    "category": "music",
    "streams": [
      "https://playerservices.streamtheworld.com/api/livestream-redirect/GHOAT_TR128AAC.aac",
      "https://25453.live.streamtheworld.com:443/GHOAT_TR128AAC.aac"
    ],
    "added": "2026-11-06",
    "br": [
      128,
      128
    ]
  },
  {
    "id": "tarkan",
    "name": "Tarkan",
    "category": "music",
    "streams": [
      "https://stream.pcradio.ru/tarkan-hi"
    ],
    "added": "2026-11-06"
  },
  {
    "id": "ahmet-kaya-anne-bul-beni-anne",
    "name": "Ahmet Kaya - Anne Bul Beni Anne",
    "category": "music",
    "streams": [
      "https://stream.zeno.fm/mk6qxx8hpm0uv"
    ],
    "added": "2026-11-06",
    "br": [
      128
    ]
  },
  {
    "id": "radyo-zergan-47",
    "name": "Radyo Zergan (47)",
    "category": "music",
    "streams": [
      "https://sslyayin.netyayin.net/radyozergan/;"
    ],
    "added": "2026-11-07",
    "br": [
      128
    ]
  },
  {
    "id": "dinamo-fm-live-from-minimuzikhol",
    "name": "dinamo.fm live from minimuzikhol",
    "category": "music",
    "streams": [
      "https://channels.dinamo.fm/mmradyo-mp3"
    ],
    "added": "2026-11-07",
    "br": [
      128
    ]
  },
  {
    "id": "ada-fm-98-5",
    "name": "Ada FM 98.5",
    "category": "music",
    "streams": [
      "https://radyo.yayin.com.tr:6040/stream"
    ],
    "added": "2026-11-07",
    "offline": true,
    "hidden": true
  },
  {
    "id": "genc-fm",
    "name": "Genç FM",
    "category": "music",
    "streams": [
      "https://yayin1.canlitv.fun/radyo/gencfm/chunklist_w1257533803.m3u8"
    ],
    "added": "2026-11-08"
  },
  {
    "id": "bitlis-fm-98-8",
    "name": "Bitlis FM 98.8",
    "category": "music",
    "streams": [
      "https://ssl22.radyotelekom.com:8172/;"
    ],
    "added": "2026-11-08",
    "br": [
      320
    ]
  },
  {
    "id": "tempo-fm-101-5",
    "name": "Tempo FM 101.5",
    "category": "music",
    "streams": [
      "https://live.radyo.in/8062/stream"
    ],
    "added": "2026-11-08",
    "br": [
      96
    ]
  },
  {
    "id": "radyo-zile-fm-93-5",
    "name": "Radyo Zile FM 93.5",
    "category": "music",
    "streams": [
      "https://radyozile.ozelip.com/8114/stream"
    ],
    "added": "2026-11-08",
    "br": [
      128
    ]
  },
  {
    "id": "bizim-fm-sile",
    "name": "Bizim FM Şile",
    "category": "music",
    "streams": [
      "https://stream.turkiyeradyolari.com/9300/stream?_t=1786859250066"
    ],
    "added": "2026-11-08",
    "br": [
      128
    ]
  },
  {
    "id": "kupe-fm",
    "name": "Küpe FM",
    "category": "music",
    "streams": [
      "https://icecast.netmedya.net/kupefm"
    ],
    "added": "2026-11-08",
    "br": [
      320
    ]
  },
  {
    "id": "mega-radyo-fm-97-7",
    "name": "Mega Radyo FM 97.7",
    "category": "music",
    "streams": [
      "https://dinle.megaradyoiskenderun.com/8024/stream"
    ],
    "added": "2026-11-09",
    "br": [
      128
    ]
  },
  {
    "id": "espiye-fm",
    "name": "Espiye FM",
    "category": "music",
    "streams": [
      "https://anadolu.liderhost.com.tr/9028/stream"
    ],
    "added": "2026-11-09",
    "br": [
      128
    ]
  },
  {
    "id": "erkam-radyo-2nd-stream",
    "name": "Erkam Radyo 2nd Stream",
    "category": "music",
    "streams": [
      "https://yayin2.canliyayin.org:10910/stream?"
    ],
    "added": "2026-11-09",
    "br": [
      128
    ]
  },
  {
    "id": "sivas-fm",
    "name": "Sivas FM",
    "category": "devotional",
    "streams": [
      "https://yayin2.canliyayin.org:10960/;stream"
    ],
    "added": "2026-11-09",
    "br": [
      128
    ]
  },
  {
    "id": "radiotedu-rock",
    "name": "RadioTEDU Rock",
    "category": "music",
    "streams": [
      "https://stream.radiotedu.com/rock"
    ],
    "added": "2026-11-09",
    "br": [
      320
    ]
  },
  {
    "id": "translation-of-the-quran-in-turkish",
    "name": "Translation of the Quran in Turkish",
    "category": "devotional",
    "streams": [
      "https://serverkw.quran-uni.com:8258/;"
    ],
    "added": "2026-11-09",
    "br": [
      128
    ]
  },
  {
    "id": "91-8-istanbul-un-sesi",
    "name": "91.8 İstanbul'un Sesi",
    "category": "music",
    "streams": [
      "https://yayin.radyomadyo.com:9180/stream"
    ],
    "added": "2026-11-09",
    "br": [
      128
    ]
  },
  {
    "id": "dadas-fm-erzurum",
    "name": "Dadaş FM Erzurum",
    "category": "music",
    "streams": [
      "https://sslyayin.netyayin.net:8084/stream/;stream.mp3"
    ],
    "added": "2026-11-09",
    "br": [
      128
    ]
  },
  {
    "id": "loops-radio-house-station",
    "name": "Loops Radio House Station",
    "category": "music",
    "streams": [
      "https://loopsdeep.ozelip.com/7806/stream"
    ],
    "added": "2026-11-09",
    "br": [
      64
    ]
  }
];
window.STATIONS_CHECKED = "2027-01-01T08:20Z";
