// SUPER ADDICTION 64 · dibujo 3D propio, sin librerías: triángulos con textura chica, color por punta, niebla y carteles que miran a la cámara
'use strict';
const M4 = {
  mul(a, b) { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; },
  per(fy, asp, n, f) { const t = 1 / Math.tan(fy / 2); return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]); },
};
const VS = `attribute vec3 p;attribute vec2 u;attribute vec4 c;uniform mat4 V,P;uniform vec2 S;uniform float bias;varying vec2 vU;varying vec4 vC;varying float vZ;void main(){vec4 q=V*vec4(p,1.);vZ=-q.z;gl_Position=P*q;if(bias>0.){float z=min(q.z+bias,-.3);gl_Position.z=(P[2][2]*z+P[3][2])/(-z)*gl_Position.w;}vU=u+S;vC=c*2.;}`;
// el filtro de tres puntos: cada punto de pantalla mezcla solo tres de la textura, por eso se ven esos rombos suaves
const FS = `precision highp float;varying vec2 vU;varying vec4 vC;varying float vZ;uniform sampler2D T;uniform vec2 Z;uniform vec3 fog;uniform vec2 fz;uniform float corte,suave,rueda;uniform vec4 tono;
vec4 t3(vec2 v){vec2 s=v*Z-.5,f=fract(s),b=(floor(s)+.5)/Z,d=1./Z;vec4 A=texture2D(T,b+vec2(d.x,0.)),B=texture2D(T,b+vec2(0.,d.y));if(f.x+f.y<1.){vec4 C=texture2D(T,b);return C+f.x*(A-C)+f.y*(B-C);}vec4 C=texture2D(T,b+d);return C+(1.-f.x)*(B-C)+(1.-f.y)*(A-C);}
void main(){vec2 q=fwidth(vU*Z);vec4 k=max(q.x,q.y)>1.1||suave<.5?texture2D(T,vU):t3(vU);if(k.a<corte)discard;vec3 r=k.rgb/max(k.a,.01);
if(rueda>=0.){vec4 n=texture2D(T,(floor(vU*Z)+.5)/Z);float a=n.a*255.;if(a>190.&&a<210.){float y=fract(floor(vU.y*Z.y)*.25+rueda);r=r*.8+(y<.25?vec3(.13,.125,.115):y<.5?vec3(-.05):vec3(.02));k.a=1.;}if(k.a>.6)k.a=1.;}
r*=vC.rgb*tono.rgb;float f=clamp((vZ-fz.x)/(fz.y-fz.x),0.,1.);gl_FragColor=vec4(mix(r,fog,f),k.a*vC.a*tono.a);}`;
const VSC = `attribute vec2 p;varying vec2 v;void main(){v=p;gl_Position=vec4(p,.9999,1.);}`;
const FSC = `precision highp float;varying vec2 v;uniform sampler2D T;uniform vec4 c;uniform vec2 t;uniform vec3 a,b,h;uniform vec4 r;float R(vec2 q){return fract(sin(dot(q,vec2(12.98,78.23)))*43758.5);}
void main(){float X=c.x+atan(v.x*t.x),Y=c.y+atan(v.y*t.y)/sqrt(1.+v.x*v.x*t.x*t.x*.6);float y=(Y-r.x)/r.y,x=X/6.28318*r.z;vec3 k;vec3 sky=mix(b,a,clamp((Y-r.x)/1.1,0.,1.));if(y<0.)k=h;else{float m=mod(x,2.);m=m>1.?2.-m:m;vec3 s=texture2D(T,vec2(clamp(m,.004,.996),1.-clamp(y,.01,.99))).rgb;k=mix(s,sky,smoothstep(.72,1.,y));k=mix(h,k,smoothstep(0.,.05,y));}
if(r.w>0.){vec2 g=floor(vec2(X*90.,Y*90.));float e=R(g);if(e>.985&&y>.6)k+=vec3((e-.985)*60.);}gl_FragColor=vec4(k,1.);}`;

