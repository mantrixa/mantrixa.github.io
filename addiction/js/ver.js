// ADDICTION · la demo y el autoplay: el juego se maneja solo, cada toma en otra zona, con otro auto, otra cámara y otro estilo
'use strict';
const Toma = {
  last: [], w: -1,
  // zonas que ya están bajadas en un estilo
  listas(b) { const o = []; ROUTES.forEach((R, w) => { if (b.ok[w]) R.forEach((r, row) => r.forEach(k => { if (b.IMG['bg_' + k] && b.IMG['p_' + k] && b.IMG['n_' + k]) o.push([w, row, k]); })); }); return o; },
  // una toma al azar, sin repetir zona, conductor ni cámara de las últimas
  nueva(o = {}) {
    const bs = [Gfx.bank(0), Gfx.bank(1)].filter(b => b.up && this.listas(b).length), b = o.b || (bs.length > 1 && !this.last[0]?.fijo ? bs[Math.random() < .5 ? 0 : 1] : bs.find(q => q === Gfx.cur) || bs[0] || Gfx.cur), L = this.listas(b), lz = this.last.slice(0, 6).map(q => q.key), A = L.filter(q => !lz.includes(q[2])), ow = A.filter(q => q[0] !== this.last[0]?.world), P = (ow.length && Math.random() < .7 ? ow : A.length ? A : L), [world, row, key] = P[Math.floor(rnd(P.length))] || [0, 0, ROUTES[0][0][0]];
    const lc = this.last.slice(0, 4).map(q => q.car), C = DRIVERS.map((_, i) => i).filter(i => !lc.includes(i)), cams = [0, 0, 1, 1, 2, 3].filter(c => c !== this.last[0]?.cam), t = { auto: 1, demo: 1, mute: 1, world, row, key, car: C[Math.floor(rnd(C.length))], cam: cams[Math.floor(rnd(cams.length))], gx: b.i, side: 0, z: 300 + rnd((row === 4 ? 4200 : 4600)), riv: Math.random() < .8 };
    this.last.unshift(t); this.last.length = Math.min(8, this.last.length); return Object.assign(t, o.a);
  },
  // baja otro mundo de fondo, y suelta los pisos de los que ya no se usan (ocupan mucha memoria)
  siembra(b = Gfx.cur) {
    if (navigator.connection?.saveData) return; const W0 = [0, 1, 2, 3].filter(w => !b.ok[w]); if (!W0.length) return; const w = W0[Math.floor(rnd(W0.length))], on = [0, 1, 2, 3].filter(q => b.ok[q]); if (on.length >= 3) { const q = on.find(z => z !== WORLD && z !== (OPT.world | 0)); if (q != null) { b.ok[q] = false; delete b.fl[q]; for (const k of ROUTES[q].flat()) { delete b.tex[k]; delete b.zc[k]; } } }
    Gfx.floor(w, b).catch(() => {}); Gfx.world(w, b);
  },
};
// cambio de canal: nieve de tele que dura un instante
function ruido(a) { if (a <= 0) return; box(0, 0, W, H, 0xf0e4c8, a * .35); for (let i = 0; i < 70 * a; i++) { const y = rnd(H), h = 1 + rnd(3), v = rndi(40, 230); G.globalAlpha = a * .8; G.fillStyle = `rgb(${v},${v},${v - 10})`; G.fillRect(rnd(-40, W), y, rnd(20, 200), h); } G.globalAlpha = 1; }

const Demo = {
  n: 0, k: 0,
  va() { this.n = 0; Toma.siembra(); Scene.go(Race, Toma.nueva()); },
  // devuelve verdadero si cambió la toma
  tick(R) { const d = this.n === 0 ? 720 : 600; if (Scene.t < d && !R.fin) return false; if (++this.n >= 5) { this.k++; this.k % 2 ? Scene.go(Apertura) : Scene.go(Title); return true; } Scene.set(Race, Toma.nueva()); if (this.n === 2) Toma.siembra(); return true; },
};

