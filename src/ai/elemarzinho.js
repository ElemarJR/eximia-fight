// IA do Elemarzinho. Vê a luta com atraso, paga os mesmos custos e só aperta botões, como o jogador.
// A cada momento ela reconhece a situação, sorteia uma jogada pelos pesos do nível e executa a jogada até o fim.
import CFG from '../data/ia-elemarzinho.json' with { type: 'json' };
import { DADOS as D, criarSorteio, vazio } from '../sim/sim.js';
export { CFG as IA_E };

const SOLO = new Set(['parado', 'andar', 'agachado', 'correr', 'correrPrep']);
const AR = new Set(['ar', 'golpeAr', 'queda', 'lancado']);
const G = D.golpes, MEIO = D.corpo.largura / 2;
// o que cada jogada gasta de Tinta: sem isso ela nem entra no sorteio
const TINTA = { parede: D.parede.custo, rampa: D.rampa.custo, degraus: D.degrau.custo * 2 + 1, trincar: D.degrau.custo * 2 + 1, rolar: D.rolamento.custo, rolarPassa: D.rolamento.custo, mergulhar: G.pontoFinal.custo, cancelar: 0 };
// gestos do jogador que valem a pena lembrar
const GESTO = { tampada: 'perto', bicuda: 'perto', empurra: 'empurra', envio: 'envio' };

export class Elemarzinho {
  constructor(nivel = 'pleno', semente = 7, ajuste) {
    this.nivel = nivel; this.n = { ...CFG.niveis[nivel], ...ajuste }; this.r = criarSorteio(semente ^ 0x2c1b3c6d);
    this.licao = {}; this.gestos = []; this.zerar();
  }
  // a cada round esquece a luta, mas não o que aprendeu sobre o jogador
  zerar() { this.fotos = []; this.ato = null; this.t = 0; this.visto = new Set(); this.gestoAntes = ''; this.feitos = []; this.contas = []; this.travas = 0; this.travado = false; this.bloqueou = false; this.vidas = null; this.fk = null; this.rola = false; this.caiu = false; }

  // ---------- o que ela vê ----------
  fotografar(l) {
    const f = l.f, w = f.est === 'abas' ? [0.5, G.abas.janelas - 0.5].map((i) => f.x + f.dir * (G.abas.inicio + i * G.abas.espessura)) : null, a = w || (l.abas?.lista.length ? l.abas.lista.map((j) => j.x) : null);
    return { tick: l.tick, x: f.x, y: f.y, est: f.est, t: f.t, golpe: f.golpe, id: f.idGolpe || 0, dir: f.dir, salto: f.saltoN || 0, vx: f.est === 'andar' || f.est === 'ar' ? f.vx : 0, car: f.carregando, calor: f.recMax - f.rec, vida: f.vida, abas: a && { a: Math.min(...a), b: Math.max(...a) } };
  }
  olhar(l) {
    if (!l.congelado || !this.fotos.length) { this.fotos.push(this.fotografar(l)); if (this.fotos.length > 48) this.fotos.shift(); }
    const e = l.e, v = this.v = this.fotos[Math.max(0, this.fotos.length - 1 - this.n.atraso)]; this.idade = l.tick - v.tick;
    const px = Math.min(D.arena.largura - D.arena.margem, Math.max(D.arena.margem, v.x + v.vx * this.idade / 60 * 0.8));
    this.d = Math.abs(px - e.x); this.s = px > e.x ? 1 : -1; this.fr = this.s > 0 ? 'dir' : 'esq'; this.tr = this.s > 0 ? 'esq' : 'dir'; this.um = this.t % 2 === 0;
    this.costas = this.s > 0 ? e.x : D.arena.largura - e.x; this.lembrar(v);
  }
  lembrar(v) {
    const k = v.est === 'golpe' ? GESTO[v.golpe] : { defesa: 'defesa', bloqueado: 'defesa', abas: 'abas', tela: 'tela', saltoPrep: 'salto' }[v.est], m = k ? k + (v.est === 'golpe' ? v.id : v.est === 'saltoPrep' ? v.salto : '') : '';
    if (k && m !== this.gestoAntes) { this.gestos.push(k); if (this.gestos.length > CFG.memoria) this.gestos.shift(); } this.gestoAntes = m;
  }
  habito(k) { return this.gestos.length < 4 ? 0 : this.gestos.filter((x) => x === k).length / this.gestos.length; }
  // aprende com o resultado: a jogada que tirou vida ganha força naquela situação, a que custou vida perde
  aprender(l) {
    const e = l.e.vida, f = l.f.vida, a = this.vidas; this.vidas = [e, f]; if (a && this.chave && (e < a[0] || f < a[1])) this.contas.push([this.t + this.n.atraso, this.chave, (a[1] - f - (a[0] - e)) / 100]);
    while (this.contas.length && this.contas[0][0] <= this.t) { const [, k, x] = this.contas.shift(); this.licao[k] = Math.max(-2, Math.min(1.2, (this.licao[k] || 0) * 0.8 + x * 0.6)); }
  }

