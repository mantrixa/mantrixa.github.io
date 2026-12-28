// ADDICTION · varios jugadores: dos mundos en pantalla partida, tráfico compartido, salas online y podio
'use strict';
// ---------- mundos: cada jugador tiene su ruta, su cámara y su media pantalla ----------
const BASE = { Race, Track, CV, Skid, Fx, Cam }, Main = { G: G0, get H() { return BH; }, Race, Track, CV, Skid, Fx, Cam, ei: 0, ev: 1 };
function mkWorld(i) {
  const [c, g] = mkCanvas(BW, BH >> 1); return { c, G: g, get H() { return BH >> 1; }, ei: i + 1, ev: .6, Race: Object.create(BASE.Race), Track: Object.assign(Object.create(BASE.Track), { segs: [], zones: [], fork: null, goalZ: 0 }), CV: Object.assign(Object.create(BASE.CV), { i: 0, t: 1, from: null }), Skid: Object.assign(Object.create(BASE.Skid), { m: new Map() }), Fx: { p: [], k: '', dots: [], pops: [], flash: 0 }, Cam: { x: 0, sm: 0, head: 0, bg: 0, hz: HZ, sx: 0, sy: 0, zi: 0, zf: 1, shake: 0 } };
}
function use(w) { G = w.G; W = BW; H = w.H; if (w !== Main && (w.c.width !== W || w.c.height !== H)) { w.c.width = W; w.c.height = H; G.imageSmoothingEnabled = false; } ({ Race, Track, CV, Skid, Fx, Cam } = w); Snd.ei = w.ei; Snd.ev = w.ev; Gfx.use(Gfx.bank(w === Main ? OPT.gfx | 0 : w.Race.gx ?? (OPT.gfx | 0))); }

