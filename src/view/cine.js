// Diretor de câmera dos golpes especiais. Segura ou desacelera o relógio da luta por um instante, gira a câmera em volta dos dois e chama os quadros desenhados.
// Só mexe na imagem: a luta continua a mesma, passo por passo, com os mesmos comandos.
import * as T from 'three';
const sv = (k) => { k = k < 0 ? 0 : k > 1 ? 1 : k; return k * k * (3 - 2 * k); }, sai = (k) => { k = k < 0 ? 0 : k > 1 ? 1 : k; return 1 - (1 - k) ** 3; }, mi = (a, b, k) => a + (b - a) * k, fx = (t, a, b) => (t - a) / (b - a);
export class Cine {
  constructor() { this.at = null; this.fila = null; this.vistos = {}; this.ult = {}; this.ligado = true; this.som = null; this.q = new T.Vector3(); this.v = new T.Vector3(); }
  round() { this.at = null; this.fila = null; this.vistos = {}; }
  parar() { this.at = null; this.fila = null; }
  // o relógio da luta anda a esta velocidade: 0 parado, 1 normal
  get ritmo() { const a = this.at; return a ? a.ritmo(a.t) : 1; }
  get placa() { const a = this.at, p = a?.placa; return p && a.t >= p.de && a.t < p.ate ? { qual: p.qual, modo: p.modo || 0, k: a.t - p.de, sai: p.ate - a.t, dir: a.dir } : null; }
  comecar(a) { a.t = 0; this.at = a; if (a.placa && this.som) this.som({ tipo: a.placa.modo ? 'corte' : 'quadro' }); }
  passo(dt, ativo) { if (!ativo) { this.at = null; return; } const a = this.at; if (!a) return; a.t += dt; if (a.t >= a.d) { this.at = null; if (this.fila) { const f = this.fila; this.fila = null; this.comecar(f); } } }
  nova(n) { const p = !this.vistos[n]; this.vistos[n] = true; return p; }
  evento(k, l, tem) {
    if (!this.ligado) return; const e = l.e, f = l.f, de = e.dir, df = f.dir, S = (n, v) => (tem(n) ? v : undefined);
    switch (k.tipo) {
      case 'telaCarga': { const p = this.nova('carga'), d = p ? 1.05 : 0.62; this.comecar({ dir: de, d: d + 0.3, ritmo: (t) => (t < d ? 0 : 1), alvo: 'f', placa: S('close-f', { qual: 'close-f', modo: 1, de: 0.10, ate: d - 0.06 }), cam: (t) => ({ w: sai(t / 0.16) * (1 - sv(fx(t, d, d + 0.3))), yaw: mi(df * 1.25, df * 0.42, sai(t / d)), pitch: -0.02, dist: mi(2.9, 2.5, t / d), y: 1.28, dx: df * 0.12, fov: 38, rol: -df * 0.05 }) }); break; }
      case 'carregando': { if (this.at || l.fimRound) break; const p = this.nova('trava'); if (!p && Math.abs(e.x - f.x) < 3) break; const d = p ? 1.15 : 0.55; this.comecar({ dir: de, d: d + 0.35, ritmo: (t) => mi(p ? 0.05 : 0.2, 1, sv(fx(t, d * 0.75, d + 0.3))), alvo: 'f', foco: (t) => sv(fx(t, d * 0.5, d * 0.72)), cam: (t) => ({ w: sai(t / 0.12) * (1 - sv(fx(t, d, d + 0.35))), yaw: mi(-df * 0.80, -df * 0.92, t / d), pitch: 0.13, dist: mi(1.80, 1.62, t / d), y: 1.04, dx: df * 1.06, fov: 46, rol: 0 }) }); break; }
      case 'telaDispara': this.comecar({ dir: de, d: 1.0, foco: (t) => sv(fx(t, 0.02, 0.2)), leve: 0.007, ritmo: (t) => mi(0.10, 1, sv(fx(t, 0.34, 0.72))), alvo: 'f', cam: (t) => ({ w: sai(t / 0.12) * (1 - sv(fx(t, 0.55, 1.0))), yaw: mi(-df * 0.55, -df * 1.22, sai(t / 0.5)), pitch: mi(0.02, 0.16, sai(t / 0.5)), dist: mi(2.3, 3.5, sai(t / 0.6)), y: 1.25, dx: df * 1.3, fov: 50, rol: df * 0.07 }) }); break;
      case 'mergulhoPrep': { const p = this.nova('mergulho'), d = p ? 0.92 : 0.46; this.comecar({ dir: de, d: d + 0.22, ritmo: (t) => (t < d ? 0 : 1), alvo: 'e', placa: S('close-e', { qual: 'close-e', modo: 1, de: 0.10, ate: d - 0.05 }), cam: (t) => ({ w: sai(t / 0.14) * (1 - sv(fx(t, d, d + 0.22))), yaw: mi(-de * 0.9, de * 0.75, sai(t / d)), pitch: -0.24, dist: mi(3.1, 2.5, t / d), y: 1.0, dx: de * 0.1, fov: 42, rol: de * 0.09 }) }); break; }
      case 'acerto': {
        if (l.congelado > 14 || this.at?.nome === 'fim') break; const n = { pontoFinal: 'mergulho', tela: 'raio', empurra: 'empurrao' }[k.golpe]; if (!n || !tem(n)) break; const p = this.nova('q-' + n); if (!p && n !== 'raio') break; const d = p ? 0.62 : 0.40, s = k.quem === 'e' ? df : de;
        this.comecar({ dir: de, d: d + 0.75, ritmo: (t) => (t < d - 0.1 ? 0 : mi(0.22, 1, sv(fx(t, d + 0.25, d + 0.7)))), alvo: n === 'raio' ? 'e' : 'meio', placa: { qual: n, de: 0, ate: d }, cam: (t) => (n === 'raio' ? { w: t < d - 0.12 ? 1 : 1 - sv(fx(t, d + 0.2, d + 0.75)), yaw: mi(df * 1.32, df * 0.72, sai(fx(t, d - 0.15, d + 0.7))), pitch: 0.10, dist: 3.3, y: 1.0, dx: -df * 0.3, fov: 52, rol: df * 0.08 } : { w: t < d - 0.12 ? 1 : 1 - sv(fx(t, d + 0.2, d + 0.75)), yaw: mi(-s * 1.0, s * 0.35, sai(fx(t, d - 0.15, d + 0.7))), pitch: 0.05, dist: 4.1, y: 1.15, dx: 0, fov: 44, rol: s * 0.05 }) }); break; }
      case 'depoisDoQuadro': this.comecar({ dir: de, d: 0.8, ritmo: (t) => mi(0.25, 1, sv(fx(t, 0.25, 0.7))), alvo: 'meio', cam: (t) => ({ w: 1 - sv(fx(t, 0.3, 0.8)), yaw: mi(-de * 1.05, de * 0.45, sai(t / 0.75)), pitch: 0.03, dist: 3.9, y: 1.2, dx: 0, fov: 44, rol: de * 0.05 }) }); break;
      case 'paredeQuebra': this.comecar({ dir: de, d: 1.05, ritmo: (t) => mi(0.13, 1, sv(fx(t, 0.38, 0.85))), alvo: 'meio', cam: (t) => ({ w: sai(t / 0.10) * (1 - sv(fx(t, 0.55, 1.05))), yaw: mi(-k.dir * 0.2, k.dir * 0.95, sai(t / 0.8)), pitch: 0.03, dist: 5.0, y: 1.25, dx: k.dir * 0.4, fov: 48, rol: k.dir * 0.06 }) }); break;
      case 'fimRound': { if (k.motivo !== 'nocaute' || k.vencedor === 'empate') break; const g = k.vencedor === 'e', n = g ? 'nocaute' : { empurra: 'empurrao', tela: 'raio' }[k.golpe], P = n && tem(n) ? 1.05 : 0, s = g ? de : df, F = P + 1.9;
        this.comecar({ nome: 'fim', dir: de, d: F, ritmo: (t) => (t < P - 0.1 ? 0 : mi(0.16, 1, sv(fx(t, P + 0.9, F)))), alvo: 'meio', placa: P ? { qual: n, de: 0, ate: P } : null, cam: (t) => { const c = sv(fx(t, P - 0.12, F)); return { w: (P ? 1 : sai(t / 0.12)) * (1 - sv(fx(t, F - 0.55, F))), yaw: mi(-s * 1.18, s * 1.02, c), pitch: 0.06 + 0.12 * Math.sin(c * 3.14), dist: mi(3.5, 4.9, c), y: 1.15, dx: 0, fov: 44, rol: -s * 0.05 * (1 - c) }; } }); break; }
    }
  }
  // parte da câmera de luta e gira até a do diretor. As duas são descritas por ângulo e distância, então o caminho é um arco
  camera(c, pos, FOV) {
    const a = this.at, k = a?.cam(a.t); if (!k || k.w < 0.001) { if (c.fov !== FOV) { c.fov = FOV; c.updateProjectionMatrix(); } return 0; }
    const q = this.q, v = this.v; c.getWorldDirection(q); const D = c.position.z / Math.max(0.2, -q.z); q.multiplyScalar(D).add(c.position); v.subVectors(c.position, q); const d0 = v.length(), y0 = Math.atan2(v.x, v.z), p0 = Math.asin(v.y / d0);
    const w = k.w, ax = a.alvo === 'meio' ? (pos.e.x + pos.f.x) / 2 : pos[a.alvo].x, ay = a.alvo === 'meio' ? (pos.e.y + pos.f.y) / 2 : pos[a.alvo].y, ab = a.alvo === 'meio' ? Math.max(0, Math.abs(pos.e.x - pos.f.x) - 2.2) * mi(0.34, 0.66, Math.abs(Math.cos(k.yaw))) : 0;
    const tx = mi(q.x, ax + k.dx, w), ty = mi(q.y, ay + k.y, w), tz = mi(q.z, 0, w), yaw = mi(y0, k.yaw, w), pit = mi(p0, k.pitch, w), d = mi(d0, k.dist + ab, w), f = mi(FOV, k.fov, w);
    c.position.set(tx + Math.sin(yaw) * Math.cos(pit) * d, Math.max(0.24, ty + Math.sin(pit) * d), tz + Math.cos(yaw) * Math.cos(pit) * d); const m = c.position; m.x = Math.max(-7.6, Math.min(23.6, m.x)); m.z = Math.max(-5.4, m.z);
    c.up.set(0, 1, 0); c.lookAt(tx, ty, tz); c.rotateZ(k.rol * w); if (Math.abs(c.fov - f) > 0.01) { c.fov = f; c.updateProjectionMatrix(); } return w;
  }
}
