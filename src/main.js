import { Luta, vazio, DADOS as D } from './sim/sim.js';
import { Fernandinho, IA } from './ai/fernandinho.js';
import { Elemarzinho, IA_E } from './ai/elemarzinho.js';
import { Robo } from './ai/robos.js';
import { Cena } from './view/cena.js';
import { tocar, acordar, preparar, volumes, musica, abaixar } from './view/som.js';
import { DURA, SONS } from './view/abertura.js';
import { Entradas, ACOES, teclaDe, botaoDe } from './entradas.js';
import { op, guardar } from './opcoes.js';
import { novaAula } from './aula.js';
const ABRE = Math.round(DURA * 60); // cena de abertura, em passos

const $ = (i) => document.getElementById(i);
const PASSO = 1000 / 60;
const XIS = '<svg class="x" viewBox="0 0 10 10"><path d="M1 1 9 9M9 1 1 9" stroke="#fff" stroke-width="2.6"/></svg>';
const TELAS = ['menu', 'lado', 'adversario', 'tutorial', 'fim', 'pausa', 'opcoes', 'comandos', 'medida'];
const NOME = { e: 'Elemarzinho', f: 'Fernandinho' }, OUTRO = { e: 'f', f: 'e' };
// o que mais tirou vida, e o que fazer da próxima vez. O primeiro item junta os golpes que contam como um só
const RESPOSTA = { e: {
  bicuda: ['O chute', (k) => `Ele empurra para longe, mas é lento. Defenda com ${k('defender')} ou acerte antes com ${k('riscar')}.`],
  tampada: ['O golpe de perto', (k) => `Segure ${k('defender')} e responda com ${k('riscar')} assim que soltar.`],
  empurra: ['O empurrão', (k) => `Ele ignora a defesa. Role com ${k('defender')}+direção, ou salte.`],
  envio: ['O projétil', (k) => `Salte com ${k('cima')}, ou faça uma parede com ${k('desenhar')}.`],
  abas: ['A barreira de janelas', (k) => `Passe por cima correndo: ${k('correr')}+${k('dir')} e ${k('cima')}.`],
  tela: ['O raio gigante', (k) => `Quando a janela crescer, faça uma parede com ${k('desenhar')}.`],
  'estilhaço': ['A madeira da sua parede', () => 'Ele empurra a parede em cima de você. Fique a mais de um passo dela.'],
}, f: {
  riscar1: ['A sequência de riscos', (k) => `Segure ${k('defender')} e responda com ${k('riscar')} assim que soltar.`, ['riscar2', 'riscar3', 'riscarAr']],
  marcar: ['O golpe forte', (k) => `É lento. Acerte antes com ${k('riscar')}, ou segure ${k('defender')}.`],
  chute: ['O chute', (k) => `Segure ${k('defender')} e responda com ${k('marcar')}.`, ['rasteira']],
  voadora: ['O chute no ar', (k) => `Quando ele saltar, segure ${k('defender')}.`],
  pontoFinal: ['O mergulho', (k) => `Quando ele saltar, segure ${k('defender')}. Com o laptop travado, saia de baixo.`],
  parede: ['O desenho', (k) => `Parede, rampa e degraus derrubam quem está na frente. Quando ele começar a desenhar, acerte antes com ${k('riscar')}, ou segure ${k('defender')}.`, ['rampa', 'degrau']],
} };
const AULA = { e: 'aula', f: 'aulaF' };
const NOME_ROUND = ['Diagnóstico', 'Proposta', 'Entrega'];

