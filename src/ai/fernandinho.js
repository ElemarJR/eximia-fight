// IA do Fernandinho. Vê a luta com atraso, paga os mesmos custos e só aperta botões, como o jogador.
import CFG from '../data/ia.json' with { type: 'json' };
import { DADOS as D, criarSorteio, vazio } from '../sim/sim.js';
export { CFG as IA };
const LIVRE = new Set(['parado', 'andar', 'agachado', 'defesa']);

export class Fernandinho {
  constructor(nivel = 'pleno', semente = 7, ajuste) {
    const n = ajuste ? { ...CFG.niveis[nivel], ...ajuste } : CFG.niveis[nivel]; this.nivel = nivel; this.tr = { ...CFG.troca, ...(n.troca || {}) };
    this.jeitos = [n, ...(n.estilos || []).map((e) => ({ ...n, ...e }))]; this.falhas = this.jeitos.map(() => 0); this.gestos = []; this.saldo = 0; this.mesmice = 0.5; this.depoisDe = {}; this.antes = ''; this.gesto = ''; this.vestir(0);
    this.r = criarSorteio(semente ^ 0x5f3759df); this.zerar(); }
  // Muda de jeito de lutar quando o jogador se repete: lê o que ele mais faz, procura no livro o padrão mais parecido
  // e veste o jeito que menos perde para aquilo. Se mesmo assim apanha, desconta a nota desse jeito e lê de novo. Vale para a partida toda.
  vestir(i) { this.jeito = i; this.n = this.jeitos[i]; this.h = { ...CFG.habitos, ...(this.n.habitos || {}) }; }
  mistura() { const g = CFG.gestos, q = g.map(() => 0); for (const k of this.gestos) { const i = g.indexOf(k[0]); if (i >= 0) q[i] += 1 / this.gestos.length; } return [...q, this.gestos.reduce((s, k) => s + Math.min(6, k[1]) / 12, 0) / (this.gestos.length || 1)]; }
  ler() {
    const L = this.n.livro; if (!L || this.gestos.length < this.tr.minimo || this.mesmice < this.n.repetido) return;
    const q = this.mistura(), ps = L.centros.map((w) => { let d = 0; for (let k = 0; k < q.length; k++) d += (w[k] - q[k]) ** 2; return Math.exp(-d / this.tr.nitidez) + 1e-9; }), tot = ps.reduce((s, x) => s + x, 0);
    const nota = (i) => ps.reduce((s, p, c) => s + p * L.perda[c][i], 0) / tot + this.tr.falha * this.falhas[i]; let b = this.jeito; for (let i = 0; i < this.jeitos.length; i++) if (nota(i) < nota(b) - this.tr.folga) b = i; if (b !== this.jeito) { this.vestir(b); this.saldo = 0; }
  }
  julgar(d) { this.saldo = Math.min(this.tr.credito, this.saldo + d); if (this.jeitos.length < 2 || this.saldo > -this.n.paciencia || this.mesmice < this.n.repetido) return; this.falhas[this.jeito]++; this.saldo = 0; this.ler(); }
  zerar() { this.fotos = []; this.plano = null; this.conta = 0; this.escolhas = []; this.ultEst = ''; this.espera = 0; this.pend = null; this.defAte = 0; this.t = 0; this.ultima = ''; this.preso = false; this.c = vazio(); this.px = 4; this.repete = 0; this.ocioso = 0; this.semAtacar = 0; this.defendeuEm = -999; this.trauma = {}; this.fila = []; this.contas = []; this.vAnt = null; }
  // aprende no round: o que ele fazia quando apanhou perde força, o que fazia quando acertou recupera. A lição também chega com o atraso do nível.
  aprender(l) {
    const f = l.f, e = l.e, a = this.plano?.acao, v = this.vAnt; this.vAnt = [f.vida, e.vida]; for (const k in this.trauma) this.trauma[k] *= 0.9985;
    if (v && a) { if (f.vida < v[0]) this.fila.push([this.t + this.n.atraso, a, 1]); if (e.vida < v[1]) this.fila.push([this.t + this.n.atraso, a, -0.6]); }
    // o jogador voltou a variar: volta ao jeito de sempre
    if (this.jeito && this.mesmice < this.n.repetido - this.tr.volta) { this.vestir(0); this.saldo = 0; }
    if (v && (f.vida < v[0] || e.vida < v[1])) this.contas.push([this.t + this.n.atraso, Math.max(0, v[1] - e.vida) - Math.max(0, v[0] - f.vida) * (f.carregando ? this.tr.travado : 1)]);
    while (this.contas.length && this.contas[0][0] <= this.t) this.julgar(this.contas.shift()[1]);
    while (this.fila.length && this.fila[0][0] <= this.t) { const [, k, d] = this.fila.shift(); this.trauma[k] = Math.min(3, Math.max(0, (this.trauma[k] || 0) + d)); }
  }
  receio(k) { return (this.n.aprende || 0) * (this.trauma[k] || 0); }
  // Só o que aparece na tela.
  fotografar(l) { const e = l.e; return { x: e.x, y: e.y, est: e.est, t: e.t, golpe: e.golpe, id: e.idGolpe || 0, dir: e.dir, vx: e.est === 'correr' ? e.dir * 7 : e.est === 'rolar' ? e.dx * 60 : e.vx, saltoN: e.saltoN || 0, vida: e.vida, tinta: e.rec, parede: l.parede && { x: l.parede.x, pontos: l.parede.pontos }, rampa: l.rampa && l.rampa.fase !== 'prep' ? { x: l.rampa.x, dir: l.rampa.dir, ponta: l.rampa.x + l.rampa.dir * l.rampa.cresce } : null, degraus: l.degraus ? l.degraus.blocos.length : 0, noChao: !['ar', 'golpeAr', 'mergulho', 'mergulhoPrep', 'queda', 'lancado'].includes(e.est) }; }
  comando(l) {
    // golpe defendido: ele só sabe depois do atraso, contado em quadros de verdade, com o congelamento do impacto
    this.real = (this.real || 0) + 1; if (l.eventos.some((k) => k.tipo === 'defende' && k.quem === 'e')) this.defendeuEm = this.real;
    const c = this.c, f = l.f; for (const k in c) c[k] = false; if (l.congelado > 0 && !l.faisca) return this.manter(c, l);
    this.t++; this.fx = f.x; this.aprender(l); this.fotos.push(this.fotografar(l)); if (this.fotos.length > 64) this.fotos.shift();
    const v = this.fotos[Math.max(0, this.fotos.length - 1 - this.n.atraso)]; this.v = v; this.lembrar(v);
    // onde ele deve estar agora, pelo movimento visto há alguns ticks
    this.px = Math.min(15.6, Math.max(0.4, v.x + (['correr', 'andar', 'ar', 'mergulhoPrep'].includes(v.est) ? v.vx * this.n.atraso / 60 * 0.9 : v.est === 'mergulho' ? v.vx / 60 * Math.min(this.n.atraso, v.y / 0.165) : v.est === 'rolar' ? v.vx * Math.min(this.n.atraso, 30 - v.t) / 60 : 0)));
    if (l.eventos.some((k) => k.tipo === 'acerto' && k.golpe === 'empurra') && this.r() < this.n.pressao) this.pend = { acao: 'envio', falta: -1 };
    if (this.pend && LIVRE.has(f.est)) { if (this.pend.falta < 0) this.pend.falta = CFG.esperaPressao; if (this.pend.falta-- > 0) return c; const a = this.pend.acao; this.pend = null; if (Math.abs(v.x - f.x) > 3) { this.plano = { acao: a, ate: this.t + 6 }; return this.executar(c, l); } }
    // paciência: quanto tempo está parado de graça e quanto tempo não ataca
    this.ocioso = f.est === 'parado' && !f.carregando ? this.ocioso + 1 : 0; this.semAtacar = ['golpe', 'abas', 'tela'].includes(f.est) || f.carregando ? 0 : this.semAtacar + 1;
    const livre = LIVRE.has(f.est), solto = livre && this.preso; const saiuDefesa = solto && this.presoEm === 'bloqueado';
    if (!livre) { this.preso = true; this.presoEm = f.est; } else this.preso = false;
    // ao se soltar, decide na hora: levantar e sair da defesa são previsíveis
    if (solto && !f.carregando && this.r() < this.n.perto) { this.conta = CFG.cadencia - 1; if (this.aoSoltar(l, v, saiuDefesa)) return this.executar(c, l); }
    // algo novo e perigoso apareceu: reage já, sem esperar a próxima decisão
    const alerta = v.est === 'golpe' ? 'g' + v.id : v.est === 'saltoPrep' ? 's' + v.saltoN : v.est === 'rolar' ? 'r' + v.t0 : v.est === 'degrauPrep' ? 'd' + v.degraus : v.est === 'mergulho' && v.y < 1.7 ? 'm' + v.saltoN : ''; if (alerta && alerta !== this.alertaAnt) this.conta = 0; this.alertaAnt = alerta;
    if (this.conta-- <= 0 && livre) { this.conta = CFG.cadencia - 1; this.escolher(l, v); }
    return this.executar(c, l);
  }
  // quanto mais o jogador repete, mais ele espera por aquilo
  chanceMergulho() { return this.n.mergulho + (1 - this.n.mergulho) * this.n.memoria * Math.min(1, this.habito('salto') * 1.3); }
  aoSoltar(l, v, saiuDefesa) {
    const f = l.f, d = Math.abs(this.px - f.x), q = this.r(), porCima = ['saltoPrep', 'ar', 'mergulhoPrep', 'mergulho'].includes(v.est) && Math.abs(v.x - f.x) < 5.2; if (d > 3 && !porCima) return false; let a;
    const desce = v.est === 'golpeAr' || v.est === 'pouso' || (v.est === 'ar' && v.t + this.n.atraso > 32); if (saiuDefesa && desce && d < 2.15 && q < this.n.castigo) a = 'tampada'; else if (saiuDefesa && !porCima && d >= 2 && d < 2.6 && q < this.n.castigo) a = 'empurra'; else if (porCima) { if (this.mergId !== v.saltoN) { this.mergId = v.saltoN; this.mergVe = this.r() < this.chanceMergulho(); } a = this.mergVe ? (this.r() < this.h.recuaMergulho * this.n.castigo && v.est !== 'mergulho' ? 'recuar' : 'defesa') : 'recuar'; } else if (this.presoEm === 'golpe') a = v.est === 'bloqueado' || (this.real - (this.defendeuEm ?? -999) >= this.n.atraso && this.real - this.defendeuEm < this.n.atraso + 24) ? (q < this.n.castigo ? 'defesa' : 'recuar') : d < 2.1 ? (['defesa', 'bloqueado'].includes(v.est) && q < this.h.golpeEmpurra ? 'empurra' : q < this.h.golpeTampada * (1 - (this.n.medo ?? 0) * this.n.memoria * this.habito('golpe')) ? 'tampada' : 'defesa') : null; else if (saiuDefesa) a = d < 2.15 && q < this.n.castigo ? 'tampada' : q < this.h.defendeDeNovo ? 'defesa' : 'empurra';
    else if (this.presoEm === 'atordoado' && this.r() < (this.h.tontoDefesa || 0)) a = 'defesa';
    else a = v.est === 'rolar' && v.t + this.n.atraso > 11 ? 'tampada' : d < 2.1 && q < this.h.levantaTampada * (1 - (this.n.medo ?? 0) * this.n.memoria * this.habito('golpe')) - 0.35 * this.n.memoria * Math.max(this.habito('salto'), this.habito('rolar')) ? 'tampada' : q < this.h.levantaDefesa ? 'defesa' : q < 0.92 ? 'saltarSobre' : 'recuar';
    if (!a) return false; if (a !== 'defesa' && this.r() < 0.3 * this.receio(a)) a = this.r() < 0.6 ? 'defesa' : 'recuar'; else if (a === 'defesa' && this.r() < 0.15 * this.receio(a)) a = 'recuar';
    if (a === 'defesa' && !porCima && f.recMax - f.rec <= 1) a = 'recuar'; this.plano = { acao: a, ate: this.t + (a === 'defesa' ? 26 : 8), ini: this.t }; if (a === 'defesa') this.conta = 24; return true;
  }
  manter(c, l) { if (this.plano?.acao === 'defesa') c.defender = true; return c; }
  // o que ele faz e de que distância; mesmice, de 0 a 1: quantas vezes a ação que veio depois é a mesma que tinha vindo depois daquela da outra vez
  reparar(v) {
    const k = v.est === 'golpe' ? ({ chute: 'riscar1', rasteira: 'riscar1' })[v.golpe] || v.golpe : { saltoPrep: 'salto', golpeAr: 'riscarAr', mergulhoPrep: 'mergulho', rolar: 'rolar', defesa: 'defesa', bloqueado: 'defesa', paredePrep: 'parede', degrauPrep: 'degrau', rampaPrep: 'rampa' }[v.est]; const m = v.est + (v.id || '') + (v.saltoN || '');
    if (!k || m === this.gesto || (k === 'defesa' && this.antes === 'defesa')) { if (!k) this.gesto = ''; return; } this.gesto = m;
    if (this.antes) { const q = this.depoisDe[this.antes]; if (q) this.mesmice += ((q === k ? 1 : 0) - this.mesmice) * this.tr.passo; this.depoisDe[this.antes] = k; } this.antes = k; this.gestos.push([k, Math.abs(v.x - this.fx)]); if (this.gestos.length > this.tr.janela) this.gestos.shift(); this.ler();
  }
  lembrar(v) { this.reparar(v); const k = v.est === 'golpe' ? 'golpe' : v.est === 'paredePrep' ? 'parede' : ['saltoPrep'].includes(v.est) ? 'salto' : v.est === 'rolar' ? 'rolar' : v.est === 'defesa' ? 'defesa' : ''; if (k && v.est !== this.ultEst) { this.escolhas.push(k); if (this.escolhas.length > CFG.memoriaTamanho) this.escolhas.shift(); } this.ultEst = v.est; }
  habito(k) { return this.escolhas.length < 4 ? 0 : this.escolhas.filter((x) => x === k).length / this.escolhas.length; }
  escolher(l, v) {
    const f = l.f, dv = Math.abs(v.x - f.x), d = Math.abs(this.px - f.x), perto = d < CFG.distancias.perto, longe = d > CFG.distancias.longe, N = {};
    const canto = Math.min(f.x, D.arena.largura - f.x) < 1.4, atras = (f.x < v.x ? -1 : 1), encurralado = canto && (f.x < 8 ? atras < 0 : atras > 0), eCanto = Math.min(v.x, D.arena.largura - v.x) < 1.6, vemPula = ['mergulho', 'mergulhoPrep', 'saltoPrep', 'ar'].includes(v.est) && dv < 5.2;
    const n = this.n, mem = (k) => 1 + CFG.memoriaEfeito * n.memoria * Math.min(1, this.habito(k) * 2.2), cheio = f.recMax - 2, sobra = f.recMax - f.rec;
    // defendendo com o golpe a caminho: não larga a guarda
    if (f.est === 'defesa' && this.plano?.acao === 'defesa' && v.est === 'golpe' && d < 2.6 && this.t - this.plano.ini < 70 && this.r() < n.perto) { this.plano.ate = this.t + 8; return; }
    if (f.carregando) {
      N.recuar = encurralado ? 0.1 : 1; N.saltarSobre = encurralado && d < 3.5 ? 0.9 : 0.08; N.saltarFora = d < 2.6 && !encurralado ? 0.3 : 0.02; N.esperar = 0.05 + (1 - n.ritmo) * 0.9;
    } else {
      const parede = v.parede && (v.parede.x - f.x) * (v.x - f.x) > 0 && Math.abs(v.parede.x - f.x) < dv + 0.5, dp = parede ? Math.abs(v.parede.x - f.x) : 99;
      const mergulho = v.est === 'mergulho' || v.est === 'mergulhoPrep', aereo = !v.noChao, correndo = v.est === 'correr' || v.est === 'correrPrep', topo = v.noChao && v.y > 1.2, saltou = v.est === 'saltoPrep' || v.est === 'ar';
      const vemPorCima = (mergulho || saltou) && dv < 5.2 && !(v.est === 'ar' && v.vx * (f.x - v.x) < 0);
      const ataquePerto = v.est === 'golpe' && d < 2.4, exposto = v.est === 'recup' || v.est === 'pouso' || (v.est === 'golpe' && v.golpe === 'marcar' && v.t + n.atraso > 21) || v.est === 'quebrada' || (v.est === 'rolar' && v.t + n.atraso > 12) || (v.est === 'mergulho' && v.y / 0.165 < n.atraso - 2), guarda = v.est === 'defesa' || v.est === 'bloqueado';
      this.aberto = exposto;
      const atrasNoPlacar = f.vida < v.vida && l.relogio < 1500;
      N.envio = l.projetil ? 0 : longe ? 0.9 : d > 3.4 ? 0.42 : 0.02; if (aereo) N.envio *= 0.45; if (topo && !v.degraus) N.envio *= 0.15; if (v.degraus && !l.projetil && (v.y > 0.5 || v.est === 'degrauPrep')) N.envio = d > 1.9 ? 1.5 : 0.5; if (guarda) N.envio *= 0.6; if (correndo && d > 4) N.envio += 0.25;
      N.tela = longe ? 0.34 : d > 4.5 ? 0.12 : 0; if (d > 4 && v.tinta < 3) N.tela += 0.45; if (topo && d > 3 && !v.degraus) N.tela += 0.85; if (v.est === 'caido' && d > 4) N.tela += 0.3; if (eCanto && d > 5) N.tela += 0.2; if (f.vida > v.vida) N.tela *= CFG.vantagemTela; if (n.telaPerto !== undefined && d < 7.5 && !['lancado', 'caido'].includes(v.est)) N.tela *= n.telaPerto;
      N.abas = l.abas ? 0 : d > 2.6 && d <= 7 ? 0.36 : 0.02; if (correndo && dv > 3 && dv < 8 && !l.abas) N.abas += 0.6; N.abas *= 2 - mem('salto');
      N.tampada = d < 2 ? 0.62 : correndo && d < 3.1 ? 0.6 + 0.6 * n.perto : 0; if (exposto && d < 2.3) N.tampada += 1.6 * n.castigo; if (v.degraus && v.y > 0.5 && d < 2) N.tampada += 1.2; if (guarda && d < 2.1) N.tampada += 0.45;
      N.empurra = d < 2.5 ? 0.3 : 0; if (d < 2.6 && guarda) N.empurra += 1.0; if (parede && dp < 1.9) N.empurra = 1.1; N.empurra *= mem('parede') * mem('defesa'); if (aereo) N.empurra *= 0.2; if (ataquePerto) N.empurra *= 0.3;
      N.bicuda = (d < 2.3 && v.noChao ? 0.34 : 0) + (exposto && d < 2.4 ? 0.7 * n.castigo : 0) + (encurralado && d < 2.3 ? 0.35 : 0); if (guarda) N.bicuda *= 0.6; if (ataquePerto) N.bicuda *= 0.35; if (parede && dp < 1.7) N.bicuda = 0.5;
      N.defesa = perto ? 0.42 : 0.02; if (ataquePerto && !exposto) N.defesa += 0.7 + 0.9 * n.perto; if (correndo && d < 3) N.defesa += 0.5 * n.perto; N.defesa *= mem('salto') * mem('golpe'); if (guarda) N.defesa *= 0.3; if (v.degraus && v.y > 0.5 && d < 4.8) { N.defesa += 0.9 * n.perto; N.recuar = 0.5; }
      // ele está desenhando perto daqui: o desenho derruba, então interrompe ou levanta a guarda
      const desenha = (v.est === 'paredePrep' || v.est === 'degrauPrep') && d < 2.2 || v.est === 'rampaPrep' && d < 5.5;
      if (desenha) { N.defesa += 0.6 + 1.2 * n.perto; if (d < 2.1) N.tampada += 1.2 * n.castigo; }
      // rampa no caminho: é madeira maciça, e o golpe rápido quebra
      const pr = v.rampa && v.noChao && (v.rampa.ponta - f.x) * (v.x - f.x) >= 0 ? Math.abs(v.rampa.ponta - f.x) : 99; if (pr < 1.5) { N.tampada += 0.9; N.bicuda += 0.3; }
      if (vemPorCima && !(v.est === 'mergulho' && v.y / 0.165 < n.atraso - 2)) { if (this.mergId !== v.saltoN) { this.mergId = v.saltoN; this.mergVe = this.r() < this.chanceMergulho(); } if (f.est === 'defesa') this.mergVe = true; if (this.mergVe) { N.defesa = 2.6 - (mergulho ? 0 : 0.6); N.recuar = 0.9; } else N.defesa = 0.05; }
      N.recuar = (N.recuar || 0) + (encurralado ? 0 : perto ? 0.34 : longe ? 0.04 : 0.34); if (encurralado) N.recuar = 0;
      N.aproximar = parede ? 0.7 * mem('parede') : longe ? 0.1 : 0.1; if (guarda && d > 2.3) N.aproximar += 0.55 * mem('defesa'); if (atrasNoPlacar) { N.aproximar += 0.5; N.recuar *= 0.3; } if (eCanto && d > 3) N.aproximar += 0.2;
      N.saltarSobre = encurralado && d < 3.2 ? 0.6 : perto ? 0.05 : 0.01; N.esperar = 0.08;
      if (parede) { N.envio *= 0.2; N.tela *= 0.25; }
      if (f.vida < D.vida * CFG.apressado) { N.envio *= 1.25; N.tampada *= 1.2; N.recuar *= 0.7; }
      const cuid = (f.vida < D.vida * CFG.apressado || atrasNoPlacar) ? n.cuidado * 0.6 : n.cuidado;
      if (f.rec >= cheio) { for (const k of ['envio', 'abas', 'empurra']) N[k] *= 1 - cuid; N.tela *= 1 - cuid * 0.3; N.recuar += encurralado ? 0 : 0.7 * cuid; if (!vemPorCima) N.defesa *= 1 - 0.4 * cuid; if (vemPorCima && sobra <= 3) N.recuar += 1.8 * cuid; }
      N.esperar += (1 - n.ritmo) * 1.1;
      if (this.repete >= 2 && N[this.ultima]) N[this.ultima] *= 0.45;
    }
    if (!f.carregando) {
      // impaciência: sem atacar há muito tempo, os ataques ganham peso e recuar perde
      const pr = Math.min(1.5, Math.max(0, (this.semAtacar - n.espera) / 120)); if (pr) { for (const k of ['envio', 'abas', 'tampada', 'empurra', 'bicuda', 'tela']) if (N[k]) N[k] *= 1 + pr; N.recuar *= 1 - pr * 0.5; N.aproximar += 0.5 * pr; }
      // parado de graça por tempo demais: faz alguma coisa
      if (this.ocioso > n.parada) { N.esperar = 0; if (v.est !== 'golpe') N.defesa *= 0.3; N.aproximar += 0.3; }
      // parede no caminho: de onde o empurrão a alcança, quebra; de mais longe, chega até lá
      const pa = v.parede && (v.parede.x - f.x) * (v.x - f.x) > 0 ? Math.abs(v.parede.x - f.x) : 0; if (pa) { if (pa < 1.95 && pa > 0.4) { N.empurra = Math.max(N.empurra, 1.1 + n.quebra); N.tampada *= 0.5; } else if (pa < 6) N.aproximar += n.quebra * 0.5; }
      // vem caindo do salto: o golpe rápido encontra o pouso
      if (v.est === 'golpeAr' || (v.est === 'ar' && v.t + n.atraso > 36 && v.t + n.atraso < 58)) { if (d < 2.3) N.tampada += 1.4 * n.castigo; }
      // distância certa da Tampada: alcança 2,0 u entre centros, e o Riscar dele, 1,75
      if (n.regua && !this.aberto && v.noChao) { if (d > 1.7 && d < 2.05) N.tampada *= 1 + n.regua; else if (d <= 1.7) { N.tampada *= 1 - 0.5 * n.regua; N.defesa *= 1 + 0.4 * n.regua; } }
      // Marcar de longe: o empurrão ignora a guarda e alcança quase igual
      if (v.golpe === 'marcar' && v.est === 'golpe' && d < 2.7 && v.t + n.atraso > 20) N.empurra += 1.2 * n.castigo;
    }
    // o relógio está acabando: vai para cima, ganhando ou perdendo
    if (n.pressa && !f.carregando && l.relogio < CFG.fimDoRound) { const q = 1 + n.pressa * (1 - l.relogio / CFG.fimDoRound); for (const k of ['tampada', 'empurra', 'bicuda', 'envio', 'abas', 'tela']) if (N[k]) N[k] *= q; N.aproximar += 0.35 * (q - 1); N.recuar /= q; N.esperar /= q; }
    if (n.pesos) for (const k in n.pesos) if (N[k]) N[k] *= n.pesos[k];
    // ajustes por situação: parede no caminho, jogador fechado na defesa
    if (vemPula && !f.carregando) for (const k in n.situacao?.mergulho || {}) if (N[k]) N[k] *= n.situacao.mergulho[k];
    if (n.situacao && !f.carregando) for (const [q, ha] of [['parede', !!v.parede], ['guarda', v.est === 'defesa' || v.est === 'bloqueado']]) if (ha) for (const k in n.situacao[q]) if (N[k]) N[k] *= n.situacao[q][k];
    if (!f.carregando) for (const k in N) N[k] /= 1 + 0.6 * this.receio(k);
    let lista = Object.entries(N).filter(([, x]) => x > 0).map(([k, x]) => [k, x * (0.85 + 0.3 * this.r())]).sort((a, b) => b[1] - a[1]);
    let a; if (this.r() < n.erro) { const p0 = lista.filter(([, x]) => x > 0.07), p = p0.length ? p0 : lista; a = p[Math.floor(this.r() * Math.min(6, p.length))][0]; } else { lista = lista.slice(0, 3); const p = lista.map(([, x], i) => x * x * [1, 0.45, 0.25][i]), s = p.reduce((q, w) => q + w, 0); let r = this.r() * s; a = lista[0][0]; for (let i = 0; i < p.length; i++) { r -= p[i]; if (r <= 0) { a = lista[i][0]; break; } } }
    if (['envio', 'tela', 'abas', 'tampada', 'empurra', 'bicuda'].includes(a)) { this.repete = a === this.ultima ? this.repete + 1 : 0; this.ultima = a; }
    const dur = { recuar: 14, aproximar: 12, esperar: 8 + Math.floor((1 - n.ritmo) * 34), defesa: 18, saltarSobre: 8, saltarFora: 8 }[a] ?? 5;
    if (a === 'defesa' && !f.carregando && ['saltoPrep', 'ar', 'mergulhoPrep'].includes(v.est)) { this.plano = { acao: a, ate: this.t + 34, ini: this.t }; this.conta = 30; return; }
    if (a === 'envio' && n.memoria && this.habito('rolar') > 0.3 && this.r() < 0.5) { this.pend = { acao: 'envio', falta: 10 }; a = 'esperar'; }
    this.plano = { acao: a, ate: this.t + dur, ini: this.t }; if (dur > CFG.cadencia) this.conta = dur - 1;
  }
  executar(c, l) {
    const p = this.plano; if (p?.acao === 'defesa' && this.t - p.ini < 80 && this.r() < 0.5 + this.n.perto) { const v = this.v, a = v.est === 'golpe' || ['saltoPrep', 'ar', 'mergulhoPrep', 'mergulho'].includes(v.est); if (a && Math.abs(v.x - l.f.x) < 4.5) { p.ate = Math.max(p.ate, this.t + 4); if (this.conta < 3) this.conta = 3; } }
    if (!p || this.t > p.ate) return c; const f = l.f, para = this.v.x > f.x ? 'dir' : 'esq', fora = para === 'dir' ? 'esq' : 'dir', um = this.t % 2 === 0;
    switch (p.acao) {
      case 'envio': c.desenhar = um; break; case 'tela': c.tela = um; break; case 'abas': c.baixo = true; c.desenhar = um; break;
      case 'tampada': c.riscar = um; break; case 'empurra': c.marcar = um; break; case 'bicuda': c.chutar = um; break; case 'defesa': c.defender = true; break;
      case 'recuar': c[fora] = true; break; case 'aproximar': c[para] = true; break;
      case 'saltarSobre': c[para] = true; c.cima = true; break; case 'saltarFora': c[fora] = true; c.cima = true; break;
    } return c;
  }
}
