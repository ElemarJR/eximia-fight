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
test('a R44 parte do Blender aprovado e preserva rig, expressões e cores', async () => {
  await MeshoptDecoder.ready;
  const io = new NodeIO()
    .registerExtensions(ALL_EXTENSIONS)
    .registerDependencies({ 'meshopt.decoder': MeshoptDecoder });
  const root = (await io.read(caminho)).getRoot();
  assert.deepEqual(root.getDefaultScene().getExtras(), {
    variante: 'fight',
    revisao: 'R44',
    base: 'R43',
    luz: 'Cycles',
    blendSha256: 'e9a98a024d4518461eb225e63014262d53422fbd604d51aa1abd08e4ba325a2a',
  });
  const malhas = root
    .getDefaultScene()
    .listChildren()
    .filter((n) => n.getMesh());
  assert.equal(malhas.length, 11);
  for (const n of malhas) {
    assert.equal(n.getSkin().listJoints().length, 54);
    const mesh = n.getMesh();
    const alvo = mesh.getExtras().targetNames;
    const p = mesh.listPrimitives()[0];
    assert.equal(p.getMaterial().getName(), mesh.getName() + 'R44');
    const pesos = p.getAttribute('WEIGHTS_0'),
      v = [];
    for (let i = 0; i < pesos.getCount(); i++) {
      pesos.getElement(i, v);
      assert.ok(Math.abs(v.reduce((a, b) => a + b, 0) - 1) < 0.01);
    }
    for (const t of [p, ...p.listTargets()])
      for (const c of ['POSITION', 'NORMAL', 'COLOR_0'])
        assert.ok(t.getAttribute(c).getArray().every(Number.isFinite));
    if (mesh.getName() === 'cabeca')
      assert.deepEqual(alvo, ['neutro', 'defesa', 'janelas', 'susto', 'choque', 'piscar', 'perfil']);
    if (mesh.getName() === 'cabelo') {
      assert.ok(p.getMaterial().getBaseColorTexture()?.getImage()?.length);
      const uv = p.getAttribute('TEXCOORD_0');
      assert.equal(uv.getCount(), p.getAttribute('POSITION').getCount());
      assert.ok(uv.getArray().every(Number.isFinite));
    }
    if (mesh.getName() === 'cabelo')
      assert.deepEqual(alvo, ['arrepio', 'defesa', 'janelas', 'susto', 'perfil']);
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
test('o atlas das mechas da R44 não tem cor de pele', async () => {
  const { default: sharp } = await import('sharp');
  await MeshoptDecoder.ready;
  const io = new NodeIO()
    .registerExtensions(ALL_EXTENSIONS)
    .registerDependencies({ 'meshopt.decoder': MeshoptDecoder });
  const rosado = async (arq) => {
    const textura = (await io.read(arq)).getRoot().listTextures().find((t) => t.getName() === 'Fibras');
    assert.deepEqual(textura.getSize(), [3072, 4096]);
    const { data } = await sharp(textura.getImage()).resize(384, 512).raw().toBuffer({ resolveWithObject: true });
    let n = 0;
    for (let i = 0; i < data.length; i += 3) {
      const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
      if (r > 175 && r < 245 && g / r < 0.7 && b / r > 0.54) n++;
    }
    return n / (data.length / 3);
  };
  const antes = await rosado(caminho.replace('r44', 'r43')), depois = await rosado(caminho);
  assert.ok(antes > 2e-4 && depois < antes / 20, `rosado: ${antes} na R43, ${depois} na R44`);
});
test('os pontos neutros do atlas da R44 continuam sem cor', async () => {
  // Os fios do arrepio, o rosto e a roupa da escultura têm a cor nos vértices e leem estes pontos nas três leituras
  const { default: sharp } = await import('sharp');
  await MeshoptDecoder.ready;
  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder });
  const textura = (await io.read(caminho)).getRoot().listTextures().find((t) => t.getName() === 'Fibras');
  const { data, info } = await sharp(textura.getImage()).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  for (const [x, y, tom] of [[0, 0, 255], [0, 2048, 255], [2048, 0, 255], [1024, 14, 229], [1024, 2062, 229], [2062, 1023, 229]]) {
    const i = 3 * (y * info.width + x);
    for (let j = 0; j < 3; j++) assert.ok(Math.abs(data[i + j] - tom) < 5, `${x},${y}: ${[...data.subarray(i, i + 3)]}`);
  }
});
test('no susto da R44 o lado de dentro das sobrancelhas fica mais alto que o de fora', async () => {
  await MeshoptDecoder.ready;
  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder });
  const mesh = (await io.read(caminho)).getRoot().listMeshes().find((m) => m.getName() === 'cabeca');
  const p = mesh.listPrimitives()[0], base = p.getAttribute('POSITION'), mat = p.getAttribute('TEXCOORD_0');
  const susto = p.listTargets()[mesh.getExtras().targetNames.indexOf('susto')].getAttribute('POSITION');
  const pontos = [], a = [], b = [];
  for (let i = 0; i < base.getCount(); i++) {
    if (Math.abs(mat.getElement(i, a)[0] - 0.25) > 0.01) continue;
    base.getElement(i, a); susto.getElement(i, b);
    pontos.push([a[0] + b[0], a[1] + b[1]]);
  }
  for (const lado of [-1, 1]) {
    const l = pontos.filter((q) => q[0] * lado > 0).sort((q, r) => Math.abs(q[0]) - Math.abs(r[0])), k = l.length >> 2;
    const media = (v) => v.reduce((s, q) => s + q[1], 0) / v.length;
    assert.ok(media(l.slice(0, k)) > media(l.slice(-k)) + 0.01);
  }
});
