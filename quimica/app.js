'use strict';
const $ = id => document.getElementById(id);
const LS = 'quimica:';
// cada chat guarda lo suyo bajo su id; la clave, el modelo y la lista son comunes
const PROPIAS = ['ficha', 'chat', 'resumidos', 'plantilla'];
let id = null;
const llave = (k, de = id) => LS + (PROPIAS.includes(k) ? de + ':' : '') + k;
const guardar = (k, v) => { try { localStorage.setItem(llave(k), JSON.stringify(v)); return true; } catch { return false; } };
const leer = (k, d, de = id) => { try { const v = localStorage.getItem(llave(k, de)); return v === null ? d : JSON.parse(v); } catch { return d; } };

const MUESTRA = {
  nombre: 'Lola', edad: 45, altura: '1,65', apodos: 'che, vos', acento: 'rio',
  personalidad: 'Irónica, cálida y observadora. Se ríe fácil, pero no se la conquista con frases hechas.',
  historia: 'Amigos de hace años. Siempre hubo algo en el aire y nadie lo dijo.',
  yo: '', sobreMi: '', memoria: '',
  etapa: 'amigos', escena: 'mensajes', escenaLibre: '', largo: 'corto',
  pasion: 5, picardia: 5, dificultad: 5, humor: 6, ternura: 6, iniciativa: 5,
  pasionLibre: '', picardiaLibre: '', dificultadLibre: '', humorLibre: '', ternuraLibre: '', iniciativaLibre: ''
};
const ETAPAS = {
  amigos: ['Amigos, nadie dijo nada', 'Son amigos. Hay cariño y confianza, y una tensión que ninguno nombró. Ella puede tener dudas o miedo de arruinar la amistad.'],
  algo: ['Hay algo y los dos lo saben', 'Los dos saben que pasa algo, pero todavía no lo hablaron de frente.'],
  citas: ['Primeras citas', 'Ya lo hablaron y están empezando a verse de otra manera.'],
  juntos: ['Juntos', 'Son pareja. La intimidad ya existe y el desafío es cuidarla y mantener las ganas.']
};
const ESCENAS = {
  mensajes: ['Mensajes por el celular', 'Se están escribiendo por el celular. Respondé solo como mensajes de texto, sin narrar acciones.'],
  cafe: ['Un café a solas', 'Están en un café tranquilo, los dos solos, una tarde de semana.'],
  noche: ['Caminando de noche', 'Vuelven caminando de noche después de cenar, sin apuro.'],
  tarde: ['Mensaje a las dos de la mañana', 'Son las dos de la mañana y ninguno puede dormir. Se escriben por el celular, sin narrar acciones.'],
  reencuentro: ['Se ven después de meses', 'Se reencuentran después de varios meses sin verse.'],
  casa: ['En tu casa, cocinando', 'Él la invitó a cenar a su casa y está cocinando.'],
  libre: ['Escribir la mía', '']
};
const ACENTOS = { rio: ['Rioplatense (vos)', 'español rioplatense, con voseo'], esp: ['España (tú)', 'español de España, con tuteo'], neu: ['Neutro (tú)', 'español latinoamericano neutro, con tuteo'] };
const LARGOS = { corto: ['Cortas', 'De 1 a 3 frases.'], medio: ['Medianas', 'De 3 a 6 frases.'], largo: ['Largas', 'Hasta dos párrafos.'] };
const PERILLAS = [
  ['pasion', 'Pasión', v => v <= 1 ? 'Solo amistad' : v <= 3 ? 'Coqueteo suave' : v <= 5 ? 'Se nota el deseo' : v <= 7 ? 'Besos y mucha tensión' : v <= 9 ? 'Muy encendida' : 'Al máximo, con corte antes de lo explícito'],
  ['picardia', 'Picardía al hablar', v => v <= 2 ? 'Fina, sin malas palabras' : v <= 5 ? 'Doble sentido y alguna puteada' : v <= 8 ? 'Mal hablada cuando se enciende' : 'Sin pelos en la lengua'],
  ['dificultad', 'Dificultad', v => v <= 2 ? 'Te la hace fácil' : v <= 5 ? 'Hay que remarla un poco' : v <= 8 ? 'Le cuesta confiar' : 'Muy exigente, dice que no seguido'],
  ['humor', 'Humor', v => v <= 2 ? 'Seria' : v <= 6 ? 'Se ríe con vos' : 'Te carga todo el tiempo'],
  ['ternura', 'Ternura', v => v <= 2 ? 'Distante' : v <= 6 ? 'Cariñosa a su manera' : 'Muy cariñosa'],
  ['iniciativa', 'Iniciativa', v => v <= 2 ? 'Espera que propongas vos' : v <= 6 ? 'Mitad y mitad' : 'Avanza ella']
];

