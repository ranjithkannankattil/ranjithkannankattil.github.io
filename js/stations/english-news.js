/* English News radio stations for radio.html — every stream was play-tested on ranjithkb.com.
   Checked twice a day by scripts/check_streams.py (GitHub Actions).
   streams: tried in order; offline: set by the check when none work */
window.STATIONS = [
  {
    "id": "bbc-world-service",
    "name": "BBC World Service",
    "category": "uk",
    "streams": [
      "https://stream.live.vc.bbcmedia.co.uk/bbc_world_service",
      "https://as-hls-ww-live.akamaized.net/pool_87948813/live/ww/bbc_world_service/bbc_world_service.isml/bbc_world_service-audio%3d128000.norewind.m3u8"
    ],
    "where": "UK",
    "br": [
      56,
      0
    ]
  },
  {
    "id": "npr-24-hour-program-stream",
    "name": "NPR 24 Hour Program Stream",
    "category": "us",
    "streams": [
      "https://npr-ice.streamguys1.com/live.mp3"
    ],
    "where": "US",
    "br": [
      96
    ]
  },
  {
    "id": "cnn",
    "name": "CNN",
    "category": "us",
    "streams": [
      "https://tunein.cdnstream1.com/2868_96.mp3"
    ],
    "where": "US",
    "br": [
      96
    ]
  },
  {
    "id": "cnn-international-audio",
    "name": "CNN International Audio",
    "category": "us",
    "streams": [
      "https://tunein.cdnstream1.com/3519_96.aac"
    ],
    "where": "US",
    "br": [
      96
    ]
  },
  {
    "id": "fox-news-radio",
    "name": "Fox News Radio",
    "category": "us",
    "streams": [
      "https://live.amperwave.net/direct/foxnewsradio-foxnewsradioaac-imc?source=fnr.web"
    ],
    "where": "US",
    "br": [
      64
    ]
  },
  {
    "id": "msnbc",
    "name": "MSNBC",
    "category": "us",
    "streams": [
      "https://tunein.cdnstream1.com/3511_96.mp3"
    ],
    "where": "US",
    "br": [
      96
    ]
  },
  {
    "id": "nbc-news-radio",
    "name": "NBC News Radio",
    "category": "us",
    "streams": [
      "https://stream.revma.ihrhls.com/zc6043"
    ],
    "where": "US"
  },
  {
    "id": "cbs-news",
    "name": "CBS News",
    "category": "us",
    "streams": [
      "https://cbsn-us.cbsnstream.cbsnews.com/out/v1/55a8648e8f134e82a470f83d562deeca/master.m3u8"
    ],
    "where": "US",
    "br": [
      273
    ]
  },
  {
    "id": "sky-news-australia-radio",
    "name": "Sky News Australia Radio",
    "category": "anz",
    "streams": [
      "https://playerservices.streamtheworld.com/api/livestream-redirect/NOVA_SKYNEWSAAC.aac"
    ],
    "where": "Australia",
    "br": [
      64
    ]
  },
  {
    "id": "gb-news",
    "name": "GB News",
    "category": "uk",
    "streams": [
      "https://listen-gbnews.sharp-stream.com/gbnews.mp3"
    ],
    "where": "UK",
    "br": [
      128
    ]
  },
  {
    "id": "times-radio",
    "name": "Times Radio",
    "category": "uk",
    "streams": [
      "https://timesradio.wireless.radio/stream"
    ],
    "where": "UK",
    "br": [
      128
    ]
  },
  {
    "id": "lbc-news",
    "name": "LBC News",
    "category": "uk",
    "streams": [
      "https://media-ssl.musicradio.com/LBCNewsUK"
    ],
    "where": "UK",
    "br": [
      48
    ]
  },
  {
    "id": "al-jazeera-english",
    "name": "Al Jazeera English",
    "tv": true,
    "category": "world",
    "streams": [
      "https://live-hls-audio-web-aje.getaj.net/VOICE-AJE/01.m3u8"
    ],
    "where": "Qatar"
  },
  {
    "id": "cna-938-live-singapore",
    "name": "CNA 938 Live Singapore",
    "category": "world",
    "streams": [
      "https://28453.live.streamtheworld.com/938NOW_PREM_SC"
    ],
    "where": "Singapore",
    "br": [
      64
    ]
  },
  {
    "id": "abc-newsradio",
    "name": "ABC NewsRadio",
    "category": "anz",
    "streams": [
      "https://abc.streamguys1.com/live/newsradio/icecast.audio"
    ],
    "where": "Australia",
    "br": [
      56
    ]
  },
  {
    "id": "bloomberg-uk",
    "name": "Bloomberg UK",
    "category": "uk",
    "streams": [
      "https://bloomberg-live-prod-us-east-1.s3.amazonaws.com/rad/Channel-RAD-AWS-virginia-1/Source-RadUK-96-1_live.m3u8"
    ],
    "where": "UK"
  },
  {
    "id": "newstalk-ireland",
    "name": "Newstalk Ireland",
    "category": "uk",
    "streams": [
      "https://edge.audioxi.com/NT"
    ],
    "where": "Ireland",
    "br": [
      128
    ]
  },
  {
    "id": "cbc-radio-one-vancouver",
    "name": "CBC Radio One Vancouver",
    "category": "canada",
    "streams": [
      "https://27033.live.streamtheworld.com/CBU2FM_CBC_SC"
    ],
    "where": "Canada",
    "br": [
      128
    ]
  },
  {
    "id": "wnyc-93-9-fm",
    "name": "WNYC 93.9 FM",
    "category": "us",
    "streams": [
      "https://fm939.wnyc.org/wnycfm.aac"
    ],
    "where": "US",
    "br": [
      31
    ]
  },
  {
    "id": "cgtn-radio",
    "name": "CGTN Radio",
    "category": "world",
    "streams": [
      "https://sk.cri.cn/am846.m3u8"
    ],
    "where": "China"
  },
  {
    "id": "houston-public-media-news-88-7",
    "name": "Houston Public Media News 88.7",
    "category": "us",
    "streams": [
      "https://stream.houstonpublicmedia.org/news-aac"
    ],
    "where": "US",
    "br": [
      64
    ]
  },
  {
    "id": "wamu-88-5-washington",
    "name": "WAMU 88.5 Washington",
    "category": "us",
    "streams": [
      "https://wamu.cdnstream1.com/wamu.mp3"
    ],
    "where": "US",
    "br": [
      96
    ]
  },
  {
    "id": "bbc-radio-4",
    "name": "BBC Radio 4",
    "category": "uk",
    "streams": [
      "https://as-hls-ww-live.akamaized.net/pool_55057080/live/ww/bbc_radio_fourfm/bbc_radio_fourfm.isml/bbc_radio_fourfm-audio%3d128000.norewind.m3u8"
    ],
    "added": "2026-10-22",
    "where": "UK"
  },
  {
    "id": "bbc-radio-5-live",
    "name": "BBC Radio 5 Live",
    "category": "uk",
    "streams": [
      "https://as-hls-ww-live.akamaized.net/pool_89021708/live/ww/bbc_radio_five_live/bbc_radio_five_live.isml/bbc_radio_five_live-audio%3d128000.norewind.m3u8"
    ],
    "added": "2026-10-22",
    "where": "UK"
  },
  {
    "id": "bbc-live-news",
    "name": "BBC Live News",
    "category": "uk",
    "streams": [
      "https://as-hls-ww-live.akamaized.net/pool_53367543/live/ww/bbc_sounds_news/bbc_sounds_news.isml/bbc_sounds_news-audio%3d128000.norewind.m3u8"
    ],
    "added": "2026-10-22",
    "where": "UK"
  },
  {
    "id": "rte1",
    "name": "RTE1",
    "category": "uk",
    "streams": [
      "https://icecast.rte.ie/radio1"
    ],
    "added": "2026-10-22",
    "where": "Ireland",
    "br": [
      160
    ]
  },
  {
    "id": "bbc-news-hd-720p",
    "name": "BBC News HD (720P)",
    "tv": true,
    "category": "uk",
    "streams": [
      "https://vs-hls-push-ww-live.akamaized.net/x=4/i=urn:bbc:pips:service:bbc_news_channel_hd/t=3840/v=pv14/b=5070016/main.m3u8"
    ],
    "added": "2026-10-22",
    "where": "UK"
  },
  {
    "id": "citi-fm",
    "name": "Citi FM",
    "category": "world",
    "streams": [
      "https://citi973fm.radioca.st/index.html:80/;stream.mp3"
    ],
    "added": "2026-10-22",
    "where": "Ghana",
    "br": [
      128
    ]
  },
  {
    "id": "bloomberg-am-new-york-ny",
    "name": "Bloomberg AM New York, NY",
    "category": "us",
    "streams": [
      "https://18003.live.streamtheworld.com/WBBRNYAAC_SC"
    ],
    "added": "2026-10-22",
    "where": "US",
    "br": [
      32
    ]
  },
  {
    "id": "3aw-melbourne-693-am",
    "name": "3AW - Melbourne - 693 AM",
    "category": "anz",
    "streams": [
      "https://playerservices.streamtheworld.com/api/livestream-redirect/3AW.mp3"
    ],
    "added": "2026-10-23",
    "where": "Australia",
    "br": [
      48
    ]
  },
  {
    "id": "radio-plus-mauritius",
    "name": "Radio Plus Mauritius",
    "category": "world",
    "streams": [
      "https://stream.radioplus.mu:8000/radio.mp3"
    ],
    "added": "2026-10-23",
    "where": "Mauritius",
    "br": [
      128
    ]
  },
  {
    "id": "power-98-7",
    "name": "Power 98.7",
    "category": "world",
    "streams": [
      "https://edge.iono.fm/xice/65_medium.aac"
    ],
    "added": "2026-10-23",
    "where": "South Africa"
  },
  {
    "id": "joy-fm",
    "name": "Joy FM",
    "category": "world",
    "streams": [
      "https://mmg.streamguys1.com/JoyFM-mp3?key=8689cc761932e3151f94ddbdbfdf4aa0f4000234b5caeaaa179a2fc0d59a4be9b8b774c3653cb14d1fd76f5cbf80e482&awparams=playerid%3ASGplayer%3B&amsparams=playerid%3ASGplayer%3Bskey%3A1609840716923%3B&aw_0_req.gdpr=true&us_privacy=1YNN"
    ],
    "added": "2026-10-23",
    "where": "Ghana",
    "br": [
      128
    ]
  },
  {
    "id": "lbc-london",
    "name": "LBC London",
    "category": "uk",
    "streams": [
      "https://media-ice.musicradio.com/LBCUKMP3Low"
    ],
    "added": "2026-10-23",
    "where": "UK",
    "br": [
      48
    ]
  },
  {
    "id": "abc-radio-national",
    "name": "ABC Radio National",
    "category": "anz",
    "streams": [
      "https://abc.streamguys1.com/live/rnnsw/icecast.audio"
    ],
    "added": "2026-10-23",
    "where": "Australia",
    "br": [
      56
    ]
  },
  {
    "id": "bbc-radio-scotland",
    "name": "BBC Radio Scotland",
    "category": "uk",
    "streams": [
      "https://as-hls-ww-live.akamaized.net/pool_43322914/live/ww/bbc_radio_scotland_fm/bbc_radio_scotland_fm.isml/bbc_radio_scotland_fm-audio%3d128000.norewind.m3u8"
    ],
    "added": "2026-10-24",
    "where": "UK"
  },
  {
    "id": "zbs-zodiak-fm",
    "name": "ZBS Zodiak FM",
    "category": "world",
    "streams": [
      "https://ice31.securenetsystems.net/0079"
    ],
    "added": "2026-10-24",
    "where": "Malawi",
    "br": [
      32
    ]
  },
  {
    "id": "ujyaalo-90-network",
    "name": "Ujyaalo 90 Network",
    "category": "world",
    "streams": [
      "https://stream.zenolive.com/wtuvp08xq1duv"
    ],
    "added": "2026-10-24",
    "where": "Nepal",
    "br": [
      112
    ]
  },
  {
    "id": "redfm",
    "name": "RED FM",
    "category": "world",
    "streams": [
      "https://22273.live.streamtheworld.com/RED_FMAAC.aac"
    ],
    "added": "2026-10-24",
    "where": "Malaysia",
    "br": [
      64
    ]
  },
  {
    "id": "falklands-radio-530-stanley",
    "name": "Falklands Radio 530 Stanley",
    "category": "world",
    "streams": [
      "https://streaming.broadcastradio.com:8332/flklnd"
    ],
    "added": "2026-10-24",
    "where": "The Falkland Islands Malvinas",
    "br": [
      128
    ]
  },
  {
    "id": "kcrw-88-9-fm-live",
    "name": "KCRW 88.9 FM - Live",
    "category": "us",
    "streams": [
      "https://streams.kcrw.com/kcrw_mp3?aw_0_1st.playerid=radio-browser.info"
    ],
    "added": "2026-10-24",
    "where": "US",
    "br": [
      192
    ]
  },
  {
    "id": "abc-radio-sydney",
    "name": "ABC Radio Sydney",
    "category": "anz",
    "streams": [
      "https://mediaserviceslive.akamaized.net/hls/live/2038302/localsydney/masterhq.m3u8"
    ],
    "added": "2026-10-25",
    "where": "Australia",
    "br": [
      82
    ]
  },
  {
    "id": "774-abc-melbourne",
    "name": "774 ABC Melbourne",
    "category": "anz",
    "streams": [
      "https://streaming.abc-cdn.net.au/audio/hls/localmelbourne.m3u8?source=web"
    ],
    "added": "2026-10-25",
    "where": "Australia",
    "br": [
      82
    ]
  },
  {
    "id": "wtam-1100-cleveland-ohio",
    "name": "WTAM 1100 - Cleveland, Ohio",
    "category": "us",
    "streams": [
      "https://stream.revma.ihrhls.com/zc1749"
    ],
    "added": "2026-10-25",
    "where": "US"
  },
  {
    "id": "radio-exterior-de-espana",
    "name": "Radio Exterior de España",
    "category": "world",
    "streams": [
      "https://dispatcher.rndfnk.com/crtve/rneree/main/mp3/high"
    ],
    "added": "2026-10-26",
    "where": "Spain",
    "br": [
      128
    ]
  },
  {
    "id": "ctv-news-audio-channel",
    "name": "CTV News Audio Channel",
    "category": "canada",
    "streams": [
      "https://29324.live.streamtheworld.com/TV_CTV_NEWSAAC_SC"
    ],
    "added": "2026-10-26",
    "where": "Canada",
    "br": [
      40
    ]
  },
  {
    "id": "fresh-105-9-fm-ibadan",
    "name": "Fresh 105.9 FM Ibadan",
    "category": "world",
    "streams": [
      "https://stream.zenolive.com/e9x2n97b9uduv"
    ],
    "added": "2026-10-26",
    "where": "Nigeria",
    "br": [
      128
    ]
  },
  {
    "id": "rte-radio-1",
    "name": "RTÉ Radio 1",
    "category": "uk",
    "streams": [
      "https://liveaudio.rte.ie/hls-radio/radio1/chunklist.m3u8"
    ],
    "added": "2026-10-27",
    "where": "Ireland",
    "br": [
      128
    ]
  },
  {
    "id": "radio-jamaica-94fm",
    "name": "Radio Jamaica 94FM",
    "category": "world",
    "streams": [
      "https://stream.zeno.fm/cub84trbgy5tv"
    ],
    "added": "2026-10-27",
    "where": "Jamaica",
    "br": [
      128
    ]
  },
  {
    "id": "raxies-fm",
    "name": "Raxies FM",
    "category": "world",
    "streams": [
      "https://stream.zeno.fm/annpmyskb4jtv"
    ],
    "added": "2026-10-27",
    "where": "Chile",
    "br": [
      128
    ]
  },
  {
    "id": "ofm-94-97-fm-bloemfontein",
    "name": "OFM 94 & 97 FM Bloemfontein",
    "category": "world",
    "streams": [
      "https://edge.iono.fm/xice/ofm_live_medium.aac"
    ],
    "added": "2026-10-27",
    "where": "South Africa"
  },
  {
    "id": "wbbr-1130-bloomberg-radio-new-york-ny",
    "name": "WBBR 1130 \"Bloomberg Radio\" New York, NY",
    "category": "us",
    "streams": [
      "https://29308.live.streamtheworld.com/WBBRAMAAC_SC",
      "https://18863.live.streamtheworld.com/WBBRAMAAC_SC"
    ],
    "added": "2026-10-27",
    "where": "US",
    "br": [
      32,
      32
    ]
  },
  {
    "id": "cgtn-english",
    "name": "CGTN - English",
    "category": "world",
    "streams": [
      "https://english-livetx.cgtn.com/hls/yypdyyctzb_sd.m3u8"
    ],
    "added": "2026-10-27",
    "where": "China"
  },
  {
    "id": "naija-fm-102-7-lagos",
    "name": "Naija FM 102.7 Lagos",
    "category": "world",
    "streams": [
      "https://naijafmlagos-atunwadigital.streamguys1.com/naijafmlagos/playlist.m3u8"
    ],
    "added": "2026-10-28",
    "where": "Nigeria",
    "br": [
      128
    ]
  },
  {
    "id": "70-s-80-s-90-s-riw-vintage-channel",
    "name": "70's 80's 90's Riw Vintage Channel",
    "category": "world",
    "streams": [
      "https://stream.laut.fm/70s-80s-90s-riw-vintage-channel"
    ],
    "added": "2026-10-28",
    "where": "Germany",
    "br": [
      128
    ]
  },
  {
    "id": "cbc-radio-one-toronto-on",
    "name": "CBC Radio One - Toronto, ON",
    "category": "canada",
    "streams": [
      "https://26183.live.streamtheworld.com/CBLAFM_CBC_SC",
      "https://17813.live.streamtheworld.com/CBLAFM_CBC_SC"
    ],
    "added": "2026-10-28",
    "where": "Canada",
    "br": [
      128,
      128
    ]
  },
  {
    "id": "630-ched",
    "name": "630 CHED",
    "category": "canada",
    "streams": [
      "https://corus.leanstream.co/CHEDAM-MP3"
    ],
    "added": "2026-10-28",
    "where": "Canada",
    "br": [
      128
    ]
  },
  {
    "id": "link-fm-rsa-ec",
    "name": "Link FM (RSA-EC)",
    "category": "world",
    "streams": [
      "https://de2.streamingpulse.com/ssl/LinkFM"
    ],
    "added": "2026-10-28",
    "where": "South Africa",
    "br": [
      128
    ]
  },
  {
    "id": "cfrb-news-talk-1010-toronto-on",
    "name": "CFRB News/Talk 1010 (Toronto, ON)",
    "category": "canada",
    "streams": [
      "https://29324.live.streamtheworld.com/CFRBAMAAC_SC"
    ],
    "added": "2026-10-28",
    "where": "Canada",
    "br": [
      64
    ]
  },
  {
    "id": "bloomberg-99-1-105-7-hd2",
    "name": "Bloomberg 99.1/105.7 HD2",
    "category": "us",
    "streams": [
      "https://playerservices.streamtheworld.com/api/livestream-redirect/WBBRDCAAC.aac"
    ],
    "added": "2026-10-29",
    "where": "US",
    "br": [
      32
    ]
  },
  {
    "id": "agidigbo-88-7-fm",
    "name": "Agidigbo 88.7 FM",
    "category": "world",
    "streams": [
      "https://agidigbostream.com.ng/radio/8000/radio.mp3"
    ],
    "added": "2026-10-29",
    "where": "Nigeria",
    "offline": true
  },
  {
    "id": "wrko-am-680",
    "name": "WRKO-AM 680",
    "category": "us",
    "streams": [
      "https://stream.revma.ihrhls.com/zc7750"
    ],
    "added": "2026-10-29",
    "where": "US"
  },
  {
    "id": "dublin-s-98fm",
    "name": "Dublin's 98FM",
    "category": "uk",
    "streams": [
      "https://stream.audioxi.com/98"
    ],
    "added": "2026-10-29",
    "where": "Ireland",
    "br": [
      192
    ]
  },
  {
    "id": "fox-news",
    "name": "Fox News",
    "category": "us",
    "streams": [
      "https://247preview.foxnews.com/hls/live/2020027/fncv3preview/primary.m3u8"
    ],
    "added": "2026-10-29",
    "where": "US",
    "br": [
      311
    ]
  },
  {
    "id": "ifeng",
    "name": "Ifeng",
    "category": "world",
    "streams": [
      "https://playtv-live.ifeng.com/live/06OLEEWQKN4_audio.m3u8"
    ],
    "added": "2026-10-29",
    "where": "Hong Kong"
  },
  {
    "id": "nhyira-104-5-fm",
    "name": "Nhyira 104.5 FM",
    "category": "world",
    "streams": [
      "https://mmg.streamguys1.com/NhyiraFM-mp3?key=63d8990dfe4438ae984fd70d2d2b4bd31c842c474987bd810ac0e8e0fd62e8cf2015661105cced63ccfdca89a8422ab1"
    ],
    "added": "2026-10-30",
    "where": "Ghana",
    "br": [
      128
    ]
  },
  {
    "id": "bbc-radio-london",
    "name": "BBC Radio London",
    "category": "uk",
    "streams": [
      "https://as-hls-ww-live.akamaized.net/pool_98137350/live/ww/bbc_london/bbc_london.isml/bbc_london-audio%3d128000.norewind.m3u8"
    ],
    "added": "2026-10-30",
    "where": "UK"
  },
  {
    "id": "ahenfie-fm-106-1mhz",
    "name": "Ahenfie FM 106.1",
    "category": "world",
    "streams": [
      "https://radio.localstreamgh.com/listen/ahenfie_radio_/radio.mp3"
    ],
    "added": "2026-10-30",
    "where": "Ghana",
    "br": [
      192
    ]
  },
  {
    "id": "truckers-radio-usa",
    "name": "Truckers Radio USA",
    "category": "us",
    "streams": [
      "https://streamer.radio.co/s81d30349a/low"
    ],
    "added": "2026-10-31",
    "where": "US",
    "br": [
      64
    ]
  },
  {
    "id": "radio-vaticana-english",
    "name": "Radio Vaticana English",
    "category": "world",
    "streams": [
      "https://radio.vaticannews.va/stream-en"
    ],
    "added": "2026-10-31",
    "where": "The Holy See",
    "br": [
      128
    ]
  },
  {
    "id": "cbc-radio-1-ottawa-cbo-fm",
    "name": "CBC Radio 1 Ottawa (CBO-FM)",
    "category": "canada",
    "streams": [
      "https://cbcradiolive.akamaized.net/hls/live/2041037/ES_R1ETT/adaptive_128/chunklist_ao.m3u8"
    ],
    "added": "2026-10-31",
    "where": "Canada"
  },
  {
    "id": "national-fm-zbc",
    "name": "National FM ZBC",
    "category": "world",
    "streams": [
      "https://mainradiostreaming.zbc.co.zw:8020/national.mp3"
    ],
    "added": "2026-10-31",
    "where": "Zimbabwe",
    "br": [
      192
    ]
  },
  {
    "id": "wbez-91-5-chicago-public-radio",
    "name": "WBEZ 91.5 Chicago Public Radio",
    "category": "us",
    "streams": [
      "https://stream.wbez.org/wbez128.mp3"
    ],
    "added": "2026-10-31",
    "where": "US",
    "br": [
      128
    ]
  },
  {
    "id": "vob-92-9-fm",
    "name": "VOB 92.9 FM",
    "category": "world",
    "streams": [
      "https://ice66.securenetsystems.net:80/VOB929"
    ],
    "added": "2026-10-31",
    "where": "Barbados",
    "br": [
      48
    ]
  },
  {
    "id": "arirang-radio",
    "name": "Arirang Radio",
    "category": "world",
    "streams": [
      "https://amdlive-ch03-ctnd-com.akamaized.net/arirang_3ch/arirang_3ch_audio/chunklist_b128000.m3u8"
    ],
    "added": "2026-11-01",
    "where": "The Republic Of Korea"
  },
  {
    "id": "axr-hong-kong",
    "name": "AXR Hong Kong",
    "category": "world",
    "streams": [
      "https://hongkongstream.axr.online/"
    ],
    "added": "2026-11-01",
    "where": "Hong Kong",
    "br": [
      64
    ]
  },
  {
    "id": "bfm-89-9-malaysia",
    "name": "BFM 89.9 Malaysia",
    "category": "world",
    "streams": [
      "https://22253.live.streamtheworld.com/BFM_SC"
    ],
    "added": "2026-11-01",
    "where": "Malaysia",
    "br": [
      96
    ]
  },
  {
    "id": "talksport",
    "name": "talkSPORT",
    "category": "uk",
    "streams": [
      "https://radio.talksport.com/stream"
    ],
    "added": "2026-11-02",
    "where": "UK",
    "br": [
      63
    ]
  },
  {
    "id": "y-fm",
    "name": "Y FM",
    "category": "world",
    "streams": [
      "https://mbc.thestreamtech.com:7032/index.html"
    ],
    "added": "2026-11-02",
    "where": "Sri Lanka",
    "br": [
      64
    ]
  },
  {
    "id": "2gb-873-sydney",
    "name": "2GB 873 Sydney",
    "category": "anz",
    "streams": [
      "https://28093.live.streamtheworld.com/2GBAAC_O/HLS/playlist.m3u8"
    ],
    "added": "2026-11-02",
    "where": "Australia",
    "br": [
      48
    ]
  },
  {
    "id": "abc-triple-j-queensland-20220701",
    "name": "ABC Triple J Queensland 20220701",
    "category": "anz",
    "streams": [
      "https://mediaserviceslive.akamaized.net/hls/live/2038347/triplejqld/masterhq.m3u8"
    ],
    "added": "2026-11-02",
    "where": "Australia",
    "br": [
      140
    ]
  },
  {
    "id": "gb-news-uk-48k-eaac",
    "name": "GB News (UK) 48k eAAC+",
    "category": "uk",
    "streams": [
      "https://listen-gbnews.sharp-stream.com/gbnews.aac"
    ],
    "added": "2026-11-02",
    "where": "UK",
    "br": [
      127
    ]
  },
  {
    "id": "fabulous-103",
    "name": "Fabulous 103",
    "category": "world",
    "streams": [
      "https://fabulous.thailandstreaming.net/fabulous.mp3"
    ],
    "added": "2026-11-02",
    "where": "Thailand",
    "br": [
      224
    ]
  },
  {
    "id": "deutsche-welle-radio",
    "name": "Deutsche Welle Radio",
    "category": "world",
    "streams": [
      "https://dw.audiostream.io/dw/1027/mp3/64/dw08"
    ],
    "added": "2026-11-02",
    "where": "Germany",
    "br": [
      64
    ]
  },
  {
    "id": "npr-news-radio-107-7-fm",
    "name": "NPR News Radio 107.7 FM",
    "category": "world",
    "streams": [
      "https://npr-ice.streamguys1.com/live.aac"
    ],
    "added": "2026-11-02",
    "where": "Saudi Arabia",
    "br": [
      64
    ]
  },
  {
    "id": "radiumfm-world",
    "name": "Radium FM World",
    "category": "world",
    "streams": [
      "https://stream.radiumfm.com/world"
    ],
    "added": "2026-11-02",
    "where": "Antarctica",
    "br": [
      128
    ]
  },
  {
    "id": "lbc-london-news",
    "name": "LBC London News",
    "category": "uk",
    "streams": [
      "https://media-ice.musicradio.com/LBC1152"
    ],
    "added": "2026-11-03",
    "where": "UK",
    "br": [
      48
    ]
  },
  {
    "id": "dreamstar-radio-ksa-94-3-fm",
    "name": "Dreamstar Radio KSA 94.3 FM",
    "category": "world",
    "streams": [
      "https://stream.zeno.fm/h0y9yu8hzk8uv"
    ],
    "added": "2026-11-03",
    "where": "Saudi Arabia",
    "br": [
      128
    ]
  },
  {
    "id": "4bc-brisbane-882-am",
    "name": "4BC - Brisbane - 882 AM",
    "category": "anz",
    "streams": [
      "https://playerservices.streamtheworld.com/api/livestream-redirect/4BC.mp3"
    ],
    "added": "2026-11-03",
    "where": "Australia",
    "br": [
      96
    ]
  },
  {
    "id": "al-jazeera-english-live",
    "name": "Al Jazeera English (Live)",
    "tv": true,
    "category": "world",
    "streams": [
      "https://live-hls-web-aje-gcp.thehlive.com/AJE/index.m3u8"
    ],
    "added": "2026-11-03",
    "where": "Qatar",
    "br": [
      429
    ]
  },
  {
    "id": "dw-english-hd",
    "name": "DW English HD",
    "tv": true,
    "category": "world",
    "streams": [
      "https://dwamdstream102.akamaized.net/hls/live/2015525/dwstream102/index.m3u8"
    ],
    "added": "2026-11-03",
    "where": "Germany",
    "br": [
      1061
    ]
  },
  {
    "id": "612-abc-brisbane",
    "name": "612 ABC Brisbane",
    "category": "anz",
    "streams": [
      "https://streaming.abc-cdn.net.au/audio/hls/localbrisbane.m3u8?source=web"
    ],
    "added": "2026-11-03",
    "where": "Australia",
    "br": [
      82
    ]
  },
  {
    "id": "bbc-sounds-news",
    "name": "BBC Sounds News",
    "category": "uk",
    "streams": [
      "https://a.files.bbci.co.uk/ms6/live/3441A116-B12E-4D2F-ACA8-C1984642FA4B/audio/simulcast/hls/nonuk/pc_hd_abr_v2/ak/bbc_sounds_news.m3u8"
    ],
    "added": "2026-11-04",
    "where": "UK",
    "br": [
      102
    ]
  },
  {
    "id": "capricorn-fm",
    "name": "Capricorn FM",
    "category": "world",
    "streams": [
      "https://edge.iono.fm/xice/67_medium.aac"
    ],
    "added": "2026-11-04",
    "where": "South Africa"
  },
  {
    "id": "monocle-radio",
    "name": "Monocle Radio",
    "category": "uk",
    "streams": [
      "https://playerservices.streamtheworld.com/api/livestream-redirect/MONOCLE_24.mp3"
    ],
    "added": "2026-11-04",
    "where": "UK",
    "br": [
      192
    ]
  },
  {
    "id": "2sm-srn-sydney",
    "name": "2SM SRN Sydney",
    "category": "anz",
    "streams": [
      "https://cast4.asurahosting.com/proxy/2sm1269/stream"
    ],
    "added": "2026-11-04",
    "where": "Australia",
    "br": [
      32
    ]
  },
  {
    "id": "730-cknw",
    "name": "730 CKNW",
    "category": "canada",
    "streams": [
      "https://corus.leanstream.co/CKNWAM-MP3?type=.mp3&playertype=dplayer"
    ],
    "added": "2026-11-04",
    "where": "Canada",
    "br": [
      128
    ]
  },
  {
    "id": "whyy-90-9-philadelphia-pa",
    "name": "WHYY 90.9 Philadelphia, PA",
    "category": "us",
    "streams": [
      "https://whyy.streamguys1.com/whyy-mp3"
    ],
    "added": "2026-11-04",
    "where": "US",
    "br": [
      64
    ]
  },
  {
    "id": "qbs-radio-97-5",
    "name": "QBS Radio 97.5",
    "category": "world",
    "streams": [
      "https://live.kwikmotion.com/qmcqbsradiolive/qbsradio/playlist.m3u8"
    ],
    "added": "2026-11-05",
    "where": "Qatar",
    "br": [
      128
    ]
  },
  {
    "id": "6pr-perth-882-am",
    "name": "6PR - Perth - 882 AM",
    "category": "anz",
    "streams": [
      "https://playerservices.streamtheworld.com/api/livestream-redirect/6PR.mp3"
    ],
    "added": "2026-11-05",
    "where": "Australia",
    "br": [
      48
    ]
  },
  {
    "id": "newstalk-zb-christchurch",
    "name": "Newstalk ZB Christchurch",
    "category": "anz",
    "streams": [
      "https://playerservices.streamtheworld.com/api/livestream-redirect/NZME_41AAC.m3u8"
    ],
    "added": "2026-11-05",
    "where": "New Zealand",
    "br": [
      64
    ]
  },
  {
    "id": "cbc-north-iqaluit-nu",
    "name": "CBC North - Iqaluit, NU",
    "category": "canada",
    "streams": [
      "https://22983.live.streamtheworld.com/CFFBAM_CBC_SC",
      "https://27033.live.streamtheworld.com/CFFBAM_CBC_SC"
    ],
    "added": "2026-11-05",
    "where": "Canada",
    "br": [
      128,
      128
    ]
  },
  {
    "id": "abc-classic-fm-20220701",
    "name": "ABC Classic FM 20220701",
    "category": "anz",
    "streams": [
      "https://mediaserviceslive.akamaized.net/hls/live/2038316/classicfmnsw/masterhq.m3u8"
    ],
    "added": "2026-11-05",
    "where": "Australia",
    "br": [
      140
    ]
  },
  {
    "id": "cbc-radio-one-winnipeg-mb",
    "name": "CBC Radio One - Winnipeg, MB",
    "category": "canada",
    "streams": [
      "https://22983.live.streamtheworld.com/CBWAM_CBC_SC"
    ],
    "added": "2026-11-05",
    "where": "Canada",
    "br": [
      128
    ]
  },
  {
    "id": "bbc-radio-ulster",
    "name": "BBC Radio Ulster",
    "category": "uk",
    "streams": [
      "https://as-hls-ww-live.akamaized.net/pool_31244774/live/ww/bbc_radio_ulster/bbc_radio_ulster.isml/bbc_radio_ulster-audio%3d128000.norewind.m3u8"
    ],
    "added": "2026-11-06",
    "where": "UK"
  },
  {
    "id": "cbc-radio-1-calgary",
    "name": "CBC Radio 1 Calgary",
    "category": "canada",
    "streams": [
      "https://cbcradiolive.akamaized.net/hls/live/2041039/ES_R1MCG/master.m3u8"
    ],
    "added": "2026-11-06",
    "where": "Canada",
    "br": [
      48
    ]
  },
  {
    "id": "albania-360-radio",
    "name": "Albania 360 Radio",
    "category": "world",
    "streams": [
      "https://radio.albania360.net/listen/albania_360_radio/radio.mp3"
    ],
    "added": "2026-11-06",
    "where": "Albania",
    "br": [
      192
    ]
  },
  {
    "id": "cbc-radio-one-vancouver-bc",
    "name": "CBC Radio One - Vancouver, BC",
    "category": "canada",
    "streams": [
      "https://22983.live.streamtheworld.com/CBU2FM_CBC_SC"
    ],
    "added": "2026-11-06",
    "where": "Canada",
    "br": [
      128
    ]
  },
  {
    "id": "98-4-capital-fm",
    "name": "98.4 Capital FM",
    "category": "world",
    "streams": [
      "https://atunwadigital.streamguys1.com/capitalfm"
    ],
    "added": "2026-11-06",
    "where": "Kenya",
    "br": [
      128
    ]
  },
  {
    "id": "107-3-bbc-radio-uganda",
    "name": "107.3 BBC Radio Uganda",
    "category": "world",
    "streams": [
      "https://stream.live.vc.bbcmedia.co.uk/bbc_world_service_west_africa"
    ],
    "added": "2026-11-06",
    "where": "Uganda",
    "br": [
      56
    ]
  },
  {
    "id": "capital-radio",
    "name": "Capital Radio",
    "category": "world",
    "streams": [
      "https://radyo1.radyo-dinle.tc/8256/stream",
      "https://capitalradio.radioca.st/stream"
    ],
    "added": "2026-11-07",
    "where": "United Republic Of Tanzania",
    "br": [
      128,
      64
    ]
  },
  {
    "id": "102-5-abc-perth",
    "name": "102.5 ABC Perth",
    "category": "anz",
    "streams": [
      "https://streaming.abc-cdn.net.au/audio/hls/localperth.m3u8?source=web"
    ],
    "added": "2026-11-07",
    "where": "Australia",
    "br": [
      82
    ]
  },
  {
    "id": "newstalk-zb-wellington",
    "name": "Newstalk ZB Wellington",
    "category": "anz",
    "streams": [
      "https://playerservices.streamtheworld.com/api/livestream-redirect/NZME_31AAC.m3u8"
    ],
    "added": "2026-11-07",
    "where": "New Zealand",
    "br": [
      64
    ]
  },
  {
    "id": "2gb-sydney-873-am",
    "name": "2GB - Sydney - 873 AM",
    "category": "anz",
    "streams": [
      "https://playerservices.streamtheworld.com/api/livestream-redirect/2GB.mp3"
    ],
    "added": "2026-11-07",
    "where": "Australia",
    "br": [
      48
    ]
  },
  {
    "id": "ecr-east-coast-radio-kwazulu-natal",
    "name": "ECR - East Coast Radio -KwaZulu Natal",
    "category": "world",
    "streams": [
      "https://edge.iono.fm/xice/ecr_live_medium.aac"
    ],
    "added": "2026-11-07",
    "where": "South Africa",
    "br": [
      48
    ]
  },
  {
    "id": "abc-radio-melbourne",
    "name": "ABC Radio Melbourne",
    "category": "anz",
    "streams": [
      "https://mediaserviceslive.akamaized.net/hls/live/2038300/localmelbourne/masterhq.m3u8"
    ],
    "added": "2026-11-07",
    "where": "Australia",
    "br": [
      82
    ]
  },
  {
    "id": "rri-voice-of-indonesia",
    "name": "RRI Voice Of Indonesia",
    "category": "world",
    "streams": [
      "https://stream-node0.rri.co.id/streaming/25/9125/voi.mp3"
    ],
    "added": "2026-11-08",
    "where": "Indonesia",
    "br": [
      128
    ]
  },
  {
    "id": "702-abc-sydney",
    "name": "702 ABC Sydney",
    "category": "anz",
    "streams": [
      "https://streaming.abc-cdn.net.au/audio/hls/localsydney.m3u8?source=web"
    ],
    "added": "2026-11-08",
    "where": "Australia",
    "br": [
      82
    ]
  },
  {
    "id": "bbc-tv",
    "name": "BBC tv",
    "category": "uk",
    "streams": [
      "https://stream.live.vc.bbcmedia.co.uk/bbc_world_service?s=1619733260&e=1619747660&h=f8bc47f18c4b24de16cf2efa7951f91d"
    ],
    "added": "2026-11-08",
    "where": "UK",
    "br": [
      56
    ]
  },
  {
    "id": "fumba-town-radio",
    "name": "Fumba Town Radio",
    "category": "world",
    "streams": [
      "https://stream.perspektiveausland.app/listen/fumba_town_radio/radio.mp3"
    ],
    "added": "2026-11-08",
    "where": "United Republic Of Tanzania",
    "br": [
      128
    ]
  },
  {
    "id": "99-5-dzyw-koolfm",
    "name": "99.5 DZYW Kool FM",
    "category": "world",
    "streams": [
      "https://listen.smilemediaph.com/listen/koolfm/radio.mp3"
    ],
    "added": "2026-11-08",
    "where": "The Philippines",
    "br": [
      128
    ]
  },
  {
    "id": "abc-radio-australia",
    "name": "ABC Radio Australia",
    "category": "anz",
    "streams": [
      "https://mediaserviceslive.akamaized.net/hls/live/2038266/ramulti/masterhq.m3u8"
    ],
    "added": "2026-11-08",
    "where": "Australia",
    "br": [
      82
    ]
  },
  {
    "id": "whbe-espn-louisville",
    "name": "WHBE ESPN Louisville",
    "category": "us",
    "streams": [
      "https://prod-44-203-50-103.amperwave.net/unionbroadcasting-whbeammp3-ibc2?session-id=fe287fd17b9c51db5f3aeed55913daa2"
    ],
    "added": "2026-11-09",
    "where": "US"
  },
  {
    "id": "wunc-91-5-chapel-hill-nc",
    "name": "WUNC 91.5 Chapel Hill, NC",
    "category": "us",
    "streams": [
      "https://wunc-ice.streamguys1.com/wunc-128-mp3"
    ],
    "added": "2026-11-09",
    "where": "US",
    "br": [
      56
    ]
  },
  {
    "id": "zifm-stereo",
    "name": "Zi FM Stereo",
    "category": "world",
    "streams": [
      "https://edge.iono.fm/xice/134_high.aac"
    ],
    "added": "2026-11-09",
    "where": "Zimbabwe"
  },
  {
    "id": "radio-poland",
    "name": "Radio Poland",
    "category": "world",
    "streams": [
      "https://stream85.polskieradio.pl/pr5/pr5.sdp/playlist.m3u8"
    ],
    "added": "2026-11-09",
    "where": "Poland",
    "br": [
      131
    ]
  },
  {
    "id": "nettalk-america",
    "name": "NetTalk America",
    "category": "us",
    "streams": [
      "https://stream.zeno.fm/st9bhqvgvceuv"
    ],
    "added": "2026-11-09",
    "where": "US",
    "br": [
      128
    ]
  },
  {
    "id": "talkradio",
    "name": "talkRADIO",
    "category": "world",
    "streams": [
      "https://radio.talkradio.co.uk/stream"
    ],
    "added": "2026-11-09",
    "where": "Uganda",
    "br": [
      63
    ]
  },
  {
    "id": "talk-radio-europe",
    "name": "Talk Radio Europe",
    "category": "world",
    "streams": [
      "https://s3.yesstreaming.net:7014/stream"
    ],
    "added": "2026-11-09",
    "where": "Spain",
    "br": [
      128
    ]
  },
  {
    "id": "cbc-radio-one-ottawa-on",
    "name": "CBC Radio One - Ottawa, ON",
    "category": "canada",
    "streams": [
      "https://26733.live.streamtheworld.com/CBOFM_CBC_SC",
      "https://17813.live.streamtheworld.com/CBOFM_CBC_SC"
    ],
    "added": "2026-11-09",
    "where": "Canada",
    "br": [
      128,
      128
    ]
  },
  {
    "id": "npr-program-stream",
    "name": "NPR Program Stream",
    "category": "us",
    "streams": [
      "https://npr-hls.streamguys1.com/npr/live.aac/playlist.m3u8"
    ],
    "added": "2026-11-09",
    "where": "US",
    "br": [
      64
    ]
  },
  {
    "id": "cbc-radio-one-prince-george-bc",
    "name": "CBC Radio One - Prince George, BC",
    "category": "canada",
    "streams": [
      "https://27033.live.streamtheworld.com/CBYGFM_CBC_SC",
      "https://26373.live.streamtheworld.com/CBYGFM_CBC_SC"
    ],
    "added": "2026-11-10",
    "where": "Canada",
    "br": [
      128,
      128
    ]
  },
  {
    "id": "afn-360-naples",
    "name": "AFN 360 Naples",
    "category": "world",
    "streams": [
      "https://23623.live.streamtheworld.com/AFNE_NAP_SC"
    ],
    "added": "2026-11-10",
    "where": "Italy",
    "br": [
      96
    ]
  },
  {
    "id": "chqr-770-global-news-radio-calgary-ab",
    "name": "CHQR 770 Global News Radio - Calgary, AB",
    "category": "canada",
    "streams": [
      "https://live.leanstream.co/CHQRAM-MP3"
    ],
    "added": "2026-11-10",
    "where": "Canada",
    "br": [
      128
    ]
  },
  {
    "id": "96-6-sky-abc-radio",
    "name": "96.6 SKY ABC Radio",
    "category": "world",
    "streams": [
      "https://cast.skyradio105.com/proxy/skyradio105/stream"
    ],
    "added": "2026-11-10",
    "where": "Saudi Arabia",
    "br": [
      128
    ]
  },
  {
    "id": "cbc-radio-one-thunder-bay-on",
    "name": "CBC Radio One - Thunder Bay, ON",
    "category": "canada",
    "streams": [
      "https://26183.live.streamtheworld.com/CBQTFM_CBC_SC",
      "https://17813.live.streamtheworld.com/CBQTFM_CBC_SC"
    ],
    "added": "2026-11-10",
    "where": "Canada",
    "br": [
      128,
      128
    ]
  },
  {
    "id": "105fm",
    "name": "105FM",
    "category": "world",
    "streams": [
      "https://105fm.espiv.net/listen/105fm/stream.mp3"
    ],
    "added": "2026-11-10",
    "where": "Greece",
    "br": [
      320
    ]
  },
  {
    "id": "pordeus-fm",
    "name": "PorDeus.fm",
    "category": "world",
    "streams": [
      "https://stream.zenolive.com/92ptm8uua2zuv.aac"
    ],
    "added": "2026-11-11",
    "where": "Brazil",
    "br": [
      128
    ]
  },
  {
    "id": "cjad-800",
    "name": "CJAD 800",
    "category": "canada",
    "streams": [
      "https://29308.live.streamtheworld.com/CJADAM_SC",
      "https://26113.live.streamtheworld.com/CJADAM_SC"
    ],
    "added": "2026-11-11",
    "where": "Canada",
    "br": [
      48,
      48
    ]
  },
  {
    "id": "cftr-city-news-680-toronto-on",
    "name": "CFTR \"City News 680\" Toronto, ON",
    "category": "canada",
    "streams": [
      "https://rogers-hls.leanstream.co/rogers/tor680.stream/playlist.m3u8"
    ],
    "added": "2026-11-11",
    "where": "Canada",
    "br": [
      48
    ]
  },
  {
    "id": "kpub-npr-arizona",
    "name": "KPUB NPR Arizona",
    "category": "us",
    "streams": [
      "https://knau.streamguys1.com/kpub-mp3"
    ],
    "added": "2026-11-12",
    "where": "US",
    "br": [
      128
    ]
  },
  {
    "id": "702-johannesburg",
    "name": "702 Johannesburg",
    "category": "world",
    "streams": [
      "https://28573.live.streamtheworld.com/FM702_SC"
    ],
    "added": "2026-11-12",
    "where": "South Africa",
    "br": [
      64
    ]
  },
  {
    "id": "radio-stella-toscana",
    "name": "Radio Stella Toscana",
    "category": "world",
    "streams": [
      "https://stream4.xdevel.com/audio0s975906-620/stream/icecast.audio"
    ],
    "added": "2026-11-12",
    "where": "Italy",
    "br": [
      128
    ]
  },
  {
    "id": "star-fm-95-5-cebu",
    "name": "Star FM 95.5 Cebu",
    "category": "world",
    "streams": [
      "https://stream-146.zeno.fm/60cb36c29heuv?zt=eyJhbGciOiJIUzI1NiJ9.eyJzdHJlYW0iOiI2MGNiMzZjMjloZXV2IiwiaG9zdCI6InN0cmVhbS0xNDYuemVuby5mbSIsInJ0dGwiOjUsImp0aSI6ImJMWEdONUVnUWFpUG1ETU1EeUhYX2ciLCJpYXQiOjE3NDE0MzA4NjIsImV4cCI6MTc0MTQzMDkyMn0.4qElo5I_0GF5A3aE5mUfF6T44wqKi0drur2zii2Q0KA",
      "https://stream.zeno.fm/60cb36c29heuv"
    ],
    "added": "2026-11-12",
    "where": "The Philippines",
    "br": [
      96,
      96
    ]
  },
  {
    "id": "info-radio-ghana",
    "name": "Info Radio Ghana",
    "category": "world",
    "streams": [
      "https://stream.zeno.fm/ey34mac27vzuv"
    ],
    "added": "2026-11-12",
    "where": "Ghana",
    "br": [
      64
    ]
  },
  {
    "id": "ckut-90-3-fm",
    "name": "CKUT 90.3 FM",
    "category": "canada",
    "streams": [
      "https://ckut.out.airtime.pro/ckut_a"
    ],
    "added": "2026-11-12",
    "where": "Canada",
    "br": [
      192
    ]
  },
  {
    "id": "china-radio-1",
    "name": "China Radio-1 综合频道",
    "category": "us",
    "streams": [
      "https://sk.cri.cn/am846.m3u8?"
    ],
    "added": "2026-11-13",
    "where": "US"
  },
  {
    "id": "crest-91-1-fm-ibadan",
    "name": "Crest 91.1 FM Ibadan",
    "category": "world",
    "streams": [
      "https://stream.zeno.fm/qvudrrg5tasvv"
    ],
    "added": "2026-11-13",
    "where": "Nigeria",
    "br": [
      128
    ]
  },
  {
    "id": "knkx",
    "name": "KNKX",
    "category": "us",
    "streams": [
      "https://knkx-live-a.edge.audiocdn.com/6284_128k?aw_0_1st_playerid=onlineRadioBox",
      "https://knkx-live-a.edge.audiocdn.com/6284_128k"
    ],
    "added": "2026-11-13",
    "where": "US",
    "br": [
      128,
      128
    ]
  },
  {
    "id": "rthk-radio-3",
    "name": "RTHK Radio 3",
    "category": "world",
    "streams": [
      "https://rthkradio3-live.akamaized.net/hls/live/2040079/radio3/master.m3u8"
    ],
    "added": "2026-11-13",
    "where": "Hong Kong",
    "br": [
      70
    ]
  },
  {
    "id": "cape-talk",
    "name": "Cape Talk",
    "category": "world",
    "streams": [
      "https://25553.live.streamtheworld.com/CAPE_TALK_SC"
    ],
    "added": "2026-11-13",
    "where": "South Africa",
    "br": [
      64
    ]
  },
  {
    "id": "94-9-news-now",
    "name": "94.9 News Now",
    "category": "us",
    "streams": [
      "https://crystalout.surfernetwork.com:8001/WJJF-FM_MP3"
    ],
    "added": "2026-11-13",
    "where": "US",
    "br": [
      128
    ]
  }
];
window.STATIONS_CHECKED = "2026-12-27T07:13Z";
