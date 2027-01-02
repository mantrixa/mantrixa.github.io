// ADDICTION · datos: zonas, conductores, radio y textos
'use strict';
let LANG = 'es';
const T = o => (typeof o === 'string' ? o : (o[LANG] ?? o.es));

// ---------- RADIO: los 16 temas del disco ----------
const RADIO = [   // en el orden del disco · f: el archivo, con el número de su proyecto
  { f: 'a01', n: 'DINERO SUCIO', bpm: 127 }, { f: 'a02', n: 'SANGRE DE NEÓN', bpm: 128 }, { f: 'a16', n: 'LUNA DE MEDIODÍA', bpm: 125 },
  { f: 'a13', n: 'MIRADA DE ACERO', bpm: 128 }, { f: 'a05', n: 'FIEBRE FUNK', bpm: 126 }, { f: 'a10', n: 'RUTA NOCTURNA', bpm: 128 },
  { f: 'a03', n: 'MOTOR FANTASMA', bpm: 128 }, { f: 'a07', n: 'PASAJE ORBITAL', bpm: 132 }, { f: 'a06', n: 'SOL DE MEDIANOCHE', bpm: 126 },
  { f: 'a09', n: 'TITÁN', bpm: 130 }, { f: 'a11', n: 'MÁQUINA DE GROOVE', bpm: 127 }, { f: 'a04', n: 'DERIVA', bpm: 132 },
  { f: 'a08', n: 'TURBO NOCTURNO', bpm: 124 }, { f: 'a12', n: 'VELOCIDAD CRUCERO', bpm: 126 }, { f: 'a14', n: 'COSTA INFINITA', bpm: 124 },
  { f: 'a15', n: 'NUNCA MORIR', bpm: 128 },
], ORBITAL = RADIO.findIndex(r => r.f === 'a07'), TURBO = RADIO.findIndex(r => r.f === 'a08');

// de cada tema: compás donde entra el estribillo (dura 16), donde arranca el tema lleno y donde empieza a irse
const CUE = [[136, 32, 160], [144, 32, 160], [64, 32, 152], [120, 56, 152], [96, 32, 160], [136, 40, 160], [144, 64, 160], [112, 32, 160], [120, 56, 168], [120, 32, 168], [24, 64, 160], [112, 64, 160], [72, 32, 160], [96, 32, 152], [128, 32, 160], [112, 32, 160]];

