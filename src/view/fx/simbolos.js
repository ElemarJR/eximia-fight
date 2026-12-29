// Símbolos que saltam dos golpes: pedaços de código do Elemarzinho; post-its, gráficos e joinhas do Fernandinho.
import * as T from 'three';
const N = 110, rnd = Math.random, K = 128;
const E = ['{ }', '=>', ';', '</>', '01', '#', '!=', '&&', '*p', '[ ]', '++', 'fn'];
function atlas() {
  const c = document.createElement('canvas'); c.width = 8 * K; c.height = 4 * K; const g = c.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineCap = g.lineJoin = 'round';
  E.forEach((s, i) => { g.save(); g.translate((i % 8 + 0.5) * K, (Math.floor(i / 8) + 0.5) * K); g.font = `800 ${s.length > 2 ? 58 : 76}px "JBM","JetBrains Mono",monospace`; g.lineWidth = 14; g.strokeStyle = '#5a1c00'; g.strokeText(s, 0, 4); g.fillStyle = i % 3 ? '#ffc44d' : '#fff1c9'; g.fillText(s, 0, 4); g.restore(); });
  const F = [
    (g) => { g.fillStyle = '#ffd95e'; g.fillRect(-44, -44, 88, 88); g.fillStyle = '#e0a92c'; g.beginPath(); g.moveTo(44, 18); g.lineTo(18, 44); g.lineTo(44, 44); g.fill(); g.fillStyle = '#6b4a00'; g.fillRect(-32, -24, 58, 8); g.fillRect(-32, -4, 42, 8); },
    (g) => { g.fillStyle = '#7ff4f2'; g.fillRect(-44, -44, 88, 88); g.fillStyle = '#06605f'; g.fillRect(-32, -24, 50, 8); g.fillRect(-32, -4, 58, 8); g.fillRect(-32, 16, 34, 8); },
    (g) => { g.fillStyle = '#eaf6ff'; g.beginPath(); g.roundRect(-50, -44, 100, 88, 12); g.fill(); [[-34, 26, '#1f6dff'], [-10, 44, '#1fc9d0'], [14, 64, '#ff9f1c']].forEach(([x, h, k]) => { g.fillStyle = k; g.fillRect(x, 34 - h, 19, h); }); },
    (g) => { g.fillStyle = '#eaf6ff'; g.beginPath(); g.roundRect(-50, -44, 100, 88, 12); g.fill(); g.strokeStyle = '#1f6dff'; g.lineWidth = 10; g.beginPath(); g.moveTo(-34, 22); g.lineTo(-10, 0); g.lineTo(8, 12); g.lineTo(34, -22); g.stroke(); g.beginPath(); g.moveTo(14, -24); g.lineTo(35, -23); g.lineTo(35, -2); g.stroke(); },
    // joinha
    (g) => { g.fillStyle = '#ffc9a3'; g.strokeStyle = '#6b2f12'; g.lineWidth = 7; g.beginPath(); g.roundRect(-20, -8, 58, 50, 16); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-18, 6); g.quadraticCurveTo(-6, -14, -4, -40); g.quadraticCurveTo(16, -50, 18, -28); g.lineTo(14, -6); g.fill(); g.stroke(); g.fillStyle = '#1f3bd6'; g.fillRect(-46, -8, 24, 52); for (const y of [8, 22]) { g.beginPath(); g.moveTo(14, y); g.lineTo(34, y); g.stroke(); } },
    // turma
    (g) => { for (const [x, k] of [[-28, '#7ff4f2'], [28, '#ffd95e'], [0, '#ffffff']]) { g.fillStyle = k; g.beginPath(); g.arc(x, -14 - (x ? 0 : 8), 17, 0, 7); g.fill(); g.beginPath(); g.roundRect(x - 21, 8 - (x ? 0 : 8), 42, 34 + (x ? 0 : 8), 14); g.fill(); } },
    (g) => { g.fillStyle = '#ffffff'; g.beginPath(); g.arc(0, 0, 44, 0, 7); g.fill(); g.strokeStyle = '#1f3bd6'; g.lineWidth = 9; g.beginPath(); g.arc(0, 0, 40, 0, 7); g.stroke(); g.beginPath(); g.moveTo(0, -24); g.lineTo(0, 2); g.lineTo(18, 12); g.stroke(); },
    (g) => { g.fillStyle = '#22c7b8'; g.beginPath(); g.arc(0, 0, 44, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 13; g.beginPath(); g.moveTo(-20, 2); g.lineTo(-5, 18); g.lineTo(22, -16); g.stroke(); },
  ]; F.forEach((f, i) => { g.save(); g.translate((i + 0.5) * K, 2.5 * K); f(g); g.restore(); });
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}
export class Simbolos {
  constructor(s) {
    this.i = []; const g = this.g = new T.BufferGeometry(); for (const [n, k] of [['position', 3], ['d', 4]]) { const a = new T.BufferAttribute(new Float32Array(N * k), k); a.setUsage(T.DynamicDrawUsage); g.setAttribute(n, a); } g.setDrawRange(0, 0);
    this.u = { tx: { value: atlas() }, px: { value: 800 } }; const m = this.m = new T.Points(g, new T.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, vertexShader: 'attribute vec4 d;uniform float px;varying vec4 e;void main(){e=d;vec4 v=modelViewMatrix*vec4(position,1.);gl_PointSize=clamp(px*d.x*projectionMatrix[1][1]*.5/-v.z,1.,400.);gl_Position=projectionMatrix*v;}', fragmentShader: 'uniform sampler2D tx;varying vec4 e;void main(){vec2 p=gl_PointCoord-.5;float s=sin(e.y),c=cos(e.y);p=mat2(c,-s,s,c)*p*1.42;if(max(abs(p.x),abs(p.y))>.5)discard;p.y=-p.y;vec2 q=(vec2(mod(e.w,8.),3.-floor(e.w/8.))+p+.5)/vec2(8.,4.);vec4 k=texture2D(tx,q);gl_FragColor=vec4(k.rgb*1.12,k.a*e.z);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' })); m.frustumCulled = false; m.renderOrder = 7; m.visible = false; m.userData.semContorno = true; s.add(m);
  }
  // quem: 'e' solta código, 'f' solta post-its e gráficos
  solta(quem, x, y, z, n, vel, dir = 0, o = {}) { for (let i = 0; i < n; i++) { if (this.i.length >= N) this.i.shift(); const a = rnd() * 6.283, v = vel * (0.45 + rnd() * 0.8); this.i.push({ x: x + (rnd() - 0.5) * 0.25, y: y + (rnd() - 0.5) * 0.25, z: z + rnd() * 0.2, vx: Math.cos(a) * v + dir * vel * 0.6, vy: Math.abs(Math.sin(a)) * v * 0.9 + 0.028, vz: (rnd() - 0.3) * v * 0.5, r: (rnd() - 0.5) * 0.9, w: (rnd() - 0.5) * (quem === 'e' ? 0.05 : 0.14), s: (o.tam || 0.3) * (0.75 + rnd() * 0.6), t: 0, d: 34 + rnd() * 26, c: quem === 'e' ? (rnd() * 12) | 0 : 16 + ((rnd() * 8) | 0), g: quem === 'e' ? 0.0026 : 0.0038 }); } }
  limpar() { this.i = []; }
  passo() { for (const p of this.i) { p.t++; p.x += p.vx; p.y += p.vy; p.z += p.vz; p.vy -= p.g; p.vx *= 0.955; p.vz *= 0.95; p.r += p.w; if (p.y < 0.14 && p.vy < 0) { p.y = 0.14; p.vy *= -0.4; p.w *= 0.5; } } this.i = this.i.filter((p) => p.t < p.d); }
  desenhar(k, alt) { this.u.px.value = alt; const P = this.g.attributes.position, D = this.g.attributes.d, q = k - 1; let n = 0; for (const p of this.i) { const v = p.t / p.d; P.setXYZ(n, p.x + p.vx * q, p.y + p.vy * q, p.z); D.setXYZW(n, p.s * Math.min(1, 0.35 + p.t * 0.16), p.r, Math.min(1, (1 - v) * 3.2), p.c); n++; } P.needsUpdate = D.needsUpdate = true; this.g.setDrawRange(0, n); this.m.visible = n > 0; }
}