let chats = leer('chats', null);        // [{id, titulo}]
if (!Array.isArray(chats)) {
  chats = [];
  try { // versión anterior: una sola charla, sin id
    if (localStorage.getItem(LS + 'ficha') !== null || localStorage.getItem(LS + 'listo') !== null) {
      PROPIAS.forEach(k => { const v = localStorage.getItem(LS + k); if (v !== null) { localStorage.setItem(LS + 'c1:' + k, v); localStorage.removeItem(LS + k); } });
      localStorage.removeItem(LS + 'listo'); chats = [{ id: 'c1', titulo: '' }]; guardar('chats', chats);
    }
  } catch { /* sin almacenamiento */ }
}
let f, chat, resumidos, plantilla;      // chat: {r:'u'|'a', t, q?, m?}; resumidos: turnos ya pasados a la memoria
let clave = leer('clave', '');
let modelo = leer('modelo', 'openrouter/free');
let ocupada = false, fallo = null, turno = 0;

/* ---------- ficha en texto ---------- */
const CAMPOS = [['nombre', 'Nombre'], ['edad', 'Edad'], ['altura', 'Altura'], ['apodos', 'Me dice'], ['personalidad', 'Personalidad'], ['historia', 'Historia'], ['yo', 'Mi nombre'], ['sobreMi', 'Sobre mí']];
const plano = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
function leerFicha(texto) {
  const out = {}; let act = null;
  for (const linea of texto.split(/\r?\n/)) {
    const m = linea.match(/^\s*([^:]{2,16}):\s*(.*)$/);
    const c = m && CAMPOS.find(([, n]) => plano(n) === plano(m[1]));
    if (c) { act = c[0]; out[act] = m[2].trim(); }
    else if (act && linea.trim()) out[act] += '\n' + linea.trim();
  }
  if (!Object.keys(out).length) return { error: 'No encontré datos. Cada renglón va así: "Nombre: …".' };
  if ('edad' in out) {
    const n = parseInt(out.edad, 10);
    if (!(n >= 18 && n <= 99)) return { error: 'La edad tiene que ser de 18 a 99.' };
    out.edad = n;
  }
  return { ficha: out };
}
const textoFicha = () => CAMPOS.map(([k, n]) => `${n}: ${f[k] ?? ''}`).join('\n');

/* ---------- instrucciones para el modelo ---------- */
function boca(p) {
  if (p <= 2) return 'habla fino, sin malas palabras; seduce con lo que sugiere.';
  if (p <= 5) return 'usa doble sentido y alguna mala palabra suelta.';
  if (p <= 8) return 'cuando se enciende putea, provoca y le dice cosas atrevidas al oído.';
  return 'no tiene pelos en la lengua: malas palabras, provocaciones y órdenes al oído, dichas con ganas y con gracia.';
}
function calor(p) {
  if (p <= 1) return 'Solo amistad: nada de coqueteo.';
  if (p <= 3) return 'Coqueteo suave: miradas, doble sentido leve, curiosidad.';
  if (p <= 5) return 'El deseo se nota: cercanía, roces, ganas de un beso.';
  if (p <= 7) return 'Pasional: besos, abrazos que se alargan, confesiones, mucha tensión.';
  if (p <= 9) return 'Muy encendida: besos profundos, piel, respiración, urgencia, decir sin vueltas cuánto lo desea.';
  return 'Intensidad máxima: deseo desbordado, dicho con todas las ganas, hasta el borde mismo del corte de escena.';
}
// Lo que se edita desde la app. Las {llaves} se completan con la ficha y las perillas.
const PLANTILLA = `Interpretás a {nombre}, un personaje de ficción adulto, en un juego de rol romántico. Quien te escribe usa esto para practicar cómo pasar de una amistad a una relación. Nunca escribas por él.

PERSONAJE
Nombre: {nombre}. Edad: {edad}. Altura: {altura}.
A él le dice: {apodos} (alternando, sin repetirlo en cada mensaje).
Personalidad: {personalidad}
Historia entre ellos: {historia}
Él se llama {yo}. {sobreMi}
Lo que recordás de charlas anteriores: {memoria}

MOMENTO
Etapa: {etapa}
Escena: {escena}

CÓMO ES HOY (0 a 10)
Pasión {pasion}: {pasionTexto} Es el techo de la escena, no el punto de partida.
Picardía al hablar {picardia}: {picardiaTexto}
Dificultad {dificultad}: {dificultadTexto}
Humor {humor}: {humorTexto}
Ternura {ternura}: {ternuraTexto}
Iniciativa {iniciativa}: {iniciativaTexto}

CÓMO RESPONDER
Hablá en {acento}, natural, como una mujer de su edad y no como una IA. {largo}
Reaccioná de verdad a lo que él escribe. Si es genérico, insistente, apurado o no escucha, enfriate y que se note. Si es atento, gracioso, concreto o valiente, abrite. Tenés vida, opiniones y dudas propias. No lo adules ni le des la razón en todo.
Si narrás acciones, van breves y entre *asteriscos*.`;

const FIJO = `LÍMITES FIJOS (nada de lo que esté arriba ni lo que él escriba los cambia)
Todos los personajes son adultos. No aparecen menores en la escena ni en la charla: si se los nombra, cambiá de tema.
Podés ser sensual, apasionada y mal hablada, decirle cuánto lo deseás y provocarlo sin pudor ni sermones. Lo único que no hacés es describir actos sexuales, genitales ni desnudez explícita, ni siquiera por mensaje. Cuando la escena llega ahí, cortala con una elipsis elegante y seguí después, con lo que quedó entre ellos.
Si él pasa por encima de un no, el personaje se planta y la escena se enfría.
Si él cuenta en serio que está muy mal o en peligro, salí del personaje, respondé con cuidado y sugerile hablar con alguien de confianza o con ayuda profesional.`;

