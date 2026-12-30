// ADDICTION · núcleo: pantalla, letras, imágenes, entradas y sonido
'use strict';
// BW x BH: el cuadro entero, según el formato elegido · W x H: el lugar donde está dibujando la escena (los menús, 416 x 224 en el medio; cada mitad de la partida, la mitad)
let W = 416, H = 224, BW = 416, BH = 224, OX = 0, OY = 0;
const $ = id => document.getElementById(id);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
// los colores de la interfaz: negro, petróleo, naranja quemado y crema · los de cada zona no pasan por acá
const TINTE = { ff48d0: 'e8512b', ff40c0: 'e8512b', ff70e0: 'f0875a', ff7ae0: 'f0875a', ff70d8: 'f0875a', ff90e8: 'e8a878', ff90e9: 'e8a878', ffa8f0: 'd2bf9c', ffb0f0: 'f3d9b8', ffb8f0: 'd2bf9c', ffc0f0: 'f3d9b8', ffe0ff: 'f0e4c8', e828b8: 'd8431c', c020a0: 'c23c18', d02040: '8f1420', '6a1890': '5a2414',
  '40f0ff': '66c4bc', '40e8ff': '58b4b0', '40d8ff': '58a8a8', '90f0ff': 'a4d8cc', a0f0ff: 'a4d8cc', '60e0ff': '80d0c4', '1c5a78': '1d4448', '8050ff': '34747a', b070ff: '3c7c80', a070ff: '3c7c80', a060ff: '3c7c80', '9a78ff': '3c7c80', '9070e0': '4c8486', c0a0ff: 'a4b8b0', d8b0ff: 'cfc0a0', d8c0ff: 'dccfae', e0c8ff: 'dccfae', e0d0ff: 'dccfae', eedcff: 'f0e4c8', c0a8f0: 'c8bc9c', b8a0e8: 'a89f86', a080d0: '8c9a94', a080e0: '8c9a94', a890e0: '8c9a94', '9080c0': '7c8a86', '8060c0': '6c7c78', a898c8: '8c9a94', '7a58d0': '3f686c', '7a50d0': '3f686c', '5a4890': '34484c', '5a2aa8': '2a5358', '3a1a70': '1a2c30', '2a1a50': '1a272b', '1a0838': '101a1e', '160838': '0f1a1e', '34246a': '1f3338', '0a0220': '07090c', '0c0428': '080d10', '07010f': '050709', '0a0218': '07080b', '05010d': '030406', '1c0c48': '12262b', '5a3ab0': '2c5458', '2a1268': '14323a', '0b0428': '070d11', '3a2a78': '24404a', '2a1c5c': '16282e', '1c1048': '122026', '3c2a7c': '2a4a50', '2c1c60': '1c343a', '0c0628': '060a0d', '1a0b46': '0e1b20', '211052': '132830', '7a4ad0': '2f6066', '3a6a90': '2c4c50', '6a58a0': '4c6466' };
const css = c => { const s = c.toString(16).padStart(6, '0'); return '#' + (TINTE[s] || s); }, tin = c => { const s = TINTE[c.toString(16).padStart(6, '0')]; return s ? parseInt(s, 16) : c; };
function mkCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; return [c, g]; }
const [buf, G0] = mkCanvas(W, H); let G = G0;
const Store = { mem: {}, get(k, d) { try { const v = localStorage.getItem('addprueba_' + k) ?? localStorage.getItem('addiction_' + k); return v === null ? this.mem[k] ?? d : JSON.parse(v); } catch (e) { return this.mem[k] ?? d; } }, set(k, v) { try { localStorage.setItem('addprueba_' + k, JSON.stringify(v)); delete this.mem[k]; } catch (e) { this.mem[k] = v; /* sin guardado: dura lo que dura la partida */ } } };
const OPT = Object.assign({ lang: 'es', mus: 8, sfx: 5, tv: 3, mode: 0, cc: 1, traf: 2, cam: 0, gear: 0, zoneMus: false, rumble: true, intro: true, gfx: 0, items: true, riv: true, help: true, fmt: 0, temb: 1, det: 2, vol: 1, avis: false, asis: false, mot: true, viz: -1, vizp: true }, Store.get('opt', {}));
if (!OPT.v || OPT.v < 2) { OPT.v = 2; OPT.tv = 3; delete OPT.diff; Store.set('opt', OPT); }   // v0.2: VHS por defecto
if (OPT.v < 3) { OPT.v = 3; OPT.sfx = 5; OPT.mus = 8; Store.set('opt', OPT); }   // v0.14: efectos en 5 y música en 8
LANG = OPT.lang;
const saveOpt = () => { LANG = OPT.lang; Store.set('opt', OPT); Snd.vol(); };