const GLX = {
  g: null, tex: {}, w: 0, h: 0, dib: 0,
  init(cv) {
    const o = { antialias: false, alpha: false, preserveDrawingBuffer: !!window.FOTO, powerPreference: 'high-performance' }; const g = this.g = cv.getContext('webgl2', o) || cv.getContext('webgl', o); if (!g) return false; this.v2 = !!window.WebGL2RenderingContext && g instanceof WebGL2RenderingContext; if (!this.v2) g.getExtension('OES_standard_derivatives');
    const der = this.v2 ? '' : '#extension GL_OES_standard_derivatives:enable\n'; this.pm = this.prog(VS, FS, ['p', 'u', 'c'], der); this.pc = this.prog(VSC, FSC, ['p'], ''); this.qb = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, this.qb); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
    this.dyn = g.createBuffer(); this.ib = g.createBuffer(); const ix = new Uint16Array(65532 / 4 * 6); for (let i = 0, v = 0; i < ix.length; i += 6, v += 4) ix.set([v, v + 1, v + 2, v, v + 2, v + 3], i); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, this.ib); g.bufferData(g.ELEMENT_ARRAY_BUFFER, ix, g.STATIC_DRAW);
    this.AF = new Float32Array(24 * 16000); this.AU = new Uint8Array(this.AF.buffer); return true;
  },
  prog(vs, fs, at, pre) { const g = this.g, p = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, vs], [g.FRAGMENT_SHADER, pre + fs]]) { const h = g.createShader(t); let src = s; if (this.v2) src = '#version 300 es\n' + (t === g.VERTEX_SHADER ? s.replace(/attribute/g, 'in').replace(/varying/g, 'out') : s.replace(/varying/g, 'in').replace(/texture2D/g, 'texture').replace('precision highp float;', 'precision highp float;out vec4 oC;').replace(/gl_FragColor/g, 'oC')); else src = pre && t === g.FRAGMENT_SHADER ? pre + s : s; g.shaderSource(h, src); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS)) throw new Error('sombreador: ' + g.getShaderInfoLog(h)); g.attachShader(p, h); } at.forEach((n, i) => g.bindAttribLocation(p, i, n)); g.linkProgram(p); const u = {}, n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const k = g.getActiveUniform(p, i).name; u[k] = g.getUniformLocation(p, k); } return { p, u }; },
  textura(k, im, rep) { const g = this.g, t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, im); const pot = !(im.width & im.width - 1) && !(im.height & im.height - 1), mip = this.v2 || pot; if (mip) g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, mip ? g.LINEAR_MIPMAP_LINEAR : g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.NEAREST); const w = rep && mip ? g.REPEAT : g.CLAMP_TO_EDGE; g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, w); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, w); if (this.tex[k]) g.deleteTexture(this.tex[k].t); return this.tex[k] = { t, w: im.width, h: im.height }; },
  talla(w, h) { const c = this.g.canvas; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } this.w = w; this.h = h; },
  // cámara: posición, rumbo, cabeceo y giro · mira hacia (sen, cos) y la derecha es (cos, -sen)
  camara(C, asp) { const cy = Math.cos(C.yaw), sy = Math.sin(C.yaw), cp = Math.cos(C.pit), sp = Math.sin(C.pit), cr = Math.cos(C.rol || 0), sr = Math.sin(C.rol || 0); let f = [sy * cp, sp, cy * cp], r = [cy, 0, -sy], u = [-sy * sp, cp, -cy * sp]; const R = [0, 1, 2].map(i => r[i] * cr + u[i] * sr), U = [0, 1, 2].map(i => u[i] * cr - r[i] * sr), e = [C.x, C.y, C.z], d = a => -(a[0] * e[0] + a[1] * e[1] + a[2] * e[2]); C.R = R; C.UP = U; C.F = f; C.V = new Float32Array([R[0], U[0], -f[0], 0, R[1], U[1], -f[1], 0, R[2], U[2], -f[2], 0, d(R), d(U), -d(f), 1]); C.asp = asp; C.P = M4.per(C.fov, asp, .4, C.lejos || 700); C.VP = M4.mul(C.P, C.V); return C; },
  pro(C, x, y, z) { const m = C.VP, w = m[3] * x + m[7] * y + m[11] * z + m[15]; return w <= .1 ? null : [(m[0] * x + m[4] * y + m[8] * z + m[12]) / w, (m[1] * x + m[5] * y + m[9] * z + m[13]) / w, w]; },
  vista(x, y, w, h) { const g = this.g; g.viewport(x, y, w, h); g.scissor(x, y, w, h); g.enable(g.SCISSOR_TEST); g.clear(g.DEPTH_BUFFER_BIT); },
  cielo(C, T, tex) { const g = this.g, p = this.pc, u = p.u; g.useProgram(p.p); g.disable(g.DEPTH_TEST); g.disable(g.BLEND); g.bindBuffer(g.ARRAY_BUFFER, this.qb); g.enableVertexAttribArray(0); g.disableVertexAttribArray(1); g.disableVertexAttribArray(2); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0); g.bindTexture(g.TEXTURE_2D, tex.t); const ty = Math.tan(C.fov / 2); g.uniform4f(u.c, C.yaw, C.pit, 0, 0); g.uniform2f(u.t, ty * C.asp, ty); const v = c => [(c >> 16 & 255) / 255, (c >> 8 & 255) / 255, (c & 255) / 255]; g.uniform3fv(u.a, v(T.cielo[0])); g.uniform3fv(u.b, v(T.cielo[1])); g.uniform3fv(u.h, v(T.piso0 ?? T.niebla[0])); const S = T.panel || [-.06, .62, 4]; g.uniform4f(u.r, S[0], S[1], S[2], T.espacio ? 1 : 0); g.drawArrays(g.TRIANGLES, 0, 3); },
  empieza(C, T) { const g = this.g, u = this.pm.u; g.useProgram(this.pm.p); g.enable(g.DEPTH_TEST); g.depthFunc(g.LEQUAL); g.uniformMatrix4fv(u.V, false, C.V); g.uniformMatrix4fv(u.P, false, C.P); const c = T.niebla[0]; g.uniform3f(u.fog, (c >> 16 & 255) / 255, (c >> 8 & 255) / 255, (c & 255) / 255); g.uniform2f(u.fz, T.niebla[1], T.niebla[2]); g.uniform4f(u.tono, 1, 1, 1, 1); g.uniform1f(u.suave, 1); g.uniform1f(u.rueda, -1); g.uniform1f(u.bias, 0); g.uniform2f(u.S, 0, 0); for (let i = 0; i < 3; i++) g.enableVertexAttribArray(i); },
  apunta(b) { const g = this.g; g.bindBuffer(g.ARRAY_BUFFER, b); g.vertexAttribPointer(0, 3, g.FLOAT, false, 24, 0); g.vertexAttribPointer(1, 2, g.FLOAT, false, 24, 12); g.vertexAttribPointer(2, 4, g.UNSIGNED_BYTE, true, 24, 20); },
  usa(t) { const g = this.g; g.bindTexture(g.TEXTURE_2D, t.t); g.uniform2f(this.pm.u.Z, t.w, t.h); },
  malla(m, corte = 0, sx = 0, sy = 0) { const g = this.g, u = this.pm.u; this.usa(m.t); g.uniform1f(u.corte, corte); g.uniform2f(u.S, sx, sy); this.apunta(m.b); g.drawArrays(g.TRIANGLES, 0, m.n); this.dib++; },
  suelta(ms) { for (const m of ms) this.g.deleteBuffer(m.b); },
};

