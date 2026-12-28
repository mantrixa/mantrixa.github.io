// ADDICTION · motor de ruta: trazado, bifurcaciones y dibujo línea por línea con escalado de sprites
'use strict';
const SEG = 2, RW = 6.5, FOC = 248, HZ = 104, DRAW = 170, FORKN = 250, FK = .00033, DECIDE = 70, PXU = 40.6;
// cámaras: distancia al auto, altura y horizonte · k = píxeles por metro donde está tu auto
// s = la misma cámara en media pantalla (dos jugadores) · in = primera persona · hood = desde el capó, sin parabrisas
const CAMS = [
  { id: 'cerca', n: { es: 'CERCA', en: 'CLOSE' }, c: { es: 'CERCA', en: 'CLOSE' }, pz: 6.1, h: 2.27, hz: 104, s: { pz: 9, h: 2.1, hz: 45 } },
  { id: 'lejos', n: { es: 'LEJOS', en: 'FAR' }, c: { es: 'LEJOS', en: 'FAR' }, pz: 9.25, h: 3.42, hz: 92, s: { pz: 12.6, h: 3.1, hz: 38 } },
  { id: 'dentro', n: { es: 'DENTRO DEL AUTO', en: 'INSIDE THE CAR' }, c: { es: 'DENTRO', en: 'INSIDE' }, pz: .3, h: 1.16, hz: 92, in: 1, s: { pz: .3, h: 1.16, hz: 44 } },
  { id: 'capo', n: { es: 'CAPÓ, SIN PARABRISAS', en: 'HOOD, NO WINDSHIELD' }, c: { es: 'CAPÓ', en: 'HOOD' }, pz: -.2, h: 1.06, hz: 102, in: 1, hood: 1, s: { pz: -.2, h: 1.06, hz: 46 } }];
const camP = i => (H < 200 ? CAMS[i].s : CAMS[i]);
let CV = { pz: 6.1, h: 2.27, hz: 104, k: FOC / 6.1, py: 196, in: 0, i: 0, t: 1, from: null,
  hood: 0, set(i, now) { const c = CAMS[i]; if (now || c.in || CAMS[this.i].in) { this.t = 1; this.from = null; } else { this.t = 0; this.from = { pz: this.pz, h: this.h, hz: this.hz }; } this.i = i; this.in = c.in ? 1 : 0; this.hood = c.hood ? 1 : 0; this.tick(); },
  tick() { const c = camP(this.i); if (this.t < 1) { this.t = Math.min(1, this.t + .06); const e = this.t * this.t * (3 - 2 * this.t); for (const q of ['pz', 'h', 'hz']) this[q] = this.from[q] + (c[q] - this.from[q]) * e; } else { this.pz = c.pz; this.h = c.h; this.hz = c.hz; } this.k = this.in ? PXU : FOC / this.pz; this.py = this.in ? H - 14 : this.hz + this.h * this.k; } };
// huellas de goma: por cada medio metro de ruta, dónde pisaron las ruedas
let Skid = { m: new Map(), add(z0, z1, xs, a) { for (let q = Math.floor(z0 * 2); q <= Math.floor(z1 * 2); q++) { const o = this.m.get(q); if (o) o.push(...xs.map(x => [x, a])); else this.m.set(q, xs.map(x => [x, a])); } if (this.m.size > 700) for (const k of this.m.keys()) { this.m.delete(k); if (this.m.size < 500) break; } }, clear() { this.m.clear(); } };
const ZLEN = 1960, ZLAST = 1850;   // largo de cada zona, en tramos de 2 m (la última es la de la llegada)
const forkS = t => FK * t * t;   // separación de cada brazo respecto del medio
const seedOf = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
const rng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const hsh = n => { n = Math.imul(n ^ 0x5bd1e995, 0x5bd1e995); n ^= n >>> 13; n = Math.imul(n, 0x5bd1e995); return (n ^ n >>> 15) >>> 0; };