// ---------- formato de pantalla ----------
const FORMS = [{ n: { es: 'COMPLETA', en: 'FILL' } }, { n: { es: 'ARCADE 13:7', en: 'ARCADE 13:7' }, w: 416, h: 224 }, { n: { es: 'HD 16:9', en: 'HD 16:9' }, w: 416, h: 234 }, { n: { es: 'ULTRA 21:9', en: 'ULTRA 21:9' }, w: 522, h: 224 }, { n: { es: 'RETRO 4:3', en: 'RETRO 4:3' }, w: 416, h: 312 }];
const Marco = {
  // las escenas con full usan todo el cuadro; las demás, el centro
  de(s) { const f = !s || s.full; W = f ? BW : 416; H = f ? BH : 224; OX = f ? 0 : (BW - 416) >> 1; OY = f ? 0 : (BH - 224) >> 1; G.setTransform(1, 0, 0, 1, OX, OY); },
  en(s, fn) { const a = W, b = H, c = OX, d = OY; this.de(s); try { return fn(); } finally { W = a; H = b; OX = c; OY = d; G.setTransform(1, 0, 0, 1, c, d); } },
  talla(a) { const F = FORMS[OPT.fmt | 0]; if (F?.w) return [F.w, F.h]; const p = v => Math.round(v / 2) * 2; return a >= 13 / 7 ? [Math.min(540, p(224 * a)), 224] : [416, Math.min(312, p(416 / a))]; },
  pon(w, h) { BW = w; BH = h; buf.width = w; buf.height = h; G0.imageSmoothingEnabled = false; for (const f of this.al) f(); Scene.cur?.talla?.(); for (const q of Scene.st) q.s?.talla?.(); this.de(Scene.cur); }, al: [], lleno: 0,   // al: lo que cambia de tamaño con el cuadro
};
// ---------- pantalla ----------
let GT = 0;   // cuadros mostrados (lo usan los filtros)
const rndi = (a, b) => Math.floor(rnd(a, b + 1)), pick = a => a[Math.floor(Math.random() * a.length)], chance = p => Math.random() < p;
const FILTER_OK = (() => { try { const g = document.createElement('canvas').getContext('2d'); g.filter = 'blur(1px)'; return g.filter === 'blur(1px)'; } catch (e) { return false; } })();
const TVN = { es: ['NINGUNO', 'SCANLINES', 'CRT', 'VHS', 'LCD', 'SUAVIZADO', 'NEÓN', 'PORTÁTIL', 'CINTA GASTADA', 'DATAMOSH', 'FILM ANIME 90S'], en: ['NONE', 'SCANLINES', 'CRT', 'VHS', 'LCD', 'SMOOTH', 'NEON', 'POCKET', 'WORN TAPE', 'DATAMOSH', '90S ANIME FILM'] };
const View = {
  cv: null, g: null, x: 0, y: 0, s: 1, k: 1, pats: {}, frame: null, tints: null, src: null,   // src: otra imagen para mostrar en lugar del cuadro del juego (la intro)
  init() { this.cv = $('pantalla'); this.g = this.cv.getContext('2d'); this.disp = document.createElement('canvas'); this.dctx = this.disp.getContext('2d'); addEventListener('resize', () => this.fit()); this.fit(); },
  fit() {
    const dpr = Math.min(3, devicePixelRatio || 1), w = Math.max(1, Math.round(innerWidth * dpr)), h = Math.max(1, Math.round(innerHeight * dpr));
    this.cv.width = w; this.cv.height = h; const [bw, bh] = Marco.talla(w / h); if (bw !== BW || bh !== BH) Marco.pon(bw, bh); let s = Math.min(w / BW, h / BH); if (s >= 3 && OPT.fmt && !Full.on() && !matchMedia('(pointer: coarse)').matches) s = Math.floor(s * 4) / 4; this.s = s; this.x = Math.round((w - BW * s) / 2); this.y = Math.round((h - BH * s) / 2); this.dpr = dpr;
    this.k = clamp(Math.round(s), 1, this.kMax || (matchMedia('(pointer: coarse)').matches ? 3 : 4)); this.disp.width = BW * this.k; this.disp.height = BH * this.k; this.pats = {}; this.frame = null; this.tints = null; this.moshKey = 0;
  },
  // si el equipo no llega con el filtro puesto, baja la resolución del filtro (no la del juego)
  watch(d) { if (d > 90 || !(OPT.tv | 0)) return; this.ema = (this.ema ?? 16) * .97 + d * .03; if (++this.wn > 240 && this.ema > 22 && this.k > 2) { this.kMax = this.k - 1; this.ema = 16; this.wn = 0; this.fit(); } }, wn: 0,
  pat(name, w, h, draw) { if (!this.pats[name]) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')); this.pats[name] = this.dctx.createPattern(c, 'repeat'); } return this.pats[name]; },
  flip() {
    GT++; const g = this.g, w = Math.round(BW * this.s), h = Math.round(BH * this.s), tv = OPT.tv | 0; g.fillStyle = '#030406'; g.fillRect(0, 0, this.cv.width, this.cv.height); if (tv === 0) { g.imageSmoothingEnabled = false; g.drawImage(this.src || buf, this.x, this.y, w, h); return; }
    const d = this.dctx, DW = this.disp.width, DH = this.disp.height; let tgt = d; if (tv === 10) { const c = FILM.draw(this.src || buf, DW, DH, this.k); if (c) { g.imageSmoothingEnabled = w !== DW; g.imageSmoothingQuality = 'high'; g.drawImage(c, this.x, this.y, w, h); return; } }
    if (tv === 2 || tv === 3 || tv >= 8) { if (!this.frame) { this.frame = document.createElement('canvas'); this.frame.width = DW; this.frame.height = DH; this.fctx = this.frame.getContext('2d'); } tgt = this.fctx; }
    tgt.setTransform(1, 0, 0, 1, 0, 0); tgt.globalAlpha = 1; tgt.globalCompositeOperation = 'source-over'; tgt.imageSmoothingEnabled = tv === 5 || tv === 6; tgt.imageSmoothingQuality = 'high'; tgt.drawImage(this.src || buf, 0, 0, DW, DH); d.setTransform(1, 0, 0, 1, 0, 0); d.globalAlpha = 1; d.globalCompositeOperation = 'source-over';
    if (tv === 1) this.scanlines(d, .32); else if (tv === 2) this.crt(d, DW, DH); else if (tv === 3) this.vhs(d, DW, DH); else if (tv === 4) this.lcd(d, DW, DH); else if (tv === 6) this.neon(d, DW, DH); else if (tv === 7) this.pocket(d, DW, DH); else if (tv === 8) this.worn(d, DW, DH); else if (tv === 9) this.mosh(d, DW, DH); else if (tv === 10) FILM.plain(d, this.frame, DW, DH, this.k);
    g.imageSmoothingEnabled = w !== DW; g.imageSmoothingQuality = 'high'; g.drawImage(this.disp, this.x, this.y, w, h);
  },
  // ---- los filtros de tele de Prophecy
  scanlines(d, a) {
    if (this.k < 2) return;
    const k = this.k;
    d.fillStyle = this.pat('scan' + a, 1, k, g => { g.fillStyle = `rgba(0,0,0,${a})`; g.fillRect(0, k - Math.max(1, k >> 1), 1, Math.max(1, k >> 1)); });
    d.fillRect(0, 0, this.disp.width, this.disp.height);
  },
  crt(d, DW, DH) {
    const F = this.frame, k = this.k;
    d.globalCompositeOperation = 'source-over'; d.fillStyle = '#000'; d.fillRect(0, 0, DW, DH);
    d.imageSmoothingEnabled = true;
    const N = 56, sh = DH / N;
    for (let i = 0; i < N; i++) { const yc = ((i + 0.5) / N) * 2 - 1, s = 1 - 0.045 * yc * yc, w = DW * s; d.drawImage(F, 0, i * sh, DW, sh, (DW - w) / 2, i * sh, w, sh + 1); }
    if (FILTER_OK) { d.save(); d.globalCompositeOperation = 'screen'; d.globalAlpha = 0.32; d.filter = `blur(${Math.max(2, k * 1.6)}px)`; d.drawImage(F, 0, 0); d.restore(); }
    if (k >= 2) {
      d.save(); d.globalCompositeOperation = 'multiply';
      d.fillStyle = this.pat('mask', 3, 1, g => { g.fillStyle = '#ffb0b0'; g.fillRect(0, 0, 1, 1); g.fillStyle = '#b0ffb0'; g.fillRect(1, 0, 1, 1); g.fillStyle = '#b0b0ff'; g.fillRect(2, 0, 1, 1); });
      d.fillRect(0, 0, DW, DH); d.restore();
    }
    this.scanlines(d, 0.28);
    const g = d.createRadialGradient(DW / 2, DH / 2, DH * 0.5, DW / 2, DH / 2, DH * 1.16);   // más abierto que en Prophecy: acá la pantalla es ancha y el tablero va en las puntas
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.6)');
    d.fillStyle = g; d.fillRect(0, 0, DW, DH);
    d.fillStyle = '#000'; d.beginPath(); d.rect(0, 0, DW, DH);
    const r = k * 12, x0 = DW * 0.012, y0 = DH * 0.012, x1 = DW - x0, y1 = DH - y0;
    d.moveTo(x0 + r, y0); d.arcTo(x1, y0, x1, y1, r); d.arcTo(x1, y1, x0, y1, r); d.arcTo(x0, y1, x0, y0, r); d.arcTo(x0, y0, x1, y0, r); d.closePath();
    d.fill('evenodd');
  },
  // VHS: base suave siempre; los glitches (tracking, tirón, salto, croma, nieve) llegan al azar cada tanto
  vhsEv: null, vhsNext: 0,
  vhs(d, DW, DH) {
    const F = this.frame, k = this.k;
    if (!this.vhsNext) this.vhsNext = GT + 240 + rndi(0, 400);
    if (!this.vhsEv && GT >= this.vhsNext) {
      const type = pick(['track', 'track', 'tear', 'tear', 'hop', 'chroma', 'snow']);
      const dur = { track: rndi(50, 110), tear: rndi(5, 14), hop: rndi(3, 7), chroma: rndi(8, 20), snow: rndi(4, 10) }[type];
      this.vhsEv = { type, t0: GT, dur, y: rnd(0.1, 0.9), dir: chance(0.5) ? 1 : -1 };
      // a veces vienen de a dos seguidos, casi siempre hay pausa larga
      this.vhsNext = GT + (chance(0.18) ? rndi(20, 60) : rndi(360, 1100));
    }
    const ev = this.vhsEv, et = ev ? (GT - ev.t0) / ev.dur : 0;
    if (ev && et >= 1) this.vhsEv = null;
    const o = Math.max(1, Math.round(k * (ev && ev.type === 'chroma' ? 2.2 : 0.7)));
    if (!this.tints || this.tints[0].width !== DW) this.tints = [0, 1, 2].map(() => { const c = document.createElement('canvas'); c.width = DW; c.height = DH; return c; });
    const cols = ['#ff0000', '#00ff00', '#0000ff'];
    this.tints.forEach((c, i) => { const g = c.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.drawImage(F, 0, 0); g.globalCompositeOperation = 'multiply'; g.fillStyle = cols[i]; g.fillRect(0, 0, DW, DH); });
    d.globalCompositeOperation = 'source-over'; d.fillStyle = '#000'; d.fillRect(0, 0, DW, DH);
    const hop = ev && ev.type === 'hop' ? Math.round(rnd(-6, 6) * k) : 0;
    d.globalCompositeOperation = 'lighter';
    d.drawImage(this.tints[0], -o, hop); d.drawImage(this.tints[1], 0, hop); d.drawImage(this.tints[2], o, hop + Math.round(k * 0.3));
    d.globalCompositeOperation = 'source-over';
    if (ev && this.vhsEv) {
      if (ev.type === 'tear') {
        const n = rndi(1, 3);
        for (let i = 0; i < n; i++) { const y = (ev.y * DH + rnd(-30, 30) * k) | 0, h = (rnd(4, 18) * k) | 0; d.drawImage(F, 0, y, DW, h, rnd(-14, 14) * k * (1 - et), y, DW, h); }
      }
      if (ev.type === 'track') {
        const by = ev.dir > 0 ? -20 * k + et * (DH + 40 * k) : DH + 20 * k - et * (DH + 40 * k), bh = 5 * k;
        d.drawImage(F, 0, by - 3 * k, DW, 10 * k, rnd(-4, 4) * k, by - 3 * k, DW, 10 * k);
        d.globalAlpha = 0.16; d.fillStyle = '#fff'; d.fillRect(0, by, DW, bh);
        d.globalAlpha = 0.4; for (let i = 0; i < 36; i++) { d.fillStyle = Math.random() < 0.5 ? '#fff' : '#777'; d.fillRect(Math.random() * DW, by + Math.random() * bh, rnd(2, 12) * k, 1); }
      }
      if (ev.type === 'snow') { d.globalAlpha = 0.22; for (let i = 0; i < 700; i++) { d.fillStyle = Math.random() < 0.5 ? '#fff' : '#000'; d.fillRect(Math.random() * DW, Math.random() * DH, rnd(1, 4) * k, Math.max(1, k / 2)); } }
      d.globalAlpha = 1;
    }
    // grano mínimo constante
    d.globalAlpha = 0.05; for (let i = 0; i < 70; i++) { d.fillStyle = Math.random() < 0.5 ? '#fff' : '#000'; d.fillRect(Math.random() * DW, Math.random() * DH, rnd(1, 3) * k, Math.max(1, k / 3)); }
    d.globalAlpha = 1;
    this.scanlines(d, 0.16);
  },
  // CINTA GASTADA: VHS de videoclub muy usada: colores corridos, imagen que ondula, banda de ruido que sube y colores lavados
  worn(d, DW, DH) {
    const F = this.frame, k = this.k;
    if (!this.wornR) { this.wornR = document.createElement('canvas'); this.wornRX = this.wornR.getContext('2d'); this.wornC = document.createElement('canvas'); this.wornCX = this.wornC.getContext('2d'); }
    for (const [c, x, col] of [[this.wornR, this.wornRX, '#ff0000'], [this.wornC, this.wornCX, '#00ffff']]) {
      if (c.width !== DW || c.height !== DH) { c.width = DW; c.height = DH; }
      x.globalCompositeOperation = 'source-over'; x.drawImage(F, 0, 0); x.globalCompositeOperation = 'multiply'; x.fillStyle = col; x.fillRect(0, 0, DW, DH);
    }
    d.save(); d.fillStyle = '#000'; d.fillRect(0, 0, DW, DH);
    const N = 48, sh = DH / N, band = ((GT * 1.3) % (N + 12)) - 6;
    for (let i = 0; i < N; i++) {
      const near = Math.abs(i - band) < 3, off = (Math.sin(GT * 0.05 + i * 0.4) * 0.8 + (near ? (Math.random() * 2 - 1) * 6 : 0)) * k;
      d.globalCompositeOperation = 'source-over'; d.drawImage(this.wornC, 0, i * sh, DW, sh + 1, off, i * sh, DW, sh + 1);
      d.globalCompositeOperation = 'lighter'; d.drawImage(this.wornR, 0, i * sh, DW, sh + 1, off + 3 * k, i * sh, DW, sh + 1);
    }
    d.globalCompositeOperation = 'source-over';
    const by = band * sh; d.globalAlpha = 0.35; for (let j = 0; j < 30; j++) { d.fillStyle = Math.random() < 0.5 ? '#fff' : '#888'; d.fillRect(Math.random() * DW, by + Math.random() * sh * 5, (4 + Math.random() * 30) * k, k); }
    d.globalAlpha = 0.12; d.fillStyle = '#c8a070'; d.fillRect(0, 0, DW, DH);   // colores lavados, tirando a sepia
    d.restore();
    this.scanlines(d, 0.2);
  },
  // DATAMOSH (como al borrar los cuadros clave de un video): lo quieto queda congelado con la imagen vieja,
  // lo que se mueve arrastra los píxeles viejos en la dirección del movimiento y "florece"; cada 4 beats (un compás) entra un cuadro limpio
  mosh(d, DW, DH) {
    const F = this.frame, k = this.k;
    if (!this.moshC) { this.moshC = document.createElement('canvas'); this.moshX = this.moshC.getContext('2d'); this.moshS = document.createElement('canvas'); this.moshSX = this.moshS.getContext('2d', { willReadFrequently: true }); this.moshKey = 0; }
    const M = this.moshC, X = this.moshX, bs = 8 * k, cols = Math.ceil(DW / bs), rows = Math.ceil(DH / bs);
    if (M.width !== DW || M.height !== DH) { M.width = DW; M.height = DH; this.moshKey = 0; this.moshPrev = null; }
    const S = this.moshS; if (S.width !== cols || S.height !== rows) { S.width = cols; S.height = rows; this.moshPrev = null; }
    this.moshSX.imageSmoothingEnabled = true; this.moshSX.drawImage(F, 0, 0, cols, rows);
    let cur; try { cur = this.moshSX.getImageData(0, 0, cols, rows).data; } catch (e) { d.drawImage(F, 0, 0); return; }
    const prev = this.moshPrev; this.moshPrev = cur;
    const inGame = Scene.cur === Race || Scene.cur === Split;
    const camX = inGame ? -Cam.bg : 0, camDx = this.moshCam != null ? camX - this.moshCam : 0; this.moshCam = camX;
    const bn = Math.floor(Radio.beat()), beatKey = inGame && bn !== this.moshB && bn % 4 === 0; this.moshB = bn;
    if (!prev || GT >= this.moshKey || beatKey) { X.drawImage(F, 0, 0); this.moshKey = GT + 300 + Math.floor(Math.random() * 200); }
    else {
      const mvx = -Math.round(camDx * DW / BW), hud = DH * 44 / BH;
      for (let by = 0; by < rows; by++) for (let bx = 0; bx < cols; bx++) {
        const x = bx * bs, y = by * bs, i = (by * cols + bx) * 4;
        const diff = Math.abs(cur[i] - prev[i]) + Math.abs(cur[i + 1] - prev[i + 1]) + Math.abs(cur[i + 2] - prev[i + 2]);
        if (inGame && (y < hud || y > DH * (BH - 48) / BH)) { X.drawImage(F, x, y, bs, bs, x, y, bs, bs); continue; }   // el HUD del juego siempre se lee (v0.34: en el álbum y los menús, toda la pantalla)
        if (diff > 36) {   // algo se mueve acá: arrastra los píxeles viejos (vector de movimiento) en vez de mostrar los nuevos
          if (Math.random() < 0.3) { X.drawImage(F, x, y, bs, bs, x, y, bs, bs); continue; }
          const dx = mvx + Math.round(Math.sin(GT * 0.07 + by * 0.9) * k * 2), dy = Math.round(Math.cos(GT * 0.05 + bx * 0.6) * k * 1.5);
          if (x + dx < 0 || y + dy < 0 || x + dx + bs > DW || y + dy + bs > DH) continue;
          X.drawImage(M, x, y, bs, bs, x + dx, y + dy, bs, bs);
        } else if (Math.random() < 0.015) X.drawImage(F, x, y, bs, bs, x, y, bs, bs);   // lo quieto se actualiza muy de a poco
      }
      // cada tanto, una franja de bloques "rotos" que repite una fila
      if (Math.random() < 0.06) { const ry = Math.floor(Math.random() * rows) * bs; X.drawImage(M, 0, ry, DW, bs, Math.round((Math.random() * 2 - 1) * 6 * k), ry + bs, DW, bs * 2); }
    }
    d.fillStyle = '#000'; d.fillRect(0, 0, DW, DH); d.drawImage(M, 0, 0);
  },
  // NEÓN: suavizado + resplandor de las luces
  neon(d, DW, DH) {
    if (FILTER_OK) { d.save(); d.globalCompositeOperation = 'screen'; d.globalAlpha = 0.45; d.filter = `blur(${Math.max(2, this.k * 2)}px) brightness(1.2)`; d.drawImage(this.disp, 0, 0); d.restore(); }
    this.scanlines(d, 0.12);
  },
  // PORTÁTIL: monocromo verde de consola de bolsillo, con grilla de LCD
  pocket(d, DW, DH) {
    d.save(); d.globalCompositeOperation = 'color'; d.fillStyle = '#8bac0f'; d.fillRect(0, 0, DW, DH);
    d.globalCompositeOperation = 'multiply'; d.fillStyle = '#c4d88a'; d.fillRect(0, 0, DW, DH); d.restore();
    this.lcd(d, DW, DH);
  },
  lcd(d, DW, DH) {
    const k = this.k;
    if (k < 2) return;
    d.fillStyle = this.pat('lcd', k, k, g => { g.fillStyle = `rgba(0,0,0,${k >= 3 ? 0.45 : 0.25})`; g.fillRect(k - 1, 0, 1, k); g.fillRect(0, k - 1, k, 1); });
    d.fillRect(0, 0, DW, DH);
    d.fillStyle = 'rgba(120,255,160,0.05)'; d.fillRect(0, 0, DW, DH);
  },
};

