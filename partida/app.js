'use strict';
(() => {
  const { DEST, PREG, Q, DIAS, TOPE, MES, YA, CRIT, MESES, calcular, plan, bits, temp } = Motor;
  const $ = s => document.querySelector(s), app = $('#app');
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const eur = n => { const s = String(Math.round(n)); return (s.length > 3 ? s.replace(/\B(?=(\d{3})+$)/g, '.') : s) + ' €'; };
  const pc = x => Math.round(x * 100);
  const may = t => t[0].toUpperCase() + t.slice(1);
  const lista = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' y ' + a[a.length - 1];
  const LL = DEST.reduce((o, d) => (o[d.id] = d, o), {});

  /* ---------- datos guardados ---------- */
  const CLAVE = 'proxima-partida', ABC = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ-_';
  let S = { n: null, yo: null, r: [], borr: null }, guarda = true;
  try { const g = JSON.parse(localStorage.getItem(CLAVE)); if (g && Array.isArray(g.r)) S = Object.assign(S, g); } catch (e) { guarda = false; }
  const salvar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(S)); } catch (e) { guarda = false; } };

  const valida = a => Array.isArray(a) && a.length === PREG.length && a.every((v, i) => Number.isInteger(v) && v >= 0 && (PREG[i].multi ? v > 0 && v < 1 << PREG[i].o.length : v < PREG[i].o.length));
  const aTxt = a => a ? a.map(v => ABC[v]).join('') : 0;
  const deTxt = t => { if (typeof t !== 'string') return null; const a = [...t].map(c => ABC.indexOf(c)); return valida(a) ? a : null; };
  const limpia = n => String(n || '').trim().slice(0, 20);
  function empaquetar() {
    const o = { n: S.n, r: S.r.slice(-10).map(r => [r.t, aTxt(r.a), aTxt(r.b), r.x, r.p, r.v]) };
    return btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function desempaquetar(t) {
    const o = JSON.parse(decodeURIComponent(escape(atob(t.replace(/-/g, '+').replace(/_/g, '/')))));
    const rs = (o.r || []).map(q => {
      const p = {}; for (const k in (q[4] || {})) if (LL[k] && Array.isArray(q[4][k]) && q[4][k].every(x => Number.isFinite(x) && x >= 0 && x < 1e5)) p[k] = q[4][k].slice(0, 2);
      return { t: +q[0], a: deTxt(q[1]), b: deTxt(q[2]), x: (Array.isArray(q[3]) ? q[3] : []).filter(k => LL[k]), p, v: +q[5] || 0 };
    }).filter(r => Number.isFinite(r.t) && r.t > 0 && (r.a || r.b));
    return { n: Array.isArray(o.n) && o.n.length === 2 ? o.n.map(limpia) : null, r: rs };
  }
  function fundir(o) {
    if (o.n && o.n[0] && o.n[1]) S.n = o.n;
    let ultima = null;
    o.r.forEach(n => {
      let l = S.r.find(r => r.t === n.t);
      if (!l) { /* cada uno empezó por su lado: se juntan en la misma partida */
        l = S.r.find(r => (!r.a !== !r.b) && (!n.a !== !n.b) && !r.a === !!n.a);
        if (l) l.t = Math.min(l.t, n.t);
      }
      if (!l) { S.r.push(n); ultima = n; return; }
      const antes = l.a && l.b;
      l.a = l.a || n.a; l.b = l.b || n.b;
      if (n.v > l.v) { l.x = n.x; l.p = n.p; l.v = n.v; }
      if (!antes && l.a && l.b) ultima = l;
    });
    S.r.sort((x, y) => x.t - y.t);
    /* enlace ya abierto antes: vuelve a mostrar el último resultado, salvo que falte responder */
    return ultima || (abierta() ? null : cerradas().pop() || null);
  }
  const abierta = () => S.r.find(r => !(r.a && r.b));
  const cerradas = () => S.r.filter(r => r.a && r.b);

  let V = { p: 'inicio' }; /* pantalla actual */
  const ir = v => { V = v; pintar(); scrollTo(0, 0); };

  function leerEnlace() {
    const h = location.hash.slice(1), m = h.match(/^([nd])=(.+)$/);
    if (!m) return false;
    let ok = false, u = null;
    try {
      if (m[1] === 'n') { const n = decodeURIComponent(m[2].replace(/\+/g, ' ')).split(',').map(limpia); if (n[0] && n[1] && !S.n) S.n = n; ok = true; }
      else { u = fundir(desempaquetar(m[2])); ok = true; }
    } catch (e) { V = { p: 'inicio', error: 'El enlace llegó cortado. Pedí que te lo manden de nuevo, entero.' }; }
    salvar();
    if (guarda) history.replaceState(null, '', location.pathname);
    const ab = abierta();
    if (ab && S.yo === null) { S.yo = ab.a ? 1 : 0; salvar(); }
    if (ok) V = u && u.a && u.b ? { p: 'final', t: u.t } : { p: 'inicio' };
    return ok;
  }

  /* ---------- pantallas ---------- */
  const nom = i => esc(S.n[i]);
  const col = i => i ? 'var(--b)' : 'var(--a)';
  const fecha = t => new Date(t).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });

  const arte = (id, m) => `img/${id === 'vie' ? 'vie2' : id}${m ? '-m' : ''}.webp`;
  function vInicio() {
    const ab = abierta(), ce = cerradas();
    const falta = ab ? (ab.a ? 1 : 0) : null;
    let h = '<div class="cielo"><h1>Nuestras próximas vacaciones</h1>';
    if (V.error) h += `<p role="alert"><b>${esc(V.error)}</b></p>`;
    if (!S.n) return h + `<p>16 preguntas cada uno, y sale un destino que les guste a los dos.</p>
      <form id="nombres"><label class="campo">Tu nombre<input name="a" required maxlength="20" autocomplete="off"></label><label class="campo">Con quién viajás<input name="b" required maxlength="20" autocomplete="off"></label><button class="bot si">Empezar</button></form></div>`;
    h += ab ? `<p>${nom(1 - falta)} ya respondió. Cuando ${nom(falta)} termine, aparece el destino.</p>`
      : '<p>Cada uno responde 16 preguntas por su lado. Después aparece adónde ir, cuándo y cómo ahorrarlo.</p>';
    const b = i => { const ya = ab && (i ? ab.b : ab.a); return `<button class="bot" data-act="soy" data-i="${i}" ${ya ? 'disabled' : ''}>Soy ${nom(i)}<small>${ya ? 'Ya respondió' : S.borr && S.borr.q === i ? 'Seguir donde quedó' : 'Empezar'}</small></button>`; };
    h += `<div class="dos">${b(0)}${b(1)}</div>`;
    if (ab) h += `<button class="bot si" data-act="mandar">Mandarle el enlace a ${nom(falta)}</button>`;
    h += '</div>';
    if (ce.length) {
      h += '<div class="cuerpo"><section style="padding-top:8px"><h2>Lo que fuimos eligiendo</h2>';
      ce.slice().reverse().forEach(r => { const g = R(r).rank[0]; h += `<button class="cand" data-act="ver" data-t="${r.t}">${g ? `<img src="${arte(g.d.id, 1)}" alt="" loading="lazy">` : '<span></span>'}<span><span class="fila">${g ? esc(g.d.n) : 'Sin destino posible'}</span><span class="chico tenue">${fecha(r.t)}. Coincidieron en el ${R(r).acuerdo} % de las respuestas.</span></span></button>`; });
      if (ce.length > 1) h += historia(ce);
      h += '</section><p class="chico tenue">Todo queda guardado en este teléfono y viaja dentro del enlace que se mandan.</p></div>';
    }
    return h;
  }

  function historia(ce) {
    const c = {}; ce.forEach(r => R(r).rank.slice(0, 5).forEach(o => c[o.d.id] = (c[o.d.id] || 0) + 1));
    const top = Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 4);
    const f = R(ce[0]).acuerdo, u = R(ce[ce.length - 1]).acuerdo;
    const camb = [0, 1].map(i => { const k = i ? 'b' : 'a', x = ce[0][k], y = ce[ce.length - 1][k]; return PREG.filter((p, j) => x[j] !== y[j]).map(p => p.c.toLowerCase()); });
    return `<h3 style="padding-top:12px">Lo que se repite</h3>${top.map(([id, n]) => `<div><div class="fila"><span>${esc(LL[id].n)}</span><span class="tenue chico">entre los cinco mejores ${n} de ${ce.length} veces</span></div><div class="barra"><i style="width:${n / ce.length * 100}%"></i></div></div>`).join('')}
      <p class="chico">Coincidieron en el ${f} % la primera vez y en el ${u} % la última.</p>${camb.map((x, i) => `<p class="chico">${nom(i)} ${x.length ? 'cambió de idea en ' + lista(x) + '.' : 'no cambió ninguna respuesta.'}</p>`).join('')}`;
  }

  function vQuiz() {
    const b = S.borr, p = PREG[b.i], v = b.r[b.i], n = b.i;
    const sel = j => p.multi ? (v >> j & 1) : v === j;
    return `<div class="cielo" style="--c:${col(b.q)}"><div class="avance" role="img" aria-label="Pregunta ${n + 1} de ${PREG.length}"><i style="width:${(n + 1) / PREG.length * 100}%"></i></div>
      <p class="chico tenue" id="donde">${nom(b.q)}, pregunta ${n + 1} de ${PREG.length}${p.multi ? `. Hasta ${p.multi} respuestas` : ''}</p>
      <h1>${p.q}</h1>
      <div class="ops">${p.o.map((o, j) => `<button class="op" data-act="op" data-j="${j}" aria-pressed="${!!sel(j)}">${o}</button>`).join('')}</div>
      <div class="fila"><button class="link" data-act="atras">${n ? 'Anterior' : 'Salir'}</button>${p.multi || v != null ? `<button class="bot si" style="width:auto;min-width:140px" data-act="sigue" ${v || (v === 0 && !p.multi) ? '' : 'disabled'}>${n === PREG.length - 1 ? 'Terminar' : 'Seguir'}</button>` : ''}</div></div>`;
  }

  function vPase() {
    const q = S.yo, o = 1 - q;
    return `<div class="cielo"><h1>Ahora le toca a ${nom(o)}</h1><p>Tus respuestas van dentro del enlace, pero ${nom(o)} no las ve hasta terminar las suyas.</p>
      <button class="bot si" data-act="mandar">Mandarle el enlace a ${nom(o)}</button><button class="bot" data-act="copiar">Copiar el enlace</button><button class="bot" data-act="soy" data-i="${o}">Que responda en este teléfono</button><button class="link" data-act="inicio">Volver al inicio</button></div>`;
  }

  /* ---------- resultado ---------- */
  const memo = {};
  function R(r) { const k = [r.t, r.v, aTxt(r.a), aTxt(r.b)].join(); return memo[k] || (memo[k] = calcular(r.a, r.b, r.t, r.x, r.p)); }
  const foto = (f, w) => 'https://commons.wikimedia.org/wiki/Special:FilePath/' + encodeURIComponent(f) + '?width=' + w;

  function detalle(c, o, r) {
    const d = o.d, T = Math.round(temp(d, o.mes));
    return {
      plan: d.txt, clima: `Unos ${T} grados de máxima en ${MESES[o.mes]}${d.mal.includes(o.mes) ? ', con riesgo de mal tiempo' : ''}.`,
      ritmo: d.relax > d.acc ? 'Más de descansar que de correr.' : d.relax < d.acc ? 'Más de moverse que de descansar.' : 'Da para las dos cosas.',
      lejos: `Unas ${String(d.h).replace('.', ',')} h de puerta de embarque a destino.`,
      nov: ['Se siente cerca de casa.', 'Un poco distinto.', 'Otro mundo.'][d.nov],
      tope: `${eur(o.c.total)} cada uno. Topes: ${eur(TOPE[r.a[Q.tope]])} y ${eur(TOPE[r.b[Q.tope]])}.`,
      epoca: `Salen en ${MESES[o.mes]}.`, dias: `${DIAS[o.iD]} días.`, espera: `Faltan ${o.k} ${o.k > 1 ? 'meses' : 'mes'}.`,
      veto: `${nom(0)}: ${PREG[Q.veto].o[r.a[Q.veto]].toLowerCase()}. ${nom(1)}: ${PREG[Q.veto].o[r.b[Q.veto]].toLowerCase()}.`
    }[c.id];
  }

  function mapa(d) {
    const u = ([la, lo]) => [(lo + 180) * 4, (90 - la) * 4], A = u([40.42, -3.7]), B = u(Lugares[d.id].ll);
    let w = Math.max(Math.abs(A[0] - B[0]) * 1.35, Math.abs(A[1] - B[1]) * 1.35 * 1.7, 150), h = w / 1.7;
    const cx = (A[0] + B[0]) / 2, cy = (A[1] + B[1]) / 2, x0 = cx - w / 2, y0 = cy - h / 2, e = w / 400;
    const L = Math.hypot(B[0] - A[0], B[1] - A[1]), mx = cx, my = cy - Math.min(L * .28, h * .3);
    const et = (p, t, c, arriba) => { const izq = p[0] > cx; return `<text x="${p[0] + (izq ? -10 : 10) * e}" y="${p[1] + (arriba ? -10 : 20) * e}" text-anchor="${p[0] + (izq ? -1 : 1) * 130 * e > x0 + w || p[0] - 130 * e < x0 && izq ? 'middle' : izq ? 'end' : 'start'}" font-family="Zen" font-weight="500" font-size="${17 * e}" fill="${c}" stroke="#fff" stroke-width="${5 * e}" paint-order="stroke" stroke-linejoin="round">${t}</text>`; };
    const abajo = B[1] > A[1];
    return `<svg class="mapa" viewBox="${x0} ${y0} ${w} ${h}" role="img" aria-label="Mapa con la ruta de Madrid a ${esc(d.n)}"><path d="${Tierra}" fill="#fff" stroke="#C4DAE5" stroke-width="${e}" stroke-linejoin="round"/>
      <path d="M${A}Q${mx} ${my} ${B}" fill="none" stroke="#E2664F" stroke-width="${2 * e}" stroke-linecap="round" stroke-dasharray="${.1 * e} ${6 * e}"/>
      <circle cx="${A[0]}" cy="${A[1]}" r="${4.5 * e}" fill="#17384F"/><circle cx="${B[0]}" cy="${B[1]}" r="${6.5 * e}" fill="#E2664F"/>${et(A, 'Madrid', '#17384F', abajo)}${et(B, esc(d.n.split(/ y | por /)[0]), '#17384F', !abajo)}</svg>`;
  }

  const CORTO = { plan: 'los planes', clima: 'el clima', ritmo: 'el ritmo', lejos: 'la distancia', nov: 'la novedad', tope: 'el presupuesto', epoca: 'la época', dias: 'la duración', espera: 'la espera', veto: 'lo que le molesta de un viaje' };
  const UE = ['España', 'Portugal', 'Italia', 'Grecia', 'Alemania', 'Hungría', 'Países Bajos', 'Islandia'];
  const METODO = [
    ['transferencia automática', 'Programen una transferencia para el día que cobra cada uno. La plata sale antes de que la vean, y no depende de acordarse.'],
    ['bote común', 'Abran una cuenta o hucha compartida con el nombre del destino. Los dos ven cuánto hay y cuánto falta.'],
    ['cuota que sube', 'La cuota empieza más baja y sube un poco cada mes, así el arranque cuesta menos.'],
    ['recortar un gasto fijo', 'Cada uno elige una suscripción o un hábito, lo corta y pasa ese importe al viaje el mismo día.'],
    ['ingresos extra', 'Lo que entre por ventas o trabajos aparte va directo al viaje y acorta la espera.']];

  function vFinal() {
    const r = S.r.find(x => x.t === V.t), z = R(r);
    if (!z.rank.length) return `<div class="cielo"><h1>Nada entra en estos números</h1><p>Con lo que pueden apartar por mes, ningún destino de la lista sale antes de dos años. Suban la cuota, elijan menos días o recuperen destinos descartados.</p>${descartes(r)}<button class="bot si" data-act="nueva">Responder de nuevo</button><button class="link" data-act="inicio">Volver al inicio</button></div>`;
    const o = z.rank.find(q => q.d.id === V.d) || z.rank[0], g = z.rank[0], d = o.d, L = Lugares[d.id], P = plan(o, r.a, r.b, z.rep), otro = 1 - (S.yo || 0);
    const cuando = `${MESES[o.mes]} de ${o.anio}`;
    /* explicación */
    const orden = CRIT.map((c, i) => ({ c, i, a: o.ca[i], b: o.cb[i], w: (z.wa[i] + z.wb[i]) / 2 })).sort((x, y) => y.w - x.w);
    const fuertes = orden.filter(q => q.a >= .8 && q.b >= .8).filter(q => q.c.id !== 'veto').slice(0, 3).map(q => CORTO[q.c.id]);
    const flojo = [0, 1].map(p => { const q = orden.map(q => ({ n: CORTO[q.c.id], v: p ? q.b : q.a, w: q.w })).sort((x, y) => (1 - y.v) * y.w - (1 - x.v) * x.w)[0]; return q.v < .65 ? q : null; });
    let porque = fuertes.length ? `A los dos ${fuertes.length > 1 ? 'les cierran' : 'les cierra'} ${lista(fuertes)}. ` : 'No hay un punto donde los dos queden contentos del todo, pero es donde menos pierde cada uno. ';
    flojo.forEach((q, p) => { if (q) porque += `${nom(p)} cede sobre todo en ${q.n}. `; });
    const seg = g.sim >= 75 ? 'Es un resultado firme' : g.sim >= 45 ? 'Es favorito, pero no por mucho' : 'Está muy peleado: miren también las otras opciones';
    /* meses */
    const nm = o.k > 12 ? 24 : 12, pm = z.porMes(d.id, nm);
    const suma = P.pasos[P.pasos.length - 1], met = P.pasos.slice(1);
    const cuotas = P.sube > .01 ? (i => [met[0][i] - P.pasos[0][i], met[met.length - 1][i] - P.pasos[P.pasos.length - 2][i]]) : null;
    const mesDe = i => { const m = (z.m0 + i) % 12; return `${MESES[m]} de ${z.y0 + Math.floor((z.m0 + i) / 12)}`; };
    const cuota = (i) => { const k = i ? 'b' : 'a', q = i ? P.cuotaB : P.cuotaA; return cuotas ? `de ${eur(cuotas(k)[0])} a ${eur(cuotas(k)[1])}` : eur(q); };
    const dijo = i => MES[(i ? r.b : r.a)[Q.mes]];

    return `<div class="hero"><img src="${arte(d.id)}" alt="Ilustración de ${esc(d.n)}"><div><h1>${esc(d.n)}</h1><p>${esc(L.ep)}</p></div></div>
    <div class="cuerpo">
      <div class="trio"><div>Cuándo<b>${may(MESES[o.mes].slice(0, 3))} ${o.anio}</b></div><div>Cuánto tiempo<b>${DIAS[o.iD]} días</b></div><div>Cada uno<b>${eur(o.c.total)}</b></div></div>
      <p class="lee">${o === g ? 'Es el lugar que mejor les queda a los dos' : 'Es otra opción posible'}: ${pc(o.j)} sobre 100, con ${pc(o.a)} para ${nom(0)} y ${pc(o.b)} para ${nom(1)}. ${porque}</p>
      <button class="bot si" data-act="mandar">Mandárselo a ${nom(otro)}</button>

      <section><h2>Las cinco mejores opciones</h2>
      ${z.rank.slice(0, 5).map(q => `<button class="cand" data-act="elige" data-d="${q.d.id}" aria-pressed="${q === o}"><img src="${arte(q.d.id, 1)}" alt="" loading="lazy"><span><span class="fila"><span>${esc(q.d.n)}</span><span>${pc(q.j)}</span></span><span class="chico tenue">${nom(0)} ${pc(q.a)}, ${nom(1)} ${pc(q.b)}. ${may(MESES[q.mes])} de ${q.anio}, ${DIAS[q.iD]} días, ${eur(q.c.total)}.</span></span></button>`).join('')}
      <p class="chico tenue">${seg}. Repetí la cuenta ${z.SIM} veces cambiando al azar cuánto pesa cada criterio, y ${esc(g.d.n)} salió primero el ${g.sim} %${z.rank.filter(q => q !== g && q.sim > 4).slice(0, 2).map(q => `; ${esc(q.d.n)}, el ${q.sim} %`).join('')}.</p></section>

      <section><h2>Por qué este lugar</h2><div class="grupo"><div class="ley"><span style="--c:var(--a)">${nom(0)}</span><span style="--c:var(--b)">${nom(1)}</span></div><p class="chico tenue">Qué tan contento queda cada uno, de 0 a 100. Primero, lo que más pesa.</p>
      ${orden.map(q => { const a = pc(q.a), b = pc(q.b), l = Math.min(a, b); return `<div class="mancu"><div class="n">${q.c.n} <small>${detalle(q.c, o, r)}</small></div><div class="pista"><u style="left:${l}%;width:${Math.abs(a - b)}%"></u><i class="a" style="left:${a}%"></i><i class="b ${Math.abs(a - b) < 3 ? 'junto' : ''}" style="left:${b}%"></i></div><div class="v">${a} y ${b}</div></div>`; }).join('')}</div></section>

      <section><h2>Dónde queda y cómo se llega</h2>${mapa(d)}<ol class="pasos">${L.como.map(x => `<li>${esc(x)}</li>`).join('')}</ol>${UE.includes(d.pais) ? '' : '<p class="chico tenue">Revisen con tiempo los requisitos de entrada para su pasaporte.</p>'}</section>

      <section><h2>La historia</h2><p class="lee">${esc(L.lore)}</p>${L.s.map((s, i) => `<div class="sitio"><button data-act="foto" data-i="${i}" aria-label="Ver la foto de ${esc(s[1])}"><img src="${foto(s[0], 330)}" alt="" loading="lazy" data-quita></button><div><h3>${esc(s[1])}</h3><p>${esc(s[2])}</p></div></div>`).join('')}<p class="chico tenue">Fotos de Wikimedia Commons. Tocá una para verla grande y con su autor.</p></section>

      <section><h2>Por qué en ${MESES[o.mes]}</h2><div class="grupo"><p class="chico tenue">Nota conjunta de ${esc(d.n)} según el mes de salida.</p><div class="meses">${pm.map((m, i) => `<div class="${m.k === o.k ? 'si' : m.j == null ? 'no' : ''}" title="${MESES[m.mes]} de ${m.anio}: ${m.j == null ? 'no entra' : pc(m.j) + ' puntos, ' + m.t + ' grados'}">${nm === 12 && m.j != null ? pc(m.j) : m.k === o.k ? pc(m.j) : ''}<i style="${m.j == null ? '' : `height:${m.j * 100}px`}"></i>${nm === 12 || i % 3 === 0 ? MESES[m.mes].slice(0, nm === 12 ? 3 : 1) : '&nbsp;'}</div>`).join('')}</div>${pm.some(m => m.j == null) ? '<p class="chico tenue">Sin barra: ese mes no entra en el presupuesto o todavía no llegan con el ahorro.</p>' : ''}<p class="chico">${detalle({ id: 'clima' }, o, r)} ${d.mal.length ? `Conviene evitar ${lista(d.mal.map(m => MESES[m]))}.` : 'Se puede ir todo el año.'}</p></div></section>

      <section><h2>La cuenta</h2><div class="grupo"><table><tr><th>Viaje de ida y vuelta</th><td>${eur(o.c.vuelo)}</td></tr><tr><th>Dormir, comer y moverse, ${DIAS[o.iD]} días</th><td>${eur(o.c.estancia)}</td></tr><tr><th>Margen para imprevistos, 10 %</th><td>${eur(o.c.margen)}</td></tr><tr class="tot"><th>Cada uno</th><td>${eur(o.c.total)}</td></tr><tr><th>Los dos</th><td>${eur(2 * o.c.total)}</td></tr></table>
      <p class="chico tenue">${r.p[d.id] ? 'Con los precios que cargaron ustedes.' : 'Precios orientativos saliendo de Madrid, de diciembre de 2026. Antes de decidir, busquen el vuelo real y cárguenlo acá.'}</p>
      <details><summary>Poner precios reales</summary><div><form id="precios"><div class="dos"><label class="campo">Viaje, por persona<input name="v" type="number" inputmode="numeric" min="0" max="9999" required value="${o.c.vuelo}"></label><label class="campo">Por día y persona<input name="d" type="number" inputmode="numeric" min="0" max="2000" required value="${Math.round(o.c.estancia / DIAS[o.iD])}"></label></div><button class="bot si">Recalcular</button></form>${r.p[d.id] ? '<button class="link" data-act="estimado">Volver a los precios orientativos</button>' : ''}</div></details></div></section>

      <section><h2>Cómo juntarlo</h2><div class="grupo"><p>${P.cuotaA < 1 && P.cuotaB < 1 ? 'Con lo que ponen de entrada ya llegan.' : `Hasta ${cuando} son ${o.k} ${o.k > 1 ? 'cuotas' : 'cuota'} mensuales: ${nom(0)}, ${cuota(0)}; ${nom(1)}, ${cuota(1)}.`}</p>
      <p class="chico tenue">Dijeron que podían apartar hasta ${eur(dijo(0))} y ${eur(dijo(1))} por mes. ${z.rep === 0 ? 'Pagan mitad y mitad.' : `Cada uno pone en proporción a lo que puede apartar${r.a[Q.rep] !== r.b[Q.rep] && r.a[Q.rep] !== 2 && r.b[Q.rep] !== 2 ? ', porque en el reparto no coincidieron y así nadie se ahoga' : ''}.`}</p>
      <div class="ley"><span style="--c:var(--a)">${nom(0)}</span><span style="--c:var(--b)">${nom(1)}</span></div>
      <div class="ahorro" data-meta="Meta: ${eur(P.meta)}" role="img" aria-label="Ahorro acumulado mes a mes hasta ${eur(P.meta)}">${P.pasos.map((x, i) => `<div class="${i === P.iv ? 'hito' : ''}" title="${i ? mesDe(i - 1) : 'De entrada'}: ${eur(x.a + x.b)}"><i class="b" style="height:${x.b / Math.max(P.meta, suma.a + suma.b) * 100}%"></i><i class="a" style="height:${x.a / Math.max(P.meta, suma.a + suma.b) * 100}%"></i></div>`).join('')}</div><div class="ejes"><span>De entrada: ${eur(P.ya + P.yb)}</span><span>${mesDe(o.k - 1)}</span></div>
      ${P.iv >= 0 ? `<p class="chico">${P.iv === 0 ? 'Los vuelos ya se pueden comprar con lo que ponen de entrada.' : `En ${mesDe(P.iv - 1)}, la barra subrayada, ya alcanza para comprar los vuelos.`}</p>` : ''}
      <details><summary>Ver mes a mes</summary><div><table>${P.pasos.map((x, i) => `<tr><th>${i ? mesDe(i - 1) : 'De entrada'}</th><td>${eur(x.a + x.b)}</td></tr>`).join('')}</table></div></details></div>
      <div class="grupo"><h3>Método: ${METODO[P.base][0]}${P.extra != null ? ' y ' + METODO[P.extra][0] : ''}</h3><p>${METODO[P.base][1]}</p>${P.extra != null ? `<p>${METODO[P.extra][1]}</p><p class="chico tenue">${nom(0)} eligió ${METODO[r.a[Q.met]][0]} y ${nom(1)}, ${METODO[r.b[Q.met]][0]}. Se combinan: el que menos depende de la memoria va de base y el otro refuerza.</p>` : '<p class="chico tenue">Los dos eligieron el mismo.</p>'}</div></section>

      <section><h2>En qué coinciden</h2><div class="grupo"><p>${z.acuerdo} % de coincidencia. En negrita, lo que respondieron igual.</p><table class="coin"><tr><th><span class="oculto">Tema</span></th><td><b>${nom(0)}</b></td><td><b>${nom(1)}</b></td></tr>${PREG.map((p, i) => { const t = v => p.multi ? bits(v).map(j => p.o[j]).join(', ') : p.o[v]; return `<tr class="${r.a[i] === r.b[i] ? 'igual' : ''}"><th>${p.c}</th><td>${t(r.a[i])}</td><td>${t(r.b[i])}</td></tr>`; }).join('')}</table></div></section>

      <section><h2>Cómo se calcula</h2><p>Comparé ${z.n} combinaciones de destino, mes y duración que entran en el ahorro y el presupuesto. Cada una recibe una nota de cada uno en diez criterios, y lo que cada uno dijo que defiende pesa el doble.</p><p>La nota conjunta es la media geométrica de las dos. Baja mucho cuando a uno le encanta un lugar y al otro no.</p></section>

      <section>${descartes(r)}<button class="bot" data-act="descarta" data-d="${d.id}">Descartar ${esc(d.n)} y recalcular</button><button class="bot si" data-act="nueva">Responder de nuevo</button><button class="link" data-act="inicio">Ver lo que fuimos eligiendo</button></section>
    </div>`;
  }
  const descartes = r => r.x.length ? `<div class="grupo"><p>Descartados: ${lista(r.x.map(i => esc(LL[i].n)))}.</p><button class="link" data-act="recupera">Volver a incluirlos</button></div>` : '';

  /* ---------- acciones ---------- */
  function pintar() {
    if (V.p === 'quiz' && !S.borr) V = { p: 'inicio' };
    app.innerHTML = { inicio: vInicio, quiz: vQuiz, pase: vPase, final: vFinal }[V.p]();
    app.querySelectorAll('[data-quita]').forEach(i => i.addEventListener('error', () => i.remove()));
  }
  const enlace = () => location.origin + location.pathname + '#d=' + empaquetar();
  function avisar(t) { const e = document.createElement('div'); e.className = 'aviso'; e.setAttribute('role', 'status'); e.textContent = t; document.body.append(e); setTimeout(() => e.remove(), 2600); }
  async function copiar(t) { try { await navigator.clipboard.writeText(t); avisar('Enlace copiado'); } catch (e) { prompt('Copiá el enlace:', t); } }
  async function mandar() {
    const u = enlace(); let t = 'Ya respondí adónde quiero ir de vacaciones. Faltan tus 16 preguntas:';
    if (V.p === 'final') { const z = R(S.r.find(x => x.t === V.t)), o = z.rank.find(q => q.d.id === V.d) || z.rank[0]; if (o) t = `Nuestras próximas vacaciones: ${o.d.n}, ${MESES[o.mes]} de ${o.anio}. Mirá por qué:`; }
    if (navigator.share) { try { await navigator.share({ text: t, url: u }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    open('https://wa.me/?text=' + encodeURIComponent(t + ' ' + u), '_blank', 'noopener');
  }
  function terminar() {
    const b = S.borr, k = b.q ? 'b' : 'a'; let r = abierta();
    if (!r || r[k]) { const u = S.r[S.r.length - 1]; r = { t: Date.now(), a: null, b: null, x: u ? u.x.slice() : [], p: u ? { ...u.p } : {}, v: 0 }; S.r.push(r); }
    r[k] = b.r.slice(); S.borr = null; S.yo = b.q; salvar();
    if (r.a && r.b) { ir({ p: 'final', t: r.t }); }
    else ir({ p: 'pase' });
  }
  function siguiente() { const b = S.borr; if (b.i < PREG.length - 1) { b.i++; salvar(); ir({ p: 'quiz' }); } else terminar(); }
  const ronda = () => S.r.find(x => x.t === V.t);
  let espera = 0;
  const ACT = {
    soy: e => { const i = +e.dataset.i; if (!S.borr || S.borr.q !== i) S.borr = { q: i, i: 0, r: [] }; S.yo = i; salvar(); ir({ p: 'quiz' }); },
    op: e => {
      const b = S.borr, p = PREG[b.i], j = +e.dataset.j;
      if (espera) return;
      if (p.multi) { let v = b.r[b.i] || 0; if (v >> j & 1) v ^= 1 << j; else { if (bits(v).length >= p.multi) { avisar(`Elegí hasta ${p.multi}`); return; } v |= 1 << j; } b.r[b.i] = v; salvar(); pintar(); const f = app.querySelector(`[data-j="${j}"]`); f && f.focus({ preventScroll: true }); }
      else { b.r[b.i] = j; salvar(); app.querySelectorAll('.op').forEach(o => o.setAttribute('aria-pressed', o === e)); if (b.i === PREG.length - 1) pintar(); else espera = setTimeout(() => { espera = 0; siguiente(); }, 220); }
    },
    sigue: siguiente,
    atras: () => { const b = S.borr; if (b.i) { b.i--; salvar(); ir({ p: 'quiz' }); } else ir({ p: 'inicio' }); },
    inicio: () => ir({ p: 'inicio' }), nueva: () => ir({ p: 'inicio' }),
    ver: e => ir({ p: 'final', t: +e.dataset.t }), elige: e => ir({ p: 'final', t: V.t, d: e.dataset.d }),
    mandar, copiar: () => copiar(enlace()),
    descarta: e => { const r = ronda(); r.x.push(e.dataset.d); r.v++; salvar(); ir({ p: 'final', t: V.t }); },
    recupera: () => { const r = ronda(); r.x = []; r.v++; salvar(); ir({ p: 'final', t: V.t }); },
    estimado: () => { const r = ronda(), o = V.d || R(r).rank[0].d.id; delete r.p[o]; r.v++; salvar(); ir({ p: 'final', t: V.t, d: o }); },
    foto: e => {
      const z = R(ronda()), d = V.d || z.rank[0].d.id, s = Lugares[d].s[+e.dataset.i], D = $('#foto');
      D.innerHTML = `<img src="${foto(s[0], 960)}" alt="${esc(s[1])}"><div class="cuerpo"><h3>${esc(s[1])}</h3><p>${esc(s[2])}</p><a class="chico" target="_blank" rel="noopener" href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(s[0].replace(/ /g, '_'))}">Autor y licencia en Wikimedia Commons</a><button class="bot si" data-act="cierra">Cerrar</button></div>`; D.showModal();
    },
    cierra: () => $('#foto').close()
  };
  document.addEventListener('click', ev => { const e = ev.target.closest('[data-act]'); if (e && !e.disabled) ACT[e.dataset.act](e); else if (ev.target === $('#foto')) $('#foto').close(); });
  document.addEventListener('submit', ev => {
    ev.preventDefault(); const f = new FormData(ev.target);
    if (ev.target.id === 'nombres') { const n = [limpia(f.get('a')), limpia(f.get('b'))]; if (n[0] && n[1]) { S.n = n; S.yo = 0; salvar(); ir({ p: 'inicio' }); } }
    if (ev.target.id === 'precios') { const r = ronda(), z = R(r), o = z.rank.find(q => q.d.id === V.d) || z.rank[0], id = o.d.id, fd = [1, 1, .9, .7][o.iD]; r.p = { ...r.p, [id]: [+f.get('v'), Math.round(+f.get('d') / fd)] }; r.v++; salvar(); ir({ p: 'final', t: V.t, d: id }); }
  });
  addEventListener('hashchange', () => { if (leerEnlace()) { pintar(); scrollTo(0, 0); } });
  leerEnlace(); pintar();
})();