function principal() {
  const cena = new Cena($('jogo')), ent = new Entradas();
  // modo: menu, luta, fim. tipo: duelo, aula, treino, medir
  let modo = 'menu', tipo = 'duelo', luta = null, ia = null, robo = null, aula = null, medida = null;
  let nivel = op.nivel, semente = 1, ant, acum = 0, ult = 0, tempo = 0, pausado = false, lentoAte = 0, inicio = 0, deEntrada = false;
  let lado = 'e', depois = 'lutar', grava = [], ensinouFaisca = 0, telaAberta = 'menu', voltarPara = 'menu', trocando = null;
  const treino = { f: 'parado', t: 0 };
  const TREINO = { e: [['parado', 'Parado'], ['defende', 'Defende'], ['envio', 'Projétil'], ['abas', 'Janelas'], ['tela', 'Raio'], ['empurra', 'Empurrão'], ['ia', 'Luta']], f: [['parado', 'Parado'], ['defende', 'Defende'], ['riscar', 'Riscar'], ['salto', 'Mergulho'], ['parede', 'Parede'], ['corre', 'Corre'], ['ia', 'Luta']] };

  // ---------- telas ----------
  function mostrar(id) {
    for (const t of TELAS) $(t).style.display = t === id ? 'flex' : 'none';
    document.body.classList.toggle('luta', modo === 'luta' && !id); telaAberta = id; const b = id && $(id).querySelector('[data-foco]'); if (b) b.focus({ preventScroll: true }); else if (!id) $('jogo').focus();
    $('hud').style.display = modo === 'luta' ? 'block' : 'none'; infoAula();
    cena.toque = ent.usaToque; $('tq').style.display = modo === 'luta' && !id && ent.usaToque ? 'block' : 'none';
  }
  // os textos somem pelo relógio do jogo, não pelo do computador: valem igual ao vivo, passo a passo e na filmagem
  let msgAte = 0, avisoAte = 0;
  function dizer(html, ms) { const m = $('msg'); m.innerHTML = html; m.style.opacity = 1; msgAte = tempo + ms / 1000; }
  function avisar(html, ms) { const a = $('aviso'); a.innerHTML = html; a.style.opacity = 1; avisoAte = tempo + ms / 1000; }
  function vencerTextos() { if (msgAte && tempo > msgAte) { msgAte = 0; $('msg').style.opacity = 0; } if (avisoAte && tempo > avisoAte) { avisoAte = 0; $('aviso').style.opacity = 0; } }
  const TOQUE = { e: { riscar: 'Riscar', marcar: 'Marcar', desenhar: 'Desenhar' }, f: { riscar: 'Tampada', marcar: 'Empurrar', desenhar: 'Projétil', tela: 'Raio' } };
  const TRACO = { desenhar: 'M3 12h11M10 7l5 5-5 5M18 6v12M21 9v6', marcar: 'M3 12h9M8 7l5 5-5 5M15 4h5v16h-5', riscar: 'M4 17l13-9 3 4-13 9zM5 8l3 2M10 4l2 3' };
  const icone = (acao, q = lado) => ent.usaToque ? `<kbd>${TOQUE[q][acao] || { esq: '←', dir: '→', cima: 'Saltar', baixo: '↓', correr: '→→', chutar: 'Chutar', defender: 'Defender' }[acao]}</kbd>` : `<kbd>${teclaDe(acao)}</kbd>`;
  const combo = (lista) => lista.map((g) => g.map((a) => icone(a)).join('+')).join('<i>depois</i>');

  // ---------- começo de luta ----------
  const foto = () => ({ e: { x: luta.e.x, y: luta.e.y }, f: { x: luta.f.x, y: luta.f.y } });
  function limparTela() { msgAte = avisoAte = 0; $('msg').style.opacity = 0; $('aviso').style.opacity = 0; $('dica').style.opacity = 0; $('cartao').style.display = 'none'; }
  const rival = (n, s) => (lado === 'f' ? new Elemarzinho(n, s) : new Fernandinho(n, s));
  // veste a tela com o lado escolhido: marca no placar, botões de toque e o que o adversário faz no treino
  function vestirLado(q) {
    lado = q; document.body.classList.toggle('lado-f', q === 'f'); for (const k of ['e', 'f']) $('voce-' + k).textContent = k === q ? 'Você' : '';
    for (const a in TOQUE.f) { const b = $('tbt').querySelector(`[data-a=${a}]`); b.lastChild.data = TOQUE[q][a] || TOQUE.f[a]; const p = b.querySelector('path'); p.dataset.e ??= p.getAttribute('d'); p.setAttribute('d', (q === 'f' && TRACO[a]) || p.dataset.e); }
    treino.f = 'parado'; $('treino').innerHTML = `<span>${NOME[OUTRO[q]]}</span>` + TREINO[q].map(([k, t]) => `<button data-t="${k}" aria-pressed="${k === 'parado'}">${t}</button>`).join('');
  }
  // quem escolhe a luta antes de o palco ficar pronto espera por ele numa tela, sem travar
  let pronto = false, aoAprontar = null, ensaio = 0; const respiro = () => new Promise((ok) => setTimeout(ok));
  function quandoPronto(f) { if (pronto || window.__captura) { if (pronto) cena.vezAq++; return f(); } aoAprontar = f; mostrar(null); $('preparo').style.display = 'flex'; }
  function comecar(n, s, t = 'duelo', q = op.lado) {
    if (t !== 'medir') { if (medida) fecharMedida(); robo = null; }
    vestirLado(q); tipo = t; nivel = n; semente = s ?? (Date.now() % 1e9); luta = new Luta(semente, { jogador: q }); ia = rival(n, semente); aula = null; grava = [];
    modo = 'luta'; pausado = false; limparTela(); cena.mostrarCaixas = t === 'treino'; $('dbg').style.display = 'none'; $('treino').style.display = t === 'treino' ? 'flex' : 'none'; $('tempo').style.visibility = t === 'treino' ? 'hidden' : 'visible';
    mostrar(null); novo();
  }
  function comecarAula() {
    const escolhido = nivel; comecar('junior', 7, 'aula'); nivel = escolhido; aula = novaAula(lado); luta = aula.luta; ant = foto(); inicio = 40; cena.modoCam = 'luta'; cena.st.texto = false;
    $('tempo').style.visibility = 'hidden'; $('pular').style.display = 'block'; dizer(`Tutorial<small>${aula.titulo}</small>`, 1300); infoAula();
  }
  function infoAula() { const v = tipo === 'aula' && aula && !aula.feito && modo === 'luta', i = $('info'); i.style.display = v && !pausado ? 'block' : 'none'; $('hud').classList.toggle('sem', !!v); if (v) i.innerHTML = `<div class="cab"><strong>Tutorial</strong>Passo ${aula.passoN + 1} de 4<span class="bar">${[0, 1, 2, 3].map((q) => `<u class="${q < aula.passoN ? 'on' : q === aula.passoN ? 'at' : ''}"></u>`).join('')}</span></div><p>${aula.texto}</p>`; }
  function fimAula() { setTimeout(infoAula); op[AULA[lado]] = true; guardar(); $('pular').style.display = 'none'; comecar(nivel); }
  function novo() {
    const r = luta.partida.round, primeira = r === 1 && tipo === 'duelo' && !window.__agente; ant = foto(); ia.zerar(); acum = 0; $('cartao').style.display = 'none'; $('pular').style.display = 'none'; cena.st.fim = false; cena.reiniciar(r === 1); if (primeira || tipo !== 'duelo' || r === 1) cena.palco.placar(null);
    if (primeira && !op.movimento) { cena.modoCam = 'entrada'; cena.tAb = 0; inicio = ABRE + 78; cena.st.texto = true; deEntrada = true; } else { cena.modoCam = 'luta'; inicio = tipo === 'treino' ? 10 : 78; cena.st.texto = false; deEntrada = false; } hudVisivel();
    if (tipo === 'duelo' && !primeira || (primeira && op.movimento)) anunciar(); if (tipo !== 'medir') musica(Math.min(3, r)); hud(true);
  }
  let toqueAb = false; addEventListener('pointerdown', () => { toqueAb = cena.modoCam === 'entrada'; });
  function hudVisivel() { document.body.classList.toggle('ent', deEntrada); document.body.classList.toggle('abre', deEntrada); toqueAb = false; }
  function anunciar() { const r = luta.partida.round; dizer(`${NOME_ROUND[Math.min(2, r - 1)]}<small>Round ${r}</small>`, 1050); }
  function pausar(p) { if (modo !== 'luta' || tipo === 'medir') return; pausado = p; ent.limpar(); if (p) { $('rcmd').innerHTML = grupos(lado).flatMap((g) => g.l).filter(([a]) => ['Saltar', 'Riscar', 'Marcar', 'Kickoff', 'Rasteira', 'Parede', 'Rampa', 'Defender', 'Rolar', 'Tampada', 'Empurrão', 'Chute', 'Projétil', 'Janelas', 'Raio gigante'].includes(a)).map(([a, b]) => `<div><b>${a}</b><span>${b}</span></div>`).join(''); $('reco').textContent = tipo === 'aula' ? 'Recomeçar o tutorial' : tipo === 'treino' ? 'Recomeçar o treino' : 'Recomeçar a luta'; mostrar('pausa'); } else mostrar(null); }
  function casa() { modo = 'menu'; luta = null; aula = null; robo = null; cena.mostrarCaixas = false; $('dbg').style.display = 'none'; $('treino').style.display = 'none'; $('pular').style.display = 'none'; limparTela(); musica(0); cena.palco.placar(null); cena.tc = 0; cena.st.fim = false; mostrar('menu'); }

  // ---------- um passo da luta ----------
  function comandoTreino() {
    const c = vazio(), f = luta.f, t = treino.t++; if (treino.f === 'ia') return ia.comando(luta); if (treino.f === 'defende') { c.defender = true; return c; }
    if (lado === 'f') {
      const e = luta.e, d = Math.abs(e.x - f.x), para = f.x > e.x ? 'dir' : 'esq', fora = para === 'dir' ? 'esq' : 'dir', um = t % 2 === 0;
      if (treino.f === 'riscar') { if (d > 1.65) c[para] = true; else if (t % 100 < 40) c.riscar = um; } if (treino.f === 'parede' && !luta.parede && t % 60 === 0) c.desenhar = true;
      if (treino.f === 'salto') { if (e.est === 'ar') { c[para] = true; if (e.t > 13) c.marcar = um; } else if (d > 4) c[para] = true; else if (t % 110 > 80) { c[para] = d > 1.4; c.cima = um; } else if (d < 2.5) c[fora] = true; }
      if (treino.f === 'corre') { const ida = t % 300 < 170; c[ida ? para : fora] = ida ? d > 2.2 : d < 7; c.correr = ida && d > 2.2; } return c;
    }
    const livre = f.est === 'parado' && !f.carregando; if (!livre || t % 110 !== 40) return c;
    if (treino.f === 'envio') c.desenhar = true; if (treino.f === 'abas') { c.baixo = true; c.desenhar = true; } if (treino.f === 'tela') c.tela = true; if (treino.f === 'empurra') c.marcar = true; return c;
  }
  function tick() {
    if (inicio > 0) { inicio--; const c = ent.ler(); if (cena.modoCam === 'entrada') { cena.tAb = (ABRE + 78 - inicio) / 60; for (const [q, n] of SONS) if (Math.round(q * 60) === ABRE + 78 - inicio) tocar({ tipo: n }); if (inicio <= 78) cena.modoCam = 'luta'; if (toqueAb && inicio < ABRE + 55) { cena.modoCam = 'luta'; inicio = 78; } } if (cena.modoCam === 'entrada' && inicio < ABRE + 55 && (c.riscar || c.marcar || c.desenhar || c.defender || c.cima)) { cena.modoCam = 'luta'; inicio = 78; } if (tipo === 'duelo') { if (deEntrada && inicio === ABRE + 78 - 66) cena.st.texto = false; if (inicio === 77 && deEntrada) { deEntrada = false; cena.st.texto = false; hudVisivel(); anunciar(); } if (inicio === 12) dizer('Pauta aberta!', 650); } return; }
    ant = foto(); const meu = robo ? robo.comando(luta) : ent.ler(), dele = tipo === 'aula' ? aula.comandoRival() : tipo === 'treino' ? comandoTreino() : ia.comando(luta), [cE, cF] = lado === 'e' ? [meu, dele] : [dele, meu];
    const t0 = medida ? performance.now() : 0; const evs = luta.passo(cE, cF); if (medida) medida.sim.push(performance.now() - t0); else grava.push([cE, cF]);
    cena.passo(luta); reagir(evs);
    if (tipo === 'aula') { const n = aula.passoN, tx = aula.texto; aula.depois(evs); if (!aula.feito && aula.texto !== tx) infoAula(); if (aula.feito) return fimAula(); if (aula.passoN !== n) { ant = foto(); cena.reiniciar(); dizer(aula.titulo, 900); infoAula(); } if (aula.ok === 1) dizer('Isso!', 700); }
    if (tipo === 'treino') cuidarTreino();
    if (tipo === 'medir') return;
    if (luta.fimRound) { const t = luta.fimRound.t; if (t === 66 && !luta.partida.fim) { cena.palco.placar([luta.partida.e, luta.partida.f]); document.body.classList.add('ent'); cena.st.texto = true; cena.modoCam = 'placar'; cena.tc = 0; $('msg').style.opacity = 0; } if (t === 66 && luta.partida.fim) { cena.modoCam = 'fim'; cena.tc = 0; $('msg').style.opacity = 0; cena.alvo = luta.partida.fim; } const vai = luta.partida.fim === 'e' && luta.fimRound.motivo === 'nocaute' && !cena.reduzirMov, pula = vai && t > 160 && ent.esperando; if (pula || t === (vai ? 360 : luta.partida.fim ? 210 : 180)) { if (luta.partida.fim) return resultado(); luta.proximoRound(); novo(); } }
  }
  function reagir(evs) {
    for (const k of evs) {
      if (tipo !== 'medir') tocar(k); cena.evento(k, luta);
      if (tipo === 'medir') continue;
      if (k.tipo === 'limite') lentoAte = performance.now() + 330;
      if (k.tipo === 'carregando' && tipo !== 'aula') avisar(lado === 'e' ? 'Laptop travado!' : 'Seu laptop travou: fuja!', 1100);
      // nas primeiras lutas, avisa antes de o laptop dele encher
      if (lado === 'f' && tipo === 'duelo' && ['envio', 'abasPrep', 'golpe'].includes(k.tipo) && k.quem !== 'e' && op.dicaCalor < 4 && !luta.vistos.calor && luta.f.rec >= luta.f.recMax - 3) { luta.vistos.calor = true; op.dicaCalor++; guardar(); avisar('O laptop está esquentando: pare um pouco', 1300); }
      if (k.tipo === 'quadro') { dizer(k.qual === 'faisca' ? 'Faísca!' : 'Tela trincada!', k.ticks * 15); }
      if (k.tipo === 'guardaQuebra') { avisar(lado === 'e' ? 'Guarda quebrada: faltou Tinta' : 'Você quebrou a guarda dele', 1300); $('tinta').classList.add('falta'); setTimeout(() => $('tinta').classList.remove('falta'), 1300); }
      // nas primeiras lutas, mostra uma resposta possível ao raio grande
      if (k.tipo === 'telaCarga' && lado === 'e' && tipo === 'duelo' && op.dicaTela < 3) { op.dicaTela++; guardar(); avisar(luta.parede ? 'Fique atrás da parede' : luta.e.rec >= D.parede.custo ? `${icone('desenhar')} faz a parede` : `segure ${icone('defender')}`, 1100); }
      if (k.tipo === 'semTinta' && lado === 'e') avisar('Sem Tinta', 500); if (k.tipo === 'miraTrava') abaixar(0.4); if (k.tipo === 'fimRound') terminou(k);
    }
    if (luta.e.est === 'mergulhoPrep' && luta.e.t === 1) abaixar(0.35);
    const q = luta.faisca; if (lado === 'e' && tipo !== 'medir' && q && !q.trava && !q.resp && q.t > q.abre && ensinouFaisca < 180) { ensinouFaisca++; avisar(icone('defender'), 120); }
  }
  function cuidarTreino() { luta.relogio = D.round.ticks; const e = luta.e, f = luta.f; for (const o of [e, f]) if (o.vida < D.vida && o.est === 'parado' && !luta.congelado) o.vida = Math.min(D.vida, o.vida + 6); if (e.vida < 60) e.vida = 60; if (f.vida < 60) f.vida = 60; if (luta.tick % 60 === 0 && e.rec < D.tinta.max && treino.tinta !== false) e.rec++; }
  function terminou(k) {
    const t = k.vencedor === 'empate' ? 'Empate' : k.motivo === 'tempo' ? 'Acabou o prazo!' : k.perfeito ? 'Sem ressalvas!' : 'Parecer final!', s = k.vencedor === 'empate' ? 'O round se repete' : `${k.vencedor === 'e' ? 'Elemarzinho' : 'Fernandinho'} venceu ${luta.partida.fim ? 'a luta' : 'o round'}`;
    dizer(`${t}<small>${s}</small>`, 2200); cena.st.fim = true; if (tipo !== 'medir' && luta.partida.fim) musica(0);
  }

  // ---------- resultado ----------
  let textoFim = '';
  function resultado() {
    modo = 'fim'; const q = luta.partida.fim, g = q === lado, meu = NOME[lado], dele = NOME[OUTRO[lado]], n = IA.niveis[nivel].nome, seg = Math.round(grava.length / 60), p = [luta.partida[lado], luta.partida[OUTRO[lado]]];
    // a arte e a cor são de quem venceu, seja o jogador ou não
    $('ftit').textContent = g ? 'Você venceu' : `${dele} venceu`; $('fim').className = 'tela capa ' + (q === 'e' ? 'g' : 'p'); $('fim').style.setProperty('--final', `var(--${q === 'e' ? 'vitoria' : 'derrota'})`);
    $('ftab').innerHTML = [['Rounds', `${p[0]} a ${p[1]}`], ['Tempo de luta', `${Math.floor(seg / 60)}:${String(seg % 60).padStart(2, '0')}`], ['Travadas do laptop', luta.estat.travamentos], ['Telas trincadas', luta.estat.trincas], lado === 'e' ? ['Esquivas no limite', luta.estat.limites || 0] : ['Faíscas', luta.estat.faiscas], ['Dificuldade', n]].map(([a, b]) => `<div><b>${b}</b><small>${a}</small></div>`).join('');
    textoFim = `eximia FIGHT: de ${meu}, ${g ? 'venci' : 'perdi para'} o ${dele} ${p[0]} a ${p[1]} no ${n}.` + (lado === 'e' ? ` Travei o laptop ${luta.estat.travamentos} ${luta.estat.travamentos === 1 ? 'vez' : 'vezes'} e trinquei a tela ${luta.estat.trincas}.` : ` Meu laptop travou ${luta.estat.travamentos} ${luta.estat.travamentos === 1 ? 'vez' : 'vezes'}.`);
    // o que mais custou vida, e o que fazer da próxima vez
    const R = RESPOSTA[lado], c = Object.keys(R).map((k) => [k, [k, ...(R[k][2] || [])].reduce((s, x) => s + (luta.estat['dano_' + x] || 0), 0)]).concat([['telaDefendida', 0]]).sort((a, b) => b[1] - a[1])[0]; $('causa').style.display = !g && c[1] > 0 ? 'block' : 'none'; if (!g && c[1] > 0) $('causa').innerHTML = `<b>${R[c[0]][0]}</b> foi o que mais tirou sua vida: ${Math.round(c[1])}. ${R[c[0]][1]((a) => icone(a))}`;
    $('dicaFim').style.display = !g || lado === 'f' || luta.estat.trincas > 0 ? 'none' : 'flex'; $('dfk').innerHTML = `${icone('dir')}+${icone('desenhar')}, corra até o topo e, no ar, ${icone('marcar')}`; $('comp').textContent = 'Compartilhar'; mostrar('fim');
  }
  async function copiar(texto, botao) { const antes = botao.textContent; let ok = false; try { await navigator.clipboard.writeText(texto); ok = true; } catch { const a = document.createElement('textarea'); a.value = texto; document.body.append(a); a.select(); try { ok = document.execCommand('copy'); } catch { /* sem permissão */ } a.remove(); } botao.textContent = ok ? 'Copiado' : 'Não deu para copiar'; setTimeout(() => (botao.textContent = antes), 1800); }

  // ---------- interface da luta ----------
  // imagens dos menus e rostos do placar
  for (const [n, b] of Object.entries(globalThis.__menu || {})) { const u = URL.createObjectURL(new Blob([Uint8Array.from(atob(b), (c) => c.charCodeAt(0))], { type: 'image/webp' })); document.documentElement.style.setProperty('--' + n, `url(${u})`); }
  let hudAntes = '';
  function hud(forcar) {
    const e = luta.e, f = luta.f, k = [e.vida | 0, f.vida | 0, e.rec, f.rec, f.recMax, f.carregando > 0, Math.ceil(luta.relogio / 60), luta.partida.e, luta.partida.f].join(); if (k === hudAntes && !forcar) return; hudAntes = k;
    for (const [i, l] of [['be', e], ['bf', f]]) { const s = `scaleX(${Math.max(0, l.vida) / D.vida})`; $(i).style.transform = s; $(i + '2').style.transform = s; }
    $('tinta').innerHTML = Array.from({ length: D.tinta.max }, (_, i) => `<span class="${i < e.rec ? '' : 'v'}"></span>`).join('') + '<em>Tinta</em>';
    const trava = f.carregando > 0, pr = $('proc'); pr.className = 'proc' + (trava ? ' c' : '');
    pr.innerHTML = `<svg viewBox="-22 -22 44 44" style="transform-origin:50% 50%">${Array.from({ length: 8 }, (_, i) => `<rect x="-2.6" y="-20" width="5.2" height="11.5" rx="2.6" transform="rotate(${i * 45})" class="${i >= f.recMax ? 'm' : i < f.rec ? 'on' : ''}"/>`).join('')}</svg><em>${trava ? 'Carregando' : 'Laptop'}</em>`;
    const s = Math.max(0, Math.ceil(luta.relogio / 60)); $('tempo').textContent = s; $('tempo').className = 'tempo' + (s <= 10 ? ' fim' : '');
    $('ve').innerHTML = [0, 1].map((i) => XIS.replace('"x"', `"x ${i < luta.partida.e ? 'on' : ''}"`)).join(''); $('vf').innerHTML = [0, 1].map((i) => XIS.replace('"x"', `"x ${i < luta.partida.f ? 'on' : ''}"`)).join('');
  }
  let dicaAntes = '';
  function dicaAula() { const h = tipo === 'aula' && aula?.dica && !pausado ? combo(aula.dica) + (aula.lento < 0.2 ? '<small>o tempo espera você apertar</small>' : '') : ''; if (h !== dicaAntes) { dicaAntes = h; if (h) { $('dica').innerHTML = h; $('msg').style.opacity = 0; } $('dica').style.opacity = h ? 1 : 0; } }

  // ---------- desenho ----------
  let demo = null, lentos = 0, soma = 0, telaPintada = '', qualPronta = -1;
  function tamanho() { if (medida) return; telaPintada = ''; cena.tamanho(innerWidth, innerHeight, devicePixelRatio || 1); }
  if (op.qualidade === 'auto' && globalThis.matchMedia?.('(pointer: coarse)').matches) cena.qual = 0, cena.montar();
  addEventListener('resize', tamanho); aplicarOpcoes(); tamanho();
  function aplicarOpcoes() { cena.reduzirMov = !!op.movimento; cena.reduzirClarao = !!op.clarao; cena.cine.ligado = op.cine !== false && !op.movimento; if (op.qualidade !== 'auto') cena.qualidade(+op.qualidade); volumes(); }
  // Qualidade automática: meio segundo acima de 19 ms por quadro já baixa a resolução; depois, os efeitos
  // Janela de meio segundo. Um engasgo isolado não conta: vale o quadro do meio, não a média
  // O carregamento dos modelos trava a tela por um instante e não diz nada sobre a máquina: só vale depois dele
  let janela = [], carregando = true, medeApos = performance.now() + 1500;
  function vigiar(dt) {
    if (op.qualidade !== 'auto' || medida || document.hidden || carregando || performance.now() < medeApos) { janela = []; soma = 0; return; }
    janela.push(dt); soma += dt; if (soma < 500 || janela.length < 3) return;
    const m = janela.sort((a, b) => a - b)[janela.length >> 1]; janela = []; soma = 0;
    lentos = m > 19 ? lentos + 1 : 0; if (lentos < (m > 40 ? 1 : 2)) return;
    lentos = 0; for (let n = m > 100 ? 6 : m > 40 ? 3 : 1; n--;) if (!cena.aliviar(n > 0)) break;
  }
  function quadro(t) {
    requestAnimationFrame(quadro); if (window.__parado) return; const bruto = t - ult, dt = Math.min(250, bruto); ult = t; tempo += dt / 1000; vencerTextos(); botoesControle();
    if (medida) return medir(bruto, dt);
    if (modo !== 'luta' && t < ensaio) vigiar(bruto); else if (modo !== 'luta' && pronto && cena.qual !== qualPronta) { qualPronta = cena.qual; cena.aquecer(); } // mudou a qualidade: prepara de novo, ainda no menu
    if (modo === 'luta') {
      if (!pausado) { vigiar(bruto); if (!medida) cena.cine.passo(dt / 1000, cena.modoCam === 'luta' && tipo !== 'aula'); acum += dt * cena.cine.ritmo * (t < lentoAte ? 0.35 : 1) * (op.calmo ? 0.8 : 1) * (aula ? aula.lento : 1); if (aula && ent.esperando) acum = Math.max(acum, PASSO); let n = 0; while (acum >= PASSO - 0.01 && n++ < 15) { acum -= PASSO; tick(); if (modo !== 'luta') break; } if (n > 15) acum = 0; } else acum = 0;
      if (modo !== 'luta') return; hud(); dicaAula(); pintar(pausado ? 1 : Math.min(1, Math.max(0, acum / PASSO)));
    } else if (luta) pintar(1);
    // atrás do menu a cena quase não aparece: basta um ensaio curto, que mede a máquina e acerta a qualidade, e um quadro a cada tela aberta
    else if (pronto && (t < ensaio || telaPintada !== telaAberta)) { telaPintada = telaAberta; demo ||= new Luta(3); cena.modoCam = 'menu'; cena.st.texto = false; cena.desenhar(demo, { e: demo.e, f: demo.f }, 1, tempo); }
  }
  let quadroAntes = false;
  function pintar(k) {
    cena.desenhar(luta, ant, k, tempo); if (!!cena.placa !== quadroAntes) { quadroAntes = !!cena.placa; document.body.classList.toggle('q', quadroAntes); } if ($('dbg').style.display !== 'block') return;
    const q = (l) => `${l.id === 'e' ? 'Elemarzinho' : 'Fernandinho'}  ${l.est}${l.golpe ? ':' + l.golpe : ''} t=${l.t} x=${l.x.toFixed(2)} y=${l.y.toFixed(2)} vida=${l.vida | 0} rec=${l.rec}/${l.recMax}${l.carregando ? ' carregando=' + l.carregando : ''}`;
    $('dbg').textContent = `tick ${luta.tick}  congelado ${luta.congelado}  distância ${Math.abs(luta.e.x - luta.f.x).toFixed(2)} u\n${q(luta.e)}\n${q(luta.f)}`;
  }

  // ---------- medição de desempenho: 5 s de aquecimento e 60 s gravados, em 1920 x 1080 ----------
  const AQUECE = 5000, DURA = 60000;
  function iniciarMedida() {
    comecar('pleno', 42, 'medir', 'e'); robo = new Robo('equilibrado', 42); medida = { t: 0, qs: [], sim: [], n: 0 }; inicio = 0; if (op.qualidade === 'auto') cena.qualidade(2);
    cena.fixa = true; cena.tamanho(1920, 1080, 1); $('cartao').style.display = 'block'; $('cartao').textContent = 'Medindo…'; tempo += 0.01;
  }
  function medir(bruto, dt) {
    const m = medida; m.t += bruto; cena.cine.passo(dt / 1000, true); acum += dt * cena.cine.ritmo; let n = 0; while (acum >= PASSO - 0.01 && n++ < 15) { acum -= PASSO; if (luta.fimRound && luta.fimRound.t > 60) { if (luta.partida.fim) { luta = new Luta(42 + ++m.n); ia = new Fernandinho('pleno', 42 + m.n); robo = new Robo('equilibrado', 42 + m.n); } else luta.proximoRound(); ia.zerar(); cena.st.fim = false; cena.reiniciar(); ant = foto(); } tick(); } if (n > 15) acum = 0;
    hud(); pintar(1); if (m.t < AQUECE) { m.sim.length = 0; } else m.qs.push(bruto); $('cartao').textContent = m.t < AQUECE ? 'Aquecendo…' : `Medindo: ${Math.ceil((AQUECE + DURA - m.t) / 1000)} s`;
    if (document.hidden || bruto > 1000) m.oculta = true; if (m.t >= AQUECE + DURA) laudo();
  }
  function fecharMedida() { cena.fixa = false; medida = null; robo = null; tamanho(); aplicarOpcoes(); }
  function laudo() {
    const m = medida, q = [...m.qs].sort((a, b) => a - b), s = [...m.sim].sort((a, b) => a - b), md = (v) => v.reduce((a, b) => a + b, 0) / v.length, p = (v, k) => v[Math.min(v.length - 1, Math.floor(v.length * k))]; let placa = 'não informada';
    try { const g = cena.r.getContext(), x = g.getExtension('WEBGL_debug_renderer_info'); placa = g.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : g.RENDERER); } catch { /* sem acesso */ }
    const ln = [['Quadros medidos', q.length], ['Média por quadro', `${md(q).toFixed(2)} ms (limite 16,7)`], ['Percentil 99', `${p(q, 0.99).toFixed(2)} ms (limite 25)`], ['Pior quadro', `${q[q.length - 1].toFixed(2)} ms (limite 50)`], ['Simulação, média por passo', `${md(s).toFixed(3)} ms (limite 2)`], ['Simulação, percentil 99', `${p(s, 0.99).toFixed(3)} ms`], ['Memória', performance.memory ? `${(performance.memory.usedJSHeapSize / 1048576).toFixed(0)} MB` : 'não informada pelo navegador'], ['Qualidade', ['Leve', 'Média', 'Alta'][cena.qual]], ['Resolução', '1920 x 1080'], ['Placa de vídeo', placa], ['Navegador', navigator.userAgent]];
    if (m.oculta) ln.unshift(['Atenção', 'a aba ficou escondida ou parada durante a medição; repita']); const txt = 'eximia FIGHT, medição de desempenho\n' + ln.map((a) => a.join(': ')).join('\n');
    fecharMedida(); casa(); $('mtab').innerHTML = ''; for (const [a, b] of ln) { const r = $('mtab').insertRow(); r.insertCell().textContent = a; r.insertCell().textContent = b; } $('mcop').onclick = () => copiar(txt, $('mcop')); mostrar('medida'); window.__laudo = txt;
  }

  // ---------- menus ----------
  for (const [n, b] of Object.entries(globalThis.__quadros || {})) if (n === 'close-e' || n === 'close-f' || n === 'raio') document.documentElement.style.setProperty('--q-' + n, `url(${URL.createObjectURL(new Blob([Uint8Array.from(atob(b), (c) => c.charCodeAt(0))], { type: 'image/webp' }))})`);
  const NIVEL_TXT = { e: { junior: 'Reage devagar e erra a mira.', pleno: 'Lembra do que você repete.', senior: 'Pune cada erro.' }, f: { junior: 'Hesita e esquece a guarda.', pleno: 'Percebe o que você repete.', senior: 'Salta o raio e cai em cima de você.' } };
  // primeiro o lado, depois o que o menu pediu: lutar, tutorial ou treino
  const LADO_TXT = { e: ['Desenha a solução', 'Rápido e de perto. Faz paredes, rampas e degraus com o marcador.'], f: ['Já abriu o laptop', 'Forte de longe. Atira, empilha janelas e solta um raio gigante.'] };
  $('lados').innerHTML = ['e', 'f'].map((q) => `<button data-l="${q}" class="l-${q}" style="--im:var(--q-close-${q})"><i></i><div><b>${NOME[q]}</b><small><strong>${LADO_TXT[q][0]}.</strong> ${LADO_TXT[q][1]}</small></div></button>`).join('');
  function pedirLado(d) { depois = d; for (const b of $('lados').querySelectorAll('[data-l]')) b.toggleAttribute('data-foco', b.dataset.l === op.lado); mostrar('lado'); }
  $('lados').onclick = (ev) => { const q = ev.target.closest('[data-l]')?.dataset.l; if (!q) return; acordar(); tocar({ tipo: 'clique' }); op.lado = q; guardar(); if (depois === 'treino') { telaCheia(); quandoPronto(() => comecar('pleno', 5, 'treino')); } else if (depois === 'aula') pedirAula(); else pedirNivel(); };
  function pedirNivel() {
    const q = op.lado, X = (q === 'e' ? IA : IA_E).niveis; $('tnivel').textContent = `Qual ${NOME[OUTRO[q]]} você aguenta?`; $('niveis').className = 'cartas de-' + OUTRO[q];
    $('niveis').innerHTML = Object.keys(X).map((k, i) => `<button data-n="${k}" class="n${i}" style="--im:var(--nivel${i})" ${k === op.nivel ? 'data-foco' : ''}><i></i><div><span class="forca" aria-hidden="true">${[0, 1, 2].map((u) => `<u class="${u <= i ? 'on' : ''}"></u>`).join('')}</span><b>${X[k].nome}</b><small>${NIVEL_TXT[q][k]}</small></div></button>`).join(''); mostrar('adversario');
  }
  const PASSOS = { e: ['Desenhar uma parede', 'Correr e saltar por cima', 'Segurar um golpe', 'Atacar quando o laptop trava'], f: ['Atirar de longe', 'Fechar o caminho com janelas', 'Empurrar quem se defende', 'Soltar o raio gigante'] };
  function pedirAula() { $('tutorial').classList.toggle('de-f', op.lado === 'f'); $('passos4').innerHTML = PASSOS[op.lado].map((t) => `<li>${t}</li>`).join(''); $('taula').textContent = `Aprenda a lutar de ${NOME[op.lado]}`; mostrar('tutorial'); }
  $('niveis').onclick = (ev) => { const n = ev.target.closest('[data-n]')?.dataset.n; if (!n) return; acordar(); op.nivel = nivel = n; guardar(); telaCheia(); if (op[AULA[op.lado]]) quandoPronto(() => comecar(n)); else pedirAula(); };
  // no celular, a luta ocupa a tela toda e deita o aparelho, quando o navegador deixa
  function telaCheia() { if (!ent.usaToque || document.fullscreenElement) return; document.documentElement.requestFullscreen?.().then(() => screen.orientation?.lock?.('landscape').catch(() => {})).catch(() => {}); }
  const ACAO = {
    treino: () => { acordar(); pedirLado('treino'); }, aula: () => { acordar(); pedirLado('aula'); }, aulaJa: () => { acordar(); telaCheia(); quandoPronto(comecarAula); }, semAula: () => { acordar(); op[AULA[op.lado]] = true; guardar(); telaCheia(); quandoPronto(() => comecar(op.nivel || 'junior')); }, lutar: () => { acordar(); if (modo === 'fim') casa(); pedirLado('lutar'); }, nivel: () => { acordar(); if (modo === 'fim') casa(); depois = 'lutar'; pedirNivel(); }, voltarLado: () => pedirLado(depois), inicio: () => mostrar('menu'), medir: () => quandoPronto(iniciarMedida),
    opcoes: () => { voltarPara = telaAberta; pintarOpcoes(); mostrar('opcoes'); }, comandos: () => { voltarPara = telaAberta; pintarComandos(modo === 'luta' ? lado : op.lado); mostrar('comandos'); }, cmdE: () => pintarComandos('e'), cmdF: () => pintarComandos('f'), voltar: () => { trocando = null; mostrar(voltarPara); },
    continuar: () => pausar(false), casa, revanche: () => (tipo === 'aula' ? comecarAula() : comecar(nivel, undefined, tipo)), pular: () => fimAula(), pausa: () => pausar(true),
    compartilhar: async () => { const b = $('comp'); if (navigator.share && ent.usaToque) { try { await navigator.share({ title: 'eximia FIGHT', text: textoFim }); return; } catch (e) { if (e.name === 'AbortError') return; } } copiar(textoFim, b); },
    padrao: () => { ent.padrao(); pintarOpcoes(); }, tela: () => { const d = document; if (d.fullscreenElement) d.exitFullscreen?.(); else d.documentElement.requestFullscreen?.().catch(() => {}); },
  };
  document.addEventListener('click', (ev) => { const b = ev.target.closest('[data-f]'); if (b) { tocar({ tipo: 'clique' }); ACAO[b.dataset.f]?.(); } });
  const temControle = () => [...(navigator.getGamepads?.() || [])].some((g) => g && g.connected); addEventListener('gamepadconnected', () => telaAberta === 'opcoes' && pintarOpcoes());
  function pintarOpcoes() {
    for (const i of document.querySelectorAll('#opcoes [data-op]')) { const k = i.dataset.op; if (i.type === 'checkbox') i.checked = !!op[k]; else i.value = op[k]; }
    $('teclas').innerHTML = ACOES.map(([a, nome]) => `<div><span>${nome}</span><button class="s t" data-tecla="${a}" aria-label="Trocar a tecla de ${nome}">${trocando === a ? 'Aperte a tecla ou o botão' : teclaDe(a) + (temControle() && botaoDe(a) ? ` · ${botaoDe(a)}` : '')}</button></div>`).join('');
  }
  $('opcoes').addEventListener('input', (ev) => { const i = ev.target, k = i.dataset.op; if (!k) return; op[k] = i.type === 'checkbox' ? i.checked : i.type === 'range' ? +i.value : i.value; guardar(); acordar(); aplicarOpcoes(); if (k === 'volume') tocar({ tipo: 'defende' }); });
  $('teclas').onclick = (ev) => { const b = ev.target.closest('[data-tecla]'); if (b) { trocando = b.dataset.tecla; $('erroTecla').textContent = ''; pintarOpcoes(); $('teclas').querySelector(`[data-tecla="${trocando}"]`).focus(); } };
  function grupos(q) {
    const k = (a) => icone(a, q), T = ent.usaToque; if (q === 'f') return [
      { t: 'Mover', c: '#8fb0ff', l: [['Andar', `${k('esq')} ${k('dir')}`], ['Saltar', k('cima')], ['Agachar', k('baixo')]] },
      { t: 'De longe', c: '#5deef7', l: [['Projétil', k('desenhar')], ['Janelas', `${k('baixo')}+${k('desenhar')} fecha o caminho`], ['Raio gigante', `${k('tela')} e o laptop trava depois`]] },
      { t: 'De perto', c: '#ff9d1c', l: [['Tampada', `${k('riscar')} rápida`], ['Empurrão', `${k('marcar')} ignora a defesa`], ['Chute', `${k('chutar')} afasta`]] },
      { t: 'Laptop', c: '#ffce56', l: [['Defender', `Segure ${k('defender')}`], ['Esfriar', 'Pare de atacar e de defender'], ['Travou', 'Ande e salte até ele voltar']] },
    ];
    return [
      { t: 'Mover', c: '#8fb0ff', l: [['Andar', `${k('esq')} ${k('dir')}`], ['Correr', T ? 'Direcional até a borda' : `${k('dir')} ${k('dir')} ou ${k('correr')}+${k('dir')}`], ['Saltar', k('cima')], ['Agachar', k('baixo')], ['Rolar', `${k('defender')}+${k('dir')}`]] },
      { t: 'Atacar', c: '#ff9d1c', l: [['Riscar', `${k('riscar')} até 3 vezes`], ['Marcar', `${k('marcar')} forte e lento`], ['Kickoff', `${k('chutar')} chute que afasta`], ['Rasteira', `${k('baixo')}+${k('chutar')} derruba`], ['Voadora', `${k('chutar')} no ar`], ['Ponto Final', `${k('marcar')} no ar`]] },
      { t: 'Desenhar', c: '#ffce56', l: [['Parede', k('desenhar')], ['Rampa', `${k('dir')}+${k('desenhar')}`], ['Degraus', `${k('baixo')}+${k('desenhar')} até 3 vezes`], ['Descer da rampa', k('baixo')]] },
      { t: 'Defender', c: '#35e0ef', l: [['Defender', `Segure ${k('defender')}`], ['Contra-atacar', `${k('riscar')} logo depois de defender`], ['Faísca', `${k('defender')} no choque`]] },
    ];
  }
  function pintarComandos(q) {
    const b = (a) => `<b>${botaoDe(a)}</b>`; $('ncont').innerHTML = q === 'f' ? `Controle: direcional anda, ${b('desenhar')} atira, ${b('tela')} solta o raio, ${b('riscar')} dá a tampada, ${b('marcar')} empurra, ${b('chutar')} chuta, ${b('cima')} salta, ${b('defender')} defende.` : `Controle: direcional anda, ${b('riscar')} risca, ${b('marcar')} marca, ${b('chutar')} chuta, ${b('desenhar')} desenha, ${b('cima')} salta, ${b('defender')} defende, ${b('correr')} corre.`;
    $('abaE').setAttribute('aria-pressed', q === 'e'); $('abaF').setAttribute('aria-pressed', q === 'f');
    $('lcmd').innerHTML = grupos(q).map((g) => `<section style="--k:${g.c}"><h3>${g.t}</h3>${g.l.map(([a, b]) => `<div><b>${a}</b><span>${b}</span></div>`).join('')}</section>`).join('');
  }
  $('treino').onclick = (ev) => { const b = ev.target.closest('[data-t]'); if (!b) return; treino.f = b.dataset.t; treino.t = 0; for (const x of $('treino').querySelectorAll('[data-t]')) x.setAttribute('aria-pressed', x === b); $('jogo').focus(); };
  // Menus pelo controle: direcional anda entre os botões, A confirma, Start pausa
  function botoesControle() {
    const nb = ent.novoBotao(); if (trocando) { if (nb >= 0) { const a = trocando, e = ent.trocarBotao(a, nb); $('erroTecla').textContent = e || ''; if (!e) { trocando = null; pintarOpcoes(); $('teclas').querySelector(`[data-tecla="${a}"]`).focus(); } } for (const i of [0, 9, 12, 13, 14, 15]) ent.apertou(i); return; }
    const st = ent.apertou(9), a = ent.apertou(0), pra = ent.apertou(13) || ent.apertou(15), tras = ent.apertou(12) || ent.apertou(14); if (st && modo === 'luta') return pausar(!pausado);
    if (!telaAberta) return; const l = [...$(telaAberta).querySelectorAll('button,input,select')].filter((x) => x.offsetParent); if (pra || tras) { const i = l.indexOf(document.activeElement); l[(i + (pra ? 1 : -1) + l.length) % l.length]?.focus(); } if (a && l.includes(document.activeElement)) document.activeElement.click();
  }

  // ---------- teclado, toque, foco ----------
  addEventListener('keydown', (ev) => {
    if (trocando) { ev.preventDefault(); if (ev.code !== 'Escape') { const e = ent.trocar(trocando, ev.code); $('erroTecla').textContent = e || ''; if (e) return; } const a = trocando; trocando = null; pintarOpcoes(); $('teclas').querySelector(`[data-tecla="${a}"]`).focus(); return; }
    if (ev.metaKey || ev.ctrlKey && ev.code !== 'ControlLeft' && ev.code !== 'ControlRight') return;
    if (modo === 'luta' && !telaAberta && ent.baixa(ev)) { ev.preventDefault(); if (ent.usaToque) { ent.usaToque = false; mostrar(null); } }
    if (telaAberta && /^Arrow/.test(ev.code) && !/^(range|select-one)$/.test(document.activeElement?.type)) { const l = [...$(telaAberta).querySelectorAll('button,input,select')].filter((x) => x.offsetParent), i = l.indexOf(document.activeElement), pra = ev.code === 'ArrowDown' || ev.code === 'ArrowRight'; ev.preventDefault(); l[i < 0 ? 0 : (i + (pra ? 1 : -1) + l.length) % l.length]?.focus(); tocar({ tipo: 'foco' }); return; }
    if (ev.repeat && ev.code !== 'Period') return;
    if (ev.code === 'Escape') { if (medida) { fecharMedida(); casa(); } else if (telaAberta === 'opcoes' || telaAberta === 'comandos') ACAO.voltar(); else if (telaAberta === 'adversario' || telaAberta === 'tutorial') pedirLado(depois); else if (telaAberta === 'lado') mostrar('menu'); else if (modo === 'luta') pausar(!pausado); }
    if (ev.code === 'KeyM') { op.som = !op.som; guardar(); volumes(); if (modo === 'luta') avisar(op.som ? 'Som ligado' : 'Som desligado', 700); }
    if (ev.code === 'KeyH' && modo === 'luta') { cena.mostrarCaixas = !cena.mostrarCaixas; $('dbg').style.display = cena.mostrarCaixas ? 'block' : 'none'; }
    if (ev.code === 'Period' && pausado) { $('pausa').style.display = 'none'; tick(); }
  });
  addEventListener('keyup', (ev) => ent.solta(ev));
  const perdeu = () => { ent.limpar(); if (modo === 'luta' && !window.__agente && !pausado) pausar(true); }; addEventListener('blur', perdeu); document.addEventListener('visibilitychange', () => document.hidden && perdeu());
  addEventListener('pointerdown', (ev) => { acordar(); if (ev.pointerType === 'touch' && !ent.usaToque) { ent.usaToque = true; document.body.classList.add('toque'); if (modo === 'luta') mostrar(telaAberta); } });
  if (globalThis.matchMedia?.('(pointer: coarse)').matches) { ent.usaToque = true; document.body.classList.add('toque'); }
  addEventListener('contextmenu', (ev) => ev.preventDefault()); ent.ligarToque($('tq')); mostrar('menu'); requestAnimationFrame(quadro); setTimeout(preparar, 60);

  // O menu responde desde o começo. Atrás dele, em fatias: o som, os modelos e os materiais
  async function aprontar() {
    try { await cena.aquecer(); } catch (e) { console.warn('preparo', e.message); }
    carregando = false; medeApos = performance.now() + 150; ensaio = performance.now() + 1400; qualPronta = cena.qual; pronto = true; const f = aoAprontar; aoAprontar = null; if (f) { $('preparo').style.display = 'none'; f(); }
  }

  // Modo passo a passo, para testes e agentes: fight.comecar('pleno', 42); fight.avancar(30, { dir: true }); fight.estado()
  // modelos finais, embutidos na montagem quando existem em modelos/
  if (globalThis.__modelos) Promise.all([import('three/examples/jsm/loaders/GLTFLoader.js'), import('three/examples/jsm/libs/meshopt_decoder.module.js')]).then(async ([{ GLTFLoader }, { MeshoptDecoder }]) => { for (const q in __modelos) try { await respiro(); cena.vestir(q, await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('data:model/gltf-binary;base64,' + __modelos[q])); } catch (e) { console.warn('modelo', q, e.message); } }).catch((e) => console.warn('modelos', e.message)).finally(aprontar); else aprontar();

  let acumR = 0; cena.cine.som = tocar; cena.somPasso = tocar;
  window.fight = {
    comecar: (n, s, t, q = 'e') => { window.__agente = true; window.__parado = true; comecar(n, s, t, q); inicio = 0; $('msg').style.display = 'none'; cena.st.texto = false; cena.palco.ut.texto.value = 0; return luta.resumo(); },
    avancar(n, meu = {}, dele) { const evs = []; for (let i = 0; i < n && modo === 'luta'; i++) { ant = foto(); const m = { ...vazio(), ...meu }, d = dele ? { ...vazio(), ...dele } : ia.comando(luta); evs.push(...(lado === 'e' ? luta.passo(m, d) : luta.passo(d, m))); for (const k of luta.eventos) { cena.evento(k, luta); if (k.tipo === 'fimRound') terminou(k); } cena.passo(luta); tempo += 1 / 60; cena.cine.passo(1 / 60, cena.modoCam === 'luta' && tipo !== 'aula'); cena.seco = i < n - 1; pintar(1); cena.seco = false; } hud(true); return { ...luta.resumo(), eventos: evs }; },
    correr(ms) { for (let t = 0; t < ms; t += PASSO) { cena.cine.passo(1 / 60, cena.modoCam === 'luta' && tipo !== 'aula'); acumR += cena.cine.ritmo; if (acumR >= 1) { acumR -= 1; tick(); } tempo += 1 / 60; vencerTextos(); if (modo !== 'luta') break; cena.seco = true; pintar(1); cena.seco = false; } if (modo === 'luta') { hud(true); dicaAula(); pintar(1); } return modo; },
    estado: () => luta.resumo(), luta: () => luta, aula: () => aula, entradas: ent, soltar: () => { window.__parado = false; }, gravacao: () => ({ semente, nivel, lado, passos: grava }), pintar: () => pintar(1), cena, op,
    filmar: (p, n, s) => { comecar(n, s, 'duelo', 'e'); robo = new Robo(p, s); },
    usarRobo: (p, s = 1) => { robo = p ? new Robo(p, s) : null; }, modo: () => ({ modo, tipo, telaAberta, inicio }),
  };
}
// sem WebGL 2 não há como desenhar a arena: avisa, em vez de deixar o menu sem resposta
function semImagem(erro) {
  let tem = false; try { tem = !!document.createElement('canvas').getContext('webgl2'); } catch { /* fica falso */ }
  const p = document.createElement('p'), lista = document.querySelector('#menu .lista'); p.className = 'falha'; p.setAttribute('role', 'alert');
  p.textContent = tem ? 'O jogo não conseguiu abrir. Recarregue a página para tentar de novo.' : 'Este navegador está sem os gráficos 3D (WebGL 2). Ative a aceleração de hardware nas configurações ou abra o jogo em outro navegador.';
  lista.replaceWith(p); console.error(erro);
}
document.fonts.load('800 40px PJS').catch(() => {}).finally(() => document.fonts.ready.then(() => { document.getElementById('menu').style.display = 'flex'; const ja = new Promise((ok) => { requestAnimationFrame(() => requestAnimationFrame(ok)); setTimeout(ok, 120); }); return ja.then(principal).catch(semImagem); })); // o menu aparece primeiro, e só então a cena é montada
