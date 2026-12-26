// ADDICTION · estilo: cambia entre los dos juegos de dibujos · 0 ANIME 90S (por defecto) · 1 PRERENDER SNES
'use strict';
const GFXN = ['ANIME 90S', 'PRERENDER SNES'];
const Gfx = {
  a: true, B: [], cur: null,
  bank(i) { return this.B[i] ||= { IMG: {}, META: Object.assign({}, i ? ATLAS_S : ATLAS_A), ZI: i ? ZINFO_S : ZINFO_A, S: {}, no: new Set(i ? ['p_misc', 'mir'] : ['p_misc']), tex: {}, ok: ROUTES.map(() => false), g: {}, zc: {}, up: false }; },
  set(i) {
    const o = this.cur, b = this.bank(i ? 1 : 0); if (o) for (const k of SHARED) if (o.IMG[k]) b.IMG[k] = o.IMG[k];
    this.cur = b; this.a = !i; IMG = b.IMG; META = b.META; ZINFO = b.ZI; ZC = b.zc; Ground.tex = b.tex; Ground.ok = b.ok; Gates.c = b.g; Luz.S = b.S; Luz.no = b.no; Luz.q = []; Luz.ask = new Set(); LZ = null; if (b.up) this.rest(b);
  },
  // lo que hace falta para jugar, y después lo demás de fondo
  load(step) {
    const b = this.cur; if (b.up) return Promise.resolve(); let n = 0, on = true; const N = ESSENTIAL.length + 15, say = () => step?.(Math.min(1, this.a ? .75 * (Paq.p.base || 0) + .25 * n / N : n / N)), tick = () => { n++; say(); }, run = () => { if (on) { say(); setTimeout(run, 80); } }; run();
    return Promise.all(ESSENTIAL.map(([k, e]) => loadImg(k, e).catch(() => {}).then(tick))).then(() => new Promise(ok => Ground.init(0, tick, ok))).then(() => { on = false; mkBills(); b.up = true; this.rest(b); });
  },
  rest(b) {
    const g = w => (b.ok[w] ? Promise.resolve() : loadImg('ground' + (w + 1)).then(() => { if (this.cur === b && !b.ok[w]) return new Promise(ok => Ground.init(w, null, ok)); })); g(1).then(() => g(2)).catch(() => {});
    Luz.warm([...DRIVERS.flatMap(d => ['lej_' + d.id, 'car_' + d.id]), ...TKEYS, ...DRIVERS.map(d => 'x_' + d.id), 'emp', 'p_misc']); LAZY.forEach(([k, e]) => loadImg(k, e).catch(() => {}));
  },
};
// baile: en anime son doce cuadros, en prerender seis
const dance = (id, k = 0) => 'w' + Math.floor(Radio.beat() * 3 + k) % (META['x_' + id].w11 ? 12 : 6);
// pantalla de cambio de estilo
const Carga = {
  enter(a = {}) { this.p = 0; this.d = 0; this.back = a; Gfx.set(OPT.gfx | 0); Gfx.load(p => { this.p = p; }).catch(() => {}).then(() => { this.p = 1; this.d = 1; }); },
  update() { if (this.d && Scene.t > 24) Scene.go(Options, this.back); },
  draw() { box(0, 0, W, H, 0x05010d); for (let y = 0; y < H; y += 3) box(0, y, W, 1, 0x1a0838, .5); chrome(GFXN[OPT.gfx | 0], W / 2, 78, 3, OPT.gfx ? 'cian' : 'mag'); box(W / 2 - 81, 126, 162, 8, 0x5a2aa8); box(W / 2 - 80, 127, 160, 6, 0x0c0428); box(W / 2 - 80, 127, Math.round(160 * this.p), 6, 0xff48d0); },
};
