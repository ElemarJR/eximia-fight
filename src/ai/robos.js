// Robôs que jogam de Elemarzinho para medir equilíbrio. Enxergam com atraso e erram, como a IA.
import TAB from '../data/robos.json' with { type: 'json' };
import { DADOS as D, criarSorteio, vazio } from '../sim/sim.js';
export const PERFIS = {
  novato: { atraso: 32, erro: 0.4, faisca: 0.25, queda: 0.2, alto: 0.05, ritmo: 0.55, pune: 0.1 },
  equilibrado: { atraso: 20, erro: 0.14, faisca: 0.65, queda: 0.7, alto: 0.45, ritmo: 0.85, pune: 0.55 },
  forte: { atraso: 15, erro: 0.05, faisca: 0.92, queda: 0.95, alto: 0.8, ritmo: 1, pune: 0.95 },
  soLeve: { vicio: 1, atraso: 18 }, soMarcar: { vicio: 1, atraso: 18 }, soMergulho: { vicio: 1, atraso: 18 }, soDegrau: { vicio: 1, atraso: 18 }, soRampa: { vicio: 1, atraso: 18 }, soParede: { vicio: 1, atraso: 18 }, soDefesa: { vicio: 1, atraso: 18 }, soFuga: { vicio: 1, atraso: 18 }, soRolar: { vicio: 1, atraso: 18 },
  soChute: { vicio: 1, atraso: 18 }, soRasteira: { vicio: 1, atraso: 18 }, soVoadora: { vicio: 1, atraso: 18 }, soChuteLonge: { vicio: 1, atraso: 18 },
  soDoisRiscos: { vicio: 1, atraso: 18 }, soDoisRiscos3: { vicio: 1, atraso: 18, dedo: 3 }, soDoisRiscos6: { vicio: 1, atraso: 18, dedo: 6 }, soRiscarAr: { vicio: 1, atraso: 18 }, soMarcarLonge: { vicio: 1, atraso: 18 }, soMarcarParado: { vicio: 1, atraso: 18 }, soParedeEspera: { vicio: 1, atraso: 18 },
  soParedePerto: { vicio: 1, atraso: 18 }, soRampaPerto: { vicio: 1, atraso: 18 }, soDegrauPerto: { vicio: 1, atraso: 18 },
};
const SOLO = new Set(['parado', 'andar', 'agachado', 'correr', 'correrPrep']);
// Robô de tabela: pesos por situação. tools/treinar.mjs procura os pesos que mais vencem.
export const ACOES = {
  caido: ['colar', 'defender', 'leve', 'esperar', 'degraus', 'recuarUm', 'mergulhar'], perto: ['leve', 'leve1', 'forte', 'defender', 'rolarF', 'rolarT', 'mergulhar', 'recuarUm', 'pularTras', 'esperar'],
  aberto: ['leve', 'leve1', 'atacar', 'forte', 'mergulhar', 'esperar'], medio: ['atacar', 'forteCorre', 'mergulhar', 'defender', 'esperar', 'andar', 'degraus', 'recuarUm', 'rolarF'], longe: ['aproximar', 'andar', 'esperar', 'rampa', 'defender', 'parede', 'degraus'],
  abas: ['esperar', 'recuarUm', 'sobreAbas', 'defender', 'parede'], carrega: ['punir', 'punirAlto', 'mergulhar', 'forteCorre'],
  envio: ['parede', 'pular', 'rolar', 'defender', 'seguir'], tela: ['cancelar', 'parede', 'defender', 'seguir'], empurra: ['rolar', 'pularTras', 'leve', 'seguir'], tampada: ['defender', 'rolar', 'seguir'],
};
export class Robo {
  constructor(perfil, semente, tab) { this.nome = perfil; this.p = PERFIS[perfil]; this.tab = tab || TAB[perfil]; this.r = criarSorteio(semente ^ 0x1234567); this.zerar(); }
  zerar() { this.fotos = []; this.ato = null; this.t = 0; this.visto = {}; this.descanso = 0; }
  foto(l) { const f = l.f; return { x: f.x, y: f.y, est: f.est, t: f.t, golpe: f.golpe, id: f.idGolpe || 0, car: f.carregando, proj: l.projetil && { x: l.projetil.x, id: l.projetil.id }, abas: l.abas && l.abas.lista.length ? { a: Math.min(...l.abas.lista.map((j) => j.x)), b: Math.max(...l.abas.lista.map((j) => j.x)) } : null, tick: l.tick }; }
  comando(l) {
    const c = vazio(), e = l.e; this.c = c; this.l = l; this.t++;
    if (!l.congelado) { this.fotos.push(this.foto(l)); if (this.fotos.length > 60) this.fotos.shift(); } if (!this.fotos.length) return c;
    const v = this.v = this.fotos[Math.max(0, this.fotos.length - 1 - this.p.atraso)]; this.idade = l.tick - v.tick; this.d = Math.abs(v.x - e.x); this.s = v.x > e.x ? 1 : -1; this.fr = this.s > 0 ? 'dir' : 'esq'; this.tr = this.s > 0 ? 'esq' : 'dir'; this.um = this.t % 2 === 0;
    if (this.p.vicio) { this[this.nome](c, l, e, v); return c; }
    if (l.faisca) { const k = l.faisca; if (this.fk !== k) { this.fk = k; this.apertaEm = this.r() < this.p.faisca ? k.abre + 3 + Math.floor(this.r() * 15) : 999; } if (k.t === this.apertaEm) c.defender = true; return c; } if (l.congelado) { if (this.ato === 'defender') c.defender = true; if (this.ato === 'leve' || this.ato === 'leve1') c.riscar = this.um; return c; }
    if (e.est === 'lancado') { if (this.lk !== e.t && e.t === 1) this.rola = this.r() < this.p.queda; if (this.rola && e.t > e.dur - 8) { c.defender = true; c[e.dir > 0 ? 'esq' : 'dir'] = true; } return c; }
    if (this.tab) { if (e.est === 'bloqueado') this.bl = 1; else if (this.bl) { this.bl = 0; if (this.d < 2.1 && this.r() < this.tab.contra[0]) this.entrar('leve', { ate: 0 }); } this.reagirTab(v, e, l); if (!this.ato) this.escolherTab(l, e, v); return this.fazer(c, l, e, v) || c; }
    if (e.est === 'bloqueado') this.bl = 1; else if (this.bl) { this.bl = 0; if (this.d < 2 && this.r() < this.p.pune) this.entrar('leve'); }
    this.reagir(v, e, l); return this.fazer(c, l, e, v) || c;
  }
  novo(id) { if (this.visto[id]) return false; this.visto[id] = 1; return this.r() >= this.p.erro; }
  entrar(a, extra) { this.ato = a; this.ini = this.t; this.k = 0; Object.assign(this, extra); }
  sortear(sit, ok) { const w = this.tab[sit], A = ACOES[sit]; let S = 0; for (let i = 0; i < A.length; i++) S += !ok || ok(A[i]) ? w[i] : 0; let r = this.r() * S; for (let i = 0; i < A.length; i++) { if (ok && !ok(A[i])) continue; r -= w[i]; if (r <= 0) return A[i]; } return A[0]; }
  usar(a, l, e, arr) {
    const T = l.tick; if (a === 'seguir') return; if (a === 'parede' && (e.rec < 3 || this.temParede(l))) a = 'defender'; if (a === 'degraus' && e.rec < 2) a = 'esperar'; if (a.startsWith('rolar') && e.rec < 2) a = 'defender'; if (a === 'rampa' && e.rec < 3) a = 'aproximar';
    if (a === 'rolarF' || a === 'rolarT') return this.entrar('rolar', { em: T, lado: a === 'rolarF' ? this.fr : this.tr }); if (a === 'colar') return this.entrar('aproximar', { ate: T + 30, perto: 2.4 }); if (a === 'degraus') return this.entrar('punirAlto', { fase: this.d < 2.6 ? 9 : 1, livre: 1 });
    if (arr !== undefined) { const c = T + arr; if (a === 'pular') return this.entrar(a, { em: c - 21 + Math.floor(this.r() * 5) }); if (a === 'rolar') return this.entrar(a, { em: c - 11 + Math.floor(this.r() * 5), lado: this.fr }); if (a === 'defender') return this.entrar(a, { ate: c + 6 }); }
    return this.entrar(a, { ate: T + ({ defender: 18, esperar: 10, andar: 20, recuarUm: 16, aproximar: 26 }[a] || 20), em: T, lado: this.tr, fase: 0, livre: 0 });
  }
  reagirTab(v, e, l) {
    if (['punir', 'punirAlto'].includes(this.ato) && this.t - this.ini < 160) return; if (!v.car && this.vcar) this.nc = (this.nc || 0) + 1; this.vcar = v.car > 0;
    if (v.car > 20 && !this.visto['c' + (this.nc || 0) + 'x']) { this.visto['c' + (this.nc || 0) + 'x'] = 1; const resta = v.car - this.idade, alto = e.rec >= 3 && 28 + 36 + Math.max(0, this.d - 4.5) / 7 * 60 < resta - 4; if (this.r() >= this.p.erro) return this.usar(this.sortear('carrega', (a) => a !== 'punirAlto' || alto), l, e); }
    const chega = v.est === 'golpe' && v.golpe === 'envio' && v.t < 24 ? 24 - v.t + 2 * this.d - this.idade : 0;
    if (chega && this.novo('e' + v.id)) return this.usar(this.sortear('envio'), l, e, chega);
    if (v.est === 'tela' && v.t < 70 && this.novo('t' + (l.tick - this.idade - v.t))) { const falta = 70 - v.t - this.idade; if (e.y > 1) return this.entrar('descer', { em: l.tick + falta - 24 }); const a = this.sortear('tela', (x) => x !== 'cancelar' || Math.max(0, this.d - 1.7) / 7 * 60 + 24 < falta); return this.usar(a, l, e, a === 'defender' ? falta + 44 : undefined); }
    if (v.est === 'golpe' && v.golpe === 'empurra' && this.d < 3.2 && this.novo('p' + v.id)) return this.usar(this.sortear('empurra'), l, e); if (v.est === 'golpe' && v.golpe === 'tampada' && this.d < 2.3 && this.novo('g' + v.id)) return this.usar(this.sortear('tampada'), l, e);
  }
  escolherTab(l, e, v) {
    if (this.r() > this.p.ritmo) return this.entrar('esperar', { ate: l.tick + 14 + Math.floor(this.r() * 26) });
    const aberto = (v.est === 'golpe' && ((v.golpe === 'empurra' && v.t > 14) || (v.golpe === 'tampada' && v.t > 6) || v.golpe === 'envio')) || v.est === 'abas' || v.est === 'saltoPrep' || v.est === 'ar';
    const s = v.est === 'lancado' || v.est === 'caido' ? 'caido' : v.abas ? 'abas' : aberto && this.d < 4 ? 'aberto' : this.d < 1.9 ? 'perto' : this.d < 4.2 ? 'medio' : 'longe'; this.usar(this.sortear(s), l, e);
  }
  reagir(v, e, l) {
    if (['punir', 'punirAlto'].includes(this.ato) && this.t - this.ini < 200) return;
    if (v.car > 20 && !this.visto['c' + (this.nc || 0) + 'x']) { this.visto['c' + (this.nc || 0) + 'x'] = 1; const resta = v.car - this.idade, alto = e.rec >= 3 && 28 + 36 + Math.max(0, this.d - 4.5) / 7 * 60 < resta - 4 && this.r() < this.p.alto; if (this.r() >= this.p.erro * 0.6) return this.entrar(alto ? 'punirAlto' : 'punir', { fase: 0 }); } if (!v.car && this.vcar) this.nc = (this.nc || 0) + 1; this.vcar = v.car > 0;
    const chega = v.est === 'golpe' && v.golpe === 'envio' && v.t < 24 ? 24 - v.t + 2 * this.d - this.idade : v.proj && Math.sign(e.x - v.proj.x) !== this.s ? Math.abs(v.proj.x - e.x) * 2 - this.idade : null;
    if (v.est === 'golpe' && v.golpe === 'envio' && this.novo('e' + v.id)) { const a = l.tick + chega, q = this.r(); if (this.temParede(l)) return; if (this.d > 7 && e.rec >= 5 && q < 0.3) return this.entrar('parede'); if (q < 0.62) return this.entrar('pular', { em: a - 21 + Math.floor(this.r() * 5) }); if (q < 0.86) return this.entrar('rolar', { em: a - 11 + Math.floor(this.r() * 5), lado: this.fr }); return this.entrar('defender', { ate: a + 6 }); }
    if (v.est === 'tela' && v.t < 70 && this.novo('t' + (l.tick - this.idade - v.t))) { const falta = 70 - v.t - this.idade; if (Math.max(0, this.d - 1.7) / 7 * 60 + 24 < falta) return this.entrar('cancelar'); if (e.y > 1) return this.entrar('descer', { em: l.tick + falta - 24 }); if (e.rec >= 3) return this.entrar('parede'); return this.entrar('defender', { ate: l.tick + falta + 50 }); }
    if (v.est === 'golpe' && v.golpe === 'empurra' && this.d < 3.2 && this.novo('p' + v.id)) return this.entrar(this.r() < 0.6 ? 'rolar' : 'pularTras', { em: l.tick + 1, lado: this.tr });
    if (v.est === 'golpe' && v.golpe === 'tampada' && this.d < 1.9 && this.novo('g' + v.id)) return this.entrar('defender', { ate: l.tick + 14 });
  }
  temParede(l) { return l.parede && (l.parede.x - l.e.x) * this.s > 0 && Math.abs(l.parede.x - l.e.x) < this.d; }
  chao(e) { return SOLO.has(e.est); }
  escolher(l, e, v) {
    if (this.descanso-- > 0) return this.entrar('esperar', { ate: l.tick + 5 }); const q = this.r(); if (this.r() > this.p.ritmo) { return this.entrar('esperar', { ate: l.tick + 14 + Math.floor(this.r() * 30) }); }
    if (v.abas) return this.entrar(this.d > 6 && q < 0.5 ? 'sobreAbas' : 'esperar', { ate: l.tick + 16 });
    const caiu = v.est === 'lancado' || v.est === 'caido', aberto = (v.est === 'golpe' && ((v.golpe === 'empurra' && v.t > 20) || (v.golpe === 'tampada' && v.t > 8) || v.golpe === 'envio')) || v.est === 'abas';
    if (this.r() < this.p.pune) { if (caiu) return this.d > 2.7 ? this.entrar('aproximar', { ate: l.tick + 30, perto: 2.6 }) : this.entrar('defender', { ate: l.tick + 26 }); if (aberto && this.d < 4) return this.entrar(this.d < 1.7 ? 'leve' : 'atacar'); }
    if (this.d < 1.75) return this.entrar(q < 0.55 ? 'leve' : q < 0.7 ? 'forte' : q < 0.88 ? 'defender' : 'rolar', { ate: l.tick + 16, em: l.tick, lado: this.tr });
    if (this.d < 4) return this.entrar(q < 0.3 + 0.3 * this.p.pune ? 'atacar' : q < 0.68 ? 'mergulhar' : q < 0.8 ? 'defender' : 'esperar', { ate: l.tick + 18 });
    return this.entrar(q < 0.5 + 0.2 * this.p.pune ? 'aproximar' : q < 0.74 && e.rec >= 6 ? 'rampa' : q < 0.84 ? 'andar' : 'esperar', { ate: l.tick + 22 });
  }
  fazer(c, l, e, v) {
    if (!this.ato) this.escolher(l, e, v); const { fr, tr, um, d } = this, fim = () => { this.ato = null; }; this.k++; if (this.k > 170) return fim();
    switch (this.ato) {
      case 'esperar': if (l.tick >= this.ate) fim(); return;
      case 'andar': c[fr] = true; if (l.tick >= this.ate) fim(); return;
      case 'atacar': if (d > 1.65) { c[fr] = true; c.correr = true; } else return this.entrar('leve'); if (this.k > 40) fim(); return;
      case 'aproximar': if (d < (this.perto || 1.7) || l.tick >= this.ate + 40) { this.perto = 0; return fim(); } c[fr] = true; c.correr = true; return;
      case 'leve': c.riscar = um; if (this.k > 26 && e.est !== 'golpe') fim(); return;
      case 'leve1': if (this.k === 1) this.conf = null; for (const q of l.eventos) if ((q.tipo === 'acerto' || q.tipo === 'defende') && q.quem === 'f') this.conf = q.tipo; if (this.conf === 'defende') return this.entrar('defender', { ate: l.tick + 20 }); if (this.k > 3 && !this.conf) { if (e.est !== 'golpe') fim(); return; } c.riscar = um; if (this.k > 30 && e.est !== 'golpe') fim(); return;
      case 'recuarUm': c[tr] = true; if (l.tick >= this.ate) fim(); return; case 'forteCorre': if (d > 1.9) { c[fr] = true; c.correr = true; } else c.marcar = um; if (this.k > 44 || (e.est === 'golpe' && e.t > 24)) fim(); return;
      case 'forte': c.marcar = this.k < 3; if (this.k > 3 && e.est !== 'golpe') fim(); return;
      case 'mergulhar': if (this.k < 6) { c[fr] = true; c.cima = um; } else if (e.est === 'ar' && e.t > 13) c.marcar = um; else if (this.k > 12 && this.chao(e)) fim(); return;
      case 'defender': c.defender = true; if (l.tick >= this.ate) fim(); return;
      case 'rolar': if (l.tick >= this.em) { c.defender = true; c[this.lado] = true; if (e.est === 'rolar' || l.tick > this.em + 8) fim(); } return;
      case 'pular': if (l.tick >= this.em) { c.cima = um; c[fr] = d > 3; if (e.est === 'ar' || l.tick > this.em + 10) fim(); } return; case 'pularTras': c.cima = um; c[tr] = true; if (e.est === 'ar' || this.k > 10) fim(); return;
      case 'parede': c.desenhar = um; if (e.est === 'paredePrep' || this.k > 12) { this.ate = l.tick + 34; this.ato = 'esperar'; } return;
      case 'cancelar': if (d > 1.9) { c[fr] = true; c.correr = true; } else c.marcar = um; if (e.est === 'golpe' && e.t > 24 || (v.est !== 'tela' && this.k > 25)) fim(); return;
      case 'descer': if (l.tick >= this.em) c.baixo = true; if (e.y <= 0.01) fim(); return;
      case 'rampa': if (this.k < 4) { c[fr] = true; c.desenhar = um; } else if (e.est === 'ar') { if (e.t > 14 && d < 4.4) c.marcar = um; if (e.t > 30) c.marcar = um; } else if (e.y > 1.9 || (e.est === 'subir' && e.y > 1.4 && d < 4)) { c.cima = um; c[fr] = true; } else if (this.k > 16 && this.chao(e)) fim(); return;
      case 'sobreAbas': { const b = v.abas; if (!b) return fim(); const bd = Math.min(Math.abs(b.a - e.x), Math.abs(b.b - e.x)); c[fr] = true; c.correr = true; if (e.est === 'correr' && bd < 2.3) c.cima = um; if (e.est === 'ar' && e.t > 22) c.marcar = um && d < 3; if (this.k > 20 && this.chao(e) && e.est !== 'correr') fim(); return; }
      case 'punir': if (!v.car && this.k > this.p.atraso + 30) return fim(); if (d > 1.75) { c[fr] = true; c.correr = true; } else c.riscar = um; if (this.l.f.est === 'lancado') fim(); return;
      case 'punirAlto': { if (this.fase === 0) { if (d > 4.9) { c[fr] = true; c.correr = true; } else this.fase = d < 2.6 ? 9 : 1; } if (this.fase === 9) { c[tr] = true; if (d > 2.8 || this.k > 40) this.fase = 1; } if (this.fase === 1) { c.baixo = true; c.desenhar = um; if (l.degraus?.blocos.length >= 2) this.fase = 2; else if (e.rec < 1 && e.est !== 'degrauPrep') return fim(); } if (this.fase === 2) { c.cima = um; if (d > 2.4) c[fr] = true; if (e.est === 'ar') this.fase = 3; } if (this.fase === 3) { if (e.est === 'ar' && e.t > 11) c.marcar = um; if (this.chao(e) || e.est === 'recup') fim(); } return; }
    }
  }
  // ---- vícios: uma ideia só, repetida ----
  soLeve(c) { if (this.d > 1.6) { c[this.fr] = true; c.correr = true; } else c.riscar = this.um; }
  soChute(c) { if (this.d > 1.75) { c[this.fr] = true; c.correr = true; } else c.chutar = this.um; }
  soRasteira(c) { if (this.d > 1.7) { c[this.fr] = true; c.correr = true; } else { c.baixo = true; c.chutar = this.um; } }
  soVoadora(c, l, e) { if (e.est === 'ar') { c.chutar = this.um && e.t > 20; return; } if (this.d > 4) this.corre(c); else { c.cima = this.um; if (this.d > 1) c[this.fr] = true; } }
  soChuteLonge(c, l, e, v) { if (v.car) return this.d > 1.7 ? this.corre(c) : void (c.riscar = this.um); if (this.d > 1.95) c[this.fr] = true; else if (this.d > 1.6) c.chutar = this.um; else c[this.tr] = true; }
  soMarcar(c) { if (this.d > 1.9) { c[this.fr] = true; c.correr = true; } else c.marcar = this.um; }
  soMergulho(c, l, e) { if (l.faisca) return this.apara(c, l); if (this.d > 3.8) { c[this.fr] = true; c.correr = true; } else if (e.est === 'ar') c.marcar = this.um && e.t > 12; else { c.cima = this.um; if (this.d > 1.4) c[this.fr] = true; } }
  soDegrau(c, l, e) { if (l.faisca) return this.apara(c, l); const n = l.degraus?.blocos.length || 0; if (e.est === 'ar') c.marcar = this.um && e.t > 11; else if (e.y > 1.1) { c.cima = this.um; if (this.d > 1.6) c[this.fr] = true; } else if (this.d > 5) { c[this.fr] = true; c.correr = true; } else if (e.rec > 1 || n) { c.baixo = true; c.desenhar = this.um; } else c.defender = true; }
  soRampa(c, l, e) { if (l.faisca) return this.apara(c, l); if (e.est === 'ar') c.marcar = this.um && e.t > 13; else if (e.y > 1.2) { c.cima = this.um; if (this.d > 1.5) c[this.fr] = true; } else if (e.rec >= 3) { c[this.fr] = true; c.desenhar = this.um; } else c.defender = true; }
  soParede(c, l, e) { if (!l.parede && e.rec >= 3) c.desenhar = this.um; else if (this.d < 1.7) c.riscar = this.um; else if (this.v.car) { c[this.fr] = true; c.correr = true; } }
  // só desenha em cima dele, de perto
  soParedePerto(c) { if (this.d > 1.4) this.corre(c); else c.desenhar = this.um; }
  soRampaPerto(c, l, e) { if (e.est === 'subir') return; if (e.y > 0.1) { c.baixo = true; return; } if (this.d > 3) return this.corre(c); c[this.fr] = true; c.desenhar = this.um; }
  soDegrauPerto(c, l, e) { if (e.y > 0.1) { c[this.tr] = true; return; } if (this.d > 1.5) return this.corre(c); c.baixo = true; c.desenhar = this.um; }
  soDefesa(c, l, e) { if (this.d < 1.7 && (this.v.car || this.t % 50 < 12)) c.riscar = this.um; else if (this.v.car) { c[this.fr] = true; c.correr = true; } else c.defender = true; }
  soFuga(c, l, e) { if (l.e.vida <= l.f.vida) { if (this.d > 1.6) { c[this.fr] = true; c.correr = true; } else c.riscar = this.um; } else { if (this.v.proj || (this.v.golpe === 'envio' && this.v.est === 'golpe')) c.cima = this.um; c[this.tr] = true; } }
  soRolar(c, l, e) { if (this.d > 1.7) { if (this.v.proj || this.v.golpe === 'envio') { c.defender = true; c[this.fr] = this.um; } else { c[this.fr] = true; } } else if (this.t % 40 < 24) c.riscar = this.um; else { c.defender = true; c[this.fr] = this.um; } }
  // vícios achados pelo crítico do Gate 2
  corre(c) { c[this.fr] = true; c.correr = true; }
  soDoisRiscos(c, l, e) { if (this.d > 1.6) return this.corre(c); if (e.est === 'golpe') { this.pausa = this.p.dedo ? Math.floor(this.r() * (this.p.dedo + 1)) : 0; if (e.golpe === 'riscar1') c.riscar = this.um; return; } if (this.pausa > 0) { this.pausa--; return; } c.riscar = this.p.dedo ? true : this.um; }
  soDoisRiscos3(c, l, e) { return this.soDoisRiscos(c, l, e); }
  soDoisRiscos6(c, l, e) { return this.soDoisRiscos(c, l, e); }
  soRiscarAr(c, l, e, v) { if (e.est === 'ar') { c.riscar = this.um && e.t > 22; return; } if (e.est === 'golpe' || (this.d < 1.4 && v.est === 'atordoado')) { c.riscar = this.um; return; } if (this.d > 4) this.corre(c); else { c.cima = this.um; if (this.d > 1) c[this.fr] = true; } }
  soMarcarLonge(c, l, e, v) { if (v.car) return this.d > 1.9 ? this.corre(c) : void (c.marcar = this.um); if (this.d > 2.5) c[this.fr] = true; else if (this.d > 1.75) c.marcar = this.um; else c[this.tr] = true; }
  soMarcarParado(c) { c.marcar = this.d < 3 && this.um; if (this.d > 3) c[this.fr] = true; }
  soParedeEspera(c, l, e, v) { if (v.car > 20) return this.d > 1.6 ? this.corre(c) : void (c.riscar = this.um); if (!l.parede && e.rec >= 3) c.desenhar = this.um; else if (this.d < 1.8) c.riscar = this.um; else if (v.est === 'golpe' && v.golpe === 'envio') c.cima = this.um; else if (v.est === 'tela' && !l.parede) c.defender = true; }
  apara(c, l) { if (this.fk !== l.faisca) { this.fk = l.faisca; this.apv = this.r() < 0.5; } if (this.apv && l.faisca.t === l.faisca.abre + 8) c.defender = true; }
}
