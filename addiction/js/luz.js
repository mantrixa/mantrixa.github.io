// ADDICTION · luz: el sol, el cielo, el piso y los neones de cada zona iluminan los autos
// cada hoja tiene una gemela (v…) que dice hacia dónde mira cada punto de la chapa: 12x12 direcciones; con eso se calcula la luz de verdad
'use strict';
const NC = 12, NCL = NC * NC + 2, Q5 = (() => { const a = new Uint8Array(1024); for (let i = 0; i < 1024; i++) a[i] = ((Math.min(255, Math.max(0, i - 256)) >> 3) * 255 / 31) | 0; return a; })();
// pisos que reflejan (mojados, hielo, agua quieta) · en lo demás no hay reflejo
const REFL = { neon: .2, turbo: .18, ny: .2, acero: .2, londres: .2, polo: .14, patagonia: .1, titan: .12, dinero: .1, paris: .12, bardo: .16, arbuda: .2, utpala: .26, animales: .1, nirvana: .34 };
const NA = 1024, INKN = NA + 1, GLOWN = NA + 2, FLATN = NA + 3;   // anime: 32x32 direcciones, y aparte la tinta, los faros y los dibujos que ya traen su sombra
let LZ = null;   // la luz con la que se dibuja ahora · null: sin tocar (menús)
const Luz = {
  S: {}, q: [], on: true, no: new Set(['p_misc', 'mir']), 
  // prepara una hoja: colores y direcciones a mano
  sheet(at, now) {
    const s = this.S[at]; if (s) return s; const im = IMG[at], v = IMG['v' + at]; if (!im) return null; if (!v && !this.no.has(at)) { this.warm([at]); return null; } if (!now) { if (!this.q.includes(at)) this.q.push(at); return null; }
    const w = im.width, h = im.height, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); const px = new Uint32Array(g.getImageData(0, 0, w, h).data.buffer), A = Gfx.a, n = A ? new Uint16Array(w * h) : new Uint8Array(w * h);
    if (A) { if (v) { g.clearRect(0, 0, w, h); g.drawImage(v, 0, 0); const d = g.getImageData(0, 0, w, h).data; for (let i = 0; i < n.length; i++) if (px[i] >>> 24) { const j = i * 4, f = d[j + 2]; n[i] = f > 220 ? INKN : f > 120 ? FLATN : 1 + Math.min(31, d[j]) + 32 * Math.min(31, d[j + 1]); } } else for (let i = 0; i < n.length; i++) if (px[i] >>> 24) n[i] = FLATN; }
    else if (v) { g.clearRect(0, 0, w, h); g.drawImage(v, 0, 0); const d = g.getImageData(0, 0, w, h).data; for (let i = 0; i < n.length; i++) if (px[i] >>> 24) n[i] = d[i * 4] || 1 + 6 + NC * 6; } else for (let i = 0; i < n.length; i++) if (px[i] >>> 24) n[i] = 1 + 6 + NC * 7;
    // los faros de atrás no dependen del sol: brillan con luz propia
    if (/^(car|lej)_/.test(at) && !at.endsWith('humana')) { const R = at[0] === 'c' ? 12 : 8; for (const k in META[at]) { const f = META[at][k]; if (k[0] !== 'd' || !f[6]) continue; for (const L of f[6].slice(0, 2)) for (let y = Math.max(0, L[1] - R | 0); y < Math.min(f[3], L[1] + R * .8); y++) for (let x = Math.max(0, L[0] - R | 0); x < Math.min(f[2], L[0] + R); x++) { const i = (f[1] + y) * w + f[0] + x, p = px[i], r = p & 255, g2 = p >> 8 & 255, b = p >> 16 & 255; if (n[i] && n[i] !== INKN && (r > (A ? 150 : 195) && r - b > (A ? 85 : 100) && (!A || r - g2 > 70 || g2 > 160) || at.endsWith('gato') && r > 165 && g2 > 135 && r - b > 20) && Math.hypot(x - L[0], y - L[1]) < R) n[i] = A ? GLOWN : NCL - 1; } } }
    if (v) delete IMG['v' + at];   // ya está leída: libera memoria
    return this.S[at] = { px, n, w, v: !!v };
  },
  tick() { let b = Gfx.cur; if (!b) return; if (!b.q.length) { b = Gfx.B.find(o => o && o.q.length); if (b && (Scene.cur === Race || Scene.cur === Split) && Scene.t % 40) return; } if (b) { const at = b.q.shift(); Gfx.in(b, () => this.sheet(at, 1)); } },   // de a una por cuadro, para no trabar (y las del otro estilo, sin apuro)
  warm(L, b = Gfx.cur) { for (const at of L) { if (b.S[at] || b.ask.has(at)) continue; b.ask.add(at); const go = () => { b.ask.delete(at); if (!b.S[at] && !b.q.includes(at)) b.q.push(at); }; Promise.all([loadImg(at, 'png', b), b.no.has(at) ? 0 : loadImg('v' + at, 'png', b).catch(() => { b.no.add(at); })]).then(go).catch(() => { b.ask.delete(at); }); } },
  mk() { return { k: '', ver: 0, C: new Float32Array((NA + 4) * 8), F: new Map(), sun: [0, .6, -.8], suk: 1, d: 0, refl: 0, sh: [0, 0, 0] }; },
  // calcula la luz de este cuadro · A y B: zona y zona anterior mientras se funden
  scene(o, ka, kb, f, bg, pulse) {
    const mix = (a, b) => a + (b - a) * f, A = ZINFO[ka], B = kb ? ZINFO[kb] : A, la = A.lit, lb = B.lit, az = (I, l) => { let d = (l.x - bg * .55 - W / 2) / I.w; d -= Math.round(d); return d * 2; };
    let a1 = az(A, la), a0 = az(B, lb); if (a1 - a0 > 1) a0 += 2; if (a0 - a1 > 1) a1 += 2; const a = Math.round((kb ? mix(a0, a1) : a1) * 16) / 16, F = Math.round(f * 12), p = Math.round(pulse * 4) / 4, key = (Gfx.a ? 'A' : '') + ka + '|' + (F < 12 ? kb + F : '') + '|' + a + '|' + p; if (o.k === key) return o; o.k = key; o.ver++;
    const col = (q) => [0, 1, 2].map(i => mix(lb[q][i], la[q][i]) / 255), g3 = [0, 1, 2].map(i => mix(B.avg[i], A.avg[i]) / 255), hz = [0, 1, 2].map(i => mix(B.haze[i], A.haze[i]) / 255), sun = col('sun'), sky = col('sky'), k = mix(lb.k, la.k), d = mix(lb.d, la.d), el = mix(1 - lb.y / B.sky, 1 - la.y / A.sky), nc = c => [(c >> 16 & 255) / 255, (c >> 8 & 255) / 255, (c & 255) / 255], n0 = nc(ZONES[kb || ka].neon), n1 = nc(ZONES[ka].neon), neo = [0, 1, 2].map(i => mix(n0[i], n1[i]));
    const nrm = (c, t) => { const m = Math.max(.12, c[0], c[1], c[2]); return c.map(v => 1 + (v / m - 1) * t); }, S = nrm(sky, .42), D = nrm(g3, .48), HZ_ = nrm(hz, .13), up0 = 1 - .25 * d, dn0 = .64 - .17 * d;
    let L = [Math.sin(a * Math.PI) * .9, .42 + .62 * el, -Math.cos(a * Math.PI) * .9]; const ll = Math.hypot(...L); L = L.map(v => v / ll); o.sun = L; o.suk = k; o.d = d; o.col = sun; o.refl = mix(REFL[kb] || 0, REFL[ka] || 0); const back = Math.max(0, -L[2]), C = o.C; if (Gfx.a) return this.cel(o, L, back, k, d, el, sun, S, HZ_, neo, pulse_(p));
    for (let j = 0; j < NC; j++) for (let i = 0; i < NC; i++) {
      const c = (1 + i + NC * j) * 8, x = (i + .5) / NC * 2 - 1, y = (j + .5) / NC * 2 - 1, r2_ = Math.min(1, x * x + y * y), z = Math.sqrt(1 - r2_), u = .5 + .5 * y, r = Math.pow(1 - z, 1.25), df = Math.max(0, x * L[0] + y * L[1] + z * L[2]), sh = 1 - .16 * k * back * z * (1 - Math.max(0, y)), rs = r * clamp(y * .75 + x * L[0] * 1.3 + .22, 0, 1) * (.35 + .65 * back) * k + Math.max(0, y - .3) * (1 - z) * back * k * .22, rn = r * Math.abs(x) * (1 - .55 * u) * (.10 + .42 * pulse_(p)) * (.45 + .55 * d);
      for (let q = 0; q < 3; q++) { C[c + q] = (D[q] * dn0 + (S[q] * up0 - D[q] * dn0) * (u * u * (3 - 2 * u))) * sh * HZ_[q] + sun[q] * df * k * (.62 - .12 * d); C[c + 3 + q] = (sun[q] * rs * .82 + neo[q] * rn) * 255; } C[c + 6] = r * .72;
    }
    { const c = (NCL - 1) * 8, e = 1 + .12 * d; C[c] = C[c + 1] = C[c + 2] = e; C[c + 3] = 26 * d; C[c + 4] = C[c + 5] = C[c + 6] = 0; }
    return this.tira(o, L, k, d);
  },
  tira(o, L, k, d) {   // hacia dónde y cuánto cae la sombra
    o.sq = clamp(-L[2] / L[1] * .30, -.34, .46); o.sx = -L[0] / L[1] * .55; o.sha = clamp(.18 + .36 * k * (1 - .45 * d), .12, .5); return o;
  },
  // luz de dibujo animado: dos tonos con corte neto, un brillo blanco y el filo del sol cuando viene de frente
  cel(o, L, back, k, d, el, sun, S, HZ_, neo, pu) {
    const C = o.C, ms = Math.max(.12, sun[0], sun[1], sun[2]), sw = sun.map(v => v / ms); let K = [L[0] * 1.05, .74 + .1 * el, .36 - .24 * back]; const kl = Math.hypot(...K); K = K.map(v => v / kl); const hl = Math.hypot(K[0], K[1], K[2] + 1), HL = [K[0] / hl, K[1] / hl, (K[2] + 1) / hl], th = .25 + .05 * back, dk = 1.03 - .09 * d;
    const lit = [0, 1, 2].map(q => (1 + (sw[q] - 1) * .11 * Math.min(1, k + .2)) * (.5 + .5 * HZ_[q]) * dk), sh = [.60, .47, .77].map((v, q) => (v * .62 + S[q] * .62 * .38) * (1 - .15 * d)), np = Math.round((.12 + .5 * pu) * 3) / 3 * (.35 + .65 * d) * .34;
    for (let j = 0; j < 32; j++) for (let i = 0; i < 32; i++) {
      const c = (1 + i + 32 * j) * 8, x = (i + .5) / 16 - 1, y = (j + .5) / 16 - 1, z = Math.sqrt(Math.max(0, 1 - x * x - y * y)), on = x * K[0] + y * K[1] + z * K[2] > th, hi = on && x * HL[0] + y * HL[1] + z * HL[2] > .978, rim = back > .2 && z < .52 && x * L[0] * 1.5 + y * .9 > .40, ne = !rim && !hi && z < .5 && Math.abs(x) > .62 && y < .45;
      for (let q = 0; q < 3; q++) { let m = on ? lit[q] : sh[q], a = on ? 7 * sw[q] : [7, 2, 15][q]; if (hi) { m *= .30; a = 186 * (.78 + .22 * sw[q]) * (1 - .14 * d); } else if (rim) { const top = y > .7; m *= top ? .86 : .55; a += (top ? 44 : 138) * sw[q] * (.45 + .55 * back) * Math.min(1, k + .25); } else if (ne) a += neo[q] * np * 255; C[c + q] = m; C[c + 3 + q] = a; }
    }
    const put = (n, m, a) => { for (let q = 0; q < 3; q++) { C[n * 8 + q] = m[q]; C[n * 8 + 3 + q] = a[q]; } }; put(INKN, [1, 1, 1], [0, 0, 0]); put(GLOWN, [1.08, 1.04, 1.04], [30 * d, 8 * d, 8 * d]); put(FLATN, lit.map((v, q) => v * .8 + sh[q] * .26), [2, 0, 5]);
    return this.tira(o, L, k, d);
  },
  M: null, lk: {},
  // en los menús de anime hay una luz fija; las hojas sin direcciones quedan como están
  flat(at, k) { if ((this.lk[at] ??= /^(car|lej|x|ck|cp|t)_|^(emp|mir)$/.test(at) && !/^t_(far|mid)$/.test(at)) === false) return null; if (!this.M) { const o = this.M = this.mk(); this.cel(o, [-.5, .75, .43], 0, .8, 0, .5, [1, .97, .92], [.86, .8, 1], [1, 1, 1], [0, 0, 0], 0); } const l = LZ; LZ = this.M; const e = this.get(at, k); LZ = l; return e; },
  // devuelve el cuadro k de la hoja at ya iluminado
  get(at, k) {
    const S = this.S[at] || this.sheet(at), f = META[at][k]; if (!S || !f) return null; const A = Gfx.a, id = (A ? 'A' : '') + at + '|' + k; let e = LZ.F.get(id); if (!e) { if (LZ.F.size > 420) LZ.F.clear(); const [c, g] = mkCanvas(f[2], f[3]), im = g.createImageData(f[2], f[3]); e = { c, g, im, u: new Uint32Array(im.data.buffer), v: -1 }; LZ.F.set(id, e); }
    if (e.v !== LZ.ver) { e.v = LZ.ver; const { px, n, w } = S, C = LZ.C, u = e.u; if (A) { const fw = f[2], fh = f[3]; let o = 0; for (let y = 0; y < fh; y++) { let i = (f[1] + y) * w + f[0]; for (let x = 0; x < fw; x++, i++, o++) { const m = n[i]; if (!m) continue; const p = px[i], c = m * 8, r = (p & 255) * C[c] + C[c + 3], g = (p >> 8 & 255) * C[c + 1] + C[c + 4], b = (p >> 16 & 255) * C[c + 2] + C[c + 5]; u[o] = 0xff000000 | (b > 255 ? 255 : b) << 16 | (g > 255 ? 255 : g) << 8 | (r > 255 ? 255 : r); } } e.g.putImageData(e.im, 0, 0); return e; } const near = at[1] === 'k' || at[1] === 'p' && at[2] === '_', kt = near ? .12 : 1, kq = near ? .42 : 1, fw = f[2], fh = f[3]; let o = 0; for (let y = 0; y < fh; y++) { let i = (f[1] + y) * w + f[0]; for (let x = 0; x < fw; x++, i++, o++) { const m = n[i]; if (!m) continue; const p = px[i], c = m * 8, t = C[c + 6] * kt; let r = p & 255, g = p >> 8 & 255, b = p >> 16 & 255; const l = (r * 77 + g * 150 + b * 29) >> 8, q = (.35 + l * .0026) * kq; r += (l - r) * t; g += (l - g) * t; b += (l - b) * t; u[o] = 0xff000000 | Q5[256 + (b * C[c + 2] + C[c + 5] * q) | 0] << 16 | Q5[256 + (g * C[c + 1] + C[c + 4] * q) | 0] << 8 | Q5[256 + (r * C[c] + C[c + 3] * q) | 0]; } } e.g.putImageData(e.im, 0, 0); }
    return e;
  },
  dark(e) { if (!e.s) { const [c, g] = mkCanvas(e.c.width, e.c.height); g.drawImage(e.c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#05020c'; g.fillRect(0, 0, c.width, c.height); e.s = c; } return e.s; },
  // sombra proyectada sobre la ruta y reflejo del piso · x,y: dónde apoya · s: escala
  cast(at, k, x, y, s, cl = 999) {
    if (!LZ || y > cl + 2) return; const f = META[at][k], e = this.get(at, k); if (!e) return; const ax = f[4], ay = f[5];
    if (LZ.refl > .02) { G.save(); if (cl < 999) { G.beginPath(); G.rect(0, 0, W, cl); G.clip(); } G.globalAlpha = LZ.refl; G.setTransform(s, 0, 0, -s * .78, x - ax * s, y + ay * s * .78 + 1); G.drawImage(e.c, 0, 0); G.restore(); }
    G.save(); if (cl < 999) { G.beginPath(); G.rect(0, 0, W, cl); G.clip(); } G.globalAlpha = LZ.sha; G.setTransform(s, 0, -LZ.sx * s, -LZ.sq * s, x - ax * s + LZ.sx * ay * s, y + LZ.sq * ay * s); G.drawImage(this.dark(e), 0, 0); G.restore();
  },
  // faros: la luz sobre la ruta adelante del auto, y el rojo de atrás
  beams(x, y, R) {
    const d = LZ ? LZ.d : 0; if (d < .3) return; const k = clamp((d - .25) / .5, 0, 1), top = Cam.hz + 4 * R, cy = Math.max(y - 42 * R, top + 8 * R), ry = Math.max(6, cy - top), dx = clamp((Track.at(Race.P.z + 30).c || 0) * 5200 * R, -60 * R, 60 * R); G.save(); G.beginPath(); G.rect(0, top, W, H); G.clip(); G.globalCompositeOperation = 'lighter';
    G.save(); G.translate(x + dx * .5, cy); G.scale(1, ry / (62 * R)); const g = G.createRadialGradient(0, 0, 0, 0, 0, 62 * R); g.addColorStop(0, `rgba(255,232,180,${.36 * k})`); g.addColorStop(.45, `rgba(255,222,160,${.17 * k})`); g.addColorStop(1, 'rgba(255,216,150,0)'); G.fillStyle = g; G.fillRect(-64 * R, -64 * R, 128 * R, 128 * R); G.restore();
    const r = G.createLinearGradient(0, y, 0, y + 15 * R); r.addColorStop(0, `rgba(255,30,30,${.26 * k})`); r.addColorStop(1, 'rgba(255,30,30,0)'); G.fillStyle = r; G.fillRect(x - 38 * R, y, 76 * R, 15 * R); G.restore();
  },
};
const pulse_ = p => p;
