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

export class Personagem {
  // boneco: resultado de criarBoneco. gltf: resultado do GLTFLoader. medidas: proporções lidas da ficha, usadas só quando não há esqueleto.
  constructor(boneco, gltf, medidas) {
    this.b = boneco; const cena = gltf.scene; cena.updateMatrixWorld(true); const cx = new T.Box3().setFromObject(cena), alt = cx.max.y - cx.min.y, esc = 2 / alt; let ossos = acharOssos(cena), grupo = cena; this.temEsqueleto = !!(ossos.quadril && ossos.bracoD && ossos.pernaD);
    if (!this.temEsqueleto) { const ms = []; cena.traverse((o) => { if (o.isMesh) { const m = new T.Mesh(o.geometry.clone().applyMatrix4(o.matrixWorld).translate(-(cx.min.x + cx.max.x) / 2, -cx.min.y, -(cx.min.z + cx.max.z) / 2).scale(esc, esc, esc), o.material); m.name = o.name; ms.push(m); } }); const r = criarEsqueleto(ms, 2, medidas); grupo = r.grupo; ossos = r.ossos; }
    else { grupo = new T.Group(); cena.scale.multiplyScalar(esc); cena.position.set(-(cx.min.x + cx.max.x) / 2 * esc, -cx.min.y * esc, 0); grupo.add(cena); }
    // modelo olha para +Z; o boneco olha para +X
    this.giro = new T.Group(); this.giro.rotation.y = Math.PI / 2; this.giro.add(grupo); this.grupo = grupo; this.ossos = ossos; boneco.raiz.add(this.giro); boneco.raiz.updateMatrixWorld(true);
    grupo.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; } }); this.faces = []; grupo.traverse((o) => { if (o.morphTargetDictionary) this.faces.push(o); });
    // orientação de repouso de cada osso, em relação à raiz, já com o membro alinhado ao do boneco
    const inv = new T.Matrix4().copy(boneco.raiz.matrixWorld).invert(), Q = (o) => { const m = new T.Matrix4().multiplyMatrices(inv, o.matrixWorld), q = new T.Quaternion(); m.decompose(new T.Vector3(), q, new T.Vector3()); return q; }, V = (o) => new T.Vector3().setFromMatrixPosition(o.matrixWorld).applyMatrix4(inv); this.rep = {};
    for (const k of ORDEM) { const o = ossos[k]; if (!o) continue; const [, prox] = SEGUE[k], q = Q(o); let al = new T.Quaternion(); if (prox && ossos[prox] && /^(braco|ante|perna|canela)/.test(k)) al.setFromUnitVectors(V(ossos[prox]).sub(V(o)).normalize(), BAIXO); this.rep[k] = { q, al, prop: k }; if (/^mao/.test(k)) al.copy(this.rep['ante' + k.slice(-1)]?.al || al); }
    this.y0 = V(ossos.quadril).y; this.yb = 0.72; boneco.corpo.traverse((o) => { if (o.isMesh) o.visible = false; }); for (const p of ['marcador', 'laptop']) boneco.J[p]?.traverse((o) => { if (o.isMesh) o.visible = true; });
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
    // o marcador fica na mão do modelo, não na do boneco
    for (const [peca, osso] of [['marcador', 'maoD']]) { const p = b.J[peca], h = ossos[osso]; if (p && h) { this.v.setFromMatrixPosition(h.matrixWorld); p.parent.worldToLocal(this.v); p.position.copy(this.v); } }
  }
  expressao(nome, k = 1) { for (const f of this.faces) for (const n in f.morphTargetDictionary) { const i = f.morphTargetDictionary[n], a = limpo(n) === nome ? k : 0; f.morphTargetInfluences[i] += (a - f.morphTargetInfluences[i]) * 0.35; } }
}
