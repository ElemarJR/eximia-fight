// Veste um modelo GLB no esqueleto de poses do jogo. O modelo segue as poses de boneco.js, qualquer que seja o nome ou a pose de origem dos ossos.
// Aceita modelo com esqueleto próprio ou sem nenhum: sem esqueleto, cria ossos e pesos a partir das proporções. Trabalha sempre numa cópia.
import * as T from 'three';
import { vestirFight, metalDoNotebook } from './materia-fight.js';
import { vestirElemarzinho, alvoZero } from './materia-elemarzinho.js';
import { notebook, defesa43 } from '../../personagens/fernandinho-3d/modelo/fight/r43/notebook.js';

import { NOMES, limpo } from './nomes.js';
export function acharOssos(raiz) { const r = {}; raiz.traverse((o) => { if (!o.isBone) return; const n = limpo(o.name); for (const k in NOMES) if (!r[k] && NOMES[k].test(n)) r[k] = o; }); return r; }

// proporções das fichas, em fração da altura. Só servem para modelo sem esqueleto
export const MED = { e: { cabeca: 0.28, ombro: 0.13, yOmbro: 0.62, cotovelo: 0.2, yCotovelo: 0.5, mao: 0.26, yMao: 0.39, perna: 0.075 }, f: { cabeca: 0.34, ombro: 0.12, yOmbro: 0.57, cotovelo: 0.19, yCotovelo: 0.46, mao: 0.25, yMao: 0.36, perna: 0.07 } };

// junta do boneco que comanda cada osso, e o osso seguinte, que dá a direção
import { CHUTA } from './corpo.js';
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
  mudo: { browDown: 0.2, mouthPucker: 0.25 }, mudoDor: { eyeBlink: 1, browDown: 0.6 },
  gargalha: { mouthSmile: 0.9, jawOpen: 0.85, mouthUpperUp: 0.5, eyeBlink: 0.28, eyeSquint: 0.7, browOuterUp: 0.7, browInnerUp: 0.4 },
  gana: { browDown: 0.42, browOuterUp: 0.55, browInnerUp: 0.18, mouthSmile: 0.95, mouthUpperUp: 0.6, mouthLowerDown: 0.8, eyeWide: 0.25, jawOpen: 0.05 },
  forcaQ: { browDown: 1.35, eyeWide: 0.9, mouthUpperUp: 1.3, mouthLowerDown: 1.35, mouthSmile: 0.35, mouthFrown: 0.45, noseSneer: 1, jawOpen: 0.05 },
  forca: { browDown: 1, eyeSquint: 0.65, mouthUpperUp: 0.95, mouthLowerDown: 0.95, mouthSmile: 0.55 },
  grito: { browDown: 0.8, eyeWide: 0.6, jawOpen: 0.72, mouthUpperUp: 0.25, mouthSmile: 0.55 },
  dor: { eyeBlink: 0.62, browDown: 0.35, browInnerUp: 1, mouthFrown: 0.9, mouthFunnel: 0.3, jawOpen: 0.62, mouthLowerDown: 0.35 },
  susto: { eyeWide: 1.5, browOuterUp: 0.9, browInnerUp: 1.6, jawOpen: 0.35, mouthFunnel: 0.35 },
  pavor: { eyeWide: 1.5, browOuterUp: 0.6, browInnerUp: 1, jawOpen: 0.95, mouthUpperUp: 0.35, mouthFrown: 0.45, mouthLowerDown: 0.4 },
  triunfo: { browDown: 0.75, jawOpen: 0.72, mouthSmile: 1, mouthUpperUp: 0.55, eyeWide: 0.25 },
  tonto: { eyeBlink: 0.45, browInnerUp: 0.9, jawOpen: 0.22, mouthFrown: 0.5 },
  riso: { mouthSmile: 1, browOuterUp: 0.55, browInnerUp: 0.6, eyeSquint: 0.45, mouthUpperUp: 0.45, jawOpen: 0.16 },
  apagado: { eyeBlink: 1, jawOpen: 0.14, browInnerUp: 0.3 },
};
// onde fica o notebook abraçado, a partir do quadril, e cada mão nele: ponto na tampa (fundo, altura, comprimento) e para onde vão os dedos
const ABRACO = { k: 1.02, x: .07, y: .0, z: -.39, D: [-.09, .075, .10, .5, -.1, -.9], E: [.13, .075, -.07, .5, 0, .9] };
export function cara(l, luta, Q) {
  if (Q) return Q.qual === 'empurrao' && l.id === 'e' ? CARA.mudoDor : CARA.mudo; // nos quadros de anime, olhos e boca são desenhados
  const F = luta.fimRound; if (F && F.vencedor === l.id) return CARA.riso; if (F && F.motivo === 'nocaute' && F.vencedor !== l.id && F.vencedor !== 'empate' && l.est !== 'lancado') return F.vencedor === 'e' ? (F.t > 44 ? CARA.gargalha : CARA.tonto) : CARA.apagado;
  switch (l.est) {
    case 'golpe': return l.t < l.prepGolpe ? CARA.forca : l.golpe === 'marcar' || l.golpe === 'empurra' || CHUTA[l.golpe] ? CARA.grito : CARA.forca;
    case 'golpeAr': case 'faisca': case 'defesa': case 'bloqueado': case 'paredePrep': case 'rampaPrep': case 'degrauPrep': case 'correr': case 'subir': return CARA.forca;
    case 'mergulhoPrep': case 'mergulho': case 'recup': case 'descer': case 'tela': case 'abas': return CARA.grito;
    case 'atordoado': case 'lancado': case 'deslizar': return CARA.dor;
    case 'quebrada': return CARA.tonto; case 'caido': return CARA.dor;
  }
  if (l.carregando) return CARA.susto; return l.id === 'f' ? CARA.gana : CARA.briga;
}
// o quanto cada traço do Fernandinho cresce ou diminui no palco, para a cara ser lida de longe
// Q216 e Q315: o rosto se contrai, o sorriso fica estreito e a testa desce.
const DESAFIO = { mouthSmile: .87, mouthUpperUp: .42, mouthLowerDown: .23,
  eyeSquint: .09, eyeWide: .207, browDown: 1.18, browOuterUp: .17 };
const GANHO = { eyeSquint: 0.3, eyeWide: 2.1, browDown: 0.62, browInnerUp: 1.5, browOuterUp: 0.9 };
const JANELAS_FIGHT = { ...DESAFIO, browDown:1.48, browInnerUp:.015, browOuterUp:0,
  mouthSmile:.806, eyeWide:0, mouthUpperUp:.044, mouthLowerDown:.025, eyeSquint:.72 };