// lo más ancho que es un objeto en los dos estilos: así ninguno pisa la ruta al cambiar de bits
const ancho = (at, k) => Math.max(...[ATLAS_A, ATLAS_S].map(A => { const f = A[at] && A[at][k]; return f ? f[2] / f[3] : 0; }));
let Track = {
  segs: [], zones: [], fork: null, goalZ: 0,
  reset(key) { this.segs = []; this.zones = []; this.fork = null; this.goalZ = 0; this.add(key, 0); },
  // agrega una zona entera (y su bifurcación, o la llegada si es la última)
  add(key, row) {
    const Z = ZONES[key], S = this.segs, r = rng(seedOf(key) + 11), zi = this.zones.length, i0 = S.length; let y = i0 ? S[i0 - 1].y : 0; const y0 = y;
    this.zones.push({ key, row, z0: i0 * SEG, i0, Z });
    const push = (c, yy) => { const s = { y: yy, c, s: 0, oth: 0, zi, mix: 0, pr: [] }; S.push(s); return s; };
    const sec = (en, ho, le, c, dy) => { const n = en + ho + le, a = y; for (let i = 0; i < n; i++) { const k = i < en ? (i / en) ** 2 : i < en + ho ? 1 : 1 - ((i - en - ho) / le) ** 2, t = i / n; push(c * k, a + dy * (.5 - .5 * Math.cos(Math.PI * t))); } y = a + dy; };
    const last = row === 4, L = last ? ZLAST : ZLEN, MAG = [.0020, .0036, .0054, .0074]; sec(20, zi ? 40 : 70, 10, 0, 0);
    let side = r() < .5 ? -1 : 1;
    while (S.length - i0 < L - 70) {
      const q = r(), hard = Math.min(3, Math.floor(r() * (2.1 + row * .42))), c = MAG[hard] * Z.curv * (.85 + .3 * r()) * side, room = y - y0, up = (room > 26 ? -1 : room < -26 ? 1 : r() < .5 ? -1 : 1) * (6 + 18 * r()) * Z.hills; if (r() < .72) side = -side;
      if (q < .14) sec(12, 24 + r() * 30 | 0, 12, 0, 0); else if (q < .30) { sec(20, 20 + r() * 20 | 0, 24, 0, up); sec(20, 10, 24, 0, -up * .8); } else if (q < .60) sec(24, 26 + r() * 46 | 0, 24, c, r() < .45 ? up * .7 : 0);
      else if (q < .78) { sec(20, 18, 20, c, 0); sec(20, 18, 20, -c, up * .5); sec(20, 14, 20, c * .9, 0); } else if (q < .9) sec(26, 30, 26, c, up); else { const w = Math.min(5, 3 + r() * 3 | 0); for (let i = 0; i < w; i++) { sec(9, 3, 9, c * .4, 5.5 * Z.hills); sec(9, 3, 9, c * .4, -5.5 * Z.hills); } }
    }
    // todas las zonas miden lo mismo (así dos autos en rutas distintas se pueden comparar): si se pasó, se corta suavizando la curva
    if (S.length - i0 > L - 40) { S.length = i0 + L - 40; const yb = S[S.length - 29].y; let sl = S[S.length - 28].y - yb; for (let i = 0; i < 28; i++) { const s = S[S.length - 28 + i], k = 1 - (i + 1) / 28; s.c *= k; s.y = (y = (i ? S[S.length - 29 + i].y : yb) + sl * k); } }
    sec(20, L - (S.length - i0) - 20, 0, 0, 0);
    // ---- objetos al costado
    const tot = Z.props.reduce((a, p) => a + p[3], 0), at = 'p_' + key, put = (s, k, x, o = {}) => { const f = (o.at ? META[o.at] : META[at])[k], h = o.h || f[4]; s.pr.push({ at: o.at || at, k, x, h, w: h * f[2] / f[3], fl: !!o.fl, up: o.up || 0, r: o.soft ? 0 : (w => (o.rr ? w * o.rr : w / h > .62 ? w * .4 : Math.min(1.1, w * .3)))(h * f[2] / f[3]) }); };
    const pick = () => { let q = r() * tot; for (const p of Z.props) if ((q -= p[3]) <= 0) return p; return Z.props[0]; };
    this.put = put;
    const scatter = (s, sd, extra = 0) => { const p = pick(), fl = Z.float && Z.float.includes(p[0]), m_ = META[at][p[0]], hh = m_[4] * (.82 + .36 * r()), ww = hh * ancho(at, p[0]), x = Math.max(p[1] + (p[2] - p[1]) * r() ** 1.5, ww / hh > .62 ? 8.1 + ww * .5 : Math.max(9, 7.8 + ww * .34)) + extra; put(s, p[0], sd * x, { fl: r() < .5, up: fl ? 1.5 + r() * 9 : Z.space && !fl ? 0 : 0, soft: fl, h: hh }); };
    const E = S.length, dens = Z.space ? .15 : .25;
    for (let i = i0 + (zi ? 6 : 26); i < E; i++) {
      const s = S[i], j = i - i0; if (Z.deco && j % Z.deco[2] === 0) { put(s, Z.deco[0], -Z.deco[1], { rr: .16 }); put(s, Z.deco[0], Z.deco[1], { fl: 1, rr: .16 }); }
      if (r() < dens) scatter(s, -1); if (r() < dens) scatter(s, 1);
      if (Math.abs(s.c) > .0042 && j % 9 === 0) put(s, 0, -Math.sign(s.c) * 9.2, { at: 'p_misc', fl: s.c < 0, h: 2.6 });
      if (!Z.space && j % 210 === 120) { const b = Math.floor(r() * 5); put(s, b, (r() < .5 ? -1 : 1) * 12.5, { at: 'bill', h: 6.4 }); }
    }
    // público
    const crowd = (a, b, st = 3) => { for (let i = a; i < b; i += st) { const s = S[i]; if (!s) continue; put(s, r() < .5 ? 2 : 3, -(8.9 + r() * 1.4), { at: 'p_misc', soft: 1 }); put(s, r() < .5 ? 2 : 3, 8.9 + r() * 1.4, { at: 'p_misc', soft: 1, fl: 1 }); } };
    if (!zi) { crowd(i0 + 4, i0 + 40); S[i0 + 34].gate = 'ini'; put(S[i0 + 33], 4, -8.4, { at: 'p_misc', soft: 1 }); } else { S[i0 + 2].gate = 'chk'; crowd(i0 + 1, i0 + 14, 4); }
    if (last) { const g = i0 + L; this.goalZ = g * SEG; crowd(g - 60, g + 40, 2); S[g - 1].gate = 'goal'; put(S[g - 2], 4, 8.4, { at: 'p_misc', soft: 1 }); this.fork = null; for (let i = 0; i < 260; i++) { const s = push(0, y); if (i > 3 && r() < dens) scatter(s, r() < .5 ? -1 : 1); } return; }
    // ---- bifurcación
    const f0 = S.length; this.fork = { i: f0, z: f0 * SEG, row, pos: ROUTE[row].indexOf(key), done: 0 }; const D = Math.ceil(Math.sqrt((RW + 1.1) / FK) / SEG);
    for (let i = 0; i < FORKN; i++) {
      const s = push(0, y), sp = forkS(i * SEG); s.s = sp; s.fk = 1; s.mix = clamp((i - 84) / 130, 0, 1); if (i === 14) s.gate = 'fork';
      if (i > 20 && i % 12 === 0) { put(s, 0, -(sp + 9), { at: 'p_misc', h: 2.6, fl: 1 }); put(s, 0, sp + 9, { at: 'p_misc', h: 2.6 }); }
      if (r() < dens) { scatter(s, -1, sp); } if (r() < dens) scatter(s, 1, sp);
      if (i === D) put(s, 1, 0, { at: 'p_misc', h: 2.4, rr: .42 }); if (i > D + 4 && i < D + 12 && i % 4 === 0) put(s, 1, 0, { at: 'p_misc', h: 2 });
      if (i > D + 22 && r() < .4) { const p = pick(), m = sp - RW - 3 - META[at][p[0]][4] * .2; if (m > 1) put(s, p[0], (r() * 2 - 1) * m, { fl: r() < .5 }); }
    }
  },
  // el jugador eligió: la ruta elegida pasa a ser la principal y la otra se aleja
  decide(side, idx) {
    const F = this.fork, S = this.segs, r2 = F.row + 1, key = ROUTE[r2][F.pos + (side > 0 ? 1 : 0)]; F.done = side;
    for (let i = idx; i < F.i + FORKN; i++) { const s = S[i], sp = forkS((i - F.i) * SEG); s.c = side * 2 * FK; s.oth = -2 * side * sp; s.s = 0; for (const p of s.pr) p.x -= side * sp; }
    const old = F; this.add(key, r2); this.zones[this.zones.length - 1].from = old; return key;
  },
  at(z) { return this.segs[clamp(Math.floor(z / SEG), 0, this.segs.length - 1)]; },
  y(z) { const i = clamp(Math.floor(z / SEG), 0, this.segs.length - 2), t = z / SEG - i, S = this.segs; return S[i].y + (S[i + 1].y - S[i].y) * t; },
};

