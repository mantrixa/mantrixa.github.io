// ADDICTION · el derrape y su turbo: carga en tres niveles, se suelta al pulso del tema, y todo lo que se ve mientras tanto
'use strict';
const Turbo = {
  N: [34, 64, 104], RGB: ['90,225,235', '255,190,60', '255,70,205'], C: [0x5ae1eb, 0xffbe3c, 0xff46cd], CL: ['#d8ffff', '#fff2c0', '#ffd8f6'], CM: ['#5ae1eb', '#ffbe3c', '#ff46cd'], CO: ['#1f7fb8', '#f0562a', '#8a2be0'],
  nivel(dt) { return dt >= 104 ? 3 : dt >= 64 ? 2 : dt >= 34 ? 1 : 0; },
  // cuánto falta para llenar el nivel que viene, de 0 a 1
  parte(dt) { const n = this.nivel(dt); return n > 2 ? 1 : (dt - (n ? this.N[n - 1] : 0)) / (this.N[n] - (n ? this.N[n - 1] : 0)); },
  // el pulso del tema: 1 justo en el golpe, 0 en el medio · la ventana del perfecto es de unos 110 milésimas
  pulso() { const b = Radio.beat() % 1; return 1 - 2 * Math.min(b, 1 - b); }, justo() { return this.pulso() > .75; },
  empieza(P) { P.nv = 0; P.dt = 0; P.dp = 0; },
  // un cuadro de derrape: suma cada vez más rápido
  carga(R) { const P = R.P; P.dt++; P.dp += 8 * Math.min(1.6, P.v / 45) * (1 + P.dt / 46); const n = this.nivel(P.dt); if (n > P.nv) { P.nv = n; P.sub = 14; if (!R.demo) Snd.play('carga' + n); R.inp.buzz(.2 + .2 * n, 70); this.chispas(R, 12 + 4 * n, n, 1); } },
  // al soltar: envión según el nivel, y si cae en el pulso, perfecto
  suelta(R, bien) {
    const P = R.P, n = P.nv, b = Math.round(P.dp / 100) * 100; P.drift = 0; P.nv = 0; if (!bien || !n) return;
    const pf = !R.auto && this.justo(), sum = b * (pf ? 2 : 1); R.cadena(pf ? 2 : 1); const tot = sum * R.combo; R.score += tot * R.dif.mult;
    P.bp = n; P.pf = pf ? 1 : 0; P.boost = Math.round([0, 34, 66, 106][n] * (pf ? 1.4 : 1)); P.bm = P.boost; P.v += (1 + 1.2 * n + (pf ? 2 : 0)) * R.K; P.on = 18; if (!R.demo) { Snd.play('sale' + n); if (pf) Snd.play('perfecto'); } R.inp.buzz(.45 + .18 * n, 160 + 60 * n); R.ges('f', 40); this.chispas(R, 14 + 6 * n, n, 2);
    pop((pf ? '♪ ' : '') + '+' + tot, W / 2, 128, pf ? 0xffffff : this.C[n - 1], 60); Fx.pops[Fx.pops.length - 1].dr = 1; if (pf) R.pfn = (R.pfn | 0) + 1;
  },
  // se perdió lo que venías juntando
  pierde(R) { const P = R.P; if (P.drift && P.nv && !R.auto) { pop('-' + Math.round(P.dp / 100) * 100, W / 2, 128, 0xff4050, 44); Fx.pops[0].dr = 1; } P.drift = 0; P.nv = 0; },
  // chispas que saltan de las ruedas de atrás · m 0: mientras carga · 1: sube de nivel · 2: sale el turbo
  chispas(R, k, n, m) { const L = R.chi ||= [], P = R.P; for (let i = 0; i < k && L.length < 90; i++) { const s = i & 1 ? 1 : -1; L.push({ s, x: s * rnd(26, 36), y: rnd(-3, 2), vx: m === 2 ? rnd(-5, 5) : s * rnd(.4, 2.4) + (P.drift || 0) * -rnd(.5, 3.2), vy: m ? rnd(-5.4, -1) : rnd(-3.6, -.6), t: 9 + rnd(10 + 3 * n) | 0, n }); } },
  tick(R) {
    const P = R.P, on = P.boost > 0 && !P.crash, q = on ? .45 + .24 * (P.bp || 1) + (P.pf ? .15 : 0) : P.drift && P.nv ? -.12 * P.nv : 0; R.tz = (R.tz || 0) + (q - (R.tz || 0)) * (q > (R.tz || 0) ? .12 : .06); if (P.on > 0) P.on--; if (P.sub > 0) P.sub--; if (!on) { P.pf = 0; if (!P.boost) P.bp = 0; }
    if (P.drift && P.nv && Scene.t % 2 === 0) this.chispas(R, 1 + P.nv, P.nv, 0); if (R.chi) { for (const c of R.chi) { c.x += c.vx; c.y += c.vy; c.vy += .34; c.t--; if (c.y > 3) { c.y = 3; c.vy *= -.4; } } R.chi = R.chi.filter(c => c.t > 0); }
  },
  rgb(P) { return this.RGB[P.pf ? (Scene.t >> 1) % 3 : (P.bp || 1) - 1]; },
  // ---------- lo que se ve desde afuera ----------
  // debajo del auto: la luz que tira al piso
  piso(R, x, y, s) { const P = R.P, n = P.drift ? P.nv : 0; if (!n && !(P.boost > 0)) return; const a = n ? .20 + .10 * n + .22 * this.pulso() ** 3 : .5, c = n ? this.RGB[n - 1] : this.rgb(P); G.globalCompositeOperation = 'lighter'; G.save(); G.translate(x, y); G.scale(1, .26); glow(0, 0, (n ? 46 + 8 * n : 66) * s, c, Math.min(.8, a)); G.restore(); G.globalCompositeOperation = 'source-over'; },
  // lamp: luces de atrás · esc: caños de escape
  auto(R, x, y, s, lamp, esc) {
    const P = R.P, n = P.drift ? P.nv : 0, on = P.boost > 0; G.globalCompositeOperation = 'lighter';
    // las luces de atrás laten con el tema: ahí hay que soltar
    if (n) { const p = this.pulso(), k = p > .75 ? 1 : p * .45; for (const q of lamp) { glow(q[0], q[1], (9 + 15 * k) * s, this.RGB[n - 1], .55 + .45 * k); if (k === 1) { G.fillStyle = '#fff'; G.globalAlpha = .9; G.fillRect(q[0] - 11 * s, q[1] - .5, 22 * s, 1); G.fillRect(q[0] - .5, q[1] - 6 * s, 1, 12 * s); G.globalAlpha = 1; } } }
    if (on) {   // estelas de luz que quedan atrás
      const u = Math.min(1, P.boost / 22), c = this.rgb(P), len = (H - y + 34) * Math.min(1, (P.bm - P.boost + 4) / 12), sx = -P.st * 26 - (P.x - (P.xa ?? P.x)) * 60; lamp.forEach((q, i) => { const d = i ? 1 : -1, g = G.createLinearGradient(0, q[1], 0, q[1] + len); g.addColorStop(0, `rgba(${c},${.75 * u})`); g.addColorStop(.35, `rgba(${c},${.34 * u})`); g.addColorStop(1, `rgba(${c},0)`); G.fillStyle = g; const w = 5 * s, X = q[0] + d * 26 * s + sx; G.beginPath(); G.moveTo(q[0] - w * .6, q[1]); G.lineTo(q[0] + w * .6, q[1]); G.lineTo(X + w * 2.2, q[1] + len); G.lineTo(X - w * 2.2, q[1] + len); G.fill(); G.fillStyle = `rgba(255,255,255,${.5 * u})`; G.beginPath(); G.moveTo(q[0] - 1, q[1]); G.lineTo(q[0] + 1, q[1]); G.lineTo(q[0] + (X - q[0]) * .45, q[1] + len * .45); G.fill(); });
    }
    G.globalCompositeOperation = 'source-over'; if (on) esc.forEach((q, i) => this.llama(q[0], Math.min(q[1], lamp[i][1] + (y - lamp[i][1]) * .46), s * Math.min(1.25, .55 + P.boost / 40) * (.8 + .22 * (P.bp || 1)), (P.pf ? (Scene.t >> 1) % 3 : (P.bp || 1) - 1), P.st));
    if (R.chi) for (const c of R.chi) { const X = x + c.x * s, Y = y + c.y * s, k = c.n - 1; G.strokeStyle = c.t > 9 ? '#fff' : this.CM[k]; G.lineWidth = c.t > 5 ? 2 : 1; G.beginPath(); G.moveTo(X, Y); G.lineTo(X - c.vx * 1.7 * s, Y - c.vy * 1.7 * s); G.stroke(); } G.lineWidth = 1;
    // el anillo: chico al subir de nivel, enorme al salir en el pulso
    const an = (t, m, r0, r1, c, w) => { const u = 1 - t / m, r = r0 + (r1 - r0) * (1 - (1 - u) ** 2); G.globalAlpha = (1 - u) * .9; G.strokeStyle = c; G.lineWidth = Math.max(1, w * (1 - u)); G.beginPath(); G.ellipse(x, y - 20 * s, r * s, r * .55 * s, 0, 0, 6.3); G.stroke(); G.lineWidth = 1; G.globalAlpha = 1; };
    if (P.sub > 0 && P.nv) an(P.sub, 14, 26, 62, this.CM[P.nv - 1], 3); if (P.on > 0 && on) { an(P.on, 18, 24, P.pf ? 170 : 84, this.CM[(P.bp || 1) - 1], P.pf ? 6 : 3); if (P.pf) an(P.on, 18, 10, 120, '#ffffff', 3); }
  },
  // el fuego del escape: en 16 bits con tres colores planos y borde, en 32 con luz
  llama(x, y, s, k, st = 0) {
    const L = (19 + rnd(8)) * s, w = (5.6 + rnd(1.4)) * s, dx = -st * 7 * s, g = (f, c) => { G.fillStyle = c; G.beginPath(); G.moveTo(x - w * f, y); G.quadraticCurveTo(x - w * f * .95, y + L * f * .5, x + dx * f, y + L * f); G.quadraticCurveTo(x + w * f * .95, y + L * f * .5, x + w * f, y); G.quadraticCurveTo(x, y - w * f * 1.1, x - w * f, y); G.fill(); };
    G.globalCompositeOperation = 'lighter'; glow(x, y + 3 * s, 21 * s, this.RGB[k], Gfx.a ? .7 : .5); if (!Gfx.a) { G.globalAlpha = .6; g(1, this.CO[k]); g(.72, this.CM[k]); G.globalAlpha = 1; } G.globalCompositeOperation = 'source-over'; if (Gfx.a) { g(1.16, '#160a22'); g(1, this.CO[k]); g(.74, this.CM[k]); } g(.42, '#ffffff');
  },
  // ---------- toda la pantalla ----------
  // rayas de velocidad desde donde se pierde la ruta, y en las cámaras de adentro también la luz de la carga
  lineas(R) {
    const P = R.P, on = P.boost > 0 && !P.crash, n = P.drift ? P.nv : 0; if (CV.in && n) { const c = this.RGB[n - 1], a = .16 + .07 * n + .3 * (this.justo() ? 1 : 0); G.globalCompositeOperation = 'lighter'; for (const q of [0, W]) glow(q, H * .8, H * .42, c, a); G.globalCompositeOperation = 'source-over'; } if (!on) return;
    const u = Math.min(1, P.boost / 20), x0 = W / 2, y0 = Cam.hz, r1 = Math.hypot(W, H) * .62, c = this.rgb(P), k = P.bp || 1, m = 10 + 6 * k + (P.pf ? 10 : 0); G.globalCompositeOperation = 'lighter'; for (let i = 0; i < m; i++) { const a = rnd(6.283), r = r1 * rnd(.46, .74), l = r1 * rnd(.16, .5), w = rnd(.004, .013); G.fillStyle = i % 3 ? `rgba(${c},${.36 * u})` : `rgba(255,255,255,${.42 * u})`; const X = Math.cos(a), Y = Math.sin(a); G.beginPath(); G.moveTo(x0 + X * r, y0 + Y * r); G.lineTo(x0 + Math.cos(a - w) * (r + l), y0 + Math.sin(a - w) * (r + l)); G.lineTo(x0 + Math.cos(a + w) * (r + l), y0 + Math.sin(a + w) * (r + l)); G.fill(); }
    const b = (.12 + .05 * k + (P.on > 0 ? .02 * P.on : 0)) * u; for (const [q, d] of [[0, 1], [W, -1]]) { const g = G.createLinearGradient(q, 0, q + d * W * .2, 0); g.addColorStop(0, `rgba(${c},${b})`); g.addColorStop(1, `rgba(${c},0)`); G.fillStyle = g; G.fillRect(q ? q - W * .2 : 0, 0, W * .2, H); } G.globalCompositeOperation = 'source-over';
  },
  // la barra de carga: tres tramos, y dos marcas que se juntan en cada golpe del tema
  barra(R, x, y) {
    const P = R.P, n = P.nv, L = 20, X = x - 32; if (P.dp >= 100) text('+' + Math.round(P.dp / 100) * 100, x, y - 1, n ? (this.justo() ? 0xffffff : this.C[n - 1]) : 0xa4d8cc, { a: 'c', ol: 1, s: n > 2 ? 2 : 1 }); const y1 = y + (n > 2 ? 17 : 9); box(X - 2, y1 - 2, 68, 9, 0x080d10, .9); for (let i = 0; i < 3; i++) { const f = n > i ? 1 : n === i ? this.parte(P.dt) : 0, a = X + i * 22; box(a, y1, L, 5, 0x24343a); if (f > 0) { box(a, y1, L * f, 5, this.C[i]); box(a, y1, L * f, 1, 0xffffff, .55); } }
    if (n) { const j = this.justo(), d = j ? 0 : 26 * (1 - this.pulso()); for (const s of [-1, 1]) box(x + s * (36 + d) - 1, y1 - 3, 2, 11, j ? 0xffffff : this.C[n - 1], j ? 1 : .85); if (j) { box(X - 3, y1 - 3, 70, 1, 0xffffff); box(X - 3, y1 + 7, 70, 1, 0xffffff); } }
  },
};
Object.assign(SNDI, {
  carga1: t => { t(440, .10, { f2: 660, v: .22, w: 'triangle' }); }, carga2: t => { t(660, .11, { f2: 990, v: .26, w: 'triangle' }); t(1320, .12, { d: .05, v: .12 }); }, carga3: (t, n) => { t(880, .14, { f2: 1760, v: .28, w: 'triangle' }); t(1760, .2, { d: .07, v: .16 }); n(.2, { f: 7000, v: .12 }); },
  sale1: (t, n) => { n(.45, { f: 500, f2: 3200, v: .4 }); t(110, .4, { f2: 420, v: .28, w: 'sawtooth' }); }, sale2: (t, n) => { n(.8, { f: 400, f2: 4600, v: .5 }); t(90, .7, { f2: 560, v: .34, w: 'sawtooth' }); t(60, .3, { f2: 38, v: .5, w: 'triangle' }); }, sale3: (t, n) => { n(1.3, { f: 300, f2: 6400, v: .58 }); t(70, 1.1, { f2: 720, v: .38, w: 'sawtooth' }); t(105, 1.1, { f2: 1080, v: .18, w: 'sawtooth' }); t(58, .45, { f2: 32, v: .65, w: 'triangle' }); },
  perfecto: (t, n) => { [1046, 1318, 1568, 2093].forEach((f, i) => t(f, .5, { d: i * .035, v: .2, w: 'triangle' })); n(.5, { f: 9000, v: .16 }); },
});
