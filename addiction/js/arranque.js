// ADDICTION · arranque: la intro de Prophecy, igual (el código y los sonidos son los de allá)
'use strict';
const SPLASH_TXT = {
  es: { power: 'PULSÁ CUALQUIER TECLA', tapT: 'TOCÁ LA PANTALLA', load: 'CARGANDO', prod: 'PRODUCCIONES', pres: 'PRESENTA', skip: 'CUALQUIER TECLA: SALTAR' },
  en: { power: 'PRESS ANY KEY', tapT: 'TAP THE SCREEN', load: 'LOADING', prod: 'PRODUCTIONS', pres: 'PRESENTS', skip: 'ANY KEY: SKIP' },
};
const splT = k => (SPLASH_TXT[LANG] || SPLASH_TXT.es)[k];
const easeOut = x => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
const easeBack = x => { x = Math.min(1, Math.max(0, x)); const c = 1.6; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };

// la intro se dibuja al doble de resolución y con color de 15 bits, como el modo 16 BITS de Prophecy
const HD_K = 2, [hdC, hdG] = (() => { const c = document.createElement('canvas'); c.width = W * HD_K; c.height = 224 * HD_K; return [c, c.getContext('2d', { willReadFrequently: true })]; })();
function quant555(d) {
  for (let i = 0; i < d.length; i += 4) { d[i] = (d[i] & 0xf8) | (d[i] >> 5); d[i + 1] = (d[i + 1] & 0xf8) | (d[i + 1] >> 5); d[i + 2] = (d[i + 2] & 0xf8) | (d[i + 2] >> 5); d[i + 3] = 255; }
}

