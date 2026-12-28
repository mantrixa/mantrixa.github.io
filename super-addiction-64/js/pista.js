// SUPER ADDICTION 64 · de la lista de puntos a un circuito: recorrido, alturas, peralte, paredes, terreno y todo lo que se ve
'use strict';
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, suave = t => (t = clamp(t, 0, 1), t * t * (3 - 2 * t)), PI2 = Math.PI * 2;
const dang = (a, b) => { let d = (a - b) % PI2; return d > Math.PI ? d - PI2 : d < -Math.PI ? d + PI2 : d; };
const azar = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const HUECO = 1, PUENTE = 2, RAMPA = 4, MI = 8, MD = 16;   // lo que puede tener cada tramo · MI y MD: pared a la izquierda y a la derecha

class Pista {
  constructor(T) {
    this.T = T; const P = T.p, n = P.length, cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t), F = [];
    for (let i = 0; i < n; i++) for (let k = 0; k < 32; k++) { const q = [0, 1, 2, 3].map(j => cr(P[(i + n - 1) % n][j], P[i][j], P[(i + 1) % n][j], P[(i + 2) % n][j], k / 32)); q.push(i + k / 32); F.push(q); }
    const L = [0]; for (let i = 0; i < F.length; i++) { const a = F[i], b = F[(i + 1) % F.length]; L.push(L[i] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
    const N = this.N = Math.round(L[F.length] / DS), ds = this.ds = L[F.length] / N; this.len = N * ds; const A = () => new Float32Array(N); for (const k of ['X', 'Y', 'Z', 'TX', 'TZ', 'W', 'K', 'B', 'U', 'LI', 'YR']) this[k] = A(); this.FL = new Uint8Array(N); this.PS = new Array(N).fill(null);
    for (let i = 0, j = 0; i < N; i++) { const s = i * ds; while (L[j + 1] < s) j++; const a = F[j], b = F[(j + 1) % F.length], t = (s - L[j]) / (L[j + 1] - L[j]); this.X[i] = lerp(a[0], b[0], t); this.Z[i] = lerp(a[1], b[1], t); this.Y[i] = lerp(a[2], b[2], t); this.W[i] = lerp(a[3], b[3], t); this.U[i] = a[4] + t / 32; }
    for (let i = 0; i < N; i++) { const a = (i + N - 1) % N, b = (i + 1) % N, dx = this.X[b] - this.X[a], dz = this.Z[b] - this.Z[a], l = Math.hypot(dx, dz); this.TX[i] = dx / l; this.TZ[i] = dz / l; }
    const K = A(); for (let i = 0; i < N; i++) { const b = (i + 1) % N, a = (i + N - 1) % N; K[i] = dang(Math.atan2(this.TX[b], this.TZ[b]), Math.atan2(this.TX[a], this.TZ[a])) / (2 * ds); } this.K = this.pasa(K, 3); { const q = this.pasa(this.K, 5); for (let i = 0; i < N; i++) this.B[i] = -clamp(q[i] * 5.5, -.26, .26) * (T.per ?? .4); }
    const tr = (R, f) => { for (const r of R || []) for (let i = 0; i < N; i++) if (this.U[i] >= r[0] && this.U[i] < r[1]) f(i, r); };
    tr(T.hueco, i => this.FL[i] |= HUECO); tr(T.puente, i => this.FL[i] |= PUENTE); tr(T.piso, (i, r) => this.PS[i] = r[2]); this.MT = new Array(N).fill(null); this.MH = new Float32Array(N); tr(T.cerco, (i, r) => { this.MT[i] = r[2]; this.MH[i] = r[3]; }); this.YR.set(this.Y);
    for (const [u, l, h] of T.rampa || []) { const e = this.at(u), m = Math.round(l / ds); for (let k = 0; k <= m; k++) { const i = (e - m + k + N) % N; this.Y[i] += h * Math.pow(k / m, 1.35); this.FL[i] |= RAMPA; } }
    if (T.espacio) for (let i = 0; i < N; i++) this.FL[i] |= PUENTE; if (T.muro && T.muroTodo !== 0) for (let i = 0; i < N; i++) if (!T.espacio || Math.abs(this.K[i]) > .013) this.FL[i] |= T.espacio ? (this.K[i] > 0 ? MI : MD) : MI | MD; if (T.espacio) this.ensancha();
    tr(T.sinMuro, (i, r) => this.FL[i] &= ~(r[2] ?? (MI | MD)));
    this.linea(); this.x0 = Math.min(...this.X); this.x1 = Math.max(...this.X); this.z0 = Math.min(...this.Z); this.z1 = Math.max(...this.Z); if (!T.espacio) this.terreno();
  }
  ensancha() { const f = this.FL.slice(); for (let i = 0; i < this.N; i++) for (let k = -4; k <= 4; k++) this.FL[i] |= f[(i + k + this.N) % this.N] & (MI | MD); }
  pasa(a, r) { const N = this.N, o = new Float32Array(N); for (let i = 0; i < N; i++) { let s = 0; for (let k = -r; k <= r; k++) s += a[(i + k + N) % N]; o[i] = s / (2 * r + 1); } return o; }
  at(u) { const n = this.T.p.length; u = ((u % n) + n) % n; for (let i = 0; i < this.N; i++) if (this.U[i] >= u) return i; return 0; }
  // la línea de carrera: el camino más corto que cabe en la pista, suavizado
  linea() { const N = this.N, D = this.LI, R = 1.9; for (let it = 0; it < 260; it++) for (let i = 0; i < N; i++) { const a = (i + N - 2) % N, b = (i + 2) % N, w = this.W[i] - R, px = (this.X[a] + this.TZ[a] * D[a] + this.X[b] + this.TZ[b] * D[b]) / 2 - this.X[i], pz = (this.Z[a] - this.TX[a] * D[a] + this.Z[b] - this.TX[b] * D[b]) / 2 - this.Z[i]; D[i] += (clamp(px * this.TZ[i] - pz * this.TX[i], -w, w) - D[i]) * .6; } }
  lim(i) { return this.W[i] + this.T.lim; }
  // terreno: una red de puntos cuya altura sigue a la pista más cercana
  terreno() {
    const T = this.T, C = this.C = 9, M = 96, nx = this.nx = Math.ceil((this.x1 - this.x0 + 2 * M) / C) + 1, nz = this.nz = Math.ceil((this.z1 - this.z0 + 2 * M) / C) + 1; this.gx = this.x0 - M; this.gz = this.z0 - M; const H = this.H = new Float32Array(nx * nz), E = this.E = new Float32Array(nx * nz), S = [];
    for (let i = 0; i < this.N; i += 2) if (!(this.FL[i] & PUENTE)) S.push(i); const r = azar(7), fx = r() * 9, fz = r() * 9;
    for (let k = 0; k < nz; k++) for (let j = 0; j < nx; j++) { const x = this.gx + j * C, z = this.gz + k * C; let W = 0, Y = 0, best = 1e9; for (const i of S) { const d = Math.max(.5, Math.hypot(this.X[i] - x, this.Z[i] - z) - this.W[i]); if (d < best) best = d; const w = 1 / (d * d * d); W += w; Y += w * this.YR[i]; } Y /= W; let bi = 0, bd = 1e9; for (const i of S) { const d = Math.hypot(this.X[i] - x, this.Z[i] - z) - this.W[i]; if (d < bd) { bd = d; bi = i; } }
      if (bd < 16) Y = lerp(this.YR[bi], Y, suave((bd - 6) / 10)); const e = Math.max(0, best - this.T.lim - 6), hueco = this.FL[bi] & HUECO && bd < 26; E[k * nx + j] = bd; const on = (Math.sin(x * .031 + fx) + Math.sin(z * .037 + fz) + Math.sin((x + z) * .019)) / 3;
      H[k * nx + j] = (hueco ? this.T.agua.y - 8 : Y - .75) + this.relieve(e, on, x, z, Y); }
  }
  relieve(e, on, x, z, Y) { const id = this.T.id; if (id === 'obelisco') return 0; if (id === 'garganta') return e > 0 ? (on < -.12 ? -Math.min(e * .55, 14) * Math.min(1, (-.12 - on) * 4) : Math.min(e * .42, 26) * (on + .35)) : 0; if (id === 'avici') return -Math.min(e * 1.6, 1e9) - (e > 0 ? 1 : 0) + (e > 46 ? 0 : 0); return 0; }
  altT(x, z) { const C = this.C, u = clamp((x - this.gx) / C, 0, this.nx - 1.001), v = clamp((z - this.gz) / C, 0, this.nz - 1.001), j = u | 0, k = v | 0, a = u - j, b = v - k, H = this.H, o = k * this.nx + j; return a + b < 1 ? H[o] + a * (H[o + 1] - H[o]) + b * (H[o + this.nx] - H[o]) : H[o + this.nx + 1] + (1 - a) * (H[o + this.nx] - H[o + this.nx + 1]) + (1 - b) * (H[o + 1] - H[o + this.nx + 1]); }
  // en qué lugar de la pista está un punto · i: la última muestra conocida (se busca cerca, así un puente no se confunde con lo de abajo)
  busca(q, x, z, i, r = 7) { const N = this.N; let b = i, bd = 1e12; for (let k = -r; k <= r; k++) { const j = (i + k + N) % N, dx = x - this.X[j], dz = z - this.Z[j], d = dx * dx + dz * dz; if (d < bd) { bd = d; b = j; } } const dx = x - this.X[b], dz = z - this.Z[b]; q.i = b; q.t = clamp((dx * this.TX[b] + dz * this.TZ[b]) / this.ds, -.999, .999); const c = q.t >= 0 ? (b + 1) % N : (b + N - 1) % N, f = Math.abs(q.t); q.j = c; q.f = f;
    const tx = lerp(this.TX[b], this.TX[c], f), tz = lerp(this.TZ[b], this.TZ[c], f), l = Math.hypot(tx, tz); q.tx = tx / l; q.tz = tz / l; q.d = (x - lerp(this.X[b], this.X[c], f)) * q.tz - (z - lerp(this.Z[b], this.Z[c], f)) * q.tx; q.w = lerp(this.W[b], this.W[c], f); q.s = (b + q.t) * this.ds; q.k = this.K[b]; q.fl = this.FL[b]; return q; }
  busca0(q, x, z) { let b = 0, bd = 1e12; for (let j = 0; j < this.N; j++) { const d = (x - this.X[j]) ** 2 + (z - this.Z[j]) ** 2; if (d < bd) { bd = d; b = j; } } return this.busca(q, x, z, b); }
  yPista(q, d) { const a = q.i, c = q.j, sal = (this.FL[a] & RAMPA) && !(this.FL[c] & RAMPA) && this.Y[a] - this.Y[c] > .8 ? 1 : (this.FL[c] & RAMPA) && !(this.FL[a] & RAMPA) && this.Y[c] - this.Y[a] > .8 ? 2 : 0, f = sal ? (sal === 1 ? (q.f > .5 ? 1 : 0) : q.f > .5 ? 1 : 0) : q.f; return lerp(this.Y[a] + d * this.B[a], this.Y[c] + d * this.B[c], f); }
  // el piso debajo de un auto: altura y de qué es (0 calle, 1 afuera, -1 nada)
  piso(q, x, z) {
    const T = this.T, ad = Math.abs(q.d), w = q.w + .9; if (this.FL[q.i] & HUECO && (q.t < 0 ? this.FL[q.j] & HUECO : 1)) { q.y = -1e3; q.p = -1; return q; }
    if (ad <= w) { q.y = this.yPista(q, q.d); q.p = 0; return q; } if (T.espacio || this.FL[q.i] & PUENTE) { q.y = -1e3; q.p = -1; if (!T.espacio && ad > w + 3) q.y = this.altT(x, z); return q; }
    const e = this.yPista(q, Math.sign(q.d) * w), h = this.altT(x, z), t = (ad - w) / 5; q.y = t < 1 ? lerp(e, h, t * t) : h; if (t < 1 && t > 0) q.y = Math.max(Math.min(e, h + .4), q.y); q.p = 1; return q;
  }
  punto(i, d) { return [this.X[i] + this.TZ[i] * d, this.Y[i] + this.B[i] * d, this.Z[i] - this.TX[i] * d]; }
  lejos(x, z, salvo = -1, r = 0) { let m = 1e9; for (let i = 0; i < this.N; i += 2) { if (salvo >= 0) { const k = Math.abs(i - salvo); if (Math.min(k, this.N - k) < r) continue; } const d = Math.hypot(this.X[i] - x, this.Z[i] - z) - this.W[i]; if (d < m) m = d; } return m; }
}
