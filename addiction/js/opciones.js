// ADDICTION · opciones: por solapas, como en Prophecy · con una carrera en pausa abajo, los cambios se ven al momento
'use strict';
const Options = {
  tab: 0, TB: [{ es: 'JUEGO', en: 'GAME' }, { es: 'PANTALLA', en: 'SCREEN' }, { es: 'SONIDO', en: 'SOUND' }, { es: 'CONTROLES', en: 'CONTROLS' }, { es: 'AYUDAS', en: 'AIDS' }],
  enter(a = {}) { if (a.id === 'ctl') { this.tab = 3; this.i = 2; } else { this.tab = a.tab ?? this.tab; this.i = a.i ?? 0; } }, back() { if (!Scene.out()) home('opt'); },
  rows() {
    const es = LANG === 'es', u = Scene.under(), yn = v => (v ? (es ? 'SÍ' : 'ON') : 'NO'), g = u?.gx ?? (OPT.gfx | 0), tg = k => () => { OPT[k] = !OPT[k]; }, cy = (k, n) => d => { OPT[k] = ((OPT[k] | 0) + d + n) % n; }, R = (l, v, d, f, go) => ({ l, v, d, f, go }), bar = n => '■'.repeat(n) + '·'.repeat(10 - n); return [[
      R(es ? 'IDIOMA' : 'LANGUAGE', es ? 'ESPAÑOL' : 'ENGLISH', es ? 'EL DE LOS MENÚS Y LA HISTORIA.' : 'FOR THE MENUS AND THE STORY.', () => { OPT.lang = OPT.lang === 'es' ? 'en' : 'es'; }),
      u === Split ? null : R(T(ACTN.cam), T(CAMS[OPT.cam].n), es ? 'DESDE DÓNDE MIRÁS LA RUTA. TAMBIÉN SE CAMBIA CORRIENDO.' : 'WHERE YOU SEE THE ROAD FROM. YOU CAN SWAP IT WHILE RACING.', d => { OPT.cam = (OPT.cam + d + CAMS.length) % CAMS.length; if (u) { u.cam = OPT.cam; CV.set(OPT.cam, 1); } }),
      u ? null : R(T(TX.box), T(OPT.gear ? TX.man : TX.auto), es ? 'MANUAL: PASÁS VOS LOS CAMBIOS Y CORRÉS UN POCO MÁS.' : 'MANUAL: YOU SHIFT, AND GO A BIT FASTER.', () => { OPT.gear = OPT.gear ? 0 : 1; }),
      R(es ? 'PRESENTACIÓN AL ABRIR' : 'OPENING AT START', yn(OPT.aper !== false), es ? 'EL VIDEO DE LOS OCHO CONDUCTORES ANTES DEL TÍTULO.' : 'THE EIGHT DRIVERS BEFORE THE TITLE.', () => { OPT.aper = OPT.aper === false; }),
      R(es ? 'HISTORIA AL EMPEZAR' : 'STORY AT START', yn(OPT.intro), es ? 'CUENTA LA DE CADA MUNDO ANTES DE ELEGIR AUTO.' : 'TELLS EACH WORLD BEFORE YOU PICK A CAR.', tg('intro')),
    ], [
      R(es ? 'FORMATO DE PANTALLA' : 'SCREEN FORMAT', T(FORMS[OPT.fmt | 0].n), es ? ['LLENA TU PANTALLA, SEA CUAL SEA.', 'EL DE LA MÁQUINA DE 1993: UN POCO MÁS ANCHO QUE LA TELE.', 'EL DE CUALQUIER TELE O MONITOR DE HOY.', 'DE CINE: SE VE MÁS RUTA A LOS COSTADOS.', 'COMO UNA TELE DE TUBO: SE VE MÁS CIELO Y MÁS ASFALTO.'][OPT.fmt | 0] : ['FILLS YOUR SCREEN, WHATEVER IT IS.', 'THE 1993 CABINET: A BIT WIDER THAN A TV.', "ANY OF TODAY'S TVS AND MONITORS.", 'CINEMA: MORE ROAD ON THE SIDES.', 'LIKE A TUBE TV: MORE SKY AND MORE ASPHALT.'][OPT.fmt | 0], d => { OPT.fmt = ((OPT.fmt | 0) + d + FORMS.length) % FORMS.length; View.fit(); }),
      R(es ? 'GRÁFICOS' : 'GRAPHICS', GFXN[g], es ? '16 BITS: ANIME DE LOS 90. 32 BITS: PRERENDER.' : '16 BITS: 90S ANIME. 32 BITS: PRERENDERED.', () => { OPT.gfx = g ? 0 : 1; const b = Gfx.bank(OPT.gfx); if (u ? Gfx.ready(b, u.keys()) : b.up) { Gfx.set(OPT.gfx); u?.restyle(OPT.gfx); } else Scene.to(Carga, { tab: 1, i: this.i }); }),
      R(es ? 'FILTRO DE TELE' : 'TV FILTER', TVN[LANG][OPT.tv], es ? 'CÓMO SE VE LA IMAGEN: TUBO, CINTA, PELÍCULA...' : 'HOW THE PICTURE LOOKS: TUBE, TAPE, FILM...', d => { OPT.tv = (OPT.tv + d + TVN.es.length) % TVN.es.length; }),
      Full.app() ? null : R(T(TX.full), Full.lab(), es ? 'TAMBIÉN CON LA TECLA F.' : 'ALSO WITH THE F KEY.', () => Full.toggle()),
      R(es ? 'TEMBLOR DE CÁMARA' : 'CAMERA SHAKE', yn(OPT.temb), es ? 'EL SACUDÓN DE LOS CHOQUES Y DE SALIRSE DE LA RUTA.' : 'THE SHAKE WHEN YOU CRASH OR LEAVE THE ROAD.', () => { OPT.temb = OPT.temb ? 0 : 1; }),
      R(es ? 'DETALLE DEL PAISAJE' : 'SCENERY DETAIL', (es ? ['POCO', 'NORMAL', 'MUCHO'] : ['LOW', 'NORMAL', 'HIGH'])[OPT.det ?? 2], es ? 'BAJALO SI EL JUEGO VA LENTO. CAMBIA EN LA PRÓXIMA CARRERA.' : 'LOWER IT IF THE GAME IS SLOW. APPLIES ON THE NEXT RACE.', d => { OPT.det = ((OPT.det ?? 2) + d + 3) % 3; }),
    ], [
      R(es ? 'MÚSICA' : 'MUSIC', bar(OPT.mus), es ? 'VOLUMEN DE LA RADIO: ' + OPT.mus + ' DE 10.' : 'RADIO VOLUME: ' + OPT.mus + ' OF 10.', d => { OPT.mus = clamp(OPT.mus + d, 0, 10); }),
      R(es ? 'EFECTOS' : 'EFFECTS', bar(OPT.sfx), es ? 'MOTORES, CHOQUES Y MENÚS: ' + OPT.sfx + ' DE 10.' : 'ENGINES, CRASHES AND MENUS: ' + OPT.sfx + ' OF 10.', d => { OPT.sfx = clamp(OPT.sfx + d, 0, 10); }),
      R(es ? 'MOTOR DEL AUTO' : 'CAR ENGINE', yn(OPT.mot), es ? 'APAGALO PARA ESCUCHAR SOLO LA MÚSICA Y LOS GOLPES.' : 'TURN IT OFF TO HEAR JUST THE MUSIC AND THE BUMPS.', tg('mot')),
      u ? null : R(es ? 'MÚSICA EN LA RUTA' : 'MUSIC ON THE ROAD', OPT.zoneMus ? (es ? 'LA DE CADA ZONA' : 'ONE PER ZONE') : es ? 'TU RADIO' : 'YOUR RADIO', es ? 'TU RADIO: EL TEMA ENTERO. O QUE CAMBIE EN CADA ZONA.' : 'YOUR RADIO: THE WHOLE TRACK. OR A NEW ONE PER ZONE.', tg('zoneMus')),
    ], [
      R(es ? 'SENSIBILIDAD' : 'SENSITIVITY', (es ? ['SUAVE', 'NORMAL', 'RÁPIDA'] : ['SOFT', 'NORMAL', 'QUICK'])[OPT.vol ?? 1], es ? 'QUÉ TAN RÁPIDO RESPONDE EL VOLANTE.' : 'HOW QUICKLY THE WHEEL ANSWERS.', d => { OPT.vol = ((OPT.vol ?? 1) + d + 3) % 3; }),
      R(es ? 'VIBRACIÓN' : 'RUMBLE', yn(OPT.rumble), es ? 'CON MANDO DE XBOX O DE PLAYSTATION.' : 'WITH AN XBOX OR PLAYSTATION PAD.', tg('rumble')),
      R(es ? 'CAMBIAR BOTONES Y TECLAS' : 'CHANGE BUTTONS AND KEYS', '►', es ? 'TECLADO, XBOX, PS4 Y PS5.' : 'KEYBOARD, XBOX, PS4 AND PS5.', null, () => Scene.to(Controls)),
    ], [
      R(es ? 'FRENADA ASISTIDA' : 'ASSISTED BRAKES', yn(OPT.asis), es ? 'FRENA SOLO ANTES DE LAS CURVAS QUE NO ENTRAN A FONDO.' : 'BRAKES FOR YOU BEFORE CURVES YOU CANNOT TAKE FLAT OUT.', tg('asis')),
      R(es ? 'AVISO DE CURVA' : 'CURVE WARNING', yn(OPT.avis), es ? 'UN CARTELITO AL LADO DEL VELOCÍMETRO ANTES DE CADA CURVA FUERTE.' : 'A SMALL SIGN BY THE SPEEDOMETER BEFORE EACH SHARP CURVE.', tg('avis')),
      u ? null : R(es ? 'CÓMO SE JUEGA AL EMPEZAR' : 'HOW TO PLAY AT START', yn(OPT.help), es ? 'LOS CONTROLES Y LAS REGLAS ANTES DE CADA CARRERA.' : 'THE CONTROLS AND RULES BEFORE EACH RACE.', tg('help')),
    ]][this.tab].filter(Boolean);
  },
  tw() { return this.TB.map(q => textW(T(q)) + 16); }, tx() { const w = this.tw(), t = w.reduce((a, b) => a + b + 3, -3); let x = Math.round((W - t) / 2) + 8; return w.map(v => { const r = [x, v]; x += v + 3; return r; }); }, y: i => 62 + i * 18,
  pasa(d) { this.tab = (this.tab + d + 5) % 5; this.i = Math.min(this.i, this.rows().length - 1); Snd.play('sel'); },
  update() {
    const R = this.rows(), n = R.length, X = this.tx(); this.i = Math.min(this.i, n - 1); if (In.hit('prev')) return this.pasa(-1); if (In.hit('next')) return this.pasa(1); for (let k = 0; k < 5; k++) if (In.tapIn(X[k][0], 26, X[k][1], 22)) { this.tab = k; this.i = 0; Snd.play('sel'); In.tap = null; return; }
    if (In.m('mu')) { this.i = this.i < 0 ? n - 1 : this.i - 1; Snd.play('sel'); } if (In.m('md')) { this.i = this.i >= n - 1 ? -1 : this.i + 1; Snd.play('sel'); } let d = In.m('ml') ? -1 : In.m('mr') ? 1 : 0, go = ok(); if (this.i < 0) { if (d) { this.tab = (this.tab + d + 5) % 5; Snd.play('sel'); } else if (go) this.i = 0; return; }
    for (let i = 0; i < n; i++) if (In.tapIn(28, this.y(i) - 6, W - 56, 18)) { this.i = i; go = true; if (In.tap[0] > 200 && In.tap[0] < 300) d = -1; } const r = R[this.i]; if (go && r.go) { Snd.play('ok'); r.go(); } else if (r.f && (d || go)) { r.f(d || 1); saveOpt(); Snd.play('sel'); }
  },
  draw() {
    bgMenu(.3); const es = LANG === 'es', R = this.rows(), X = this.tx(); chrome(T(TX.opt), W / 2 + 8, 7, 2, 'mag'); this.TB.forEach((q, k) => { const [x, w] = X[k], on = k === this.tab; if (on) barra(x, 28, w, 16, this.i < 0 && Scene.t % 20 < 10 ? 0xf0a830 : 0xe828b8); else plate(x, 28, w, 16, 0x34747a, .8); text(T(q), x + w / 2, 33, on ? 0xffffff : 0xa89f86, { a: 'c' }); }); if (In.dev !== 'touch') { const a = Setup.key('prev'), b = Setup.key('next'); text(a, X[0][0] - 6, 33, 0xa4d8cc, { a: 'r', ol: 1 }); text(b, X[4][0] + X[4][1] + 7, 33, 0xa4d8cc, { ol: 1 }); }
    panel(24, 49, W - 48, 122); R.forEach((r, i) => { const y = this.y(i), on = i === this.i; if (on) barra(30, y - 4, W - 60, 15); else box(34, y + 11, W - 68, 1, 0x58a8a8, .16); text(r.l, 42, y, on ? 0xffffff : 0xdccfae); if (r.f) { text('◄', 206, y, on ? 0xffe0a0 : 0x4c8486); text('►', W - 44, y, on ? 0xffe0a0 : 0x4c8486); text(String(r.v), (216 + W - 44) / 2, y, on ? 0xffffff : 0xa4d8cc, { a: 'c' }); } else text(r.v, W - 44, y, on ? 0xffffff : 0xa4d8cc); });
    const r = R[Math.max(0, this.i)]; plate(24, 178, W - 48, 32, 0x58a8a8, .92); wrap(this.i < 0 ? (es ? '←→ CAMBIAR DE SOLAPA' : '←→ CHANGE TAB') : r.d, 56).forEach((s, i) => text(s, 36, 184 + i * 11, 0xffffff));
  },
};
