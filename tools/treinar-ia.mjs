// node tools/treinar-ia.mjs nivel geracoes -> ajusta a IA contra vários robôs ao mesmo tempo. SECO=1 não grava.
// Mede rounds, não partidas: a memória da IA zera a cada round, e round rende mais amostra pelo mesmo tempo.
// Chance de vencer a partida em melhor de três: p²(3 - 2p). Os alvos abaixo são de round, com folga para a meta de partida.
import { Worker, isMainThread, parentPort } from 'node:worker_threads';
import fs from 'node:fs'; import os from 'node:os';
import { Luta, criarSorteio } from '../src/sim/sim.js'; import { Fernandinho } from '../src/ai/fernandinho.js'; import { Robo } from '../src/ai/robos.js';

const ALVO = {
  senior: { forte: [0.5, 5], soDefesa: [0.17, 2], soMergulho: [0.17, 1], soParede: [0.17, 1], soParedeEspera: [0.17, 1.5], soRiscarAr: [0.17, 1], soMarcarLonge: [0.17, 1], soDoisRiscos: [0.17, 1], soDegrau: [0.15, 0.5] },
  pleno: { equilibrado: [0.42, 4.5], soMergulho: [0.33, 1.5], soParede: [0.33, 1.5], soParedeEspera: [0.33, 1.5], soRiscarAr: [0.33, 1.5], soMarcarLonge: [0.33, 1.5], soMarcarParado: [0.33, 1], soDoisRiscos: [0.33, 1.5], soDoisRiscos3: [0.33, 1.2], soLeve: [0.33, 1], soDefesa: [0.3, 0.7] },
};
const REF = new Set(['forte', 'equilibrado']);
const KP = ['envio', 'tela', 'abas', 'tampada', 'empurra', 'defesa', 'recuar', 'aproximar', 'saltarSobre', 'esperar'], KS = ['envio', 'tela', 'abas', 'tampada', 'empurra', 'defesa', 'recuar', 'aproximar', 'saltarSobre'];
const FAIXA = { senior: { castigo: [0.8, 0.98], perto: [0.85, 1], mergulho: [0.75, 0.95], medo: [0, 1.2], aprende: [0, 1.6], quebra: [0, 2.5], memoria: [0.5, 1], regua: [0, 1.8], telaPerto: [0.1, 1] }, pleno: { castigo: [0.6, 0.9], perto: [0.8, 1], mergulho: [0.5, 0.85], medo: [0, 1.4], aprende: [0, 1.6], quebra: [0, 2.5] } };
function mede(nivel, aj, perfil, n, base) { let v = 0; for (let i = 0; i < n; i++) { const k = base + i * 7919, l = new Luta(k), ia = new Fernandinho(nivel, k, aj), rb = new Robo(perfil, k); let g = 0; while (!l.fimRound && g++ < 9000) l.passo(rb.comando(l), ia.comando(l)); if (l.fimRound?.vencedor === 'e') v++; } return v / n; }

