// ADDICTION · pantalla completa: botón en el título, tecla F y opción en los menús
'use strict';
const Full = {
  msg: null, mt: 0, ask: 0, mine: 0, was: false, iphone: /iPhone|iPod/.test(navigator.userAgent),
  on: () => !!(document.fullscreenElement || document.webkitFullscreenElement),
  can: () => !!(document.fullscreenEnabled || document.webkitFullscreenEnabled),
  // abierto desde el ícono de inicio (o con F11) ya ocupa toda la pantalla: el botón sobra
  app() { return !!navigator.standalone || (!this.on() && ['standalone', 'fullscreen'].some(m => matchMedia(`(display-mode: ${m})`).matches)); },
  lab() { return this.on() || this.app() ? (LANG === 'es' ? 'SÍ' : 'ON') : LANG === 'es' ? 'NO' : 'OFF'; },
  init() {
    for (const n of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(n, () => this.change());
    addEventListener('keydown', e => { if (e.code === 'KeyF' && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && this.free()) this.run(); });
    addEventListener('touchend', () => { if (this.ask) this.run(); });   // con el dedo, el navegador solo da permiso al soltar
  },
  // la F no molesta si se está escribiendo, si es un control elegido o si hay dos corriendo en el mismo teclado
  free() { const s = Scene.cur; return !this.app() && s !== Nick && !(s === Controls && Controls.w) && !(s === Split && !Split.paused) && !Object.values(In.K).some(v => v.includes('KeyF')); },
  toggle() { if (In.fingers > 0) this.ask = 1; else this.run(); },
  run() {
    this.ask = 0; const d = document, e = d.documentElement; this.mt = 0; if (this.app()) return;
    if (this.on()) { this.mine = 1; try { (d.exitFullscreen || d.webkitExitFullscreen).call(d)?.catch?.(() => {}); } catch (x) { /* ya salió */ } return; }
    if (!this.can()) return this.no(); try { (e.requestFullscreen || e.webkitRequestFullscreen).call(e, { navigationUI: 'hide' })?.catch?.(() => this.no()); } catch (x) { this.no(); }
  },
  change() {
    const on = this.on(); if (on === this.was) return; this.was = on;
    if (on) { try { screen.orientation?.lock?.('landscape')?.catch?.(() => {}); } catch (x) { /* solo en celulares */ } try { navigator.keyboard?.lock?.(['Escape'])?.catch?.(() => {}); } catch (x) { /* no todos */ } }
    else { try { navigator.keyboard?.unlock?.(); } catch (x) { /* no todos */ } if (!this.mine && !Scene.next && (Scene.cur === Race || Scene.cur === Split)) Scene.cur.pauseNow(); }   // salir con Escape o con el gesto del celular también pausa
    this.mine = 0; View.fit(); setTimeout(() => View.fit(), 300);
  },
  no() {
    const es = LANG === 'es'; this.mt = 480; Snd.play('back');
    this.msg = this.iphone ? (window.claude ? (es ? ['EN IPHONE, ABRÍ MANTRIXA.GITHUB.IO/ADDICTION,', 'TOCÁ COMPARTIR Y AGREGALO A INICIO.'] : ['ON IPHONE, OPEN MANTRIXA.GITHUB.IO/ADDICTION,', 'TAP SHARE AND ADD IT TO YOUR HOME SCREEN.']) : es ? ['EN IPHONE: TOCÁ COMPARTIR Y AGREGAR A INICIO.', 'DESDE ESE ÍCONO SE ABRE EN PANTALLA COMPLETA.'] : ['ON IPHONE: TAP SHARE, THEN ADD TO HOME SCREEN.', 'FROM THAT ICON IT OPENS IN FULLSCREEN.'])
      : this.can() ? (es ? ['EL NAVEGADOR NO DEJÓ. TOCÁ EL BOTÓN DEL TÍTULO', 'O PULSÁ LA TECLA F.'] : ['THE BROWSER SAID NO. TAP THE BUTTON ON THE TITLE', 'OR PRESS THE F KEY.']) : es ? ['ACÁ NO SE PUEDE USAR PANTALLA COMPLETA.', 'ABRÍ EL JUEGO EN EL NAVEGADOR.'] : ['FULLSCREEN IS NOT AVAILABLE HERE.', 'OPEN THE GAME IN YOUR BROWSER.'];
  },
  btn() { return (Scene.cur === Title || Scene.cur === Multi) && !this.app(); },
  tick() { if (this.btn() && !Scene.next && In.tapIn(W - 48, 0, 48, 30)) { In.tap = null; Snd.play('sel'); this.toggle(); } },
  draw() {
    if (this.btn()) {
      const x = W - 24, y = 5, on = this.on(), c = 0xffffff; plate(x, y, 19, 16, 0x40f0ff, .8); for (const [sx, sy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const px = x + 4 + sx * 10, py = y + 4 + sy * 7, dx = sx ? -1 : 1, dy = sy ? -1 : 1; if (on) { const qx = px + dx * 3, qy = py + dy * 2; box(Math.min(qx, qx - dx * 3), qy, 4, 1, c); box(qx, Math.min(qy, qy - dy * 2), 1, 3, c); } else { box(Math.min(px, px + dx * 3), py, 4, 1, c); box(px, Math.min(py, py + dy * 2), 1, 3, c); } }
      if (In.dev === 'key' && !matchMedia('(pointer: coarse)').matches) text('F', x - 5, y + 5, 0x90f0ff, { a: 'r', ol: 1 });
    }
    if (this.mt > 0 && this.msg) { this.mt--; const w = Math.max(...this.msg.map(s => textW(s))) + 20, y = H - 38; plate(W / 2 - w / 2, y, w, 33, 0xff48d0, .95); plate(W / 2 - w / 2, y, w, 33, 0xff48d0, .95); this.msg.forEach((s, i) => text(s, W / 2, y + 7 + i * 13, i ? 0xd8c0ff : 0xffffff, { a: 'c' })); }
  },
};