// ---------- ZONAS ----------
// road: [claro, oscuro] · rum: banderines · line · neon: borde que late con el tema · hills/curv: carácter del trazado
// props: [objeto, lado mínimo, lado máximo, peso] · deco: pares al borde cada N segmentos
const ZONES = {
  beach:   { trk: 14, n: { es: 'COSTA ÁCIDA', en: 'ACID COAST' }, p: { es: 'EL SOL NUNCA SE VA', en: 'THE SUN NEVER LEAVES' }, road: [0x5a3f6e, 0x523a66], rum: [0xff4fb0, 0xfff0f0], line: 0xffe9c8, neon: 0x35e8ff, hills: .5, curv: .7, fx: 'gull',
    props: [[0, 10, 26, 5], [1, 10, 24, 4], [2, 13, 20, 1], [3, 10, 16, 3], [4, 13, 22, 2], [5, 10, 15, 1]], deco: [0, 9.6, 14] },
  neon:    { trk: 1, n: { es: 'BAHÍA DE NEÓN', en: 'NEON BAY' }, p: { es: 'LA CIUDAD NO PARPADEA', en: 'THE CITY NEVER BLINKS' }, road: [0x2c2248, 0x271e42], rum: [0xff2a6a, 0x3a1060], line: 0xff9ae8, neon: 0xff2a8a, hills: .4, curv: .9, fx: 'wet',
    props: [[1, 17, 34, 4], [2, 16, 26, 2], [3, 10, 13, 2], [4, 10, 13, 3], [5, 11, 14, 1]], deco: [0, 9.4, 16] },
  dinero:  { trk: 0, n: { es: 'EL MUELLE', en: 'THE DOCKS' }, p: { es: 'BILLETES EN CADA CAJÓN', en: 'CASH IN EVERY CRATE' }, road: [0x4a3a4a, 0x433444], rum: [0xffa030, 0x2a1838], line: 0xffe08a, neon: 0x49ff8a, hills: .3, curv: 1, fx: 'bills',
    props: [[0, 18, 32, 2], [1, 12, 26, 5], [2, 10, 14, 3], [3, 10, 14, 3], [4, 20, 32, 1], [5, 10, 15, 2]], deco: [3, 9.8, 26] },
  sol:     { trk: 8, n: { es: 'DESIERTO 2030', en: '2030 DESERT' }, p: { es: 'EL CALOR TAMBIÉN CORRE', en: 'EVEN THE HEAT IS RACING' }, road: [0x5c2c58, 0x542650], rum: [0xffd040, 0xc01860], line: 0xffe07a, neon: 0xffb020, hills: 1.1, curv: .9, fx: 'dust',
    props: [[0, 10, 30, 6], [1, 16, 28, 1], [2, 13, 26, 3], [3, 14, 24, 1], [4, 10, 12, 1], [5, 15, 28, 2]], deco: null },
  motor:   { trk: 6, n: { es: 'ZONA INDUSTRIAL', en: 'INDUSTRIAL ZONE' }, p: { es: 'TURNO NOCHE ETERNO', en: 'THE ENDLESS NIGHT SHIFT' }, road: [0x33283a, 0x2d2334], rum: [0xffc020, 0x18121c], line: 0xffb050, neon: 0xff5a10, hills: .5, curv: 1.2, fx: 'ember',
    props: [[0, 15, 28, 4], [1, 16, 30, 4], [2, 11, 16, 1], [3, 10, 15, 2], [4, 10, 14, 3], [5, 12, 18, 2]], deco: null },
  funk:    { trk: 4, n: { es: 'CHINATOWN DIGITAL', en: 'DIGITAL CHINATOWN' }, p: { es: 'DRAGONES A 220 VOLTIOS', en: 'DRAGONS AT 220 VOLTS' }, road: [0x3c1c34, 0x36182e], rum: [0xffc83a, 0xd01030], line: 0xffd890, neon: 0x20e8e0, hills: .6, curv: 1.1, fx: 'lantern',
    props: [[0, 16, 28, 3], [2, 10, 13, 2], [3, 14, 24, 5], [4, 10, 14, 2], [5, 11, 15, 1]], deco: [1, 9.4, 14] },
  deriva:  { trk: 11, n: { es: 'LA ATLÁNTIDA', en: 'ATLANTIS' }, p: { es: 'LA RUTA BAJO EL MAR', en: 'THE ROAD UNDER THE SEA' }, road: [0x124a72, 0x10436a], rum: [0x40ffe0, 0x0a2a5a], line: 0xb0fff4, neon: 0xe040ff, hills: 1.2, curv: 1, fx: 'bubble',
    props: [[0, 10, 26, 4], [1, 10, 26, 4], [2, 11, 24, 2], [3, 14, 26, 2], [4, 10, 15, 1], [5, 10, 20, 3]], deco: null, float: [2] },
  turbo:   { trk: 12, n: { es: 'LAS AZOTEAS', en: 'THE ROOFTOPS' }, p: { es: 'ARRIBA DE LA CIUDAD', en: 'ABOVE THE CITY' }, road: [0x24203c, 0x201c36], rum: [0x30c8ff, 0x101030], line: 0xffffff, neon: 0x30a8ff, hills: .8, curv: 1.1, fx: 'wet',
    props: [[0, 17, 34, 5], [1, 13, 18, 2], [2, 12, 22, 2], [4, 14, 26, 2], [5, 17, 34, 4]], deco: [3, 9.6, 18] },
  groove:  { trk: 10, n: { es: 'VALLE DE LOS PARLANTES', en: 'SPEAKER VALLEY' }, p: { es: 'TIEMBLA HASTA EL PISO', en: 'EVEN THE GROUND SHAKES' }, road: [0x241634, 0x1f122e], rum: [0xa0ff20, 0xff2ab0], line: 0xd8ff70, neon: 0xa0ff20, hills: 1, curv: 1.2, fx: 'laser',
    props: [[0, 11, 26, 5], [1, 11, 17, 2], [2, 13, 20, 1], [3, 12, 22, 4], [4, 10, 15, 2], [5, 10, 16, 2]], deco: null },
  acero:   { trk: 3, n: { es: 'EL ACORAZADO', en: 'THE BATTLESHIP' }, p: { es: 'CUBIERTA BAJO LA LLUVIA', en: 'ON DECK IN THE RAIN' }, road: [0x2c3450, 0x272e48], rum: [0xff3040, 0xc8d0e0], line: 0xc8e0ff, neon: 0xff3040, hills: .6, curv: 1.3, fx: 'rain',
    props: [[0, 17, 30, 3], [1, 11, 18, 3], [2, 10, 14, 3], [3, 13, 20, 1], [4, 13, 26, 3], [5, 11, 16, 1]], deco: null },
  ruta:    { trk: 5, n: { es: 'BOSQUE EMBRUJADO', en: 'HAUNTED FOREST' }, p: { es: 'LOS ÁRBOLES TE MIRAN', en: 'THE TREES ARE WATCHING' }, road: [0x1c2c40, 0x18273a], rum: [0x40ff9a, 0x10203a], line: 0xa8ffd8, neon: 0x9040ff, hills: 1.4, curv: 1.3, fx: 'firefly',
    props: [[0, 10, 32, 9], [1, 11, 20, 2], [2, 10, 15, 2], [3, 14, 20, 1], [5, 10, 16, 2]], deco: [4, 9.6, 24] },
  crucero: { trk: 13, n: { es: 'AUTOPISTA DE NUBES', en: 'CLOUD HIGHWAY' }, p: { es: 'SIN PISO Y SIN LÍMITE', en: 'NO GROUND, NO LIMIT' }, road: [0x4a48a8, 0x43419c], rum: [0xffa0e8, 0xffffff], line: 0xffffff, neon: 0x70f0ff, hills: 1.5, curv: .9, fx: 'cloud',
    props: [[0, 12, 34, 6], [2, 14, 28, 2], [3, 14, 26, 2], [4, 12, 24, 2]], deco: [1, 9.6, 16], float: [2, 3, 4] },
  orbital: { trk: 7, n: { es: 'ANILLO ORBITAL', en: 'ORBITAL RING' }, p: { es: 'LA CURVA MÁS LARGA', en: 'THE LONGEST BEND' }, road: [0x2a2470, 0x241e64], rum: [0x40f0ff, 0xff40c0], line: 0x90f8ff, neon: 0x40f0ff, hills: 1.3, curv: 1.4, fx: 'star', space: true,
    props: [[0, 14, 34, 5], [1, 15, 30, 3], [2, 16, 28, 2], [3, 14, 22, 1], [5, 10, 13, 2]], deco: [4, 10.6, 22], float: [0, 1] },
  titan:   { trk: 9, n: { es: 'LA LUNA TITÁN', en: 'TITAN MOON' }, p: { es: 'MARES DE METANO', en: 'SEAS OF METHANE' }, road: [0x3a4460, 0x343d58], rum: [0x80ff40, 0x30205a], line: 0xe0ffd0, neon: 0x80ff40, hills: 1.5, curv: 1.3, fx: 'snow',
    props: [[0, 15, 26, 2], [1, 10, 26, 5], [2, 12, 24, 3], [3, 15, 24, 1], [4, 12, 20, 2], [5, 11, 20, 3]], deco: null },
  morir:   { trk: 15, n: { es: 'LA FRECUENCIA ABSOLUTA', en: 'THE ABSOLUTE FREQUENCY' }, p: { es: 'DONDE TERMINA EL DISCO', en: 'WHERE THE RECORD ENDS' }, road: [0xd8b0a8, 0xccA49e], rum: [0xffd040, 0xff5aa0], line: 0xffffff, neon: 0xffc020, hills: 1, curv: 1.2, fx: 'petal',
    props: [[0, 10, 28, 6], [2, 12, 20, 2], [3, 10, 18, 3], [4, 11, 17, 2], [5, 14, 20, 1]], deco: [1, 9.8, 20] },
  // ---- MUNDO 2: la vuelta al mundo
  baires:    { trk: 12, n: 'BUENOS AIRES', p: { es: 'LA AVENIDA MÁS ANCHA', en: 'THE WIDEST AVENUE' }, road: [0x5a5268, 0x524a60], rum: [0x74c8ff, 0xffffff], line: 0xfff2c8, neon: 0xb060ff, hills: .25, curv: .75, fx: 'jaca',
    props: [[0, 10, 24, 6], [1, 17, 32, 4], [2, 18, 28, 1], [3, 10, 13, 2], [5, 11, 15, 1]], deco: [4, 9.4, 14] },
  iguazu:    { trk: 11, n: 'IGUAZÚ', p: { es: 'LA GARGANTA ÁCIDA', en: 'THE ACID THROAT' }, road: [0x465850, 0x3f5049], rum: [0x20d8a0, 0xfff8d0], line: 0xe8fff0, neon: 0x30fff0, hills: 1.1, curv: 1, fx: 'mist',
    props: [[0, 11, 28, 5], [1, 16, 28, 2], [2, 10, 18, 5], [3, 11, 15, 1], [4, 10, 15, 2], [5, 13, 22, 1]], deco: null },
  patagonia: { trk: 9, n: 'PATAGONIA', p: { es: 'EL GLACIAR', en: 'THE GLACIER' }, road: [0x465680, 0x3f4e74], rum: [0xff6a9a, 0xffffff], line: 0xffffff, neon: 0x60d8ff, hills: .9, curv: 1, fx: 'snow',
    props: [[0, 13, 30, 5], [1, 10, 22, 4], [2, 15, 26, 2], [3, 10, 14, 2], [4, 13, 22, 1], [5, 13, 22, 2]], deco: null },
  rio:       { trk: 4, n: { es: 'RÍO DE JANEIRO', en: 'RIO DE JANEIRO' }, p: { es: 'CARNAVAL SIN FIN', en: 'ENDLESS CARNIVAL' }, road: [0x545464, 0x4c4c5c], rum: [0x20c850, 0xffe030], line: 0xffffff, neon: 0xffe030, hills: .8, curv: 1.05, fx: 'confeti',
    props: [[1, 16, 26, 2], [2, 10, 14, 3], [3, 11, 15, 3], [4, 18, 32, 4], [5, 12, 18, 2]], deco: [0, 9.6, 16] },
  andes:     { trk: 8, n: { es: 'LOS ANDES', en: 'THE ANDES' }, p: { es: 'LA CIUDAD DEL SOL', en: 'CITY OF THE SUN' }, road: [0x6a5a50, 0x625248], rum: [0xffb020, 0x7a2a20], line: 0xfff0b0, neon: 0xffc030, hills: 1.7, curv: 1.15, fx: 'cloud',
    props: [[0, 10, 24, 4], [1, 15, 28, 2], [2, 13, 18, 1], [3, 10, 15, 3], [4, 13, 28, 4], [5, 12, 18, 1]], deco: null },
  pascua:    { trk: 14, n: { es: 'ISLA DE PASCUA', en: 'EASTER ISLAND' }, p: { es: 'CABEZAS QUE CABECEAN', en: 'HEADBANGERS' }, road: [0x364a56, 0x30434e], rum: [0xff50a0, 0x30e0d0], line: 0xd8fff8, neon: 0x30e0d0, hills: 1.1, curv: 1.05, fx: 'firefly',
    props: [[0, 13, 28, 5], [1, 14, 22, 2], [2, 10, 24, 4], [3, 10, 18, 3], [5, 10, 15, 3]], deco: [4, 9.6, 18] },
  sabana:    { trk: 6, n: { es: 'LA SABANA', en: 'THE SAVANNA' }, p: { es: 'LA ESTAMPIDA', en: 'THE STAMPEDE' }, road: [0x6e4030, 0x64392a], rum: [0xffd040, 0x3a1810], line: 0xffe8a0, neon: 0xff6a20, hills: 1, curv: 1, fx: 'dust',
    props: [[0, 11, 30, 6], [1, 15, 30, 3], [2, 12, 20, 2], [3, 12, 20, 2], [4, 10, 18, 3], [5, 10, 13, 1]], deco: null },
  india:     { trk: 10, n: 'INDIA', p: { es: 'FIESTA DE COLORES', en: 'FESTIVAL OF COLOURS' }, road: [0x74547a, 0x6a4c70], rum: [0xff2a9a, 0xffd020], line: 0xfff4d8, neon: 0x20e0d8, hills: .7, curv: 1.2, fx: 'holi',
    props: [[0, 12, 26, 4], [1, 17, 30, 3], [2, 11, 17, 2], [3, 10, 13, 3], [4, 10, 14, 2]], deco: [5, 9.6, 16] },
  fuji:      { trk: 13, n: { es: 'MONTE FUJI', en: 'MOUNT FUJI' }, p: { es: 'MIL PUERTAS ROJAS', en: 'A THOUSAND RED GATES' }, road: [0x584c66, 0x50445e], rum: [0xff3040, 0xffffff], line: 0xffffff, neon: 0xff90c8, hills: 1.3, curv: 1.25, fx: 'petal',
    props: [[0, 10, 28, 7], [2, 17, 30, 2], [3, 10, 22, 4], [4, 10, 13, 2], [5, 11, 15, 1]], deco: [1, 13.4, 26] },
  vegas:     { trk: 0, n: 'LAS VEGAS', p: { es: 'LA CASA PIERDE', en: 'THE HOUSE LOSES' }, road: [0x2c2036, 0x271c30], rum: [0xffc020, 0xc01030], line: 0xffe070, neon: 0xffc020, hills: .5, curv: 1.2, fx: 'bills',
    props: [[0, 18, 34, 5], [2, 13, 20, 3], [3, 10, 15, 3], [4, 10, 15, 3], [5, 12, 18, 2]], deco: [1, 9.6, 14] },
  madrid:    { trk: 1, n: 'MADRID', p: { es: 'LA GRAN VÍA', en: 'THE GREAT AVENUE' }, road: [0x4c3444, 0x452e3e], rum: [0xd81830, 0xffc020], line: 0xffe0b0, neon: 0xff3050, hills: .9, curv: 1.2, fx: 'clavel',
    props: [[0, 17, 32, 5], [1, 11, 15, 1], [2, 11, 15, 2], [3, 10, 14, 3], [4, 17, 26, 1]], deco: [5, 9.4, 14] },
  paris:     { trk: 15, n: { es: 'PARÍS', en: 'PARIS' }, p: { es: 'LA TORRE ERA UNA ANTENA', en: 'THE TOWER WAS AN ANTENNA' }, road: [0x363660, 0x303056], rum: [0x3060ff, 0xffffff], line: 0xffe8a0, neon: 0xffc860, hills: .8, curv: 1.25, fx: 'oro',
    props: [[0, 16, 32, 5], [1, 10, 16, 4], [2, 12, 18, 2], [4, 10, 13, 2], [5, 15, 28, 1]], deco: [3, 9.4, 16], float: [5] },
  londres:   { trk: 3, n: { es: 'LONDRES', en: 'LONDON' }, p: { es: 'NIEBLA AL AIRE', en: 'FOG ON AIR' }, road: [0x2c3a3c, 0x273436], rum: [0xe02030, 0xf0f0f0], line: 0xe0ffc0, neon: 0x90ff40, hills: .7, curv: 1.35, fx: 'rain',
    props: [[0, 15, 30, 5], [1, 10, 13, 3], [2, 18, 28, 1], [4, 10, 13, 2], [5, 12, 26, 3]], deco: [3, 9.4, 16] },
  ny:        { trk: 5, n: { es: 'NUEVA YORK', en: 'NEW YORK' }, p: { es: 'NUNCA DUERME', en: 'IT NEVER SLEEPS' }, road: [0x323646, 0x2c3040], rum: [0xffc820, 0x181818], line: 0xffd860, neon: 0xff7a20, hills: .6, curv: 1.3, fx: 'wet',
    props: [[0, 19, 36, 4], [1, 16, 30, 5], [2, 17, 26, 1], [3, 10, 13, 2], [4, 10, 13, 2], [5, 10, 14, 2]], deco: null },
  polo:      { trk: 7, n: { es: 'POLO NORTE', en: 'NORTH POLE' }, p: { es: 'NOCHE DE PAZ, POCA', en: 'NOT SO SILENT NIGHT' }, road: [0x4c5c90, 0x455484], rum: [0xff2a3a, 0xffffff], line: 0xffffff, neon: 0x60ff90, hills: 1.4, curv: 1.3, fx: 'snow',
    props: [[0, 10, 30, 6], [2, 11, 18, 3], [3, 13, 24, 2], [4, 10, 14, 2], [5, 10, 16, 2]], deco: [1, 9.6, 14] },
  // ---- MUNDO 3: la rueda de la vida (los infiernos y los mundos del budismo)
  bardo:     { trk: 7, n: { es: 'EL BARDO', en: 'THE BARDO' }, p: { es: 'ENTRE UNA VIDA Y OTRA', en: 'BETWEEN TWO LIVES' }, road: [0x7a6aa0, 0x716196], rum: [0xffd060, 0xffffff], line: 0xfff4d8, neon: 0xc060ff, hills: .6, curv: .8, fx: 'lila',
    props: [[1, 14, 28, 3], [2, 12, 18, 2], [3, 10, 14, 2], [4, 10, 14, 3], [5, 10, 18, 3]], deco: [0, 9.6, 14] },
  sanjiva:   { trk: 6, n: 'SANJIVA', p: { es: 'EL INFIERNO QUE TE REVIVE', en: 'THE HELL THAT REVIVES YOU' }, road: [0x34201f, 0x2d1b1b], rum: [0xff3010, 0x140808], line: 0xffb070, neon: 0xff3810, hills: .5, curv: 1, fx: 'infierno',
    props: [[0, 11, 24, 4], [1, 13, 32, 4], [2, 11, 15, 1], [3, 12, 22, 2], [5, 10, 14, 2]], deco: [4, 9.4, 18] },
  arbuda:    { trk: 9, n: 'ARBUDA', p: { es: 'FRÍO QUE SACA AMPOLLAS', en: 'COLD THAT BLISTERS' }, road: [0x2c3c58, 0x27364f], rum: [0x60e0ff, 0xf0ffff], line: 0xe0ffff, neon: 0x40d0ff, hills: .8, curv: .95, fx: 'ventisca',
    props: [[0, 13, 28, 4], [1, 10, 24, 4], [3, 14, 20, 1], [4, 12, 18, 2], [5, 13, 18, 1]], deco: [2, 9.4, 18] },
  kalasutra: { trk: 3, n: 'KALASUTRA', p: { es: 'EL INFIERNO DE LOS HILOS NEGROS', en: 'THE BLACK THREAD HELL' }, road: [0x5c1a20, 0x53161c], rum: [0x100408, 0xffe0d0], line: 0xffffff, neon: 0xff2030, hills: .35, curv: 1.15, fx: 'hilos',
    props: [[0, 12, 22, 3], [1, 13, 34, 4], [2, 13, 22, 2], [3, 13, 20, 2], [4, 10, 20, 2]], deco: [5, 9.6, 16] },
  samghata:  { trk: 10, n: 'SAMGHATA', p: { es: 'LAS MONTAÑAS QUE APLASTAN', en: 'THE CRUSHING MOUNTAINS' }, road: [0x54402e, 0x4c3928], rum: [0xffa030, 0x2c1c10], line: 0xffe0a0, neon: 0xff8020, hills: 1.7, curv: 1.05, fx: 'piedra',
    props: [[0, 12, 28, 4], [1, 15, 24, 2], [2, 15, 24, 2], [3, 12, 20, 4], [4, 12, 16, 1], [5, 11, 24, 3]], deco: null },
  utpala:    { trk: 11, n: 'UTPALA', p: { es: 'EL LOTO AZUL', en: 'THE BLUE LOTUS' }, road: [0x2c4c90, 0x274583], rum: [0x40a0ff, 0xffffff], line: 0xffffff, neon: 0x40a8ff, hills: .9, curv: 1.15, fx: 'cristal',
    props: [[0, 14, 26, 4], [2, 12, 22, 3], [3, 13, 18, 1], [4, 15, 24, 1], [5, 13, 22, 2]], deco: [1, 10, 20] },
  raurava:   { trk: 1, n: 'RAURAVA', p: { es: 'EL INFIERNO DEL GRITO', en: 'THE SCREAMING HELL' }, road: [0x3c1c48, 0x361840], rum: [0xff40c0, 0xffa020], line: 0xffc8f0, neon: 0xff30b0, hills: 1.2, curv: 1.25, fx: 'eco',
    props: [[0, 11, 24, 3], [1, 13, 18, 2], [2, 11, 24, 3], [3, 12, 16, 1], [4, 11, 26, 4], [5, 14, 20, 1]], deco: null },
  tapana:    { trk: 4, n: 'TAPANA', p: { es: 'CALDEROS A FUEGO MÁXIMO', en: 'CAULDRONS ON FULL BOIL' }, road: [0x7a4020, 0x70391b], rum: [0xffe030, 0xa02010], line: 0xfff0a0, neon: 0xffc020, hills: .8, curv: 1.2, fx: 'vapor',
    props: [[0, 14, 26, 4], [1, 14, 28, 3], [2, 12, 16, 2], [3, 11, 17, 2], [4, 10, 16, 1]], deco: [5, 9.8, 16] },
  pretas:    { trk: 0, n: { es: 'LOS PRETAS', en: 'THE PRETAS' }, p: { es: 'FANTASMAS HAMBRIENTOS', en: 'HUNGRY GHOSTS' }, road: [0x34382c, 0x2e3227], rum: [0x90ff50, 0x3a2050], line: 0xd8ffb0, neon: 0x80ff40, hills: 1, curv: 1.25, fx: 'farol',
    props: [[0, 11, 28, 5], [1, 13, 18, 2], [2, 10, 16, 4], [3, 12, 16, 2], [4, 11, 16, 1], [5, 10, 14, 1]], deco: null },
  mahapadma: { trk: 13, n: 'MAHAPADMA', p: { es: 'EL GRAN LOTO ROJO', en: 'THE GREAT RED LOTUS' }, road: [0x7c6878, 0x73606f], rum: [0xe01840, 0xffffff], line: 0xffffff, neon: 0xff3060, hills: 1.1, curv: 1.2, fx: 'loto',
    props: [[0, 14, 26, 4], [1, 12, 24, 3], [2, 11, 26, 4], [4, 12, 18, 2], [5, 10, 20, 2]], deco: [3, 9.6, 16] },
  avici:     { trk: 12, n: 'AVICI', p: { es: 'EL INFIERNO SIN PAUSA', en: 'THE HELL WITH NO BREAKS' }, road: [0x2e1e1a, 0x281916], rum: [0xff7010, 0x100808], line: 0xffd080, neon: 0xff6010, hills: .9, curv: 1.35, fx: 'infierno',
    props: [[0, 14, 32, 4], [1, 16, 28, 3], [2, 12, 18, 2], [3, 11, 24, 3], [4, 11, 16, 1]], deco: [5, 9.8, 16] },
  animales:  { trk: 5, n: { es: 'LOS ANIMALES', en: 'THE ANIMALS' }, p: { es: 'EL MUNDO DEL INSTINTO', en: 'THE REALM OF INSTINCT' }, road: [0x1c5a50, 0x184f46], rum: [0xffe040, 0x20c8a0], line: 0xf0ffd0, neon: 0x30ffc0, hills: 1.2, curv: 1.25, fx: 'firefly',
    props: [[0, 12, 30, 6], [1, 12, 18, 2], [2, 13, 20, 1], [3, 11, 17, 2], [4, 11, 17, 2], [5, 12, 18, 2]], deco: null },
  asuras:    { trk: 8, n: { es: 'LOS ASURAS', en: 'THE ASURAS' }, p: { es: 'SEMIDIOSES CELOSOS', en: 'JEALOUS DEMIGODS' }, road: [0x4c1c34, 0x44182e], rum: [0xffc030, 0xc01030], line: 0xffe0a0, neon: 0xffb020, hills: 1.1, curv: 1.3, fx: 'rayo',
    props: [[1, 14, 32, 4], [2, 11, 15, 2], [3, 11, 16, 2], [4, 11, 15, 2], [5, 13, 20, 2]], deco: [0, 9.6, 14] },
  devas:     { trk: 14, n: { es: 'LOS DEVAS', en: 'THE DEVAS' }, p: { es: 'EL CIELO DE LOS DIOSES', en: 'HEAVEN OF THE GODS' }, road: [0xc484ac, 0xb87aa1], rum: [0xffd040, 0x40d8e0], line: 0xffffff, neon: 0xffd040, hills: 1.5, curv: 1.2, fx: 'oro',
    props: [[0, 12, 28, 5], [1, 15, 28, 3], [2, 11, 18, 1], [3, 12, 18, 2], [5, 10, 14, 1]], deco: [4, 9.6, 16], float: [1] },
  nirvana:   { trk: 15, n: 'NIRVANA', p: { es: 'EL FIN DE LA RUEDA', en: 'THE END OF THE WHEEL' }, road: [0xd8c8bc, 0xcfbfb3], rum: [0xffd890, 0xffffff], line: 0xffffff, neon: 0xffd890, hills: .35, curv: .7, fx: 'calma',
    props: [[0, 12, 30, 4], [1, 10, 22, 4], [2, 13, 24, 2], [3, 10, 14, 2], [5, 14, 24, 2]], deco: [4, 9.6, 22] },
  // ---- mundo 4: la gira solar · hacia la izquierda, el Sol · hacia la derecha, el borde del sistema
  tierra:    { trk: 14, n: { es: 'LA TIERRA', en: 'EARTH' }, p: { es: 'LA COSTA DE LOS COHETES', en: 'ROCKET COAST' }, road: [0x5e566c, 0x565062], rum: [0xff7a20, 0xffffff], line: 0xffffff, neon: 0x40f0ff, hills: .6, curv: .7, fx: 'gull',
    props: [[0, 10, 28, 6], [1, 18, 32, 2], [2, 13, 24, 2], [3, 12, 15, 1], [4, 13, 24, 2], [5, 10, 14, 1]], deco: [0, 9.6, 14] },
  venus:     { trk: 0, n: 'VENUS', p: { es: 'NUBES DE ÁCIDO', en: 'ACID CLOUDS' }, road: [0x5c4622, 0x543f1e], rum: [0xffe040, 0x5a2408], line: 0xffffb0, neon: 0xffd020, hills: 1.2, curv: 1.1, fx: 'rayo',
    props: [[0, 13, 30, 4], [1, 11, 24, 5], [2, 11, 18, 1], [3, 15, 26, 2], [4, 16, 28, 2], [5, 10, 14, 1]], deco: [1, 9.8, 20], float: [4] },
  luna:      { trk: 8, n: { es: 'LA LUNA', en: 'THE MOON' }, p: { es: 'EL MAR DE LA TRANQUILIDAD', en: 'SEA OF TRANQUILITY' }, road: [0x4c4c66, 0x45455d], rum: [0xffffff, 0x6a40ff], line: 0xffffff, neon: 0x9a70ff, hills: 1.5, curv: .9, fx: 'star',
    props: [[0, 11, 28, 5], [1, 13, 22, 2], [2, 10, 14, 1], [3, 11, 17, 1], [4, 12, 18, 2], [5, 13, 30, 3]], deco: [4, 9.8, 24] },
  mercurio:  { trk: 3, n: { es: 'MERCURIO', en: 'MERCURY' }, p: { es: 'EL VECINO DEL SOL', en: "THE SUN'S NEIGHBOUR" }, road: [0x503226, 0x482c21], rum: [0xffb040, 0x2a120c], line: 0xffe0a0, neon: 0xffa030, hills: 1.1, curv: 1.2, fx: 'ember',
    props: [[0, 11, 28, 4], [1, 12, 20, 2], [2, 13, 22, 2], [3, 12, 28, 4], [4, 13, 20, 2], [5, 10, 14, 1]], deco: null },
  marte:     { trk: 6, n: { es: 'MARTE', en: 'MARS' }, p: { es: 'EL VOLCÁN MÁS ALTO', en: 'THE TALLEST VOLCANO' }, road: [0x64282c, 0x5a2327], rum: [0xffffff, 0xe03040], line: 0xffe0d0, neon: 0xff60a0, hills: 1.2, curv: 1, fx: 'dust',
    props: [[0, 13, 32, 4], [1, 14, 26, 2], [2, 13, 20, 2], [3, 11, 16, 2], [4, 11, 26, 4], [5, 10, 13, 1]], deco: null },
  cinturon:  { trk: 11, n: { es: 'EL CINTURÓN', en: 'THE BELT' }, p: { es: 'UN MILLÓN DE ASTEROIDES', en: 'A MILLION ASTEROIDS' }, road: [0x2e2e54, 0x28284a], rum: [0xffa030, 0x30d0c0], line: 0xffe0a0, neon: 0xffa030, hills: 1.3, curv: 1.4, fx: 'star', space: true,
    props: [[0, 12, 32, 6], [1, 12, 28, 4], [2, 13, 20, 2], [3, 12, 22, 2], [5, 10, 13, 1]], deco: [4, 9.8, 18], float: [0, 1, 2, 3] },
  cometas:   { trk: 12, n: { es: 'LOS COMETAS', en: 'THE COMETS' }, p: { es: 'UNA LLUVIA CON COLA', en: 'RAIN WITH A TAIL' }, road: [0x16325e, 0x132c54], rum: [0x40ffb0, 0x40c0ff], line: 0xc0fff0, neon: 0x40ffb0, hills: 1.5, curv: 1.35, fx: 'cometa', space: true,
    props: [[0, 12, 30, 5], [1, 11, 28, 4], [2, 12, 24, 2], [3, 12, 22, 2], [5, 11, 18, 2]], deco: [4, 9.8, 16], float: [0, 1, 2, 3, 5] },
  ceres:     { trk: 4, n: 'CERES', p: { es: 'EL PLANETA DE LA SAL', en: 'THE SALT PLANET' }, road: [0x2c3c56, 0x27364e], rum: [0xffffff, 0x30e0a0], line: 0xffffff, neon: 0x50ffc0, hills: .9, curv: 1.2, fx: 'cristal',
    props: [[0, 13, 28, 3], [1, 14, 28, 3], [2, 11, 26, 5], [3, 12, 18, 1], [4, 12, 18, 1], [5, 10, 14, 1]], deco: [0, 10.2, 22] },
  jupiter:   { trk: 10, n: { es: 'JÚPITER', en: 'JUPITER' }, p: { es: 'LA GRAN MANCHA ROJA', en: 'THE GREAT RED SPOT' }, road: [0x8c5840, 0x81503a], rum: [0xfff0d0, 0xd04020], line: 0xfff0d0, neon: 0xff7040, hills: 1.6, curv: 1.2, fx: 'cloud',
    props: [[0, 14, 32, 5], [1, 13, 26, 3], [2, 14, 28, 2], [3, 12, 18, 2], [4, 14, 26, 2], [5, 11, 16, 1]], deco: null, float: [1, 2] },
  urano:     { trk: 1, n: { es: 'URANO', en: 'URANUS' }, p: { es: 'LLUEVEN DIAMANTES', en: 'DIAMOND RAIN' }, road: [0x5a96a2, 0x528b96], rum: [0xffffff, 0xb080ff], line: 0xffffff, neon: 0x60fff0, hills: .8, curv: 1.35, fx: 'cristal',
    props: [[0, 11, 28, 5], [1, 13, 30, 3], [2, 12, 22, 3], [4, 14, 24, 2], [5, 10, 14, 1]], deco: [3, 9.8, 16] },
  solar:     { trk: 9, n: { es: 'EL SOL', en: 'THE SUN' }, p: { es: 'CINCO MIL QUINIENTOS GRADOS', en: '5,500 DEGREES' }, road: [0x601a0a, 0x561608], rum: [0xffe040, 0xff6010], line: 0xfff0a0, neon: 0xffc020, hills: 1.1, curv: 1.3, fx: 'infierno',
    props: [[0, 13, 32, 5], [1, 15, 28, 3], [2, 11, 26, 4], [4, 12, 18, 1], [5, 10, 14, 1]], deco: [3, 9.8, 18] },
  saturno:   { trk: 7, n: { es: 'SATURNO', en: 'SATURN' }, p: { es: 'AUTOPISTA DE ANILLOS', en: 'RING HIGHWAY' }, road: [0x6c543a, 0x634d35], rum: [0xffe8a0, 0x8040d0], line: 0xfff0c0, neon: 0xffd060, hills: .3, curv: 1.5, fx: 'oro',
    props: [[0, 12, 32, 5], [1, 11, 26, 4], [2, 13, 22, 2], [4, 14, 24, 1], [5, 10, 14, 1]], deco: [3, 10, 20], float: [0] },
  neptuno:   { trk: 13, n: { es: 'NEPTUNO', en: 'NEPTUNE' }, p: { es: 'VIENTOS SUPERSÓNICOS', en: 'SUPERSONIC WINDS' }, road: [0x203e92, 0x1b3786], rum: [0xff70c0, 0xffffff], line: 0xffffff, neon: 0xff60c0, hills: 1.3, curv: 1.25, fx: 'ventisca',
    props: [[0, 14, 30, 4], [1, 12, 30, 5], [2, 17, 26, 1], [4, 11, 24, 3], [5, 10, 14, 1]], deco: [3, 10.4, 20] },
  pluton:    { trk: 5, n: { es: 'PLUTÓN', en: 'PLUTO' }, p: { es: 'EL QUE QUEDÓ AFUERA', en: 'THE ONE LEFT OUT' }, road: [0x8a6a7a, 0x806271], rum: [0xff5080, 0xffffff], line: 0xffffff, neon: 0xff7090, hills: 1, curv: 1.1, fx: 'snow',
    props: [[0, 14, 32, 5], [1, 13, 26, 2], [2, 10, 16, 2], [4, 11, 16, 1], [5, 10, 14, 1]], deco: [3, 9.8, 22] },
  galaxia:   { trk: 15, n: { es: 'LA VÍA LÁCTEA', en: 'THE MILKY WAY' }, p: { es: 'EL CENTRO DE TODO', en: 'THE CENTRE OF EVERYTHING' }, road: [0x2c1c5e, 0x271854], rum: [0xffd040, 0xff40c0], line: 0xfff0c0, neon: 0xffd040, hills: 1.2, curv: 1.2, fx: 'star', space: true,
    props: [[0, 13, 32, 5], [1, 13, 30, 3], [2, 12, 26, 4], [3, 13, 22, 2], [5, 11, 16, 1]], deco: [4, 9.8, 18], float: [0, 1, 2, 3] },
};
// las cuatro pirámides: el mundo 1 es el lado A de la cinta, el mundo 2 el lado B el mundo 3 la rueda de la vida y el mundo 4 el sistema solar
const ROUTES = [
  [['beach'], ['neon', 'dinero'], ['sol', 'motor', 'funk'], ['deriva', 'turbo', 'groove', 'acero'], ['ruta', 'crucero', 'orbital', 'titan', 'morir']],
  [['baires'], ['iguazu', 'patagonia'], ['rio', 'andes', 'pascua'], ['sabana', 'india', 'fuji', 'vegas'], ['madrid', 'paris', 'londres', 'ny', 'polo']],
  [['bardo'], ['sanjiva', 'arbuda'], ['kalasutra', 'samghata', 'utpala'], ['raurava', 'tapana', 'pretas', 'mahapadma'], ['avici', 'animales', 'asuras', 'devas', 'nirvana']],
  [['tierra'], ['venus', 'luna'], ['mercurio', 'marte', 'cinturon'], ['cometas', 'ceres', 'jupiter', 'urano'], ['solar', 'saturno', 'neptuno', 'pluton', 'galaxia']]];
