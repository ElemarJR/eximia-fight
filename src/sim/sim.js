// eximia FIGHT: simulação da luta. Sem navegador, sem relógio, sem sorteio fora da semente.
// Ordem do tick (COMBATE.md, seção 10): comandos, movimento, construções, contatos, dano e recursos, estados.
import D from '../data/combate.json' with { type: 'json' };
export { D as DADOS };

const S = 1 / 60, EPS = 1e-9;
const lim = (v, a, b) => (v < a ? a : v > b ? b : v);
const sinal = (v) => (v < 0 ? -1 : 1);
export const BOTOES = ['esq', 'dir', 'cima', 'baixo', 'riscar', 'marcar', 'desenhar', 'defender', 'correr', 'tela', 'chutar'];
export const vazio = () => ({ esq: false, dir: false, cima: false, baixo: false, riscar: false, marcar: false, desenhar: false, defender: false, correr: false, tela: false, chutar: false });

export function criarSorteio(semente) {
  let a = semente >>> 0;
  const f = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  f.estado = () => a; return f;
}

const LIVRES = new Set(['parado', 'andar', 'agachado', 'correr']);
const NO_AR = new Set(['ar', 'golpeAr', 'mergulhoPrep', 'mergulho', 'queda']);

function lutador(id, x, dir) {
  return {
    id, x, y: 0, vx: 0, vy: 0, dir, vida: D.vida, est: 'parado', t: 0, golpe: null, acertou: false, seq: 0,
    rec: id === 'e' ? D.tinta.inicial : 0, recMax: id === 'e' ? D.tinta.max : D.processamento.max, regen: 0, semGasto: 999,
    carregando: 0, carregandoTotal: 0, trincas: 0, intocavel: 0, protegido: 0, combo: 0, danoSeq: 0,
    prev: vazio(), borda: vazio(), c: vazio(), mem: { esq: -99, dir: -99, cima: -99, baixo: -99, riscar: -99, marcar: -99, desenhar: -99, defender: -99, correr: -99, tela: -99, chutar: -99 }, memX: {}, memB: {}, toque: { dir: 0, tick: -99 }, corridaSalto: false, apice: 0, chao: null,
    mira: null, estaSob: 0, livreEm: 0, ult: 0, dur: 0, dx: 0, historiaY: [], historiaInv: [],
  };
}

export class Luta {
  constructor(semente = 1, opcoes = {}) {
    this.semente = semente; this.sorteio = criarSorteio(semente); this.op = opcoes;
    this.partida = { e: 0, f: 0, round: 1, fim: null };
    this.rachaduras = []; this.estat = { travamentos: 0, trincas: 0, faiscas: 0 };
    this.novoRound();
  }
  novoRound() {
    const c = D.arena.largura / 2, d = D.arena.distanciaInicial / 2;
    this.e = lutador('e', c - d, 1); this.f = lutador('f', c + d, -1);
    this.tick = 0; this.relogio = D.round.ticks; this.congelado = 0; this.eventos = [];
    this.parede = null; this.rampa = null; this.degraus = null; this.abas = null; this.projetil = null; this.raio = null;
    this.faisca = null; this.vistos = {}; this.fimRound = null; this.id = 1;
  }
  outro(l) { return l === this.e ? this.f : this.e; }
  ev(tipo, extra) { this.eventos.push({ tipo, tick: this.tick, ...extra }); }
  altura(l) { return l.est === 'agachado' || l.est === 'descer' || l.est === 'rolar' ? D.corpo.alturaAgachado : l.est === 'caido' || l.est === 'lancado' ? D.corpo.alturaCaido + (l.est === 'lancado' ? 0.6 : 0) : D.corpo.altura; }
  corpo(l) { const m = D.corpo.largura / 2; return { x0: l.x - m, x1: l.x + m, y0: l.y, y1: l.y + this.altura(l) }; }
  noAr(l) { return NO_AR.has(l.est) || l.est === 'lancado'; }
  ehIntocavel(l) { return l.intocavel > 0 || l.est === 'lancado' || l.est === 'caido' || (l.est === 'rolar' && (l.rolarTudo || (l.t >= D.rolamento.invIni && l.t <= D.rolamento.invFim))); }
  livre(l) { return LIVRES.has(l.est); }
  mudar(l, est, extra) { l.est = est; l.t = 0; if (extra) Object.assign(l, extra); }

  // ---------- comandos ----------
  lerComandos(l, c) {
    const p = l.prev, B = l.borda; l.c = c;
    for (let i = 0; i < BOTOES.length; i++) { const b = BOTOES[i], n = !!c[b]; B[b] = n && !p[b]; p[b] = n; if (B[b]) { l.mem[b] = this.relogioReal; l.memX[b] = (c.dir ? 1 : 0) - (c.esq ? 1 : 0); l.memB[b] = !!c.baixo; } }
    for (const [b, s] of [['esq', -1], ['dir', 1]]) if (l.borda[b]) {
      if (l.toque.dir === s && this.relogioReal - l.toque.tick <= D.comandos.duploToque) l.duplo = { dir: s, tick: this.relogioReal };
      l.toque = { dir: s, tick: this.relogioReal };
    }
  }
  pediu(l, b) { const t = l.mem[b]; return this.relogioReal - t <= D.comandos.memoria; }
  gastarPedido(l, b) { l.mem[b] = -99; }
  eixo(l) { return (l.c.dir ? 1 : 0) - (l.c.esq ? 1 : 0); }

  passo(cE = vazio(), cF = vazio()) {
    this.eventos = []; this.relogioReal = (this.relogioReal || 0) + 1;
    this.lerComandos(this.e, cE); this.lerComandos(this.f, cF);
    if (this.fimRound) { this.fimRound.t++; this.posFim(); return this.eventos; }
    if (this.faisca) this.janelaFaisca();
    if (this.congelado > 0) { this.congelado--; if (this.congelado === 0 && this.faisca && !this.faisca.seguiu) this.faiscaSegue(); return this.eventos; }
    this.tick++; this.relogio--;
    for (const l of [this.e, this.f]) { l.t++; this.decidir(l); }
    for (const l of [this.e, this.f]) this.mover(l);
    this.separar();
    this.construcoes();
    this.contatos();
    this.recursos();
    this.guardarHistoria();
    this.julgar();
    return this.eventos;
  }

