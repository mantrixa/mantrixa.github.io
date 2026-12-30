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
const camP = i => { const h = H < 200, c = h ? CAMS[i].s : CAMS[i], d = H - (h ? 112 : 224), e = CV.ex; if (!d && !e) return c; return { pz: c.pz + (e ? e[0] : 0), h: c.h + (e ? e[1] : 0), hz: c.hz + d * (CAMS[i].in ? .8 : .5) + (e ? e[2] : 0) }; };   // en pantallas más altas, el horizonte baja
let CV = { pz: 6.1, h: 2.27, hz: 104, k: FOC / 6.1, py: 196, in: 0, i: 0, t: 1, from: null, ex: null, tz: 0,   // tz: cuánto se le escapa el auto a la cámara con el turbo · ex: lo que se aparta la cámara durante la presentación
  hood: 0, set(i, now) { const c = CAMS[i]; if (now || c.in || CAMS[this.i].in) { this.t = 1; this.from = null; } else { this.t = 0; this.from = { pz: this.pz, h: this.h, hz: this.hz }; } this.i = i; this.in = c.in ? 1 : 0; this.hood = c.hood ? 1 : 0; this.tick(); },
  tick() { const c = camP(this.i); if (this.t < 1) { this.t = Math.min(1, this.t + .06); const e = this.t * this.t * (3 - 2 * this.t); for (const q of ['pz', 'h', 'hz']) this[q] = this.from[q] + (c[q] - this.from[q]) * e; } else { this.pz = c.pz; this.h = c.h; this.hz = c.hz; } if (!this.in && this.tz) { this.pz += this.tz; this.h += this.tz * .1; } this.k = this.in ? PXU : FOC / this.pz; this.py = this.in ? H - 14 : this.hz + this.h * this.k; } };
// huellas de goma: por cada medio metro de ruta, dónde pisaron las ruedas
let Skid = { m: new Map(), add(z0, z1, xs, a) { for (let q = Math.floor(z0 * 2); q <= Math.floor(z1 * 2); q++) { const o = this.m.get(q); if (o) o.push(...xs.map(x => [x, a])); else this.m.set(q, xs.map(x => [x, a])); } if (this.m.size > 700) for (const k of this.m.keys()) { this.m.delete(k); if (this.m.size < 500) break; } }, clear() { this.m.clear(); } };
const ZLEN = 3060, ZLAST = 2880;   // largo de cada zona, en tramos de 2 m (la última es la de la llegada)
const forkS = t => FK * t * t;   // separación de cada brazo respecto del medio
const seedOf = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
const rng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const hsh = n => { n = Math.imul(n ^ 0x5bd1e995, 0x5bd1e995); n ^= n >>> 13; n = Math.imul(n, 0x5bd1e995); return (n ^ n >>> 15) >>> 0; };