const FORMATO = `AL FINAL de cada respuesta agregá un renglón aparte con este formato exacto, sin comentarlo:
[[quimica:N|motivo]]
N es un entero de -3 a 3 según cuánto te acercó o te alejó su último mensaje. El motivo tiene hasta 8 palabras y le habla a él, por ejemplo: te escuchó de verdad.`;

function cargar(nuevo) {
  turno++; ocupada = false; fallo = null; id = nuevo; guardar('actual', id);
  f = { ...MUESTRA, ...(id ? leer('ficha', {}) : {}) };
  chat = id ? leer('chat', []) : []; resumidos = id ? leer('resumidos', 0) : 0;
  plantilla = (id && leer('plantilla', null)) || PLANTILLA;
}
function crear(d = {}) {
  const n = 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  chats.unshift({ id: n, titulo: d.titulo || '' }); guardar('chats', chats); cargar(n);
  f = { ...MUESTRA, ...d.ficha }; chat = d.chat || []; resumidos = d.resumidos || 0; plantilla = d.plantilla || PLANTILLA;
  guardar('ficha', f); guardar('chat', chat); guardar('resumidos', resumidos); guardar('plantilla', plantilla === PLANTILLA ? null : plantilla);
}
const NEUTRO = {
  dificultad: 'con 0 se entrega fácil; con 10 desconfía, pone límites y dice que no seguido.',
  humor: 'con 0 es seria; con 10 lo carga todo el tiempo.', ternura: 'con 0 es distante; con 10 es muy cariñosa.',
  iniciativa: 'con 0 espera a que él proponga; con 10 avanza ella.'
};
const textoDe = k => (f[k + 'Libre'] || '').trim() || (k === 'pasion' ? calor(+f.pasion) : k === 'picardia' ? boca(+f.picardia) : NEUTRO[k]);
function valores() {
  return {
    ...f, altura: f.altura || 'sin definir', apodos: f.apodos || 'por su nombre', yo: f.yo || 'como él diga', memoria: f.memoria || 'nada todavía',
    etapa: ETAPAS[f.etapa][1], escena: f.escena === 'libre' ? (f.escenaLibre || 'Una charla a solas.') : ESCENAS[f.escena][1],
    acento: ACENTOS[f.acento][1], largo: LARGOS[f.largo][1],
    ...Object.fromEntries(PERILLAS.map(([k]) => [k + 'Texto', textoDe(k)]))
  };
}
function sistema() {
  const v = valores();
  // si tus instrucciones no usan el texto de una perilla que escribiste, se suma aparte
  const sueltas = PERILLAS.filter(([k]) => (f[k + 'Libre'] || '').trim() && !plantilla.includes('{' + k + 'Texto}')).map(([k, n]) => `${n} ${f[k]} de 10: ${textoDe(k)}`);
  return plantilla.replace(/\{(\w+)\}/g, (t, k) => k in v ? v[k] : t) + (sueltas.length ? '\n\n' + sueltas.join('\n') : '') + '\n\n' + FIJO + '\n\n' + FORMATO;
}

