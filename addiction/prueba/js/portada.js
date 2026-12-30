// ADDICTION · portada: la presentación del juego, el título y el menú principal
'use strict';
// ---------- presentación: sigue el compás de Pasaje Orbital ----------
const Apertura = {
  full: 1,
  enter() { Radio.fondo(); this.b = 0; this.t = 0; this.s = -1; this.zk = []; const L = ROUTES.flat(2); for (let i = 0; i < 36; i++) this.zk.push(L[Math.floor(rnd(L.length))]); ['bandera', 'ojos', 'rueda', 'espejo', ...DRIVERS.map(d => 'p_' + d.id)].forEach(k => loadImg('m_' + k).catch(() => {})); this.sale(); },
  // cada vez salen otros planos: uno por compás y un afiche de cada piloto
  sale() { const n = [], an = this.pl || []; this.pl = [['ojos', 'ojos2', 'ojos3', 'aire'], ['rueda', 'disco2', 'como3'], ['espejo', 'espejo2'], ['ojos', 'ojos2', 'ojos3'], ['bandera', 'online2', 'titulo3'], ['aire', 'rueda', 'carrera3'], ['records2', 'espejo', 'auto2'], ['bandera2', 'como2', 'bandera']].map((L, i) => Vista.una(L, n, an[i])); const o = Vista.v++; this.af = DRIVERS.map((d, i) => { const k = ['p_', 'p2_'][(i + o) & 1] + d.id; return IMG['m_' + k] ? k : 'p_' + d.id; }); this.ab = Vista.una(['bandera', 'bandera2', 'carrera2'], [], this.ab); },
  // cuántos compases van · si la música todavía no arrancó, cuenta los cuadros
  update() {
    this.t++; const bpm = RADIO[6].bpm, q = Radio.i === 6 && Radio.on && Radio.live() ? Radio.beat() : this.b + bpm / 3600; this.b += clamp(q - this.b, bpm / 3600 * .5, bpm / 3600 * 2.2); if (this.t > 10 && (In.edge.size || In.tap || In.lastPad >= 0)) { In.tap = null; In.edge.clear(); Snd.play('ok'); Scene.go(Title, { golpe: 1 }); return; } if (this.b >= 62) Scene.set(Title, { golpe: 1 });
  },
  // el cuadro lleno de datos, como la pantalla de un equipo de transmisión
  datos(t, b, n) {
    const es = LANG === 'es', c = 0xf0d8b0, f = Math.floor(t * 24 / 60), tc = [Math.floor(f / 1440), Math.floor(f / 24) % 60, f % 24].map(v => String(v).padStart(2, '0')).join(':'); marcas(t); if (t % 60 < 40) { box(12, 11, 5, 5, 0xe83028); } text('REC ' + tc, 21, 10, c); text('90.7 FM', W - 12, 10, 0xf0a830, { a: 'r' }); text(n, W - 12, 21, c, { a: 'r' });
    const F = Snd.bandas(), N = 28; for (let i = 0; i < N; i++) { const v = F ? F[2 + i * 5] / 255 : .3 + .3 * Math.abs(Math.sin(b * 2 + i)); box(12 + i * 4, H - 12 - v * 16, 3, v * 16 + 1, i % 4 ? 0x58a8a8 : 0xf0562a, .85); } text('A07 PASAJE ORBITAL', W - 12, H - 24, 0xffffff, { a: 'r' }); text('MANTRIXA · ' + (es ? '132 PULSOS' : '132 BPM'), W - 12, H - 13, c, { a: 'r' });
  },
  draw() {
    const es = LANG === 'es', b = this.b, t = this.t, u = b % 1, P = Radio.pulse(), gol = clamp(1 - u * 5, 0, 1), foto = (k, z = 1.06, dx = 0, dk = 0) => escena(k, dk, { limpia: 1, fija: 1, z: z + .05 * (1 - u) * gol, x: dx, t: 0 });
    if (b < 8) {   // quién presenta
      const a = b < 4 ? 0 : 1, q = b % 4, e = clamp(q * 1.6, 0, 1) * clamp((4 - q) * 2.4, 0, 1); foto(this.ab, 1.2 - b * .012, 0, a ? .35 : .72 - .1 * b); this.datos(t, b, es ? 'ORIGEN: MADRID' : 'SOURCE: MADRID'); G.globalAlpha = e; if (!a) { text(es ? 'VESTIDOR VIOLETA PRESENTA' : 'VESTIDOR VIOLETA PRESENTS', W / 2, H / 2 - 7, 0xfff6e0, { a: 'c', s: 2, ol: 1 }); } else { text(es ? 'UN JUEGO DE' : 'A GAME BY', W / 2, H / 2 - 26, 0xf0d890, { a: 'c', ol: 1 }); G.globalAlpha = 1; if (e > .2) chrome('MANTRIXA', W / 2, H / 2 - 8, 5, 'mag'); } G.globalAlpha = 1; return;
    }
    if (b < 16) {   // planos cortos
      const L = this.pl, T_ = es ? ['OCHO CONDUCTORES', 'UNA SOLA CINTA', 'ALGUIEN LOS SIGUE', 'NO MIRES ATRÁS', 'CUATRO MUNDOS', 'SESENTA ZONAS', 'VEINTE FINALES', 'NO FRENES'] : ['EIGHT DRIVERS', 'ONE SINGLE TAPE', 'SOMETHING FOLLOWS', "DON'T LOOK BACK", 'FOUR WORLDS', 'SIXTY ZONES', 'TWENTY ENDINGS', "DON'T BRAKE"], i = Math.floor(b - 8) % 8; foto(L[i], 1.1 + (i % 2) * .12, (i % 2 ? 1 : -1) * 10 * u); if (gol > .7) todo(0xfff0d8, (gol - .7) * 1.4); this.datos(t, b, (i + 1) + '/8'); const s = T_[i], k = textW(s, 3) < W - 30 ? 3 : 2; box(0, H * .62 - 8, W, k * 7 + 16, 0x05090c, .74); box(0, H * .62 - 8, W * clamp(u * 3, 0, 1), 2, 0xf0562a); text(s, W / 2, H * .62, 0xfff6e0, { a: 'c', s: k, sh: 0xc23c18 }); return;
    }
    if (b < 48) {   // los ocho, cada uno en su auto
      const i = Math.floor((b - 16) / 4), D = DRIVERS[i], q = (b - 16) % 4, e = suave(q * 1.3), o = clamp((q - 3.7) / .3, 0, 1), izq = Math.round(-230 * (1 - e) - 260 * o); foto(this.af[i], 1.1 - .02 * q, 14 * (1 - q / 4)); { const g = G.createLinearGradient(0, 0, W * .62, 0); g.addColorStop(0, 'rgba(5,9,12,.92)'); g.addColorStop(1, 'rgba(5,9,12,0)'); G.fillStyle = g; G.fillRect(0, 0, W, H); } if (q < .25) todo(D.c, .5 - q * 2);
      const x = 16 + izq, y = Math.round(H / 2) - 46; for (let j = 0; j < 100; j++) { box(izq + 190 - j * .3, y - 10 + j, 5, 1, D.c, .9); } text(`${i + 1}/8 · ` + (es ? 'CONDUCTOR' : 'DRIVER'), x, y, 0xf0d890); chrome(T(D.n), x - 2, y + 17, 3, 'oro', { a: 'l' }); text(T(D.car), x, y + 42, 0xffffff); [[TX.top, (D.top - 255) / 45, D.top + ' KM/H'], [TX.acc, D.acc], [TX.grip, D.grip], [TX.off, D.off]].forEach(([n, v], j) => { const yy = y + 56 + j * 10, z = clamp(q * 1.5 - .3 - j * .15, 0, 1); text(T(n), x, yy, 0xa4d8cc); for (let k = 0; k < 10; k++) box(x + 80 + k * 8, yy, 6, 6, k < Math.round(v * 10 * z) ? D.c : 0x1f3338); }); this.datos(t, b, es ? 'FICHA ' + (i + 1) : 'FILE ' + (i + 1)); return;
    }
    // las zonas: un muro de monitores que cambia con el pulso, y el conteo
    const q = b - 48, zoom = q > 10 ? 1 + (q - 10) * (q - 10) * .5 : 1; todo(0x05090c); G.save(); G.translate(W / 2, H / 2); G.scale(zoom, zoom); G.translate(-W / 2, -H / 2); const nx = 6, ny = 4, w = W / nx, h = H / ny; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const n = j * nx + i, k0 = this.zk[(n * 5 + Math.floor((q + n * .37) / 2) * 7) % this.zk.length]; let k = k0; if (!IMG['bg_' + k]) k = ROUTES[0].flat()[(n + Math.floor(q)) % 15]; const im = IMG['bg_' + k], I = ZINFO[k], x = i * w, y = j * h; if (im) G.drawImage(im, clamp(I.lit.x - 80, 0, I.w - 170), I.h === 224 ? 40 : Math.max(0, I.sky - 96), 160, 92, x + 1, y + 1, w - 2, h - 2); if ((n + Math.floor(b)) % 7 === 0 && gol > 0) box(x + 1, y + 1, w - 2, h - 2, 0xffffff, gol * .5); if (n % 3 === Math.floor(b) % 3) text(T(ZONES[k].n).slice(0, Math.floor(w / 6) - 1), x + 4, y + h - 10, 0xffffff, { ol: 1 }); } G.restore();
    this.datos(t, b, es ? '60 SEÑALES' : '60 SIGNALS'); const C = es ? [['4', 'MUNDOS'], ['60', 'ZONAS'], ['20', 'FINALES'], ['15', 'TEMAS'], ['1', 'CINTA']] : [['4', 'WORLDS'], ['60', 'ZONES'], ['20', 'ENDINGS'], ['15', 'TRACKS'], ['1', 'TAPE']], i = Math.min(4, Math.floor(q / 2)); if (q < 10) { box(0, H / 2 - 34, W, 68, 0x05090c, .82); box(0, H / 2 - 34, W, 2, 0xf0562a); box(0, H / 2 + 32, W, 2, 0x58a8a8); chrome(C[i][0], W / 2 - 14, H / 2 - 22, 6, 'oro', { a: 'r' }); text(C[i][1], W / 2 + 2, H / 2 - 10, 0xfff6e0, { s: 3, sh: 0xc23c18 }); } else todo(0xfff0d8, clamp((q - 12) / 2, 0, .99));
  },
};

