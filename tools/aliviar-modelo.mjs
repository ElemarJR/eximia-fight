// node tools/aliviar-modelo.mjs entrada.glb saida.glb [triangulos=25000] [textura=1024] -> versão leve numa cópia. Mantém esqueleto, pesos e expressões; tira as animações.
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, prune, weld, simplifyPrimitive, textureCompress, meshopt } from '@gltf-transform/functions';
import { MeshoptSimplifier, MeshoptEncoder } from 'meshoptimizer';
import sharp from 'sharp';
import fs from 'node:fs';
const [, , ent, sai, alvo = 25000, tam = 1024] = process.argv;
if (!sai) {
  console.log('uso: node tools/aliviar-modelo.mjs entrada.glb saida.glb [triangulos] [textura]');
  process.exit(2);
}
if (ent === sai) throw new Error('A saída precisa ser outro arquivo: o original não é alterado.');
await MeshoptSimplifier.ready;
await MeshoptEncoder.ready;
const io = new NodeIO()
    .registerExtensions(ALL_EXTENSIONS)
    .registerDependencies({ 'meshopt.encoder': MeshoptEncoder }),
  d = await io.read(ent),
  R = d.getRoot();
const conta = () =>
  R.listMeshes()
    .flatMap((m) => m.listPrimitives())
    .reduce((s, p) => s + (p.getIndices()?.getCount() ?? p.getAttribute('POSITION').getCount()) / 3, 0);
const antes = conta();
for (const a of R.listAnimations()) {
  for (const x of [...a.listChannels(), ...a.listSamplers()]) x.dispose();
  a.dispose();
}
// cadarço é feito de tubos soltos, que a simplificação comum não reduz: aqui vai a versão grosseira, que ninguém nota nesse tamanho
await d.transform(dedup(), weld());
for (const m of R.listMeshes())
  if (/^cadarco/.test(m.getName()))
    for (const p of m.listPrimitives()) {
      const i = Uint32Array.from(p.getIndices().getArray()),
        v = Float32Array.from(p.getAttribute('POSITION').getArray()),
        [n] = MeshoptSimplifier.simplifySloppy(i, v, 3, null, 1500, 0.05);
      p.setIndices(d.createAccessor().setType('SCALAR').setArray(n).setBuffer(R.listBuffers()[0]));
    }
// O rosto Fight guarda as íris e as arcadas em cores de vértice.
// A distância espacial sozinha não preserva a borda da pupila nem os dentes.
for (const mesh of R.listMeshes())
  for (const p of mesh.listPrimitives()) {
    const face = p.getMaterial()?.getName() === 'cabecaFight';
    const retrato = face && p.getExtras().retrato;
    const cabelo = p.getMaterial()?.getName() === 'cabeloFight' && !!p.getAttribute('COLOR_0');
    const simplifier =
      face || cabelo
        ? {
            simplify(indices, pos, stride, count, error, flags) {
              const rgb = p.getAttribute('COLOR_0').getArray();
              if (cabelo) {
                // Preservar a direção das mechas e evitar planos de brilho entre as curvas.
                const normais = p.getAttribute('NORMAL').getArray();
                const atributos = new Float32Array(2 * rgb.length);
                for (let i = 0; i < rgb.length; i += 3) {
                  atributos.set(normais.subarray(i, i + 3), 2 * i);
                  atributos.set(rgb.subarray(i, i + 3), 2 * i + 3);
                }
                return MeshoptSimplifier.simplifyWithAttributes(
                  indices,
                  pos,
                  stride,
                  atributos,
                  6,
                  [0.026, 0.026, 0.026, 0.095, 0.095, 0.095],
                  null,
                  count,
                  error,
                  flags,
                );
              }
              // As duas arcadas quase se tocam em repouso, mas se separam na animação.
              const lock = new Uint8Array(pos.length / 3);
              // Referencial do gerador do retrato. Compatível com os GLBs anteriores.
              const { topo, unidade } = p.getExtras().retrato || { topo: 1.935, unidade: 0.00437 };
              for (let i = 0; i < lock.length; i++) {
                const [x, y, z] = pos.subarray(i * 3, i * 3 + 3);
                const u = Math.abs(x) / unidade,
                  v = (topo - y) / unidade,
                  w = z / unidade;
                const boca = u < 34 && v > 143 && v < 153 && w > 41;
                const iris = Math.abs(u - 25) < 9 && Math.abs(v - 101) < 7 && w > 55;
                if (boca || iris) lock[i] = 1;
              }
              return MeshoptSimplifier.simplifyWithAttributes(
                indices,
                pos,
                stride,
                rgb,
                3,
                [0.15, 0.15, 0.15],
                lock,
                count,
                error,
                flags,
              );
            },
          }
        : MeshoptSimplifier;
    // A coroa ocupa mais vértices que o rosto. Reservar detalhes da expressão
    // independentemente da densidade das mechas, em particular nariz e sobrancelhas.
    const parcela = retrato ? 0.62 : cabelo ? 1.22 : 0;
    const reserva = (3 * alvo * parcela) / p.getIndices().getCount();
    simplifyPrimitive(p, {
      simplifier,
      ratio: Math.min(1, Math.max(reserva, ((face ? 1.3 : 1) * alvo) / antes)),
      error: 0.02,
      lockBorder: face,
    });
  }
await d.transform(
  textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [+tam, +tam], quality: 86 }),
  prune(),
  meshopt({ encoder: MeshoptEncoder, level: 'high' }),
);
await io.write(sai, d);
console.log(
  `${Math.round(antes)} -> ${Math.round(conta())} triângulos, ${(fs.statSync(ent).size / 1048576).toFixed(1)} -> ${(fs.statSync(sai).size / 1048576).toFixed(2)} MB`,
);
for (const m of R.listMeshes())
  for (const p of m.listPrimitives())
    console.log(
      ' ',
      m.getName(),
      Math.round((p.getIndices()?.getCount() ?? 0) / 3),
      'tri',
      p.listTargets().length,
      'expressões',
      p.getMaterial()?.getName() || '',
    );