  // ---------- decisões ----------
  virar(l) { const o = this.outro(l); if (Math.abs(o.x - l.x) > 0.05) l.dir = sinal(o.x - l.x); }
  decidir(l) {
    const est = l.est, e = l.id === 'e';
    switch (est) {
      case 'parado': case 'andar': case 'agachado': case 'correr': return this.agirNoChao(l);
      case 'correrPrep': if (l.t >= D.movimento.arrancada.prep) this.mudar(l, 'correr'); else if (e && this.tentarAcao(l)) return; return;
      case 'correrPara': if (l.t >= D.movimento.arrancada.parada) { this.mudar(l, 'parado'); return this.agirNoChao(l); } if (e && this.tentarAcao(l, true)) return; return;
      case 'saltoPrep': { const s = l.corridaSalto ? D.movimento.saltoArrancada : D.movimento.salto; if (l.t >= s.prep) this.decolar(l, s); return; }
      case 'pouso': case 'recup': if (l.t >= l.dur) { this.mudar(l, 'parado'); this.virar(l); this.agirNoChao(l); } else if (est === 'pouso' && l.emenda && this.tentarAcao(l)) return; return;
      case 'atordoado': case 'bloqueado': if (l.t >= l.dur) { if (est === 'atordoado') l.soltoEm = this.tick; if (est === 'bloqueado') l.contraAte = this.tick + D.defesa.contra; if (est === 'bloqueado' && l.c.defender && !l.carregando) { this.mudar(l, 'defesa'); l.t = D.defesa.prep; } else { this.mudar(l, 'parado', { }); this.virar(l); this.agirNoChao(l); } } return;
      case 'deslizar': if (l.t >= D.parede.deslizaTicks) { this.mudar(l, 'parado'); this.virar(l); this.agirNoChao(l); } else if (l.t >= D.parede.deslizaLivre) this.agirNoChao(l, true); return;
      case 'quebrada': if (l.t >= D.tinta.quebraGuarda) { l.soltoEm = this.tick; this.mudar(l, 'parado'); this.virar(l); this.agirNoChao(l); } return;
      case 'defesa': {
        this.virar(l);
        if (e) { const x = this.eixo(l); if (x && (l.borda.esq || l.borda.dir) && l.rec >= D.rolamento.custo) return this.rolar(l, x); }
        if (this.tick <= (l.contraAte ?? -1) && (!l.c.defender || this.pediu(l, 'riscar') || this.pediu(l, 'marcar'))) { this.virar(l); if (this.tentarAcao(l, true)) return; if (!l.c.defender) { this.mudar(l, 'parado'); return this.agirNoChao(l); } }
        if (!l.c.defender || l.carregando) return this.mudar(l, 'defesaSai'); return;
      }
      case 'defesaSai': if (l.t >= D.defesa.recup) { this.mudar(l, 'parado'); this.virar(l); this.agirNoChao(l); } return;
      case 'rolar': if (l.t >= D.rolamento.total) { l.rolarTudo = false; this.mudar(l, 'parado'); this.virar(l); this.agirNoChao(l); } return;
      case 'golpe': return this.avancarGolpe(l);
      case 'ar': return this.agirNoAr(l);
      case 'golpeAr': return;
      case 'mergulhoPrep': if (l.t >= D.golpes.pontoFinal.prep) { const v = D.golpes.pontoFinal.velocidade * Math.SQRT1_2; this.mudar(l, 'mergulho', { vx: l.dir * v, vy: -v * S }); this.ev('mergulho', { alto: l.apice >= D.golpes.pontoFinal.alturaAlta - EPS }); } return;
      case 'caido': {
        if (this.quisRolar(l) && l.t <= D.queda.janelaRolar) return this.rolarQueda(l);
        if (l.t >= D.queda.chao) { this.mudar(l, 'parado', { intocavel: D.queda.protecao }); this.virar(l); this.agirNoChao(l); } return;
      }
      case 'paredePrep': if (l.t >= D.parede.prep) { this.erguerParede(l); this.mudar(l, 'recup', { dur: D.parede.recup }); } return;
      case 'rampaPrep': if (l.t >= D.rampa.prep) { const r = this.rampa; r.fase = 'cresce'; this.mudar(l, 'subir'); } return;
      case 'subir': if (this.pediu(l, 'cima')) { this.gastarPedido(l, 'cima'); return this.saltar(l); } if (l.c.baixo && this.rampa && l.y > 0.05) return this.mudar(l, 'descer'); return;
      case 'descer': return;
      case 'degrauPrep': if (l.t >= D.degrau.prep) this.concluirDegrau(l); return;
      case 'abas': case 'tela': return this.avancarEspecial(l);
      case 'faisca': return;
    }
  }
  agirNoChao(l, soAcoes = false) {
    if (!soAcoes) this.virar(l);
    const contra = this.tick <= (l.contraAte ?? -1) && (this.pediu(l, 'riscar') || this.pediu(l, 'marcar'));
    if (this.tentarAcao(l, contra)) return;
    if (soAcoes) { const x = this.eixo(l); if (!x) return; }
    const x = this.eixo(l), mv = D.movimento[l.id];
    if (l.id === 'e' && l.est === 'descer') return;
    if (l.est === 'correr') { if (x !== l.dir) return this.mudar(l, 'correrPara'); return; }
    if (l.c.baixo) { if (l.id === 'e' && this.sobreRampa(l) && l.y > 0.05) return this.mudar(l, 'descer'); if (l.est !== 'agachado') this.mudar(l, 'agachado'); l.vx = 0; return; }
    if (x) {
      const duplo = l.duplo && l.duplo.dir === x && this.relogioReal - l.duplo.tick <= 1;
      if (l.id === 'e' && x === l.dir && (l.c.correr || duplo)) { this.ev('arrancada'); return this.mudar(l, 'correrPrep'); }
      if (l.est !== 'andar') this.mudar(l, 'andar');
      l.vx = x * (x === l.dir ? mv.frente : mv.tras) * (l.carregando ? D.carregando.andar : 1);
    } else { if (l.est !== 'parado') this.mudar(l, 'parado'); l.vx = 0; }
  }
  tentarAcao(l, semDefesa = false) {
    const x = this.eixo(l), gx = this.pediu(l, 'desenhar') ? l.memX.desenhar : 0, gb = this.pediu(l, 'desenhar') && l.memB.desenhar, frente = x === l.dir || gx === l.dir, correndo = l.est === 'correr' || l.est === 'correrPrep';
    if (this.pediu(l, 'cima')) { this.gastarPedido(l, 'cima'); l.corridaSalto = l.est === 'correr' && l.id === 'e'; this.saltar(l, l.corridaSalto); return true; }
    if (l.id === 'f') return this.tentarF(l, semDefesa);
    const px = this.pediu(l, 'defender') ? l.memX.defender : 0;
    if (px && !semDefesa && !correndo && l.rec >= D.rolamento.custo) { this.rolar(l, px); return true; }
    if ((l.c.defender || this.pediu(l, 'defender')) && !semDefesa && !correndo) {
      if (x && (l.borda.defender || l.borda.esq || l.borda.dir) && l.rec >= D.rolamento.custo) { this.rolar(l, x); return true; }
      this.gastarPedido(l, 'defender'); this.mudar(l, 'defesa'); return true;
    }
    if (this.pediu(l, 'desenhar')) {
      const cima = this.degraus && this.sobreDegrau(l);
      if ((l.c.baixo || gb) && (l.y < 0.05 || cima)) { if (this.comecarDegrau(l)) { this.gastarPedido(l, 'desenhar'); return true; } }
      else if (frente && l.y < 0.05) { this.gastarPedido(l, 'desenhar'); if (this.comecarRampa(l)) return true; }
      else if (!l.c.baixo && !gb && l.y < 0.05) { if (this.comecarParede(l)) { this.gastarPedido(l, 'desenhar'); return true; } }
    }
    if (this.pediu(l, 'marcar')) { this.gastarPedido(l, 'marcar'); this.atacar(l, 'marcar'); return true; }
    if (this.pediu(l, 'chutar')) { const b = l.c.baixo || l.memB.chutar; this.gastarPedido(l, 'chutar'); this.atacar(l, b && l.y < 0.05 ? 'rasteira' : 'chute'); return true; }
    if (this.pediu(l, 'riscar')) { this.gastarPedido(l, 'riscar'); this.atacar(l, 'riscar1'); return true; }
    return false;
  }
  tentarF(l, semDefesa) {
    if (l.carregando) return false;
    // uma pessoa solta o botão antes da hora: o pedido fica guardado, como já acontece com o Elemarzinho
    const gente = this.op.jogador === 'f';
    if ((l.c.defender || (gente && this.pediu(l, 'defender'))) && !semDefesa) { this.gastarPedido(l, 'defender'); this.mudar(l, 'defesa'); return true; }
    if (this.pediu(l, 'tela')) { this.gastarPedido(l, 'tela'); this.mudar(l, 'tela', { fase: 'prep', mira: null, danoCarga: 0 }); this.ev('telaCarga'); return true; }
    if (this.pediu(l, 'desenhar')) {
      if (l.c.baixo || (gente && l.memB.desenhar)) { this.gastarPedido(l, 'desenhar'); this.mudar(l, 'abas', { fase: 'prep' }); this.ev('abasPrep'); return true; }
      if (!this.projetil) { this.gastarPedido(l, 'desenhar'); this.atacar(l, 'envio'); return true; }
    }
    if (this.pediu(l, 'marcar')) { this.gastarPedido(l, 'marcar'); this.atacar(l, 'empurra'); return true; }
    if (this.pediu(l, 'chutar')) { this.gastarPedido(l, 'chutar'); this.atacar(l, 'bicuda'); return true; }
    if (this.pediu(l, 'riscar')) { this.gastarPedido(l, 'riscar'); this.atacar(l, 'tampada'); return true; }
    return false;
  }
  atacar(l, nome) { this.mudar(l, 'golpe', { golpe: nome, acertou: false, vx: 0, prepGolpe: D.golpes[nome].prep, daFaisca: false, idGolpe: this.id++ }); this.ev('golpe', { quem: l.id, golpe: nome }); }
  avancarGolpe(l) {
    const g = D.golpes[l.golpe], p = l.prepGolpe, exec = g.exec || 0;
    if (l.golpe === 'envio' && l.t === p) this.disparar(l);
    if (l.golpe === 'empurra' && l.t === p && !l.daFaisca) this.gastarProc(l, g.proc);
    if (l.golpe === 'riscar1' || l.golpe === 'riscar2') if (l.acertou === 'corpo' && l.t >= p + exec && this.pediu(l, 'riscar')) { this.gastarPedido(l, 'riscar'); return this.atacar(l, l.golpe === 'riscar1' ? 'riscar2' : 'riscar3'); }
    if (l.t >= p + exec + g.recup) { this.mudar(l, 'parado', { golpe: null }); this.virar(l); this.agirNoChao(l); }
  }
  disparar(l) {
    const g = D.golpes.envio; this.gastarProc(l, g.proc);
    this.projetil = { x: l.x + l.dir * g.velocidade * S, x0: l.x, dir: l.dir, id: this.id++ }; this.ev('envio', { x: l.x, dir: l.dir });
  }

