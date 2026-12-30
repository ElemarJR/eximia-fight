// Primeira partida de cada lado: quatro momentos, só com ícones de botão. O tempo desacelera até o jogador responder.
import { Luta, vazio, DADOS as D } from './sim/sim.js';

class AulaE {
  constructor() { this.luta = new Luta(7); this.passoN = 0; this.montar(); this.lento = 1; this.dica = null; this.feito = false; }
  get titulo() { return ['Desenhe', 'Passe por cima', 'Segure o golpe', 'Agora é a sua vez'][this.passoN]; }
  get texto() { return ['Ele vai atirar. Desenhe uma parede para se proteger.', 'Ele abriu uma barreira. Corra e salte por cima dela.', 'Ele vem bater de perto. Segure a defesa.', 'O laptop travou. Chegue perto e risque 3 vezes.'][this.passoN]; }
  montar() {
    const l = this.luta, e = l.e, f = l.f; this.t = 0; this.ok = 0; this.acertos = 0; this.erros = 0; this.saiu = false;
    for (const o of [e, f]) { o.vida = D.vida; o.est = 'parado'; o.t = 0; o.golpe = null; o.vx = 0; o.y = 0; o.chao = null; o.dx = 0; o.intocavel = 0; o.combo = 0; }
    l.parede = l.rampa = l.degraus = l.abas = l.projetil = l.raio = l.faisca = null; l.congelado = 0; l.fimRound = null; l.travaPendente = false; e.rec = D.tinta.max; f.rec = 0; f.carregando = 0; f.recMax = D.processamento.max;
    e.x = [4.4, 3.2, 7, 6.6][this.passoN]; f.x = [12, 11, 8.45, 8.6][this.passoN]; e.dir = 1; f.dir = -1;
    if (this.passoN === 3) l.travar(f, 900);
  }
  comandoRival() {
    const c = vazio(), l = this.luta, f = l.f; if (this.ok) return c;
    if (this.passoN === 0 && !l.projetil && f.est === 'parado' && this.t % 150 === 40) c.desenhar = true;
    if (this.passoN === 1 && !l.abas && f.est === 'parado' && this.t % 120 === 30) { c.baixo = true; c.desenhar = true; }
    if (this.passoN === 2 && f.est === 'parado' && this.t % 90 === 50) c.riscar = true;
    return c;
  }
  // Chamado depois de cada passo da simulação
  depois(evs) {
    const l = this.luta, e = l.e, f = l.f; this.t++; if (evs.some((k) => k.tipo === 'acerto' && k.quem === 'e')) this.erros++; l.relogio = D.round.ticks; this.lento = 1; this.dica = null;
    if (e.vida < 300) e.vida = D.vida; if (f.vida < 200) f.vida = 200; if (e.rec < 3) e.rec = D.tinta.max;
    if (this.ok) { if (++this.ok > 75) { this.passoN++; if (this.passoN > 3) { this.feito = true; return; } this.montar(); } return; }
    if (this.passoN === 0) {
      f.rec = Math.min(f.rec, 2); const vindo = f.est === 'golpe' && f.golpe === 'envio';
      if (evs.some((k) => k.tipo === 'paredeBate')) { this.ok = 1; return; }
      if ((vindo || l.projetil) && !l.parede && e.est !== 'paredePrep') { this.dica = [['desenhar']]; if (vindo && f.t > 2) this.lento = this.erros > 1 ? 0.04 : 0.35; }
    }
    if (this.passoN === 1) {
      f.rec = Math.min(f.rec, 2); const a = l.abas, frente = a?.lista.length ? Math.min(...a.lista.map((j) => j.x)) : null;
      if (e.est === 'ar' && frente !== null && e.x > frente) this.saiu = true;
      if (this.saiu && e.y === 0 && e.est !== 'atordoado' && e.est !== 'ar') { this.ok = 1; return; }
      if (e.est === 'atordoado') this.saiu = false;
      if (frente !== null && e.x < frente) { const longe = frente - e.x; this.dica = longe > 3.4 || e.est !== 'correr' ? [['correr', 'dir']] : [['correr', 'dir'], ['cima']]; if (e.est === 'correr' && longe < 3.0) this.lento = this.erros > 1 ? 0.12 : 0.45; else if (e.est === 'parado') this.lento = this.erros > 1 ? 0.4 : 0.7; if (a.vida < 40) a.vida = 40; }
      if (f.x < 10) f.x = 10;
    }
    if (this.passoN === 2) {
      f.rec = 0; if (evs.some((k) => k.tipo === 'defende' && k.quem === 'e')) { this.ok = 1; return; }
      const vindo = f.est === 'golpe' && f.t < D.golpes.tampada.prep; if (e.est !== 'defesa') { this.dica = [['defender']]; if (vindo && f.t >= 1) this.lento = this.erros > 1 ? 0.012 : 0.12; }
      if (Math.abs(f.x - e.x) > 1.5 && f.est === 'parado' && e.est !== 'atordoado') { e.x = 7; f.x = 8.45; }
    }
    if (this.passoN === 3) {
      f.carregando = Math.max(f.carregando, 300); this.acertos += evs.filter((k) => k.tipo === 'acerto').length;
      if (this.acertos >= 3) { this.ok = 1; return; } this.dica = Math.abs(e.x - f.x) > 1.5 ? [['dir']] : [['riscar']]; if (f.x > 12) f.x = 12;
    }
  }
}