// ---------- la partida: quiénes corren, reloj común, tráfico y rivales iguales para todos ----------
const FZ = ZLEN * SEG, ZL = FZ + FORKN * SEG, GZ = 4 * ZL + ZLAST * SEG, rowOf = z => clamp(Math.floor(z / ZL), 0, 4), TLV = [27, 31, 35, 38.5], r1 = v => Math.round(v * 10) / 10, r2 = v => Math.round(v * 100) / 100;
const posIn = (R, r) => ROUTE[r].indexOf(R.route[r]), sideAt = (R, r) => (R.route.length - 1 > r ? (posIn(R, r + 1) > posIn(R, r) ? 1 : -1) : 0);
// dónde está otro auto visto desde mi ruta · null: va por otra
function place(R, q) {
  const r = rowOf(q.z), t = q.z - r * ZL - FZ, rm = R.route.length - 1; if (r > rm) return null; if ((q.rt > r ? q.ps - (q.sd > 0 ? 1 : 0) : q.ps) !== posIn(R, r)) return null;
  if (r < 4 && t > 0) { const s = forkS(t); return (q.rt > r ? q.sd * s + q.x : q.x) - sideAt(R, r) * s; } return q.x;
}
const MPB = {
  clk: true, net: false,
  init() { const used = new Set(this.list.map(q => q.ci)); this.ai = this.riv ? DRIVERS.map((_, i) => i).filter(i => !used.has(i)) : []; this.endT = 0; return this; },
  grid(R) {
    const L = this.list, me = R.arg.me, sl = n => [20 + Math.floor(n / 4) * 7, [-1.6, 1.6, -4.9, 4.9][n % 4]]; [R.P.z, R.P.x] = sl(me); R.id = L[me].id; R.tm = new Map(); R.bq = 0; R.bs = 0;
    L.forEach((q, n) => { if (n === me) return; const [z, x] = sl(n); R.rv.push({ hum: 1, id: q.id, i: q.ci, d: DRIVERS[q.ci], nm: q.nm, z, x, v: 0, yaw: 0, w: 2, ph: n, hit: 0, g: null, ft: 0, sc: 0 }); });
    const z0 = 20 + Math.ceil(L.length / 4) * 7; this.ai.forEach((i, k) => { const x = k & 1 ? -1.6 : 1.6; R.rv.push({ ai: k + 1, i, d: DRIVERS[i], z: z0 + k * 5.4, x, xr: x, xp: x, tx: x, v: 0, yaw: 0, w: 2, ph: i * 1.7, hit: 0, sk: .76 + .03 * ((k * 3 + 2) % 7), rt: 0, ps: 0, sd: 0, g: null, ft: 0 }); });
  },
  // lo que cuento de mí
  state(R, t) { const P = R.P, rt = R.route.length - 1; return { t, z: P.z, x: P.x, v: P.v, yaw: P.yaw, rt, ps: posIn(R, rt), sd: rt ? sideAt(R, rt - 1) : 0, st: R.fin ? 3 : R.st === 'goal' ? 2 : R.st === 'over' ? 1 : 0, cr: P.crash, sp: P.spin, bo: P.boost > 0 ? 1 : 0, ft: R.ft, sc: Math.floor(R.score), g: P.ges ? P.ges.k : '', b: R.bq || null }; },
  bump(R, c, dv, dx) { if (c.hum) R.bq = [c.id, ++R.bs, r1(dv), r2(dx)]; else this.pushAI(R, c, dv, dx); }, pushAI() {},
  sync(R, dt) {
    const t = this.t(), k = this.net ? .16 : 1; this.tick?.(R);
    for (const q of R.rv) if (q.hum) {
      const s = this.get(q.id); q.lost = this.lost(q.id); q.gone = q.lost && !q.ft ? 1 : 0; if (s && s !== q.q) { q.q = s; if (s.b && s.b[0] === R.id && s.b[1] !== q.bs) { q.bs = s.b[1]; if (R.st === 'run' && !R.P.crash) { R.P.v += clamp(s.b[2], 0, 10); R.P.x += clamp(s.b[3], -.4, .4); Cam.shake = Math.max(Cam.shake, 2); if (s.b[2] > 1) { Snd.play('bump'); R.inp.buzz(.5, 120); } } } }
      const a = q.q; if (!a) continue; const pz = a.z + a.v * clamp(t - a.t, 0, .7); q.z += a.v * dt; q.z = Math.abs(pz - q.z) > 25 ? pz : q.z + (pz - q.z) * k; const X = place(R, { z: q.z, x: a.x, rt: a.rt, ps: a.ps, sd: a.sd });
      if (X === null) q.hide = 1; else { q.x = q.hide || Math.abs(X - q.x) > 8 ? X : q.x + (X - q.x) * (this.net ? .3 : 1); q.hide = 0; } q.v = a.v; q.yaw += (a.yaw - q.yaw) * .4; q.crash = a.cr ? (q.crash ? q.crash + 1 : a.cr) : 0; q.spin = a.sp; q.boost = a.bo; q.ft = a.ft; q.sc = a.sc; q.st = a.st; q.done = a.st >= 2; q.g = a.g ? { k: a.g } : null; q.rt = a.rt; q.ps = a.ps;
    }
    if (this.ai.length) { if (this.host(R)) { if (dt && R.st !== 'grid') for (const q of R.rv) if (q.ai) this.think(R, q, dt, t); } else { const L = this.getAI(R); if (L) for (const q of R.rv) if (q.ai && L[q.ai - 1]) { const a = L[q.ai - 1], pz = a.z + a.v * clamp(t - L.t, 0, .7); q.z += a.v * dt; q.z = Math.abs(pz - q.z) > 25 ? pz : q.z + (pz - q.z) * k; q.xr = a.xr; q.v = a.v; q.yaw = a.yaw; q.rt = a.rt; q.ps = a.ps; q.sd = a.sd; q.ft = a.ft; q.g = a.g ? { k: a.g, t: 9 } : null; } }
      for (const q of R.rv) if (q.ai) { const X = place(R, { z: q.z, x: q.xr, rt: q.rt, ps: q.ps, sd: q.sd }); if (X === null || q.z > GZ + 480) q.hide = 1; else { q.x = q.hide || !this.net || Math.abs(X - q.x) > 8 ? X : q.x + (X - q.x) * .3; q.hide = 0; } q.xp = q.x; } }
    this.put(R, t); if (R.st !== 'grid') this.check(R, t);
  },
  // un rival de la máquina: lo piensa un solo equipo y los demás lo copian
  think(R, q, dt, t) {
    q.xr += clamp(q.x - (q.xp ?? q.x), -1, 1); let lead = -1, last = 1e9; const hs = [[R.P.z, R.st === 'run']].concat(R.rv.filter(h => h.hum && !h.gone).map(h => [h.z, !h.st])); for (const [z, on] of hs) if (on) { lead = Math.max(lead, z); last = Math.min(last, z); } const gap = lead < 0 ? 0 : q.z > lead ? q.z - lead : q.z < last ? q.z - last : 0;
    const vis = !q.hide && q.z < Track.segs.length * SEG - 8, c = vis ? Track.at(q.z).c : .0018, tp = q.d.top / 3.6 * q.sk * this.dif.rv * this.dif.K, vc = Math.sqrt(13.5 / (Math.max(1e-5, Math.abs(c)) * .27 * this.dif.ag)), v = Math.min(tp, vc) * (gap > 260 ? .58 : gap > 110 ? .76 : gap > 40 ? .88 : gap < -260 ? 1.08 : gap < -90 ? 1.03 : .97);
    q.v += clamp(v - q.v, -40 * dt, (10 + 9 * q.d.acc) * (.35 + .65 * this.dif.K) * dt); if (q.hit > 0) { q.hit--; q.v *= .985; } q.z = Math.min(q.z + q.v * dt, GZ + 500); if (!q.ft && q.z >= GZ) q.ft = t; if (q.g && --q.g.t <= 0) q.g = null; if (!q.g && Math.random() < .002) q.g = { k: 'lf'[Math.floor(rnd(2))], t: 42 };
    const r = rowOf(q.z), u = q.z - r * ZL - FZ; if (r < 4 && u > 0 && q.rt === r) { q.sd = q.xr < 0 ? -1 : 1; q.ps += q.sd > 0 ? 1 : 0; q.rt++; }
    let bx = q.tx; for (const s of this.slots(t, q.z + 1, q.z + 34)) if (Math.abs(s.x - q.xr) < 2.5) bx = s.x + (s.x > 0 ? -3.4 : 3.4); if (vis) for (const [z, x] of [[R.P.z, R.P.x], ...R.rv.filter(h => h !== q && !h.hide && !h.gone).map(h => [h.z, h.x])]) { const d = z - q.z; if (d > 0 && d < 16 && Math.abs(q.x - x) < 2.3) bx = q.xr + (q.x > x ? 3 : -3) * (Math.abs(q.xr) > 4 && q.x * (q.x - x) > 0 ? -1 : 1); }
    if (Math.random() < .008) q.tx = LANES[Math.floor(rnd(4))]; const px = q.xr; q.xr = clamp(q.xr + clamp(bx - q.xr, -1, 1) * 5.5 * dt * Math.min(1, q.v / 20), -5.4, 5.4); q.yaw += (((px - q.xr) * 260 - clamp(c * q.v * q.v * .55, -30, 30)) - q.yaw) * .12;
  },
  // tráfico: sale de una cuenta con el reloj de la carrera, así todos ven los mismos autos
  slots(t, z0, z1) {
    const tr = this.dif.tr, o = []; if (!tr) return o; const gap = 90 / Math.max(1, tr), kv = .4 + .6 * this.dif.K; for (let l = 0; l < 4; l++) {
      const v = TLV[l] * kv, off = l * 23.7 + v * t; for (let j = Math.floor((z0 - off) / gap) - 1; j <= Math.ceil((z1 - off) / gap) + 1; j++) {
        const h = hsh(this.seed + l * 7919 + j * 104729), a = l * 23.7 + j * gap + ((h & 255) / 255 - .5) * .5 * gap, z = a + v * t; if (z < z0 || z > z1 || a < 160) continue; if ((h >>> 20 & 1023) / 1023 > (5 + Math.min(4, Math.floor(1.8 * a / ZL)) * 1.6) / 13.96 * Math.min(1, tr)) continue;
        let x = LANES[l]; if ((h >>> 9 & 7) < 3) { const n = l === 0 ? 1 : l === 3 ? 2 : l + (h >>> 12 & 1 ? 1 : -1), e = clamp(Math.sin(t * .7 + (h & 63)) * 1.6 + .5, 0, 1); x += (LANES[n] - x) * e * e * (3 - 2 * e); } o.push({ key: l + ':' + j, h, z, x, v, k: TKEYS[(h >>> 13) % TKEYS.length] });
      } } return o;
  },
  traffic(R, dt) {
    const P = R.P, t = this.t(), M = R.tm, now = Scene.t; for (const s of this.slots(t, P.z - 30, P.z + 345)) {
      let c = M.get(s.key); if (!c) M.set(s.key, c = { k: s.k, w: TRAF[s.k], z: s.z, x: s.x, xp: s.x, lx: s.x, sx: 0, o: 0, vb: s.v, v: s.v, yaw: 0, ph: s.h % 9, free: 0, seen: s.z < P.z ? 1 : 0 }); c.on = now; c.v += (c.vb - c.v) * .02; c.o = (c.o + (c.v - c.vb) * dt) * .997; c.z = s.z + c.o; c.sx = clamp(c.sx + c.x - c.xp, -1.5, 1.5) * .985; const x = s.x + c.sx, r = rowOf(c.z), u = c.z - r * ZL - FZ;
      if (r < 4 && u > 0) { const sd = hsh(s.h + r) & 1 ? 1 : -1, sm = sideAt(R, r); c.x = x + (sd - sm) * forkS(u); c.wr = sm && sm !== sd; } else { if (c.wr) c.gone = 1; c.x = x; } c.xp = c.x; c.yaw += ((c.lx - s.x) * 900 - c.yaw) * .1; c.lx = s.x; if (c.free) c.free++;
      if (!c.seen && c.z < P.z) { c.seen = 1; const g = Math.abs(c.x - P.x); if (!c.gone && g < 4.1 && !P.crash && !P.spin && R.st === 'run') R.liberate(c, g); }
    } for (const [k, c] of M) if (c.on !== now) M.delete(k); R.tr = [...M.values()].filter(c => !c.gone);
  },
  // se cierra cuando todos terminaron, o 40 segundos después del primero
  check(R, t) { const hs = R.rv.filter(q => q.hum && !q.gone), all = R.fin && hs.every(q => q.st === 3 || q.lost), f = [R.ft, ...hs.map(q => q.ft)].filter(v => v > 0), late = f.length && t > Math.min(...f) + 40; if (all || late) { if (++this.endT > (late ? 1 : 80)) { this.endT = -1e9; this.close(R); } } else if (this.endT > 0) this.endT = 0; },
  rows(R) { const me = this.list.find(q => q.id === R.id), o = [{ i: R.ci, nm: me.nm, hum: 1, me: 1, id: R.id, ft: R.ft, z: R.P.z, sc: Math.floor(R.score) }].concat(R.rv.filter(q => !q.gone).map(q => ({ i: q.i, nm: q.nm || T(q.d.n), hum: q.hum, id: q.id, ft: q.ft, z: q.z, sc: q.sc || 0 }))); return o.sort((a, b) => (a.ft && b.ft ? a.ft - b.ft : a.ft ? -1 : b.ft ? 1 : b.z - a.z)); },
  // tablita con la gente que corre (pantalla entera)
  board(R) { const L = this.rows(R).map((q, k) => [q, k + 1]).filter(q => q[0].hum); L.forEach(([q, k], i) => { const y = 48 + i * 10; box(W - 50, y - 1, 46, 9, q.me ? 0x6a1890 : 0x0c0428, .7); box(W - 50, y - 1, 2, 9, DRIVERS[q.i].c); text(k + '', W - 45, y, q.ft ? 0x60ff90 : 0xffe040); text(q.nm, W - 8, y, q.me ? 0xffffff : pale(DRIVERS[q.i].c), { a: 'r' }); }); },
};

