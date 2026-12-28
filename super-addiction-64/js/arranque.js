// SUPER ADDICTION 64 · carga y reloj del juego
'use strict';
const IMGS = {};
const carga = k => new Promise((ok, no) => { const i = new Image(); i.onload = () => { IMGS[k] = i; ok(i); }; i.onerror = () => no(new Error('falta ' + k)); i.src = 'img/' + k + '.webp'; });
const hoja = k => fetch('img/' + k + '.json').then(r => r.json()).then(j => { HOJA[k] = j; });
function propias() {   // texturas que se dibujan acá mismo
  const T = (k, w, h, f, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); GLX.textura(k, c, rep); IMGS[k] = c; }, R = (g, c, ...a) => { g.fillStyle = c; g.fillRect(...a); };
  T('blanco', 8, 8, g => R(g, '#fff', 0, 0, 8, 8), 1); T('damero', 32, 32, g => { R(g, '#f6f2e8', 0, 0, 32, 32); for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) if (x ^ y) R(g, '#14181c', x * 16, y * 16, 16, 16); }, 1);
  T('cordon', 16, 32, g => { R(g, '#f3e6c8', 0, 0, 16, 32); R(g, '#e8512b', 0, 0, 16, 16); R(g, 'rgba(0,0,0,.18)', 0, 0, 2, 32); R(g, 'rgba(255,255,255,.25)', 12, 0, 4, 32); }, 1);
  T('rampa', 32, 32, g => { R(g, '#ffb52e', 0, 0, 32, 32); g.fillStyle = '#1a2024'; g.beginPath(); g.moveTo(0, 6); g.lineTo(16, 22); g.lineTo(32, 6); g.lineTo(32, 16); g.lineTo(16, 32); g.lineTo(0, 16); g.fill(); }, 1);
  T('flecha', 32, 32, g => { const q = g.createLinearGradient(0, 0, 32, 0); q.addColorStop(0, '#e8512b'); q.addColorStop(.5, '#ff9a3a'); q.addColorStop(1, '#e8512b'); R(g, q, 0, 0, 32, 32); g.fillStyle = '#fff6c8'; g.beginPath(); g.moveTo(4, 8); g.lineTo(16, 22); g.lineTo(28, 8); g.lineTo(28, 17); g.lineTo(16, 31); g.lineTo(4, 17); g.fill(); }, 1);
  T('sombra', 32, 32, g => { const q = g.createRadialGradient(16, 16, 3, 16, 16, 16); q.addColorStop(0, 'rgba(6,8,16,1)'); q.addColorStop(.6, 'rgba(6,8,16,.8)'); q.addColorStop(1, 'rgba(6,8,16,0)'); R(g, q, 0, 0, 32, 32); }); T('punto', 32, 32, g => { const q = g.createRadialGradient(16, 16, 1, 16, 16, 15); q.addColorStop(0, '#fff'); q.addColorStop(.35, 'rgba(255,255,255,.8)'); q.addColorStop(1, 'rgba(255,255,255,0)'); R(g, q, 0, 0, 32, 32); });
  T('aro', 64, 64, g => { const q = g.createRadialGradient(32, 32, 14, 32, 32, 31); q.addColorStop(0, 'rgba(255,255,255,.10)'); q.addColorStop(.7, 'rgba(255,255,255,.35)'); q.addColorStop(.88, '#fff'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.beginPath(); g.arc(32, 32, 31, 0, PI2); g.fill(); });
  [['#c8302a', '#1f4a9a', '60'], ['#1d7a4a', '#f0b030', '152'], ['#2a5ac8', '#e8512b', '39']].forEach(([a, b, n], i) => T('bus' + i, 128, 128, g => { // colectivo: costado arriba, cola y frente abajo
    R(g, a, 0, 0, 128, 128); R(g, b, 0, 34, 128, 14); R(g, '#f3e6c8', 0, 30, 128, 4); R(g, '#f3e6c8', 0, 0, 128, 6); for (let x = 0; x < 6; x++) { R(g, '#0a1016', 5 + x * 20, 10, 17, 18); R(g, '#7fc8d8', 6 + x * 20, 11, 15, 16); R(g, '#d8f4f8', 7 + x * 20, 12, 5, 9); } for (const x of [22, 98]) { g.fillStyle = '#0a1016'; g.beginPath(); g.arc(x, 56, 11, 0, PI2); g.fill(); g.fillStyle = '#c8ccd0'; g.beginPath(); g.arc(x, 56, 5, 0, PI2); g.fill(); } R(g, '#0a1016', 0, 61, 128, 3);
    for (const x of [0, 64]) { R(g, b, x, 100, 64, 12); R(g, '#f3e6c8', x, 96, 64, 4); R(g, '#0a1016', x + 6, 72, 52, 22); R(g, x ? '#8fd8e8' : '#5a90a0', x + 7, 73, 50, 20); R(g, '#0a1016', x + 18, 65, 28, 7); g.fillStyle = '#ffb52e'; g.font = 'bold 7px sans-serif'; g.textAlign = 'center'; g.fillText(n, x + 32, 71); R(g, x ? '#fff6c8' : '#ff3a20', x + 5, 102, 10, 7); R(g, x ? '#fff6c8' : '#ff3a20', x + 49, 102, 10, 7); R(g, '#0a1016', x, 121, 64, 7); R(g, '#f0f0f0', x + 24, 113, 16, 6); } }));
}
function texturas(k) { if (texturas.k === k) return; texturas.k = k; const im = IMGS['tex' + (k + 1)]; for (let i = 0; i < 9; i++) { const c = document.createElement('canvas'); c.width = c.height = 64; c.getContext('2d').drawImage(im, i % 3 * 64, (i / 3 | 0) * 64, 64, 64, 0, 0, 64, 64); GLX.textura('c' + i, c, 1); } }
{ const a0 = Carrera.arma; Carrera.arma = function (o) { texturas(o.pista); return a0.call(this, o); }; }
const Paso = { ac: 0, ult: 0, fps: 60, n: 0,
  uno() { In.poll(); Escena.paso(); Escena.cur?.update(); In.fin(); },
  va(t) { requestAnimationFrame(q => Paso.va(q)); if (document.hidden) { this.ult = t; return; } let d = Math.min(100, t - this.ult) / 1000; this.ult = t; if (Math.abs(d - DT) < .0022) d = DT; this.ac += d; let n = 0; while (this.ac >= DT - 1e-5 && n < 4) { this.uno(); this.ac -= DT; n++; } if (n === 4) this.ac = 0; if (n) this.dibuja(); },
  dibuja() { if (!Escena.cur) return; G.setTransform(Pan.kh, 0, 0, Pan.kh, 0, 0); if (Escena.cur !== Carrera) G.clearRect(0, 0, Pan.W, Pan.H); Escena.cur.draw(); G.setTransform(Pan.kh, 0, 0, Pan.kh, 0, 0); Escena.velo(); },
};
async function start() {
  if (!GLX.init($('tres'))) { $('carga').textContent = 'Este navegador no puede dibujar en 3D (falta WebGL).'; return; } Pan.mide(); addEventListener('resize', () => Pan.mide()); document.addEventListener('fullscreenchange', () => setTimeout(() => Pan.mide(), 80)); In.init(); Mus.init();
  $('tres').addEventListener('webglcontextlost', e => { e.preventDefault(); location.reload(); });
  const H = ['items', 'varios', ...PISTAS.map(p => 'cosas_' + p.z), ...GENTE.map(g => 'k_' + g.id)], L = [...H, 'logo', 'gente', ...PISTAS.map((p, i) => 'tex' + (i + 1)), ...PISTAS.map(p => 'cielo_' + p.bg)]; let n = 0; const T = L.length + H.length, b = $('barra'), ya = () => { n++; if (b) b.style.width = Math.round(n / T * 100) + '%'; };
  const F = new FontFace('Titan', 'url(img/titan.woff2)'); await Promise.all([...L.map(k => carga(k).then(ya)), ...H.map(k => hoja(k).then(ya)), F.load().then(f => document.fonts.add(f)).catch(() => {}), ...PISTAS.map(p => carga('foto_' + p.id).catch(() => {}))]);
  propias(); for (const k of [...H, ...PISTAS.map(p => 'cielo_' + p.bg)]) GLX.textura(k, IMGS[k]); $('carga').remove(); Portada.entra(0); window.listo = 1; requestAnimationFrame(t => { Paso.ult = t; Paso.va(t); });
}
