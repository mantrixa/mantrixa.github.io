// ADDICTION · filtro FILM ANIME 90S: el juego como si fuera un anime pintado a mano y filmado en película
// 1) los píxeles se vuelven líneas dibujadas · 2) se separan las luces · 3) halo, corrimiento de color, grano, polvo y color de telecine, todo a 24 cuadros
'use strict';
const FILM = {
  v: `#version 300 es
in vec2 p; out vec2 v; void main(){ v = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`,
  // agranda siguiendo los bordes (algoritmo xBR): las escaleritas quedan como trazo
  linea: `#version 300 es
precision highp float; uniform sampler2D t; uniform vec2 sz; uniform float k, on; in vec2 v; out vec4 o;
const vec3 Y = vec3(14.352, 28.176, 5.472);
vec3 T(ivec2 q){ return texelFetch(t, clamp(q, ivec2(0), ivec2(sz) - 1), 0).rgb; }
vec4 L(vec3 a, vec3 b, vec3 c, vec3 d){ return vec4(dot(a, Y), dot(b, Y), dot(c, Y), dot(d, Y)); }
vec4 df(vec4 a, vec4 b){ return abs(a - b); }
bvec4 eq(vec4 a, vec4 b){ return lessThan(abs(a - b), vec4(15.)); }
bvec4 Y2(bvec4 a, bvec4 b){ return bvec4(a.x && b.x, a.y && b.y, a.z && b.z, a.w && b.w); }
bvec4 O2(bvec4 a, bvec4 b){ return bvec4(a.x || b.x, a.y || b.y, a.z || b.z, a.w || b.w); }
vec4 wd(vec4 a, vec4 b, vec4 c, vec4 d, vec4 e, vec4 f, vec4 g, vec4 h){ return df(a, b) + df(a, c) + df(d, e) + df(d, f) + 4. * df(g, h); }
void main(){
  vec2 u = vec2(v.x, 1. - v.y); if (on < .5) { o = vec4(texture(t, u).rgb, 1.); return; }
  vec2 q = u * sz, fp = fract(q); ivec2 z = ivec2(floor(q));
  vec3 A1 = T(z + ivec2(-1, -2)), B1 = T(z + ivec2(0, -2)), C1 = T(z + ivec2(1, -2)), A = T(z + ivec2(-1, -1)), B = T(z + ivec2(0, -1)), C = T(z + ivec2(1, -1)), D = T(z + ivec2(-1, 0)), E = T(z), F = T(z + ivec2(1, 0)), G = T(z + ivec2(-1, 1)), H = T(z + ivec2(0, 1)), I = T(z + ivec2(1, 1)), G5 = T(z + ivec2(-1, 2)), H5 = T(z + ivec2(0, 2)), I5 = T(z + ivec2(1, 2)), A0 = T(z + ivec2(-2, -1)), D0 = T(z + ivec2(-2, 0)), G0 = T(z + ivec2(-2, 1)), C4 = T(z + ivec2(2, -1)), F4 = T(z + ivec2(2, 0)), I4 = T(z + ivec2(2, 1));
  vec4 b = L(B, D, H, F), c = L(C, A, G, I), e = vec4(dot(E, Y)), d = b.yzwx, f = b.wxyz, g = c.zwxy, h = b.zwxy, i = c.wxyz, i4 = L(I4, C1, A0, G5), i5 = L(I5, C4, A1, G0), h5 = L(H5, F4, B1, D0), f4 = h5.yzwx;
  const vec4 Ao = vec4(1., -1., -1., 1.), Bo = vec4(1., 1., -1., -1.), Co = vec4(1.5, .5, -.5, .5), Bx = vec4(.5, 2., -.5, -2.), Cx = vec4(1., 1., -.5, 0.), By = vec4(2., .5, -2., -.5), Cy = vec4(2., 0., -1., .5);
  vec4 dl = vec4(1. / k), dL = vec4(.5, 1., .5, 1.) / k, dU = dL.yxwz, fx = Ao * fp.y + Bo * fp.x, fl = Ao * fp.y + Bx * fp.x, fu = Ao * fp.y + By * fp.x;
  bvec4 r0 = Y2(notEqual(e, f), notEqual(e, h)), r1 = Y2(r0, O2(O2(O2(Y2(not(eq(f, b)), not(eq(f, c))), Y2(not(eq(h, d)), not(eq(h, g)))), Y2(eq(e, i), O2(Y2(not(eq(f, f4)), not(eq(f, i4))), Y2(not(eq(h, h5)), not(eq(h, i5)))))), O2(eq(e, g), eq(e, c))));
  bvec4 lL = Y2(notEqual(e, g), notEqual(d, g)), lU = Y2(notEqual(e, c), notEqual(b, c));
  vec4 w1 = wd(e, c, g, i, h5, f4, h, f), w2 = wd(h, d, i5, f, i4, b, e, i), ke = df(f, g), ki = df(h, c);
  vec4 e0 = vec4(lessThanEqual(w1, w2)) * vec4(r0), e1 = vec4(lessThan(w1, w2)) * vec4(r1), eL = vec4(lessThanEqual(2. * ke, ki)) * vec4(lL) * e1, eU = vec4(greaterThanEqual(ke, 2. * ki)) * vec4(lU) * e1;
  vec4 m = max(max(eL * clamp((fl + dL - Cx) / (2. * dL), 0., 1.), eU * clamp((fu + dU - Cy) / (2. * dU), 0., 1.)), max(e1 * clamp((fx + dl - Co) / (2. * dl), 0., 1.), e0 * clamp((fx + dl - Co - .25) / (2. * dl), 0., 1.))), px = vec4(lessThanEqual(df(e, f), df(e, h)));
  vec3 a1 = mix(mix(E, mix(H, F, px.x), m.x), mix(B, D, px.z), m.z), a2 = mix(mix(E, mix(F, B, px.y), m.y), mix(D, H, px.w), m.w);
  o = vec4(abs(dot(E - a1, Y)) > abs(dot(E - a2, Y)) ? a1 : a2, 1.);
}`,
  // solo lo que brilla
  luces: `#version 300 es
precision highp float; uniform sampler2D t; in vec2 v; out vec4 o; void main(){ vec3 c = texture(t, vec2(v.x, 1. - v.y)).rgb; float m = max(c.r, max(c.g, c.b)), l = dot(c, vec3(.3, .59, .11)); o = vec4(c * smoothstep(.60, 1., m * .55 + l * .45), 1.); }`,
  // la copia en película
  copia: `#version 300 es
precision highp float; precision highp int; uniform sampler2D a, b; uniform vec2 sz; uniform float k, ha; uniform int fr; in vec2 v; out vec4 o;
uint H(uvec3 q){ q = q * uvec3(1597334677u, 3812015801u, 2798796415u); uint n = q.x ^ q.y ^ q.z; n = (n ^ (n >> 15)) * 2246822519u; n = (n ^ (n >> 13)) * 3266489917u; return n ^ (n >> 16); }
float r(ivec2 p, int s){ return float(H(uvec3(p + 4096, uint(fr * 8 + s))) >> 8) / 16777215.; }
float N(vec2 p, int s){ ivec2 i = ivec2(floor(p)); vec2 f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(r(i, s), r(i + ivec2(1, 0), s), f.x), mix(r(i + ivec2(0, 1), s), r(i + ivec2(1, 1), s), f.x), f.y) * 2. - 1.; }
float R(int s){ return r(ivec2(7, 3), s); }
void main(){
  // la película tiembla apenas en la ventanilla
  vec2 w = vec2(R(20) - .5, R(21) - .5) * vec2(.10, .07) * k / sz, u = v + w, q = v - .5, ca = q * .0030, s1 = vec2(.8, .35) * k / sz, s2 = vec2(-.35, .8) * k / sz;
  vec3 c = vec3(texture(a, u + ca).r, texture(a, u).g, texture(a, u - ca).b), sf = (texture(a, u + s1).rgb + texture(a, u - s1).rgb + texture(a, u + s2).rgb + texture(a, u - s2).rgb) * .25; c = mix(c, sf, .34);
  // halo: la luz atraviesa la emulsión y vuelve rojiza
  vec3 h1 = textureLod(b, u, 1.6).rgb, h2 = textureLod(b, u, 2.8).rgb, h3 = textureLod(b, u, 4.).rgb; float hl = dot(h1 * .30 + h2 * .42 + h3 * .40, vec3(.4, .45, .15)); vec3 g = vec3(.62, .20, .10) * hl + (h2 * .20 + h3 * .30); c = 1. - (1. - c) * (1. - min(g * ha, .85));
  // color: saturado pero oscuro, negros lavados hacia el azul y blancos crema
  float l = dot(c, vec3(.3, .59, .11)); c = max(mix(vec3(l), c, 1.14), 0.); c = pow(min(c, 1.), vec3(1.10)); c = mix(c, c * c * (3. - 2. * c), .30); c = mix(vec3(.050, .042, .088), vec3(1., .968, .885), c); c += vec3(-.018, .012, .030) * (1. - l) * l * 2.;
  // grano: más fuerte en los tonos medios, otro distinto en cada cuadro de película
  l = dot(c, vec3(.3, .59, .11)); vec2 p = v * sz / max(1., k * .42); float n = N(p, 0) * .62 + N(p * 2.03 + 11., 1) * .5; vec3 nc = vec3(N(p * .9 + 5., 2), N(p * .9 + 23., 3), N(p * .9 + 41., 4)); c += (n + nc * .42) * (.028 + .074 * sqrt(max(l, 0.)) * (1. - l * .72));
  // polvo del acetato: una mota cada tanto
  for (int i = 0; i < 3; i++) if (R(30 + i) < .05) { vec2 m = (v - vec2(R(40 + i), R(50 + i))) * sz / k; m += vec2(N(m * .8, 5), N(m * .8 + 9., 6)) * .8; float z = 1. - smoothstep(.5, 1.5, length(m * vec2(1., .55 + R(60 + i)))); c = mix(c, R(33 + i) < .6 ? vec3(.06, .05, .08) : vec3(.95, .93, .86), z * .75); }
  c *= (1. - .30 * dot(q, q) * 1.6) * (1. + (R(22) - .5) * .007);
  o = vec4(c, 1.);
}`,
  gl: null, bad: 0, n: 0, soft: 0,   // soft: solo para probar sin placa de video
  init() {
    if (this.gl || this.bad) return !!this.gl; try {
      const c = this.c = document.createElement('canvas'), g = c.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: !this.soft }); if (!g) throw 0;
      const sh = (t, s) => { const q = g.createShader(t); g.shaderSource(q, s); g.compileShader(q); if (!g.getShaderParameter(q, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(q)); return q; }, vs = sh(g.VERTEX_SHADER, this.v);
      const pr = s => { const p = g.createProgram(), U = {}; g.attachShader(p, vs); g.attachShader(p, sh(g.FRAGMENT_SHADER, s)); g.bindAttribLocation(p, 0, 'p'); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p)); for (let i = 0; i < g.getProgramParameter(p, g.ACTIVE_UNIFORMS); i++) { const n = g.getActiveUniform(p, i).name; U[n] = g.getUniformLocation(p, n); } return { p, U }; };
      this.P = [pr(this.linea), pr(this.luces), pr(this.copia)]; const vb = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, vb); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
      const tx = m => { const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); for (const [q, z] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_MIN_FILTER, m ? g.LINEAR_MIPMAP_LINEAR : g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, q, z); return t; };
      this.T = [tx(), tx(), tx(1)]; this.F = [g.createFramebuffer(), g.createFramebuffer()]; g.bindTexture(g.TEXTURE_2D, this.T[2]); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, 208, 112, 0, g.RGBA, g.UNSIGNED_BYTE, null); g.bindFramebuffer(g.FRAMEBUFFER, this.F[1]); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, this.T[2], 0);
      c.addEventListener('webglcontextlost', e => { e.preventDefault(); this.gl = null; if (++this.n > 2) this.bad = 1; }); this.w = 0; this.gl = g; return true;
    } catch (e) { if (e) console.warn('FILM', e.message); this.bad = 1; return false; }
  },
  // src: el cuadro del juego · devuelve la imagen filtrada, o null si el equipo no puede
  draw(src, DW, DH, k) {
    if (!this.init()) return null; const g = this.gl, c = this.c, T = this.T, tri = (i, f, w, h) => { const q = this.P[i]; g.bindFramebuffer(g.FRAMEBUFFER, f); g.viewport(0, 0, w, h); g.useProgram(q.p); return q.U; };
    if (this.w !== DW || c.height !== DH) { c.width = this.w = DW; c.height = DH; g.bindTexture(g.TEXTURE_2D, T[1]); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, DW, DH, 0, g.RGBA, g.UNSIGNED_BYTE, null); g.bindFramebuffer(g.FRAMEBUFFER, this.F[0]); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, T[1], 0); }
    g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, T[0]); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, src);
    let U = tri(0, this.F[0], DW, DH); g.uniform1i(U.t, 0); g.uniform2f(U.sz, src.width, src.height); g.uniform1f(U.k, Math.max(2, k)); g.uniform1f(U.on, src.width === BW ? 1 : 0); g.drawArrays(g.TRIANGLES, 0, 3);
    U = tri(1, this.F[1], 208, 112); g.uniform1i(U.t, 0); g.drawArrays(g.TRIANGLES, 0, 3); g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, T[2]); g.generateMipmap(g.TEXTURE_2D);
    g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, T[1]); U = tri(2, null, DW, DH); g.uniform1i(U.a, 0); g.uniform1i(U.b, 1); g.uniform2f(U.sz, DW, DH); g.uniform1f(U.k, k); g.uniform1f(U.ha, src.width === BW ? 1 : .22); g.uniform1i(U.fr, Math.floor(performance.now() / 1000 * 24) % 65536); g.drawArrays(g.TRIANGLES, 0, 3); return c;
  },
  // sin WebGL: lo mismo, más simple
  G: null,
  plain(d, F, DW, DH, k) {
    if (!this.G) this.G = [0, 1, 2, 3, 4].map(() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), m = g.createImageData(256, 256), a = m.data; for (let i = 0; i < a.length; i += 4) { const v = 128 + (Math.random() + Math.random() + Math.random() - 1.5) * 105; a[i] = v + rnd(-14, 14); a[i + 1] = v; a[i + 2] = v + rnd(-14, 14); a[i + 3] = 255; } g.putImageData(m, 0, 0); return c; });
    const fr = Math.floor(performance.now() / 1000 * 24), z = Math.max(1, k * .5); d.imageSmoothingEnabled = true; d.drawImage(F, ((fr * 7) % 5 - 2) * .1 * k, 0); if (FILTER_OK) { d.save(); d.globalCompositeOperation = 'screen'; d.globalAlpha = .34; d.filter = `blur(${k * 3}px) contrast(1.5) brightness(.8) sepia(.35) saturate(1.6)`; d.drawImage(F, 0, 0); d.restore(); }
    d.globalCompositeOperation = 'multiply'; d.fillStyle = '#fff4dc'; d.fillRect(0, 0, DW, DH); d.globalCompositeOperation = 'screen'; d.fillStyle = '#0d0b18'; d.fillRect(0, 0, DW, DH);
    d.globalCompositeOperation = 'overlay'; d.globalAlpha = .34; const g = this.G[fr % 5], ox = (fr * 97) % 256 * z, oy = (fr * 57) % 256 * z; for (let y = -oy; y < DH; y += 256 * z) for (let x = -ox; x < DW; x += 256 * z) d.drawImage(g, x, y, 256 * z, 256 * z); d.globalAlpha = 1; d.globalCompositeOperation = 'source-over';
  },
};
