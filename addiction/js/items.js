// ADDICTION · ítems de la ruta: turbo, cinta derretida, volante al revés y fichas de bits
'use strict';
const ITK = ['turbo', 'lento', 'reves', 'bits'], ITC = { turbo: 0x40f0ff, lento: 0xb060ff, reves: 0xff3050, b32: 0xffd040, b16: 0x60ff70 }, ITN = {
  turbo: { n: { es: 'TURBO', en: 'TURBO' }, d: { es: '3 SEGUNDOS A FONDO.', en: '3 SECONDS FLAT OUT.' } },
  lento: { n: { es: 'CINTA DERRETIDA', en: 'MELTED TAPE' }, d: { es: '3 SEGUNDOS MÁS LENTO.', en: '3 SECONDS IN SLOW MOTION.' } },
  reves: { n: { es: 'VOLANTE AL REVÉS', en: 'BACKWARDS WHEEL' }, d: { es: '3 SEGUNDOS: IZQUIERDA ES\nDERECHA.', en: '3 SECONDS: LEFT IS RIGHT.' } },
  bits: { n: { es: 'FICHA DE BITS', en: 'BIT CHIP' }, d: { es: 'CAMBIA LOS GRÁFICOS HASTA\nLA PRÓXIMA FICHA.', en: 'SWAPS THE GRAPHICS UNTIL\nTHE NEXT CHIP.' } } };