// ---------- tablero de media pantalla ----------
BASE.Race.hudS = function () {
  const P = this.P, D = this.D, es = LANG === 'es', blink = Scene.t % 30 < 15, zn = Track.zones[this.zi], low = this.mp.clk && this.time <= 10 && this.st === 'run';
  plate(W / 2 - 22, 3, 44, 19, low ? (blink ? 0xff3050 : 0x801830) : 0xff48d0); if (this.mp.clk) chrome(String(Math.ceil(this.time)).padStart(2, '0'), W / 2, 6, 2, low && blink ? 'rojo' : 'oro', { sl: 0 }); else text(mmss(this.el), W / 2, 9, 0xffe040, { a: 'c' });
  const nm = this.mp.list[this.arg.me].nm; const nw = textW(nm) + 12; plate(3, 3, nw, 13, D.c); text(nm, 9, 6, pale(D.c)); text(String(Math.floor(this.score)), nw + 9, 6, 0xffffff, { ol: 1 }); if (this.combo > 1 && this.comboT > 0) text('X' + this.combo, 9, 19, 0x60ff90, { ol: 1 });
  const pos = this.pos(); plate(W - 60, 3, 57, 19, pos === 1 ? 0xffd040 : 0x40d8ff); chrome(pos + (es ? 'º' : ''), W - 14, 6, 2, pos === 1 ? 'oro' : 'cian', { a: 'r', sl: 0 }); text('/' + this.many(), W - 7, 12, 0xffffff, { a: 'r' });
  const y = H - 24; plate(3, y, 86, 21, 0x40d8ff); chrome(String(Math.round(P.v * 3.6)), 55, y + 2, 2, P.boost ? 'mag' : 'cian', { a: 'r', sl: 0 }); text('KM/H', 49, y + 7, 0xffffff); const r = clamp(P.rpm, 0, 1), red = this.man && r > .9 && P.g < D.g; text(String(P.g), 81, y + 7, red && blink ? 0xff3050 : this.man ? 0xffd040 : 0x60ff90, { a: 'c' }); box(6, y + 17, 80, 2, 0x34246a); box(6, y + 17, 80 * r, 2, r > .85 ? 0xff3050 : r > .65 ? 0xffd040 : 0x40f0ff);
  { const z0 = zn.z0, z1 = Track.goalZ || z0 + FZ, pr = clamp((P.z - z0) / (z1 - z0), 0, 1), bw = 60, bx = W - 67; plate(W - 72, H - 21, 69, 18, 0xb070ff); text(T(TX.zone) + ' ' + (zn.row + 1) + '/5', W - 38, H - 18, 0xffa8f0, { a: 'c' }); box(bx, H - 8, bw, 2, 0x34246a); for (const q of this.rv) if (!q.gone) { const t = (q.z - z0) / (z1 - z0); if (t > 0 && t < 1) box(bx + t * bw, H - (q.hum ? 10 : 8), q.hum ? 2 : 1, q.hum ? 6 : 2, q.d.c); } box(bx + pr * bw - 1, H - 10, 2, 6, 0xffffff); }
  Items.hud(this, 92, H - 33, 19);
  if (P.drift && P.dt > 8) { const cx = clamp(W / 2 + (P.x - Cam.x) * CV.k, 90, W - 90), y0 = CV.in ? 60 : CV.py - 80 * CV.k / PXU, k = clamp(P.dt / 62, 0, 1); text('+' + Math.round(P.dp / 100) * 100, cx, y0, k >= 1 && Scene.t % 8 < 4 ? 0xffe040 : 0x60e0ff, { a: 'c', ol: 1 }); box(cx - 20, y0 + 9, 40, 3, 0x0c0428, .85); box(cx - 20, y0 + 9, 40 * k, 3, k >= 1 ? 0xffe040 : 0x40f0ff); }
  if (this.st === 'grid') { const t = this.cd, n = t < 70 ? 0 : t < 130 ? 1 : t < 190 ? 2 : 3; for (let i = 0; i < 3; i++) { box(W / 2 - 26 + i * 19, 24, 14, 12, 0x0c0428, .85); box(W / 2 - 24 + i * 19, 26, 10, 8, i < n ? 0xff2040 : 0x401038); } }
  const since = this.zi && this.st === 'run' ? P.z - zn.z0 : -1, mg = this.msg.find(m => m.big); if (mg) chrome(mg.s + (mg.sub ? ' ' + mg.sub : ''), W / 2, 28, 2, blink ? 'oro' : 'cian'); else if (since > 0 && since < 420) { const s = T(zn.Z.n), w = textW(s) + 16; chapa(G, W / 2 - w / 2, 25, w, 17, VERDE[WORLD]); text(s, W / 2, 30, 0xfff6e0, { a: 'c', sh: 0 }); }
  const F = Track.fork; if (F && !F.done && this.st === 'run') { const d = F.z + 100 - P.z; if (d < 330 && d > -20) { const rr = ROUTE[F.row + 1], l = P.x < 0, q = (k, x, on, c, a, b) => { const s = a + T(ZONES[k].n) + b, w = textW(s) + 10; plate(x - w / 2, 25, w, 13, on ? c : 0x5a4890, on ? .84 : .55); text(s, x, 28, on ? c : 0xa898c8, { a: 'c' }); }; q(rr[F.pos], 92, l, 0x40f0ff, '◄ ', ''); q(rr[F.pos + 1], W - 92, !l, 0xff7ae0, '', ' ►'); } }
  if (this.st === 'over' && this.over > 30) chrome(OVER[LANG][0], W / 2, 36, 2, 'rojo'); if (this.fin) text(es ? 'ESPERANDO A LOS DEMÁS' : 'WAITING FOR THE OTHERS', W / 2, 54, 0xffffff, { a: 'c', ol: 1 });
};

