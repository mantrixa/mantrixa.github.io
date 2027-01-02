// ADDICTION · la radio
// 1) en los menús suena el estribillo de cada tema en loop: 16 compases exactos (music/e01…e16)
// 2) en carrera las dieciséis radios arrancan juntas, desde el principio del tema, y siguen al aire: si cambiás, la otra ya va por el minuto que va tu carrera
// 3) el cambio es de dial: lo que sonaba se cierra, sisea la estática y la radio nueva se abre
'use strict';
const BAR = i => 240 / RADIO[i].bpm, PADL = .25, LOOP = i => 16 * BAR(i);
const MUDO = 'data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQIAAACAgA==';
const una = (e, ev, ms = 20000) => new Promise((ok, no) => { const fin = (f, v) => () => { clearTimeout(t); e.removeEventListener(ev, a); e.removeEventListener('error', b); f(v); }, a = fin(ok), b = fin(no, 'error'), t = setTimeout(fin(no, 'tarde'), ms); e.addEventListener(ev, a); e.addEventListener('error', b); });
const Radio = {
  i: -1, want: false, ld: false, held: 0, xmas: 0, url: {}, raw: {}, buf: {}, use: [], lru: [], src: null, p0: 0, t0: 0, bz: -1, tr: 1, cr: 1, stopT: 0,
  tm: 0, alfin: null, esp: null,   // tm: suena un tema entero (menús y disco) · alfin: qué hacer cuando termina
  D: [], k: 0, tk: 0, vivo: 0, on: 0, clk: 0, corre: 0, prev: 0, sis: 0, rng: 0, last: 0, lista: 0,   // D: dos reproductores para poder cruzar una radio con otra · clk: por qué segundo va la carrera
  init() {
    this.D = [0, 1].map(() => { const e = new Audio(); e.preload = 'auto'; const d = { e, u: '', g: null, f: null }; e.addEventListener('ended', () => { if (d === this.D[this.k] && (this.vivo || this.on) && this.want) { if (this.on && this.alfin) { this.alfin(); return; } e.currentTime = 0; e.play().catch(() => {}); } }); return d; });
    fetch('music/' + RADIO[0].f + '.mp3', { headers: { Range: 'bytes=0-1' } }).then(r => { this.rng = r.status === 206 ? 1 : 0; r.body?.cancel?.().catch?.(() => {}); }).catch(() => {});   // si el sitio deja pedir pedazos, el tema suena sin bajarlo entero
  },
  get e() { return this.D[this.k].e; },
  wire() {
    const a = Snd.ac; try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* solo en iPhone: suena aunque esté en silencio */ }
    const G1 = (v, to) => { const g = a.createGain(); g.gain.value = v; g.connect(to); return g; };
    for (const d of this.D) try { const n = a.createMediaElementSource(d.e); d.g = G1(0, Snd.lp); d.f = a.createBiquadFilter(); d.f.type = 'lowpass'; d.f.frequency.value = 20000; n.connect(d.f); d.f.connect(d.g); } catch (e) { d.g = d.f = null; }
    this.gN = G1(0, Snd.m); this.fN = a.createBiquadFilter(); this.fN.type = 'bandpass'; this.fN.Q.value = .7; this.fN.frequency.value = 2400; this.fN.connect(this.gN); const s = a.createBufferSource(); s.buffer = Snd.n; s.loop = true; s.connect(this.fN); s.start(); this.gW = G1(0, Snd.m); this.oW = a.createOscillator(); this.oW.frequency.value = 900; this.oW.connect(this.gW); this.oW.start();
  },
  // primer toque: habilita los reproductores (en el teléfono solo se puede desde un toque) y arranca lo que estaba esperando
  kick() { if (!this.ul && this.D.length && !this.vivo && !this.on) { this.ul = 1; for (const d of this.D) try { d.u = ''; d.e.src = MUDO; d.e.play().catch(() => { this.ul = 0; }); } catch (e) { this.ul = 0; } } if (this.esp) { const q = this.esp; this.esp = null; this.toca(...q); return; } if (this.want && !this.held) { if (this.vivo || this.on) { if (this.e.paused && !this.ld) { if (this.lista || this.on) this.e.play().catch(() => {}); else this.sint(this.i, !this.corre); } } else this.begin(); } },
  get(f) { return fetch('music/' + f + '.mp3').then(r => (r.ok ? r : Promise.reject(r.status))); },
  fetch(i) {   // el tema entero en memoria · se guardan los últimos cuatro
    this.lru = [i, ...this.lru.filter(k => k !== i)]; for (const k of this.lru.splice(4)) { const p = this.url[k]; delete this.url[k]; p?.then(u => { if (!this.D.some(d => d.u === u)) URL.revokeObjectURL(u); }).catch(() => {}); }
    return this.url[i] ||= this.get(RADIO[i].f).then(r => r.blob()).then(b => URL.createObjectURL(b)).catch(e => { delete this.url[i]; throw e; });
  },
  file(i) { return this.rng && !this.url[i] ? Promise.resolve('music/' + RADIO[i].f + '.mp3') : this.fetch(i); },
  loop(i) {   // el estribillo ya decodificado · se guardan pocos porque ocupan memoria
    this.use = [i, ...this.use.filter(k => k !== i)].slice(0, 3); for (const k in this.buf) if (!this.use.includes(+k)) delete this.buf[k]; if (this.buf[i]) return Promise.resolve(this.buf[i]); if (!Snd.ac) return Promise.reject(0);
    return (this.raw[i] ||= this.get('e' + RADIO[i].f.slice(1)).then(r => r.arrayBuffer()).catch(e => { delete this.raw[i]; throw e; })).then(b => new Promise((ok, no) => { const p = Snd.ac.decodeAudioData(b.slice(0), ok, no); p?.catch?.(no); })).then(b => { if (this.use.includes(i)) this.buf[i] = b; return b; });
  },
  warm(i) { i = (i + RADIO.length) % RADIO.length; if (!this.raw[i]) (this.raw[i] = this.get('e' + RADIO[i].f.slice(1)).then(r => r.arrayBuffer())).catch(() => { delete this.raw[i]; }); },
  // el tema que vas a correr, listo desde antes de largar
  pre(i) { i = (i + RADIO.length) % RADIO.length; const d = this.D[1 - this.k]; if (this.vivo || this.on) return; this.file(i).then(u => { if (!this.vivo && d.u !== u && d !== this.D[this.k]) { d.e.src = d.u = u; d.e.load(); } }).catch(() => {}); },

  // ---------- menús: el estribillo en loop ----------
  play(i) {
    i = (i + RADIO.length) % RADIO.length; this.want = true; this.held = 0; this.xmas = 0; this.prev = 0; if (this.stopT) { this.stopT = 0; this.rate(1); } if (this.i === i && !this.vivo && (this.src || this.on || this.ld)) return;
    this.cierra(.22); this.halt(1); this.tm = 0; this.alfin = null; this.esp = null; this.i = i; this.ld = true; this.cr = 1; if (Snd.ac) this.begin(); else this.warm(i);
  },
  begin() {
    const i = this.i; if (i < 0 || this.src || this.on || this.vivo || !Snd.ac || this.bz === i) return; this.bz = i;
    this.loop(i).then(b => { if (this.bz === i) this.bz = -1; if (this.i !== i || !this.want || this.src || this.on || this.vivo) return; this.ld = false; if (!this.held) this.spin(b); }).catch(() => { if (this.bz === i) this.bz = -1; if (this.i === i && this.want && !this.src && !this.on && !this.vivo) this.plain(i); });
  },
  spin(b) { const a = Snd.ac, s = a.createBufferSource(), L = LOOP(this.i), t = a.currentTime, n = a.createGain(), g = n.gain; n.connect(Snd.lp); s.vol = g; s.buffer = b; s.loop = true; s.loopStart = PADL; s.loopEnd = PADL + L; s.playbackRate.value = this.cr; s.connect(n); g.setValueAtTime(0, t); g.linearRampToValueAtTime(1, t + .02); s.start(t, PADL + this.p0 % L); this.src = s; this.t0 = t; },
  plain(i) {   // sin el loop (navegador viejo o sin red): el tema entero, desde el estribillo
    const tk = ++this.tk, d = this.D[this.k ^= 1]; this.fetch(i).then(async u => { if (tk !== this.tk) return; d.e.src = d.u = u; await una(d.e, 'loadedmetadata'); if (tk !== this.tk || !this.want || this.vivo) return; d.e.currentTime = BAR(i) * CUE[i][0]; this.on = 1; this.ld = false; this.abre(d, .05); return d.e.play(); }).catch(() => { this.ld = false; });
  },

  // ---------- un tema entero, desde t segundos: el menú (Pasaje Orbital, en loop) y el disco ----------
  toca(i, t = 0, cb = null) {
    i = (i + RADIO.length) % RADIO.length; const tk = ++this.tk; this.want = true; this.held = 0; this.prev = 0; this.xmas = 0; this.stopT = 0; this.tr = 1; this.cierra(.3); if (this.src) { const s = this.src; this.src = null; try { s.stop(Snd.ac.currentTime + .34); } catch (e) { /* */ } } if (this.sis) this.siseo(0); this.muffle(false); this.bz = -1; this.vivo = 0; this.on = 0; this.tm = 1; this.p0 = 0; this.i = i; this.ld = true; this.cr = 1; this.alfin = cb; this.clk = t; this.esp = null;
    if (!Snd.ac || Snd.ac.state !== 'running') { this.esp = [i, t, cb]; if (!Snd.ac) return; } const d = this.D[this.k ^= 1];
    this.pon(d, i, tk).catch(e => { if ((e === 'error' || e?.name === 'NotSupportedError') && this.rng && tk === this.tk) { this.rng = 0; d.u = ''; return this.pon(d, i, tk); } throw e; }).then(ok => { if (!ok || tk !== this.tk) return; this.esp = null; this.ld = false; this.on = 1; if (this.held) { d.e.pause(); return; } this.abre(d, .06); }).catch(() => { if (tk === this.tk) { this.ld = false; this.esp = [i, t, cb]; } });
  },
  fondo() { if (this.tm && this.i === ORBITAL && this.want && !this.held && !this.alfin && !this.xmas) return; this.toca(ORBITAL); },
  salta(t) { const e = this.e; if ((this.on || this.vivo) && e.duration > 1) { e.currentTime = clamp(t, 0, e.duration - .5); this.clk = e.currentTime; } },
  ahora() { const e = this.D.length && (this.on || this.vivo) ? this.e : null; return e && e.duration > 1 && isFinite(e.duration) ? [e.currentTime, e.duration] : [0, 0]; },

  // ---------- carrera: las dieciséis al aire ----------
  largada(i) { this.want = true; this.held = 0; this.prev = 0; this.xmas = 0; this.stopT = 0; this.tr = 1; this.clk = 0; this.corre = 0; this.sint(i, 1); },
  // sintoniza: lo que sonaba se cierra, sisea el dial y entra la otra en el minuto que va · ya: sin estática (la largada)
  sint(i, ya = 0) {
    i = (i + RADIO.length) % RADIO.length; const tk = ++this.tk; this.want = true; this.xmas = 0; this.stopT = 0; this.tm = 0; this.alfin = null; this.esp = null; this.cierra(ya ? .3 : .34); if (this.src) { const s = this.src; this.src = null; this.p0 = 0; try { s.stop(Snd.ac.currentTime + .4); } catch (e) { /* */ } } this.bz = -1; this.on = 0; this.vivo = 1; this.i = i; this.ld = true; this.lista = 0; this.cr = 1; if (!ya) this.siseo(1); const d = this.D[this.k ^= 1], t1 = performance.now() + (ya ? 0 : 420);
    this.pon(d, i, tk).catch(e => { if ((e === 'error' || e?.name === 'NotSupportedError') && this.rng && tk === this.tk) { this.rng = 0; d.u = ''; return this.pon(d, i, tk); } throw e; }).then(async ok => { const q = t1 - performance.now(); if (ok && q > 0) await new Promise(r => setTimeout(r, q));   // si el sitio no deja sonar el archivo suelto, se baja entero
      if (!ok || tk !== this.tk) return; this.ld = false; this.siseo(0); if (this.held) { d.e.pause(); return; } const t = this.seg(d.e); if (this.corre && !this.prev && Math.abs(d.e.currentTime - t) > .35) d.e.currentTime = t; this.lista = this.corre = 1; this.abre(d, ya ? .03 : .55);
    }).catch(() => { if (tk === this.tk) { this.ld = false; this.siseo(0); } });
  },
  seg(e) { const n = e.duration; return n > 1 && isFinite(n) ? this.clk % n : this.clk; },   // cuando un tema se termina, vuelve a empezar
  // arranca mudo (en el teléfono no carga nada hasta que se le da play), se para en su minuto y queda listo para abrirse
  async pon(d, i, tk) {
    const e = d.e, u = await this.file(i); if (tk !== this.tk) return 0; if (d.g) { d.g.gain.cancelScheduledValues(0); d.g.gain.value = 0; } else e.volume = 0; if (d.u !== u) e.src = d.u = u; try { e.preservesPitch = true; e.playbackRate = 1; } catch (x) { /* */ } const p = e.play(); p.catch(() => {});
    if (e.readyState < 1) await una(e, 'loadedmetadata'); if (tk !== this.tk) return 0; const t = this.seg(e); if (Math.abs(e.currentTime - t) > .06) { const q = una(e, 'seeked'); e.currentTime = t; await q; if (tk !== this.tk) return 0; } await p; return 1;
  },
  // abre o cierra una radio: volumen y filtro a la vez
  abre(d, s) { if (!d.g) { d.e.volume = Math.pow(OPT.mus / 10, 1.5); return; } const t = Snd.ac.currentTime, g = d.g.gain, f = d.f.frequency; g.cancelScheduledValues(0); f.cancelScheduledValues(0); g.setValueAtTime(s < .1 ? 0 : .25, t); g.linearRampToValueAtTime(1, t + s); f.setValueAtTime(s < .1 ? 20000 : 420, t); if (s >= .1) f.exponentialRampToValueAtTime(20000, t + s * 1.5); },
  cierra(s) {
    if (this.src && Snd.ac) { const t = Snd.ac.currentTime, g = this.src.vol; g.cancelScheduledValues(0); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0, t + s); }
    for (const d of this.D) { if (d.e.paused) continue; if (d.g) { const t = Snd.ac.currentTime, g = d.g.gain, f = d.f.frequency; g.cancelScheduledValues(0); f.cancelScheduledValues(0); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0, t + s); f.setValueAtTime(Math.max(60, f.value), t); f.exponentialRampToValueAtTime(260, t + s); } const tk = this.tk; setTimeout(() => { if (d !== this.D[this.k] || !this.want || (!this.vivo && !this.on)) d.e.pause(); }, s * 1000 + 40); }
  },
  siseo(on) { if (!this.gN) return; const t = Snd.ac.currentTime; this.sis = on; this.gN.gain.cancelScheduledValues(0); this.gN.gain.setTargetAtTime(on ? .2 : 0, t, on ? .03 : .12); this.gW.gain.cancelScheduledValues(0); this.gW.gain.setTargetAtTime(on ? .022 : 0, t, on ? .06 : .05); },
  // el menú de la radio con la carrera parada: se escucha cada una desde el minuto que va la carrera, y al volver sigue desde ahí
  menu(on) { if (on) { this.prev = 1; if (this.held) { this.held = 0; this.sint(this.i); } return; } this.prev = 0; if (this.xmas) return; if (this.ld || Math.abs(this.e.currentTime - this.seg(this.e)) < 1.2) return; this.sint(this.i); },

  // corta todo lo que suena · q: sin tocar lo que se está cerrando solo
  halt(q) { this.tk++; if (this.src) { const s = this.src; this.src = null; try { s.stop(q && Snd.ac ? Snd.ac.currentTime + .24 : 0); } catch (e) { /* ya paró */ } } if (!q) for (const d of this.D) { d.e.pause(); if (d.g) { d.g.gain.cancelScheduledValues(0); d.g.gain.value = 0; } } if (this.sis) this.siseo(0); this.vivo = 0; this.on = 0; this.p0 = 0; this.bz = -1; this.ld = false; },
  pos() { return this.src ? this.p0 + Math.max(0, Snd.ac.currentTime - this.t0) * this.cr : this.p0; },
  rate(v) { if (this.src) { this.p0 = this.pos(); this.t0 = Math.max(this.t0, Snd.ac.currentTime); try { this.src.playbackRate.setValueAtTime(Math.max(.02, v), Snd.ac.currentTime); } catch (e) { /* */ } } if (this.on || this.vivo) try { this.e.preservesPitch = v === 1; this.e.playbackRate = Math.max(.08, v); } catch (e) { /* */ } this.cr = v; },
  slow(on) { this.tr = on ? .72 : 1; }, drag() { if (this.stopT > 0 || this.tr === this.cr) return; this.rate(Math.abs(this.tr - this.cr) < .012 ? this.tr : this.cr + (this.tr - this.cr) * .12); },
  stop() { this.want = false; this.tm = 0; this.esp = null; this.halt(); },
  pause(p) {
    if (p) { if (this.held) return; this.held = 1; this.prev = 0; if (this.src) { this.p0 = this.pos(); try { this.src.stop(); } catch (e) { /* */ } this.src = null; } if (this.sis) this.siseo(0); if (this.vivo || this.on) { const d = this.D[this.k]; if (d.g) d.g.gain.setTargetAtTime(0, Snd.ac.currentTime, .03); setTimeout(() => { if (this.held) for (const q of this.D) q.e.pause(); }, 130); } return; }
    if (!this.held) return; this.held = 0; if (!this.want) return; if (this.vivo || this.on) { if (this.vivo && !this.lista) { this.sint(this.i, !this.corre); return; } const d = this.D[this.k]; d.e.play().then(() => { if (!this.held) this.abre(d, .05); }).catch(() => {}); } else this.begin();
  },
  // frenada de vinilo
  brake(sec = 1.6) { this.stopT = this.stopM = sec * 60; },
  tick() {
    const n = performance.now(), dt = Math.min(.25, (n - this.last) / 1000); this.last = n; if (this.vivo && this.corre && !this.held && !this.prev) this.clk += dt;
    if (this.sis && Scene.t % 4 === 0) { const t = Snd.ac.currentTime; this.fN.frequency.setTargetAtTime(rnd(700, 5200), t, .03); this.oW.frequency.setTargetAtTime(rnd(320, 2600), t, .07); }
    if (this.stopT > 0) { this.stopT--; this.rate(this.stopT / this.stopM); if (this.stopT <= 0) { this.stop(); this.cr = 1; } } this.drag(); if (this.xmas) this.jingle();
  },
  muffle(on) { if (Snd.ac) Snd.lp.frequency.setTargetAtTime(on ? 420 : 20000, Snd.ac.currentTime, on ? .03 : .25); },
  live() { return this.src ? Snd.ac.state === 'running' : this.on || this.vivo ? !this.e.paused : false; },
  beat() { if (this.i < 0 || !this.live()) return (performance.now() / 1000) * 2.1; return (this.src ? this.pos() : this.e.currentTime) * RADIO[this.i].bpm / 60; },
  pulse() { const b = this.beat() % 1; return Math.pow(1 - b, 2); },
  // las dos radios a la vez: villancico (melodía tradicional de 1857)
  carol() { this.want = false; this.halt(); this.xmas = 1; this.xt = 0; },
  jingle() { const M = 'E1E1E2E1E1E2E1G1C1D1E4F1F1F1F1F1E1E1E1E1D1D1E1D2G2E1E1E2E1E1E2E1G1C1D1E4F1F1F1F1F1E1E1E1G1G1F1D1C4', FQ = { C: 523, D: 587, E: 659, F: 698, G: 784 }; if (!this.xq) { this.xq = []; let t = 0; for (const m of M.matchAll(/([A-G])(\d)/g)) { const l = m[2] === '4' ? 4 : m[2] === '2' ? 2 : 1; this.xq.push([t, FQ[m[1]], l]); t += l; } this.xl = t; } const st = 60 / 200 * 60, k = Math.floor(this.xt / st), kp = Math.floor((this.xt - 1) / st); if (k !== kp) { const p = k % this.xl; for (const n of this.xq) if (n[0] === p) { Snd.tone(n[1], .22 * n[2], { v: .3 }); Snd.tone(n[1] * 2, .12, { v: .1, w: 'triangle' }); } Snd.noise(.05, { f: 7000, v: .16 }); if (p % 4 === 0) Snd.tone(130, .2, { v: .3, w: 'triangle' }); if (p % 4 === 2) Snd.tone(196, .2, { v: .25, w: 'triangle' }); } this.xt++; },
};
