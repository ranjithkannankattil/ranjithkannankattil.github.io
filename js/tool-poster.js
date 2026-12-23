/* ============================================================
   POSTER STUDIO — a simple, free poster designer.
   Canvas renderer (text drawn a line at a time so Malayalam is
   shaped by the browser), DOM handles for moving / resizing /
   rotating, designs kept in this browser (IndexedDB), design
   files to reuse or share, PNG / JPG / PDF export.
   ============================================================ */
(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s);
  const el = (tag, attrs, kids) => {
    const e = document.createElement(tag);
    if (attrs) for (const k in attrs) {
      if (k === 'class') e.className = attrs[k];
      else if (k === 'text') e.textContent = attrs[k];
      else if (k === 'html') e.innerHTML = attrs[k];
      else if (k.startsWith('on')) e.addEventListener(k.slice(2), attrs[k]);
      else if (attrs[k] !== undefined && attrs[k] !== null && attrs[k] !== false) e.setAttribute(k, attrs[k]);
    }
    (kids || []).forEach(c => c && e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c));
    return e;
  };
  const uid = () => 'i' + Math.random().toString(36).slice(2, 9);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ML_RE = /[\u0D00-\u0D7F]/;
  const HAS_LS = typeof CanvasRenderingContext2D !== 'undefined' && 'letterSpacing' in CanvasRenderingContext2D.prototype;
  const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const MAX_AREA = IOS ? 16.7e6 : 120e6, MAX_SIDE = IOS ? 4096 * 2 : 16384;

  const root = $('#ps');
  if (!root) return;
  const cv = $('#psCanvas'), ctx = cv.getContext('2d');
  const stage = $('#psStage'), over = $('#psOver'), wrap = $('#psWrap');
  const panel = $('#psPanel'), props = $('#psProps'), selbar = $('#psSelbar');

  /* ---------------- state ---------------- */
  let doc = null;            // { id, name, w, h, phys, bg, items, assets, tpl }
  let selId = null, editingId = null, cropId = null;
  let zoom = 1, fitMode = true;
  let hist = [], histI = -1;
  const imgs = {};           // asset id -> HTMLImageElement
  const fcache = {};         // filtered image cache
  let curScale = 1;

  const sel = () => doc && doc.items.find(i => i.id === selId);
  const fontFamily = it => {
    const f = PosterFonts.get(it.font);
    return '"' + f.family + '", "PS Manjari", "Manjari", serif';
  };
  const fontStr = it => {
    const f = PosterFonts.get(it.font), ws = PosterFonts.weights(it.font);
    let w = it.weight || 400;
    if (!ws.includes(w)) w = ws.reduce((a, b) => Math.abs(b - w) < Math.abs(a - w) ? b : a, ws[0]);
    return (it.italic ? 'italic ' : '') + w + ' ' + it.size + 'px ' + fontFamily(it);
  };
  const fakeBold = it => (it.weight || 400) >= 600 && Math.max(...PosterFonts.weights(it.font)) < 600;

  /* ---------------- rendering ---------------- */
  function rr(c, x, y, w, h, r) {
    r = Math.max(0, Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2));
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }

  function segWords(s) {
    if (window.Intl && Intl.Segmenter) return [...new Intl.Segmenter('ml', { granularity: 'grapheme' }).segment(s)].map(x => x.segment);
    return [...s];
  }

  function layout(c, it) {
    c.font = fontStr(it);
    if (HAS_LS) c.letterSpacing = ((it.ls || 0) * it.size) + 'px';
    const pad = it.bgc ? it.size * (it.bgp || 0.35) : 0;
    const maxW = Math.max(10, it.w - pad * 2);
    const text = it.upper ? it.text.toUpperCase() : it.text;
    const lines = [];
    text.split('\n').forEach(para => {
      const words = para.split(' ');
      let line = '';
      words.forEach(w => {
        const t = line ? line + ' ' + w : w;
        if (c.measureText(t).width <= maxW || !line) {
          if (!line && c.measureText(w).width > maxW) {     // one long word: break by letters
            let part = '';
            segWords(w).forEach(g => {
              if (part && c.measureText(part + g).width > maxW) { lines.push(part); part = ''; }
              part += g;
            });
            line = part;
          } else line = t;
        } else { lines.push(line); line = w; }
      });
      lines.push(line);
    });
    const lineH = it.size * (it.lh || 1.3);
    return { lines, lineH, pad, h: lines.length * lineH + pad * 2 };
  }

  function drawLine(c, it, s, x, y, drawFn) {
    if (!HAS_LS && it.ls && !ML_RE.test(s)) {    // manual spacing for Latin where canvas can't
      const sp = it.ls * it.size;
      let total = 0; const ch = [...s]; ch.forEach(k => total += c.measureText(k).width + sp); total -= sp;
      let cx = c.textAlign === 'center' ? x - total / 2 : c.textAlign === 'right' ? x - total : x;
      const al = c.textAlign; c.textAlign = 'left';
      ch.forEach(k => { drawFn(k, cx, y); cx += c.measureText(k).width + sp; });
      c.textAlign = al;
    } else drawFn(s, x, y);
  }

  function drawText(c, it, skipText) {
    const L = layout(c, it);
    it.h = L.h;
    const w = it.w, h = it.h, x0 = -w / 2, y0 = -h / 2;
    if (it.bgc) {
      c.save(); c.fillStyle = it.bgc; rr(c, x0, y0, w, h, (it.bgr || 0) * Math.min(w, h)); c.fill(); c.restore();
    }
    if (skipText) return;
    c.textBaseline = 'middle';
    c.textAlign = it.align === 'left' ? 'left' : it.align === 'right' ? 'right' : 'center';
    const tx = it.align === 'left' ? x0 + L.pad : it.align === 'right' ? -x0 - L.pad : 0;
    const shadow = it.shadow && it.shadow.c;
    const setShadow = on => {
      if (on && shadow) {
        c.shadowColor = it.shadow.c; c.shadowBlur = (it.shadow.b || 0) * curScale;
        c.shadowOffsetX = (it.shadow.x || 0) * curScale; c.shadowOffsetY = (it.shadow.y || 0) * curScale;
      } else { c.shadowColor = 'transparent'; c.shadowBlur = 0; c.shadowOffsetX = 0; c.shadowOffsetY = 0; }
    };
    const fb = fakeBold(it);
    c.lineJoin = 'round'; c.miterLimit = 2;
    L.lines.forEach((ln, i) => {
      const y = y0 + L.pad + L.lineH * (i + 0.5);
      let shadowDone = false;
      if (it.stroke && it.sw > 0) {
        setShadow(true); shadowDone = true;
        c.strokeStyle = it.stroke; c.lineWidth = it.sw * 2;
        drawLine(c, it, ln, tx, y, (s, x, yy) => c.strokeText(s, x, yy));
      }
      setShadow(!shadowDone);
      c.fillStyle = it.color;
      drawLine(c, it, ln, tx, y, (s, x, yy) => c.fillText(s, x, yy));
      if (fb) {
        setShadow(false); c.strokeStyle = it.color; c.lineWidth = it.size * 0.035;
        drawLine(c, it, ln, tx, y, (s, x, yy) => c.strokeText(s, x, yy));
      }
    });
    setShadow(false);
  }

  function filtered(asset, f) {
    const im = imgs[asset];
    if (!im || !im.complete || !im.naturalWidth) return null;
    if (!f || (!f.b && !f.c && !f.s && !f.w && !f.g)) return im;
    const key = asset + JSON.stringify(f);
    if (fcache[key]) return fcache[key];
    const m = Math.min(1, 1800 / Math.max(im.naturalWidth, im.naturalHeight));
    const cw = Math.round(im.naturalWidth * m), ch = Math.round(im.naturalHeight * m);
    const o = document.createElement('canvas'); o.width = cw; o.height = ch;
    const oc = o.getContext('2d'); oc.drawImage(im, 0, 0, cw, ch);
    const d = oc.getImageData(0, 0, cw, ch), p = d.data;
    const br = (f.b || 0) * 1.2, ct = 1 + (f.c || 0) / 100, sa = 1 + (f.s || 0) / 100, wm = (f.w || 0) * 0.6;
    for (let i = 0; i < p.length; i += 4) {
      let r = p[i], g = p[i + 1], b = p[i + 2];
      r += br; g += br; b += br;
      r = (r - 128) * ct + 128; g = (g - 128) * ct + 128; b = (b - 128) * ct + 128;
      const l = 0.299 * r + 0.587 * g + 0.114 * b;
      const s2 = f.g ? 0 : sa;
      r = l + (r - l) * s2; g = l + (g - l) * s2; b = l + (b - l) * s2;
      r += wm; b -= wm;
      p[i] = clamp(r, 0, 255); p[i + 1] = clamp(g, 0, 255); p[i + 2] = clamp(b, 0, 255);
    }
    oc.putImageData(d, 0, 0);
    Object.keys(fcache).forEach(k => { if (k.startsWith(asset)) delete fcache[k]; });
    fcache[key] = o;
    return o;
  }

  /* ---- vector pictures: recoloured copies are cached, the original SVG is never changed ---- */
  const PP = window.PosterPhoto;
  const vcache = {}, vkeys = [], lastVec = {};
  const isSvg = k => !!(k && imgs[k] && PP.isSvgUrl(imgs[k].src));
  const hasVc = it => it.vc && Object.keys(it.vc).length > 0;
  function vecEntry(k, vc) {
    const key = k + '|' + Object.keys(vc).sort().map(x => x + '=' + vc[x]).join(',');
    let im = vcache[key];
    if (!im) {
      const t = PP.svgText(imgs[k].src); if (!t) return null;
      im = vcache[key] = new Image();
      im.onload = () => { lastVec[k] = im; schedule(); };
      im.src = PP.svgUrl(PP.svgRecolour(t, vc));
      vkeys.push(key); if (vkeys.length > 40) delete vcache[vkeys.shift()];
    }
    return im;
  }
  function vecImage(k, vc) {
    const im = vecEntry(k, vc);
    return im && im.complete && im.naturalWidth ? im : (lastVec[k] || null);
  }
  /* before saving or downloading: wait until every recoloured vector has finished drawing */
  function vectorsReady(d) {
    return Promise.all(d.items.filter(i => i.type === 'image' && i.asset && isSvg(i.asset) && hasVc(i)).map(i => {
      const im = vecEntry(i.asset, i.vc);
      return !im || (im.complete && im.naturalWidth) ? null : new Promise(res => { im.addEventListener('load', res); im.addEventListener('error', res); });
    }));
  }
  /* what to draw for a photo item: the picture, recoloured if it is a vector, or with its colour adjustments */
  function imgFor(it) {
    if (!it.asset) return null;
    if (isSvg(it.asset)) {
      if (hasVc(it)) { const v = vecImage(it.asset, it.vc); if (v) return v; }
      const im = imgs[it.asset]; return im && im.complete && im.naturalWidth ? im : null;
    }
    return filtered(it.asset, it.f);
  }
  const fadeOf = it => { const f = it.fade; return f && PP.SHAPES.includes(f.shape) ? { shape: f.shape, amt: clamp(f.amt || 0, 0, 0.3), sides: typeof f.sides === 'string' ? f.sides : 'tblr' } : null; };

  /* the picture itself inside its frame (origin at the item's centre) */
  function paintPhoto(c, it, w, h, src, forExport) {
    const x0 = -w / 2, y0 = -h / 2, r = (it.radius || 0) * Math.min(w, h);
    if (src) {
      const iw = src.naturalWidth || src.width, ih = src.naturalHeight || src.height, z = it.zoom || 1;
      let dw, dh;
      if (it.fit === 'stretch') { dw = w * z; dh = h * z; }
      else { const sc = (it.fit === 'contain' ? Math.min(w / iw, h / ih) : Math.max(w / iw, h / ih)) * z; dw = iw * sc; dh = ih * sc; }
      const dx = -dw / 2 + (it.ox || 0) * Math.max(0, (dw - w) / 2);
      const dy = -dh / 2 + (it.oy || 0) * Math.max(0, (dh - h) / 2);
      c.save();
      c.imageSmoothingEnabled = !it.pixel; c.imageSmoothingQuality = 'high';
      if (it.flip || it.flipV) c.scale(it.flip ? -1 : 1, it.flipV ? -1 : 1);
      c.drawImage(src, dx, dy, dw, dh);
      c.restore();
    } else if (!forExport) {
      c.fillStyle = 'rgba(184,137,46,.12)'; c.fillRect(x0, y0, w, h);
      c.strokeStyle = 'rgba(90,42,78,.45)'; c.setLineDash([Math.min(w, h) * 0.04, Math.min(w, h) * 0.03]);
      c.lineWidth = Math.max(2, Math.min(w, h) * 0.008); rr(c, x0 + c.lineWidth, y0 + c.lineWidth, w - c.lineWidth * 2, h - c.lineWidth * 2, r); c.stroke();
      c.setLineDash([]); c.fillStyle = 'rgba(90,42,78,.7)'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.font = '700 ' + Math.min(w, h) * 0.08 + 'px "PS Manjari", Manjari, sans-serif';
      c.fillText('ചിത്രം ചേർക്കുക', 0, -Math.min(w, h) * 0.04);
      c.font = Math.min(w, h) * 0.055 + 'px "Space Grotesk", sans-serif';
      c.fillText('Double-tap to add a photo', 0, Math.min(w, h) * 0.07);
    }
  }

  let offCv = null;
  /* a photo whose edges fade into whatever is behind it */
  function drawFaded(c, it, w, h, src, fd, forExport) {
    let ow = Math.max(2, Math.ceil(w * curScale)), oh = Math.max(2, Math.ceil(h * curScale));
    const cap = Math.min(1, Math.sqrt(MAX_AREA / 3 / (ow * oh)));
    ow = Math.max(2, Math.floor(ow * cap)); oh = Math.max(2, Math.floor(oh * cap));
    if (!offCv) offCv = document.createElement('canvas');
    if (offCv.width !== ow || offCv.height !== oh) { offCv.width = ow; offCv.height = oh; }
    const g = offCv.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, ow, oh);
    g.save(); g.scale(ow / w, oh / h); g.translate(w / 2, h / 2);
    paintPhoto(g, it, w, h, src, forExport);
    g.restore();
    g.globalCompositeOperation = 'destination-in';
    g.drawImage(PP.fadeMask(w, h, fd, (it.radius || 0) * Math.min(w, h)), 0, 0, ow, oh);
    g.globalCompositeOperation = 'source-over';
    c.drawImage(offCv, -w / 2, -h / 2, w, h);
  }

  function drawImageItem(c, it, forExport) {
    const w = it.w, h = it.h, x0 = -w / 2, y0 = -h / 2;
    const r = (it.radius || 0) * Math.min(w, h);
    const fd = fadeOf(it), custom = fd && fd.shape !== 'frame', soft = fd && fd.amt > 0.004 && fd.sides.length > 0;
    const src = imgFor(it);
    if (soft && src) { drawFaded(c, it, w, h, src, fd, forExport); return; }
    c.save();
    if (custom) PP.shapePath(c, fd.shape, x0, y0, w, h, r); else rr(c, x0, y0, w, h, r);
    c.clip();
    paintPhoto(c, it, w, h, src, forExport);
    c.restore();
    if (it.bw > 0) {
      c.save(); c.strokeStyle = it.bc; c.lineWidth = it.bw; c.lineJoin = 'round';
      if (custom) PP.shapePath(c, fd.shape, x0 + it.bw / 2, y0 + it.bw / 2, w - it.bw, h - it.bw, r); else rr(c, x0 + it.bw / 2, y0 + it.bw / 2, w - it.bw, h - it.bw, Math.max(0, r - it.bw / 2));
      c.stroke(); c.restore();
    }
  }

  function diamond(c, x, y, s) { c.beginPath(); c.moveTo(x, y - s); c.lineTo(x + s, y); c.lineTo(x, y + s); c.lineTo(x - s, y); c.closePath(); c.fill(); }

  function drawShape(c, it) {
    const w = it.w, h = it.h, x0 = -w / 2, y0 = -h / 2, m = Math.min(w, h);
    const fill = it.fill, stroke = it.stroke, sw = it.sw || 0;
    const paint = () => { if (fill) { c.fillStyle = fill; c.fill(); } if (stroke && sw) { c.strokeStyle = stroke; c.lineWidth = sw; c.stroke(); } };
    c.lineJoin = 'round';
    switch (it.shape) {
      case 'rect': rr(c, x0, y0, w, h, (it.radius || 0) * m); paint(); break;
      case 'ellipse': c.beginPath(); c.ellipse(0, 0, w / 2, h / 2, 0, 0, Math.PI * 2); paint(); break;
      case 'triangle': c.beginPath(); c.moveTo(0, y0); c.lineTo(-x0, -y0); c.lineTo(x0, -y0); c.closePath(); paint(); break;
      case 'diamond': c.beginPath(); c.moveTo(0, y0); c.lineTo(-x0, 0); c.lineTo(0, -y0); c.lineTo(x0, 0); c.closePath(); paint(); break;
      case 'star': {
        c.beginPath();
        for (let i = 0; i < 10; i++) {
          const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.42 : 1;
          c.lineTo(Math.cos(a) * w / 2 * r, Math.sin(a) * h / 2 * r);
        }
        c.closePath(); paint(); break;
      }
      case 'heart': {
        c.beginPath(); c.moveTo(0, h * 0.35);
        c.bezierCurveTo(-w * 0.55, -h * 0.05, -w * 0.35, -h * 0.55, 0, -h * 0.22);
        c.bezierCurveTo(w * 0.35, -h * 0.55, w * 0.55, -h * 0.05, 0, h * 0.35);
        c.closePath(); paint(); break;
      }
      case 'line': c.beginPath(); c.moveTo(x0, 0); c.lineTo(-x0, 0); c.strokeStyle = fill; c.lineWidth = Math.max(1, h * 0.5); c.lineCap = 'round'; c.stroke(); break;
      case 'arrow': {
        const t = Math.max(2, h * 0.18);
        c.beginPath(); c.moveTo(x0, 0); c.lineTo(-x0 - h * 0.5, 0); c.strokeStyle = fill; c.lineWidth = t; c.lineCap = 'round'; c.stroke();
        c.beginPath(); c.moveTo(-x0, 0); c.lineTo(-x0 - h * 0.6, -h * 0.4); c.lineTo(-x0 - h * 0.6, h * 0.4); c.closePath(); c.fillStyle = fill; c.fill(); break;
      }
      case 'divider': {               // the site's ◆ rule: fading line, diamond in the middle
        const g = c.createLinearGradient(x0, 0, -x0, 0);
        g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.5, fill); g.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = g; c.fillRect(x0, -Math.max(1, h * 0.06), w, Math.max(2, h * 0.12));
        c.fillStyle = fill; diamond(c, 0, 0, h * 0.45); break;
      }
      case 'vrule': {
        const g = c.createLinearGradient(0, y0, 0, -y0);
        g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.5, fill); g.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = g; c.fillRect(-Math.max(1, w * 0.08), y0, Math.max(2, w * 0.16), h);
        c.fillStyle = fill; diamond(c, 0, 0, w * 0.45); break;
      }
      case 'dots': {
        const n = Math.max(3, Math.round(w / (h * 2.2))), r = h * 0.3;
        c.fillStyle = fill;
        for (let i = 0; i < n; i++) { c.beginPath(); c.arc(x0 + h / 2 + i * (w - h) / (n - 1), 0, r, 0, Math.PI * 2); c.fill(); }
        break;
      }
      case 'flower': {                // pookkalam-like rosette
        const R = m / 2, c2 = it.stroke || '#F2B705';
        const ring = (count, len, wid, col, rot) => {
          c.fillStyle = col;
          for (let i = 0; i < count; i++) {
            c.save(); c.rotate(rot + i * Math.PI * 2 / count);
            c.beginPath(); c.ellipse(0, -len / 2, wid / 2, len / 2, 0, 0, Math.PI * 2); c.fill(); c.restore();
          }
        };
        ring(16, R, R * 0.32, fill, 0);
        ring(12, R * 0.66, R * 0.26, c2, Math.PI / 12);
        ring(8, R * 0.38, R * 0.2, '#FFF8E6', 0);
        c.fillStyle = fill; c.beginPath(); c.arc(0, 0, R * 0.14, 0, Math.PI * 2); c.fill();
        break;
      }
      case 'frame': { const t = sw || 3; c.strokeStyle = fill; c.lineWidth = t; c.strokeRect(x0 + t / 2, y0 + t / 2, w - t, h - t); break; }
      case 'frame2': {
        const t = sw || 3, gap = m * 0.018;
        c.strokeStyle = fill; c.lineWidth = t; c.strokeRect(x0 + t / 2, y0 + t / 2, w - t, h - t);
        c.lineWidth = t / 2; c.strokeRect(x0 + gap, y0 + gap, w - gap * 2, h - gap * 2); break;
      }
      case 'kasavu': {                // Kerala sari border: thin line, gold band, thin line
        const b = m * 0.022, t = Math.max(1.5, b * 0.12);
        c.fillStyle = fill;
        c.fillRect(x0, y0, w, t); c.fillRect(x0, -y0 - t, w, t); c.fillRect(x0, y0, t, h); c.fillRect(-x0 - t, y0, t, h);
        const o = t * 3;
        c.fillRect(x0 + o, y0 + o, w - o * 2, b); c.fillRect(x0 + o, -y0 - o - b, w - o * 2, b);
        c.fillRect(x0 + o, y0 + o, b, h - o * 2); c.fillRect(-x0 - o - b, y0 + o, b, h - o * 2);
        const o2 = o + b + t * 2;
        c.fillRect(x0 + o2, y0 + o2, w - o2 * 2, t); c.fillRect(x0 + o2, -y0 - o2 - t, w - o2 * 2, t);
        c.fillRect(x0 + o2, y0 + o2, t, h - o2 * 2); c.fillRect(-x0 - o2 - t, y0 + o2, t, h - o2 * 2);
        break;
      }
      case 'corners': {
        const L = m * 0.12, t = Math.max(2, m * 0.004);
        c.strokeStyle = fill; c.fillStyle = fill; c.lineWidth = t; c.lineCap = 'round';
        [[x0, y0, 1, 1], [-x0, y0, -1, 1], [x0, -y0, 1, -1], [-x0, -y0, -1, -1]].forEach(([x, y, sx, sy]) => {
          c.beginPath(); c.moveTo(x + sx * L, y); c.lineTo(x, y); c.lineTo(x, y + sy * L); c.stroke();
          c.beginPath(); c.arc(x + sx * L * 0.35, y + sy * L * 0.35, L * 0.2, 0, Math.PI * 2); c.stroke();
          diamond(c, x + sx * L * 0.35, y + sy * L * 0.35, L * 0.07);
        });
        break;
      }
    }
  }

  function drawItem(c, it, opt) {
    if (it.hidden) return;
    c.save();
    c.translate(it.x + it.w / 2, it.y + it.h / 2);
    c.rotate((it.rot || 0) * Math.PI / 180);
    c.globalAlpha = it.opacity == null ? 1 : it.opacity;
    if (it.type === 'text') drawText(c, it, opt.skip === it.id);
    else if (it.type === 'image') drawImageItem(c, it, opt.exporting);
    else drawShape(c, it);
    c.restore();
  }

  function drawBg(c, d) {
    const b = d.bg || {};
    c.fillStyle = b.color || '#FBF6EC'; c.fillRect(0, 0, d.w, d.h);
    if (b.type === 'gradient') {
      const a = (b.angle || 0) * Math.PI / 180, cx = d.w / 2, cy = d.h / 2;
      const len = Math.abs(d.w * Math.sin(a)) + Math.abs(d.h * Math.cos(a));
      const dx = Math.sin(a) * len / 2, dy = -Math.cos(a) * len / 2;
      const g = c.createLinearGradient(cx - dx, cy - dy, cx + dx, cy + dy);
      g.addColorStop(0, b.color); g.addColorStop(1, b.c2 || '#EFE2BF');
      c.fillStyle = g; c.fillRect(0, 0, d.w, d.h);
    } else if (b.type === 'image' && b.asset) {
      const src = filtered(b.asset, b.f);
      if (src) {
        const iw = src.naturalWidth || src.width, ih = src.naturalHeight || src.height, sc = Math.max(d.w / iw, d.h / ih);
        c.drawImage(src, (d.w - iw * sc) / 2, (d.h - ih * sc) / 2, iw * sc, ih * sc);
      }
      if (b.tint && b.tintA) { c.globalAlpha = b.tintA; c.fillStyle = b.tint; c.fillRect(0, 0, d.w, d.h); c.globalAlpha = 1; }
    }
  }

  function renderDoc(c, d, s, opt) {
    curScale = s;
    c.save(); c.setTransform(s, 0, 0, s, 0, 0);
    drawBg(c, d);
    d.items.forEach(it => drawItem(c, it, opt || {}));
    c.restore();
  }

  let raf = 0;
  function schedule() { if (!raf) raf = requestAnimationFrame(() => { raf = 0; render(); }); }
  function render() {
    if (!doc) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    let s = zoom * dpr;
    const maxS = Math.sqrt(MAX_AREA / 2 / (doc.w * doc.h));
    s = Math.min(s, maxS);
    const W = Math.round(doc.w * s), H = Math.round(doc.h * s);
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    cv.style.width = doc.w * zoom + 'px'; cv.style.height = doc.h * zoom + 'px';
    stage.style.width = doc.w * zoom + 'px'; stage.style.height = doc.h * zoom + 'px';
    ctx.clearRect(0, 0, W, H);
    renderDoc(ctx, doc, s, { skip: editingId });
    drawSelection();
    if (editingId) sizeEditor();
  }

  /* ---------------- selection box ---------------- */
  const selBox = el('div', { class: 'ps-sel', hidden: true });
  ['tl', 'tr', 'bl', 'br', 'ml', 'mr', 'mt', 'mb', 'rot'].forEach(h => selBox.appendChild(el('span', { class: 'ps-h ps-h-' + h, 'data-h': h })));
  const guideX = el('div', { class: 'ps-guide ps-guide-v', hidden: true }), guideY = el('div', { class: 'ps-guide ps-guide-h', hidden: true });
  const tip = el('div', { class: 'ps-tip', hidden: true });
  over.append(selBox, guideX, guideY, tip);

  function drawSelection() {
    const it = sel();
    if (!it || it.hidden) { selBox.hidden = true; return; }
    selBox.hidden = false;
    selBox.classList.toggle('is-text', it.type === 'text');
    selBox.classList.toggle('is-locked', !!it.locked);
    selBox.classList.toggle('is-crop', cropId === it.id);
    Object.assign(selBox.style, {
      left: it.x * zoom + 'px', top: it.y * zoom + 'px', width: it.w * zoom + 'px', height: it.h * zoom + 'px',
      transform: 'rotate(' + (it.rot || 0) + 'deg)'
    });
  }

  /* ---------------- history & saving ---------------- */
  const snap = () => JSON.stringify({ name: doc.name, w: doc.w, h: doc.h, phys: doc.phys, bg: doc.bg, items: doc.items });
  function commit() {
    if (!doc) return;
    const s = snap();
    if (hist[histI] === s) return;
    hist = hist.slice(0, histI + 1); hist.push(s);
    if (hist.length > 80) hist.shift();
    histI = hist.length - 1;
    updUndo(); saveSoon();
  }
  function restore(s) {
    const o = JSON.parse(s);
    Object.assign(doc, o);
    if (!doc.items.find(i => i.id === selId)) selId = null;
    $('#psName').value = doc.name;
    fitIfNeeded(); refreshAll(); saveSoon();
  }
  function undo() { if (histI > 0) { histI--; restore(hist[histI]); updUndo(); } }
  function redo() { if (histI < hist.length - 1) { histI++; restore(hist[histI]); updUndo(); } }
  function updUndo() { $('#psUndo').disabled = histI <= 0; $('#psRedo').disabled = histI >= hist.length - 1; }

  /* IndexedDB */
  let dbp = null;
  function db() {
    if (dbp) return dbp;
    dbp = new Promise((res, rej) => {
      const r = indexedDB.open('poster-studio', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('designs', { keyPath: 'id' });
      r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
    });
    return dbp;
  }
  const tx = (mode, fn) => db().then(d => new Promise((res, rej) => {
    const t = d.transaction('designs', mode), st = t.objectStore('designs');
    const out = fn(st); t.oncomplete = () => res(out && out.result !== undefined ? out.result : out); t.onerror = () => rej(t.error);
  }));
  const dbAll = () => db().then(d => new Promise(res => {
    const r = d.transaction('designs').objectStore('designs').getAll(); r.onsuccess = () => res(r.result || []); r.onerror = () => res([]);
  }));
  const dbGet = id => db().then(d => new Promise(res => {
    const r = d.transaction('designs').objectStore('designs').get(id); r.onsuccess = () => res(r.result); r.onerror = () => res(null);
  }));
  const dbPut = rec => tx('readwrite', st => st.put(rec));
  const dbDel = id => tx('readwrite', st => st.delete(id));

  function usedAssets(d) {
    const a = new Set();
    d.items.forEach(i => { if (i.type === 'image') { if (i.asset) a.add(i.asset); if (i.orig) a.add(i.orig); if (i.rasterOf) a.add(i.rasterOf); } });
    if (d.bg && d.bg.asset) a.add(d.bg.asset);
    return a;
  }
  function packAssets(d) {
    const out = {};
    usedAssets(d).forEach(k => { if (d.assets[k]) out[k] = d.assets[k]; });
    return out;
  }
  function thumb(d, size) {
    const c = document.createElement('canvas'), s = (size || 360) / Math.max(d.w, d.h);
    c.width = Math.max(1, Math.round(d.w * s)); c.height = Math.max(1, Math.round(d.h * s));
    renderDoc(c.getContext('2d'), d, s, { exporting: true });
    return c.toDataURL('image/jpeg', 0.8);
  }
  let saveT = 0;
  function saveSoon() { clearTimeout(saveT); saveT = setTimeout(saveNow, 700); }
  function saveNow() {
    if (!doc) return Promise.resolve();
    clearTimeout(saveT);
    const rec = { id: doc.id, name: doc.name, w: doc.w, h: doc.h, tpl: !!doc.tpl, updated: Date.now(),
      doc: JSON.parse(snap()), assets: packAssets(doc), thumb: thumb(doc) };
    try { localStorage.setItem('ps-last', doc.id); } catch (e) {}
    setStatus('Saved in this browser');
    return dbPut(rec).catch(() => setStatus('Could not save — browser storage is full or blocked'));
  }
  let stT = 0;
  function setStatus(t) { const s = $('#psStatus'); if (!s) return; s.textContent = t; clearTimeout(stT); stT = setTimeout(() => s.textContent = '', 2500); }

  /* ---------------- opening designs ---------------- */
  function loadAssetImgs(assets) {
    return Promise.all(Object.keys(assets || {}).map(k => new Promise(res => {
      if (imgs[k]) return res();
      const im = new Image(); im.onload = () => res(); im.onerror = () => res(); im.src = assets[k]; imgs[k] = im;
    })));
  }
  function fontsOf(d) { return [...new Set(d.items.filter(i => i.type === 'text').map(i => i.font))]; }

  function openDoc(o, isNew) {
    doc = { id: o.id || uid(), name: o.name || 'Untitled poster', w: o.w, h: o.h, phys: o.phys || null,
      bg: o.bg || { type: 'solid', color: '#FBF6EC' }, items: o.items || [], assets: o.assets || {}, tpl: !!o.tpl };
    selId = null; editingId = null; cropId = null; hist = []; histI = -1;
    $('#psName').value = doc.name;
    fitMode = true; fitIfNeeded();
    loadAssetImgs(doc.assets).then(schedule);
    Promise.all(fontsOf(doc).map(PosterFonts.load)).then(schedule);
    commit();
    if (isNew) saveNow();
    refreshAll();
  }

  function fromTemplate(t) {
    const o = t.make();
    o.id = uid(); o.assets = {};
    return o;
  }

  function blankDoc(w, h, phys, name) {
    return { id: uid(), name: name || 'Untitled poster', w, h, phys, bg: { type: 'solid', color: '#FBF6EC' }, items: [], assets: {} };
  }

  /* ---------------- view / zoom ---------------- */
  function fitZoom() {
    const r = wrap.getBoundingClientRect();
    const pad = window.innerWidth < 700 ? 24 : 56;
    return Math.max(0.02, Math.min((r.width - pad) / doc.w, (r.height - pad) / doc.h));
  }
  function fitIfNeeded() { if (fitMode && doc) zoom = fitZoom(); updZoom(); }
  function setZoom(z, keepFit) {
    zoom = clamp(z, 0.03, 4); if (!keepFit) fitMode = false; updZoom(); schedule();
  }
  function updZoom() { const z = $('#psZoomV'); if (z) z.textContent = Math.round(zoom * 100) + '%'; }
  window.addEventListener('resize', () => { if (fitMode) { fitIfNeeded(); schedule(); } layoutMode(); });

  /* ---------------- adding things ---------------- */
  function centreBox(w, h) { return { x: (doc.w - w) / 2, y: (doc.h - h) / 2 }; }
  function addItem(it, noSelect) {
    if (!it.id) it.id = uid();
    if (it.type === 'shape' && /frame|kasavu|corners/.test(it.shape)) doc.items.unshift(it);   // frames sit behind everything
    else doc.items.push(it);
    if (!noSelect) select(it.id);
    commit(); schedule();
    return it;
  }
  function textItem(text, size, font, o) {
    const w = Math.min(doc.w * 0.8, Math.max(size * 6, doc.w * 0.5));
    const p = centreBox(w, size * 1.4);
    const it = Object.assign({ id: uid(), type: 'text', text, x: p.x, y: p.y, w, h: size * 1.4, size, font,
      weight: 400, italic: false, color: '#5A2A4E', align: 'center', lh: 1.35, ls: 0, upper: false,
      stroke: '', sw: 0, shadow: null, bgc: '', bgp: 0.35, bgr: 0.2, rot: 0, opacity: 1 }, o || {});
    PosterFonts.load(it.font).then(schedule);
    return it;
  }
  const base = () => Math.min(doc.w, doc.h);

  function addShape(shape, o) {
    const b = base();
    const dims = {
      line: [b * 0.5, b * 0.012], arrow: [b * 0.4, b * 0.08], divider: [b * 0.4, b * 0.025], dots: [b * 0.3, b * 0.03],
      vrule: [b * 0.025, b * 0.6], frame: [doc.w - b * 0.08, doc.h - b * 0.08], frame2: [doc.w - b * 0.08, doc.h - b * 0.08],
      kasavu: [doc.w - b * 0.06, doc.h - b * 0.06], corners: [doc.w - b * 0.12, doc.h - b * 0.12], flower: [b * 0.3, b * 0.3]
    }[shape] || [b * 0.3, b * 0.3];
    const p = centreBox(dims[0], dims[1]);
    return addItem(Object.assign({ id: uid(), type: 'shape', shape, x: p.x, y: p.y, w: dims[0], h: dims[1],
      fill: shape === 'rect' || shape === 'ellipse' ? '#EFE2BF' : '#B8892E', stroke: shape === 'flower' ? '#F2B705' : '',
      sw: /frame/.test(shape) ? Math.max(2, b * 0.003) : 0, radius: 0, rot: 0, opacity: 1 }, o || {}));
  }

  const isSvgFile = f => f.type === 'image/svg+xml' || /\.svg$/i.test(f.name || '');
  function readSvgFile(file) {
    return new Promise((res, rej) => {
      const fr = new FileReader();
      fr.onload = () => { try { res(PP.svgUrl(PP.svgPrepare(String(fr.result)))); } catch (e) { rej(e); } };
      fr.onerror = () => rej(fr.error);
      fr.readAsText(file);
    });
  }
  function readImageFile(file, maxSide) {
    if (isSvgFile(file)) return readSvgFile(file);
    return new Promise((res, rej) => {
      const fr = new FileReader();
      fr.onload = () => {
        const im = new Image();
        im.onload = () => {
          const m = Math.min(1, (maxSide || 2600) / Math.max(im.naturalWidth, im.naturalHeight));
          const keepPng = /png|webp|gif|svg/.test(file.type);
          if (m === 1 && file.size < 2.5e6) return res(fr.result);
          const c = document.createElement('canvas');
          c.width = Math.round(im.naturalWidth * m); c.height = Math.round(im.naturalHeight * m);
          c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
          res(c.toDataURL(keepPng ? 'image/png' : 'image/jpeg', 0.9));
        };
        im.onerror = () => rej(new Error('That file is not an image this browser can open.'));
        im.src = fr.result;
      };
      fr.onerror = () => rej(fr.error);
      fr.readAsDataURL(file);
    });
  }
  function addAsset(dataUrl) {
    const k = 'a' + uid();
    doc.assets[k] = dataUrl;
    return new Promise(res => { const im = new Image(); im.onload = () => res(k); im.onerror = () => res(k); im.src = dataUrl; imgs[k] = im; });
  }
  function addImages(files) {
    [...files].filter(f => /^image\//.test(f.type) || isSvgFile(f)).forEach(f => {
      readImageFile(f).then(addAsset).then(k => {
        const im = imgs[k], b = base() * 0.6;
        const r = im.naturalWidth / im.naturalHeight || 1;
        const w = r >= 1 ? b : b * r, h = r >= 1 ? b / r : b;
        const p = centreBox(w, h);
        addItem({ id: uid(), type: 'image', asset: k, x: p.x, y: p.y, w, h, zoom: 1, ox: 0, oy: 0, radius: 0, bw: 0, bc: '#B8892E',
          f: { b: 0, c: 0, s: 0, w: 0, g: 0 }, flip: false, rot: 0, opacity: 1, fit: isSvg(k) ? 'contain' : 'cover' });
        if (panelName === 'photos') showPanel('photos');
      }).catch(e => alert(e.message));
    });
  }
  function replaceImage(it, file) {
    readImageFile(file).then(addAsset).then(k => { it.asset = k; it.zoom = 1; it.ox = 0; it.oy = 0; delete it.orig; delete it.cutPrev; delete it.vc; if (isSvg(k)) it.fit = 'contain'; commit(); schedule(); refreshProps(); });
  }

  /* ---------------- selection & editing ---------------- */
  function select(id) {
    if (editingId && editingId !== id) stopEdit();
    if (cropId && cropId !== id) cropId = null;
    selId = id;
    refreshProps(); schedule();
    if (panelName === 'layers') showPanel('layers');
  }

  const editor = el('textarea', { class: 'ps-edit', spellcheck: 'false', 'aria-label': 'Edit text', rows: 1 });
  over.appendChild(editor);
  editor.hidden = true;
  editor.addEventListener('input', () => {
    const it = doc.items.find(i => i.id === editingId); if (!it) return;
    it.text = editor.value; schedule();
    const ta = $('#ppText'); if (ta && ta !== document.activeElement) ta.value = it.text;
  });
  editor.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); stopEdit(); } e.stopPropagation(); });
  editor.addEventListener('blur', () => setTimeout(() => { if (document.activeElement !== editor) stopEdit(); }, 0));

  function startEdit(it) {
    if (!it || it.type !== 'text' || it.locked) return;
    editingId = it.id; editor.hidden = false; editor.value = it.text;
    PosterFonts.load(it.font);
    sizeEditor(); schedule();
    const f = () => { editor.focus({ preventScroll: true }); try { editor.setSelectionRange(editor.value.length, editor.value.length); } catch (e) {} };
    f(); setTimeout(f, 0);
  }
  function sizeEditor() {
    const it = doc.items.find(i => i.id === editingId); if (!it) return;
    const pad = it.bgc ? it.size * (it.bgp || 0.35) : 0;
    Object.assign(editor.style, {
      left: it.x * zoom + 'px', top: it.y * zoom + 'px', width: it.w * zoom + 'px', height: Math.max(it.h, it.size * it.lh) * zoom + 'px',
      transform: 'rotate(' + (it.rot || 0) + 'deg)', font: fontStr(Object.assign({}, it, { size: it.size * zoom })),
      lineHeight: it.lh, letterSpacing: (it.ls || 0) + 'em', textAlign: it.align, color: it.color,
      padding: pad * zoom + 'px', textTransform: it.upper ? 'uppercase' : 'none', caretColor: it.color
    });
  }
  function stopEdit() {
    if (!editingId) return;
    const it = doc.items.find(i => i.id === editingId);
    editingId = null; editor.hidden = true; editor.blur();
    if (it && !it.text.trim()) doc.items = doc.items.filter(i => i !== it), selId = null;
    commit(); schedule(); refreshProps();
  }

  /* ---------------- pointer interaction ---------------- */
  const pts = new Map();
  let drag = null, lastTap = { t: 0, id: null }, pinch = null;

  const toDoc = e => { const r = over.getBoundingClientRect(); return { x: (e.clientX - r.left) / zoom, y: (e.clientY - r.top) / zoom }; };
  function local(it, p) {
    const cx = it.x + it.w / 2, cy = it.y + it.h / 2, a = -(it.rot || 0) * Math.PI / 180;
    const dx = p.x - cx, dy = p.y - cy;
    return { x: dx * Math.cos(a) - dy * Math.sin(a), y: dx * Math.sin(a) + dy * Math.cos(a) };
  }
  function hit(p) {
    const tol = 8 / zoom;
    for (let i = doc.items.length - 1; i >= 0; i--) {
      const it = doc.items[i]; if (it.hidden) continue;
      const l = local(it, p), t = it.type === 'shape' && /line|divider|dots|arrow|vrule/.test(it.shape) ? tol * 2 : tol;
      if (/frame|kasavu|corners/.test(it.shape || '')) {   // frames: only their edges catch taps
        const ex = it.w / 2 - Math.abs(l.x), ey = it.h / 2 - Math.abs(l.y);
        if (ex > -t && ey > -t && (ex < base() * 0.05 || ey < base() * 0.05)) return it;
        continue;
      }
      if (Math.abs(l.x) <= it.w / 2 + t && Math.abs(l.y) <= it.h / 2 + t) return it;
    }
    return null;
  }

  over.addEventListener('pointerdown', e => {
    if (e.target === editor) return;
    if (e.button && e.button !== 0) return;
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    over.setPointerCapture(e.pointerId);
    if (pts.size === 2) {                     // two fingers: zoom the view
      const [a, b] = [...pts.values()];
      if (drag && drag.moved) Object.assign(drag.it, drag.start);
      drag = null;
      pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), z: zoom, sx: wrap.scrollLeft, sy: wrap.scrollTop, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 };
      return;
    }
    const p = toDoc(e);
    const h = e.target.dataset && e.target.dataset.h;
    const cur = sel();
    if (h && cur && !cur.locked) {
      drag = { mode: h, it: cur, p0: p, start: JSON.parse(JSON.stringify(cur)), moved: false };
      e.preventDefault(); return;
    }
    if (editingId) stopEdit();
    let it = hit(p);
    if (cur && cropId === cur.id && Math.abs(local(cur, p).x) <= cur.w / 2 && Math.abs(local(cur, p).y) <= cur.h / 2) it = cur;
    if (!it) { if (cropId) cropId = null; select(null); return; }
    if (selId !== it.id) select(it.id);
    drag = { mode: it.locked ? 'none' : cropId === it.id ? 'pan' : 'move', it, p0: p, start: JSON.parse(JSON.stringify(it)), moved: false, touch: e.pointerType !== 'mouse' };
    e.preventDefault();
  });
  function openItem(it) {
    if (it.type === 'text') startEdit(it);
    else if (it.type === 'image') { if (!it.asset) pickFile('#psFileReplace'); else toggleCrop(it); }
  }

  over.addEventListener('pointermove', e => {
    if (!pts.has(e.pointerId)) return;
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch && pts.size >= 2) {
      const [a, b] = [...pts.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      setZoom(pinch.z * d / pinch.d);
      return;
    }
    if (!drag) return;
    const p = toDoc(e), it = drag.it, s = drag.start;
    const dx = p.x - drag.p0.x, dy = p.y - drag.p0.y;
    if (!drag.moved && Math.hypot(dx, dy) * zoom < 4) return;
    if (drag.mode === 'none') return;
    drag.moved = true;
    const m = drag.mode;
    if (m === 'move') {
      let nx = s.x + dx, ny = s.y + dy;
      const sn = snapMove(it, nx, ny); nx = sn.x; ny = sn.y;
      it.x = nx; it.y = ny;
    } else if (m === 'pan') {
      const im = it.asset && imgs[it.asset];
      if (im) {
        const sc = (it.fit === 'contain' ? Math.min(it.w / im.naturalWidth, it.h / im.naturalHeight) : Math.max(it.w / im.naturalWidth, it.h / im.naturalHeight)) * (it.zoom || 1);
        const ex = Math.max(1, (im.naturalWidth * sc - it.w) / 2), ey = Math.max(1, (im.naturalHeight * sc - it.h) / 2);
        const l0 = local(Object.assign({}, it, { x: s.x, y: s.y }), drag.p0), l1 = local(Object.assign({}, it, { x: s.x, y: s.y }), p);
        it.ox = clamp(s.ox + (l1.x - l0.x) / ex * (it.flip ? -1 : 1), -1, 1);
        it.oy = clamp(s.oy + (l1.y - l0.y) / ey * (it.flipV ? -1 : 1), -1, 1);
      }
    } else if (m === 'rot') {
      const cx = s.x + s.w / 2, cy = s.y + s.h / 2;
      let a = Math.atan2(p.y - cy, p.x - cx) * 180 / Math.PI + 90;
      a = ((a % 360) + 360) % 360;
      for (const t of [0, 45, 90, 135, 180, 225, 270, 315, 360]) if (Math.abs(a - t) < 4) a = t % 360;
      it.rot = Math.round(a);
      showTip(Math.round(it.rot) + '°', e);
    } else resizeTo(it, s, m, p);
    schedule();
  });

  function endPointer(e) {
    pts.delete(e.pointerId);
    if (pts.size < 2) pinch = null;
    if (drag && pts.size === 0) {
      if (drag.moved) { commit(); refreshPropsValues(); lastTap = { t: 0, id: null }; }
      else if (drag.touch && e.type === 'pointerup') {          // double-tap on a phone
        const now = Date.now();
        if (lastTap.id === drag.it.id && now - lastTap.t < 400) { lastTap = { t: 0, id: null }; openItem(drag.it); }
        else lastTap = { t: now, id: drag.it.id };
      }
      drag = null; guideX.hidden = guideY.hidden = true; tip.hidden = true;
    }
  }
  over.addEventListener('mousedown', e => { if (e.target !== editor) e.preventDefault(); });   // keep focus in the text box
  over.addEventListener('pointerup', endPointer);
  over.addEventListener('pointercancel', endPointer);
  over.addEventListener('dblclick', e => { if (e.target === editor) return; const it = hit(toDoc(e)); if (it && editingId !== it.id) { select(it.id); openItem(it); } });

  wrap.addEventListener('pointerdown', e => { if (e.target === wrap || e.target.classList.contains('ps-pad')) { if (editingId) stopEdit(); cropId = null; select(null); } });
  wrap.addEventListener('wheel', e => {
    if (e.ctrlKey || e.metaKey) { e.preventDefault(); setZoom(zoom * (e.deltaY < 0 ? 1.08 : 1 / 1.08)); }
  }, { passive: false });

  function showTip(t, e) {
    const r = over.getBoundingClientRect();
    tip.hidden = false; tip.textContent = t;
    tip.style.left = (e.clientX - r.left + 14) + 'px'; tip.style.top = (e.clientY - r.top - 30) + 'px';
  }

  function snapMove(it, nx, ny) {
    const th = 7 / zoom;
    guideX.hidden = guideY.hidden = true;
    if (it.rot % 360) return { x: nx, y: ny };
    const xs = [0, doc.w / 2, doc.w], ys = [0, doc.h / 2, doc.h];
    doc.items.forEach(o => {
      if (o === it || o.hidden || (o.rot || 0) % 360 || /frame|kasavu|corners/.test(o.shape || '')) return;
      xs.push(o.x, o.x + o.w / 2, o.x + o.w); ys.push(o.y, o.y + o.h / 2, o.y + o.h);
    });
    let best = null;
    [0, it.w / 2, it.w].forEach(off => xs.forEach(g => { const d = Math.abs(nx + off - g); if (d < th && (!best || d < best.d)) best = { d, v: g - off, g }; }));
    if (best) { nx = best.v; guideX.hidden = false; guideX.style.left = best.g * zoom + 'px'; }
    best = null;
    [0, it.h / 2, it.h].forEach(off => ys.forEach(g => { const d = Math.abs(ny + off - g); if (d < th && (!best || d < best.d)) best = { d, v: g - off, g }; }));
    if (best) { ny = best.v; guideY.hidden = false; guideY.style.top = best.g * zoom + 'px'; }
    return { x: nx, y: ny };
  }

  function resizeTo(it, s, m, p) {
    const a = (s.rot || 0) * Math.PI / 180, cos = Math.cos(a), sin = Math.sin(a);
    const cx = s.x + s.w / 2, cy = s.y + s.h / 2;
    const sx = m.includes('l') && m !== 'mt' && m !== 'mb' ? -1 : (m.includes('r') && m !== 'mt' && m !== 'mb' ? 1 : 0);
    const sy = m[0] === 't' || m === 'mt' ? -1 : (m[0] === 'b' || m === 'mb' ? 1 : 0);
    const fx = m === 'ml' ? -1 : m === 'mr' ? 1 : (m === 'mt' || m === 'mb' ? 0 : sx);
    const fy = m === 'mt' ? -1 : m === 'mb' ? 1 : (m === 'ml' || m === 'mr' ? 0 : sy);
    // anchor = opposite point in local coords, then world
    const ax = -fx * s.w / 2, ay = -fy * s.h / 2;
    const AX = cx + ax * cos - ay * sin, AY = cy + ax * sin + ay * cos;
    const vx = p.x - AX, vy = p.y - AY;
    const lx = vx * cos + vy * sin, ly = -vx * sin + vy * cos;
    const minS = 12 / zoom;
    let nw = s.w, nh = s.h;
    if (fx && fy && it.free) { nw = Math.max(minS, lx * fx); nh = Math.max(minS, ly * fy); }   // corner, stretch freely
    else if (fx && fy) {                       // corner: keep proportions
      const f = Math.max(0.05, (lx * fx * s.w + ly * fy * s.h) / (s.w * s.w + s.h * s.h));
      nw = Math.max(minS, s.w * f); nh = Math.max(minS, s.h * f);
      if (it.type === 'text') { it.size = Math.max(4, Math.round(s.size * nw / s.w * 10) / 10); if (s.sw) it.sw = s.sw * nw / s.w; }
    } else if (fx) nw = Math.max(minS, lx * fx);
    else if (fy) nh = Math.max(minS, ly * fy);
    if (it.type === 'text' && !fy) nh = s.h * (fx && fy ? nw / s.w : 1);
    const ncx = AX + (fx * nw / 2) * cos - (fy * nh / 2) * sin;
    const ncy = AY + (fx * nw / 2) * sin + (fy * nh / 2) * cos;
    it.w = nw; it.h = nh; it.x = ncx - nw / 2; it.y = ncy - nh / 2;
    if (it.type === 'text' && !(fx && fy) && !(s.rot % 360)) it.y = s.y;
  }

  function toggleCrop(it) {
    cropId = cropId === it.id ? null : it.id;
    setStatus(cropId ? 'Drag to move the photo inside its frame. Tap outside when done.' : '');
    schedule(); refreshProps();
  }

  /* ---------------- keyboard ---------------- */
  let clip = null;
  document.addEventListener('keydown', e => {
    if (!root.contains(document.activeElement) && document.activeElement !== document.body) return;
    const tag = (document.activeElement && document.activeElement.tagName) || '';
    if (/INPUT|TEXTAREA|SELECT/.test(tag)) return;
    if ($('dialog[open]')) return;
    const mod = e.ctrlKey || e.metaKey, it = sel();
    if (mod && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo(); return; }
    if (mod && e.key.toLowerCase() === 'y') { e.preventDefault(); redo(); return; }
    if (!root.matches(':hover') && !root.classList.contains('is-focus') && !root.contains(document.activeElement)) return;
    if (mod && e.key.toLowerCase() === 'c' && it) { clip = JSON.parse(JSON.stringify(it)); return; }
    if (mod && e.key.toLowerCase() === 'v' && clip) { e.preventDefault(); paste(); return; }
    if (mod && e.key.toLowerCase() === 'd' && it) { e.preventDefault(); duplicate(it); return; }
    if (!it) return;
    if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); removeItem(it); return; }
    if (e.key === 'Escape') { cropId = null; select(null); return; }
    if (e.key === 'Enter' && it.type === 'text') { e.preventDefault(); startEdit(it); return; }
    const step = e.shiftKey ? 10 : 1;
    const mv = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
    if (mv && !it.locked) { e.preventDefault(); it.x += mv[0]; it.y += mv[1]; schedule(); clearTimeout(it._kt); it._kt = setTimeout(commit, 400); }
  });
  function paste() {
    const c = JSON.parse(JSON.stringify(clip)); c.id = uid(); c.x += 20; c.y += 20;
    if (c.type === 'image' && c.asset && !doc.assets[c.asset] && clip._data) doc.assets[c.asset] = clip._data;
    addItem(c);
  }
  document.addEventListener('paste', e => {
    if (!root.contains(document.activeElement) && !root.matches(':hover')) return;
    if (/INPUT|TEXTAREA/.test((document.activeElement || {}).tagName || '')) return;
    const files = [...(e.clipboardData && e.clipboardData.files || [])];
    if (files.length) { e.preventDefault(); addImages(files); }
  });
  ['dragover', 'drop'].forEach(t => wrap.addEventListener(t, e => {
    e.preventDefault();
    if (t === 'drop' && e.dataTransfer.files.length) addImages(e.dataTransfer.files);
  }));

  /* ---------------- item actions ---------------- */
  function duplicate(it) {
    const c = JSON.parse(JSON.stringify(it)); c.id = uid(); c.x += base() * 0.03; c.y += base() * 0.03; c.locked = false;
    doc.items.splice(doc.items.indexOf(it) + 1, 0, c); select(c.id); commit(); schedule();
  }
  function removeItem(it) {
    doc.items = doc.items.filter(i => i !== it);
    if (selId === it.id) selId = null;
    if (editingId === it.id) { editingId = null; editor.hidden = true; }
    commit(); refreshProps(); schedule();
    if (panelName === 'layers') showPanel('layers');
  }
  function arrange(it, how) {
    const a = doc.items, i = a.indexOf(it);
    a.splice(i, 1);
    const j = how === 'front' ? a.length : how === 'back' ? 0 : how === 'up' ? Math.min(a.length, i + 1) : Math.max(0, i - 1);
    a.splice(j, 0, it); commit(); schedule();
    if (panelName === 'layers') showPanel('layers');
  }
  function alignPage(it, how) {
    if (how === 'l') it.x = 0; if (how === 'c') it.x = (doc.w - it.w) / 2; if (how === 'r') it.x = doc.w - it.w;
    if (how === 't') it.y = 0; if (how === 'm') it.y = (doc.h - it.h) / 2; if (how === 'b') it.y = doc.h - it.h;
    commit(); schedule();
  }

  /* ---------------- UI helpers ---------------- */
  const btn = (label, onclick, cls, title) => el('button', { type: 'button', class: 'ps-btn ' + (cls || ''), onclick, title: title || null, html: label });
  function row(label, ...kids) { return el('div', { class: 'ps-row' }, [label ? el('span', { class: 'ps-k', text: label }) : null, el('div', { class: 'ps-v' }, kids)]); }
  function slider(min, max, step, val, onIn, fmt) {
    const out = el('span', { class: 'ps-num', text: fmt ? fmt(val) : val });
    const r = el('input', { type: 'range', min, max, step, value: val });
    r.addEventListener('input', () => { const v = parseFloat(r.value); out.textContent = fmt ? fmt(v) : v; onIn(v); schedule(); });
    r.addEventListener('change', commit);
    return el('div', { class: 'ps-slider' }, [r, out]);
  }
  function seg(opts, val, on) {
    const box = el('div', { class: 'ps-seg', role: 'group' });
    opts.forEach(([v, label, title]) => {
      const b = btn(label, () => { on(v); [...box.children].forEach(c => c.classList.toggle('on', c === b)); commit(); schedule(); }, val === v ? 'on' : '', title);
      box.appendChild(b);
    });
    return box;
  }
  function toggle(label, val, on, title) {
    const b = btn(label, () => { val = !val; b.classList.toggle('on', val); on(val); commit(); schedule(); }, val ? 'on' : '', title);
    b.setAttribute('aria-pressed', val); return b;
  }
  function docColors() {
    const s = new Set();
    doc.items.forEach(i => { ['color', 'fill', 'stroke', 'bgc', 'bc'].forEach(k => { if (i[k] && /^#/.test(i[k])) s.add(i[k].toUpperCase()); }); });
    if (doc.bg.color) s.add(doc.bg.color.toUpperCase());
    return [...s].filter(c => !POSTER_COLORS.map(x => x.toUpperCase()).includes(c)).slice(0, 8);
  }
  function colorCtl(val, on, allowNone) {
    const box = el('div', { class: 'ps-colors' });
    const mark = v => [...box.querySelectorAll('.ps-sw')].forEach(s => s.classList.toggle('on', (s.dataset.c || '') === (v || '').toUpperCase()));
    const set = v => { on(v); mark(v); pick.value = v && /^#[0-9a-f]{6}$/i.test(v) ? v : '#000000'; schedule(); };
    if (allowNone) box.appendChild(el('button', { type: 'button', class: 'ps-sw ps-sw-none', 'data-c': '', title: 'None', 'aria-label': 'None', onclick: () => { set(''); commit(); } }));
    [...POSTER_COLORS, ...docColors()].forEach(c => box.appendChild(el('button', { type: 'button', class: 'ps-sw', 'data-c': c.toUpperCase(),
      style: 'background:' + c, title: c, 'aria-label': 'Colour ' + c, onclick: () => { set(c); commit(); } })));
    const pick = el('input', { type: 'color', class: 'ps-pick', value: val && /^#[0-9a-f]{6}$/i.test(val) ? val : '#5A2A4E', title: 'Any colour', 'aria-label': 'Pick any colour' });
    pick.addEventListener('input', () => { on(pick.value); mark(pick.value); schedule(); });
    pick.addEventListener('change', commit);
    box.appendChild(el('label', { class: 'ps-sw ps-sw-pick', title: 'Any colour' }, [pick]));
    mark(val);
    return box;
  }
  const section = (title, kids, open) => {
    const d = el('details', { class: 'ps-sec', open: open ? '' : null }, [el('summary', { text: title }), ...kids]);
    return d;
  };
  const ICON = {
    alL: '<svg viewBox="0 0 20 20"><path d="M3 2v16M6 6h10M6 14h6"/></svg>', alC: '<svg viewBox="0 0 20 20"><path d="M10 2v16M4 6h12M6 14h8"/></svg>',
    alR: '<svg viewBox="0 0 20 20"><path d="M17 2v16M4 6h10M8 14h6"/></svg>', alT: '<svg viewBox="0 0 20 20"><path d="M2 3h16M6 6v10M14 6v6"/></svg>',
    alM: '<svg viewBox="0 0 20 20"><path d="M2 10h16M6 4v12M14 6v8"/></svg>', alB: '<svg viewBox="0 0 20 20"><path d="M2 17h16M6 4v10M14 8v6"/></svg>',
    tL: '<svg viewBox="0 0 20 20"><path d="M3 5h14M3 10h9M3 15h12"/></svg>', tC: '<svg viewBox="0 0 20 20"><path d="M3 5h14M5.5 10h9M4 15h12"/></svg>',
    tR: '<svg viewBox="0 0 20 20"><path d="M3 5h14M8 10h9M5 15h12"/></svg>'
  };

  /* ---------------- properties panel ---------------- */
  function refreshPropsValues() { refreshProps(); }
  function refreshProps() {
    const it = sel();
    props.innerHTML = '';
    selbar.innerHTML = '';
    root.classList.toggle('has-sel', !!it);
    if (!it) { pageProps(); return; }
    const head = el('div', { class: 'ps-props-head' }, [
      el('b', { text: it.type === 'text' ? 'Text' : it.type === 'image' ? 'Photo' : 'Element' }),
      btn('Duplicate', () => duplicate(it), 'ps-mini'),
      btn('Delete', () => removeItem(it), 'ps-mini ps-danger'),
      btn('✕', () => { root.classList.remove('props-open'); }, 'ps-mini ps-close-sheet', 'Close')
    ]);
    props.appendChild(head);
    if (it.type === 'text') textProps(it);
    else if (it.type === 'image') imageProps(it);
    else shapeProps(it);
    commonProps(it);
    buildSelbar(it);
  }

  function pageProps() {
    props.appendChild(el('div', { class: 'ps-props-head' }, [el('b', { text: 'Page' }),
      btn('✕', () => root.classList.remove('props-open'), 'ps-mini ps-close-sheet', 'Close')]));
    props.appendChild(el('p', { class: 'ps-hint', text: 'Tap anything on the poster to change it. Double-tap text to type. Drag the corners to resize, the round handle to turn.' }));
    props.appendChild(row('Background', colorCtl(doc.bg.color, v => { doc.bg.color = v; if (doc.bg.type === 'image') doc.bg.type = 'solid'; })));
    props.appendChild(row('Size', el('span', { class: 'ps-sizetxt', text: sizeLabel() }), btn('Change', () => showPanel('size'), 'ps-mini')));
  }

  function fontButton(it) {
    const f = PosterFonts.get(it.font);
    const b = el('button', { type: 'button', class: 'ps-fontbtn', onclick: () => openFontPicker(it) }, [
      el('span', { class: 'ps-fontbtn-s', text: ML_RE.test(it.text) || f.lang === 'ml' ? 'അആ' : 'Aa', style: 'font-family:' + fontFamily(it) }),
      el('span', { text: f.label }), el('span', { class: 'ps-caret', text: '▾' })]);
    PosterFonts.load(it.font).then(() => { b.firstChild.style.fontFamily = fontFamily(it); });
    return b;
  }

  function textProps(it) {
    const ta = el('textarea', { id: 'ppText', class: 'ps-ta', rows: 3, 'aria-label': 'Text' });
    ta.value = it.text;
    ta.addEventListener('input', () => { it.text = ta.value; if (editingId === it.id) editor.value = it.text; schedule(); });
    ta.addEventListener('change', commit);
    props.appendChild(ta);
    props.appendChild(row('Font', fontButton(it)));
    props.appendChild(row('Size', slider(6, Math.round(base() * 0.4), 1, Math.round(it.size), v => { it.size = v; })));
    props.appendChild(row('Style',
      toggle('<b>B</b>', (it.weight || 400) >= 600, v => { it.weight = v ? 700 : 400; }, 'Bold'),
      toggle('<i>I</i>', !!it.italic, v => { it.italic = v; }, 'Italic'),
      toggle('AA', !!it.upper, v => { it.upper = v; }, 'Capitals (English)'),
      seg([['left', ICON.tL, 'Align left'], ['center', ICON.tC, 'Centre'], ['right', ICON.tR, 'Align right']], it.align, v => { it.align = v; })));
    props.appendChild(row('Colour', colorCtl(it.color, v => { it.color = v; })));
    props.appendChild(section('Spacing', [
      row('Line height', slider(0.8, 2.6, 0.05, it.lh, v => { it.lh = v; }, v => v.toFixed(2))),
      row('Letters', slider(-0.05, 0.6, 0.01, it.ls || 0, v => { it.ls = v; }, v => v.toFixed(2)))
    ]));
    props.appendChild(section('Outline', [
      row('Colour', colorCtl(it.stroke, v => { it.stroke = v; if (v && !it.sw) it.sw = Math.max(1, it.size * 0.04); refreshPropsSoon(); }, true)),
      row('Thickness', slider(0, Math.max(10, Math.round(it.size * 0.2)), 0.5, it.sw || 0, v => { it.sw = v; if (v && !it.stroke) it.stroke = '#FFFFFF'; }))
    ]));
    const sh = it.shadow || {};
    props.appendChild(section('Shadow', [
      row('Colour', colorCtl(sh.c, v => { it.shadow = Object.assign({ b: it.size * 0.15, x: 0, y: it.size * 0.04 }, it.shadow || {}, { c: v }); if (!v) it.shadow = null; }, true)),
      row('Softness', slider(0, 80, 1, sh.b || 0, v => { if (it.shadow) it.shadow.b = v; })),
      row('Distance', slider(0, 40, 1, sh.y || 0, v => { if (it.shadow) { it.shadow.y = v; it.shadow.x = v * 0.4; } }))
    ]));
    props.appendChild(section('Highlight box', [
      row('Colour', colorCtl(it.bgc, v => { it.bgc = v; }, true)),
      row('Padding', slider(0.1, 1.2, 0.05, it.bgp || 0.35, v => { it.bgp = v; }, v => v.toFixed(2))),
      row('Corners', slider(0, 0.5, 0.01, it.bgr || 0, v => { it.bgr = v; }, v => Math.round(v * 200) + '%'))
    ]));
  }
  let rpT = 0; const refreshPropsSoon = () => { clearTimeout(rpT); rpT = setTimeout(refreshProps, 50); };

  const SHAPE_NAMES = { frame: 'Frame', ellipse: 'Oval', diamond: 'Diamond', heart: 'Heart', star: 'Star', arch: 'Arch', hex: 'Hexagon', triangle: 'Triangle', blob: 'Blob' };
  const anCache = {};
  const colourInfo = k => anCache[k] || (anCache[k] = PP.svgColours(PP.svgText(imgs[k].src)));

  function miniColour(label, cur, onIn) {
    const inp = el('input', { type: 'color', class: 'ps-pick', value: cur, 'aria-label': label });
    const sw = el('label', { class: 'ps-sw ps-sw-mini', title: label, style: 'background:' + cur }, [inp]);
    inp.addEventListener('input', () => { sw.style.background = inp.value; onIn(inp.value); schedule(); });
    inp.addEventListener('change', commit);
    return { box: sw, set(v) { sw.style.background = v; inp.value = v; } };
  }

  /* colours of a vector picture: every line colour and fill colour it uses can be changed */
  function vectorProps(it) {
    const info = colourInfo(it.asset), vc = it.vc || (it.vc = {});
    const kids = [];
    const group = (title, kind, list, allLabel) => {
      if (!list.length) return;
      const minis = [];
      const cur = h => vc[kind + ':' + h] || h;
      kids.push(row(allLabel, colorCtl(cur(list[0]), v => { list.forEach((h, i) => { vc[kind + ':' + h] = v; minis[i].set(v); }); })));
      if (list.length > 1) {
        const box = el('div', { class: 'ps-minis' });
        list.forEach(h => { const m = miniColour(title + ' ' + h, cur(h), v => { vc[kind + ':' + h] = v; }); minis.push(m); box.appendChild(m.box); });
        kids.push(row('Each ' + title.toLowerCase(), box));
      } else {
        const m = miniColour(title, cur(list[0]), v => { vc[kind + ':' + list[0]] = v; }); minis.push(m);
      }
    };
    group('Line', 's', info.strokes, 'Lines');
    const fills = info.fills.slice();
    if (info.dflt && !fills.includes('#000000')) fills.push('#000000');
    if (fills.length) {
      const minis = [], key = h => (h === '#000000' && info.dflt && !info.fills.includes('#000000') ? 'f:default' : 'f:' + h);
      const cur = h => vc[key(h)] || h;
      kids.push(row('Fills', colorCtl(cur(fills[0]), v => { fills.forEach((h, i) => { vc[key(h)] = v; if (minis[i]) minis[i].set(v); }); })));
      if (fills.length > 1) {
        const box = el('div', { class: 'ps-minis' });
        fills.forEach(h => { const m = miniColour('Fill ' + h, cur(h), v => { vc[key(h)] = v; }); minis.push(m); box.appendChild(m.box); });
        kids.push(row('Each fill', box));
      }
    }
    if (!kids.length) kids.push(el('p', { class: 'ps-hint', text: 'This drawing has no colours that can be changed here.' }));
    kids.push(row('', btn('Original colours', () => { it.vc = {}; commit(); schedule(); refreshProps(); }, 'ps-mini')));
    props.appendChild(section('Colours of this drawing', kids, true));
  }

  function fadeProps(it) {
    const cur = (it.fade && it.fade.shape) || 'frame';
    const set = patch => { it.fade = Object.assign({ shape: 'frame', amt: 0, sides: 'tblr' }, it.fade || {}, patch); };
    const grid = el('div', { class: 'ps-shapes' });
    PP.SHAPES.forEach(sh => {
      const cv = el('canvas', { width: 40, height: 40 }), g = cv.getContext('2d');
      g.fillStyle = 'rgba(184,137,46,.35)'; g.strokeStyle = '#9A7224'; g.lineWidth = 1.5;
      PP.shapePath(g, sh, 4, 4, 32, 32, 7); g.fill(); g.stroke();
      grid.appendChild(el('button', { type: 'button', class: 'ps-shp' + (sh === cur ? ' on' : ''), title: SHAPE_NAMES[sh], 'aria-label': SHAPE_NAMES[sh],
        onclick: () => { set({ shape: sh, amt: sh !== 'frame' && !(it.fade && it.fade.amt) ? 0.1 : (it.fade && it.fade.amt) || 0 }); commit(); schedule(); refreshProps(); } }, [cv, el('small', { text: SHAPE_NAMES[sh] })]));
    });
    const sides = (it.fade && typeof it.fade.sides === 'string') ? it.fade.sides : 'tblr';
    const side = (label, ch) => toggle(label, sides.includes(ch), v => {
      const now = (it.fade && typeof it.fade.sides === 'string') ? it.fade.sides : 'tblr';
      set({ sides: v ? [...new Set((now + ch).split(''))].join('') : now.replace(ch, '') });
    }, 'Fade the ' + label.toLowerCase() + ' edge');
    props.appendChild(section('Shape and faded edges', [
      el('p', { class: 'ps-hint', text: 'Pick a shape, then raise Softness: the edges melt away so the poster’s colour shows through.' }),
      grid,
      row('Softness', slider(0, 100, 1, Math.round(((it.fade && it.fade.amt) || 0) / 0.3 * 100), v => { set({ amt: v * 0.003 }); }, v => v + '%')),
      row('Fade', side('Top', 't'), side('Bottom', 'b'), side('Left', 'l'), side('Right', 'r')),
      row('', btn('Hard edges again', () => { delete it.fade; commit(); schedule(); refreshProps(); }, 'ps-mini'))
    ], true));
  }

  function imageProps(it) {
    const svg = isSvg(it.asset);
    props.appendChild(row('Photo', btn('Replace', () => pickFile('#psFileReplace'), 'ps-mini'),
      it.asset ? btn(cropId === it.id ? 'Done moving' : 'Move inside frame', () => toggleCrop(it), 'ps-mini' + (cropId === it.id ? ' on' : '')) : null));
    if (it.asset && !svg) {
      props.appendChild(section('Background', [
        row('', btn('Remove background', () => openCut(it), 'ps-mini ps-strong'), it.orig ? btn('Restore original', () => restoreCut(it), 'ps-mini') : null),
        el('p', { class: 'ps-hint', text: it.orig ? 'The background is removed. Use “Remove background” again to touch it up.' : 'Cuts the person or object out so the poster shows behind it. Works on this device.' })
      ], true));
    }
    if (it.asset && !svg) props.appendChild(section('Convert to SVG', [
      row('', btn('Convert to SVG…', () => openSvg(it), 'ps-mini ps-strong')),
      el('p', { class: 'ps-hint', text: 'Turns a picture, logo or drawing into a vector you can recolour and download as an .svg file.' })
    ], true));
    if (svg) {
      vectorProps(it);
      props.appendChild(row('SVG file', btn('Download SVG', () => downloadSvg(PP.svgRecolour(PP.svgText(imgs[it.asset].src), it.vc || {}), 'poster-drawing'), 'ps-mini'),
        it.rasterOf ? btn('Back to the picture', () => backToPicture(it), 'ps-mini') : null));
    }
    if (it.asset) {
      props.appendChild(section('Arrange', [
        row('Zoom', slider(1, 4, 0.01, it.zoom || 1, v => { it.zoom = v; }, v => v.toFixed(2) + '×')),
        row('Fit', seg([['cover', 'Fill frame'], ['contain', 'Whole'], ['stretch', 'Stretch']], it.fit || 'cover', v => { it.fit = v; })),
        row('Flip', toggle('↔ Sideways', !!it.flip, v => { it.flip = v; }), toggle('↕ Upside down', !!it.flipV, v => { it.flipV = v; })),
        row('Corners', toggle('Stretch freely', !!it.free, v => { it.free = v; }, 'Drag a corner to change width and height separately')),
        row('', btn('Reset picture', () => { it.zoom = 1; it.ox = 0; it.oy = 0; commit(); schedule(); refreshProps(); }, 'ps-mini'))
      ], true));
    }
    fadeProps(it);
    props.appendChild(row('Frame', seg([[0, 'Square'], [0.08, 'Soft'], [0.5, 'Round']], [0, 0.08, 0.5].includes(it.radius) ? it.radius : -1, v => { it.radius = v; refreshPropsSoon(); })));
    props.appendChild(row('Corners', slider(0, 0.5, 0.01, it.radius || 0, v => { it.radius = v; }, v => Math.round(v * 200) + '%')));
    const f = it.f || (it.f = { b: 0, c: 0, s: 0, w: 0, g: 0 });
    if (!svg) props.appendChild(section('Adjust', [
      row('Brightness', slider(-60, 60, 1, f.b, v => { f.b = v; })),
      row('Contrast', slider(-50, 60, 1, f.c, v => { f.c = v; })),
      row('Colour', slider(-100, 80, 1, f.s, v => { f.s = v; })),
      row('Warmth', slider(-40, 40, 1, f.w, v => { f.w = v; })),
      row('', toggle('Black & white', !!f.g, v => { f.g = v ? 1 : 0; }))
    ]));
    props.appendChild(section('Border', [
      row('Colour', colorCtl(it.bc, v => { it.bc = v; if (!it.bw) { it.bw = Math.max(2, base() * 0.006); refreshPropsSoon(); } })),
      row('Thickness', slider(0, Math.round(base() * 0.04), 1, it.bw || 0, v => { it.bw = v; }))
    ]));
  }

  function shapeProps(it) {
    const isLine = /line|arrow|divider|dots|vrule|frame|kasavu|corners/.test(it.shape);
    props.appendChild(row(isLine ? 'Colour' : 'Fill', colorCtl(it.fill, v => { it.fill = v; }, !isLine)));
    if (it.shape === 'flower') props.appendChild(row('Inner', colorCtl(it.stroke, v => { it.stroke = v; })));
    else if (/frame/.test(it.shape)) props.appendChild(row('Thickness', slider(1, Math.round(base() * 0.02), 0.5, it.sw || 3, v => { it.sw = v; })));
    else if (!isLine) {
      props.appendChild(row('Outline', colorCtl(it.stroke, v => { it.stroke = v; if (v && !it.sw) { it.sw = Math.max(2, base() * 0.004); refreshPropsSoon(); } }, true)));
      props.appendChild(row('Thickness', slider(0, Math.round(base() * 0.03), 0.5, it.sw || 0, v => { it.sw = v; })));
      if (it.shape === 'rect') props.appendChild(row('Corners', slider(0, 0.5, 0.01, it.radius || 0, v => { it.radius = v; }, v => Math.round(v * 200) + '%')));
    }
  }

  function commonProps(it) {
    props.appendChild(row('See-through', slider(0.05, 1, 0.01, it.opacity == null ? 1 : it.opacity, v => { it.opacity = v; }, v => Math.round(v * 100) + '%')));
    const free = it.type !== 'text', ar = it.h / Math.max(1, it.w);
    const nudge = (dx, dy) => () => { if (it.locked) return; it.x += dx * base() * 0.01; it.y += dy * base() * 0.01; commit(); schedule(); refreshPropsSoon(); };
    props.appendChild(section('Position', [
      row('Across', slider(-20, 120, 0.5, +((it.x + it.w / 2) / doc.w * 100).toFixed(1), v => { it.x = v / 100 * doc.w - it.w / 2; }, v => Math.round(v) + '%')),
      row('Down', slider(-20, 120, 0.5, +((it.y + it.h / 2) / doc.h * 100).toFixed(1), v => { it.y = v / 100 * doc.h - it.h / 2; }, v => Math.round(v) + '%')),
      row('Nudge', btn('◀', nudge(-1, 0), 'ps-mini', 'Left'), btn('▲', nudge(0, -1), 'ps-mini', 'Up'), btn('▼', nudge(0, 1), 'ps-mini', 'Down'), btn('▶', nudge(1, 0), 'ps-mini', 'Right')),
      free ? row('Size', slider(3, 200, 1, Math.round(it.w / doc.w * 100), v => { const cx = it.x + it.w / 2, cy = it.y + it.h / 2; it.w = v / 100 * doc.w; it.h = it.w * ar; it.x = cx - it.w / 2; it.y = cy - it.h / 2; }, v => v + '%')) : null,
      row('On page', seg([['l', ICON.alL, 'Left'], ['c', ICON.alC, 'Centre'], ['r', ICON.alR, 'Right']], '', v => alignPage(it, v)),
        seg([['t', ICON.alT, 'Top'], ['m', ICON.alM, 'Middle'], ['b', ICON.alB, 'Bottom']], '', v => alignPage(it, v))),
      row('Layer', btn('To front', () => arrange(it, 'front'), 'ps-mini'), btn('Forward', () => arrange(it, 'up'), 'ps-mini'),
        btn('Back', () => arrange(it, 'down'), 'ps-mini'), btn('To back', () => arrange(it, 'back'), 'ps-mini')),
      row('Turn', slider(0, 359, 1, Math.round(it.rot || 0), v => { it.rot = v; }, v => v + '°')),
      row('', btn('↺ 90°', () => { it.rot = ((it.rot || 0) + 270) % 360; commit(); schedule(); refreshProps(); }, 'ps-mini'), btn('↻ 90°', () => { it.rot = ((it.rot || 0) + 90) % 360; commit(); schedule(); refreshProps(); }, 'ps-mini'),
        toggle(it.locked ? 'Locked' : 'Lock', !!it.locked, v => { it.locked = v; refreshPropsSoon(); }, 'Stop it moving by accident'))
    ].filter(Boolean), true));
  }

  function buildSelbar(it) {
    const add = (l, f, c) => selbar.appendChild(btn(l, f, c));
    if (it.type === 'text') {
      add('Edit text', () => startEdit(it)); add('Font', () => openFontPicker(it));
      add('Colour', () => openProps());
    } else if (it.type === 'image') {
      add(it.asset ? 'Replace' : 'Add photo', () => pickFile('#psFileReplace'));
      if (it.asset) add(cropId === it.id ? 'Done' : 'Move photo', () => toggleCrop(it));
      if (it.asset && !isSvg(it.asset)) add('Remove background', () => openCut(it));
      if (it.asset) add('Flip', () => { it.flip = !it.flip; commit(); schedule(); });
    } else add('Colour', () => openProps());
    add('More', () => openProps(), 'ps-strong');
    add('Copy', () => duplicate(it)); add('Delete', () => removeItem(it), 'ps-danger');
  }
  function openProps() { root.classList.add('props-open'); root.classList.remove('panel-open'); }

  /* ---------------- font picker ---------------- */
  const fdlg = $('#psFontDlg');
  let fontTarget = null, fontLang = 'ml', fontQ = '';
  function openFontPicker(it) {
    fontTarget = it;
    fontLang = PosterFonts.get(it.font).lang === 'en' && !ML_RE.test(it.text) ? 'en' : 'ml';
    $('#psFontSample').value = (it.text.split('\n')[0] || '').slice(0, 40);
    buildFontList();
    if (fdlg.showModal) fdlg.showModal(); else fdlg.setAttribute('open', '');
  }
  const fio = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const n = e.target; fio.unobserve(n);
    PosterFonts.load(n.dataset.id).then(() => n.classList.add('ready'));
  }), { root: $('#psFontList'), rootMargin: '200px' }) : null;
  function buildFontList() {
    const list = $('#psFontList'); list.innerHTML = '';
    [...document.querySelectorAll('#psFontTabs button')].forEach(b => b.classList.toggle('on', b.dataset.l === fontLang));
    const sample = $('#psFontSample').value.trim() || (fontLang === 'ml' ? 'മലയാളം അക്ഷരങ്ങൾ' : 'Elegant & simple');
    const q = fontQ.toLowerCase();
    POSTER_FONT_CATS[fontLang].forEach(cat => {
      const fs = POSTER_FONTS.filter(f => f.lang === fontLang && f.cat === cat.id && (!q || f.label.toLowerCase().includes(q)));
      if (!fs.length) return;
      list.appendChild(el('h3', { class: 'ps-fcat', text: cat.name }));
      fs.forEach(f => {
        const b = el('button', { type: 'button', class: 'ps-fitem' + (fontTarget && fontTarget.font === f.id ? ' on' : ''), 'data-id': f.id,
          onclick: () => {
            if (!fontTarget) return;
            fontTarget.font = f.id;
            PosterFonts.load(f.id).then(() => { schedule(); });
            [...list.querySelectorAll('.ps-fitem')].forEach(x => x.classList.toggle('on', x === b));
            commit(); schedule();
          } }, [
          el('span', { class: 'ps-fsample', text: sample, style: 'font-family:"' + f.family + '", "PS Manjari", serif' }),
          el('span', { class: 'ps-fname', text: f.label + (f.note ? ' · ' + f.note : '') })]);
        list.appendChild(b);
        if (fio) fio.observe(b); else PosterFonts.load(f.id);
        if (PosterFonts.isLoaded(f.id)) b.classList.add('ready');
      });
    });
    if (!list.children.length) list.appendChild(el('p', { class: 'ps-hint', text: 'No font by that name.' }));
  }
  $('#psFontTabs').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; fontLang = b.dataset.l; buildFontList(); });
  $('#psFontSearch').addEventListener('input', e => { fontQ = e.target.value; buildFontList(); });
  $('#psFontSample').addEventListener('input', () => {
    const s = $('#psFontSample').value.trim() || (fontLang === 'ml' ? 'മലയാളം അക്ഷരങ്ങൾ' : 'Elegant & simple');
    document.querySelectorAll('#psFontList .ps-fsample').forEach(x => x.textContent = s);
  });
  fdlg.addEventListener('close', () => { refreshProps(); });
  $('#psFontDone').addEventListener('click', () => fdlg.close());

  /* ---------------- left panels ---------------- */
  let panelName = null;
  function showPanel(name) {
    panelName = name;
    [...document.querySelectorAll('.ps-rail button')].forEach(b => b.classList.toggle('on', b.dataset.p === name));
    panel.innerHTML = '';
    const head = el('div', { class: 'ps-panel-head' }, [el('b', { text: PANELS[name].title }),
      btn('✕', () => { root.classList.remove('panel-open'); }, 'ps-mini ps-close-sheet', 'Close')]);
    panel.appendChild(head);
    PANELS[name].build(panel);
    root.classList.add('panel-open'); root.classList.remove('props-open');
  }
  document.querySelector('.ps-rail').addEventListener('click', e => {
    const b = e.target.closest('button[data-p]'); if (!b) return;
    if (panelName === b.dataset.p && root.classList.contains('panel-open') && isNarrow()) { root.classList.remove('panel-open'); return; }
    showPanel(b.dataset.p);
  });

  function miniCanvas(d, size, cls) {
    const c = el('canvas', { class: cls || 'ps-thumb' });
    const s = size / Math.max(d.w, d.h), dpr = Math.min(2, window.devicePixelRatio || 1);
    c.width = Math.round(d.w * s * dpr); c.height = Math.round(d.h * s * dpr);
    c.style.aspectRatio = d.w + ' / ' + d.h;
    const draw = () => renderDoc(c.getContext('2d'), d, s * dpr, { exporting: false });
    draw();
    Promise.all(fontsOf(d).map(PosterFonts.load)).then(draw);
    return c;
  }

  const PANELS = {
    templates: { title: 'Templates', build(p) {
      p.appendChild(el('p', { class: 'ps-hint', text: 'Each template opens as a new design. Your current one stays in My designs.' }));
      const g = el('div', { class: 'ps-grid' });
      POSTER_TEMPLATES.forEach(t => {
        const d = t.make();
        g.appendChild(el('button', { type: 'button', class: 'ps-card', onclick: () => { saveNow(); openDoc(fromTemplate(t), true); closeSheetsNarrow(); } },
          [miniCanvas(d, 220), el('span', { text: t.name })]));
      });
      p.appendChild(g);
      dbAll().then(all => {
        const mine = all.filter(r => r.tpl);
        if (!mine.length) return;
        p.appendChild(el('h3', { class: 'ps-h3', text: 'My templates' }));
        const g2 = el('div', { class: 'ps-grid' });
        mine.forEach(r => g2.appendChild(el('button', { type: 'button', class: 'ps-card', onclick: () => useAsTemplate(r) },
          [el('img', { src: r.thumb, alt: '' }), el('span', { text: r.name })])));
        p.appendChild(g2);
      });
    } },
    text: { title: 'Text', build(p) {
      const big = Math.round(base() * 0.1), mid = Math.round(base() * 0.055), small = Math.round(base() * 0.035);
      const presets = [
        ['തലക്കെട്ട് ചേർക്കുക', 'Add a heading', big, 'Keraleeyam', {}],
        ['ഉപതലക്കെട്ട് ചേർക്കുക', 'Add a subheading', mid, 'Manjari', { weight: 700 }],
        ['ഇവിടെ എഴുതുക', 'Add body text', small, 'Manjari', { color: '#2A2326' }],
        ['English heading', 'English heading', big, 'PlayfairDisplay', { weight: 700 }],
        ['English text', 'English text', small, 'Montserrat', { color: '#2A2326' }]
      ];
      presets.forEach(([txt, label, size, font, o]) => {
        PosterFonts.load(font).then(() => b.firstChild.style.fontFamily = '"' + PosterFonts.get(font).family + '"');
        const b = el('button', { type: 'button', class: 'ps-tpreset', onclick: () => { addItem(textItem(txt, size, font, o)); closeSheetsNarrow(); } },
          [el('span', { text: txt, style: 'font-size:' + (size === big ? 1.5 : size === mid ? 1.15 : .95) + 'rem;font-weight:' + (o.weight || 400) }), el('small', { text: label })]);
        p.appendChild(b);
      });
      p.appendChild(el('h3', { class: 'ps-h3', text: 'Font pairs' }));
      p.appendChild(el('p', { class: 'ps-hint', text: 'A heading, a line and a note in fonts that sit well together.' }));
      const g = el('div', { class: 'ps-pairs' });
      POSTER_PAIRS.forEach(pr => {
        pr.fonts.forEach(PosterFonts.load);
        const fam = i => '"' + PosterFonts.get(pr.fonts[i]).family + '", "PS Manjari"';
        g.appendChild(el('button', { type: 'button', class: 'ps-pair', onclick: () => { addPair(pr); closeSheetsNarrow(); } }, [
          el('span', { class: 'a', text: 'തലക്കെട്ട്', style: 'font-family:' + fam(0) + ';font-weight:' + (pr.bold ? 700 : 400) }),
          el('span', { class: 'b', text: 'ഉപശീർഷകം', style: 'font-family:' + fam(1) }),
          el('small', { text: pr.name })]));
      });
      p.appendChild(g);
      p.appendChild(el('h3', { class: 'ps-h3', text: 'Symbols' }));
      const sy = el('div', { class: 'ps-symbols' });
      ['◆', '❖', '✦', '✧', '❦', '❧', '✿', '❀', '❁', '✻', '☙', '♪', '♫', '★', '☆', '♥', '❝', '❞', '“', '”', '—', '·', '₹'].forEach(s =>
        sy.appendChild(btn(s, () => { addItem(textItem(s, Math.round(base() * 0.08), 'PlayfairDisplay', { color: '#B8892E', w: base() * 0.15 })); })));
      p.appendChild(sy);
    } },
    photos: { title: 'Photos', build(p) {
      p.appendChild(btn('Upload photos', () => pickFile('#psFileImg'), 'ps-primary ps-wide'));
      p.appendChild(el('p', { class: 'ps-hint', text: 'Photos stay on this device — nothing is uploaded to a server. You can also drop or paste images onto the poster.' }));
      p.appendChild(el('h3', { class: 'ps-h3', text: 'Photo frames' }));
      const g = el('div', { class: 'ps-frames' });
      [['Round', 0.5, 1], ['Square', 0, 1], ['Soft', 0.08, 0.75], ['Tall', 0.04, 1.4]].forEach(([n, r, ar]) => {
        g.appendChild(btn('<span class="ps-fr" style="border-radius:' + (r * 100) + '%;aspect-ratio:' + (1 / ar) + '"></span>' + n, () => {
          const b = base() * 0.45, w = b, h = b * ar, c = centreBox(w, h);
          addItem({ id: uid(), type: 'image', asset: null, x: c.x, y: c.y, w, h, zoom: 1, ox: 0, oy: 0, radius: r, bw: 0, bc: '#B8892E', f: { b: 0, c: 0, s: 0, w: 0, g: 0 }, rot: 0, opacity: 1 });
          closeSheetsNarrow();
        }, 'ps-frame'));
      });
      p.appendChild(g);
      const used = Object.keys(doc.assets).filter(k => !/^q/.test(k));
      if (used.length) {
        p.appendChild(el('h3', { class: 'ps-h3', text: 'In this design' }));
        const g2 = el('div', { class: 'ps-grid ps-grid-sm' });
        used.forEach(k => g2.appendChild(el('button', { type: 'button', class: 'ps-card', onclick: () => {
          const im = imgs[k], b = base() * 0.5, r = (im && im.naturalWidth / im.naturalHeight) || 1;
          const w = r >= 1 ? b : b * r, h = r >= 1 ? b / r : b, c = centreBox(w, h);
          addItem({ id: uid(), type: 'image', asset: k, x: c.x, y: c.y, w, h, zoom: 1, ox: 0, oy: 0, radius: 0, bw: 0, bc: '#B8892E', f: { b: 0, c: 0, s: 0, w: 0, g: 0 }, rot: 0, opacity: 1 });
        } }, [el('img', { src: doc.assets[k], alt: '' })])));
        p.appendChild(g2);
      }
      p.appendChild(el('h3', { class: 'ps-h3', text: 'QR code' }));
      p.appendChild(el('p', { class: 'ps-hint', text: 'For a registration form, a map or a phone number.' }));
      const qi = el('input', { type: 'text', class: 'ps-input', placeholder: 'https://… or a phone number', 'aria-label': 'QR code link' });
      p.appendChild(el('div', { class: 'ps-inline' }, [qi, btn('Add', () => addQR(qi.value.trim()), 'ps-mini ps-strong')]));
    } },
    elements: { title: 'Elements', build(p) {
      const tile = (shape, label, o) => {
        const d = { w: 100, h: 100, bg: { type: 'solid', color: 'rgba(0,0,0,0)' }, items: [] };
        const dims = { line: [80, 4, 10, 48], arrow: [80, 20, 10, 40], divider: [90, 10, 5, 45], dots: [80, 10, 10, 45], vrule: [10, 84, 45, 8],
          frame: [84, 84, 8, 8], frame2: [84, 84, 8, 8], kasavu: [88, 88, 6, 6], corners: [84, 84, 8, 8] }[shape] || [70, 70, 15, 15];
        d.items.push(Object.assign({ type: 'shape', shape, x: dims[2], y: dims[3], w: dims[0], h: dims[1],
          fill: shape === 'rect' || shape === 'ellipse' ? '#E2CF9C' : '#B8892E', stroke: shape === 'flower' ? '#F2B705' : '', sw: /frame/.test(shape) ? 2 : 0, radius: 0, opacity: 1, rot: 0 }, o || {}));
        return el('button', { type: 'button', class: 'ps-el', title: label, 'aria-label': label, onclick: () => { addShape(shape, o); closeSheetsNarrow(); } }, [miniCanvas(d, 64, 'ps-elc'), el('small', { text: label })]);
      };
      const grp = (title, list) => { p.appendChild(el('h3', { class: 'ps-h3', text: title })); const g = el('div', { class: 'ps-els' }); list.forEach(a => g.appendChild(tile(...a))); p.appendChild(g); };
      grp('Ornaments', [['divider', 'Diamond rule'], ['vrule', 'Side rule'], ['dots', 'Dots'], ['flower', 'Rosette'], ['corners', 'Corners'], ['star', 'Star']]);
      grp('Frames', [['kasavu', 'Kasavu'], ['frame2', 'Double'], ['frame', 'Line']]);
      grp('Shapes', [['rect', 'Box'], ['rect', 'Rounded', { radius: 0.15 }], ['ellipse', 'Circle'], ['triangle', 'Triangle'], ['diamond', 'Diamond'],
        ['heart', 'Heart'], ['line', 'Line'], ['arrow', 'Arrow']]);
    } },
    background: { title: 'Background', build(p) {
      const b = doc.bg;
      p.appendChild(el('h3', { class: 'ps-h3', text: 'Colour' }));
      p.appendChild(colorCtl(b.type === 'solid' ? b.color : '', v => { doc.bg = Object.assign({}, doc.bg, { type: 'solid', color: v }); }));
      p.appendChild(el('h3', { class: 'ps-h3', text: 'Soft gradients' }));
      const g = el('div', { class: 'ps-grads' });
      [['#FBF6EC', '#EFE2BF', 180], ['#FFFFFF', '#F1E6C8', 160], ['#FBF6EC', '#EEDFE8', 180], ['#F7F4EE', '#E2E0DA', 180],
        ['#FFF8EC', '#F8D9B0', 200], ['#F2F7F3', '#D9E8DF', 180], ['#F3F6FA', '#DCE6F0', 180], ['#FDF6F0', '#F3D6CF', 160]].forEach(([a, c, ang]) =>
        g.appendChild(el('button', { type: 'button', class: 'ps-grad', style: 'background:linear-gradient(' + ang + 'deg,' + a + ',' + c + ')', 'aria-label': 'Gradient',
          onclick: () => { doc.bg = { type: 'gradient', color: a, c2: c, angle: ang }; commit(); schedule(); showPanel('background'); } })));
      p.appendChild(g);
      if (b.type === 'gradient') {
        p.appendChild(row('From', colorCtl(b.color, v => { b.color = v; })));
        p.appendChild(row('To', colorCtl(b.c2, v => { b.c2 = v; })));
        p.appendChild(row('Direction', slider(0, 360, 5, b.angle || 0, v => { b.angle = v; }, v => v + '°')));
      }
      p.appendChild(el('h3', { class: 'ps-h3', text: 'Photo background' }));
      p.appendChild(el('div', { class: 'ps-inline' }, [btn(b.type === 'image' ? 'Change photo' : 'Choose a photo', () => pickFile('#psFileBg'), 'ps-mini ps-strong'),
        b.type === 'image' ? btn('Remove', () => { doc.bg = { type: 'solid', color: '#FBF6EC' }; commit(); schedule(); showPanel('background'); }, 'ps-mini') : null]));
      if (b.type === 'image') {
        p.appendChild(row('Wash', colorCtl(b.tint || '#FBF6EC', v => { b.tint = v; if (!b.tintA) b.tintA = 0.35; })));
        p.appendChild(row('Strength', slider(0, 0.9, 0.01, b.tintA || 0, v => { b.tintA = v; if (!b.tint) b.tint = '#FBF6EC'; }, v => Math.round(v * 100) + '%')));
        p.appendChild(el('p', { class: 'ps-hint', text: 'A light wash keeps text readable on a busy photo.' }));
      }
    } },
    size: { title: 'Size', build(p) {
      p.appendChild(el('p', { class: 'ps-sizenow', html: 'Now: <b>' + sizeLabel() + '</b>' }));
      const keep = el('input', { type: 'checkbox', id: 'psKeep', checked: '' });
      p.appendChild(el('label', { class: 'ps-chk' }, [keep, el('span', { text: 'Move my design into the new size' })]));
      const asCopy = el('input', { type: 'checkbox', id: 'psCopy' });
      p.appendChild(el('label', { class: 'ps-chk' }, [asCopy, el('span', { text: 'Make it a copy (keep this one as it is)' })]));
      p.appendChild(btn('Turn sideways', () => applySize(doc.h, doc.w, doc.phys ? { u: doc.phys.u, w: doc.phys.h, h: doc.phys.w } : null, keep.checked, asCopy.checked), 'ps-mini'));
      SIZES.forEach(gr => {
        p.appendChild(el('h3', { class: 'ps-h3', text: gr.g }));
        const list = el('div', { class: 'ps-sizes' });
        gr.items.forEach(([n, w, h, u]) => {
          const px = u ? physPx(w, h, u) : { w, h };
          const r = px.w / px.h, bw = r >= 1 ? 30 : 30 * r, bh = r >= 1 ? 30 / r : 30;
          list.appendChild(el('button', { type: 'button', class: 'ps-size', onclick: () => applySize(px.w, px.h, u ? { u, w, h } : null, keep.checked, asCopy.checked) }, [
            el('i', { style: 'width:' + bw + 'px;height:' + bh + 'px' }), el('span', { text: n }), el('small', { text: u ? w + ' × ' + h + ' ' + u : w + ' × ' + h + ' px' })]));
        });
        p.appendChild(list);
      });
      p.appendChild(el('h3', { class: 'ps-h3', text: 'Custom' }));
      const cw = el('input', { type: 'number', class: 'ps-input ps-n', min: 1, value: doc.phys ? doc.phys.w : doc.w, 'aria-label': 'Width' });
      const ch = el('input', { type: 'number', class: 'ps-input ps-n', min: 1, value: doc.phys ? doc.phys.h : doc.h, 'aria-label': 'Height' });
      const cu = el('select', { class: 'ps-input ps-n', 'aria-label': 'Unit' });
      ['px', 'mm', 'cm', 'in', 'ft'].forEach(u => cu.appendChild(el('option', { value: u, text: u, selected: (doc.phys ? doc.phys.u : 'px') === u ? '' : null })));
      p.appendChild(el('div', { class: 'ps-inline' }, [cw, el('span', { text: '×' }), ch, cu, btn('Apply', () => {
        const w = parseFloat(cw.value), h = parseFloat(ch.value), u = cu.value;
        if (!(w > 0 && h > 0)) return;
        if (u === 'px') applySize(clamp(Math.round(w), 50, 8000), clamp(Math.round(h), 50, 8000), null, keep.checked, asCopy.checked);
        else { const px = physPx(w, h, u); applySize(px.w, px.h, { u, w, h }, keep.checked, asCopy.checked); }
      }, 'ps-mini ps-strong')]));
    } },
    layers: { title: 'Layers', build(p) {
      if (!doc.items.length) { p.appendChild(el('p', { class: 'ps-hint', text: 'Nothing on the page yet.' })); return; }
      p.appendChild(el('p', { class: 'ps-hint', text: 'Top of the list is in front.' }));
      const list = el('div', { class: 'ps-layers' });
      [...doc.items].reverse().forEach(it => {
        const name = it.type === 'text' ? (it.text.split('\n')[0] || 'Text').slice(0, 28) : it.type === 'image' ? 'Photo' : ({ divider: 'Diamond rule', vrule: 'Side rule', kasavu: 'Kasavu frame', frame2: 'Double frame', frame: 'Frame', corners: 'Corners', flower: 'Rosette', rect: 'Box', ellipse: 'Circle' }[it.shape] || it.shape);
        list.appendChild(el('div', { class: 'ps-layer' + (it.id === selId ? ' on' : '') }, [
          el('button', { type: 'button', class: 'ps-layer-n', text: name, onclick: () => select(it.id) }),
          btn(it.hidden ? 'Show' : 'Hide', () => { it.hidden = !it.hidden; commit(); schedule(); showPanel('layers'); }, 'ps-mini'),
          btn(it.locked ? 'Unlock' : 'Lock', () => { it.locked = !it.locked; commit(); showPanel('layers'); refreshProps(); }, 'ps-mini'),
          btn('↑', () => arrange(it, 'up'), 'ps-mini', 'Forward'), btn('↓', () => arrange(it, 'down'), 'ps-mini', 'Back')]));
      });
      p.appendChild(list);
    } }
  };

  function addPair(pr) {
    const b = base(), cx = doc.w / 2;
    const a = textItem('തലക്കെട്ട്', Math.round(b * 0.1), pr.fonts[0], { weight: pr.bold ? 700 : 400, color: '#5A2A4E' });
    const s = textItem('ഉപശീർഷകം ഇവിടെ', Math.round(b * 0.055), pr.fonts[1], { color: '#B8892E' });
    const c = textItem('ചെറിയ കുറിപ്പ് ഇവിടെ എഴുതുക', Math.round(b * 0.035), pr.fonts[2], { color: '#2A2326' });
    let y = doc.h * 0.36;
    [a, s, c].forEach(t => { t.w = doc.w * 0.8; t.x = cx - t.w / 2; t.y = y; y += t.size * 1.9; doc.items.push(t); });
    select(c.id); commit(); schedule();
  }

  function loadScript(src) {
    return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('Could not load ' + src)); document.head.appendChild(s); });
  }
  function addQR(text) {
    if (!text) return;
    const go = () => {
      const q = qrcode(0, 'M'); q.addData(text); q.make();
      const n = q.getModuleCount(), cell = Math.ceil(1000 / (n + 4)), size = cell * (n + 4);
      const c = document.createElement('canvas'); c.width = c.height = size;
      const x = c.getContext('2d'); x.fillStyle = '#FFFFFF'; x.fillRect(0, 0, size, size); x.fillStyle = '#2A2326';
      for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r, k)) x.fillRect((k + 2) * cell, (r + 2) * cell, cell, cell);
      const k = 'q' + uid(); doc.assets[k] = c.toDataURL('image/png');
      const im = new Image(); im.onload = () => {
        imgs[k] = im; const b = base() * 0.25, p = centreBox(b, b);
        addItem({ id: uid(), type: 'image', asset: k, pixel: true, x: p.x, y: p.y, w: b, h: b, zoom: 1, ox: 0, oy: 0, radius: 0, bw: 0, bc: '#B8892E', f: { b: 0, c: 0, s: 0, w: 0, g: 0 }, rot: 0, opacity: 1 });
      }; im.src = doc.assets[k]; imgs[k] = im;
    };
    if (window.qrcode) go(); else loadScript('https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js').then(go).catch(e => alert(e.message));
  }

  /* ---------------- sizes ---------------- */
  const SIZES = [
    { g: 'Facebook, Instagram & WhatsApp', items: [['WhatsApp status / Story', 1080, 1920], ['Square post', 1080, 1080], ['Portrait post', 1080, 1350],
      ['Facebook post (wide)', 1200, 630], ['Facebook cover', 1640, 624], ['Facebook event cover', 1920, 1005], ['YouTube thumbnail', 1280, 720], ['Profile picture', 800, 800]] },
    { g: 'Print — notices & posters', items: [['A5', 148, 210, 'mm'], ['A4', 210, 297, 'mm'], ['A3', 297, 420, 'mm'], ['A2', 420, 594, 'mm'], ['Notice 12 × 18 in', 12, 18, 'in']] },
    { g: 'Print — banners & standees', items: [['Roll-up standee', 3, 6, 'ft'], ['Flex banner', 6, 3, 'ft'], ['Stage banner', 10, 4, 'ft'], ['Big stage backdrop', 16, 8, 'ft']] }
  ];
  const IN = { mm: 25.4, cm: 2.54, in: 1, ft: 1 / 12 };
  const inches = (v, u) => v / IN[u];
  function physPx(w, h, u) {
    const wi = inches(w, u), hi = inches(h, u), dpi = Math.min(150, 2600 / Math.max(wi, hi));
    return { w: Math.round(wi * dpi), h: Math.round(hi * dpi) };
  }
  function sizeLabel() { return doc.phys ? doc.phys.w + ' × ' + doc.phys.h + ' ' + doc.phys.u : doc.w + ' × ' + doc.h + ' px'; }

  function applySize(w, h, phys, keep, asCopy) {
    if (asCopy) {
      saveNow();
      const c = JSON.parse(JSON.stringify({ name: doc.name + ' (' + (phys ? phys.w + '×' + phys.h + phys.u : w + '×' + h) + ')', w: doc.w, h: doc.h, bg: doc.bg, items: doc.items }));
      c.assets = Object.assign({}, doc.assets);
      c.id = uid();
      openDoc(c, false);
    }
    if (keep) {
      const s = Math.min(w / doc.w, h / doc.h), ox = (w - doc.w * s) / 2, oy = (h - doc.h * s) / 2;
      const sx = w / doc.w, sy = h / doc.h;
      doc.items.forEach(it => {
        if (it.type === 'shape' && /frame|kasavu|corners/.test(it.shape)) {   // frames hug the new edges
          it.x *= sx; it.y *= sy; it.w *= sx; it.h *= sy; it.sw = (it.sw || 0) * s; return;
        }
        it.x = it.x * s + ox; it.y = it.y * s + oy; it.w *= s; it.h *= s;
        if (it.type === 'text') { it.size *= s; it.sw = (it.sw || 0) * s; if (it.shadow) { it.shadow.b *= s; it.shadow.x *= s; it.shadow.y *= s; } }
        if (it.bw) it.bw *= s; if (it.sw && it.type === 'shape') it.sw *= s;
      });
    }
    doc.w = w; doc.h = h; doc.phys = phys;
    fitMode = true; fitIfNeeded(); commit(); schedule(); refreshProps();
    if (asCopy) saveNow();
    showPanel('size');
    setStatus(asCopy ? 'Copy made in the new size' : 'Size changed');
  }

  /* ---------------- files ---------------- */
  /* ---------- remove background ---------- */
  const cutDlg = $('#psCutDlg'), cutStage = $('#psCutStage'), cutCv = $('#psCutCv'), cutOv = $('#psCutOv'), cutCtl = $('#psCutCtl');
  let CUT = null;
  const MAXCUT = (/iP(hone|ad|od)|Android/.test(navigator.userAgent) || navigator.maxTouchPoints > 1) ? 1100 : 1800;

  function restoreCut(it) {
    if (!it.orig) return;
    const p = it.cutPrev || {};
    it.asset = it.orig; delete it.orig;
    if (p.w) { it.x = p.x; it.y = p.y; it.w = p.w; it.h = p.h; it.fit = p.fit; it.radius = p.radius; it.bw = p.bw; }
    delete it.cutPrev; it.zoom = 1; it.ox = 0; it.oy = 0;
    commit(); schedule(); refreshProps();
  }

  function openCut(it) {
    const key = it.orig || it.asset, im = imgs[key];
    if (!im || !im.complete || !im.naturalWidth) { alert('The picture is still loading. Try again in a moment.'); return; }
    const k = Math.min(1, MAXCUT / Math.max(im.naturalWidth, im.naturalHeight));
    const W = Math.max(2, Math.round(im.naturalWidth * k)), H = Math.max(2, Math.round(im.naturalHeight * k));
    const work = document.createElement('canvas'); work.width = W; work.height = H;
    const wc = work.getContext('2d', { willReadFrequently: true }); wc.drawImage(im, 0, 0, W, H);
    const src = wc.getImageData(0, 0, W, H), grid = PP.buildGrid(work, 420);
    const mk = () => { const c = document.createElement('canvas'); c.width = grid.gw; c.height = grid.gh; return c; };
    CUT = { it, key, W, H, src, grid, mask: new Uint8Array(W * H).fill(255), undo: [], mode: 'keep', brush: 0.05, zoom: 1,
      tol: 18, erode: 1, soft: 1.5, keepCv: mk(), remCv: mk(), marks: false, out: new ImageData(new Uint8ClampedArray(src.data), W, H), alpha: null };
    cutCv.width = cutOv.width = W; cutCv.height = cutOv.height = H;
    CUT.bg = [255, 255, 255];
    buildCutCtl(); cutFit(); cutPaint();
    cutDlg.showModal ? cutDlg.showModal() : cutDlg.setAttribute('open', '');
    requestAnimationFrame(cutFit);
    cutBusy('Looking for a plain background…');
    setTimeout(() => {
      if (!CUT || CUT.src !== src) return;
      const bc = PP.borderColour(src); CUT.bg = bc.rgb;
      if (bc.cover > 0.55) { CUT.mask = PP.autoCut(src, CUT.tol, bc.rgb); CUT.mode = 'erase'; CUT.auto = true; buildCutCtl(); }
      cutPaint(); cutBusy('');
    }, 40);
  }
  /* small "working" note so a slow phone never looks frozen */
  function cutBusy(t) { const n = $('#psCutAiNote') && $('#psCutBusy'); const b = $('#psCutBusy'); if (b) b.textContent = t; }

  function cutFit() {
    if (!CUT) return;
    const r = cutStage.getBoundingClientRect(), pad = 12;
    const s = Math.min((r.width - pad) / CUT.W, (r.height - pad) / CUT.H, 1.5);
    const w = Math.max(60, CUT.W * s * CUT.zoom), h = Math.max(60, CUT.H * s * CUT.zoom);
    cutCv.style.width = cutOv.style.width = w + 'px'; cutCv.style.height = cutOv.style.height = h + 'px';
  }

  /* the see-through result: shrink the edge a little, then soften it */
  function cutAlpha(hard) {
    let a = Uint8Array.from(hard);
    if (CUT.erode > 0) a = PP.erodePlane(a, CUT.W, CUT.H, CUT.erode) || a;
    if (CUT.soft > 0.3) { const c = new Uint8ClampedArray(a); PP.blurPlane(c, CUT.W, CUT.H, CUT.soft); a = c; }
    return a;
  }
  let cutRaf = 0;
  function cutPaint(fast, r) {
    if (!CUT) return;
    const W = CUT.W, H = CUT.H, a = fast ? CUT.mask : (CUT.alpha = cutAlpha(CUT.mask)), d = CUT.out.data;
    let x0 = 0, y0 = 0, x1 = W - 1, y1 = H - 1;
    if (fast && r) { x0 = Math.max(0, r.x0 | 0); y0 = Math.max(0, r.y0 | 0); x1 = Math.min(W - 1, Math.ceil(r.x1)); y1 = Math.min(H - 1, Math.ceil(r.y1)); }
    for (let y = y0; y <= y1; y++) for (let i = y * W + x0, e = y * W + x1; i <= e; i++) d[i * 4 + 3] = a[i];
    cutCv.getContext('2d').putImageData(CUT.out, 0, 0, x0, y0, x1 - x0 + 1, y1 - y0 + 1);
    if (CUT.marks && (!fast || r === 'marks')) {
      const o = cutOv.getContext('2d'); o.clearRect(0, 0, W, H);
      o.globalAlpha = 0.6; o.drawImage(CUT.keepCv, 0, 0, W, H); o.drawImage(CUT.remCv, 0, 0, W, H); o.globalAlpha = 1;
    } else if (!fast || !CUT.marks) cutOv.getContext('2d').clearRect(0, 0, W, H);
  }
  /* sliders: at most one repaint per screen frame */
  const cutPaintSoon = () => { if (!cutRaf) cutRaf = requestAnimationFrame(() => { cutRaf = 0; cutPaint(); }); };
  function cutOverlay() {
    const o = cutOv.getContext('2d'); o.clearRect(0, 0, CUT.W, CUT.H);
    o.globalAlpha = 0.6; o.drawImage(CUT.keepCv, 0, 0, CUT.W, CUT.H); o.drawImage(CUT.remCv, 0, 0, CUT.W, CUT.H); o.globalAlpha = 1;
  }
  const cutSave = () => { CUT.undo.push({ m: Uint8Array.from(CUT.mask) }); if (CUT.undo.length > 12) CUT.undo.shift(); };

  function cutRunScribble() {
    const g = CUT.grid, n = g.gw * g.gh, lab = new Uint8Array(n);
    const k = CUT.keepCv.getContext('2d').getImageData(0, 0, g.gw, g.gh).data, r = CUT.remCv.getContext('2d').getImageData(0, 0, g.gw, g.gh).data;
    for (let i = 0; i < n; i++) lab[i] = r[i * 4 + 3] > 127 ? 2 : k[i * 4 + 3] > 127 ? 1 : 0;
    const p = PP.scribbleProb(g, lab);
    if (!p) return false;
    cutSave(); CUT.mask = PP.probToMask(p, g.gw, g.gh, CUT.W, CUT.H);
    for (let i = 0; i < CUT.mask.length; i++) CUT.mask[i] = CUT.mask[i] > 127 ? 255 : 0;
    return true;
  }

  function buildCutCtl() {
    cutCtl.textContent = '';
    const modes = [['keep', 'Keep', 'Scribble over what you want to keep'], ['remove', 'Remove', 'Scribble over what to throw away'],
      ['erase', 'Erase', 'Rub parts out'], ['restore', 'Bring back', 'Rub parts back in'], ['pick', 'Pick colour', 'Tap the background colour'], ['pan', 'Move', 'Scroll the picture']];
    const mbox = el('div', { class: 'ps-seg ps-cutmodes' });
    modes.forEach(([m, l, t]) => { const b = btn(l, () => { CUT.mode = m; [...mbox.children].forEach(c => c.classList.toggle('on', c === b)); cutHint(); cutOv.style.touchAction = cutCv.style.touchAction = m === 'pan' ? 'auto' : 'none'; }, CUT.mode === m ? 'on' : '', t); mbox.appendChild(b); });
    const hint = el('p', { class: 'ps-hint', id: 'psCutHint' });
    const sl = (label, min, max, step, val, fmt, on) => {
      const out = el('span', { class: 'ps-num', text: fmt(val) });
      const r = el('input', { type: 'range', min, max, step, value: val, 'aria-label': label });
      r.addEventListener('input', () => { const v = parseFloat(r.value); out.textContent = fmt(v); on(v); });
      return el('div', { class: 'ps-row' }, [el('span', { class: 'ps-k', text: label }), el('div', { class: 'ps-v' }, [el('div', { class: 'ps-slider' }, [r, out])])]);
    };
    let tolT = 0;
    const acts = el('div', { class: 'ps-dlg-acts' }, [
      btn('Undo', () => { const u = CUT.undo.pop(); if (u) { CUT.mask = u.m; cutPaint(); } }, 'ps-mini'),
      btn('Auto: plain background', () => { cutBusy('Working…'); setTimeout(() => { if (!CUT) return; cutSave(); CUT.mask = PP.autoCut(CUT.src, CUT.tol, CUT.bg); CUT.auto = true; cutPaint(); cutBusy(''); }, 20); }, 'ps-mini', 'Removes a plain-colour background around the edge'),
      btn('Start again', () => { cutSave(); CUT.mask.fill(255); [CUT.keepCv, CUT.remCv].forEach(c => c.getContext('2d').clearRect(0, 0, c.width, c.height)); CUT.marks = false; cutPaint(); }, 'ps-mini'),
      btn('Whole picture back', () => { cutSave(); CUT.mask.fill(255); cutPaint(); }, 'ps-mini')
    ]);
    const zbox = el('div', { class: 'ps-seg' });
    [1, 2, 3].forEach(z => { const b = btn(z + '×', () => { CUT.zoom = z; [...zbox.children].forEach(c => c.classList.toggle('on', c === b)); cutFit(); }, z === CUT.zoom ? 'on' : ''); zbox.appendChild(b); });
    cutCtl.append(mbox, hint,
      sl('Brush', 1, 15, 0.5, CUT.brush * 100, v => Math.round(v) + '%', v => { CUT.brush = v / 100; }),
      sl('Colour match', 2, 60, 1, CUT.tol, v => v, v => { CUT.tol = v; clearTimeout(tolT); tolT = setTimeout(() => { if (CUT.auto) { cutSave(); CUT.mask = PP.autoCut(CUT.src, CUT.tol, CUT.bg); cutPaint(); } }, 120); }),
      sl('Trim edge', 0, 4, 1, CUT.erode, v => v, v => { CUT.erode = v; cutPaintSoon(); }),
      sl('Soft edge', 0, 6, 0.5, CUT.soft, v => v, v => { CUT.soft = v; cutPaintSoon(); }),
      el('div', { class: 'ps-row' }, [el('span', { class: 'ps-k', text: 'Zoom' }), el('div', { class: 'ps-v' }, [zbox])]),
      el('div', { class: 'ps-dlg-acts' }, [el('button', { type: 'button', class: 'ps-btn ps-mini ps-strong ps-aibtn', id: 'psCutAi', onclick: aiCut, html: 'Smart cut-out (AI)' }), el('span', { class: 'ps-hint', id: 'psCutAiNote', text: 'Finds the person or object for you. Needs to download a model (about 45 MB) the first time. Your photo stays on this device.' })]),
      acts);
    cutOv.style.touchAction = cutCv.style.touchAction = CUT.mode === 'pan' ? 'auto' : 'none';
    cutHint();
  }
  function cutHint() {
    const h = $('#psCutHint'); if (!h) return;
    h.textContent = ({
      keep: 'Draw a line over the person or thing you want to keep. Then draw over the background with “Remove”.',
      remove: 'Draw a line over the background you want gone. Do “Keep” first, then this.',
      erase: 'Rub away anything left over.', restore: 'Rub to bring back anything cut by mistake.',
      pick: 'Tap the colour you want removed (sky, wall, backdrop).', pan: 'Drag to look around when zoomed in.'
    })[CUT.mode] + (CUT.auto && CUT.mode !== 'pan' ? ' A plain background was found and removed already.' : '');
  }

  /* drawing on the picture */
  (function () {
    let down = false, last = null, stroked = false;
    const pos = e => { const r = cutOv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * CUT.W, y: (e.clientY - r.top) / r.height * CUT.H }; };
    const dab = (a, b) => {
      const m = CUT.mode, rad = Math.max(2, CUT.brush * Math.max(CUT.W, CUT.H) / 2);
      if (m === 'erase' || m === 'restore') {
        const v = m === 'restore' ? 255 : 0, n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / (rad / 3)));
        for (let s = 0; s <= n; s++) {
          const cx = a.x + (b.x - a.x) * s / n, cy = a.y + (b.y - a.y) * s / n;
          const x0 = Math.max(0, Math.floor(cx - rad)), x1 = Math.min(CUT.W - 1, Math.ceil(cx + rad)), y0 = Math.max(0, Math.floor(cy - rad)), y1 = Math.min(CUT.H - 1, Math.ceil(cy + rad));
          for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= rad * rad) CUT.mask[y * CUT.W + x] = v;
        }
        cutPaint(true, { x0: Math.min(a.x, b.x) - rad - 1, y0: Math.min(a.y, b.y) - rad - 1, x1: Math.max(a.x, b.x) + rad + 1, y1: Math.max(a.y, b.y) + rad + 1 });
      } else {
        const c = (m === 'keep' ? CUT.keepCv : CUT.remCv), g = c.getContext('2d'), sx = c.width / CUT.W;
        g.strokeStyle = g.fillStyle = m === 'keep' ? '#1E9E4A' : '#C0392B'; g.lineCap = g.lineJoin = 'round'; g.lineWidth = Math.max(2, rad * 0.7 * sx * 2);
        g.beginPath(); g.moveTo(a.x * sx, a.y * sx); g.lineTo(b.x * sx + 0.01, b.y * sx); g.stroke();
        CUT.marks = true; cutOverlay();
      }
    };
    cutOv.addEventListener('pointerdown', e => {
      if (!CUT || CUT.mode === 'pan') return;
      e.preventDefault(); const p = pos(e);
      if (CUT.mode === 'pick') {
        const x = Math.min(CUT.W - 1, Math.max(0, p.x | 0)), y = Math.min(CUT.H - 1, Math.max(0, p.y | 0)), j = (y * CUT.W + x) * 4, d = CUT.src.data;
        CUT.bg = [d[j], d[j + 1], d[j + 2]]; cutBusy('Working…'); setTimeout(() => { if (!CUT) return; cutSave(); CUT.mask = PP.autoCut(CUT.src, CUT.tol, CUT.bg, [y * CUT.W + x]); CUT.auto = true; cutPaint(); cutBusy(''); }, 20); return;
      }
      down = true; stroked = false; last = p; cutOv.setPointerCapture(e.pointerId);
      if (CUT.mode === 'erase' || CUT.mode === 'restore') cutSave();
      dab(p, p); stroked = true;
    });
    cutOv.addEventListener('pointermove', e => { if (!down) return; e.preventDefault(); const p = pos(e); dab(last, p); last = p; });
    const end = () => {
      if (!down) return; down = false;
      const scr = CUT.mode === 'keep' || CUT.mode === 'remove';
      if (scr) cutBusy('Working…');
      setTimeout(() => { if (!CUT) return; if (scr && cutRunScribble()) CUT.auto = false; cutPaint(); if (scr) cutBusy(''); }, 20);
    };
    cutOv.addEventListener('pointerup', end); cutOv.addEventListener('pointercancel', end);
    window.addEventListener('resize', () => { if (CUT && cutDlg.open) cutFit(); });
  })();

  /* ---------- smart (AI) cut-out: runs in the browser, the photo is never uploaded ---------- */
  let aiModel = null;
  async function aiLoad(say) {
    if (aiModel) return aiModel;
    const T = await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.3.3/+esm');
    T.env.allowLocalModels = false;
    const id = 'briaai/RMBG-1.4';
    const cb = d => { if (d && d.status === 'progress' && d.total) say('Downloading the AI model (first time only)… ' + Math.round(d.loaded / d.total * 100) + '%'); };
    say('Downloading the AI model (about 45 MB, first time only)…');
    let model;
    try { model = await T.AutoModel.from_pretrained(id, { config: { model_type: 'custom' }, dtype: 'q8', progress_callback: cb }); }
    catch (e) { model = await T.AutoModel.from_pretrained(id, { config: { model_type: 'custom' }, progress_callback: cb }); }
    const processor = await T.AutoProcessor.from_pretrained(id, { config: { do_normalize: true, do_pad: false, do_rescale: true, do_resize: true,
      image_mean: [0.5, 0.5, 0.5], feature_extractor_type: 'ImageFeatureExtractor', image_std: [1, 1, 1], resample: 2, rescale_factor: 0.00392156862745098, size: { width: 1024, height: 1024 } } });
    return (aiModel = { T, model, processor });
  }
  async function aiCut() {
    const note = $('#psCutAiNote'), btnAi = $('#psCutAi'); if (!CUT) return;
    const say = t => { note.textContent = t; };
    btnAi.disabled = true;
    try {
      const { T, model, processor } = await aiLoad(say);
      say('Finding the subject…');
      const c = document.createElement('canvas'); c.width = CUT.W; c.height = CUT.H;
      c.getContext('2d').putImageData(CUT.src, 0, 0);
      const image = await T.RawImage.fromCanvas(c);
      const { pixel_values } = await processor(image);
      const { output } = await model({ input: pixel_values });
      const m = await T.RawImage.fromTensor(output[0].mul(255).to('uint8')).resize(CUT.W, CUT.H);
      if (!CUT) return;
      cutSave();
      for (let i = 0, n = CUT.W * CUT.H; i < n; i++) CUT.mask[i] = m.data[i] > 127 ? 255 : 0;
      CUT.auto = false; cutPaint(); say('Done. Touch it up with Erase / Bring back if needed.');
    } catch (e) {
      say('The AI cut-out could not run (' + String((e && e.message) || e).slice(0, 80) + '). It needs a connection the first time. The Keep / Remove tools work without one.');
    } finally { btnAi.disabled = false; }
  }

  function applyCut() {
    if (!CUT) return;
    const { W, H, src, it } = CUT, a = CUT.alpha || cutAlpha(CUT.mask);
    let x0 = W, y0 = H, x1 = -1, y1 = -1;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (a[y * W + x] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) { alert('Nothing is left of the picture. Use “Whole picture back” and try again.'); return; }
    x0 = Math.max(0, x0 - 2); y0 = Math.max(0, y0 - 2); x1 = Math.min(W - 1, x1 + 2); y1 = Math.min(H - 1, y1 + 2);
    const cw = x1 - x0 + 1, ch = y1 - y0 + 1, out = document.createElement('canvas'); out.width = cw; out.height = ch;
    const full = document.createElement('canvas'); full.width = W; full.height = H;
    const id = new ImageData(new Uint8ClampedArray(src.data), W, H);
    for (let i = 0, n = W * H; i < n; i++) id.data[i * 4 + 3] = Math.round(id.data[i * 4 + 3] * a[i] / 255);
    full.getContext('2d').putImageData(id, 0, 0);
    out.getContext('2d').drawImage(full, x0, y0, cw, ch, 0, 0, cw, ch);
    const url = out.toDataURL('image/png');
    addAsset(url).then(k => {
      if (!it.orig) { it.orig = CUT.key; it.cutPrev = { x: it.x, y: it.y, w: it.w, h: it.h, fit: it.fit, radius: it.radius, bw: it.bw }; }
      const cx = it.x + it.w / 2, cy = it.y + it.h / 2, box = it.cutPrev || { w: it.w, h: it.h }, r = cw / ch;
      let nw = box.w, nh = nw / r; if (nh > box.h) { nh = box.h; nw = nh * r; }
      it.asset = k; it.w = nw; it.h = nh; it.x = cx - nw / 2; it.y = cy - nh / 2;
      it.fit = 'contain'; it.radius = 0; it.bw = 0; it.zoom = 1; it.ox = 0; it.oy = 0;
      cutDlg.close ? cutDlg.close() : cutDlg.removeAttribute('open'); CUT = null;
      commit(); schedule(); refreshProps();
    });
  }
  $('#psCutApply').addEventListener('click', applyCut);
  $('#psCutCancel').addEventListener('click', () => { cutDlg.close ? cutDlg.close() : cutDlg.removeAttribute('open'); CUT = null; });

  /* ---------- convert a picture to SVG ---------- */
  const svgDlg = $('#psSvgDlg'), svgPrev = $('#psSvgPrev'), svgCtl = $('#psSvgCtl'), svgInfo = $('#psSvgInfo');
  let SV = null;
  function openSvg(it) {
    const im = imgs[it.asset];
    if (!im || !im.complete || !im.naturalWidth) { alert('The picture is still loading. Try again in a moment.'); return; }
    SV = { it, im, mode: 'colour', colours: 6, detail: 500, threshold: 128, invert: false, speckle: 8, text: '' };
    buildSvgCtl(); runSvg();
    svgDlg.showModal ? svgDlg.showModal() : svgDlg.setAttribute('open', '');
  }
  let svT = 0;
  function runSvg() {
    clearTimeout(svT);
    svgInfo.textContent = 'Working…';
    svT = setTimeout(() => {
      if (!SV) return;
      const k = Math.min(1, SV.detail / Math.max(SV.im.naturalWidth, SV.im.naturalHeight));
      const W = Math.max(8, Math.round(SV.im.naturalWidth * k)), H = Math.max(8, Math.round(SV.im.naturalHeight * k));
      const c = document.createElement('canvas'); c.width = W; c.height = H;
      const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(SV.im, 0, 0, W, H);
      try {
        SV.text = PP.traceSvg(g.getImageData(0, 0, W, H), { mode: SV.mode, colours: SV.colours, threshold: SV.threshold, invert: SV.invert, speckle: SV.speckle * (W / 500) });
      } catch (e) { svgInfo.textContent = 'Could not convert this picture.'; return; }
      svgPrev.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(SV.text);
      svgInfo.textContent = 'Size of the SVG: ' + (SV.text.length / 1024 < 10 ? (SV.text.length / 1024).toFixed(1) : Math.round(SV.text.length / 1024)) + ' KB. Every colour in it can be changed afterwards.';
    }, 60);
  }
  function buildSvgCtl() {
    svgCtl.textContent = '';
    const sl = (label, min, max, step, val, fmt, on) => {
      const out = el('span', { class: 'ps-num', text: fmt(val) }), r = el('input', { type: 'range', min, max, step, value: val, 'aria-label': label });
      r.addEventListener('input', () => { const v = parseFloat(r.value); out.textContent = fmt(v); on(v); runSvg(); });
      return el('div', { class: 'ps-row' }, [el('span', { class: 'ps-k', text: label }), el('div', { class: 'ps-v' }, [el('div', { class: 'ps-slider' }, [r, out])])]);
    };
    const mbox = el('div', { class: 'ps-seg' });
    [['colour', 'Colours', 'Keeps the colours, like a flat illustration'], ['line', 'Black line art', 'One colour, good for logos, signatures and drawings']].forEach(([m, l, t]) => {
      const b = btn(l, () => { SV.mode = m; [...mbox.children].forEach(c => c.classList.toggle('on', c === b)); buildSvgCtl(); runSvg(); }, SV.mode === m ? 'on' : '', t); mbox.appendChild(b);
    });
    svgCtl.appendChild(el('div', { class: 'ps-row' }, [el('span', { class: 'ps-k', text: 'Style' }), el('div', { class: 'ps-v' }, [mbox])]));
    if (SV.mode === 'colour') svgCtl.appendChild(sl('Colours', 2, 12, 1, SV.colours, v => v, v => { SV.colours = v; }));
    else {
      svgCtl.appendChild(sl('Darkness', 40, 215, 1, SV.threshold, v => Math.round((v - 40) / 175 * 100) + '%', v => { SV.threshold = v; }));
      const ib = btn('Light on dark (swap)', () => { SV.invert = !SV.invert; ib.classList.toggle('on', SV.invert); runSvg(); }, SV.invert ? 'on' : ''); 
      svgCtl.appendChild(el('div', { class: 'ps-row' }, [el('span', { class: 'ps-k', text: 'Swap' }), el('div', { class: 'ps-v' }, [ib])]));
    }
    svgCtl.appendChild(sl('Detail', 250, 900, 10, SV.detail, v => v < 400 ? 'Simple' : v < 650 ? 'Medium' : 'Fine', v => { SV.detail = v; }));
    svgCtl.appendChild(sl('Ignore specks', 0, 60, 1, SV.speckle, v => v, v => { SV.speckle = v; }));
  }
  const svgClose = () => { svgDlg.close ? svgDlg.close() : svgDlg.removeAttribute('open'); SV = null; };
  $('#psSvgCancel').addEventListener('click', svgClose);
  $('#psSvgDownload').addEventListener('click', () => { if (SV && SV.text) downloadSvg(SV.text, 'poster-picture'); });
  $('#psSvgApply').addEventListener('click', () => {
    if (!SV || !SV.text) return; const it = SV.it, text = SV.text;
    const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(PP.svgPrepare(text));
    addAsset(url).then(k => {
      if (!it.rasterOf) it.rasterOf = it.asset;
      it.asset = k; it.fit = 'contain'; it.zoom = 1; it.ox = 0; it.oy = 0; it.vc = {};
      svgClose(); commit(); schedule(); refreshProps();
    });
  });
  function downloadSvg(text, name) {
    const a = el('a', { href: URL.createObjectURL(new Blob([text], { type: 'image/svg+xml' })), download: name + '.svg' });
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  function backToPicture(it) {
    if (!it.rasterOf) return; it.asset = it.rasterOf; delete it.rasterOf; delete it.vc; it.fit = 'cover';
    commit(); schedule(); refreshProps();
  }

  function pickFile(sel) { const f = $(sel); f.value = ''; f.click(); }
  $('#psFileImg').addEventListener('change', e => addImages(e.target.files));
  $('#psFileReplace').addEventListener('change', e => { const it = sel(); if (it && it.type === 'image' && e.target.files[0]) replaceImage(it, e.target.files[0]); });
  $('#psFileBg').addEventListener('change', e => {
    const f = e.target.files[0]; if (!f) return;
    readImageFile(f).then(addAsset).then(k => { doc.bg = { type: 'image', asset: k, color: doc.bg.color || '#FBF6EC', tint: '#FBF6EC', tintA: 0.2 }; commit(); schedule(); showPanel('background'); });
  });
  $('#psFileDesign').addEventListener('change', e => { const f = e.target.files[0]; if (f) importDesignFile(f); });

  function designFileBlob(rec) {
    return new Blob([JSON.stringify({ app: 'ranjithkb-poster-studio', v: 1, name: rec.name, doc: rec.doc, assets: rec.assets })], { type: 'application/json' });
  }
  const safeName = n => (n || 'poster').replace(/[^\p{L}\p{M}\p{N}\u200C\u200D _-]+/gu, '').trim().replace(/\s+/g, '-').slice(0, 60) || 'poster';
  function downloadBlob(blob, name) {
    const a = el('a', { href: URL.createObjectURL(blob), download: name });
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
  }
  function currentRec() { return { name: doc.name, doc: JSON.parse(snap()), assets: packAssets(doc) }; }
  function importDesignFile(f) {
    const fr = new FileReader();
    fr.onload = () => {
      try {
        const o = JSON.parse(fr.result);
        if (o.app !== 'ranjithkb-poster-studio' || !o.doc) throw new Error();
        saveNow();
        const d = Object.assign({}, o.doc, { id: uid(), assets: o.assets || {} });
        openDoc(d, true); closeDialogs(); setStatus('Design opened');
      } catch (e) { alert('That file is not a Poster Studio design.'); }
    };
    fr.readAsText(f);
  }
  function useAsTemplate(r) {
    saveNow();
    const d = Object.assign({}, JSON.parse(JSON.stringify(r.doc)), { id: uid(), assets: Object.assign({}, r.assets), tpl: false });
    d.name = r.name + ' — copy';
    openDoc(d, true); closeDialogs(); closeSheetsNarrow();
  }

  /* ---------------- My designs ---------------- */
  const ddlg = $('#psDesignsDlg');
  function openDesigns() {
    saveNow().then(() => dbAll()).then(all => {
      const list = $('#psDesignList'); list.innerHTML = '';
      all.sort((a, b) => b.updated - a.updated);
      if (!all.length) list.appendChild(el('p', { class: 'ps-hint', text: 'No saved designs yet.' }));
      all.forEach(r => {
        const card = el('div', { class: 'ps-dcard' + (r.id === doc.id ? ' cur' : '') }, [
          el('button', { type: 'button', class: 'ps-dthumb', 'aria-label': 'Open ' + r.name, onclick: () => r.tpl ? useAsTemplate(r) : openSaved(r.id) }, [el('img', { src: r.thumb, alt: '' })]),
          el('div', { class: 'ps-dmeta' }, [el('b', { text: (r.tpl ? '★ ' : '') + r.name }), el('small', { text: r.w + ' × ' + r.h + ' · ' + new Date(r.updated).toLocaleDateString() })]),
          el('div', { class: 'ps-dact' }, [
            btn(r.tpl ? 'Use' : 'Open', () => r.tpl ? useAsTemplate(r) : openSaved(r.id), 'ps-mini ps-strong'),
            btn('Copy', () => { const c = Object.assign({}, r, { id: uid(), name: r.name + ' — copy', tpl: false, updated: Date.now() }); dbPut(c).then(openDesigns); }, 'ps-mini'),
            btn(r.tpl ? 'Unstar' : 'Template', () => { r.tpl = !r.tpl; if (r.id === doc.id) doc.tpl = r.tpl; dbPut(r).then(openDesigns); }, 'ps-mini', 'Keep it as a starting point'),
            btn('File', () => downloadBlob(designFileBlob(r), safeName(r.name) + '.poster.json'), 'ps-mini', 'Save a design file to reuse or send'),
            btn('Delete', () => { if (confirm('Delete "' + r.name + '"? This cannot be undone.')) dbDel(r.id).then(() => { if (r.id === doc.id) openDoc(blankDoc(1080, 1080, null), true); openDesigns(); }); }, 'ps-mini ps-danger')
          ])]);
        list.appendChild(card);
      });
      if (!ddlg.open) ddlg.showModal ? ddlg.showModal() : ddlg.setAttribute('open', '');
    });
  }
  function openSaved(id) {
    saveNow().then(() => dbGet(id)).then(r => {
      if (!r) return;
      openDoc(Object.assign({}, r.doc, { id: r.id, assets: r.assets || {}, tpl: r.tpl }), false);
      closeDialogs();
    });
  }
  function closeDialogs() { document.querySelectorAll('dialog[open]').forEach(d => d.close()); }
  $('#psDesigns').addEventListener('click', openDesigns);
  $('#psNew').addEventListener('click', () => { saveNow(); openDoc(blankDoc(doc.w, doc.h, doc.phys), true); closeDialogs(); showPanel('templates'); });
  $('#psImport').addEventListener('click', () => pickFile('#psFileDesign'));
  $('#psSaveTpl').addEventListener('click', () => { doc.tpl = true; saveNow().then(openDesigns); setStatus('Saved as one of your templates'); });

  /* ---------------- export ---------------- */
  const xdlg = $('#psExportDlg');
  function exportOptions() {
    const box = $('#psExSize'); box.innerHTML = '';
    const fmt = $('#psExFmt').value;
    let opts = [];
    if (doc.phys) {
      const wi = inches(doc.phys.w, doc.phys.u), hi = inches(doc.phys.h, doc.phys.u);
      const cap = Math.min(Math.sqrt(MAX_AREA / (wi * hi)), MAX_SIDE / Math.max(wi, hi));
      [[72, 'Banner print'], [100, 'Good print'], [150, 'Sharp print'], [300, 'Best print']].forEach(([d, n]) => {
        if (d <= cap + 1) opts.push({ label: n + ' · ' + d + ' dpi', w: Math.round(wi * d), h: Math.round(hi * d) });
      });
      if (!opts.length || opts[opts.length - 1].label.indexOf('300') < 0) {
        const d = Math.floor(cap);
        if (!opts.find(o => Math.abs(o.w - wi * d) < 2)) opts.push({ label: 'Largest this device can make · ' + d + ' dpi', w: Math.round(wi * d), h: Math.round(hi * d) });
      }
    } else {
      [[1, 'Standard'], [2, 'Extra sharp']].forEach(([m, n]) => {
        const s = Math.min(m, Math.sqrt(MAX_AREA / (doc.w * doc.h)));
        opts.push({ label: n + ' · ' + Math.round(doc.w * s) + ' × ' + Math.round(doc.h * s) + ' px', w: Math.round(doc.w * s), h: Math.round(doc.h * s) });
      });
    }
    opts.forEach((o, i) => box.appendChild(el('option', { value: i, text: o.label + (doc.phys ? ' (' + o.w + ' × ' + o.h + ' px)' : ''), selected: i === (doc.phys ? Math.min(2, opts.length - 1) : 0) ? '' : null })));
    box._opts = opts;
    $('#psExShare').hidden = !(navigator.canShare && fmt !== 'pdf');
  }
  $('#psExFmt').addEventListener('change', exportOptions);
  $('#psDownload').addEventListener('click', () => {
    stopEdit(); exportOptions();
    xdlg.showModal ? xdlg.showModal() : xdlg.setAttribute('open', '');
  });

  async function renderExport() {
    const o = $('#psExSize')._opts[$('#psExSize').value];
    await Promise.all(fontsOf(doc).map(PosterFonts.load));
    if (document.fonts && document.fonts.ready) await document.fonts.ready;
    await loadAssetImgs(doc.assets);
    await vectorsReady(doc);
    const c = document.createElement('canvas'); c.width = o.w; c.height = o.h;
    renderDoc(c.getContext('2d'), doc, o.w / doc.w, { exporting: true });
    return c;
  }
  const toBlob = (c, type, q) => new Promise(res => c.toBlob(res, type, q));
  async function doExport(share) {
    const fmt = $('#psExFmt').value, b = share ? $('#psExShare') : $('#psExGo');
    const old = b.textContent; b.disabled = true; b.textContent = 'Preparing…';
    try {
      const c = await renderExport();
      const name = safeName(doc.name);
      if (fmt === 'pdf') {
        if (!window.jspdf) await loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js');
        const { jsPDF } = window.jspdf;
        const wmm = doc.phys ? inches(doc.phys.w, doc.phys.u) * 25.4 : doc.w * 0.264583, hmm = doc.phys ? inches(doc.phys.h, doc.phys.u) * 25.4 : doc.h * 0.264583;
        const pdf = new jsPDF({ orientation: wmm > hmm ? 'l' : 'p', unit: 'mm', format: [wmm, hmm], compress: true });
        pdf.addImage(c.toDataURL('image/jpeg', 0.93), 'JPEG', 0, 0, wmm, hmm, undefined, 'FAST');
        downloadBlob(pdf.output('blob'), name + '.pdf');
      } else {
        const type = fmt === 'jpg' ? 'image/jpeg' : 'image/png';
        const blob = await toBlob(c, type, 0.93);
        if (!blob) throw new Error('This device ran out of memory making the image. Try a smaller size.');
        const fname = name + (fmt === 'jpg' ? '.jpg' : '.png');
        if (share) {
          const file = new File([blob], fname, { type });
          if (navigator.canShare({ files: [file] })) await navigator.share({ files: [file], title: doc.name });
          else downloadBlob(blob, fname);
        } else downloadBlob(blob, fname);
      }
      setStatus('Downloaded');
    } catch (e) { if (e && e.name !== 'AbortError') alert(e.message || 'Something went wrong.'); }
    b.disabled = false; b.textContent = old;
  }
  $('#psExGo').addEventListener('click', () => doExport(false));
  $('#psExShare').addEventListener('click', () => doExport(true));
  $('#psExFile').addEventListener('click', () => downloadBlob(designFileBlob(currentRec()), safeName(doc.name) + '.poster.json'));

  /* ---------------- top bar ---------------- */
  $('#psUndo').addEventListener('click', undo);
  $('#psRedo').addEventListener('click', redo);
  $('#psZoomIn').addEventListener('click', () => setZoom(zoom * 1.2));
  $('#psZoomOut').addEventListener('click', () => setZoom(zoom / 1.2));
  $('#psZoomV').addEventListener('click', () => { fitMode = true; fitIfNeeded(); schedule(); });
  $('#psName').addEventListener('change', e => { doc.name = e.target.value.trim() || 'Untitled poster'; commit(); });
  $('#psFocus').addEventListener('click', () => {
    root.classList.toggle('is-focus');
    document.documentElement.classList.toggle('ps-locked', root.classList.contains('is-focus'));
    $('#psFocus').textContent = root.classList.contains('is-focus') ? 'Exit full screen' : 'Full screen';
    setTimeout(() => { layoutMode(); fitMode = true; fitIfNeeded(); schedule(); }, 30);
  });
  document.querySelectorAll('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d) d.close(); }));
  document.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', () => b.closest('dialog').close()));

  /* ---------------- responsive ---------------- */
  const isNarrow = () => window.innerWidth < 900;
  function closeSheetsNarrow() { if (isNarrow()) root.classList.remove('panel-open', 'props-open'); }
  function layoutMode() {
    root.classList.toggle('is-narrow', isNarrow());
    const r = $('.ps-rail'); root.style.setProperty('--railh', (isNarrow() ? r.offsetHeight : 0) + 'px');
  }
  layoutMode();

  function refreshAll() {
    refreshProps(); schedule();
    if (panelName && root.classList.contains('panel-open')) showPanel(panelName);
  }

  /* ---------------- start ---------------- */
  PosterFonts.load('Manjari');
  let last = null; try { last = localStorage.getItem('ps-last'); } catch (e) {}
  (last ? dbGet(last).catch(() => null) : Promise.resolve(null)).then(r => {
    if (r) openDoc(Object.assign({}, r.doc, { id: r.id, assets: r.assets || {}, tpl: r.tpl }), false);
    else { openDoc(fromTemplate(POSTER_TEMPLATES[0]), true); }
    if (!isNarrow()) showPanel('templates');
    requestAnimationFrame(() => { fitMode = true; fitIfNeeded(); schedule(); });
  });
  window.__posterStudio = { get doc() { return doc; }, get sel() { return selId; }, get editing() { return editingId; } };
  window.addEventListener('pagehide', () => { if (doc) saveNow(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && doc) saveNow(); });
})();
