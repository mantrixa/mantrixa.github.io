// ADDICTION · piel: el tablero y los menús cambian con los bits, como en Prophecy
// 16 BITS (anime): entintado y plano, inclinado, color en dos tonos · 32 BITS (prerender): placas con bisel, brillo y tornillos
'use strict';
const rgbOf = c => [c >> 16 & 255, c >> 8 & 255, c & 255], mixN = (a, b, t) => { const A = rgbOf(a), B = rgbOf(b); return Math.round(A[0] + (B[0] - A[0]) * t) << 16 | Math.round(A[1] + (B[1] - A[1]) * t) << 8 | Math.round(A[2] + (B[2] - A[2]) * t); };
const Piel = {
  c: new Map(),
  // cada pieza se dibuja una sola vez por tamaño y color
  get(k, w, h, fn) { let q = this.c.get(k); if (!q) { if (this.c.size > 260) this.c.clear(); const [c, g] = mkCanvas(w, h); fn((x, y, ww, hh, col, a = 1) => { if (ww <= 0 || hh <= 0) return; g.globalAlpha = a; g.fillStyle = typeof col === 'number' ? css(col) : col; g.fillRect(x, y, ww, hh); g.globalAlpha = 1; }, g); this.c.set(k, q = c); } return q; },
};
// placa del tablero
function plate(x, y, w, h, c = 0xff48d0, a = .72) {
  x = Math.round(x); y = Math.round(y); w = Math.max(6, Math.round(w)); h = Math.max(6, Math.round(h)); if (typeof c !== 'number') c = 0xff48d0; c = tin(c);
  const im = Gfx.a ? Piel.get('a' + w + '|' + h + '|' + c, w + 2, h + 2, r => {
    const s = Math.min(5, Math.max(2, Math.round(h * .16))), L = i => 1 + Math.round(s * (1 - i / (h - 1))), R = i => 1 + w - Math.round(s * i / (h - 1)), dk = mixN(c, 0x070b0e, .82), dd = mixN(c, 0x040608, .92);
    for (let i = -1; i <= h; i++) { const j = clamp(i, 0, h - 1); r(L(j) - 1, i + 1, R(j) - L(j) + 2, 1, 0x05010f); }   // tinta
    for (let i = 0; i < h; i++) { const l = L(i), q = R(i), m = Math.round(l + (q - l) * (.62 - .3 * i / h)); r(l, i + 1, q - l, 1, dd); r(l, i + 1, m - l, 1, dk); if (i < 2) r(l, i + 1, q - l, 1, i ? c : mixN(c, 0xffffff, .5)); r(l, i + 1, i < 2 ? 0 : 2, 1, c); }
    for (let i = 0; i < Math.min(6, h - 3); i++) r(R(h - 1 - i) - (6 - i), h - i, 6 - i, 1, c);   // escuadra de color
  }) : Piel.get('s' + w + '|' + h + '|' + c, w + 2, h + 2, r => {
    const lt = mixN(c, 0xffffff, .55), dk = mixN(c, 0x000008, .62), o = i => (i < 1 || i > h - 2 ? 2 : i < 2 || i > h - 3 ? 1 : 0);
    for (let i = 0; i < h; i++) r(1 + o(i), 1 + i, w - 2 * o(i), 1, 0x07020f);
    for (let i = 1; i < h - 1; i++) { const q = Math.max(1, o(i)), t = i / h, base = mixN(mixN(c, 0x24383a, .55), 0x05090b, Math.min(1, t * 1.25)); r(1 + q, 1 + i, w - 2 * q, 1, mixN(base, 0xffffff, i < h * .42 ? .17 - .1 * t : 0)); }
    r(3, 2, w - 4, 1, lt); r(2, 3, 1, h - 5, mixN(lt, c, .4)); r(3, h - 1, w - 4, 1, dk); r(w - 1, 3, 1, h - 5, dk); r(3, 3, w - 5, 1, mixN(lt, c, .55), .5); r(3, 3, 2, 1, 0xffffff);
    if (w > 54 && h > 30) for (const [px, py] of [[4, 5], [w - 5, 5], [4, h - 5], [w - 5, h - 5]]) { r(px, py, 2, 2, 0x0b1416); r(px, py, 1, 1, lt); }   // tornillos
  });
  G.globalAlpha = Gfx.a ? Math.min(1, a * 1.12) : Math.min(1, a * 1.25); G.drawImage(im, x - 1, y - 1); G.globalAlpha = 1;
}
// marco de los menús
function panel(x, y, w, h) {
  x |= 0; y |= 0; w |= 0; h |= 0; const im = Gfx.a ? Piel.get('P' + w + '|' + h, w + 6, h + 6, r => {
    const k = 8, L = i => Math.max(0, i - (h - k)), R = i => w - Math.max(0, k - 1 - i);   // dos puntas cortadas
    for (let i = 0; i < h; i++) r(4 + L(i), 5 + i, R(i) - L(i), 1, 0x05010f, .55);   // sombra corrida
    for (let i = 0; i < h; i++) r(1 + L(i), 1 + i, R(i) - L(i), 1, 0x05010f);
    for (let i = 1; i < h - 1; i++) { const l = L(i) + 1, q = R(i) - 1; r(1 + l, 1 + i, q - l, 1, 0x1a0b46); r(1 + l, 1 + i, Math.round((q - l) * (.72 - .5 * i / h)), 1, 0x211052); }
    for (let j = 0; j < 7; j++) for (let i = 0; i < w / 4; i++) if ((i + j) % 2 === 0) { const px = 3 + i * 4, py = h - 5 - j * 4; if (px > k + 4 && px < w - 5 && py > 6) r(px, py, j < 3 ? 2 : 1, j < 3 ? 2 : 1, 0x7a4ad0, .3 - j * .03); }   // trama
    r(1, 1, w - k, 2, 0xff48d0); r(1, 1, 2, h - k, 0xff48d0); r(1, 1, 26, 4, 0xff48d0); r(1, 1, 4, 18, 0xff48d0); for (let i = 0; i < k; i++) r(1 + w - k + i, 1 + i, 2, 2, 0xff48d0);
    r(k + 1, h - 1, w - k, 2, 0x40e8ff); r(w - 1, k, 2, h - k, 0x40e8ff); r(w - 25, h - 3, 26, 4, 0x40e8ff); r(w - 3, h - 17, 4, 18, 0x40e8ff); for (let i = 0; i < k; i++) r(1 + i, 1 + h - k + i, 2, 2, 0x40e8ff);
  }) : Piel.get('Q' + w + '|' + h, w + 6, h + 6, r => {
    const o = i => (i < 1 || i > h - 2 ? 3 : i < 2 || i > h - 3 ? 2 : i < 4 || i > h - 5 ? 1 : 0); for (let i = 0; i < h; i++) r(4 + o(i), 5 + i, w - 2 * o(i), 1, 0x05010f, .5);
    for (let i = 0; i < h; i++) r(1 + o(i), 1 + i, w - 2 * o(i), 1, 0x090214);
    for (let i = 1; i < h - 1; i++) { const q = Math.max(1, o(i)), t = i / h, m = t < .5 ? mixN(0xe6e0cc, 0x6c8482, t * 2) : mixN(0x6c8482, 0x1c3034, t * 2 - 1); r(1 + q, 1 + i, w - 2 * q, 1, m); }   // metal petróleo
    r(4, 2, w - 6, 1, 0xffffff); r(2, 4, 1, h - 6, 0xf6f0dc); r(4, h - 1, w - 6, 1, 0x0b1618); r(w - 1, 4, 1, h - 6, 0x142426); r(6, 6, w - 10, h - 10, 0x07020f);
    for (let i = 7; i < h - 5; i++) r(7, i, w - 12, 1, mixN(0x12323a, 0x060c0f, (i - 7) / (h - 12))); r(7, h - 5, w - 12, 1, 0x7ca09a); r(w - 5, 7, 1, h - 11, 0x64847f); for (let i = 7; i < 7 + Math.min(16, h * .22); i++) r(7, i, w - 12, 1, 0xffffff, .09 - (i - 7) * .004);
    for (const [px, py] of [[3, 3], [w - 3, 3], [3, h - 3], [w - 3, h - 3]]) { r(px, py, 2, 2, 0x0b1618); r(px, py, 1, 1, 0xffffff); }
  });
  G.globalAlpha = Gfx.a ? .94 : .97; G.drawImage(im, x - 1, y - 1); G.globalAlpha = 1;
}
// barra del renglón elegido · con un brillo que la recorre
function barra(x, y, w, h = 15, c = 0xe828b8) {
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h); c = tin(c); const an = Gfx.a, s = an ? Math.round(h * .4) : 0; G.drawImage(an ? Piel.get('b' + w + '|' + h + '|' + c, w + 6, h + 5, r => {
    const L = i => 1 + Math.round(s * (1 - i / (h - 1))), R = i => 1 + w - Math.round(s * i / (h - 1)); for (let i = 0; i < h; i++) r(L(i) + 3, i + 4, R(i) - L(i), 1, 0x05010f, .6); for (let i = -1; i <= h; i++) { const j = clamp(i, 0, h - 1); r(L(j) - 1, i + 1, R(j) - L(j) + 2, 1, 0x05010f); }
    for (let i = 0; i < h; i++) { const l = L(i), q = R(i); r(l, i + 1, q - l, 1, i < h * .5 ? mixN(c, 0xffffff, .2) : c); if (!i) r(l, 1, q - l, 1, 0xffffff); r(q - 9, i + 1, 3, 1, 0xffffff, .85); r(q - 4, i + 1, 2, 1, 0xffffff, .85); if (i > h - 3) r(l, i + 1, q - l, 1, mixN(c, 0x200800, .4)); }
  }) : Piel.get('B' + w + '|' + h + '|' + c, w + 6, h + 5, r => {
    const o = i => Math.round(Math.max(0, h / 2 - Math.sqrt(Math.max(0, h * h / 4 - Math.pow(i + .5 - h / 2, 2))))); for (let i = 0; i < h; i++) r(3 + o(i), i + 4, w - 2 * o(i), 1, 0x05010f, .55); for (let i = 0; i < h; i++) r(1 + o(i), i + 1, w - 2 * o(i), 1, 0x12041e);
    for (let i = 1; i < h - 1; i++) { const q = o(i) + 1, t = i / h; r(1 + q, i + 1, w - 2 * q, 1, t < .45 ? mixN(mixN(c, 0xffffff, .55), mixN(c, 0xffffff, .1), t / .45) : mixN(c, mixN(c, 0x140400, .62), (t - .45) / .55)); } for (let i = 2; i < h * .4; i++) r(1 + o(i) + 5, i + 1, w - 2 * o(i) - 10, 1, 0xffffff, .3); r(1 + h * .5, h - 2, w - h, 1, mixN(c, 0xffffff, .45), .7);
  }), x - 1, y - 1);
  const u = ((Scene.t * 3) % 210) / 100; if (u < 1) { const px = Math.round(x + 6 + u * (w - 26)); G.globalAlpha = an ? .4 : .3; G.fillStyle = '#fff'; for (let i = 1; i < h - 1; i++) G.fillRect(px + Math.round((an ? s : 5) * (1 - i / h)), y + i, an ? 5 : 7, 1); G.globalAlpha = 1; }
}
// títulos: cromados en 32 bits, planos y entintados en 16
const CHROME = {}, PALS = { mag: ['#ffffff', '#ffe6c8', '#f0662e', '#3a0e06', '#c23c18', '#ffb070', '#fff2d8'], oro: ['#ffffff', '#ffeeb4', '#f0a830', '#4a1c08', '#e06a20', '#ffd890', '#fff6d8'], cian: ['#ffffff', '#dcf4ea', '#58b8b0', '#0c2a30', '#2c7074', '#a4dcd0', '#ffffff'], rojo: ['#ffffff', '#ffc8b0', '#e83028', '#380808', '#a01c14', '#ff8a60', '#ffffff'], lila: ['#ffffff', '#f6ecd4', '#b8a888', '#2a2620', '#7c705c', '#e4d8bc', '#ffffff'] };
const PLAN = { mag: ['#fff8ea', '#ffd4a8', '#f0562a', '#8c2410'], oro: ['#fffaf0', '#ffe6a0', '#f0a028', '#8a3c10'], cian: ['#ffffff', '#c8ece4', '#4cb0a8', '#17484c'], rojo: ['#ffffff', '#ffc8b0', '#e83028', '#5c0c0c'], lila: ['#ffffff', '#f2e8d0', '#c0ae8a', '#4c4434'] };
function chrome(str, cx, y, s, pal = 'mag', o = {}) {
  const an = Gfx.a; str = String(str).toUpperCase(); const k = (an ? 'a' : 's') + str + s + pal + (o.sl ?? 1); let c = CHROME[k];
  if (!c) {
    const sl = o.sl ?? 1, w = textW(str, s) + (s > 1 ? str.length : 0) + 9 * sl + 9, h = 9 * s + 8, [m, mg] = mkCanvas(w, h); let x = 3;
    for (const ch of str) { if (ch !== ' ') { const gl = glyph(ch, 0xffffff); for (let r = 0; r < 9; r++) { const q = x + Math.round((9 - r) * sl); mg.drawImage(gl, 0, r, 5, 1, q, 3 + r * s, 5 * s, s); if (s > 1) mg.drawImage(gl, 0, r, 5, 1, q + 1, 3 + r * s, 5 * s, s); } } x += 6 * s + (s > 1 ? 1 : 0); }
    const [f, fg] = mkCanvas(w, h), top = 3 + 2 * s, bot = 3 + 9 * s; fg.drawImage(m, 0, 0); fg.globalCompositeOperation = 'source-in';
    if (an) { const P = PLAN[pal]; fg.fillStyle = P[1]; fg.fillRect(0, 0, w, h); fg.globalCompositeOperation = 'source-atop'; fg.fillStyle = P[2]; fg.fillRect(0, Math.round(top + (bot - top) * .5), w, h); fg.fillStyle = P[0]; fg.fillRect(0, 0, w, top + Math.max(1, s >> 1)); }
    else { const gr = fg.createLinearGradient(0, top, 0, bot), P = PALS[pal]; if (s >= 3) [0, .2, .47, .5, .56, .8, 1].forEach((q, i) => gr.addColorStop(q, P[i])); else [[0, 0], [.42, 1], [.58, 2], [1, 5]].forEach(([q, i]) => gr.addColorStop(q, P[i])); fg.fillStyle = gr; fg.fillRect(0, 0, w, h); }
    const tint = v => { const [d, dg] = mkCanvas(w, h); dg.drawImage(m, 0, 0); dg.globalCompositeOperation = 'source-in'; dg.fillStyle = v; dg.fillRect(0, 0, w, h); return d; }, d = tint('#07090c'), N8 = [[0, 1], [2, 1], [1, 0], [1, 2], [0, 0], [2, 2], [0, 2], [2, 0]];
    const [e, eg] = mkCanvas(w + 5, h + 5); if (an && s > 1) { const q = tint(PLAN[pal][3]), n = Math.min(3, s); for (let i = n; i >= 1; i--) for (const [a, b] of i === n ? N8 : [[1, 1]]) eg.drawImage(i === n ? d : q, i + a - 1 + (i === n ? 0 : 1), i + b - 1 + (i === n ? 0 : 1)); } else for (let i = Math.max(1, s - 1); i >= 1; i--) eg.drawImage(d, i + 1, i + 1);
    for (const [a, b] of N8) eg.drawImage(d, a, b); eg.drawImage(f, 1, 1); c = CHROME[k] = e;
  }
  G.drawImage(c, Math.round(o.a === 'l' ? cx : o.a === 'r' ? cx - c.width : cx - c.width / 2), Math.round(y - 3 - 2 * s));
}
// luz del tablero (vueltas, barras): inclinada y plana, o con bisel
function led(x, y, w, h, c, on = 1) {
  c = tin(c);   if (Gfx.a) { const k = Math.max(1, Math.round(h * .3)); box(x + 1, y, w, k, on ? mixN(c, 0xffffff, .35) : 0x3a2a78); box(x, y + k, w, h - k, on ? c : 0x2a1c5c); }
  else { box(x, y, w, h, on ? c : 0x1c1048); box(x, y, w, 1, on ? mixN(c, 0xffffff, .6) : 0x3c2a7c); box(x, y, 1, h, on ? mixN(c, 0xffffff, .35) : 0x2c1c60); box(x, y + h - 1, w, 1, on ? mixN(c, 0x000000, .5) : 0x0c0628); }
}

