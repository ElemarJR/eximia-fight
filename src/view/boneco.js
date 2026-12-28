// Bonecos de teste. Mesma altura e largura dos modelos finais. As poses servem de guia para as animações da fase 3.
import * as T from 'three';
const mat = (c, o = {}) => new T.MeshPhysicalMaterial({ color: c, roughness: 0.6, metalness: 0.02, clearcoat: 0.25, clearcoatRoughness: 0.4, ...o });
const cap = (r, h, m) => { const g = new T.CapsuleGeometry(r, h, 6, 14); g.translate(0, -h / 2, 0); const o = new T.Mesh(g, m); o.castShadow = true; return o; };
export function criarBoneco(quem) {
  const E = quem === 'e', raiz = new T.Group(), corpo = new T.Group(), J = {}; raiz.add(corpo);
  const pele = mat(E ? 0xf0b49a : 0xf2b896, { roughness: 0.45 }), cam = mat(E ? 0x6a6872 : 0x343c78), calca = mat(E ? 0x37436a : 0xd2b38c), sap = mat(E ? 0x1b1b1f : 0xf1efec), sola = mat(0xf3f1ee);
  const no = (n, pai, x, y, z) => { const g = new T.Group(); g.position.set(x, y, z); pai.add(g); J[n] = g; return g; };
  no('quadril', corpo, 0, 0.72, 0); no('tronco', J.quadril, 0, 0.04, 0);
  const pel = new T.Mesh(new T.CapsuleGeometry(0.17, 0.12, 6, 16), calca); pel.rotation.x = Math.PI / 2; pel.castShadow = true; J.quadril.add(pel);
  const tr = new T.Mesh(new T.CapsuleGeometry(0.21, 0.26, 8, 20), cam); tr.position.y = 0.27; tr.scale.set(0.9, 1, 1.18); tr.castShadow = true; J.tronco.add(tr);
  no('cabeca', J.tronco, 0.02, 0.6, 0);
  const R = E ? 0.27 : 0.29, cab = new T.Mesh(new T.SphereGeometry(R, 32, 24), pele); cab.scale.set(0.98, E ? 1.05 : 1.12, 0.9); cab.position.y = 0.27; cab.castShadow = true; J.cabeca.add(cab);
  for (const z of [-1, 1]) { const o = new T.Mesh(new T.SphereGeometry(0.06, 12, 10), pele); o.position.set(-0.02, 0.24, z * R * 0.9); o.scale.set(0.6, 1.1, 0.5); J.cabeca.add(o); const ol = new T.Mesh(new T.SphereGeometry(0.04, 12, 10), mat(0x20222a, { roughness: 0.2 })); ol.position.set(R * 0.88, 0.3, z * 0.1); J.cabeca.add(ol); }
  const nz = new T.Mesh(new T.SphereGeometry(0.05, 12, 10), pele); nz.position.set(R * 0.99, 0.22, 0); J.cabeca.add(nz);
  if (E) { const pr = mat(0x0b0b0d, { roughness: 0.3 }); for (const z of [-1, 1]) { const a = new T.Mesh(new T.TorusGeometry(0.085, 0.017, 8, 24), pr); a.rotation.y = Math.PI / 2; a.position.set(R * 0.97, 0.3, z * 0.105); J.cabeca.add(a); const h = new T.Mesh(new T.BoxGeometry(0.26, 0.025, 0.015), pr); h.position.set(0.12, 0.31, z * 0.235); J.cabeca.add(h); } }
  else { const cb = mat(0x8a5f3c, { roughness: 0.8 }); const c = new T.Group(); J.cabelo = c; J.cabeca.add(c); const b = new T.Mesh(new T.SphereGeometry(R * 1.08, 28, 20, 0, 7, 0, 1.55), cb); b.position.set(-0.035, 0.31, 0); b.scale.set(1, 1.12, 0.95); b.rotation.z = 0.28; b.castShadow = true; c.add(b); for (let i = 0; i < 16; i++) { const m = new T.Mesh(new T.ConeGeometry(0.055, 0.2, 6), cb); const a = i * 2.4, r = 0.24 * Math.sqrt((i + 1) / 16); m.position.set(Math.cos(a) * r - 0.03, 0.56 + 0.06 * (1 - r * 4), Math.sin(a) * r); m.rotation.set(Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9); m.userData.b = m.position.clone(); c.add(m); } }
  for (const [n, z] of [['D', 1], ['E', -1]]) {
    const o = no('braco' + n, J.tronco, 0, 0.46, z * 0.27); o.add(cap(0.075, 0.14, cam)); const ante = no('ante' + n, o, 0, -0.2, 0); ante.add(cap(0.06, 0.18, pele)); const mao = no('mao' + n, ante, 0, -0.24, 0); const mm = new T.Mesh(new T.SphereGeometry(0.078, 14, 12), pele); mm.castShadow = true; mao.add(mm);
    const p = no('perna' + n, J.quadril, 0, -0.03, z * 0.12); p.add(cap(0.105, 0.26, calca)); const can = no('canela' + n, p, 0, -0.31, 0); can.add(cap(0.095, 0.22, calca)); const pe = no('pe' + n, can, 0, -0.3, 0); const s = new T.Mesh(new T.CapsuleGeometry(0.075, 0.13, 6, 12), sap); s.rotation.z = Math.PI / 2; s.position.set(0.05, -0.005, 0); s.castShadow = true; pe.add(s); const so = new T.Mesh(new T.BoxGeometry(0.29, 0.035, 0.15), sola); so.position.set(0.05, -0.065, 0); pe.add(so);
  }
  if (E) { const m = new T.Group(); J.maoD.add(m); J.marcador = m; const a = new T.Mesh(new T.CylinderGeometry(0.035, 0.035, 0.26, 14), mat(0x141416, { roughness: 0.35 })); m.add(a); for (const [y, h] of [[0.17, 0.1], [-0.16, 0.08]]) { const q = new T.Mesh(new T.CylinderGeometry(0.037, y < 0 ? 0.026 : 0.037, h, 14), mat(0xf59a18, { roughness: 0.35 })); q.position.y = y; m.add(q); } const pt = new T.Mesh(new T.ConeGeometry(0.022, 0.07, 10), mat(0xffb52e, { emissive: 0xff9a00, emissiveIntensity: 0.4 })); pt.position.y = -0.235; pt.rotation.z = Math.PI; m.add(pt); m.scale.setScalar(0.8); J.ponta = pt; }
  else { const m = new T.Group(); J.tronco.add(m); J.laptop = m; const cz = mat(0x9a9ca6, { roughness: 0.35, metalness: 0.5 }); const b = new T.Mesh(new T.BoxGeometry(0.4, 0.03, 0.56), cz); b.castShadow = true; m.add(b); const tp = new T.Group(); tp.position.set(0.2, 0.015, 0); m.add(tp); J.tampa = tp; const t = new T.Mesh(new T.BoxGeometry(0.025, 0.38, 0.56), cz); t.position.y = 0.19; t.castShadow = true; tp.add(t); const cv = document.createElement('canvas'); cv.width = 256; cv.height = 176; const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; const tela = new T.Mesh(new T.PlaneGeometry(0.52, 0.34), new T.MeshBasicMaterial({ map: tx })); tela.position.set(-0.014, 0.19, 0); tela.rotation.y = -Math.PI / 2; tp.add(tela); const tras = new T.Mesh(new T.PlaneGeometry(0.5, 0.32), new T.MeshBasicMaterial({ map: tx, transparent: true, opacity: 0 })); tras.position.set(0.015, 0.19, 0); tras.rotation.y = Math.PI / 2; tp.add(tras); J.tela = { cv, tx, tras }; }
  const atual = {}; return { raiz, corpo, J, atual, quem };
}
// ângulos em graus. frente positivo = para a frente do personagem.
const BASE = { qy: 0.72, inc: 0, giro: 0, tr: 4, cab: 0, bD: 12, aD: 18, bE: -6, aE: 16, pD: 8, cD: -6, pE: -10, cE: -6, arm: 0, lx: 0.36, ly: 0.2, la: 0, lt: 12, mk: 0, ty: 0, cy: 0, oD: 7, oE: 9 };
export const P = (o) => ({ ...BASE, ...o });
const mix = (a, b, k) => { const r = {}; for (const i in a) r[i] = a[i] + (b[i] - a[i]) * k; return r; };
const suave = (k) => { k = k < 0 ? 0 : k > 1 ? 1 : k; return k * k * (3 - 2 * k); };
const LAP = { bD: 42, aD: 62, bE: 42, aE: 62 };
export function pose(l, luta, D, tempo, Q) {
  if (Q && Q.qual === 'empurrao') return l.id === 'e' ? P({ qy: 0.66, tr: -30, cab: -20, bD: 96, aD: 30, bE: 70, aE: 40, pD: 58, cD: -24, pE: 18, cE: -62, mk: 20 }) : P({ qy: 0.56, tr: 34, cab: -26, bD: 104, aD: 4, bE: 104, aE: 4, pD: 62, cD: -52, pE: -48, cE: -12, lx: 0.4, ly: 0.74, la: 6, lt: 0 });
  if (Q && Q.qual === 'tela') return l.id === 'e' ? P({ qy: 0.6, tr: -16, cab: -10, bD: 128, aD: 40, bE: 122, aE: 46, pD: 40, cD: -44, pE: -34, cE: -20, mk: 60 }) : P({ qy: 0.58, tr: -10, cab: 6, bD: 88, aD: 6, bE: 88, aE: 6, pD: 48, cD: -40, pE: -42, cE: -14, lx: 0.6, ly: 0.44, la: 2, lt: 0 });
  if (Q) return l.id === 'e' ? P({ qy: 0.6, tr: 34, cab: -26, bD: Q.qual === 'faisca' ? 74 : 58, aD: 6, bE: -60, aE: 50, pD: 56, cD: -50, pE: -46, cE: -14, mk: 70 }) : Q.qual === 'faisca' ? P({ qy: 0.56, tr: -8, cab: 4, bD: 112, aD: 22, bE: 112, aE: 22, pD: 42, cD: -46, pE: -38, cE: -16, lx: 0.44, ly: 0.62, la: 42, lt: -90 }) : P({ qy: 0.6, tr: -24, cab: -14, bD: 74, aD: 10, bE: 74, aE: 10, pD: 40, cD: -36, pE: -30, cE: -30, lx: 0.56, ly: 0.4, la: 4, lt: 4 });
  const E = l.id === 'e', t = l.t, osc = Math.sin(tempo * 3.2 + (E ? 0 : 1.5)), bal = Math.sin(tempo * 6.4), base = E ? P({ qy: 0.675 + bal * 0.011, tr: 9 + osc * 1.6, cab: -5 - osc, bD: 34 + bal * 3, aD: 66 - bal * 4, bE: 26 - bal * 3, aE: 84 + bal * 3, pD: 25 - bal * 1.5, cD: -31 + bal * 3, pE: -17 - bal * 1.5, cE: -25 + bal * 3, mk: 52 + bal * 4, ty: osc * 3 }) : P({ qy: 0.71 + osc * 0.008, tr: 2 + osc, ...LAP, pD: 9, pE: -11 });
  const passo = (v, a) => { const f = l.x * v; return { pD: Math.sin(f) * a, cD: -Math.max(0, Math.cos(f)) * a * 1.3 - 6, pE: -Math.sin(f) * a, cE: -Math.max(0, -Math.cos(f)) * a * 1.3 - 6 }; };
  const arm = (k, a, b, c, p, x) => (t < p ? mix(base, a, suave(t / (p * 0.7))) : t < p + x ? mix(a, b, suave((t - p + 1) / Math.max(2, x * 0.6))) : mix(b, c, suave((t - p - x) / 14)));
  // comemoração: salta com o marcador no alto, ou ergue o laptop
  if (luta.fimRound && luta.fimRound.vencedor === l.id && ['parado', 'andar', 'correrPara', 'pouso'].includes(l.est)) {
    const f = luta.fimRound.t / 30, s = Math.abs(Math.sin(f * 3.3)), i = Math.min(1, f * 2.2); return mix(base, E ? P({ qy: 0.64 + s * 0.13, tr: -5 + s * 3, cab: 5, bD: 146 + s * 14, aD: 14, bE: 58 + s * 26, aE: 104 - s * 24, pD: 18 * (1 - s) + 5, cD: -42 * (1 - s) - 6, pE: -8 * (1 - s) - 5, cE: -36 * (1 - s) - 6, mk: 74 + Math.sin(f * 9.9) * 16, oD: 30, oE: 30, ty: -42 * l.dir, cy: -38 * l.dir }) : P({ qy: 0.69 + s * 0.05, tr: -9, cab: 5, bD: 150 + s * 14, aD: 16, bE: 150 + s * 14, aE: 16, pD: 12, cD: -18, pE: -10, cE: -16, lx: 0.2, ly: 0.98 + s * 0.09, la: 0, lt: 0, cy: 14 }), suave(i));
  }
  switch (l.est) {
    case 'andar': return { ...base, ...passo(4.6, 26), qy: 0.7 };
    case 'correrPrep': return P({ qy: 0.52, tr: 38, cab: -20, bD: -40, aD: 70, bE: 50, aE: 60, pD: 60, cD: -80, pE: -20, cE: -40, mk: 60 });
    case 'correr': { const f = l.x * 2.5; return P({ qy: 0.64 + Math.abs(Math.sin(f)) * 0.06, tr: 34, cab: -22, bD: -55, aD: 30, bE: Math.sin(f) * 50, aE: 60, ...passo(2.5, 62), mk: 100 }); }
    case 'correrPara': return P({ qy: 0.6, tr: -12, pD: 34, cD: -14, pE: 0, cE: -50, bD: 20, bE: 30, mk: 60 });
    case 'agachado': return E ? P({ qy: 0.4, tr: 28, cab: -20, bD: 40, aD: 60, bE: 50, aE: 40, pD: 88, cD: -110, pE: 50, cE: -116, mk: 60 }) : P({ qy: 0.42, tr: 22, cab: -16, ...LAP, pD: 88, cD: -110, pE: 50, cE: -116 });
    case 'saltoPrep': return P({ ...(E ? {} : LAP), qy: 0.46, tr: 26, cab: -16, bD: -40, bE: -40, pD: 74, cD: -100, pE: 44, cE: -96, mk: 40 });
    case 'ar': case 'queda': return l.corridaSalto ? P({ tr: 22, cab: -14, bD: 150, aD: 20, bE: 40, aE: 40, pD: 58, cD: -70, pE: -30, cE: -60, mk: 20 }) : P({ ...(E ? { bD: 80, aD: 40, bE: 60 } : LAP), tr: 10, pD: 52, cD: -70, pE: 16, cE: -64, mk: 60 });
    case 'pouso': return { ...base, qy: 0.5, tr: 22, pD: 60, cD: -84, pE: 30, cE: -86 };
    case 'golpeAr': return t < 5 ? P({ bD: 120, aD: 50, pD: 40, cD: -60, mk: 40 }) : P({ tr: 24, bD: 86, aD: 0, bE: -44, aE: 50, pD: 52, cD: -78, pE: -18, cE: -56, mk: 44, ty: 30, oE: 28 });
    case 'mergulhoPrep': return P({ tr: -16, cab: 12, bD: 196, aD: 44, bE: 96, aE: 12, pD: 52, cD: -96, pE: 4, cE: -88, mk: 96, ty: -30, oD: 14, oE: 26 });
    case 'mergulho': return P({ tr: 38, cab: -20, bD: 84, aD: 0, bE: -60, aE: 30, pD: 24, cD: -84, pE: -44, cE: -30, mk: 40, inc: -14, ty: 26, oE: 34 });
    case 'recup': return P({ qy: 0.46, tr: 44, cab: -26, bD: 60, aD: 6, bE: -50, aE: 20, pD: 70, cD: -84, pE: -30, cE: -60, mk: 60 });
    case 'golpe': {
      const g = D.golpes[l.golpe], p = l.prepGolpe;
      switch (l.golpe) {
        case 'riscar1': return arm(0, P({ qy: 0.66, tr: -4, bD: -34, aD: 112, bE: 62, aE: 70, pD: 16, cD: -24, pE: -22, cE: -30, mk: 96, ty: -26, oD: 26 }), P({ qy: 0.64, tr: 20, cab: -10, bD: 88, aD: 4, bE: -34, aE: 74, pD: 44, cD: -40, pE: -34, cE: -8, mk: 44, ty: 34, oD: 4, oE: 20 }), base, p, g.exec);
        case 'riscar2': return arm(0, P({ qy: 0.68, tr: 6, bD: 136, aD: 74, bE: 40, aE: 60, pD: 26, cD: -26, pE: -22, cE: -20, mk: 96, ty: 30, oD: -16 }), P({ qy: 0.6, tr: 28, cab: -16, bD: 62, aD: 4, bE: -46, aE: 60, pD: 50, cD: -52, pE: -36, cE: -10, mk: 46, ty: -14, oD: 34, oE: 22 }), base, p, g.exec);
        case 'riscar3': return arm(0, P({ qy: 0.5, tr: 24, cab: -14, bD: -46, aD: 50, bE: 70, aE: 60, pD: 66, cD: -86, pE: 4, cE: -76, mk: 90, ty: -30, oD: 18 }), P({ qy: 0.76, tr: -14, cab: 6, bD: 158, aD: 4, bE: -40, aE: 40, pD: 20, cD: -4, pE: -30, cE: -6, mk: 40, ty: 28, oD: 10, oE: 34 }), base, p, g.exec);
        case 'marcar': return arm(0, P({ qy: 0.7, tr: -24, cab: 14, bD: 204, aD: 58, bE: 84, aE: 24, pD: 34, cD: -34, pE: -20, cE: -18, mk: 104, ty: -34, oD: 16, oE: 14 }), P({ qy: 0.5, tr: 46, cab: -30, bD: 64, aD: 0, bE: -72, aE: 34, pD: 72, cD: -78, pE: -46, cE: -14, mk: 40, ty: 30, oD: 6, oE: 26 }), base, p, g.exec);
        case 'tampada': return arm(0, P({ tr: -14, bD: -20, aD: 90, bE: -20, aE: 90, lx: 0.1, ly: 0.3, la: 20, lt: -90 }), P({ tr: 24, bD: 82, aD: 6, bE: 82, aE: 6, pD: 36, cD: -26, pE: -28, lx: 0.62, ly: 0.36, la: 0, lt: -90 }), base, p, g.exec);
        case 'empurra': return arm(0, P({ qy: 0.58, tr: -10, bD: -10, aD: 110, bE: -10, aE: 110, pD: 46, cD: -60, pE: -16, cE: -40, lx: 0.2, ly: 0.28, lt: 20 }), P({ qy: 0.56, tr: 30, cab: -16, bD: 80, aD: 0, bE: 80, aE: 0, pD: 64, cD: -58, pE: -48, cE: -10, lx: 0.66, ly: 0.38, lt: 26 }), base, p, g.exec);
        case 'envio': return arm(0, P({ qy: 0.66, tr: -4, bD: 60, aD: 40, bE: 60, aE: 40, pD: 24, pE: -24, lx: 0.44, ly: 0.32, lt: 0 }), P({ qy: 0.64, tr: -14, bD: 78, aD: 8, bE: 78, aE: 8, pD: 34, cD: -20, pE: -34, lx: 0.6, ly: 0.36, lt: 0 }), base, p, 6);
      } return base;
    }
    case 'defesa': case 'bloqueado': return E ? P({ qy: 0.57, tr: 12, cab: 4, bD: 74, aD: 78, bE: 78, aE: 92, pD: 40, cD: -52, pE: -32, cE: -30, mk: 26, ty: 12, oD: -4, oE: -12, inc: l.est === 'bloqueado' ? 8 : 0 }) : P({ qy: 0.58, tr: -6, bD: 128, aD: 40, bE: 128, aE: 40, pD: 34, cD: -40, pE: -28, cE: -30, lx: 0.3, ly: 0.86, la: 14, lt: -90 });
    case 'defesaSai': return base;
    case 'faisca': return E ? P({ qy: 0.58, tr: 32, bD: 104, aD: 14, bE: -50, pD: 52, cD: -50, pE: -44, cE: -10, mk: 100 }) : P({ qy: 0.56, tr: -4, bD: 116, aD: 26, bE: 116, aE: 26, pD: 40, cD: -44, pE: -36, cE: -16, lx: 0.42, ly: 0.66, la: 40, lt: -90 });
    case 'rolar': return P({ qy: 0.36, giro: -360 * (t / 30) * Math.sign(l.dx * l.dir || 1), tr: 60, cab: 40, bD: 90, aD: 90, bE: 90, aE: 90, pD: 110, cD: -130, pE: 100, cE: -130, mk: 30 });
    case 'atordoado': case 'deslizar': return P({ ...(E ? { bD: 34, aD: 30, bE: 58, aE: 30, oD: 30, oE: 38, ty: -22, cy: -16 } : LAP), qy: 0.62, tr: l.est === 'deslizar' ? 14 : -24, cab: l.est === 'deslizar' ? 0 : -18, pD: 36, cD: -30, pE: -16, cE: -40, mk: 40, inc: l.est === 'deslizar' ? 0 : -6 });
    case 'quebrada': return P({ qy: 0.62, tr: 26 + osc * 4, cab: 20, bD: 4, aD: 6, bE: 0, aE: 6, pD: 20, cD: -30, pE: -10, cE: -24, mk: 0 });
    case 'lancado': return P({ ...(E ? {} : { bD: 80, aD: 10, bE: 60, aE: 10, lx: 0.5, ly: 0.7, lt: 0 }), qy: 0.62, inc: 52, tr: 26, cab: -30, bD: 100, bE: 70, pD: 58, cD: -20, pE: 40, cE: -20, mk: 40 });
    case 'caido': return t > 28 ? P({ ...(E ? {} : LAP), qy: 0.42, tr: 30, pD: 80, cD: -100, pE: 40, cE: -110, mk: 40 }) : P({ ...(E ? {} : { lx: 0.5, ly: 0.3, lt: -40 }), qy: 0.2, inc: 78, tr: 8, cab: -10, bD: 60, aD: 10, bE: -30, pD: 24, cD: -30, pE: 8, cE: -20, mk: 40 });
    case 'paredePrep': { const k = suave(t / 16); return mix(P({ qy: 0.42, tr: 66, cab: -40, bD: 70, aD: 0, bE: -50, aE: 30, pD: 84, cD: -90, pE: -30, cE: -50, mk: 0 }), P({ qy: 0.66, tr: 0, bD: 150, aD: 0, bE: -30, pD: 30, pE: -30, mk: 60 }), k); }
    case 'rampaPrep': return P({ qy: 0.44, tr: 66, cab: -44, bD: 66, aD: 0, bE: -60, aE: 30, pD: 90, cD: -94, pE: -50, cE: -30, mk: 0 });
    case 'subir': return P({ qy: 0.56, tr: 50, cab: -36, bD: 72, aD: 0, bE: -50, aE: 40, ...passo(2.8, 56), mk: 0 });
    case 'descer': return P({ qy: 0.34, tr: -8, cab: 0, bD: -40, aD: 20, bE: -50, aE: 20, pD: 84, cD: -40, pE: 66, cE: -50, mk: 40 });
    case 'degrauPrep': return P({ qy: 0.56, tr: 40, cab: -24, bD: 60, aD: 0, bE: 40, aE: 50, pD: 70 * Math.sin(t / 14 * 3.14), cD: -70, pE: -20, cE: -30, mk: 0 });
    case 'abas': { const g = D.golpes.abas; return t < g.prep + g.exec ? P({ qy: 0.36, tr: 62, cab: -46, bD: 56, aD: 4, bE: 56, aE: 4, pD: 96, cD: -116, pE: 66, cE: -120, lx: 0.34, ly: 0.5, la: -62, lt: -90 }) : base; }
    case 'tela': { const g = D.golpes.tela; const mi = l.mira ? Math.atan2(l.mira.y - g.origem, Math.max(1, Math.abs(l.mira.x - l.x))) * 57 : 0; if (t < g.trava) return P({ qy: 0.68, tr: -4, bD: 172, aD: 8, bE: 172, aE: 8, pD: 24, pE: -24, lx: 0.02, ly: 1.12, la: 0, lt: 0 }); if (t < g.prep) return mix(P({ bD: 172, aD: 8, bE: 172, aE: 8, lx: 0.02, ly: 1.12, lt: 0 }), P({ qy: 0.6, tr: -12, bD: 80 + mi, aD: 14, bE: 80 + mi, aE: 14, pD: 40, cD: -30, pE: -34, lx: 0.5, ly: 0.44, la: mi, lt: 0 }), suave((t - g.trava) / 24)); return P({ qy: 0.58, tr: -16 + osc, bD: 80 + mi, aD: 4, bE: 80 + mi, aE: 4, pD: 44, cD: -34, pE: -40, lx: 0.58, ly: 0.44 + mi * 0.002, la: mi, lt: 0 }); }
  }
  return base;
}
const G = Math.PI / 180;
export function aplicar(b, alvo, k) {
  const a = b.atual, J = b.J; for (const i in alvo) a[i] = a[i] === undefined || i === 'giro' ? alvo[i] : a[i] + (alvo[i] - a[i]) * k;
  J.quadril.position.y = a.qy; b.corpo.rotation.z = 0; b.corpo.position.set(0, 0, 0);
  const inc = (a.inc + a.giro) * G; if (inc) { b.corpo.rotation.z = inc; const p = a.qy; b.corpo.position.set(Math.sin(inc) * p, p - Math.cos(inc) * p, 0); }
  // torção: o ombro do braço que avança vai junto, o quadril acompanha a perna, e a cabeça continua olhando para a frente
  const lim = (v, m) => Math.max(-m, Math.min(m, v)), hy = lim((a.pD - a.pE) * 0.1, 11), ty = lim((a.bD - a.bE) * 0.09, 16) + a.ty; for (const n of ['tronco', 'cabeca', 'bracoD', 'bracoE']) J[n].rotation.order = 'ZYX';
  J.quadril.rotation.y = hy * G; J.tronco.rotation.set(0, (ty - hy) * G, -a.tr * G); J.cabeca.rotation.set(0, (a.cy - ty * 0.85) * G, -a.cab * G);
  J.bracoD.rotation.set(-a.oD * G, 0, (a.bD + a.tr) * G); J.anteD.rotation.z = a.aD * G; J.bracoE.rotation.set(a.oE * G, 0, (a.bE + a.tr) * G); J.anteE.rotation.z = a.aE * G;
  J.pernaD.rotation.z = a.pD * G; J.canelaD.rotation.z = a.cD * G; J.pernaE.rotation.z = a.pE * G; J.canelaE.rotation.z = a.cE * G; J.peD.rotation.z = -(a.pD + a.cD) * G * 0.8; J.peE.rotation.z = -(a.pE + a.cE) * G * 0.8;
  if (J.marcador && J.marcador.parent === J.maoD) J.marcador.rotation.z = a.mk * G; if (J.laptop) { J.laptop.position.set(a.lx, a.ly, 0); J.laptop.rotation.z = (a.la + a.tr) * G; J.tampa.rotation.z = -a.lt * G; if (a.lt < -60) J.tampa.rotation.z = 88 * G; }
}
export function desenharTela(b, modo, giro, seg, max, trincas = 0) {
  const { cv, tx } = b.J.tela, c = cv.getContext('2d'), k = modo + '|' + Math.floor(giro * 8) + '|' + seg + '|' + max + '|' + trincas; if (b.kTela === k) return; b.kTela = k;
  c.fillStyle = modo === 'raio' ? '#c8fbff' : modo === 'aceso' ? '#5deef7' : '#03253d'; c.fillRect(0, 0, 256, 176); const rachar = () => { if (!trincas) return; c.setTransform(1, 0, 0, 1, 150, 80); c.strokeStyle = 'rgba(190,255,250,.95)'; for (let i = 0; i < 9 + trincas * 5; i++) { const a = i * 2.4, R = 60 + ((i * 53) % 90); c.lineWidth = 1 + (i % 3); c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * R * 0.5 + 5, Math.sin(a) * R * 0.5 - 4); c.lineTo(Math.cos(a + 0.12) * R, Math.sin(a + 0.12) * R); c.stroke(); } for (const R of [16, 34, 58]) { c.lineWidth = 1.2; c.beginPath(); for (let i = 0; i <= 9; i++) { const a = i * 0.7, q = R * (0.8 + ((i * 37) % 10) / 25); i ? c.lineTo(Math.cos(a) * q, Math.sin(a) * q) : c.moveTo(q, 0); } c.stroke(); } c.setTransform(1, 0, 0, 1, 0, 0); };
  if (modo === 'raio' || modo === 'aceso') { rachar(); tx.needsUpdate = true; return; }
  c.translate(128, 88); for (let i = 0; i < 8; i++) { c.save(); c.rotate(i * Math.PI / 4); const m = i >= max; const on = modo === 'carrega' ? 1 - ((Math.floor(giro * 8) - i + 16) % 8) / 9 : i < seg ? 1 : 0.13; c.fillStyle = m ? 'rgba(255,90,90,.35)' : `rgba(110,245,235,${on})`; c.beginPath(); c.roundRect(-7, -66, 14, 34, 7); c.fill(); c.restore(); } c.setTransform(1, 0, 0, 1, 0, 0); rachar(); tx.needsUpdate = true;
}