const WNAME = [{ n: { es: 'MUNDO 1', en: 'WORLD 1' }, s: { es: 'LADO A: LA PROFECÍA', en: 'SIDE A: THE PROPHECY' } }, { n: { es: 'MUNDO 2', en: 'WORLD 2' }, s: { es: 'LADO B: LA VUELTA AL MUNDO', en: 'SIDE B: AROUND THE WORLD' } }, { n: { es: 'MUNDO 3', en: 'WORLD 3' }, s: { es: 'LA RUEDA DE LA VIDA', en: 'THE WHEEL OF LIFE' } }, { n: { es: 'MUNDO 4', en: 'WORLD 4' }, s: { es: 'LA GIRA SOLAR', en: 'THE SOLAR TOUR' } }];
const NW = ROUTES.length; let WORLD = 0, ROUTE = ROUTES[0]; const setWorld = w => { WORLD = ROUTES[w | 0] ? w | 0 : 0; ROUTE = ROUTES[WORLD]; }, worldOf = k => Math.max(0, ROUTES.findIndex(r => r.flat().includes(k)));
const ZKEYS = ROUTES.flat(2);

// ---------- CONDUCTORES: cada uno con su auto ----------
// top km/h · acc 0-1 · grip 0-1 · off 0-1 (fuera de la ruta) · g marchas
const DRIVERS = [
  { id: 'tacho', n: { es: 'TACHO', en: 'TRASH' }, car: { es: 'LA COMPACTADORA', en: 'THE COMPACTOR' }, top: 274, acc: .9, grip: .5, off: .8, g: 3, c: 0xa050ff,
    d: { es: 'TODO LO QUE TIRASTE\nVOLVIÓ CON MOTOR.', en: 'EVERYTHING YOU THREW OUT\nCAME BACK WITH AN ENGINE.' } },
  { id: 'tacha', n: { es: 'TACHA', en: 'TRASHA' }, car: { es: 'MOÑO BRAVO', en: 'BRAVE BOW' }, top: 282, acc: .7, grip: .7, off: .55, g: 4, c: 0xff60d0,
    d: { es: 'POLLERA DE CHAPA,\nPACIENCIA CERO.', en: 'SHEET METAL SKIRT,\nZERO PATIENCE.' } },
  { id: 'gato', n: { es: 'GATO', en: 'CAT' }, car: { es: 'OJO DE GATO', en: 'CAT EYE' }, top: 298, acc: .6, grip: .72, off: .3, g: 6, c: 0x4068ff,
    d: { es: 'TE MIRA POR\nLAS LUCES DE ATRÁS.', en: 'IT WATCHES YOU\nTHROUGH THE TAIL LIGHTS.' } },
  { id: 'gata', n: { es: 'GATA', en: 'KITTY' }, car: { es: 'SIETE VIDAS', en: 'NINE LIVES' }, top: 268, acc: .95, grip: 1, off: .5, g: 5, c: 0x40d8ff,
    d: { es: 'CHIQUITO Y PEGADO\nAL PISO. DOBLA SOLO.', en: 'TINY AND GLUED DOWN.\nIT TURNS BY ITSELF.' } },
  { id: 'humano', n: { es: 'HUMANO', en: 'MAN' }, car: { es: 'V8 TORNADO', en: 'V8 TORNADO' }, top: 293, acc: .82, grip: .42, off: .45, g: 4, c: 0xff3040,
    d: { es: 'MUCHO MOTOR\nY NINGUNA DUDA.', en: 'LOTS OF ENGINE,\nNO DOUBTS AT ALL.' } },
  { id: 'humana', n: { es: 'HUMANA', en: 'WOMAN' }, car: { es: 'LLAMARADA', en: 'FLARE' }, top: 296, acc: .74, grip: .62, off: .25, g: 6, c: 0xff8020,
    d: { es: 'EL FUEGO ES PINTURA.\nCASI TODO.', en: 'THE FIRE IS PAINT.\nMOST OF IT.' } },
  { id: 'palmera', n: { es: 'PALMERA', en: 'PALM' }, car: { es: 'COCO LOCO', en: 'CRAZY COCO' }, top: 265, acc: .86, grip: .68, off: 1, g: 3, c: 0xa0ff30,
    d: { es: 'LA RUTA ES\nUNA SUGERENCIA.', en: 'THE ROAD IS\nJUST A SUGGESTION.' } },
  { id: 'palmero', n: { es: 'PALMERO', en: 'PALMO' }, car: { es: 'EL BIGOTUDO', en: 'THE MUSTACHE' }, top: 290, acc: .45, grip: .42, off: .4, g: 2, c: 0x30c070,
    d: { es: 'TARDA EN ARRANCAR.\nTARDA MÁS EN FRENAR.', en: 'SLOW TO START.\nSLOWER TO STOP.' } },
];

