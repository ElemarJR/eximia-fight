// node tools/aliviar-modelo.mjs entrada.glb saida.glb [triangulos=25000] [textura=1024] -> versão leve numa cópia. Mantém esqueleto, pesos e expressões; tira as animações.
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions'; import { dedup, prune, weld, simplify, textureCompress, meshopt } from '@gltf-transform/functions'; import { MeshoptSimplifier, MeshoptEncoder } from 'meshoptimizer'; import sharp from 'sharp'; import fs from 'node:fs';
const [, , ent, sai, alvo = 25000, tam = 1024] = process.argv; if (!sai) { console.log('uso: node tools/aliviar-modelo.mjs entrada.glb saida.glb [triangulos] [textura]'); process.exit(2); }
if (ent === sai) throw new Error('A saída precisa ser outro arquivo: o original não é alterado.');
await MeshoptSimplifier.ready; await MeshoptEncoder.ready; const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder }), d = await io.read(ent), R = d.getRoot();
const conta = () => R.listMeshes().flatMap((m) => m.listPrimitives()).reduce((s, p) => s + (p.getIndices()?.getCount() ?? p.getAttribute('POSITION').getCount()) / 3, 0); const antes = conta();
for (const a of R.listAnimations()) a.dispose();
await d.transform(dedup(), weld(), simplify({ simplifier: MeshoptSimplifier, ratio: Math.min(1, alvo / antes), error: 0.02, lockBorder: false }), textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [+tam, +tam], quality: 86 }), prune(), meshopt({ encoder: MeshoptEncoder, level: 'high' }));
await io.write(sai, d); console.log(`${Math.round(antes)} -> ${Math.round(conta())} triângulos, ${(fs.statSync(ent).size / 1048576).toFixed(1)} -> ${(fs.statSync(sai).size / 1048576).toFixed(2)} MB`);
for (const m of R.listMeshes()) for (const p of m.listPrimitives()) console.log(' ', m.getName(), Math.round((p.getIndices()?.getCount() ?? 0) / 3), 'tri', p.listTargets().length, 'expressões', p.getMaterial()?.getName() || '');
