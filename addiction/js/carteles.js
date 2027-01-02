// ADDICTION · carteles: los de la ruta, los de publicidad y los avisos en pantalla (de a uno por vez)
'use strict';
// cartel de autopista · 16 BITS: entintado, plano y en dos tonos · 32 BITS: chapa con marco de metal, curva y brillo
function chapa(g, x, y, w, h, c = '#12604a') {
  x = Math.round(x); y = Math.round(y); w = Math.max(12, Math.round(w)); h = Math.max(10, Math.round(h)); const C = parseInt(c.slice(1), 16), an = Gfx.a; g.drawImage(Piel.get((an ? 'ch' : 'cH') + w + '|' + h + '|' + c, w + 3, h + 3, an ? r => {
    const k = h > 26 ? 4 : 2, L = i => Math.max(0, i - (h - 1 - k)), R = i => w - Math.max(0, k - i); for (let i = 0; i < h; i++) r(L(i) + 2, i + 2, R(i) - L(i), 1, 0x05070c, .5);
    for (let i = 0; i < h; i++) r(L(i), i, R(i) - L(i), 1, 0x07090e); for (let i = 1; i < h - 1; i++) r(L(i) + 1, i, R(i) - L(i) - 2, 1, 0xfff0d2);
    const lt = mixN(C, 0xffffff, .16), dk = mixN(C, 0x04080c, .22); for (let i = 3; i < h - 3; i++) { const l = L(i) + 3, q = R(i) - 3, m = Math.round(l + (q - l) * (.74 - .5 * i / h)); r(l, i, q - l, 1, dk); r(l, i, m - l, 1, C); r(m, i, 2, 1, lt); if (i === 3) r(l, i, q - l, 1, lt); } r(3, 3, 1, h - 6 - k, lt);
  } : r => {
    const o = i => { const q = Math.min(i, h - 1 - i); return q < 1 ? 3 : q < 2 ? 2 : q < 4 ? 1 : 0; }; for (let i = 0; i < h; i++) r(1 + o(i), i + 2, w - 2 * o(i), 1, 0x04060a, .45);
    for (let i = 0; i < h; i++) r(o(i), i, w - 2 * o(i), 1, 0x06090c); for (let i = 1; i < h - 1; i++) { const q = Math.max(1, o(i)), t = i / h; r(q, i, w - 2 * q, 1, t < .5 ? mixN(0xffffff, 0x93a4a6, t * 2) : mixN(0x5c6e72, 0xc8d4d2, t * 2 - 1)); } for (let i = 3; i < h - 3; i++) r(3, i, w - 6, 1, 0x06090c);
    const hi = mixN(C, 0xffffff, .30), lo = mixN(C, 0x02060a, .52); for (let i = 4; i < h - 4; i++) { const t = (i - 4) / (h - 8); r(4, i, w - 8, 1, t < .46 ? mixN(hi, C, t / .46) : mixN(mixN(C, 0x02060a, .22), lo, (t - .46) / .54)); } r(5, 4, w - 10, 1, 0xffffff, .5); r(5, h - 5, w - 10, 1, mixN(C, 0xffffff, .4), .6);
  }), x, y);
}
// tablero de luces
function luces(g, x, y, w, h) { g.fillStyle = '#050709'; g.fillRect(x, y, w, h); g.fillStyle = '#2c3a3c'; g.fillRect(x + 1, y + 1, w - 2, h - 2); g.fillStyle = '#080b0c'; g.fillRect(x + 2, y + 2, w - 4, h - 4); g.fillStyle = 'rgba(255,150,40,.07)'; for (let j = y + 3; j < y + h - 3; j += 2) g.fillRect(x + 3, j, w - 6, 1); }
const VERDE = ['#12604a', '#1c4a78', '#7a3410', '#40406a'];   // el color de la chapa dice en qué mundo estás
const Carteles = {
  c: {},
  // tres carteles por zona: cómo se llama, cuánto falta para el control y que se viene el cruce · uno para cada estilo
  zona(key, last) {
    const id = 'sen_' + key + (last ? 'z' : '') + LANG; if (META[id] && IMG[id]) return id; this.c[id] = [key, last]; for (const b of Gfx.B) if (b) Gfx.in(b, () => this.arma(id, key, last)); return id;
  },
  arma(id, key, last) {
    const Z = ZONES[key], w = worldOf(key), es = LANG === 'es', [c, g] = mkCanvas(490, 96), M = {}, t = (s, x, y, k, cc, a = 'c') => text(s, x, y, cc, { g, a, s: k, sh: Gfx.a ? 0 : 0x04100c }), pie = x => { for (const q of [22, 129]) { g.fillStyle = '#0a0d10'; g.fillRect(x + q - 1, 56, 8, 38); g.fillStyle = Gfx.a ? '#6a7478' : '#3c4648'; g.fillRect(x + q, 56, 6, 38); g.fillStyle = Gfx.a ? '#a8b2b0' : '#c4d0ce'; g.fillRect(x + q + 1, 56, Gfx.a ? 2 : 1, 38); } };
    for (let i = 0; i < 3; i++) { const x = i * 163; pie(x); chapa(g, x, 0, 158, 62, i === 1 ? '#0c4a80' : i === 2 && !last ? '#b8481c' : VERDE[w]); M[i] = [x, 0, 161, 94, 7.35]; }
    const L = wrap(T(Z.n), 12), n = L.length > 2 ? 1 : 2, N = n === 1 ? wrap(T(Z.n), 24) : L, p = T(Z.p); N.slice(0, 2).forEach((s, i) => t(s, 79, (N.length > 1 ? 10 : 17) + i * 18, n, 0xfff6e0)); if (textW(p) < 146) t(p, 79, 48, 1, 0xf0d890); t(es ? (last ? 'LLEGADA' : 'CONTROL') : last ? 'FINISH' : 'CHECKPOINT', 242, 14, 2, 0xfff6e0); t('3 KM', 242, 36, 2, 0xf0d890);
    if (last) { t(es ? 'LLEGADA' : 'FINISH', 405, 14, 2, 0xfff6e0); t('500 M', 405, 36, 2, 0xf0d890); } else { Cruce.dibujito(g, 350, 7, 46); t(es ? 'ELEGÍ' : 'PICK', 440, 12, 2, 0xfff6e0); t(es ? 'CAMINO' : 'A ROAD', 440, 30, 2, 0xfff6e0); t('500 M', 440, 49, 1, 0xffdc90); }
    IMG[id] = c; META[id] = M;
  },
  // el otro estilo se cargó después: se arma el cartel que le toca
  falta(at, k) { const q = this.c[at]; if (!q) return null; this.arma(at, ...q); return META[at][k]; },
  // publicidad: los ocho conductores, la radio, el disco, la productora y los otros juegos
  hoja() {
    const f = META.q_calle?.['0'], im = IMG.q_calle; if (!f || !im) return; const es = LANG === 'es', A = [['ADDICTION', es ? '16 TEMAS' : '16 TRACKS', 0xf0562a], ['MANTRIXA', 'FM 90.7', 0x66c4bc], ['VESTIDOR', 'VIOLETA', 0xb890ff], ['PROPHECY', es ? 'EL JUEGO' : 'THE GAME', 0xf0a830], ['DJPORTATIL', es ? 'EN TU CALLE' : 'ON YOUR STREET', 0xa0e070], [es ? 'NO FRENES' : "DON'T BRAKE", '♪ ♪ ♪', 0xffe0a0], ['PASAJE', 'ORBITAL', 0x90d8ff], ['LA ENTERVISTA', es ? 'EN TU TELE' : 'ON YOUR TV', 0xff9080]], n = 8 + A.length, W0 = f[2], [c, g] = mkCanvas((W0 + 1) * n, f[3]), M = {}; let x0, x1, y0, y1;
    // el panel negro del cartel: se busca una sola vez
    { const [q, z] = mkCanvas(W0, f[3]); z.drawImage(im, f[0], f[1], W0, f[3], 0, 0, W0, f[3]); const D = z.getImageData(0, 0, W0, f[3]).data, ok = (x, y) => { const i = (y * W0 + x) * 4; return D[i + 3] > 200 && D[i] + D[i + 1] + D[i + 2] < 150; }, cx = W0 >> 1, cy = Math.round(f[3] * .28); x0 = x1 = cx; y0 = y1 = cy; while (x0 > 2 && ok(x0 - 1, cy)) x0--; while (x1 < W0 - 3 && ok(x1 + 1, cy)) x1++; while (y0 > 2 && ok(cx, y0 - 1)) y0--; while (y1 < f[3] - 3 && ok(cx, y1 + 1)) y1++; if (x1 - x0 < W0 * .5 || y1 - y0 < 24) { x0 = Math.round(W0 * .06); x1 = Math.round(W0 * .94); y0 = Math.round(f[3] * .06); y1 = Math.round(f[3] * .5); } }
    const pw = x1 - x0 + 1, ph = y1 - y0 + 1; for (let i = 0; i < n; i++) {
      const X = i * (W0 + 1), px = X + x0, py = y0; g.drawImage(im, f[0], f[1], W0, f[3], X, 0, W0, f[3]); M[i] = [X, 0, W0, f[3], 7.5]; g.save(); g.beginPath(); g.rect(px, py, pw, ph); g.clip();
      if (i < 8) { const d = DRIVERS[i], s = IMG['sel_' + d.id]; g.fillStyle = css(mixN(d.c, 0x050708, .68)); g.fillRect(px, py, pw, ph); g.fillStyle = css(mixN(d.c, 0x050708, .4)); for (let k = -ph; k < pw; k += 9) for (let j = 0; j < ph; j += 1) g.fillRect(px + k + j, py + j, 3, 1); if (s) { const h = ph, w = h * .92; g.imageSmoothingEnabled = true; g.drawImage(s, 0, 0, s.width, s.height * .74, px, py, w, h); g.imageSmoothingEnabled = false; } const tx = px + ph * .92 + (pw - ph * .92) / 2, S = T(d.n).replace(/^(EL|LA|THE) /, ''); wrap(S, 9).slice(0, 2).forEach((q, j) => text(q, tx, py + ph / 2 - 9 + j * 10, 0xfff6e0, { g, a: 'c', sh: 0x050708 })); g.fillStyle = css(d.c); g.fillRect(px, py + ph - 3, pw, 3); }
      else { const [a, b, col] = A[i - 8], gr = g.createLinearGradient(0, py, 0, py + ph); gr.addColorStop(0, css(mixN(col, 0x050708, .86))); gr.addColorStop(1, css(mixN(col, 0x050708, .6))); g.fillStyle = gr; g.fillRect(px, py, pw, ph); const k = textW(a, 2) < pw - 4 ? 2 : 1; text(a, px + pw / 2, py + ph / 2 - (k === 2 ? 14 : 8), col, { g, a: 'c', s: k, sh: 0x050708 }); text(b, px + pw / 2, py + ph / 2 + 8, 0xfff6e0, { g, a: 'c', sh: 0x050708 }); }
      g.restore();
    }
    IMG.cart = c; META.cart = M;
    // la pantalla gigante de la largada muestra el logo
    const v = META.q_larg?.['1'], vi = IMG.q_larg, lg = IMG.logo; if (v && vi && lg && !vi.lista) { const [q, z] = mkCanvas(vi.width, vi.height); z.drawImage(vi, 0, 0); const w = v[2] * .74, h = w * lg.height / lg.width; z.imageSmoothingEnabled = true; z.drawImage(lg, v[0] + v[2] * .5 - w / 2, v[1] + v[3] * .33 - h / 2, w, h); q.lista = 1; IMG.q_larg = q; }
  },
};