// ---------- sonidos de arranque, sintetizados (originales) ----------
const BootSnd = {
  ir: null, bus: null, o: null,
  // mismo nivel que en Prophecy con el volumen de fábrica
  out(ac) { if (!this.o) { this.o = ac.createGain(); this.o.connect(ac.destination); } this.o.gain.value = .34 * .8 * OPT.sfx / 7; return this.o; },
  // cada logo suena por su propio canal: al saltar o al pasar al siguiente se apaga con un fundido y no se pisan
  open(ac, wet = 0.55, room = 2.8) {
    this.stop(0.25);
    const bus = this.bus = ac.createGain(); bus.connect(this.out(ac));
    this.irs = this.irs || {};
    if (!this.irs[room]) {   // sala: ruido que se apaga (cada canal distinto, así abre en estéreo)
      const len = Math.floor(ac.sampleRate * room), ir = this.irs[room] = ac.createBuffer(2, len, ac.sampleRate);
      for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
    }
    const cv = ac.createConvolver(); cv.buffer = this.irs[room]; const g = ac.createGain(); g.gain.value = wet; cv.connect(g); g.connect(bus);
    return [bus, cv];
  },
  stop(sec = 0.4) {
    const ac = Snd.ac, b = this.bus; if (!ac || !b) return; this.bus = null;
    try { b.gain.cancelScheduledValues(ac.currentTime); b.gain.setValueAtTime(b.gain.value, ac.currentTime); b.gain.linearRampToValueAtTime(0, ac.currentTime + sec); setTimeout(() => { try { b.disconnect(); } catch (e) {} }, sec * 1000 + 200); } catch (e) {}
  },
  // VESTIDOR VIOLETA: un acorde que se abre lento y unas campanas de cristal cuando el rombo se arma
  vv() {
    const ac = Snd.ac; if (!ac) return; const t0 = ac.currentTime + 0.02, [OUT, rv] = this.open(ac);
    const pad = ac.createGain(); pad.gain.setValueAtTime(0, t0); pad.gain.linearRampToValueAtTime(0.16, t0 + 1.6); pad.gain.setValueAtTime(0.16, t0 + 3.6); pad.gain.linearRampToValueAtTime(0, t0 + 5.4);
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(260, t0); lp.frequency.exponentialRampToValueAtTime(2600, t0 + 2.2); lp.Q.value = 0.7;
    lp.connect(pad); pad.connect(OUT); pad.connect(rv);
    [138.6, 207.7, 277.2, 349.2, 415.3, 622.3].forEach((f, i) => {   // C#: raíz, quinta, octava, tercera, quinta, novena
      for (const dt of [-6, 6]) { const o = ac.createOscillator(); o.type = i < 2 ? 'triangle' : 'sawtooth'; o.frequency.value = f; o.detune.value = dt + (i * 3); const g = ac.createGain(); g.gain.value = i < 2 ? 0.5 : 0.18; o.connect(g); g.connect(lp); o.start(t0); o.stop(t0 + 5.6); }
    });
    const sub = ac.createOscillator(), sg = ac.createGain(); sub.type = 'sine'; sub.frequency.setValueAtTime(69, t0); sg.gain.setValueAtTime(0, t0); sg.gain.linearRampToValueAtTime(0.22, t0 + 1.2); sg.gain.linearRampToValueAtTime(0, t0 + 4.8); sub.connect(sg); sg.connect(OUT); sub.start(t0); sub.stop(t0 + 5);
    // campanas al encajar las piezas (cuadro 120 ≈ 1,7 s)
    const tb = t0 + 1.68;
    [[2217, 0.09], [2793, 0.07], [3322, 0.05], [4434, 0.03], [1108, 0.06]].forEach(([f, v], i) => {
      const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, tb + i * 0.035); g.gain.linearRampToValueAtTime(v, tb + i * 0.035 + 0.01); g.gain.exponentialRampToValueAtTime(0.0008, tb + 2.6);
      o.connect(g); g.connect(OUT); g.connect(rv); o.start(tb + i * 0.035); o.stop(tb + 2.7);
    });
  },
  // MANTRIXA: en el espíritu de la pantalla del logo de la primera PlayStation (sonido propio, no el original):
  // dos notas de pad aireado tipo "Spacious Sweep" que se abren lento (sol y después do, una a cada lado),
  // un soplido de vidrio al revés que crece hasta que aparece el logo, una lluvia rápida de campanitas abiertas en estéreo
  // y al final una campana grave y suave, como de flauta, que queda sonando en una sala enorme.
  mx() {
    const ac = Snd.ac; if (!ac) return; const t0 = ac.currentTime + 0.03, [OUT, rv] = this.open(ac, 0.9, 4.2);
    const pan = (node, p) => { if (!ac.createStereoPanner) return node; const sp = ac.createStereoPanner(); sp.pan.value = p; node.connect(sp); return sp; };
    const REV = 1.35;   // el momento en que se ve el logo
    // pad: sierras desafinadas + triángulo, filtro que barre para arriba y vuelve; un poco de aire
    const pad = (f, at, side, v) => {
      const g = ac.createGain(), lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 2.2;
      lp.frequency.setValueAtTime(320, at); lp.frequency.exponentialRampToValueAtTime(2400, at + 1.1); lp.frequency.exponentialRampToValueAtTime(900, at + 3.4);
      g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(v, at + 0.9); g.gain.setValueAtTime(v, at + 2.4); g.gain.exponentialRampToValueAtTime(0.0001, at + 6.2);
      lp.connect(g); const o2 = pan(g, side); o2.connect(OUT); o2.connect(rv);
      [[f, 'sawtooth', -7, 0.32], [f, 'sawtooth', 7, 0.32], [f * 2, 'triangle', 3, 0.22], [f / 2, 'sine', 0, 0.5]].forEach(([ff, ty, dt, gv]) => {
        const o = ac.createOscillator(), og = ac.createGain(); o.type = ty; o.frequency.value = ff; o.detune.value = dt; og.gain.value = gv;
        o.connect(og); og.connect(lp); o.start(at); o.stop(at + 6.4);
      });
      const n = ac.createBufferSource(); n.buffer = Snd.n; n.loop = true; const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f * 6; bp.Q.value = 6;
      const ng = ac.createGain(); ng.gain.setValueAtTime(0, at); ng.gain.linearRampToValueAtTime(v * 0.18, at + 0.8); ng.gain.linearRampToValueAtTime(0, at + 3.5);
      n.connect(bp); bp.connect(ng); ng.connect(lp); n.start(at); n.stop(at + 3.6);
    };
    pad(196.0, t0, -0.45, 0.12);          // sol
    pad(130.8, t0 + 0.95, 0.45, 0.135);    // do, unos tonos más abajo, del otro lado
    // vidrio al revés: soplido que crece y se corta justo cuando aparece el logo, con astillas que se van juntando
    for (const side of [-0.6, 0.6]) {
      const n = ac.createBufferSource(); n.buffer = Snd.n; n.loop = true; n.playbackRate.value = side < 0 ? 0.9 : 1.1;
      const hp = ac.createBiquadFilter(); hp.type = 'bandpass'; hp.Q.value = 0.8; hp.frequency.setValueAtTime(1200, t0 + 0.2); hp.frequency.exponentialRampToValueAtTime(6500, t0 + REV);
      const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t0 + 0.2); g.gain.exponentialRampToValueAtTime(0.06, t0 + REV - 0.02); g.gain.linearRampToValueAtTime(0, t0 + REV + 0.05);
      n.connect(hp); hp.connect(g); const o2 = pan(g, side); o2.connect(OUT); o2.connect(rv); n.start(t0 + 0.2); n.stop(t0 + REV + 0.1);
    }
    for (let i = 0; i < 26; i++) {   // astillas: cada vez más seguidas y más fuertes hasta el logo
      const q = Math.pow(i / 25, 0.55), t = t0 + 0.3 + q * (REV - 0.32), f = 3000 + Math.random() * 5000;
      const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.004 + 0.012 * q, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
      o.connect(g); const o2 = pan(g, Math.random() * 1.6 - 0.8); o2.connect(OUT); o2.connect(rv); o.start(t); o.stop(t + 0.07);
    }
    // campanitas: una lluvia muy rápida, cada una en otro lugar del estéreo
    const bell = (t, f, v, len, side, idx = 3.5) => {
      const c = ac.createOscillator(), m = ac.createOscillator(), mg = ac.createGain(), g = ac.createGain();
      c.type = 'sine'; m.type = 'sine'; c.frequency.value = f; m.frequency.value = f * 3.5;
      mg.gain.setValueAtTime(f * idx, t); mg.gain.exponentialRampToValueAtTime(f * 0.05, t + len * 0.7); m.connect(mg); mg.connect(c.frequency);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      c.connect(g); const o2 = pan(g, side); o2.connect(OUT); o2.connect(rv); c.start(t); m.start(t); c.stop(t + len + 0.05); m.stop(t + len + 0.05);
    };
    [2093, 2637, 3136, 3520, 4186, 4699, 5274, 6272].sort(() => Math.random() - 0.5).forEach((f, i) => bell(t0 + REV + i * 0.038, f, 0.034, 0.55 + Math.random() * 0.35, (i % 2 ? 1 : -1) * (0.25 + Math.random() * 0.6), 2.2));
    // la campana grave del final: ataque lento como de flauta, apenas desafinada a cada lado, que se apaga en la sala
    for (const [f, dl, v] of [[261.6, 0.18, 0.085], [196.0, 0.95, 0.07], [261.6, 1.7, 0.06]]) {
      for (const [dt, side] of [[-5, -0.35], [5, 0.35]]) {
        const t = t0 + REV + dl, c = ac.createOscillator(), m = ac.createOscillator(), mg = ac.createGain(), g = ac.createGain();
        c.type = 'sine'; m.type = 'sine'; c.frequency.value = f; c.detune.value = dt; m.frequency.value = f * 2.01; mg.gain.setValueAtTime(f * 0.9, t); mg.gain.exponentialRampToValueAtTime(f * 0.08, t + 2.5);
        m.connect(mg); mg.connect(c.frequency);
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.09); g.gain.exponentialRampToValueAtTime(v * 0.45, t + 0.8); g.gain.exponentialRampToValueAtTime(0.0001, t + 3.8);
        c.connect(g); const o2 = pan(g, side); o2.connect(OUT); o2.connect(rv); c.start(t); m.start(t); c.stop(t + 3.9); m.stop(t + 3.9);
      }
    }
  },
};

