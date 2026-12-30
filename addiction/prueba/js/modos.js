// ADDICTION · modos de carrera: velocidades, tráfico, reglas de cada modo, tablas de récords y el fantasma de la contrarreloj
'use strict';
// k: velocidad · ag: cuánto te empuja la curva (a más velocidad el auto va más pegado al piso) · t: tiempo que te dan · m: puntos · rv: rivales · hit: cuánto aguantás un choque
// 50 y 100 son tranquilos, 150 es el desafío y 200 es para expertos (queda oculto hasta que terminás una carrera)
// t0 y ex: segundos de arranque y de cada control · están medidos para llegar justo: con una carrera prolija sobra poco
const CCS = [{ n: '50CC', t0: 120, ex: 96, k: 1.08, ag: .50, t: 1.25, m: .6, rv: .70, hit: 1.7 }, { n: '100CC', t0: 104, ex: 81, k: 1.34, ag: .50, t: 1.06, m: .8, rv: .74, hit: 1.9 }, { n: '150CC', t0: 96, ex: 77, k: 1.6, ag: .56, t: .88, m: 1, rv: .79, hit: 1.4 }, { n: '200CC', t0: 90, ex: 69, k: 2, ag: .46, t: .8, m: 1.6, rv: .81, hit: 1.5 }];
const TRF = [{ n: { es: 'SIN TRÁFICO', en: 'NO TRAFFIC' }, tr: 0, m: .5 }, { n: { es: 'POCO', en: 'LIGHT' }, tr: .5, m: .8 }, { n: { es: 'NORMAL', en: 'NORMAL' }, tr: 1, m: 1 }, { n: { es: 'MUCHO', en: 'HEAVY' }, tr: 1.8, m: 1.4 }, { n: { es: 'HORA PICO', en: 'RUSH HOUR' }, tr: 2.8, m: 2 }];
const ccMax = () => (Dev.on || Store.get('cc200', false) ? 4 : 3);
const setupOf = (cc, tf) => { const c = CCS[cc], t = TRF[tf]; return { w: WORLD, K: c.k, ag: c.ag, hit: c.hit, tr: t.tr, t0: Math.round(c.t0 + (t.tr > 1 ? 4 * t.tr : 0) * c.t), ex: Math.round(c.ex + (t.tr > 1 ? 3 * t.tr : 0) * c.t), rv: c.rv, mult: Math.round(c.m * t.m * 100) / 100, arc: false, cc: c.n, ci: cc, tn: t.n, md: 1, riv: true, its: false, tt: false }; };
// los cuatro modos · el número es el que queda guardado; MORD es el orden en el menú
const MODOS = [
  { n: { es: 'ARCADE', en: 'ARCADE' }, r: { es: 'ARC.', en: 'ARC.' }, d: { es: 'LA CARRERA COMO ES: 150CC,\nSIETE RIVALES Y TRÁFICO.', en: 'THE RACE AS IT IS: 150CC,\nSEVEN RIVALS AND TRAFFIC.' } },
  { n: { es: 'LIBRE', en: 'FREE' }, r: { es: 'LIB.', en: 'FREE' }, d: { es: 'ARMALA VOS: VELOCIDAD, TRÁFICO,\nRIVALES E ÍTEMS.', en: 'BUILD YOUR OWN: SPEED, TRAFFIC,\nRIVALS AND ITEMS.' } },
  { n: { es: 'CLÁSICO', en: 'CLASSIC' }, r: { es: 'CLÁ.', en: 'CLA.' }, d: { es: 'VOS, LA RUTA Y EL RELOJ.\nCON TRÁFICO Y SIN RIVALES.', en: 'YOU, THE ROAD AND THE CLOCK.\nTRAFFIC, NO RIVALS.' } },
  { n: { es: 'CONTRARRELOJ', en: 'TIME TRIAL' }, r: { es: 'CR', en: 'TT' }, d: { es: 'RUTA VACÍA Y SIN LÍMITE: BAJÁ\nTU TIEMPO CONTRA TU FANTASMA.', en: 'EMPTY ROAD, NO LIMIT: BEAT\nYOUR TIME AND YOUR GHOST.' } }], MORD = [0, 2, 1, 3];
const setup = demo => {
  const md = demo ? 0 : OPT.mode | 0, d = setupOf(md ? Math.min(OPT.cc, ccMax() - 1) : 2, md === 1 ? OPT.traf : md === 3 ? 0 : 2); Object.assign(d, { md, arc: !md, riv: !md || (md === 1 && (OPT.riv ?? true)), its: md === 1 && !!OPT.items, tt: md === 3 });
  if (!d.riv) d.mult = Math.round(d.mult * 90) / 100; return d;
};
const reloj = (s, n = 2) => { const m = Math.floor(s / 60), q = s - m * 60; return m + ':' + q.toFixed(n).padStart(n ? 3 + n : 2, '0'); }, difer = d => (d < 0 ? '-' : '+') + (Math.abs(d) < 60 ? Math.abs(d).toFixed(2) : reloj(Math.abs(d)));