// ---------- dibujo de la ruta en un buffer de 32 bits ----------
const [roadC, roadG] = mkCanvas(W, H), roadI = roadG.createImageData(W, H), R32 = new Uint32Array(roadI.data.buffer);
const abgr = c => (0xff000000 | (c & 255) << 16 | (c & 0xff00) | c >> 16 & 255) >>> 0;
const mixc = (a, b, f) => { const i = 256 - f; return (0xff000000 | (((a & 0xff00ff) * i + (b & 0xff00ff) * f) >>> 8 & 0xff00ff) | (((a & 0xff00) * i + (b & 0xff00) * f) >>> 8 & 0xff00)) >>> 0; };
const shade = (c, k) => { const f = v => clamp(v * k, 0, 255) | 0; return (0xff000000 | f(c >> 16 & 255) << 16 | f(c >> 8 & 255) << 8 | f(c & 255)) >>> 0; };
const Ground = {
  tex: {}, ok: ROUTES.map(() => false),
  init(w = 0, step, done, b = Gfx.cur) {   // pisos de 256x256 con versiones reducidas para lo lejano, y una más oscura para las franjas
    const TX_ = b.tex, OK = b.ok, im = b.IMG[w ? 'ground' + (w + 1) : 'ground'], c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0);
    const one = (k, i) => {
      const d = new Uint32Array(g.getImageData((i % 5) * 256, Math.floor(i / 5) * 256, 256, 256).data.buffer), lv = [d]; let n = 256;
      while (n > 4) { const s = lv[lv.length - 1], m = n >> 1, o = new Uint32Array(m * m); for (let y = 0; y < m; y++) for (let x = 0; x < m; x++) { let r = 0, gg = 0, b = 0; for (const p of [s[y * 2 * n + x * 2], s[y * 2 * n + x * 2 + 1], s[(y * 2 + 1) * n + x * 2], s[(y * 2 + 1) * n + x * 2 + 1]]) { r += p & 255; gg += p >> 8 & 255; b += p >> 16 & 255; } o[y * m + x] = (0xff000000 | (b >> 2) << 16 | (gg >> 2) << 8 | r >> 2) >>> 0; } lv.push(o); n = m; }
      TX_[k] = [lv, lv.map(a => a.map(v => shade(v, .86)))];
    }, L = ROUTES[w].flat();
    let i = 0; const nx = () => { one(L[i], i); step?.(); if (++i < L.length) setTimeout(nx, w ? 12 : 4); else { OK[w] = true; done?.(); } }; nx();   // de a poco: no traba la intro ni el título
  },
};
let ZC = {};   // colores de cada zona ya convertidos
function zcol(k) { if (ZC[k]) return ZC[k]; const Z = ZONES[k], I = ZINFO[k], a = v => abgr(v), h = I.haze; return ZC[k] = { r0: a(Z.road[0]), r1: a(Z.road[1]), b0: a(Z.rum[0]), b1: a(Z.rum[1]), ln: a(Z.line), ne: a(Z.neon), hz: (0xff000000 | h[2] << 16 | h[1] << 8 | h[0]) >>> 0, wet: Z.fx === 'wet' || Z.fx === 'rain' || (REFL[k] || 0) > .13, groove: k === 'groove', space: Z.space, tex: Ground.tex[k] }; }
const span = (o, a, b, c) => { a = a < 0 ? 0 : a > W ? W : Math.round(a); b = b > W ? W : b < 0 ? 0 : Math.round(b); if (b > a) R32.fill(c, o + a, o + b); };
let PULSE = 0, BEATN = 0;
const mixZ = (A, B, f) => { const o = Object.assign({}, A); for (const k of ['r0', 'r1', 'b0', 'b1', 'ln', 'ne', 'hz']) o[k] = mixc(A[k], B[k], f); o.B = B; o.f = f; return o; };
function roadRow(y, cx, sc, z, dz, sg, C) {
  const o = y * W, fq = dz / (DRAW * SEG), fog = Math.min(222, fq * Math.sqrt(fq) * 250) | 0, band = Math.floor(z / 9) & 1, f = c => (fog ? mixc(c, C.hz, fog) : c);
  if (!C.space) {
    const du = 16 / sc; let l = 0; while (l < 6 && (1 << l) < du * .75) l++; const n = 256 >> l, m = n - 1, T = C.tex[band][l], v = ((z * 16) >> l & m) * n; let u = (-cx / sc * 16 / (1 << l) + 4096 * n) * 65536 / 65536; const st = du / (1 << l);
    if (C.B && !C.B.space) { const U = C.B.tex[band][l], i = 256 - C.f; for (let x = 0; x < W; x++, u += st) { const a = T[v + (u & m)], b = U[v + (u & m)]; R32[o + x] = 0xff000000 | (((a & 0xff00ff) * i + (b & 0xff00ff) * C.f) >>> 8 & 0xff00ff) | (((a & 0xff00) * i + (b & 0xff00) * C.f) >>> 8 & 0xff00); } if (fog > 5) for (let x = 0; x < W; x++) R32[o + x] = mixc(R32[o + x], C.hz, fog); }
    else if (C.B) { const th = C.f; for (let x = 0; x < W; x++, u += st) if ((hsh((Math.floor(u / 6) * 131 + Math.floor(z * 2)) | 0) & 255) > th) R32[o + x] = fog > 5 ? mixc(T[v + (u & m)], C.hz, fog) : T[v + (u & m)]; }
    else if (fog < 6) for (let x = 0; x < W; x++, u += st) R32[o + x] = T[v + (u & m)];
    else { const i = 256 - fog, hr = (C.hz & 0xff00ff) * fog, hg = (C.hz & 0xff00) * fog; for (let x = 0; x < W; x++, u += st) { const c = T[v + (u & m)]; R32[o + x] = 0xff000000 | (((c & 0xff00ff) * i + hr) >>> 8 & 0xff00ff) | (((c & 0xff00) * i + hg) >>> 8 & 0xff00); } }
  }
  const A = sg.s ? cx - sg.s * sc : cx, two = sg.s > .05 || sg.oth, Bx = sg.s ? cx + sg.s * sc : cx + sg.oth * sc, w = RW * sc, near = hsh(Math.floor(z * 1.4)) & 7, base = f(shade(band ? C.r1 : C.r0, .955 + near * .013)), rb = f(Math.floor(z / 2.6) & 1 ? C.b0 : C.b1), ne = mixc(shade(C.ne, .5 + .6 * PULSE), C.hz, fog >> 1), ln = f(C.ln), dash = (z % 11) < 5.4, mid = (A + Bx) / 2;
  const roads = two ? [A, Bx] : [A];
  for (const c of roads) { span(o, c - w - .95 * sc, c + w + .95 * sc, ne); span(o, c - w - .62 * sc, c + w + .62 * sc, rb); }
  for (const c of roads) {
    span(o, c - w, c + w, base);
    if (dz < 150) { const dk = shade(base, .93); for (const q of [-4.9, -1.6, 1.6, 4.9]) { span(o, c + (q - .75) * sc, c + (q - .4) * sc, dk); span(o, c + (q + .4) * sc, c + (q + .75) * sc, dk); } }
    if (C.wet) { span(o, c - .9 * sc, c + .9 * sc, mixc(base, C.hz, 70)); span(o, c - w, c - w + .8 * sc, mixc(base, C.ne, 50 + 60 * PULSE | 0)); span(o, c + w - .8 * sc, c + w, mixc(base, C.ne, 50 + 60 * PULSE | 0)); }
    if (C.space && (z % 8) < .5) span(o, c - w, c + w, f(mixc(C.r0, C.ne, 130)));
    if (C.groove) { const bz = Math.floor(z / 5); if ((z % 5) > .4) for (let k = 0; k < 4; k++) if ((hsh(k * 71 + bz * 13 + BEATN * 7) & 3) === 0) span(o, c + (-RW + k * RW / 2 + .2) * sc, c + (-RW + (k + 1) * RW / 2 - .2) * sc, f(mixc(base, (k + bz) & 1 ? C.b0 : C.b1, 60 + 120 * PULSE | 0))); }
  }
  if (dz < 46) { const mk = Skid.m.get(Math.floor(z * 2)); if (mk) for (const [mx, a] of mk) { const x0 = cx + mx * sc, hw = Math.max(.6, .13 * sc); for (let x = Math.max(0, Math.round(x0 - hw)); x < Math.min(W, Math.round(x0 + hw)); x++) R32[o + x] = shade(R32[o + x] & 0xffffff, 1 - a); } }
  const lw = Math.max(.55, .1 * sc);
  roads.forEach((c, i) => {
    const lim = !two ? null : c < roads[1 - i] ? -1 : 1, bar = (q, hw) => { const x = c + q * sc; if (lim === -1 && x > mid && sg.s) return; if (lim === 1 && x < mid && sg.s) return; span(o, x - hw, x + hw, ln); };
    bar(-RW + .4, lw); bar(RW - .4, lw); if (dash) { bar(-RW / 2, lw); bar(0, lw); bar(RW / 2, lw); }
  });
}