// ---------- avisos en pantalla: un solo lugar y de a uno por vez ----------
// k: control, zona, camino, meta, texto · cada uno espera a que termine el anterior
const Avisos = {
  pon(R, k, o = {}) { R.av.push(Object.assign({ k, t: 0, d: 110 }, o)); }, limpia(R) { R.av = []; R.avc = null; },
  tick(R) { let a = R.avc; if (a && ++a.t > a.d) a = R.avc = null; if (!a && R.av.length) R.avc = R.av.shift(); },
  hay: R => !!R.avc,
  draw(R, y0 = 50) {
    const a = R.avc; if (!a) return false; const e = suave(a.t / 12), u = a.d - a.t < 10 ? (10 - (a.d - a.t)) / 10 : 0, y = Math.round(y0 - 46 * (1 - e) - 46 * u), cx = W / 2; if (y < -40) return true;
    if (a.k === 'control') { const s = a.s, w = Math.max(150, textW(s, 2) + 26 + (a.b ? textW(a.b, 2) + 14 : 0)); luces(G, Math.round(cx - w / 2), y, w, 25); const on = a.t % 16 < 11; if (a.b) { text(s, cx - w / 2 + 12, y + 7, 0xffa028, { s: 2, sh: 0 }); text(a.b, cx + w / 2 - 12, y + 7, on ? 0xfff0c0 : 0x60ff90, { s: 2, a: 'r', sh: 0 }); } else text(s, cx, y + 7, on ? 0xffa028 : 0xfff0c0, { s: 2, a: 'c', sh: 0 }); }
    else if (a.k === 'zona') cartelZona(cx, y, a.key, a.row);
    return true;
  },
};
// el cartel de la zona: número en el escudo, nombre grande y lugar
function cartelZona(cx, y, key, row, g = G) { const Z = ZONES[key], n = T(Z.n), p = T(Z.p), k = textW(n, 2) > W - 70 ? 1 : 2, w = Math.max(textW(n, k), textW(p)) + 64, h = 37, x = Math.round(cx - w / 2); chapa(g, x, y, w, h, VERDE[worldOf(key)]); const c = (i, j, a, b, q) => { g.fillStyle = q; g.fillRect(x + i, y + j, a, b); }; c(7, 6, 32, 25, '#f0e8d0'); c(8, 5, 30, 27, '#f0e8d0'); c(8, 7, 30, 10, '#c23c18'); text(LANG === 'es' ? 'ZONA' : 'ZONE', x + 23, y + 9, 0xfff6e0, { g, a: 'c', sh: 0 }); text(row + 1 + '/5', x + 23, y + 21, 0x101418, { g, a: 'c', sh: 0 }); const tx = x + 45 + (w - 53) / 2; text(n, tx, y + (k === 2 ? 7 : 10), 0xfff6e0, { g, a: 'c', s: k, sh: 0x06140f }); text(p, tx, y + 25, 0xf0d890, { g, a: 'c', sh: 0 }); }

