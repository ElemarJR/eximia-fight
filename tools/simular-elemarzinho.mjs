// node tools/simular-elemarzinho.mjs [partidas]: IA do Elemarzinho contra a do Fernandinho e contra robôs que repetem uma ideia só
import { Worker, isMainThread, parentPort } from 'node:worker_threads'; import os from 'node:os';
import { Luta } from '../src/sim/sim.js'; import { Fernandinho } from '../src/ai/fernandinho.js'; import { Elemarzinho } from '../src/ai/elemarzinho.js'; import { RoboF, VICIOS_F } from '../src/ai/robos-f.js';
export const NIVEIS = ['junior', 'pleno', 'senior'];
export function combinar(nivel, rival, n, base = 0, ajuste) {
  const R = { nivel, rival, n, v: 0, rounds: 0, tempo: 0, dur: 0, trinca: 0, faisca: 0, atos: {}, dano: {} };
  for (let i = 0; i < n; i++) {
    const s = base + i * 7919 + 13, l = new Luta(s), a = new Elemarzinho(nivel, s, ajuste), b = NIVEIS.includes(rival) ? new Fernandinho(rival, s) : new RoboF(rival, s); let g = 0, ant = '';
    while (g++ < 40000) {
      const evs = l.passo(a.comando(l), b.comando(l)); if (a.k === 1 && a.ato) R.atos[a.ato] = (R.atos[a.ato] || 0) + 1; for (const k of evs) if (k.tipo === 'acerto') R.dano[k.quem + ':' + k.golpe] = (R.dano[k.quem + ':' + k.golpe] || 0) + k.dano;
      if (l.fimRound?.t === 0) { R.rounds++; R.dur += l.tick / 60; if (l.fimRound.motivo === 'tempo') R.tempo++; } if (l.fimRound?.t > 2) { if (l.partida.fim) break; l.proximoRound(); a.zerar(); b.zerar(); }
    }
    if (l.partida.fim === 'e') R.v++; R.trinca += l.estat.trincas; R.faisca += l.estat.faiscas;
  } return R;
}
if (!isMainThread) parentPort.on('message', (t) => { if (!t) process.exit(0); parentPort.postMessage(combinar(...t)); });
else if (process.argv[1].endsWith('simular-elemarzinho.mjs')) {
  const n = +(process.argv[2] || 60), fila = NIVEIS.flatMap((k) => [...NIVEIS, ...VICIOS_F].map((r) => [k, r, n])), res = [];
  await Promise.all(Array.from({ length: os.cpus().length }, () => new Promise((ok) => { const w = new Worker(new URL(import.meta.url)), p = () => { const t = fila.shift(); w.postMessage(t || null); if (!t) ok(); }; w.on('message', (r) => { res.push(r); p(); }); w.on('error', (e) => { console.error(e); process.exit(1); }); p(); })));
  console.log('vitórias do Elemarzinho, em partidas'); console.log('rival'.padEnd(18) + NIVEIS.map((k) => k.padStart(9)).join('')); for (const r of [...NIVEIS, ...VICIOS_F]) console.log(r.padEnd(18) + NIVEIS.map((k) => { const x = res.find((q) => q.nivel === k && q.rival === r); return (Math.round(x.v / x.n * 100) + '%').padStart(9); }).join(''));
  for (const k of NIVEIS) { const x = res.find((q) => q.nivel === k && q.rival === k), S = Object.values(x.atos).reduce((a, b) => a + b, 0); console.log(`\n${k} x ${k}: round ${(x.dur / x.rounds).toFixed(0)} s, tempo ${(x.tempo / x.rounds * 100).toFixed(0)}%, trinca ${(x.trinca / x.rounds).toFixed(2)}, faísca ${(x.faisca / x.rounds).toFixed(2)}`); console.log(' ', Object.entries(x.atos).sort((a, b) => b[1] - a[1]).map(([a, q]) => `${a} ${(q / S * 100).toFixed(0)}%`).join(', ')); console.log('  dano', Object.entries(x.dano).sort((a, b) => b[1] - a[1]).map(([a, q]) => `${a} ${(q / x.rounds).toFixed(0)}`).join(', ')); }
}
