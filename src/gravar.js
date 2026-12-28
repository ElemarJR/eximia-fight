// Grava os movimentos da luta no esqueleto do modelo oficial, 30 quadros por segundo. Não entra no jogo: o resultado (luta.json) vai para o repositório do modelo.
import * as T from 'three'; import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'; import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js'; import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { criarBoneco, pose, aplicar } from './view/boneco.js'; import { Personagem, MED } from './view/personagem.js'; import { Luta, DADOS as D } from './sim/sim.js';
const W = Math.PI / 3.2, RAPIDO = new Set(['golpe', 'golpeAr', 'mergulho', 'mergulhoPrep']), arco = (h) => (u) => h * 4 * u * (1 - u);
const golpe = (g, sobra = 0) => { const x = D.golpes[g]; return { est: 'golpe', golpe: g, n: x.prep + x.exec + x.recup + sobra, prepGolpe: x.prep }; };
// Cada movimento é uma fila de estados do jogo. n: duração em passos de 1/60 s. y: altura do pulo. ciclo: repete sem emenda
const S = D.movimento.salto, C = D.movimento.arrancada, vC = 2 * Math.PI / 2.5, nC = 36; // no jogo a passada segue a velocidade; parado no lugar, um pouco mais lenta
export const FILAS = {
  Guarda: { ciclo: 1, passos: [{ est: 'parado', n: 120 }] },
  Correr: { ciclo: 1, passos: [{ est: 'correr', n: nC, dx: vC / nC }] },
  Agachar: { passos: [{ est: 'agachado', n: 56 }, { est: 'parado', n: 40 }] },
  Saltar: { passos: [{ est: 'saltoPrep', n: 8 }, { est: 'ar', n: S.ar, y: arco(0.55) }, { est: 'pouso', n: 10 }, { est: 'parado', n: 43 }] },
  Rolar: { passos: [{ est: 'agachado', n: 8 }, { est: 'rolar', n: 30 }, { est: 'agachado', n: 8 }, { est: 'parado', n: 36 }] },
  Defender: { passos: [{ est: 'defesa', n: 44 }, { est: 'bloqueado', n: 14 }, { est: 'defesa', n: 20 }, { est: 'parado', n: 34 }] },
  Riscar: { passos: [golpe('riscar1'), golpe('riscar2'), golpe('riscar3'), { est: 'parado', n: 40 }] },
  Marcar: { passos: [golpe('marcar'), { est: 'parado', n: 40 }] },
  Mergulho: { passos: [{ est: 'saltoPrep', n: 6 }, { est: 'ar', n: 14, y: (u) => 0.55 * Math.sin(u * 1.571) }, { est: 'mergulhoPrep', n: 14, y: () => 0.55 }, { est: 'mergulho', n: 12, y: (u) => 0.55 * (1 - u * u) }, { est: 'recup', n: 20 }, { est: 'parado', n: 40 }] },
  Atordoado: { passos: [{ est: 'atordoado', n: 26 }, { est: 'quebrada', n: 70 }, { est: 'parado', n: 40 }] },
  Cair: { passos: [{ est: 'lancado', n: 30, y: arco(0.35) }, { est: 'caido', n: 28 }, { est: 'caido', t0: 29, n: 22 }, { est: 'parado', n: 46 }] },
  Vencer: { ciclo: 1, passos: [{ est: 'parado', n: 114, vence: 1 }] },
};
const r = (x, n = 4) => +x.toFixed(n);
window.gravar = async (url, urlMarcador) => {
  const g = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(url), b = criarBoneco('e'), s = new T.Scene(); s.add(b.raiz); const luta = new Luta(1), L = luta.e, p = new Personagem(b, g, MED.e), ossos = []; p.grupo.traverse((o) => { if (o.isBone) ossos.push(o); });
  const orig = {}; g.parser.json.nodes.forEach((n) => { orig[T.PropertyBinding.sanitizeNodeName(n.name || '')] = n.name; }); const hips = p.ossos.quadril, esc = p.grupo.children[0].scale.x, sai = { fps: 30, movimentos: {} };
  L.dir = 0; L.dx = 0;
  for (const [nome, f] of Object.entries(FILAS)) {
    const total = f.passos.reduce((a, x) => a + x.n, 0), Qs = ossos.map(() => []), H = [], R = []; p.rostoAtual = {}; L.x = 0;
    const roda = (grava) => { let T0 = 0; for (const e of f.passos) { Object.assign(L, { golpe: null, prepGolpe: 0, vy: 0, corridaSalto: false }, { est: e.est, golpe: e.golpe || null, prepGolpe: e.prepGolpe || 0 });
      for (let i = 0; i < e.n; i++, T0++) {
        L.t = (e.t0 || 0) + i; const tempo = (T0 / 120) * 2 * W * (f.ciclo && nome === 'Guarda' ? 1 : 120 / total * Math.max(1, Math.round(total / 120))); if (e.dx) L.x = T0 * e.dx;
        luta.fimRound = e.vence ? { vencedor: 'e', t: 60 + (T0 / total) * (Math.PI / 3.3) * 4 * 30 } : null;
        aplicar(b, pose(L, luta, D, tempo, null), RAPIDO.has(e.est) ? 0.62 : 0.32); p.seguir(); p.rosto(L, luta, 0.5, null, 0.32);
        if (grava && T0 % 2 === 0) quadro(e.y ? e.y(i / e.n) : 0);
      } } };
    const quadro = (y) => { ossos.forEach((o, i) => Qs[i].push(o.quaternion.clone())); H.push([hips.position.x, hips.position.y + y / esc, hips.position.z]); const m = {}; for (const c of p.faces) for (const n in c.morphTargetDictionary) m[n] = c.morphTargetInfluences[c.morphTargetDictionary[n]]; R.push(m); };
    // parte da guarda, ou do próprio ciclo, já assentado
    if (f.ciclo) for (let i = 0; i < 3; i++) roda(false); else { Object.assign(L, { est: 'parado', golpe: null, t: 0 }); luta.fimRound = null; for (let i = 0; i < 90; i++) { aplicar(b, pose(L, luta, D, 0, null), 0.32); p.seguir(); p.rosto(L, luta, 0.5, null, 0.32); } quadro(0); }
    roda(true); if (f.ciclo) { Qs.forEach((q) => q.push(q[0].clone())); H.push(H[0]); R.push(R[0]); } else { Qs.forEach((q) => q.push(q[0].clone())); H.push(H[0]); R.push(R[0]); const n = H.length, k = 10; for (let j = 1; j < k; j++) { const u = j / k, w = u * u * (3 - 2 * u), a = n - 1 - k + j; Qs.forEach((q) => q[a].slerp(q[0], w)); H[a] = H[a].map((v, c) => v + (H[0][c] - v) * w); } }
    const M = { quadros: H.length, ciclo: !!f.ciclo, ossos: {}, quadril: H.map((h) => h.map((v) => r(v))), rosto: {} };
    ossos.forEach((o, i) => { const q = Qs[i]; for (let j = 1; j < q.length; j++) if (q[j].dot(q[j - 1]) < 0) q[j].set(-q[j].x, -q[j].y, -q[j].z, -q[j].w); const fixo = q.every((x) => Math.abs(x.dot(q[0])) > 0.999999); M.ossos[orig[o.name] || o.name] = (fixo ? [q[0]] : q).map((x) => [r(x.x), r(x.y), r(x.z), r(x.w)]); });
    for (const n in R[0]) { const v = R.map((m) => r(m[n], 3)); if (v.some((x) => x > 0.004)) M.rosto[n] = v; } sai.movimentos[nome] = M;
  }
  // o marcador, já na posição certa para ser filho da mão direita
  const mk = b.J.marcador, no = new T.Group(); no.name = 'marcador'; no.position.copy(mk.position); no.quaternion.copy(mk.quaternion); no.scale.copy(mk.scale); mk.children.forEach((c, i) => { if (!c.isMesh) return; const m = c.clone(false), a = c.material; m.visible = true; m.material = new T.MeshStandardMaterial({ color: a.color, roughness: 0.4, name: ['corpo', 'tampa', 'fundo', 'ponta'][i] }); m.name = ['corpo', 'tampa', 'fundo', 'ponta'][i]; no.add(m); });
  const bin = await new GLTFExporter().parseAsync(no, { binary: true }); sai.marcador = btoa(new Uint8Array(bin).reduce((a, c) => a + String.fromCharCode(c), '')); return sai;
};
