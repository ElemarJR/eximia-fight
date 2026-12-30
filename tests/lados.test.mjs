// Os dois lados jogáveis: comandos do Fernandinho, IA do Elemarzinho e o tutorial de cada um.
import test from 'node:test'; import assert from 'node:assert/strict';
import { Luta, vazio, BOTOES } from '../src/sim/sim.js'; import { Elemarzinho } from '../src/ai/elemarzinho.js'; import { Fernandinho } from '../src/ai/fernandinho.js'; import { novaAula } from '../src/aula.js';
const c = (s = '') => { const v = vazio(); for (const k of s.split(' ')) if (k) v[k] = true; return v; };
function lutar(a, b, s, cada) { const l = new Luta(s, { jogador: 'f' }), x = new Elemarzinho(a, s), y = new Fernandinho(b, s); let g = 0; while (!l.fimRound && g++ < 9000) { const e = x.comando(l); l.passo(e, y.comando(l)); cada?.(l, e); } return l; }

for (const [nome, bot, est] of [['projétil', 'desenhar', 'envio'], ['tampada', 'riscar', 'tampada'], ['empurrão', 'marcar', 'empurra'], ['chute', 'chutar', 'bicuda']]) test(`jogador de Fernandinho: ${nome}`, () => { const l = new Luta(1, { jogador: 'f' }); l.passo(c(), c(bot)); assert.equal(l.f.golpe, est); });
test('jogador de Fernandinho: raio gigante no botão próprio', () => { const l = new Luta(1, { jogador: 'f' }); l.passo(c(), c('tela')); assert.equal(l.f.est, 'tela'); });
test('jogador de Fernandinho: janelas pedidas durante outro golpe saem mesmo soltando o botão antes', () => { const l = new Luta(1, { jogador: 'f' }); l.passo(c(), c('riscar')); for (let i = 1; i < 40; i++) l.passo(c(), i >= 17 && i < 19 ? c('baixo desenhar') : c()); assert.equal(l.f.est, 'abas'); });
test('toque rápido em Defender ergue a guarda do Fernandinho', () => { const l = new Luta(1, { jogador: 'f' }); l.passo(c(), c('defender')); assert.equal(l.f.est, 'defesa'); });

test('IA do Elemarzinho: mesma semente, mesma luta', () => { assert.deepEqual(lutar('pleno', 'pleno', 5).resumo(), lutar('pleno', 'pleno', 5).resumo()); });
test('IA do Elemarzinho só aperta botões e paga a Tinta', () => { for (const n of ['junior', 'pleno', 'senior']) lutar(n, 'pleno', 11, (l, e) => { assert.deepEqual(Object.keys(e).sort(), [...BOTOES].sort()); assert.ok(l.e.rec >= 0 && l.e.rec <= l.e.recMax); }); });
test('IA do Elemarzinho se movimenta: livre, passa menos de um quarto do tempo parado', () => { for (const n of ['pleno', 'senior']) { let par = 0, tot = 0; for (let s = 1; s <= 6; s++) lutar(n, 'pleno', s, (l) => { if (l.congelado || !['parado', 'andar', 'correr', 'correrPrep', 'agachado'].includes(l.e.est)) return; tot++; if (l.e.est === 'parado') par++; }); assert.ok(par / tot < 0.25, `${n}: ${(par / tot).toFixed(2)}`); } });
test('níveis do Elemarzinho em ordem de força', () => { const v = ['junior', 'pleno', 'senior'].map((n) => { let k = 0; for (let s = 1; s <= 30; s++) if (lutar(n, 'pleno', s * 31).fimRound?.vencedor === 'e') k++; return k; }); assert.ok(v[0] < v[1] && v[1] < v[2], v.join()); });

for (const lado of ['e', 'f']) test(`tutorial do ${lado === 'e' ? 'Elemarzinho' : 'Fernandinho'} termina obedecendo às dicas`, () => {
  const a = novaAula(lado); let i = 0; for (; i < 6000 && !a.feito; i++) { const v = vazio(); if (lado === 'e' && a.passoN === 2) v.defender = true; // essa etapa pede para segurar
    if (a.dica) for (const g of a.dica) for (const k of g) if (['esq', 'dir', 'baixo', 'correr', 'defender'].includes(k) || i % 6 === 0) v[k] = true; const r = a.comandoRival(); a.depois(lado === 'e' ? a.luta.passo(v, r) : a.luta.passo(r, v)); } assert.ok(a.feito, `parou no passo ${a.passoN + 1}`);
});
