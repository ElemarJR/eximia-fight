// Grava os movimentos da luta no esqueleto do modelo oficial, 30 quadros por segundo. Não entra no jogo: o resultado (luta.json) vai para o repositório do modelo.
import * as T from 'three'; import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'; import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js'; import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { criarBoneco, pose, aplicar, desenharTela } from './view/boneco.js'; import { Personagem, MED } from './view/personagem.js'; import { Corpo, PASSO } from './view/corpo.js'; import { Luta, DADOS as D } from './sim/sim.js';
const W = Math.PI / 3.2, RAPIDO = new Set(['golpe', 'golpeAr', 'mergulho', 'mergulhoPrep']), arco = (h) => (u) => h * 4 * u * (1 - u);
const golpe = (g, sobra = 0) => { const x = D.golpes[g]; return { est: 'golpe', golpe: g, n: x.prep + (x.exec || 0) + x.recup + sobra, prepGolpe: x.prep }; };
// Cada movimento é uma fila de estados do jogo, e a locomoção é a mesma de lá (corpo.js).
// n: duração em passos de 1/60 s. y: altura. vx: velocidade para a frente, por segundo. voo: trecho do salto, de 0 (saída) a 1 (pouso). ciclo: repete sem emenda
// As passadas ficam um pouco mais lentas que na luta, para dar para ver. D: distância de um ciclo, igual à do corpo.js
const S = D.movimento.salto, SC = D.movimento.saltoArrancada, H = 0.95, HC = 0.8, passada = (est, dist, n, mais) => ({ ciclo: 1, passos: [{ est, n, vx: dist / n * 60, ...mais }] });
const saltar = { passos: [{ est: 'saltoPrep', n: 6 }, { est: 'ar', n: S.ar, voo: [0, 1], h: H }, { est: 'pouso', n: 8 }, { est: 'parado', n: 46 }] }, defender = { passos: [{ est: 'defesa', n: 44 }, { est: 'bloqueado', n: 14 }, { est: 'defesa', n: 20 }, { est: 'parado', n: 34 }] }, cair = { passos: [{ est: 'lancado', n: 30, y: arco(0.35) }, { est: 'caido', n: 28 }, { est: 'caido', t0: 29, n: 22 }, { est: 'parado', n: 46 }] };
const comum = { Andar: passada('andar', PASSO.CALMO.D, 68, { calmo: true }), Guarda: { ciclo: 1, passos: [{ est: 'parado', n: 240 }] }, Avancar: passada('andar', PASSO.AVANCA.D, 40), Recuar: passada('andar', -PASSO.TRAS.D, 40) };
const FILAS = { e: {
  ...comum,
  Correr: passada('correr', PASSO.CORRER.D, 32),
  Agachar: { passos: [{ est: 'agachado', n: 56 }, { est: 'parado', n: 40 }] },
  Saltar: saltar,
  SaltoLongo: { passos: [{ est: 'correrPrep', n: 5, vx: 2.8 }, { est: 'correr', n: 40, vx: 6 }, { est: 'saltoPrep', n: 4, vx: 6, corridaSalto: true }, { est: 'ar', n: SC.ar, voo: [0, 1], h: HC, vx: 6, corridaSalto: true }, { est: 'pouso', n: 8, corridaSalto: true }, { est: 'correrPara', n: 8, vx: 1.5 }, { est: 'parado', n: 46 }] },
  Rolar: { passos: [{ est: 'agachado', n: 8 }, { est: 'rolar', n: 30, vx: 4 }, { est: 'agachado', n: 8 }, { est: 'parado', n: 36 }] },
  Defender: defender,
  Riscar: { passos: [golpe('riscar1'), golpe('riscar2'), golpe('riscar3'), { est: 'parado', n: 40 }] },
  Marcar: { passos: [golpe('marcar'), { est: 'parado', n: 40 }] },
  Chute: { passos: [golpe('chute'), { est: 'parado', n: 40 }] },
  Rasteira: { passos: [golpe('rasteira'), { est: 'parado', n: 40 }] },
  Voadora: { passos: [{ est: 'saltoPrep', n: 5 }, { est: 'ar', n: 14, voo: [0, 0.33], h: H, vx: 3 }, { est: 'golpeAr', golpe: 'voadora', n: 29, voo: [0.33, 1], h: H, vx: 3 }, { est: 'pouso', n: 8 }, { est: 'parado', n: 46 }] },
  Mergulho: { passos: [{ est: 'saltoPrep', n: 6 }, { est: 'ar', n: 20, voo: [0, 0.5], h: H, vx: 1 }, { est: 'mergulhoPrep', n: 14, y: () => H }, { est: 'mergulho', n: 12, y: (u) => H * (1 - u * u), vx: 3 }, { est: 'recup', n: 20 }, { est: 'parado', n: 44 }] },
  Atordoado: { passos: [{ est: 'atordoado', n: 26 }, { est: 'quebrada', n: 70 }, { est: 'parado', n: 40 }] },
  Cair: cair,
  Vencer: { ciclo: 1, passos: [{ est: 'parado', n: 114, vence: 1 }] },
}, f: {
  ...comum,
  Carregar: { ciclo: 1, passos: [{ est: 'parado', n: 240, carregando: 1 }] },
  Tampada: { passos: [golpe('tampada'), { est: 'parado', n: 40 }] },
  Empurrar: { passos: [golpe('empurra'), { est: 'parado', n: 40 }] },
  Bicuda: { passos: [golpe('bicuda'), { est: 'parado', n: 40 }] },
  Enviar: { passos: [golpe('envio'), { est: 'parado', n: 40 }] },
  Defender: defender,
  Janelas: { passos: [{ est: 'abas', n: D.golpes.abas.prep + D.golpes.abas.exec + D.golpes.abas.recup }, { est: 'parado', n: 40 }] },
  Raio: { passos: [{ est: 'tela', n: D.golpes.tela.prep + D.golpes.tela.exec + D.golpes.tela.recup }, { est: 'parado', n: 41 }] },
  Saltar: saltar,
  Atordoado: { passos: [{ est: 'atordoado', n: 46 }, { est: 'parado', n: 40 }] },
  Cair: cair,
  Joinha: { ciclo: 1, livre: 1, passos: [{ est: 'sentado', n: 157, joia: 2, tempo: 2 * Math.PI / 2.4 }] },
  Vencer: { ciclo: 1, passos: [{ est: 'parado', n: 114, vence: 1 }] },
} };
const b64 = (bin) => { let s = ''; const u = new Uint8Array(bin); for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); };
const r = (x, n = 4) => +x.toFixed(n);
window.gravar = async (quem, url) => {
  const g = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(url), b = criarBoneco(quem), s = new T.Scene(); s.add(b.raiz); const luta = new Luta(1), L = luta[quem], p = new Personagem(b, g, MED[quem]), ossos = []; p.grupo.traverse((o) => { if (o.isBone) ossos.push(o); });
  const orig = {}; g.parser.json.nodes.forEach((n) => { orig[T.PropertyBinding.sanitizeNodeName(n.name || '')] = n.name; }); const hips = p.ossos.quadril, esc = p.grupo.children[0].scale.x, sai = { fps: 30, movimentos: {} };
  luta.e.x = -1.6; luta.f.x = 1.6; L.dx = 0; const lap = b.J.laptop, mE = p.ossos.maoE, clipes = [];
  for (const [nome, f] of Object.entries(FILAS[quem])) {
    const total = f.passos.reduce((a, x) => a + x.n, 0), posicoes = ossos.map(() => []), Qs = ossos.map(() => []), H = [], R = [], LP = [], LQ = [], LT = [], LS = [], calmo = f.passos[0].calmo, cp = new Corpo(calmo ? 'e' : quem), v = { x: 0 }; p.rostoAtual = {}; p.joinha = !!f.passos[0].joia; p.pega = undefined;
    // um passo do jogo: a luta dá a pose, o corpo põe peso e passada, o modelo segue
    const um = (e, i, tempo, tc) => {
      const u = i / e.n, voo = e.voo && e.voo[0] + (e.voo[1] - e.voo[0]) * u, y = e.voo ? arco(e.h)(voo) : e.y ? e.y(u) : 0, vy = e.voo ? 4 * e.h / 43 * (1 - 2 * voo) : 0;
      Object.assign(L, { est: e.est, golpe: e.golpe || null, prepGolpe: e.prepGolpe || 0, carregando: e.carregando || 0, corridaSalto: !!e.corridaSalto, vx: e.vx || 0, vy, t: (e.t0 || 0) + i, dir: 0, joia: e.joia || 0, calmo: !!calmo }); v.x += (e.vx || 0) / 60; b.raiz.position.set(v.x, y, 0);
      cp.passo({ ...L, dir: 1 }, 1 / 60, tc, v.x, true); const Z = { ...cp.pose(pose(L, luta, D, tempo, null), luta), es: 0, ep: 0 }; if (calmo) Z.mk = 90; if (calmo && lap) Z.so = 2;
      aplicar(b, Z, e.est === 'golpe' && e.golpe !== 'envio' && L.t >= L.prepGolpe - 4 && L.t < L.prepGolpe + 6 ? 0.86 : RAPIDO.has(e.est) ? 0.62 : e.est === 'saltoPrep' || e.est === 'pouso' ? 0.5 : 0.32, cp.ex); p.seguir(cp); p.rosto(L, luta, 0.5, null, 0.32, e.joia ? 'riso' : null);
      if (calmo) for (const c of p.faces) for (const n in c.morphTargetDictionary) c.morphTargetInfluences[c.morphTargetDictionary[n]] = /^mouthSmile/.test(n) ? 0.28 : 0;
      if (calmo) for (const s of ['D', 'E']) for (const d of p.dedos[s]) d.o.quaternion.copy(d.q).multiply(new T.Quaternion().setFromAxisAngle(d.e, d.k * 0.24)); return y; };
    const roda = (grava) => { let T0 = 0; for (const e of f.passos) for (let i = 0; i < e.n; i++, T0++) {
      const tempo = e.tempo ? T0 / total * e.tempo : e.vx && f.ciclo ? 0 : (T0 / 120) * 2 * W * (/Guarda|Carregar/.test(nome) ? 1 : 120 / total * Math.max(1, Math.round(total / 120)));
      luta.fimRound = e.vence ? { vencedor: quem, t: 60 + (T0 / total) * (Math.PI / 3.3) * 4 * 30 } : null; const y = um(e, i, tempo, f.ciclo && !e.vx ? T0 / total * 2 * Math.PI / 1.7 : 0); if (grava && T0 % 2 === 0) quadro(y);
    } };
    const quadro = (y) => {
      ossos.forEach((o, i) => posicoes[i].push(o.position.clone()));
       ossos.forEach((o, i) => Qs[i].push(o.quaternion.clone())); H.push([hips.position.x, hips.position.y + y / esc, hips.position.z]); const m = {}; for (const c of p.faces) for (const n in c.morphTargetDictionary) m[n] = c.morphTargetInfluences[c.morphTargetDictionary[n]]; R.push(m); if (lap) { const M = new T.Matrix4().copy(mE.matrixWorld).invert().multiply(lap.matrixWorld), a = new T.Vector3(), c = new T.Quaternion(); M.decompose(a, c, b.escL ||= new T.Vector3()); LS.push(b.escL.clone()); LP.push(a); LQ.push(c); LT.push(b.J.tampa.quaternion.clone()); } };
    // parte da guarda, ou do próprio ciclo, já assentado
    if (f.ciclo) for (let i = 0; i < 6; i++) roda(false); else { luta.fimRound = null; for (let i = 0; i < 90; i++) um({ est: 'parado', n: 1 }, 0, 0, 0); quadro(0); }
    roda(true); if (f.ciclo) { Qs.forEach((q) => q.push(q[0].clone())); H.push(H[0]); R.push(R[0]); } else { Qs.forEach((q) => q.push(q[0].clone())); H.push(H[0]); R.push(R[0]); const n = H.length, k = 10; for (let j = 1; j < k; j++) { const u = j / k, w = u * u * (3 - 2 * u), a = n - 1 - k + j; Qs.forEach((q) => q[a].slerp(q[0], w)); H[a] = H[a].map((v, c) => v + (H[0][c] - v) * w); } }
    const M = { quadros: H.length, ciclo: !!f.ciclo, ossos: {}, quadril: H.map((h) => h.map((v) => r(v))), rosto: {} };
    // A extensão de braços e pernas também precisa chegar à página 3D, inclusive durante a volta à guarda.
    M.posicoes = {};
    ossos.forEach((o,i) => {
      if (o === hips) return;
      const ps = posicoes[i];
      if (ps.every(v => v.distanceToSquared(ps[0]) < 1e-10)) {
        // Um ciclo inteiro pode manter um membro estendido, inclusive no primeiro quadro.
        const fixo = (osso, base) => osso === o && ps[0].distanceToSquared(base) > 1e-10;
        if (p.fight && (p.br0?.some(([osso, base]) => fixo(osso,base)) || p.pr0?.some(([, osso, base]) => fixo(osso,base))))
          M.posicoes[orig[o.name] || o.name] = [ps[0].toArray().map(x => r(x,6))];
        return;
      }
      ps.push(ps[0].clone());
      if (!f.ciclo) for (let j=1; j<10; j++) {
        const u = j/10;
        ps[ps.length-11+j].lerp(ps[0], u*u*(3-2*u));
      }
      M.posicoes[orig[o.name] || o.name] = ps.map(v => v.toArray().map(x => r(x,6)));
    });
    if (lap) { const n = LP.length, vai = H.length; for (const v of [LP, LQ, LT, LS]) v.push(v[0].clone()); if (!f.ciclo) for (let j = 1; j < 10; j++) { const u = j / 10, w = u * u * (3 - 2 * u), a = vai - 11 + j; LS[a].lerp(LS[0], w); LP[a].lerp(LP[0], w); LQ[a].slerp(LQ[0], w); LT[a].slerp(LT[0], w); } const tt = LP.map((_, i) => i / 30), jun = (v) => v.flatMap((x) => x.toArray()); clipes.push(new T.AnimationClip(nome, -1, [new T.VectorKeyframeTrack('laptop.scale', tt, jun(LS)), new T.VectorKeyframeTrack('laptop.position', tt, jun(LP)), new T.QuaternionKeyframeTrack('laptop.quaternion', tt, jun(LQ)), new T.QuaternionKeyframeTrack('tampa.quaternion', tt, jun(LT))])); }
    ossos.forEach((o, i) => { const q = Qs[i]; for (let j = 1; j < q.length; j++) if (q[j].dot(q[j - 1]) < 0) q[j].set(-q[j].x, -q[j].y, -q[j].z, -q[j].w); const fixo = q.every((x) => Math.abs(x.dot(q[0])) > 0.999999); M.ossos[orig[o.name] || o.name] = (fixo ? [q[0]] : q).map((x) => [r(x.x), r(x.y), r(x.z), r(x.w)]); });
    for (const n in R[0]) { const v = R.map((m) => r(m[n], 3)); if (v.some((x) => x > 0.004)) M.rosto[n] = v; } sai.movimentos[nome] = M;
  }
  if (lap) { // o laptop, com a tampa solta e as próprias animações, para ser filho da mão esquerda
    desenharTela(b, 'n', 0, 8, 8); const no = new T.Group(); no.name = 'fernandinho_laptop'; lap.removeFromParent(); lap.name = 'laptop'; b.J.tampa.name = 'tampa'; b.J.tela.tras.removeFromParent(); lap.scale.copy(b.escL); no.add(lap); let k = 0; lap.traverse((o) => { if (!o.isMesh) return; const a = o.material, tela = a.isMeshBasicMaterial; o.visible = true; o.name = tela ? 'tela' : 'peca_' + k++; o.material = new T.MeshStandardMaterial({ name: o.name, color: tela ? 0x000000 : a.color, roughness: tela ? 0.4 : a.roughness, metalness: a.metalness || 0, map: tela ? null : a.map, emissive: tela ? 0xffffff : 0, emissiveMap: tela ? a.map : null }); }); for (const c of clipes) c.duration = c.tracks[0].times.at(-1);
    sai.objeto = b64(await new GLTFExporter().parseAsync(no, { binary: true, animations: clipes })); return sai; }
  // o marcador, já na posição certa para ser filho da mão direita
  const mk = b.J.marcador, no = new T.Group(); no.name = 'marcador'; no.position.copy(mk.position); no.quaternion.copy(mk.quaternion); no.scale.copy(mk.scale); mk.children.forEach((c, i) => { if (!c.isMesh) return; const m = c.clone(false), a = c.material; m.visible = true; m.material = new T.MeshStandardMaterial({ color: a.color, roughness: 0.4, name: ['corpo', 'tampa', 'fundo', 'ponta'][i] }); m.name = ['corpo', 'tampa', 'fundo', 'ponta'][i]; no.add(m); });
  const bin = await new GLTFExporter().parseAsync(no, { binary: true }); sai.objeto = b64(bin); return sai;
};