  // ---------- salto e ar ----------
  saltar(l, corrida = false) { l.corridaSalto = corrida; l.saltoN = (l.saltoN || 0) + 1; l.dirSalto = this.eixo(l); this.mudar(l, 'saltoPrep', { vx: corrida ? l.vx : 0 }); }
  decolar(l, s) {
    const x = l.corridaSalto ? l.dir : this.eixo(l) || l.dirSalto, g = 8 * s.altura / (s.ar * s.ar);
    this.mudar(l, 'ar', { vy: 4 * s.altura / s.ar, g, vx: x * s.velocidade * (l.carregando ? D.carregando.andar : 1), apice: l.y, chao: null, pousoT: s.pouso });
    this.ev('salto', { quem: l.id, corrida: l.corridaSalto });
  }
  agirNoAr(l) {
    if (l.id !== 'e') return;
    if (this.pediu(l, 'marcar') && l.rec >= D.golpes.pontoFinal.custo) { this.gastarPedido(l, 'marcar'); l.rec -= D.golpes.pontoFinal.custo; this.virar(l); this.mudar(l, 'mergulhoPrep', { acertou: false, idGolpe: this.id++ }); this.ev('pontoFinalPrep'); }
    else if (this.pediu(l, 'riscar')) { this.gastarPedido(l, 'riscar'); this.virar(l); this.mudar(l, 'golpeAr', { golpe: 'riscarAr', acertou: false, idGolpe: this.id++ }); this.ev('golpe', { quem: 'e', golpe: 'riscarAr' }); }
    else if (this.pediu(l, 'chutar')) { this.gastarPedido(l, 'chutar'); this.virar(l); this.mudar(l, 'golpeAr', { golpe: 'voadora', acertou: false, idGolpe: this.id++ }); this.ev('golpe', { quem: 'e', golpe: 'voadora' }); }
  }
  rolar(l, x) { this.gastarPedido(l, 'defender'); l.rec -= D.rolamento.custo; this.mudar(l, 'rolar', { dx: x * D.rolamento.distancia / D.rolamento.total, rolarTudo: false }); this.ev('rolar'); }
  quisRolar(l) { return l.id === 'e' && l.c.defender && this.eixo(l) === -l.dir; }
  rolarQueda(l) { this.mudar(l, 'rolar', { dx: -l.dir * D.rolamento.distancia / D.rolamento.total, rolarTudo: true, y: 0 }); this.ev('rolar', { queda: true }); }

  // ---------- construções do Elemarzinho ----------
  pagar(l, n) { if (l.rec < n) { if (l.borda.desenhar) this.ev('semTinta'); return false; } l.rec -= n; return true; }
  comecarParede(l) { if (!this.pagar(l, D.parede.custo)) return false; this.mudar(l, 'paredePrep', { vx: 0 }); this.ev('desenho', { que: 'parede' }); return true; }
  erguerParede(l) {
    let x = lim(l.x + l.dir * D.parede.distancia, 0.2, D.arena.largura - 0.2);
    // com o Fernandinho encostado na borda, a parede nasce do lado de cá dele
    const f = this.f, m = D.corpo.largura / 2 + D.parede.espessura / 2, limF = l.dir > 0 ? D.arena.largura - D.arena.margem : D.arena.margem;
    if (Math.abs(f.x - x) < m && f.y < D.parede.altura && (limF - x) * l.dir < m) x = limF - l.dir * m;
    this.parede = { x, dir: l.dir, pontos: D.parede.pontos, vida: D.parede.duracao, segura: 0, nasc: this.tick }; this.ev('paredeErguida', { x });
  }
  comecarRampa(l) {
    const esp = l.dir > 0 ? D.arena.largura - D.arena.margem - l.x : l.x - D.arena.margem;
    // com o Fernandinho na frente, sobra lugar para ele entre a ponta da rampa e a borda
    const c = Math.min(D.rampa.comprimento, esp - ((this.f.x - l.x) * l.dir > 0 ? D.corpo.largura / 2 : 0)); if (c < 1.5) { this.ev('semEspaco'); return false; }
    if (!this.pagar(l, D.rampa.custo)) return false;
    this.degraus = null; this.rampa = { x: l.x, dir: l.dir, comp: c, cresce: 0, vida: D.rampa.duracao, fase: 'prep' };
    this.mudar(l, 'rampaPrep', { vx: 0 }); this.ev('desenho', { que: 'rampa' }); return true;
  }
  alturaRampa(x) { const r = this.rampa; if (!r || r.fase === 'prep') return -1; const s = (x - r.x) * r.dir; if (s < -0.05 || s > r.cresce + 0.05) return -1; return lim(s, 0, r.cresce) * D.rampa.altura / D.rampa.comprimento; }
  sobreRampa(l) { const h = this.alturaRampa(l.x); return l.chao === 'rampa' && h >= 0; }
  comecarDegrau(l) {
    const cont = this.degraus && this.sobreDegrau(l) ? this.degraus : null, n = cont ? cont.blocos.length : 0;
    if (n >= D.degrau.max) return false;
    const o = this.outro(l); let ax = D.degrau.avanco; if (o.y < 0.6 * (n + 1)) ax = Math.min(ax, Math.max(0, (o.x - l.x) * l.dir - D.corpo.largura));
    const nx = lim(l.x + l.dir * ax, D.arena.margem, D.arena.largura - D.arena.margem);
    if (!this.pagar(l, D.degrau.custo)) return false;
    if (!cont) { this.rampa = null; this.degraus = { blocos: [], vida: D.degrau.duracao, dir: l.dir }; }
    this.degraus.vida = D.degrau.duracao;
    this.mudar(l, 'degrauPrep', { vx: 0, dg: { x0: l.x, y0: l.y, x1: nx, y1: D.degrau.altura * (n + 1) } }); this.ev('desenho', { que: 'degrau', n: n + 1 }); return true;
  }
  concluirDegrau(l) {
    if (!this.degraus) { this.mudar(l, 'queda', { vx: 0, vy: 0, g: 0.0095 }); return; }
    this.degraus.nasc = this.tick; this.degraus.blocos.push({ x: l.dg.x1, h: l.dg.y1, nasc: this.tick }); l.x = l.dg.x1; l.y = l.dg.y1; l.chao = 'degrau';
    this.mudar(l, 'parado'); this.ev('degrau', { n: this.degraus.blocos.length });
    if (this.tentarAcao(l)) return; this.mudar(l, 'pouso', { dur: D.degrau.recup, emenda: true });
  }
  alturaDegrau(x) { let h = -1; if (this.degraus) for (const b of this.degraus.blocos) if (Math.abs(x - b.x) <= D.degrau.avanco / 2 + 0.2) h = Math.max(h, b.h); return h; }
  sobreDegrau(l) { return l.chao === 'degrau' && this.alturaDegrau(l.x) >= 0; }
  desfazer(que) { if (!this[que]) return; this[que] = null; this.ev('desfeito', { que }); const l = this.e, m = que === 'rampa' ? ['subir', 'descer', 'rampaPrep'] : ['degrauPrep']; if (l.chao === (que === 'rampa' ? 'rampa' : 'degrau') || m.includes(l.est)) { l.chao = null; if (m.includes(l.est) || (l.y > 0.01 && !this.noAr(l) && l.est !== 'golpe')) if (l.y > 0.01) this.mudar(l, 'queda', { vx: 0, vy: 0, g: 0.0095, pousoT: 4 }); else this.mudar(l, 'parado'); } }