// lo más ancho que es un objeto en los dos estilos: así ninguno pisa la ruta al cambiar de bits
const ancho = (at, k) => Math.max(...[ATLAS_A, ATLAS_S].map(A => { const f = A[at] && A[at][k]; return f ? f[2] / f[3] : 0; }));
// de los dibujos nuevos, los que flotan
const FLOTA = { crucero: '2', orbital: '1', devas: '1', cinturon: '124', cometas: '234', jupiter: '24', solar: '34', saturno: '4', galaxia: '1234' };
let Track = {
  segs: [], zones: [], fork: null, goalZ: 0,
  reset(key) { this.segs = []; this.zones = []; this.fork = null; this.goalZ = 0; this.add(key, 0); },
  // agrega una zona entera (y su bifurcación, o la llegada si es la última)
  add(key, row) {
    const Z = ZONES[key], S = this.segs, r = rng(seedOf(key) + 11), zi = this.zones.length, i0 = S.length; let y = i0 ? S[i0 - 1].y : 0; const y0 = y;
    this.zones.push({ key, row, z0: i0 * SEG, i0, Z });
    const push = (c, yy) => { const s = { y: yy, c, s: 0, oth: 0, zi, mix: 0, pr: [], w: 0 }; S.push(s); return s; };
    const last = row === 4, L = last ? ZLAST : ZLEN, H_ = Math.min(1.4, Z.hills); let c0 = 0, side = r() < .5 ? -1 : 1, prev = '', ny = 1;
    // tramos: cada uno va de la curva que venía a la suya y la sostiene · las lomas son pocas, largas y suaves, y abarcan el tramo entero
    const cur = (to, en, ho) => { const a = c0; for (let i = 0; i < en; i++) { const t = (i + 1) / en; push(a + (to - a) * t * t * (3 - 2 * t), y); } for (let i = 0; i < ho; i++) push(to, y); c0 = to; };
    const kc = c => side * Math.min(.0090, c * (.72 + .28 * Z.curv) * (.92 + .16 * r()) * (.94 + .045 * row)), rg = (a, b) => a + r() * (b - a) | 0;
    const T_ = {
      recta: () => { cur(0, 26, rg(26, 54)); },
      larga: () => { cur(kc(.0040), 44, rg(80, 150)); if (r() < .6) side = -side; },
      derrape: () => { cur(kc(.0074), 24, rg(64, 104)); cur(0, 28, 6); if (r() < .75) side = -side; },
      ese: () => { for (let i = 0, n = rg(3, 5); i < n; i++) { cur(kc(.0052), 34, rg(20, 40)); side = -side; } },
      cierra: () => { cur(kc(.0034), 34, rg(40, 70)); cur(kc(.0076), 26, rg(56, 84)); cur(0, 30, 4); side = -side; },
      abre: () => { cur(kc(.0078), 24, rg(50, 76)); cur(kc(.0036), 34, rg(50, 80)); side = -side; },
      doble: () => { cur(kc(.0070), 24, rg(46, 66)); cur(kc(.0016), 20, 12); cur(kc(.0072), 22, rg(50, 74)); cur(0, 28, 4); side = -side; },
      rulo: () => { cur(kc(.0058), 40, rg(130, 180)); cur(0, 34, 6); if (r() < .7) side = -side; } };   // una curva larguísima, para cruzar el auto entero
    cur(0, 1, zi ? 60 : 118); let bag = [];
    while (S.length - i0 < L - 300) {
      if (!bag.length) { bag = ['derrape', 'larga', 'ese', 'rulo', 'cierra', 'larga', 'derrape', 'recta', 'abre', 'larga', 'doble', 'ese']; for (let k = bag.length - 1; k > 0; k--) { const j = Math.floor(r() * (k + 1)); [bag[k], bag[j]] = [bag[j], bag[k]]; } }
      let k = bag.pop(); if (k === prev && bag.length) { const q = bag.pop(); bag.push(k); k = q; } prev = k; const a = S.length; T_[k](); const n = S.length - a;
      if (r() < .16 + .1 * H_ && n > 90) { const room = y - y0, up = room > 20 ? -1 : room < -20 ? 1 : ny, dy = up * Math.min(26, n * SEG * (.034 + .030 * H_) / 1.57) * (.7 + .3 * r()); ny = -up; for (let i = 0; i < n; i++) S[a + i].y = y + dy * (.5 - .5 * Math.cos(Math.PI * (i + 1) / n)); y += dy; }
    }
    { const n = L - (S.length - i0); if (n > 190) { cur(kc(.0042), 40, n - 150); cur(0, 40, 0); } else cur(0, 40, 0); cur(0, 1, L - (S.length - i0) - 1); }   // todas las zonas miden lo mismo: así dos autos en rutas distintas se pueden comparar
    this.lomas(key, i0, S.length, zi, Z);
    this.adorna(key, i0, S.length, zi, last);
    if (last) { const g = i0 + L; this.goalZ = g * SEG; S[g - 1].gate = 'goal'; this.fork = null; for (let i = 0; i < 260; i++) push(0, y); this.meta(key, g); return; }
    // ---- bifurcación
    const f0 = S.length; this.fork = { i: f0, z: f0 * SEG, row, pos: ROUTE[row].indexOf(key), done: 0 }; const D = Math.ceil(Math.sqrt((RW + 1.1) / FK) / SEG); for (let i = 0; i < FORKN; i++) { const s = push(0, y), sp = forkS(i * SEG); s.s = sp; s.fk = 1; s.mix = clamp((i - 84) / 130, 0, 1); if (i === 14) s.gate = 'fork'; }
    this.brazos(key, f0, D);
  },
  // subidas y bajadas de verdad: una o dos por zona, bien separadas, donde la ruta es más derecha · no cambian el trazado
  lomas(key, i0, E, zi, Z) {
    const S = this.segs, r = rng(seedOf(key) + 501), n = r() < .35 + .25 * Math.min(1.4, Z.hills) ? 2 : 1, a0 = i0 + (zi ? 150 : 420), a1 = E - 420, w = (a1 - a0) / n; let up = r() < .6 ? 1 : -1;
    for (let q = 0; q < n; q++) {
      const L = 150 + r() * 70 | 0, two = r() < .3; let best = -1, bv = 1e9; for (let i = a0 + w * q | 0; i < a0 + w * (q + 1) - L * (two ? 2 : 1) - (n > 1 ? 160 : 0); i += 8) { let m = 0; for (let k = 0; k < L; k += 6) m = Math.max(m, Math.abs(S[i + k].c)); m += r() * .0012; if (m < bv) { bv = m; best = i; } } if (best < 0) continue;
      const pend = .15 + .05 * r(), h = pend * L * SEG / Math.PI, N = two ? L * 2 : L; for (let k = 0; k < N; k++) { const f = .5 - .5 * Math.cos(2 * Math.PI * k / L); S[best + k].y += h * f * (two && k >= L ? -.75 : 1) * up; } up = -up;
    }
  },
  // ---------- lo que hay al costado ----------
  // el azar de los adornos va aparte: el trazado es siempre el mismo, con mucho o con poco detalle
  kit(key, sal) {
    const Z = ZONES[key], S = this.segs, r = rng(seedOf(key) + sal), at = 'p_' + key, qt = 'q_' + key, tot = Z.props.reduce((a, p) => a + p[3], 0), F = FLOTA[key] || '', Q = ['1', '2', '3', '4'].filter(k => ATLAS_A[qt]?.[k] && ATLAS_S[qt]?.[k]);
    const put = (s, k, x, o = {}) => { if (!s) return; const a = o.at || at, f = META[a]?.[k]; if (!f) return; const h = o.h || f[4] * (o.z || 1), w = h * f[2] / f[3]; s.pr.push({ at: a, k: String(k), x, h, w, fl: !!o.fl, up: o.up || 0, b: o.b || 0, r: o.soft ? 0 : o.rr ? w * o.rr : w / h > .62 ? w * .4 : Math.min(1.1, w * .3) }); };
    const pick = () => { let q = r() * tot; for (const p of Z.props) if ((q -= p[3]) <= 0) return p; return Z.props[0]; };
    // los dibujos de siempre y los nuevos, mezclados
    const uno = (s, sd, ex = 0, far = 0) => {
      if (Q.length && r() < .46) { const k = Q[Math.floor(r() * Q.length)], fl = F.includes(k), hh = META[qt][k][4] * (.88 + .3 * r()) * (far ? 1.3 : 1), ww = hh * ancho(qt, k); return put(s, k, sd * ((far ? 30 + r() * 40 : Math.max(9.4, 8.3 + ww * .5) + 15 * r() ** 1.7) + ex + (far ? ww * .3 : 0)), { at: qt, fl: r() < .5, h: hh, up: fl ? 1.2 + r() * 8 : 0, soft: fl || far }); }
      const p = pick(), fl = Z.float && Z.float.includes(p[0]), hh = META[at][p[0]][4] * (.82 + .36 * r()) * (far ? 1.3 : 1), ww = hh * ancho(at, p[0]); put(s, p[0], sd * ((far ? 30 + r() * 44 : Math.max(p[1] + (p[2] - p[1]) * r() ** 1.5, ww / hh > .62 ? 8.1 + ww * .5 : Math.max(9, 7.8 + ww * .34))) + ex + (far ? ww * .3 : 0)), { fl: r() < .5, up: fl ? 1.5 + r() * 9 : 0, soft: fl || far, h: hh });
    };
    // filas de gente entera detrás de la valla: ocho grupos distintos, y cada tanto los de la zona
    const fila = (s, sd, n) => { const loc = r() < .3 && ATLAS_A[qt]?.['0'] && ATLAS_S[qt]?.['0'], k = loc ? '0' : String((n * 3 + Math.floor(r() * 3)) % 8), a = loc ? qt : 'q_pub', f = META[a]?.[k]; if (!f) return; const w = 12.2; put(s, k, sd * (9 + w / 2 + r() * .7), { at: a, h: w * f[3] / f[2], soft: 1, fl: r() < .5, b: 1 + n % 5 }); };
    return { Z, S, r, at, qt, Q, put, uno, fila, pick };
  },
  muro(a, b, m) { for (let i = Math.max(0, a); i < b; i++) if (this.segs[i] && !this.segs[i].fk) this.segs[i].w |= m; },   // 1: baranda a la izquierda · 2: a la derecha
  adorna(key, i0, E, zi, last) {
    const K = this.kit(key, 77), { Z, S, r, put, uno, fila } = K, det = [.45, .75, 1][OPT.det ?? 2], cl = 'q_calle', n0 = zi ? 40 : 132, fin = last ? E - 90 : E; this.put = put;
    if (!zi) this.largada(key, i0); else { S[i0 + 2].gate = 'chk'; this.muro(i0, i0 + 40, 3); for (let i = 0; i < 34; i += 5) { fila(S[i0 + i], -1, i); fila(S[i0 + i], 1, i + 2); } for (const sd of [-1, 1]) { put(S[i0 + 4], 10, sd * 8.9, { at: cl, soft: 1 }); put(S[i0 + 9], 7, sd * 11, { at: cl, fl: sd > 0, soft: 1 }); put(S[i0 + 14], 5, sd * 9.6, { at: 'q_larg', soft: 1, b: 9 }); } }
    S[i0 + (zi ? 52 : 150)].gate = 'zona';
    // curvas fuertes: baranda por fuera, flechas y gomas
    let i = i0; while (i < E) { if (Math.abs(S[i].c) < .0056) { i++; continue; } const a = i, g = Math.sign(S[i].c); while (i < E && Math.abs(S[i].c) >= .0056 && Math.sign(S[i].c) === g) i++; if (i - a < 14) continue; this.muro(a - 26, i + 20, g > 0 ? 1 : 2); for (let k = a - 14; k < i; k += 8) put(S[k], 0, -g * 9.5, { at: 'p_misc', fl: g < 0, h: 2.9, soft: 1 }); if (i - a > 50) { for (let k = a + 6; k < i - 6; k += 6) if (r() < .82) fila(S[k], -g, k); put(S[a - 40], 4, -g * 11.4, { at: 'q_larg', soft: 1 }); } }
    // manchones de público con su baranda
    for (let k = 0; k < 5; k++) { const a = i0 + n0 + Math.floor((k + .15 + .5 * r()) * (fin - i0 - n0 - 60) / 5), sd = r() < .5 ? -1 : 1, two = r() < .4, n = 22 + r() * 16 | 0; this.muro(a - 4, a + n + 4, two ? 3 : sd < 0 ? 1 : 2); for (let q = 0; q < n; q += 5) { fila(S[a + q], sd, q); if (two) fila(S[a + q], -sd, q + 3); } if (!Z.space) { put(S[a + 2], 7, sd * 21, { at: cl, soft: 1, fl: sd > 0 }); put(S[a + 8], [0, 9, 10, 8, 11][k], sd * 24, { at: 'q_larg', soft: 1, z: 1.15, b: k === 2 ? 9 : 0 }); } }
    // arcos de la zona cruzando la ruta
    if (META[K.qt]?.arc) for (let k = i0 + (zi ? 300 : 340); k < fin - 160; k += 360 + r() * 90 | 0) { S[k].gate = 'arc'; S[k].ga = K.qt; }
    // carteles y cosas de la calle
    const nb = META.cart ? Object.keys(META.cart).length : 0; if (!Z.space || nb) for (let k = i0 + n0 + 30, q = 0; k < fin; k += 74 + r() * 50 | 0, q++) { const sd = r() < .5 ? -1 : 1, s = S[k]; if (!s) break; if (q % 2 === 0 && nb) put(s, (seedOf(key) + q * 5) % nb, sd * 15.4, { at: 'cart', fl: 0 }); else if (!Z.space) { const o = [5, 2, 6, 4, 3, 8, 7, 10][Math.floor(r() * 8)], f = META[cl][o]; put(s, o, sd * (9.2 + f[4] * f[2] / f[3] * .5), { at: cl, fl: sd > 0 }); if (o === 8) for (let g = 2; g < 9; g += 2) put(S[k + g], 8, sd * 9.4, { at: cl }); } }
    this.senal(key, i0, E, last, put);
    // y lo de cada zona: cerca, y una segunda fila más grande de fondo
    const den = (Z.space ? .16 : .27) * det, dl = (Z.space ? .10 : .20) * det;
    for (let k = i0 + (zi ? 8 : 100); k < E; k++) {
      const s = S[k], j = k - i0; if (Z.deco && j % Z.deco[2] === 0) { put(s, Z.deco[0], -Z.deco[1], { rr: .16 }); put(s, Z.deco[0], Z.deco[1], { fl: 1, rr: .16 }); }
      const full = s.pr.some(p => p.b); for (const sd of [-1, 1]) { if (r() < den && !(full && s.w & (sd < 0 ? 1 : 2))) uno(s, sd); if (r() < dl) uno(s, sd, 0, 1); }
    }
  },
  // carteles verdes con lo que falta
  senal(key, i0, E, last, put) { const sh = Carteles.zona(key, last); put(this.segs[i0 + (this.zones.length > 1 ? 96 : 210)], 0, 12.4, { at: sh, soft: 1 }); put(this.segs[i0 + ((E - i0) >> 1)], 1, 12.4, { at: sh, soft: 1 }); put(this.segs[E - 250], 2, 12.4, { at: sh, soft: 1 }); },
  // la largada: tribunas, boxes, pantalla, muñecos de aire, cañones de papelitos y gente de los dos lados
  largada(key, i0) {
    const { S, put, fila, uno, qt } = this.kit(key, 5), L = 'q_larg', C = 'q_calle', at = (i, k, x, o) => put(S[i0 + i], k, x, Object.assign({ soft: 1 }, o)); this.muro(i0, i0 + 128, 3); S[i0 + 34].gate = 'ini';
    for (let i = 2; i < 122; i += 4) { fila(S[i0 + i], -1, i); fila(S[i0 + i + 1], 1, i + 2); }
    for (let i = 12; i < 120; i += 9) { at(i, 0, -29, { at: L, z: 1.35 }); at(i + 3, i % 2 ? 2 : 0, 29, { at: L, z: 1.35, fl: 1 }); }
    for (const [i, k, x, o] of [[42, 1, 25.5, { at: L, z: 1.5 }], [25, 9, -10.6, { at: L }], [30, 10, 11.2, { at: L }], [30, 10, -11.2, { at: L, fl: 1 }], [33, 6, -8.7, { at: L, z: .8 }], [33, 6, 8.7, { at: L, z: .8, fl: 1 }], [37, 11, -11, { at: L }], [37, 11, 11, { at: L, fl: 1 }], [21, 8, -7.9, { at: L, z: .82 }], [27, 8, 7.9, { at: L, z: .82, fl: 1 }], [17, 3, 9.6, { at: L }], [18, 4, -9.8, { at: L }], [48, 5, -9.4, { at: L, b: 9 }], [48, 5, 9.4, { at: L, b: 9, fl: 1 }], [64, 5, -9.4, { at: L, b: 9, fl: 1 }], [64, 5, 9.4, { at: L, b: 9 }]]) at(i, k, x, o);
    for (let i = 12; i < 124; i += 14) { at(i, 7, -12.5, { at: C }); at(i + 5, 7, 12.5, { at: C, fl: 1 }); at(i + 9, 10, -8.9, { at: C }); at(i + 9, 10, 8.9, { at: C, fl: 1 }); } if (META[qt]?.arc) { S[i0 + 96].gate = 'arc'; S[i0 + 96].ga = qt; }
    for (let i = 10; i < 124; i += 3) { uno(S[i0 + i], -1, 0, 1); uno(S[i0 + i], 1, 0, 1); }
  },
  // la llegada
  meta(key, g) {
    const { S, put, fila, uno } = this.kit(key, 9), L = 'q_larg', C = 'q_calle'; this.muro(g - 96, g + 200, 3);
    for (let i = -90; i < 190; i += 4) { fila(S[g + i], -1, i + 90); fila(S[g + i + 1], 1, i + 92); if (i % 12 === 2) { put(S[g + i], 0, -29, { at: L, z: 1.35, soft: 1 }); put(S[g + i], 0, 29, { at: L, z: 1.35, soft: 1, fl: 1 }); put(S[g + i + 3], 5, -9.4, { at: L, soft: 1, b: 9 }); put(S[g + i + 3], 5, 9.4, { at: L, soft: 1, b: 9, fl: 1 }); } if (i % 24 === 6) { put(S[g + i], 7, -12.5, { at: C, soft: 1 }); put(S[g + i], 7, 12.5, { at: C, soft: 1, fl: 1 }); } }
    for (const sd of [-1, 1]) { put(S[g - 2], 6, sd * 8.7, { at: L, z: .8, soft: 1, fl: sd > 0 }); put(S[g + 2], 11, sd * 11, { at: L, soft: 1, fl: sd > 0 }); put(S[g + 5], 8, sd * 7.9, { at: L, z: .82, soft: 1, fl: sd > 0 }); } put(S[g + 26], 7, -13, { at: L, soft: 1, z: 1.2 }); put(S[g + 14], 1, 25, { at: L, soft: 1, z: 1.4 }); for (let i = 60; i < 258; i++) { uno(S[g + i], -1, i < 200 ? 14 : 0); if (i % 2) uno(S[g + i], 1, i < 200 ? 14 : 0); }
  },
  // los dos brazos de la bifurcación
  brazos(key, f0, D) {
    const { Z, S, r, at, put, uno, pick } = this.kit(key, 33), den = (Z.space ? .15 : .25); for (let i = 0; i < FORKN; i++) {
      const s = S[f0 + i], sp = s.s; if (i > 20 && i % 12 === 0) { put(s, 0, -(sp + 9), { at: 'p_misc', h: 2.6, fl: 1 }); put(s, 0, sp + 9, { at: 'p_misc', h: 2.6 }); } if (r() < den) uno(s, -1, sp); if (r() < den) uno(s, 1, sp); if (r() < .1) uno(s, r() < .5 ? -1 : 1, sp, 1);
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
const [roadC, roadG] = mkCanvas(W, H); let roadI = roadG.createImageData(W, H), R32 = new Uint32Array(roadI.data.buffer);
Marco.al.push(() => { roadC.width = BW; roadC.height = BH; roadI = roadG.createImageData(BW, BH); R32 = new Uint32Array(roadI.data.buffer); });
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
const rbtn = () => [BW - 132, BH - 37, 54, 30];   // botón de la radio en la pantalla táctil, al lado del mapa
const PX = new Float32Array(DRAW + 2), PY = new Float32Array(DRAW + 2), PS = new Float32Array(DRAW + 2), CL = new Float32Array(DRAW + 2);
let Cam = { x: 0, sm: 0, head: 0, bg: 0, hz: HZ, sx: 0, sy: 0, zi: 0, zf: 1, shake: 0 };
function drawBG(k, a) {
  const I = ZINFO[k], im = IMG['bg_' + k], nr = IMG['n_' + k]; if (!im) return; const all = I.h === 224, z = H > 224 ? (all ? H / 224 : 1 + (H - 224) / 224 * .6) : 1, iw = Math.round(I.w * z), ih = Math.round(I.h * z), sx = Cam.sx * .8; G.globalAlpha = a;
  const top = Math.round(all ? (Cam.hz - CV.hz) * .35 + CV.hz - HZ * z : Cam.hz - I.sky * z), x = Math.round(-((((Cam.bg * .55 * z - sx) % iw) + iw) % iw)); if (top > 0) { const t = Math.min(top, ih); G.save(); G.translate(0, top); G.scale(1, -1); for (let q = x; q < W; q += iw) G.drawImage(im, 0, 0, I.w, t / z, q, 0, iw, t); G.restore(); }
  for (let q = x; q < W; q += iw) G.drawImage(im, 0, 0, I.w, I.h, q, all ? top - 4 : top, iw, ih); if (all) { const y = top - 4 + ih; if (y < H + 4) box(0, y, W, H - y + 4, 0x08041a, a); G.globalAlpha = a; }
  else { G.fillStyle = `rgb(${I.haze.map((v, i) => (v * .6 + I.avg[i] * .4) | 0)})`; G.fillRect(0, Math.round(Cam.hz) + 22, W, H); }
  cielos(k); if (nr) { const nw = Math.round(704 * z), nh = Math.round(nr.height * z), q0 = Math.round(-((((Cam.bg * 1.25 * z - Cam.sx) % nw) + nw) % nw)), ny = Math.round(Cam.hz - 45 * z) + (ZONES[k].space ? -18 : k === 'crucero' ? 6 : 0); for (let q = q0; q < W; q += nw) G.drawImage(nr, 0, 0, 704, nr.height, q, ny, nw, nh); }
  G.globalAlpha = 1;
}
// lo que vuela sobre cada zona: globos, dirigibles, gaviotas, faroles, naves... cada cosa a su paso
const CIELO = {}, cieloDe = k => CIELO[k] ||= (() => { const Z = ZONES[k], w = worldOf(k), r = rng(seedOf(k) + 5), L = Z.space || (w === 3 && k !== 'tierra') ? [3, 4, 8, 10, 11] : w === 2 ? [7, 9, 10, 8, 4, 7] : w === 0 ? [0, 3, 6, 10, 11, 2, 4] : [0, 1, 2, 5, 6, 9, 1]; for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L.slice(0, 4).map((q, i) => ({ k: String(q), x: (i + r() * .7) / 4, y: .12 + r() * .5, v: (r() < .5 ? -1 : 1) * (.10 + r() * .22), s: .55 + r() * .45, p: r() * 6 })); })();
function cielos(k) {
  const M = META.q_cielo, im = IMG.q_cielo; if (!im || H < 200) return; const t = Scene.t, R = W + 560, hz = Cam.hz; for (const o of cieloDe(k)) { const f = M[o.k]; if (!f) continue; const h = f[3] * .5 * o.s * (H / 224), w = h * f[2] / f[3], x = Math.round(((o.x * R + t * o.v - Cam.bg * .42 + Cam.sx) % R + R) % R - 200), y = Math.round(hz * o.y + 14 + Math.sin(t * .02 + o.p) * 2); if (x > W || x + w < 0) continue; const fl = o.v > 0 && '0256'.includes(o.k); if (fl) { G.save(); G.translate(x * 2 + w, 0); G.scale(-1, 1); } G.drawImage(im, f[0], f[1], f[2], f[3], x, y, Math.round(w), Math.round(h)); if (fl) G.restore(); }
}
// los dibujos que sirven para todas las zonas toman el tono de cada una
const Tono = { c: new Map(), S: new Set(['q_pub', 'q_larg', 'q_calle']),
  de(at, im) { const z = Track.zones[Cam.zi]?.key, k = z + (Gfx.a ? 'a|' : 's|') + at; let c = this.c.get(k); if (c) return c; if (!z) return im; if (this.c.size > 14) this.c.delete(this.c.keys().next().value); const I = ZINFO[z], q = I.haze.map((v, i) => v * .45 + I.avg[i] * .55), m = Math.max(40, ...q), lum = Math.min(1, m / 200), b = .66 + .34 * lum; const [cv, g] = mkCanvas(im.width, im.height); g.drawImage(im, 0, 0); g.globalCompositeOperation = 'multiply'; g.fillStyle = `rgb(${q.map(v => Math.round(255 * b * (.62 + .38 * v / m)))})`; g.fillRect(0, 0, im.width, im.height); g.globalCompositeOperation = 'destination-in'; g.drawImage(im, 0, 0); this.c.set(k, cv); return cv; } };
// baranda: sigue el borde de la ruta tramo a tramo · se dibuja en columnas de un punto para que quede nítida
const MUROC = {}; function muroCol(zk, j, f) { const k = zk + (Gfx.a ? 'a' : 's') + j + '|' + f; let c = MUROC[k]; if (c) return c; const Z = ZONES[zk], I = ZINFO[zk], hz = Math.round(I.haze[0]) << 16 | Math.round(I.haze[1]) << 8 | Math.round(I.haze[2]), b = Z.space ? Z.neon : Z.rum[j], m = v => { const n = mixN(v, hz, f / 9); return '#' + n.toString(16).padStart(6, '0'); }; return MUROC[k] = [m(mixN(b, 0x0c1014, Gfx.a ? .12 : .22)), m(mixN(b, 0x050708, .58)), m(mixN(b, 0xffffff, .55))]; }
function muro(n, sd, cl, zk, id) {
  const a = PS[n], b = PS[n + 1]; if (a < 2) return; let x0 = PX[n] + sd * 8.5 * a, x1 = PX[n + 1] + sd * 8.5 * b, y0 = PY[n], y1 = PY[n + 1], h0 = .92 * a, h1 = .92 * b; if (x1 < x0) { [x0, x1, y0, y1, h0, h1] = [x1, x0, y1, y0, h1, h0]; } if (x1 < 0 || x0 > W) return;
  const sp = ZONES[zk].space, C = muroCol(zk, id >> 1 & 1, clamp(Math.round(4.6 * Math.pow(FOC / a / (DRAW * SEG), .8) * 1.6), 0, 8)), A = Math.max(0, Math.round(x0)), B = Math.min(W, Math.max(Math.round(x1), Math.round(x0) + 1)), d = Math.max(.001, x1 - x0); for (let x = A; x < B; x++) { const t = clamp((x - x0) / d, 0, 1), yb = y0 + (y1 - y0) * t, h = h0 + (h1 - h0) * t, y = Math.round(yb - h), e = Math.min(cl, Math.round(yb)), r = Math.max(1, Math.round(h * .13)); if (e <= y) continue; if (sp) { G.globalAlpha = .34; G.fillStyle = C[1]; G.fillRect(x, y, 1, e - y); G.globalAlpha = 1; } else { G.fillStyle = C[0]; G.fillRect(x, y, 1, e - y); const m = Math.round(y + h * .58); if (m < e) { G.fillStyle = C[1]; G.fillRect(x, m, 1, e - m); } } G.fillStyle = C[2]; G.fillRect(x, y, 1, Math.min(r, e - y)); }
}
function sprite(at, k, x, y, h, clip, fl, up) {   // y: piso en pantalla · h: alto en px
  const f = META[at]?.[k] || Carteles.falta(at, k); if (!f) return; let im = IMG[at], fx = f[0], fy = f[1]; if (!im || h < 1.2) return; if (Tono.S.has(at)) im = Tono.de(at, im); if (LZ && at === 'p_misc' && +k > 1) { const e = Luz.get(at, k); if (e) { im = e.c; fx = fy = 0; } } const w = h * f[2] / f[3], X = Math.round(x - w / 2), Y = Math.round(y - up - h), ww = Math.max(1, Math.round(w)), hh = Math.max(1, Math.round(h)); if (X > W || X + ww < 0 || Y > clip) return;
  let sh = f[3], dh = hh; if (Y + hh > clip) { dh = clip - Y; if (dh < 1) return; sh = f[3] * dh / hh; }
  if (fl) { G.save(); G.translate(X * 2 + ww, 0); G.scale(-1, 1); G.drawImage(im, fx, fy, f[2], sh, X, Y, ww, dh); G.restore(); } else G.drawImage(im, fx, fy, f[2], sh, X, Y, ww, dh);
}
function carSprite(at, k, x, y, sc, clip, alpha = 1) {
  const f = META[at][k]; let im = IMG[at], fx = f[0], fy = f[1]; if (!im) return; if (!LZ && Gfx.a) { const e = Luz.flat(at, k); if (e) { im = e.c; fx = fy = 0; } } if (LZ) { const e = Luz.get(at, k); if (e) { im = e.c; fx = fy = 0; } const u = FOC / sc / (DRAW * SEG); if (u > .3) alpha *= 1 - .5 * Math.min(1, (u - .3) / .7); } const s = sc / PXU, X = Math.round(x - f[4] * s), Y = Math.round(y - f[5] * s), ww = Math.max(1, Math.round(f[2] * s)), hh = Math.max(1, Math.round(f[3] * s)); if (X > W || X + ww < 0) return; let sh = f[3], dh = hh; if (Y + hh > clip + 12 * s) { dh = clip + 12 * s - Y; if (dh < 1) return; sh = f[3] * dh / hh; }
  G.globalAlpha = alpha; G.drawImage(im, fx, fy, f[2], sh, X, Y, ww, dh); G.globalAlpha = 1;
}
// ruedas que giran sin dibujos de más: se buscan las gomas de cada cuadro una sola vez y encima se les corre el dibujo de la banda, en cuatro pasos (así lo resolvían los juegos de 64 bits, cambiando colores)
let RZ = null;   // metros que lleva andados el auto que se está dibujando
const Goma = { c: new WeakMap(),
  de(at, k) {
    const S = Luz.S[at], f = META[at][k]; if (!S || !f) return null; let M = this.c.get(S); if (!M) this.c.set(S, M = {}); if (k in M) return M[k]; const w = f[2], h = f[3], px = S.px, bot = new Int16Array(w).fill(-1), mx = p => Math.max(p & 255, p >> 8 & 255, p >> 16 & 255), P = (x, y) => px[(f[1] + y) * S.w + f[0] + x]; let base = 0; for (let x = 0; x < w; x++) for (let y = h - 1; y >= 0; y--) if (P(x, y) >>> 24) { bot[x] = y; base = Math.max(base, y); break; }
    const yaw = Math.abs(parseInt(String(k).split('d')[1] || '0')), Q = []; for (let x = 0; x < w; x++) { if (bot[x] < base - Math.max(3, h * .07) || (yaw < 20 && x > w * .30 && x < w * .70)) continue; let y = bot[x], n = 0; while (y >= 0 && y > bot[x] - h * .40 && P(x, y) >>> 24 && mx(P(x, y)) < 86) { y--; n++; } if (n >= 4) Q.push([x, y + 1, bot[x]]); }
    if (Q.length < 4) return M[k] = null; const st = Math.max(3, Math.round(h / 26)); return M[k] = [0, 1, 2, 3].map(q => { const [c, g] = mkCanvas(w, h); for (const [x, a, b] of Q) for (let y = a; y < b; y++) { const u = (((y + (x & 2 ? 1 : 0) + q * st / 4) % st) + st) % st; if (u < 1) { g.fillStyle = 'rgba(214,210,196,.34)'; g.fillRect(x, y, 1, 1); } else if (u < 2) { g.fillStyle = 'rgba(0,0,0,.40)'; g.fillRect(x, y, 1, 1); } } return c; });
  } };
function gomas(at, k, x, y, sc, clip) { const e = Goma.de(at, k); if (!e) return; const f = META[at][k], s = sc / PXU, X = Math.round(x - f[4] * s), Y = Math.round(y - f[5] * s), ww = Math.max(1, Math.round(f[2] * s)), hh = Math.max(1, Math.round(f[3] * s)); if (Y + hh > clip + 12 * s) return; G.drawImage(e[((Math.floor(RZ * .65) % 4) + 4) % 4], 0, 0, f[2], f[3], X, Y, ww, hh); }
const YAWS = [-62, -44, -29, -17, -8, 0, 8, 17, 29, 44, 62], yawKey = a => { let b = 0, d = 1e9; for (const y of YAWS) if (Math.abs(y - a) < d) { d = Math.abs(y - a); b = y; } return 'd' + b; };
// auto + piloto: el auto y quien maneja son dos dibujos; así el piloto se mueve solo
function crew(id, yk, st, x, y, sc, clip, alpha = 1) {
  const far = sc < PXU * .8 && IMG['lej_' + id], at = (far ? 'lej_' : 'car_') + id, s = far ? sc / .66 : sc, q = Cu.de(at, yk), k = st + '_' + yk.slice(1); if (LZ && sc > 7 && alpha === 1) Luz.cast(q ? q[0] : at, q ? q[1] : yk, x, y, s / PXU, clip);
  if (!q) { carSprite(at, yk, x, y, s, clip, alpha); if (RZ !== null && sc > 9 && alpha === 1) gomas(at, yk, x, y, s, clip); if (sc > 5) carSprite(at, META[at][k] ? k : 'm00_' + yk.slice(1), x, y, s, clip, alpha); return; }
  carSprite(q[0], q[1], x, y, s, clip, alpha); if (RZ !== null && sc > 9 && alpha === 1) gomas(q[0], q[1], x, y, s, clip); if (sc <= 5) return; const m = q[1][0] + 'm', w = '010'[st[2]] || 0, y0 = '_' + yk.slice(1); if (st[0] === 'm' || !META[at][k]) { carSprite(q[0], m + (st[0] === 'm' ? w : 0) + y0, x, y + (st[1] === '1' ? s / PXU : 0), s, clip, alpha); return; }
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
  Cam.x = P.x * (CV.in ? 1 : .88); const tb = OPT.temb ? Cam.shake : 0, jx = (tb > .1 ? rnd(-tb, tb) : 0) + Cam.sx, jy = tb > .1 ? rnd(-tb, tb) : 0, hz = Cam.hz + jy, bt = Radio.beat();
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
    if (s.gate && sc < 200) { if (s.gate === 'arc') { const f = META[s.ga]?.arc; if (f) sprite(s.ga, 'arc', PX[n], PY[n], f[4] * sc, cl, 0, 0); } else sprite(Gates[s.gate](s), 'gate', PX[n], PY[n], 11.8 * sc, cl, 0, 0); }
    if (LZ && sc > 4.4 && !ZONES[Track.zones[s.zi].key].space) for (const p of s.pr) if (!p.up && p.w < p.h * 1.9) Luz.piso(PX[n] + p.x * sc, PY[n], p.w * sc, p.h * sc, cl);
    if (sc > .5) for (let q = 0; q < 2; q++) {   // primero lo que está del otro lado de la baranda, después la baranda, y encima lo de adentro
      if (q && s.w) { const zk = Track.zones[s.zi].key; if (s.w & 1) muro(n, -1, cl, zk, b + n); if (s.w & 2) muro(n, 1, cl, zk, b + n); }
      for (const p of s.pr) { if (Math.abs(p.x) > 8.6 === !!q) continue; let h = p.h * sc, fl = p.fl; if (p.b === 9) { if (Math.floor(bt + p.x) & 1) fl = !fl; h *= 1 + .05 * Math.sin(bt * 6.28 + p.x); } else if (p.b) h *= 1 + .04 * Math.abs(Math.sin((bt + p.b * .19) * Math.PI)); sprite(p.at, p.k, PX[n] + p.x * sc, PY[n] + .5, h, cl, fl, p.up * sc + (p.up ? Math.sin(Scene.t * .05 + p.x) * .4 * sc : 0)); }
    }
    if (B[n]) for (const c of B[n].sort((a, q) => q.z - a.z)) { const t = c.z / SEG - (b + n), dz = Math.max(.5, c.z - camZ), q = FOC / dz, cx = W / 2 + ((PX[n] - W / 2 - jx) / sc * (1 - t) + (PX[n + 1] - W / 2 - jx) / PS[n + 1] * t) * q + jx + (c.x + (c.side ? c.side * (s.s || 0) : 0) + (c.other ? s.oth || 0 : 0)) * q, yc = s.y + (S[b + n + 1].y - s.y) * t, cy = hz + (camY - yc) * q; if (dz > (CV.in ? 1.9 : 1.4)) { Cu.pon(c.z, camY - yc, dz, c.o); c.draw(cx, cy, q, cl); } }
    if (n === pn) { Cu.pon(P.z, camY - yP, CV.pz, P); drawPlayer(W / 2 + (P.x - Cam.x) * CV.k + jx, hz + (camY - yP) * CV.k, cl); }
  }
  Cu.i = 2; Cu.f = 1;
}