  // ---------- comando de cada passo ----------
  comando(l) {
    const c = vazio(), e = l.e; this.t++; this.olhar(l); this.aprender(l); for (const q of l.eventos) if ((q.tipo === 'acerto' || q.tipo === 'defende') && q.quem === 'f') { this.conf = q.tipo; this.confT = this.t; }
    if (l.faisca) return this.apararFaisca(c, l);
    if (l.congelado) { if (this.ato === 'defender') c.defender = true; if ((this.ato === 'combo' || this.ato === 'testar') && this.conf !== 'defende') c.riscar = this.um; return c; }
    if (e.est === 'lancado') return this.cair(c, e); this.caiu = false;
    // acabou de defender: responde antes que ele se recupere
    if (e.est === 'bloqueado') this.bloqueou = true; else if (this.bloqueou) { this.bloqueou = false; if (this.d < 2 && this.r() < this.n.contra) this.entrar('combo', 'contra'); }
    this.reagir(l, e, this.v); if (!this.ato) this.escolher(l, e, this.v); this.fazer(c, l, e, this.v); if (!this.ato) { this.escolher(l, e, this.v); this.fazer(c, l, e, this.v); } // emenda a próxima sem perder um passo
    if (e.est === 'ar') this.noAr(c, e, this.v); this.frear(c, e, this.v); return c;
  }
  // o mergulho desce em diagonal: só acerta se a distância combina com a altura
  mira(e) { return this.d > e.y - 2.2 && this.d < e.y + 1.1; }
  // todo salto pode virar ataque: mergulha em quem está ocupado, chuta ou risca quem espera embaixo
  noAr(c, e, v) {
    if (['mergulhar', 'rampa', 'voadora', 'trincar', 'degraus'].includes(this.ato)) return; if (this.saltoN !== e.saltoN) { this.saltoN = e.saltoN; this.ataca = this.r() < 0.25 + 0.7 * this.n.contra; this.comPe = this.r() < 0.6; } if (!this.ataca) return;
    const { d, um } = this, ocupado = v.car > 0 || v.est === 'tela' || v.est === 'abas' || (v.est === 'golpe' && v.golpe === 'envio'), desce = e.vy < 0; if (ocupado && desce && e.rec >= 1 && e.y > 0.9 && this.mira(e)) c.marcar = um; else if (desce && e.y < 1.5 && d < 1.75) c[this.comPe ? 'chutar' : 'riscar'] = um;
  }
  // não entra andando na barreira de janelas; só passa por cima, ou apaga
  frear(c, e, v) {
    const b = v.abas; if (!b || this.passa || !SOLO.has(e.est)) return; const x = this.barreira(e, v); if (x < -0.3 || x > this.n.freio) return;
    if (c[this.fr]) { c[this.fr] = false; c.correr = false; if (x < 0.75) c[this.tr] = true; } if (c.cima && e.est !== 'correr') c.cima = false;
  }
  apararFaisca(c, l) { const k = l.faisca; if (this.fk !== k) { this.fk = k; this.apertaEm = this.r() < this.n.faisca ? k.abre + 3 + Math.floor(this.r() * 15) : -1; } if (k.t === this.apertaEm) c.defender = true; return c; }
  cair(c, e) { if (!this.caiu) { this.caiu = true; this.ato = null; this.rola = this.r() < this.n.queda; } if (this.rola && e.t > e.dur - 8) { c.defender = true; c[e.dir > 0 ? 'esq' : 'dir'] = true; } return c; }