// ---------- cuadro completo ----------
const RBTN = [284, 187, 54, 30];   // botón de la radio en la pantalla táctil, al lado del mapa
const PX = new Float32Array(DRAW + 2), PY = new Float32Array(DRAW + 2), PS = new Float32Array(DRAW + 2), CL = new Float32Array(DRAW + 2);
let Cam = { x: 0, sm: 0, head: 0, bg: 0, hz: HZ, sx: 0, sy: 0, zi: 0, zf: 1, shake: 0 };
function drawBG(k, a) {
  const I = ZINFO[k], im = IMG['bg_' + k], nr = IMG['n_' + k]; if (!im) return; G.globalAlpha = a; const top = Math.round(I.h === 224 ? (Cam.hz - CV.hz) * .35 + (CV.hz - HZ) : Cam.hz - I.sky); let x = -(((Cam.bg * .55) % I.w) + I.w) % I.w; x = Math.round(x);
  if (top > 0) { const t = Math.min(top, I.h); G.save(); G.translate(0, top); G.scale(1, -1); G.drawImage(im, 0, 0, I.w, t, x, 0, I.w, t); if (x + I.w < W) G.drawImage(im, 0, 0, I.w, t, x + I.w, 0, I.w, t); G.restore(); } if (I.h === 224) { G.drawImage(im, x, top - 4); G.drawImage(im, x + I.w, top - 4); if (top < 4) box(0, 220 + top, W, 8 - Math.min(0, top), 0x08041a, a); } else { G.drawImage(im, x, top); if (x + I.w < W) G.drawImage(im, x + I.w, top); }
  if (I.h !== 224) { G.fillStyle = `rgb(${I.haze.map((v, i) => (v * .6 + I.avg[i] * .4) | 0)})`; G.fillRect(0, Math.round(Cam.hz) + 22, W, H); }
  if (nr) { let q = -(((Cam.bg * 1.25) % 704) + 704) % 704; q = Math.round(q); const ny = Math.round(Cam.hz) - 45 + (ZONES[k].space ? -18 : k === 'crucero' ? 6 : 0); G.drawImage(nr, q, ny); if (q + 704 < W) G.drawImage(nr, q + 704, ny); }
  G.globalAlpha = 1;
}
function sprite(at, k, x, y, h, clip, fl, up) {   // y: piso en pantalla · h: alto en px
  const f = META[at][k]; let im = IMG[at], fx = f[0], fy = f[1]; if (!im || h < 1.2) return; if (LZ && at === 'p_misc' && +k > 1) { const e = Luz.get(at, k); if (e) { im = e.c; fx = fy = 0; } } const w = h * f[2] / f[3], X = Math.round(x - w / 2), Y = Math.round(y - up - h), ww = Math.max(1, Math.round(w)), hh = Math.max(1, Math.round(h)); if (X > W || X + ww < 0 || Y > clip) return;
  let sh = f[3], dh = hh; if (Y + hh > clip) { dh = clip - Y; if (dh < 1) return; sh = f[3] * dh / hh; }
  if (fl) { G.save(); G.translate(X * 2 + ww, 0); G.scale(-1, 1); G.drawImage(im, fx, fy, f[2], sh, X, Y, ww, dh); G.restore(); } else G.drawImage(im, fx, fy, f[2], sh, X, Y, ww, dh);
}
function carSprite(at, k, x, y, sc, clip, alpha = 1) {
  const f = META[at][k]; let im = IMG[at], fx = f[0], fy = f[1]; if (!im) return; if (!LZ && Gfx.a) { const e = Luz.flat(at, k); if (e) { im = e.c; fx = fy = 0; } } if (LZ) { const e = Luz.get(at, k); if (e) { im = e.c; fx = fy = 0; } const u = FOC / sc / (DRAW * SEG); if (u > .3) alpha *= 1 - .5 * Math.min(1, (u - .3) / .7); } const s = sc / PXU, X = Math.round(x - f[4] * s), Y = Math.round(y - f[5] * s), ww = Math.max(1, Math.round(f[2] * s)), hh = Math.max(1, Math.round(f[3] * s)); if (X > W || X + ww < 0) return; let sh = f[3], dh = hh; if (Y + hh > clip + 12 * s) { dh = clip + 12 * s - Y; if (dh < 1) return; sh = f[3] * dh / hh; }
  G.globalAlpha = alpha; G.drawImage(im, fx, fy, f[2], sh, X, Y, ww, dh); G.globalAlpha = 1;
}
const YAWS = [-62, -44, -29, -17, -8, 0, 8, 17, 29, 44, 62], yawKey = a => { let b = 0, d = 1e9; for (const y of YAWS) if (Math.abs(y - a) < d) { d = Math.abs(y - a); b = y; } return 'd' + b; };
// auto + piloto: el auto y quien maneja son dos dibujos; así el piloto se mueve solo
function crew(id, yk, st, x, y, sc, clip, alpha = 1) {
  const far = sc < PXU * .8 && IMG['lej_' + id], at = (far ? 'lej_' : 'car_') + id, s = far ? sc / .66 : sc, q = Cu.de(at, yk), k = st + '_' + yk.slice(1); if (LZ && sc > 7 && alpha === 1) Luz.cast(q ? q[0] : at, q ? q[1] : yk, x, y, s / PXU, clip);
  if (!q) { carSprite(at, yk, x, y, s, clip, alpha); if (sc > 5) carSprite(at, META[at][k] ? k : 'm00_' + yk.slice(1), x, y, s, clip, alpha); return; }
  carSprite(q[0], q[1], x, y, s, clip, alpha); if (sc <= 5) return; const m = q[1][0] + 'm', w = '010'[st[2]] || 0, y0 = '_' + yk.slice(1); if (st[0] === 'm' || !META[at][k]) { carSprite(q[0], m + (st[0] === 'm' ? w : 0) + y0, x, y + (st[1] === '1' ? s / PXU : 0), s, clip, alpha); return; }
  const A = META[q[0]][m + 0 + y0], B = META[at]['m00' + y0]; carSprite(at, k, x + (A[2] / 2 - A[4] - B[2] / 2 + B[4]) * s / PXU, y + (B[5] - A[5]) * s / PXU, s, clip, alpha);   // los gestos son los del llano, corridos a donde quedó el asiento
}
// cuestas: cada auto tiene cuadros con la ruta inclinada -14, -7, 7 y 14 grados, además del llano · se elige según la cuesta donde está parado y desde dónde lo mira la cámara
const Cu = {
  i: 2, f: 1, G: [-14, -7, 0, 7, 14],
  pon(z, h, dz, o) { const s = (Track.y(z + 1.7) - Track.y(Math.max(0, z - 1.7))) / 3.4, a = (Math.atan(s) + Math.atan2(h, dz)) * 57.3 - 18.5; let i = o?.cu ?? 2; if (Math.abs(a - this.G[i]) > 4.6) { i = clamp(Math.round(a / 7) + 2, 0, 4); if (o) o.cu = i; } this.i = i; this.f = clamp(Math.sin((a + 18.5) / 57.3) / .317, .16, 1.75); },
  // hoja y cuadro inclinados · null: usa el de siempre
  de(at, k) { if (this.i === 2) return null; const q = at.startsWith('car_') ? 'pen_' + at.slice(4) : at.startsWith('lej_') ? 'pel_' + at.slice(4) : at[1] === '_' ? 'pt_' + at.slice(2) : null, j = (this.i > 2 ? this.i - 1 : this.i) + k; return q && IMG[q] && META[q]?.[j] ? [q, j] : null; },
  warm(D, b = Gfx.cur) { Luz.warm(['pen_' + D.id, ...DRIVERS.map(d => 'pel_' + d.id), ...TKEYS.map(k => 'pt_' + k.slice(2))], b); },
};
const TY = [-26, -12, 0, 12, 26], tyKey = a => { let b = 0, d = 1e9; for (const y of TY) if (Math.abs(y - a) < d) { d = Math.abs(y - a); b = y; } return 'd' + b; };

