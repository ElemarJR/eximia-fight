import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptDecoder } from 'meshoptimizer';
import { fonte } from '../tools/variantes.mjs';

const caminho = fonte('fernandinho', 'fight');
test('o jogo distribuído incorpora o GLB da arena fixado no submódulo', () => {
  const glb = readFileSync(caminho);
  const html = readFileSync('jogar/index.html', 'utf8');
  assert.ok(
    html.includes('f:"' + glb.toString('base64') + '"'),
    'Execute npm run build com os submódulos atualizados',
  );
});
const abrir = async () => {
  await MeshoptDecoder.ready;
  return (await new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder }).read(caminho)).getRoot();
};
const EXPRESSOES = ['neutro', 'defesa', 'janelas', 'susto', 'choque', 'piscar', 'perfil'];
// posição de cada vértice com um alvo aplicado, em metros. A compressão guarda cada malha na sua própria escala, desfeita pela pele
const pontosDe = (no, alvo) => {
  const malha = no.getMesh(), p = malha.listPrimitives()[0], base = p.getAttribute('POSITION'), t = alvo && p.listTargets()[malha.getExtras().targetNames.indexOf(alvo)].getAttribute('POSITION'), a = [], b = [0, 0, 0];
  const pele = no.getSkin(), m = new THREE.Matrix4().fromArray(pele.listJoints()[0].getWorldMatrix()).multiply(new THREE.Matrix4().fromArray(pele.getInverseBindMatrices().getElement(0, [])));
  return Array.from({ length: base.getCount() }, (_, i) => { base.getElement(i, a); if (t) t.getElement(i, b); return new THREE.Vector3(a[0] + b[0], a[1] + b[1], a[2] + b[2]).applyMatrix4(m).toArray(); });
};
test('a R46 parte do Original e preserva rig, pesos e expressões', async () => {
  const root = await abrir(), cena = root.getDefaultScene();
  assert.deepEqual(cena.getExtras(), {
    variante: 'fight',
    revisao: 'R46',
    base: 'Original',
    luz: 'Cycles',
    blendSha256: 'e9a98a024d4518461eb225e63014262d53422fbd604d51aa1abd08e4ba325a2a',
  });
  const nos = root.listNodes().filter((n) => n.getMesh() && n.getSkin());
  assert.equal(nos.length, 24);
  // nada de peça antiga viajando junto
  assert.equal(root.listMeshes().length, 25);
  for (const n of nos) {
    assert.equal(n.getSkin().listJoints().length, 54);
    const mesh = n.getMesh(), p = mesh.listPrimitives()[0], pesos = p.getAttribute('WEIGHTS_0'), v = [];
    for (let i = 0; i < pesos.getCount(); i++) {
      pesos.getElement(i, v);
      assert.ok(Math.abs(v.reduce((a, b) => a + b, 0) - 1) < 0.01);
    }
    for (const t of [p, ...p.listTargets()]) for (const c of ['POSITION', 'NORMAL']) assert.ok(t.getAttribute(c)?.getArray().every(Number.isFinite) ?? t !== p);
    if (/^(cabeca|olho_|cilios|sobrancelha|dentes|lingua)/.test(mesh.getName())) assert.deepEqual(mesh.getExtras().targetNames, EXPRESSOES);
    if (mesh.getName() === 'cabelo') assert.deepEqual(mesh.getExtras().targetNames, ['arrepio']);
  }
});

