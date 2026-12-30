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

test('O choque da ficha fecha os olhos do Fernandinho Fight apenas na fase final do nocaute', () => {
  const face = {
    morphTargetDictionary: { eyeBlinkLeft: 0, eyeBlinkRight: 1, eyeSquintLeft: 2, mouthSmileLeft: 3 },
    morphTargetInfluences: [0, 0, 0, 0],
  };
  const personagem = Object.create(Personagem.prototype);
  personagem.fight = true;
  personagem.faces = [face];
  const fimRound = { vencedor: 'e', motivo: 'nocaute', t: 44 };
  const aplicar = () => personagem.rosto({ id: 'f', est: 'caido' }, { fimRound }, 0, null, 1);
  aplicar();
  assert.ok(face.morphTargetInfluences[0] < .9);
  fimRound.t++;
  aplicar();
  const [esquerdo, direito, contracao, sorriso] = face.morphTargetInfluences;
  assert.ok(esquerdo > .95 && direito > .95);
  assert.equal(contracao, 0);
  assert.ok(sorriso > .9);
  personagem.fight = false;
  aplicar();
  assert.ok(Math.abs(face.morphTargetInfluences[0] - .28) < 1e-6);
});