// ---------- récords: por mundo, y dentro de cada mundo una tabla por modo (la contrarreloj, una por motor) ----------
const RECT = [{ id: 'rec', md: 0 }, { id: 'recc', md: 2 }, { id: 'recl', md: 1 }, { id: 'rectz', md: 3, cc: 0 }, { id: 'rectz', md: 3, cc: 1 }, { id: 'rectz', md: 3, cc: 2 }, { id: 'rectz', md: 3, cc: 3 }];
const recTab = d => (d?.tt ? 3 + d.ci : d?.md === 1 ? 2 : d?.md === 2 ? 1 : 0), recKey = (w, k) => RECT[k].id + (RECT[k].cc == null ? 'v17' : '') + (w ? w + 1 : '') + (RECT[k].cc == null ? '' : '_' + RECT[k].cc);
const REC0 = [[[900000, 'MTX', 2], [700000, 'DJP', 0], [520000, 'VVI', 5], [380000, 'ITG', 6], [250000, 'UFO', 3], [150000, 'DOS', 7], [90000, 'REI', 1], [50000, 'NOS', 4]], [[1000000, 'MTX', 5], [800000, 'DJP', 2], [600000, 'VVI', 1], [440000, 'BUE', 7], [300000, 'PAR', 4], [190000, 'NYC', 0], [110000, 'LON', 6], [60000, 'UFO', 3]], [[1100000, 'MTX', 3], [880000, 'DJP', 6], [660000, 'VVI', 4], [480000, 'KAR', 1], [330000, 'MA.', 7], [210000, 'OM♪', 0], [120000, 'ZEN', 5], [70000, 'UFO', 2]], [[1150000, 'MTX', 2], [920000, 'DJP', 7], [690000, 'VVI', 5], [500000, 'SOL', 6], [350000, 'NEP', 3], [220000, 'PLU', 0], [130000, 'E.T', 4], [80000, 'UFO', 1]]].map(t => t.map(q => [q[0] * 1.5, q[1], q[2]]));   // las pistas largas dan más puntos
const TT0 = [385, 315, 270, 228];   // tiempos de la casa para la contrarreloj
REC0.forEach(H => H.forEach(q => { q[0] = Math.round(q[0] * 1.5 / 1e4) * 1e4; }));   // desde la v0.17 el derrape y la cadena suman más
const ERR = (w, k) => { const c = RECT[k].cc, H = REC0[w]; return Store.get(recKey(w, k), c != null ? H.slice(0, 5).map((q, i) => [Math.round(TT0[c] * (1 + .035 * i + .01 * w) * 100) / 100, q[1], q[2]]) : k === 0 ? H : k === 1 ? H.map(q => [Math.round(q[0] * .7 / 1e4) * 1e4, q[1], q[2]]) : []); };
const recMete = (w, k, fila) => { const r = ERR(w, k).slice(); r.push(fila); r.sort((a, b) => (RECT[k].cc != null ? a[0] - b[0] : b[0] - a[0])); Store.set(recKey(w, k), r.slice(0, 8)); }, recEntra = (w, k, v) => { const r = ERR(w, k); return r.length < 8 || (RECT[k].cc != null ? v < r[r.length - 1][0] : v > r[r.length - 1][0]); };

// ---------- contrarreloj: tu mejor carrera corre con vos ----------
const Crono = {
  key: d => 'gz' + d.w + '_' + d.ci, c: {}, mejor(w, ci) { const k = 'gz' + w + '_' + ci; return this.c[k] ??= Store.get(k, null)?.t || 0; },   // tu mejor tiempo, sin releer todo el recorrido
  // R: carrera · se guarda dónde estabas cada décima de segundo
  arma(R) { R.gr = [[], []]; R.gh = null; const g = Store.get(this.key(R.dif), null); if (!g || !g.z) return; const n = g.z.length, z = new Float32Array(n); let a = 0; for (let i = 0; i < n; i++) z[i] = (a += g.z[i]) / 10; R.gh = Object.assign({}, g, { Z: z, X: Float32Array.from(g.x, v => v / 10), o: {}, vis: 0 }); },
  tick(R) {
    const n = Math.floor(R.el * 10), P = R.P, L = R.gr; while (L[0].length <= n && L[0].length < 6000) { L[0].push(Math.round(P.z * 10)); L[1].push(Math.round(P.x * 10)); }
    const g = R.gh; if (!g) return; g.vis = 0; const q = R.el * 10, i = Math.floor(q); if (i >= g.Z.length - 1) return; const u = q - i, z = g.Z[i] + (g.Z[i + 1] - g.Z[i]) * u, r = rowOf(z), w = z - r * ZL - FZ, d = r < 4 && w > DECIDE * SEG, jump = Math.abs(g.X[i + 1] - g.X[i]) > 3, x = jump ? g.X[u < .5 ? i : i + 1] : g.X[i] + (g.X[i + 1] - g.X[i]) * u, rt = r + (d ? 1 : 0); if (!g.rt[rt]) return;
    const ps = ROUTE[rt].indexOf(g.rt[rt]), sd = d ? (ps > ROUTE[r].indexOf(g.rt[r]) ? 1 : -1) : 0, X = place(R, { z, x, rt, ps, sd }); if (X === null) return; g.yaw = ((g.yaw || 0) * .85) + clamp((g.x0 ?? X) - X, -.2, .2) * 260 * .15; g.x0 = X; g.vz = z; g.vx = X; g.vis = 1;
  },
  // al llegar: compara, guarda si es la mejor y devuelve el resumen
  fin(R) {
    const d = R.dif, t = Math.round(R.el * 100) / 100, lap = R.lapT.map(v => Math.round(v * 100) / 100).concat(t), old = Store.get(this.key(d), null), best = !old || t < old.t; if (best && !R.auto) { this.c[this.key(d)] = t; const [z, x] = R.gr; Store.set(this.key(d), { t, ci: R.ci, lap, rt: R.route.slice(), z: z.map((v, i) => (i ? v - z[i - 1] : v)), x }); } return { t, lap, prev: old ? old.t : 0, plap: old ? old.lap : null, best: best ? 1 : 0 };
  },
};