import { Personagem } from '../src/view/personagem.js';
test('Carregar, Defender, Janelas e Choque acionam os alvos da R43', () => {
  assert.equal(fonte('fernandinho'), caminho);
  const p = Object.create(Personagem.prototype);
  p.r43 = p.fight = true;
  const alvo = (nomes) => ({
    morphTargetDictionary: Object.fromEntries(nomes.map((k, i) => [k, i])),
    morphTargetInfluences: nomes.map(() => 0),
  });
  const face = alvo(['defesa', 'janelas', 'susto', 'choque', 'perfil', 'piscar', 'neutro']);
  p.faces = [face];
  p.mechas = alvo(['arrepio', 'defesa', 'janelas', 'susto', 'perfil']);
  for (const [est, esperado] of [
    ['parado', 'susto'],
    ['defesa', 'defesa'],
    ['abas', 'janelas'],
    ['sentado', 'choque'],
  ]) {
    const luta = est === 'sentado' ? { fimRound: { vencedor: 'e', motivo: 'nocaute', t: 80 } } : {};
    p.rosto({ id: 'f', est, carregando: est === 'parado' ? 120 : 0 }, luta, 1, null, 1);
    const valor = face.morphTargetInfluences[face.morphTargetDictionary[esperado]];
    assert.ok(valor > 0);
    assert.equal(face.morphTargetInfluences.filter(Boolean).length, 1);
    if (esperado !== 'choque')
      assert.equal(p.mechas.morphTargetInfluences[p.mechas.morphTargetDictionary[esperado]], valor);
  }
});

import * as THREE from 'three';
import { notebookAnimado, defesa43 } from '../personagens/fernandinho-3d/modelo/fight/r43/notebook.js';
test('a tampa fecha em paralelo e o notebook da R43 mantém o teclado e as portas', () => {
  const scene = new THREE.Group();
  const base = new THREE.Group(),
    tampa = new THREE.Group();
  base.name = 'laptop';
  tampa.name = 'tampa';
  scene.add(base);
  base.add(tampa);
  const fechado = new THREE.Quaternion().setFromAxisAngle(
    new THREE.Vector3(0, 0, 1),
    THREE.MathUtils.degToRad(88),
  );
  const curva = new THREE.QuaternionKeyframeTrack(
    'tampa.quaternion',
    [0, 1],
    [0, 0, 0, 1, ...fechado.toArray()],
  );
  const animations = [new THREE.AnimationClip('Defender', 1, [curva])];
  notebookAnimado(THREE, { scene, animations });
  assert.equal(base.getObjectByName('Teclado').count, 60);
  assert.equal(base.getObjectByName('Portas').count, 6);
  assert.ok(tampa.getObjectByName('Vidro'));
  const q = new THREE.Quaternion().fromArray(curva.values, 4);
  assert.ok(Math.abs(new THREE.Vector3(0, 1, 0).applyQuaternion(q).y) < 1e-5);
});

