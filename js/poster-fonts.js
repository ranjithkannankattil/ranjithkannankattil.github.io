/* ============================================================
   POSTER STUDIO — font catalogue
   Malayalam first. Local fonts live in /fonts/ml/ (SMC fonts from
   Swathanthra Malayalam Computing, RIT fonts from Rachana Institute
   of Typography; their licences sit next to the files). English
   fonts come from Google Fonts. Every font loads only when it is
   first shown or picked.
   ============================================================ */
(function () {
  const ML = '/fonts/ml/';
  // f: [file, weight, style]
  const local = (id, label, cat, faces, note) => ({ id, label, cat, lang: 'ml', faces, note, family: 'PS ' + id });
  const g = (label, cat, weights, lang) => ({ id: label.replace(/\s+/g, ''), label, cat, lang: lang || 'en', google: true, weights, family: label });

  window.POSTER_FONT_CATS = {
    ml: [
      { id: 'ornamental', name: 'Ornamental & display' },
      { id: 'classic', name: 'Traditional script' },
      { id: 'modern', name: 'Modern' },
      { id: 'hand', name: 'Handwritten' }
    ],
    en: [
      { id: 'ornamental', name: 'Ornamental & display' },
      { id: 'serif', name: 'Elegant serif' },
      { id: 'sans', name: 'Modern sans' },
      { id: 'script', name: 'Script & handwritten' }
    ]
  };

  window.POSTER_FONTS = [
    /* ---------- Malayalam · Ornamental & display ---------- */
    local('Keraleeyam', 'Keraleeyam (SMC)', 'ornamental', [['SMC-Keraleeyam-Regular.woff2', 400]]),
    local('RITKeraleeyam', 'RIT Keraleeyam', 'ornamental', [['RIT-Keraleeyam/RIT-Keraleeyam-Bold.woff2', 700], ['RIT-Keraleeyam/RIT-Keraleeyam-BoldItalic.woff2', 700, 'italic']]),
    local('Uroob', 'Uroob (SMC)', 'ornamental', [['SMC-Uroob-Regular.woff2', 400]]),
    local('RITUroob', 'RIT Uroob', 'ornamental', [['RIT-Uroob/RIT-Uroob.woff2', 400]]),
    local('Dyuthi', 'Dyuthi', 'ornamental', [['SMC-Dyuthi-Regular.woff2', 400]]),
    local('RITKaruna', 'RIT Karuna', 'ornamental', [['RIT-Karuna/RIT-Karuna-Bold.woff2', 700]]),
    local('RITKeram', 'RIT Keram', 'ornamental', [['RIT-Keram/RIT-Keram-Bold.woff2', 700]]),
    local('RITIndira', 'RIT Indira', 'ornamental', [['RIT-Indira/RIT-Indira-Bold.woff2', 700]]),
    local('RITKutty', 'RIT Kutty', 'ornamental', [['RIT-Kutty/RIT-Kutty-Bold.woff2', 700]]),
    local('RITThaara', 'RIT Thaara', 'ornamental', [['RIT-Thaara/RIT-Thaara.woff2', 400]]),
    local('RITAla', 'RIT Ala', 'ornamental', [['RIT-Ala/RIT-Ala.woff2', 400]]),
    local('RITLasya', 'RIT Lasya', 'ornamental', [['RIT-Lasya/RIT-Lasya.woff2', 400]]),
    local('NupuramDisplay', 'Nupuram Display', 'ornamental', [['Nupuram-Display/Nupuram-Display.woff2', 400]]),
    local('NupuramDots', 'Nupuram Dots', 'ornamental', [['Nupuram-Dots/Nupuram-Dots.woff2', 400]]),
    local('NupuramColor', 'Nupuram Color', 'ornamental', [['Nupuram-Color/Nupuram-Color.colrv1.woff2', '100 900']], 'Colour font'),
    local('RaghuSans', 'Raghu Malayalam Sans', 'ornamental', [['SMC-RaghuMalayalamSans-Regular.woff2', 400]]),

    /* ---------- Malayalam · Traditional script ---------- */
    local('Rachana', 'Rachana (SMC)', 'classic', [['SMC-Rachana-Regular.woff2', 400], ['SMC-Rachana-Bold.woff2', 700]]),
    local('RITRachana', 'RIT Rachana', 'classic', [['RIT-Rachana/RIT-Rachana-Regular.woff2', 400], ['RIT-Rachana/RIT-Rachana-Bold.woff2', 700], ['RIT-Rachana/RIT-Rachana-Italic.woff2', 400, 'italic'], ['RIT-Rachana/RIT-Rachana-BoldItalic.woff2', 700, 'italic']]),
    local('Meera', 'Meera (SMC)', 'classic', [['SMC-Meera-Regular.woff2', 400]]),
    local('RITMeera', 'RIT Meera New', 'classic', [['RIT-MeeraNew/RIT-MeeraNew.woff2', 400]]),
    local('Anjali', 'AnjaliOldLipi', 'classic', [['SMC-AnjaliOldLipi-Regular.woff2', 400]]),
    local('Suruma', 'Suruma', 'classic', [['SMC-Suruma.woff2', 400]]),
    local('RITPanmana', 'RIT Panmana', 'classic', [['RIT-Panmana/RIT-Panmana-Regular.woff2', 400]]),
    g('Noto Serif Malayalam', 'classic', [400, 700], 'ml'),

    /* ---------- Malayalam · Modern ---------- */
    local('Manjari', 'Manjari', 'modern', [['Manjari/Manjari-Thin.woff2', 100], ['Manjari/Manjari-Regular.woff2', 400], ['Manjari/Manjari-Bold.woff2', 700]]),
    local('Gayathri', 'Gayathri', 'modern', [['Gayathri/Gayathri-Thin.woff2', 100], ['Gayathri/Gayathri-Regular.woff2', 400], ['Gayathri/Gayathri-Bold.woff2', 700]]),
    local('Nupuram', 'Nupuram', 'modern', [['Nupuram/Nupuram-VF.woff2', '100 900']]),
    local('Malini', 'Malini', 'modern', [['Malini/Malini-VF.woff2', '100 900']]),
    local('RITSundar', 'RIT Sundar', 'modern', [['RIT-Sundar/RIT-Sundar.woff2', 700]]),
    local('RITTNJoy', 'RIT TN Joy', 'modern', [['RIT-TNJoy/RIT-tnjoy-regular.woff2', 400], ['RIT-TNJoy/RIT-tnjoy-bold.woff2', 700], ['RIT-TNJoy/RIT-tnjoy-extrabold.woff2', 800]]),
    g('Noto Sans Malayalam', 'modern', [400, 700], 'ml'),
    g('Anek Malayalam', 'modern', [400, 700], 'ml'),
    g('Baloo Chettan 2', 'modern', [400, 700], 'ml'),

    /* ---------- Malayalam · Handwritten ---------- */
    local('Chilanka', 'Chilanka', 'hand', [['Chilanka/Chilanka-Regular.woff2', 400]]),
    local('Karumbi', 'Karumbi', 'hand', [['SMC-Karumbi-Regular.woff2', 400]]),
    local('NupuramCalligraphy', 'Nupuram Calligraphy', 'hand', [['Nupuram-Calligraphy/Nupuram-Calligraphy-VF.woff2', '100 900']]),
    local('RITEzhuthu', 'RIT Ezhuthu', 'hand', [['RIT-Ezhuthu/RIT-Ezhuthu-Regular.woff2', 400]]),
    local('RITLekha', 'RIT Lekha', 'hand', [['RIT-Lekha/RIT-Lekha.woff2', 400]]),
    local('RITChingam', 'RIT Chingam', 'hand', [['RIT-Chingam/RITChingam.woff2', 400]]),

    /* ---------- English · Ornamental & display ---------- */
    g('Cinzel Decorative', 'ornamental', [400, 700]),
    g('Cinzel', 'ornamental', [400, 700]),
    g('Abril Fatface', 'ornamental', [400]),
    g('Yeseva One', 'ornamental', [400]),
    g('Bodoni Moda', 'ornamental', [400, 700]),
    g('Alfa Slab One', 'ornamental', [400]),
    g('Righteous', 'ornamental', [400]),
    g('Lobster', 'ornamental', [400]),
    g('Monoton', 'ornamental', [400]),
    g('Bungee', 'ornamental', [400]),

    /* ---------- English · Elegant serif ---------- */
    g('Playfair Display', 'serif', [400, 700]),
    g('Cormorant Garamond', 'serif', [400, 700]),
    g('DM Serif Display', 'serif', [400]),
    g('EB Garamond', 'serif', [400, 700]),
    g('Libre Baskerville', 'serif', [400, 700]),
    g('Lora', 'serif', [400, 700]),
    g('Merriweather', 'serif', [400, 700]),
    g('Source Serif 4', 'serif', [400, 700]),
    g('Marcellus', 'serif', [400]),

    /* ---------- English · Modern sans ---------- */
    g('Montserrat', 'sans', [400, 700]),
    g('Poppins', 'sans', [400, 700]),
    g('Inter', 'sans', [400, 700]),
    g('Raleway', 'sans', [400, 700]),
    g('Josefin Sans', 'sans', [400, 700]),
    g('Space Grotesk', 'sans', [400, 700]),
    g('Work Sans', 'sans', [400, 700]),
    g('DM Sans', 'sans', [400, 700]),
    g('Oswald', 'sans', [400, 700]),
    g('Bebas Neue', 'sans', [400]),
    g('Anton', 'sans', [400]),
    g('Archivo Black', 'sans', [400]),

    /* ---------- English · Script & handwritten ---------- */
    g('Great Vibes', 'script', [400]),
    g('Allura', 'script', [400]),
    g('Parisienne', 'script', [400]),
    g('Dancing Script', 'script', [400, 700]),
    g('Sacramento', 'script', [400]),
    g('Satisfy', 'script', [400]),
    g('Pacifico', 'script', [400]),
    g('Kaushan Script', 'script', [400]),
    g('Caveat', 'script', [400, 700]),
    g('Amatic SC', 'script', [400, 700])
  ];

  const byId = {};
  POSTER_FONTS.forEach(f => { byId[f.id] = f; });
  const loaded = {};   // id -> Promise

  /* Weights a font really has, so Bold only fakes it when it must. */
  function weights(f) {
    if (f.google) return f.weights;
    const w = new Set();
    f.faces.forEach(([, wt]) => {
      if (typeof wt === 'string') { w.add(400); w.add(700); } else w.add(wt);
    });
    return [...w].sort((a, b) => a - b);
  }

  function load(id) {
    const f = byId[id];
    if (!f) return Promise.resolve();
    if (loaded[id]) return loaded[id];
    let p;
    if (f.google) {
      const href = 'https://fonts.googleapis.com/css2?family=' + encodeURIComponent(f.label).replace(/%20/g, '+') +
        ':wght@' + f.weights.join(';') + '&display=block';
      const link = document.createElement('link');
      link.rel = 'stylesheet'; link.href = href;
      p = new Promise(res => { link.onload = res; link.onerror = res; document.head.appendChild(link); })
        .then(() => Promise.all(f.weights.map(w => document.fonts.load(w + ' 40px "' + f.family + '"', 'അa').catch(() => {}))));
    } else {
      p = Promise.all(f.faces.map(([file, wt, style]) => {
        const face = new FontFace(f.family, 'url(' + ML + file + ')', { weight: String(wt), style: style || 'normal', display: 'block' });
        return face.load().then(ff => { document.fonts.add(ff); }).catch(() => {});
      }));
    }
    loaded[id] = p.then(() => true);
    return loaded[id];
  }

  window.PosterFonts = {
    get: id => byId[id] || byId.Manjari,
    weights: id => weights(byId[id] || byId.Manjari),
    load,
    isLoaded: id => !!loaded[id]
  };
})();
