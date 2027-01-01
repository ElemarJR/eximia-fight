// node tools/aliviar-elemarzinho.mjs entrada.glb saida.glb -> versão leve da Fight livre do Elemarzinho.
// A cabeça chega em 40 peças rígidas, presas ao osso, com a cor pintada nos vértices. Aqui elas viram poucas malhas,
// uma por material, sem perder a cor nem as expressões. As animações saem: quem move o personagem é o jogo.
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, prune, weldPrimitive, textureCompress, meshopt } from '@gltf-transform/functions';
import { MeshoptSimplifier, MeshoptEncoder } from 'meshoptimizer';
import sharp from 'sharp';
import fs from 'node:fs';

const [, , ent, sai] = process.argv;
if (!sai || ent === sai) { console.log('uso: node tools/aliviar-elemarzinho.mjs entrada.glb saida.glb'); process.exit(2); }
await MeshoptSimplifier.ready; await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder });
const d = await io.read(ent), R = d.getRoot(), B = R.listBuffers()[0];
const info = R.listScenes()[0].getExtras();
if (info.variante !== 'Fight' || !/^F\d+$/.test(info.revisao || '')) throw Error('O arquivo não é a Fight livre do Elemarzinho.');
for (const a of R.listAnimations()) { for (const x of [...a.listChannels(), ...a.listSamplers()]) x.dispose(); a.dispose(); }

const ALVOS = ['sorriso', 'susto', 'esforco', 'fala', 'piscar'];
// [malha final, peças de origem, material, triângulos]
const CABECA = [
  ['cabeca', /^(Rosto|Narina-?1)$/, 'Pele', 28000], ['cabeca', /^Orelha-?1$/, 'Pele', 8000], ['cabeca', /^Pescoco$/, 'Pele', 500],
  ['palpebra_DE', /^Pálpebra/, 'Pele', 9000], ['olho_D', /^(Globo|Íris castanha|Pupila)-1$/, 'Esclera', 1500], ['olho_E', /^(Globo|Íris castanha|Pupila)1$/, 'Esclera', 1500],
  ['olho_brilho', /^Brilho/, 'Luz', 160], ['dentes', /^Dentes/, 'Osso', 5000], ['sobrancelha', /^Sobrancelha/, 'Pelos', 12000],
  ['oculos', /^(Aro|Haste|Ponte|Dobradiça)/, 'Armação', 7000], ['oculos_aco', /^Rebite/, 'Aço', 420],
];
const CORPO = { pele_bracos: ['braco', 3600], jeans: ['calca', 5200], camiseta: ['camiseta', 8200], costura: ['camiseta_costura', 1500], gola: ['camiseta_gola', 1800], tenis_sola: ['sola', 1500], tenis_couro: ['tenis', 1500], ilhós: ['tenis_ilhos', 500], cadarço: ['tenis_cadarco', 700] };

// Variações suaves de cor que o estúdio do personagem calcula por pixel (assets/versoes/personagem.js). Cabem nos vértices.
const g = (x) => Math.exp(-x * x), ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function pintar(x, y, z, c) {
  const p = [x / .004044, y / .004044, z / .004044], a = Math.abs(p[0]), por = (k, v) => { for (let i = 0; i < 3; i++) c[i] *= 1 + k * v[i]; };
  const frente = ss(16, 47, p[2]); por(-frente * (1 - ss(21, 30, Math.abs(a - 27))) * ss(-19, -6, p[1]) * (1 - ss(9, 18, p[1])), [.215, .354, .402]);
  por((1 - ss(-79, -41, p[1])) * ss(-103, -80, p[1]), [.047, -.019, -.043]); por(frente * g((p[1] + 34 - .37 * (a - 43)) / 13) * g((a - 43) / 11), [.446, .274, .262]); por(ss(23, 54, p[1]), [-.067, -.008, .057]);
  por(-g((p[1] + 68.5) / 7) * g(p[0] / 19) * frente, [.245, .254, .245]); por(g((p[1] + 55.45 - .004 * p[0] * p[0]) / 2.02) * g(p[0] / 11.84) * frente, [.31, .174, .129]);
  por(ss(32, 57, a) * g((p[2] - 17) / 28) * g((p[1] + 26) / 27), [.126, .032, -.028]); por(-frente * g((p[1] + 40) / 4.3) * g(a / 13), [.288, .345, .344]);
  por(-(1 - ss(-57, -19, p[2])) * (1 - ss(0, 40, p[1])), [.205, .349, .371]); por(g((p[1] - 18) / 35) * g((p[2] + 14) / 34) * ss(44, 62, a), [.221, .232, .271]);
  por(frente * g((p[1] + 30) / 7) * g(a / 10), [.097, .04, .087]); por(g((p[1] + 47) / 13) * g((a - 56) / 10) * ss(12, 33, p[2]), [.334, .196, .131]);
  por(-g((p[1] + 58) / 14) * g((a - 42) / 12) * frente, [.243, .276, .266]); por(g((p[1] + 45) / 9) * g((a - 24) / 11) * frente, [.221, .21, .192]);
}

