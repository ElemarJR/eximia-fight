// Empacota a geometria, as expressões e o esqueleto extraídos do Blender R43.
import sharp from 'sharp';
import { fibra } from '../personagens/fernandinho-3d/modelo/fight/r43/estudio/fibra.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { Document, NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { meshopt } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';

function ler(pasta) {
  const { ossos, partes, rig, fonte, luz } = JSON.parse(fs.readFileSync(path.join(pasta, 'malhas.json')));
  const bin = fs.readFileSync(path.join(pasta, 'malhas.bin'));
  let offset = bin.byteOffset;
  function pegar(n, tipo = Float32Array) {
    const a = new tipo(bin.buffer, offset, n);
    offset += a.byteLength;
    return a;
  }
  for (const p of partes) {
    p.canais = [
      pegar(3 * p.n),
      pegar(3 * p.n),
      pegar(3 * p.n),
      pegar(4 * p.n),
      ...p.alvos.flatMap(() => [pegar(3 * p.n), pegar(3 * p.n), pegar(3 * p.n)]),
      pegar(4 * p.n, Uint16Array),
    ];
    p.indices = pegar(p.tri * 3, Uint32Array);
    if (p.uv) p.canais.push(pegar(2 * p.n));
  }
  if (offset !== bin.byteOffset + bin.byteLength) throw Error('Bloco de geometria incompleto');
  return { ossos, partes, rig, fonte, luz };
}

function reduzir(p) {
  const [pos, normais, cores] = p.canais;
  // Uma aresta pouco visível no sorriso pode definir a íris ou um dente no susto.
  const atributos = [normais, cores];
  const pesos = [0.012, 0.012, 0.012, 0.05, 0.05, 0.05];
  if (p.mesh === 'cabeca' || p.mesh === 'cabelo') {
    for (const [i, nome] of p.alvos.entries()) {
      if (!['susto', 'choque', 'arrepio', 'piscar', 'neutro'].includes(nome)) continue;
      atributos.push(p.canais[4 + 3 * i], p.canais[6 + 3 * i]);
      pesos.push(0.46, 0.46, 0.46, 0.032, 0.032, 0.032);
    }
  }
  const k = pesos.length;
  const features = new Float32Array(p.n * k);
  for (let i = 0; i < p.n; i++) {
    for (let j = 0; j < atributos.length; j++)
      for (let c = 0; c < 3; c++) features[k * i + 3 * j + c] = atributos[j][3 * i + c];
  }
  const [indices] = MeshoptSimplifier.simplifyWithAttributes(
    p.indices,
    pos,
    3,
    features,
    k,
    pesos,
    null,
    3 * p.limite,
    0.14,
    ['Permissive'],
  );
  if (!indices.length) throw Error(p.obj);
  const [remap, n] = MeshoptSimplifier.compactMesh(indices);
  const canais = p.canais.map((a) => {
    const k = a.length / p.n;
    const dest = new a.constructor(n * k);
    for (let i = 0; i < p.n; i++)
      if (remap[i] < n) for (let j = 0; j < k; j++) dest[remap[i] * k + j] = a[i * k + j];
    return dest;
  });
  return { indices, canais, n };
}

const [pasta, saida] = process.argv.slice(2);
if (!saida) throw Error('Uso: node tools/arena-r43.mjs pasta saida.glb');
await Promise.all([MeshoptSimplifier.ready, MeshoptEncoder.ready]);
const d = new Document(),
  cena = d.createScene('Arena'),
  buffer = d.createBuffer();
