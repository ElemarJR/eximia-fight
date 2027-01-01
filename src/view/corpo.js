// O corpo em movimento: passo com o pé cravado no chão, bacia que oscila, inércia do tronco, da cabeça e do cabelo, salto em três tempos e pouso com peso.
// Lê a luta e devolve só o que aparece na tela. A simulação não sabe que isto existe.
import { P } from './boneco.js';
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, PI2 = Math.PI * 2, lim = (x, m) => Math.max(-m, Math.min(m, x));
const mix = (a, b, k) => { const r = {}; for (const i in a) r[i] = a[i] + (b[i] - a[i]) * k; return r; };
// estados com os dois pés no chão, e os que arrastam os pés
const CHAO = new Set(['parado', 'andar', 'correrPrep', 'correr', 'correrPara', 'agachado', 'saltoPrep', 'pouso', 'golpe', 'defesa', 'bloqueado', 'defesaSai', 'faisca', 'atordoado', 'quebrada', 'tela', 'deslizar', 'recup', 'paredePrep']), ARRASTA = new Set(['deslizar', 'correrPara', 'recup']), ANDA = new Set(['andar', 'correr']), MOVE = new Set(['andar', 'correr', 'correrPrep', 'correrPara', 'deslizar', 'ar', 'queda', 'golpe']);
// passada. D: distância de um ciclo inteiro. d: fração do ciclo com o pé no chão. b: quanto o corpo sobe no meio do apoio (na corrida, desce)
// ar: caminho do pé no ar, de quando sai a quando volta: [tempo, para a frente em relação ao meio passo, altura, inclinação da sola]
const CALMO = { D: 1.3, d: 0.58, b: 0.017, bate: 20, sai: -44, ar: [[0, -1, 0, -44], [0.2, -0.86, 0.10, -58], [0.48, -0.02, 0.085, -24], [0.8, 0.96, 0.07, 14], [1, 1, 0, 20]] };
const AVANCA = { D: 2.0, d: 0.42, b: -0.022, bate: 14, sai: -48, ar: [[0, -1, 0, -48], [0.18, -1.02, 0.14, -66], [0.45, -0.12, 0.17, -40], [0.76, 0.98, 0.13, 6], [1, 1, 0, 14]] };
const CORRER = { D: 3.0, d: 0.27, b: -0.05, bate: 6, sai: -56, ar: [[0, -1, 0, -56], [0.18, -1.3, 0.17, -84], [0.42, -0.55, 0.24, -72], [0.66, 0.62, 0.25, -24], [0.86, 1.16, 0.12, 6], [1, 1, 0, 6]] };
const TRAS = { D: 1.7, d: 0.46, b: -0.012, bate: -30, sai: 6, ar: [[0, -1, 0, 6], [0.3, -0.7, 0.09, -8], [0.65, 0.5, 0.12, -26], [1, 1, 0, -30]] };
export const PASSO = { CALMO, AVANCA, CORRER, TRAS };
// curva suave pelos pontos, sem passar deles entre um e outro
const traco = (K, u, j) => { let i = 0; while (i < K.length - 2 && u > K[i + 1][0]) i++; const m = (n) => (n <= 0 || n >= K.length - 1 ? 0 : (K[n + 1][j] - K[n - 1][j]) / (K[n + 1][0] - K[n - 1][0])), A = K[i], B = K[i + 1], h = B[0] - A[0], t = (u - A[0]) / h, t2 = t * t, t3 = t2 * t, mi = i === 0 ? (B[j] - A[j]) / h : m(i), mf = i + 1 === K.length - 1 ? (B[j] - A[j]) / h : m(i + 1); return (2 * t3 - 3 * t2 + 1) * A[j] + (t3 - 2 * t2 + t) * h * mi + (-2 * t3 + 3 * t2) * B[j] + (t3 - t2) * h * mf; };
// perna que chuta em cada golpe
export const CHUTA = { chute: 'E', rasteira: 'D', bicuda: 'E' };
// quanto o quadril recua para armar e quanto avança no golpe
const AVANCO = { riscar1: [0.05, 0.12], riscar2: [0.04, 0.14], riscar3: [0.07, 0.11], marcar: [0.10, 0.18], chute: [0.06, 0.05], rasteira: [0.03, -0.04], bicuda: [0.08, 0.04], tampada: [0.08, 0.16], empurra: [0.09, 0.19], envio: [0.05, 0.08] };
class Mola { constructor(w, z) { this.w = w; this.z = z; this.x = 0; this.v = 0; } passo(dt, alvo = 0) { const n = Math.max(1, Math.ceil(dt / 0.008)), h = dt / n; for (let i = 0; i < n; i++) { this.v += (-(this.x - alvo) * this.w * this.w - 2 * this.z * this.w * this.v) * h; this.x += this.v * h; } return this.x; } zera() { this.x = this.v = 0; } }
export class Corpo {
  constructor(quem) { this.E = quem === 'e'; this.fase = 0; this.m = 0; this.r = 0; this.pw = 0; this.ex = {}; this.pe = { D: {}, E: {} }; this.tr = new Mola(11, 0.4); this.cab = new Mola(14, 0.34); this.qy = new Mola(17, 0.46); this.br = new Mola(12, 0.36); this.cx = new Mola(15, 0.24); this.cy = new Mola(17, 0.22); this.lap = new Mola(15, 0.3); this.pisadas = []; }
  zera() { for (const k of ['tr', 'cab', 'qy', 'br', 'cx', 'cy', 'lap']) this[k].zera(); this.pe.D.ok = this.pe.E.ok = false; this.pw = this.m = 0; this.ex = {}; this.va = this.vya = 0; this.ea = null; }
  // pancada: o tronco e a cabeça vão para trás e voltam, os joelhos cedem e o cabelo balança. f: de 0 a 1
  tranco(f) { this.tr.v -= 210 * f; this.cab.v -= 330 * f; this.qy.v -= 1.7 * f; this.br.v += 200 * f; this.cx.v -= 3.4 * f; this.cy.v += 2.2 * f; this.lap.v -= 170 * f; }
  // o: lutador. vivo: falso nos quadros de anime, na abertura e no menu, onde a pose vem pronta
  passo(o, dt, tempo, x, vivo) {
    this.vivo = vivo; this.o = o; this.dt = dt; this.tempo = tempo; this.pisadas.length = 0; if (!vivo) { this.zera(); this.xa = x; this.da = o.dir; return; }
    const est = o.est, k = (a) => 1 - Math.pow(1 - a, dt * 60), dx = this.xa === undefined || Math.abs(x - this.xa) > 1 ? 0 : (x - this.xa) * o.dir; this.xa = x;
    const v = MOVE.has(est) ? lim((o.vx || 0) * o.dir, 9) : 0, dv = v - (this.va || 0); this.va = v; const vy = est === 'ar' || est === 'queda' || est === 'golpeAr' ? o.vy || 0 : 0;
    // partida, freada e virada: o tronco fica para trás e volta
    if (dt > 0) { if (Math.abs(dv) > 0.2) { this.tr.v -= dv * (this.E ? 26 : 21); this.cab.v += dv * 15; this.cx.v -= dv * 0.16; this.lap.v += dv * 6; } if (this.da !== o.dir) { this.qy.v -= 0.9; this.cx.v *= -1; } }
    if (est !== this.ea) { if (est === 'ar' && this.ea === 'saltoPrep') { this.v0 = Math.max(1e-4, o.vy); this.cy.v -= 1.5; this.lap.v -= 60; } if ((est === 'pouso' || est === 'recup' || (this.ea === 'ar' && CHAO.has(est))) && this.noAr) { const f = Math.min(1, Math.abs(this.vq || 0) / Math.max(1e-4, this.v0 || 0.2)), c = this.corrida ? 1.25 : 1; this.qy.v -= 2.5 * f * c; this.br.v -= 260 * f; this.cab.v += 110 * f; this.cy.v -= 2.6 * f; this.lap.v += 150 * f; this.pisadas.push({ f: 1 }); } this.ea = est; }
    this.noAr = est === 'ar' || est === 'queda' || est === 'golpeAr' || est === 'mergulho'; if (this.noAr) { this.vq = o.vy; this.corrida = o.corridaSalto; } this.da = o.dir;
    // ciclo do passo: a fase anda com a distância, por isso o pé não escorrega
    const anda = ANDA.has(est), G = this.G = est === 'correr' ? CORRER : dx < 0 || (o.vx || 0) * o.dir < 0 ? TRAS : o.calmo || Math.abs(o.vx || 0) < 2 ? CALMO : AVANCA; if (anda && this.m < 0.02) this.fase = (this.pe.D.fr ?? 1) > (this.pe.E.fr ?? 0) ? 0.5 + G.d * 0.42 : G.d * 0.42; // começa pela perna de trás
    const f0 = this.fase; this.fase = (((this.fase + dx / G.D) % 1) + 1) % 1; this.m += ((anda ? 1 : 0) - this.m) * k(anda ? 0.24 : 0.2); this.r += ((est === 'correr' ? 1 : 0) - this.r) * k(0.25); if (!anda && this.m < 0.03) this.m = 0;
    if (anda && dx > 0) for (const s of [0, 0.5]) { const a = (f0 + s) % 1, b = (this.fase + s) % 1; if (b < a) this.pisadas.push({ f: est === 'correr' ? 0.55 : 0.2, s }); }
    this.chao = CHAO.has(est); this.pw = this.chao ? Math.min(1, this.pw + dt * (est === 'pouso' ? 40 : 18)) : 0;
    const X = this.ex = {}, m = this.m, r = this.r, c = Math.cos(PI2 * this.fase), e2 = Math.cos(2 * PI2 * (this.fase - G.d / 2)), ap = Math.cos(PI2 * (this.fase - G.d / 2)), w = (a, b) => m * (a + (b - a) * r);
    // molas
    this.tr.passo(dt); this.cab.passo(dt); this.qy.passo(dt); this.br.passo(dt); this.cx.passo(dt); this.cy.passo(dt, -vy * 0.55); this.lap.passo(dt);
    X.tr = lim(this.tr.x, 16) + w(0, 0) + m * e2 * (1.2 + r * 2.2); X.cab = lim(this.cab.x, 14) - m * e2 * (1.6 + r * 2.4); X.qy = lim(this.qy.x, 0.17) + G.b * m * e2; X.dt = dt;
    // bacia: gira com a perna que avança, cai para o lado do pé que está no ar e desloca para o pé de apoio
    const oc = Math.sin(tempo * 1.7 + (this.E ? 0 : 2)) * (this.chao ? 1 - m : 0); X.hy = w(10, 15) * c; X.px = oc * 0.016; X.rx = -w(3.6, 5.5) * ap - oc * 1.3; X.pz = w(0.026, 0.018) * ap + oc * 0.014; X.tx = w(3.4, 6) * ap + oc * 1.1; X.ty = -w(8, 22) * c; X.cx = -w(1.2, 1.6) * ap - oc * 0.6;
    if (this.E && o.calmo) { const q = Math.cos(PI2 * (this.fase - 0.035)), z = Math.cos(PI2 * (this.fase - 0.09)); X.bE = 21 * m * q; X.bD = -21 * m * q; X.aE = 13 * m * z; X.aD = -13 * m * z; X.ty = -9 * m * c; } else if (this.E) { X.bE = w(24, 46) * c + this.br.x * 0.9; X.aE = w(12, 14) * c; X.bD = -w(13, 42) * c + this.br.x; X.aD = -w(8, 14) * c; X.mk = -w(4, 8) * c + lim(this.br.x, 14) * 0.6; }
    else { X.ly = lim(this.lap.x * 0.0022, 0.05) * -1 + m * e2 * 0.012 + this.qy.x * 0.35; X.la = lim(this.lap.x * 0.35, 16) + m * e2 * 2.4; X.lt = lim(this.lap.x * -0.5, 14); }
  }
  // pose de deslocamento, por cima da pose da luta
  pose(T, l) {
    if (!this.vivo) return T; const o = this.o, E = this.E, est = o.est, d = Math.abs(o.vx || 0) < 0.5 ? 0 : Math.sign(o.vx * o.dir);
    if (est === 'andar') { if (o.calmo) return P({ qy: 0.705, tr: 3, cab: -2, bD: -2, aD: 27, oD: 7, bE: -2, aE: 28, oE: 8, mk: 20 }); const f = d >= 0; return { ...T, qy: (E ? 0.665 : 0.68) - (f ? 0 : 0.015), tr: T.tr + (f ? 7 : -7), cab: T.cab - (f ? 5 : -6) }; }
    if (o.calmo) return P({ qy: 0.715, tr: 2, cab: 4, bD: 2, aD: 20, bE: 0, aE: 20, pD: 6, cD: -6, pE: -6, cE: -6, mk: 20 });
    if (est === 'correr') return P({ qy: 0.69, tr: 25, cab: -17, bD: -14, aD: 76, oD: 18, bE: -14, aE: 80, oE: 16, mk: 42, ty: 3, pD: 20, cD: -40, pE: -20, cE: -40 });
    if (est === 'correrPara') return P({ qy: 0.56, tr: -17, cab: 13, bD: 62, aD: 40, oD: 36, bE: 70, aE: 34, oE: 48, pD: 46, cD: -22, pE: 2, cE: -52, mk: 70, ty: -12 });
    if (est === 'golpe') { const p = o.prepGolpe || 6, t = o.t, F = AVANCO[o.golpe]; if (F) return { ...T, px: t < p - 3 ? -F[0] * ss(0, p * 0.6, t) : t < p + 9 ? F[1] : F[1] * (1 - ss(p + 9, p + 26, t)) }; }
    if (est === 'saltoPrep') return { ...T, qy: 0.43, tr: 34, cab: -22, ...(E ? { bD: -58, aD: 34, bE: -64, aE: 30, oE: 20, oD: 16 } : { ly: 0.1, la: -8 }) };
    if (est === 'pouso') return { ...T, qy: 0.5, tr: 26, cab: -14, pD: 58, cD: -76, pE: -14, cE: -60, ...(E ? { bD: 40, aD: 40, oD: 34, bE: 26, aE: 44, oE: 44 } : { ly: 0.14, la: -4 }) };
    if ((est === 'ar' || est === 'queda') && !l.fimRound) {
      // sobe esticado, encolhe no alto, abre as pernas para achar o chão
      const u = (o.vy || 0) / (this.v0 || 0.2), L = E ? {} : { bD: 42, aD: 62, bE: 42, aE: 62, lx: 0.33, lt: 14 }; let a, b, c;
      if (o.corridaSalto) { a = P({ qy: 0.74, tr: 20, cab: -10, bD: 128, aD: 40, oD: 10, bE: -46, aE: 50, oE: 18, pD: 82, cD: -66, pE: -44, cE: -12, pf: -34, mk: 74, ty: -16 }); b = P({ qy: 0.72, tr: 36, cab: -24, bD: -30, aD: 48, oD: 32, bE: 104, aE: 26, oE: 24, pD: 92, cD: -44, pE: -30, cE: -104, pf: -20, mk: 60, ty: 14 }); c = P({ qy: 0.72, tr: 6, cab: 2, bD: 74, aD: 36, oD: 44, bE: 92, aE: 30, oE: 56, pD: 54, cD: -24, pE: -6, cE: -46, pf: 12, mk: 70 }); }
      else { a = P({ ...L, qy: 0.75, tr: 2 + 9 * d, cab: 4, ...(E ? { bD: 136, aD: 10, oD: 44, bE: 122, aE: 14, oE: 50 } : { ly: 0.42, la: 8 }), pD: 8 + 14 * d, cD: -12, pE: -20 + 6 * d, cE: -14, pf: -46, mk: 66 }); b = P({ ...L, qy: 0.72, tr: 24 + 8 * d, cab: -14 - 6 * d, ...(E ? { bD: 50, aD: 54, oD: 30, bE: -18, aE: 78, oE: 38 } : { ly: 0.17, la: -5 }), pD: 92 - 10 * d, cD: -108, pE: 48 - 26 * d, cE: -112, pf: -22, mk: 72, ty: 12 * d }); c = P({ ...L, qy: 0.72, tr: 12 - 8 * d, cab: 4, ...(E ? { bD: 92, aD: 34, oD: 46, bE: 84, aE: 36, oE: 58 } : { ly: 0.40, la: 14, lt: 24 }), pD: 36 + 10 * d, cD: -30, pE: 2 - 8 * d, cE: -30, pf: 10, mk: 74 }); }
      return mix(mix(b, a, ss(0.48, 0.95, u)), c, ss(-0.42, -0.92, u));
    }
    return T;
  }
  // onde cada pé deve estar. des: posição pedida pela pose, no mundo. bx, bz: centro do quadril no mundo. gy: para onde o corpo olha
  pes(des, bx, bz, gy) {
    const { dt, o } = this, est = o.est, R = {}, G = this.G || CALMO, co = Math.cos(gy), se = Math.sin(gy), rapido = est === 'golpe' || est === 'faisca' || est === 'defesa' || est === 'saltoPrep';
    for (const [s, z, f0] of [['D', 1, 0], ['E', -1, 0.5]]) {
      const f = this.pe[s], q = des[s], ou = this.pe[s === 'D' ? 'E' : 'D'];
      f.livre = est === 'golpe' && CHUTA[o.golpe] === s && o.t > 1 && o.t < o.prepGolpe + 13; if (f.livre) { f.X = q.X; f.Z = q.Z; f.h = Math.max(0, q.p.y - 0.09); f.p = 0; f.at = null; f.solto = true; }
      else if (!f.ok || !this.chao || ARRASTA.has(est)) { f.X = q.X; f.Z = q.Z; f.h = 0; f.p = est === 'correrPara' && s === 'D' ? 22 : 0; f.at = null; f.ok = this.chao; }
      else if (this.m > 0.02 && ANDA.has(est)) {
        const p = (this.fase + f0) % 1, L = G.D * G.d / 2, pista = est === 'correr' ? 0.055 : o.calmo ? 0.085 : 0.10; let sx, h = 0, pi = 0;
        if (p < G.d) { const u = p / G.d; sx = L * (1 - 2 * u); pi = G.bate * (1 - ss(0, 0.22, u)) + G.sai * ss(0.58, 1, u); }
        else { const u = (p - G.d) / (1 - G.d); sx = L * traco(G.ar, u, 1); h = Math.max(0, traco(G.ar, u, 2)); pi = traco(G.ar, u, 3); }
        const lx = 0.03 + sx, lz = z * pista, X = bx + lx * co + lz * se, Z = bz - lx * se + lz * co, a = 1 - Math.pow(1 - Math.min(1, 0.3 + 0.75 * this.m), dt * 60); f.X += (X - f.X) * a; f.Z += (Z - f.Z) * a; f.h += (h - f.h) * a; f.p += (pi - f.p) * a; f.at = null; f.solto = f.h > 0.012; f.fr = sx;
      } else {
        const dd = Math.hypot(q.X - f.X, q.Z - f.Z), limiar = (rapido ? 0.09 : 0.075) * (ou.at ? 2.6 : 1);
        if (dt === 0 || dd > 1.1) { f.X = q.X; f.Z = q.Z; f.h = 0; f.at = null; }
        else if (!f.at && (dd > limiar || f.solto)) f.at = { x: f.X, z: f.Z, h: f.h, p: f.p, t: 0, n: rapido ? 0.085 : est === 'pouso' ? 0.08 : 0.17, a: Math.min(0.13, 0.03 + dd * 0.16) };
        f.solto = false; const calmo = est === 'parado' || est === 'defesa' || est === 'bloqueado', tras = -Math.min(calmo ? (this.E ? 13 : 7) : 24, Math.max(0, (-(q.lx) - 0.07) * (calmo ? 45 : 95)));
        if (f.at) { const a = f.at; a.t = Math.min(1, a.t + dt / a.n); const u = ss(0, 1, a.t); f.X = a.x + (q.X - a.x) * u; f.Z = a.z + (q.Z - a.z) * u; f.h = a.h * (1 - u) + a.a * Math.sin(Math.PI * a.t); f.p = a.p * (1 - u) + tras * u - 20 * Math.sin(Math.PI * a.t); if (a.t >= 1) { f.at = null; if (dd > 0.2) this.pisadas.push({ f: 0.25 }); } }
        else { f.h *= Math.pow(0.5, dt * 60); f.p += (tras - f.p) * (dt === 0 ? 1 : 1 - Math.pow(0.7, dt * 60)); } f.fr = q.lx;
      }
      R[s] = f;
    }
    return R;
  }
}