// junta peças: posição, normal, cor e uma coluna por expressão (zero em quem não se mexe)
function juntar(nos) {
  const J = { P: [], N: [], C: [], I: [], M: ALVOS.map(() => []), MN: ALVOS.map(() => []) };
  for (const no of nos) for (const p of no.getMesh().listPrimitives()) {
    const v0 = J.P.length / 3, A = (s) => p.getAttribute(s), P = A('POSITION'), N = A('NORMAL'), C = A('COLOR_0'), m = p.getMaterial(), f = m.getBaseColorFactor(), e = [], pele = m.getName() === 'Pele', nomes = no.getMesh().getExtras().targetNames || [], T = p.listTargets();
    for (let i = 0; i < P.getCount(); i++) { J.P.push(...P.getElement(i, e)); const [x, y, z] = e; J.N.push(...N.getElement(i, e)); const c = C ? C.getElement(i, []).slice(0, 3).map((q, k) => q * f[k]) : f.slice(0, 3); if (pele) pintar(x, y, z, c); J.C.push(...c);
      ALVOS.forEach((n, k) => { const t = T[nomes.indexOf(n)]; J.M[k].push(...(t ? t.getAttribute('POSITION').getElement(i, e) : [0, 0, 0])); J.MN[k].push(...(t?.getAttribute('NORMAL') ? t.getAttribute('NORMAL').getElement(i, e) : [0, 0, 0])); }); }
    for (const i of p.getIndices().getArray()) J.I.push(v0 + i);
  } return J;
}
// a redução enxerga também a cor, a normal e o quanto cada ponto anda nas expressões: canto da boca e pálpebra ficam densos
function reduzir(J, tri, boca) {
  const n = J.P.length / 3, usa = J.M.map((m, k) => k).filter((k) => J.M[k].some((x) => Math.abs(x) > 1e-5)), q = 6 + usa.length * 3, A = new Float32Array(n * q), W = [.35, .35, .35, .9, .9, .9, ...usa.flatMap(() => [1, 1, 1])], P = Float32Array.from(J.P);
  let lado = 0; for (const x of J.P) lado = Math.max(lado, Math.abs(x)); lado *= 2;
  for (let i = 0; i < n; i++) { const o = i * q; for (let k = 0; k < 3; k++) { A[o + k] = J.N[i * 3 + k]; A[o + 3 + k] = Math.cbrt(Math.max(0, J.C[i * 3 + k])); } usa.forEach((u, j) => { for (let k = 0; k < 3; k++) A[o + 6 + j * 3 + k] = J.M[u][i * 3 + k] / lado * 12; }); }
  // os lábios se tocam em repouso e se separam na fala: ali nenhum ponto sai do lugar
  const trava = new Uint8Array(n); if (boca) for (let i = 0; i < n; i++) if (J.M.some((m) => Math.hypot(m[i * 3], m[i * 3 + 1], m[i * 3 + 2]) > .012)) trava[i] = 1;
  const [I] = MeshoptSimplifier.simplifyWithAttributes(Uint32Array.from(J.I), P, 3, A, q, W, trava, tri * 3, 1, []); return I;
}
function compactar(J, I) { const de = new Map(), out = new Uint32Array(I.length); I.forEach((v, i) => { if (!de.has(v)) de.set(v, de.size); out[i] = de.get(v); }); const ord = [...de.keys()], pega = (a) => { const r = new Float32Array(ord.length * 3); ord.forEach((v, i) => { for (let k = 0; k < 3; k++) r[i * 3 + k] = a[v * 3 + k]; }); return r; }; return { P: pega(J.P), N: pega(J.N), C: pega(J.C), M: J.M.map(pega), MN: J.MN.map(pega), I: out }; }

