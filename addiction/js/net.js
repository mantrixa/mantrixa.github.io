// ADDICTION · online: salas de hasta 8 personas sobre la sala compartida de la página
'use strict';
// lo que llega de los demás se revisa siempre antes de usarlo
const cleanN = v => String(v ?? '').toUpperCase().replace(/[^A-ZÑ0-9.♥♪]/g, '').slice(0, 3) || '???', num = (v, a, b, d = a) => (typeof v === 'number' && isFinite(v) ? clamp(v, a, b) : d), int = (v, a, b, d = a) => Math.round(num(v, a, b, d));
const Net = {
  st: 0, api: null, room: null, code: '', j: 0, c: 0, r: 0, man: 0, g: null, done: 0, msg: '', busy: 0, sent: {}, ads: '', cfg: { w: 0, cc: 2, tf: 2, rv: 1, ck: 1 },
  open() {
    if (this.st === 1 || this.st === 2) return; this.st = 1; const no = () => { if (this.st !== 2) this.st = 3; }; if (!window.claude || typeof window.claude.use !== 'function') return no(); const tm = setTimeout(no, 30000);
    Promise.resolve(window.claude.use('room')).then(r => { clearTimeout(tm); if (!r) return no(); this.api = r; this.st = 2; this.ads = ''; r.onPeers(() => {}, () => { if (this.room) this.msg = 'x'; this.api = this.room = null; this.st = 3; }); }).catch(no);
  },
  rooms() { const o = [], seen = new Set(); if (this.api) for (const p of this.api.peers()) { const s = p.presence && p.presence.sala; if (p.sameTab || p.kind !== 'viewer' || !s || typeof s !== 'object') continue; const c = String(s.c || ''); if (!/^[a-z0-9]{4,8}$/.test(c) || seen.has(c)) continue; seen.add(c); o.push({ c, n: cleanN(s.n), k: int(s.k, 1, 8), b: !!s.b, w: int(s.w, 0, NW - 1, 0), cc: int(s.cc, 0, 3, 2) }); } return o.slice(0, 5); },
  // cada sala es un código que se comparte con todos los que tienen el juego abierto; cada uno escucha solo a los de su código
  mkRoom(code) {
    const api = this.api; let on = true, src = null, out = []; return { peers() { const L = api.peers(); if (L !== src) { src = L; out = L.filter(p => p.sameTab || (p.presence && p.presence.rm === code)); } return out; }, presence: p => (on ? api.presence(p) : Promise.resolve()), connected: () => on && api.connected(), leave() { on = false; return api.presence({ rm: null, u: null, cfg: null, go: null, ld: null, s: null, a: null, k: null, ki: null, b: null }); } };
  },
  async enter(code, own) {
    if (!this.api) return false; this.msg = ''; Object.assign(this, { room: this.mkRoom(code), code, t: performance.now(), j: own ? 1 : 0, r: 0, g: null, done: 0, sent: {}, lb: null, c: Store.get('car', 2) }); if (own) this.cfg = { w: OPT.mw | 0, cc: Math.min(OPT.mcc ?? 2, ccMax() - 1), tf: OPT.mtraf ?? 2, rv: OPT.mriv ?? true ? 1 : 0, ck: OPT.mclk ?? true ? 1 : 0 }; this.room.presence({ rm: code }).catch(() => {}); return true;
  },
  leave() { const r = this.room; this.room = null; this.g = null; this.ad(null); if (r) r.leave().catch(() => {}); },
  push(o) { if (!this.room) return; const p = {}; let n = 0; for (const k in o) { const s = JSON.stringify(o[k]); if (this.sent[k] !== s) { this.sent[k] = s; p[k] = o[k]; n++; } } if (n) this.room.presence(p).catch(() => {}); },
  ad(o) { const s = JSON.stringify(o); if (s === this.ads || !this.api) return; this.ads = s; this.api.presence({ sala: o }).catch(() => {}); },
  // latido: una pestaña dormida deja de latir y no traba la sala
  hb() { if (!this.room) return; const now = performance.now(); if (now - (this.hbT || 0) < 2500) return; this.hbT = now; this.room.presence({ b: this.hbN = ((this.hbN || 0) + 1) % 1000 }).catch(() => {}); },
  awake(p) { const L = this.lb ||= new Map(), now = performance.now(), b = p.presence.b, o = L.get(p.peer); if (!o || o.b !== b) { L.set(p.peer, { b, at: now }); return true; } return now - o.at < 11000; },
  me() { return this.room?.peers().find(p => p.sameTab)?.peer; },
  roster() { return !this.room ? [] : this.room.peers().filter(p => p.kind === 'viewer' && p.presence && p.presence.u && typeof p.presence.u === 'object' && p.presence.u.j >= 1 && (p.sameTab || this.awake(p))).map(p => { const u = p.presence.u; return { id: p.peer, me: p.sameTab, n: cleanN(u.n), c: int(u.c, 0, 7), r: !!u.r, j: int(u.j, 1, 9999), p: p.presence }; }).sort((a, b) => a.j - b.j || (a.id < b.id ? -1 : 1)); },
  readCfg(o) { if (o && typeof o === 'object') this.cfg = { w: int(o.w, 0, NW - 1, 0), cc: int(o.cc, 0, 3, 2), tf: int(o.tf, 0, 4, 2), rv: o.rv ? 1 : 0, ck: o.ck ? 1 : 0 }; },
  readGo(g) { if (!g || typeof g !== 'object' || !Array.isArray(g.l) || g.l.length < 1 || g.l.length > 8 || typeof g.id !== 'number') return null; const used = new Set(), l = []; for (const q of g.l) { if (!Array.isArray(q)) return null; const ci = int(q[1], 0, 7); if (used.has(ci)) return null; used.add(ci); l.push({ id: String(q[0]), ci, nm: cleanN(q[2]) }); } return { id: g.id, l, w: int(g.w, 0, NW - 1, 0), cc: int(g.cc, 0, 3, 2), tf: int(g.tf, 0, 4, 2), rv: !!g.rv, ck: !!g.ck, s: int(g.s, 0, 2e9) }; },
  // ---- carrera
  begin(g) {
    const my = this.me(), me = g.l.findIndex(q => q.id === my); if (me < 0) return false; Object.assign(this, { g, my, done: g.id, T0: null, smp: [], lastK: null, t1: performance.now(), pm: new Map(), seen: new Map(), cs: new Map(), ca: null, fr: 0, r: 0, hid: g.l[0].id, fresh: null, lc: performance.now() }); for (const q of g.l) this.seen.set(q.id, performance.now());
    setWorld(g.w); this.push({ s: null, a: null, k: null, ki: null, ld: Ground.ok[WORLD] ? g.id : null }); const N = this, mp = Object.assign(Object.create(MPB), {
      net: true, list: g.l, w: g.w, dif: setupOf(g.cc, g.tf), clk: g.ck, riv: g.rv, seed: g.s, t: () => (N.T0 === null ? -99 : (performance.now() - N.T0) / 1000), host: () => N.first() === my, get: id => N.stateOf(id), lost: id => !N.alive(id), tick: () => N.clock(), put: (R, t) => N.put(R, mp, t), getAI: () => N.ais(),
      close(R) { Scene.go(Podio, { rows: this.rows(R), dif: this.dif, net: N }); }, quit() { N.leave(); Scene.go(Online); } }).init();
    Scene.go(Race, { car: g.l[me].ci, man: !!this.man, mp, me, radio: Radio.i >= 0 ? Radio.i : undefined }); return true;
  },
  // sigue en carrera: está conectado y su auto manda novedades
  alive(id) { const now = performance.now(); return now - (this.seen.get(id) || 0) < 3500 && (!this.fresh || now - (this.fresh.get(id) || 0) < 6000); },
  // quién lleva el reloj y los rivales; si se cae, sigue otro
  first() { const ok = id => id === this.my || this.alive(id); if (this.hid && ok(this.hid)) return this.hid; const l = this.g.l, h = l.find(q => q.id !== this.my && this.alive(q.id) && this.pm.get(q.id)?.ki === this.g.id) || l.find(q => ok(q.id)); return (this.hid = h.id); },
  clock() {
    const now = performance.now(); if (now - this.lc > 4000) { for (const q of this.g.l) { this.seen.set(q.id, now); this.fresh?.set(q.id, now); } if (this.hid === this.my) this.hid = null; } this.lc = now; if (!this.fresh && this.T0 !== null) this.fresh = new Map(this.g.l.map(q => [q.id, now])); if (this.room) { this.pm = new Map(this.room.peers().map(p => [p.peer, p.presence || {}])); for (const k of this.pm.keys()) this.seen.set(k, now); } const h = this.first(); if (h === this.my) return; const p = this.pm.get(h); if (!p || p.ki !== this.g.id || typeof p.k !== 'number' || !isFinite(p.k)) return;
    if (p.k !== this.lastK) { this.lastK = p.k; this.smp.push(now - p.k * 1000 - 45); if (this.smp.length > 45) this.smp.shift(); } const T = Math.min(...this.smp); if (this.T0 === null || Math.abs(T - this.T0) > 400) this.T0 = T; else this.T0 += (T - this.T0) * .04;
  },
  put(R, mp, t) {
    const g = this.g, host = this.first() === this.my; if (this.T0 === null) { if (Ground.ok[WORLD]) this.push({ ld: g.id }); if (host && (g.l.every(q => q.id === this.my || !this.pm.has(q.id) || this.pm.get(q.id).ld === g.id) && performance.now() - this.t1 > 900 || performance.now() - this.t1 > 12000)) this.T0 = performance.now() + 4250; return; } if (++this.fr % 4 || !this.room) return;
    const s = mp.state(R, t), o = { s: [g.id, r2(s.t), r2(s.z), r2(s.x), r1(s.v), Math.round(s.yaw), s.rt, s.ps, s.sd, s.st, s.cr, s.sp, s.bo, r2(s.ft), s.sc, s.g, s.b] }; if (host) { o.k = r2(t); o.ki = g.id; o.a = [g.id, r2(t), ...R.rv.filter(q => q.ai).map(q => [r2(q.z), r2(q.xr), r1(q.v), Math.round(q.yaw), q.rt, q.ps, q.sd, r2(q.ft), q.g ? q.g.k : ''])]; } this.room.presence(o).catch(() => {}); this.sent.s = this.sent.a = this.sent.k = this.sent.ki = '?';
    const me = this.roster(); if (me[0]?.me) this.ad({ c: this.code, n: Store.get('ini', 'AAA'), k: me.length, b: 1, w: g.w, cc: g.cc });
  },
  stateOf(id) {
    const s = this.pm.get(id)?.s, c = this.cs.get(id); if (!Array.isArray(s) || s[0] !== this.g.id || (c && c.src === s)) return c && c.o; const rt = int(s[6], 0, 4), o = { t: num(s[1], -10, 36000), z: num(s[2], 0, 2e4), x: num(s[3], -200, 200), v: num(s[4], 0, 160), yaw: num(s[5], -90, 90), rt, ps: int(s[7], 0, rt), sd: s[8] > 0 ? 1 : s[8] < 0 ? -1 : 0, st: int(s[9], 0, 3), cr: int(s[10], 0, 400), sp: int(s[11], 0, 60), bo: s[12] ? 1 : 0, ft: num(s[13], 0, 36000), sc: int(s[14], 0, 1e9), g: ['l', 'b', 'f', 's', 'c'].includes(s[15]) ? s[15] : '', b: Array.isArray(s[16]) ? [String(s[16][0]), int(s[16][1], 0, 1e6), num(s[16][2], 0, 10), num(s[16][3], -.4, .4, 0)] : null };
    this.cs.set(id, { src: s, o }); this.fresh?.set(id, performance.now()); return o;
  },
  ais() { const a = this.pm.get(this.first())?.a; if (!Array.isArray(a) || a[0] !== this.g.id) return null; if (this.ca && this.ca.src === a) return this.ca.o; const o = a.slice(2, 10).map(q => { q = Array.isArray(q) ? q : []; const rt = int(q[4], 0, 4); return { z: num(q[0], 0, 2e4), xr: num(q[1], -8, 8, 0), v: num(q[2], 0, 160), yaw: num(q[3], -90, 90, 0), rt, ps: int(q[5], 0, rt), sd: q[6] > 0 ? 1 : q[6] < 0 ? -1 : 0, ft: num(q[7], 0, 36000), g: ['l', 'b', 'f', 's'].includes(q[8]) ? q[8] : '' }; }); o.t = num(a[1], -10, 36000); this.ca = { src: a, o }; return o; },
  over() { this.push({ s: null, a: null, k: null, ki: null, ld: null, go: null }); this.r = 0; },
};