  // ---------- movimento ----------
  mover(l) {
    const T = D.corpo.largura / 2;
    switch (l.est) {
      case 'andar': l.x += l.vx * S; break;
      case 'correr': l.vx = l.dir * D.movimento.arrancada.velocidade; l.x += l.vx * S; break;
      case 'correrPrep': l.vx = l.dir * D.movimento.arrancada.velocidade * 0.4; l.x += l.vx * S; break;
      case 'correrPara': l.vx *= 0.7; l.x += l.vx * S; break;
      case 'saltoPrep': if (l.corridaSalto) l.x += l.dir * D.movimento.arrancada.velocidade * S; break;
      case 'rolar': l.x += l.dx; break;
      case 'golpe': { const g = D.golpes[l.golpe], p = l.prepGolpe; if (g.avanco) { if (l.golpe === 'empurra') { if (l.t >= p && l.t < p + g.exec) l.x += l.dir * g.avanco / g.exec; } else if (l.t < p) l.x += l.dir * g.avanco / p; } break; }
      case 'atordoado': case 'bloqueado': if (l.t <= 12) l.x += l.dx; break;
      case 'deslizar': l.x += l.dx; break;
      case 'recup': if (l.y > 0 && !l.chao) l.y = Math.max(0, l.y - 0.22); break;
      case 'subir': { const r = this.rampa; if (!r) break; const v = D.rampa.velocidade * S; r.cresce = Math.min(r.comp, r.cresce + v); l.x = r.x + r.dir * r.cresce; l.y = r.cresce * D.rampa.altura / D.rampa.comprimento; l.chao = 'rampa'; if (r.cresce >= r.comp - EPS) { r.fase = 'pronta'; r.nasc = this.tick; this.mudar(l, 'parado'); } break; }
      case 'descer': { const r = this.rampa; if (!r) break; const s = Math.max(0, (l.x - r.x) * r.dir - D.rampa.velocidade * S * 5 / Math.sqrt(29)); l.x = r.x + r.dir * s; l.y = s * D.rampa.altura / D.rampa.comprimento; if (r.fase === 'cresce') { r.fase = 'pronta'; r.nasc = this.tick; } if (s <= 0) { l.y = 0; l.chao = null; this.mudar(l, 'recup', { dur: D.rampa.paradaDescida }); } break; }
      case 'degrauPrep': { const d = l.dg, k = Math.min(1, l.t / D.degrau.prep); l.x = d.x0 + (d.x1 - d.x0) * k; l.y = d.y0 + (d.y1 - d.y0) * k; break; }
      case 'ar': case 'golpeAr': case 'mergulhoPrep': case 'queda': this.voar(l, l.g); break;
      case 'mergulho': this.voar(l, 0); break;
      case 'lancado': { l.x += l.dx; const k = l.t / l.dur; l.y = l.yLanca * (1 - k) + 4 * l.arco * k * (1 - k); if (l.t >= l.dur) { l.y = 0; l.chao = null; if (this.quisRolarAntes(l)) this.rolarQueda(l); else { this.mudar(l, 'caido'); this.ev('cai', { quem: l.id }); } } break; }
    }
    // sobre construções
    if (!this.noAr(l) && l.est !== 'subir' && l.est !== 'descer' && l.est !== 'degrauPrep' && l.est !== 'saltoPrep' && l.chao) {
      const h = l.chao === 'rampa' ? this.alturaRampa(l.x) : this.alturaDegrau(l.x);
      if (h < 0) { l.chao = null; if (l.y > 0.01) this.mudar(l, 'queda', { vx: 0, vy: 0, g: 0.0095, pousoT: 4, golpe: null }); } else if (l.y - h > 0.35) { l.chao = null; this.mudar(l, 'queda', { vx: l.vx || 0, vy: 0, g: 0.0095, pousoT: 4, golpe: null }); } else l.y = h;
    }
    l.x = lim(l.x, D.arena.margem, D.arena.largura - D.arena.margem);
    if (l.id === 'f') this.barrar(l);
    l.ult = l.x;
  }
  // trecho da rampa mais alto que h, em distância a partir da base; nulo se ela ainda não chega lá
  trechoRampa(h) { const r = this.rampa; if (!r || r.fase === 'prep') return null; const s = h * D.rampa.comprimento / D.rampa.altura; return s < r.cresce ? [s, r.cresce] : null; }
  // o que está desenhado é sólido para o Fernandinho
  barrar(l) {
    const T = D.corpo.largura / 2, p = this.parede, r = this.rampa, k = this.trechoRampa(D.rampa.canela);
    if (p && l.y < D.parede.altura - EPS) this.expulsar(l, p.x - D.parede.espessura / 2, p.x + D.parede.espessura / 2, p.dir);
    // os degraus encostam um no outro: valem como um bloco só, senão um empurra para dentro do outro
    const b = this.degraus?.blocos.filter((q) => l.y < q.h - EPS); if (b?.length) this.expulsar(l, Math.min(...b.map((q) => q.x)) - D.degrau.avanco / 2, Math.max(...b.map((q) => q.x)) + D.degrau.avanco / 2);
    // a ponta da rampa é um muro; do lado baixo ele para onde ela passa da canela
    if (k) { const s = (l.x - r.x) * r.dir, a = r.x + r.dir * k[0], c = r.x + r.dir * k[1]; if (l.y < Math.min(k[1], s + T) * D.rampa.altura / D.rampa.comprimento - EPS) this.expulsar(l, Math.min(a, c), Math.max(a, c), r.fase === 'cresce' ? r.dir : 0); }
  }
  // quem vem de fora para na face; quem ficou dentro sai aos poucos, para o lado pedido ou o mais perto, desde que caiba
  expulsar(l, a, b, lado) {
    const T = D.corpo.largura / 2, m = D.arena.margem, M = D.arena.largura - m; if (l.x + T <= a || l.x - T >= b) return;
    const dentro = l.ult + T > a + EPS && l.ult - T < b - EPS; let s = (dentro && lado) || sinal(l.ult - (a + b) / 2) || 1;
    if (s > 0 ? b + T > M + EPS : a - T < m - EPS) s = -s;
    const fim = lim(s > 0 ? b + T : a - T, m, M); l.x = dentro ? l.ult + lim(fim - l.ult, -0.24, 0.24) : fim;
  }
  quisRolarAntes(l) { if (l.id !== 'e') return false; const t = l.mem.defender; return this.quisRolar(l) || (this.relogioReal - t <= D.queda.janelaRolar && (this.eixo(l) === -l.dir || l.memX.defender === -l.dir)); }
  voar(l, g) {
    const y0 = l.y; l.x += (l.vx || 0) * S; l.y += l.vy - g / 2; l.vy -= g; if (l.y > l.apice) l.apice = l.y;
    if (l.vy > 0) return;
    let h = 0, onde = null;
    if (l.id === 'e') { const r = this.alturaRampa(l.x), d = this.alturaDegrau(l.x); if (r >= 0 && y0 >= r - 0.12 && r > h) { h = r; onde = 'rampa'; } if (d >= 0 && y0 >= d - EPS && d > h) { h = d; onde = 'degrau'; } }
    if (l.y <= h + EPS) {
      l.y = h; l.chao = onde; const m = l.est === 'mergulho', era = l.est; l.vy = 0; l.vx = 0;
      if (m) { this.mudar(l, 'recup', { dur: D.golpes.pontoFinal.recupErro }); this.ev('mergulhoChao', { x: l.x }); }
      else { this.mudar(l, 'pouso', { dur: l.pousoT ?? 4, emenda: false, golpe: null }); this.ev('pouso', { quem: l.id, era }); }
    }
  }
  separar() {
    const a = this.e, b = this.f, L = D.corpo.largura; if (this.faisca) return;
    if (this.noAr(a) || this.noAr(b) || a.est === 'caido' || b.est === 'caido' || a.est === 'descer' || a.est === 'subir') return;
    if (Math.abs(a.y - b.y) > 1.5) return; const d = b.x - a.x; if (Math.abs(d) >= L) return;
    const s = d === 0 ? a.dir : sinal(d), falta = Math.min(L - Math.abs(d), 0.24), m = D.arena.margem, M = D.arena.largura - m;
    if (a.est === 'rolar') a.x -= s * falta; else { a.x -= s * falta / 2; b.x += s * falta / 2; }
    if (a.x < m) { b.x += m - a.x; a.x = m; } if (a.x > M) { b.x -= a.x - M; a.x = M; } if (b.x < m) { a.x += m - b.x; b.x = m; } if (b.x > M) { a.x -= b.x - M; b.x = M; }
  }

