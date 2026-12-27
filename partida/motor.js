/* Datos y cálculo de «Nuestras próximas vacaciones». Sin red ni servidor: todo corre en el teléfono. */
(function (root) {
  'use strict';

  /* Precios orientativos por persona saliendo de Madrid (consultados en diciembre de 2026).
     v: vuelo ida y vuelta · d: gasto por día (dormir, comer, moverse, entradas) · h: horas de viaje
     p: [playa, ciudad, naturaleza, historia, noche y música, comer] de 0 a 3
     t: máximas habituales en enero, abril, julio y octubre · mal: meses a evitar (0 = enero) */
  const DEST = [
    ['lis', 'Lisboa y Sintra', 'Portugal', 95, 105, 1.4, 3, [1, 3, 1, 3, 2, 3], 2, 1, 0, 2, 0, [15, 20, 28, 23], [], 'Miradores, fado y el Atlántico a media hora.'],
    ['opo', 'Oporto y el Duero', 'Portugal', 85, 100, 1.3, 3, [1, 2, 2, 2, 1, 3], 2, 1, 0, 1, 0, [14, 18, 25, 21], [], 'Ciudad chica, bodegas y tren junto al río.'],
    ['azo', 'Azores', 'Portugal', 230, 100, 4, 6, [1, 0, 3, 1, 0, 2], 2, 3, 1, 0, 1, [17, 18, 25, 22], [0, 1, 11], 'Volcanes, ballenas y aguas termales en medio del océano.'],
    ['can', 'Tenerife y La Gomera', 'España', 125, 105, 3, 4, [3, 1, 3, 1, 1, 2], 3, 2, 0, 1, 1, [21, 22, 28, 26], [], 'Playa y monte con buen tiempo todo el año.'],
    ['men', 'Menorca', 'España', 110, 125, 1.4, 4, [3, 0, 2, 1, 0, 2], 3, 1, 0, 2, 0, [14, 19, 29, 23], [0, 1, 11], 'Calas, camino de costa y poco más que hacer. Esa es la gracia.'],
    ['ast', 'Asturias y Picos de Europa', 'España', 70, 95, 3, 3, [1, 1, 3, 1, 0, 3], 2, 2, 0, 0, 1, [13, 16, 23, 19], [], 'Montaña, sidra y playas verdes sin tomar un avión.'],
    ['rom', 'Roma y Nápoles', 'Italia', 130, 145, 2.5, 4, [0, 3, 0, 3, 1, 3], 1, 2, 0, 3, 1, [12, 19, 32, 23], [], 'Ruinas, pizza y caos bien llevado.'],
    ['sic', 'Sicilia', 'Italia', 140, 130, 2.8, 6, [3, 1, 2, 3, 1, 3], 2, 2, 1, 1, 2, [15, 19, 31, 25], [], 'Etna, templos griegos y mercados de pescado.'],
    ['gre', 'Atenas y las Cícladas', 'Grecia', 215, 115, 3.7, 6, [3, 1, 1, 3, 2, 3], 3, 1, 1, 2, 2, [13, 20, 33, 24], [0, 1, 11], 'Unos días de Acrópolis y el resto en barco entre islas.'],
    ['mar', 'Marrakech y el Atlas', 'Marruecos', 110, 78, 2, 4, [0, 2, 2, 3, 1, 2], 1, 2, 2, 2, 1, [18, 25, 37, 28], [6, 7], 'Otro mundo a dos horas: zocos, montaña y desierto.'],
    ['est', 'Estambul y Capadocia', 'Turquía', 230, 74, 4.5, 6, [0, 3, 2, 3, 2, 3], 1, 2, 2, 2, 2, [9, 17, 29, 20], [], 'Bósforo, mezquitas y globos al amanecer.'],
    ['ber', 'Berlín', 'Alemania', 150, 150, 3, 3, [0, 3, 1, 3, 3, 2], 1, 2, 0, 1, 0, [4, 14, 25, 14], [], 'Clubes, arte y la historia del siglo XX en la calle.'],
    ['bud', 'Budapest', 'Hungría', 130, 82, 3.2, 3, [0, 3, 0, 3, 3, 2], 3, 1, 1, 2, 0, [4, 18, 28, 17], [], 'Baños termales de día, bares en ruinas de noche.'],
    ['lon', 'Londres', 'Reino Unido', 115, 185, 2.5, 3, [0, 3, 0, 3, 3, 2], 0, 3, 0, 3, 0, [8, 14, 24, 15], [], 'Museos gratis, conciertos y mercados. Barata no es.'],
    ['ams', 'Ámsterdam y Utrecht', 'Países Bajos', 155, 185, 2.6, 3, [0, 3, 0, 2, 3, 1], 2, 1, 0, 3, 0, [6, 13, 22, 14], [], 'Canales, bici y electrónica.'],
    ['isl', 'Islandia', 'Islandia', 300, 230, 4.5, 6, [0, 0, 3, 1, 0, 1], 1, 3, 2, 1, 3, [2, 6, 14, 7], [], 'Ruta en auto entre glaciares, cascadas y, en invierno, auroras.'],
    ['jor', 'Jordania', 'Jordania', 300, 105, 5.5, 6, [1, 1, 3, 3, 0, 2], 1, 3, 2, 1, 2, [12, 23, 33, 27], [6, 7], 'Petra, noche en Wadi Rum y flotar en el mar Muerto.'],
    ['egi', 'Egipto por el Nilo', 'Egipto', 350, 62, 6, 7, [1, 2, 1, 3, 0, 1], 1, 2, 2, 3, 2, [20, 30, 40, 32], [5, 6, 7], 'Pirámides, Luxor y navegar hasta Asuán.'],
    ['cab', 'Cabo Verde', 'Cabo Verde', 400, 105, 6, 7, [3, 0, 2, 1, 2, 2], 3, 2, 1, 0, 2, [25, 26, 29, 30], [7, 8], 'Playa, volcán y mucha música en vivo.'],
    ['jap', 'Tokio y Kioto', 'Japón', 900, 150, 16, 10, [0, 3, 2, 3, 2, 3], 1, 3, 2, 3, 2, [10, 19, 30, 22], [5, 6, 7], 'Neones, templos y comer bien en cualquier esquina.'],
    ['tai', 'Tailandia', 'Tailandia', 650, 66, 15, 10, [3, 2, 2, 2, 3, 3], 3, 2, 2, 2, 2, [32, 35, 33, 33], [6, 7, 8, 9], 'Bangkok, templos del norte e islas para terminar.'],
    ['vie', 'Vietnam', 'Vietnam', 800, 54, 17, 12, [2, 2, 3, 3, 1, 3], 1, 3, 2, 1, 3, [21, 28, 33, 29], [8, 9, 10], 'De Hanói al sur, con paisaje y comida todo el camino.'],
    ['bal', 'Bali', 'Indonesia', 850, 64, 18, 12, [3, 0, 3, 2, 2, 2], 3, 2, 2, 2, 1, [30, 31, 29, 31], [0, 1, 11], 'Arrozales, templos y olas.'],
    ['nyc', 'Nueva York', 'Estados Unidos', 600, 215, 8.5, 5, [0, 3, 0, 2, 3, 3], 0, 3, 1, 3, 0, [4, 16, 29, 18], [], 'La ciudad entera como plan. Dormir es lo caro.'],
    ['mex', 'Ciudad de México y Oaxaca', 'México', 750, 76, 11, 9, [1, 3, 1, 3, 2, 3], 1, 2, 1, 2, 1, [22, 27, 24, 23], [5, 6, 7, 8], 'Museos, mezcal y una de las mejores cocinas del mundo.'],
    ['yuc', 'Yucatán y el Caribe', 'México', 680, 90, 10.5, 8, [3, 0, 3, 3, 2, 2], 3, 2, 1, 2, 1, [28, 31, 33, 31], [7, 8, 9], 'Cenotes, ruinas mayas y mar turquesa.'],
    ['col', 'Colombia', 'Colombia', 880, 64, 10.5, 9, [3, 2, 3, 2, 3, 2], 2, 2, 1, 1, 2, [27, 27, 28, 27], [3, 9, 10], 'Cartagena, café y salsa en un mismo viaje.'],
    ['per', 'Perú', 'Perú', 900, 64, 12, 10, [0, 1, 3, 3, 0, 3], 0, 3, 2, 2, 3, [19, 20, 19, 21], [0, 1, 2], 'Lima para comer, Cusco y Machu Picchu para caminar.'],
    ['arg', 'Buenos Aires y Patagonia', 'Argentina', 1050, 80, 13, 12, [0, 3, 3, 2, 3, 3], 1, 2, 0, 1, 2, [28, 21, 13, 20], [5, 6, 7], 'Asado, teatro y glaciares.']
  ].map(a => ({ id: a[0], n: a[1], pais: a[2], v: a[3], d: a[4], h: a[5], min: a[6], p: a[7], relax: a[8], acc: a[9], nov: a[10], gente: a[11], mov: a[12], t: a[13], mal: a[14], txt: a[15] }));

  /* tipo: 'uno' | 'multi' · orden: true si las opciones forman una escala */
  const PREG = [
    { id: 'dias', q: '¿Cuánto tiempo te querés ir?', c: 'Duración', orden: 1, o: ['Una escapada de 4 días', 'Una semana', 'Dos semanas', 'Un mes entero'] },
    { id: 'plan', q: '¿Qué tiene que haber sí o sí?', c: 'Plan', multi: 2, o: ['Playa y mar', 'Ciudad para caminar', 'Naturaleza', 'Historia y cultura', 'Noche y música', 'Comer muy bien'] },
    { id: 'ritmo', q: '¿Cómo querés volver?', c: 'Ritmo', orden: 1, o: ['Descansado', 'Mitad y mitad', 'Agotado, pero con mil historias'] },
    { id: 'clima', q: '¿Qué clima te pide el cuerpo?', c: 'Clima', libre: 3, o: ['Calor', 'Templado, de campera liviana', 'Frío o nieve', 'Me da igual'] },
    { id: 'lejos', q: '¿Cuánto viaje aguantás para llegar?', c: 'Distancia', orden: 1, o: ['Hasta 3 horas', 'Hasta 7 horas', 'Lo que haga falta'] },
    { id: 'nov', q: '¿Qué tan distinto a casa?', c: 'Novedad', orden: 1, o: ['Parecido y fácil', 'Un poco distinto', 'Otro mundo'] },
    { id: 'veto', q: '¿Qué te arruinaría el viaje?', c: 'Lo que lo arruina', libre: 4, o: ['Demasiada gente', 'Un calor insoportable', 'Pasarla haciendo y deshaciendo valijas', 'Gastar más de lo pensado', 'Nada en especial'] },
    { id: 'epoca', q: '¿En qué época te gustaría salir?', c: 'Época', multi: 2, o: ['Primavera', 'Verano', 'Otoño', 'Invierno'] },
    { id: 'espera', q: '¿Cuánto podés esperar?', c: 'Espera', orden: 1, o: ['3 meses como mucho', 'Hasta 6 meses', 'Hasta un año', 'Lo que haga falta'] },
    { id: 'tope', q: '¿Cuál es tu tope de gasto, solo tu parte?', c: 'Tope', orden: 1, o: ['400 €', '800 €', '1.500 €', '2.500 €', '4.000 €'] },
    { id: 'mes', q: '¿Cuánto podés apartar por mes sin sufrir?', c: 'Ahorro al mes', orden: 1, o: ['50 €', '100 €', '200 €', '300 €', '500 €'] },
    { id: 'ya', q: '¿Cuánto ponés de entrada?', c: 'De entrada', orden: 1, o: ['Nada, arranco de cero', '100 €', '300 €', '600 €', '1.000 €'] },
    { id: 'conf', q: '¿Cómo querés dormir y comer?', c: 'Comodidad', orden: 1, o: ['Con lo justo', 'Cómodo, sin lujos', 'Dándonos el gusto'] },
    { id: 'met', q: '¿Qué forma de ahorrar te funciona de verdad?', c: 'Método de ahorro', o: ['Transferencia automática al cobrar', 'Un bote común a la vista', 'Una cuota que sube cada mes', 'Recortar un gasto fijo', 'Ingresos extra o vender cosas'] },
    { id: 'rep', q: '¿Cómo repartimos los gastos?', c: 'Reparto', libre: 2, o: ['Mitad y mitad', 'Según lo que puede apartar cada uno', 'Me da igual'] },
    { id: 'prio', q: 'Si no coincidimos, ¿qué defendés?', c: 'Lo que más pesa', o: ['El lugar', 'La fecha', 'Gastar poco', 'Que sea fácil y tranquilo'] }
  ];
  const Q = {}; PREG.forEach((p, i) => Q[p.id] = i);

  const DIAS = [4, 7, 14, 30], FDIAS = [1, 1, 0.9, 0.7];
  const TOPE = [400, 800, 1500, 2500, 4000], MES = [50, 100, 200, 300, 500], YA = [0, 100, 300, 600, 1000];
  const PAC = [3, 6, 12, 30], CONF = [0.65, 1, 1.55], HORAS = [3, 7, 99];
  const EPOCA = [[2, 3, 4], [5, 6, 7], [8, 9, 10], [11, 0, 1]];
  const FMES = [0.9, 0.9, 1, 1.05, 1, 1.1, 1.25, 1.3, 1, 0.95, 0.9, 1.2];
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const CRIT = [
    ['plan', 'Lo que hay para hacer', 3], ['clima', 'Clima', 1.5], ['ritmo', 'Ritmo', 1], ['lejos', 'Distancia', 1], ['nov', 'Novedad', 1],
    ['tope', 'Presupuesto', 2.5], ['epoca', 'Época del año', 1.5], ['dias', 'Duración', 1.5], ['espera', 'Espera', 1], ['veto', 'Evita lo que lo arruina', 1.5]
  ].map(a => ({ id: a[0], n: a[1], w: a[2] }));
  const NC = CRIT.length, HOR = 24;
  const PRIO = [['plan', 'nov'], ['epoca', 'espera'], ['tope'], ['lejos', 'ritmo', 'veto']];

  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const bits = m => { const r = []; for (let i = 0; i < 6; i++) if (m >> i & 1) r.push(i); return r; };

  function temp(d, m) { /* interpola entre enero, abril, julio y octubre */
    const i = Math.floor(m / 3), f = (m % 3) / 3, s = (1 - Math.cos(Math.PI * f)) / 2;
    return d.t[i] * (1 - s) + d.t[(i + 1) % 4] * s;
  }
  function pesos(r) {
    const w = CRIT.map(c => c.w);
    PRIO[r[Q.prio]].forEach(id => { w[CRIT.findIndex(c => c.id === id)] *= 2; });
    return w;
  }
  function costo(d, mes, iD, conf, prec) {
    const p = prec && prec[d.id];
    const vuelo = Math.round(p ? p[0] : d.v * FMES[mes]);
    const estancia = Math.round((p ? p[1] : d.d * conf) * DIAS[iD] * FDIAS[iD]);
    const margen = Math.round((vuelo + estancia) * 0.1);
    return { vuelo, estancia, margen, total: vuelo + estancia + margen };
  }
  function reparto(A, B) {
    const a = A[Q.rep], b = B[Q.rep];
    return (a === 2 ? (b === 2 ? 0 : b) : b === 2 ? a : a === b ? a : 1); /* 0 mitad, 1 proporcional */
  }
  /* cuántos meses de ahorro hacen falta */
  function mesesAhorro(pp, A, B, rep) {
    const ma = MES[A[Q.mes]], mb = MES[B[Q.mes]], ya = YA[A[Q.ya]], yb = YA[B[Q.ya]];
    if (rep === 0) return Math.max(Math.ceil(Math.max(0, pp - ya) / ma), Math.ceil(Math.max(0, pp - yb) / mb));
    return Math.ceil(Math.max(0, 2 * pp - ya - yb) / (ma + mb));
  }

  function criterios(r, d, mes, k, iD, pp, out, o) {
    const T = temp(d, mes);
    const pl = bits(r[Q.plan]);
    out[o] = pl.reduce((s, i) => s + d.p[i], 0) / (3 * pl.length);
    const q = r[Q.clima];
    let cl = q === 0 ? clamp((T - 17) / 9, 0, 1) : q === 1 ? clamp(1 - Math.max(0, 16 - T, T - 26) / 9, 0, 1) : q === 2 ? clamp((17 - T) / 9, 0, 1) : 0.9;
    if (d.mal.includes(mes)) cl *= 0.45;
    out[o + 1] = cl;
    const rt = r[Q.ritmo];
    out[o + 2] = rt === 0 ? d.relax / 3 : rt === 2 ? d.acc / 3 : 1 - Math.abs(d.relax - d.acc) * 0.15;
    out[o + 3] = clamp(1 - Math.max(0, d.h - HORAS[r[Q.lejos]]) / 7, 0, 1);
    out[o + 4] = 1 - Math.abs(d.nov - r[Q.nov]) * 0.42;
    const x = pp / TOPE[r[Q.tope]];
    out[o + 5] = clamp(x <= 0.7 ? 1 : x <= 1 ? 1 - (x - 0.7) * 0.5 : 0.85 - (x - 1) * 1.7, 0, 1);
    out[o + 6] = bits(r[Q.epoca]).some(e => EPOCA[e].includes(mes)) ? 1 : 0.3;
    out[o + 7] = [1, 0.6, 0.2, 0][Math.abs(iD - r[Q.dias])];
    out[o + 8] = clamp(1 - Math.max(0, k - PAC[r[Q.espera]]) / 9, 0, 1);
    const v = r[Q.veto], alta = (mes === 6 || mes === 7) ? 0.15 : 0;
    out[o + 9] = v === 0 ? clamp(1 - d.gente * 0.28 - alta, 0, 1) : v === 1 ? clamp(1 - (T - 27) / 7, 0, 1) : v === 2 ? 1 - d.mov * 0.28 : v === 3 ? clamp(1.6 - x, 0, 1) : 0.9;
  }

  function azar(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  function calcular(A, B, ts, fuera, prec) {
    const hoy = new Date(ts), m0 = hoy.getMonth(), y0 = hoy.getFullYear();
    const conf = (CONF[A[Q.conf]] + CONF[B[Q.conf]]) / 2, rep = reparto(A, B);
    const ops = [], ca = [], cb = [], tmp = new Array(NC);
    DEST.forEach((d, di) => {
      if (fuera.includes(d.id)) return;
      for (let iD = 0; iD < 4; iD++) {
        if (DIAS[iD] < d.min) continue;
        for (let k = 1; k <= HOR; k++) {
          const mes = (m0 + k) % 12, c = costo(d, mes, iD, conf, prec), nec = mesesAhorro(c.total, A, B, rep);
          if (nec > k) continue;
          ops.push({ di, d, iD, k, mes, anio: y0 + Math.floor((m0 + k) / 12), c, nec });
          criterios(A, d, mes, k, iD, c.total, tmp, 0); for (let i = 0; i < NC; i++) ca.push(tmp[i]);
          criterios(B, d, mes, k, iD, c.total, tmp, 0); for (let i = 0; i < NC; i++) cb.push(tmp[i]);
        }
      }
    });
    /* Lo que se pasa más de un 20 % del tope más bajo queda afuera, salvo que no quede nada */
    const techo = Math.min(TOPE[A[Q.tope]], TOPE[B[Q.tope]]);
    let lim = [1.2, 1.6, 99].find(f => ops.some(o => o.c.total <= techo * f)) * techo;
    for (let i = ops.length - 1; i >= 0; i--) if (ops[i].c.total > lim) { ops.splice(i, 1); ca.splice(i * NC, NC); cb.splice(i * NC, NC); }
    const CA = Float32Array.from(ca), CB = Float32Array.from(cb), wa = pesos(A), wb = pesos(B);
    const punt = (C, w, i) => { let s = 0, t = 0; for (let j = 0; j < NC; j++) { s += C[i * NC + j] * w[j]; t += w[j]; } return s / t; };
    ops.forEach((o, i) => {
      o.a = punt(CA, wa, i); o.b = punt(CB, wb, i);
      o.j = Math.sqrt(o.a * o.b) - o.k * 0.0004; /* a igualdad, antes */
      o.ca = Array.from(CA.subarray(i * NC, i * NC + NC)); o.cb = Array.from(CB.subarray(i * NC, i * NC + NC));
    });
    const mejor = {}; ops.forEach(o => { const m = mejor[o.d.id]; if (!m || o.j > m.j) mejor[o.d.id] = o; });
    const rank = Object.values(mejor).sort((x, y) => y.j - x.j);

    /* ¿Aguanta el resultado si las prioridades fueran otras? Se repite moviendo cada peso hasta un 50 %. */
    const SIM = 400, rnd = azar(ts % 2147483647), gana = {}, na = new Array(NC), nb = new Array(NC);
    if (ops.length) for (let s = 0; s < SIM; s++) {
      let sa = 0, sb = 0;
      for (let j = 0; j < NC; j++) { sa += na[j] = wa[j] * (0.5 + rnd()); sb += nb[j] = wb[j] * (0.5 + rnd()); }
      let bi = 0, bv = -1;
      for (let i = 0; i < ops.length; i++) {
        let x = 0, y = 0; const z = i * NC;
        for (let j = 0; j < NC; j++) { x += CA[z + j] * na[j]; y += CB[z + j] * nb[j]; }
        const v = x * y / (sa * sb); if (v > bv) { bv = v; bi = i; }
      }
      const id = ops[bi].d.id; gana[id] = (gana[id] || 0) + 1;
    }
    rank.forEach(o => o.sim = Math.round((gana[o.d.id] || 0) / SIM * 100));

    const porMes = (id, n) => { /* mejor nota conjunta de ese destino en cada uno de los próximos n meses */
      const r = [];
      for (let k = 1; k <= n; k++) {
        let b = null; ops.forEach(o => { if (o.d.id === id && o.k === k && (!b || o.j > b.j)) b = o; });
        r.push({ k, mes: (m0 + k) % 12, anio: y0 + Math.floor((m0 + k) / 12), j: b ? b.j : null, t: Math.round(temp(DEST.find(d => d.id === id), (m0 + k) % 12)) });
      }
      return r;
    };
    const parecido = PREG.map((p, i) => {
      const a = A[i], b = B[i];
      if (p.libre != null && (a === p.libre || b === p.libre)) return 1;
      if (p.multi) { const x = bits(a), y = bits(b), n = x.filter(v => y.includes(v)).length; return n / new Set([...x, ...y]).size; }
      return p.orden ? 1 - Math.abs(a - b) / (p.o.length - 1) : a === b ? 1 : 0;
    });
    return { rank, parecido, acuerdo: Math.round(parecido.reduce((s, x) => s + x, 0) / parecido.length * 100), rep, conf, porMes, wa, wb, m0, y0, n: ops.length, SIM };
  }

  function plan(o, A, B, rep) { /* cuotas mes a mes hasta la salida */
    const pp = o.c.total, ya = YA[A[Q.ya]], yb = YA[B[Q.ya]], ma = MES[A[Q.mes]], mb = MES[B[Q.mes]];
    let ra, rb;
    if (rep === 0) { ra = Math.max(0, pp - ya); rb = Math.max(0, pp - yb); }
    else { const r = Math.max(0, 2 * pp - ya - yb); ra = r * ma / (ma + mb); rb = r - ra; }
    const metA = A[Q.met], metB = B[Q.met], base = Math.min(metA, metB), extra = metA === metB ? null : Math.max(metA, metB);
    const k = o.k; let s = 0;
    if (base === 2 || extra === 2) s = k > 1 ? clamp(Math.min(ra ? ma * k / ra : 9, rb ? mb * k / rb : 9) - 1, 0, 0.3) : 0;
    const f = i => k === 1 ? 1 : 1 - s + 2 * s * i / (k - 1);
    const pasos = [{ a: ya, b: yb }];
    for (let i = 0; i < k; i++) { const u = pasos[i]; pasos.push({ a: u.a + ra / k * f(i), b: u.b + rb / k * f(i) }); }
    const vuelos = 2 * o.c.vuelo, iv = pasos.findIndex(x => x.a + x.b >= vuelos - 0.5);
    return { cuotaA: ra / k, cuotaB: rb / k, pasos, meta: 2 * pp, iv, base, extra, sube: s, ya, yb };
  }

  const M = { DEST, PREG, Q, DIAS, TOPE, MES, YA, CRIT, MESES, EPOCA, calcular, plan, bits, temp };
  if (typeof module !== 'undefined') module.exports = M; else root.Motor = M;
})(this);