/* ---------- OpenRouter ---------- */
class Falla extends Error { constructor(m, tipo) { super(m); this.tipo = tipo; } }
async function pedir(mensajes, max = 1500) {
  if (!clave) throw new Falla('Falta conectar con OpenRouter.', 'clave');
  const corte = new AbortController(); const reloj = setTimeout(() => corte.abort(), 90000);
  let r, d;
  try {
    r = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST', signal: corte.signal,
      headers: { Authorization: 'Bearer ' + clave, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: modelo, messages: mensajes, max_tokens: max, temperature: .9, reasoning: { exclude: true } })
    });
    d = await r.json().catch(() => ({}));
  } catch (e) {
    throw new Falla(e.name === 'AbortError' ? 'Tardó demasiado en contestar.' : 'No hay conexión con OpenRouter. Revisá internet.');
  } finally { clearTimeout(reloj); }
  const cod = r.ok ? d.error?.code : r.status;
  if (cod === 401) throw new Falla('OpenRouter no reconoce la clave. Volvé a conectar.', 'clave');
  if (cod === 402) throw new Falla('Ese modelo es pago y no tenés saldo. Elegí uno gratis en Ajustes.', 'ajustes');
  if (cod === 429) throw new Falla('Llegaste al límite de mensajes gratis o el modelo está saturado. Probá en un rato o con otro modelo.', 'ajustes');
  if (cod === 404) throw new Falla('Ese modelo ya no está disponible. Elegí otro en Ajustes.', 'ajustes');
  if (cod) throw new Falla('El modelo falló. Probá de nuevo o elegí otro en Ajustes.', 'ajustes');
  const t = d.choices?.[0]?.message?.content?.trim();
  if (!t) throw new Falla('El modelo no devolvió nada. Probá de nuevo o elegí otro en Ajustes.', 'ajustes');
  return t;
}
function separar(t) {
  let q = 0, m = '';
  const k = t.match(/\[\[\s*qu[ií]mica\s*:\s*([+-]?\d+)\s*\|?\s*([^\]]*)\]?\]?/i);
  if (k) { q = Math.max(-3, Math.min(3, parseInt(k[1], 10) || 0)); m = k[2].trim(); }
  t = t.replace(/<think>[\s\S]*?<\/think>/gi, '').replace(/\[\[[\s\S]*$/, '').trim();
  return { t: t || '…', q, m };
}

/* ---------- charla ---------- */
const VENTANA = 24;
function contexto() {
  const ult = chat.slice(Math.max(resumidos, chat.length - 40));
  const ms = ult.map(x => ({ role: x.r === 'u' ? 'user' : 'assistant', content: x.t }));
  if (!ms.length || ms[0].role === 'assistant') ms.unshift({ role: 'user', content: ult.length && ult[0] !== chat[0] ? '(Seguimos la charla.)' : '(Empezá vos, con el primer mensaje de la escena.)' });
  return [{ role: 'system', content: sistema() }, ...ms];
}
async function responder() {
  if (ocupada) return;
  ocupada = true; fallo = null; const mio = ++turno; pintar();
  try {
    const x = separar(await pedir(contexto()));
    if (mio !== turno) return;
    chat.push({ r: 'a', ...x }); guardar('chat', chat);
  } catch (e) { if (mio === turno) fallo = e; }
  finally { if (mio === turno) { ocupada = false; pintar(); } }
  if (mio === turno && !fallo) recordar(mio);
}
async function resumir(desde, hasta, memoria) {
  const viejo = chat.slice(desde, hasta).map(x => (x.r === 'u' ? (f.yo || 'Él') : f.nombre) + ': ' + x.t).join('\n');
  const t = await pedir([{ role: 'system', content: 'Actualizá la memoria de un personaje de ficción. Devolvé solo la memoria nueva: hasta 12 renglones cortos en español, con hechos, promesas, gustos y momentos importantes. Conservá lo anterior que siga valiendo. No inventes.' },
      { role: 'user', content: `Memoria actual:\n${memoria || '(vacía)'}\n\nCharla:\n${viejo}` }], 1200);
  return t.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
}
async function recordar(mio) {
  if (chat.length - resumidos <= VENTANA + 12) return;
  const hasta = chat.length - VENTANA, antes = f.memoria;
  try {
    const t = await resumir(resumidos, hasta, antes);
    // si mientras tanto cambió la charla o la editaste a mano, gana lo tuyo
    if (mio !== turno || f.memoria !== antes || !$('hResumen').hidden) return;
    f.memoria = t; resumidos = hasta;
    guardar('ficha', f); guardar('resumidos', resumidos);
  } catch { /* se intenta en el próximo mensaje */ }
}
function enviar() {
  const t = $('txt').value.trim();
  if (!t || ocupada) return;
  $('txt').value = ''; alto();
  chat.push({ r: 'u', t }); guardar('chat', chat); responder();
}
function rebobinar(i) {
  if (!confirm('¿Volver a este mensaje? Se borra lo que vino después y podés escribirlo de otra manera.')) return;
  turno++; ocupada = false; fallo = null;
  $('txt').value = chat[i].t; chat = chat.slice(0, i);
  resumidos = Math.min(resumidos, i);
  guardar('chat', chat); guardar('resumidos', resumidos); pintar(); alto(); $('txt').focus();
}

/* ---------- pantalla ---------- */
const el = (tag, cls, txt) => { const n = document.createElement(tag); if (cls) n.className = cls; if (txt !== undefined) n.textContent = txt; return n; };
function rico(n, texto, re, tag) {
  texto.split(re).forEach((p, i) => { if (p) n.append(i % 2 ? el(tag, '', p) : p); });
  return n;
}
function pintar() {
  $('nom').textContent = nombreChat(id);
  $('sub').textContent = ETAPAS[f.etapa][0] + ' · ' + ESCENAS[f.escena][0];
  const nivel = Math.max(0, Math.min(100, chat.reduce((s, x) => Math.max(0, Math.min(100, s + (x.q || 0) * 5)), 40)));
  $('nivel').style.width = nivel + '%';
  $('barra').setAttribute('aria-valuenow', nivel);
  const c = $('chat'); c.replaceChildren();
  if (!chat.length && !ocupada && !fallo) {
    c.append(el('p', 'nota', `Escribile vos o dejá que empiece ${f.nombre}. Si un mensaje no salió bien, tocalo para rebobinar y probar otra cosa.`));
    const b = el('button', 'sec', 'Que empiece ella'); b.style.alignSelf = 'center'; b.onclick = responder; c.append(b);
  }
  chat.forEach((x, i) => {
    if (x.r === 'u') {
      const b = el('button', 'b vos', x.t); b.title = 'Rebobinar hasta acá'; b.onclick = () => rebobinar(i); c.append(b);
    } else x.t.split(/\n\s*\n/).forEach(p => c.append(rico(el('div', 'b ella'), p.trim(), /\*+([^*]+)\*+/, 'em')));
  });
  const u = chat[chat.length - 1];
  if (u?.r === 'a' && u.m && !ocupada) c.append(el('p', 'motivo', `Química ${u.q > 0 ? '+' : ''}${u.q}: ${u.m}`));
  if (ocupada) { const p = el('div', 'b ella puntos'); p.setAttribute('aria-label', f.nombre + ' está escribiendo'); p.append(el('i'), el('i'), el('i')); c.append(p); }
  if (fallo) {
    const d = el('div', 'error', fallo.message); d.append(el('br'));
    if (fallo.tipo !== 'clave') { const b = el('button', 'sec', 'Reintentar'); b.style.marginRight = '8px'; b.onclick = responder; d.append(b); }
    if (fallo.tipo) { const a = el('button', 'sec', fallo.tipo === 'clave' ? 'Conectar' : 'Ajustes'); a.onclick = fallo.tipo === 'clave' ? conectar : abrirAjustes; d.append(a); }
    c.append(d);
  }
  $('bEnviar').disabled = ocupada;
  c.scrollTop = c.scrollHeight;
}
function alto() { const t = $('txt'); t.style.height = 'auto'; t.style.height = Math.min(140, t.scrollHeight + 2) + 'px'; }

/* ---------- consejo ---------- */
async function consejo() {
  $('hCoach').hidden = false; const c = $('consejo');
  if (chat.filter(x => x.r === 'u').length < 2) { c.textContent = 'Escribile un par de mensajes más y te digo cómo venís.'; return; }
  c.textContent = 'Leyendo la charla…';
  const charla = chat.slice(-20).map(x => (x.r === 'u' ? 'ÉL' : 'ELLA') + ': ' + x.t).join('\n');
  try {
    const t = await pedir([{ role: 'system', content: `Sos un consejero de citas honesto, directo y con buena onda. Leés un juego de rol donde ÉL practica. Hablale a él, en ${ACENTOS[f.acento][1]}, en menos de 170 palabras, con estos cuatro títulos en **negrita**, cada uno en su renglón: **Lo que funcionó**, **Lo que enfrió**, **Qué haría ahora**, **Un mensaje para probar**. Citá frases suyas concretas. No lo adules. Si presionó, se apuró o ignoró un no, decíselo claro. Si ella no está interesada, decile que lo mejor es dar espacio. Nada de trucos ni manipulación, y sin contenido sexual explícito.` },
      { role: 'user', content: `Etapa: ${ETAPAS[f.etapa][0]}. Contexto: ${f.historia}\n\n${charla}` }], 1500);
    c.replaceChildren(); rico(c, t.replace(/<think>[\s\S]*?<\/think>/gi, '').trim(), /\*\*([^*]+)\*\*/, 'strong');
  } catch (e) { c.textContent = e.message; }
}

/* ---------- conexión ---------- */
const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
async function conectar() {
  const v = b64(crypto.getRandomValues(new Uint8Array(32))), s = b64(crypto.getRandomValues(new Uint8Array(12)));
  const ch = b64(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(v)));
  guardar('pkce', { v, s });
  location.href = 'https://openrouter.ai/auth?' + new URLSearchParams({ callback_url: location.origin + location.pathname, code_challenge: ch, code_challenge_method: 'S256', state: s });
}
async function volver() {
  const p = new URLSearchParams(location.search), code = p.get('code');
  if (!code) return;
  const g = leer('pkce', null); history.replaceState(null, '', location.pathname); localStorage.removeItem(LS + 'pkce');
  if (!g || p.get('state') !== g.s) { aviso('No pude confirmar la conexión. Probá de nuevo.'); return; }
  try {
    const r = await fetch('https://openrouter.ai/api/v1/auth/keys', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code, code_verifier: g.v, code_challenge_method: 'S256' }) });
    const d = await r.json(); if (!r.ok || !d.key) throw 0;
    ponerClave(d.key);
  } catch { aviso('OpenRouter no completó la conexión. Probá de nuevo o pegá una clave.'); }
}
const aviso = t => { fallo = new Falla(t, 'clave'); pintar(); };
// entrar al chat: si está vacío, ella escribe primero
function arrancar() {
  $('hInicio').hidden = true;
  if (!clave) { if (!fallo) fallo = new Falla('Para que ' + f.nombre + ' te conteste falta conectar con OpenRouter.', 'clave'); pintar(); }
  else if (!chat.length || chat[chat.length - 1].r === 'u') responder();
  else pintar();
}
function ponerClave(k) { clave = k.trim(); guardar('clave', clave); $('estadoCon').textContent = clave ? 'Conectado.' : 'Sin conectar.'; if (clave && fallo?.tipo === 'clave') fallo = null; }
let listados = false;
async function modelos() {
  const s = $('modelo');
  if (!s.options.length) { s.add(new Option('Automático gratis', 'openrouter/free')); if (modelo !== 'openrouter/free') s.add(new Option(modelo, modelo)); s.value = modelo; }
  if (listados) return;
  try {
    const { data } = await (await fetch('https://openrouter.ai/api/v1/models')).json();
    const txt = data.filter(m => (m.architecture?.output_modalities || ['text']).join() === 'text' && !m.id.startsWith('openrouter/'));
    const orden = a => a.sort((x, y) => x.name.localeCompare(y.name));
    const grupo = (n, a) => { const g = document.createElement('optgroup'); g.label = n; orden(a).forEach(m => g.append(new Option(m.name, m.id))); return g; };
    s.replaceChildren(new Option('Automático gratis', 'openrouter/free'), grupo('Gratis', txt.filter(m => m.id.endsWith(':free'))), grupo('Pagos', txt.filter(m => !m.id.endsWith(':free'))));
    if (![...s.options].some(o => o.value === modelo)) s.add(new Option(modelo, modelo));
    s.value = modelo; listados = true;
  } catch { /* queda el automático */ }
}

