// Veste um modelo GLB no esqueleto de poses do jogo. O modelo segue as poses de boneco.js, qualquer que seja o nome ou a pose de origem dos ossos.
// Aceita modelo com esqueleto próprio ou sem nenhum: sem esqueleto, cria ossos e pesos a partir das proporções. Trabalha sempre numa cópia.
import * as T from 'three';

import { NOMES, limpo } from './nomes.js';
export function acharOssos(raiz) { const r = {}; raiz.traverse((o) => { if (!o.isBone) return; const n = limpo(o.name); for (const k in NOMES) if (!r[k] && NOMES[k].test(n)) r[k] = o; }); return r; }

// proporções das fichas, em fração da altura. Só servem para modelo sem esqueleto
export const MED = { e: { cabeca: 0.28, ombro: 0.13, yOmbro: 0.62, cotovelo: 0.2, yCotovelo: 0.5, mao: 0.26, yMao: 0.39, perna: 0.075 }, f: { cabeca: 0.34, ombro: 0.12, yOmbro: 0.57, cotovelo: 0.19, yCotovelo: 0.46, mao: 0.25, yMao: 0.36, perna: 0.07 } };

// junta do boneco que comanda cada osso, e o osso seguinte, que dá a direção
const SEGUE = { quadril: ['quadril', 'coluna'], coluna: ['tronco', 'cabeca'], peito: ['tronco', 'cabeca'], cabeca: ['cabeca', null], bracoD: ['bracoD', 'anteD'], bracoE: ['bracoE', 'anteE'], anteD: ['anteD', 'maoD'], anteE: ['anteE', 'maoE'], maoD: ['maoD', null], maoE: ['maoE', null], pernaD: ['pernaD', 'canelaD'], pernaE: ['pernaE', 'canelaE'], canelaD: ['canelaD', 'peD'], canelaE: ['canelaE', 'peE'], peD: ['peD', null], peE: ['peE', null] };
const ORDEM = Object.keys(SEGUE), BAIXO = new T.Vector3(0, -1, 0), CIMA = new T.Vector3(0, 1, 0);

