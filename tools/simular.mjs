// node tools/simular.mjs [partidas] [saida.json]
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'; import fs from 'node:fs'; import os from 'node:os';
import { Luta, vazio } from '../src/sim/sim.js'; import { Fernandinho, IA } from '../src/ai/fernandinho.js'; import { Robo, PERFIS } from '../src/ai/robos.js';
export function combinar(perfil, nivel, n, base = 0) {
  const R = { perfil, nivel, partidas: n, vitorias: 0, rounds: 0, roundsE: 0, tempo: 0, empates: 0, comTrava: 0, travas: 0, trincas: 0, faiscas: 0, dur: [], maxSeq: 0, dano: {}, golpesF: {} };
  for (let i = 0; i < n; i++) {
    const s = base + i * 7919 + 13, l = new Luta(s), ia = new Fernandinho(nivel, s), rb = new Robo(perfil, s); let tr = false, seq = { e: 0, f: 0 }, g = 0, real = 0;
    while (g++ < 60000) {
      const ce = rb.comando(l), cf = ia.comando(l); const ev = l.passo(ce, cf); real++;
      for (const k of ev) { if (k.tipo === 'carregando') tr = true; else if (k.tipo === 'acerto') { seq[k.quem] = (k.combo > 1 ? seq[k.quem] : 0) + k.dano; if (seq[k.quem] > R.maxSeq) R.maxSeq = seq[k.quem]; R.dano[k.quem + ':' + k.golpe] = (R.dano[k.quem + ':' + k.golpe] || 0) + k.dano; } else if (k.tipo === 'golpe' && k.quem === 'f') R.golpesF[k.golpe] = (R.golpesF[k.golpe] || 0) + 1; else if (k.tipo === 'telaCarga') R.golpesF.tela = (R.golpesF.tela || 0) + 1; else if (k.tipo === 'abasPrep') R.golpesF.abas = (R.golpesF.abas || 0) + 1; }
      if (l.fimRound && l.fimRound.t === 0) { const q = l.fimRound; R.rounds++; R.dur.push(real / 60); if (q.vencedor === 'e') R.roundsE++; if (q.vencedor === 'empate') R.empates++; if (q.motivo === 'tempo') R.tempo++; if (tr) R.comTrava++; tr = false; }
      if (l.fimRound && l.fimRound.t > 2) { if (l.partida.fim) break; l.proximoRound(); ia.zerar(); rb.zerar(); real = 0; }
    }
    if (l.partida.fim === 'e') R.vitorias++; R.travas += l.estat.travamentos; R.trincas += l.estat.trincas; R.faiscas += l.estat.faiscas;
  }
  R.dur.sort((a, b) => a - b); R.mediana = R.dur[R.dur.length >> 1]; R.p10 = R.dur[Math.floor(R.dur.length * 0.1)]; R.p90 = R.dur[Math.floor(R.dur.length * 0.9)]; delete R.dur; return R;
}
if (!isMainThread) { parentPort.on('message', (t) => { if (!t) process.exit(0); parentPort.postMessage(combinar(...t)); }); }
else if (process.argv[1].endsWith('simular.mjs')) {
  const n = +(process.argv[2] || 100), fila = []; for (const p of Object.keys(PERFIS)) for (const k of Object.keys(IA.niveis)) fila.push([p, k, n]); const tot = fila.length, res = [];
  const linha = (r) => `${r.perfil.padEnd(12)} ${r.nivel.padEnd(7)} vitórias ${(r.vitorias / r.partidas * 100).toFixed(0).padStart(3)}%  mediana ${r.mediana.toFixed(0)}s (${r.p10.toFixed(0)}-${r.p90.toFixed(0)})  tempo ${(r.tempo / r.rounds * 100).toFixed(0)}%  trava ${(r.comTrava / r.rounds * 100).toFixed(0)}% (${(r.travas / r.rounds).toFixed(1)})  trinca ${(r.trincas / r.rounds).toFixed(2)}  faísca ${(r.faiscas / r.rounds).toFixed(2)}  maxSeq ${r.maxSeq.toFixed(0)}`;
  await Promise.all(Array.from({ length: os.cpus().length }, () => new Promise((ok) => { const w = new Worker(new URL(import.meta.url)); const prox = () => { const t = fila.shift(); w.postMessage(t || null); if (!t) ok(); }; w.on('message', (r) => { res.push(r); prox(); }); w.on('error', (e) => { console.error(e); ok(); }); prox(); })));
  const ord = Object.keys(PERFIS), on = Object.keys(IA.niveis); res.sort((a, b) => ord.indexOf(a.perfil) - ord.indexOf(b.perfil) || on.indexOf(a.nivel) - on.indexOf(b.nivel)); for (const r of res) console.log(linha(r)); if (process.argv[3]) fs.writeFileSync(process.argv[3], JSON.stringify(res, null, 1)); if (res.length !== tot) console.log('FALTOU', tot - res.length);
}