  // ---------- escolha ----------
  entrar(ato, situacao, extra) { this.ato = ato; this.k = 0; this.chega = 0; this.fase = 0; this.ate = 0; this.em = 0; this.lado = this.fr; this.alvo = 0; this.chave = situacao ? situacao + ' ' + ato : ''; if (extra) Object.assign(this, extra); if (situacao) { this.feitos.push(ato); if (this.feitos.length > 5) this.feitos.shift(); } }
  sortear(sit, l, e, pode) {
    const n = this.n, P = n.pesos[sit], L = [], C = CFG.contraHabito; let S = 0;
    for (const a in P) {
      if (e.rec < (TINTA[a] || 0) || (a === 'parede' && this.temParede(l)) || (a === 'rampa' && this.s * (this.v.x - e.x) + 1 < 2) || (pode && !pode(a))) continue;
      let w = P[a]; for (const h in C) if (C[h][a]) w *= 1 + n.memoria * Math.min(1, this.habito(h) * 1.8) * (C[h][a] - 1);
      w *= Math.exp(n.aprende * (this.licao[sit + ' ' + a] || 0)); const vezes = this.feitos.filter((x) => x === a).length; if (vezes > 1) w *= 0.6 ** (vezes - 1); L.push([a, w]); S += w;
    }
    if (!L.length) return 'mover'; if (this.r() < n.erro) return L[Math.floor(this.r() * L.length)][0]; let r = this.r() * S; for (const [a, w] of L) if ((r -= w) <= 0) return a; return L[0][0];
  }
  situacao(v) {
    if (v.est === 'lancado' || v.est === 'caido') return 'caido';
    if (v.abas && (v.abas.a - this.xe) * (v.abas.b - this.xe) > 0 && (v.abas.a - this.xe) * this.s > 0) return 'abas';
    const aberto = (v.est === 'golpe' && v.golpe === 'envio' && this.d < 2.3) || (v.est === 'golpe' && v.t > (G[v.golpe]?.prep || 0) + (G[v.golpe]?.exec || 0) - 2) || (v.est === 'abas' && v.t < 20) || v.est === 'pouso';
    if (aberto && this.d < 4) return 'aberto'; if (this.d < 2.8 && (v.est === 'defesa' || v.est === 'bloqueado')) return 'guarda';
    if (this.costas < 1.7 && this.d < 3) return 'canto'; return this.d < 2.1 ? 'perto' : this.d < 4.4 ? 'medio' : 'longe';
  }
  escolher(l, e, v) {
    if (!SOLO.has(e.est) || e.y > 0.05) { if (e.y > 0.05 && SOLO.has(e.est)) this.entrar('descer'); return; } this.xe = e.x;
    if (v.est === 'tela' && this.viuRaio === v.tick - v.t) return this.protegerDoRaio(l, e, Math.max(1, G.tela.prep - v.t - this.idade));
    // respiro entre as jogadas: anda, mede a distância e procura a brecha, em vez de ficar parado
    if (this.r() > this.n.ritmo) return this.entrar(this.r() < this.n.parado ? 'esperar' : 'mover', '', { ate: l.tick + 12 + Math.floor(this.r() * 30 * (1.4 - this.n.ritmo)) });
    const s = this.situacao(v), perdendo = l.relogio < 1200 && e.vida < v.vida; this.usar(this.sortear(s, l, e, perdendo ? (a) => !['mover', 'esperar', 'afastar'].includes(a) : null), s, l);
  }
  usar(a, s, l, chega) {
    const T = l.tick, r = this.r; if (a === 'seguir') return;
    const X = { defender: { ate: T + 16 + Math.floor(r() * 12) }, mover: { ate: T + 20 + Math.floor(r() * 26) }, esperar: { ate: T + 12 }, afastar: { ate: T + 14 + Math.floor(r() * 12), lado: this.tr }, correr: { ate: T + 50, alvo: 2.2 + r() * 1.2 }, colar: { ate: T + 46, alvo: 1.9 }, rolar: { em: T, lado: this.costas < 3 ? this.fr : this.tr }, rolarPassa: { em: T, lado: this.fr }, fintar: { alvo: 2.2 + r() * 0.5 } }[a] || {};
    if (chega !== undefined) { const c = T + chega; if (a === 'saltar') X.em = c - 21 + Math.floor(r() * 5); if (a === 'rolar' || a === 'rolarPassa') { X.em = c - 11 + Math.floor(r() * 5); X.lado = this.v.abas ? this.tr : this.fr; } if (a === 'defender') X.ate = c + 6; }
    this.entrar(a === 'rolarPassa' ? 'rolar' : a, s, X); this.chave = s + ' ' + a;
  }
  // o golpe foi defendido e a resposta vem: guarda ou sai de perto
  recolher(T) { if (this.r() < 0.55 + 0.4 * this.n.memoria * this.habito('perto') - 0.6 * this.habito('empurra')) this.entrar('defender', '', { ate: T + 24 }); else this.entrar(this.r() < 0.5 && this.costas > 2 ? 'saltarTras' : 'afastar', '', { ate: T + 14, lado: this.tr }); }
  // distância até a barreira de janelas que está entre os dois
  barreira(e, v) { const b = v.abas; return b ? (this.s > 0 ? b.a - e.x : e.x - b.b) : 99; }
  // toma distância, corre e salta: só o salto da corrida passa por cima
  passarPorCima(c, e, v) {
    const x = this.barreira(e, v); if (e.est === 'ar') { c[this.fr] = true; return true; } if (!v.abas || x < -0.4 || (v.abas.a - e.x) * (v.x - e.x) < 0) return false; this.passa = true;
    if (e.est !== 'correr' && e.est !== 'correrPrep' && x < 2.7 && this.costas > 0.9) { c[this.tr] = true; return true; } c[this.fr] = true; c.correr = true; if (e.est === 'correr' && x < 2.62) c.cima = this.um; return true;
  }
  // quem vive batendo de perto vai bater de novo: ergue a guarda, ou acerta antes, ao vê-lo entrar no alcance
  antecipar(T) { const h = this.habito('perto'); if (this.d > 2.25 || this.d < 0.9 || this.k % 6 !== 1 || this.r() > this.n.memoria * h * 0.7 || this.r() < this.habito('empurra')) return false; if (this.r() < 0.7) this.entrar('defender', 'espera', { ate: T + 22 }); else this.entrar(this.d < 1.8 ? 'testar' : 'chute', 'espera'); return true; }
  temParede(l) { return !!l.parede && (l.parede.x - l.e.x) * this.s > 0 && Math.abs(l.parede.x - l.e.x) < this.d; }
  // cada ataque novo é visto uma vez só; às vezes ela não percebe
  novo(k) { if (this.visto.has(k)) return false; this.visto.add(k); return this.r() >= this.n.distracao; }