// ---------- HISTORIA ----------
const INTRO = [
  { im: 'intro1', t: { es: 'EL DISCO SONÓ ENTERO', en: 'THE RECORD PLAYED THROUGH' }, l: { es: ['DIECISÉIS PISTAS, DE PUNTA A PUNTA. EL CICLO SE ROMPIÓ.', 'EL CIELO SE QUEDÓ QUIETO. POR FIN, SILENCIO.', 'ESE FUE EL PROBLEMA.'], en: ['SIXTEEN TRACKS, START TO FINISH. THE CYCLE BROKE.', 'THE SKY WENT STILL. SILENCE, AT LAST.', 'THAT WAS THE PROBLEM.'] } },
  { im: 'intro2', t: { es: 'ABSTINENCIA', en: 'WITHDRAWAL' }, l: { es: ['LOS DE ARRIBA TAMBIÉN ESTABAN ESCUCHANDO.', 'LLEVABAN MILENIOS BORRANDO MUNDOS SIN BANDA SONORA.', 'ESCUCHARON UN SOLO DISCO Y NO PUDIERON PARAR.'], en: ['THE ONES UPSTAIRS WERE LISTENING TOO.', 'THOUSANDS OF YEARS ERASING WORLDS WITHOUT A SOUNDTRACK.', 'THEY HEARD ONE RECORD AND COULD NOT STOP.'] } },
  { im: 'intro3', t: { es: 'HORA PICO', en: 'RUSH HOUR' }, l: { es: ['BAJARON A BUSCAR MÁS. UN MINI OVNI SOBRE CADA TECHO.', 'EL TAXISTA, EL HELADERO, EL COLECTIVERO. TODOS SONRÍEN.', 'MANEJAN HORRIBLE.'], en: ['THEY CAME DOWN FOR MORE. ONE MINI UFO OVER EVERY ROOF.', 'THE CABBIE, THE ICE CREAM GUY, THE BUS DRIVER. ALL SMILES.', 'THEY DRIVE TERRIBLY.'] } },
  { im: 'intro4', t: { es: 'LA CINTA', en: 'THE TAPE' }, l: { es: ['QUEDA UNA CINTA: LAS DIECISÉIS PISTAS, REMEZCLADAS.', 'HAY QUE HACERLA SONAR DESDE LA ANTENA DEL FINAL DE LA RUTA.', 'PASALES CERCA CON LA RADIO FUERTE Y SE LIBERAN.'], en: ['ONE TAPE IS LEFT: THE SIXTEEN TRACKS, REMIXED.', 'IT HAS TO PLAY FROM THE ANTENNA AT THE END OF THE ROAD.', 'PASS THEM CLOSE WITH THE RADIO LOUD AND THEY GO FREE.'] } },
  { im: 'grupo', t: { es: 'OCHO MELÓMANOS', en: 'EIGHT MUSIC LOVERS' }, l: { es: ['OCHO CONDUCTORES. OCHO AUTOS. UNA SOLA CINTA.', 'SI FRENÁS, SE CORTA LA MÚSICA.', 'NO FRENES.'], en: ['EIGHT DRIVERS. EIGHT CARS. ONE TAPE.', 'IF YOU STOP, THE MUSIC STOPS.', 'DO NOT STOP.'] } },
];
const INTRO2 = [
  { im: 'intro5', t: { es: 'EL LADO B', en: 'SIDE B' }, l: { es: ['LA ANTENA SONÓ TAN FUERTE QUE SE ESCUCHÓ EN TODO EL PLANETA.', 'BAJARON MÁS. MUCHOS MÁS. AHORA ES HORA PICO EN EL MUNDO ENTERO.', 'PERO LA CINTA TIENE OTRO LADO.'], en: ['THE ANTENNA PLAYED SO LOUD THE WHOLE PLANET HEARD IT.', 'MORE CAME DOWN. MANY MORE. NOW IT IS RUSH HOUR EVERYWHERE.', 'BUT THE TAPE HAS ANOTHER SIDE.'] } },
  { im: 'grupo_i', t: { es: 'LA VUELTA AL MUNDO', en: 'AROUND THE WORLD' }, l: { es: ['QUINCE PARADAS. CINCO ANTENAS. LA MISMA RADIO.', 'EL PLANETA ES REDONDO: SI SEGUÍS DERECHO, VOLVÉS.', 'NO FRENES.'], en: ['FIFTEEN STOPS. FIVE ANTENNAS. THE SAME RADIO.', 'THE PLANET IS ROUND: KEEP GOING AND YOU COME BACK.', 'DO NOT STOP.'] } },
];
const INTRO3 = [
  { im: 'intro6', t: { es: 'LA RUEDA', en: 'THE WHEEL' }, l: { es: ['TERMINÓ EL LADO B Y LA CINTA SIGUIÓ GIRANDO SOLA.', 'RESULTA QUE EL UNIVERSO ENTERO GIRA, IGUAL QUE UN DISCO.', 'Y EN ALGUNOS SURCOS HACE MUCHO CALOR.'], en: ['SIDE B ENDED AND THE TAPE KEPT SPINNING BY ITSELF.', 'IT TURNS OUT THE WHOLE UNIVERSE SPINS, JUST LIKE A RECORD.', 'AND SOME OF THE GROOVES ARE VERY HOT.'] } },
  { im: 'grupo_d', t: { es: 'SEIS MUNDOS', en: 'SIX REALMS' }, l: { es: ['LOS DE ARRIBA YA LLEGARON AHÍ ABAJO. HASTA LOS DEMONIOS SONRÍEN.', 'DE LA RUEDA SE SALE DE UNA SOLA FORMA: ESCUCHÁNDOLA ENTERA.', 'NO FRENES.'], en: ['THE ONES UPSTAIRS ARE DOWN THERE TOO. EVEN THE DEMONS SMILE.', 'THERE IS ONE WAY OFF THE WHEEL: HEAR ALL OF IT.', 'DO NOT STOP.'] } },
];
const INTRO4 = [
  { im: 'intro7', t: { es: 'LA GIRA SOLAR', en: 'THE SOLAR TOUR' }, l: { es: ['LA TIERRA YA BAILA ENTERA. ENTONCES LLEGÓ UN PEDIDO DE MÁS LEJOS.', 'VENUS, SATURNO, HASTA PLUTÓN: TODOS QUIEREN LA CINTA.', 'LOS DE ARRIBA PUSIERON LA RUTA. ES DE NEÓN, OBVIO.'], en: ['THE WHOLE EARTH IS DANCING. THEN A REQUEST CAME FROM FURTHER OUT.', 'VENUS, SATURN, EVEN PLUTO: THEY ALL WANT THE TAPE.', 'THE ONES UPSTAIRS BUILT THE ROAD. IT IS NEON, OF COURSE.'] } },
  { im: 'grupo', t: { es: 'QUINCE PARADAS', en: 'FIFTEEN STOPS' }, l: { es: ['A LA IZQUIERDA, EL SOL. A LA DERECHA, EL BORDE DE TODO.', 'EN EL ESPACIO NO HAY SONIDO: SUBÍ LA RADIO.', 'NO FRENES.'], en: ['TO THE LEFT, THE SUN. TO THE RIGHT, THE EDGE OF EVERYTHING.', 'THERE IS NO SOUND IN SPACE: TURN UP THE RADIO.', 'DO NOT STOP.'] } },
];
const GOALS = {
  solar: { es: ['EL SOL PUSO EL TEMA Y SE ACERCARON TODOS LOS PLANETAS.', 'POR UNA NOCHE NADIE GIRÓ ALREDEDOR DE NADIE. BAILARON.'], en: ['THE SUN PUT THE TRACK ON AND ALL THE PLANETS CAME CLOSER.', 'FOR ONE NIGHT NOBODY WENT AROUND ANYBODY. THEY JUST DANCED.'] },
  saturno: { es: ['LOS ANILLOS SIEMPRE TUVIERON SURCOS. NADIE LES HABÍA APOYADO UNA PÚA.', 'ES EL DISCO MÁS GRANDE DEL SISTEMA. SUENA IMPECABLE.'], en: ['THE RINGS ALWAYS HAD GROOVES. NOBODY HAD EVER PUT A NEEDLE ON THEM.', 'IT IS THE BIGGEST RECORD IN THE SYSTEM. IT SOUNDS PERFECT.'] },
  neptuno: { es: ['LAS OLAS LLEVABAN SIGLOS CONGELADAS, JUSTO ANTES DE ROMPER.', 'SONÓ EL ESTRIBILLO Y ROMPIERON TODAS JUNTAS.'], en: ['THE WAVES HAD BEEN FROZEN FOR CENTURIES, JUST BEFORE BREAKING.', 'THE CHORUS HIT AND THEY ALL BROKE AT ONCE.'] },
  pluton: { es: ['LE DIJERON QUE YA NO ERA UN PLANETA Y DEJARON DE INVITARLO.', 'HOY LA FIESTA ES EN SU CASA. VINIERON LOS OTROS OCHO.'], en: ['THEY TOLD HIM HE WAS NOT A PLANET AND STOPPED INVITING HIM.', 'TONIGHT THE PARTY IS AT HIS PLACE. THE OTHER EIGHT CAME.'] },
  galaxia: { es: ['EN EL CENTRO DE TODO HAY UN AGUJERO NEGRO QUE GIRA. COMO UN DISCO.', 'LA VÍA LÁCTEA ERA ESTO: LO QUE SE VE CUANDO SUENA FUERTE.'], en: ['AT THE CENTRE OF EVERYTHING A BLACK HOLE SPINS. LIKE A RECORD.', 'SO THAT IS THE MILKY WAY: WHAT LOUD MUSIC LOOKS LIKE.'] },
  avici: { es: ['AVICI QUIERE DECIR SIN PAUSA. LLEVABA UNA ETERNIDAD SIN PARAR.', 'NADIE LES HABÍA DICHO QUE, CON MÚSICA, ESO ES UNA FIESTA.'], en: ['AVICI MEANS WITHOUT A BREAK. IT HAD BEEN GOING FOR ETERNITY.', 'NOBODY HAD TOLD THEM THAT, WITH MUSIC, THAT IS A PARTY.'] },
  animales: { es: ['LA BALLENA CANTÓ EL ESTRIBILLO Y LO AGARRARON TODOS.', 'ACÁ NADIE PIENSA DEMASIADO. POR ESO BAILAN TAN BIEN.'], en: ['THE WHALE SANG THE CHORUS AND EVERYONE PICKED IT UP.', 'NOBODY HERE THINKS TOO MUCH. THAT IS WHY THEY DANCE SO WELL.'] },
  asuras: { es: ['LLEVABAN MIL GUERRAS POR UN ÁRBOL QUE DA FRUTA PARA LOS DE ARRIBA.', 'COLGARON LA ANTENA AHÍ. AHORA PELEAN POR EL MEJOR LUGAR DE LA PISTA.'], en: ['A THOUSAND WARS OVER A TREE THAT ONLY FRUITS FOR THE ONES ABOVE.', 'THEY HUNG THE ANTENNA THERE. NOW THEY FIGHT FOR THE BEST DANCING SPOT.'] },
  devas: { es: ['LOS DIOSES TENÍAN DE TODO, MENOS UN TEMA NUEVO.', 'PIDIERON OTRO. ERA LA PRIMERA VEZ QUE PEDÍAN ALGO.'], en: ['THE GODS HAD EVERYTHING EXCEPT A NEW TUNE.', 'THEY ASKED FOR ANOTHER ONE. IT WAS THE FIRST TIME THEY EVER ASKED.'] },
  nirvana: { es: ['LA CINTA LLEGÓ AL FINAL. NADIE LA DIO VUELTA.', 'NO HIZO FALTA.'], en: ['THE TAPE REACHED THE END. NOBODY FLIPPED IT.', 'THERE WAS NO NEED.'] },
  madrid: { es: ['LA CINTA EMPEZÓ A SONAR A LAS DIEZ DE LA NOCHE. ERA TEMPRANO.', 'LOS DE ARRIBA PIDIERON OTRA RONDA Y SE QUEDARON HASTA EL DESAYUNO.'], en: ['THE TAPE STARTED PLAYING AT TEN AT NIGHT. IT WAS EARLY.', 'THE ONES UPSTAIRS ORDERED ANOTHER ROUND AND STAYED FOR BREAKFAST.'] },
  paris: { es: ['RESULTA QUE LA TORRE SIEMPRE FUE UNA ANTENA.', 'PASARON CIENTO Y PICO DE AÑOS HASTA QUE ALGUIEN LE ENCHUFÓ UNA CINTA.'], en: ['IT TURNS OUT THE TOWER WAS ALWAYS AN ANTENNA.', 'IT TOOK OVER A HUNDRED YEARS FOR SOMEONE TO PLUG A TAPE INTO IT.'] },
  londres: { es: ['EL RELOJ DIO LAS TRECE Y NADIE SE QUEJÓ.', 'LOS GUARDIAS MOVIERON UN PIE. DESPUÉS EL OTRO. SIGUEN SIN SONREÍR.'], en: ['THE CLOCK STRUCK THIRTEEN AND NOBODY COMPLAINED.', 'THE GUARDS MOVED ONE FOOT. THEN THE OTHER. STILL NOT SMILING.'] },
  ny: { es: ['LA SEÑORA CAMBIÓ LA ANTORCHA POR UNA BOLA DE ESPEJOS.', 'LA CIUDAD QUE NUNCA DUERME POR FIN TUVO UN BUEN MOTIVO.'], en: ['THE LADY SWAPPED THE TORCH FOR A MIRROR BALL.', 'THE CITY THAT NEVER SLEEPS FINALLY HAD A GOOD REASON.'] },
  polo: { es: ['LA CINTA SONÓ DESDE EL PINO MÁS ALTO DEL MUNDO.', 'ESTE AÑO LOS REGALOS LLEGARON TARDE. NADIE PREGUNTÓ.'], en: ['THE TAPE PLAYED FROM THE TALLEST PINE IN THE WORLD.', 'PRESENTS WERE LATE THIS YEAR. NOBODY ASKED.'] },
  ruta: { es: ['LA ANTENA DEL BOSQUE EMPEZÓ A LATIR EN VERDE.', 'LOS FANTASMAS PIDIERON OTRA. NO SABÍAN QUE ESTABAN MUERTOS: PENSARON QUE ERA LA PISTA.'], en: ['THE FOREST ANTENNA STARTED BEATING GREEN.', 'THE GHOSTS ASKED FOR ANOTHER ONE. THEY THOUGHT DEATH WAS THE DANCEFLOOR.'] },
  crucero: { es: ['DESDE LAS NUBES SE ESCUCHA EN TODOS LADOS.', 'LOS MINI OVNIS APAGARON EL RAYO Y PRENDIERON LAS LUCES DE COLORES.'], en: ['FROM THE CLOUDS YOU CAN HEAR IT EVERYWHERE.', 'THE MINI UFOS TURNED OFF THE BEAM AND TURNED ON THE PARTY LIGHTS.'] },
  orbital: { es: ['LA SEÑAL SALIÓ DE LA ÓRBITA Y PEGÓ EN LA TIERRA ENTERA.', 'NADIE VOLVIÓ A SONREÍR SIN MOTIVO. AHORA HABÍA MOTIVO.'], en: ['THE SIGNAL LEFT ORBIT AND HIT THE WHOLE EARTH.', 'NOBODY EVER SMILED FOR NO REASON AGAIN. NOW THERE WAS A REASON.'] },
  titan: { es: ['EL TITÁN LLEVABA UN CICLO ENTERO SIN MOVERSE.', 'MOVIÓ LA CABEZA. DESPUÉS EL PIE. DESPUÉS TODA LA LUNA.'], en: ['THE TITAN HAD NOT MOVED FOR A WHOLE CYCLE.', 'FIRST THE HEAD. THEN THE FOOT. THEN THE ENTIRE MOON.'] },
  morir: { es: ['EL SOL ERA UN DISCO. SIEMPRE HABÍA SIDO UN DISCO.', 'LA ÚLTIMA PISTA NO TIENE FINAL. POR ESO SE LLAMA ASÍ.'], en: ['THE SUN WAS A RECORD. IT HAD ALWAYS BEEN A RECORD.', 'THE LAST TRACK HAS NO ENDING. THAT IS WHY IT HAS THAT NAME.'] },
};
const ENDS = {
  tacho: { es: 'TACHO JUNTÓ LOS OVNIS CAÍDOS DEL PISO. LOS SEPARÓ EN PLÁSTICO Y METAL.', en: 'TRASH PICKED UP THE FALLEN UFOS AND SORTED THEM: PLASTIC AND METAL.' },
  tacha: { es: 'TACHA LE PUSO UN MOÑO A LA ANTENA. NADIE SE ANIMÓ A SACARLO.', en: 'TRASHA TIED A BOW ON THE ANTENNA. NOBODY DARED TO TAKE IT OFF.' },
  gato: { es: 'GATO SE DURMIÓ ARRIBA DEL AMPLIFICADOR. ESTABA CALENTITO.', en: 'CAT FELL ASLEEP ON TOP OF THE AMPLIFIER. IT WAS WARM.' },
  gata: { es: 'GATA EMPUJÓ LA CINTA DE LA MESA MIRANDO A TODOS A LOS OJOS. HABÍA COPIA.', en: 'KITTY PUSHED THE TAPE OFF THE TABLE STARING AT EVERYONE. THERE WAS A COPY.' },
  humano: { es: 'HUMANO DIJO QUE NUNCA TUVO MIEDO. DEJÓ LAS MARCAS DE LAS MANOS EN EL VOLANTE.', en: 'MAN SAID HE WAS NEVER SCARED. HIS FINGERS ARE STILL PRINTED ON THE WHEEL.' },
  humana: { es: 'HUMANA PREGUNTÓ SI HABÍA RUTA DE VUELTA. HABÍA. ARRANCÓ DE NUEVO.', en: 'WOMAN ASKED IF THERE WAS A ROAD BACK. THERE WAS. SHE STARTED AGAIN.' },
  palmera: { es: 'PALMERA ESTACIONÓ, ECHÓ RAÍCES Y AHORA COBRA ENTRADA.', en: 'PALM PARKED, GREW ROOTS AND NOW CHARGES ADMISSION.' },
  palmero: { es: 'PALMERO SE PEINÓ EL BIGOTE EN EL ESPEJO Y RECIÉN AHÍ FRENÓ.', en: 'PALMO COMBED HIS MUSTACHE IN THE MIRROR AND ONLY THEN HIT THE BRAKES.' },
};
const ENDS2 = {
  tacho: { es: 'TACHO DIO LA VUELTA AL MUNDO Y SE TRAJO UNA BOLSA DE CADA PAÍS.', en: 'TRASH WENT AROUND THE WORLD AND BROUGHT BACK A BAG FROM EVERY COUNTRY.' },
  tacha: { es: 'TACHA DEJÓ UN MOÑO EN CADA CONTINENTE. TODAVÍA LOS ESTÁN BUSCANDO.', en: 'TRASHA LEFT A BOW ON EVERY CONTINENT. THEY ARE STILL LOOKING FOR THEM.' },
  gato: { es: 'GATO CRUZÓ MEDIO PLANETA. LO QUE MÁS LE GUSTÓ FUE LA CAJA DEL MAPA.', en: 'CAT CROSSED HALF THE PLANET. HIS FAVOURITE PART WAS THE BOX THE MAP CAME IN.' },
  gata: { es: 'GATA EMPUJÓ UNA TORRE EN ITALIA. DICE QUE YA ESTABA TORCIDA.', en: 'KITTY PUSHED A TOWER IN ITALY. SHE SAYS IT WAS ALREADY LEANING.' },
  humano: { es: 'HUMANO NO PREGUNTÓ EL CAMINO NI UNA VEZ. POR ESO DIO LA VUELTA ENTERA.', en: 'MAN NEVER ASKED FOR DIRECTIONS. THAT IS WHY HE WENT ALL THE WAY AROUND.' },
  humana: { es: 'HUMANA MANDÓ CINCO POSTALES. TODAS DICEN LO MISMO: MÁS FUERTE.', en: 'WOMAN SENT FIVE POSTCARDS. THEY ALL SAY THE SAME: LOUDER.' },
  palmera: { es: 'PALMERA PASÓ LA ADUANA DICIENDO QUE ERA DECORACIÓN.', en: 'PALM WENT THROUGH CUSTOMS CLAIMING TO BE DECORATION.' },
  palmero: { es: 'PALMERO VOLVIÓ CON MEDIO BIGOTE BRONCEADO Y MEDIO CONGELADO.', en: 'PALMO CAME BACK WITH HALF HIS MUSTACHE TANNED AND HALF FROZEN.' },
};
const ENDS3 = {
  tacho: { es: 'TACHO RECICLÓ SU KARMA. LO SEPARÓ EN BUENO, MALO Y VIDRIO.', en: 'TRASH RECYCLED HIS KARMA. HE SORTED IT: GOOD, BAD AND GLASS.' },
  tacha: { es: 'TACHA LE ATÓ UN MOÑO A LA RUEDA DE LA VIDA. AHORA PARECE UN REGALO.', en: 'TRASHA TIED A BOW ON THE WHEEL OF LIFE. NOW IT LOOKS LIKE A PRESENT.' },
  gato: { es: 'A GATO LE QUEDABAN SIETE VIDAS. PIDIÓ QUE SE LAS DIERAN TODAS JUNTAS.', en: 'CAT HAD SEVEN LIVES LEFT. HE ASKED FOR ALL OF THEM AT ONCE.' },
  gata: { es: 'GATA EMPUJÓ UN CALDERO DEL BORDE. LOS DEMONIOS LE OFRECIERON TRABAJO.', en: 'KITTY PUSHED A CAULDRON OFF THE EDGE. THE DEMONS OFFERED HER A JOB.' },
  humano: { es: 'HUMANO RENACIÓ COMO HUMANO. DICE QUE ERA LO QUE QUERÍA.', en: 'MAN WAS REBORN AS A MAN. HE SAYS THAT WAS THE PLAN.' },
  humana: { es: 'HUMANA CRUZÓ EL INFIERNO DOS VECES. LA SEGUNDA, POR EL PAISAJE.', en: 'WOMAN CROSSED HELL TWICE. THE SECOND TIME, FOR THE VIEW.' },
  palmera: { es: 'PALMERA BUSCÓ UN ÁRBOL PARA SENTARSE A MEDITAR. ERA ELLA.', en: 'PALM LOOKED FOR A TREE TO MEDITATE UNDER. IT WAS HER.' },
  palmero: { es: 'PALMERO SE DESPRENDIÓ DE TODO LO MATERIAL. EL BIGOTE NO CUENTA.', en: 'PALMO LET GO OF ALL MATERIAL THINGS. THE MUSTACHE DOES NOT COUNT.' },
};
const ENDS4 = {
  tacho: { es: 'TACHO JUNTÓ TODA LA BASURA ESPACIAL. TARDÓ UN RATO. HABÍA MUCHA.', en: 'TRASH PICKED UP ALL THE SPACE JUNK. IT TOOK A WHILE. THERE WAS A LOT.' },
  tacha: { es: 'TACHA LE ATÓ UN MOÑO A SATURNO. COMBINA CON LOS ANILLOS.', en: 'TRASHA TIED A BOW ON SATURN. IT GOES WELL WITH THE RINGS.' },
  gato: { es: 'GATO MIRÓ FIJO AL AGUJERO NEGRO UNA HORA. EL AGUJERO NEGRO PARPADEÓ.', en: 'CAT STARED AT THE BLACK HOLE FOR AN HOUR. THE BLACK HOLE BLINKED.' },
  gata: { es: 'GATA EMPUJÓ UN ASTEROIDE DEL BORDE. LLEGA EN CUATRO MIL AÑOS.', en: 'KITTY PUSHED AN ASTEROID OFF THE EDGE. IT ARRIVES IN FOUR THOUSAND YEARS.' },
  humano: { es: 'HUMANO DIJO QUE NO LE HACÍA FALTA CASCO. LO DIJO CON EL CASCO PUESTO.', en: 'MAN SAID HE DID NOT NEED A HELMET. HE SAID IT WEARING A HELMET.' },
  humana: { es: 'HUMANA PLANTÓ UNA BANDERA EN CADA PLANETA. TODAS DICEN: ACÁ HUBO FIESTA.', en: 'WOMAN PLANTED A FLAG ON EVERY PLANET. THEY ALL SAY: THERE WAS A PARTY HERE.' },
  palmera: { es: 'PALMERA ES EL PRIMER ÁRBOL DE PLUTÓN. YA PIDIÓ UN REGADOR.', en: 'PALM IS THE FIRST TREE ON PLUTO. SHE HAS ALREADY ASKED FOR A WATERING CAN.' },
  palmero: { es: 'SIN GRAVEDAD, EL BIGOTE DE PALMERO APUNTA PARA ARRIBA. LE GUSTA.', en: 'WITH NO GRAVITY, PALMO\'S MUSTACHE POINTS UP. HE LIKES IT.' },
};
const OVER = { es: ['SE CORTÓ LA MÚSICA', 'SIN MÚSICA NO HAY RUTA.'], en: ['THE MUSIC STOPPED', 'NO MUSIC, NO ROAD.'] };