// ---------- letras de 5x7 (la misma fuente de Prophecy) ----------
const ACC = { 'Á': ['A', 1], 'É': ['E', 1], 'Í': ['I', 1], 'Ó': ['O', 1], 'Ú': ['U', 1], 'Ü': ['U', 2], 'Ñ': ['N', 3] };
const glyphs = new Map();
function glyph(ch, c) {
  const k = ch + c; let cv = glyphs.get(k); if (cv) return cv; let b = ch, m = 0; if (ACC[ch]) [b, m] = ACC[ch];
  const r = FONT[b] || FONT['?'], [cn, g] = mkCanvas(5, 9); g.fillStyle = typeof c === 'number' ? css(c) : c;
  for (let y = 0; y < 7; y++) for (let x = 0; x < 5; x++) if (r[y][x] === '#') g.fillRect(x, y + 2, 1, 1);
  if (m === 1) { g.fillRect(3, 0, 1, 1); g.fillRect(2, 1, 1, 1); } if (m === 2) { g.fillRect(1, 0, 1, 1); g.fillRect(3, 0, 1, 1); } if (m === 3) { g.fillRect(0, 1, 1, 1); g.fillRect(1, 0, 2, 1); g.fillRect(3, 1, 1, 1); g.fillRect(4, 0, 1, 1); }
  glyphs.set(k, cn); return cn;
}
const textW = (s, k = 1) => String(s).length * 6 * k - k;
function text(str, x, y, c = 0xffffff, o = {}) {
  const s = o.s || 1, g = o.g || G; String(str).toUpperCase().split('\n').forEach((ln, li) => {
    const w = textW(ln, s); let sx = Math.round(o.a === 'c' ? x - w / 2 : o.a === 'r' ? x - w : x); const sy = Math.round(y + li * (o.lh || 10) * s);
    for (const ch of ln) { if (ch !== ' ') { if (o.ol) for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1]]) g.drawImage(glyph(ch, 0x0a0218), sx + ox, sy - 2 * s + oy, 5 * s, 9 * s); else if (o.sh !== 0) g.drawImage(glyph(ch, o.sh ?? 0x0a0218), sx + s, sy - 2 * s + s, 5 * s, 9 * s); g.drawImage(glyph(ch, c), sx, sy - 2 * s, 5 * s, 9 * s); } sx += 6 * s; }
  });
}
function wrap(str, n) { const o = []; let l = ''; for (const w of str.split(' ')) { if ((l + ' ' + w).trim().length > n) { o.push(l); l = w; } else l = (l + ' ' + w).trim(); } o.push(l); return o; }
const box = (x, y, w, h, c, a = 1) => { G.globalAlpha = a; G.fillStyle = typeof c === 'number' ? css(c) : c; G.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); G.globalAlpha = 1; };