  // ---------- especiais do Fernandinho ----------
  avancarEspecial(l) {
    if (l.est === 'abas') {
      const g = D.golpes.abas;
      if (l.t === g.prep) { this.gastarProc(l, g.proc); this.abas = { x: l.x, dir: l.dir, lista: [], vida: g.exec + g.duracao, id: this.id++ }; }
      if (l.t >= g.prep && l.t < g.prep + g.exec && this.abas) { const n = Math.floor((l.t - g.prep + 1) * g.janelas / g.exec + EPS); while (this.abas.n0 === undefined || this.abas.n0 < n) { const i = this.abas.n0 ?? 0; const x = l.x + l.dir * (g.inicio + (i + 0.5) * g.espessura), pa = this.parede; if (x > 0 && x < D.arena.largura && !(pa && (pa.x - l.x) * l.dir > 0 && (x - pa.x) * l.dir > -(g.espessura + D.parede.espessura) / 2)) this.abas.lista.push({ x, i }); this.abas.n0 = i + 1; this.ev('aba', { x }); } }
      if (l.t >= g.prep + g.exec + g.recup) { this.mudar(l, 'parado'); this.virar(l); this.agirNoChao(l); } return;
    }
    const g = D.golpes.tela, alvo = this.outro(l);
    if (l.t <= g.trava) { this.virar(l); const rp = this.rampa, sobe = (alvo.est === 'subir' || alvo.est === 'rampaPrep') && rp, base = sobe ? rp.comp * D.rampa.altura / D.rampa.comprimento : this.noAr(alvo) || alvo.est === 'saltoPrep' ? Math.max(0, this.alturaRampa(alvo.x), this.alturaDegrau(alvo.x)) : alvo.y; l.mira = { x: sobe ? rp.x + rp.dir * rp.comp : alvo.x, y: base + g.origem }; }
    if (l.t === g.trava) this.ev('miraTrava');
    if (l.t === g.prep) { l.rec = l.recMax; l.semGasto = 0; const ox = l.x, dx = Math.max(0.8, Math.abs(l.mira.x - ox)); this.raio = { ox, oy: g.origem, dir: l.dir, inc: (l.mira.y - g.origem) / dx, t: 0, alcance: 99, id: this.id++, tocou: false }; this.ev('telaDispara'); }
    if (l.t === g.prep + g.exec && this.raio) this.fimRaio();
    if (l.fimRaioT !== undefined && l.t >= l.fimRaioT + g.recup) { l.fimRaioT = undefined; this.mudar(l, 'parado'); this.travar(l, D.carregando.tela); }
  }
  fimRaio() { if (!this.raio) return; if (!this.raio.tocou && !this.raio.parede) this.ev('telao'); this.raio = null; this.f.fimRaioT = this.f.t; this.ev('telaFim'); }
  gastarProc(l, n) { l.rec = Math.min(l.recMax, l.rec + n); l.semGasto = 0; l.regen = 0; l.gastouEm = this.tick; this.travaPendente = l.rec >= l.recMax; }
  travar(l, dur) { l.carregando = dur; l.carregandoTotal = dur; l.travouEm = this.tick; l.rec = l.recMax; this.travaPendente = false; this.estat.travamentos++; this.ev('carregando', { dur }); }
  destravar(l) { l.carregando = 0; l.rec = 0; l.semGasto = 999; this.ev('carregou'); }

  // ---------- construções: tempo ----------
  construcoes() {
    const p = this.parede; if (p && p.nasc !== this.tick) { p.vida--; if (p.vida <= 0) { this.parede = null; this.paredeCaiu = this.tick; this.ev('desfeito', { que: 'parede' }); } }
    const r = this.rampa; if (r) { if (r.fase === 'cresce' && this.e.est !== 'subir') { r.fase = 'pronta'; r.nasc = this.tick; } if (r.fase === 'prep' && this.e.est !== 'rampaPrep') { this.desfazer('rampa'); } } if (r && this.rampa && r.fase === 'pronta' && r.nasc !== this.tick) { r.vida--; if (r.vida <= 0) this.desfazer('rampa'); }
    const d = this.degraus; if (d && this.e.est !== 'degrauPrep' && d.nasc !== this.tick) { d.vida--; if (d.vida <= 0) this.desfazer('degraus'); }
    const a = this.abas; if (a) { a.vida--; if (a.vida <= 0 || (a.n0 >= D.golpes.abas.janelas && !a.lista.length)) { this.abas = null; this.ev('desfeito', { que: 'abas' }); } }
  }
  quebrarParede(porEmpurrao) {
    const p = this.parede; if (!p) return; this.parede = null; if (porEmpurrao) this.faisca = null; this.paredeCaiu = this.tick; this.ev('paredeQuebra', { x: p.x, dir: -p.dir });
    if (porEmpurrao) { const e = this.e, s = (p.x - e.x) * p.dir; if ((p.x - e.x) * (this.f.x - p.x) > 0 && s > -0.2 && s - D.corpo.largura / 2 <= D.parede.estilhacoAlcance && e.y < D.parede.altura && !this.ehIntocavel(e)) this.ferir(e, D.parede.estilhaco, { atordoa: 18, peso: 'leve', dx: 0.3 * sinal(e.x - p.x), nome: 'estilhaço' }); }
  }

  // o que o Elemarzinho desenha bate no Fernandinho enquanto nasce: derruba e tira vida, uma vez por desenho
  contatoDesenho() {
    const f = this.f, G = D.desenho, T = D.corpo.largura / 2; if (this.faisca || this.ehIntocavel(f)) return;
    const novo = (o) => o && !o.bateu && this.tick - o.nasc <= G.janela, p = this.parede, r = this.rampa;
    if (novo(p) && f.y < D.parede.altura && Math.abs(f.x - p.x) < T + D.parede.espessura / 2 + G.folga) return this.baterDesenho(p, 'parede', p.dir, G.parede.lanca);
    if (r && !r.bateu && (r.fase === 'cresce' || (r.fase === 'pronta' && this.tick - r.nasc <= 1)) && r.cresce > 0) {
      const s = (f.x - r.x) * r.dir; // ele é jogado para além da ponta, para não cair dentro da madeira
      if (s > 0 && s - T < r.cresce + G.folga && f.y < r.cresce * D.rampa.altura / D.rampa.comprimento + G.folga) return this.baterDesenho(r, 'rampa', r.dir, Math.max(G.rampa.lanca, r.comp - s + T + 0.5));
    }
    const b = this.degraus?.blocos.find((k) => novo(k) && f.y < k.h && Math.abs(f.x - k.x) < T + D.degrau.avanco / 2 + G.folga); if (b) this.baterDesenho(b, 'degrau', sinal(f.x - b.x), G.degrau.lanca);
  }
  baterDesenho(o, nome, dir, lanca) {
    const f = this.f, g = D.desenho; o.bateu = true; this.ev('desenhoBate', { que: nome, x: f.x, y: f.y });
    if ((f.est === 'defesa' && f.t >= D.defesa.prep || f.est === 'bloqueado') && f.dir === -dir) return this.defender(f, { x: f.x - dir }, { bloqueio: g.bloqueio, peso: 'leve' }, nome);
    this.ferir(f, g[nome].dano, { derruba: true, desenho: true, lanca, dirL: dir, peso: 'forte', nome });
  }

