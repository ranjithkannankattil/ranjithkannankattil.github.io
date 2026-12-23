/* ============================================================
   POSTER PHOTO TOOLS — helpers for Poster Studio (productivity/poster.html)
   Pure functions, no poster state, everything runs in the browser:
   · shapePath   outline of a shape (oval, heart, star …) for clipping and fading
   · fadeMask    soft mask that fades a photo's edges into the poster
   · autoCut / scribbleCut   remove a photo's background (plain colour, or "keep / remove" marks)
   · svg         read, clean and recolour vector (SVG) pictures
   Nothing is sent anywhere.
   ============================================================ */
(function (global) {
  'use strict';
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const smooth = t => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

  /* ---------------- shape outlines ---------------- */
  const SHAPES = ['frame', 'ellipse', 'diamond', 'heart', 'star', 'arch', 'hex', 'triangle', 'blob'];

  function roundRect(c, x, y, w, h, r) {
    r = Math.max(0, Math.min(r || 0, Math.abs(w) / 2, Math.abs(h) / 2));
    c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }

  /* Builds the path (does not fill or stroke). r = corner radius in the same units, used by 'frame'. */
  function shapePath(c, shape, x, y, w, h, r) {
    const cx = x + w / 2, cy = y + h / 2;
    c.beginPath();
    switch (shape) {
      case 'ellipse': c.ellipse(cx, cy, Math.max(0.5, w / 2), Math.max(0.5, h / 2), 0, 0, Math.PI * 2); break;
      case 'diamond': c.moveTo(cx, y); c.lineTo(x + w, cy); c.lineTo(cx, y + h); c.lineTo(x, cy); c.closePath(); break;
      case 'triangle': c.moveTo(cx, y); c.lineTo(x + w, y + h); c.lineTo(x, y + h); c.closePath(); break;
      case 'hex':
        for (let i = 0; i < 6; i++) {
          const a = -Math.PI / 2 + i * Math.PI / 3;
          c[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * w / 2 / 0.866, cy + Math.sin(a) * h / 2);
        }
        c.closePath(); break;
      case 'star': {
        const Rx = w / 2 / 0.951, Ry = h / 1.809, sy = y + Ry;
        for (let i = 0; i < 10; i++) {
          const a = -Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? 0.45 : 1;
          c[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * Rx * k, sy + Math.sin(a) * Ry * k);
        }
        c.closePath(); break;
      }
      case 'heart': {
        const P = (u, v) => [x + u * w, y + v * h];
        const m = P(0.5, 0.93); c.moveTo(m[0], m[1]);
        const bz = (a, b, d) => c.bezierCurveTo(...P(...a), ...P(...b), ...P(...d));
        bz([0.06, 0.64], [-0.02, 0.3], [0.17, 0.13]);
        bz([0.33, -0.01], [0.5, 0.11], [0.5, 0.26]);
        bz([0.5, 0.11], [0.67, -0.01], [0.83, 0.13]);
        bz([1.02, 0.3], [0.94, 0.64], [0.5, 0.93]);
        c.closePath(); break;
      }
      case 'arch': {
        const rr = Math.min(w / 2, h);
        c.moveTo(x, y + h); c.lineTo(x, y + rr); c.arc(cx, y + rr, w / 2, Math.PI, 0);
        c.lineTo(x + w, y + h); c.closePath(); break;
      }
      case 'blob': {
        const wob = [1, 0.9, 0.98, 0.86, 1, 0.92, 0.97, 0.88], n = wob.length, p = [];
        for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 - 0.4; p.push([cx + Math.cos(a) * w / 2 * wob[i], cy + Math.sin(a) * h / 2 * wob[i]]); }
        const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        const s = mid(p[n - 1], p[0]); c.moveTo(s[0], s[1]);
        for (let i = 0; i < n; i++) { const q = mid(p[i], p[(i + 1) % n]); c.quadraticCurveTo(p[i][0], p[i][1], q[0], q[1]); }
        c.closePath(); break;
      }
      default: roundRect(c, x, y, w, h, r);
    }
  }

  /* ---------------- blur on one alpha plane ---------------- */
  function boxSizes(sigma, n) {
    const wi = Math.sqrt(12 * sigma * sigma / n + 1);
    let wl = Math.floor(wi); if (wl % 2 === 0) wl--;
    const wu = wl + 2, m = Math.round((12 * sigma * sigma - n * wl * wl - 4 * n * wl - 3 * n) / (-4 * wl - 4));
    return Array.from({ length: n }, (_, i) => (i < m ? wl : wu));
  }
  function boxPass(src, dst, w, h, r, vertical) {
    const len = vertical ? h : w, lines = vertical ? w : h, st = vertical ? w : 1, ls = vertical ? 1 : w, k = 1 / (r + r + 1);
    for (let l = 0; l < lines; l++) {
      const b = l * ls; let v = 0;
      for (let j = 0; j <= r && j < len; j++) v += src[b + j * st];
      for (let j = 0; j < len; j++) {
        dst[b + j * st] = v * k + 0.5;
        const add = j + r + 1 < len ? src[b + (j + r + 1) * st] : 0, sub = j - r >= 0 ? src[b + (j - r) * st] : 0;
        v += add - sub;
      }
    }
  }
  /* Gaussian-like blur of a Uint8 plane, treating outside as 0. */
  function blurPlane(a, w, h, sigma) {
    if (sigma < 0.4) return a;
    const t = new Uint8ClampedArray(a.length);
    boxSizes(sigma, 3).forEach(sz => { const r = (sz - 1) / 2; boxPass(a, t, w, h, r, false); boxPass(t, a, w, h, r, true); });
    return a;
  }
  function erodePlane(a, w, h, n) {
    if (n <= 0) return a;
    const t = new Uint8Array(a.length);
    for (let k = 0; k < n; k++) {
      t.set(a);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = y * w + x; let m = a[i]; if (!m) continue;
        if (x > 0 && a[i - 1] < m) m = a[i - 1];
        if (x < w - 1 && a[i + 1] < m) m = a[i + 1];
        if (y > 0 && a[i - w] < m) m = a[i - w];
        if (y < h - 1 && a[i + w] < m) m = a[i + w];
        t[i] = m;
      }
      a.set(t);
    }
    return a;
  }

  /* ---------------- fade mask ---------------- */
  const maskCache = {}, maskKeys = [];
  /* fd = { shape, amt (0–0.3 of the short side), sides: any of 't','b','l','r' }, w/h/r in item units. */
  function fadeMask(w, h, fd, r) {
    const K = Math.min(1, 720 / Math.max(w, h)), mw = Math.max(8, Math.round(w * K)), mh = Math.max(8, Math.round(h * K));
    const sides = fd.sides || 'tblr', key = [fd.shape, sides, fd.amt.toFixed(3), mw, mh, Math.round((r || 0) * K)].join('|');
    if (maskCache[key]) return maskCache[key];
    const cv = document.createElement('canvas'); cv.width = mw; cv.height = mh;
    const g = cv.getContext('2d'), m = Math.min(mw, mh), f = fd.amt * m, rr = (r || 0) * K;
    g.fillStyle = '#fff';
    if (sides.length >= 4) {                           // all round: shrink the shape, then blur its edge
      const ins = f;
      shapePath(g, fd.shape, ins, ins, Math.max(2, mw - ins * 2), Math.max(2, mh - ins * 2), Math.max(0, rr - ins));
      g.fill();
      if (f > 0.6) {
        const im = g.getImageData(0, 0, mw, mh), p = im.data, a = new Uint8ClampedArray(mw * mh);
        for (let i = 0; i < a.length; i++) a[i] = p[i * 4 + 3];
        blurPlane(a, mw, mh, f / 2);
        for (let i = 0; i < a.length; i++) { p[i * 4] = p[i * 4 + 1] = p[i * 4 + 2] = 255; p[i * 4 + 3] = a[i]; }
        g.putImageData(im, 0, 0);
      }
    } else {                                           // one to three sides: smooth ramps
      shapePath(g, fd.shape, 0, 0, mw, mh, rr); g.fill();
      const im = g.getImageData(0, 0, mw, mh), p = im.data;
      const fx = Math.max(1, fd.amt * mw * 1.6), fy = Math.max(1, fd.amt * mh * 1.6);
      const T = sides.includes('t'), B = sides.includes('b'), L = sides.includes('l'), R = sides.includes('r');
      for (let y = 0; y < mh; y++) {
        let ay = 1;
        if (T) ay *= smooth(y / fy);
        if (B) ay *= smooth((mh - 1 - y) / fy);
        for (let x = 0; x < mw; x++) {
          let a = ay;
          if (L) a *= smooth(x / fx);
          if (R) a *= smooth((mw - 1 - x) / fx);
          p[(y * mw + x) * 4 + 3] *= a;
        }
      }
      g.putImageData(im, 0, 0);
    }
    maskCache[key] = cv; maskKeys.push(key);
    if (maskKeys.length > 14) delete maskCache[maskKeys.shift()];
    return cv;
  }

  /* ---------------- background removal ---------------- */
  /* Most common colour around the picture's edge, and how much of the edge it covers (0–1). */
  function borderColour(img) {
    const W = img.width, H = img.height, d = img.data, bins = new Map(), band = Math.max(1, Math.min(3, W >> 5, H >> 5));
    let total = 0;
    const take = (x, y) => {
      const j = (y * W + x) * 4; if (d[j + 3] < 12) return;
      const k = (d[j] >> 4) << 8 | (d[j + 1] >> 4) << 4 | (d[j + 2] >> 4);
      let b = bins.get(k); if (!b) bins.set(k, b = [0, 0, 0, 0]);
      b[0]++; b[1] += d[j]; b[2] += d[j + 1]; b[3] += d[j + 2]; total++;
    };
    for (let t = 0; t < band; t++) {
      for (let x = 0; x < W; x++) { take(x, t); take(x, H - 1 - t); }
      for (let y = 0; y < H; y++) { take(t, y); take(W - 1 - t, y); }
    }
    let best = null; bins.forEach(b => { if (!best || b[0] > best[0]) best = b; });
    if (!best) return { rgb: [255, 255, 255], cover: 0 };
    return { rgb: [best[1] / best[0], best[2] / best[0], best[3] / best[0]], cover: best[0] / Math.max(1, total) };
  }

  /* Rubs out the background colour wherever it touches the picture's edge (or the tapped points).
     tol 0–100, bg = [r,g,b]; seeds = pixel indexes to start from as well. Returns Uint8Array (255 keep, 0 gone). */
  function autoCut(img, tol, bg, seeds) {
    const W = img.width, H = img.height, d = img.data, N = W * H;
    const T = tol * 2.4, T2 = T * T, mask = new Uint8Array(N).fill(255), seen = new Uint8Array(N), stack = new Int32Array(N);
    let sp = 0;
    const isBg = i => {
      const j = i * 4; if (d[j + 3] < 12) return true;
      const dr = d[j] - bg[0], dg = d[j + 1] - bg[1], db = d[j + 2] - bg[2];
      return dr * dr + dg * dg + db * db <= T2;
    };
    const push = i => { if (!seen[i] && isBg(i)) { seen[i] = 1; stack[sp++] = i; } };
    for (let x = 0; x < W; x++) { push(x); push((H - 1) * W + x); }
    for (let y = 0; y < H; y++) { push(y * W); push(y * W + W - 1); }
    (seeds || []).forEach(push);
    while (sp) {
      const i = stack[--sp]; mask[i] = 0;
      const x = i % W;
      if (x > 0) push(i - 1);
      if (x < W - 1) push(i + 1);
      if (i >= W) push(i - W);
      if (i < N - W) push(i + W);
    }
    return mask;
  }

  /* "Keep" and "remove" marks: every pixel joins whichever marked area it is closest to, where
     distance is the path with the fewest colour changes. Works on a small copy of the picture. */
  function buildGrid(canvas, maxSide) {
    const k = Math.min(1, maxSide / Math.max(canvas.width, canvas.height));
    const gw = Math.max(2, Math.round(canvas.width * k)), gh = Math.max(2, Math.round(canvas.height * k));
    const c = document.createElement('canvas'); c.width = gw; c.height = gh;
    const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(canvas, 0, 0, gw, gh);
    const d = g.getImageData(0, 0, gw, gh).data, rgb = new Uint8ClampedArray(gw * gh * 3);
    for (let i = 0; i < gw * gh; i++) { rgb[i * 3] = d[i * 4]; rgb[i * 3 + 1] = d[i * 4 + 1]; rgb[i * 3 + 2] = d[i * 4 + 2]; }
    return { gw, gh, rgb };
  }
  function geodesic(grid, seeds) {
    const { gw, gh, rgb } = grid, n = gw * gh, d = new Float32Array(n).fill(1e9);
    for (let i = 0; i < n; i++) if (seeds[i]) d[i] = 0;
    const cost = (a, b) => {
      const dr = rgb[a * 3] - rgb[b * 3], dg = rgb[a * 3 + 1] - rgb[b * 3 + 1], db = rgb[a * 3 + 2] - rgb[b * 3 + 2];
      return 1 + (dr * dr + dg * dg + db * db) / 64;
    };
    const SQ = 1.4142;
    for (let it = 0; it < 10; it++) {
      let ch = false;
      for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) {
        const i = y * gw + x; let v = d[i], t;
        if (x > 0 && (t = d[i - 1] + cost(i, i - 1)) < v) v = t;
        if (y > 0) {
          if ((t = d[i - gw] + cost(i, i - gw)) < v) v = t;
          if (x > 0 && (t = d[i - gw - 1] + cost(i, i - gw - 1) * SQ) < v) v = t;
          if (x < gw - 1 && (t = d[i - gw + 1] + cost(i, i - gw + 1) * SQ) < v) v = t;
        }
        if (v < d[i]) { d[i] = v; ch = true; }
      }
      for (let y = gh - 1; y >= 0; y--) for (let x = gw - 1; x >= 0; x--) {
        const i = y * gw + x; let v = d[i], t;
        if (x < gw - 1 && (t = d[i + 1] + cost(i, i + 1)) < v) v = t;
        if (y < gh - 1) {
          if ((t = d[i + gw] + cost(i, i + gw)) < v) v = t;
          if (x < gw - 1 && (t = d[i + gw + 1] + cost(i, i + gw + 1) * SQ) < v) v = t;
          if (x > 0 && (t = d[i + gw - 1] + cost(i, i + gw - 1) * SQ) < v) v = t;
        }
        if (v < d[i]) { d[i] = v; ch = true; }
      }
      if (!ch) break;
    }
    return d;
  }
  /* lab: 1 = keep, 2 = remove (one per grid cell). Returns how much each cell belongs to the subject, 0–1. */
  function scribbleProb(grid, lab) {
    const n = grid.gw * grid.gh, fg = new Uint8Array(n), bg = new Uint8Array(n);
    let nf = 0, nb = 0;
    for (let i = 0; i < n; i++) { if (lab[i] === 1) { fg[i] = 1; nf++; } else if (lab[i] === 2) { bg[i] = 1; nb++; } }
    if (!nf) return null;
    if (!nb) {                                        // nothing marked "remove": assume the picture's edge is background
      const { gw, gh } = grid;
      for (let x = 0; x < gw; x++) { bg[x] = 1; bg[(gh - 1) * gw + x] = 1; }
      for (let y = 0; y < gh; y++) { bg[y * gw] = 1; bg[y * gw + gw - 1] = 1; }
      for (let i = 0; i < n; i++) if (fg[i]) bg[i] = 0;
    }
    const dF = geodesic(grid, fg), dB = geodesic(grid, bg), p = new Float32Array(n);
    for (let i = 0; i < n; i++) p[i] = dF[i] >= 1e8 && dB[i] >= 1e8 ? 0.5 : dB[i] / (dF[i] + dB[i] + 1e-6);
    return p;
  }
  /* Smooth the small probability map up to the working size → Uint8Array mask. */
  function probToMask(p, gw, gh, W, H) {
    const out = new Uint8Array(W * H), sx = (gw - 1) / Math.max(1, W - 1), sy = (gh - 1) / Math.max(1, H - 1);
    for (let y = 0; y < H; y++) {
      const fy = y * sy, y0 = Math.floor(fy), y1 = Math.min(gh - 1, y0 + 1), ty = fy - y0;
      for (let x = 0; x < W; x++) {
        const fx = x * sx, x0 = Math.floor(fx), x1 = Math.min(gw - 1, x0 + 1), tx = fx - x0;
        const v = (p[y0 * gw + x0] * (1 - tx) + p[y0 * gw + x1] * tx) * (1 - ty) + (p[y1 * gw + x0] * (1 - tx) + p[y1 * gw + x1] * tx) * ty;
        out[y * W + x] = Math.round(255 * smooth((v - 0.4) / 0.2));
      }
    }
    return out;
  }

  /* ---------------- vector (SVG) pictures ---------------- */
  const _cc = document.createElement('canvas').getContext('2d');
  const hex2 = n => ('0' + Math.round(clamp(n, 0, 255)).toString(16)).slice(-2);
  /* Any CSS colour → '#rrggbb', or null for none / gradients / unknown. */
  function toHex(v) {
    v = (v || '').trim(); if (!v) return null;
    const l = v.toLowerCase();
    if (/^(none|transparent|inherit|initial|unset|context-fill|context-stroke)$/.test(l) || /^(url|var)\(/.test(l)) return null;
    if (l === 'currentcolor') return '#000000';
    _cc.fillStyle = '#010203'; _cc.fillStyle = v;
    const r = _cc.fillStyle;
    if (r === '#010203' && l !== '#010203') return null;
    if (r[0] === '#') return r.length === 4 ? '#' + r[1] + r[1] + r[2] + r[2] + r[3] + r[3] : r.toLowerCase();
    const m = r.match(/rgba?\(([^)]+)\)/); if (!m) return null;
    const q = m[1].split(',').map(parseFloat);
    return '#' + hex2(q[0]) + hex2(q[1]) + hex2(q[2]);
  }
  const svgUrl = t => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(t);
  const isSvgUrl = u => typeof u === 'string' && u.indexOf('data:image/svg+xml') === 0;
  function svgText(url) {
    if (!isSvgUrl(url)) return '';
    const i = url.indexOf(','), head = url.slice(0, i + 1);
    try {
      if (/;base64,/.test(head)) return new TextDecoder().decode(Uint8Array.from(atob(url.slice(i + 1)), c => c.charCodeAt(0)));
      return decodeURIComponent(url.slice(i + 1));
    } catch (e) { return ''; }
  }
  function parseSvg(text) {
    const d = new DOMParser().parseFromString(text, 'image/svg+xml'), root = d.documentElement;
    if (!root || root.localName !== 'svg' || d.querySelector('parsererror')) return null;
    return root;
  }
  /* Cleans an uploaded SVG (no scripts, no outside links) and gives it a size, so it draws sharply at any scale. */
  function svgPrepare(text) {
    const root = parseSvg(text);
    if (!root) throw new Error('That SVG file could not be read.');
    root.querySelectorAll('script,foreignObject,iframe,object,embed,audio,video,animate,animateTransform,animateMotion,set').forEach(n => n.remove());
    [root, ...root.querySelectorAll('*')].forEach(n => {
      [...n.attributes].forEach(a => {
        const nm = a.name.toLowerCase();
        if (nm.indexOf('on') === 0) n.removeAttribute(a.name);
        else if ((nm === 'href' || nm === 'xlink:href') && !/^\s*(#|data:image\/)/i.test(a.value)) n.removeAttribute(a.name);
        else if (nm === 'style' && /url\(\s*['"]?\s*(https?:)?\/\//i.test(a.value)) n.setAttribute('style', a.value.replace(/url\(\s*['"]?\s*(https?:)?\/\/[^)]*\)/gi, 'none'));
      });
    });
    root.querySelectorAll('style').forEach(s => { s.textContent = s.textContent.replace(/@import[^;]*;?/gi, '').replace(/url\(\s*['"]?\s*(https?:)?\/\/[^)]*\)/gi, 'none'); });
    let vw = 0, vh = 0;
    const vb = (root.getAttribute('viewBox') || '').trim().split(/[\s,]+/).map(Number);
    if (vb.length === 4 && vb[2] > 0 && vb[3] > 0) { vw = vb[2]; vh = vb[3]; }
    else {
      const w = parseFloat(root.getAttribute('width')), h = parseFloat(root.getAttribute('height'));
      if (w > 0 && h > 0 && !/%/.test(root.getAttribute('width') + root.getAttribute('height'))) { vw = w; vh = h; root.setAttribute('viewBox', '0 0 ' + w + ' ' + h); }
      else {                                          // no size at all: measure the drawing
        const holder = document.createElement('div');
        holder.style.cssText = 'position:absolute;left:-9999px;top:0;width:0;height:0;overflow:hidden';
        holder.appendChild(document.importNode(root, true)); document.body.appendChild(holder);
        let bb = null; try { bb = holder.firstChild.getBBox(); } catch (e) {}
        holder.remove();
        if (!bb || !(bb.width > 0 && bb.height > 0)) throw new Error('That SVG has nothing to draw.');
        const pad = Math.max(bb.width, bb.height) * 0.01;
        root.setAttribute('viewBox', [bb.x - pad, bb.y - pad, bb.width + pad * 2, bb.height + pad * 2].join(' '));
        vw = bb.width + pad * 2; vh = bb.height + pad * 2;
      }
    }
    const k = 2000 / Math.max(vw, vh);
    root.setAttribute('width', Math.max(1, Math.round(vw * k))); root.setAttribute('height', Math.max(1, Math.round(vh * k)));
    if (!root.getAttribute('xmlns')) root.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    return new XMLSerializer().serializeToString(root);
  }

  const propOf = (n, name) => {                       // attribute, or inline style
    const st = n.getAttribute('style');
    if (st) { const m = st.match(new RegExp('(?:^|;)\\s*' + name + '\\s*:\\s*([^;]+)', 'i')); if (m) return m[1].trim(); }
    return n.hasAttribute(name) ? n.getAttribute(name).trim() : null;
  };
  /* Which line (stroke) and fill colours does this drawing use? */
  function svgColours(text) {
    const out = { strokes: [], fills: [], dflt: false }, root = parseSvg(text);
    if (!root) return out;
    const S = {}, F = {}, bump = (o, h) => { if (h) o[h] = (o[h] || 0) + 1; };
    [root, ...root.querySelectorAll('*')].forEach(n => {
      bump(S, toHex(propOf(n, 'stroke'))); bump(F, toHex(propOf(n, 'fill'))); bump(F, toHex(propOf(n, 'stop-color')));
    });
    const hasCss = !!root.querySelector('style');
    root.querySelectorAll('style').forEach(st => st.textContent.replace(/(stroke|fill|stop-color)\s*:\s*([^;}\n]+)/gi, (m, k, v) => { bump(/stroke/i.test(k) ? S : F, toHex(v)); return m; }));
    const walk = (n, filled) => {
      if (n.nodeType !== 1) return;
      const t = n.localName;
      if (/^(defs|clipPath|mask|metadata|title|desc|style|script|symbol|pattern|marker|linearGradient|radialGradient)$/.test(t)) return;
      const f = propOf(n, 'fill'), now = f !== null ? true : filled;
      if (!now && /^(path|rect|circle|ellipse|polygon|polyline|text)$/.test(t) && !(hasCss && n.hasAttribute('class'))) out.dflt = true;
      [...n.children].forEach(c => walk(c, now));
    };
    walk(root, propOf(root, 'fill') !== null);
    const order = o => Object.keys(o).sort((a, b) => o[b] - o[a]).slice(0, 12);
    out.strokes = order(S); out.fills = order(F);
    return out;
  }
  /* vc maps 's:#rrggbb' (a line colour), 'f:#rrggbb' (a fill) and 'f:default' (unset black fill) to new colours. */
  function svgRecolour(text, vc) {
    const root = parseSvg(text);
    if (!root) return text;
    const rep = (kind, v) => { const h = toHex(v); return h && vc[kind + ':' + h] ? vc[kind + ':' + h] : v; };
    const setProp = (n, name, kind) => {
      if (n.hasAttribute(name)) n.setAttribute(name, rep(kind, n.getAttribute(name)));
      const st = n.getAttribute('style');
      if (st) n.setAttribute('style', st.replace(new RegExp('((?:^|;)\\s*' + name + '\\s*:\\s*)([^;]+)', 'gi'), (m, a, v) => a + rep(kind, v.trim())));
    };
    [root, ...root.querySelectorAll('*')].forEach(n => { setProp(n, 'stroke', 's'); setProp(n, 'fill', 'f'); setProp(n, 'stop-color', 'f'); });
    root.querySelectorAll('style').forEach(st => { st.textContent = st.textContent.replace(/(stroke|fill|stop-color)(\s*:\s*)([^;}\n]+)/gi, (m, k, sp, v) => k + sp + rep(/stroke/i.test(k) ? 's' : 'f', v.trim())); });
    if (vc['f:default'] && propOf(root, 'fill') === null) root.setAttribute('fill', vc['f:default']);
    return new XMLSerializer().serializeToString(root);
  }

  /* ---------------- picture → SVG (tracing) ---------------- */
  /* Closed outlines of a 0/255 plane, smoothed a little first. Returns arrays of [x,y] loops. */
  function contours(mask, W, H) {
    const w = W + 2, h = H + 2, f = new Uint8ClampedArray(w * h);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) f[(y + 1) * w + x + 1] = mask[y * W + x];
    blurPlane(f, w, h, 0.7);
    const T = 128, nb = new Map(), pt = new Map();
    const hk = (x, y) => (y * (w + 1) + x) * 2, vk = (x, y) => (y * (w + 1) + x) * 2 + 1;
    const hp = (x, y) => { const k = hk(x, y); if (!pt.has(k)) { const a = f[y * w + x], b = f[y * w + x + 1]; pt.set(k, [x + (T - a) / ((b - a) || 1), y]); } return k; };
    const vp = (x, y) => { const k = vk(x, y); if (!pt.has(k)) { const a = f[y * w + x], b = f[(y + 1) * w + x]; pt.set(k, [x, y + (T - a) / ((b - a) || 1)]); } return k; };
    const link = (p, q) => { (nb.get(p) || nb.set(p, []).get(p)).push(q); (nb.get(q) || nb.set(q, []).get(q)).push(p); };
    for (let y = 0; y < h - 1; y++) for (let x = 0; x < w - 1; x++) {
      const a = f[y * w + x], b = f[y * w + x + 1], c = f[(y + 1) * w + x + 1], d = f[(y + 1) * w + x];
      const i = (a >= T ? 8 : 0) | (b >= T ? 4 : 0) | (c >= T ? 2 : 0) | (d >= T ? 1 : 0);
      if (i === 0 || i === 15) continue;
      const Tp = () => hp(x, y), Bp = () => hp(x, y + 1), Lp = () => vp(x, y), Rp = () => vp(x + 1, y);
      switch (i) {
        case 1: case 14: link(Lp(), Bp()); break;
        case 2: case 13: link(Bp(), Rp()); break;
        case 3: case 12: link(Lp(), Rp()); break;
        case 4: case 11: link(Tp(), Rp()); break;
        case 6: case 9: link(Tp(), Bp()); break;
        case 7: case 8: link(Tp(), Lp()); break;
        case 5: if ((a + b + c + d) / 4 >= T) { link(Tp(), Lp()); link(Bp(), Rp()); } else { link(Tp(), Rp()); link(Lp(), Bp()); } break;
        case 10: if ((a + b + c + d) / 4 >= T) { link(Tp(), Rp()); link(Lp(), Bp()); } else { link(Tp(), Lp()); link(Bp(), Rp()); } break;
      }
    }
    const seen = new Set(), loops = [];
    nb.forEach((_, start) => {
      if (seen.has(start)) return;
      const loop = []; let prev = -1, cur = start;
      while (cur !== undefined && !seen.has(cur)) {
        seen.add(cur); const p = pt.get(cur); loop.push([p[0] - 1, p[1] - 1]);
        const n = nb.get(cur); const nx = n[0] !== prev && !seen.has(n[0]) ? n[0] : (n[1] !== undefined && !seen.has(n[1]) ? n[1] : undefined);
        prev = cur; cur = nx;
      }
      if (loop.length > 2) loops.push(loop);
    });
    return loops;
  }
  function rdp(p, eps) {
    const n = p.length; if (n < 4) return p;
    const keep = new Uint8Array(n); keep[0] = keep[n - 1] = 1;
    const st = [[0, n - 1]];
    while (st.length) {
      const [s, e] = st.pop(); let md = 0, mi = -1;
      const [x1, y1] = p[s], [x2, y2] = p[e], dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1e-9;
      for (let i = s + 1; i < e; i++) { const d = Math.abs(dy * p[i][0] - dx * p[i][1] + x2 * y1 - y2 * x1) / L; if (d > md) { md = d; mi = i; } }
      if (md > eps && mi > 0) { keep[mi] = 1; st.push([s, mi], [mi, e]); }
    }
    return p.filter((_, i) => keep[i]);
  }
  const areaOf = l => { let a = 0; for (let i = 0, n = l.length; i < n; i++) { const [x1, y1] = l[i], [x2, y2] = l[(i + 1) % n]; a += x1 * y2 - x2 * y1; } return Math.abs(a) / 2; };
  const r1 = v => Math.round(v * 10) / 10;
  function loopPath(l) {
    const n = l.length; if (n < 3) return '';
    const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], m0 = mid(l[n - 1], l[0]);
    let d = 'M' + r1(m0[0]) + ' ' + r1(m0[1]);
    for (let i = 0; i < n; i++) { const m = mid(l[i], l[(i + 1) % n]); d += 'Q' + r1(l[i][0]) + ' ' + r1(l[i][1]) + ' ' + r1(m[0]) + ' ' + r1(m[1]); }
    return d + 'Z';
  }
  function maskPath(mask, W, H, minArea) {
    return contours(mask, W, H).map(l => ({ l: rdp(l, 0.4), a: areaOf(l) })).filter(o => o.a >= minArea && o.l.length > 2).map(o => loopPath(o.l)).join('');
  }
  /* k-means colours (on a sample), returns {centres, label} */
  function quantise(img, k) {
    const d = img.data, N = img.width * img.height, step = Math.max(1, Math.floor(N / 16000)), s = [];
    for (let i = 0; i < N; i += step) if (d[i * 4 + 3] >= 128) s.push([d[i * 4], d[i * 4 + 1], d[i * 4 + 2]]);
    if (!s.length) return { centres: [], label: new Int16Array(N).fill(-1) };
    const c = [s[0].slice()];
    while (c.length < Math.min(k, s.length)) {          // farthest-point start
      let best = null, bd = -1;
      for (const p of s) { let m = 1e9; for (const q of c) { const dd = (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2; if (dd < m) m = dd; } if (m > bd) { bd = m; best = p; } }
      if (bd < 30) break; c.push(best.slice());
    }
    for (let it = 0; it < 8; it++) {
      const sum = c.map(() => [0, 0, 0, 0]);
      for (const p of s) { let bi = 0, bd = 1e9; c.forEach((q, i) => { const dd = (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2; if (dd < bd) { bd = dd; bi = i; } }); const a = sum[bi]; a[0] += p[0]; a[1] += p[1]; a[2] += p[2]; a[3]++; }
      sum.forEach((a, i) => { if (a[3]) c[i] = [a[0] / a[3], a[1] / a[3], a[2] / a[3]]; });
    }
    const label = new Int16Array(N);
    for (let i = 0; i < N; i++) {
      if (d[i * 4 + 3] < 128) { label[i] = -1; continue; }
      let bi = 0, bd = 1e9; for (let j = 0; j < c.length; j++) { const q = c[j], dd = (d[i * 4] - q[0]) ** 2 + (d[i * 4 + 1] - q[1]) ** 2 + (d[i * 4 + 2] - q[2]) ** 2; if (dd < bd) { bd = dd; bi = j; } }
      label[i] = bi;
    }
    return { centres: c, label };
  }
  /* opts: {mode:'colour'|'line', colours, threshold (0-255, line), speckle (px area), invert}. Returns SVG text. */
  function traceSvg(img, opts) {
    const W = img.width, H = img.height, N = W * H, d = img.data, o = opts || {}, minA = o.speckle == null ? 6 : o.speckle;
    const head = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '">';
    if (o.mode === 'line') {
      const m = new Uint8Array(N), th = o.threshold == null ? 128 : o.threshold;
      for (let i = 0; i < N; i++) { const a = d[i * 4 + 3] / 255, lum = (0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2]) * a + 255 * (1 - a); m[i] = (o.invert ? lum >= th : lum < th) && d[i * 4 + 3] > 40 ? 255 : 0; }
      return head + '<path fill="#1a1a1a" fill-rule="evenodd" d="' + maskPath(m, W, H, minA) + '"/></svg>';
    }
    const q = quantise(img, o.colours || 6), n = q.centres.length, area = new Array(n).fill(0);
    for (let i = 0; i < N; i++) if (q.label[i] >= 0) area[q.label[i]]++;
    const order = q.centres.map((_, i) => i).sort((a, b) => area[b] - area[a]);
    let out = head;
    order.forEach((ci, rank) => {
      const m = new Uint8Array(N);
      for (let i = 0; i < N; i++) m[i] = (rank === 0 ? q.label[i] >= 0 : q.label[i] === ci) ? 255 : 0;
      const p = maskPath(m, W, H, minA); if (!p) return;
      out += '<path fill="' + '#' + q.centres[ci].map(v => ('0' + Math.round(v).toString(16)).slice(-2)).join('') + '" fill-rule="evenodd" d="' + p + '"/>';
    });
    return out + '</svg>';
  }

  global.PosterPhoto = {
    SHAPES, shapePath, fadeMask, blurPlane, erodePlane,
    borderColour, autoCut, buildGrid, scribbleProb, probToMask,
    toHex, isSvgUrl, svgUrl, svgText, svgPrepare, svgColours, svgRecolour, traceSvg
  };
})(window);