// arma mallas: junta triángulos por textura
class Molde {
  constructor() { this.B = {}; }
  v(k, x, y, z, u, v, c) { const b = this.B[k] ||= { f: [], c: [] }; b.f.push(x, y, z, u, v); b.c.push(c); }
  // cuatro puntas [x,y,z,u,v,color] en orden
  q(k, a, b, c, d) { for (const p of [a, b, c, a, c, d]) this.v(k, ...p); }
  sube() { const g = GLX.g, o = []; for (const k in this.B) { const b = this.B[k], n = b.c.length, F = new Float32Array(n * 6), U = new Uint32Array(F.buffer); for (let i = 0; i < n; i++) { for (let j = 0; j < 5; j++) F[i * 6 + j] = b.f[i * 5 + j]; U[i * 6 + 5] = b.c[i]; } const B = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, B); g.bufferData(g.ARRAY_BUFFER, F, g.STATIC_DRAW); o.push({ k, b: B, n, t: GLX.tex[k] || GLX.tex.blanco }); } return o; }
}
// color por punta: 1 = tal cual la textura
const tinte = (r, g = r, b = r, a = 1) => { const f = q => clamp(Math.round(q * 127.5), 0, 255); return (f(a) << 24 | f(b) << 16 | f(g) << 8 | f(r)) >>> 0; };

