/* Korean radio stations for radio.html — every stream was play-tested on ranjithkb.com.
   Checked twice a day by scripts/check_streams.py (GitHub Actions).
   streams: tried in order; offline: set by the check when none work */
window.STATIONS = [
  {
    "id": "ytn",
    "name": "YTN 라디오",
    "category": "news",
    "streams": [
      "https://radiolive.ytn.co.kr/radio/_definst_/20211118_fmlive/playlist.m3u8"
    ],
    "br": [
      90
    ]
  },
  {
    "id": "tbs-fm-95-1",
    "name": "TBS FM 95.1",
    "category": "news",
    "streams": [
      "https://cdnfm.tbs.seoul.kr/tbs/_definst_/tbs_fm_web_360.smil/chunklist.m3u8"
    ],
    "br": [
      414
    ]
  },
  {
    "id": "obs",
    "name": "OBS 라디오",
    "category": "music",
    "streams": [
      "https://vod3.obs.co.kr:444/live/obsstream1/radio.stream/playlist.m3u8"
    ],
    "br": [
      136
    ]
  },
  {
    "id": "ifm",
    "name": "경인방송 iFM",
    "category": "music",
    "streams": [
      "https://stream.ifm.kr/live/aod1/playlist.m3u8"
    ],
    "br": [
      125
    ]
  },
  {
    "id": "fm",
    "name": "국방FM",
    "category": "music",
    "streams": [
      "https://mediaworks.dema.mil.kr/live_edge/audio.sdp/playlist.m3u8"
    ],
    "br": [
      128
    ]
  },
  {
    "id": "cbs-fm",
    "name": "CBS 음악FM",
    "category": "music",
    "streams": [
      "https://lhttp-hw.qtfm.cn/live/15318233/64k.mp3"
    ],
    "offline": true
  },
  {
    "id": "replay-news",
    "name": "REPLAY NEWS 한국어",
    "category": "news",
    "streams": [
      "https://replaynewskr.ice.infomaniak.ch/replaynewskr-128.mp3"
    ],
    "br": [
      128
    ]
  },
  {
    "id": "24",
    "name": "하늘호수24",
    "category": "music",
    "streams": [
      "https://cast2.sayclub.com/saycast2/24sky/llhls.m3u8"
    ],
    "br": [
      125
    ]
  },
  {
    "id": "yojosuknam-radio",
    "name": "yojosuknam Radio",
    "category": "music",
    "streams": [
      "https://stream.yojosuknam.com/live.mp3"
    ],
    "br": [
      128
    ]
  },
  {
    "id": "big-b-radio-k-pop",
    "name": "Big B Radio K-Pop",
    "category": "music",
    "streams": [
      "https://antares.dribbcast.com/proxy/kpop?mp=/s"
    ],
    "br": [
      192
    ]
  },
  {
    "id": "listen-moe-k-pop",
    "name": "Listen.moe K-Pop",
    "category": "music",
    "streams": [
      "https://listen.moe/kpop/stream",
      "https://listen.moe/kpop/fallback"
    ],
    "br": [
      192,
      192
    ]
  },
  {
    "id": "only-hits-k-pop",
    "name": "Only Hits K-Pop",
    "category": "music",
    "streams": [
      "https://kpop.onlyhit.us/play"
    ],
    "br": [
      128
    ]
  },
  {
    "id": "k-radio",
    "name": "K-Radio",
    "category": "music",
    "streams": [
      "https://s5.radio.co/s0a9796fe3/listen"
    ],
    "br": [
      128
    ]
  },
  {
    "id": "sbs-popasia-australia",
    "name": "SBS PopAsia (Australia)",
    "category": "music",
    "streams": [
      "https://sbs-ice.streamguys1.com/sbs-popasia-sbs-web"
    ],
    "br": [
      96
    ]
  },
  {
    "id": "hallypop-radio-101-9-philippines",
    "name": "Hallypop Radio 101.9 (Philippines)",
    "category": "music",
    "streams": [
      "https://ais-edge50-live365-dal02.cdnstream.com/a63316"
    ],
    "br": [
      128
    ]
  },
  {
    "id": "juka-radio-k-pop",
    "name": "Juka Radio K-Pop",
    "category": "music",
    "streams": [
      "https://juka-kpop.stream.laut.fm/juka-kpop?t302=2021-04-01_09-03-35&uuid=6aa06ca0-9a01-407d-91af-155d24c5c405"
    ],
    "br": [
      128
    ]
  },
  {
    "id": "voice-of-chongro",
    "name": "Voice of Chongro",
    "category": "music",
    "streams": [
      "https://stream.zeno.fm/oldwnjuma3duv"
    ],
    "br": [
      128
    ]
  },
  {
    "id": "yanbian",
    "name": "연변 뉴스종합방송 (Yanbian)",
    "category": "news",
    "streams": [
      "https://srs.iybtv.cn/audio/AM1206/index.m3u8"
    ]
  },
  {
    "id": "soshi-subs",
    "name": "Soshi-Subs",
    "category": "music",
    "streams": [
      "https://092007.xyz/radio/soshisubs"
    ]
  },
  {
    "id": "nhk-world-radio",
    "name": "NHK World Radio",
    "category": "news",
    "streams": [
      "https://nhkworld-radio.nhkworld.jp/hls/live/nhkworld-radio-media2/index.m3u8"
    ],
    "added": "2026-10-22"
  },
  {
    "id": "kbs-classic-fm",
    "name": "KBS Classic FM",
    "category": "music",
    "streams": [
      "https://1fm.gscdn.kbs.co.kr/1fm_192_2.m3u8?Policy=eyJTdGF0ZW1lbnQiOlt7IlJlc291cmNlIjoiaHR0cHM6Ly8xZm0uZ3NjZG4ua2JzLmNvLmtyLyoiLCJDb25kaXRpb24iOnsiRGF0ZUxlc3NUaGFuIjp7IkFXUzpFcG9jaFRpbWUiOjE3OTg5NTExNDZ9fX1dfQ__&Key-Pair-Id=APKAICDSGT3Y7IXGJ3TA&Signature=YB6L9eXmn6~QlPgpRacg9Cp31he-O-r1dzLj5QPygc00x08ogfn1W-luYthCHQgSRtd-acQzJxnQxIV7Y88z4NPXpqqOnaUPOthjrPFr71HrNoVjyUW2sCm8xiCqFW~2bxZujyr~Y3ghrTUrlyL2MdS8-kwR~~n1BEuweGyDBPQgRVLoD17R~b0pkWKoclIndCaXVAIOV5TWitmUW7xaUWSfGImOnjrdm08GxqTukiESLd6oMdW-Imzom4YgNlzASfCrmFvpMzjc3GwhR9W7vV41qXJxRAB4kU1GTNmASeL30i5uSGnTLl2lfBVHac0d0L8oOMFpOUUMnGldGOLD0w__",
      "https://1fm.gscdn.kbs.co.kr/1fm_192_2.m3u8?Policy=eyJTdGF0ZW1lbnQiOlt7IlJlc291cmNlIjoiaHR0cHM6Ly8xZm0uZ3NjZG4ua2JzLmNvLmtyLyoiLCJDb25kaXRpb24iOnsiRGF0ZUxlc3NUaGFuIjp7IkFXUzpFcG9jaFRpbWUiOjE3OTg3NjM5Mzd9fX1dfQ__&Key-Pair-Id=APKAICDSGT3Y7IXGJ3TA&Signature=AW~dUTyT8ZYD8q3FooekJ6siH6yamyl03hfnsZS~eV-JsktLeYy60KjUs4x0PGCEV~bz2lbxA5lSuUJNeXGeROfAD7fE2N2LxHQaa61imp~vT5iuAYyfEDJOMnnjYi1t3B03QVPT~vnlulaxzwwIpLwrVTLOoNBnT3y0GKimUi-XGmzndqUlZW45c1WJassUcHyP5zFEEpIjSlOxBPtwpsmtoaT~oHXLlyq7AHy1qTlYTYQazfeJSmI8NcrBxvLlwp-xdoJ1cfYh1PA6Db2Y0jdVDzulMF5M2AQmIHHYt95ph0Jp95N0WKzjOAVtCwDNLLTZoBLB-LI5qVoX6cTwtw__",
      "https://1fm.gscdn.kbs.co.kr/1fm_192_2.m3u8?Policy=eyJTdGF0ZW1lbnQiOlt7IlJlc291cmNlIjoiaHR0cHM6Ly8xZm0uZ3NjZG4ua2JzLmNvLmtyLyoiLCJDb25kaXRpb24iOnsiRGF0ZUxlc3NUaGFuIjp7IkFXUzpFcG9jaFRpbWUiOjE3OTg1ODI3ODl9fX1dfQ__&Key-Pair-Id=APKAICDSGT3Y7IXGJ3TA&Signature=NhgNdoiOGz-CRCIQTPYR4H7RUsYvG9FJT5c~zaP6DlF-IpYBUTI-Z85w46xpHP5E2qvbKtNb1UIJa7En4nsJE5R-iqN0S265MNEWP~1CsPdOPB8BUW-zqCoH33dD6MK0m7mhyUIW~LFLjP3nb3waAPxN~~5~0iwoeUsAr7tnPPA~m8Q8fNTRTIYnCw0KxVEOSTHtRAghukz91gxU04T5nhI6cyN6IhZI3m1FNXCgEhXSrHLSxlZdVhor2reUja70~c8U0AQOUpT8IyTUxR4rh0j4gtns3ApkOJqaH8g5s5icEGuLkOhSfzyPL9oEIJoLLXGXIRGbN4nLN6p2OgKXjQ__",
      "https://1fm.gscdn.kbs.co.kr/1fm_192_2.m3u8?Policy=eyJTdGF0ZW1lbnQiOlt7IlJlc291cmNlIjoiaHR0cHM6Ly8xZm0uZ3NjZG4ua2JzLmNvLmtyLyoiLCJDb25kaXRpb24iOnsiRGF0ZUxlc3NUaGFuIjp7IkFXUzpFcG9jaFRpbWUiOjE3OTg0MDk5NTZ9fX1dfQ__&Key-Pair-Id=APKAICDSGT3Y7IXGJ3TA&Signature=TtbeJX8J2WOiK0XMix5M-ABadWFrp4TUI15ZP0KGyoytPX8LoECr2635Di1X4KdoIcYWFp23TjUe2F0EnYFOcaQ~G0H-h8G2x8~2YtTGY4qKRLHA5yjBlwmUrc6XEJlJ5gP8fECoDZ1JiPgi5L4uYsgGAfJfv7nuFuJd0KD21wI5OfH6J26qnb7gutsEbnPRenL99rDtQaU9hP482DE~HCs5bGLyM9nbydK7SCGAwuYUR2zPLkQoNNyjbQBxU1h5b0FLAKt8LmhG1cysQy3JGivPTZwqrVerGO5Z6VwBOvauVV0xVE0ZAdINyZ7z7XAOsx7k5i0u~WiWinWOJjJf8A__"
    ],
    "added": "2026-10-22"
  },
  {
    "id": "sbs-power-fm",
    "name": "SBS Power FM",
    "category": "music",
    "streams": [
      "https://radiolive.sbs.co.kr/powerpc/powerfm.stream/playlist.m3u8?token=eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJleHAiOjE3OTg4NDA4MDIsInBhdGgiOiIvcG93ZXJmbS5zdHJlYW0iLCJkdXJhdGlvbiI6LTEsInVubyI6ImI4ZDUzZDVlLTk3MWUtNDk5ZS1iNzk5LWViNzUxZWU5YjhmMiIsImlhdCI6MTc5ODc5NzYwMn0.X6hXKEKpnmYoYU5CS1_ofRjo4VwoERwQA0gicJDj-fQ",
      "https://radiolive.sbs.co.kr/powerpc/powerfm.stream/playlist.m3u8?token=eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJleHAiOjE3OTg4MTIwMDcsInBhdGgiOiIvcG93ZXJmbS5zdHJlYW0iLCJkdXJhdGlvbiI6LTEsInVubyI6IjExZGU5MGYwLTkzZmItNGVjOC05MjQwLWMzOTIyNDE3MjllOCIsImlhdCI6MTc5ODc2ODgwN30.0puDWAl9we1YnNF0Mm00Rimy6-y5GuIToGbEZdHNc9o",
      "https://radiolive.sbs.co.kr/powerpc/powerfm.stream/playlist.m3u8?token=eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJleHAiOjE3OTg2MzU2MDQsInBhdGgiOiIvcG93ZXJmbS5zdHJlYW0iLCJkdXJhdGlvbiI6LTEsInVubyI6IjgwMzRhODZhLWU2MGMtNDY5Ny05N2I2LTA5OWExYTE3NDQ0OCIsImlhdCI6MTc5ODU5MjQwNH0.nO3VLVwi020cpBW3PzZqdUwjLKTxMixlaK_1wdmvSgs",
      "https://radiolive.sbs.co.kr/powerpc/powerfm.stream/playlist.m3u8?token=eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJleHAiOjE3OTg2MTQwMDQsInBhdGgiOiIvcG93ZXJmbS5zdHJlYW0iLCJkdXJhdGlvbiI6LTEsInVubyI6ImQzYjUxZjMyLTg3MmQtNDMxNS04MzQ1LWQwMGQyOWNmMzVlMyIsImlhdCI6MTc5ODU3MDgwNH0.KdnZawI7DhgwaZ7Wb1rtB6vhv4V9U7UVmZTu0YC3yOI",
      "https://radiolive.sbs.co.kr/powerpc/powerfm.stream/playlist.m3u8?token=eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJleHAiOjE3OTg0NTkyMDksInBhdGgiOiIvcG93ZXJmbS5zdHJlYW0iLCJkdXJhdGlvbiI6LTEsInVubyI6IjY0MzZmOTBjLWJiMjktNDY2YS1hMzc2LWQ2ZGIyOGVjY2JiMiIsImlhdCI6MTc5ODQxNjAwOX0.InbAlheA1QLCRNCVkOzOoIPWHyHGWMVVzavu5F8FFSQ",
      "https://radiolive.sbs.co.kr/powerpc/powerfm.stream/playlist.m3u8?token=eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJleHAiOjE3OTgyODY0MTEsInBhdGgiOiIvcG93ZXJmbS5zdHJlYW0iLCJkdXJhdGlvbiI6LTEsInVubyI6IjI2YTgzZDYzLTE4YjQtNGVhNy05NThhLTIwNGRjMjI3NDE1MCIsImlhdCI6MTc5ODI0MzIxMX0.k0IldSTpQchPP3sLJhxRDcCy9taBKdizM8XiHbIyzaA"
    ],
    "added": "2026-10-22",
    "br": [
      146,
      0,
      0,
      0,
      0,
      0
    ]
  },
  {
    "id": "kbs-1radio",
    "name": "KBS 1Radio",
    "category": "music",
    "streams": [
      "https://2radio-bora.gscdn.kbs.co.kr/2radio-bora-01/2radio-bora-01_hd.m3u8?Policy=eyJTdGF0ZW1lbnQiOlt7IlJlc291cmNlIjoiaHR0cHM6Ly8ycmFkaW8tYm9yYS5nc2Nkbi5rYnMuY28ua3IvMnJhZGlvLWJvcmEtMDEvKiIsIkNvbmRpdGlvbiI6eyJEYXRlTGVzc1RoYW4iOnsiQVdTOkVwb2NoVGltZSI6MTc5NDEyOTU5Mn19fV19&Key-Pair-Id=APKAICDSGT3Y7IXGJ3TA&Signature=iuNprM-kmzIs3v44fdDDXSY9-tVxo~6G7MbzR8SLsrDIFi7goVjAqa4wRYp0FlhTojCapKDZlVouZIG2GWWP7A1bk-WnabZSe5UTCnHpIiK8rVLdbCBT9L3mlkZUpJqnn9Y7QpPfu6hZVrlD47zXgS6Kp28PCjNEGNCW30DQqbcpMt3fbd~P7SUn5kBg6zkFf8Bmf-0c0VxymxBppkAszbzFTBw9~20GwQpPErC8C531gwesQzcGRy-fUVOIjbYFlh4CqCgTMqGaIpiwf9bgwKDSaRWcDIsSW3DvYzlj6UHyaJ~BVrf2JGdroLuCkIdr6Dbf1MaV4-YVqBDrSyrnVQ__",
      "https://2radio-bora.gscdn.kbs.co.kr/2radio-bora-01/2radio-bora-01_hd.m3u8?Policy=eyJTdGF0ZW1lbnQiOlt7IlJlc291cmNlIjoiaHR0cHM6Ly8ycmFkaW8tYm9yYS5nc2Nkbi5rYnMuY28ua3IvMnJhZGlvLWJvcmEtMDEvKiIsIkNvbmRpdGlvbiI6eyJEYXRlTGVzc1RoYW4iOnsiQVdTOkVwb2NoVGltZSI6MTc5MzY5NjM4MH19fV19&Key-Pair-Id=APKAICDSGT3Y7IXGJ3TA&Signature=kaVuof3zZ71CkFHyxNd69O~qD1fnpfDRs~UedNhkMf4po1l7V0ht7GNtefxszGX85Ym0DruadEBhM6EGZTAzqqGQzVGnOa5iAi20z4Wo--MHccI7DUygt6bl0BBzjXMQfW44scqPN1JMRlijjmFP7IZVyv8jA97pIbpBt-YkOH1PuIa1sJYwfrf8AgH7EDM6v~2TUPrYQs4KBg-gl8as7UQZ3OwMa45YjBKS0YlB76jU3J248HRQydYINIKGTp2dLOCzK5P8rf6drOvWbQQMfMhUEvl5Pr~C1Mf164A4yQqFb727DJWeWvw6MPjEd-EOFvo1KSV-slwKJO3ft0OHew__"
    ],
    "added": "2026-10-22",
    "offline": true,
    "hidden": true
  },
  {
    "id": "kbs-cool-fm",
    "name": "KBS Cool FM",
    "category": "music",
    "streams": [
      "https://2fm-ad.gscdn.kbs.co.kr/2fm_ad_192_1.m3u8?Policy=eyJTdGF0ZW1lbnQiOlt7IlJlc291cmNlIjoiaHR0cHM6Ly8yZm0tYWQuZ3NjZG4ua2JzLmNvLmtyLyoiLCJDb25kaXRpb24iOnsiRGF0ZUxlc3NUaGFuIjp7IkFXUzpFcG9jaFRpbWUiOjE3OTQwOTIzOTR9fX1dfQ__&Key-Pair-Id=APKAICDSGT3Y7IXGJ3TA&Signature=C85jy7mKLZS7m5eb4hIXWKqN41hPtPovPwkvRrC-Hu~nMJWtm1xyUGKo06I7Clgc171a0JvPHdwbk58HMWlShYL36fcg0zCO9PwlkdqSneOZTLHH~QyZb0NTa219ZLoA~cGwjt8mD87BE7l8YaBPOh49lhXRJZ4-HheOjuZC584xyfj-XpwiZBz4iJ7peEp1BJD0Cpgo2F5GuWEIqz7l9Trqq7y2Xwnz7-FpiLXssWQtEFK~6SGNTx~WQp1cAK4O2~kulu21L2-TOI8mrgKAOw53ZggQhwqfwcLhWW5RELHFTJpKQ~XFB-cTJKbxpbIfRgf3u5nG1eGxG~StJylv2Q__",
      "https://2fm-ad.gscdn.kbs.co.kr/2fm_ad_192_1.m3u8?Policy=eyJTdGF0ZW1lbnQiOlt7IlJlc291cmNlIjoiaHR0cHM6Ly8yZm0tYWQuZ3NjZG4ua2JzLmNvLmtyLyoiLCJDb25kaXRpb24iOnsiRGF0ZUxlc3NUaGFuIjp7IkFXUzpFcG9jaFRpbWUiOjE3OTM2NTkxNjR9fX1dfQ__&Key-Pair-Id=APKAICDSGT3Y7IXGJ3TA&Signature=K971H~TYyRfroye4mfqpGrRI-oW1rXzrb30u6V9YbagzyvPPfWXg3RkyWzmrLQBZvn0vfc2DsXt0vL3XfkmO2OooAN4cl6UpAXybxYzYKj2CsAy~~BjCdQbDURZs-90p3zejrBX61BbutZkZYtKCUV1j8T2jzvbG8avxF0YYDotDL2CAoxb-M70XqafqkLHK9iT1RVoFbSKHI5N7Ng3Mc2c0ylhXB9Nit3YvkzNd25Ldtl3YBrOcdi2scWffTN4BiwUNpolCMZGcLLRUcbntjtBJK8dmodjbxU6EH3BGf2O2z~A2TRyRScg8yNnmsRDUQ2ahfGkZV~NTWi~LD6ciMw__"
    ],
    "added": "2026-10-22",
    "offline": true,
    "hidden": true
  },
  {
    "id": "cjrk-fm-102-7-east-fm-toronto-on",
    "name": "CJRK-FM 102.7 \"East FM\" Toronto, ON",
    "category": "music",
    "streams": [
      "https://centova.radioservers.biz/proxy/eastfmc1/stream"
    ],
    "added": "2026-10-22",
    "br": [
      128
    ]
  },
  {
    "id": "mbc-fm",
    "name": "MBC FM",
    "category": "music",
    "streams": [
      "https://minisw.imbc.com/dsfm/_definst_/sfm.stream/playlist.m3u8?_lsu_sa_=6D214F1AB3B937B4464655943BC1E840B5E13B45D4087229330032aE26CA3636C9a9C34834A2504DE05B33E151bE51B213B77F9FE26B279AB804A464475E9C92804C7BBCC4941D71EAAF8323309BFEDF247DAD862661548BD0BA2082A11AC1A06EFAFA0A98EE2762FCDE77E681910FA8",
      "https://minisw.imbc.com/dsfm/_definst_/sfm.stream/playlist.m3u8?_lsu_sa_=64E1F515B3DD39F48D49D51B3F91F845A50235B5F40922623ED07Ca116813F96CCaF730F3DC2214C80793FA186bFA16366EDFB96805BA121B665FD1CA71F6B51539415FBACA311F4A80729A53AF1048CA6914FF7BE19FF3E13D0925748C307DD003B1B90C59F159D6854E59D759DDFEB"
    ],
    "added": "2026-10-23",
    "offline": true,
    "hidden": true
  },
  {
    "id": "big-b-radio-asian-pop",
    "name": "Big B Radio - Asian pop",
    "category": "music",
    "streams": [
      "https://antares.dribbcast.com/proxy/apop?mp=/s?"
    ],
    "added": "2026-10-23",
    "br": [
      128
    ]
  },
  {
    "id": "fm105-2",
    "name": "평양FM105.2",
    "category": "music",
    "streams": [
      "https://listen7.myradio24.com/69366"
    ],
    "added": "2026-10-23",
    "br": [
      128
    ]
  },
  {
    "id": "mbc-fm4u-2",
    "name": "안동MBC FM4U",
    "category": "music",
    "streams": [
      "https://live.andongmbc.co.kr/live/fmlive/playlist.m3u8"
    ],
    "added": "2026-10-23",
    "br": [
      37
    ]
  },
  {
    "id": "ebs-tv-kids",
    "name": "EBS TV-Kids",
    "tv": true,
    "category": "music",
    "streams": [
      "https://ebsonairios.ebs.co.kr/ebsufamilypc/familypc1m/playlist.m3u8"
    ],
    "added": "2026-10-24",
    "br": [
      1155
    ]
  },
  {
    "id": "buddhist-true-network-tv",
    "name": "Buddhist True Network TV",
    "tv": true,
    "category": "devotional",
    "streams": [
      "https://btn.nowcdn.co.kr/btn/btnlive01/playlist.m3u8"
    ],
    "added": "2026-10-24",
    "br": [
      1275
    ]
  },
  {
    "id": "ebs-tv-1",
    "name": "EBS TV-1",
    "tv": true,
    "category": "music",
    "streams": [
      "https://ebsonair.ebs.co.kr/groundwavefamilypc/familypc1m/playlist.m3u8"
    ],
    "added": "2026-10-24",
    "br": [
      1150
    ]
  },
  {
    "id": "cbs-joy4u",
    "name": "CBS JOY4U",
    "category": "devotional",
    "streams": [
      "https://m-aac.cbs.co.kr/mweb_cbscmc/_definst_/cbscmc.stream/playlist.m3u8"
    ],
    "added": "2026-10-25",
    "br": [
      98
    ]
  },
  {
    "id": "chkg-fm-96-1-fairchild-radio-vancouver-b",
    "name": "CHKG-FM 96.1 \"Fairchild Radio\" Vancouver, BC",
    "category": "music",
    "streams": [
      "https://5b2959fe11444.streamlock.net/radio/fm961.stream/playlist.m3u8"
    ],
    "added": "2026-10-25",
    "br": [
      48
    ]
  },
  {
    "id": "ebs-tv-i",
    "name": "EBS TV-i",
    "tv": true,
    "category": "music",
    "streams": [
      "https://ebsonairios.ebs.co.kr/plus1familypc/familypc1m/playlist.m3u8"
    ],
    "added": "2026-10-25",
    "br": [
      1139
    ]
  },
  {
    "id": "gukak-tv",
    "name": "Gukak TV",
    "tv": true,
    "category": "music",
    "streams": [
      "https://mgugaklive.nowcdn.co.kr/gugakvideo/gugakvideo.stream/playlist.m3u8"
    ],
    "added": "2026-10-25",
    "br": [
      4429
    ]
  },
  {
    "id": "96-kool-fm",
    "name": "96 Kool FM",
    "category": "music",
    "streams": [
      "https://stream.zeno.fm/97qzdqafuqzuv"
    ],
    "added": "2026-10-25",
    "br": [
      128
    ]
  },
  {
    "id": "vibe-radio",
    "name": "Vibe Radio",
    "category": "music",
    "streams": [
      "https://stream.zeno.fm/zf0ac4raqy8uv"
    ],
    "added": "2026-10-25",
    "br": [
      128
    ]
  },
  {
    "id": "station",
    "name": "韩国音乐台",
    "category": "music",
    "streams": [
      "https://stream.zeno.fm/r0tbse9jnbptv"
    ],
    "added": "2026-10-26",
    "br": [
      128
    ]
  },
  {
    "id": "cinz-net-radio",
    "name": "CINZ NET Radio",
    "category": "music",
    "streams": [
      "https://stream.cinz.net/"
    ],
    "added": "2026-10-26",
    "br": [
      128
    ]
  },
  {
    "id": "fred-film-radio",
    "name": "Fred Film Radio(한국어)",
    "category": "music",
    "streams": [
      "https://s10.webradio-hosting.com/proxy/fredradiokr/stream"
    ],
    "added": "2026-10-26",
    "br": [
      128
    ]
  },
  {
    "id": "ebs-tune-in",
    "name": "Ebs Tune in",
    "category": "music",
    "streams": [
      "https://ebsonair.ebs.co.kr/fmradiofamilypc/familypc1m/playlist.m3u8"
    ],
    "added": "2026-10-26",
    "br": [
      614
    ]
  },
  {
    "id": "rmf-k-pop",
    "name": "RMF K-Pop",
    "category": "music",
    "streams": [
      "https://rs8-krk2-cyfronet.rmfstream.pl/GAMEMUSIC"
    ],
    "added": "2026-10-26",
    "br": [
      64
    ]
  },
  {
    "id": "station-2",
    "name": "아리랑모바일방송",
    "category": "music",
    "streams": [
      "https://lhttp.qingting.fm/live/5022144/64k.mp3"
    ],
    "added": "2026-10-26",
    "offline": true
  },
  {
    "id": "gugakfm",
    "name": "Gugak FM",
    "category": "music",
    "streams": [
      "https://mgugaklive.nowcdn.co.kr/gugakradio/gugakradio.stream/chunklist_w253831608.m3u8",
      "https://mgugaklive.nowcdn.co.kr/gugakradio/gugakradio.stream/chunklist_w1653570079.m3u8"
    ],
    "added": "2026-10-27"
  },
  {
    "id": "station-3",
    "name": "延边朝鲜语新闻综合广播",
    "category": "music",
    "streams": [
      "https://lhttp-hw.qtfm.cn/live/20324/64k.mp3"
    ],
    "added": "2026-10-27"
  },
  {
    "id": "gukak",
    "name": "Gukak",
    "category": "music",
    "streams": [
      "https://mgugaklive.nowcdn.co.kr/gugakradio/gugakradio.stream/playlist.m3u8"
    ],
    "added": "2026-10-27",
    "br": [
      195
    ]
  },
  {
    "id": "kbs-1r",
    "name": "KBS 1R",
    "category": "music",
    "streams": [
      "https://1radio-bora.gscdn.kbs.co.kr/1radio-bora-01/1radio-bora-01_hd.m3u8?Policy=eyJTdGF0ZW1lbnQiOlt7IlJlc291cmNlIjoiaHR0cHM6Ly8xcmFkaW8tYm9yYS5nc2Nkbi5rYnMuY28ua3IvMXJhZGlvLWJvcmEtMDEvKiIsIkNvbmRpdGlvbiI6eyJEYXRlTGVzc1RoYW4iOnsiQVdTOkVwb2NoVGltZSI6MTc5NDE0NjM5Mn19fV19&Key-Pair-Id=APKAICDSGT3Y7IXGJ3TA&Signature=Ui7PH99GHvFk-9xkWhIwzGdzQVdbitKhTCw5uymNaSKcwufkjrDsPnFtjWhppgv7IxbWNxxsLB0Ks0ARvEUPAcQC3IKRaai3qRxl9uXJz6Bb7zN9052tmk7lop93d-HPZSPN5Ufe-zCvnAAGq7mufJWchYneRAlvRodOT58EOmlhLcqOinveEzAL6SNZEcYsxNVIZGadRP422BjfA7z~bf071TR2eMEgIfailRmLnhNvNT7hlWq0hDorP7yrDn55XqyZKhpucgGpmHRu16TB3BKDhYeU7twE38nz-nuMDp7as8db6f~FLr9SU2cuyqCJWaqq9HNP36LI~pTSnPc1GA__",
      "https://1radio-bora.gscdn.kbs.co.kr/1radio-bora-01/1radio-bora-01_hd.m3u8?Policy=eyJTdGF0ZW1lbnQiOlt7IlJlc291cmNlIjoiaHR0cHM6Ly8xcmFkaW8tYm9yYS5nc2Nkbi5rYnMuY28ua3IvMXJhZGlvLWJvcmEtMDEvKiIsIkNvbmRpdGlvbiI6eyJEYXRlTGVzc1RoYW4iOnsiQVdTOkVwb2NoVGltZSI6MTc5MzcxMzIwNn19fV19&Key-Pair-Id=APKAICDSGT3Y7IXGJ3TA&Signature=eDvDH75Q3QTu-J1j1tW17tGkLPSpFFGpFiUJAR~zTiWkjXE6GPnyYQVAvlfHBf2d8AeNsU0I-cCIC3jSRekiXEuB~iZgKOxSfBK0FDVtdnqNoWrr9vLOpAhjU51vINerSYfY0jcikHV~2at77yS4xNAQBsSb3gyWiRNn59rFNRUsH131rm3lUdegJNnKr3yv5v7Rt6hVH2hb~kNNs0D~rP5cdurNzftoPA6rB17Nn5h0GJQesefTqvIJh3h455QehRJ0pHUaMfKAb26AT0m1Ae7TyWExwFCvgOt8IhP9glRbRz7Qd5fTZYWRjJ-E8p5wbjRxV8ZwaBHk1s0HGNdAkg__"
    ],
    "added": "2026-10-27",
    "offline": true,
    "hidden": true
  },
  {
    "id": "kbs",
    "name": "Kbs",
    "category": "music",
    "streams": [
      "https://2radio-ad.gscdn.kbs.co.kr/2radio_ad_192_1.m3u8?Policy=eyJTdGF0ZW1lbnQiOlt7IlJlc291cmNlIjoiaHR0cHM6Ly8ycmFkaW8tYWQuZ3NjZG4ua2JzLmNvLmtyLyoiLCJDb25kaXRpb24iOnsiRGF0ZUxlc3NUaGFuIjp7IkFXUzpFcG9jaFRpbWUiOjE3OTcxMzI5MzR9fX1dfQ__&Key-Pair-Id=APKAICDSGT3Y7IXGJ3TA&Signature=Owr90L0sJl3I8~TKaWlaL0LHsmfNwsemhF5Gam4KaTVsVl93ZvK2xJ42ICEvbYLGTSAiorIZDO8hrgxGN7saON6wqCCCAq2pvqaAbKO702BilsvvLTCU9KMUJFpjCglJnDRXk03kCwj7Kv5URNHyyS9rpmnUBjD8wbgTcwsyDp3zBFYCwULffHIcYN5O9dH-pnaTjqXPGZdYYLBzY8kFxYipRRMH2LsZOSo6WQc6xvzQQ6Vt2HNY0Qsp6I1veeKy6hN8DCttqE050Kerhuj3aZTWQH810V7JM0VOyHYs4qXWzsc6N39iolDlE-pYfOnSvFhKYYsW7fX07gDDeXJXQg__"
    ],
    "added": "2026-10-27",
    "offline": true,
    "hidden": true
  },
  {
    "id": "station-4",
    "name": "黑龙江朝语广播",
    "category": "music",
    "streams": [
      "https://satellitepull.cnr.cn/live/wx32hljcygb/playlist.m3u8?wsSession=a919bd0baf31a1a6f3966f08-174778330216034&wsIPSercert=2683acdad9e689f89519c7ec3f7e218b"
    ],
    "added": "2026-10-27"
  },
  {
    "id": "whrw-binghamton-90-5-fm",
    "name": "WHRW Binghamton 90.5 FM",
    "category": "music",
    "streams": [
      "https://stream.whrwfm.org/new"
    ],
    "added": "2026-10-28",
    "br": [
      320
    ]
  },
  {
    "id": "europa-plus-k-pop",
    "name": "Europa Plus K-Pop",
    "category": "music",
    "streams": [
      "https://hls-01-europaplus-kpop.emgsound.ru/europaplus-kpop/112/playlist.m3u8"
    ],
    "added": "2026-10-28",
    "br": [
      116
    ]
  },
  {
    "id": "ebs-tv-e",
    "name": "EBS TV-e",
    "tv": true,
    "category": "music",
    "streams": [
      "https://ebsonair.ebs.co.kr/plus3familypc/familypc1m/playlist.m3u8"
    ],
    "added": "2026-10-28",
    "br": [
      1156
    ]
  },
  {
    "id": "ebs-tv-plus-2",
    "name": "EBS TV-Plus 2",
    "tv": true,
    "category": "music",
    "streams": [
      "https://ebsonairios.ebs.co.kr/plus2familypc/familypc1m/playlist.m3u8"
    ],
    "added": "2026-10-28",
    "br": [
      1111
    ]
  },
  {
    "id": "cnr-8",
    "name": "CNR-8 民族之声 조선어방송  ",
    "category": "music",
    "streams": [
      "https://satellitepull.cnr.cn/live/wxmzzs/playlist.m3u8?wsSession=a919bd0baf31a1a6f3966f08-174761703245334&wsIPSercert=270c8446fe14303f2433a2f164ccd9e5"
    ],
    "added": "2026-10-28"
  },
  {
    "id": "ebs-tv-2",
    "name": "EBS TV-2",
    "tv": true,
    "category": "music",
    "streams": [
      "https://ebsonair.ebs.co.kr/ebs2familypc/familypc1m/playlist.m3u8"
    ],
    "added": "2026-10-28",
    "br": [
      1149
    ]
  },
  {
    "id": "bbn-korean",
    "name": "BBN Korean",
    "category": "devotional",
    "streams": [
      "https://streams.radiomast.io/678de728-1691-4eb7-bf37-057bcc9b12f5"
    ],
    "added": "2026-10-29",
    "br": [
      64
    ]
  },
  {
    "id": "station-5",
    "name": "延边朝鲜语文艺生活广播 문예생활방송",
    "category": "music",
    "streams": [
      "https://srs.iybtv.cn/audio/FM1023/index.m3u8"
    ],
    "added": "2026-10-29"
  },
  {
    "id": "hit-fm-k-pop-hits",
    "name": "HIT FM K-Pop Hits",
    "category": "music",
    "streams": [
      "https://radio3.dixi.md/listen/kpop_hits/kpop_hits.aac"
    ],
    "added": "2026-10-29",
    "br": [
      128
    ]
  },
  {
    "id": "station-6",
    "name": "Радио Группы Солидарности с КНДР",
    "category": "music",
    "streams": [
      "https://stream.zeno.fm/i3q4bwnzxp1uv"
    ],
    "added": "2026-10-31",
    "br": [
      128
    ]
  },
  {
    "id": "sbs-love-fm",
    "name": "SBS Love FM",
    "category": "music",
    "streams": [
      "https://radiolive.sbs.co.kr/lovepc/lovefm.stream/playlist.m3u8?token=eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJleHAiOjE3OTg4NTA1NDYsInBhdGgiOiIvbG92ZWZtLnN0cmVhbSIsImR1cmF0aW9uIjotMSwidW5vIjoiOWMzNmRmZDktZGQ0YS00YjMwLTgzYjctYzFhNmM5NGQ5MDQ1IiwiaWF0IjoxNzk4ODA3MzQ2fQ.x7yGml7VCCDna6YDmzOq8JKsexVE7a0-CnaTBky2uLM",
      "https://radiolive.sbs.co.kr/lovepc/lovefm.stream/playlist.m3u8?token=eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJleHAiOjE3OTg3OTA1MzksInBhdGgiOiIvbG92ZWZtLnN0cmVhbSIsImR1cmF0aW9uIjotMSwidW5vIjoiYzFjZjEzNTgtOTIyYy00MWNhLWJiYzYtYzFiMTYyMGFlMGM4IiwiaWF0IjoxNzk4NzQ3MzM5fQ.rmg083GCoaJDDeuiOg-6tGonVUF-j-P3VNXuFRrDNfQ",
      "https://radiolive.sbs.co.kr/lovepc/lovefm.stream/playlist.m3u8?token=eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJleHAiOjE3OTg2MTY1NDIsInBhdGgiOiIvbG92ZWZtLnN0cmVhbSIsImR1cmF0aW9uIjotMSwidW5vIjoiZTQ2ZWQ0MzgtY2QxNi00MzIwLWJlYjctODYyMGM0ZGFmMDVlIiwiaWF0IjoxNzk4NTczMzQyfQ.aPnuil73_di4vLNsIef-KAVhw4XhoNMwx5n-tjkWxqY",
      "https://radiolive.sbs.co.kr/lovepc/lovefm.stream/playlist.m3u8?token=eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJleHAiOjE3OTg0MTM3MzksInBhdGgiOiIvbG92ZWZtLnN0cmVhbSIsImR1cmF0aW9uIjotMSwidW5vIjoiODc5NmEwMDMtOGIxYi00MTI1LTlmNTYtOWFkNzkxZGU0NzZkIiwiaWF0IjoxNzk4MzcwNTM5fQ.4k2SkACXDJKvCmwOJQ8NqrkzI6fM08DeaWaJnZSbYLo",
      "https://radiolive.sbs.co.kr/lovepc/lovefm.stream/playlist.m3u8?token=eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJleHAiOjE3OTgyNzA5NDcsInBhdGgiOiIvbG92ZWZtLnN0cmVhbSIsImR1cmF0aW9uIjotMSwidW5vIjoiZWE3YjBjZjEtMzMzZC00ZWI4LWJlNDMtYWNhODNmNzI0YmQ1IiwiaWF0IjoxNzk4MjI3NzQ3fQ.knYxklJShGMy0ZgNI6whsY1Q190_tqqyGIR5cu2Br-0"
    ],
    "added": "2026-11-01",
    "br": [
      147,
      0,
      0,
      0,
      0
    ]
  },
  {
    "id": "cpbc",
    "name": "CPBC",
    "category": "music",
    "streams": [
      "https://cdn-radio-seoul.cpbc.co.kr/cpbcseoul/playlist.m3u8?token=eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJleHAiOjE3OTg4MDYxNDQsInBhdGgiOiIvY3BiY3Nlb3VsIiwiZHVyYXRpb24iOi0xLCJ1bm8iOiJlNDRhYjQ3Mi04MzQyLTRmNjMtYTRiZS00NjJhNzUzNTRlYjkiLCJpYXQiOjE3OTg3NjI5NDR9.12rUB867umMarHxKNwRMVeV4pkLOXOQGYhdS5iKdAt4",
      "https://cdn-radio-seoul.cpbc.co.kr/cpbcseoul/playlist.m3u8?token=eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJleHAiOjE3OTg3NTMzNDAsInBhdGgiOiIvY3BiY3Nlb3VsIiwiZHVyYXRpb24iOi0xLCJ1bm8iOiI1NzAwYmRhOC1kMmJkLTQ5ZWItYWNlYi04YzEzYWI5MjYwMDEiLCJpYXQiOjE3OTg3MTAxNDB9.Um2FZbJvGzTx3r2LcUZaoHbSRPtPuXoAhINWSN0YGqE",
      "https://cdn-radio-seoul.cpbc.co.kr/cpbcseoul/playlist.m3u8?token=eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJleHAiOjE3OTg2MzMzNDEsInBhdGgiOiIvY3BiY3Nlb3VsIiwiZHVyYXRpb24iOi0xLCJ1bm8iOiI3N2UzNzQ2NS1jOTFlLTQ3YTUtOGZmMC05ODgxYWM0NzBkMWMiLCJpYXQiOjE3OTg1OTAxNDF9.s-653wOAv763YSUbzyHrhjHkUZ_C76AI4my-6Tt-Yfs",
      "https://cdn-radio-seoul.cpbc.co.kr/cpbcseoul/playlist.m3u8?token=eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJleHAiOjE3OTg1ODA1NTEsInBhdGgiOiIvY3BiY3Nlb3VsIiwiZHVyYXRpb24iOi0xLCJ1bm8iOiJkMWIyMzgxMS00NjhmLTQ5OTUtYTk4My1lYjE1NWYyZTQwODMiLCJpYXQiOjE3OTg1MzczNTF9.gRou-ucCqftHIZTUHJ1JDyutecKwWObZtNi3UFuXHH4",
      "https://cdn-radio-seoul.cpbc.co.kr/cpbcseoul/playlist.m3u8?token=eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJleHAiOjE3OTg0NTkzNTIsInBhdGgiOiIvY3BiY3Nlb3VsIiwiZHVyYXRpb24iOi0xLCJ1bm8iOiI2MjcwMjI3Zi1lZjhiLTRkMzAtOTUzOC02ZGM3YTdmNjdkMjkiLCJpYXQiOjE3OTg0MTYxNTJ9.xahh_Yl_myQpBmBIHEM9ONTlsOjDn5D8lsgjo2ohQ3k",
      "https://cdn-radio-seoul.cpbc.co.kr/cpbcseoul/playlist.m3u8?token=eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJleHAiOjE3OTgyODY1NDYsInBhdGgiOiIvY3BiY3Nlb3VsIiwiZHVyYXRpb24iOi0xLCJ1bm8iOiIzZjY4YzBmOC1hZGIyLTQwNjAtYjE3My00MjgxMjVmN2ZlNjgiLCJpYXQiOjE3OTgyNDMzNDZ9.Zdr9cPBt732Wd9QiDMwyja4lQrL1MrB44X_anfnmxqU"
    ],
    "added": "2026-11-01",
    "offline": true
  },
  {
    "id": "translation-of-the-quran-in-korean",
    "name": "Translation of the Quran in Korean",
    "category": "devotional",
    "streams": [
      "https://serverkw.quran-uni.com:8136/;"
    ],
    "added": "2026-11-03",
    "br": [
      128
    ]
  },
  {
    "id": "4u-kpop",
    "name": "4U Kpop",
    "category": "music",
    "streams": [
      "https://live.4uradios.com/4ukpop.mp3?provider=radiobrowser"
    ],
    "added": "2026-12-01",
    "br": [
      128
    ]
  },
  {
    "id": "afn-daegu",
    "name": "AFN Daegu",
    "category": "music",
    "streams": [
      "https://playerservices.streamtheworld.com/api/livestream-redirect/AFNP_DGU_SC"
    ],
    "added": "2026-12-02",
    "br": [
      96
    ]
  },
  {
    "id": "afn-humphreys",
    "name": "AFN Humphreys",
    "category": "music",
    "streams": [
      "https://playerservices.streamtheworld.com/api/livestream-redirect/AFNP_OSN_SC"
    ],
    "added": "2026-12-02",
    "br": [
      96
    ]
  },
  {
    "id": "afn-kunsan",
    "name": "AFN Kunsan",
    "category": "music",
    "streams": [
      "https://playerservices.streamtheworld.com/api/livestream-redirect/AFNP_KSN_SC"
    ],
    "added": "2026-12-02",
    "br": [
      96
    ]
  },
  {
    "id": "freefm-lk-korea-south-sinhala-radio",
    "name": "freefm.lk - Korea South Sinhala Radio",
    "category": "music",
    "streams": [
      "https://stream.zeno.fm/tghzpiblktzvv"
    ],
    "added": "2026-12-02",
    "br": [
      128
    ]
  },
  {
    "id": "bbs-fm",
    "name": "BBS FM",
    "category": "music",
    "streams": [
      "https://bbstv.clouducs.com/bbstv-live/livestream/playlist.m3u8"
    ],
    "added": "2026-12-02",
    "br": [
      2377
    ]
  },
  {
    "id": "tbs-efm",
    "name": "TBS eFM",
    "category": "music",
    "streams": [
      "https://cdnefm.tbs.seoul.kr/tbs/_definst_/tbs_efm_web_360.smil/playlist.m3u8"
    ],
    "added": "2026-12-02",
    "br": [
      414
    ]
  },
  {
    "id": "98-4-verthi-news-seoul",
    "name": "98.4 베르디 뉴스 - VERTHI News Seoul",
    "category": "news",
    "streams": [
      "https://radio.verthi.me/stream/kr-news.aac"
    ],
    "added": "2026-12-05",
    "br": [
      160
    ]
  },
  {
    "id": "104-2-verthi-indie-city-pop-seoul",
    "name": "104.2 베르디 라디오 - VERTHI Indie & City-Pop Seoul",
    "category": "music",
    "streams": [
      "https://radio.verthi.me/stream/kr-music.aac"
    ],
    "added": "2026-12-05",
    "br": [
      160
    ]
  },
  {
    "id": "culture-failure",
    "name": "Culture Failure",
    "category": "music",
    "streams": [
      "https://culturefailure.com:8000/;"
    ],
    "added": "2026-12-06",
    "br": [
      128
    ]
  },
  {
    "id": "sbs-fm",
    "name": "SBS 파워FM",
    "category": "music",
    "streams": [
      "https://radiolive.sbs.co.kr/powerpc/powerfm.stream/playlist.m3u8?token=eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJleHAiOjE3OTcwMzI5MzYsInBhdGgiOiIvcG93ZXJmbS5zdHJlYW0iLCJkdXJhdGlvbiI6LTEsInVubyI6Ijg1MTM5MzcyLTNkZjMtNDBmZS1iMzYwLTU0ZjVjOTI3YzgzNSIsImlhdCI6MTc5Njk4OTczNn0.2_dt0UYHZaUUeScgI2MPGqafnyMa2RdbvHc1olX7vGU"
    ],
    "added": "2026-12-11",
    "offline": true,
    "hidden": true
  },
  {
    "id": "ariane-web-radio",
    "name": "Ariane Web Radio",
    "category": "music",
    "streams": [
      "https://arianeradio.com/listen/guy-de-lussigny/radio.mp3"
    ],
    "added": "2026-12-12",
    "br": [
      192
    ]
  },
  {
    "id": "ai-radio",
    "name": "김경진 AI RADIO",
    "category": "news",
    "streams": [
      "https://audio.kimkj.com/radio/live.mp3"
    ],
    "added": "2026-12-19",
    "br": [
      96
    ]
  },
  {
    "id": "photeo-global-beats-fm",
    "name": "Photeo Global Beats FM",
    "category": "music",
    "streams": [
      "https://photeo.fm/api/broadcast/photeo-global/playlist.m3u8"
    ],
    "added": "2026-12-19"
  },
  {
    "id": "photeo-fm-worldwide-open-radio",
    "name": "Photeo FM - Worldwide Open Radio",
    "category": "music",
    "streams": [
      "https://photeo.fm/api/stream/photeo-main.mp3"
    ],
    "added": "2026-12-21",
    "br": [
      192
    ]
  },
  {
    "id": "photeo-thermal-spa-sleep-fm",
    "name": "Photeo Thermal Spa & Sleep FM",
    "category": "music",
    "streams": [
      "https://photeo.fm/api/stream/photeo-spa.mp3"
    ],
    "added": "2026-12-21",
    "br": [
      192
    ]
  },
  {
    "id": "photeo-ski-powder-apres-fm",
    "name": "Photeo Ski, Powder & Apres FM",
    "category": "music",
    "streams": [
      "https://photeo.fm/api/stream/photeo-ski.mp3"
    ],
    "added": "2026-12-21",
    "br": [
      192
    ]
  },
  {
    "id": "photeo-deep-work-coding-fm",
    "name": "Photeo Deep Work & Coding FM",
    "category": "music",
    "streams": [
      "https://photeo.fm/api/stream/photeo-focus.mp3"
    ],
    "added": "2026-12-21",
    "br": [
      192
    ]
  },
  {
    "id": "am1660",
    "name": "AM1660",
    "category": "news",
    "streams": [
      "https://streams.radio.co/s839c1142b/listen"
    ],
    "added": "2026-12-22",
    "br": [
      128
    ]
  },
  {
    "id": "photeo-us-chart-hits-pop-rap-r-b-fm",
    "name": "Photeo US Chart Hits Pop, Rap & R&B FM",
    "category": "music",
    "streams": [
      "https://photeo.fm/api/stream/photeo-charts.mp3"
    ],
    "added": "2026-12-22",
    "br": [
      192
    ]
  },
  {
    "id": "photeo-trails-hikes-mtb-fm",
    "name": "Photeo Trails, Hikes & MTB FM",
    "category": "music",
    "streams": [
      "https://photeo.fm/api/stream/photeo-trails.mp3"
    ],
    "added": "2026-12-22",
    "br": [
      192
    ]
  },
  {
    "id": "photeo-yacht-beach-surf-fm",
    "name": "Photeo Yacht, Beach & Surf FM",
    "category": "music",
    "streams": [
      "https://photeo.fm/api/stream/photeo-coastal.mp3"
    ],
    "added": "2026-12-22",
    "br": [
      192
    ]
  },
  {
    "id": "photeo-bistro-food-wine-fm",
    "name": "Photeo Bistro, Food & Wine FM",
    "category": "music",
    "streams": [
      "https://photeo.fm/api/stream/photeo-bistro.mp3"
    ],
    "added": "2026-12-22",
    "br": [
      192
    ]
  },
  {
    "id": "big-b-radio",
    "name": "Big B Radio亚洲音乐台",
    "category": "music",
    "streams": [
      "https://antares.dribbcast.com/proxy/apop?mp=/s"
    ],
    "added": "2026-12-23",
    "br": [
      128
    ]
  },
  {
    "id": "photeo-select-masterpieces-fm",
    "name": "Photeo Select Masterpieces FM",
    "category": "music",
    "streams": [
      "https://photeo.fm/api/stream/photeo-select.mp3"
    ],
    "added": "2026-12-23",
    "br": [
      192
    ]
  },
  {
    "id": "photeo-cinema-movie-soundtracks-fm",
    "name": "Photeo Cinema & Movie Soundtracks FM",
    "category": "music",
    "streams": [
      "https://photeo.fm/api/stream/photeo-cinema.mp3"
    ],
    "added": "2026-12-26",
    "br": [
      192
    ]
  },
  {
    "id": "photeo-human-arc-fm",
    "name": "Photeo Human Arc FM",
    "category": "music",
    "streams": [
      "https://photeo.fm/api/stream/photeo-arc.mp3"
    ],
    "added": "2026-12-26",
    "br": [
      192
    ]
  },
  {
    "id": "japanimradio",
    "name": "Japanimradio",
    "category": "music",
    "streams": [
      "https://streams.create.radio/s16e1141774/listen"
    ],
    "added": "2026-12-26",
    "br": [
      256
    ]
  },
  {
    "id": "photeo-classical-maestro-fm",
    "name": "Photeo Classical & Maestro FM",
    "category": "music",
    "streams": [
      "https://photeo.fm/api/stream/photeo-classical.mp3"
    ],
    "added": "2026-12-29",
    "br": [
      192
    ]
  },
  {
    "id": "88-3jia-k-pop",
    "name": "88.3JIA K-Pop",
    "category": "music",
    "streams": [
      "https://playerservices.streamtheworld.com/api/livestream-redirect/JIA_KPOP_S01.mp3"
    ],
    "added": "2026-12-31",
    "br": [
      96
    ]
  },
  {
    "id": "wbs-fm-89-7",
    "name": "WBS FM 89.7",
    "category": "music",
    "streams": [
      "https://wbsradio.kr/wbs-seoul"
    ],
    "added": "2026-12-31",
    "br": [
      128
    ]
  },
  {
    "id": "wbs-107-9",
    "name": "WBS 광주원음방송 107.9",
    "category": "music",
    "streams": [
      "https://wbsradio2.kr/wbs-g"
    ],
    "added": "2026-12-31",
    "br": [
      128
    ]
  },
  {
    "id": "k-pop-24",
    "name": "K-Pop 24",
    "category": "music",
    "streams": [
      "https://icecast.luxnet.ua/k-pop-hd-mp3"
    ],
    "added": "2026-12-31",
    "br": [
      320
    ]
  },
  {
    "id": "wbs-104-9",
    "name": "WBS 부산원음방송 104.9",
    "category": "music",
    "streams": [
      "https://wbsradio2.kr/wbs-b"
    ],
    "added": "2026-12-31",
    "br": [
      128
    ]
  },
  {
    "id": "k-pop-radio",
    "name": "K-Pop Radio",
    "category": "music",
    "streams": [
      "https://online.radioplayer.ua/KpopRadio_HD"
    ],
    "added": "2026-12-31",
    "br": [
      320
    ]
  },
  {
    "id": "wbs-98-3",
    "name": "WBS 대구원음방송 98.3",
    "category": "music",
    "streams": [
      "https://wbsradio2.kr/wbs-d"
    ],
    "added": "2027-01-01",
    "br": [
      128
    ]
  },
  {
    "id": "spin-k-pop",
    "name": "SPIN K-Pop",
    "category": "music",
    "streams": [
      "https://live-bauerie.sharp-stream.com/KPOPAAC"
    ],
    "added": "2027-01-01",
    "br": [
      64
    ]
  },
  {
    "id": "radio-free-asia-channel-2",
    "name": "Radio Free Asia - Channel 2",
    "category": "news",
    "streams": [
      "https://c2.radioboss.fm/hls/1226/stream.m3u8"
    ],
    "added": "2027-01-01"
  },
  {
    "id": "dknet-730-am",
    "name": "Dknet 730 AM",
    "category": "news",
    "streams": [
      "https://s2.radio.co/sa6920367a/listen"
    ],
    "added": "2027-01-01"
  },
  {
    "id": "radio-korea",
    "name": "Radio Korea",
    "category": "music",
    "streams": [
      "https://onair.radiokorea.com/;"
    ],
    "added": "2027-01-01"
  },
  {
    "id": "k-pop",
    "name": "Люкс ФМ K-POP",
    "category": "music",
    "streams": [
      "https://lux.radio.tvstitch.com/lux-fm-kpop-sd"
    ],
    "added": "2027-01-01"
  }
];
window.STATIONS_CHECKED = "2027-01-01T21:38Z";
