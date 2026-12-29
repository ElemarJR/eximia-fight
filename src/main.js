import { Luta, vazio, DADOS as D } from './sim/sim.js';
import { Fernandinho, IA } from './ai/fernandinho.js';
import { Robo } from './ai/robos.js';
import { Cena } from './view/cena.js';
import { tocar, acordar, volumes, musica, abaixar } from './view/som.js';
import { DURA, SONS } from './view/abertura.js';
import { Entradas, ACOES, teclaDe, botaoDe } from './entradas.js';
import { op, guardar } from './opcoes.js';
import { Aula } from './aula.js';
const ABRE = Math.round(DURA * 60); // cena de abertura, em passos

const $ = (i) => document.getElementById(i);
const PASSO = 1000 / 60;
const XIS = '<svg class="x" viewBox="0 0 10 10"><path d="M1 1 9 9M9 1 1 9" stroke="#fff" stroke-width="2.6"/></svg>';
const TELAS = ['menu', 'adversario', 'tutorial', 'fim', 'pausa', 'opcoes', 'comandos', 'medida'];
const RESPOSTA = {
  bicuda: ['O chute', (k) => `Ele empurra para longe, mas é lento. Defenda com ${k('defender')} ou acerte antes com ${k('riscar')}.`],
  tampada: ['O golpe de perto', (k) => `Segure ${k('defender')} e responda com ${k('riscar')} assim que soltar.`],
  empurra: ['O empurrão', (k) => `Ele ignora a defesa. Role com ${k('defender')}+direção, ou salte.`],
  envio: ['O projétil', (k) => `Salte com ${k('cima')}, ou faça uma parede com ${k('desenhar')}.`],
  abas: ['A barreira de janelas', (k) => `Passe por cima correndo: ${k('correr')}+${k('dir')} e ${k('cima')}.`],
  tela: ['O raio gigante', (k) => `Quando a janela crescer, faça uma parede com ${k('desenhar')}.`],
  'estilhaço': ['A madeira da sua parede', () => 'Ele empurra a parede em cima de você. Fique a mais de um passo dela.'],
};
const NOME_ROUND = ['Diagnóstico', 'Proposta', 'Entrega'];