  // ---------- contatos ----------
  caixaGolpe(l) {
    if (l.est === 'golpe' || l.est === 'golpeAr') { const g = D.golpes[l.golpe], p = l.est === 'golpe' ? l.prepGolpe : g.prep; if (!g.alcance || l.t < p || l.t >= p + g.exec) return null; return { x0: l.dir > 0 ? l.x : l.x - g.alcance, x1: l.dir > 0 ? l.x + g.alcance : l.x, y0: l.y + g.y0, y1: l.y + g.y1, g }; }
    if (l.est === 'mergulho') { const g = D.golpes.pontoFinal; return { x0: l.dir > 0 ? l.x : l.x - g.alcance, x1: l.dir > 0 ? l.x + g.alcance : l.x, y0: l.y - 0.1, y1: l.y + 1.4, g }; }
    return null;
  }
  toca(a, b) { return a.x0 < b.x1 - EPS && a.x1 > b.x0 + EPS && a.y0 < b.y1 - EPS && a.y1 > b.y0 + EPS; }
  contatos() {
    const pend = [];
    for (const l of [this.e, this.f]) {
      const c = this.caixaGolpe(l); if (!c || l.acertou) continue; const o = this.outro(l);
      if (l.id === 'e' && this.abas && this.abas.lista.length && !l.apagou) {
        const h = D.golpes.abas, perto = this.abas.lista.filter((j) => c.x0 < j.x + h.espessura / 2 && c.x1 > j.x - h.espessura / 2 && c.y0 < h.altura).sort((p, q) => Math.abs(p.x - l.x) - Math.abs(q.x - l.x));
        if (perto.length && l.est !== 'mergulho') { const n = l.golpe === 'marcar' ? h.apagaForte : h.apagaLeve; for (const j of perto.slice(0, n)) { this.abas.lista.splice(this.abas.lista.indexOf(j), 1); this.ev('abaApaga', { x: j.x }); } l.apagou = l.idGolpe; }
      }
      if (this.parede && l.est !== 'mergulho') {
        const p = this.parede, m = D.parede.espessura / 2, entre = (p.x - l.x) * l.dir > -m && Math.abs(p.x - l.x) <= Math.abs(o.x - l.x) + 1e-6 && (o.x - l.x) * l.dir > 0;
        const alcanca = c.x0 < p.x + m && c.x1 > p.x - m && c.y0 < D.parede.altura && (p.x - l.x) * l.dir > -m;
        if (alcanca && (entre || l.id === 'f')) { if (l.id === 'f' && !l.acertou) { l.acertou = 'corpo'; p.pontos -= c.g.parede || 0; this.ev('paredeBate', { x: p.x, pontos: p.pontos }); this.congelado = Math.max(this.congelado, D.congela.leve); if (p.pontos <= 0) this.quebrarParede(l.golpe === 'empurra'); } if (entre) continue; }
      }
      // o Ponto Final só vale depois que o corpo passa pela própria parede
      if (this.parede && l.est === 'mergulho' && l.y < D.parede.altura && (this.parede.x - l.x) * (o.x - this.parede.x) > 0) continue;
      if (this.degraus && l.id === 'f' && !l.acertou) { const b = this.degraus.blocos.find((k) => c.x0 < k.x + 0.4 && c.x1 > k.x - 0.4 && c.y0 < k.h); if (b) { l.acertou = 'corpo'; if (l.daFaisca) this.faisca = null; this.ev('degrausQuebram', { x: b.x }); this.desfazer('degraus'); continue; } }
      if (this.toca(c, this.corpo(o))) { if (this.ehIntocavel(o)) { this.limite(o, 'g' + l.idGolpe, 0); continue; } pend.push([l, o, c.g, l.golpe, l.est === 'mergulho']); }
      else if (l.id === 'f' && this.golpeNaRampa(c)) { l.acertou = 'corpo'; if (l.daFaisca) this.faisca = null; this.quebrarRampa(l.x + l.dir * 0.9); }
      else if (o.id === 'e' && this.noAr(o)) { const b = this.corpo(o); if (c.x0 < b.x1 && c.x1 > b.x0 && c.y1 <= b.y0 + EPS) this.limite(o, 'g' + l.idGolpe, c.y1); }
    }
    for (const l of [this.e]) if (l.apagou && l.apagou !== l.idGolpe) l.apagou = 0;
    for (const [l, o, g, nome, merg] of pend) this.acertar(l, o, g, nome, merg);
    this.contatoProjetil(); this.contatoRaio(); this.contatoAbas(); this.contatoDesenho();
  }
  golpeNaRampa(c) { const k = this.trechoRampa(c.y0), r = this.rampa; if (!k) return false; const a = r.x + r.dir * k[0], b = r.x + r.dir * k[1]; return c.x0 < Math.max(a, b) && c.x1 > Math.min(a, b); }
  quebrarRampa(x) { this.ev('degrausQuebram', { x, que: 'rampa' }); this.desfazer('rampa'); }
  limite(o, id, topo) {
    if (o.id !== 'e' || this.vistos[id]) return; let n = 0;
    if (o.est === 'rolar' && !o.rolarTudo) n = o.t - D.rolamento.invIni; else if (o.est === 'ar') { const h = o.historiaY; for (let i = h.length - 1; i >= 0 && h[i] >= topo - EPS; i--) n++; } else return;
    this.vistos[id] = true; if (n <= D.limite.janela) { o.rec = Math.min(o.recMax, o.rec + D.tinta.esquivaLimite); this.ev('limite'); this.estat.limites = (this.estat.limites || 0) + 1; }
  }
  acertar(l, o, g, nome, merg) {
    if (merg) return this.acertarMergulho(l, o);
    l.acertou = 'corpo';
    const defende = o.est === 'defesa' && o.t >= D.defesa.prep || o.est === 'bloqueado', frente = (l.x - o.x) * o.dir >= -0.01;
    if (defende && frente && !g.ignoraDefesa) { l.acertou = 'defesa'; return this.defender(o, l, g, nome); }
    const dano = nome === 'empurra' && l.daFaisca ? g.danoFaisca : g.dano;
    if (g.tinta && l.id === 'e') l.rec = Math.min(l.recMax, l.rec + g.tinta);
    if (o.est === 'faisca') this.faisca = null;
    this.ferir(o, dano, { ...g, dx: (g.empurra || 0) * sinal(o.x - l.x), nome, dirL: sinal(o.x - l.x) });
  }
  acertarMergulho(l, o) {
    const g = D.golpes.pontoFinal, alto = l.apice >= g.alturaAlta - EPS;
    const defende = (o.est === 'defesa' && o.t >= D.defesa.prep || o.est === 'bloqueado') && !o.carregando;
    if (defende) return this.abrirFaisca(l, o);
    const trinca = alto && o.carregando > 0; let dano = alto ? g.alto : g.baixo;
    const s = sinal(o.x - l.x) || l.dir; l.acertou = 'corpo';
    if (trinca) { o.trincas++; o.recMax = Math.max(D.processamento.min, o.recMax - D.carregando.trinca); this.estat.trincas++; this.ev('trinca', { x: o.x }); }
    this.mudar(l, 'recup', { dur: g.recup, vx: 0, vy: 0 }); l.chao = null;
    this.ferir(o, trinca ? g.trinca : dano, { derruba: alto, atordoa: g.atordoaBaixo, dx: g.empurraBaixo * s, lanca: g.lanca, dirL: s, peso: 'forte', nome: 'pontoFinal', exato: trinca, semReducao: alto });
    if (trinca) { this.congelado = this.vistos.trinca ? D.congela.trincaCurta : D.congela.trinca; this.vistos.trinca = true; this.ev('quadro', { qual: 'trinca', ticks: this.congelado }); }
  }
  defender(o, l, g, nome) {
    const forte = g.peso === 'forte', dirL = sinal(o.x - (l ? l.x : o.x - o.dir * -1));
    this.ev('defende', { quem: o.id, forte, x: o.x }); if (l && l.id) l.foiDefendido = this.tick; this.congelado = Math.max(this.congelado, D.congela[forte ? 'forte' : 'leve']);
    if (o.id === 'e') {
      if (o.rec < D.tinta.defesa) { o.rec = 0; this.mudar(o, 'quebrada', { vx: 0, combo: 0 }); this.ev('guardaQuebra'); return; }
      o.rec -= D.tinta.defesa;
    } else { this.gastarProc(o, forte ? D.processamento.defesaForte : D.processamento.defesaLeve); }
    this.mudar(o, 'bloqueado', { dur: g.bloqueio, dx: dirL * 0.4 / 12 });
  }
  ferir(o, base, h) {
    const l = this.outro(o); let k = 1;
    // sequência: acertos sem que o alvo tenha tido ao menos 3 ticks livres, o tempo de erguer a guarda
    if (o.est === 'atordoado' || o.est === 'quebrada' || this.tick - (o.soltoEm ?? -99) < D.sequencia.folga) o.combo++; else o.combo = 1; if (o.combo === 1) o.danoSeq = 0;
    if (!h.semReducao && o.combo > D.sequencia.cheios) k = Math.max(D.sequencia.minimo, 1 - D.sequencia.reducao * (o.combo - D.sequencia.cheios));
    if (o.carregando && !h.exato) k *= D.carregando.dano;
    const dano = Math.min(base * k, D.sequencia.teto - o.danoSeq); o.danoSeq += dano; const cheia = o.danoSeq >= D.sequencia.teto - EPS; o.vida = Math.max(0, o.vida - dano); this.ev('acerto', { quem: o.id, dano, golpe: h.nome, forte: h.peso === 'forte', x: o.x, y: o.y, combo: o.combo });
    this.estat['dano_' + h.nome] = (this.estat['dano_' + h.nome] || 0) + dano;
    this.congelado = Math.max(this.congelado, D.congela[h.peso === 'forte' ? 'forte' : 'leve']);
    if (o.id === 'e') { if (['subir', 'rampaPrep', 'descer'].includes(o.est) || o.chao === 'rampa') { this.rampa = null; this.ev('desfeito', { que: 'rampa' }); } if (o.est === 'degrauPrep' || o.chao === 'degrau') { this.degraus = null; this.ev('desfeito', { que: 'degraus' }); } if (o.est === 'paredePrep') this.ev('desfeito', { que: 'desenho' }); o.chao = null; }
    if (o.id === 'f' && o.est === 'tela' && o.t < D.golpes.tela.prep && !h.derrubaSempre) {
      o.danoCarga += dano; if (o.danoCarga < D.golpes.tela.cancela && !h.desenho) return; this.ev('telaCancela'); this.travar(o, D.carregando.sobrecarga);
    }
    if (o.id === 'f' && o.est === 'tela' && o.t >= D.golpes.tela.prep) { this.raio = null; o.fimRaioT = undefined; if (!o.carregando) this.travar(o, D.carregando.tela); }
    if (h.nome === 'abas') o.semAbas = this.tick + (h.atordoa || 0) + D.golpes.abas.tregua;
    // no teto da sequência o alvo cai, e a queda protege
    if (h.derruba || cheia || o.y > 0.3 || this.noAr(o)) {
      const seg = h.dirL || sinal(o.x - l.x), dur = h.nome === 'empurra' || h.nome === 'tela' ? D.queda.arEmpurrao : D.queda.arGolpe, dist = h.lanca || 1.2;
      this.mudar(o, 'lancado', { dur, dx: seg * dist / dur, yLanca: o.y, arco: 0.8, golpe: null, vx: 0, vy: 0 }); this.ev('lancado', { quem: o.id });
      if (o.id === 'f') { if (o.carregando) this.destravar(o); else if (this.travaPendente) { o.rec = 0; o.semGasto = 999; } this.travaPendente = false; }
    } else this.mudar(o, 'atordoado', { dur: h.atordoa, dx: (h.dx || 0) / 12, golpe: null, vx: 0 });
  }
  contatoProjetil() {
    const p = this.projetil; if (!p) return; const g = D.golpes.envio, v = g.velocidade * S, e = this.e;
    const p0 = p.andou ? p.x - p.dir * v : p.x0, a0 = Math.min(p.x, p0), a1 = Math.max(p.x, p0); p.andou = true; let fim = null;
    const cruza = (x0, x1) => a0 < x1 && a1 > x0; const cand = [];
    if (this.parede) { const m = D.parede.espessura / 2; if (cruza(this.parede.x - m, this.parede.x + m)) cand.push([(this.parede.x - m * p.dir), 'parede']); }
    if (this.abas) { const j = this.abas.lista.find((k) => cruza(k.x - 0.15, k.x + 0.15)); if (j) cand.push([j.x, 'abas']); }
    if (this.degraus) { const b = this.degraus.blocos.find((k) => k.h > g.y0 && cruza(k.x - 0.4, k.x + 0.4)); if (b) cand.push([b.x - 0.4 * p.dir, 'degraus']); }
    const kr = this.trechoRampa(g.y0); if (kr) { const r = this.rampa, a = r.x + r.dir * kr[0], b = r.x + r.dir * kr[1]; if (cruza(Math.min(a, b), Math.max(a, b))) cand.push([r.dir === p.dir ? a : b, 'rampa']); }
    // quem está atrás de uma parede que o raio ainda não cruzou está coberto, mesmo encostado nela
    const pa = this.parede, coberto = pa && (pa.x - p0) * p.dir > -D.parede.espessura / 2 && (e.x - pa.x) * p.dir > 0;
    const c = this.corpo(e); if (!coberto && cruza(c.x0, c.x1)) { if (g.y0 < c.y1 && g.y1 > c.y0 + EPS) cand.push([p.dir > 0 ? c.x0 : c.x1, this.ehIntocavel(e) ? 'passa' : 'corpo']); else if (c.y0 >= g.y1 - EPS && this.noAr(e)) this.limite(e, 'p' + p.id, g.y1); }
    cand.sort((q, r) => (q[0] - r[0]) * p.dir);
    for (const [, que] of cand) {
      if (que === 'passa') { this.limite(e, 'p' + p.id, g.y1); continue; }
      if (que === 'parede') { this.parede.pontos -= g.parede; this.ev('paredeBate', { x: this.parede.x, pontos: this.parede.pontos }); if (this.parede.pontos <= 0) this.quebrarParede(false); fim = que; }
      else if (que === 'abas') fim = que;
      else if (que === 'rampa') { this.quebrarRampa(p.x); fim = que; }
      else if (que === 'degraus') { this.ev('degrausQuebram', { x: p.x }); this.desfazer('degraus'); fim = que; }
      else {
        fim = 'corpo'; const defende = (e.est === 'defesa' && e.t >= D.defesa.prep || e.est === 'bloqueado') && p.dir === -e.dir;
        if (defende) this.defender(e, { x: e.x - p.dir }, g, 'envio'); else this.ferir(e, g.dano, { ...g, dx: g.empurra * p.dir, dirL: p.dir, nome: 'envio' });
      } break;
    }
    if (!fim && (p.x < 0 || p.x > D.arena.largura)) { fim = 'borda'; this.rachaduras.push({ x: lim(p.x, 0.3, D.arena.largura - 0.3), dir: p.dir }); if (this.rachaduras.length > 10) this.rachaduras.shift(); }
    if (fim) { this.ev('envioFim', { x: p.x, onde: fim }); this.projetil = null; if (fim === 'corpo') this.projetil = null; } else p.x += p.dir * v;
  }
  contatoRaio() {
    const r = this.raio; if (!r) return; const g = D.golpes.tela, e = this.e; r.t++;
    const meia = g.espessura / 2 * Math.sqrt(1 + r.inc * r.inc), centro = (x) => r.oy + (x - r.ox) * r.dir * r.inc; r.alcance = 99;
    const p = this.parede; if (p && (p.x - r.ox) * r.dir > 0 && centro(p.x) - meia < D.parede.altura) {
      r.alcance = (p.x - r.ox) * r.dir; r.parede = true; p.segura++; if (p.segura === 1) this.ev('raioParede', { x: p.x });
      if (p.segura >= D.parede.seguraTela) { this.quebrarParede(false); this.fimRaio(); if ((e.x - p.x) * r.dir > -0.4 && (e.x - p.x) * r.dir < 3 && !this.noAr(e) && !this.ehIntocavel(e)) this.mudar(e, 'deslizar', { dx: r.dir * D.parede.desliza / (D.parede.deslizaTicks - 1), golpe: null, vx: 0 }); }
      if ((e.x - p.x) * r.dir > -0.4) return;
    }
    if (r.tocou) return; const c = this.corpo(e); let bate = false;
    for (const x of [c.x0, e.x, c.x1]) { const d = (x - r.ox) * r.dir; if (d <= 0.2 || d > r.alcance) continue; const y = centro(x); if (y - meia < c.y1 - EPS && y + meia > c.y0 + EPS) bate = true; }
    if (!bate) return; if (this.ehIntocavel(e)) return;
    r.tocou = true; const defende = (e.est === 'defesa' && e.t >= D.defesa.prep || e.est === 'bloqueado') && e.dir === -r.dir;
    if (defende) {
      this.ev('defende', { quem: 'e', forte: true, x: e.x }); e.vida = Math.max(0, e.vida - g.danoDefendido); this.ev('acerto', { quem: 'e', dano: g.danoDefendido, golpe: 'telaDefendida', forte: true, x: e.x, y: e.y, combo: 1 }); this.congelado = D.congela.forte;
      if (e.rec < D.tinta.defesaTela) { e.rec = 0; this.mudar(e, 'quebrada', { vx: 0, combo: 0 }); this.ev('guardaQuebra'); } else { e.rec -= D.tinta.defesaTela; this.mudar(e, 'bloqueado', { dur: 24, dx: r.dir * 0.8 / 12 }); }
    } else this.ferir(e, g.dano, { derruba: true, lanca: g.lanca, dirL: r.dir, peso: 'forte', nome: 'tela' });
  }
  contatoAbas() {
    const a = this.abas, e = this.e; if (!a || !a.lista.length || this.ehIntocavel(e) || this.tick <= (e.semAbas ?? -1) || e.est === 'atordoado' || e.est === 'bloqueado') return; const g = D.golpes.abas, c = this.corpo(e);
    const j = a.lista.find((k) => c.x0 < k.x + g.espessura / 2 && c.x1 > k.x - g.espessura / 2 && c.y0 < g.altura - EPS); if (!j) return;
    // sempre empurra para longe do Fernandinho, até sair da pilha
    const naFrente = (e.x - a.x) * a.dir > 0, s = naFrente ? a.dir : -a.dir, fora = a.x + a.dir * (g.inicio + g.janelas * g.espessura) + a.dir * (D.corpo.largura / 2 + 0.05);
    const defende = (e.est === 'defesa' && e.t >= D.defesa.prep) && e.dir === -s, sair = naFrente ? Math.max(0, (fora - e.x) * a.dir) : 0;
    this.ev('abaToca', { x: j.x });
    const dist = defende ? Math.max(0.4, sair) : Math.max(g.empurra, sair), fim = lim(e.x + s * dist, D.arena.margem, D.arena.largura - D.arena.margem);
    a.lista = a.lista.filter((k) => Math.abs(k.x - fim) >= D.corpo.largura / 2 + g.espessura / 2 - EPS);
    if (defende) { this.defender(e, { x: e.x - s }, { bloqueio: g.bloqueio, peso: 'leve' }, 'abas'); if (e.est === 'bloqueado') e.dx = s * dist / 12; return; }
    this.ferir(e, g.dano, { atordoa: g.atordoa, dx: dist * s, dirL: s, lanca: dist, peso: 'leve', nome: 'abas' });
  }