// ---------- todo el cuadro ----------
// los fondos de los menús llegan hasta el borde aunque la escena ocupe solo el medio · lleno: el fondo ya cubrió todo
const afuera = fn => { const g = G; if (g !== G0) return fn(); return Marco.en(null, fn); };
const todo = (c, a = 1) => afuera(() => { if (a === 1) Marco.lleno = 1; box(0, 0, W, H, c, a); });

// ---------- imágenes ----------
// dos juegos de dibujos: anime 90s (carpeta img/a) y prerender SNES (img) · lo compartido es igual en los dos
let IMG = {}, META = ATLAS_A, ZINFO = ZINFO_A;
const SHARED = new Set(['logo', 'vv', 'mantrixa', 'vv_emblem', 'mx_logo']);
// los dibujos anime vienen en paquetes: menos pedidos y carga más rápida
const Paq = {
  f: {}, p: {}, name: (n, b) => (b.a ? 'anime_' : 'prerender_') + n,
  async pull(n) {
    const r = await fetch('img/' + n + '.json', { cache: 'no-cache' }); if (!r.ok) throw r.status; let t = '';
    if (r.body?.getReader) { const R = r.body.getReader(), D = new TextDecoder(), L = []; let q = 0; for (;;) { const { done, value } = await R.read(); if (done) break; L.push(D.decode(value, { stream: true })); q += value.length; this.p[n] = Math.min(1, q / PAQT[n]); } t = L.join(''); } else t = await r.text();
    this.p[n] = 1; return JSON.parse(t);
  },
  get(k, b) { if (!PAQ[k]) return Promise.reject(404); const n = this.name(PAQ[k], b); return (this.f[n] ||= this.pull(n).catch(e => { delete this.f[n]; throw e; })).then(m => { if (!m[k]) throw 404; const s = atob(m[k]), b = new Uint8Array(s.length); for (let i = 0; i < b.length; i++) b[i] = s.charCodeAt(i); return new Blob([b], { type: 'image/webp' }); }); },
};
function loadImg(k, ext = 'png', b = Gfx.cur) { const S = SHARED.has(k), B = S ? Gfx.SH : b.IMG; return B[k] ? Promise.resolve(B[k]) : b.fly[k] ||= (S ? fetch('img/' + k + '.' + ext, { cache: 'no-cache' }).then(r => (r.ok ? r.blob() : Promise.reject(r.status))) : Paq.get(k, b)).then(q => new Promise((ok, no) => { const im = new Image(); im.onload = () => { B[k] = im; ok(im); }; im.onerror = no; im.src = URL.createObjectURL(q); })).finally(() => { delete b.fly[k]; }); }
// dibuja un cuadro de una hoja: ancla en el piso (gx, gy)
function frame(at, k, x, y, s = 1, g = G) { const f = META[at][k]; let im = IMG[at], fx, fy; if (!im || !f) return; [fx, fy] = f; if (Gfx.a) { const e = Luz.flat(at, k); if (e) { im = e.c; fx = fy = 0; } } g.drawImage(im, fx, fy, f[2], f[3], Math.round(x - f[4] * s), Math.round(y - f[5] * s), Math.max(1, Math.round(f[2] * s)), Math.max(1, Math.round(f[3] * s))); }

