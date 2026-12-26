// ADDICTION · la radio: cada tema entra por el estribillo
// 1) el estribillo es un loop corto y exacto de 16 compases (music/e01…e15): carga enseguida y no se corta al dar la vuelta
// 2) en carrera, cuando termina una vuelta del loop sigue el tema entero desde el primer drop, y al llegar a la salida vuelve al estribillo
'use strict';
const BAR = i => 240 / RADIO[i].bpm, PADL = .25, LOOP = i => 16 * BAR(i);
const MUDO = 'data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQIAAACAgA==';
const Radio = {
  el: null, i: -1, url: {}, raw: {}, buf: {}, use: [], want: false, ld: false, node: null, gL: null, gS: null, song: 0, on: 0, hs: 0, src: null, p0: 0, t0: 0, stopT: 0, xmas: 0, held: 0, cool: 0, bz: -1, hu: -1, lu: null,
  init() { this.el = new Audio(); this.el.preload = 'auto'; this.el.addEventListener('ended', () => { if (this.on) this.again(); }); },
  wire() {
    const a = Snd.ac; try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* solo en iPhone: suena aunque esté en silencio */ }
    this.gL = a.createGain(); this.gL.connect(Snd.lp); this.gS = a.createGain(); this.gS.gain.value = 0; this.gS.connect(Snd.lp); try { this.node = a.createMediaElementSource(this.el); this.node.connect(this.gS); } catch (e) { this.node = null; }
  },
  // primer toque: habilita el reproductor (en el teléfono solo se puede desde un toque) y arranca lo que estaba esperando
  kick() { if (!this.ul && this.el && !this.on && !this.hs) { this.ul = 1; try { this.el.src = MUDO; this.el.play().catch(() => { this.ul = 0; }); } catch (e) { this.ul = 0; } } if (this.want && !this.held) { if (this.on) { if (this.el.paused) this.el.play().catch(() => {}); } else this.begin(); } },
  get(f) { return fetch('music/' + f + '.mp3').then(r => (r.ok ? r : Promise.reject(r.status))); },
  fetch(i) { return this.url[i] ||= this.get(RADIO[i].f).then(r => r.blob()).then(b => URL.createObjectURL(b)).catch(e => { delete this.url[i]; throw e; }); },
  loop(i) {   // el estribillo ya decodificado · se guardan pocos porque ocupan memoria
    this.use = [i, ...this.use.filter(k => k !== i)].slice(0, 3); for (const k in this.buf) if (!this.use.includes(+k)) delete this.buf[k]; if (this.buf[i]) return Promise.resolve(this.buf[i]); if (!Snd.ac) return Promise.reject(0);
    return (this.raw[i] ||= this.get('e' + RADIO[i].f.slice(1)).then(r => r.arrayBuffer()).catch(e => { delete this.raw[i]; throw e; })).then(b => new Promise((ok, no) => { const p = Snd.ac.decodeAudioData(b.slice(0), ok, no); p?.catch?.(no); })).then(b => { if (this.use.includes(i)) this.buf[i] = b; return b; });
  },
  warm(i) { i = (i + 15) % 15; if (!this.raw[i]) (this.raw[i] = this.get('e' + RADIO[i].f.slice(1)).then(r => r.arrayBuffer())).catch(() => { delete this.raw[i]; }); },
  // song: en carrera, detrás del estribillo viene el tema entero
  play(i, song = 0) {
    i = (i + 15) % 15; this.want = true; this.held = 0; this.xmas = 0; if (this.stopT) { this.stopT = 0; this.rate(1); } this.song = song ? 1 : 0; if (this.i === i && (this.src || this.on) && !this.ld) { if (song) this.fetch(i).catch(() => {}); return; }
    this.halt(); this.i = i; this.ld = true; this.cr = 1; if (Snd.ac) this.begin(); else this.warm(i); if (song) this.fetch(i).catch(() => {});
  },
  begin() {
    const i = this.i; if (i < 0 || this.src || this.on || !Snd.ac || this.bz === i) return; this.bz = i;
    this.loop(i).then(b => { if (this.bz === i) this.bz = -1; if (this.i !== i || !this.want || this.src || this.on) return; this.ld = false; if (!this.held) this.spin(b); }).catch(() => { if (this.bz === i) this.bz = -1; if (this.i === i && this.want && !this.src && !this.on) this.plain(i); });
  },
  spin(b, at = 0) {   // el loop, desde donde había quedado
    const a = Snd.ac, s = a.createBufferSource(), L = LOOP(this.i), t = Math.max(a.currentTime, at); s.buffer = b; s.loop = true; s.loopStart = PADL; s.loopEnd = PADL + L; s.playbackRate.value = this.cr; s.connect(this.gL); this.gL.gain.cancelScheduledValues(0); this.gL.gain.setValueAtTime(at ? 1 : 0, t); if (!at) this.gL.gain.linearRampToValueAtTime(1, t + .012); s.start(t, PADL + this.p0 % L); this.src = s; this.t0 = t;
  },
  plain(i) {   // sin el loop (navegador viejo o sin red): el tema entero, desde el mismo estribillo
    this.fetch(i).then(u => { if (this.i !== i || !this.want || this.src || this.on) return; const e = this.el; e.src = u; e.playbackRate = this.cr = 1; e.onloadedmetadata = () => { e.currentTime = BAR(i) * CUE[i][0]; }; this.ld = false; this.on = 1; if (this.gS) this.gS.gain.value = 1; return e.play(); }).catch(() => { this.ld = false; });
  },
  // corta todo lo que suena
  halt() { if (this.src) { try { this.src.stop(); this.src.disconnect(); } catch (e) { /* ya paró */ } this.src = null; } if (this.on || this.hs) { this.el.pause(); this.el.onloadedmetadata = null; } if (this.gS) { this.gS.gain.cancelScheduledValues(0); this.gS.gain.value = 0; } this.on = 0; this.hs = 0; this.p0 = 0; this.bz = -1; },
  pos() { return this.src ? this.p0 + Math.max(0, Snd.ac.currentTime - this.t0) * this.cr : this.p0; },
  rate(v) { if (this.src) { this.p0 = this.pos(); this.t0 = Math.max(this.t0, Snd.ac.currentTime); try { this.src.playbackRate.setValueAtTime(Math.max(.02, v), Snd.ac.currentTime); } catch (e) { /* */ } } if (this.on) { try { this.el.preservesPitch = v === 1; this.el.playbackRate = Math.max(.08, v); } catch (e) { /* */ } } this.cr = v; },
  tr: 1, cr: 1, slow(on) { this.tr = on ? .72 : 1; }, drag() { if (this.stopT > 0 || this.tr === this.cr) return; this.rate(Math.abs(this.tr - this.cr) < .012 ? this.tr : this.cr + (this.tr - this.cr) * .12); },
  stop() { this.want = false; this.halt(); },
  pause(p) { if (p) { if (this.held) return; this.held = 1; if (this.src) { this.p0 = this.pos(); try { this.src.stop(); } catch (e) { /* */ } this.src = null; } if (this.hs) { this.hs = 0; } this.el.pause(); } else { this.held = 0; if (!this.want) return; if (this.on) this.el.play().catch(() => {}); else this.begin(); } },
  // frenada de vinilo
  brake(sec = 1.6) { this.stopT = this.stopM = sec * 60; },
  tick() {
    if (this.stopT > 0) { this.stopT--; this.rate(this.stopT / this.stopM); if (this.stopT <= 0) { this.stop(); this.cr = 1; } } this.drag(); if (this.xmas) this.jingle(); else if (this.want && !this.held) this.link();
  },
  // enganche del loop con el tema entero: el tema arranca mudo un rato antes, se acomoda al pulso y entra justo en el uno
  link() {
    const i = this.i, e = this.el, ac = Snd.ac; if (i < 0 || !ac) return;
    if (this.on) { const out = CUE[i][2] * BAR(i), d = out - e.currentTime; if (this.src || e.paused || this.cr !== 1) return; if (d < .5 && d > -2 && this.buf[i]) { this.p0 = 0; const t = ac.currentTime + Math.max(.02, d); this.swap(t, 0); } else if (d < 9) this.loop(i).catch(() => {}); return; }
    if (!this.song || !this.src || this.cr !== 1 || !this.gS || !this.node || ac.currentTime < this.cool) return; const L = LOOP(i), rem = L - this.pos() % L, at = CUE[i][1] * BAR(i);
    if (this.hs === 0) { if (this.hu === i && this.lu) { this.hs = 1; e.src = this.lu; e.playbackRate = 1; e.onloadedmetadata = () => { e.currentTime = at - 1.4; }; } else if (this.hu !== i) { this.hu = i; this.lu = null; this.fetch(i).then(u => { if (this.hu === i) this.lu = u; }).catch(() => { this.hu = -1; }); } }
    else if (this.hs === 1) { if (rem < 1.4 && rem > 1.2 && e.readyState >= 3 && !e.seeking) { this.gS.gain.value = 0; this.hs = 2; e.play().catch(() => { this.hs = 1; }); } }
    else if (this.hs === 2) { const err = e.currentTime - (at - rem); if (rem > 1.4 || Math.abs(err) > .6) { e.pause(); e.currentTime = at - 1.4; this.hs = 1; return; } if (rem < 1.15) { try { e.playbackRate = Math.abs(err) < .004 || rem < .12 ? 1 : clamp(1 - err * 3, .7, 1.4); } catch (x) { /* */ } } if (rem < .07) { this.swap(ac.currentTime + rem, 1); this.hs = 0; } }
  },
  swap(t, toSong) { const g1 = toSong ? this.gS : this.gL, g0 = toSong ? this.gL : this.gS; if (toSong) { const s = this.src; this.src = null; this.on = 1; try { this.el.preservesPitch = true; this.el.playbackRate = 1; s.stop(t + .05); } catch (e) { /* */ } } else { this.on = 0; this.spin(this.buf[this.i], t); this.cool = t + .3; const e = this.el; setTimeout(() => { if (!this.on && !this.hs) e.pause(); }, Math.max(0, t - Snd.ac.currentTime) * 1000 + 80); this.hu = -1; } g0.gain.cancelScheduledValues(0); g0.gain.setValueAtTime(1, t); g0.gain.linearRampToValueAtTime(0, t + .03); g1.gain.cancelScheduledValues(0); g1.gain.setValueAtTime(toSong ? 0 : 1, Math.max(0, t - .001)); g1.gain.linearRampToValueAtTime(1, t + .008); },
  again() { this.on = 0; this.p0 = 0; this.hu = -1; if (this.gS) this.gS.gain.value = 0; if (this.want && !this.held) this.begin(); },
  muffle(on) { if (Snd.ac) Snd.lp.frequency.setTargetAtTime(on ? 420 : 20000, Snd.ac.currentTime, on ? .03 : .25); },
  live() { return this.src ? Snd.ac.state === 'running' : this.on ? !this.el.paused : false; },
  beat() { if (this.i < 0 || !this.live()) return (performance.now() / 1000) * 2.1; return (this.src ? this.pos() : this.el.currentTime) * RADIO[this.i].bpm / 60; },
  pulse() { const b = this.beat() % 1; return Math.pow(1 - b, 2); },
  // las dos radios a la vez: villancico (melodía tradicional de 1857)
  carol() { this.want = false; this.halt(); this.xmas = 1; this.xt = 0; },
  jingle() { const M = 'E1E1E2E1E1E2E1G1C1D1E4F1F1F1F1F1E1E1E1E1D1D1E1D2G2E1E1E2E1E1E2E1G1C1D1E4F1F1F1F1F1E1E1E1G1G1F1D1C4', FQ = { C: 523, D: 587, E: 659, F: 698, G: 784 }; if (!this.xq) { this.xq = []; let t = 0; for (const m of M.matchAll(/([A-G])(\d)/g)) { const l = m[2] === '4' ? 4 : m[2] === '2' ? 2 : 1; this.xq.push([t, FQ[m[1]], l]); t += l; } this.xl = t; } const st = 60 / 200 * 60, k = Math.floor(this.xt / st), kp = Math.floor((this.xt - 1) / st); if (k !== kp) { const p = k % this.xl; for (const n of this.xq) if (n[0] === p) { Snd.tone(n[1], .22 * n[2], { v: .3 }); Snd.tone(n[1] * 2, .12, { v: .1, w: 'triangle' }); } Snd.noise(.05, { f: 7000, v: .16 }); if (p % 4 === 0) Snd.tone(130, .2, { v: .3, w: 'triangle' }); if (p % 4 === 2) Snd.tone(196, .2, { v: .25, w: 'triangle' }); } this.xt++; },
};