// ---------- el cruce: dos flechas de ruta con la foto del lugar adentro ----------
const Cruce = {
  T: 15, sal: null,
  // hasta dónde llega cada renglón de la flecha (mira a la derecha; la otra es el espejo)
  borde(w, h, i, e = 0) { const m = (h - 1) / 2, q = Math.abs(i - m) / m; return w - 1 - e - Math.round(this.T * q + (e ? e * .35 : 0)); },
  acento(k) { const Z = ZONES[k]; const L = c => { const [r, g, b] = rgbOf(c); return r * .3 + g * .59 + b * .11; }; let c = Z.neon; if (L(c) > 200) c = Z.rum[0]; if (L(c) > 200) c = Z.rum[1]; for (let i = 0; i < 4 && L(c) > 196; i++) c = mixN(c, 0x2a6a88, .3); return c; },
  // la foto: el cielo de la zona, su ruta yéndose para ese lado y dos de sus objetos
  foto(g, k, w, h, d) {
    const im = IMG['bg_' + k], I = ZINFO[k], Z = ZONES[k]; if (!im || !I) { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, css(mixN(Z.road[0], 0x000000, .4))); q.addColorStop(1, css(this.acento(k))); g.fillStyle = q; g.fillRect(0, 0, w, h); return false; }
    const e = .56, sw = w / e, sh = h / e, hz = Math.round(h * .66), sx = clamp(I.lit.x - sw / 2, 0, I.w - sw), sy = I.h === 224 ? 60 : clamp(I.sky - hz / e, 0, im.height - sh); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(im, sx, sy, sw, sh, 0, 0, w, h);
    const hc = I.haze, sue = mixN(Math.round(hc[0]) << 16 | Math.round(hc[1]) << 8 | Math.round(hc[2]), Z.road[1], .45); if (!Z.space) { g.fillStyle = css(sue); g.fillRect(0, hz, w, h - hz); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, hz, w, 1); }
    // los objetos, a los costados
    const at = 'p_' + k, A = IMG[at], ps = [...Z.props].sort((a, b) => b[3] - a[3]).filter(p => META[at]?.[p[0]]).slice(0, 2); if (A) ps.forEach((p, i) => { const f = META[at][p[0]], hh = Math.min(h * (i ? .62 : .84), w * .34 * f[3] / f[2]), ww = hh * f[2] / f[3], x = i ? w * .60 + d * 6 : w * .06 + (d < 0 ? 9 : 0); g.drawImage(A, f[0], f[1], f[2], f[3], x, hz + (h - hz) * .62 - hh, ww, hh); });
    g.imageSmoothingEnabled = false; for (let i = hz; i < h; i++) { const t = (i - hz + .6) / (h - hz), a = 1.2 + 21 * t, cx = w * .5 + d * (1 - t) * (1 - t) * w * .20, X = Math.round(cx - a), Wd = Math.round(a * 2), r = Math.max(1, Math.round(a * .13)), q = Math.floor(6 / (t + .22)) & 1; g.fillStyle = css(Z.rum[q]); g.fillRect(X - r, i, Wd + 2 * r, 1); g.fillStyle = css(Z.road[q]); g.fillRect(X, i, Wd, 1); if (q) { g.fillStyle = css(Z.line); g.fillRect(Math.round(cx - t), i, Math.max(1, Math.round(2 * t)), 1); } } return true;
  },
  // d: -1 izquierda, 1 derecha · on: el lado por el que vas · f: cuadro de la flechita
  arte(k, d, w, h, on, f) {
    const an = Gfx.a, id = 'cr' + (an ? 'a' : 's') + k + d + '|' + w + '|' + h + (on ? 'o' : '-') + f + LANG; let e = Piel.c.get(id); if (e) return e;
    const [c, g] = mkCanvas(w + 5, h + 5), ac = this.acento(k), hb = Math.min(20, Math.round(h * .37)), Y0 = 2, col = q => (typeof q === 'number' ? css(q) : q);
    // un renglón de la flecha, ya puesto del lado que toca
    const fila = (i, a, b, q, al = 1, dx = 0, dy = 0) => { if (b < a) return; g.globalAlpha = al; g.fillStyle = col(q); g.fillRect((d > 0 ? a : w - 1 - b) + 1 + dx, i + Y0 + dy, b - a + 1, 1); g.globalAlpha = 1; }, ini = (i, e) => { const q = Math.min(i, h - 1 - i), r = an ? 0 : q < 1 ? 3 : q < 2 ? 2 : q < 4 ? 1 : 0; return Math.max(e, r); }, fin = (i, e) => this.borde(w, h, i, e);
    for (let i = 0; i < h; i++) fila(i, ini(i, 0), fin(i, 0), 0x04060a, an ? .55 : .42, 2, 2);
    for (let i = 0; i < h; i++) fila(i, ini(i, 0), fin(i, 0), 0x06080c);
    // marco
    for (let i = 1; i < h - 1; i++) { const t = i / h; fila(i, ini(i, 1), fin(i, 1), an ? 0xfff0d2 : t < .5 ? mixN(0xffffff, 0x8fa2a6, t * 2) : mixN(0x55686e, 0xd4dedc, t * 2 - 1)); } for (let i = 3; i < h - 3; i++) fila(i, 3, fin(i, 3), 0x06080c);
    // la foto, recortada con la misma forma
    const b0 = 4, y1 = h - 4 - hb, pw = w - 8, ph = y1 - b0, [m, mg] = mkCanvas(pw, ph), lista = this.foto(mg, k, pw, ph, d); { const [z, zg] = mkCanvas(pw, ph); zg.fillStyle = '#fff'; for (let i = 0; i < ph; i++) { const b = fin(i + b0, 4) - 4; zg.fillRect(d > 0 ? 0 : pw - 1 - b, i, b + 1, 1); } mg.globalCompositeOperation = 'destination-in'; mg.drawImage(z, 0, 0); mg.globalCompositeOperation = 'source-over'; } g.drawImage(m, 5, b0 + Y0);
    if (!an) for (let i = b0; i < b0 + ph * .5; i++) fila(i, 4, fin(i, 4), 0xffffff, .24 * (1 - (i - b0) / (ph * .5)) + .03);
    // la punta, del color de la zona, con su flechita
    const pt = 25, P0 = i => w - pt - (an ? Math.round((i - h / 2) * .18) * d * 0 + Math.round((h - i) * .10) : 0); for (let i = b0; i < h - 4; i++) { const t = i / h, q = fin(i, 4); fila(i, P0(i) - 2, P0(i) - 1, 0x06080c); fila(i, P0(i), q, an ? (i < h * .5 ? mixN(ac, 0xffffff, .22) : ac) : t < .48 ? mixN(mixN(ac, 0xffffff, .55), ac, t / .48) : mixN(mixN(ac, 0x04060a, .28), mixN(ac, 0x04060a, .62), (t - .48) / .52)); }
    for (let n = 0; n < 2; n++) { const x0 = w - pt + 4 + n * 7, on2 = on && (f + n) % 2 === 0, cy = (h - 1) / 2; for (let i = -7; i <= 7; i++) { const a = x0 + 6 - Math.abs(i); if (a + 3 > fin(Math.round(cy + i), 4)) continue; fila(Math.round(cy + i) + 1, a, a + 3, 0x04060a, .55); fila(Math.round(cy + i), a, a + 3, on2 ? 0xffffff : mixN(ac, 0xffffff, an ? .55 : .45)); } }
    // la banda con el nombre
    const dk = mixN(ac, 0x06080e, .80), dd = mixN(ac, 0x04060a, .90); for (let i = y1; i < h - 4; i++) { const t = (i - y1) / (h - 4 - y1), q = P0(i) - 3; fila(i, 4, q, an ? dd : mixN(dk, 0x030508, t)); if (an) fila(i, 4, Math.round(4 + (q - 4) * (.66 - .3 * t)), dk); } fila(y1, 4, P0(y1) - 3, an ? 0x06080c : ac); fila(y1 + 1, 4, P0(y1) - 3, an ? ac : mixN(ac, 0xffffff, .5), an ? 1 : .35);
    // el nombre: letra alta de un renglón; si no entra, dos renglones
    const s = T(ZONES[k].n).toUpperCase(), room = w - pt - 11, x0 = d > 0 ? 5 : pt + 7, tc = 0xfff6e0, put = (st, x, y, sx, sy, ad, cc) => { let q = x; for (const ch of st) { if (ch !== ' ') g.drawImage(glyph(ch, cc), Math.round(q), y - 2 * sy, 5 * sx, 9 * sy); q += ad; } }, ym = y1 + 2 + Y0 + Math.floor((h - 4 - y1 - 2) / 2);
    const una = s.length * 6 - 1 <= room && hb >= 17, L = una ? [s] : wrap(s, Math.floor((room + 1) / 6)).slice(0, 2), sy = una ? 2 : 1, ad = una && s.length * 7 - 1 <= room ? 7 : 6; L.forEach((st, i) => { const x = x0 + (room - (st.length * ad - (ad - 5))) / 2, y = una ? ym - 6 : ym - (L.length > 1 ? 7 : 3) + i * 8; put(st, x + 1, y + 1, 1, sy, ad, 0x030508); if (ad === 7) put(st, x + 1, y, 1, sy, ad, tc); put(st, x, y, 1, sy, ad, tc); if (una && !an) { g.save(); g.beginPath(); g.rect(x - 1, y + 7, room, 8); g.clip(); if (ad === 7) put(st, x + 1, y, 1, sy, ad, mixN(ac, 0xffffff, .62)); put(st, x, y, 1, sy, ad, mixN(ac, 0xffffff, .62)); g.restore(); } });
    if (!on) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(8,12,22,.52)'; g.fillRect(0, 0, w + 5, h + 5); g.globalCompositeOperation = 'source-over'; }
    if (lista) Piel.c.set(id, c); return c;
  },
  // en la carrera: una a cada lado, sin tapar la ruta · la del lado por el que vas queda encendida y la otra se achica
  draw(R, y) {
    const P = R.P, F = Track.fork, w = Math.min(130, Math.floor((W - 58) / 2)), h = 54, V = this.v ||= { on: 0, u: [0, 0], F: null, s: 0 }; let vivo = 0; if (Scene.t < V.s || R.st !== 'run') V.L = null; V.s = Scene.t;
    if (F && !F.done && R.st === 'run') { const d = F.z + 100 - P.z; if (d <= 420 && d >= -30) { vivo = 1; if (V.F !== F) { V.F = F; V.u = [0, 0]; V.L = null; } V.L = [0, 1].map(q => ROUTE[F.row + 1][F.pos + q]); V.on = P.x < 0 ? 0 : 1; V.t = clamp((420 - d) / 64, 0, 1); V.fin = 0; } }
    if (!vivo) { if (!V.L || (V.fin = (V.fin || 0) + 1) > 16) { V.L = null; return; } }
    const e = vivo ? suave(V.t) : 1 - Math.pow(V.fin / 16, 2); [0, 1].forEach(q => { const on = V.on === q, u = V.u[q] += ((on ? 1 : 0) - V.u[q]) * .22, d = q ? 1 : -1, c = this.arte(V.L[q], d, w, h, on, on ? (Scene.t >> 3) & 1 : 0), z = .84 + .16 * u, cw = Math.round(c.width * z), ch = Math.round(c.height * z), x1 = q ? W / 2 + 27 + (w - cw) * .5 : W / 2 - 27 - w + (w - cw) * .5, sal = vivo || on ? 0 : 1, X = Math.round(x1 + d * (1 - e) * (vivo ? 190 : sal ? 150 : 40)), Y = Math.round(y + (on ? Math.round(Math.sin(Scene.t * .13)) : 3) - (!vivo && on ? V.fin * 3 : 0)); G.globalAlpha = vivo ? 1 : e; G.imageSmoothingEnabled = z < .995; G.imageSmoothingQuality = 'high'; if (!Gfx.a && on) { G.globalCompositeOperation = 'lighter'; glow(X + cw / 2, Y + ch / 2, 76, rgbOf(this.acento(V.L[q])).join(), .20 * e); G.globalCompositeOperation = 'source-over'; G.globalAlpha = vivo ? 1 : e; } G.drawImage(c, X, Y, cw, ch); G.imageSmoothingEnabled = false; G.globalAlpha = 1; });
  },
  // chiquita, para la pantalla partida
  mini(cx, y, k, d, on) { const s = T(ZONES[k].n), w = Math.min(textW(s) + 24, (W >> 1) - 12), h = 15, ac = this.acento(k), an = Gfx.a, id = 'cm' + (an ? 'a' : 's') + k + d + (on ? 1 : 0) + w; const c = Piel.get(id, w + 2, h + 2, r => { const B = i => w - 1 - Math.round(Math.abs(i - 7) * .9), f = (i, a, b, q, al = 1) => r(d > 0 ? a : w - 1 - b, i, b - a + 1, 1, q, al); for (let i = 0; i < h; i++) f(i, 0, B(i), 0x05070b); for (let i = 1; i < h - 1; i++) f(i, 1, B(i) - 1, on ? (an ? 0xfff0d2 : i < 7 ? mixN(0xffffff, 0x9aacae, i / 7) : mixN(0x5c7074, 0xc8d4d2, (i - 7) / 7)) : 0x4a5658); for (let i = 2; i < h - 2; i++) { const q = on ? mixN(ac, 0x06080e, an ? .74 : .55 + .035 * i) : 0x141c20; f(i, 2, B(i) - 2, q); if (on) f(i, w - 13, B(i) - 2, an ? ac : mixN(ac, i < 7 ? 0xffffff : 0x04060a, .3)); } }); const x = Math.round(cx - w / 2); G.globalAlpha = on ? 1 : .8; G.drawImage(c, x, y); G.globalAlpha = 1; text(s.length * 6 > w - 18 ? s.slice(0, Math.floor((w - 18) / 6)) : s, cx - d * 5, y + 4, on ? 0xfff6e0 : 0x9aa8a8, { a: 'c', sh: 0x05070b }); },
  // la señal de la Y, para el cartel del costado
  dibujito(g, x, y, h) { const an = Gfx.a, tr = (o, c, a) => { g.strokeStyle = c; g.lineWidth = a; g.lineCap = 'butt'; g.lineJoin = 'miter'; g.beginPath(); g.moveTo(x + o + 20, y + o + h); g.lineTo(x + o + 20, y + o + h * .62); g.lineTo(x + o + 7, y + o + h * .30); g.moveTo(x + o + 20, y + o + h * .66); g.lineTo(x + o + 33, y + o + h * .30); g.stroke(); g.fillStyle = c; for (const d of [-1, 1]) { g.beginPath(); const X = x + o + 20 + d * 14, Y = y + o + h * .30; g.moveTo(X + d * 5, Y - 14); g.lineTo(X + d * 8, Y + 4); g.lineTo(X - d * 9, Y - 2); g.fill(); } }; tr(an ? 2 : 1, an ? '#3a1408' : 'rgba(20,6,2,.7)', 8); tr(0, '#fff6e0', 7); },
};
