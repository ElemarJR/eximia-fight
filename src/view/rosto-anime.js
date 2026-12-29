// Rosto desenhado dos quadros de anime: olhos grandes, sobrancelha e boca de quadrinho, presos à cabeça do modelo.
import * as T from 'three';
const W = 256, tela = (w, h, des) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.lineCap = g.lineJoin = 'round'; des(g, w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
const TINTA = '#0a0710';
// olho: desenhado para o olho da direita de quem olha; o outro é espelhado. O canto de dentro fica à esquerda
const olho = (tipo, iris) => tela(W, W, (g) => {
  if (tipo === 'dor') { g.lineWidth = 17; g.strokeStyle = TINTA; g.beginPath(); g.moveTo(60, 120); g.lineTo(170, 158); g.lineTo(60, 196); g.stroke(); g.lineWidth = 24; g.beginPath(); g.moveTo(44, 84); g.quadraticCurveTo(120, 40, 214, 78); g.stroke(); return; }
  const P = tipo === 'pavor', cx = 126, cy = P ? 140 : 150, rx = P ? 84 : 80, ry = P ? 96 : 66;
  const forma = () => { g.beginPath(); if (P) g.ellipse(cx, cy, rx, ry, 0, 0, 7); else { g.moveTo(cx - rx, cy - 8); g.quadraticCurveTo(cx - 10, cy - 30, cx + rx - 6, cy - 58); g.bezierCurveTo(cx + rx + 26, cy - 8, cx + rx - 16, cy + ry, cx + 6, cy + ry); g.bezierCurveTo(cx - 58, cy + ry, cx - rx - 4, cy + 34, cx - rx, cy - 8); } };
  forma(); g.fillStyle = '#fff'; g.fill(); g.save(); g.clip(); g.fillStyle = 'rgba(120,140,190,.35)'; g.fillRect(0, 0, W, cy - ry * (P ? 0.62 : 0.02)); const ir = P ? 22 : 34, ix = cx - (P ? 6 : 22), iy = cy + (P ? 4 : 6); g.fillStyle = iris; g.beginPath(); g.arc(ix, iy, ir, 0, 7); g.fill(); g.lineWidth = 7; g.strokeStyle = TINTA; g.stroke(); g.fillStyle = TINTA; g.beginPath(); g.arc(ix, iy, ir * 0.46, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(ix + ir * 0.35, iy - ir * 0.4, ir * 0.26, 0, 7); g.fill(); g.restore();
  forma(); g.lineWidth = 11; g.strokeStyle = TINTA; g.stroke(); if (!P) { g.lineWidth = 20; g.beginPath(); g.moveTo(cx - rx - 4, cy - 8); g.quadraticCurveTo(cx - 10, cy - 32, cx + rx, cy - 60); g.stroke(); }
  // sobrancelha: cai para dentro na raiva, sobe no susto
  g.fillStyle = TINTA; g.beginPath(); if (P) { g.moveTo(38, 34); g.quadraticCurveTo(120, -10, 222, 40); g.quadraticCurveTo(120, 22, 40, 52); } else { g.moveTo(22, 104); g.quadraticCurveTo(96, 74, 236, 26); g.lineTo(226, 62); g.quadraticCurveTo(110, 104, 30, 132); } g.closePath(); g.fill();
});
const boca = (tipo) => tela(320, W, (g) => {
  const f = () => { g.beginPath(); if (tipo === 'cerrada') { g.moveTo(26, 118); g.bezierCurveTo(70, 62, 230, 56, 292, 96); g.bezierCurveTo(312, 130, 296, 176, 268, 186); g.bezierCurveTo(190, 206, 100, 206, 52, 188); g.bezierCurveTo(24, 176, 14, 146, 26, 118); } else if (tipo === 'gargalhada') { g.moveTo(18, 76); g.bezierCurveTo(100, 102, 220, 102, 302, 64); g.bezierCurveTo(302, 170, 230, 240, 156, 240); g.bezierCurveTo(78, 240, 22, 170, 18, 76); } else { g.moveTo(160, 18); g.bezierCurveTo(238, 18, 268, 90, 272, 150); g.bezierCurveTo(276, 222, 222, 244, 160, 244); g.bezierCurveTo(98, 244, 46, 222, 48, 150); g.bezierCurveTo(52, 90, 84, 18, 160, 18); } g.closePath(); };
  f(); g.fillStyle = tipo === 'cerrada' ? '#fff' : '#5c0d18'; g.fill(); g.save(); g.clip();
  if (tipo === 'cerrada') { g.fillStyle = 'rgba(150,165,205,.45)'; g.fillRect(0, 168, 320, 60); g.strokeStyle = TINTA; g.lineWidth = 6; g.beginPath(); g.moveTo(16, 134); g.quadraticCurveTo(160, 124, 306, 130); g.stroke(); g.lineWidth = 4.5; for (let i = 0; i < 8; i++) { const x = 44 + i * 34; g.beginPath(); g.moveTo(x, 50); g.lineTo(x - 2, 212); g.stroke(); } }
  else { g.fillStyle = '#e0545c'; g.beginPath(); g.ellipse(160, 226, 84, 48, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; if (tipo === 'gargalhada') { g.beginPath(); g.moveTo(14, 66); g.bezierCurveTo(100, 102, 220, 102, 306, 56); g.lineTo(292, 116); g.bezierCurveTo(220, 142, 100, 142, 30, 122); g.fill(); g.strokeStyle = 'rgba(10,7,16,.55)'; g.lineWidth = 3.5; for (let i = 1; i < 8; i++) { g.beginPath(); g.moveTo(26 + i * 34, 60); g.lineTo(30 + i * 33, 140); g.stroke(); } } else { g.fillRect(70, 14, 180, 40); g.fillRect(90, 222, 140, 30); } }
  g.restore(); f(); g.lineWidth = 12; g.strokeStyle = TINTA; g.stroke();
});
const CENA = { faisca: { e: ['raiva', 'cerrada'], f: ['raiva', 'cerrada'] }, trinca: { e: ['raiva', 'gargalhada'], f: ['pavor', 'grito'] }, empurrao: { e: ['dor', 'cerrada'], f: ['raiva', 'gargalhada'] }, tela: { e: ['pavor', 'grito'], f: ['raiva', 'gargalhada'] } };
export class RostoAnime {
  constructor(quem, pers) {
    this.quem = quem; this.pers = pers; this.g = new T.Group(); this.g.visible = false; const o = pers.ossos.cabeca; this.osso = o; const m = {}, c = new T.Vector3();
    // centro de cada peça do rosto, medido na pose de repouso e guardado em relação ao osso da cabeça
    pers.grupo.traverse((q) => { if (!q.isMesh || !/^(olho_|dentes)/.test(q.name)) return; q.geometry.computeBoundingBox(); q.geometry.boundingBox.getCenter(c); const v = c.clone(); if (q.isSkinnedMesh) { v.applyMatrix4(q.bindMatrix); const i = q.skeleton.bones.indexOf(o); if (i >= 0) v.applyMatrix4(q.skeleton.boneInverses[i]); m[q.name] = v; } else { o.updateWorldMatrix(true, false); m[q.name] = q.localToWorld(v).applyMatrix4(new T.Matrix4().copy(o.matrixWorld).invert()); } });
    this.ref = m; const iris = quem === 'e' ? '#7a4a24' : '#3f8fd0'; this.tx = { raiva: olho('raiva', iris), pavor: olho('pavor', iris), dor: olho('dor', iris), cerrada: boca('cerrada'), gargalhada: boca('gargalhada'), grito: boca('grito') };
    const pl = (w, h, esp) => { const q = new T.PlaneGeometry(w, h); if (esp) { const u = q.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, 1 - u.getX(i)); } const x = new T.Mesh(q, new T.MeshBasicMaterial({ transparent: true, toneMapped: false, depthWrite: false, side: T.DoubleSide })); x.userData.semContorno = true; x.renderOrder = 3; this.g.add(x); return x; }, t = quem === 'e' ? 0.205 : 0.215;
    this.o1 = pl(t, t); this.o2 = pl(t, t, true); this.b = pl(quem === 'e' ? 0.27 : 0.29, quem === 'e' ? 0.215 : 0.23); this.q = new T.Quaternion(); this.R = new T.Quaternion().setFromEuler(new T.Euler(0, Math.PI / 2, 0)); this.F = new T.Vector3(); this.U = new T.Vector3();
  }
  mostrar(Q, cabeca) {
    this.g.visible = !!Q; if (!Q) return; const [ol, bo] = CENA[Q.qual][this.quem], M = this.ref, D = M.olho_D, E = M.olho_E, B = M.dentes || M.dentes_sup; if (!D || !E || !B) { this.g.visible = false; return; }
    for (const [x, k] of [[this.o1, ol], [this.o2, ol], [this.b, bo]]) if (x.material.map !== this.tx[k]) { x.material.map = this.tx[k]; x.material.needsUpdate = true; }
    cabeca.getWorldQuaternion(this.q); this.F.set(1, 0, 0).applyQuaternion(this.q); this.U.set(0, 1, 0).applyQuaternion(this.q); const po = (x, v, f, u) => { x.position.copy(v).applyMatrix4(this.osso.matrixWorld).addScaledVector(this.F, f).addScaledVector(this.U, u); x.quaternion.copy(this.q).multiply(this.R); };
    const e = this.quem === 'e', fo = e ? (ol === 'dor' ? 0.056 : 0.036) : 0.072; po(this.o1, E, fo, 0.012); po(this.o2, D, fo, 0.012); po(this.b, B, e ? 0.07 : 0.172, e ? -0.012 : 0.066);
  }
}
