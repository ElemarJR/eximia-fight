// node tools/ablacao.mjs [n] -> desfaz uma mudança de cada vez e mede o que acontece. É a evidência das decisões 24 a 34.
import { Worker, isMainThread, parentPort } from 'node:worker_threads'; import os from 'node:os'; import fs from 'node:fs';
import { Luta, DADOS as D } from '../src/sim/sim.js'; import { Fernandinho } from '../src/ai/fernandinho.js'; import { Robo } from '../src/ai/robos.js';
const g = D.golpes, CASOS = {
  'Como está': [() => {}],
  '24. Riscar 1 com 9 t de recuperação': [() => { g.riscar1.recup = 9; }],
  '25. Riscar 3 com 60 de dano e 2 u': [() => { g.riscar3.dano = 60; g.riscar3.lanca = 2; }],
  '26. Sem contra-ataque depois de defender': [() => { D.defesa.contra = 0; }],
  '27. Ponto Final baixo com 110 e grátis': [() => { g.pontoFinal.baixo = 110; g.pontoFinal.custo = 0; }],
  '28. Ponto Final alto com 160': [() => { g.pontoFinal.alto = 160; }],
  '29. Ponto Final no vazio com 16 t': [() => { g.pontoFinal.recupErro = 16; }],
  '30. Defender o baixo custa 3': [() => { D.processamento.defesaPontoFinalBaixo = 3; }],
  '31. Aparar a Faísca custa 2': [() => { D.faisca.proc = 2; }],
  '32. Empurrão da Faísca com 70': [() => { g.empurra.danoFaisca = 70; }],
  '33. Tampada com 40, 0,3 u, sem avanço': [() => { Object.assign(g.tampada, { dano: 40, empurra: 0.3, avanco: 0, bloqueio: 12 }); }],
  '34. Rolamento grátis': [() => { D.rolamento.custo = 0; }],
};
const PARES = [['equilibrado', 'pleno'], ['forte', 'senior'], ['soLeve', 'pleno'], ['soMergulho', 'pleno'], ['soMergulho', 'senior'], ['soRolar', 'pleno'], ['soParede', 'pleno']];
function mede(perfil, nivel, n) { let v = 0; for (let i = 0; i < n; i++) { const k = 40000 + i * 7919, l = new Luta(k), ia = new Fernandinho(nivel, k), rb = new Robo(perfil, k); let q = 0; while (!l.partida.fim && q++ < 40000) { l.passo(rb.comando(l), ia.comando(l)); if (l.fimRound && l.fimRound.t > 60 && !l.partida.fim) { l.proximoRound(); ia.zerar(); rb.zerar(); } } if (l.partida.fim === 'e') v++; } return Math.round(100 * v / n); }
if (!isMainThread) { const base = JSON.stringify(D); parentPort.on('message', (m) => { if (!m) process.exit(0); const b = JSON.parse(base); const volta = (x, y) => { for (const k in y) if (typeof y[k] === 'object') volta(x[k], y[k]); else x[k] = y[k]; for (const k in x) if (!(k in y)) delete x[k]; }; volta(D, b); CASOS[m[0]][0](); parentPort.postMessage([m[0], m[1], mede(...PARES[m[1]], m[2])]); }); }
else {
  const n = +(process.argv[2] || 100), f = Object.keys(CASOS).flatMap((c) => PARES.map((_, i) => [c, i, n])), R = {}; let falta = f.length;
  for (let i = 0; i < os.cpus().length; i++) { const w = new Worker(new URL(import.meta.url)), prox = () => w.postMessage(f.shift() || null); w.on('message', ([c, p, x]) => { (R[c] ||= [])[p] = x; if (--falta === 0) { const t = `Vitórias do robô, em %, em ${n} partidas por casa. Uma mudança desfeita por vez, com a mesma IA.\n\n| Caso | ${PARES.map((q) => q.join(' x ')).join(' | ')} |\n|---|${PARES.map(() => '---').join('|')}|\n` + Object.keys(CASOS).map((k) => `| ${k} | ${R[k].join(' | ')} |`).join('\n') + '\n'; console.log(t); fs.writeFileSync('docs/dados/ablacao.md', '# Ablação das decisões de equilíbrio\n\n' + t); } prox(); }); prox(); }
}