const TX = {
  full: { es: 'PANTALLA COMPLETA', en: 'FULLSCREEN' },
  start: { es: 'PULSÁ ENTER', en: 'PRESS ENTER' }, startP: { es: 'PULSÁ START', en: 'PRESS START' }, startT: { es: 'TOCÁ LA PANTALLA', en: 'TAP THE SCREEN' },
  setup: { es: 'TU CARRERA', en: 'YOUR RACE' }, mode: { es: 'MODO', en: 'MODE' }, cc: { es: 'MOTOR', en: 'ENGINE' }, traf: { es: 'TRÁFICO', en: 'TRAFFIC' }, box: { es: 'CAJA', en: 'GEARBOX' }, items: { es: 'ÍTEMS', en: 'ITEMS' },
  race: { es: 'CORRER', en: 'RACE' }, world: { es: 'MUNDO', en: 'WORLD' }, selw: { es: 'ELEGÍ TU MUNDO', en: 'CHOOSE YOUR WORLD' }, multi: { es: 'MULTIJUGADOR', en: 'MULTIPLAYER' }, album: { es: 'LA RADIO', en: 'THE RADIO' }, rec: { es: 'RÉCORDS', en: 'RECORDS' }, opt: { es: 'OPCIONES', en: 'OPTIONS' }, story: { es: 'LA HISTORIA', en: 'THE STORY' },
  sel: { es: 'ELEGÍ TU CONDUCTOR', en: 'CHOOSE YOUR DRIVER' }, tune: { es: 'ELEGÍ TU RADIO', en: 'TUNE YOUR RADIO' }, tuning: { es: 'SINTONIZANDO', en: 'TUNING' },
  time: { es: 'TIEMPO', en: 'TIME' }, score: { es: 'PUNTOS', en: 'SCORE' }, zone: { es: 'ZONA', en: 'ZONE' }, ext: { es: '¡TIEMPO EXTRA!', en: 'EXTENDED PLAY!' }, free: { es: '¡LIBRE!', en: 'FREE!' },
  auto: { es: 'AUTOMÁTICA', en: 'AUTOMATIC' }, man: { es: 'MANUAL', en: 'MANUAL' }, top: { es: 'VELOCIDAD', en: 'TOP SPEED' }, acc: { es: 'ARRANQUE', en: 'LAUNCH' }, grip: { es: 'AGARRE', en: 'GRIP' }, off: { es: 'TODO TERRENO', en: 'OFF-ROAD' }, gears: { es: 'MARCHAS', en: 'GEARS' },
  pause: { es: 'PAUSA', en: 'PAUSE' }, cont: { es: 'SEGUIR', en: 'RESUME' }, again: { es: 'EMPEZAR DE NUEVO', en: 'RESTART' }, quit: { es: 'SALIR AL TÍTULO', en: 'QUIT TO TITLE' }, back: { es: 'VOLVER', en: 'BACK' },
  goal: { es: '¡LLEGASTE!', en: 'GOAL!' }, bonus: { es: 'BONUS DE TIEMPO', en: 'TIME BONUS' }, freed: { es: 'LIBERADOS', en: 'FREED' }, pos: { es: 'PUESTO', en: 'PLACE' }, tot: { es: 'TOTAL', en: 'TOTAL' }, ttime: { es: 'TU TIEMPO', en: 'YOUR TIME' },
  name: { es: 'TU NOMBRE', en: 'YOUR NAME' }, wait: { es: 'CARGANDO', en: 'LOADING' },
};