  // ---------- Faísca ----------
  abrirFaisca(l, o) {
    const F = D.faisca, s = sinal(o.x - l.x) || l.dir, curto = !!this.vistos.faisca; this.vistos.faisca = true; this.estat.faiscas++; if (this.abas) { this.abas = null; this.ev('desfeito', { que: 'abas' }); }
    l.x = lim(o.x - s * F.distancia, D.arena.margem, D.arena.largura - D.arena.margem); o.x = lim(l.x + s * F.distancia, D.arena.margem, D.arena.largura - D.arena.margem); l.x = o.x - s * F.distancia; l.y = 0; l.chao = null; l.dir = s; o.dir = -s; l.ult = l.x; o.ult = o.x;
    this.mudar(l, 'faisca', { vx: 0, vy: 0 }); this.mudar(o, 'faisca', { vx: 0 });
    this.gastarProc(o, l.apice >= D.golpes.pontoFinal.alturaAlta - EPS ? D.processamento.defesaPontoFinal : D.processamento.defesaPontoFinalBaixo); this.travaPendente = false;
    this.congelado = curto ? D.congela.faiscaCurta : D.congela.faisca; const n = this.congelado;
    this.faisca = { t: 0, abre: n - F.janelaAntes, fecha: n + D.golpes.empurra.prepFaisca, resp: null, trava: o.rec >= o.recMax }; this.ev('quadro', { qual: 'faisca', ticks: n }); this.ev('faisca', { x: (l.x + o.x) / 2 });
  }
  janelaFaisca() {
    const k = this.faisca, e = this.e; k.t++; if (k.resp || k.trava) return; const b = e.borda;
    const algum = b.riscar || b.marcar || b.desenhar || b.cima; if (b.defender) k.resp = k.t > k.abre && k.t <= k.fecha ? 'certo' : 'erro'; else if (algum && k.t > k.abre) k.resp = 'erro';
    if (b.defender) e.mem.defender = -99; if (k.resp) this.ev('faiscaResposta', { ok: k.resp === 'certo' });
    if (k.resp === 'certo' && this.congelado === 0) this.aparar(1);
  }
  faiscaSegue() {
    const k = this.faisca, f = this.f, e = this.e; if (k.trava) { this.faisca = null; this.mudar(f, 'parado'); this.travar(f, D.carregando.sobrecarga); this.mudar(e, 'parado'); return; }
    k.seguiu = true; this.atacar(f, 'empurra'); f.prepGolpe = D.golpes.empurra.prepFaisca; f.daFaisca = true; if (k.resp === 'certo') this.aparar();
  }
  // atraso: no meio do empurrão, este mesmo passo ainda conta para o Fernandinho
  aparar(atraso = 0) {
    const f = this.f, e = this.e; this.faisca = null; this.ev('apara'); f.acertou = 'corpo'; f.t = Math.max(f.t, f.prepGolpe + D.golpes.empurra.exec + D.golpes.empurra.recup - D.faisca.sobraAparada - 1 - atraso); f.foiDefendido = this.tick; this.mudar(e, 'parado'); e.contraAte = this.tick + D.defesa.contra;
    this.gastarProc(f, D.faisca.proc);
  }