// ---------- la escena ----------
// Los navegadores no dejan sonar nada hasta el primer toque o tecla: si el sonido está bloqueado, espera en negro y el logo arranca junto con su sonido.
const Boot = {
  ph: 'chk', t: 0, T: 0, p: 0, ready: false, imgs: false, snd: {},
  enter() {
    Object.assign(this, { ph: 'chk', t: 0, T: 0, p: 0, ready: false, imgs: false, snd: {}, waitA: 0, go: 0 }); Snd.unlock();
    Promise.all(['vv_emblem', 'mx_logo'].map(k => loadImg(k, 'webp').catch(() => {}))).then(() => {
      this.imgs = true; const L = [...ESSENTIAL]; let n = 0;
      return Promise.all(L.map(([k, e]) => loadImg(k, e).catch(() => {}).then(() => { this.p = ++n / (L.length + 15); })));
    }).then(() => new Promise(ok => Ground.init(0, () => { this.p = Math.min(1, this.p + 1 / (ESSENTIAL.length + 15)); }, ok))).then(() => {
      mkBills(); this.p = 1; this.ready = true;
      loadImg('ground2').then(() => Ground.init(1)).catch(() => {}).then(() => loadImg('ground3')).then(() => Ground.init(2)).catch(() => {});
      Luz.warm([...DRIVERS.flatMap(d => ['lej_' + d.id, 'car_' + d.id]), ...TKEYS, 'p_misc', ...DRIVERS.map(d => 'x_' + d.id), 'emp']); LAZY.forEach(([k, e]) => loadImg(k, e).catch(() => {}));
    });
  },
  audioOn() { return !!(Snd.ac && Snd.ac.state === 'running'); },
  busy() { return this.ph === 'vv' || this.ph === 'mx'; },   // con un logo en pantalla no se hacen trabajos pesados
  update() {
    this.t++; this.T++; const press = In.edge.size > 0 || !!In.tap || In.lastPad >= 0; In.tap = null;
    if (this.ph === 'chk') { if (this.audioOn()) { if (this.imgs) { this.ph = 'vv'; this.t = 0; } } else if (this.t > 12) { this.ph = 'tap'; this.t = 0; } return; }
    if (this.ph === 'tap') { if (press) { Snd.unlock(); this.go = 1; } if ((this.go || this.audioOn()) && this.imgs) { this.ph = 'vv'; this.t = 0; } return; }
    if (this.ph === 'vv') {
      if (!this.snd.vv && this.audioOn() && this.t < 200) { this.snd.vv = true; BootSnd.vv(); }
      if (!this.snd.vv && this.t < 3 && (this.waitA = (this.waitA || 0) + 1) < 20) this.t = 1;   // el logo espera unos cuadros a que el audio termine de despertar
      if (this.t > 340 || (press && this.t > 30)) { this.ph = 'mx'; this.t = 0; BootSnd.stop(press ? 0.3 : 0.8); }
      return;
    }
    if (this.ph === 'mx') {
      if (!this.snd.mx && this.audioOn() && this.t >= 4 && this.t < 160) { this.snd.mx = true; BootSnd.mx(); }
      if (this.t > 330 || (press && this.t > 30)) { this.ph = 'load'; this.t = 0; BootSnd.stop(press ? 0.3 : 1.6); }
      return;
    }
    if (this.ph === 'load' && this.ready) Scene.go(Title);
  },
  draw() {
    const old = G, ph = this.ph; G = hdG; G.setTransform(1, 0, 0, 1, 0, 0); G.globalAlpha = 1; G.globalCompositeOperation = 'source-over'; G.setTransform(HD_K, 0, 0, HD_K, 0, 0); G.imageSmoothingEnabled = false;
    try { if (ph === 'chk') { G.fillStyle = '#000'; G.fillRect(0, 0, W, H); } else if (ph === 'tap' || ph === 'load') this.drawPower(); else if (ph === 'vv') this.drawVV(this.t); else this.drawMX(this.t); if (Scene.fade > 0) box(0, 0, W, H, 0x000000, clamp(Scene.fade / 12, 0, 1)); } finally { G = old; }
    const im = hdG.getImageData(0, 0, hdC.width, hdC.height); quant555(im.data); hdG.putImageData(im, 0, 0); View.src = hdC;
  },
  bar(c) {   // la carga, finita, abajo de todo
    const f = this.p; if (f >= 1) return;
    G.fillStyle = c; G.fillRect(0, H - 1, W * f, 1);
  },
  drawPower() {
    G.fillStyle = '#000'; G.fillRect(0, 0, W, H);
    const cx = W / 2, cy = H / 2 - 10, on = this.ph === 'load';
    // botón de encendido: anillo con su rayita, que respira
    const a = on ? 1 : 0.55 + 0.45 * Math.sin(this.T * 0.06);
    G.save(); G.globalAlpha = a; G.strokeStyle = on ? '#b07cff' : '#8a6ad0'; G.lineWidth = 2.2; G.lineCap = 'round';
    G.beginPath(); G.arc(cx, cy, 11, -Math.PI / 2 + 0.75, Math.PI * 1.5 - 0.75); G.stroke();
    G.beginPath(); G.moveTo(cx, cy - 14); G.lineTo(cx, cy - 3); G.stroke();
    G.shadowColor = '#b07cff'; G.shadowBlur = 10; G.stroke(); G.restore();
    const f = this.p, msg = on ? splT('load') + ' ' + Math.floor(f * 100) + '%' : ((In.dev === 'touch' || (window.matchMedia && matchMedia('(pointer: coarse)').matches)) ? splT('tapT') : splT('power'));
    text(msg, W / 2, cy + 24, on ? 0x9878f8 : (this.T % 60 < 44 ? 0x9878f8 : 0x4428bc), { a: 'c', sh: 0 });
    // barra de carga
    const bw = 120, bx = (W - bw) / 2, by = cy + 38;
    G.fillStyle = 'rgba(120,90,200,0.25)'; G.fillRect(bx, by, bw, 2); G.fillStyle = '#b07cff'; G.fillRect(bx, by, bw * f, 2);
  },
  // VESTIDOR VIOLETA: fundido a blanco, las cuatro piezas del rombo llegan y encajan, destello y el nombre
  drawVV(t) {
    const wk = t < 20 ? 0 : t < 52 ? easeOut((t - 20) / 32) : t > 300 ? 1 - easeOut((t - 300) / 36) : 1;
    const g = Math.round(255 * wk); G.fillStyle = `rgb(${g},${g},${g})`; G.fillRect(0, 0, W, H);
    const im = IMG.vv_emblem, cx = W / 2, cy = H / 2 - 22, S = 92;
    const fade = t > 300 ? 1 - easeOut((t - 300) / 30) : 1;
    if (im && t > 30) {
      const w = S * im.naturalWidth / im.naturalHeight, h = S;
      // piezas: triángulos desde el centro a los lados del rombo (arriba, derecha, abajo, izquierda)
      const P = [[0, -1], [1, 0], [0, 1], [-1, 0]];
      G.save(); G.globalAlpha = fade; G.imageSmoothingEnabled = true;
      P.forEach((d, i) => {
        const k = easeBack((t - 36 - i * 9) / 48); if (k <= 0) return;
        const off = (1 - k) * 120, rot = (1 - k) * (i % 2 ? 1.2 : -1.2);
        G.save(); G.translate(cx + d[0] * off, cy + d[1] * off); G.rotate(rot); G.globalAlpha = fade * Math.min(1, k * 1.5);
        G.beginPath(); G.moveTo(0, 0);
        const c1 = [[-w / 2, -h / 2], [w / 2, -h / 2]], c2 = [[w / 2, -h / 2], [w / 2, h / 2]], c3 = [[w / 2, h / 2], [-w / 2, h / 2]], c4 = [[-w / 2, h / 2], [-w / 2, -h / 2]];
        const cc = [c1, c2, c3, c4][i]; G.lineTo(cc[0][0] * 1.02, cc[0][1] * 1.02); G.lineTo(cc[1][0] * 1.02, cc[1][1] * 1.02); G.closePath(); G.clip();
        G.drawImage(im, -w / 2, -h / 2, w, h); G.restore();
      });
      // destello al encajar
      if (t >= 118 && t < 160) {
        const k = 1 - (t - 118) / 42;
        G.globalCompositeOperation = 'lighter'; G.globalAlpha = k * 0.9 * fade;
        const rg = G.createRadialGradient(cx, cy, 2, cx, cy, 70); rg.addColorStop(0, 'rgba(255,255,255,1)'); rg.addColorStop(0.3, 'rgba(220,180,255,0.6)'); rg.addColorStop(1, 'rgba(255,255,255,0)');
        G.fillStyle = rg; G.fillRect(cx - 80, cy - 80, 160, 160);
        for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + t * 0.02, L = 30 + (t - 118) * 2.2; G.fillStyle = 'rgba(200,160,255,' + (0.7 * k) + ')'; G.save(); G.translate(cx, cy); G.rotate(a); G.fillRect(0, -0.5, L, 1); G.restore(); }
        G.globalCompositeOperation = 'source-over';
      }
      G.restore();
    }
    // el nombre: letras que se juntan, en violeta oscuro sobre el blanco
    if (t > 130) {
      const k = easeOut((t - 130) / 60), sp = lerp(9, 2.2, k), a = Math.min(1, (t - 130) / 40) * fade;
      this.spaced('VESTIDOR VIOLETA', cx, cy + S / 2 + 20, sp, 'bold 13px Arial, Helvetica, sans-serif', `rgba(64,22,120,${a})`);
      if (t > 170) this.spaced(splT('prod'), cx, cy + S / 2 + 36, 3.2, '9px Arial, Helvetica, sans-serif', `rgba(110,80,160,${Math.min(1, (t - 170) / 40) * fade})`);
    }
    this.bar(wk > 0.5 ? 'rgba(120,80,200,0.5)' : 'rgba(176,124,255,0.6)');
  },
  // MANTRIXA: el logo cromado aparece de golpe, lo cruza un brillo y suena el coro
  // MANTRIXA sale de una neblina fría: la niebla se espesa, el logo aparece desenfocado y entra en foco,
  // la bruma se abre y queda un velo finito que se mueve lento. Sobrio, sin rebotes.
  drawMX(t) {
    G.fillStyle = '#000'; G.fillRect(0, 0, W, H);
    const im = IMG.mx_logo, cx = W / 2, cy = H / 2 - 10, ss = (a, b, x) => { const q = clamp((x - a) / (b - a), 0, 1); return q * q * (3 - 2 * q); };
    const fade = 1 - ss(280, 326, t), fogA = ss(0, 40, t) * (1 - 0.62 * ss(95, 200, t)) * fade;
    this.fog(t, cy, fogA * 0.75, 0.22, 1);           // bruma de atrás
    if (im) {
      const w = Math.min(W - 28, 210) * (1.05 - 0.05 * ss(10, 170, t)), h = w * im.naturalHeight / im.naturalWidth;
      const reveal = ss(28, 96, t) * fade, focus = ss(58, 118, t);
      const c = this.mxCanvas(im, w, h, t), blur = (1 - focus) * 7;
      G.save(); G.imageSmoothingEnabled = true;
      if (blur > 0.3) {   // desenfocado: filtro de verdad donde hay, si no varias copias corridas en ronda
        G.globalAlpha = reveal * (1 - focus * 0.6);
        if (FILTER_OK) { G.filter = `blur(${(blur * HD_K).toFixed(1)}px)`; G.drawImage(c, cx - w / 2, cy - h / 2, w, h); G.filter = 'none'; }
        else { G.globalAlpha /= 6; for (let k = 0; k < 8; k++) { const an = k / 8 * Math.PI * 2; G.drawImage(c, cx - w / 2 + Math.cos(an) * blur, cy - h / 2 + Math.sin(an) * blur * 0.6, w, h); } }
      }
      G.globalAlpha = reveal * focus; G.drawImage(c, cx - w / 2, cy - h / 2, w, h);
      G.restore();
    }
    this.fog(t, cy, fogA * 0.55 * (1 - 0.7 * ss(80, 170, t)), -0.35, 2);   // bruma de adelante, que se abre
    const pa = ss(140, 190, t) * fade;
    if (pa > 0) this.spaced(splT('pres'), cx, cy + 34, 4.2, 'bold 10px Arial, Helvetica, sans-serif', `rgba(160,190,240,${pa * 0.9})`);
    this.bar('rgba(90,140,255,0.5)');
  },
  // neblina: manchas suaves azuladas en una tira que se repite y se desliza
  fog(t, cy, a, spd, seed) {
    if (a <= 0.01) return;
    const key = '_fog' + seed;
    if (!this[key]) {
      const c = document.createElement('canvas'), fw = 640, fh = 260; c.width = fw; c.height = fh; const g = c.getContext('2d');
      let r = seed * 9301 + 49297; const rn = () => { r = (r * 9301 + 49297) % 233280; return r / 233280; };
      for (let i = 0; i < 110; i++) {
        const x = rn() * fw, y = fh * (0.36 + rn() * 0.28), rad = 28 + rn() * 52, al = 0.05 + rn() * 0.08;
        for (const dx of [-fw, 0, fw]) {
          const gr = g.createRadialGradient(x + dx, y, 0, x + dx, y, rad); gr.addColorStop(0, `rgba(150,170,215,${al})`); gr.addColorStop(1, 'rgba(150,170,215,0)');
          g.fillStyle = gr; g.fillRect(x + dx - rad, y - rad, rad * 2, rad * 2);
        }
      }
      // que se pierda arriba y abajo (sin bordes)
      const vg = g.createLinearGradient(0, 0, 0, fh); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(0.3, 'rgba(0,0,0,1)'); vg.addColorStop(0.7, 'rgba(0,0,0,1)'); vg.addColorStop(1, 'rgba(0,0,0,0)');
      g.globalCompositeOperation = 'destination-in'; g.fillStyle = vg; g.fillRect(0, 0, fw, fh); g.globalCompositeOperation = 'source-over';
      this[key] = c;
    }
    const c = this[key], sc = 0.5, fw = c.width * sc, fh = c.height * sc, off = ((t * spd) % fw + fw) % fw;
    G.save(); G.globalAlpha = Math.min(1, a); G.imageSmoothingEnabled = true;
    for (let x = -off - fw; x < W + fw; x += fw) G.drawImage(c, x, cy - fh / 2 + Math.sin(t * 0.01 + seed) * 3, fw, fh);
    G.restore();
  },
  // el logo con un brillo lento y suave que lo cruza una sola vez (solo sobre las letras)
  mxCanvas(im, w, h, t) {
    const c = this._mx || (this._mx = document.createElement('canvas')), s = 2, cw = Math.ceil(w * s), ch = Math.ceil(h * s);
    if (c.width !== cw || c.height !== ch) { c.width = cw; c.height = ch; }
    const g = c.getContext('2d'); g.clearRect(0, 0, cw, ch); g.globalCompositeOperation = 'source-over'; g.drawImage(im, 0, 0, cw, ch);
    const p = (t - 150) / 80;
    if (p > 0 && p < 1.3) {
      g.globalCompositeOperation = 'source-atop';
      const x = lerp(-0.3, 1.3, p) * cw, gr = g.createLinearGradient(x - cw * 0.16, 0, x + cw * 0.16, ch * 0.3);
      gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(225,235,255,0.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.fillRect(0, 0, cw, ch); g.globalCompositeOperation = 'source-over';
    }
    return c;
  },
  spaced(str, cx, y, sp, font, col) {
    G.save(); G.font = font; G.fillStyle = col; G.textBaseline = 'middle';
    const ws = [...str].map(ch => G.measureText(ch).width), tot = ws.reduce((a, b) => a + b, 0) + sp * (ws.length - 1);
    let x = cx - tot / 2; [...str].forEach((ch, i) => { G.fillText(ch, x, y); x += ws[i] + sp; });
    G.restore();
  },
};