// ---------- título y menú ----------
const Title = {
  full: 1, K: ['race', 'multi', 'disco', 'ver', 'story', 'rec', 'como', 'opt', 'hid'], F: { race: 'carrera', multi: 'dos', disco: 'disco', ver: 'auto', story: 'espejo', rec: 'records', como: 'como', opt: 'opciones', hid: 'rueda' },
  enter(a = {}) { this.m = a.m ? 1 : 0; const n = a.k ? this.K.indexOf(a.k) : 0; this.i = clamp(n < 0 ? 0 : n, 0, this.n() - 1); this.pi = this.i; this.ct = 99; this.mt = 0; this.idle = 0; In.typed = ''; this.sq = ''; this.g = a.golpe ? 1 : 0; if (this.g) Snd.play('goal'); if (!a.k) Vista.gira('titulo', 1); Store.set('vista', (Store.get('vista', 0) | 0) + 1); Radio.fondo(); Radio.rate(1); this.sorteo(); },
  // de fondo se va bajando un mundo al azar, así la demo tiene de dónde elegir
  sorteo() { if (navigator.connection?.saveData) return; const w = Math.floor(rnd(NW)), b = Gfx.cur; setTimeout(() => { if (Scene.cur === Title) { Gfx.floor(w, b).catch(() => {}); Gfx.world(w, b); } }, 6000); },
  bitx: () => (Full.btn() ? W - (In.dev === 'key' ? 101 : 87) : W - 60), n: () => (Dev.on ? 9 : 8),
  items() { const es = LANG === 'es'; return [T(TX.race), T(TX.multi), es ? 'EL DISCO' : 'THE RECORD', 'AUTOPLAY', T(TX.story), T(TX.rec), es ? 'CÓMO SE JUEGA' : 'HOW TO PLAY', T(TX.opt), es ? 'MENÚ OCULTO' : 'HIDDEN MENU'].slice(0, this.n()); },
  // la ficha de cada renglón: una frase y tres datos
  ficha(k) {
    const es = LANG === 'es', vis = Object.keys(Store.get('vis', {})).length, fin = Object.keys(Store.get('fins', {})).length, w = OPT.world | 0, rec = ERR(w, 0)[0], q = (a, b, c) => [a, b, c]; return {
      race: q(es ? 'CINCO ZONAS CONTRA EL RELOJ. EN CADA BIFURCACIÓN ELEGÍS EL CAMINO.' : 'FIVE ZONES AGAINST THE CLOCK. PICK YOUR ROAD AT EVERY FORK.', [[vis + '/60', es ? 'ZONAS' : 'ZONES'], [fin + '/20', es ? 'FINALES' : 'ENDINGS'], [Math.round(rec[0] / 1000) + 'K', 'TOP M' + (w + 1)]], 'NEW'),
      multi: q(window.claude ? (es ? 'DE A DOS EN LA MISMA PANTALLA, O HASTA OCHO EN LÍNEA.' : 'TWO ON ONE SCREEN, OR UP TO EIGHT ONLINE.') : es ? 'DE A DOS EN LA MISMA PANTALLA, CON UN TECLADO O CON MANDOS.' : 'TWO PLAYERS ON ONE SCREEN, ONE KEYBOARD OR PADS.', [['2', es ? 'EN CASA' : 'AT HOME'], window.claude ? ['8', 'ONLINE'] : ['4', es ? 'MUNDOS' : 'WORLDS'], ['60', es ? 'ZONAS' : 'ZONES']]),
      disco: q(es ? 'ADDICTION ENTERO, CON QUINCE VISUALES PARA MIRAR MIENTRAS SUENA.' : 'THE WHOLE RECORD, WITH FIFTEEN VISUALS TO WATCH AS IT PLAYS.', [['15', es ? 'TEMAS' : 'TRACKS'], ['82', 'MIN'], ['15', es ? 'VISUALES' : 'VISUALS']]),
      ver: q(es ? 'EL JUEGO SE MANEJA SOLO: VOS MIRÁS LA RUTA Y ESCUCHÁS EL DISCO.' : 'THE GAME DRIVES ITSELF: SIT BACK, WATCH THE ROAD AND LISTEN.', [['60', es ? 'ZONAS' : 'ZONES'], ['8', es ? 'AUTOS' : 'CARS'], ['4', es ? 'CÁMARAS' : 'CAMERAS']]),
      story: q(es ? 'QUÉ PASÓ DESPUÉS DEL DISCO: LOS OVNIS, LA CINTA Y LOS OCHO.' : 'WHAT HAPPENED AFTER THE RECORD: THE UFOS, THE TAPE, THE EIGHT.', [['4', es ? 'CAPÍTULOS' : 'CHAPTERS'], ['8', es ? 'HÉROES' : 'HEROES'], [fin + '/20', es ? 'FINALES' : 'ENDINGS']]),
      rec: q(es ? 'LAS MEJORES CARRERAS DE CADA MUNDO Y DE CADA MODO.' : 'THE BEST RACES OF EVERY WORLD AND MODE.', [['4', es ? 'MUNDOS' : 'WORLDS'], ['4', es ? 'MODOS' : 'MODES'], [rec[1], es ? 'PRIMERO' : 'LEADER']]),
      como: q(es ? 'LOS CONTROLES DE LO QUE TENÉS EN LA MANO, EL DERRAPE Y LOS ÍTEMS.' : 'THE CONTROLS IN YOUR HANDS, DRIFTING AND THE ITEMS.', [[In.dev === 'pad' ? (PADN === PADS ? 'PS' : 'XBOX') : In.dev === 'touch' ? (es ? 'TÁCTIL' : 'TOUCH') : es ? 'TECLADO' : 'KEYS', es ? 'EN USO' : 'IN USE'], ['4', 'ÍTEMS'], ['1', es ? 'TRUCO' : 'TRICK']]),
      opt: q(es ? 'IDIOMA, FORMATO DE PANTALLA, FILTROS, SONIDO, CONTROLES Y AYUDAS.' : 'LANGUAGE, SCREEN FORMAT, FILTERS, SOUND, CONTROLS AND AIDS.', [[BITN[OPT.gfx | 0], 'BITS'], [String(OPT.mus), es ? 'MÚSICA' : 'MUSIC'], [String(OPT.sfx), es ? 'EFECTOS' : 'EFFECTS']]),
      hid: q(es ? 'PARA PROBAR COSAS.' : 'FOR TRYING THINGS OUT.', []) }[k];
  },
  geo() { const n = this.n(), y = Math.round(H * .30), dy = Math.min(17, Math.floor((H - 34 - y) / n)); return [n, dy, y]; },
  update() {
    this.idle++; this.mt++; this.ct++; if (this.g > 0) this.g -= .02; if (In.edge.size || In.tap || In.lastPad >= 0) this.idle = 0; if (In.lastPad >= 0) this.sq = (this.sq + 'ABXY..........UDLR.'[In.lastPad - (In.lastPad > 11 ? -2 : 0)]).slice(-12); if ((In.typed.endsWith('MANTRIXA') || this.sq === 'XYYXDXYYXDUU') && !Dev.on) { Dev.on = true; Store.set('hidden', true); Snd.play('goal'); In.typed = ''; }
    if (this.idle > 60 * 24) { Demo.va(); return; } if (!this.m) { if (ok() || In.tap) { this.m = 1; this.mt = 0; Snd.play('ok'); In.tap = null; } return; }
    if (esc()) { this.m = 0; this.mt = 0; Snd.play('back'); return; } const [n, dy, y] = this.geo(), o = this.i, go = this.mt > 6 && menu(this, this.items(), y, dy, 190, 104); if (this.i !== o) { this.pi = o; this.ct = 0; const a = this.F[this.K[this.i]]; if (a !== this.F[this.K[o]]) Vista.gira(a, 1); }
    if (go) { Snd.play('ok'); ({ race: () => Scene.go(Mundo), multi: () => Scene.go(Multi), disco: () => Scene.go(Disco), ver: () => Scene.go(Ver), story: () => Scene.go(Intro, {}), rec: () => Scene.go(Records), como: () => Scene.go(Listo, { solo: 1 }), opt: () => Scene.go(Options), hid: () => Scene.go(Hidden) })[this.K[this.i]](); }
  },
  // en las otras dos vistas del título: la etiqueta del disco que asoma del mar, o la luz de la cumbre, al pulso
  brillo(k, a) { const L = { titulo2: [.612, .463, 64, '255,96,40'], titulo3: [.648, .085, 40, '255,60,30'] }[k]; if (!L || !IMG['m_' + k]) return; const t = Scene.t, [jz, jy] = Vista.J[k], z = (1.05 + .025 * Math.sin(t * .006)) * jz, q = Math.max(W / 544, H / 306) * z, w = 544 * q, h = 306 * q, P = Radio.pulse(); G.globalCompositeOperation = 'lighter'; glow((W - w) / 2 + Math.sin(t * .0043) * (w - W) * .4 + L[0] * w, (H - h) / 2 + Math.cos(t * .0051) * (h - H) * .05 + jy * H / 224 + L[1] * h, L[2] * q * (1 + .35 * P), L[3], a * (.16 + .34 * P)); G.globalAlpha = 1; G.globalCompositeOperation = 'source-over'; },
  // la autopista en espiral: los autos dan vueltas en los surcos del disco
  surcos(a) {
    const im = IMG.m_titulo, vi = Vista.de('titulo'); if (!im) return; if (vi !== 'titulo') { this.brillo(vi, a); return; } a *= clamp((Vista.f() - (Vista.t.titulo ?? -99)) / 50, 0, 1); const t = Scene.t, z = 1.05 + .025 * Math.sin(t * .006), q = Math.max(W / 544, H / 306) * z, X0 = (W - 544 * q) / 2 + Math.sin(t * .0043) * (544 * q - W) * .4, Y0 = (H - 306 * q) / 2 + Math.cos(t * .0051) * (306 * q - H) * .4, cx = X0 + 358 * q, cy = Y0 + 146 * q, P = Radio.pulse(); G.globalCompositeOperation = 'lighter';
    for (let r = 0; r < 7; r++) { const rx = (52 + r * 18.6) * q, ry = rx * .47 + r * .8 * q, n = 5 + r * 2; for (let i = 0; i < n; i++) { const g = i / n * 6.283 + t * (.011 - r * .0011) + r, x = cx + Math.cos(g) * rx, y = cy + Math.sin(g) * ry + r * 1.2 * q, f = Math.sin(g) > -.95, w = (i + r) % 3; if (!f) continue; const dx = -Math.sin(g) * 5 * q, dy = Math.cos(g) * 5 * .47 * q; G.globalAlpha = a * (.5 + .5 * P * (w === 0 ? 1 : .4)); G.strokeStyle = w ? '#ffb060' : '#ff3a18'; G.lineWidth = 1; G.beginPath(); G.moveTo(x - dx, y - dy); G.lineTo(x, y); G.stroke(); G.fillStyle = w ? '#fff0c8' : '#ff8050'; G.fillRect(Math.round(x), Math.round(y), 1, 1); } }
    glow(cx, cy, (46 + 16 * P) * q, '255,90,40', a * (.22 + .3 * P)); G.globalAlpha = 1; G.globalCompositeOperation = 'source-over';
  },
  draw() {
    const P = Radio.pulse(), t = Scene.t, es = LANG === 'es', grad = (x0, y0, x1, y1, a, b) => { const g = G.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, `rgba(4,7,10,${a})`); g.addColorStop(1, `rgba(4,7,10,${b})`); G.fillStyle = g; G.fillRect(0, 0, W, H); };
    if (!this.m) {
      escena('titulo', 0, { limpia: 1, tit: 1 }); this.surcos(1); grad(0, 0, 0, H * .55, .8, 0); grad(0, H - 56, 0, H - 6, 0, .95); marcas(t);
      const e = this.g > 0 ? this.g : 0, w = Math.min(330, W - 60) * (1 + e * .9) + 4 * P; logo(W / 2, H * .10 - e * 20, w); const ly = H * .10 + Math.min(330, W - 60) * 135 / 560 + 9; text(es ? 'EL DISCO SIGUE EN LA RUTA' : 'THE RECORD HITS THE ROAD', W / 2, ly, 0xfff0d8, { a: 'c', ol: 1 }); if (e > .6) todo(0xfff0d8, (e - .6) * 2.4);
      // a los costados, lo que trae
      const L = es ? ['4 MUNDOS', '60 ZONAS', '20 FINALES', '8 AUTOS', '15 TEMAS'] : ['4 WORLDS', '60 ZONES', '20 ENDINGS', '8 CARS', '15 TRACKS']; L.forEach((s, i) => { const a = suave((t - 20 - i * 8) / 20), y = H * .52 + i * 11; box(12 - 60 * (1 - a), y, 3, 7, i % 2 ? 0x58a8a8 : 0xf0562a); text(s, 20 - 90 * (1 - a), y, 0xf0e4c8, { ol: 1 }); });
      if (t % 50 < 34) chrome(T(In.dev === 'pad' ? TX.startP : In.dev === 'touch' ? TX.startT : TX.start), W / 2, H - 40, 2, 'oro'); this.cinta(H - 11); return;
    }
    // ilustración del renglón elegido: la nueva entra corrida sobre la anterior
    const K = this.K, k = K[this.i], e = suave(this.ct / 16), en = suave(this.mt / 24); if (this.ct < 16) escena(this.F[K[this.pi]], 0, { limpia: 1 }); if (e < 1) { G.save(); G.beginPath(); const x = W * (1 - e); G.moveTo(x + 40, 0); G.lineTo(W, 0); G.lineTo(W, H); G.lineTo(x - 40, H); G.fill('nonzero'); G.clip(); escena(this.F[k], 0, { limpia: 1, x: 30 * (1 - e) }); G.restore(); for (let y = 0; y < H; y++) box(x + 40 - 80 * y / H - 2, y, 4, 1, 0xf0562a); } else escena(this.F[k], 0, { limpia: 1 });
    if (k === 'race' || k === 'disco') { G.globalCompositeOperation = 'lighter'; glow(W * .72, H * .5, 90 + 20 * P, '255,120,50', .05 + .10 * P); G.globalCompositeOperation = 'source-over'; }
    grad(0, 0, W * .66, 0, .95, 0); grad(0, H * .55, 0, H, 0, .8); marcas(t); logo(12 + 96, 8, 190 + 3 * P);
    const L = this.items(), IK = ['race', 'multi', 'disco', 'ver', 'story', 'rec', 'como', 'opt', 'hid'], [, dy, y0] = this.geo(); L.forEach((s, i) => { const on = i === this.i, q = suave((this.mt - i * 2) / 14), x = 12 - 200 * (1 - q), y = y0 + i * dy; if (on) barra(x, y - 5, 178, 17); else box(x + 4, y + dy - 7, 150, 1, 0x58a8a8, .22); icono(IK[i], x + 9, y, on ? 0xffffff : 0xf0875a); text(s, x + 26, y, on ? 0xffffff : 0xf0e4c8, on ? {} : { ol: 1 }); });
    // ficha
    const f = this.ficha(k), fw = 186, fx = Math.round(W - fw - 10 + 210 * (1 - en)), W3 = wrap(f[0], 28), fh = 20 + W3.length * 10 + (f[1].length ? 32 : 0), fy = H - 24 - fh; plate(fx, fy, fw, fh, 0x58a8a8, .92); plate(fx, fy, fw, fh, 0x58a8a8, .8); W3.forEach((s, i) => text(s, fx + 10, fy + 9 + i * 10, 0xffffff)); f[1].forEach(([a, b], i) => { const x = fx + 10 + i * 58, y = fy + 14 + W3.length * 10, k2 = textW(a, 2) < 54 ? 2 : 1, z = suave((Math.min(this.ct, this.mt) - i * 4) / 14); box(x - 2, y - 1, 54, 1, 0xf0d8b0, .3); text(a, x, y + (k2 === 2 ? 4 : 7) + 6 * (1 - z), 0xffc040, { s: k2 }); text(b.slice(0, 9), x, y + 21, 0xa4d8cc); });
    this.cinta(H - 13);
  },
  // la cinta de abajo: corre todo el tiempo
  cinta(y) {
    const es = LANG === 'es', w = OPT.world | 0; if (!this.ct_ || this.ctl !== LANG) { this.ctl = LANG; this.ct_ = ['ADDICTION V0.17 PRUEBA', es ? 'EN EL AIRE: A07 PASAJE ORBITAL' : 'ON AIR: A07 PASAJE ORBITAL', ...RADIO.map((r, i) => 'A' + String(i + 1).padStart(2, '0') + ' ' + r.n), ...WNAME.map(q => T(q.n) + ': ' + T(q.s).split(': ').pop()), es ? 'DERRAPÁ EN LAS CURVAS LARGAS: AL SALIR TE DA UN ENVIÓN' : 'DRIFT THROUGH THE LONG CURVES FOR A BOOST', '© 2026 MANTRIXA · VESTIDOR VIOLETA'].join('   ♪   ') + '   ♪   '; }
    box(0, y - 4, W, 15, 0x05090c, .92); box(0, y - 4, W, 1, 0xf0562a, .9); const l = textW(this.ct_) + 1; let x = -((Scene.t * .6) % l); const i0 = Math.max(0, Math.floor(-x / 6) - 1), n = Math.ceil(W / 6) + 3, s = this.ct_ + this.ct_; text(s.slice(i0, i0 + n), x + i0 * 6, y, 0xf0e4c8, { sh: 0 });
  },
};