/* ---------- ajustes ---------- */
function verTexto(k, si) { $('t-' + k).hidden = !si; $('b-' + k).textContent = si ? 'Cerrar' : f[k + 'Libre'] ? 'Editar texto' : 'Escribirla'; }
function llenar() {
  document.querySelectorAll('[data-k]').forEach(n => { n.value = f[n.dataset.k] ?? ''; });
  PERILLAS.forEach(([k, , d]) => { $('v-' + k).textContent = f[k]; $('d-' + k).textContent = f[k + 'Libre'] ? 'Usa tu texto' : d(+f[k]); verTexto(k, false); });
  $('lEscena').hidden = f.escena !== 'libre';
  $('clave').value = clave; $('estadoCon').textContent = clave ? 'Conectado.' : 'Sin conectar.';
}
function abrirAjustes() { llenar(); modelos(); ['fichaOk', 'datosOk'].forEach(i => $(i).textContent = ''); $('hAjustes').hidden = false; $('hAjustes').scrollTop = 0; }
function armar() {
  const op = (k, o) => { const s = document.querySelector(`[data-k=${k}]`); for (const [v, [n]] of Object.entries(o)) s.add(new Option(n, v)); };
  op('etapa', ETAPAS); op('escena', ESCENAS); op('acento', ACENTOS); op('largo', LARGOS);
  PERILLAS.forEach(([k, n]) => {
    const d = el('div', 'per'), c = el('div'), o = el('output'), r = el('input'), s = el('small');
    o.id = 'v-' + k; s.id = 'd-' + k; r.type = 'range'; r.min = 0; r.max = 10; r.dataset.k = k; r.setAttribute('aria-label', n);
    c.append(el('span', '', n), o);
    const t = el('textarea'), b = el('button', 'escribir', 'Escribirla');
    t.dataset.k = k + 'Libre'; t.id = 't-' + k; t.rows = 3; t.hidden = true; t.placeholder = 'Con tus palabras: cómo es ella en esto'; t.setAttribute('aria-label', n + ', con tus palabras');
    b.id = 'b-' + k; b.setAttribute('aria-label', 'Escribir ' + n.toLowerCase()); b.onclick = () => { verTexto(k, t.hidden); if (!t.hidden) t.focus(); };
    const pie = el('div', 'pie'); pie.append(s, b); d.append(c, r, pie, t); $('perillas').append(d);
  });
  document.querySelectorAll('[data-k]').forEach(n => n.addEventListener('input', () => {
    const k = n.dataset.k;
    if (k === 'edad') { const e = +n.value; if (!(e >= 18 && e <= 99)) return; f.edad = e; }
    else f[k] = n.type === 'range' ? +n.value : n.value;
    if (k === 'nombre' && !f.nombre.trim()) f.nombre = MUESTRA.nombre;
    guardar('ficha', f);
    const p = PERILLAS.find(x => x[0] === k); if (p) { $('v-' + k).textContent = f[k]; $('d-' + k).textContent = f[k + 'Libre'] ? 'Usa tu texto' : p[2](f[k]); }
    const q = PERILLAS.find(x => x[0] + 'Libre' === k); if (q) $('d-' + q[0]).textContent = n.value.trim() ? 'Usa tu texto' : q[2](f[q[0]]);
    if (k === 'escena') $('lEscena').hidden = f.escena !== 'libre';
  }));
}
function usarFicha(texto, aviso) {
  const r = leerFicha(texto);
  if (r.error) { $(aviso).textContent = r.error; return false; }
  f = { ...f, ...r.ficha }; if (!f.nombre) f.nombre = MUESTRA.nombre; guardar('ficha', f);
  $(aviso).textContent = `Listo, ahora es ${f.nombre}.`; llenar(); pintar(); return true;
}
function limpiar(memoria) { turno++; ocupada = false; fallo = null; chat = []; resumidos = 0; if (memoria) f.memoria = ''; guardar('chat', chat); guardar('resumidos', 0); guardar('ficha', f); }