  // ---------- reação ao que ele começou a fazer ----------
  reagir(l, e, v) {
    if (this.travado && !v.car) this.travas++; this.travado = v.car > 0; const decidido = (this.ato === 'punir' || this.ato === 'trincar') && v.car; if (decidido && this.k < 170) return;
    const livre = SOLO.has(e.est) || e.est === 'defesa', d = this.d, i = this.idade;
    if (v.car > 20 && livre && this.novo('trava' + this.travas)) { const resta = v.car - i, daTempo = 28 + 36 + Math.max(0, d - 4.5) / 7 * 60 < resta - 4; return this.usar(this.sortear('trava', l, e, (a) => (a !== 'trincar' && a !== 'mergulhar') || (daTempo && !v.abas)), 'trava', l); }
    if (v.est === 'golpe' && v.golpe === 'envio' && v.t < G.envio.prep) { const falta = G.envio.prep - v.t + 2 * d - i; if (falta > 3 && this.novo('e' + v.id)) { if (this.temParede(l)) return; if (d < 2 && falta > 9 && this.r() < this.n.contra) return this.entrar('combo', 'envio'); return this.usar(this.sortear('envio', l, e, (a) => a !== 'parede' || falta > D.parede.prep + 2), 'envio', l, falta); } }
    if (v.est === 'tela' && v.t < G.tela.prep) { const falta = G.tela.prep - v.t - i; if (this.novo('t' + (v.tick - v.t))) { if (e.y > 1) return this.entrar('descer'); this.viuRaio = v.tick - v.t; return this.protegerDoRaio(l, e, falta); } }
    if (v.est === 'abas' && v.t < 26 && d < 3.7 && livre && this.novo('j' + (v.tick - v.t))) return this.usar(this.sortear('janelas', l, e, (a) => (a !== 'combo' && a !== 'investir') || G.abas.prep - v.t - i > 9 + Math.max(0, d - 1.65) / 7 * 60), 'janelas', l);
    if (v.est !== 'golpe' || !livre || e.est === 'defesa' && v.golpe !== 'empurra') return;
    if (v.golpe === 'empurra' && d < 3.1 && v.t < 20 && this.novo('p' + v.id)) return this.usar(this.sortear('empurra', l, e), 'empurra', l);
    if ((v.golpe === 'tampada' || v.golpe === 'bicuda') && d < 2.5 && v.t < G[v.golpe].prep + 2 && this.novo('g' + v.id)) return this.usar(this.sortear('golpe', l, e), 'golpe', l);
  }

