// Robôs que jogam de Fernandinho com uma ideia só, para achar brechas na IA do Elemarzinho.
import { criarSorteio, vazio } from '../sim/sim.js';
export const VICIOS_F = ['soEnvio', 'soEnvioSalto', 'soTampada', 'soEmpurra', 'soBicuda', 'soTela', 'soAbas', 'soDefesa', 'soDefesaEmpurra', 'soFuga', 'soParado'];
export class RoboF {
  constructor(nome, semente = 1) { this.nome = nome; this.r = criarSorteio(semente ^ 0x77); this.zerar(); }
  zerar() { this.fotos = []; this.t = 0; }
  comando(l) {
    const c = vazio(), e = l.e, f = l.f; this.t++; this.fotos.push({ x: e.x, y: e.y, est: e.est, t: e.t }); if (this.fotos.length > 19) this.fotos.shift(); const v = this.v = this.fotos[0];
    this.d = Math.abs(v.x - f.x); this.fr = v.x > f.x ? 'dir' : 'esq'; this.tr = this.fr === 'dir' ? 'esq' : 'dir'; this.um = this.t % 2 === 0; if (f.carregando) { c[this.tr] = true; if (this.d < 2.5) c.cima = this.um; return c; } this[this.nome](c, l, f, v); return c;
  }
  soEnvio(c, l, f) { if (f.rec < f.recMax - 2 || this.d < 2) c.desenhar = this.um; else c[this.tr] = true; }
  soEnvioSalto(c, l, f) { if (this.d < 3.5) { c[this.tr] = true; c.cima = this.um; } else if (f.rec < f.recMax - 2) c.desenhar = this.um; else c[this.tr] = true; }
  soTampada(c) { if (this.d > 1.9) c[this.fr] = true; else c.riscar = this.um; }
  soEmpurra(c) { if (this.d > 2.4) c[this.fr] = true; else c.marcar = this.um; }
  soBicuda(c) { if (this.d > 2.1) c[this.fr] = true; else c.chutar = this.um; }
  soTela(c) { if (this.d > 3) c.tela = this.um; else c[this.tr] = true; }
  soAbas(c, l) { if (!l.abas && this.d > 2) { c.baixo = true; c.desenhar = this.um; } else if (this.d < 2) c.riscar = this.um; else if (l.abas) c.desenhar = this.um; }
  soDefesa(c, l, f, v) { if (this.d < 2 && (v.est === 'golpe' && v.t > 8 || this.t % 60 < 10)) c.riscar = this.um; else c.defender = true; }
  soDefesaEmpurra(c) { if (this.d < 2.3 && this.t % 70 < 14) c.marcar = this.um; else c.defender = true; }
  soFuga(c, l, f) { if (f.vida > l.e.vida) { c[this.tr] = true; if (this.d < 3) c.cima = this.um; } else if (this.d > 4) c.desenhar = this.um; else c.riscar = this.um; }
  soParado() {}
}