const SUSTO_FIGHT = { eyeWide:1, browOuterUp:.65, browInnerUp:.91, jawOpen:.24, mouthFrown:.57 };
// Mesma pose de choque do visualizador Fight. Fechar as pálpebras
// sem somar a contração de eyeSquint da gargalhada original.
const CHOQUE_FIGHT = {
  eyeBlink: .958, jawOpen: 1.054, mouthSmile: .93, mouthUpperUp: .64,
  mouthLowerDown: .11, browOuterUp: .53, browInnerUp: .65,
};
const GANHO_FIGHT = { browDown: .68, eyeSquint: .4 };
const PARES = /^(.*?)(Left|Right)$/;
export class Personagem {
  // boneco: resultado de criarBoneco. gltf: resultado do GLTFLoader. medidas: proporções lidas da ficha, usadas só quando não há esqueleto.
  constructor(boneco, gltf, medidas) {
    this.b = boneco; const cena = gltf.scene; cena.updateMatrixWorld(true); cena.traverse((o) => { if (o.isSkinnedMesh) o.userData.rep = new T.Matrix4().multiplyMatrices(o.skeleton.bones[0].matrixWorld, o.skeleton.boneInverses[0]).multiply(o.bindMatrix); }); const cx = new T.Box3().setFromObject(cena), alt = cx.max.y - cx.min.y, esc = 2 / alt; let ossos = acharOssos(cena), grupo = cena; this.temEsqueleto = !!(ossos.quadril && ossos.bracoD && ossos.pernaD);
    if (!this.temEsqueleto) { const ms = []; cena.traverse((o) => { if (o.isMesh) { const m = new T.Mesh(o.geometry.clone().applyMatrix4(o.matrixWorld).translate(-(cx.min.x + cx.max.x) / 2, -cx.min.y, -(cx.min.z + cx.max.z) / 2).scale(esc, esc, esc), o.material); m.name = o.name; ms.push(m); } }); const r = criarEsqueleto(ms, 2, medidas); grupo = r.grupo; ossos = r.ossos; }
    else { grupo = new T.Group(); cena.scale.multiplyScalar(esc); cena.position.set(-(cx.min.x + cx.max.x) / 2 * esc, -cx.min.y * esc, 0); grupo.add(cena); }
    // modelo olha para +Z; o boneco olha para +X
    this.giro = new T.Group(); this.giro.rotation.y = Math.PI / 2; this.giro.add(grupo); this.grupo = grupo; this.ossos = ossos; boneco.raiz.add(this.giro); boneco.raiz.updateMatrixWorld(true);
    // a Fight do Elemarzinho tem materiais e expressões próprios
    this.zero = cena.userData.cabeca === 'zero'; if (this.zero) { vestirElemarzinho(grupo); grupo.traverse((o) => { if (o.isMesh) o.frustumCulled = false; }); }
    else grupo.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; const m = o.material; if (m.map && !m.emissiveMap && !/^cabelo(Fight|R4[3456])$/.test(m.name)) { m.emissiveMap = m.map; m.emissive = new T.Color(0xffffff); if (/^(dentes|gengiva|lingua|boca)/.test(o.name)) { m.roughness = 0.85; m.envMapIntensity = 0; } m.emissiveIntensity = /tenis|sola|cadarco|calca/.test(m.name) && boneco.quem === 'f' ? 0.04 : /^dentes/.test(o.name) ? (boneco.quem === 'f' ? 1 : 0.8) : /^olho_/.test(o.name) ? 0.34 : boneco.quem === 'f' && /^(cabeca|orelha)/.test(o.name) ? 0.24 : 0.16; } } }); // roupa escura em palco escuro: um pouco de luz própria
    // pele: um pouco mais clara e com a borda rosada, como luz que atravessa
    const vistos = new Set(); if (!this.zero) grupo.traverse((o) => { const m = o.isMesh && o.material; if (!m || vistos.has(m) || !/^(braco|cabeca|orelha)/.test(o.name)) return; vistos.add(m); m.color.setRGB(1.08, 1.24, 1.28); m.roughness = Math.max(0.42, m.roughness * 0.9); const antes = m.onBeforeCompile; m.onBeforeCompile = (h, r) => { antes?.call(m, h, r); h.fragmentShader = h.fragmentShader.replace('#include <opaque_fragment>', 'float bp=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),2.4);outgoingLight+=diffuseColor.rgb*vec3(.55,.17,.12)*bp*(.35+.65*clamp(dot(outgoingLight,vec3(.6)),0.,1.));\n#include <opaque_fragment>'); }; m.customProgramCacheKey = () => 'pele'; });
    // O retrato Fight já contém luz de oclusão nas órbitas e na boca.
    if (boneco.quem === 'f' && cena.userData.variante === 'fight') {
      grupo.traverse(o => {
        if (!o.isMesh || !/^(cabeca|orelha)/.test(o.name) || !o.material.map) return;
        o.material.emissiveIntensity = 0.065;
        o.material.color.setRGB(.995, 1.022, 1.035);
      });
    }
    this.uPisca = { value: 0 }; if (boneco.quem === 'f') { this.fight = boneco.fight = cena.userData.variante === "fight"; if (!this.fight) { this.acabar(); this.olhoGrande(.45,.115); } }
    this.r43 = this.fight && /^R4[3456]$/.test(cena.userData.revisao);
    if (this.r43 && boneco.J.laptop) {
      const { laptop, tampa, tela } = boneco.J;
      tela.r43 = true;
      notebook(T, laptop, tampa, tela.painel, tela.tras);
      metalDoNotebook(laptop);
      this.defesa43 = defesa43(T, gltf, laptop, tampa);
    }
    if (this.r43 && cena.userData.luz === 'Cycles') {
      vestirFight(grupo);
      const pegada = boneco.J.laptop?.getObjectByName('Pegada'); if (pegada) vestirFight(pegada);
    }
    this.faces = []; grupo.traverse((o) => { if (o.morphTargetDictionary && o.morphTargetDictionary.arrepio == null) this.faces.push(o); });
    // orientação de repouso de cada osso, em relação à raiz, já com o membro alinhado ao do boneco
    const inv = new T.Matrix4().copy(boneco.raiz.matrixWorld).invert(), Q = (o) => { const m = new T.Matrix4().multiplyMatrices(inv, o.matrixWorld), q = new T.Quaternion(); m.decompose(new T.Vector3(), q, new T.Vector3()); return q; }, V = (o) => new T.Vector3().setFromMatrixPosition(o.matrixWorld).applyMatrix4(inv); this.rep = {};
    for (const k of ORDEM) { const o = ossos[k]; if (!o) continue; const [, prox] = SEGUE[k], q = Q(o); let al = new T.Quaternion(); if (prox && ossos[prox] && /^(braco|ante|perna|canela)/.test(k)) al.setFromUnitVectors(V(ossos[prox]).sub(V(o)).normalize(), BAIXO); this.rep[k] = { q, al, prop: k }; if (/^mao/.test(k)) al.copy(this.rep['ante' + k.slice(-1)]?.al || al); }
    // dedos: eixo de dobra de cada junta, achado na pose de repouso. A palma olha para o corpo
    this.dedos = { D: [], E: [] }; this.palma = {};
    for (const [s, lado] of [['D', 'right'], ['E', 'left']]) {
      const m = {}; grupo.traverse((o) => { const x = o.isBone && new RegExp('^' + lado + '_?hand_?(index|middle|ring|pinky|thumb)_?(\\d)$').exec(limpo(o.name)); if (x) m[x[1] + x[2]] = o; }); const mao = ossos['mao' + s]; if (!m.middle1 || !m.index1 || !m.pinky1 || !mao) continue;
      const pm = V(m.middle1), dir = this.fight ? pm.clone().sub(V(mao)).normalize() : V(m.middle3 || m.middle2).sub(pm).normalize(), lat = V(m.index1).sub(V(m.pinky1)).normalize(), nor = new T.Vector3().crossVectors(dir, lat).normalize(), meio = V(ossos.quadril).sub(pm).setY(0).normalize(); if (nor.dot(meio) < 0) nor.negate();
      for (const n in m) { const pol = n.startsWith('thumb'), d = pol ? V(m.thumb3 || m.thumb2).sub(V(m.thumb1)).normalize() : dir, eixo = new T.Vector3().crossVectors(d, nor).normalize(); const qr = Q(m[n]), item = { o: m[n], q: m[n].quaternion.clone(), e: eixo.applyQuaternion(qr.clone().invert()), k: pol ? [0, 0.35, 0.5, 0.4][+n.at(-1)] : [0, 1.25, 1.45, 0.85][+n.at(-1)] }; if (pol) { const f = [0, 0.7, 0.3, 0][+n.at(-1)], gira = new T.Quaternion().slerp(new T.Quaternion().setFromUnitVectors(d, lat.clone().addScaledVector(dir, 0.1).addScaledVector(nor, -0.12).normalize()), f); item.j = qr.clone().invert().multiply(gira).multiply(qr); } if (this.fight && n.endsWith('1') && !pol) {
        // Afastar os dedos no plano da tampa, usando o eixo local de cada falange.
        const giro = { index1: .22, middle1: .06, ring1: -.10, pinky1: -.25 }[n];
        item.abre = new T.Vector3().crossVectors(dir, lat).normalize().applyQuaternion(qr.clone().invert());
        item.giro = giro;
      }
      this.dedos[s].push(item); } // j: polegar para cima
      const im = new T.Matrix4().multiplyMatrices(inv, mao.matrixWorld).invert(); this.maoRep ||= {}; this.maoRep[s] = { q: Q(mao), dir, nor, off: pm.clone().lerp(V(mao), 0.3).addScaledVector(nor, 0.034).sub(V(mao)) }; this.palma[s] = pm.clone().lerp(V(mao), 0.12).addScaledVector(nor, 0.046).addScaledVector(dir, 0.01).applyMatrix4(im);
      // o marcador passa a ser filho da mão: ponta do lado do indicador, como quem segura uma espada
      if (s === 'D' && boneco.J.marcador) { const p = boneco.J.marcador, e = new T.Vector3(); mao.matrixWorld.decompose(new T.Vector3(), new T.Quaternion(), e); mao.add(p); p.position.copy(this.palma[s]); p.quaternion.copy(Q(mao).invert()).multiply(new T.Quaternion().setFromUnitVectors(BAIXO, lat)); p.scale.setScalar(p.scale.x / e.x); this.preso = p; }
    }
    if (boneco.J.laptop) this.prepararCabelo();
    this.solo = {}; for (const k of ['peD', 'peE']) if (ossos[k]) { const ps = []; ossos[k].traverse((o) => { if (o.isBone) ps.push([o, V(o).y]); }); this.solo[k] = ps; }
    this.rostoAtual = {}; this.raioCab = cena.userData.variante === 'fight' ? (boneco.quem === 'f' ? 0.43 : 0.35) : 0.29; this.y0 = V(ossos.quadril).y; this.yb = 0.72; boneco.corpo.traverse((o) => { if (o.isMesh) o.visible = false; }); for (const p of ['marcador', 'laptop']) boneco.J[p]?.traverse((o) => { if (o.isMesh && o.material.side !== T.BackSide) o.visible = true; });
    this.q1 = new T.Quaternion(); this.q2 = new T.Quaternion(); this.q3 = new T.Quaternion(); this.m = new T.Matrix4(); this.v = new T.Vector3(); this.s = new T.Vector3(); this.seguir();
  }
  // Peças do Fernandinho que pedem cuidado: a franja tem recorte transparente, a pálpebra fechada ganha tom próprio e a íris escurece para ser lida de longe
  acabar() {
    const poe = (m, chave, f) => { const antes = m.onBeforeCompile, ch = m.customProgramCacheKey(); m.onBeforeCompile = (h, r) => { antes?.call(m, h, r); f(h); }; m.customProgramCacheKey = () => ch + chave; };
    this.grupo.traverse((o) => {
      const m = o.isMesh && o.material; if (!m || m.userData.pronto) return; m.userData.pronto = true;
      if (o.name === 'cabelo') { Object.assign(m, { transparent: true, alphaTest: 0.04, depthWrite: true }); poe(m, 'franja', (h) => { h.vertexShader = h.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n{vec4 q=projectionMatrix*(mvPosition+vec4(0.,0.,.012,0.));gl_Position.z=q.z/q.w*gl_Position.w;}'); }); } // 12 mm à frente só na profundidade: a malha leve não deixa a testa furar a franja
      if (/^olho_/.test(o.name)) poe(m, 'iris', (h) => { h.uniforms.uPisca = this.uPisca; h.vertexShader = 'uniform float uPisca;\n' + h.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n{vec4 q=projectionMatrix*(mvPosition-vec4(0.,0.,.02*uPisca,0.));gl_Position.z=q.z/q.w*gl_Position.w;}'); const f = (c) => `{float q=dot(${c},vec3(.3,.5,.2));${c}=max(mix(vec3(q),${c},1.5),0.)*mix(.5,1.,smoothstep(.22,.62,q));}`; h.fragmentShader = h.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n' + f('diffuseColor.rgb')).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + f('totalEmissiveRadiance')); });
      // medidas da ficha: 500 pixels por metro, com o chão na linha 944
      if (o.name === 'cabeca' && o.userData.rep) poe(m, 'palpebra', (h) => {
        h.uniforms.uPisca = this.uPisca; h.uniforms.uRep = { value: o.userData.rep }; h.vertexShader = 'varying vec3 vRep;uniform mat4 uRep;\n' + h.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvRep=(uRep*vec4(position,1.)).xyz;');
        h.fragmentShader = 'varying vec3 vRep;uniform float uPisca;\n' + h.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
float pr=944.-vRep.y*500.,px=abs(vRep.x*500.-.6)-39.,pk=uPisca*step(.12,vRep.z)*(1.-smoothstep(.7,1.05,length(vec2((px+1.)/30.,(pr-222.)/9.5))))*(1.-smoothstep(230.,233.5,pr));vec3 pc=mix(vec3(.66,.285,.15),vec3(.89,.41,.245),smoothstep(212.,226.,pr))*(1.-.16*exp(-pow((pr-216.-px*px*.006)/1.1,2.)));diffuseColor.rgb=mix(diffuseColor.rgb,pc*diffuse,pk);float pg=.85*step(.12,vRep.z)*exp(-pow((vRep.x*500.-.6)/11.,4.)-pow((pr-219.)/10.,4.));diffuseColor.rgb=mix(diffuseColor.rgb,max(diffuseColor.rgb,vec3(.84,.40,.25)*diffuse),pg);`).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance=mix(totalEmissiveRadiance,pc*emissive,pk);');
      });
    });
  }
  // no jogo os olhos são maiores que no modelo oficial, para a expressão ser lida de longe. Pálpebras, sobrancelhas e olhos crescem juntos
  olhoGrande(k, R) {
    const ms = [], c = {}; this.grupo.traverse((o) => { if (!o.isSkinnedMesh || !/^(cabeca|olho_|palpebra|cilio|sobranc)/.test(o.name)) return; const M = new T.Matrix4().multiplyMatrices(o.skeleton.bones[0].matrixWorld, o.skeleton.boneInverses[0]).multiply(o.bindMatrix); ms.push([o, M]); if (/^olho_/.test(o.name)) { o.geometry.computeBoundingBox(); c[o.name] = o.geometry.boundingBox.getCenter(new T.Vector3()).applyMatrix4(M); } }); const cs = Object.values(c); if (cs.length < 2) return; const v = new T.Vector3(), d = new T.Vector3();
    for (const [o, M] of ms) { const g0 = o.geometry, g = o.geometry = o.geometry.clone(), P = g.attributes.position, N = new Float32Array(P.count * 3), I = M.clone().invert(), mo = g.morphAttributes.position || [], nm = mo.map((a) => { const f = new Float32Array(a.count * 3); for (let i = 0; i < a.count; i++) f.set([a.getX(i), a.getY(i), a.getZ(i)], i * 3); return f; }); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(M); let e = 0; for (const q of cs) { d.subVectors(v, q); const u = Math.hypot(d.x, d.y, d.z) / R; if (u < 1) { const w = k * (1 - u * u) * (1 - u * u); v.set(q.x + d.x * (1 + w * 0.45), q.y + d.y * (1 + w), q.z + d.z * (1 + w)); e = Math.max(e, w); } const s = Math.hypot(v.x - q.x, (v.y - q.y - 0.075) * 1.1, v.z - q.z) / 0.105; if (s < 1) { const w = (1 - s * s) * (1 - s * s); v.y += 0.010 * w; v.x -= 0.012 * w; } } v.applyMatrix4(I).toArray(N, i * 3); if (e) for (const f of nm) for (let j = 0; j < 3; j++) f[i * 3 + j] *= 1 + e; } o.userData.geo0 = g0; o.userData.geo1 = g; g.setAttribute('position', new T.BufferAttribute(N, 3)); if (nm.length) g.morphAttributes.position = nm.map((f, i) => { const a = new T.BufferAttribute(f, 3); a.name = mo[i].name; return a; }); }
  }
  // quem acabou de levantar pisca claro, sem sumir da tela
  pisca(v) { if (v === this.pv) return; this.pv = v; this.pm ||= (() => { const s = new Set(); this.grupo.traverse((o) => { if (o.isMesh && o.material.emissive && !/^(olho|dente|gengiva|lingua)/.test(o.name)) s.add(o.material); }); return [...s].map((m) => [m, m.emissiveIntensity]); })(); for (const [m, k] of this.pm) m.emissiveIntensity = v ? k + 0.55 : k; }
  // chamado depois de aplicar(): copia a rotação de cada junta do boneco para o osso correspondente
  seguir(corpo) {
    const { b, ossos, rep } = this; this.estica((b.atual?.es || 0) + this.alcanceLaptop()); if (corpo) { const o = corpo.o, s = o && (o.est === 'golpeAr' && o.golpe === 'voadora' ? 'D' : o.est === 'golpe' ? CHUTA[o.golpe] : null), k = s && corpo.vivo ? b.atual.ep || 0 : 0;
      const avanco = this.fight ? .16*T.MathUtils.smoothstep(b.atual.alcance,.22,.7) : 0;
      if (k > 0.01 || this.epa || avanco > 0) { this.esticaPerna(k || avanco, k ? s : 'E'); this.epa = k || avanco; } } b.raiz.updateMatrixWorld(true); this.m.copy(b.raiz.matrixWorld).invert(); const inv = this.m.clone();
    const qRel = (o, alvo) => { this.m.multiplyMatrices(inv, o.matrixWorld).decompose(this.v, alvo, this.s); return alvo; };
    for (const k of ORDEM) {
      const o = ossos[k]; if (!o) continue; const j = b.J[SEGUE[k][0]]; qRel(j, this.q1); if (k === 'coluna' && ossos.peito) { qRel(b.J.quadril, this.q3); this.q1.slerp(this.q3, 0.45); }
      this.q1.multiply(rep[k].al).multiply(rep[k].q); qRel(o.parent, this.q2).invert(); o.quaternion.copy(this.q2.multiply(this.q1));
      if (k === 'quadril') { this.v.setFromMatrixPosition(j.matrixWorld); const h = this.y0 / this.yb; this.v.applyMatrix4(inv); this.v.y *= h; this.v.applyMatrix4(b.raiz.matrixWorld); o.parent.worldToLocal(this.v); o.position.copy(this.v); }
      o.updateMatrixWorld(true);
    }
    // nada passa do chão: sobe o quadril o que faltar. De cabeça para baixo ou deitado, contam também a cabeça e as costas
    const tomba = Math.abs(b.corpo.rotation.z) >= 0.4, y = (o) => this.v.setFromMatrixPosition(o.matrixWorld).applyMatrix4(inv).y; let f = 0; const qRelJ = (j) => { this.m.multiplyMatrices(inv, j.matrixWorld).decompose(this.v, this.q3, new T.Vector3()); return this.q3; };
    const crava = corpo && corpo.vivo && corpo.pw > 0 && !tomba && corpo.chao; if (!tomba && !crava) for (const k in this.solo) for (const [o, y0] of this.solo[k]) f = Math.max(f, y0 - y(o));
    else if (tomba) { const c = ossos.cabeca; if (c) { const yc = y(c), centro = this.s.set(0, this.raioCab, 0).applyQuaternion(qRelJ(b.J.cabeca)).y + yc; f = Math.max(f, this.raioCab - centro); } for (const k of ['peD', 'peE']) if (ossos[k]) f = Math.max(f, 0.07 - y(ossos[k])); f = Math.max(f, 0.17 - y(ossos.quadril)); }
    if (f > 0.002) { const o = ossos.quadril; this.v.setFromMatrixPosition(o.matrixWorld); this.v.y += f; o.parent.worldToLocal(this.v); o.position.copy(this.v); o.updateMatrixWorld(true); }
    if (crava) this.cravar(corpo, inv); if (corpo) this.balancar(corpo);
    if (b.J.laptop && this.maoRep && b.atual.lx !== undefined) { if (b.atual.so > 1.2) this.punho = { D: 0.12, E: 0.12 }; else this.segurarLaptop(inv); }
    // o punho acompanha o marcador e os dedos fecham em volta dele
    const at = b.atual; if (this.preso && at.mk !== undefined) { ossos.maoD.quaternion.copy(this.maoZ(ossos.maoD, inv, at.es > 0.05 ? (at.mk - 90) * 0.0175 : Math.max(-1.15, Math.min(0.8, (at.mk - 90) * 0.0175)))); ossos.maoD.updateMatrixWorld(true); }
    for (const s of ['D', 'E']) { const a = s === 'D' && b.J.marcador ? 1 : this.punho?.[s] ?? 0.38; for (const d of this.dedos[s]) if (this.joinha && s === 'D') { d.o.quaternion.copy(d.q).multiply(d.j || this.q1.setFromAxisAngle(d.e, d.k * 1.1)); } else {
        d.o.quaternion.copy(d.q).multiply(this.q1.setFromAxisAngle(d.e, d.k * a));
        if (d.abre && b.atual?.pm > 0) {
          const ang = d.giro * b.atual.pm;
          d.o.quaternion.multiply(this.q1.setFromAxisAngle(d.abre, ang));
        }
      }
      if (this.dedos[s].length) ossos['mao' + s].updateMatrixWorld(true); }
    this.defesa43?.(b.atual.defendendo > .72);
  }
  // Pernas resolvidas do quadril até o pé cravado no chão. O joelho aponta para a frente e o calcanhar levanta quando a perna não alcança
  cravar(corpo, inv) {
    const { b, ossos, rep } = this, V = (o) => new T.Vector3().setFromMatrixPosition(o.matrixWorld).applyMatrix4(inv), M = b.raiz.matrixWorld, des = {}, A = this.apoio ||= (() => { const r = {}; for (const [s] of [['D'], ['E']]) { const l = this.solo['pe' + s], t = l.find(([o]) => o !== ossos['pe' + s] && /toe/i.test(o.name)); r[s] = { y: l.find(([o]) => o === ossos['pe' + s])[1], dedo: t?.[0], lt: 0.13 }; } return r; })();
    for (const s of ['D', 'E']) { const p = V(ossos['pe' + s]);
      // Na defesa próxima, a passada acompanha o recuo do quadril.
      if (!this.fight || !['defesa', 'bloqueado'].includes(corpo.o.est)) p.x -= b.J.quadril.position.x;
      if (this.fight) {
        const a=b.atual, peso=T.MathUtils.smoothstep(a.alcance,.2,.7);
        const defende=T.MathUtils.smoothstep(-a.lt,50,80);
        const passo=s==='D'? .31 : -.405;
        p.x=T.MathUtils.lerp(p.x, passo*(.73+.27*defende)+b.J.quadril.position.x,peso);
      }
      const w = p.clone(); w.y = 0; w.applyMatrix4(M); des[s] = { X: w.x, Z: w.z, lx: p.x, p }; }
    const R = corpo.pes(des, b.raiz.position.x, b.raiz.position.z, b.raiz.rotation.y), qz = new T.Quaternion(), qp = new T.Quaternion(), EZ = this.ez ||= new T.Vector3(0, 0, 1), poe = (o, q) => { this.m.multiplyMatrices(inv, o.parent.matrixWorld).decompose(this.s, this.q2, new T.Vector3()); o.quaternion.copy(this.q2.invert().multiply(q)); o.updateMatrixWorld(true); };
    // o pé da frente longe demais faz o corpo baixar um pouco, em vez de esticar a perna
    let baixa = 0; for (const s of ['D', 'E']) { const f = R[s]; if (f.livre || f.h > 0.06) continue; const S = V(ossos['perna' + s]), W = new T.Vector3(f.X, b.raiz.position.y, f.Z).applyMatrix4(inv), C = V(ossos['canela' + s]), lp = (C.distanceTo(S) + V(ossos['pe' + s]).distanceTo(C)) * 0.98, dx = W.x - S.x, dz = W.z - S.z; if (dx > 0) baixa = Math.max(baixa, (S.y - A[s].y - Math.sqrt(Math.max(0.04, lp * lp - dx * dx - dz * dz))) * Math.min(1, dx / 0.12) * (1 - f.h / 0.06)); }
    baixa = Math.min(0.13, baixa) * corpo.pw; if (baixa > 0.0005) { const o = ossos.quadril; this.v.setFromMatrixPosition(o.matrixWorld); this.v.y -= baixa; o.parent.worldToLocal(this.v); o.position.copy(this.v); o.updateMatrixWorld(true); }
    for (const [s, z] of [['D', 1], ['E', -1]]) {
      const f = R[s], a = A[s]; if (f.livre) continue; const S = V(ossos['perna' + s]), l1 = V(ossos['canela' + s]).distanceTo(S), l2 = V(ossos['pe' + s]).distanceTo(V(ossos['canela' + s])), W = new T.Vector3(f.X, 0, f.Z).setY(b.raiz.position.y).applyMatrix4(inv); let pi = f.p * Math.PI / 180;
      const alt = (q) => a.y + f.h + (q < 0 ? Math.sin(-q) * a.lt : Math.sin(q) * 0.05), max = (l1 + l2) * 0.992; W.y = alt(pi); W.x += pi < 0 ? (1 - Math.cos(pi)) * a.lt : 0;
      const x0 = W.x - (pi < 0 ? (1 - Math.cos(pi)) * a.lt : 0), folga = (l1 + l2) * 0.982, em = (q) => { W.y = alt(q); W.x = x0 + (q < 0 ? (1 - Math.cos(q)) * a.lt : 0); return W.distanceTo(S); }; if (em(pi) > folga && pi > -0.95 && x0 < S.x) { let lo = -0.95, hi = pi; for (let i = 0; i < 9; i++) { const q = (lo + hi) / 2; if (em(q) > folga) hi = q; else lo = q; } pi = lo; em(pi); } if (W.distanceTo(S) > max) { const dx = W.x - S.x, dz = W.z - S.z, h = Math.hypot(dx, dz), q = Math.sqrt(Math.max(0.0025, max * max - (S.y - W.y) ** 2)) / (h || 1); if (q < 1) { const v = new T.Vector3(dx * (q - 1), 0, dz * (q - 1)); W.add(v); v.transformDirection(M).multiplyScalar(h * (1 - q)); f.X += v.x; f.Z += v.z; } } // longe demais: o pé arrasta, não flutua
      if (this.fight && b.atual.alcance > .25) {
        const peso=T.MathUtils.smoothstep(b.atual.alcance,.25,.68);
        const apoio=T.MathUtils.smoothstep(-b.atual.lt,50,80);
        const frente=s==='D';
        const alvo=frente ? .261 : -.58;
        pi=T.MathUtils.lerp(pi,(1-apoio)*(frente ? .21 : -.56),peso);
        W.y=T.MathUtils.lerp(W.y,alt(pi)-f.h,peso);
        const espaco=Math.sqrt(Math.max(.01,max**2-(S.y-W.y)**2-(S.z-W.z)**2));
        W.x=T.MathUtils.lerp(W.x,S.x+Math.sign(alvo)*Math.min(espaco,Math.abs(alvo)*(1+.16*apoio)),peso);
      }
      if (corpo.pw < 1) W.lerp(des[s].p, 1 - corpo.pw);
      const d = W.clone().sub(S), L = Math.max(Math.abs(l1 - l2) + 0.01, Math.min(d.length(), max)); d.normalize(); const c = new T.Vector3(-d.y, d.x, z * 0.14); c.addScaledVector(d, -c.dot(d)).normalize();
      const x = (L * L + l1 * l1 - l2 * l2) / (2 * L), y = Math.sqrt(Math.max(0, l1 * l1 - x * x)), C = S.clone().addScaledVector(d, x).addScaledVector(c, y), eixo = new T.Vector3().crossVectors(d, c).normalize();
      for (const [k, dir] of [['perna' + s, C.clone().sub(S).normalize()], ['canela' + s, S.clone().addScaledVector(d, L).sub(C).normalize()]]) { const by = dir.clone().negate(), bx = new T.Vector3().crossVectors(by, eixo).normalize(); qz.setFromRotationMatrix(new T.Matrix4().makeBasis(bx, by, eixo)); poe(ossos[k], qz.multiply(rep[k].al).multiply(rep[k].q)); }
      // o pé gira pela ponta, e os dedos ficam no chão
      qp.setFromAxisAngle(CIMA, -z * 0.12); qz.setFromAxisAngle(EZ, pi); poe(ossos['pe' + s], qp.clone().multiply(qz).multiply(rep['pe' + s].q)); if (a.dedo) { if (!a.q0) a.q0 = a.dedo.quaternion.clone(); a.dedo.quaternion.copy(a.q0); a.dedo.updateMatrixWorld(true); const solta = Math.max(0, 1 - f.h / 0.1); if (pi < -0.02 && solta > 0) { this.m.multiplyMatrices(inv, a.dedo.matrixWorld).decompose(this.v, this.q3, new T.Vector3()); poe(a.dedo, qz.setFromAxisAngle(EZ, -pi * 0.85 * solta * solta * (3 - 2 * solta)).multiply(this.q3)); } }
    }
  }
  // cabelo e barra da camisa atrasam em relação ao corpo
  balancar(corpo) {
    if (!this.bal) { this.bal = []; const malha = this.grupo.getObjectByName('camiseta'); this.grupo.traverse((o) => { const cab = /^cabelo$/.test(o.name), cam = /^(camisa|camiseta|camiseta_\w+)$/.test(o.name); if (!o.isMesh || (!cab && !cam)) return; const ref = /^camiseta_/.test(o.name) ? malha : o; ref.geometry.computeBoundingBox(); const B = ref.geometry.boundingBox, u = { value: new T.Vector3() };
      // gola e costura seguem a faixa da camiseta, medida na pose de repouso: cada malha compactada tem a própria escala
      const K = ref === o ? null : [ref.userData.rep, o.userData.rep].map((m) => [m.elements[5], m.elements[13]]), loc = (y) => K ? (y * K[0][0] + K[0][1] - K[1][1]) / K[1][0] : y, y0 = loc(B.min.y), y1 = loc(B.max.y), H = y1 - y0, m = o.material, antes = m.onBeforeCompile, ch = m.customProgramCacheKey?.bind(m); m.onBeforeCompile = (h, r) => { antes?.call(m, h, r); h.uniforms.uBal = u; h.vertexShader = 'uniform vec3 uBal;\n' + h.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n{float bl=${cab ? `smoothstep(${(y0 + H * 0.35).toFixed(4)},${y1.toFixed(4)},position.y)` : `1.-smoothstep(${y0.toFixed(4)},${(y0 + H * 0.3).toFixed(4)},position.y)`};transformed+=uBal*bl*${(H).toFixed(4)};}`); }; const nome = 'bal' + o.name + this.b.quem; m.customProgramCacheKey = () => nome; m.needsUpdate = true; this.bal.push({ u, cab }); }); }
    const L = (v, m) => Math.max(-m, Math.min(m, v)); for (const q of this.bal) q.cab ? q.u.value.set(0, L(corpo.vivo ? corpo.cy.x : 0, 0.16), L(corpo.vivo ? corpo.cx.x : 0, 0.12)) : q.u.value.set(0, Math.max(-0.01, L(corpo.vivo ? corpo.cy.x : 0, 0.12)) * 0.8, L(corpo.vivo ? corpo.cx.x : 0, 0.06) * 0.6);
  }
  // braço de desenho animado: estica no quadro de anime
  // A testa maior exige espaço para a tampa ao levantar o laptop.
  alcanceLaptop() {
    if (!this.fight || !this.b.atual) return 0;
    if (this.b.atual.pm > 0.5) return 0.26 * this.b.atual.pm;
    const recarga = this.r43 && this.b.atual.lt>0 ? T.MathUtils.smoothstep(this.b.atual.alcance,.88,1.10) : 0;
    return this.b.atual.alcance + .145 * recarga + 0.20 * T.MathUtils.smoothstep(this.b.atual.ly, 0.48, 0.68) + 0.47 * T.MathUtils.smoothstep(this.b.atual.ly, 0.75, 1.21);
  }
  estica(k) { this.br0 ||= ['anteD', 'anteE', 'maoD', 'maoE'].filter((n) => this.ossos[n]).map((n) => [this.ossos[n], this.ossos[n].position.clone()]); const a=this.b.atual;
    // A borda inclinada aproxima uma mão do ombro. Só o braço mais distante usa a extensão inteira.
    const ajuste=this.fight && a && a.lt>0 ? T.MathUtils.smoothstep(a.alcance,.78,1.1) * -.83 * Math.sin(a.lr*Math.PI/180) : 0;
    if (k === this.es && this.ajuste === ajuste) return;
    this.es = k; this.ajuste=ajuste;
    for (const [o, p] of this.br0) {
      const lado=o===this.ossos.anteD||o===this.ossos.maoD ? 1 : -1;
      o.position.copy(p).multiplyScalar(1 + k + Math.min(0,lado*ajuste));
    } }
  // a perna do chute também estica, só no auge
  esticaPerna(k, s) { this.pr0 ||= ['canelaD', 'canelaE', 'peD', 'peE'].filter((n) => this.ossos[n]).map((n) => [n, this.ossos[n], this.ossos[n].position.clone()]); for (const [n, o, p] of this.pr0) o.position.copy(p).multiplyScalar(n.at(-1) === s ? 1 + k : 1); }
  // Braços até o laptop: ele manda na posição, os cotovelos se resolvem. Se ficar longe demais, o laptop vem até as mãos
  segurarLaptop(inv) {
    const { b, ossos, rep } = this, a = b.atual, lap = b.J.laptop, V = (o, v = new T.Vector3()) => v.setFromMatrixPosition(o.matrixWorld).applyMatrix4(inv);
    // A dimensão transversal também define a posição de contato de cada palma.
    const guarda = this.fight ? T.MathUtils.smoothstep(a.alcance, .12, .50) * T.MathUtils.smoothstep(-a.lt, 60, 90) : 0;
    const recarga = this.r43 && a.lt>0 ? T.MathUtils.smoothstep(a.alcance,.88,1.10) : 0;
    if (this.r43) b.J.tampa.scale.y = 1 + .105 * recarga;
    const tamanho = this.fight ? 1.44 + .14 * guarda + .19*a.pm : 1;
    if (this.fight) lap.scale.set(1.44 + .48 * guarda, 1.45 + .42 * guarda, tamanho);
    lap.updateMatrixWorld(true); const M = new T.Matrix4().multiplyMatrices(inv, lap.matrixWorld), pos = new T.Vector3(), qL = new T.Quaternion(); M.decompose(pos, qL, new T.Vector3());
    // o tronco do modelo não está exatamente onde está o do boneco
    pos.add(V(ossos.quadril)).sub(V(b.J.quadril));
    pos.x += .075 * recarga;
    if (this.r43 && a.so > 0) pos.x += .15 * Math.min(1, a.so);
    if (this.fight && a.pm > .5) {
      // A base fica no piso enquanto as palmas pressionam a tampa (Q216).
      pos.y = T.MathUtils.lerp(pos.y, .014, a.pm);
    } else if (this.fight) {
      const alto = T.MathUtils.smoothstep(a.ly, 0.77, 1.21);
      pos.y += alto * 0.31;
      pos.x += (1 - alto) * T.MathUtils.smoothstep(a.ly, 0.48, 0.70) * 0.21;
    }
    // abraço da ficha: fechado e em pé contra o quadril, um antebraço por cima e a outra mão na borda de baixo
    const abraco = this.r43 ? T.MathUtils.smoothstep(a.ab, .15, .85) : 0;
    if (abraco > 0) {
      lap.scale.lerp(this.s.setScalar(ABRACO.k), abraco);
      const cima = new T.Vector3(.30, .10, -.95).normalize(), ao = new T.Vector3(.95, -.30, 0); ao.addScaledVector(cima, -ao.dot(cima)).normalize();
      const q = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3().crossVectors(cima, ao), cima, ao));
      pos.lerp(V(ossos.quadril, new T.Vector3()).add(new T.Vector3(ABRACO.x, ABRACO.y, ABRACO.z)), abraco); qL.slerp(q, abraco);
    }
    const X = new T.Vector3(1, 0, 0).applyQuaternion(qL), Y = new T.Vector3(0, 1, 0).applyQuaternion(qL), Z = new T.Vector3(0, 0, 1).applyQuaternion(qL), H = {};
    for (const [s, z] of [['D', 1], ['E', -1]]) {
      if (s === 'D' && a.so > 0.5) { (this.punho ||= {}).D = 1; continue; } const vira = Math.cos(a.lr * Math.PI / 180) < -0.2 ? -1 : 1, m = this.maoRep[s], dig = s === 'D' ? a.tc : 0, por = Math.max(a.pm, dig), S = V(ossos['braco' + s]), l1 = V(ossos['ante' + s]).distanceTo(S), l2 = V(ossos['mao' + s]).distanceTo(V(ossos['ante' + s]));
      // por baixo: dedos sob a base, polegar em cima. Por cima: palma no teclado ou na tampa
      const dir = X.clone().multiplyScalar((por > 0.5 ? 0.95 : 0.62) * vira).addScaledVector(Z, (por > 0.5 ? -0.3 : -0.78) * z * vira).normalize(), nor = Y.clone().multiplyScalar(por > 0.5 ? -1 : 1); nor.addScaledVector(dir, -nor.dot(dir)).normalize();
      if (this.fight && a.pm > 0.5) {
        dir.addScaledVector(Y, this.r43 ? .046 : .16).normalize();
        nor.addScaledVector(dir, -nor.dot(dir)).normalize();
      }
      if (guarda>0) {
        dir.lerp(Y,guarda).normalize();
        nor.lerp(Z.clone().multiplyScalar(-z*vira),guarda);
        nor.addScaledVector(dir,-nor.dot(dir)).normalize();
      }
      const base = (d, n) => new T.Matrix4().makeBasis(d, n, new T.Vector3().crossVectors(d, n)), R = new T.Quaternion().setFromRotationMatrix(base(dir, nor).multiply(base(m.dir, m.nor.clone().addScaledVector(m.dir, -m.nor.dot(m.dir)).normalize()).transpose()));
      const p = new T.Vector3(a.gx, this.fight ? -.023 + guarda*.025 : -.014, z * (this.fight ? .239 + guarda*.024 : .225) * vira * tamanho); if (a.pm > 0.5) p.set(a.gx, this.r43 ? .048 : this.fight ? .057 : .036, z * (this.fight ? .132 : .13)); else if (dig > 0.5) p.set(-0.03, 0.04, 0.1);
      if (this.r43 && por <= .5) {
        p.y -= .016 * (1 - guarda);
        p.z *= 1.04;
      }
      if (abraco > .5) {
        // D cruza a barriga e pousa na tampa. E desce por fora e segura a borda
        const f = s === 'D' ? ABRACO.D : ABRACO.E, d = new T.Vector3(f[3], f[4], f[5]), n = Y.clone().negate(); d.addScaledVector(n, -d.dot(n)).normalize();
        R.setFromRotationMatrix(base(d, n).multiply(base(m.dir, m.nor.clone().addScaledVector(m.dir, -m.nor.dot(m.dir)).normalize()).transpose()));
        p.set(f[0], f[1], f[2]);
      }
      // a troca de pegada é gradual: guarda o ponto e o giro em relação ao laptop
      const g = (this.pega ||= {})[s], rel = qL.clone().invert().multiply(R); if (g && !this.seco) { g.p.lerp(p, 0.35); g.q.slerp(rel, 0.35); } else this.pega[s] = { p: p.clone(), q: rel.clone() };
      p.copy(this.pega[s].p); R.copy(qL).multiply(this.pega[s].q); if (dig > 0.5) p.add(this.s.set(a.du, a.dv, a.dw));
      H[s] = { S, l1, l2, R, alvo: p.applyQuaternion(qL).sub(m.off.clone().applyQuaternion(R)), dig, por };
    }
    for (let n = 0; n < 4; n++) for (const s in H) { const h = H[s], d = this.s.copy(pos).add(h.alvo).sub(h.S), f = d.length() - (h.l1 + h.l2) * 0.985; if (f > 0) pos.addScaledVector(d.normalize(), -f); }
    const mundo = this.v.copy(pos).applyMatrix4(b.raiz.matrixWorld); lap.parent.worldToLocal(mundo); lap.position.copy(mundo); if (abraco > 0) { const P = lap.parent.getWorldQuaternion(this.q2).invert(); lap.quaternion.copy(P.multiply(b.raiz.getWorldQuaternion(this.q3)).multiply(qL)); } lap.updateMatrixWorld(true);
    const qz = new T.Quaternion(), poe = (o, q) => { this.m.multiplyMatrices(inv, o.parent.matrixWorld).decompose(this.s, this.q2, new T.Vector3()); o.quaternion.copy(this.q2.invert().multiply(q)); o.updateMatrixWorld(true); };
    for (const [s, z] of [['D', 1], ['E', -1]]) {
      const h = H[s]; if (!h) continue; const W = pos.clone().add(h.alvo), d = W.clone().sub(h.S), L = Math.max(Math.abs(h.l1 - h.l2) + 0.01, Math.min(d.length(), h.l1 + h.l2 - 0.001)); d.normalize();
      // cotovelo para baixo e para fora; com os braços no alto, mais para fora
      const alto = Math.max(0, Math.min(1, d.y * 1.4)), c = new T.Vector3(-0.25 + alto * 0.6, -1 + alto * 0.75, z * (0.55 + alto * 0.6)); if (this.fight && a.alcance > 0.2) c.set(-.20, -1, z * (a.lt > -60 ? 1.56 : .61));
      c.addScaledVector(d, -c.dot(d)).normalize();
      const x = (L * L + h.l1 * h.l1 - h.l2 * h.l2) / (2 * L), y = Math.sqrt(Math.max(0, h.l1 * h.l1 - x * x)), C = h.S.clone().addScaledVector(d, x).addScaledVector(c, y), eixo = new T.Vector3().crossVectors(c, d).normalize();
      const osso = (k, dirO, torce) => { const by = dirO.clone().negate(), bz = eixo.clone(), bx = new T.Vector3().crossVectors(by, bz).normalize(); qz.setFromRotationMatrix(new T.Matrix4().makeBasis(bx, by, bz)); if (torce) qz.premultiply(new T.Quaternion().setFromAxisAngle(dirO, torce)); poe(ossos[k], qz.multiply(rep[k].al).multiply(rep[k].q)); };
      const dA = C.clone().sub(h.S).normalize(), dB = W.clone().sub(C).normalize(); osso('braco' + s, dA, 0);
      // metade do giro do punho fica no antebraço, para a pele não torcer num ponto só
      const q0 = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3().crossVectors(dB.clone().negate(), eixo).normalize(), dB.clone().negate(), eixo)).multiply(rep['ante' + s].al), rel = h.R.clone().multiply(q0.invert()), w = 2 * Math.atan2(rel.x * dB.x + rel.y * dB.y + rel.z * dB.z, rel.w), tv = Math.atan2(Math.sin(w), Math.cos(w)), G0 = this.gira ||= {}, g0 = this.seco || G0[s] === undefined ? tv : G0[s]; let ta = tv + 2 * Math.PI * Math.round((g0 - tv) / (2 * Math.PI)); if (Math.abs(ta) > 4) ta = tv; const tw = G0[s] = g0 + (ta - g0) * (this.seco ? 1 : 0.4); osso('ante' + s, dB, tw * (this.r43 ? .48 : .55));
      poe(ossos['mao' + s], h.R.clone().multiply(this.maoRep[s].q)); const pu = abraco > .5 ? (s === 'D' ? .22 : .62) : h.dig > 0.5 ? 0.28 : h.por > 0.5 ? (this.fight && a.pm > .5 ? (this.r43 ? -.065 : -.197) : 0.06) : this.fight ? (a.lt < -60 ? .77 : -.24) : a.lt < -40 ? 0.16 : 0.42; this.punho ||= {}; this.punho[s] = this.seco ? pu : (this.punho[s] ?? pu) + (pu - (this.punho[s] ?? pu)) * 0.35;
    }
  }
  prepararCabelo() {
    // O GLB Fight já traz as mechas no alvo arrepio. Só o modelo antigo
    // precisa criar geometria e deformação adicionais em tempo de execução.
    const cabelo = this.grupo.getObjectByName('cabelo');
    if (cabelo?.morphTargetDictionary?.arrepio != null) {
      this.mechas = cabelo;
      // A luz azul da arena tingia a face inferior da franja. Preservar ali
      // o castanho da textura sem acender a raiz e as pontas por igual.
      const m = cabelo.material;
      if (m?.map && !this.r43) {
        m.emissiveMap = m.map;
        m.emissive.setRGB(1, .67, .48);
        m.emissiveIntensity = .18;
      }
      return;
    }
    this.arrepiar();
    this.cachos();
  }
  // Cabelo que arrepia com o dano: as mechas se juntam em pontas e apontam para fora
  arrepiar() {
    this.cabelos = []; this.grupo.traverse((o) => { if (o.isMesh && /^(cabelo|fios)$/.test(o.name)) this.cabelos.push(o); }); if (!this.cabelos.length) return;
    const cx = new T.Box3(), v = new T.Vector3(), d = new T.Vector3(); for (const o of this.cabelos) { const P = o.geometry.attributes.position; for (let i = 0; i < P.count; i++) cx.expandByPoint(v.fromBufferAttribute(P, i)); }
    const t = cx.getSize(new T.Vector3()), c = cx.getCenter(new T.Vector3()); c.y = cx.min.y + t.y * 0.42; const N = 46, eixos = [...Array(N)].map((_, i) => { const y = 1 - (i + 0.5) / N * 1.5, r = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.39996; return { e: new T.Vector3(Math.cos(a) * r, y, Math.sin(a) * r), k: 0.65 + 0.35 * Math.sin(i * 12.9) }; });
    for (const o of this.cabelos) { const P = o.geometry.attributes.position, A = new Float32Array(P.count * 3); for (let i = 0; i < P.count; i++) { d.fromBufferAttribute(P, i).sub(c); const R = d.length(); d.divideScalar(R || 1); let m = null, q = -2; for (const x of eixos) { const p = x.e.dot(d); if (p > q) { q = p; m = x; } } const u = Math.max(0, (q - 0.9) / 0.1), forca = u * u * m.k * Math.min(1, Math.max(0, d.y * 1.6 + 0.45)); v.copy(m.e).multiplyScalar(R + t.y * 0.42 * forca).sub(d.multiplyScalar(R)).multiplyScalar(Math.min(1, forca * 1.6)); v.toArray(A, i * 3); } o.geometry.morphAttributes.position = [new T.BufferAttribute(A, 3)]; o.geometry.morphTargetsRelative = true; o.updateMorphTargets(); }
  }
  // Cabelo eletrizado do nocaute: cachos finos que nascem na raiz e se abrem em volta da cabeça
  cachos() {
    const o = this.cabelos?.[0], osso = this.ossos.cabeca; if (!o || !osso) return; const cx = new T.Box3(), v = new T.Vector3(); for (const q of this.cabelos) { const P = q.geometry.attributes.position; for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); if (q.isSkinnedMesh) { v.applyMatrix4(q.bindMatrix).applyMatrix4(q.skeleton.boneInverses[q.skeleton.bones.indexOf(osso)]); } cx.expandByPoint(v); } }
    const c = cx.getCenter(new T.Vector3()), t = cx.getSize(new T.Vector3()); c.y = cx.min.y + t.y * 0.40; let k = 7; const r = () => ((k = (k * 16807) % 2147483647) / 2147483647), N = 150, S = 26, L = 7, P = [], C = [], R0 = [], I = [], cor = [new T.Color(0x9c7142), new T.Color(0xb88a55), new T.Color(0x7d5731)], A = new T.Vector3(), B = new T.Vector3(), D = new T.Vector3(), p = new T.Vector3(), q = new T.Vector3(), n0 = new T.Vector3(), b1 = new T.Vector3();
    // cada mecha é um saca-rolhas grosso: nasce na raiz, enrola uma volta e meia e termina fina. As de cima são maiores
    const eixo = (R, D, A, B, H, w, f0, gr, am, u, o) => { const an = f0 + gr * u * 6.283 * w, e = am * Math.min(1, u * 2.6) * (1 - 0.35 * u); return o.copy(R).addScaledVector(D, H * (u - 0.10 * u * u)).addScaledVector(A, (Math.cos(an) - Math.cos(f0) * (1 - Math.min(1, u * 2.6))) * e).addScaledVector(B, (Math.sin(an) - Math.sin(f0) * (1 - Math.min(1, u * 2.6))) * e); };
    for (let i = 0; i < N; i++) {
      const y = 1 - (i + 0.5) / N * 1.30, rr = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.39996 + r() * 0.35; D.set(Math.cos(a) * rr, y, Math.sin(a) * rr); if (D.z > 0.30 && y < 0.40) continue; // nada na testa
      const R = new T.Vector3(D.x * t.x * 0.42, D.y * t.y * 0.47, D.z * t.z * 0.40).add(c); D.x += (r() - 0.5) * 0.5; D.y += 0.18 + (r() - 0.5) * 0.4; D.z += (r() - 0.5) * 0.5 - 0.06; D.normalize(); A.set(-D.z, 0.2, D.x).normalize(); B.crossVectors(D, A).normalize();
      const H = t.y * (0.17 + r() * 0.15 + Math.max(0, y) * 0.10), gr = r() > 0.5 ? 1 : -1, w = 1.1 + r() * 0.7, f0 = r() * 6.3, am = t.y * (0.060 + r() * 0.034), e0 = t.y * (0.036 + r() * 0.018), cc = cor[(r() * 3) | 0], b0 = P.length / 3;
      for (let s = 0; s < S; s++) {
        const u = s / (S - 1); eixo(R, D, A, B, H, w, f0, gr, am, u, p); eixo(R, D, A, B, H, w, f0, gr, am, Math.min(1, u + 0.02), q).sub(eixo(R, D, A, B, H, w, f0, gr, am, Math.max(0, u - 0.02), n0)).normalize(); n0.crossVectors(q, D); if (n0.lengthSq() < 1e-6) n0.copy(A); n0.normalize(); b1.crossVectors(q, n0).normalize();
        const e = e0 * (0.75 + 0.35 * Math.sin(Math.min(1, u * 1.6) * 3.1416)) * (u > 0.62 ? Math.pow(Math.max(0, 1 - (u - 0.62) / 0.38), 0.7) : 1) + 0.0004; for (let j = 0; j < L; j++) { const g = j / L * 6.283; q.copy(p).addScaledVector(n0, Math.cos(g) * e * 1.15).addScaledVector(b1, Math.sin(g) * e * 0.85); P.push(q.x, q.y, q.z); R0.push(R.x, R.y, R.z); const l = 0.46 + u * 0.62 + 0.16 * Math.cos(g); C.push(cc.r * l, cc.g * l, cc.b * l); if (s < S - 1) { const n = (j + 1) % L, o = b0 + s * L; I.push(o + j, o + n, o + L + n, o + j, o + L + n, o + L + j); } }
      }
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('color', new T.BufferAttribute(new Float32Array(C), 3)); g.setAttribute('raiz', new T.BufferAttribute(new Float32Array(R0), 3)); g.setIndex(I); g.computeVertexNormals(); this.uk = { value: 0 }; const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, emissive: 0x2a1c0c, emissiveIntensity: 0.22, envMapIntensity: 0.25, side: T.DoubleSide }); m.onBeforeCompile = (h) => { h.uniforms.uk = this.uk; h.vertexShader = 'attribute vec3 raiz;uniform float uk;\n' + h.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed=mix(raiz,transformed,uk);'); }; m.customProgramCacheKey = () => 'cachos';
    this.ca = new T.Mesh(g, m); this.ca.name = 'cachos'; this.ca.castShadow = true; this.ca.frustumCulled = false; this.ca.visible = false; osso.add(this.ca);
  }
  cabelo(k) {
    if (this.mechas) {
      const pesos = this.mechas.morphTargetInfluences;
      const i = this.mechas.morphTargetDictionary.arrepio;
      pesos[i] += (k - pesos[i]) * 0.2;
      return;
    }
    if (this.ca) { const z = k > 0.9 ? 1 : 0; this.uk.value += (z - this.uk.value) * 0.18; this.ca.visible = this.uk.value > 0.02; if (k > 0.9) k = 0; } for (const o of this.cabelos || []) o.morphTargetInfluences[0] += (k - o.morphTargetInfluences[0]) * 0.2; }
  // gira a mão no plano da luta, sem mexer no braço
  maoZ(o, inv, a) { const q = this.q1, p = this.q2; this.m.multiplyMatrices(inv, o.matrixWorld).decompose(this.v, q, this.s); q.premultiply(this.q3.setFromAxisAngle(this.s.set(0, 0, 1), a)); this.m.multiplyMatrices(inv, o.parent.matrixWorld).decompose(this.v, p, this.s); return p.invert().multiply(q); }
  // k: quanto da mudança acontece neste quadro
  rosto(l, luta, tempo, Q, k = 0.3, fixa = null) {
    const base = CARA[fixa] || cara(l, luta, Q);
    const desafio = this.fight && !Q && !fixa && !luta.fimRound &&
      (base === CARA.gana || ['abas','defesa','bloqueado'].includes(l.est));
    const alvo = desafio ? (l.est === 'abas' ? JANELAS_FIGHT : DESAFIO)
      : this.fight && base === CARA.susto ? SUSTO_FIGHT
      : this.fight && base === CARA.gargalha ? CHOQUE_FIGHT : base;
    const pisca = !Q && (alvo === CARA.briga || alvo === CARA.gana || desafio) && (tempo * 0.31 + (l.id === 'e' ? 0 : 0.4)) % 1 < 0.035 ? 1 : 0;
    if (this.r43) {
      // A base é o sorriso frontal. Os alvos completos são mutuamente exclusivos.
      const estado = alvo === CHOQUE_FIGHT || base === CARA.apagado ? 'choque'
        : alvo === SUSTO_FIGHT || base === CARA.tonto || base === CARA.dor ? 'susto'
        : pisca ? 'piscar'
        : alvo === JANELAS_FIGHT ? 'janelas'
        : base === CARA.forca || base === CARA.forcaQ || base === CARA.grito ? 'defesa'
        : base === CARA.gana || base === CARA.riso ? 'perfil' : 'neutro';
      // As correções de silhueta das câmeras do Blender precisam funcionar dos dois lados.
      const intensidade = estado === 'perfil' ? .3 : estado === 'defesa' ? .38 : estado === 'janelas' ? .56 : 1;
      if (this.mechas) {
        const cabelo = this.mechas;
        const pesos = cabelo.morphTargetInfluences;
        const alvos = cabelo.morphTargetDictionary;
        for (const [nome,i] of Object.entries(alvos)) {
          if (nome === 'arrepio') continue;
          const peso = nome === estado ? intensidade * (1 - pesos[alvos.arrepio]) : 0;
          pesos[i] += (peso - pesos[i]) * k;
        }
      }
      for (const f of this.faces) {
        const pesos = f.morphTargetInfluences;
        const passo = pisca ? Math.max(k,.65) : k;
        for (const [nome,i] of Object.entries(f.morphTargetDictionary)) {
          pesos[i] += ((nome === estado ? intensidade : 0) - pesos[i]) * passo;
        }
      }
      return;
    }
    if (this.zero) {
      // os nomes de CARA são os mesmos; muda a tabela de expressões
      const nome = Object.keys(CARA).find((n) => CARA[n] === base);
      for (const f of this.faces) for (const n in f.morphTargetDictionary) { const i = f.morphTargetDictionary[n]; f.morphTargetInfluences[i] += (alvoZero(nome, f.name, n, pisca) - f.morphTargetInfluences[i]) * (n === 'piscar' ? Math.max(k, 0.55) : k); } return;
    }
    for (const f of this.faces) for (const n in f.morphTargetDictionary) { const i = f.morphTargetDictionary[n], x = PARES.exec(n), c = x ? x[1] : n, v = c === 'eyeBlink' ? Math.max(alvo.eyeBlink || 0, pisca) : (alvo[c] || 0) * (this.fight ? GANHO_FIGHT[c] ?? 1 : l.id === 'f' ? GANHO[c] ?? 1 : 1); f.morphTargetInfluences[i] += (v - f.morphTargetInfluences[i]) * (c === 'eyeBlink' ? Math.max(k, 0.55) : k); if (c === 'eyeBlink' && f.name === 'cabeca') { const p = Math.min(1, Math.max(0, (f.morphTargetInfluences[i] - 0.25) / 0.55)); this.uPisca.value = p * p * (3 - 2 * p); } }
  }
  expressao(nome, k = 1) { for (const f of this.faces) for (const n in f.morphTargetDictionary) { const i = f.morphTargetDictionary[n], a = limpo(n) === nome ? k : 0; f.morphTargetInfluences[i] += (a - f.morphTargetInfluences[i]) * 0.35; } }
}