const Ver = {
  full: 1,
  enter() { this.tr = Store.get('vertema', 0); this.on = 1; this.ui = 420; this.t = 0; this.pau = 0; this.hp = 0; this.suena(this.tr); this.corta(); },
  leave() { Race.leave(); Race.ver = false; },
  suena(i) { this.tr = (i + RADIO.length) % RADIO.length; Store.set('vertema', this.tr); Radio.toca(this.tr, 0, () => { if (Scene.cur === Ver) Ver.suena(Ver.tr + 1); }); this.ui = Math.max(this.ui, 360); },
  corta() { const a = Toma.nueva({ a: { ver: 1 } }); if (this.vivo) Race.leave(); this.vivo = 1; Race.enter(a); this.key = a.key; this.t = 0; this.ct = 660 + rnd(420); this.dur = 2600 + rnd(900); this.ui = Math.max(this.ui, 260); this.st = 14; if (++this.hp % 2 === 1) Toma.siembra(Gfx.cur); },
  camara(d = 1) { const c = (CV.i + d + CAMS.length) % CAMS.length; Race.cam = c; Race.arg.cam = c; this.ct = this.t + 700 + rnd(400); },
  botones() { const es = LANG === 'es', L = [['◄◄', 'prev'], [this.pau ? '►' : '▌▌', 'pau'], ['►►', 'next'], [es ? 'CÁMARA' : 'CAMERA', 'cam'], [es ? 'OTRA ZONA' : 'NEW ZONE', 'cut'], [BITN[Race.gx ? 0 : 1] + ' BITS', 'bits'], [es ? 'SALIR' : 'EXIT', 'out']], ws = L.map(q => textW(q[0]) + 14), tot = ws.reduce((a, b) => a + b + 4, -4); let x = Math.round((W - tot) / 2); return L.map((q, i) => { const r = [x, H - 21, ws[i], 17, q[0], q[1]]; x += ws[i] + 4; return r; }); },
  hace(k) { this.ui = 300; Snd.play('sel'); if (k === 'prev') this.suena(this.tr - 1); else if (k === 'next') this.suena(this.tr + 1); else if (k === 'pau') { this.pau ^= 1; Radio.pause(!!this.pau); } else if (k === 'cam') this.camara(); else if (k === 'cut') this.corta(); else if (k === 'bits') { const i = Race.gx ? 0 : 1; Bits.ask(i); } else if (k === 'out') { if (this.pau) Radio.pause(false); home('ver'); } },
  update() {
    if (esc() || In.edge.has('Escape')) { this.hace('out'); return; } if (In.tap) { const b = this.ui > 0 && this.botones().find(b => In.tapIn(b[0] - 2, b[1] - 8, b[2] + 4, b[3] + 14)); In.tap = null; if (b) { this.hace(b[5]); return; } this.ui = this.ui > 20 && In.dev === 'touch' && this.ui < 280 ? 0 : 300; }
    if (In.m('ml')) this.hace('prev'); else if (In.m('mr')) this.hace('next'); else if (In.m('mu') || In.m('md') || In.hit('cam')) this.hace('cam'); else if (In.edge.has('Space') || In.edge.has('KeyP')) this.hace('pau'); else if (ok()) this.hace('cut'); else if (In.edge.size) this.ui = 300; if (this.ui > 0) this.ui--; if (this.st > 0) this.st--; if (this.pau) return;
    this.t++; if (this.t > this.ct) this.camara(1 + Math.floor(rnd(3))); if (this.t > this.dur || Race.fin) { this.corta(); return; } Race.update();
  },
  draw() {
    Race.draw(); if (this.st > 0) ruido(this.st / 14); const es = LANG === 'es', a = clamp(this.ui / 30, 0, 1), z = Track.zones[Cam.zi]; if (z.key !== this.key) { this.key = z.key; this.ui = Math.max(this.ui, 260); } if (a <= 0) return;
    const [t, n] = Radio.ahora(), y = H - 68, w = 152, Z3 = [T(WNAME[WORLD].n) + ' · ' + (es ? 'ZONA ' : 'ZONE ') + (z.row + 1), T(z.Z.n), T(z.Z.p)], w2 = Math.max(152, ...Z3.map(s => textW(s) + 22)), X = Math.round(8 - 230 * (1 - suave(a))), X2 = W - 8 - w2 + Math.round(230 * (1 - suave(a))); plate(X, y, w, 44, 0xf0562a, .92); text(String(this.tr + 1).padStart(2, '0'), X + 10, y + 7, 0xffe0a0); text(RADIO[this.tr].n, X + 10, y + 19, 0xffffff); text(mmss(t) + (n ? ' / ' + mmss(n) : ''), X + w - 9, y + 7, 0xf0e4c8, { a: 'r' }); box(X + 10, y + 34, w - 20, 3, 0x080d10); if (n) box(X + 10, y + 34, (w - 20) * t / n, 3, 0xffc040);
    plate(X2, y, w2, 44, 0x58a8a8, .92); text(Z3[0], X2 + 10, y + 7, 0xa4d8cc); text(Z3[1], X2 + 10, y + 19, 0xffffff); text(Z3[2], X2 + 10, y + 31, 0xf0e4c8);
    for (const [x, yy, bw, h, s, k] of this.botones()) { const Y = yy + Math.round(30 * (1 - suave(a))); plate(x, Y, bw, h, k === 'out' ? 0xf0562a : 0x34747a, .95); text(s, x + bw / 2, Y + 5, 0xffffff, { a: 'c' }); } if (this.pau) chrome(T(TX.pause), W / 2, H * .3, 3, 'mag');
  },
};