// Sem esqueleto: ossos nas proporções medidas e peso pela distância a cada osso. A cabeça é rígida, para os óculos não entortarem.
const passo = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
export function criarEsqueleto(malhas, altura, prop) {
  const H = altura, p = { quadril: [0, 0.36], coluna: [0, 0.43], peito: [0, 0.54], cabeca: [0, 1 - prop.cabeca], braco: [prop.ombro, prop.yOmbro], ante: [prop.cotovelo, prop.yCotovelo], mao: [prop.mao, prop.yMao], perna: [prop.perna, 0.34], canela: [prop.perna, 0.19], pe: [prop.perna, 0.05] };
  const B = {}, no = (n, pai, x, y) => { const b = new T.Bone(); b.name = n; b.userData.p = new T.Vector3(x * H, y * H, 0); if (pai) { pai.add(b); b.position.copy(b.userData.p).sub(pai.userData.p); } else b.position.copy(b.userData.p); B[n] = b; return b; };
  const q = no('quadril', null, ...p.quadril), c = no('coluna', q, ...p.coluna), t = no('peito', c, ...p.peito); no('cabeca', t, ...p.cabeca);
  for (const [s, k] of [['D', -1], ['E', 1]]) { const b = no('braco' + s, t, k * p.braco[0], p.braco[1]), a = no('ante' + s, b, k * p.ante[0], p.ante[1]); no('mao' + s, a, k * p.mao[0], p.mao[1]); const l = no('perna' + s, q, k * p.perna[0], p.perna[1]), n = no('canela' + s, l, k * p.canela[0], p.canela[1]); no('pe' + s, n, k * p.pe[0], p.pe[1]); }
  const lista = Object.values(B), idx = new Map(lista.map((b, i) => [b.name, i])), fim = { quadril: 'coluna', coluna: 'peito', peito: 'cabeca', bracoD: 'anteD', anteD: 'maoD', bracoE: 'anteE', anteE: 'maoE', pernaD: 'canelaD', canelaD: 'peD', pernaE: 'canelaE', canelaE: 'peE' };
  const seg = lista.map((b) => { const f = fim[b.name]; return [b.userData.p, f ? B[f].userData.p : b.name.startsWith('mao') ? b.userData.p.clone().add(new T.Vector3(Math.sign(b.userData.p.x) * 0.05 * H, -0.06 * H, 0)) : b.name.startsWith('pe') ? b.userData.p.clone().add(new T.Vector3(0, -0.02 * H, 0.09 * H)) : b.userData.p.clone().add(new T.Vector3(0, 0.12 * H, 0))]; });
  const v = new T.Vector3(), L = new T.Line3(), qv = new T.Vector3(), queixo = (1 - prop.cabeca) * H, novas = [];
  for (const m of malhas) {
    const g = m.geometry, P = g.attributes.position, N = P.count, I = new Uint16Array(N * 4), W = new Float32Array(N * 4);
    for (let i = 0; i < N; i++) {
      v.fromBufferAttribute(P, i); const x = Math.abs(v.x), lado = v.x < 0 ? 'D' : 'E'; let d = [];
      if (v.y > queixo + 0.015 * H) d = [[idx.get('cabeca'), 1]];
      else for (const [k, [a, b]] of seg.entries()) { const n = lista[k].name; if (n === 'cabeca' && v.y < queixo - 0.02 * H) continue; if (/[DE]$/.test(n) && !n.endsWith(lado)) continue; if (/^(braco|ante|mao)/.test(n) && x < prop.ombro * H * 0.72) continue; if (/^(perna|canela|pe[DE])/.test(n) && v.y > 0.375 * H) continue; if (/^(quadril|coluna|peito)$/.test(n) && x > prop.ombro * H * 1.25) continue; if (/^(braco|ante|mao)/.test(n) && v.y < prop.yMao * H - 0.1 * H) continue; L.set(a, b).closestPointToPoint(v, true, qv); let w = 1 / Math.pow(qv.distanceTo(v) + 0.012 * H, 4); if (/^perna/.test(n)) w *= passo(0.375, 0.27, v.y / H) * passo(-0.01, 0.045, x / H) + 1e-4; if (/^braco/.test(n)) w *= passo(prop.ombro * 0.72, prop.ombro * 1.0, x / H); if (n === 'quadril') w *= 1 - passo(0.33, 0.24, v.y / H) * passo(0.02, 0.06, x / H); d.push([k, w]); }
      if (!d.length) d = [[idx.get('quadril'), 1]]; d.sort((a, b) => b[1] - a[1]); d = d.slice(0, 4); const s = d.reduce((a, b) => a + b[1], 0); d.forEach(([k, w], j) => { I[i * 4 + j] = k; W[i * 4 + j] = w / s; });
    }
    g.setAttribute('skinIndex', new T.BufferAttribute(I, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(W, 4)); const s = new T.SkinnedMesh(g, m.material); s.name = m.name; s.castShadow = true; novas.push(s);
  }
  q.updateMatrixWorld(true); const esq = new T.Skeleton(lista); const grupo = new T.Group(); grupo.add(q, ...novas); grupo.updateMatrixWorld(true); for (const s of novas) s.bind(esq, new T.Matrix4()); return { grupo, ossos: B };
}

// Rosto: cada estado da luta pede uma expressão. Os nomes são os do ARKit, sem o lado
const CARA = {
  briga: { browDown: 0.45, mouthSmile: 0.3, eyeSquint: 0.25 },
  forca: { browDown: 1, eyeSquint: 0.65, mouthUpperUp: 0.95, mouthLowerDown: 0.95, mouthSmile: 0.55 },
  grito: { browDown: 0.95, eyeWide: 0.4, jawOpen: 0.8, mouthUpperUp: 0.55, mouthSmile: 0.35 },
  dor: { eyeBlink: 0.92, browDown: 0.7, browInnerUp: 0.5, mouthFrown: 0.7, mouthUpperUp: 0.7, mouthLowerDown: 0.5 },
  susto: { eyeWide: 1, browOuterUp: 0.9, browInnerUp: 0.7, jawOpen: 0.35, mouthFunnel: 0.35 },
  tonto: { eyeBlink: 0.45, browInnerUp: 0.9, jawOpen: 0.22, mouthFrown: 0.5 },
  riso: { mouthSmile: 1, browOuterUp: 0.45, eyeSquint: 0.45, mouthUpperUp: 0.45, jawOpen: 0.16 },
  apagado: { eyeBlink: 1, jawOpen: 0.14, browInnerUp: 0.3 },
};
export function cara(l, luta, Q) {
  if (Q) return Q.qual === 'faisca' ? CARA.forca : l.id === 'e' ? (Q.qual === 'tela' ? CARA.susto : CARA.dor) : CARA.forca;
  const F = luta.fimRound; if (F && F.vencedor === l.id) return CARA.riso; if (F && l.est === 'caido') return CARA.apagado;
  switch (l.est) {
    case 'golpe': return l.t < l.prepGolpe ? CARA.forca : l.golpe === 'marcar' || l.golpe === 'empurra' ? CARA.grito : CARA.forca;
    case 'golpeAr': case 'faisca': case 'defesa': case 'bloqueado': case 'paredePrep': case 'rampaPrep': case 'degrauPrep': case 'correr': case 'subir': return CARA.forca;
    case 'mergulhoPrep': case 'mergulho': case 'recup': case 'descer': case 'tela': case 'abas': return CARA.grito;
    case 'atordoado': case 'lancado': case 'deslizar': return CARA.dor;
    case 'quebrada': return CARA.tonto; case 'caido': return CARA.dor;
  }
  if (l.carregando) return CARA.susto; return CARA.briga;
}
const PARES = /^(.*?)(Left|Right)$/;
export class Personagem {
  // boneco: resultado de criarBoneco. gltf: resultado do GLTFLoader. medidas: proporções lidas da ficha, usadas só quando não há esqueleto.
  constructor(boneco, gltf, medidas) {
    this.b = boneco; const cena = gltf.scene; cena.updateMatrixWorld(true); const cx = new T.Box3().setFromObject(cena), alt = cx.max.y - cx.min.y, esc = 2 / alt; let ossos = acharOssos(cena), grupo = cena; this.temEsqueleto = !!(ossos.quadril && ossos.bracoD && ossos.pernaD);
    if (!this.temEsqueleto) { const ms = []; cena.traverse((o) => { if (o.isMesh) { const m = new T.Mesh(o.geometry.clone().applyMatrix4(o.matrixWorld).translate(-(cx.min.x + cx.max.x) / 2, -cx.min.y, -(cx.min.z + cx.max.z) / 2).scale(esc, esc, esc), o.material); m.name = o.name; ms.push(m); } }); const r = criarEsqueleto(ms, 2, medidas); grupo = r.grupo; ossos = r.ossos; }
    else { grupo = new T.Group(); cena.scale.multiplyScalar(esc); cena.position.set(-(cx.min.x + cx.max.x) / 2 * esc, -cx.min.y * esc, 0); grupo.add(cena); }
    // modelo olha para +Z; o boneco olha para +X
    this.giro = new T.Group(); this.giro.rotation.y = Math.PI / 2; this.giro.add(grupo); this.grupo = grupo; this.ossos = ossos; boneco.raiz.add(this.giro); boneco.raiz.updateMatrixWorld(true);
    grupo.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; const m = o.material; if (m.map && !m.emissiveMap) { m.emissiveMap = m.map; m.emissive = new T.Color(0xffffff); m.emissiveIntensity = 0.2; } } }); // roupa escura em palco escuro: um pouco de luz própria
    this.faces = []; grupo.traverse((o) => { if (o.morphTargetDictionary) this.faces.push(o); });
    // orientação de repouso de cada osso, em relação à raiz, já com o membro alinhado ao do boneco
    const inv = new T.Matrix4().copy(boneco.raiz.matrixWorld).invert(), Q = (o) => { const m = new T.Matrix4().multiplyMatrices(inv, o.matrixWorld), q = new T.Quaternion(); m.decompose(new T.Vector3(), q, new T.Vector3()); return q; }, V = (o) => new T.Vector3().setFromMatrixPosition(o.matrixWorld).applyMatrix4(inv); this.rep = {};
    for (const k of ORDEM) { const o = ossos[k]; if (!o) continue; const [, prox] = SEGUE[k], q = Q(o); let al = new T.Quaternion(); if (prox && ossos[prox] && /^(braco|ante|perna|canela)/.test(k)) al.setFromUnitVectors(V(ossos[prox]).sub(V(o)).normalize(), BAIXO); this.rep[k] = { q, al, prop: k }; if (/^mao/.test(k)) al.copy(this.rep['ante' + k.slice(-1)]?.al || al); }
    // dedos: eixo de dobra de cada junta, achado na pose de repouso. A palma olha para o corpo
    this.dedos = { D: [], E: [] }; this.palma = {};
    for (const [s, lado] of [['D', 'right'], ['E', 'left']]) {
      const m = {}; grupo.traverse((o) => { const x = o.isBone && new RegExp('^' + lado + '_?hand_?(index|middle|ring|pinky|thumb)_?(\\d)$').exec(limpo(o.name)); if (x) m[x[1] + x[2]] = o; }); const mao = ossos['mao' + s]; if (!m.middle1 || !m.index1 || !m.pinky1 || !mao) continue;
      const pm = V(m.middle1), dir = V(m.middle3 || m.middle2).sub(pm).normalize(), lat = V(m.index1).sub(V(m.pinky1)).normalize(), nor = new T.Vector3().crossVectors(dir, lat).normalize(), meio = V(ossos.quadril).sub(pm).setY(0).normalize(); if (nor.dot(meio) < 0) nor.negate();
      for (const n in m) { const pol = n.startsWith('thumb'), d = pol ? V(m.thumb3 || m.thumb2).sub(V(m.thumb1)).normalize() : dir, eixo = new T.Vector3().crossVectors(d, nor).normalize(); this.dedos[s].push({ o: m[n], q: m[n].quaternion.clone(), e: eixo.applyQuaternion(Q(m[n]).invert()), k: pol ? [0, 0.35, 0.5, 0.4][+n.at(-1)] : [0, 1.25, 1.45, 0.85][+n.at(-1)] }); }
      const im = new T.Matrix4().multiplyMatrices(inv, mao.matrixWorld).invert(); this.palma[s] = pm.clone().lerp(V(mao), 0.12).addScaledVector(nor, 0.046).addScaledVector(dir, 0.01).applyMatrix4(im);
      // o marcador passa a ser filho da mão: ponta do lado do indicador, como quem segura uma espada
      if (s === 'D' && boneco.J.marcador) { const p = boneco.J.marcador, e = new T.Vector3(); mao.matrixWorld.decompose(new T.Vector3(), new T.Quaternion(), e); mao.add(p); p.position.copy(this.palma[s]); p.quaternion.copy(Q(mao).invert()).multiply(new T.Quaternion().setFromUnitVectors(BAIXO, lat)); p.scale.setScalar(p.scale.x / e.x); this.preso = p; }
    }
    this.solo = {}; for (const k of ['peD', 'peE']) if (ossos[k]) { const ps = []; ossos[k].traverse((o) => { if (o.isBone) ps.push([o, V(o).y]); }); this.solo[k] = ps; }
    this.rostoAtual = {}; this.raioCab = 0.29; this.y0 = V(ossos.quadril).y; this.yb = 0.72; boneco.corpo.traverse((o) => { if (o.isMesh) o.visible = false; }); for (const p of ['marcador', 'laptop']) boneco.J[p]?.traverse((o) => { if (o.isMesh && o.material.side !== T.BackSide) o.visible = true; });
    this.q1 = new T.Quaternion(); this.q2 = new T.Quaternion(); this.q3 = new T.Quaternion(); this.m = new T.Matrix4(); this.v = new T.Vector3(); this.s = new T.Vector3(); this.seguir();
  }
  // chamado depois de aplicar(): copia a rotação de cada junta do boneco para o osso correspondente
  seguir() {
    const { b, ossos, rep } = this; b.raiz.updateMatrixWorld(true); this.m.copy(b.raiz.matrixWorld).invert(); const inv = this.m.clone();
    const qRel = (o, alvo) => { this.m.multiplyMatrices(inv, o.matrixWorld).decompose(this.v, alvo, this.s); return alvo; };
    for (const k of ORDEM) {
      const o = ossos[k]; if (!o) continue; const j = b.J[SEGUE[k][0]]; qRel(j, this.q1); if (k === 'coluna' && ossos.peito) { qRel(b.J.quadril, this.q3); this.q1.slerp(this.q3, 0.45); }
      this.q1.multiply(rep[k].al).multiply(rep[k].q); qRel(o.parent, this.q2).invert(); o.quaternion.copy(this.q2.multiply(this.q1));
      if (k === 'quadril') { this.v.setFromMatrixPosition(j.matrixWorld); const h = this.y0 / this.yb; this.v.applyMatrix4(inv); this.v.y *= h; this.v.applyMatrix4(b.raiz.matrixWorld); o.parent.worldToLocal(this.v); o.position.copy(this.v); }
      o.updateMatrixWorld(true);
    }
    // nada passa do chão: sobe o quadril o que faltar. De cabeça para baixo ou deitado, contam também a cabeça e as costas
    const tomba = Math.abs(b.corpo.rotation.z) >= 0.4, y = (o) => this.v.setFromMatrixPosition(o.matrixWorld).applyMatrix4(inv).y; let f = 0; const qRelJ = (j) => { this.m.multiplyMatrices(inv, j.matrixWorld).decompose(this.v, this.q3, new T.Vector3()); return this.q3; };
    if (!tomba) for (const k in this.solo) for (const [o, y0] of this.solo[k]) f = Math.max(f, y0 - y(o));
    else { const c = ossos.cabeca; if (c) { const yc = y(c), centro = this.s.set(0, this.raioCab, 0).applyQuaternion(qRelJ(b.J.cabeca)).y + yc; f = Math.max(f, this.raioCab - centro); } for (const k of ['peD', 'peE']) if (ossos[k]) f = Math.max(f, 0.07 - y(ossos[k])); f = Math.max(f, 0.17 - y(ossos.quadril)); }
    if (f > 0.002) { const o = ossos.quadril; this.v.setFromMatrixPosition(o.matrixWorld); this.v.y += f; o.parent.worldToLocal(this.v); o.position.copy(this.v); o.updateMatrixWorld(true); }
    // o punho acompanha o marcador e os dedos fecham em volta dele
    const at = b.atual; if (this.preso && at.mk !== undefined) { ossos.maoD.quaternion.copy(this.maoZ(ossos.maoD, inv, Math.max(-1.15, Math.min(0.8, (at.mk - 90) * 0.0175)))); ossos.maoD.updateMatrixWorld(true); }
    for (const s of ['D', 'E']) { const a = s === 'D' && b.J.marcador ? 1 : this.punho ?? 0.75; for (const d of this.dedos[s]) d.o.quaternion.copy(d.q).multiply(this.q1.setFromAxisAngle(d.e, d.k * a)); if (this.dedos[s].length) ossos['mao' + s].updateMatrixWorld(true); }
  }
  // gira a mão no plano da luta, sem mexer no braço
  maoZ(o, inv, a) { const q = this.q1, p = this.q2; this.m.multiplyMatrices(inv, o.matrixWorld).decompose(this.v, q, this.s); q.premultiply(this.q3.setFromAxisAngle(this.s.set(0, 0, 1), a)); this.m.multiplyMatrices(inv, o.parent.matrixWorld).decompose(this.v, p, this.s); return p.invert().multiply(q); }
  // k: quanto da mudança acontece neste quadro
  rosto(l, luta, tempo, Q, k = 0.3, fixa = null) {
    const alvo = CARA[fixa] || cara(l, luta, Q), pisca = !Q && alvo === CARA.briga && (tempo * 0.31 + (l.id === 'e' ? 0 : 0.4)) % 1 < 0.035 ? 1 : 0;
    for (const f of this.faces) for (const n in f.morphTargetDictionary) { const i = f.morphTargetDictionary[n], x = PARES.exec(n), c = x ? x[1] : n, v = c === 'eyeBlink' ? Math.max(alvo.eyeBlink || 0, pisca) : alvo[c] || 0; f.morphTargetInfluences[i] += (v - f.morphTargetInfluences[i]) * (c === 'eyeBlink' ? Math.max(k, 0.55) : k); }
  }
  expressao(nome, k = 1) { for (const f of this.faces) for (const n in f.morphTargetDictionary) { const i = f.morphTargetDictionary[n], a = limpo(n) === nome ? k : 0; f.morphTargetInfluences[i] += (a - f.morphTargetInfluences[i]) * 0.35; } }
}