class AulaF {
  constructor() { this.luta = new Luta(7, { jogador: 'f' }); this.passoN = 0; this.montar(); this.lento = 1; this.dica = null; this.feito = false; }
  get titulo() { return ['Atire de longe', 'Feche o caminho', 'Quebre a defesa', 'O raio gigante'][this.passoN]; }
  get texto() { return this.passoN === 3 && this.luta.f.carregando ? 'Depois do raio, o laptop trava. Fique longe até ele voltar.' : ['Ele está longe. Acerte com o projétil.', 'Ele vai correr até você. Empilhe janelas no caminho.', 'Ele está na defesa. O empurrão passa por ela.', 'Ele se distraiu. Solte o raio gigante.'][this.passoN]; }
  montar() {
    const l = this.luta, e = l.e, f = l.f; this.t = 0; this.ok = 0; this.acertou = false;
    for (const o of [e, f]) { o.vida = D.vida; o.est = 'parado'; o.t = 0; o.golpe = null; o.vx = 0; o.y = 0; o.chao = null; o.dx = 0; o.intocavel = 0; o.combo = 0; }
    l.parede = l.rampa = l.degraus = l.abas = l.projetil = l.raio = l.faisca = null; l.congelado = 0; l.fimRound = null; l.travaPendente = false; e.rec = D.tinta.max; f.rec = 0; f.carregando = 0; f.fimRaioT = undefined; f.recMax = D.processamento.max;
    e.x = [4.5, 3.4, 6.4, 4][this.passoN]; f.x = [11.5, 11.5, 8.4, 11.5][this.passoN]; e.dir = 1; f.dir = -1;
  }
  comandoRival() {
    const c = vazio(), l = this.luta; if (this.ok) return c;
    if (this.passoN === 1 && l.abas?.lista.length && this.t % 200 > 4) { c.dir = true; c.correr = true; }
    if (this.passoN === 2) c.defender = true;
    return c;
  }
  depois(evs) {
    const l = this.luta, e = l.e, f = l.f, tem = (g) => evs.some((k) => k.tipo === 'acerto' && k.quem === 'e' && k.golpe === g); this.t++; l.relogio = D.round.ticks; this.lento = 1; this.dica = null;
    if (e.vida < 300) e.vida = D.vida; f.vida = D.vida; if (e.rec < 4) e.rec = D.tinta.max;
    if (this.ok) { if (++this.ok > (this.passoN === 3 ? 170 : 75)) { this.passoN++; if (this.passoN > 3) { this.feito = true; return; } this.montar(); } return; }
    if (this.passoN < 3) f.rec = Math.min(f.rec, 3); const livre = f.est !== 'golpe' && f.est !== 'abas' && f.est !== 'tela' && !f.carregando;
    if (this.passoN === 0) { if (tem('envio')) { this.ok = 1; return; } if (livre && !l.projetil) this.dica = [['desenhar']]; }
    if (this.passoN === 1) { if (tem('abas')) { this.ok = 1; return; } if (livre && !l.abas) { this.dica = [['baixo', 'desenhar']]; if (e.x > 5 && e.est === 'parado') e.x = 3.4; } }
    if (this.passoN === 2) { if (tem('empurra')) { this.ok = 1; return; } if (livre) this.dica = Math.abs(f.x - e.x) > 2.3 ? [['esq']] : [['marcar']]; if (Math.abs(f.x - e.x) > 4) { e.x = 6.4; f.x = 8.4; } }
    if (this.passoN === 3) { if (tem('tela')) this.acertou = true; if (this.acertou && f.carregando) { this.ok = 1; return; } if (livre && !this.acertou) this.dica = [['tela']]; if (Math.abs(f.x - e.x) < 5 && livre && !this.acertou) { e.x = 4; f.x = 11.5; } }
  }
}
export const novaAula = (lado) => (lado === 'f' ? new AulaF() : new AulaE());