// ---------- un control por persona ----------
const KSET = {
  kl: { left: ['KeyA'], right: ['KeyD'], gas: ['KeyW'], brake: ['KeyS'], hand: ['Space'], up: ['KeyE'], down: ['KeyQ'], cam: ['KeyC'], prev: ['Digit1'], next: ['Digit2'], ok: ['Space'], back: ['Backspace'] },
  kr: { left: ['ArrowLeft'], right: ['ArrowRight'], gas: ['ArrowUp'], brake: ['ArrowDown'], hand: ['ShiftRight', 'Slash', 'ControlRight'], up: ['Period'], down: ['Comma'], cam: ['KeyM'], prev: ['Digit9'], next: ['Digit0'], ok: ['Enter', 'NumpadEnter'], back: ['Delete'] },
};
const padAt = i => (navigator.getGamepads ? navigator.getGamepads()[i] : null);
function mkInp(dv) {
  const K = KSET[dv], pi = K ? -1 : +dv.slice(1); return {
    dv, dev: K ? 'key' : 'pad', now: {}, was: {}, edge: new Set(), tap: null, lastPad: -1, steer: 0, gasV: 0, brkV: 0, handV: 0, rep: {},
    poll() {
      this.was = this.now; const n = this.now = {}, p = K ? null : padAt(pi), bv = p ? padBtns(p) : [], b = bv.map(q => q > .35), ax = p && Math.abs(p.axes[0]) > .16 ? p.axes[0] : 0, ay = p ? p.axes[1] : 0;
      for (const a of ACT) n[a] = K ? (K[a] || []).some(k => In.held.has(k) || In.edge.has(k)) : In.P[a].some(i => b[i]); if (!K) n.back = !!b[9];
      n.ml = n.left || ax < -.55; n.mr = n.right || ax > .55; n.mu = K ? n.gas : b[12] || ay < -.55; n.md = K ? n.brake : b[13] || ay > .55; n.mok = K ? K.ok.some(k => In.edge.has(k)) : b[0] || b[9]; n.mback = K ? K.back.some(k => In.edge.has(k)) : b[1];
      this.steer = ax ? Math.sign(ax) * Math.pow(Math.min(1, (Math.abs(ax) - .16) / .8), 1.25) : (n.right ? 1 : 0) - (n.left ? 1 : 0); this.gasV = b[7] ? bv[7] : n.gas ? 1 : 0; this.brkV = b[6] ? bv[6] : n.brake ? 1 : 0; this.handV = n.hand ? 1 : 0; this.off = !K && !p;
    },
    hit(a) { return !!this.now[a] && !this.was[a]; }, tapIn() { return false; }, m(a) { if (!this.now[a]) { this.rep[a] = 0; return false; } this.rep[a] = (this.rep[a] || 0) + 1; return !this.was[a] || (this.rep[a] > 22 && this.rep[a] % 6 === 0); },
    buzz(a, ms) { if (!OPT.rumble || K) return; try { padAt(pi)?.vibrationActuator?.playEffect('dual-rumble', { duration: ms, strongMagnitude: a, weakMagnitude: a * .7 }); } catch (e) { /* sin vibración */ } },
    title() { return dv === 'kl' ? (LANG === 'es' ? 'TECLADO: W A S D' : 'KEYBOARD: W A S D') : dv === 'kr' ? (LANG === 'es' ? 'TECLADO: FLECHAS' : 'KEYBOARD: ARROWS') : (LANG === 'es' ? 'MANDO ' : 'PAD ') + (pi + 1); },
    names() { const es = LANG === 'es', N = !K && isPS(padAt(pi)?.id || '') ? PADS : PADX, g = es ? ['FRENO DE MANO', 'CÁMARA'] : ['HANDBRAKE', 'CAMERA']; return dv === 'kl' ? `W A S D · ${es ? 'ESPACIO' : 'SPACE'}: ${g[0]} · C: ${g[1]}` : dv === 'kr' ? `${es ? 'FLECHAS' : 'ARROWS'} · ${es ? 'SHIFT DERECHO' : 'RIGHT SHIFT'}: ${g[0]} · M: ${g[1]}` : `${N[In.P.gas[0]]} ${T(ACTN.gas)} · ${N[In.P.hand[0]]} ${g[0]} · ${N[In.P.cam[0]]} ${g[1]}`; },
  };
}

