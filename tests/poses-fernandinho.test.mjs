import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pose } from '../src/view/boneco.js';
import { Luta, DADOS } from '../src/sim/sim.js';

function quadro(est, fight, dir = -1, distancia = 3) {
  const luta = new Luta(1);
  luta.e.x = 8;
  luta.f.x = 8 - distancia * dir;
  const ator = { ...luta.f, dir, est, t: 18, carregando: est === 'parado' };
  return pose(ator, luta, DADOS, 0, null, fight);
}

test('Q216 e Q315 preservam as poses do Original e usam ajustes distintos em Fight', () => {
  assert.equal(quadro('abas', false).cab, -83);
  assert.equal(quadro('defesa', false).la, -56);
  const apoio = quadro('abas', true);
  assert.equal(apoio.pm, 1);
  assert.ok(Math.abs(apoio.tr + apoio.cab) < 5);
  const defesa = quadro('defesa', true);
  // Na ficha de combate, o notebook fechado acompanha a diagonal de 46°.
  assert.ok(Math.abs(defesa.la + 46) < 3);
  assert.ok(defesa.lt <= -60);
  assert.ok(Math.abs(defesa.tr + defesa.cab) < 7);
  assert.ok(defesa.px === 0);
  assert.ok(quadro('defesa', true, -1, 1.2).px < 0);
});

test('Q589 espelha a tela para os dois lados da luta', () => {
  const esquerda = quadro('parado', true);
  const direita = quadro('parado', true, 1);
  assert.ok(esquerda.lr > -180 && direita.lr < -180);
  assert.equal(esquerda.lr + direita.lr, -360);
  assert.equal(esquerda.lx, direita.lx);
  assert.equal(quadro('parado', false).lr, 0);
});

test('Carregar conserva o alcance dos dois braços na animação exportada', () => {
  const path = new URL('../personagens/fernandinho-3d/modelo/fight/montagem/luta.json', import.meta.url);
  const clipe = JSON.parse(readFileSync(path, 'utf8')).movimentos.Carregar;
  for (const lado of ['Left', 'Right']) for (const osso of ['ForeArm', 'Hand']) {
    const pontos = clipe.posicoes['mixamorig:' + lado + osso];
    assert.ok(pontos && (pontos.length === 1 || pontos.length === clipe.quadros));
    assert.ok(pontos.every(p => p.length === 3 && p.every(Number.isFinite)));
  }
});

test('Defender e Carregar mantêm a extensão da perna de apoio na exportação', () => {
  const path = new URL('../personagens/fernandinho-3d/modelo/fight/montagem/luta.json', import.meta.url);
  const { movimentos } = JSON.parse(readFileSync(path, 'utf8'));
  for (const nome of ['Defender', 'Carregar']) {
    const clipe = movimentos[nome];
    for (const osso of ['LeftLeg', 'LeftFoot']) {
      const pontos = clipe.posicoes['mixamorig:' + osso];
      assert.equal(pontos.length, nome === 'Carregar' ? 1 : clipe.quadros);
      assert.ok(pontos.every(p => p.length === 3 && p.every(Number.isFinite)));
    }
  }
});