d.getRoot().setDefaultScene(cena);
const { ossos, partes, rig, fonte, luz } = ler(pasta);
const attr = (a, k) => d.createAccessor().setType(k).setBuffer(buffer).setArray(a);
const skin = d.createSkin('Fernandinho');
const nos = new Map(rig.map((b) => [b.nome, d.createNode(b.nome).setMatrix(b.local)]));
for (const b of rig) (b.pai ? nos.get(b.pai) : cena).addChild(nos.get(b.nome));
for (const nome of ossos) skin.addJoint(nos.get(nome));
skin.setInverseBindMatrices(
  attr(new Float32Array(ossos.flatMap((nome) => rig.find((b) => b.nome === nome).inversa)), 'MAT4'),
);
for (const nome of new Set(partes.map((p) => p.mesh))) {
  const grupo = partes.filter((p) => p.mesh === nome);
  const alvos = grupo[0].alvos;
  const lotes = grupo.map(reduzir);
  const n = lotes.reduce((s, p) => s + p.n, 0);
  const canais = lotes[0].canais.map((a) => new a.constructor((n * a.length) / lotes[0].n));
  const indices = new Uint32Array(lotes.reduce((s, p) => s + p.indices.length, 0));
  let cursor = 0,
    vertice = 0;
  for (const parte of lotes) {
    parte.canais.forEach((a, i) => canais[i].set(a, vertice * (a.length / parte.n)));
    for (const i of parte.indices) indices[cursor++] = i + vertice;
    vertice += parte.n;
  }
  const [pos, normais, cores, pesos] = canais;
  const fios = grupo[0].uv;
  const j = canais.at(fios ? -2 : -1);

  const mat = d
    .createMaterial(nome + 'R43')
    .setMetallicFactor(0)
    .setRoughnessFactor(0.79)
    .setDoubleSided(true);
  const p = d
    .createPrimitive()
    .setMaterial(mat)
    .setIndices(attr(indices, 'SCALAR'))
    .setAttribute('POSITION', attr(pos, 'VEC3'))
    .setAttribute('NORMAL', attr(normais, 'VEC3'))
    .setAttribute('COLOR_0', attr(cores, 'VEC3'))
    .setAttribute('WEIGHTS_0', attr(pesos, 'VEC4'))
    .setAttribute('JOINTS_0', attr(j, 'VEC4'));
  if (fios) {
    p.setAttribute('TEXCOORD_0', attr(canais.at(-1), 'VEC2'));
    mat.setBaseColorTexture(await fibra(d, sharp));
  }
  const m = d.createMesh(nome).addPrimitive(p);
  if (alvos.length) {
    m.setExtras({ targetNames: alvos }).setWeights(alvos.map(() => 0));
    alvos.forEach((k, i) =>
      p.addTarget(
        d
          .createPrimitiveTarget(k)
          .setAttribute('POSITION', attr(canais[4 + 3 * i], 'VEC3'))
          .setAttribute('NORMAL', attr(canais[5 + 3 * i], 'VEC3'))
          .setAttribute('COLOR_0', attr(canais[6 + 3 * i], 'VEC3')),
      ),
    );
  }
  cena.addChild(d.createNode(nome).setSkin(skin).setMesh(m));
}
// Cena auxiliar do gesto fechado. A cena padrão continua com os 54 ossos.
if (fs.existsSync(path.join(pasta, 'pegada.json'))) {
  const { n, t, ombros } = JSON.parse(fs.readFileSync(path.join(pasta, 'pegada.json')));
  const data = fs.readFileSync(path.join(pasta, 'pegada.bin'));
  const canais = [0, 3, 6, 9].map(
    (i) => new Float32Array(data.buffer, data.byteOffset + i * 4 * n, (i === 9 ? 2 : 3) * n),
  );
  const indices = new Uint32Array(data.buffer, data.byteOffset + 44 * n, t * 3);
  const r = reduzir({ n, indices, canais, limite: 29500, obj: 'Defender' });
  const prim = d
    .createPrimitive()
    .setIndices(attr(r.indices, 'SCALAR'))
    .setMaterial(d.createMaterial('PegadaR43').setDoubleSided(true).setRoughnessFactor(0.92))
    .setAttribute('POSITION', attr(r.canais[0], 'VEC3'))
    .setAttribute('NORMAL', attr(r.canais[1], 'VEC3'))
    .setAttribute('COLOR_0', attr(r.canais[2], 'VEC3'))
    .setAttribute('TEXCOORD_0', attr(r.canais[3], 'VEC2'));
  d.createScene('Defender')
    .setExtras({ ombros })
    .addChild(d.createNode('Pegada').setMesh(d.createMesh('Pegada').addPrimitive(prim)));
}
cena.setExtras({ variante: 'fight', revisao: 'R43', blendSha256: fonte, luz });
await d.transform(meshopt({ encoder: MeshoptEncoder, level: 'high' }));
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ 'meshopt.encoder': MeshoptEncoder });
await io.write(saida, d);
console.log(saida, fs.statSync(saida).size);
