// Rastros: a tinta que sai do marcador e o fogo que segue o corpo. A curva é suavizada, para não aparecer quina.
import * as T from 'three';
import { RUIDO, VIDRO } from './comum.js';
const N = 150;
const FRAG = {
  // tinta derretida: miolo branco-amarelo, borda laranja, fiapos que se soltam
  tinta: `float y=abs(u.y*2.-1.),n=fbm(vec2(u.x*5.-t*5.,u.y*3.)),m=ns(vec2(u.x*16.-t*14.,u.y*7.));float w=mix(1.,.30,pow(U,.8))*mix(.18,1.,smoothstep(0.,.16,U));float b=smoothstep(w,w*.35,y+(n-.5)*.35*(.4+u.x));float c=smoothstep(w*.62,.0,y+(m-.5)*.25);float f=pow(1.-U,.9);vec3 k=vec3(1.,.30,.01)*b*.85+vec3(1.,.55,.05)*c*1.0+vec3(1.,.95,.7)*smoothstep(w*.30,.0,y)*(.6+.6*m)*(1.-u.x)*1.1;k*=f*A*smoothstep(0.,.025,U);gl_FragColor=vec4(k,clamp(max(k.r,k.g)*1.15,0.,1.));`,
  // fogo do corpo: miolo claro junto dele, muitos fios finos em volta, amarelos perto e avermelhados no fim
  fogo: `float a=0.;for(int i=0;i<3;i++){float e=float(i);float q=u.y*(9.+e*8.)+e*3.7+.35*sin(u.x*5.+e*2.-t*2.);float l=floor(q),r=h1(l+e*31.);float s=smoothstep(.5,.06,abs(fract(q)-.5))*step(.30,r);float g=ns(vec2(u.x*(3.+3.*r)-t*(7.+6.*r),l*3.1+e));s*=smoothstep(.22,.75,g)*smoothstep(1.,.15,u.x/(.35+.65*r));a+=s*(1.-e*.22);}float y=abs(u.y*2.-1.);float bo=smoothstep(1.,.35,y);float base=fbm(vec2(u.x*3.-t*6.,u.y*5.))*bo*pow(1.-U,2.);vec3 k=mix(vec3(1.,.56,.10),vec3(1.,.27,.03),smoothstep(.0,.45,u.x));k=mix(k,vec3(.75,.12,.42),smoothstep(.5,1.,u.x));float nu=smoothstep(.62,.0,y+(base-.3)*.5)*pow(1.-U,2.6);k=mix(k,vec3(1.25,.98,.55),nu*.8);k*=(a*bo*1.6+base*1.15+nu*.55)*A*pow(1.-U,.55)*smoothstep(0.,.13,U);gl_FragColor=vec4(k,clamp(max(k.r,k.g)*1.35,0.,.97));`,
};
export class Fita {
  constructor(s, tipo, larg, dura) {
    const g = new T.BufferGeometry(), u = new Float32Array(N * 4), ix = []; for (let i = 0; i < N; i++) { u.set([i / (N - 1), 0, i / (N - 1), 1], i * 4); if (i < N - 1) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(N * 6), 3)); g.setAttribute('uv', new T.BufferAttribute(u, 2)); g.setAttribute('a', new T.BufferAttribute(new Float32Array(N * 2), 1)); g.setIndex(ix);
    this.m = new T.Mesh(g, new T.ShaderMaterial({ ...VIDRO, uniforms: { t: { value: 0 } }, vertexShader: 'attribute float a;varying float A;varying vec2 u;void main(){A=a;u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying float A;varying vec2 u;uniform float t;${RUIDO}void main(){float U=clamp(u.x,0.,1.);${FRAG[tipo]}}` })); this.m.frustumCulled = false; this.m.visible = false; this.m.renderOrder = 5; s.add(this.m); this.larg = larg; this.fogo = tipo === 'fogo'; this.dura = dura; this.h = []; this.solto = true;
  }
  apagar() { this.h = []; this.m.visible = false; this.solto = true; }
  // p: ponto atual, ou null para parar de emitir. f: força
  desenhar(p, f, tempo, taxa = 1) {
    const h = this.h; if (p) { if (this.solto) { h.length = 0; this.solto = false; } this.fora = 0; const u = h[0]; if (!u || tempo - u.t >= 1 / 62) h.unshift({ x: p.x, y: p.y, z: p.z, t: tempo, f }); else Object.assign(u, { x: p.x, y: p.y, z: p.z }); } else { this.solto = true; this.fora = (this.fora || 0) + 1; }
    while (h.length && tempo - h[h.length - 1].t > this.dura) h.pop(); if (h.length < 3) { this.m.visible = false; return; }
    const P = this.m.geometry.attributes.position, A = this.m.geometry.attributes.a, n = h.length - 1, cr = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t), at = (i) => h[Math.max(0, Math.min(n, i))], p0 = (s) => { const i = Math.floor(s), t = s - i, a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2); return [cr(a.x, b.x, c.x, d.x, t), cr(a.y, b.y, c.y, d.y, t), b.z + (c.z - b.z) * t, b.f + (c.f - b.f) * t, b.t + (c.t - b.t) * t]; }, pt = (s) => { const r = [0, 0, 0, 0, 0], e = Math.min(2.2, s, n - s); for (const [o, w] of [[-1, 0.12], [-0.5, 0.23], [0, 0.3], [0.5, 0.23], [1, 0.12]]) { const q = p0(s + o * e); for (let i = 0; i < 5; i++) r[i] += q[i] * w; } return r; };
    const C = []; for (let i = 0; i < N; i++) C.push(pt(i / (N - 1) * n)); const pa = Math.max(1, Math.round(0.9 * N / n)); let nx = 0, ny = 1; for (let i = 0; i < N; i++) { const c = C[i], a = C[Math.max(0, i - pa)], b = C[Math.min(N - 1, i + pa)]; let dx = a[0] - b[0], dy = a[1] - b[1]; const L = Math.hypot(dx, dy); if (L > 1e-4) { let vx = -dy / L, vy = dx / L; if (vx * nx + vy * ny < 0) { vx = -vx; vy = -vy; } nx += (vx - nx) * (i ? 0.3 : 1); ny += (vy - ny) * (i ? 0.3 : 1); const q = Math.hypot(nx, ny) || 1; nx /= q; ny /= q; } const z = i / (N - 1), w = this.larg / 2 * (this.fogo ? 0.55 + 0.6 * Math.min(1, z * 3.5) : 1), al = c[3] * Math.max(0, 1 - (tempo - c[4]) / this.dura) * (this.solto && this.fora && !this.fixo ? Math.max(0, 1 - this.fora / 11) * Math.min(1, i / (N * (0.1 + this.fora * 0.05))) : 1); P.setXYZ(i * 2, c[0] + nx * w, c[1] + ny * w, c[2]); P.setXYZ(i * 2 + 1, c[0] - nx * w, c[1] - ny * w, c[2]); A.setX(i * 2, al); A.setX(i * 2 + 1, al); }
    P.needsUpdate = A.needsUpdate = true; this.m.visible = true; this.m.material.uniforms.t.value = tempo;
  }
}