  // ---------- recursos ----------
  recursos() {
    const e = this.e, f = this.f;
    if (this.faisca && f.est !== 'golpe' && f.est !== 'faisca') { this.faisca = null; if (e.est === 'faisca') this.mudar(e, 'parado'); }
    if (e.est === 'faisca' && !this.faisca) this.mudar(e, 'parado');
    if (e.rec < e.recMax && !this.parede && this.paredeCaiu !== this.tick && e.est !== 'paredePrep') { e.regen++; if (e.regen >= D.tinta.regen) { e.regen = 0; e.rec++; } } else if (e.rec >= e.recMax) e.regen = 0;
    if (f.carregando) { if (f.travouEm !== this.tick) f.carregando--; if (f.carregando === 0) this.destravar(f); }
    else {
      if (this.travaPendente && f.rec >= f.recMax && f.est !== 'tela' && f.est !== 'golpe' && f.est !== 'abas') this.travar(f, D.carregando.sobrecarga);
      else if (f.gastouEm !== this.tick) { f.semGasto++; if (f.rec > 0 && f.est !== 'tela' && f.semGasto > D.processamento.esperaEsfriar) { f.regen++; if (f.regen >= D.processamento.esfria) { f.regen = 0; f.rec--; } } }
    }
    for (const l of [e, f]) if (l.intocavel > 0) l.intocavel--;
  }
  guardarHistoria() { const h = this.e.historiaY; h.push(this.noAr(this.e) ? this.e.y : -1); if (h.length > 24) h.shift(); }

  // ---------- fim ----------
  julgar() {
    const e = this.e.vida <= 0, f = this.f.vida <= 0; let v;
    if (e && f) v = 'empate'; else if (e) v = 'f'; else if (f) v = 'e'; else if (this.relogio <= 0) v = this.e.vida > this.f.vida ? 'e' : this.e.vida < this.f.vida ? 'f' : 'empate';
    if (!v) return; const perfeito = v !== 'empate' && this[v].vida >= D.vida;
    this.fimRound = { vencedor: v, motivo: e || f ? 'nocaute' : 'tempo', perfeito, t: 0 }; if (v !== 'empate') this.partida[v]++;
    if (this.partida[v] >= D.round.vitorias) this.partida.fim = v; this.ev('fimRound', this.fimRound);
  }
  // depois do fim do round ninguém mais age: quem está no ar cai, e quem ficou de pé volta à guarda
  posFim() {
    const F = this.fimRound; for (const l of [this.e, this.f]) { if (F.t > 20 && !['lancado', 'caido', 'parado'].includes(l.est) && l.vida > 0) { l.golpe = null; if (l.y > 0) { l.y = Math.max(0, l.y - 0.14); l.est = 'ar'; l.vy = -1; } else { l.est = 'parado'; l.t = 0; } } }
    for (const l of [this.e, this.f]) if (l.est === 'lancado') { l.t++; this.mover(l); } else if (F.t <= 20 && this.noAr(l) && l.est !== 'mergulhoPrep') { l.t++; this.mover(l); } if (this.congelado > 0) this.congelado--;
  }
  proximoRound() { if (this.fimRound?.vencedor !== 'empate') this.partida.round++; this.novoRound(); }

  resumo() { const g = (l) => ({ x: +l.x.toFixed(4), y: +l.y.toFixed(4), est: l.est, t: l.t, golpe: l.golpe, dir: l.dir, vida: +l.vida.toFixed(2), rec: l.rec, recMax: l.recMax, carregando: l.carregando, trincas: l.trincas, intocavel: this.ehIntocavel(l) }); return { tick: this.tick, relogio: this.relogio, congelado: this.congelado, e: g(this.e), f: g(this.f), parede: this.parede && { ...this.parede }, rampa: this.rampa && { ...this.rampa }, degraus: this.degraus && { vida: this.degraus.vida, blocos: this.degraus.blocos.map((b) => ({ ...b })) }, abas: this.abas && { vida: this.abas.vida, n: this.abas.lista.length, xs: this.abas.lista.map((j) => +j.x.toFixed(3)) }, projetil: this.projetil && { ...this.projetil }, raio: this.raio && { ...this.raio }, faisca: this.faisca && { ...this.faisca }, fimRound: this.fimRound }; }
}