// ---------- BITS: pasar de 16 a 32 y volver ----------
// SELECT en el mando, B en el teclado y el botón BITS en la pantalla · cambia los dibujos, el tablero y los menús
const [biC, biG] = mkCanvas(BW, BH), biS = document.createElement('canvas'); biS.width = BW; biS.height = BH; Marco.al.push(() => { biC.width = biS.width = BW; biC.height = biS.height = BH; biG.imageSmoothingEnabled = false; }); const biH = biS.getContext('2d', { willReadFrequently: true });
const Bits = {
  t: 0, N: 34, i: 0, wait: -1, msg: 0, was: {},
  race() { const c = Scene.cur === Ver ? Race : Scene.cur, u = Scene.under(); return c === Race || c === Split ? c : u === Race || u === Split ? u : null; },
  now() { const r = this.race(); return (r === Race ? r.gx : r === Split ? r.w?.[0]?.Race?.gx : OPT.gfx) | 0; },
  off() { const c = Scene.cur; return !c || c === Boot || c === Apertura || c === Carga || (c === Controls && Controls.w) || !!Scene.next || (c === Race && c.demo); },
  // el botón: en carrera va entre los puntos y el tiempo; en los menús, arriba a la derecha
  at() { const c = Scene.cur; if (this.off() || c === Split || c === Ver || c === Disco || (c === Race && (H < 200 || c.pr || c.demo))) return null; if (c === Race) return [89, 3]; const x = c.bitx?.(); return [x ?? W - 60, 3]; },
  pads() { let v = 0; for (const p of [...(navigator.getGamepads ? navigator.getGamepads() : [])]) if (p && p.connected) { const b = padBtns(p), on = In.P.bits.some(k => b[k] > .35); if (on && !this.was[p.index]) v = 1; this.was[p.index] = on; } return v; },
  tick() {
    Vista.corre();
    if (this.t > 0 && ++this.t > this.N) this.t = 0; if (this.msg > 0) this.msg--; const pad = this.pads(); if (this.off()) { this.wait = -1; return; } const q = this.at(), tap = q && In.tapIn(q[0] - 3, 0, 62, 24); if (tap) In.tap = null;
    if (tap || pad || (Scene.cur !== Nick && !(Scene.cur === Name) && In.K.bits.some(k => In.edge.has(k)))) { if (this.wait >= 0) this.wait = -1; else if (!this.t) this.ask(this.now() ? 0 : 1); } if (this.wait >= 0 && this.ready(this.wait)) this.go(this.wait);
  },
  ready(i) { const b = Gfx.bank(i), r = this.race(); return r ? Gfx.ready(b, r.keys()) : b.up && !!b.IMG.m_titulo && (this.fz === i || [...Vista.U].every(k => b.IMG[k])); },
  ask(i) {
    if (this.ready(i)) return this.go(i); this.wait = i; Snd.play('sel'); const b = Gfx.bank(i), r = this.race(); Gfx.load(null, b).then(() => (r ? Gfx.floor(WORLD, b).then(() => r.keys().forEach(k => ['bg_', 'n_', 'p_'].forEach(p => loadImg(p + k, 'png', b).catch(() => {})))) : Promise.all([...Vista.U].map(k => loadImg(k, 'png', b).catch(() => {}))).then(() => { this.fz = i; }))).catch(() => { if (this.wait === i) { this.wait = -1; Snd.play('back'); } });
  },
  fz: -1, go(i) { this.wait = -1; this.fz = -1; this.i = i; biG.drawImage(buf, 0, 0); OPT.gfx = i; saveOpt(); const r = this.race(); Gfx.set(i); r?.restyle(i); this.t = 1; this.N = Scene.cur === Race || Scene.cur === Split ? 24 : 34; this.msg = 70; Snd.play('bits'); },
  // ficha con patitas
  pill(x, y) { const i = this.now(), s = BITN[i] + ' BITS', c = i ? 0x40e8ff : 0xffc030; for (let k = 0; k < 7; k++) { box(x + 5 + k * 7, y - 1, 3, 1, i ? 0x90f4ff : 0xffe090); box(x + 5 + k * 7, y + 14, 3, 1, i ? 0x90f4ff : 0xffe090); } plate(x, y, 56, 14, c, .9); if (this.msg > 0 && this.msg % 12 < 6) { G.strokeStyle = '#ffffff'; G.strokeRect(x + .5, y + .5, 55, 13); } text(s, x + 28, y + 4, this.msg > 0 && this.msg % 12 < 6 ? c : 0xffffff, { a: 'c' }); },
  draw() {
    const q = this.at(); if (q) { this.pill(q[0], q[1] + 1); const k = In.dev === 'touch' ? '' : In.dev === 'pad' ? PADN[In.P.bits[0]] : keyName(In.K.bits[0]); if (k && Scene.cur !== Race) text(k, q[0] - 3, q[1] + 6, 0x90f0ff, { a: 'r', ol: 1 }); }
    if (this.wait >= 0) { const b = Gfx.bank(this.wait), n = Math.round(100 * (b.up ? 1 : b.p || 0)), s = (LANG === 'es' ? 'CARGANDO ' : 'LOADING ') + BITN[this.wait] + ' BITS  ' + n + '%', w = textW(s) + 22; plate(W / 2 - w / 2, H - 25, w, 19, 0xffc030, .95); text(s, W / 2, H - 20, 0xffffff, { a: 'c' }); box(W / 2 - w / 2 + 8, H - 10, (w - 16) * n / 100, 2, 0xffc030); }
  },
  // el pase: hacia 32 una línea de barrido va dejando el dibujo nuevo · hacia 16 la imagen se rompe en bloques y se vuelve a armar
  over() {
    const c = G.canvas; if (this.t > 0) {
      const u = this.t / this.N; G.globalAlpha = 1; G.imageSmoothingEnabled = false;
      if (this.i) { const y = Math.round(H * u * u * (3 - 2 * u)), n = 4, w = Math.ceil(W / n), h = Math.ceil(H / n); biH.imageSmoothingEnabled = false; biH.drawImage(biC, 0, 0, W, H, 0, 0, w, h); const y0 = Math.floor(y / n); if (h > y0) G.drawImage(biS, 0, y0, w, h - y0, 0, y0 * n, W, (h - y0) * n); box(0, y - 9, W, 9, 0x40e8ff, .22); box(0, y - 3, W, 2, 0x40f0ff, .9); box(0, y - 1, W, 3, 0xffffff); box(0, y + 2, W, 2, 0xff48d0, .9); for (let k = 0; k < 16; k++) { const x = (k * 97 + this.t * 31) % W, l = 4 + (k * 13 + this.t * 7) % 22; box(x, y + 4, 2, l, k & 1 ? 0xff48d0 : 0x40f0ff, .75); } }
      else { const a = u < .5, M = [2, 3, 5, 8, 12, 16], k = M[Math.min(5, Math.floor((a ? u : 1 - u) * 12))], w = Math.ceil(W / k), h = Math.ceil(H / k); biH.imageSmoothingEnabled = k < 9; biH.drawImage(a ? biC : c, 0, 0, W, H, 0, 0, w, h); if (k > 4) { const d = biH.getImageData(0, 0, w, h), D = d.data; for (let q = 0; q < D.length; q += 4) for (let z = 0; z < 3; z++) D[q + z] = Math.round(D[q + z] / 36.43) * 36.43; biH.putImageData(d, 0, 0); } for (let j = 0; j < h; j++) { const sh = k > 4 && (j * 7 + this.t) % 5 === 0 ? ((j * 13 + this.t * 3) % 5 - 2) * k : 0; G.drawImage(biS, 0, j, w, 1, sh, j * k, w * k, k); } if (Math.abs(u - .5) < .1) box(0, 0, W, H, 0xffc030, .25); }
    }
    // el aviso es la misma ficha, que titila un momento · en pantalla partida, que no la tiene, una etiqueta chica sobre la línea del medio
    if (this.msg > 0 && !this.off() && !this.at() && !Scene.cur.paused) { const s = GFXN[this.i], w = textW(s) + 14; plate(W / 2 - w / 2, 105, w, 14, this.i ? 0x40e8ff : 0xffc030, Math.min(.95, this.msg / 14)); text(s, W / 2, 109, 0xffffff, { a: 'c' }); }
  },
};