// ---------- entradas: teclado, mando y táctil ----------
const ACT = ['left', 'right', 'gas', 'brake', 'hand', 'up', 'down', 'cam', 'prev', 'next', 'bits', 'ok', 'back'];
const ACTN = { bits: { es: '16 / 32 BITS', en: '16 / 32 BITS' }, left: { es: 'IZQUIERDA', en: 'LEFT' }, right: { es: 'DERECHA', en: 'RIGHT' }, gas: { es: 'ACELERAR', en: 'GAS' }, brake: { es: 'FRENAR', en: 'BRAKE' }, hand: { es: 'FRENO DE MANO', en: 'HANDBRAKE' }, cam: { es: 'CÁMARA', en: 'CAMERA' }, up: { es: 'SUBIR MARCHA', en: 'SHIFT UP' }, down: { es: 'BAJAR MARCHA', en: 'SHIFT DOWN' }, prev: { es: 'RADIO / ANTERIOR', en: 'RADIO / PREVIOUS' }, next: { es: 'RADIO / SIGUIENTE', en: 'RADIO / NEXT' }, ok: { es: 'ACEPTAR', en: 'OK' }, back: { es: 'START / PAUSA', en: 'START / PAUSE' } };
const DEFK = { left: ['ArrowLeft', 'KeyA'], right: ['ArrowRight', 'KeyD'], gas: ['ArrowUp', 'KeyW'], brake: ['ArrowDown', 'KeyS'], up: ['KeyX', 'ShiftLeft'], down: ['KeyZ', 'ControlLeft'], prev: ['KeyQ'], next: ['KeyE'], ok: ['Enter', 'Space'], back: ['Enter', 'Escape', 'KeyP'], hand: ['Space'], cam: ['KeyC'], bits: ['KeyB'] };
const DEFP = { left: [14], right: [15], gas: [7, 0], brake: [6], hand: [1], up: [3], down: [2], cam: [11], bits: [8], prev: [4], next: [5], ok: [0, 9], back: [9] };
const PADX = ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'VIEW', 'MENU', 'L3', 'R3', '↑', '↓', '←', '→', 'XBOX'], PADS = ['✕', '○', '□', '△', 'L1', 'R1', 'L2', 'R2', 'SHARE', 'OPTIONS', 'L3', 'R3', '↑', '↓', '←', '→', 'PS', 'PANEL'];
let PADN = PADX;   // nombres del mando que está enchufado
Object.assign(FONT, { '✕': ['#...#', '.#.#.', '..#..', '..#..', '..#..', '.#.#.', '#...#'], '○': ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'], '□': ['#####', '#...#', '#...#', '#...#', '#...#', '#...#', '#####'], '△': ['..#..', '..#..', '.#.#.', '.#.#.', '#...#', '#...#', '#####'] });
// PlayStation 4 y 5: con el orden estándar son iguales al de Xbox; si el navegador los da en el orden crudo, se acomodan
const isPS = id => /054c|dualsense|dualshock|playstation|ps[345]\b|wireless controller/i.test(id);
const RAWPS = [1, 2, 0, 3, 4, 5, 6, 7, 8, 9, 10, 11];
function padBtns(p) {
  const v = p.buttons.map(q => (typeof q === 'number' ? q : q.pressed ? Math.max(q.value, .5) : q.value)); if (p.mapping === 'standard' || !isPS(p.id) || v.length < 12) return v;
  const o = RAWPS.map(i => v[i] || 0), h = p.axes[9]; o[16] = v[12] || 0; o[17] = v[13] || 0; const H8 = [[12], [12, 15], [15], [15, 13], [13], [13, 14], [14], [14, 12]]; for (const i of [12, 13, 14, 15]) o[i] = 0; if (h !== undefined && h >= -1.01 && h <= 1.01) for (const i of H8[Math.round((h + 1) * 3.5)] || []) o[i] = 1; return o;
}
const In = {
  K: Object.assign({}, DEFK, Store.get('keys', {})), P: Object.assign({}, DEFP, Store.get('pad', {})), held: new Set(), edge: new Set(), now: {}, was: {}, ax: 0, pad: null, dev: 'key', typed: '', fingers: 0, last: null, lastPad: -1, touch: { l: 0, r: 0, b: 0, x: 0 }, tap: null, mrep: {}, padWas: [],
  init() {
    { const s = Store.get('pad', {}); if (s.cam && ((!s.bits && s.cam.includes(8)) || String(s.cam) === '12,11')) this.P.cam = DEFP.cam; if (String(Store.get('keys', {}).cam) === 'KeyC,KeyV') this.K.cam = DEFK.cam; }   // SELECT ahora cambia los bits
    addEventListener('keydown', e => { if (e.repeat) { if (/Arrow|Space/.test(e.code)) e.preventDefault(); return; } this.dev = 'key'; this.held.add(e.code); this.edge.add(e.code); this.last = e.code; if (/^[a-z]$/i.test(e.key)) this.typed = (this.typed + e.key.toUpperCase()).slice(-12); if (/Arrow|Space|Enter/.test(e.code)) e.preventDefault(); Snd.unlock(); });
    addEventListener('keyup', e => this.held.delete(e.code)); addEventListener('blur', () => { this.held.clear(); Scene.cur?.blur?.(); });
    const cv = $('pantalla'), pt = e => { const r = cv.getBoundingClientRect(), d = View.dpr; return [((e.clientX - r.left) * d - View.x) / View.s, ((e.clientY - r.top) * d - View.y) / View.s]; };
    const T0 = new Map(); const sync = () => { const t = this.touch; t.l = t.r = t.b = 0; t.x = 0; for (const p of T0.values()) { if (p.side === 'L') t.x = clamp((p.x - p.x0) / 26, -1, 1); else { const [rx, ry, rw] = rbtn(); if (p.y > BH * .4 && !(p.x > BW - 74 && p.y > BH - 62) && !(p.x > rx - 10 && p.x < rx + rw + 6 && p.y > ry - 9)) t.b = 1; } } };
    cv.addEventListener('pointerdown', e => { e.preventDefault(); cv.focus(); Snd.unlock(); const [x, y] = pt(e); this.tapR = [x, y]; if (e.pointerType !== 'mouse') { this.dev = 'touch'; T0.set(e.pointerId, { x, y, x0: x, side: x < BW / 2 ? 'L' : 'R' }); this.fingers = T0.size; sync(); } });
    cv.addEventListener('pointermove', e => { const p = T0.get(e.pointerId); if (p) { [p.x, p.y] = pt(e); sync(); } });
    for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, e => { T0.delete(e.pointerId); this.fingers = T0.size; if (n === 'pointercancel') Full.ask = 0; else if (Full.ask && e.pointerType !== 'touch') Full.run(); sync(); }); cv.addEventListener('contextmenu', e => e.preventDefault());
  },
  poll() {
    Marco.de(Scene.cur); if (this.tapR) { this.tap = [this.tapR[0] - OX, this.tapR[1] - OY]; this.tapR = null; }
    const ps = [...(navigator.getGamepads ? navigator.getGamepads() : [])].filter(q => q && q.connected && q.buttons.length > 8), p = ps.find(q => q.buttons.some(z => z.pressed)) || ps.find(q => q.index === this.padI) || ps[0] || null; if (p) this.padI = p.index; if (p && p !== this.pad) PADN = isPS(p.id) ? PADS : PADX; this.pad = p; const bv = p ? padBtns(p) : [], b = bv.map(q => q > .35); this.lastPad = b.findIndex((v, i) => v && !this.padWas[i]); if (this.lastPad >= 0) { this.dev = 'pad'; Snd.unlock(); } this.padB = b;
    const ax = p ? (Math.abs(p.axes[0]) > .16 ? p.axes[0] : 0) : 0; if (ax) this.dev = 'pad'; this.was = this.now; const n = this.now = {};
    for (const a of ACT) n[a] = this.K[a].some(k => this.held.has(k) || this.edge.has(k)) || this.P[a].some(i => b[i]);
    const ay = p ? p.axes[1] : 0; n.mu = this.held.has('ArrowUp') || this.edge.has('ArrowUp') || this.held.has('KeyW') || b[12] || ay < -.55; n.md = this.held.has('ArrowDown') || this.edge.has('ArrowDown') || this.held.has('KeyS') || b[13] || ay > .55; n.ml = n.left || ax < -.55; n.mr = n.right || ax > .55; n.mok = this.K.ok.some(k => this.edge.has(k)) || b[0] || b[9]; n.mback = this.edge.has('Escape') || this.edge.has('Backspace') || b[1];
    this.steer = this.dev === 'touch' ? this.touch.x : ax ? Math.sign(ax) * Math.pow(Math.min(1, (Math.abs(ax) - .16) / .8), 1.25) : (n.right ? 1 : 0) - (n.left ? 1 : 0); if (this.touch.b) n.brake = true; if (this.dev === 'touch' && !this.touch.b) n.gas = true;
    this.gasV = p && b[7] ? bv[7] : n.gas ? 1 : 0; this.brkV = p && b[6] ? bv[6] : n.brake ? 1 : 0; this.handV = n.hand ? 1 : 0; this.padWas = b;
  },
  hit(a) { return !!this.now[a] && !this.was[a]; },
  lock() { for (const a of ['mu', 'md', 'ml', 'mr']) if (this.now[a]) this.lk[a] = 1; }, lk: {},   // lo que ya venía apretado no mueve menús
  m(a) { const v = !!this.now[a]; if (!v) { this.mrep[a] = 0; this.lk[a] = 0; return false; } if (this.lk[a]) return false; this.mrep[a] = (this.mrep[a] || 0) + 1; return !this.was[a] || (this.mrep[a] > 22 && this.mrep[a] % 6 === 0); },
  end() { this.edge.clear(); this.tap = null; },
  tapIn(x, y, w, h) { const t = this.tap; return !!t && t[0] >= x && t[0] < x + w && t[1] >= y && t[1] < y + h; },
  buzz(a, ms) { if (!OPT.rumble || !this.pad) return; try { this.pad.vibrationActuator?.playEffect('dual-rumble', { duration: ms, strongMagnitude: a, weakMagnitude: a * .7 }); } catch (e) { /* sin vibración */ } },
};
const keyName = k => ({ ShiftRight: { es: 'SHIFT D', en: 'R SHIFT' }[LANG], Period: '.', Comma: ',', Slash: '/', Minus: '-' })[k] || k.replace('Key', '').replace('Digit', '').replace('ArrowLeft', '←').replace('ArrowRight', '→').replace('ArrowUp', '↑').replace('ArrowDown', '↓').replace('Escape', 'ESC').replace('Space', { es: 'ESPACIO', en: 'SPACE' }[LANG]).replace('ShiftLeft', 'SHIFT').replace('ControlLeft', 'CTRL').toUpperCase().slice(0, 8);

// ---------- sonido ----------
const Snd = {
  ac: null, m: null, s: null, n: null, engs: [], ei: 0, ev: 1, skidN: null,
  unlock() {
    if (!this.ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; const a = this.ac = new A(); this.s = a.createGain(); this.s.connect(a.destination); this.m = a.createGain(); this.lp = a.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.frequency.value = 20000; this.lp.connect(this.m); this.m.connect(a.destination); this.an = a.createAnalyser(); this.an.fftSize = 512; this.an.smoothingTimeConstant = .72; this.lp.connect(this.an); this.fq = new Uint8Array(256); const b = this.n = a.createBuffer(1, a.sampleRate * 2, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; this.vol(); Radio.wire(); }
    if (this.ac.state !== 'running') this.ac.resume().catch(() => {}); Radio.kick();
  },
  // qué está sonando, por bandas (0 a 1) · sin audio, lo inventa con el pulso
  bandas() { if (this.an && this.ac.state === 'running' && Radio.live()) { this.an.getByteFrequencyData(this.fq); return this.fq; } return null; },
  vol() { if (!this.ac) return; this.s.gain.value = Math.pow(OPT.sfx / 10, 1.6) * .55; this.m.gain.value = Math.pow(OPT.mus / 10, 1.5); },
  tone(f, t, o = {}) { const a = this.ac; if (!a || a.state !== 'running') return; const q = a.createOscillator(), g = a.createGain(), t0 = a.currentTime + (o.d || 0); q.type = o.w || 'square'; q.frequency.setValueAtTime(f, t0); if (o.f2) q.frequency.exponentialRampToValueAtTime(o.f2, t0 + t); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(o.v ?? .3, t0 + .005); g.gain.exponentialRampToValueAtTime(.001, t0 + t); q.connect(g); g.connect(this.s); q.start(t0); q.stop(t0 + t + .02); },
  noise(t, o = {}) { const a = this.ac; if (!a || a.state !== 'running') return; const q = a.createBufferSource(), g = a.createGain(), f = a.createBiquadFilter(), t0 = a.currentTime + (o.d || 0); q.buffer = this.n; q.loop = true; f.type = o.ty || 'bandpass'; f.frequency.setValueAtTime(o.f || 1200, t0); if (o.f2) f.frequency.exponentialRampToValueAtTime(o.f2, t0 + t); f.Q.value = o.q ?? .8; g.gain.setValueAtTime(o.v ?? .5, t0); g.gain.exponentialRampToValueAtTime(.001, t0 + t); q.connect(f); f.connect(g); g.connect(this.s); q.start(t0, Math.random()); q.stop(t0 + t + .02); },
  play(k) {
    const t = (...a) => this.tone(...a), n = (...a) => this.noise(...a); if (SNDI[k]) return SNDI[k](t, n);
    if (k === 'sel') t(880, .05, { v: .16 }); else if (k === 'ok') { t(660, .07, { v: .22 }); t(1320, .16, { d: .06, v: .22 }); } else if (k === 'back') t(440, .12, { f2: 220, v: .2 });
    else if (k === 'cd') { t(523, .28, { v: .4 }); t(261, .28, { v: .25, w: 'sawtooth' }); } else if (k === 'go') { t(1046, .7, { v: .4 }); t(523, .7, { v: .3, w: 'sawtooth' }); t(1568, .7, { v: .2 }); }
    else if (k === 'ext') [784, 988, 1175, 1568].forEach((f, i) => t(f, .18, { d: i * .07, v: .26 })); else if (k === 'free') { t(1200, .12, { f2: 2400, v: .22, w: 'triangle' }); t(1800, .3, { d: .1, f2: 3200, v: .18, w: 'triangle' }); n(.3, { f: 5000, v: .12 }); }
    else if (k === 'bump') { n(.18, { f: 300, v: .7, ty: 'lowpass' }); t(110, .15, { f2: 50, v: .5, w: 'sawtooth' }); } else if (k === 'crash') { n(.9, { f: 2400, f2: 200, v: .9, ty: 'lowpass' }); t(90, .5, { f2: 30, v: .7, w: 'sawtooth' }); n(.25, { d: .35, f: 3500, v: .3 }); }
    else if (k === 'thud') { n(.2, { f: 400, v: .5, ty: 'lowpass' }); t(80, .18, { f2: 40, v: .5, w: 'triangle' }); } else if (k === 'boing') t(180, .35, { f2: 720, v: .3, w: 'triangle' }); else if (k === 'shift') { n(.06, { f: 900, v: .25 }); t(150, .06, { v: .15 }); } else if (k === 'tick') t(1400, .04, { v: .22 });
    else if (k === 'boost') { n(.5, { f: 500, f2: 3600, v: .45 }); t(120, .45, { f2: 520, v: .3, w: 'sawtooth' }); } else if (k === 'goal') [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => t(f, .24, { d: i * .11, v: .28 })); else if (k === 'horn') { t(370, .35, { v: .13, w: 'sawtooth' }); t(466, .35, { v: .13, w: 'sawtooth' }); } else if (k === 'static') n(.35, { f: 3000, q: .3, v: .22 }); else if (k === 'near') n(.22, { f: 900, f2: 300, v: .3 });
  },
  engine(on, rpm = 0, load = 0, skid = 0, off = 0) {
    const a = this.ac; if (!a) return; let e = this.engs[this.ei]; if (!e) { if (!on) return; const o1 = a.createOscillator(), o2 = a.createOscillator(), f = a.createBiquadFilter(), g = a.createGain(); o1.type = 'sawtooth'; o2.type = 'square'; f.type = 'lowpass'; f.Q.value = 2.5; g.gain.value = 0; o1.connect(f); o2.connect(f); f.connect(g); g.connect(this.s); o1.start(); o2.start(); const s = a.createBufferSource(), sf = a.createBiquadFilter(), sg = a.createGain(); s.buffer = this.n; s.loop = true; sf.type = 'bandpass'; sf.Q.value = 6; sf.frequency.value = 1500; sg.gain.value = 0; s.connect(sf); sf.connect(sg); sg.connect(this.s); s.start(); e = this.engs[this.ei] = { o1, o2, f, g, sf, sg }; }
    const t = a.currentTime, F = 42 + rpm * 118; e.o1.frequency.setTargetAtTime(F, t, .03); e.o2.frequency.setTargetAtTime(F * .502, t, .03); e.f.frequency.setTargetAtTime(260 + rpm * 900 + load * 700, t, .04); e.g.gain.setTargetAtTime(on ? (.11 + load * .07) * this.ev : 0, t, .05); e.sf.frequency.setTargetAtTime(off > .1 ? 260 : 1350 + skid * 500, t, .05); e.sg.gain.setTargetAtTime(on ? Math.max(skid * .32, off * .5) * this.ev : 0, t, .04);
  },
};
// ---------- escenas ----------
// st: escenas que quedaron abajo (la carrera en pausa mientras se tocan las opciones)
const Scene = { cur: null, t: 0, fade: 0, next: null, arg: null, st: [], under() { return this.st[0]?.s; },
  push(s, a) { this.st.push({ s: this.cur, t: this.t }); this.sub(s, a); }, sub(s, a) { this.cur = s; Marco.de(s); this.t = 0; In.lock(); In.tap = null; s.enter?.(a); }, to(s, a) { this.st.length ? this.sub(s, a) : this.go(s, a); },
  out() { const q = this.st.pop(); if (!q) return false; this.cur = q.s; Marco.de(q.s); this.t = q.t; In.lock(); In.tap = null; q.s.resume?.(); return true; },
  go(s, a) { if (this.next) return; this.next = s; this.arg = a; this.fade = 1; }, set(s, a) { for (const q of this.st.splice(0)) q.s.leave?.(); this.cur?.leave?.(); this.cur = s; Marco.de(s); this.t = 0; In.lock(); s.enter?.(a); }, tick() { if (this.next) { this.fade += 1; if (this.fade >= 12) { const s = this.next; this.next = null; this.set(s, this.arg); } } else if (this.fade > 0) this.fade--; if (!this.next) { this.under()?.below?.(); if (!Back.hit()) this.cur.update(); this.t++; } } };