function principal() {
  const cena = new Cena($('jogo')), ent = new Entradas();
  // modo: menu, luta, fim. tipo: duelo, aula, treino, medir
  let modo = 'menu', tipo = 'duelo', luta = null, ia = null, robo = null, aula = null, medida = null;
  let nivel = op.nivel, semente = 1, ant, acum = 0, ult = 0, tempo = 0, pausado = false, lentoAte = 0, inicio = 0, deEntrada = false;
  let grava = [], ensinouFaisca = 0, telaAberta = 'menu', voltarPara = 'menu', trocando = null;
  const treino = { f: 'parado', t: 0 };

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
  const icone = (acao) => ent.usaToque ? `<kbd>${{ esq: '←', dir: '→', cima: 'Saltar', baixo: '↓', correr: '→→', riscar: 'Riscar', marcar: 'Marcar', chutar: 'Chutar', desenhar: 'Desenhar', defender: 'Defender' }[acao]}</kbd>` : `<kbd>${teclaDe(acao)}</kbd>`;
  const combo = (lista) => lista.map((g) => g.map(icone).join('+')).join('<i>depois</i>');

  // ---------- começo de luta ----------
  const foto = () => ({ e: { x: luta.e.x, y: luta.e.y }, f: { x: luta.f.x, y: luta.f.y } });
  function limparTela() { msgAte = avisoAte = 0; $('msg').style.opacity = 0; $('aviso').style.opacity = 0; $('dica').style.opacity = 0; $('cartao').style.display = 'none'; }
  function comecar(n, s, t = 'duelo') {
    if (t !== 'medir') { if (medida) fecharMedida(); robo = null; }
    tipo = t; nivel = n; semente = s ?? (Date.now() % 1e9); luta = new Luta(semente); ia = new Fernandinho(n, semente); aula = null; grava = [];
    modo = 'luta'; pausado = false; limparTela(); cena.mostrarCaixas = t === 'treino'; $('dbg').style.display = 'none'; $('treino').style.display = t === 'treino' ? 'flex' : 'none'; $('tempo').style.visibility = t === 'treino' ? 'hidden' : 'visible';
    mostrar(null); novo();
  }
  function comecarAula() {
    const escolhido = nivel; comecar('junior', 7, 'aula'); nivel = escolhido; aula = new Aula(); luta = aula.luta; ant = foto(); inicio = 40; cena.modoCam = 'luta'; cena.st.texto = false;
    $('tempo').style.visibility = 'hidden'; $('pular').style.display = 'block'; dizer(`Tutorial<small>${aula.titulo}</small>`, 1300); infoAula();
  }
  function infoAula() { const v = tipo === 'aula' && aula && !aula.feito && modo === 'luta', i = $('info'); i.style.display = v && !pausado ? 'block' : 'none'; $('hud').classList.toggle('sem', !!v); if (v) i.innerHTML = `<div class="cab"><strong>Tutorial</strong>Passo ${aula.passoN + 1} de 4<span class="bar">${[0, 1, 2, 3].map((q) => `<u class="${q < aula.passoN ? 'on' : q === aula.passoN ? 'at' : ''}"></u>`).join('')}</span></div><p>${aula.texto}</p>`; }
  function fimAula() { setTimeout(infoAula); op.aula = true; guardar(); $('pular').style.display = 'none'; comecar(nivel); }
  function novo() {
    const r = luta.partida.round, primeira = r === 1 && tipo === 'duelo' && !window.__agente; ant = foto(); ia.zerar(); acum = 0; $('cartao').style.display = 'none'; $('pular').style.display = 'none'; cena.st.fim = false; cena.reiniciar(r === 1); if (primeira || tipo !== 'duelo' || r === 1) cena.palco.placar(null);
    if (primeira && !op.movimento) { cena.modoCam = 'entrada'; cena.tAb = 0; inicio = ABRE + 78; cena.st.texto = true; deEntrada = true; } else { cena.modoCam = 'luta'; inicio = tipo === 'treino' ? 10 : 78; cena.st.texto = false; deEntrada = false; } hudVisivel();
    if (tipo === 'duelo' && !primeira || (primeira && op.movimento)) anunciar(); if (tipo !== 'medir') musica(Math.min(3, r)); hud(true);
  }
  let toqueAb = false; addEventListener('pointerdown', () => { toqueAb = cena.modoCam === 'entrada'; });
  function hudVisivel() { document.body.classList.toggle('ent', deEntrada); document.body.classList.toggle('abre', deEntrada); toqueAb = false; }
  function anunciar() { const r = luta.partida.round; dizer(`${NOME_ROUND[Math.min(2, r - 1)]}<small>Round ${r}</small>`, 1050); }
  function pausar(p) { if (modo !== 'luta' || tipo === 'medir') return; pausado = p; ent.limpar(); if (p) { $('rcmd').innerHTML = grupos().flatMap((g) => g.l).filter(([a]) => ['Saltar', 'Riscar', 'Marcar', 'Kickoff', 'Rasteira', 'Parede', 'Rampa', 'Defender', 'Rolar'].includes(a)).map(([a, b]) => `<div><b>${a}</b><span>${b}</span></div>`).join(''); $('reco').textContent = tipo === 'aula' ? 'Recomeçar o tutorial' : tipo === 'treino' ? 'Recomeçar o treino' : 'Recomeçar a luta'; mostrar('pausa'); } else mostrar(null); }
  function casa() { modo = 'menu'; luta = null; aula = null; robo = null; cena.mostrarCaixas = false; $('dbg').style.display = 'none'; $('treino').style.display = 'none'; $('pular').style.display = 'none'; limparTela(); musica(0); cena.palco.placar(null); cena.tc = 0; cena.st.fim = false; mostrar('menu'); }

  // ---------- um passo da luta ----------
  function comandoTreino() {
    const c = vazio(), f = luta.f, t = treino.t++; if (treino.f === 'ia') return ia.comando(luta); if (treino.f === 'defende') { c.defender = true; return c; }
    const livre = f.est === 'parado' && !f.carregando; if (!livre || t % 110 !== 40) return c;
    if (treino.f === 'envio') c.desenhar = true; if (treino.f === 'abas') { c.baixo = true; c.desenhar = true; } if (treino.f === 'tela') c.tela = true; if (treino.f === 'empurra') c.marcar = true; return c;
  }
  function tick() {
    if (inicio > 0) { inicio--; const c = ent.ler(); if (cena.modoCam === 'entrada') { cena.tAb = (ABRE + 78 - inicio) / 60; for (const [q, n] of SONS) if (Math.round(q * 60) === ABRE + 78 - inicio) tocar({ tipo: n }); if (inicio <= 78) cena.modoCam = 'luta'; if (toqueAb && inicio < ABRE + 55) { cena.modoCam = 'luta'; inicio = 78; } } if (cena.modoCam === 'entrada' && inicio < ABRE + 55 && (c.riscar || c.marcar || c.desenhar || c.defender || c.cima)) { cena.modoCam = 'luta'; inicio = 78; } if (tipo === 'duelo') { if (deEntrada && inicio === ABRE + 78 - 66) cena.st.texto = false; if (inicio === 77 && deEntrada) { deEntrada = false; cena.st.texto = false; hudVisivel(); anunciar(); } if (inicio === 12) dizer('Pauta aberta!', 650); } return; }
    ant = foto(); let cE = robo ? robo.comando(luta) : ent.ler(), cF = tipo === 'aula' ? aula.comandoF() : tipo === 'treino' ? comandoTreino() : ia.comando(luta);
    const t0 = medida ? performance.now() : 0; const evs = luta.passo(cE, cF); if (medida) medida.sim.push(performance.now() - t0); else grava.push([cE, cF]);
    cena.passo(luta); reagir(evs);
    if (tipo === 'aula') { const n = aula.passoN; aula.depois(evs); if (aula.feito) return fimAula(); if (aula.passoN !== n) { ant = foto(); cena.reiniciar(); dizer(aula.titulo, 900); infoAula(); } if (aula.ok === 1) dizer('Isso!', 700); }
    if (tipo === 'treino') cuidarTreino();
    if (tipo === 'medir') return;
    if (luta.fimRound) { const t = luta.fimRound.t; if (t === 66 && !luta.partida.fim) { cena.palco.placar([luta.partida.e, luta.partida.f]); document.body.classList.add('ent'); cena.st.texto = true; cena.modoCam = 'placar'; cena.tc = 0; $('msg').style.opacity = 0; } if (t === 66 && luta.partida.fim) { cena.modoCam = 'fim'; cena.tc = 0; $('msg').style.opacity = 0; cena.alvo = luta.partida.fim; } const vai = luta.partida.fim === 'e' && luta.fimRound.motivo === 'nocaute' && !cena.reduzirMov, pula = vai && t > 160 && ent.esperando; if (pula || t === (vai ? 360 : luta.partida.fim ? 210 : 180)) { if (luta.partida.fim) return resultado(); luta.proximoRound(); novo(); } }
  }
  function reagir(evs) {
    for (const k of evs) {
      if (tipo !== 'medir') tocar(k); cena.evento(k, luta);
      if (tipo === 'medir') continue;
      if (k.tipo === 'limite') lentoAte = performance.now() + 330;
      if (k.tipo === 'carregando' && tipo !== 'aula') avisar('Laptop travado!', 1100);
      if (k.tipo === 'quadro') { dizer(k.qual === 'faisca' ? 'Faísca!' : 'Tela trincada!', k.ticks * 15); }
      if (k.tipo === 'guardaQuebra') { avisar('Guarda quebrada: faltou Tinta', 1300); $('tinta').classList.add('falta'); setTimeout(() => $('tinta').classList.remove('falta'), 1300); }
      // nas primeiras lutas, mostra uma resposta possível ao raio grande
      if (k.tipo === 'telaCarga' && tipo === 'duelo' && op.dicaTela < 3) { op.dicaTela++; guardar(); avisar(luta.parede ? 'Fique atrás da parede' : luta.e.rec >= D.parede.custo ? `${icone('desenhar')} faz a parede` : `segure ${icone('defender')}`, 1100); }
      if (k.tipo === 'semTinta') avisar('Sem Tinta', 500); if (k.tipo === 'miraTrava') abaixar(0.4); if (k.tipo === 'fimRound') terminou(k);
    }
    if (luta.e.est === 'mergulhoPrep' && luta.e.t === 1) abaixar(0.35);
    const q = luta.faisca; if (tipo !== 'medir' && q && !q.trava && !q.resp && q.t > q.abre && ensinouFaisca < 180) { ensinouFaisca++; avisar(icone('defender'), 120); }
  }
  function cuidarTreino() { luta.relogio = D.round.ticks; const e = luta.e, f = luta.f; for (const o of [e, f]) if (o.vida < D.vida && o.est === 'parado' && !luta.congelado) o.vida = Math.min(D.vida, o.vida + 6); if (e.vida < 60) e.vida = 60; if (f.vida < 60) f.vida = 60; if (luta.tick % 60 === 0 && e.rec < D.tinta.max && treino.tinta !== false) e.rec++; }
  function terminou(k) {
    const t = k.vencedor === 'empate' ? 'Empate' : k.motivo === 'tempo' ? 'Acabou o prazo!' : k.perfeito ? 'Sem ressalvas!' : 'Parecer final!', s = k.vencedor === 'empate' ? 'O round se repete' : `${k.vencedor === 'e' ? 'Elemarzinho' : 'Fernandinho'} venceu ${luta.partida.fim ? 'a luta' : 'o round'}`;
    dizer(`${t}<small>${s}</small>`, 2200); cena.st.fim = true; if (tipo !== 'medir' && luta.partida.fim) musica(0);
  }

  // ---------- resultado ----------
  let textoFim = '';
  function resultado() {
    modo = 'fim'; const g = luta.partida.fim === 'e', n = IA.niveis[nivel].nome, seg = Math.round(grava.length / 60), p = [luta.partida.e, luta.partida.f];
    $('ftit').textContent = g ? 'Você venceu' : 'Fernandinho venceu'; $('fim').className = 'tela capa ' + (g ? 'g' : 'p'); $('fim').style.setProperty('--final', `var(--${g ? 'vitoria' : 'derrota'})`);
    $('ftab').innerHTML = [['Rounds', `${p[0]} a ${p[1]}`], ['Tempo de luta', `${Math.floor(seg / 60)}:${String(seg % 60).padStart(2, '0')}`], ['Travadas do laptop', luta.estat.travamentos], ['Telas trincadas', luta.estat.trincas], ['Esquivas no limite', luta.estat.limites || 0], ['Dificuldade', n]].map(([a, b]) => `<div><b>${b}</b><small>${a}</small></div>`).join('');
    textoFim = `eximia FIGHT: ${g ? 'venci' : 'perdi para'} o Fernandinho ${p[0]} a ${p[1]} no ${n}. Travei o laptop ${luta.estat.travamentos} ${luta.estat.travamentos === 1 ? 'vez' : 'vezes'} e trinquei a tela ${luta.estat.trincas}.`;
    // o que mais custou vida, e o que fazer da próxima vez
    const c = Object.keys(RESPOSTA).map((k) => [k, luta.estat['dano_' + k] || 0]).concat([['telaDefendida', 0]]).sort((a, b) => b[1] - a[1])[0]; $('causa').style.display = !g && c[1] > 0 ? 'block' : 'none'; if (!g && c[1] > 0) $('causa').innerHTML = `<b>${RESPOSTA[c[0]][0]}</b> foi o que mais tirou sua vida: ${Math.round(c[1])}. ${RESPOSTA[c[0]][1](icone)}`;
    $('dicaFim').style.display = !g || luta.estat.trincas > 0 ? 'none' : 'flex'; $('dfk').innerHTML = `${icone('dir')}+${icone('desenhar')}, corra até o topo e, no ar, ${icone('marcar')}`; $('comp').textContent = 'Compartilhar'; mostrar('fim');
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
  let demo = null, lentos = 0, soma = 0;
  function tamanho() { if (medida) return; cena.tamanho(innerWidth, innerHeight, devicePixelRatio || 1); }
  if (op.qualidade === 'auto' && globalThis.matchMedia?.('(pointer: coarse)').matches) cena.qual = 0, cena.montar();
  addEventListener('resize', tamanho); aplicarOpcoes(); tamanho(); cena.aquecer();
  function aplicarOpcoes() { cena.reduzirMov = !!op.movimento; cena.reduzirClarao = !!op.clarao; cena.cine.ligado = op.cine !== false && !op.movimento; if (op.qualidade !== 'auto') cena.qualidade(+op.qualidade); volumes(); }
  // Qualidade automática: meio segundo acima de 19 ms por quadro já baixa a resolução; depois, os efeitos
  // Janela de meio segundo. Um engasgo isolado não conta: vale o quadro do meio, não a média
  // O carregamento dos modelos trava a tela por um instante e não diz nada sobre a máquina: só vale depois dele
  let janela = [], carregando = !!globalThis.__modelos, medeApos = performance.now() + 1500;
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
    if (modo !== 'luta') vigiar(bruto);
    if (modo === 'luta') {
      if (!pausado) { vigiar(bruto); if (!medida) cena.cine.passo(dt / 1000, cena.modoCam === 'luta' && tipo !== 'aula'); acum += dt * cena.cine.ritmo * (t < lentoAte ? 0.35 : 1) * (op.calmo ? 0.8 : 1) * (aula ? aula.lento : 1); if (aula && ent.esperando) acum = Math.max(acum, PASSO); let n = 0; while (acum >= PASSO - 0.01 && n++ < 15) { acum -= PASSO; tick(); if (modo !== 'luta') break; } if (n > 15) acum = 0; } else acum = 0;
      if (modo !== 'luta') return; hud(); dicaAula(); pintar(pausado ? 1 : Math.min(1, Math.max(0, acum / PASSO)));
    } else if (luta) pintar(1);
    else { demo ||= new Luta(3); cena.modoCam = 'menu'; cena.st.texto = false; cena.desenhar(demo, { e: demo.e, f: demo.f }, 1, tempo); }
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
    comecar('pleno', 42, 'medir'); robo = new Robo('equilibrado', 42); medida = { t: 0, qs: [], sim: [], n: 0 }; inicio = 0; if (op.qualidade === 'auto') cena.qualidade(2);
    cena.fixa = true; cena.tamanho(1920, 1080, 1); $('cartao').style.display = 'block'; $('cartao').textContent = 'Medindo…'; tempo += 0.01;
  }
  function medir(bruto, dt) {
    const m = medida; m.t += bruto; cena.cine.passo(dt / 1000, true); acum += dt * cena.cine.ritmo; let n = 0; while (acum >= PASSO - 0.01 && n++ < 15) { acum -= PASSO; if (luta.fimRound && luta.fimRound.t > 60) { if (luta.partida.fim) { luta = new Luta(42 + ++m.n); ia = new Fernandinho('pleno', 42 + m.n); robo = new Robo('equilibrado', 42 + m.n); } else luta.proximoRound(); ia.zerar(); cena.st.fim = false; cena.reiniciar(); ant = foto(); } tick(); } if (n > 15) acum = 0;
    hud(); pintar(1); if (m.t < AQUECE) { m.sim.length = 0; } else m.qs.push(bruto); $('cartao').textContent = m.t < AQUECE ? 'Aquecendo…' : `Medindo: ${Math.ceil((AQUECE + DURA - m.t) / 1000)} s`;
    if (document.hidden) m.oculta = true; if (m.t >= AQUECE + DURA) laudo();
  }
  function fecharMedida() { cena.fixa = false; medida = null; robo = null; tamanho(); aplicarOpcoes(); }
  function laudo() {
    const m = medida, q = [...m.qs].sort((a, b) => a - b), s = [...m.sim].sort((a, b) => a - b), md = (v) => v.reduce((a, b) => a + b, 0) / v.length, p = (v, k) => v[Math.min(v.length - 1, Math.floor(v.length * k))]; let placa = 'não informada';
    try { const g = cena.r.getContext(), x = g.getExtension('WEBGL_debug_renderer_info'); placa = g.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : g.RENDERER); } catch { /* sem acesso */ }
    const ln = [['Quadros medidos', q.length], ['Média por quadro', `${md(q).toFixed(2)} ms (limite 16,7)`], ['Percentil 99', `${p(q, 0.99).toFixed(2)} ms (limite 25)`], ['Pior quadro', `${q[q.length - 1].toFixed(2)} ms (limite 50)`], ['Simulação, média por passo', `${md(s).toFixed(3)} ms (limite 2)`], ['Simulação, percentil 99', `${p(s, 0.99).toFixed(3)} ms`], ['Memória', performance.memory ? `${(performance.memory.usedJSHeapSize / 1048576).toFixed(0)} MB` : 'não informada pelo navegador'], ['Qualidade', ['Leve', 'Média', 'Alta'][cena.qual]], ['Resolução', '1920 x 1080'], ['Placa de vídeo', placa], ['Navegador', navigator.userAgent]];
    if (m.oculta) ln.unshift(['Atenção', 'a aba ficou escondida durante a medição; repita']); const txt = 'eximia FIGHT, medição de desempenho\n' + ln.map((a) => a.join(': ')).join('\n');
    fecharMedida(); casa(); $('mtab').innerHTML = ''; for (const [a, b] of ln) { const r = $('mtab').insertRow(); r.insertCell().textContent = a; r.insertCell().textContent = b; } $('mcop').onclick = () => copiar(txt, $('mcop')); mostrar('medida'); window.__laudo = txt;
  }

  // ---------- menus ----------
  const NIVEL_TXT = { junior: 'Reage devagar e erra a mira.', pleno: 'Lembra do que você repete.', senior: 'Pune cada erro.' };
  $('niveis').innerHTML = Object.entries(IA.niveis).map(([k, v], i) => `<button data-n="${k}" style="--im:var(--nivel${i})" ${k === op.nivel ? 'data-foco' : ''}><i></i><div><span class="forca" aria-hidden="true">${[0, 1, 2].map((q) => `<u class="${q <= i ? 'on' : ''}"></u>`).join('')}</span><b>${v.nome}</b><small>${NIVEL_TXT[k]}</small></div></button>`).join('');
  $('niveis').onclick = (ev) => { const n = ev.target.closest('[data-n]')?.dataset.n; if (!n) return; acordar(); op.nivel = nivel = n; guardar(); telaCheia(); if (op.aula) comecar(n); else mostrar('tutorial'); };
  // no celular, a luta ocupa a tela toda e deita o aparelho, quando o navegador deixa
  function telaCheia() { if (!ent.usaToque || document.fullscreenElement) return; document.documentElement.requestFullscreen?.().then(() => screen.orientation?.lock?.('landscape').catch(() => {})).catch(() => {}); }
  const ACAO = {
    treino: () => { acordar(); comecar('pleno', 5, 'treino'); }, aula: () => { acordar(); mostrar('tutorial'); }, aulaJa: () => { acordar(); telaCheia(); comecarAula(); }, semAula: () => { acordar(); op.aula = true; guardar(); telaCheia(); comecar(op.nivel || 'junior'); }, lutar: () => { acordar(); if (modo === 'fim') casa(); mostrar('adversario'); }, inicio: () => mostrar('menu'), medir: () => iniciarMedida(),
    opcoes: () => { voltarPara = telaAberta; pintarOpcoes(); mostrar('opcoes'); }, comandos: () => { voltarPara = telaAberta; pintarComandos(); mostrar('comandos'); }, voltar: () => { trocando = null; mostrar(voltarPara); },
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
  function grupos() {
    const k = icone; return [
      { t: 'Mover', c: '#8fb0ff', l: [['Andar', `${k('esq')} ${k('dir')}`], ['Correr', ent.usaToque ? 'Direcional até a borda' : `${k('dir')} ${k('dir')} ou ${k('correr')}+${k('dir')}`], ['Saltar', k('cima')], ['Agachar', k('baixo')], ['Rolar', `${k('defender')}+${k('dir')}`]] },
      { t: 'Atacar', c: '#ff9d1c', l: [['Riscar', `${k('riscar')} até 3 vezes`], ['Marcar', `${k('marcar')} forte e lento`], ['Kickoff', `${k('chutar')} chute que afasta`], ['Rasteira', `${k('baixo')}+${k('chutar')} derruba`], ['Voadora', `${k('chutar')} no ar`], ['Ponto Final', `${k('marcar')} no ar`]] },
      { t: 'Desenhar', c: '#ffce56', l: [['Parede', k('desenhar')], ['Rampa', `${k('dir')}+${k('desenhar')}`], ['Degraus', `${k('baixo')}+${k('desenhar')} até 3 vezes`], ['Descer da rampa', k('baixo')]] },
      { t: 'Defender', c: '#35e0ef', l: [['Defender', `Segure ${k('defender')}`], ['Contra-atacar', `${k('riscar')} logo depois de defender`], ['Faísca', `${k('defender')} no choque`]] },
    ];
  }
  function pintarComandos() {
    $('ncont').innerHTML = `Controle: direcional anda, <b>${botaoDe('riscar')}</b> risca, <b>${botaoDe('marcar')}</b> marca, <b>${botaoDe('chutar')}</b> chuta, <b>${botaoDe('desenhar')}</b> desenha, <b>${botaoDe('cima')}</b> salta, <b>${botaoDe('defender')}</b> defende, <b>${botaoDe('correr')}</b> corre.`;
    $('lcmd').innerHTML = grupos().map((g) => `<section style="--k:${g.c}"><h3>${g.t}</h3>${g.l.map(([a, b]) => `<div><b>${a}</b><span>${b}</span></div>`).join('')}</section>`).join('');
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
    if (ev.code === 'Escape') { if (medida) { fecharMedida(); casa(); } else if (telaAberta === 'opcoes' || telaAberta === 'comandos') ACAO.voltar(); else if (telaAberta === 'adversario' || telaAberta === 'tutorial') mostrar('menu'); else if (modo === 'luta') pausar(!pausado); }
    if (ev.code === 'KeyM') { op.som = !op.som; guardar(); volumes(); if (modo === 'luta') avisar(op.som ? 'Som ligado' : 'Som desligado', 700); }
    if (ev.code === 'KeyH' && modo === 'luta') { cena.mostrarCaixas = !cena.mostrarCaixas; $('dbg').style.display = cena.mostrarCaixas ? 'block' : 'none'; }
    if (ev.code === 'Period' && pausado) { $('pausa').style.display = 'none'; tick(); }
  });
  addEventListener('keyup', (ev) => ent.solta(ev));
  const perdeu = () => { ent.limpar(); if (modo === 'luta' && !window.__agente && !pausado) pausar(true); }; addEventListener('blur', perdeu); document.addEventListener('visibilitychange', () => document.hidden && perdeu());
  addEventListener('pointerdown', (ev) => { acordar(); if (ev.pointerType === 'touch' && !ent.usaToque) { ent.usaToque = true; document.body.classList.add('toque'); if (modo === 'luta') mostrar(telaAberta); } });
  if (globalThis.matchMedia?.('(pointer: coarse)').matches) { ent.usaToque = true; document.body.classList.add('toque'); }
  addEventListener('contextmenu', (ev) => ev.preventDefault()); ent.ligarToque($('tq')); mostrar('menu'); requestAnimationFrame(quadro);

  // Modo passo a passo, para testes e agentes: fight.comecar('pleno', 42); fight.avancar(30, { dir: true }); fight.estado()
  // modelos finais, embutidos na montagem quando existem em modelos/
  if (globalThis.__modelos) Promise.all([import('three/examples/jsm/loaders/GLTFLoader.js'), import('three/examples/jsm/libs/meshopt_decoder.module.js')]).then(async ([{ GLTFLoader }, { MeshoptDecoder }]) => { for (const q in __modelos) try { cena.vestir(q, await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('data:model/gltf-binary;base64,' + __modelos[q])); } catch (e) { console.warn('modelo', q, e.message); } cena.aquecer(); }).catch((e) => console.warn('modelos', e.message)).finally(() => { carregando = false; medeApos = performance.now() + 1500; });

  let acumR = 0; cena.cine.som = tocar; cena.somPasso = tocar;
  window.fight = {
    comecar: (n, s, t) => { window.__agente = true; window.__parado = true; comecar(n, s, t); inicio = 0; $('msg').style.display = 'none'; cena.st.texto = false; cena.palco.ut.texto.value = 0; return luta.resumo(); },
    avancar(n, cE = {}, cF) { const evs = []; for (let i = 0; i < n && modo === 'luta'; i++) { ant = foto(); evs.push(...luta.passo({ ...vazio(), ...cE }, cF ? { ...vazio(), ...cF } : ia.comando(luta))); for (const k of luta.eventos) { cena.evento(k, luta); if (k.tipo === 'fimRound') terminou(k); } cena.passo(luta); tempo += 1 / 60; cena.cine.passo(1 / 60, cena.modoCam === 'luta' && tipo !== 'aula'); cena.seco = i < n - 1; pintar(1); cena.seco = false; } hud(true); return { ...luta.resumo(), eventos: evs }; },
    correr(ms) { for (let t = 0; t < ms; t += PASSO) { cena.cine.passo(1 / 60, cena.modoCam === 'luta' && tipo !== 'aula'); acumR += cena.cine.ritmo; if (acumR >= 1) { acumR -= 1; tick(); } tempo += 1 / 60; vencerTextos(); if (modo !== 'luta') break; cena.seco = true; pintar(1); cena.seco = false; } if (modo === 'luta') { hud(true); dicaAula(); pintar(1); } return modo; },
    estado: () => luta.resumo(), luta: () => luta, aula: () => aula, entradas: ent, soltar: () => { window.__parado = false; }, gravacao: () => ({ semente, nivel, passos: grava }), pintar: () => pintar(1), cena, op,
    filmar: (p, n, s) => { comecar(n, s); robo = new Robo(p, s); },
    usarRobo: (p, s = 1) => { robo = p ? new Robo(p, s) : null; }, modo: () => ({ modo, tipo, telaAberta, inicio }),
  };
}
document.fonts.load('800 40px PJS').catch(() => {}).finally(() => document.fonts.ready.then(principal));
