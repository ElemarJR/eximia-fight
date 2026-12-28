// Procura estilos de luta que, juntos, respondem aos vícios. node tools/estilos.mjs nivel vicios.json candidatos partidas saida.json
import { Worker, isMainThread, parentPort } from 'node:worker_threads'; import fs from 'node:fs';
import { partida, gerador, chave } from './buscar-vicios.mjs'; import { IA } from '../src/ai/fernandinho.js';
const KP = ['envio', 'tela', 'abas', 'tampada', 'empurra', 'defesa', 'recuar', 'aproximar', 'saltarSobre', 'esperar'];
if (!isMainThread) parentPort.on('message', (m) => { if (!m) process.exit(0); const [i, j, p, nivel, aj, n, b] = m; let w = 0; for (let k = 0; k < n; k++) w += partida(p, nivel, b + k * 31, aj); parentPort.postMessage([i, j, w / n]); });
else {
  const [, , nivel, arq, C, N, saida] = process.argv, r = gerador(9), base = IA.niveis[nivel], H = { ...IA.habitos, ...base.habitos };
  const V = JSON.parse(fs.readFileSync(arq)).filter((x) => x[0] > 0.35).map((x) => x[1]).filter((_, i, a) => i % Math.ceil(a.length / 36) === 0);
  const ex = (o, ks, f) => Object.fromEntries(ks.map((k) => [k, +Math.min(6, Math.max(0.05, (o?.[k] ?? 1) * Math.exp((r() - 0.5) * f))).toFixed(2)]));
  const cand = [{}]; while (cand.length < +C) cand.push({ pesos: ex(base.pesos, KP, 4), habitos: Object.fromEntries(Object.keys(H).map((k) => [k, +(r() < 0.5 ? H[k] : r()).toFixed(2)])), situacao: Object.fromEntries(['parede', 'guarda', 'mergulho'].map((q) => [q, ex(base.situacao?.[q], KP, q === 'parede' ? 1 : 3)])), mergulho: +(0.3 + 0.7 * r()).toFixed(2), castigo: +(0.4 + 0.58 * r()).toFixed(2), perto: +(0.5 + 0.5 * r()).toFixed(2), medo: +(r() * 1.4).toFixed(2), regua: +(r() * 1.8).toFixed(2) });
  const M = cand.map(() => []), W = [0, 1].map(() => new Worker(new URL(import.meta.url))), fila = []; for (let i = 0; i < cand.length; i++) for (let j = 0; j < V.length; j++) fila.push([i, j, V[j], nivel, cand[i], +N, 40000]); let falta = fila.length;
  await new Promise((ok) => { for (const w of W) { const px = () => { const t = fila.shift(); if (t) w.postMessage(t); }; w.on('message', ([i, j, v]) => { M[i][j] = v; if (!--falta) ok(); px(); }); for (let k = 0; k < 4; k++) px(); } }); for (const w of W) w.postMessage(null);
  const md = (a) => a.reduce((s, x) => s + x, 0) / a.length; console.log(nivel, V.length, 'vícios; atual', md(M[0]).toFixed(2), 'melhor sozinho', Math.min(...M.map(md)).toFixed(2));
  const esc = [], best = V.map(() => 1); for (let g = 0; g < 6; g++) { let bi = 0, bv = 9; M.forEach((m, i) => { const s = md(m.map((x, j) => Math.min(x, best[j]))); if (s < bv) { bv = s; bi = i; } }); esc.push(bi); M[bi].forEach((x, j) => { best[j] = Math.min(best[j], x); }); console.log('com', g + 1, 'estilos:', bv.toFixed(3), 'média própria', md(M[bi]).toFixed(2), 'piores', V.map((p, j) => [best[j], chave(p)]).sort((a, b) => b[0] - a[0]).slice(0, 2).map((x) => x[0].toFixed(2) + ' ' + x[1]).join(' | ')); }
  fs.writeFileSync(saida, JSON.stringify({ V, cand, M, esc }));
}