const Online = {
  back() { Scene.go(Multi); }, still() { return Net.busy; },
  enter() { Gfx.prep(OPT.mw | 0); this.i = 0; Net.open(); if (Radio.i < 0 || !Radio.want) Radio.play(7); }, items() { const es = LANG === 'es', nm = (es ? 'TU NOMBRE: ' : 'YOUR NAME: ') + Store.get('ini', 'AAA'); this.L = Net.st === 2 ? Net.rooms() : []; return Net.st === 2 ? [...this.L.map(q => `${es ? 'SALA DE' : 'ROOM OF'} ${q.n} · ${q.k}/8 · ${T(WNAME[q.w].n)} · ${q.b ? (es ? 'CORRIENDO' : 'RACING') : CCS[q.cc].n}`), es ? 'CREAR SALA' : 'CREATE ROOM', nm, T(TX.back)] : [T(TX.back)]; },
  update() {
    const L = this.items(); this.i = Math.min(this.i, L.length - 1); if (Net.busy) return; const n = L.length, y = this.y(n); if (!menu(this, L, y, 16, 250)) return; const k = this.i - this.L.length; if (Net.st !== 2 || k === 2) { Snd.play('back'); Scene.go(Multi); return; } Snd.play('ok');
    if (k === 1) Scene.go(Nick); else { const own = k === 0, code = own ? Array.from({ length: 5 }, () => 'abcdefghjkmnpqrstuvwxyz23456789'[Math.floor(rnd(31))]).join('') : this.L[this.i].c; Net.enter(code, own).then(v => { if (v) Scene.go(Sala); }); }
  }, y(n) { return Math.max(56, 118 - n * 8); },
  draw() {
    const es = LANG === 'es', L = this.items(), y = this.y(L.length); sunset(.5, 1.4); chrome('ONLINE', W / 2, 12, 3, 'mag'); const s = Net.st;
    if (s !== 2) { panel(38, 48, W - 76, 74); const M = s === 1 ? [es ? 'CONECTANDO' + '.'.repeat(1 + (Scene.t >> 4) % 3) : 'CONNECTING' + '.'.repeat(1 + (Scene.t >> 4) % 3)] : !window.claude ? (es ? ['EN ESTA VERSIÓN TODAVÍA NO HAY ONLINE.', 'PARA CORRER CON ALGUIEN, ELEGÍ', 'PANTALLA PARTIDA: DOS EN EL MISMO EQUIPO.'] : ['NO ONLINE IN THIS VERSION YET.', 'TO RACE WITH A FRIEND, PICK', 'SPLIT SCREEN: TWO ON ONE DEVICE.']) : es ? ['ACÁ NO HAY CONEXIÓN CON OTROS.', 'PARA JUGAR ONLINE, CADA UNO ABRE EL JUEGO', 'EN CLAUDE.AI CON SU SESIÓN INICIADA', 'Y CON ACCESO COMPARTIDO.'] : ['NO CONNECTION TO OTHERS HERE.', 'TO PLAY ONLINE, EVERYONE OPENS THE GAME', 'ON CLAUDE.AI, SIGNED IN', 'AND WITH SHARED ACCESS.']; M.forEach((q, i) => text(q, W / 2, (s === 1 ? 82 : 61) + i * 14, i ? 0xd8c0ff : 0xffffff, { a: 'c' })); drawMenu(this, L, y + 32, 16, 250); return; }
    panel(W / 2 - 140, y - 13, 280, L.length * 16 + 18); drawMenu(this, L, y, 16, 250); text(Net.busy ? (es ? 'ENTRANDO...' : 'JOINING...') : Net.msg ? (es ? 'SE CORTÓ LA CONEXIÓN CON LA SALA. PROBÁ DE NUEVO.' : 'LOST THE ROOM. TRY AGAIN.') : this.L.length ? (es ? 'ELEGÍ UNA SALA O ARMÁ LA TUYA' : 'PICK A ROOM OR MAKE YOUR OWN') : es ? 'NO HAY SALAS ABIERTAS: ARMÁ UNA Y AVISALES' : 'NO OPEN ROOMS: MAKE ONE AND TELL THEM', W / 2, 200, 0xffe0ff, { a: 'c', ol: 1 });
  },
};
const Nick = {   // tres letras, como en los récords
  back() { Scene.go(Online); },
  enter() { this.n = Store.get('ini', 'AAA').padEnd(3, 'A').slice(0, 3).split(''); this.k = 0; In.typed = ''; }, end() { Store.set('ini', this.n.join('')); Snd.play('ok'); Scene.go(Online); },
  update() { const mv = d => { this.n[this.k] = AB[(AB.indexOf(this.n[this.k]) + d + AB.length) % AB.length]; Snd.play('sel'); }; if (In.typed) { for (const c of In.typed) { this.n[this.k] = c; this.k = Math.min(2, this.k + 1); } In.typed = ''; Snd.play('sel'); return; } const k = In.dev === 'key' ? { u: In.edge.has('ArrowUp'), d: In.edge.has('ArrowDown'), l: In.edge.has('ArrowLeft'), r: In.edge.has('ArrowRight') } : { u: In.m('mu'), d: In.m('md'), l: In.m('ml'), r: In.m('mr') }; if (k.u) mv(1); if (k.d) mv(-1); if (k.l) this.k = Math.max(0, this.k - 1); if (k.r) this.k = Math.min(2, this.k + 1); for (let i = 0; i < 3; i++) { if (In.tapIn(W / 2 - 66 + i * 44, 70, 44, 34)) { this.k = i; mv(1); return; } if (In.tapIn(W / 2 - 66 + i * 44, 118, 44, 40)) { this.k = i; mv(-1); return; } } if (ok() || In.tapIn(W / 2 - 60, 168, 120, 30)) this.end(); },
  draw() { sunset(.45, 2); chrome(T(TX.name), W / 2, 24, 3, 'mag'); this.n.forEach((c, i) => { const x = W / 2 - 44 + i * 44; if (i === this.k) { box(x - 18, 84, 36, 44, 0xc020a0, .7); text('↑', x, 76, 0xffffff, { a: 'c' }); text('↓', x, 134, 0xffffff, { a: 'c' }); } chrome(c, x, 98, 4, 'cian', { sl: 0 }); }); text('OK', W / 2, 176, 0xffffff, { a: 'c', s: 2 }); },
};
const Sala = {
  back() { Net.leave(); Scene.go(Online); }, bt: { es: 'SALIR', en: 'LEAVE' },
  enter() { this.i = 0; this.r = 0; this.full = 0; }, host() { return !!this.L[0]?.me; }, L: [],
  rows() { const es = LANG === 'es', C = Net.cfg, D = DRIVERS[Net.c], yn = v => (v ? (es ? 'SÍ' : 'YES') : 'NO'), cy = (k, n) => d => { C[k] = (C[k] + d + n) % n; if (k === 'w') OPT.mw = C.w; if (k === 'cc') OPT.mcc = C.cc; if (k === 'tf') OPT.mtraf = C.tf; if (k === 'rv') OPT.mriv = !!C.rv; if (k === 'ck') OPT.mclk = !!C.ck; saveOpt(); }; return [[{ es: 'CONDUCTOR', en: 'DRIVER' }, T(D.n), d => { let c = Net.c; for (let i = 0; i < 8; i++) { c = (c + d + 8) % 8; if (!this.L.some(q => !q.me && q.c === c)) break; } Net.c = c; Store.set('car', c); this.r = 13; }, 1], [TX.box, T(Net.man ? TX.man : TX.auto), () => { Net.man ^= 1; }, 1], [TX.world, T(WNAME[C.w].s).split(': ').pop(), cy('w', NW)], [TX.cc, CCS[C.cc].n, cy('cc', ccMax())], [TX.traf, C.tf ? T(TRF[C.tf].n) : es ? 'NADA' : 'NONE', cy('tf', 5)], [{ es: 'RIVALES', en: 'RIVALS' }, yn(C.rv), cy('rv', 2)], [{ es: 'RELOJ', en: 'CLOCK' }, yn(C.ck), cy('ck', 2)]]; },
  can() { return this.L.length > 1 && this.L.every(q => q.me || q.r); },
  update() {
    this.r += .16; if (!Net.room) { Scene.go(Online); return; } const now = performance.now(); if (!Net.j) { if (now - Net.t > 1000) Net.j = 1 + Math.max(0, ...Net.room.peers().map(p => int(p.presence?.u?.j, 0, 9998))); } const L = this.L = Net.roster(), mi = L.findIndex(q => q.me), H1 = this.host(); if (mi >= 8) { Net.leave(); Scene.go(Online); return; }
    if (mi > 0 && L.slice(0, mi).some(q => q.c === Net.c)) { let c = Net.c; for (let i = 0; i < 8 && L.some(q => !q.me && q.c === c); i++) c = (c + 1) % 8; Net.c = c; this.r = 13; } if (H1 && !this.was) Net.r = 0; this.was = H1; if (!H1 && L[0]) Net.readCfg(L[0].p.cfg);
    if (Net.j) Net.push({ u: { n: Store.get('ini', 'AAA'), c: Net.c, r: Net.r, j: Net.j }, cfg: H1 ? Net.cfg : null }); if (H1) Net.ad({ c: Net.code, n: Store.get('ini', 'AAA'), k: L.length, b: 0, w: Net.cfg.w, cc: Net.cfg.cc }); else Net.ad(null);
    if (!H1 && L[0]) { const g = Net.readGo(L[0].p.go); this.run = !!g; if (g && g.id !== Net.done && Net.begin(g)) { Snd.play('go'); return; } } else this.run = false;
    const R = this.rows(), n = R.length + 1, mv = d => { do this.i = (this.i + d + n) % n; while (R[this.i] && !R[this.i][3] && !H1); Snd.play('sel'); }; if (In.m('mu')) mv(-1); if (In.m('md')) mv(1); const r = R[this.i], use1 = (q, d) => { if (!q[3] && !H1) return; q[2](d); Snd.play('sel'); };
    if (r) { if (In.m('ml')) use1(r, -1); if (In.m('mr')) use1(r, 1); } for (let i = 0; i < R.length; i++) if (In.tapIn(184, 86 + i * 12, 224, 12)) { this.i = i; use1(R[i], In.tap[0] < 300 ? -1 : 1); In.tap = null; } if (In.tapIn(184, 26, 224, 58)) { use1(R[0], In.tap[0] < 296 ? -1 : 1); In.tap = null; }
    if (ok() || In.tapIn(184, 176, 224, 26)) { if (this.i < R.length && !In.tap) { this.i = R.length; Snd.play('sel'); return; } if (H1) { if (!this.can()) { Snd.play('back'); return; } const g = { id: Math.floor(rnd(1, 1e9)), l: L.slice(0, 8).map(q => [q.id, q.me ? Net.c : q.c, q.n]), ...Net.cfg, s: Math.floor(rnd(1e9)) }, G1 = Net.readGo(g); if (!G1) return; Net.push({ go: g }); Snd.play('go'); Net.begin(G1); } else { Net.r ^= 1; Snd.play(Net.r ? 'ok' : 'back'); } }
  },
  draw() {
    const es = LANG === 'es', L = this.L, H1 = this.host(), D = DRIVERS[Net.c]; sunset(.55, 1.3); chrome((es ? 'SALA DE ' : 'ROOM OF ') + (L[0]?.n || '...'), W / 2, 8, 2, 'mag'); panel(8, 26, 170, 146);
    for (let i = 0; i < 8; i++) { const q = L[i], y = 35 + i * 17; if (!q) { text(es ? 'LIBRE' : 'OPEN', 34, y, 0x5a4890); continue; } const d = DRIVERS[q.c]; if (q.me) box(13, y - 4, 160, 15, 0x6a1890, .7); if (IMG['lej_' + d.id]) crew(d.id, 'd29', 'm00', 26, y + 10, 8, 999); text(q.n, 48, y, 0xffffff); text(T(d.n), 72, y, pale(d.c)); text(i ? (q.r ? '✓' : '...') : '♥', 168, y, i ? (q.r ? 0x60ff90 : 0x9080c0) : 0xffd040, { a: 'r' }); }
    panel(184, 26, 224, 146); G.fillStyle = css(D.c); G.globalAlpha = .2 + .2 * Radio.pulse(); G.beginPath(); G.ellipse(296, 78, 62, 8, 0, 0, 7); G.fill(); G.globalAlpha = 1; shadow(296, 80, 60, 999); frame('car_' + D.id, 'r' + (Math.floor(this.r) % 20), 296, 80, .56); this.rows().forEach(([k, v, f, mine], i) => { const y = 88 + i * 12, on = i === this.i, en = mine || H1; if (on) box(189, y - 2, 214, 11, 0xc020a0, .75); text(T(k), 196, y, on ? 0xffffff : en ? 0xffa8f0 : 0x9080c0); text((en ? '◄ ' : '') + v + (en ? ' ►' : ''), 398, y, on ? 0xffffff : en ? 0x90f0ff : 0xb0a0d8, { a: 'r' }); });
    const go = this.i === this.rows().length, b = IMG.bar, s = H1 ? (es ? 'ARRANCAR' : 'START') : Net.r ? (es ? '¡LISTO! (TOCÁ PARA CAMBIAR)' : 'READY! (PRESS TO CHANGE)') : es ? 'ESTOY LISTO' : "I'M READY"; if (b && go) G.drawImage(b, 184, 177, 224, 22); else plate(190, 179, 212, 18, Net.r ? 0x60ff90 : 0xff48d0, .8); text(s, 296, 184, H1 && !this.can() ? 0x9080c0 : 0xffffff, { a: 'c' });
    text(!Net.room?.connected() ? (es ? 'RECONECTANDO...' : 'RECONNECTING...') : !Net.j ? (es ? 'ENTRANDO...' : 'JOINING...') : this.run ? (es ? 'HAY UNA CARRERA EN CURSO: ENTRÁS EN LA PRÓXIMA' : 'A RACE IS ON: YOU ARE IN THE NEXT ONE') : H1 ? (L.length < 2 ? (es ? 'ESPERANDO GENTE...' : 'WAITING FOR PEOPLE...') : this.can() ? (es ? '¡ESTÁN TODOS LISTOS!' : 'EVERYONE IS READY!') : es ? 'FALTA QUE ALGUNO PONGA LISTO' : 'SOMEONE IS NOT READY YET') : es ? 'ARRANCA QUIEN CREÓ LA SALA' : 'THE ROOM OWNER STARTS THE RACE', W / 2, 208, 0xffe0ff, { a: 'c', ol: 1 });
  },
};