  protegerDoRaio(l, e, falta) {
    if (this.temParede(l)) return this.entrar('abrigar', 'tela', { ate: l.tick + Math.max(8, falta + 46) });
    const a = this.sortear('tela', l, e, (x) => (x !== 'cancelar' || Math.max(0, this.d - 1.7) / 7 * 60 + 26 < falta) && (x !== 'parede' || falta > D.parede.prep)); this.usar(a, 'tela', l, a === 'defender' ? falta + 44 : undefined);
  }

  // ---------- jogadas ----------
  fazer(c, l, e, v) {
    this.passa = false; if (!this.ato) return; const { fr, tr, um, d } = this, T = l.tick, chao = SOLO.has(e.est), fim = () => { this.ato = null; }, corre = () => { c[fr] = true; c.correr = true; }; this.k++; const k = this.k; if (k > 190) return fim();
    // golpe curto pedido de longe: dá os passos que faltam antes de bater
    const falta = { combo: 1.75, testar: 1.75, marcar: 2.1 }[this.ato]; if (falta && d > falta && k === 1 && chao && this.chega++ < 24 && v.est !== 'lancado') { this.k = 0; c[fr] = true; return; }
    switch (this.ato) {
      case 'esperar': if (T >= this.ate) fim(); return;
      // passos curtos em volta da distância que interessa: entra, para, sai, sem telegrafar a entrada
      case 'mover': {
        if (this.antecipar(T)) return;
        if (k === 1 || k % 17 === 0) { const x = 2.7 + (1 - Math.min(1, e.rec / 5)) * 1.6 + (this.habito('envio') > 0.3 ? 0.5 : 0) + (this.r() - 0.5) * 1.5, longe = d > x + 0.35, perto = d < Math.max(2.25, x - 0.35); this.rumo = this.r() < 0.07 ? '' : longe ? fr : perto && this.costas > 1.2 ? tr : this.r() < 0.5 ? fr : tr; }
        if (this.rumo) c[this.rumo] = true; if (this.rumo === fr && d > 6.2 && this.n.ritmo > 0.6) c.correr = true; if (T >= this.ate) fim(); return; }
      case 'afastar': c[tr] = true; if (T >= this.ate || this.costas < 0.7) fim(); return;
      case 'correr': case 'colar': if (d < this.alvo || T >= this.ate) return fim(); corre(); return;
      // finge a entrada: corre, freia e recua um passo, para o golpe dele passar no vazio
      case 'fintar': if (this.fase === 0) { if (d > this.alvo && k < 34) return corre(); this.fase = 1; this.em = T; } c[tr] = true; if (v.est === 'golpe' && v.golpe !== 'envio' && T - this.em > 8) return this.entrar('investir', 'aberto'); if (T - this.em > 16) fim(); return;
      case 'investir': if (d > 1.65) corre(); else return this.entrar('combo'), void (c.riscar = true); if (k > 44) fim(); return;
      case 'combo': if (k === 1) this.conf = ''; if (this.conf === 'defende') { if (this.r() < this.n.contra) return this.recolher(T); this.conf = ''; } if (e.golpe !== 'riscar3' || e.est !== 'golpe') c.riscar = um && v.est !== 'lancado'; if (e.est === 'golpe' && e.golpe === 'riscar3') this.fase = 1; if ((this.fase || k > 24) && e.est !== 'golpe') fim(); return;
      // risca uma vez e só continua se acertou; se ele defendeu, volta para a guarda
      case 'testar': { if (k === 1) this.conf = ''; if (this.conf === 'defende') return this.recolher(T); if (k > 3 && !this.conf) { if (e.est !== 'golpe') fim(); return; } c.riscar = um; if (k > 30 && e.est !== 'golpe') fim(); return; }
      case 'marcar': c.marcar = k < 4 && um; if (k > 4 && e.est !== 'golpe') fim(); return;
      // o Marcar alcança mais que a tampada: de 2,1 a 2,3 u ele acerta sem ser alcançado
      case 'marcarLonge': if (e.est === 'golpe') { if (e.t > 24) fim(); return; } if (d > 2.26) c[fr] = true; else if (d < 2.02 && this.costas > 0.8) c[tr] = true; else c.marcar = um; if (k > 46) fim(); return;
      case 'marcarCorre': case 'cancelar': if (e.est === 'golpe') { if (e.t > 24) fim(); return; } if (this.passarPorCima(c, e, v)) { if (k > 70) fim(); return; } if (d > 1.9) corre(); else c.marcar = um; if (k > 46 || (this.ato === 'cancelar' && v.est !== 'tela' && k > 25)) fim(); return;
      case 'chute': if (e.est === 'golpe') { if (e.t > 18) fim(); return; } if (d > 1.7) corre(); else c.chutar = um; if (k > 34) fim(); return;
      case 'rasteira': if (e.est === 'golpe') { if (e.t > 20) fim(); return; } if (d > 1.6) corre(); else { c.baixo = true; c.chutar = um; } if (k > 34) fim(); return;
      case 'defender': c.defender = true; if (T >= this.ate) { if (v.est === 'golpe' && v.golpe !== 'envio' && v.golpe !== 'empurra' && d < 2.5 && k < 60 && this.r() < this.n.contra) this.ate = T + 8; else fim(); } return;
      case 'rolar': if (T >= this.em) { c.defender = um || k > 2; c[this.lado] = true; if (e.est === 'rolar' || T > this.em + 9) fim(); } return;
      case 'saltar': if (T >= this.em) { c.cima = um; c[fr] = d > 3 && !v.abas; if (e.est === 'ar' || T > this.em + 10) fim(); } return;
      case 'saltarTras': c.cima = um; c[tr] = true; if (e.est === 'ar' || k > 10) fim(); return;
      case 'saltarSobre': c[fr] = true; if (chao) c.cima = um; if (e.est === 'ar' && e.t > 6) fim(); return;
      case 'mergulhar': if (k < 7) { c[fr] = true; c.cima = um; } else if (e.est === 'ar') { c[fr] = true; if (e.t > 12 && this.mira(e)) c.marcar = um; } if (k > 14 && (chao || e.est === 'recup')) fim(); return;
      case 'voadora': if (this.fase === 0) { if (d > 3.4 && k < 40) return corre(); this.fase = 1; } if (e.est === 'ar') { if (e.t > 18 && d < 1.9) c.chutar = um; this.fase = 2; } else if (this.fase === 1) { c[fr] = true; c.cima = um; } else if (chao) { if (d < 1.7 && this.r() < this.n.contra) return this.entrar('combo'); fim(); } return;
      case 'parede': c.desenhar = um; if (e.est === 'paredePrep' || k > 14) return this.entrar('abrigar', '', { ate: T + 40 }); return;
      // atrás da parede ela segura um instante e sai para atacar quando ele se abre
      case 'abrigar': if (!l.parede && k > 24) return fim(); if (l.parede && v.est !== 'tela' && !l.projetil) { const x = Math.abs(l.parede.x - e.x); if (k === 1 || x < 1.15 || this.costas < 0.9) this.rumo = x < 1.15 && this.costas > 0.9 ? tr : fr; else if (x > 1.9) this.rumo = fr; if (x > 1 || this.rumo === tr) c[this.rumo] = true; } if (T >= this.ate) fim(); return;
      case 'descer': c.baixo = true; if (e.y <= 0.01) fim(); return;
      case 'rampa': if (k < 5) { c[fr] = true; c.desenhar = um; } else if (e.est === 'ar') { if (e.t > 13 && this.mira(e)) c.marcar = um; } else if (e.y > 1.9 || (e.est === 'subir' && e.y > 1.4 && d < 4)) { c.cima = um; c[fr] = true; } else if (k > 18 && (chao || e.est === 'recup')) fim(); return;
      case 'sobreAbas': if (!this.passarPorCima(c, e, v)) return fim(); if (e.est === 'ar' && e.t > 22 && d < 3) c.marcar = um; if (k > 70 && chao) fim(); return;
      case 'apagarAbas': { const b = v.abas; if (!b) return fim(); const bd = Math.min(Math.abs(b.a - e.x), Math.abs(b.b - e.x)); if (bd > 1.35 + MEIO) { c[fr] = true; this.passa = true; } else c.marcar = um; if (k > 80 || (e.est === 'golpe' && e.t > 30)) fim(); return; }
      case 'punir': if (!v.car && k > this.n.atraso + 30) return fim(); if (this.passarPorCima(c, e, v)) return; if (d > 1.7) corre(); else c.riscar = um; if (v.est === 'lancado') fim(); return;
      // dois degraus e o Ponto Final do alto: é o golpe que trinca a tela
      case 'trincar': case 'degraus': {
        const F = this; if (F.fase === 0) { if (d > 4.9) return k > 70 ? fim() : corre(); F.fase = d < 2.6 ? 9 : 1; F.em = k; } if (F.fase === 9) { c[tr] = true; if (d > 2.8 || k - F.em > 34 || F.costas < 0.8) F.fase = 1; else return; }
        if (F.fase === 1) { c.baixo = true; c.desenhar = um; if ((l.degraus?.blocos.length || 0) >= 2) F.fase = 2; else if (e.rec < 1 && e.est !== 'degrauPrep') return fim(); if (k > 90) return fim(); } if (F.fase === 2) { c.cima = um; if (d > 2.2) c[fr] = true; if (e.est === 'ar') F.fase = 3; else if (chao && e.y < 0.05 && k > 60) return fim(); }
        if (F.fase === 3) { if (e.est === 'ar') { if (d > 1.6) c[fr] = true; else if (d < e.y - 2.2) c[tr] = true; if (e.t > 11 && this.mira(e)) c.marcar = um; } if (chao || e.est === 'recup') fim(); } return; }
      default: fim();
    }
  }
}