// cars: [{z,x,draw(x,y,sc,clip)}] · player: {z,x} se dibuja con drawPlayer cuando toca su distancia
function drawWorld(P, cars, drawPlayer) {
  CV.tick(); const S = Track.segs, camZ = P.z - CV.pz, b = clamp(Math.floor(camZ / SEG), 0, S.length - 4); PULSE = Radio.pulse(); BEATN = Math.floor(Radio.beat());
  // la cámara va atrás siguiendo la cuesta: el auto queda siempre apoyado en el mismo lugar y lo que sube y baja es la ruta
  const yP = Track.y(P.z), sl = CV.in ? (Track.y(P.z + 10) - yP) / 10 : (Track.y(P.z + 6) - Track.y(Math.max(0, P.z - CV.pz))) / (6 + Math.min(P.z, CV.pz)); Cam.sm += (sl - Cam.sm) * (CV.in ? .1 : .14); const tilt = Math.tanh(Cam.sm * 2.6) * (CV.in ? 66 : 50) * (H / 224); let camY = yP + CV.h;
  if (CV.in) Cam.hz = CV.hz + tilt; else { camY -= tilt / CV.k; for (const d of [0, 1.5, 3, 4.5]) camY = Math.max(camY, Track.y(Math.max(0, camZ + d)) + CV.h * (.46 - d * .04)); Cam.hz = CV.hz + (CV.h + yP - camY) * CV.k; }
  Cam.x = P.x * (CV.in ? 1 : .88); const jx = Cam.shake > .1 ? rnd(-Cam.shake, Cam.shake) : 0, jy = Cam.shake > .1 ? rnd(-Cam.shake, Cam.shake) : 0, hz = Cam.hz + jy;
  // cielo (con fundido al cambiar de zona)
  const za = Track.zones[Cam.zi], zb = Cam.zf < 1 && Cam.zi ? Track.zones[Cam.zi - 1] : null; if (zb) { drawBG(zb.key, 1); drawBG(za.key, Cam.zf); } else drawBG(za.key, 1);
  if (Luz.on) { if (!Object.hasOwn(Cam, 'luz') || !Cam.luz) Cam.luz = Luz.mk(); LZ = Luz.scene(Cam.luz, za.key, zb && zb.key, zb ? Cam.zf : 1, Cam.bg, PULSE); }
  FxSky(za.key);
  R32.fill(0, 0, W * H); let x = 0, dx = Cam.head - S[b].c * SEG * (camZ / SEG - b), my = H; const N = Math.min(DRAW, S.length - b - 2);
  for (let n = 0; n <= N; n++) { const s = S[b + n], dz = Math.max(.35, (b + n) * SEG - camZ), sc = FOC / dz; PS[n] = sc; PX[n] = W / 2 + (x - Cam.x) * sc + jx; PY[n] = hz + (camY - s.y) * sc; x += dx * SEG; dx += s.c * SEG; }
  for (let n = 0; n < N; n++) {
    CL[n] = my; const y1 = PY[n], y2 = PY[n + 1]; if (y2 >= my || y2 >= y1) continue; const s = S[b + n], ya = Math.min(my, Math.ceil(y1)), yb = Math.max(0, Math.ceil(y2)); if (ya <= yb) continue; const zA = Track.zones[s.zi], zB = Track.zones[s.zi + 1], iy = 1 / (y1 - y2), CC = s.mix && zB ? mixZ(zcol(zA.key), zcol(zB.key), s.mix * 255 | 0) : zcol(zA.key);
    for (let y = ya - 1; y >= yb; y--) { const t = clamp((y1 - y) * iy, 0, 1), sc = PS[n] + (PS[n + 1] - PS[n]) * t, dz = FOC / sc, z = dz + camZ; roadRow(y, PX[n] + (PX[n + 1] - PX[n]) * t, sc, z, dz, s, CC); }
    my = yb;
  }
  CL[N] = my; roadG.putImageData(roadI, 0, 0); G.drawImage(roadC, 0, 0);
  // sprites, de lejos a cerca
  const pn = clamp(Math.floor(P.z / SEG) - b, 0, N - 1), B = {}; for (const c of cars) { const n = Math.floor(c.z / SEG) - b; if (n >= 0 && n < N) (B[n] ||= []).push(c); }
  for (let n = N - 1; n >= 0; n--) {
    const s = S[b + n], sc = PS[n], cl = CL[n];
    if (s.gate && sc < 200) { const g = Gates[s.gate](), h = 11.8 * sc; sprite(g, 'gate', PX[n], PY[n], h, cl, 0, 0); }
    if (LZ && sc > 4.4 && !ZONES[Track.zones[s.zi].key].space) for (const p of s.pr) if (!p.up) Luz.piso(PX[n] + p.x * sc, PY[n], p.w * sc, p.h * sc, cl);
    for (const p of s.pr) sprite(p.at, p.k, PX[n] + p.x * sc, PY[n] + .5, p.h * sc, cl, p.fl, p.up * sc + (p.up ? Math.sin(Scene.t * .05 + p.x) * .4 * sc : 0));
    if (B[n]) for (const c of B[n].sort((a, q) => q.z - a.z)) { const t = c.z / SEG - (b + n), dz = Math.max(.5, c.z - camZ), q = FOC / dz, cx = W / 2 + ((PX[n] - W / 2 - jx) / sc * (1 - t) + (PX[n + 1] - W / 2 - jx) / PS[n + 1] * t) * q + jx + (c.x + (c.side ? c.side * (s.s || 0) : 0) + (c.other ? s.oth || 0 : 0)) * q, yc = s.y + (S[b + n + 1].y - s.y) * t, cy = hz + (camY - yc) * q; if (dz > (CV.in ? 1.9 : 1.4)) { Cu.pon(c.z, camY - yc, dz, c.o); c.draw(cx, cy, q, cl); } }
    if (n === pn) { Cu.pon(P.z, camY - yP, CV.pz, P); drawPlayer(W / 2 + (P.x - Cam.x) * CV.k + jx, hz + (camY - yP) * CV.k, cl); }
  }
  Cu.i = 2; Cu.f = 1;
}