// ---------- pantalla partida ----------
const Split = { full: 1,   // a: { p: [{dv, ci, man}, …], radio }
  enter(a) {
    this.a = a; this.paused = false; this.pi = 0; this.f = 0; this.radT = 260; this.done = 0; this.w = [mkWorld(0), mkWorld(1)]; Fx.dots = []; const S = this, nm = i => (LANG === 'es' ? 'J' : 'P') + (i + 1), st = {}; setWorld(OPT.mw);
    this.mp = Object.assign(Object.create(MPB), {
      list: a.p.map((q, i) => ({ id: i, ci: q.ci, nm: nm(i) })), w: WORLD, dif: setupOf(OPT.mcc ?? 2, OPT.mtraf ?? 2), clk: OPT.mclk ?? true, riv: OPT.mriv ?? true, items: OPT.mit ?? true, seed: Math.floor(rnd(1e9)), t: () => (S.f - 250) / 60, host: R => R.id === 0, get: id => st[id], lost: () => false, put(R, t) { st[R.id] = this.state(R, t); },
      getAI() { const R0 = S.w[0].Race, L = R0.rv.filter(q => q.ai).map(q => ({ z: q.z, xr: q.xr, v: q.v, yaw: q.yaw, rt: q.rt, ps: q.ps, sd: q.sd, ft: q.ft, g: q.g?.k })); L.t = this.t(); return L; },
      pushAI(R, c, dv, dx) { if (R.id === 0) return; const q = S.w[0].Race.rv.find(z => z.ai === c.ai); if (q) { q.v += dv; q.xr += dx; q.hit = 14; } }, dial() { S.wantR = 1; }, close(R) { S.done = 1; Scene.go(Podio, { rows: this.rows(R), dif: this.dif, split: S.a }); }, quit() {},
    }).init();
    this.w.forEach((w, i) => { use(w); const q = a.p[i]; q.inp ||= mkInp(q.dv); Race.enter({ car: q.ci, man: !!q.man, mp: this.mp, me: i, inp: q.inp, cam: q.cam ?? 0, mute: 1 }); }); use(Main); this.rad = 0; this.wantR = 0; this.wake = 0; Radio.largada(a.radio ?? 7);
  },
  leave() { for (let i = 1; i < 3; i++) { Snd.ei = i; Snd.engine(false); } Snd.ei = 0; Radio.muffle(false); use(Main); }, blur() { this.pauseNow(); },
  keys() { return this.w.flatMap(w => w.Race.route.slice(-2)); }, restyle(i) { for (const w of this.w) w.Race.gx = i; Cu.warm(this.w[0].Race.D, Gfx.bank(i)); }, resume() { if (this.rad) { const p = this.rad === 2; this.rad = 0; this.radT = 220; Radio.menu(0); if (p) Radio.pause(true); else { this.paused = false; this.wake = 42; } return; } Radio.pause(true); },
  dial() { this.rad = this.paused ? 2 : 1; this.paused = true; this.wantR = 0; for (let i = 1; i < 3; i++) { Snd.ei = i; Snd.engine(false); } Snd.ei = 0; Radio.menu(1); Scene.push(Tune, { vivo: 1 }); },
  pauseNow() { if (this.paused || this.done) return; this.paused = true; this.i = 0; In.lock(); Radio.pause(true); for (let i = 1; i < 3; i++) { Snd.ei = i; Snd.engine(false); } Snd.ei = 0; },
  rows() { const es = LANG === 'es'; return [T(TX.cont), 'RADIO: ' + RADIO[Math.max(0, Radio.i)].n, T(TX.opt), T(TX.full) + ': ' + Full.lab(), T(TX.again), es ? 'CAMBIAR CONDUCTORES' : 'CHANGE DRIVERS', T(TX.quit)]; },
  update() {
    const P = this.a.p; for (const q of P) q.inp.poll(); if (this.radT > 0) this.radT--;
    if (this.paused) { for (const q of P) if (q.inp.dev === 'pad') for (const a of ['mu', 'md', 'mok', 'mback']) if (q.inp.hit(a)) In.now[a] = true; const go = menu(this, this.rows(), 80, 14, 208); if (esc() || In.edge.has('KeyP')) { this.paused = false; Radio.pause(false); return; } if (!go) return; Snd.play('ok'); if (this.i === 0) { this.paused = false; Radio.pause(false); } else if (this.i === 1) this.dial(); else if (this.i === 2) { Radio.pause(false); Scene.push(Options); } else if (this.i === 3) Full.toggle(); else if (this.i === 4) Scene.go(Split, Object.assign({}, this.a, { radio: Radio.i })); else if (this.i === 5) Scene.go(Join, { p: P }); else { Radio.stop(); home('multi'); } return; }
    if (In.edge.has('Escape') || In.edge.has('KeyP') || P.some(q => q.inp.dev === 'pad' && (q.inp.hit('back') || q.inp.off))) { this.i = 0; this.pauseNow(); return; }
    if (!Ground.ok[WORLD]) return; if (this.wake > 0) { this.wake--; return; } this.f++; for (const w of this.w) { use(w); Race.update(); if (Race.radT > 218 && Race.st !== 'grid') this.radT = 200; Race.radT = 0; P[Race.arg.me].cam = Race.cam; } use(Main); if (this.wantR) this.dial();
  },
  draw() {
    for (const w of this.w) { use(w); G.globalAlpha = 1; G.globalCompositeOperation = 'source-over'; Race.draw(); } use(Main); this.w.forEach((w, i) => G.drawImage(w.c, 0, i * (BH >> 1))); const mh = BH >> 1; box(0, mh - 1, W, 2, 0x0a0218); box(0, mh - 1, W, 1, 0xff48d0, .8);
    if (this.radT > 0 && Radio.i >= 0) { const s = Radio.xmas ? '♪ JINGLE BELLS' : `A${String(Radio.i + 1).padStart(2, '0')} ♪ ${RADIO[Radio.i].n}`, w = textW(s) + 14, a = Math.min(1, this.radT / 20); plate(W / 2 - w / 2, mh - 7, w, 14, 0xff48d0, .85 * a); G.globalAlpha = a; text(s, W / 2, mh - 3, 0xffffff, { a: 'c' }); G.globalAlpha = 1; }
    if (this.paused && !Scene.under()) { box(0, 0, W, H, 0x0a0220, .62); panel(W / 2 - 114, 54, 228, 126); chrome(T(TX.pause), W / 2, 61, 2, 'mag'); drawMenu(this, this.rows(), 80, 14, 208); }
  },
};
// quién juega con qué: cada uno aprieta su botón y elige
const Join = {
  back() { Scene.go(Multi); }, bk: 1,   // bk: solo Escape (Borrar es del jugador 1)
  enter(a = {}) { this.D = {}; this.s = [null, null]; this.go = 0; if (a.p) a.p.forEach((q, i) => { this.s[i] = { inp: this.dev(q.dv), dv: q.dv, ci: q.ci, man: q.man, ok: 0, r: 0 }; }); Radio.fondo(); },
  dev(k) { return this.D[k] ||= mkInp(k); }, free(ci, k, d = 1) { const o = this.s[1 - k]; while (o && o.ci === ci) ci = (ci + d + 8) % 8; return ci; },
  update() {
    for (const p of navigator.getGamepads ? navigator.getGamepads() : []) if (p && p.connected && p.buttons.length > 8) this.dev('p' + p.index); this.dev('kl'); this.dev('kr'); for (const k in this.D) this.D[k].poll(); if (Scene.t < 4) return; for (const k in this.D) { const I = this.D[k]; if (I.dev === 'pad' && I.hit('mback') && !this.s.some(q => q && q.dv === k)) { Snd.play('back'); this.back(); return; } }
    for (const k in this.D) { const I = this.D[k]; if (!I.hit('mok') || this.s.some(q => q && q.dv === k)) continue; const i = this.s.indexOf(null); if (i < 0) continue; this.s[i] = { inp: I, dv: k, ci: this.free(i ? 0 : Store.get('car', 2), i), man: 0, ok: 0, r: 0, t: Scene.t }; Snd.play('free'); }
    this.s.forEach((q, i) => { if (!q || q.t === Scene.t) return; const I = q.inp; q.r += .16; if (I.off) { this.s[i] = null; return; } if (q.ok) { if (I.hit('mback')) { q.ok = 0; Snd.play('back'); } return; } const d = I.m('ml') ? -1 : I.m('mr') ? 1 : 0; if (d) { q.ci = this.free((q.ci + d + 8) % 8, i, d); q.r = 13; Snd.play('sel'); } if (I.m('mu') || I.m('md')) { q.man ^= 1; Snd.play('shift'); } if (I.hit('mok')) { q.ok = 1; Snd.play('ok'); } else if (I.hit('mback')) { this.s[i] = null; Snd.play('back'); } });
    if (this.s.every(q => q && q.ok)) { if (++this.go > 30) Scene.go(SetupM, { p: this.s.map(q => ({ dv: q.dv, inp: q.inp, ci: q.ci, man: q.man })) }); } else this.go = 0;
  },
  draw() {
    const es = LANG === 'es'; sunset(.5, 1.4); chrome(es ? 'PANTALLA PARTIDA' : 'SPLIT SCREEN', W / 2, 9, 2, 'mag'); this.s.forEach((q, i) => {
      const x = 8 + i * 202, cx = x + 99; panel(x, 28, 198, 168); chrome((es ? 'JUGADOR ' : 'PLAYER ') + (i + 1), cx, 38, 2, i ? 'cian' : 'oro'); if (!q) { const on = Scene.t % 50 < 34; text(es ? 'APRETÁ PARA ENTRAR' : 'PRESS TO JOIN', cx, 72, on ? 0xffffff : 0x9080c0, { a: 'c' }); [es ? 'ESPACIO  (W A S D)' : 'SPACE  (W A S D)', es ? 'ENTER  (FLECHAS)' : 'ENTER  (ARROWS)', (es ? 'MANDO: ' : 'PAD: ') + 'A / ✕'].forEach((s, k) => text(s, cx, 98 + k * 16, 0x90f0ff, { a: 'c' })); return; }
      const D = DRIVERS[q.ci]; text(q.inp.title(), cx, 57, 0x90f0ff, { a: 'c' }); G.fillStyle = css(D.c); G.globalAlpha = .22 + .2 * Radio.pulse(); G.beginPath(); G.ellipse(cx, 142, 78, 12, 0, 0, 7); G.fill(); G.globalAlpha = 1; shadow(cx, 144, 92, 999); frame('car_' + D.id, 'r' + (Math.floor(q.r) % 20), cx, 144, .86); chrome(T(D.n), cx, 153, 2, 'cian'); if (!q.ok) { text('◄', x + 12, 156, 0xffe040); text('►', x + 180, 156, 0xffe040); }
      text(T(TX.box) + ': ' + T(q.man ? TX.man : TX.auto) + (q.ok ? '' : ' ↑↓'), cx, 173, 0xd8b0ff, { a: 'c' }); if (q.ok) { plate(cx - 40, 182, 80, 12, 0x60ff90, .9); text(es ? '¡LISTO!' : 'READY!', cx, 185, 0x60ff90, { a: 'c' }); } else text(es ? 'OTRA VEZ PARA CONFIRMAR' : 'PRESS AGAIN TO CONFIRM', cx, 183, Scene.t % 40 < 26 ? 0xffffff : 0x9080c0, { a: 'c' });
    }); text(es ? 'UN TECLADO ALCANZA PARA LOS DOS · TAMBIÉN MANDOS' : 'ONE KEYBOARD IS ENOUGH FOR BOTH · PADS TOO', W / 2, 206, 0xffe0ff, { a: 'c' });
  },
};
// opciones de la carrera de a varios (también las usa la sala online)
const mpRows = () => { const es = LANG === 'es', yn = es ? ['SÍ', 'NO'] : ['YES', 'NO']; return [
  { l: TX.world, o: ROUTES.map((_, i) => String(i + 1)), v: OPT.mw | 0, s: v => { OPT.mw = v; }, d: [{ es: 'EL MUNDO DE PROPHECY.', en: 'THE PROPHECY WORLD.' }, { es: 'LA VUELTA AL MUNDO.', en: 'AROUND THE WORLD.' }, { es: 'LA RUEDA DE LA VIDA.', en: 'THE WHEEL OF LIFE.' }, { es: 'LA GIRA SOLAR.', en: 'THE SOLAR TOUR.' }][OPT.mw | 0] },
  { l: TX.cc, o: CCS.slice(0, ccMax()).map(c => c.n), v: Math.min(OPT.mcc ?? 2, ccMax() - 1), s: v => { OPT.mcc = v; }, d: { es: 'LA VELOCIDAD DE TODOS.', en: "EVERYONE'S SPEED." } },
  { l: TX.traf, o: TRF.map((t, i) => (i ? T(t.n) : es ? 'NADA' : 'NONE')), v: OPT.mtraf ?? 2, s: v => { OPT.mtraf = v; }, d: { es: 'LOS DOS VEN LOS MISMOS\nAUTOS.', en: 'BOTH SEE THE SAME CARS.' } },
  { l: { es: 'RIVALES', en: 'RIVALS' }, o: yn, v: OPT.mriv ?? true ? 0 : 1, s: v => { OPT.mriv = !v; }, d: { es: 'EL RESTO DE LA BANDA\nCORRE TAMBIÉN.', en: 'THE REST OF THE GANG\nRACES TOO.' } },
  { l: TX.items, o: yn, v: OPT.mit ?? true ? 0 : 1, s: v => { OPT.mit = !v; if (!v) Gfx.prep(OPT.mw | 0); }, d: { es: 'TURBO, CINTA DERRETIDA, VOLANTE\nAL REVÉS Y FICHAS DE BITS.', en: 'TURBO, MELTED TAPE, BACKWARDS\nWHEEL AND BIT CHIPS.' } },
  { l: { es: 'RELOJ', en: 'CLOCK' }, o: yn, v: OPT.mclk ?? true ? 0 : 1, s: v => { OPT.mclk = !v; }, d: { es: 'SÍ: CADA UNO CON SU TIEMPO,\nCOMO EN EL ARCADE.\nNO: LLEGAN TODOS.', en: 'YES: EACH WITH THEIR OWN\nTIME, ARCADE STYLE.\nNO: EVERYONE FINISHES.' } }]; };
