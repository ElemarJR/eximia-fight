// Ajusta os jeitos de lutar e a hora de trocar. node tools/treinar-jeitos.mjs nivel segundos semente vicios1.json[,vicios2.json]
// Cada processo evolui sua ilha; no fim, os melhores são medidos de novo com sementes que ninguém viu. SECO=1 não grava.
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'; import fs from 'node:fs';
import { partida, gerador } from './buscar-vicios.mjs'; import { Luta } from '../src/sim/sim.js'; import { Fernandinho, IA } from '../src/ai/fernandinho.js'; import { Robo } from '../src/ai/robos.js';
const [, , nivel, SEG, SEM, ARQ] = process.argv, V = ARQ.split(',').flatMap((f) => JSON.parse(fs.readFileSync(f))).map((x) => x[1]);
const REF = { senior: { forte: [0.52, 0.6] }, pleno: { equilibrado: [0.2, 0.32], novato: [0.05, 0.15] } }[nivel], TETO = { senior: 0.1, pleno: 0.28 }[nivel];
const PROJ = ['soLeve', 'soMarcar', 'soMergulho', 'soParede', 'soDefesa', 'soRolar', 'soDoisRiscos', 'soDoisRiscos3', 'soRiscarAr', 'soMarcarLonge', 'soMarcarParado', 'soParedeEspera'];
function luta(perfil, s, aj) { const l = new Luta(s), ia = new Fernandinho(nivel, s, aj), r = new Robo(perfil, s); let q = 0, n = 0; for (let g = 0; g < 9 && !l.partida.fim; g++) { let k = 0; while (!l.fimRound && k++ < 20000) l.passo(r.comando(l), ia.comando(l)); n++; if (l.fimRound?.motivo === 'tempo') q++; if (l.partida.fim) break; l.proximoRound(); ia.zerar(); r.zerar(); } return [l.partida.fim === 'e' ? 1 : 0, q / n]; }
// devolve somas, para juntar medições
function mede(aj, b, k, r) {
  const o = { v: 0, vn: 0, p: Object.fromEntries(PROJ.map((x) => [x, 0])), pn: 0, ref: Object.fromEntries(Object.keys(REF).map((x) => [x, 0])), rn: 0, q: 0, qn: 0 };
  for (let i = 0; i < 26 * k; i++) { o.v += partida(V[Math.floor(r() * V.length)], nivel, b + i * 31, aj); o.vn++; }
  for (const x of PROJ) for (let i = 0; i < 2 * k; i++) o.p[x] += luta(x, b + i * 77, aj)[0]; o.pn += 2 * k;
  for (const x in REF) for (let i = 0; i < 14 * k; i++) { const [w, q] = luta(x, b + i * 131, aj); o.ref[x] += w; o.q += q; o.qn++; } o.rn += 14 * k; return o;
}
const soma = (a, b) => { const q = {}; for (const k in a) q[k] = typeof a[k] === 'object' ? soma(a[k], b[k]) : a[k] + b[k]; return q; };
const nota = (o) => { let s = 2.5 * o.v / o.vn; for (const x in o.p) s += 0.5 * Math.max(0, o.p[x] / o.pn - TETO); for (const x in REF) { const w = o.ref[x] / o.rn, [a, b] = REF[x]; s += 3 * Math.max(0, a - w, w - b); } return s + Math.max(0, o.q / o.qn - 0.1); };
const txt = (o) => `vícios ${(o.v / o.vn).toFixed(3)} (${o.vn})  ` + Object.keys(REF).map((x) => `${x} ${(o.ref[x] / o.rn).toFixed(2)}`).join(' ') + `  tempo ${(o.q / o.qn).toFixed(2)}  ` + PROJ.map((x) => `${x.slice(2)} ${(o.p[x] / o.pn).toFixed(2)}`).join(' ');
if (!isMainThread) {
  const r = gerador(+SEM * 100 + workerData.i), lim = Date.now() + SEG * 1000, N = JSON.parse(JSON.stringify(IA.niveis[nivel]));
  const num = (v, p, f) => (r() < p ? +(v * Math.exp((r() - 0.5) * f)).toFixed(3) : v), obj = (o, p, f, m) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === 'object' ? obj(v, p, f, m) : Math.min(m, Math.max(0.03, num(v, p, f)))]));
  const jeito = (e, p, f) => { const q = { ...e, pesos: obj(e.pesos, p, f, 8), habitos: obj(e.habitos, p, f, 0.98), situacao: obj(e.situacao, p, f, 8) }; for (const k of ['mergulho', 'castigo', 'perto']) q[k] = Math.min(1, num(e[k], p, f)); for (const k of ['medo', 'regua']) if (e[k] !== undefined) q[k] = Math.min(3, num(e[k], p, f)); return q; };
  const mut = (n) => { const q = { ...n, estilos: [...n.estilos] }, u = r(); if (u < 0.65) { const i = Math.floor(r() * q.estilos.length); q.estilos[i] = jeito(q.estilos[i], 0.25, 1.4); } else if (u < 0.85) Object.assign(q, jeito(n, 0.15, 0.7)); else if (u < 0.9 && q.estilos.length > 1) { const i = Math.floor(r() * q.estilos.length), [e] = q.estilos.splice(i, 1); q.estilos.unshift(e); } if (r() < 0.35) { q.paciencia = Math.round(Math.min(320, Math.max(60, num(q.paciencia, 1, 0.8)))); q.repetido = +Math.min(0.8, Math.max(0.3, q.repetido + (r() - 0.5) * 0.16)).toFixed(3); } return q; };
  let b = workerData.i * 1e7 + 1e6, pop = [N, ...Array.from({ length: 5 }, () => mut(N))].map((c) => ({ c, o: mede(c, b += 5003, 2, r) })), n = 0; const ord = () => pop.sort((x, y) => nota(x.o) - nota(y.o)); ord();
  while (Date.now() < lim) {
    const c = mut(pop[Math.floor(r() * r() * pop.length)].c), x = { c, o: mede(c, b += 5003, 1, r) }; n++; if (nota(x.o) < nota(pop[pop.length - 1].o) + 0.12) { x.o = soma(x.o, mede(c, b += 5003, 2, r)); if (nota(x.o) < nota(pop[pop.length - 1].o)) { pop[pop.length - 1] = x; ord(); } }
    // o primeiro é medido de novo, para não ficar no topo por sorte
    if (n % 3 === 0) { pop[0].o = soma(pop[0].o, mede(pop[0].c, b += 5003, 1, r)); ord(); }
  }
  parentPort.postMessage([n, pop.slice(0, 2).map((x) => { const o = mede(x.c, 9e8, 14, gerador(777)); return [nota(o), txt(o), x.c]; })]);
} else {
  const R = []; await Promise.all([0, 1].map((i) => new Promise((ok) => { const w = new Worker(new URL(import.meta.url), { workerData: { i }, argv: process.argv.slice(2) }); w.on('message', ([n, m]) => { console.log('ilha', i, n); R.push(...m); }); w.on('exit', ok); }))); R.sort((a, b) => a[0] - b[0]);
  for (const x of R) console.log(x[0].toFixed(3), x[1]); if (!process.env.SECO) { const J = JSON.parse(fs.readFileSync('src/data/ia.json')); J.niveis[nivel] = R[0][2]; fs.writeFileSync('src/data/ia.json', JSON.stringify(J, null, 2)); }
}