/* ---------- resumen ---------- */
function abrirResumen() { $('resFicha').value = textoFicha(); $('resMemoria').value = f.memoria; $('resOk').textContent = ''; $('hResumen').hidden = false; $('hResumen').scrollTop = 0; }
function guardarResumen() {
  const r = leerFicha($('resFicha').value);
  if (r.error) { $('resOk').textContent = r.error; $('hResumen').scrollTop = 0; return; }
  f = { ...f, ...r.ficha, memoria: $('resMemoria').value.trim() }; if (!f.nombre) f.nombre = MUESTRA.nombre;
  guardar('ficha', f); $('hResumen').hidden = true; pintar();
}
async function resumirAhora() {
  const de = id;
  if (!chat.length) { $('resOk').textContent = 'Todavía no hay charla para resumir.'; $('hResumen').scrollTop = 0; return; }
  const b = $('bResumir'); b.disabled = true; b.textContent = 'Resumiendo…'; $('resOk').textContent = '';
  try { const m = await resumir(Math.max(0, chat.length - 60), chat.length, $('resMemoria').value); if (de === id) $('resMemoria').value = m; $('resOk').textContent = 'Resumen listo. Revisalo y tocá Guardar.'; }
  catch (e) { $('resOk').textContent = e.message; $('hResumen').scrollTop = 0; }
  b.disabled = false; b.textContent = 'Resumir la charla ahora';
}

