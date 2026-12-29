// ADDICTION · estilo: los dos juegos de dibujos, 0: 16 BITS, anime (por defecto) · 1: 32 BITS, prerender
'use strict';
const BITN = ['16', '32'], GFXN = [BITN[0] + ' BITS · ANIME', BITN[1] + ' BITS · PRERENDER'];
const Gfx = {
  a: true, B: [], cur: null, SH: {},   // SH: dibujos que son iguales en los dos
  bank(i) { return this.B[i] ||= { i, a: !i, IMG: Object.create(this.SH), META: Object.assign({}, i ? ATLAS_S : ATLAS_A), ZI: i ? ZINFO_S : ZINFO_A, S: {}, no: new Set(i ? ['p_misc', 'mir'] : ['p_misc']), q: [], ask: new Set(), fly: {}, fl: {}, tex: {}, ok: ROUTES.map(() => false), g: {}, zc: {}, up: false, p: 0 }; },
  // pasa de un juego al otro: solo cambia a quién miran los demás, así se puede hacer en plena carrera
  use(b) { if (this.cur === b) return; this.cur = b; this.a = b.a; IMG = b.IMG; META = b.META; ZINFO = b.ZI; ZC = b.zc; Ground.tex = b.tex; Ground.ok = b.ok; Gates.c = b.g; Luz.S = b.S; Luz.no = b.no; Luz.q = b.q; LZ = null; },
  in(b, fn) { const o = this.cur; if (o === b) return fn(); const l = LZ; this.use(b); try { return fn(); } finally { this.use(o); LZ = l; } },
  set(i) { this.use(this.bank(i ? 1 : 0)); if (this.cur.up) this.rest(this.cur); },
  // lo que hace falta para jugar, y después lo demás de fondo
  load(step, b = this.cur) {
    if (b.up) return Promise.resolve(); if (step) b.say = step; if (b.ld) return b.ld; let n = 0; const N = ESSENTIAL.length + 15, k = Paq.name('base', b), say = () => { b.p = Math.min(1, .75 * (Paq.p[k] || 0) + .25 * n / N); b.say?.(b.p); }, tick = () => { n++; say(); }, tm = setInterval(say, 80);
    return b.ld = Promise.all(ESSENTIAL.map(([q]) => loadImg(q, 'png', b).catch(() => {}).then(tick))).then(() => new Promise(ok => Ground.init(0, tick, ok, b))).then(() => { this.in(b, mkBills); b.up = true; b.p = 1; if (this.cur === b) this.rest(b); }).catch(e => { b.ld = null; throw e; }).finally(() => clearInterval(tm));
  },
  floor(w, b = this.cur) { return b.ok[w] ? Promise.resolve() : b.fl[w] ||= loadImg(w ? 'ground' + (w + 1) : 'ground', 'png', b).then(() => new Promise(ok => Ground.init(w, null, ok, b))).catch(e => { delete b.fl[w]; throw e; }); },
  warm(b) { Luz.warm([...DRIVERS.flatMap(d => ['lej_' + d.id, 'car_' + d.id]), ...TKEYS, ...DRIVERS.map(d => 'x_' + d.id), 'emp', 'p_misc'], b); },
  mas(w, b) { ROUTES[w]?.flat().forEach(k => loadImg('q_' + k, 'png', b).catch(() => {})); },
  rest(b) { const w = OPT.world | 0; this.floor(w, b).catch(() => {}); this.world(0, b); this.world(w, b); this.warm(b); Promise.all(LAZY.map(([k]) => loadImg(k, 'png', b).catch(() => {}))).then(() => Vista.trae(b)); if (!this.pre && !navigator.connection?.saveData) this.pre = setTimeout(() => Paq.get('emp', this.bank(1 - b.i)).catch(() => {}), 7000); },   // el otro estilo se baja solo, para que el botón BITS responda enseguida
  world(w, b = this.cur) { ROUTES[w]?.flat().forEach(k => ['bg_', 'n_', 'p_', 'q_'].forEach(p => loadImg(p + k, 'png', b).catch(() => {}))); },   // un mundo entero: se baja cuando hace falta
  // deja listo también el otro estilo, para las fichas de bits
  dual: 0, prep(w = WORLD) { this.dual = 1; for (const b of [this.bank(0), this.bank(1)]) this.load(null, b).then(() => { this.warm(b); return this.floor(w, b); }).then(() => ROUTES[w][0].forEach(k => this.zone(k, b))).catch(() => {}); },
  zone(k, b) { for (const q of b ? [b] : this.B) if (q && (q === this.cur || q.i === (OPT.gfx | 0) || this.dual)) for (const p of ['bg_', 'n_', 'p_', 'q_']) loadImg(p + k, 'png', q).catch(() => {}); },
  ready(b, L = []) { return b.up && b.ok[WORLD] && L.every(k => b.IMG['bg_' + k] && b.IMG['p_' + k]); },
};
// baile: en anime son doce cuadros, en prerender seis
const dance = (id, k = 0) => 'w' + Math.floor(Radio.beat() * 3 + k) % (META['x_' + id].w11 ? 12 : 6);
// pantalla de cambio de estilo · u: la carrera que quedó en pausa abajo
const Carga = {
  enter(a = {}) { this.p = 0; this.d = 0; this.back_ = a; const u = this.u = Scene.under(), b = Gfx.bank(OPT.gfx | 0); Gfx.set(OPT.gfx | 0); Gfx.load(p => { this.p = p; }, b).then(() => (u ? Gfx.floor(WORLD, b).then(() => Promise.all(u.keys().flatMap(k => ['bg_', 'n_', 'p_'].map(p => loadImg(p + k, 'png', b))))) : 0)).catch(() => {}).then(() => { this.p = 1; this.d = 1; u?.restyle(OPT.gfx | 0); }); },
  update() { if (this.d && Scene.t > 24) Scene.to(Options, this.back_); },
  draw() { todo(0x05010d); for (let y = 0; y < H; y += 3) box(0, y, W, 1, 0x1a0838, .5); chrome(GFXN[OPT.gfx | 0], W / 2, 78, 3, OPT.gfx ? 'cian' : 'mag'); box(W / 2 - 81, 126, 162, 8, 0x5a2aa8); box(W / 2 - 80, 127, 160, 6, 0x0c0428); box(W / 2 - 80, 127, Math.round(160 * this.p), 6, 0xff48d0); },
};