const SetupM = {
  enter(a) { this.a = a; this.i = 0; if (OPT.mit ?? true) Gfx.prep(OPT.mw | 0); }, back() { Scene.go(Join, { p: this.a.p }); }, update() {
    const R = mpRows(), n = R.length + 1; if (In.m('mu')) { this.i = (this.i + n - 1) % n; Snd.play('sel'); } if (In.m('md')) { this.i = (this.i + 1) % n; Snd.play('sel'); } const r = R[this.i], set = (q, v) => { q.s(v); saveOpt(); Snd.play('sel'); }; if (r) { if (In.m('ml')) set(r, (r.v + r.o.length - 1) % r.o.length); if (In.m('mr')) set(r, (r.v + 1) % r.o.length); }
    R.forEach((q, i) => Setup.cells(q).forEach(([x, w], j) => { if (In.tapIn(x, rowY(i) - 4, w, 19)) { this.i = i; set(q, j); In.tap = null; } })); if (ok() || In.tapIn(W / 2 + 30, 190, 176, 32)) { if (this.i < R.length && !In.tap) { this.i = R.length; Snd.play('sel'); return; } Snd.play('ok'); Scene.go(Tune, { split: { p: this.a.p } }); }
  },
  draw() {
    const es = LANG === 'es', R = mpRows(); sunset(.5, 1.6); chrome(es ? 'CARRERA DE A DOS' : 'RACE FOR TWO', W / 2 + 14, 9, 2, 'mag'); panel(18, 27, W - 36, 122); drawRows(R, this.i); this.a.p.forEach((q, i) => { const D = DRIVERS[q.ci], x = 52 + i * 78; shadow(x, 200, 58, 999); frame('car_' + D.id, 'r' + (Math.floor(Scene.t / 9 + i * 10) % 20), x, 200, .62); text((es ? 'J' : 'P') + (i + 1), x, 207, pale(D.c), { a: 'c' }); });
    const r = R[this.i]; T2(r ? T(r.d) : es ? 'TODO LISTO.\nFALTA LA MÚSICA.' : 'ALL SET.\nNOW THE MUSIC.', 186, 155, 0xffffff); const go = !r, bx = W / 2 + 38; if (go) barra(bx - 4, 195, 158, 19); else plate(bx, 196, 150, 18, 0xff48d0, .8); text(es ? 'ELEGIR RADIO ►' : 'PICK A STATION ►', bx + 75, 201, go ? 0xffffff : 0xd8c0ff, { a: 'c' });
  },
};
function drawRows(R, sel) { R.forEach((r, i) => { const y = rowY(i), on = i === sel; if (on) box(24, y - 5, W - 48, 19, 0x6a1890, .55); text(T(r.l), 32, y + 1, on ? 0xffffff : 0xffa8f0); Setup.cells(r).forEach(([x, w], j) => { const s = j === r.v; box(x, y - 4, w, 17, s ? (r.l === TX.cc && j === 3 ? 0xd02040 : 0xc020a0) : 0x160838, s ? .95 : .8); if (s && on) { G.strokeStyle = Scene.t % 20 < 12 ? '#ffffff' : '#ffb0f0'; G.strokeRect(x + .5, y - 3.5, w - 1, 16); } text(r.o[j], x + 6, y + 1, s ? 0xffffff : 0xb8a0e8); }); }); }

