import test from 'node:test';
import assert from 'node:assert/strict';
import { Personagem } from '../src/view/personagem.js';

test('Fight preserva a malha e usa o alvo arrepio no dano, nocaute e recuperação', () => {
  const cabelo = { morphTargetDictionary: { outro: 0, arrepio: 1 }, morphTargetInfluences: [0.3, 0] };
  const p = Object.create(Personagem.prototype);
  p.grupo = { getObjectByName: nome => nome === 'cabelo' && cabelo };
  p.prepararCabelo();
  for (const alvo of [0.45, 1, 0]) {
    for (let i = 0; i < 45; i++) p.cabelo(alvo);
    assert.ok(Math.abs(cabelo.morphTargetInfluences[1] - alvo) < 0.001);
    assert.equal(cabelo.morphTargetInfluences[0], 0.3);
  }
});

test('O modelo sem o alvo arrepio ainda usa os cachos do jogo', () => {
  const chamadas = [];
  Personagem.prototype.prepararCabelo.call({
    grupo: { getObjectByName: () => ({}) },
    arrepiar: () => chamadas.push('arrepiar'),
    cachos: () => chamadas.push('cachos'),
  });
  assert.deepEqual(chamadas, ['arrepiar', 'cachos']);
});