if (!isMainThread) parentPort.on('message', (m) => { if (!m) process.exit(0); parentPort.postMessage([m[0], m[1], mede(...m.slice(2))]); });
else {
  const [, , nivel = 'senior', G = 14] = process.argv, r = criarSorteio(11), A = ALVO[nivel], P = Object.keys(A), F = FAIXA[nivel], arq = 'src/data/ia.json', J = JSON.parse(fs.readFileSync(arq)), N = J.niveis[nivel];
  const W = Array.from({ length: os.cpus().length }, () => new Worker(new URL(import.meta.url)));
  const lote = (ts, n, base) => new Promise((ok) => { const out = ts.map(() => ({})), f = ts.flatMap((t, i) => P.map((p) => [i, p, nivel, t, p, REF.has(p) ? n * 2 : n, base])); let falta = f.length; for (const w of W) { w.removeAllListeners('message'); const g = () => { const t = f.shift(); if (t) w.postMessage(t); }; w.on('message', ([i, p, x]) => { out[i][p] = x; if (--falta === 0) ok(out); else g(); }); g(); } });
  // Só pune o que passa do alvo. No robô de referência, também o que fica muito abaixo.
  const nota = (o) => -P.reduce((s, p) => { const d = o[p] - A[p][0]; return s + A[p][1] * (d > 0 ? d : REF.has(p) ? Math.max(0, -d - 0.05) : 0); }, 0);
  const lim = (v, a, b) => +Math.min(b, Math.max(a, v)).toFixed(3), um = (ks) => Object.fromEntries(ks.map((k) => [k, 1]));
  const b0 = { pesos: { ...um(KP), ...N.pesos }, habitos: { ...J.habitos, ...N.habitos }, situacao: { parede: { ...um(KS), ...N.situacao?.parede }, guarda: { ...um(KS), ...N.situacao?.guarda }, mergulho: { ...um(KS), ...N.situacao?.mergulho } }, medo: N.medo ?? 0.5, castigo: N.castigo, perto: N.perto, mergulho: N.mergulho, aprende: N.aprende ?? 0.8, quebra: N.quebra ?? 1, memoria: N.memoria, regua: N.regua ?? 0.5, telaPerto: N.telaPerto ?? 1 };
  const mexe = (o, ks, f, pr, a, b) => Object.fromEntries(ks.map((k) => [k, lim(o[k] * (r() < pr ? Math.exp((r() - 0.5) * f) : 1), k === 'tela' && a > 0.4 ? 0.9 : a, k === 'abas' && b < 2.5 ? 1.6 : b)]));
  const mut = (t, f) => ({ pesos: mexe(t.pesos, KP, f, 0.35, 0.5, 2), habitos: Object.fromEntries(Object.keys(t.habitos).map((k) => [k, lim(t.habitos[k] + (r() < 0.4 ? (r() - 0.5) * f * 0.5 : 0), 0.05, 0.95)])), situacao: { parede: mexe(t.situacao.parede, KS, f * 1.3, 0.3, 0.2, 4), guarda: mexe(t.situacao.guarda, KS, f * 1.3, 0.3, 0.2, 4), mergulho: mexe(t.situacao.mergulho, KS, f * 1.3, 0.3, 0.2, 4) }, ...Object.fromEntries(Object.keys(F).map((k) => [k, lim(t[k] + (r() < 0.35 ? (r() - 0.5) * f * (F[k][1] - F[k][0]) : 0), ...F[k])])) });
  const cruza = (a, b) => { const q = (x, y) => Object.fromEntries(Object.keys(x).map((k) => [k, typeof x[k] === 'object' ? q(x[k], y[k]) : r() < 0.5 ? x[k] : y[k]])); return q(a, b); };
  let pop = [b0, ...Array.from({ length: 17 }, () => mut(b0, 1.4))]; const hist = new Map();
  for (let g = 0; g < +G; g++) {
    const o = await lote(pop, 26, 3000 + g * 1000003), q = pop.map((t, i) => { const h = hist.get(t) || { n: 0, s: {} }; h.n++; for (const p of P) h.s[p] = (h.s[p] || 0) + o[i][p]; hist.set(t, h); const m = Object.fromEntries(P.map((p) => [p, h.s[p] / h.n])); return [nota(m) - 0.05 / Math.sqrt(h.n), m, t, h.n]; }).sort((a, b) => b[0] - a[0]);
    if (g % 3 === 0 || g === G - 1) console.log('ger', g, q[0][0].toFixed(2), 'x' + q[0][3], P.map((p) => p + ' ' + q[0][1][p].toFixed(2)).join('  '));
    const el = q.slice(0, 6).map((x) => x[2]); pop = [...el]; while (pop.length < 18) pop.push(mut(cruza(el[Math.floor(r() * 6)], el[Math.floor(r() * 6)]), g < G / 2 ? 0.9 : 0.5));
  }
  const o = await lote(pop.slice(0, 6), 160, 700000001), q = o.map((x, i) => [nota(x), x, pop[i]]).sort((a, b) => b[0] - a[0])[0]; console.log('final', q[0].toFixed(2), JSON.stringify(q[1])); console.log(JSON.stringify(q[2]));
  if (!process.env.SECO) { Object.assign(J.niveis[nivel], q[2]); fs.writeFileSync(arq, JSON.stringify(J, null, 2)); } for (const w of W) w.postMessage(null);
}