const Multi = {
  enter() { this.i = this.i || 0; Radio.fondo(); }, items() { const es = LANG === 'es'; return [es ? 'PANTALLA PARTIDA' : 'SPLIT SCREEN', 'ONLINE', T(TX.back)]; },
  back() { home('multi'); }, update() { if (menu(this, this.items(), 104, 20, 210)) { Snd.play(this.i === 2 ? 'back' : 'ok'); this.i === 2 ? home('multi') : this.i === 1 && OPT.help && !Listo.net ? Scene.go(Listo, { to: Online, net: 1, back: [Multi] }) : Scene.go([Join, Online][this.i]); } },
  draw() { const es = LANG === 'es'; sunset(.15); logo(W / 2, 10, 216); chrome(T(TX.multi), W / 2, 72, 2, 'oro'); panel(W / 2 - 122, 90, 244, 74); drawMenu(this, this.items(), 104, 20, 210); T([{ es: 'DOS EN LA MISMA PANTALLA, CON UN TECLADO O CON MANDOS', en: 'TWO ON ONE SCREEN, WITH ONE KEYBOARD OR WITH PADS' }, { es: 'HASTA OCHO, CADA UNO EN SU PANTALLA', en: 'UP TO EIGHT, EACH ON THEIR OWN SCREEN' }, { es: '', en: '' }][this.i]).split('\n').forEach((s, i) => text(s, W / 2, 178 + i * 11, 0xffffff, { a: 'c', ol: 1 })); },
};