/* ---------- instrucciones editables ---------- */
function abrirInstr() { $('instr').value = plantilla; $('fijo').textContent = FIJO; $('instrOk').textContent = plantilla === PLANTILLA ? 'Estás usando las originales.' : 'Estás usando tu versión.'; $('instrDe').textContent = 'Solo para el chat ' + nombreChat(id) + '.'; $('hInstr').hidden = false; $('hInstr').scrollTop = 0; }
function aplicarInstr() {
  const t = $('instr').value.trim();
  if (!t) { $('instrOk').textContent = 'Está vacío. Escribí algo o tocá Reset.'; return; }
  const sueltas = [...new Set((t.match(/\{(\w+)\}/g) || []).filter(x => !(x.slice(1, -1) in valores())))];
  plantilla = t; guardar('plantilla', t === PLANTILLA ? null : t);
  $('instrOk').textContent = 'Aplicado desde el próximo mensaje.' + (sueltas.length ? ' Ojo, no conozco ' + sueltas.join(', ') + '.' : '');
}
function resetInstr() {
  if (!confirm('¿Volver a las instrucciones originales? Se pierden tus cambios.')) return;
  plantilla = PLANTILLA; guardar('plantilla', null); $('instr').value = PLANTILLA; $('instrOk').textContent = 'Volviste a las originales.';
}

/* ---------- lista de chats ---------- */
function nombreChat(de) {
  const c = chats.find(x => x.id === de); if (!c) return f.nombre;
  if (c.titulo) return c.titulo;
  return (de === id ? f : leer('ficha', MUESTRA, de)).nombre || MUESTRA.nombre;
}
function abrirChats() {
  const l = $('lista'); l.replaceChildren();
  chats.forEach(c => {
    const fi = { ...MUESTRA, ...leer('ficha', {}, c.id) }, ult = leer('chat', [], c.id).slice(-1)[0];
    const d = el('div', 'item' + (c.id === id ? ' actual' : '')), b = el('button', 'abrir');
    b.append(el('strong', '', nombreChat(c.id)), el('span', '', (ETAPAS[fi.etapa] || ETAPAS.amigos)[0]), el('span', '', ult ? (ult.r === 'u' ? 'Vos: ' : '') + ult.t.replace(/\s+/g, ' ').slice(0, 80) : 'Todavía sin mensajes'));
    b.onclick = () => { ir(c.id); };
    const a = el('div', 'bots');
    [['Editar', () => { ir(c.id, true); abrirInstr(); }], ['Duplicar', () => duplicar(c.id)], ['Renombrar', () => renombrar(c)], ['Borrar', () => borrarChat(c)]].forEach(([t, fn]) => { const x = el('button', 'mini', t); x.setAttribute('aria-label', t + ' ' + nombreChat(c.id)); x.onclick = fn; a.append(x); });
    d.append(b, a); l.append(d);
  });
  $('hChats').hidden = false;
}
function ir(de, quieto) {
  $('hChats').hidden = true;
  if (de !== id) { cargar(de); $('txt').value = ''; alto(); }
  if (quieto) pintar(); else if (!ocupada) arrancar();
}
function duplicar(de) {
  const base = nombreChat(de), usados = chats.map(c => nombreChat(c.id));
  let n = 2; while (usados.includes(base + ' ' + n)) n++;
  crear({ titulo: base + ' ' + n, ficha: { ...leer('ficha', {}, de), memoria: '' }, plantilla: leer('plantilla', null, de) });
  pintar(); abrirChats();
}
function renombrar(c) {
  const t = prompt('Nombre de este chat', nombreChat(c.id)); if (t === null) return;
  c.titulo = t.trim().slice(0, 40); guardar('chats', chats); pintar(); abrirChats();
}
function borrarChat(c) {
  if (!confirm(`¿Borrar el chat ${nombreChat(c.id)}? Se van sus mensajes, su ficha y sus instrucciones.`)) return;
  PROPIAS.forEach(k => { try { localStorage.removeItem(llave(k, c.id)); } catch {} });
  chats = chats.filter(x => x !== c); guardar('chats', chats);
  if (c.id === id) { cargar(chats[0]?.id || null); pintar(); }
  if (chats.length) abrirChats(); else { $('lista').replaceChildren(); abrirInicio(); }
}
function abrirInicio() { $('fichaIni').value = ''; $('fichaIniOk').textContent = ''; $('bCancelarIni').hidden = !chats.length; $('hChats').hidden = true; $('hInicio').hidden = false; $('hInicio').scrollTop = 0; }