let antes = 0, depois = 0; const conta = (p) => p.getIndices().getCount() / 3;
for (const m of R.listMeshes()) for (const p of m.listPrimitives()) antes += conta(p);
const raiz = R.listNodes().find((n) => n.getName() === 'CabecaZero'), pecas = raiz.listChildren(), finais = new Map();
for (const [nome, qual, mat, tri] of CABECA) {
  const nos = pecas.filter((n) => qual.test(n.getName())); if (!nos.length) throw Error('Peça ausente na cabeça: ' + nome);
  const J = juntar(nos), c = compactar(J, reduzir(J, tri, /Rosto/.test(qual.source))), f = finais.get(nome) || { mat, L: [] }; f.L.push(c); finais.set(nome, f);
}
const ac = (t, a) => d.createAccessor().setType(t).setArray(a).setBuffer(B), cola = (L, k) => Float32Array.from(L.flatMap((x) => [...x[k]]));
for (const [nome, { mat, L }] of finais) {
  let v0 = 0; const I = []; for (const c of L) { for (const i of c.I) I.push(v0 + i); v0 += c.P.length / 3; }
  const m = R.listMaterials().find((x) => x.getName() === mat), p = d.createPrimitive().setIndices(ac('SCALAR', Uint32Array.from(I))).setAttribute('POSITION', ac('VEC3', cola(L, 'P'))).setAttribute('NORMAL', ac('VEC3', cola(L, 'N'))).setMaterial(m);
  if (!/oculos|brilho/.test(nome)) { p.setAttribute('COLOR_0', ac('VEC3', cola(L, 'C'))); m.setBaseColorFactor([1, 1, 1, 1]); }
  const nomes = ALVOS.filter((n, k) => L.some((c) => c.M[k].some((x) => Math.abs(x) > 1e-5))), malha = d.createMesh(nome).addPrimitive(p);
  for (const n of nomes) { const k = ALVOS.indexOf(n), junta = (q) => Float32Array.from(L.flatMap((c) => [...c[q][k]])); p.addTarget(d.createPrimitiveTarget(n).setAttribute('POSITION', ac('VEC3', junta('M'))).setAttribute('NORMAL', ac('VEC3', junta('MN')))); }
  if (nomes.length) malha.setExtras({ targetNames: nomes }).setWeights(nomes.map(() => 0));
  raiz.addChild(d.createNode(nome).setMesh(malha)); depois += conta(p); console.log(' ', nome.padEnd(18), String(conta(p)).padStart(6), 'tri', nomes.join(','));
}
for (const n of pecas) { n.getMesh()?.dispose(); n.dispose(); }

// corpo: uma malha por material, com esqueleto
for (const no of R.listNodes()) {
  const malha = no.getMesh(), pele = no.getSkin(); if (!malha || !pele) continue; const lado = /_([DE])$/.exec(no.getName())?.[0] || '', pai = no.getParentNode();
  for (const p of malha.listPrimitives()) {
    const c = CORPO[p.getMaterial().getName()]; if (!c) throw Error('Material novo no corpo: ' + p.getMaterial().getName()); weldPrimitive(p);
    const P = Float32Array.from(p.getAttribute('POSITION').getArray()), N = p.getAttribute('NORMAL').getArray(), U = p.getAttribute('TEXCOORD_0')?.getArray(), C = p.getAttribute('COLOR_0'), n = P.length / 3, A = new Float32Array(n * 8), e = [];
    for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) { A[i * 8 + k] = N[i * 3 + k]; } if (U) { A[i * 8 + 3] = U[i * 2]; A[i * 8 + 4] = U[i * 2 + 1]; } if (C) { C.getElement(i, e); for (let k = 0; k < 3; k++) A[i * 8 + 5 + k] = e[k]; } }
    const I0 = Uint32Array.from(p.getIndices().getArray()); let [I] = MeshoptSimplifier.simplifyWithAttributes(I0, P, 3, A, 8, [.3, .3, .3, .6, .6, .5, .5, .5], null, c[1] * 3, 1, []);
    if (I.length > c[1] * 4.5) [I] = MeshoptSimplifier.simplifySloppy(I0, P, 3, null, c[1] * 3, .08);
    p.setIndices(ac('SCALAR', I)); const nome = c[0] + lado, filho = d.createNode(nome).setMesh(d.createMesh(nome).addPrimitive(p)).setSkin(pele); (pai || R.listScenes()[0]).addChild(filho); depois += conta(p); console.log(' ', nome.padEnd(18), String(conta(p)).padStart(6), 'tri');
  } malha.dispose(); no.dispose();
}
R.listScenes()[0].setExtras({ variante: 'fight', revisao: info.revisao, cabeca: 'zero' });
await d.transform(dedup(), textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [1024, 1024], quality: 86 }), prune({ keepAttributes: true }), meshopt({ encoder: MeshoptEncoder, level: 'high', quantizePosition: 16, quantizeColor: 12 }));
await io.write(sai, d);
console.log(`${Math.round(antes)} -> ${Math.round(depois)} triângulos, ${(fs.statSync(ent).size / 1048576).toFixed(1)} -> ${(fs.statSync(sai).size / 1048576).toFixed(2)} MB`);