const SNDI = {
  lento: (t, n) => { t(420, .7, { f2: 60, v: .3, w: 'sawtooth' }); t(300, .8, { f2: 45, v: .25, w: 'triangle' }); n(.5, { f: 900, f2: 120, v: .3 }); },
  reves: t => { [660, 440, 620, 400].forEach((f, i) => t(f, .12, { d: i * .09, f2: f * (i & 1 ? 1.5 : .66), v: .26 })); },
  bits: (t, n) => { [523, 784, 1046, 1568, 2093].forEach((f, i) => t(f, .07, { d: i * .045, v: .22 })); n(.18, { f: 6000, v: .12 }); },
};
const [moC, moG] = mkCanvas(BW, BH); Marco.al.push(() => { moC.width = BW; moC.height = BH; }); const MOS = [2, 3, 5, 8, 12, 14, 12, 8, 5, 3, 2];
const Items = {
  T: 180,   // tres segundos
  start(R, seed) { R.it = []; R.itz = 0; R.its = seed; R.fx = null; R.fxT = 0; R.sw = 0; R.want = 0; R.n16 = 0; R.gx = OPT.gfx | 0; },
  // una zona: cuatro fichas repartidas (una por tramo) y doce ítems, a veces de a dos para elegir
  lay(R, i) {
    const Z = Track.zones[i], r = rng((seedOf(Z.key) ^ Math.imul(R.its | 1, 2654435761)) >>> 0), z0 = Z.z0 + 420, st = 350, bag = ['turbo', 'turbo', 'turbo', 'turbo', 'turbo', 'lento', 'lento', 'lento', 'lento', 'reves', 'reves', 'reves'], chip = [0, 1, 2, 3].map(q => q * 4 + Math.floor(r() * 4)); for (let k = bag.length - 1; k > 0; k--) { const j = Math.floor(r() * (k + 1)); [bag[k], bag[j]] = [bag[j], bag[k]]; }
    for (let k = 0; k < 16; k++) { const z = z0 + k * st + (r() - .5) * 90, l = Math.floor(r() * 4), kind = chip.includes(k) ? 'bits' : bag.pop(); R.it.push({ k: kind, z, x: LANES[l], ph: r() * 6 }); if (kind !== 'bits' && r() < .4) R.it.push({ k: kind === 'turbo' ? (r() < .5 ? 'lento' : 'reves') : 'turbo', z, x: LANES[(l + 2) % 4], ph: r() * 6 }); else { r(); r(); } }
  },
  tick(R, z0) {
    while (R.itz < Track.zones.length) this.lay(R, R.itz++); const P = R.P; if (R.it.length && R.it[0].z < P.z - 60) R.it = R.it.filter(q => q.z > P.z - 30);
    if (R.fxT > 0 && (--R.fxT === 0 || P.crash)) this.end(R);
    if (R.st === 'run' && !P.crash) for (const q of R.it) if (!q.got && q.z > z0 + 1.2 && q.z <= P.z + 1.2 && Math.abs(q.x - P.x) < 1.85) { q.got = 1; this.take(R, q); }
    // ficha de bits: el cuadro se hace cubos grandes, cambia el estilo y se vuelve a armar
    if (R.want && !R.sw && Gfx.ready(Gfx.bank(R.gx ? 0 : 1), R.keys())) { R.want = 0; R.sw = 1; if (!R.demo) Snd.play('bits'); } if (R.sw) { if (++R.sw === 12) { R.restyle(R.gx ? 0 : 1); R.n16++; } if (R.sw > MOS.length * 2) R.sw = 0; }
  },
  end(R) { if (R.fx === 'lento' && !R.mute) Radio.slow(0); R.fx = null; R.fxT = 0; },
  take(R, q) {
    const P = R.P, c = ITC[this.key(R, q)], x = W / 2 + (P.x - Cam.x) * CV.k, y = CV.in ? H * .62 : CV.py - 34 * CV.k / PXU; for (let i = 0; i < 16; i++) { const a = i / 16 * 6.28; dot(x + Math.cos(a) * 10, y + Math.sin(a) * 6, Math.cos(a) * 3.4, Math.sin(a) * 2.2 - .6, i & 1 ? 0xffffff : c, 16 + (i % 3) * 5, 2, { g: .06, ok: 1 }); }
    if (q.k === 'bits') { R.want = R.want ? 0 : 1; return; } this.end(R); R.fx = q.k; R.fxT = this.T; if (!R.demo) Snd.play(q.k === 'turbo' ? 'boost' : q.k); R.inp.buzz(q.k === 'turbo' ? .5 : .8, 180); R.ges(q.k === 'turbo' ? 'f' : 's', q.k === 'turbo' ? 50 : 10); if (q.k === 'lento' && !R.mute && !R.demo) Radio.slow(1);
  },
  key(R, q) { return q.k === 'bits' ? (R.gx ? 'b16' : 'b32') : q.k; },
  // el ítem en la ruta: flota, gira apenas y tiene una luz que se ve de lejos
  draw(R, q, x, y, sc, cl) {
    const k = this.key(R, q), c = ITC[k], rgb = `${c >> 16 & 255},${c >> 8 & 255},${c & 255}`, t = Scene.t, h = 1.75 * sc + 6 * clamp(1 - sc / 16, 0, 1), b = Math.sin(t * .09 + q.ph), up = h * (.26 + .07 * b); if (y - h * 3 > cl || h > 130) return;
    if (y <= cl + 1) { G.globalAlpha = .55 + .25 * Math.sin(t * .2 + q.ph); G.strokeStyle = css(c); G.lineWidth = Math.max(1, sc * .07); G.beginPath(); G.ellipse(x, y, h * .56, Math.max(1, h * .13), 0, 0, 7); G.stroke(); G.lineWidth = 1; G.globalAlpha = 1; shadow(x, y, h * .8, cl); }
    G.save(); if (cl < H) { G.beginPath(); G.rect(0, 0, W, cl); G.clip(); } G.globalCompositeOperation = 'lighter'; const bw = h * .36, bh = h * 2.7, g = G.createLinearGradient(0, y, 0, y - bh); g.addColorStop(0, `rgba(${rgb},.42)`); g.addColorStop(1, `rgba(${rgb},0)`); G.fillStyle = g; G.fillRect(x - bw, y - bh, bw * 2, bh); if (h > 9) glow(x, y - up - h * .5, h * .85, rgb, .38 + .1 * b); G.restore();
    if (h > 7) sprite('p_item', h < 40 ? k + '_' : k, x, y, h, cl, 0, up); else { const s = Math.max(2, h * .6); if (y - up - s < cl) box(x - s / 2, y - up - s, s, s, t & 4 ? 0xffffff : c); }
  },
  // el cuadro en cubos durante el cambio de bits
  mosaic(R) { if (!R.sw) return; const n = MOS[Math.min(MOS.length - 1, R.sw - 1 >> 1)], w = Math.ceil(W / n), h = Math.ceil(H / n); moG.imageSmoothingEnabled = false; moG.drawImage(G.canvas, 0, 0, W, H, 0, 0, w, h); G.drawImage(moC, 0, 0, w, h, 0, 0, w * n, h * n); const a = clamp(1 - Math.abs(R.sw - 12) / 7, 0, 1); if (a) box(0, 0, W, H, R.gx ? 0xffd040 : 0x60ff70, .34 * a); },
  // efecto en marcha: el dibujo con su barra de tres segundos y los bordes teñidos
  hud(R, x, y, s) {
    if (!R.fx) return; const k = R.fx, c = ITC[k], p = R.fxT / this.T, on = R.fxT > 45 || R.fxT % 10 < 6; if (k !== 'turbo') { const a = .30 * Math.min(1, R.fxT / 30) * (.8 + .2 * Math.sin(Scene.t * .25)), f = `rgba(${c >> 16 & 255},${c >> 8 & 255},${c & 255},`; for (const [x0, x1, u] of [[0, 46, 0], [W, W - 46, W - 46]]) { const g = G.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, f + a + ')'); g.addColorStop(1, f + '0)'); G.fillStyle = g; G.fillRect(u, 0, 46, H); } }
    plate(x, y, s + 8, s + 11, c, .8); if (on) sprite('p_item', k + '_', x + s / 2 + 4, y + s + 3, s, 999, 0, 0); box(x + 4, y + s + 5, s, 3, 0x0c0428); box(x + 4, y + s + 5, s * p, 3, c);
  },
  // para el piloto automático: qué carril conviene
  cost(R, l) { let s = 0; for (const q of R.it) { const d = q.z - R.P.z; if (!q.got && d > 0 && d < 90 && Math.abs(q.x - l) < 2) s += q.k === 'turbo' ? -14 : q.k === 'bits' ? -8 : 34; } return s; },
};