test('a pegada do Blender mantém as falanges junto à borda e permite mover os ombros', async () => {
  const { GLTFLoader } = await import('three/examples/jsm/loaders/GLTFLoader.js');
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  // O teste da geometria dispensa o decodificador de PNG do navegador.
  loader.register(() => ({
    name: 'testeSemImagem',
    loadTexture: () => Promise.resolve(new THREE.Texture()),
  }));
  const gltf = await loader.parseAsync(Uint8Array.from(readFileSync(caminho)).buffer, '');
  const base = new THREE.Group(),
    tampa = new THREE.Group();
  base.scale.set(1.92, 1.87, 1.58);
  base.add(tampa);
  const bracos = ['braco_E', 'braco_D'].map((n) => gltf.scene.getObjectByName(n));
  const atualizar = defesa43(THREE, gltf, base, tampa);
  const pegada = base.getObjectByName('Pegada');
  assert.ok(pegada);
  atualizar(true);
  assert.equal(pegada.visible, false);
  tampa.rotation.z = Math.PI / 2;
  atualizar(true);
  assert.ok(pegada.visible && bracos.every((b) => !b.visible));
  const { position, uv } = pegada.geometry.attributes;
  assert.equal(position.count, uv.count);
  const anterior = position.array.slice();
  gltf.scene.getObjectByName('mixamorigLeftArm').position.y += 0.05;
  atualizar(true);
  let fixos = 0,
    deslocados = 0;
  for (let i = 0; i < position.count; i++) {
    const dif = new THREE.Vector3()
      .fromArray(anterior, 3 * i)
      .distanceTo(new THREE.Vector3().fromBufferAttribute(position, i));
    assert.ok(Number.isFinite(dif));
    if (uv.getX(i) === 0 && uv.getY(i) === 0) {
      assert.equal(dif, 0);
      fixos++;
    }
    if (dif > 0.01) deslocados++;
  }
  assert.ok(fixos > 100 && deslocados > 100);
  atualizar(false);
  assert.ok(!pegada.visible && bracos.every((b) => b.visible));
  assert.deepEqual(pegada.parent.position.toArray(), [0, 0, 0]);
  assert.deepEqual(pegada.parent.scale.toArray(), [1, 1, 1]);
});
test('o cabelo da R46 é castanho em toda a textura, sem tinta de pele', async () => {
  const { default: sharp } = await import('sharp');
  const cabelo = (await abrir()).listMeshes().find((m) => m.getName() === 'cabelo').listPrimitives()[0];
  const d = await sharp(cabelo.getMaterial().getBaseColorTexture().getImage()).removeAlpha().raw().toBuffer();
  let fora = 0;
  for (let i = 0; i < d.length; i += 3) if (!(d[i] >= d[i + 1] && d[i + 1] >= d[i + 2] && d[i + 1] > 0.6 * d[i])) fora++;
  assert.ok(fora / (d.length / 3) < 0.01, `${fora} pontos fora do castanho`);
});
test('no choque da R46 as mechas saem da cabeça; em repouso ficam recolhidas', async () => {
  const cabelo = (await abrir()).listNodes().find((n) => n.getMesh()?.getName() === 'cabelo');
  const topo = (v) => v.reduce((m, p) => Math.max(m, p[1]), 0), a = topo(pontosDe(cabelo)), b = topo(pontosDe(cabelo, 'arrepio'));
  assert.ok(b > a + 0.15, `${a} -> ${b}`);
});
test('na R46 a barra da polo não acompanha o braço', async () => {
  const no = (await abrir()).listNodes().find((n) => n.getMesh()?.getName() === 'camisa'), p = no.getMesh().listPrimitives()[0];
  const nomes = no.getSkin().listJoints().map((j) => j.getName()), J = p.getAttribute('JOINTS_0'), W = p.getAttribute('WEIGHTS_0'), j = [], w = [];
  let manga = 0, barra = 0;
  for (let i = 0; i < J.getCount(); i++) {
    J.getElement(i, j); W.getElement(i, w);
    const soma = (r) => j.reduce((s, o, k) => s + (r.test(nomes[o]) ? w[k] : 0), 0), braco = soma(/(Left|Right)Arm$/);
    if (braco > 0.9) manga++;
    if (soma(/Hips|UpLeg/) > 0.5) { barra++; assert.ok(braco < 0.02, 'a barra segue o braço'); }
  }
  assert.ok(manga > 800 && barra > 100, `${manga} na manga, ${barra} na barra`);
});
test('no susto da R46 a sobrancelha sobe por dentro, e a boca abre no susto e no choque', async () => {
  const ns = (await abrir()).listNodes(), acha = (n) => ns.find((o) => o.getMesh()?.getName() === n);
  for (const n of ['sobrancelha_E', 'sobrancelha_D']) {
    const media = (alvo, dentro) => { const v = pontosDe(acha(n), alvo).sort((a, b) => Math.abs(a[0]) - Math.abs(b[0])), k = v.length >> 2, q = dentro ? v.slice(0, k) : v.slice(-k); return q.reduce((s, p) => s + p[1], 0) / k; };
    assert.ok(media('susto', true) - media('neutro', true) > 0.03);
    assert.ok(media('susto', true) - media('neutro', true) > media('susto', false) - media('neutro', false) + 0.01);
  }
  const meio = (n, alvo) => pontosDe(acha(n), alvo).filter((p) => Math.abs(p[0]) < 0.02).map((p) => p[1]);
  const vao = (alvo) => Math.min(...meio('dentes_cima', alvo)) - Math.max(...meio('dentes_baixo', alvo));
  assert.ok(vao('susto') > 0.015 && vao('choque') > 0.03 && vao('neutro') < 0.01, [vao('neutro'), vao('susto'), vao('choque')].join());
});
