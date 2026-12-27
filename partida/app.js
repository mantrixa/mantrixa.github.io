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
    return ultima;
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

  /* ---------- escena pintada ---------- */
  const mez = (a, b, f) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.substr(i, 2), 16) * (1 - f) + parseInt(b.substr(i, 2), 16) * f).toString(16).padStart(2, '0')).join('');
  const CIELOS = [ /* tarde, atardecer, noche, amanecer: arriba, medio, horizonte, nube clara, nube sombra, mar, tierra */
    ['#2F7FD9', '#6CC3F2', '#D6F3FA', '#FFFFFF', '#A9CDEF', '#2C8FC4', '#2E6E58'],
    ['#3A2C94', '#E0608F', '#FFC46B', '#FFD9B0', '#C2578F', '#7A3F98', '#3B2A63'],
    ['#0B0A33', '#2A2577', '#6A4DB4', '#6C62BE', '#352C83', '#1D1C66', '#171241'],
    ['#3D3AA6', '#F08BA8', '#FFE3A3', '#FFF0DC', '#D98BB4', '#5B66C4', '#33306F']];
  function escena(f, quien) {
    const x = Math.min(2.999, Math.max(0, f) * 3), i = Math.floor(x), k = x - i;
    const c = CIELOS[i].map((v, j) => mez(v, CIELOS[i + 1][j], k));
    const noche = Math.max(0, 1 - Math.abs(x - 2)), luna = x > 1.45 && x < 2.6;
    const sy = x < 1.45 ? 70 + x * 74 : x > 2.6 ? 190 - (x - 2.6) * 60 : 74, sx = luna ? 312 : 300;
    const est = Array.from({ length: 34 }, (_, n) => `<circle cx="${(n * 97) % 400}" cy="${(n * 53) % 130 + 6}" r="${n % 5 ? .9 : 1.7}"/>`).join('');
    const nub = (cls, tx, ty, e) => `<g transform="translate(${tx} ${ty}) scale(${e})"><g class="nube ${cls}"><path fill="${c[4]}" d="M0 60C-6 44 10 34 24 38 24 18 50 8 66 20 76 0 112 -2 120 20 136 10 158 20 156 38 174 36 184 50 176 60Z"/><path fill="${c[3]}" d="M12 48C12 38 22 34 32 40 30 22 54 14 68 28 78 6 108 6 114 28 128 18 148 26 146 42 134 36 128 40 122 46 110 34 98 38 92 46 78 36 64 40 60 48 44 40 26 42 12 48Z"/></g></g>`;
    const marca = (q, mx, my) => quien === q ? `<g><path d="M${mx - 9} ${my}h18l-9 11z" fill="${q ? '#FF6F9C' : '#45C4F0'}" stroke="#160B33" stroke-width="2.6" stroke-linejoin="round"/></g>` : '';
    return `<svg viewBox="0 0 400 300" aria-hidden="true"><defs><linearGradient id="ci" x2="0" y2="1"><stop stop-color="${c[0]}"/><stop offset=".52" stop-color="${c[1]}"/><stop offset=".78" stop-color="${c[2]}"/></linearGradient></defs>
<path fill="url(#ci)" d="M0 0h400v300H0z"/><g fill="#FFF6D8" opacity="${noche.toFixed(2)}">${est}</g>
${luna ? `<circle cx="${sx}" cy="${sy}" r="25" fill="#FFF3C4"/><circle cx="${sx - 9}" cy="${sy - 6}" r="22" fill="#FFFBEA"/><circle cx="${sx + 9}" cy="${sy + 7}" r="4" fill="#EBD79A"/>` : `<circle cx="${sx}" cy="${sy}" r="46" fill="#FFF3B8" opacity=".28"/><circle cx="${sx}" cy="${sy}" r="29" fill="#FFF6CF"/>`}
${nub('', -30, 66, 1.05)}${nub('n2', 236, 104, .86)}${nub('n2', 120, 34, .5)}
<path fill="${c[5]}" d="M0 188h400v60H0z"/><g fill="${c[2]}" opacity=".75"><path d="M262 194h76v2h-76zM276 201h50v2h-50zM252 209h64v2h-64zM290 217h34v2h-34zM30 200h40v1.6H30zM96 212h52v1.6H96z"/></g>
<path fill="${mez(c[6], c[1], .35)}" d="M0 188v-10l22-9 20 5 26-15 34 14 20-3 26 18z"/><path fill="${mez(c[6], c[1], .18)}" d="M330 188l14-13 18 4 20-15 18 7v17z"/>
<g fill="${noche > .3 ? '#FFE48A' : 'none'}"><path d="M20 180h2v2h-2zM36 178h2v2h-2zM58 176h2v2h-2zM80 180h2v2h-2zM104 182h2v2h-2zM360 182h2v2h-2zM378 178h2v2h-2z"/></g>
<g stroke="#160B33" fill="none"><path stroke-width="6" d="M54 300V46"/><path stroke-width="4" d="M30 62h48M35 78h38"/><path stroke-width="1.5" d="M-4 70Q14 78 31 60M77 60Q230 122 404 40M72 76Q240 142 404 62"/></g><path fill="#160B33" d="M58 96h13v20H58zM30 55h4v7h-4zM74 55h4v7h-4z"/>
<path fill="${c[6]}" d="M0 238C80 226 150 230 210 232 290 234 350 226 400 232v68H0z"/><path fill="${mez(c[6], '#160B33', .45)}" d="M0 256C90 246 300 250 400 246v54H0z"/>
<g stroke="#160B33" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">
<path fill="#2D9CD0" d="M112 254C108 214 116 190 137 180L165 180C186 190 192 214 188 254Z"/><path fill="#1F6FA6" stroke="none" d="M160 183C180 191 188 214 186 252H166C172 226 170 200 160 183Z"/><path fill="none" d="M126 216C124 230 126 244 128 253M174 216C176 230 174 244 172 253"/>
<path fill="#F4B995" d="M143 168h16v14c-5 5-11 5-16 0z"/><path fill="#EDF6FF" d="M135 182c8 8 24 8 32 0l4 6c-10 10-30 10-40 0z"/>
<path fill="#3A2350" d="M128 164 123 150 130 147 124 130 137 133 141 115 152 127 164 114 167 130 180 128 174 144 181 151 173 165C167 178 135 178 128 164Z"/><path fill="#23133A" stroke="none" d="M160 172C170 168 172 158 171 148 176 152 178 152 178 152L172 164C169 170 165 172 160 172Z"/><path fill="#7C5AB0" stroke="none" d="M134 139C141 131 158 130 168 138L163 141 160 137 156 142 151 137 147 142 143 138 139 143Z"/>
<path fill="none" stroke-width="7" d="M129 149C130 118 173 118 174 149"/><path fill="none" stroke="#FFCF5C" stroke-width="3" d="M129 149C130 118 173 118 174 149"/><rect x="121" y="144" width="12" height="19" rx="5" fill="#FFCF5C"/><rect x="170" y="144" width="12" height="19" rx="5" fill="#D99A3A"/>
<path fill="#F0567F" d="M206 254C202 218 210 194 229 186L255 186C274 194 281 218 277 254Z"/><path fill="#B5386B" stroke="none" d="M250 189C268 196 276 218 275 252H257C262 228 260 206 250 189Z"/>
<g class="viento"><path fill="#7A3B2E" d="M219 160C214 132 228 120 242 120 257 120 268 133 265 154 268 176 284 192 306 196 296 204 282 203 274 199 279 210 288 215 298 217 278 225 262 218 254 210 244 219 230 219 220 212 227 198 223 178 219 160Z"/><path fill="#51221F" stroke="none" d="M256 131C265 142 262 154 265 166 269 182 284 192 300 196 288 201 278 198 270 193 274 206 282 212 290 215 272 218 262 212 256 204 260 180 262 156 256 131Z"/><path fill="#C9774F" stroke="none" d="M223 143C229 134 249 132 260 141L255 145 251 140 247 146 242 140 238 146 233 141 229 147Z"/><path fill="none" stroke-width="1.8" d="M234 170C236 186 236 198 232 210M246 172C250 188 252 198 250 208"/></g>
<path fill="#FFCF5C" d="M233 124l-11-9 1 14zM235 124l9-10 2 13z"/><circle cx="234" cy="125" r="3.4" fill="#FFCF5C"/></g>
${marca(0, 151, 94)}${marca(1, 240, 96)}</svg>`;
  }

  /* ---------- pantallas ---------- */
  const nom = i => esc(S.n[i]);
  const col = i => i ? 'var(--b)' : 'var(--a)';
  const fecha = t => new Date(t).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });

  function vInicio() {
    const ab = abierta(), ce = cerradas();
    const falta = ab ? (ab.a ? 1 : 0) : null;
    let h = `<div class="tele">${escena(.36, null)}<h1 class="titulo">Próxima partida</h1></div><div class="cuerpo">`;
    if (V.error) h += `<p class="caja" role="alert">${esc(V.error)}</p>`;
    if (!S.n) return h + `<p>Responden 16 preguntas cada uno. Después sale el avance del próximo episodio: adónde, cuándo, cuánto y cómo ahorrarlo.</p>
      <form id="nombres" class="cuerpo" style="padding:0"><label class="campo">Tu nombre<input name="a" required maxlength="20" autocomplete="off"></label><label class="campo">Con quién viajás<input name="b" required maxlength="20" autocomplete="off"></label><button class="bot oro c">Empezar</button></form></div>`;
    if (ab) h += `<p>${nom(1 - falta)} ya respondió. Cuando ${nom(falta)} termine sus 16 preguntas, se abre el resultado.</p>`;
    else h += `<p>${ce.length ? '¿Listos para otro episodio? ' : ''}Responden 16 preguntas cada uno, sin ver lo que puso el otro. Después sale el avance del próximo episodio: adónde, cuándo, cuánto y cómo ahorrarlo.</p>`;
    const b = i => { const ya = ab && (i ? ab.b : ab.a); return `<button class="bot ${i ? 'pb' : 'pa'}" data-act="soy" data-i="${i}" ${ya ? 'disabled' : ''}>Soy ${nom(i)}<small>${ya ? 'Ya respondió' : S.borr && S.borr.q === i ? 'Seguir donde quedó' : 'Empezar'}</small></button>`; };
    h += `<div class="dos">${b(0)}${b(1)}</div>`;
    if (ab) h += `<button class="bot oro c" data-act="mandar">Mandarle el enlace a ${nom(falta)}</button>`;
    if (ce.length) {
      h += `<section><h2>Episodios anteriores</h2>`;
      ce.slice().reverse().forEach(r => { const g = R(r).rank[0]; h += `<button class="cand" data-act="ver" data-t="${r.t}"><span class="fila"><span>${g ? esc(g.d.n) : 'Sin destino posible'}</span><span class="num">${ce.indexOf(r) + 1}</span></span><span class="chico tenue">${fecha(r.t)}. Coincidieron en el ${R(r).acuerdo} % de las respuestas.</span></button>`; });
      if (ce.length > 1) h += historia(ce);
      h += '</section>';
    }
    return h + `<p class="chico tenue">Las respuestas se guardan en este teléfono y viajan dentro del enlace que se mandan. No pasan por ningún servidor.</p></div>`;
  }

  function historia(ce) {
    const c = {}; ce.forEach(r => R(r).rank.slice(0, 5).forEach(o => c[o.d.id] = (c[o.d.id] || 0) + 1));
    const top = Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 4);
    const f = R(ce[0]).acuerdo, u = R(ce[ce.length - 1]).acuerdo;
    const camb = [0, 1].map(i => { const k = i ? 'b' : 'a', x = ce[0][k], y = ce[ce.length - 1][k]; return PREG.filter((p, j) => x[j] !== y[j]).map(p => p.c.toLowerCase()); });
    return `<div class="caja"><h3>Lo que se repite en ${ce.length} episodios</h3>${top.map(([id, n]) => `<div><div class="fila"><span>${esc(LL[id].n)}</span><span class="tenue chico">${n} de ${ce.length} veces finalista</span></div><div class="barra"><i style="width:${n / ce.length * 100}%"></i></div></div>`).join('')}
      <p class="chico">Coincidencia: ${f} % en el primero, ${u} % en el último.</p>${camb.map((x, i) => `<p class="chico">${nom(i)} ${x.length ? 'cambió de idea en ' + lista(x) + '.' : 'no cambió ninguna respuesta.'}</p>`).join('')}</div>`;
  }

  function vQuiz() {
    const b = S.borr, p = PREG[b.i], v = b.r[b.i], n = b.i;
    const sel = j => p.multi ? (v >> j & 1) : v === j;
    return `<div class="tele" style="--c:${col(b.q)}">${escena(n / (PREG.length - 1), b.q)}<h1 class="sub" tabindex="-1">${p.q}</h1></div>
      <div class="paso" style="--c:${col(b.q)}" role="img" aria-label="Pregunta ${n + 1} de ${PREG.length}">${PREG.map((_, j) => `<i class="${j <= n ? 'ok' : ''}"></i>`).join('')}</div>
      <div class="cuerpo" style="--c:${col(b.q)};padding-top:14px"><div class="fila chico tenue"><span>${nom(b.q)}, pregunta ${n + 1} de ${PREG.length}</span>${p.multi ? `<span>Hasta ${p.multi}</span>` : ''}</div>
      <div class="ops">${p.o.map((o, j) => `<button class="bot op" data-act="op" data-j="${j}" aria-pressed="${!!sel(j)}">${o}</button>`).join('')}</div>
      <div class="fila">${`<button class="link" data-act="atras">${n ? 'Pregunta anterior' : 'Salir'}</button>`}${p.multi || v != null ? `<button class="bot oro c" style="width:auto;min-width:150px" data-act="sigue" ${v ? '' : v === 0 && !p.multi ? '' : 'disabled'}>${n === PREG.length - 1 ? 'Terminar' : 'Seguir'}</button>` : ''}</div></div>`;
  }

  function vPase() {
    const q = S.yo, o = 1 - q;
    return `<div class="tele">${escena(1, o)}<h1 class="sub">Le toca a ${nom(o)}</h1></div><div class="cuerpo"><p>Listo, ${nom(q)}. Tus respuestas van dentro del enlace, pero ${nom(o)} no las ve hasta terminar las suyas.</p>
      <button class="bot oro c" data-act="mandar">Mandarle el enlace a ${nom(o)}</button><button class="bot c" data-act="copiar">Copiar el enlace</button><button class="bot c" data-act="soy" data-i="${o}">Que responda en este teléfono</button><button class="link" data-act="inicio">Volver al inicio</button></div>`;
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
    let g = ''; for (let i = Math.floor(x0 / 40) * 40; i < x0 + w; i += 40) g += `M${i} ${y0}v${h}`; for (let i = Math.floor(y0 / 40) * 40; i < y0 + h; i += 40) g += `M${x0} ${i}h${w}`;
    const et = (p, t, c, arriba) => { const izq = p[0] > cx; return `<text x="${p[0] + (izq ? -10 : 10) * e}" y="${p[1] + (arriba ? -10 : 20) * e}" text-anchor="${p[0] + (izq ? -1 : 1) * 130 * e > x0 + w || p[0] - 130 * e < x0 && izq ? 'middle' : izq ? 'end' : 'start'}" font-family="Dela" font-size="${17 * e}" fill="${c}" stroke="#160B33" stroke-width="${5 * e}" paint-order="stroke" stroke-linejoin="round">${t}</text>`; };
    const abajo = B[1] > A[1];
    return `<svg class="mapa" viewBox="${x0} ${y0} ${w} ${h}" role="img" aria-label="Mapa con la ruta de Madrid a ${esc(d.n)}"><path d="${g}" stroke="#4F6BD0" stroke-width="${.7 * e}" opacity=".6"/><path d="${Tierra}" fill="#6FD0A8" stroke="#160B33" stroke-width="${2 * e}" stroke-linejoin="round"/>
      <path d="M${A}Q${mx} ${my} ${B}" fill="none" stroke="#160B33" stroke-width="${7 * e}" stroke-linecap="round"/><path d="M${A}Q${mx} ${my} ${B}" fill="none" stroke="#FFCF5C" stroke-width="${3.4 * e}" stroke-linecap="round" stroke-dasharray="${9 * e} ${7 * e}"/>
      <circle cx="${A[0]}" cy="${A[1]}" r="${6 * e}" fill="#fff" stroke="#160B33" stroke-width="${2.6 * e}"/><circle cx="${B[0]}" cy="${B[1]}" r="${9 * e}" fill="#FF6F9C" stroke="#160B33" stroke-width="${2.8 * e}"/>${et(A, 'Madrid', '#fff', abajo)}${et(B, esc(d.n.split(/ y | por /)[0]), '#FFCF5C', !abajo)}</svg>`;
  }

  const CORTO = { plan: 'los planes', clima: 'el clima', ritmo: 'el ritmo', lejos: 'la distancia', nov: 'la novedad', tope: 'el presupuesto', epoca: 'la época', dias: 'la duración', espera: 'la espera', veto: 'lo que le molesta de un viaje' };
  const UE = ['España', 'Portugal', 'Italia', 'Grecia', 'Alemania', 'Hungría', 'Países Bajos', 'Islandia'];
  const METODO = [
    ['transferencia automática', 'Programen una transferencia para el día que cobra cada uno. La plata sale antes de que la vean, y no depende de acordarse.'],
    ['bote común', 'Abran una cuenta o hucha compartida con el nombre del destino. Los dos ven cuánto hay y cuánto falta.'],
    ['reto que sube', 'La cuota empieza más baja y sube un poco cada mes, así el arranque cuesta menos.'],
    ['recortar un gasto fijo', 'Cada uno elige una suscripción o un hábito, lo corta y pasa ese importe al viaje el mismo día.'],
    ['ingresos extra', 'Lo que entre por ventas o trabajos aparte va directo al viaje y acorta la espera.']];

  function vFinal() {
    const r = S.r.find(x => x.t === V.t), z = R(r), ep = cerradas().indexOf(r) + 1;
    if (!z.rank.length) return `<div class="tele">${escena(.7, null)}<h1 class="sub">Nada entra en estos números</h1></div><div class="cuerpo"><p>Con lo que pueden apartar por mes, ningún destino de la lista sale antes de dos años. Suban la cuota, elijan menos días o recuperen destinos descartados.</p>${descartes(r)}<button class="bot oro c" data-act="nueva">Jugar otra partida</button><button class="link" data-act="inicio">Volver al inicio</button></div>`;
    const o = z.rank.find(q => q.d.id === V.d) || z.rank[0], g = z.rank[0], d = o.d, L = Lugares[d.id], P = plan(o, r.a, r.b, z.rep), otro = 1 - (S.yo || 0);
    const cuando = `${MESES[o.mes]} de ${o.anio}`;
    /* explicación */
    const orden = CRIT.map((c, i) => ({ c, i, a: o.ca[i], b: o.cb[i], w: (z.wa[i] + z.wb[i]) / 2 })).sort((x, y) => y.w - x.w);
    const fuertes = orden.filter(q => q.a >= .8 && q.b >= .8).filter(q => q.c.id !== 'veto').slice(0, 3).map(q => CORTO[q.c.id]);
    const flojo = [0, 1].map(p => { const q = orden.map(q => ({ n: CORTO[q.c.id], v: p ? q.b : q.a, w: q.w })).sort((x, y) => (1 - y.v) * y.w - (1 - x.v) * x.w)[0]; return q.v < .65 ? q : null; });
    let porque = fuertes.length ? `A los dos ${fuertes.length > 1 ? 'les cierran' : 'les cierra'} ${lista(fuertes)}. ` : 'No hay un punto donde los dos queden contentos del todo, pero es donde menos pierde cada uno. ';
    flojo.forEach((q, p) => { if (q) porque += `${nom(p)} cede sobre todo en ${q.n}. `; });
    const seg = g.sim >= 75 ? 'Es un resultado firme' : g.sim >= 45 ? 'Es favorito, pero no por mucho' : 'Está muy peleado: miren también los otros finalistas';
    /* meses */
    const nm = o.k > 12 ? 24 : 12, pm = z.porMes(d.id, nm);
    const suma = P.pasos[P.pasos.length - 1], met = P.pasos.slice(1);
    const cuotas = P.sube > .01 ? (i => [met[0][i] - P.pasos[0][i], met[met.length - 1][i] - P.pasos[P.pasos.length - 2][i]]) : null;
    const mesDe = i => { const m = (z.m0 + i) % 12; return `${MESES[m]} de ${z.y0 + Math.floor((z.m0 + i) / 12)}`; };
    const cuota = (i) => { const k = i ? 'b' : 'a', q = i ? P.cuotaB : P.cuotaA; return cuotas ? `de ${eur(cuotas(k)[0])} a ${eur(cuotas(k)[1])}` : eur(q); };
    const dijo = i => MES[(i ? r.b : r.a)[Q.mes]];

    return `<div class="poster">${escena(.36, null)}<img src="${foto(L.s[0][0], 960)}" alt="${esc(L.s[0][1])}" data-quita><div class="jp">次回予告<span>En el próximo episodio</span></div>
      <div class="pie"><h1>${esc(d.n)}</h1><p class="ep">Episodio ${ep}: ${esc(L.ep)}</p><div class="trio"><div><b>${MESES[o.mes].slice(0, 3)} ${o.anio}</b>cuándo</div><div><b>${DIAS[o.iD]} días</b>cuánto tiempo</div><div><b>${eur(o.c.total)}</b>cada uno</div></div></div></div>
    <div class="cuerpo">
      <p class="lore">${o === g ? 'Ganó con' : 'Quedó con'} ${pc(o.j)} puntos sobre 100: ${pc(o.a)} para ${nom(0)} y ${pc(o.b)} para ${nom(1)}. ${porque}</p>
      <button class="bot oro c" data-act="mandar">Mandarle el resultado a ${nom(otro)}</button>

      <section><h2>Los finalistas</h2><p class="chico tenue">Tocá uno para ver su episodio completo.</p>
      ${z.rank.slice(0, 5).map(q => `<button class="cand" data-act="elige" data-d="${q.d.id}" aria-pressed="${q === o}"><span class="fila"><span>${esc(q.d.n)}</span><span class="num">${pc(q.j)}</span></span><span class="barra"><i style="width:${pc(q.j)}%"></i></span><span class="chico tenue">${nom(0)} ${pc(q.a)}, ${nom(1)} ${pc(q.b)}. ${may(MESES[q.mes])} de ${q.anio}, ${DIAS[q.iD]} días, ${eur(q.c.total)}.</span></button>`).join('')}
      <p class="chico">${seg}: repetí la cuenta ${z.SIM} veces cambiando al azar cuánto pesa cada criterio, y ${esc(g.d.n)} ganó el ${g.sim} %${z.rank.filter(q => q !== g && q.sim > 4).slice(0, 2).map(q => `; ${esc(q.d.n)}, el ${q.sim} %`).join('')}.</p></section>

      <section><h2>Por qué este lugar</h2><div class="caja"><div class="ley"><span style="--c:var(--a)">${nom(0)}</span><span style="--c:var(--b)">${nom(1)}</span></div><p class="chico tenue">Qué tan contento queda cada uno, de 0 a 100. Primero, lo que más pesa.</p>
      ${orden.map(q => { const a = pc(q.a), b = pc(q.b), l = Math.min(a, b); return `<div class="mancu"><div class="n">${q.c.n} <small>${detalle(q.c, o, r)}</small></div><div class="pista"><u style="left:${l}%;width:${Math.abs(a - b)}%"></u><i class="a" style="left:${a}%"></i><i class="b ${Math.abs(a - b) < 3 ? 'junto' : ''}" style="left:${b}%"></i></div><div class="v">${a} y ${b}</div></div>`; }).join('')}</div></section>

      <section><h2>Dónde queda y cómo se llega</h2>${mapa(d)}<ol class="pasos">${L.como.map(x => `<li>${esc(x)}</li>`).join('')}</ol>${UE.includes(d.pais) ? '' : '<p class="chico tenue">Revisen con tiempo los requisitos de entrada para su pasaporte.</p>'}</section>

      <section><h2>La historia</h2><p class="lore">${esc(L.lore)}</p>${L.s.map((s, i) => `<div class="sitio"><button data-act="foto" data-i="${i}" aria-label="Ver la foto de ${esc(s[1])}"><img src="${foto(s[0], 330)}" alt="" loading="lazy" data-quita></button><div><h3>${esc(s[1])}</h3><p>${esc(s[2])}</p></div></div>`).join('')}<p class="chico tenue">Fotos de Wikimedia Commons con filtro de celuloide. Tocá una para verla sin filtro y con su autor.</p></section>

      <section><h2>Por qué en ${MESES[o.mes]}</h2><div class="caja"><p class="chico tenue">Puntaje conjunto de ${esc(d.n)} según el mes de salida.</p><div class="meses">${pm.map((m, i) => `<div class="${m.k === o.k ? 'si' : m.j == null ? 'no' : ''}" title="${MESES[m.mes]} de ${m.anio}: ${m.j == null ? 'no entra' : pc(m.j) + ' puntos, ' + m.t + ' grados'}">${nm === 12 && m.j != null ? pc(m.j) : m.k === o.k ? pc(m.j) : ''}<i style="${m.j == null ? '' : `height:${m.j * 100}px`}"></i>${nm === 12 || i % 3 === 0 ? MESES[m.mes].slice(0, nm === 12 ? 3 : 1) : '&nbsp;'}</div>`).join('')}</div>${pm.some(m => m.j == null) ? '<p class="chico tenue">Rayado: ese mes el viaje no entra en el presupuesto o todavía no llegan con el ahorro.</p>' : ''}<p class="chico">${detalle({ id: 'clima' }, o, r)} ${d.mal.length ? `Conviene evitar ${lista(d.mal.map(m => MESES[m]))}.` : 'Se puede ir todo el año.'}</p></div></section>

      <section><h2>La cuenta</h2><div class="caja"><table><tr><th>Viaje de ida y vuelta</th><td>${eur(o.c.vuelo)}</td></tr><tr><th>Dormir, comer y moverse, ${DIAS[o.iD]} días</th><td>${eur(o.c.estancia)}</td></tr><tr><th>Margen para imprevistos, 10 %</th><td>${eur(o.c.margen)}</td></tr><tr class="tot"><th>Cada uno</th><td>${eur(o.c.total)}</td></tr><tr><th>Los dos</th><td>${eur(2 * o.c.total)}</td></tr></table>
      <p class="chico tenue">${r.p[d.id] ? 'Con los precios que cargaron ustedes.' : 'Precios orientativos saliendo de Madrid, de diciembre de 2026. Antes de decidir, busquen el vuelo real y cárguenlo acá.'}</p>
      <details><summary>Poner precios reales</summary><div><form id="precios" class="cuerpo" style="padding:0"><div class="dos"><label class="campo">Viaje, por persona<input name="v" type="number" inputmode="numeric" min="0" max="9999" required value="${o.c.vuelo}"></label><label class="campo">Por día y persona<input name="d" type="number" inputmode="numeric" min="0" max="2000" required value="${Math.round(o.c.estancia / DIAS[o.iD])}"></label></div><button class="bot oro c">Recalcular</button></form>${r.p[d.id] ? '<button class="link" data-act="estimado">Volver a los precios orientativos</button>' : ''}</div></details></div></section>

      <section><h2>Cómo juntarlo</h2><div class="caja"><p>${P.cuotaA < 1 && P.cuotaB < 1 ? 'Con lo que ponen de entrada ya llegan.' : `Hasta ${cuando} son ${o.k} ${o.k > 1 ? 'cuotas' : 'cuota'} mensuales: ${nom(0)}, ${cuota(0)}; ${nom(1)}, ${cuota(1)}.`}</p>
      <p class="chico tenue">Dijeron que podían apartar hasta ${eur(dijo(0))} y ${eur(dijo(1))} por mes. ${z.rep === 0 ? 'Pagan mitad y mitad.' : `Cada uno pone en proporción a lo que puede apartar${r.a[Q.rep] !== r.b[Q.rep] && r.a[Q.rep] !== 2 && r.b[Q.rep] !== 2 ? ', porque en el reparto no coincidieron y así nadie se ahoga' : ''}.`}</p>
      <div class="ley"><span style="--c:var(--a)">${nom(0)}</span><span style="--c:var(--b)">${nom(1)}</span></div>
      <div class="ahorro" data-meta="Meta: ${eur(P.meta)}" role="img" aria-label="Ahorro acumulado mes a mes hasta ${eur(P.meta)}">${P.pasos.map((x, i) => `<div class="${i === P.iv ? 'hito' : ''}" title="${i ? mesDe(i - 1) : 'De entrada'}: ${eur(x.a + x.b)}"><i class="b" style="height:${x.b / Math.max(P.meta, suma.a + suma.b) * 100}%"></i><i class="a" style="height:${x.a / Math.max(P.meta, suma.a + suma.b) * 100}%"></i></div>`).join('')}</div><div class="ejes"><span>De entrada: ${eur(P.ya + P.yb)}</span><span>${mesDe(o.k - 1)}</span></div>
      ${P.iv >= 0 ? `<p class="chico">${P.iv === 0 ? 'Los vuelos ya se pueden comprar con lo que ponen de entrada.' : `La barra con borde es ${mesDe(P.iv - 1)}: ahí ya alcanza para comprar los vuelos.`}</p>` : ''}
      <details><summary>Ver mes a mes</summary><div><table>${P.pasos.map((x, i) => `<tr><th>${i ? mesDe(i - 1) : 'De entrada'}</th><td>${eur(x.a + x.b)}</td></tr>`).join('')}</table></div></details></div>
      <div class="caja"><h3>Método: ${METODO[P.base][0]}${P.extra != null ? ' y ' + METODO[P.extra][0] : ''}</h3><p>${METODO[P.base][1]}</p>${P.extra != null ? `<p>${METODO[P.extra][1]}</p><p class="chico tenue">${nom(0)} eligió ${METODO[r.a[Q.met]][0]} y ${nom(1)}, ${METODO[r.b[Q.met]][0]}. Se combinan: el que menos depende de la memoria va de base y el otro refuerza.</p>` : '<p class="chico tenue">Los dos eligieron el mismo.</p>'}</div></section>

      <section><h2>En qué coinciden</h2><div class="caja"><p>${z.acuerdo} % de coincidencia. En dorado, lo que respondieron igual.</p><table class="coin"><tr><th><span class="oculto">Tema</span></th><td><b>${nom(0)}</b></td><td><b>${nom(1)}</b></td></tr>${PREG.map((p, i) => { const t = v => p.multi ? bits(v).map(j => p.o[j]).join(', ') : p.o[v]; return `<tr class="${r.a[i] === r.b[i] ? 'igual' : ''}"><th>${p.c}</th><td>${t(r.a[i])}</td><td>${t(r.b[i])}</td></tr>`; }).join('')}</table></div></section>

      <section><h2>Cómo se calcula</h2><p>Comparé ${z.n} combinaciones de destino, mes y duración que entran en el ahorro y el presupuesto. Cada una recibe una nota de cada uno en diez criterios, y lo que cada uno dijo que defiende pesa el doble.</p><p>El puntaje conjunto es la media geométrica de las dos notas. Castiga los destinos que a uno le encantan y al otro no: gana el que mejor les cierra a los dos, no el promedio.</p></section>

      <section>${descartes(r)}<button class="bot c" data-act="descarta" data-d="${d.id}">Descartar ${esc(d.n)} y recalcular</button><button class="bot oro c" data-act="nueva">Jugar otra partida</button><button class="link" data-act="inicio">Ver todos los episodios</button></section>
    </div>`;
  }
  const descartes = r => r.x.length ? `<div class="caja"><p>Descartados en este episodio: ${lista(r.x.map(i => esc(LL[i].n)))}.</p><button class="link" data-act="recupera">Volver a incluirlos</button></div>` : '';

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
    const u = enlace(); let t = 'Ya respondí adónde nos vamos. Te faltan tus 16 preguntas:';
    if (V.p === 'final') { const z = R(S.r.find(x => x.t === V.t)), o = z.rank.find(q => q.d.id === V.d) || z.rank[0]; if (o) t = `Próximo episodio: ${o.d.n}, ${MESES[o.mes]} de ${o.anio}. Mirá por qué:`; }
    if (navigator.share) { try { await navigator.share({ text: t, url: u }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    open('https://wa.me/?text=' + encodeURIComponent(t + ' ' + u), '_blank', 'noopener');
  }
  function terminar() {
    const b = S.borr, k = b.q ? 'b' : 'a'; let r = abierta();
    if (!r || r[k]) { const u = S.r[S.r.length - 1]; r = { t: Date.now(), a: null, b: null, x: u ? u.x.slice() : [], p: u ? { ...u.p } : {}, v: 0 }; S.r.push(r); }
    r[k] = b.r.slice(); S.borr = null; S.yo = b.q; salvar();
    if (r.a && r.b) { ir({ p: 'final', t: r.t }); const c = document.createElement('div'); c.className = 'corte'; c.setAttribute('aria-hidden', 'true'); c.innerHTML = '<b>次回予告</b>'; document.body.append(c); setTimeout(() => c.remove(), 1800); }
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
      D.innerHTML = `<img src="${foto(s[0], 960)}" alt="${esc(s[1])}"><div class="cuerpo"><h3>${esc(s[1])}</h3><p>${esc(s[2])}</p><a class="chico" target="_blank" rel="noopener" href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(s[0].replace(/ /g, '_'))}">Autor y licencia en Wikimedia Commons</a><button class="bot oro c" data-act="cierra">Cerrar</button></div>`; D.showModal();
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