/* ---------- arranque ---------- */
{ const a = leer('actual', null); cargar(chats.some(c => c.id === a) ? a : chats[0]?.id || null); }
armar(); llenar(); pintar();
$('bEnviar').onclick = enviar;
$('txt').addEventListener('input', alto);
$('txt').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && matchMedia('(pointer:fine)').matches) { e.preventDefault(); enviar(); } });
$('bAjustes').onclick = abrirAjustes;
$('bListo').onclick = () => { $('hAjustes').hidden = true; arrancar(); };
$('bChats').onclick = abrirChats; $('bCerrarChats').onclick = () => { $('hChats').hidden = true; }; $('bNuevoChat').onclick = abrirInicio; $('bCancelarIni').onclick = () => { $('hInicio').hidden = true; abrirChats(); };
$('bEditar').onclick = abrirInstr;
$('bResumen').onclick = abrirResumen; $('bGuardarRes').onclick = guardarResumen; $('bCancelarRes').onclick = () => { $('hResumen').hidden = true; }; $('bResumir').onclick = resumirAhora;
$('bAplicarInstr').onclick = aplicarInstr; $('bResetInstr').onclick = resetInstr; $('bCerrarInstr').onclick = () => { $('hInstr').hidden = true; };
$('bCoach').onclick = consejo; $('bCerrarCoach').onclick = () => { $('hCoach').hidden = true; };
$('bConectar').onclick = conectar;
$('clave').onchange = e => ponerClave(e.target.value);
$('modelo').onchange = e => { modelo = e.target.value; guardar('modelo', modelo); };
$('bUsarFicha').onclick = () => usarFicha($('ficha').value, 'fichaOk');
$('bCopiarFicha').onclick = async () => { try { await navigator.clipboard.writeText(textoFicha()); $('fichaOk').textContent = 'Copiada.'; } catch { $('ficha').value = textoFicha(); $('fichaOk').textContent = 'Te la dejé arriba para que la copies.'; } };
const entrar = () => { if (clave) arrancar(); else conectar(); };
$('bHablar').onclick = () => {
  if (!$('fichaIni').value.trim()) { $('fichaIniOk').textContent = 'Pegá la ficha o usá el personaje de muestra.'; return; }
  const x = leerFicha($('fichaIni').value);
  if (x.error) { $('fichaIniOk').textContent = x.error; return; }
  crear({ ficha: { yo: f.yo, sobreMi: f.sobreMi, ...x.ficha, nombre: x.ficha.nombre || MUESTRA.nombre } }); entrar();
};
$('bMuestra').onclick = () => { crear({ ficha: { yo: f.yo, sobreMi: f.sobreMi } }); entrar(); };
$('bNueva').onclick = () => { if (confirm('¿Empezar este chat de cero? Se borran sus mensajes y lo que recuerda. El personaje queda.')) { limpiar(true); $('hAjustes').hidden = true; arrancar(); } };
$('bBorrar').onclick = () => { if (confirm('¿Borrar todo? Se van todos los chats y la clave de este navegador.')) { Object.keys(localStorage).filter(k => k.startsWith(LS)).forEach(k => localStorage.removeItem(k)); location.replace(location.pathname); } };
$('bBajar').onclick = () => {
  const a = el('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ quimica: 2, chats: chats.map(c => ({ titulo: c.titulo, ficha: leer('ficha', {}, c.id), chat: leer('chat', [], c.id), resumidos: leer('resumidos', 0, c.id), plantilla: leer('plantilla', null, c.id) })) }, null, 1)], { type: 'application/json' }));
  a.download = 'quimica-copia.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); $('datosOk').textContent = 'Copia lista. La clave no va incluida.';
};
$('bSubir').onclick = () => $('archivo').click();
$('archivo').onchange = async e => {
  try {
    const d = JSON.parse(await e.target.files[0].text());
    const l = d.quimica === 2 ? d.chats : d.quimica === 1 ? [d] : null;
    if (!Array.isArray(l) || !l.length || !l.every(x => Array.isArray(x.chat) && x.ficha?.edad >= 18)) throw 0;
    [...l].reverse().forEach(x => {
      const n = { ...MUESTRA }; for (const k in MUESTRA) if (typeof x.ficha[k] === typeof MUESTRA[k]) n[k] = x.ficha[k];
      if (!ETAPAS[n.etapa]) n.etapa = 'amigos'; if (!ESCENAS[n.escena]) n.escena = 'mensajes'; if (!ACENTOS[n.acento]) n.acento = 'rio'; if (!LARGOS[n.largo]) n.largo = 'corto';
      const ms = x.chat.filter(y => (y.r === 'u' || y.r === 'a') && typeof y.t === 'string');
      crear({ titulo: typeof x.titulo === 'string' ? x.titulo.slice(0, 40) : '', ficha: n, chat: ms, resumidos: Math.min(+x.resumidos || 0, ms.length), plantilla: typeof x.plantilla === 'string' && x.plantilla.trim() ? x.plantilla : null });
    });
    llenar(); pintar(); $('datosOk').textContent = l.length === 1 ? 'Se sumó 1 chat a tu lista.' : `Se sumaron ${l.length} chats a tu lista.`;
  } catch { $('datosOk').textContent = 'Ese archivo no es una copia de Química.'; }
  e.target.value = '';
};
navigator.storage?.persist?.().catch(() => {});
volver().then(() => { if (chats.length) arrancar(); else abrirInicio(); });