// ---------- podio ----------
const Podio = {
  enter(a) { this.a = a; this.i = 0; Snd.play('goal'); if (!Radio.want) Radio.play(Radio.i >= 0 ? Radio.i : 7); a.net?.over(); }, items() { const es = LANG === 'es'; return this.a.net ? [es ? 'VOLVER A LA SALA' : 'BACK TO THE ROOM', es ? 'SALIR' : 'LEAVE'] : [es ? 'REVANCHA' : 'REMATCH', es ? 'CAMBIAR CONDUCTORES' : 'CHANGE DRIVERS', T(TX.quit)]; },
  update() { if (Scene.t < 50) return; const L = this.items(); if (In.tap) In.tap[0] -= 103; if (!menu(this, L, 214 - L.length * 14, 14, 150)) return; Snd.play('ok'); if (this.a.net) { if (this.i === 0) Scene.go(Sala, { back: 1 }); else { Net.leave(); Scene.go(Online); } } else if (this.i === 0) Scene.go(Split, Object.assign({}, this.a.split, { radio: Radio.i })); else if (this.i === 1) Scene.go(Join, { p: this.a.split.p }); else Scene.go(Title); },
  draw() {
    const es = LANG === 'es', R = this.a.rows, t = Scene.t, w = R[0], tie = w.me && this.a.net; sunset(.4, 1.5); const ttl = w.hum ? (tie ? (es ? '¡GANASTE!' : 'YOU WIN!') : (es ? 'GANÓ ' : 'WINNER: ') + w.nm) : (es ? 'GANÓ ' : 'WINNER: ') + w.nm; chrome(ttl, W / 2, 10, 3, 'oro');
    [[1, 62, 30], [0, 118, 44], [2, 174, 20]].forEach(([k, x, h]) => { const q = R[k]; if (!q) return; const D = DRIVERS[q.i], up = clamp((t - (2 - k) * 14) / 24, 0, 1), y = 176 - h * up; box(x - 27, y, 54, 200 - y, 0x1c0a48); box(x - 27, y, 54, 2, [0xffd040, 0xd0d8f0, 0xe09050][k]); chrome(String(k + 1), x, y + 9, 2, ['oro', 'cian', 'rojo'][k], { sl: 0 }); const j = Math.abs(Math.sin((Radio.beat() + k * .3) * Math.PI)) * (6 - k * 2); shadow(x, y + 1, 30, 999); frame('x_' + D.id, dance(D.id, k), x, y - j, 1.05); text(q.nm, x, y - 76 - (k ? 0 : 4), q.hum ? 0xffffff : pale(D.c), { a: 'c', ol: 1 }); });
    const n = this.items().length, ph = 14 + R.length * 13; panel(212, 34, 198, ph); R.forEach((q, i) => { const y = 42 + i * 13, D = DRIVERS[q.i]; if (q.hum) box(217, y - 3, 188, 12, 0x6a1890, .7); text((i + 1) + (es ? 'º' : ''), 222, y, i ? 0xffa8f0 : 0xffe040); text(q.nm, 244, y, pale(D.c)); if (q.hum) text(String(q.sc), 346, y, 0x90f0ff, { a: 'r' }); const s = Math.round(q.ft * 10); text(q.ft ? Math.floor(s / 600) + ':' + ((s % 600) / 10).toFixed(1).padStart(4, '0') : !q.hum ? '-' : es ? 'AFUERA' : 'OUT', 401, y, q.ft ? 0xffffff : 0x9080b0, { a: 'r' }); });
    if (t > 50) { G.save(); G.translate(103, 0); drawMenu(this, this.items(), 214 - n * 14, 14, 150); G.restore(); }
  },
};
