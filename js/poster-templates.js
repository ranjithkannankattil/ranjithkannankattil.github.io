/* ============================================================
   POSTER STUDIO — starter templates (light theme: cream, plum,
   gold). Each returns a fresh design; text is placeholder copy
   people replace with their own.
   ============================================================ */
(function () {
  const C = { cream: '#FBF6EC', paper: '#F6EFE0', plum: '#5A2A4E', gold: '#B8892E', goldL: '#EFE2BF',
    maroon: '#7A1F2B', ink: '#2A2326', soft: '#857A70', green: '#2F5D50', grey: '#5E5A57' };
  let n = 0;
  const id = () => 't' + (++n) + Math.random().toString(36).slice(2, 6);
  const T = (text, x, y, w, size, font, o) => Object.assign({ id: id(), type: 'text', text, x, y, w, h: size * 1.4,
    size, font, weight: 400, italic: false, color: C.ink, align: 'center', lh: 1.35, ls: 0, upper: false,
    stroke: '', sw: 0, shadow: null, bgc: '', bgp: 0.35, bgr: 0.2, rot: 0, opacity: 1 }, o || {});
  const S = (shape, x, y, w, h, o) => Object.assign({ id: id(), type: 'shape', shape, x, y, w, h,
    fill: C.gold, stroke: '', sw: 0, radius: 0, rot: 0, opacity: 1 }, o || {});
  const I = (x, y, w, h, o) => Object.assign({ id: id(), type: 'image', asset: null, x, y, w, h, zoom: 1, ox: 0, oy: 0,
    radius: 0, bw: 0, bc: C.gold, f: { b: 0, c: 0, s: 0, w: 0, g: 0 }, flip: false, rot: 0, opacity: 1 }, o || {});
  const doc = (name, w, h, bg, items, phys) => ({ name, w, h, phys: phys || null, bg: Object.assign({ type: 'solid', color: C.cream }, bg), items });

  window.POSTER_COLORS = [C.cream, '#FFFFFF', C.paper, C.goldL, C.gold, '#C9A227', C.plum, C.maroon, C.ink, C.grey, C.soft,
    C.green, '#1F5F7A', '#E07B24', '#F2B705', '#A0222B', '#2E4374', '#D8C3D2'];

  window.POSTER_PAIRS = [
    { name: 'Devotional', fonts: ['Keraleeyam', 'RITKaruna', 'Rachana'] },
    { name: 'Romantic', fonts: ['Manjari', 'Uroob', 'Dyuthi'], bold: true },
    { name: 'Classical', fonts: ['Keraleeyam', 'Uroob', 'Suruma'] },
    { name: 'Literary', fonts: ['Manjari', 'Uroob', 'Keraleeyam'], bold: true },
    { name: 'Folk & nature', fonts: ['Gayathri', 'RITSundar', 'Karumbi'], bold: true },
    { name: 'Contemporary', fonts: ['Nupuram', 'Uroob', 'Meera'] },
    { name: 'Dramatic', fonts: ['RITKaruna', 'Uroob', 'Rachana'] },
    { name: 'Celebration', fonts: ['RITChingam', 'Gayathri', 'Karumbi'] },
    { name: 'Mystical', fonts: ['RITThaara', 'Uroob', 'Dyuthi'] }
  ];

  window.POSTER_TEMPLATES = [
    { id: 'xmas', name: 'Christmas & New Year', make: () => doc('ക്രിസ്മസ് ആശംസകൾ', 1080, 1080, {}, [
      S('frame2', 40, 40, 1000, 1000, { fill: C.gold, sw: 3 }),
      S('corners', 70, 70, 940, 940, { fill: C.gold }),
      S('star', 500, 120, 80, 80, { fill: C.gold }),
      T("SEASON'S GREETINGS", 140, 230, 800, 30, 'CormorantGaramond', { color: C.gold, ls: 0.3, weight: 700 }),
      T('ക്രിസ്മസ് ആശംസകൾ', 90, 300, 900, 104, 'Keraleeyam', { color: C.plum, lh: 1.2 }),
      S('divider', 340, 530, 400, 24, { fill: C.gold }),
      T('സ്നേഹവും സമാധാനവും നിറഞ്ഞ\nഒരു പുതുവർഷം ആശംസിക്കുന്നു', 150, 600, 780, 42, 'Manjari', { color: C.ink, lh: 1.55 }),
      T('— നിങ്ങളുടെ പേര്', 200, 850, 680, 50, 'Uroob', { color: C.gold })
    ]) },
    { id: 'onam', name: 'Onam greeting', make: () => doc('ഓണാശംസകൾ', 1080, 1080, { color: '#FBF3E2' }, [
      S('flower', -110, -110, 380, 380, { fill: '#E07B24', stroke: '#F2B705', sw: 0 }),
      S('flower', 810, 810, 380, 380, { fill: '#A0222B', stroke: '#F2B705', sw: 0 }),
      S('flower', 860, 90, 150, 150, { fill: '#F2B705', stroke: '#E07B24' }),
      S('flower', 80, 860, 130, 130, { fill: '#F2B705', stroke: '#A0222B' }),
      T('ഐശ്വര്യത്തിന്റെയും സമൃദ്ധിയുടെയും', 140, 300, 800, 40, 'Manjari', { color: C.soft }),
      T('ഓണാശംസകൾ', 90, 370, 900, 150, 'RITKaruna', { color: C.maroon, weight: 700, lh: 1.15 }),
      S('divider', 340, 600, 400, 24, { fill: C.gold }),
      T('നിങ്ങളുടെ പേര് / കുടുംബം', 140, 660, 800, 54, 'Uroob', { color: C.plum })
    ]) },
    { id: 'artfest', name: 'Art fest notice (A3)', make: () => doc('കലോത്സവം', 1754, 2480, {}, [
      S('kasavu', 60, 60, 1634, 2360, { fill: '#C9A227' }),
      S('flower', 120, 120, 220, 220, { fill: '#E07B24', stroke: '#F2B705' }),
      S('flower', 1414, 120, 220, 220, { fill: '#E07B24', stroke: '#F2B705' }),
      T('സ്കൂൾ / ക്ലബ്ബിന്റെ പേര്', 300, 200, 1154, 62, 'Manjari', { color: C.plum, weight: 700 }),
      T('കലോത്സവം', 177, 330, 1400, 280, 'RITKaruna', { color: C.maroon, weight: 700, lh: 1.1 }),
      T('2027', 577, 650, 600, 120, 'Cinzel', { color: C.gold, weight: 700, ls: 0.15 }),
      S('divider', 627, 830, 500, 30, { fill: C.gold }),
      T('ജനുവരി 14, 15 · രാവിലെ 9 മണി മുതൽ\nവേദി: സ്കൂൾ ഓഡിറ്റോറിയം', 177, 900, 1400, 66, 'Manjari', { color: C.ink, lh: 1.6 }),
      S('rect', 220, 1150, 1314, 880, { fill: C.goldL, radius: 0.05, opacity: 0.6 }),
      T('മത്സര ഇനങ്ങൾ', 320, 1210, 1114, 88, 'RITKeraleeyam', { color: C.plum, weight: 700 }),
      T('മോഹിനിയാട്ടം · ഭരതനാട്യം · കഥകളി\nലളിതഗാനം · മാപ്പിളപ്പാട്ട് · കവിതാലാപനം\nപ്രസംഗം · ചിത്രരചന · ഒപ്പന · തിരുവാതിര\nനാടൻപാട്ട് · മോണോആക്ട് · കഥാരചന', 280, 1380, 1194, 58, 'Manjari', { color: C.ink, lh: 1.75 }),
      T('എല്ലാവർക്കും സ്വാഗതം', 277, 2120, 1200, 104, 'Uroob', { color: C.gold }),
      T('വിവരങ്ങൾക്ക്: 98XX XXX XXX', 377, 2280, 1000, 44, 'Manjari', { color: C.soft })
    ], { u: 'mm', w: 297, h: 420 }) },
    { id: 'meeting', name: 'Club meeting (Facebook)', make: () => doc('വാർഷിക പൊതുയോഗം', 1200, 630, {}, [
      S('rect', 0, 0, 400, 630, { fill: C.goldL }),
      T('അറിയിപ്പ്', 40, 90, 320, 66, 'RITKeraleeyam', { color: C.plum, weight: 700 }),
      S('divider', 100, 200, 200, 20, { fill: C.gold }),
      T('27', 40, 250, 320, 170, 'PlayfairDisplay', { color: C.maroon, weight: 700, lh: 1 }),
      T('ഡിസംബർ · ഞായർ', 30, 440, 340, 32, 'Manjari', { color: C.plum, weight: 700 }),
      T('ക്ലബ്ബിന്റെ പേര്', 460, 90, 680, 36, 'Manjari', { color: C.gold, align: 'left', weight: 700 }),
      T('വാർഷിക പൊതുയോഗം', 460, 150, 700, 58, 'Manjari', { color: C.plum, align: 'left', weight: 700, lh: 1.2 }),
      T('വൈകിട്ട് 5 മണിക്ക് ക്ലബ്ബ് ഹാളിൽ. എല്ലാ അംഗങ്ങളും പങ്കെടുക്കണമെന്ന് അഭ്യർത്ഥിക്കുന്നു.', 460, 260, 680, 34, 'Manjari', { color: C.ink, align: 'left', lh: 1.55 }),
      T('— സെക്രട്ടറി', 460, 480, 680, 40, 'Uroob', { color: C.gold, align: 'left' })
    ]) },
    { id: 'lyric', name: 'Song lyric (status)', make: () => doc('പാട്ടിന്റെ വരികൾ', 1080, 1920, {}, [
      S('vrule', 100, 520, 24, 900, { fill: C.gold }),
      T('“', 150, 380, 200, 220, 'PlayfairDisplay', { color: C.gold, align: 'left', lh: 1 }),
      T('പാട്ടിന്റെ വരികൾ\nഇവിടെ എഴുതുക\nഹൃദയത്തിൽ തൊടുന്നവ', 170, 640, 820, 78, 'Manjari', { color: C.plum, weight: 700, align: 'left', lh: 1.6 }),
      T('”', 760, 1070, 200, 220, 'PlayfairDisplay', { color: C.gold, align: 'right', lh: 1 }),
      T('രചന: പേര്', 170, 1300, 820, 72, 'Uroob', { color: C.gold, align: 'left' }),
      T('സംഗീതം · ആലാപനം · ചിത്രം', 170, 1420, 820, 38, 'Manjari', { color: C.soft, align: 'left' }),
      T('രാഗം : മോഹനം', 170, 1490, 820, 42, 'Manjari', { color: C.gold, align: 'left', weight: 700 }),
      T('♪', 860, 300, 120, 90, 'Serif', { color: C.gold, opacity: 0.45 }),
      T('♫', 900, 470, 120, 70, 'Serif', { color: C.gold, opacity: 0.35 })
    ]) },
    { id: 'birthday', name: 'Birthday wishes', make: () => doc('ജന്മദിനാശംസകൾ', 1080, 1350, {}, [
      S('frame', 40, 40, 1000, 1270, { fill: C.gold, sw: 3 }),
      I(300, 130, 480, 480, { radius: 0.5, bw: 10, bc: C.goldL }),
      T('ജന്മദിനാശംസകൾ', 90, 680, 900, 110, 'RITKaruna', { color: C.maroon, weight: 700 }),
      T('പ്രിയപ്പെട്ട അമ്മുവിന്', 140, 860, 800, 70, 'Uroob', { color: C.gold }),
      S('divider', 390, 990, 300, 22, { fill: C.gold }),
      T('സന്തോഷവും ആരോഗ്യവും നിറഞ്ഞ ഒരുപാട് വർഷങ്ങൾ', 160, 1050, 760, 40, 'Manjari', { color: C.ink, lh: 1.5 })
    ]) },
    { id: 'condolence', name: 'Condolence', make: () => doc('ആദരാഞ്ജലികൾ', 1080, 1350, { color: '#F7F4EE' }, [
      I(310, 150, 460, 460, { radius: 0.5, bw: 6, bc: '#BDB6AC', f: { b: 0, c: 0, s: 0, w: 0, g: 1 } }),
      T('ആദരാഞ്ജലികൾ', 90, 690, 900, 110, 'Keraleeyam', { color: C.grey }),
      T('പേര്', 140, 860, 800, 74, 'Manjari', { color: C.ink, weight: 700 }),
      T('1945 – 2026', 240, 970, 600, 46, 'CormorantGaramond', { color: C.soft, ls: 0.1 }),
      S('divider', 390, 1060, 300, 22, { fill: '#BDB6AC' }),
      T('ഓർമ്മകൾക്ക് മരണമില്ല', 140, 1110, 800, 56, 'Uroob', { color: C.soft })
    ]) },
    { id: 'book', name: 'Book release (A4)', make: () => doc('പുസ്തക പ്രകാശനം', 1240, 1754, {}, [
      S('frame2', 50, 50, 1140, 1654, { fill: C.plum, sw: 3 }),
      T('പുസ്തക പ്രകാശനം', 120, 140, 1000, 120, 'Keraleeyam', { color: C.plum }),
      S('divider', 470, 320, 300, 24, { fill: C.gold }),
      I(420, 390, 400, 580, { radius: 0.02, bw: 0 }),
      T('പുസ്തകത്തിന്റെ പേര്', 120, 1020, 1000, 76, 'Manjari', { color: C.ink, weight: 700 }),
      T('എഴുത്തുകാരന്റെ പേര്', 120, 1130, 1000, 56, 'Uroob', { color: C.gold }),
      T('പ്രകാശനം: മുഖ്യാതിഥിയുടെ പേര്\nതീയതി · സമയം · വേദി', 120, 1260, 1000, 44, 'Manjari', { color: C.ink, lh: 1.65 }),
      T('എല്ലാ പുസ്തകപ്രേമികൾക്കും സ്വാഗതം', 120, 1500, 1000, 48, 'Manjari', { color: C.soft })
    ], { u: 'mm', w: 210, h: 297 }) }
  ];
})();
