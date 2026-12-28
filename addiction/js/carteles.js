// ADDICTION · carteles: los de la ruta, los de publicidad y los avisos en pantalla (de a uno por vez)
'use strict';
// cartel de autopista: chapa de color con borde blanco · se usa en la ruta y en la pantalla
function chapa(g, x, y, w, h, c = '#12604a', b = '#f0e8d0') { x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h); const r = (i, j, a, z, q) => { g.fillStyle = q; g.fillRect(x + i, y + j, a, z); }; r(2, 0, w - 4, h, '#050709'); r(0, 2, w, h - 4, '#050709'); r(1, 1, w - 2, h - 2, '#050709'); r(2, 2, w - 4, h - 4, b); r(3, 3, w - 6, h - 6, c); r(3, 3, w - 6, 1, 'rgba(255,255,255,.25)'); r(3, h - 5, w - 6, 2, 'rgba(0,0,0,.25)'); }
// tablero de luces
function luces(g, x, y, w, h) { g.fillStyle = '#050709'; g.fillRect(x, y, w, h); g.fillStyle = '#2c3a3c'; g.fillRect(x + 1, y + 1, w - 2, h - 2); g.fillStyle = '#080b0c'; g.fillRect(x + 2, y + 2, w - 4, h - 4); g.fillStyle = 'rgba(255,150,40,.07)'; for (let j = y + 3; j < y + h - 3; j += 2) g.fillRect(x + 3, j, w - 6, 1); }
const VERDE = ['#12604a', '#1c4a78', '#7a3410', '#40406a'];   // el color de la chapa dice en qué mundo estás
const Carteles = {
  c: {},
  // tres carteles por zona: cómo se llama, cuánto falta para el control y qué hay en cada camino
  zona(key, last) {
    const id = 'sen_' + key + (last ? 'z' : '') + LANG; if (META[id] && IMG[id]) return id; const Z = ZONES[key], w = worldOf(key), es = LANG === 'es', [c, g] = mkCanvas(480, 92), M = {}, t = (s, x, y, k, cc, a = 'c') => text(s, x, y, cc, { g, a, s: k, sh: 0 }), pie = x => { g.fillStyle = '#4a5050'; g.fillRect(x + 22, 58, 5, 34); g.fillRect(x + 131, 58, 5, 34); g.fillStyle = '#8a9290'; g.fillRect(x + 22, 58, 1, 34); g.fillRect(x + 131, 58, 1, 34); };
    for (let i = 0; i < 3; i++) { const x = i * 160; pie(x); chapa(g, x, 0, 158, 62, i === 1 ? '#0c4a80' : VERDE[w]); M[i] = [x, 0, 158, 92, 7.2]; }
    const L = wrap(T(Z.n), 12); L.slice(0, 2).forEach((s, i) => t(s, 79, (L.length > 1 ? 10 : 16) + i * 18, 2, 0xfff6e0)); t(T(Z.p), 79, 49, 1, 0xf0d890); t(es ? (last ? 'LLEGADA' : 'CONTROL') : last ? 'FINISH' : 'CHECKPOINT', 239, 12, es ? 2 : 2, 0xfff6e0); t('3 KM', 239, 36, 2, 0xf0d890);
    if (last) { t(es ? 'LLEGADA' : 'FINISH', 399, 12, 2, 0xfff6e0); t('500 M', 399, 36, 2, 0xf0d890); } else { t(es ? 'ELEGÍ CAMINO' : 'PICK A ROAD', 399, 12, 1, 0xf0d890); t('◄   ►', 399, 28, 2, 0xfff6e0); t('500 M', 399, 49, 1, 0xf0d890); }
    this.c[id] = [c, M]; for (const b of Gfx.B) if (b) { b.IMG[id] = c; b.META[id] = M; } return id;
  },
  // el otro estilo se cargó después: los carteles son los mismos
  falta(at, k) { const q = this.c[at]; if (!q) return null; IMG[at] = q[0]; META[at] = q[1]; return q[1][k]; },
  // publicidad: los ocho conductores, la radio, el disco, la productora y los otros juegos
  hoja() {
    const f = META.q_calle?.['0'], im = IMG.q_calle; if (!f || !im) return; const es = LANG === 'es', A = [['ADDICTION', es ? '15 TEMAS' : '15 TRACKS', 0xf0562a], ['MANTRIXA', 'FM 90.7', 0x66c4bc], ['VESTIDOR', 'VIOLETA', 0xb890ff], ['PROPHECY', es ? 'EL JUEGO' : 'THE GAME', 0xf0a830], ['DJPORTATIL', es ? 'EN TU CALLE' : 'ON YOUR STREET', 0xa0e070], [es ? 'NO FRENES' : "DON'T BRAKE", '♪ ♪ ♪', 0xffe0a0], ['PASAJE', 'ORBITAL', 0x90d8ff], ['LA ENTERVISTA', es ? 'EN TU TELE' : 'ON YOUR TV', 0xff9080]], n = 8 + A.length, W0 = f[2], [c, g] = mkCanvas((W0 + 1) * n, f[3]), M = {}; let x0, x1, y0, y1;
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