// carteles: rectángulos con textura que se arman en cada cuadro
const Lote = {
  L: new Map(), n: 0,
  limpia() { this.L.clear(); },
  // t textura · f [x,y,w,h] en la hoja · (x,y,z) punto de apoyo · ax, ay: qué lugar del dibujo se apoya ahí (en px) · e: metros por px
  pon(C, t, f, x, y, z, ax, ay, e, o = {}) {
    let R = C.R, U = o.par ? [0, 1, 0] : C.UP; if (o.par) R = C.R0; const cr = Math.cos(o.rol || 0), sr = Math.sin(o.rol || 0), ex = e * (o.ex ?? 1), ey = e * (o.ey ?? 1), T = GLX.tex[t]; if (!T) return; const k = (o.capa || '') + t + (o.rueda !== undefined ? '~' + o.rueda : '') + (o.bias ? '^' + o.bias : ''); let b = this.L.get(k); if (!b) this.L.set(k, b = { t: T, q: [], capa: o.capa || '', rueda: o.rueda, bias: o.bias || 0 });
    const P = (px, py) => { const a = (px - ax) * ex, c = (ay - py) * ey, X = a * cr - c * sr, Y = a * sr + c * cr; return [x + R[0] * X + U[0] * Y, y + R[1] * X + U[1] * Y, z + R[2] * X + U[2] * Y]; }; const w = f[2], h = f[3], u0 = (f[0] + (o.inv ? w : 0)) / T.w, u1 = (f[0] + (o.inv ? 0 : w)) / T.w, v0 = f[1] / T.h, v1 = (f[1] + h) / T.h, c = o.c ?? 0xff808080; const A = P(0, h), B = P(w, h), D = P(w, 0), E = P(0, 0); b.q.push(A, u0, v1, B, u1, v1, D, u1, v0, E, u0, v0, c);
  },
  // un rectángulo ya puesto en el mundo (cuatro puntas)
  cuad(t, p, uv, c, capa = 'z') { const T = GLX.tex[t], k = capa + t; let b = this.L.get(k); if (!b) this.L.set(k, b = { t: T, q: [], capa, bias: capa === 'z' ? .25 : 0 }); b.q.push(p[0], uv[0], uv[3], p[1], uv[2], uv[3], p[2], uv[2], uv[1], p[3], uv[0], uv[1], c); },
  dibuja(luz) {
    const g = GLX.g, u = GLX.pm.u, F = GLX.AF, U32 = new Uint32Array(F.buffer), orden = [...this.L.values()].sort((a, b) => (a.capa < b.capa ? -1 : a.capa > b.capa ? 1 : 0));
    for (const b of orden) { const tr = b.capa !== '', ad = b.capa[0] === 'y'; if (tr) { g.enable(g.BLEND); g.blendFunc(g.SRC_ALPHA, ad ? g.ONE : g.ONE_MINUS_SRC_ALPHA); g.depthMask(false); } else { g.disable(g.BLEND); g.depthMask(true); } const l = tr ? [1, 1, 1] : luz; g.uniform4f(u.tono, l[0], l[1], l[2], 1); g.uniform1f(u.corte, tr ? .02 : .5); g.uniform1f(u.bias, b.bias); g.uniform1f(u.rueda, b.rueda ?? -1); g.uniform2f(u.S, 0, 0); GLX.usa(b.t);
      const q = b.q, N = q.length / 13; for (let s = 0; s < N; s += 4000) { const m = Math.min(4000, N - s); let o = 0; for (let i = s; i < s + m; i++) { const j = i * 13, c = q[j + 12]; for (let k = 0; k < 4; k++) { const p = q[j + k * 3]; F[o] = p[0]; F[o + 1] = p[1]; F[o + 2] = p[2]; F[o + 3] = q[j + k * 3 + 1]; F[o + 4] = q[j + k * 3 + 2]; U32[o + 5] = c; o += 6; } } g.bindBuffer(g.ARRAY_BUFFER, GLX.dyn); g.bufferData(g.ARRAY_BUFFER, F.subarray(0, o), g.DYNAMIC_DRAW); GLX.apunta(GLX.dyn); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, GLX.ib); g.drawElements(g.TRIANGLES, m * 6, g.UNSIGNED_SHORT, 0); GLX.dib++; } }
    g.depthMask(true); g.disable(g.BLEND); g.uniform1f(u.bias, 0); g.uniform1f(u.rueda, -1); g.uniform4f(u.tono, 1, 1, 1, 1); this.L.clear();
  },
};
