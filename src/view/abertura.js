// Cena de abertura da primeira luta, refeita a partir dos primeiros 3 segundos do vídeo de referência:
// alto da treliça, mergulho por trás dela, laptop abrindo em riscos ciano, arrancada do Elemarzinho vista por trás.
import * as T from 'three';
import { P } from './boneco.js'; import { brilho } from './texturas.js'; import { RUIDO, VIDRO } from './fx/comum.js';
export const DURA = 3.72, TEMPOS = { mergulho: 0.8, lado: 1.4, abre: 1.75, corte: 2.5, arranca: 2.85, risca: 3.2 };
const sv = (k) => { k = k < 0 ? 0 : k > 1 ? 1 : k; return k * k * (3 - 2 * k); }, V = (x, y, z) => new T.Vector3(x, y, z), faixa = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const mix = (a, b, k) => { const r = {}; for (const i in a) r[i] = a[i] + (b[i] - a[i]) * k; return r; };
const XE = 6.05, XF = 9.95; // no círculo, perto um do outro; no corte, cada um já está no lugar da luta
// sons da cena, por instante
export const SONS = [[0.62, 'voo'], [0.95, 'giro'], [TEMPOS.abre + 0.1, 'abre'], [TEMPOS.arranca, 'arranca']];
const RISCA = { bD: 48, aD: 6, mk: -40 }; // braço esticado para a frente e para baixo, com a ponta no chão
export class Abertura {
  constructor(cena) {
    const g = this.g = new T.Group(); g.visible = false; cena.add(g); const ferro = new T.MeshStandardMaterial({ color: 0x0b0c1c, roughness: 0.55, metalness: 0.6 }), L = 0.36, torre = new T.Group(); torre.position.set(12.3, 0, 7.6); torre.rotation.y = 0.5; g.add(torre);
    const tubo = (a, b, r = 0.05) => { const d = b.clone().sub(a), o = new T.Mesh(new T.CylinderGeometry(r, r, d.length(), 8), ferro); o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); o.position.copy(a).add(b).multiplyScalar(0.5); torre.add(o); };
    const C = [[-1, -1], [1, -1], [1, 1], [-1, 1]]; for (const [x, z] of C) tubo(V(x * L, 0, z * L), V(x * L, 10.6, z * L), 0.06);
    for (let y = 0.2, k = 0; y < 10; y += 0.9, k++) for (let i = 0; i < 4; i++) { const a = C[i], b = C[(i + 1) % 4], q = k % 2 ? [a, b] : [b, a]; tubo(V(q[0][0] * L, y, q[0][1] * L), V(q[1][0] * L, y + 0.9, q[1][1] * L), 0.032); tubo(V(a[0] * L, y, a[1] * L), V(b[0] * L, y, b[1] * L), 0.032); }
    // dois refletores presos à torre, com feixe quente
    const feixe = this.feixe = new T.ShaderMaterial({ uniforms: { k: { value: 1 } }, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, vertexShader: 'varying vec2 u;varying vec3 n,v;void main(){u=uv;vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}', fragmentShader: 'uniform float k;varying vec2 u;varying vec3 n,v;void main(){float f=pow(max(1e-4,abs(dot(normalize(n),normalize(v)))),1.6)*pow(clamp(u.y,1e-4,1.),1.5);gl_FragColor=vec4(vec3(1.,.72,.38)*f*.6*k,1.);}' });
    const lente = new T.MeshBasicMaterial({ color: new T.Color(0xffd08a).multiplyScalar(2.6), side: T.DoubleSide });
    for (const [y, x] of [[8.9, 7.0], [7.3, 8.9]]) { const o = new T.Group(), p = V(11.75, y, 7.15), al = V(x, 0, 0), d = al.clone().sub(p), h = d.length(); o.position.copy(p); o.quaternion.setFromUnitVectors(V(0, -1, 0), d.normalize()); g.add(o); const c = new T.Mesh(new T.CylinderGeometry(0.24, 0.3, 0.62, 22), ferro), b = new T.Mesh(new T.CylinderGeometry(0.36, 0.36, 0.08, 22), ferro), l = new T.Mesh(new T.CircleGeometry(0.27, 22), lente); b.position.y = -0.3; l.position.y = -0.36; l.rotation.x = Math.PI / 2; const f = new T.Mesh(new T.CylinderGeometry(0.26, 2.5, h - 0.4, 36, 1, true), feixe); f.position.y = -h / 2 - 0.2; o.add(c, b, l, f); }
    // poça de luz quente no círculo
    this.poca = new T.Mesh(new T.PlaneGeometry(11, 8.4), new T.MeshBasicMaterial({ map: brilho(), color: new T.Color(0xffa850), transparent: true, opacity: 0.6, depthWrite: false, blending: T.AdditiveBlending })); this.poca.rotation.x = -Math.PI / 2; this.poca.position.set(8, 0.02, -0.2); g.add(this.poca);
    // luminária pendente, do outro lado do quadro
    const lu = this.lum = new T.Group(); lu.position.set(14.2, 9.6, 1.6); const cu = new T.Mesh(new T.CylinderGeometry(0.1, 0.62, 0.72, 28, 1, true), new T.MeshStandardMaterial({ color: 0x0a0b18, side: T.DoubleSide, roughness: 0.4 })), bu = new T.Mesh(new T.SphereGeometry(0.24, 16, 12), lente), fi = new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 4, 6), ferro); bu.position.y = -0.24; fi.position.y = 2.3; lu.add(cu, bu, fi); g.add(lu);
    // tinta derretida que o marcador deixa no chão: sai da ponta e passa por baixo da câmera
    this.tinta = new T.Mesh(new T.PlaneGeometry(1, 1, 24, 1), new T.ShaderMaterial({ ...VIDRO, uniforms: { t: { value: 0 }, k: { value: 0 } }, vertexShader: 'varying vec2 u;void main(){u=vec2(1.-uv.x,uv.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 u;uniform float t,k;${RUIDO}void main(){float y=abs(u.y*2.-1.),h=smoothstep(0.,.10,u.x),n=fbm(vec2(u.x*9.+t*9.,u.y*4.)),f=ns(vec2(u.x*5.+t*13.,u.y*26.));y/=mix(.25,1.,h);float b=smoothstep(1.,.45,y+(n-.5)*.7),c=smoothstep(.8,.15,y+(f-.5)*.5),q=smoothstep(.5,.0,y+(n-.5)*.4);vec3 z=vec3(1.,.34,.02)*b*.8+vec3(1.,.62,.04)*c*.8+vec3(.9,.8,.42)*q*(.35+.65*f)*mix(1.5,.75,h);float a=1.35*k*smoothstep(1.,.8,u.x);gl_FragColor=vec4(z*a,clamp(max(z.r,z.g)*a,0.,1.));}` })); this.tinta.rotation.x = -Math.PI / 2; this.tinta.frustumCulled = false; this.tinta.renderOrder = 6; this.tinta.visible = false; g.add(this.tinta);
    // riscos ciano em volta do Fernandinho
    const mr = this.mr = new T.ShaderMaterial({ uniforms: { k: { value: 0 } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, // pincelada: engrossa no meio e some nas pontas
      vertexShader: 'varying float u;void main(){u=uv.x;float g=pow(max(1e-4,sin(3.14159*u)),.7);vec3 c=position;c+=normal*.02*g-normal*.015;gl_Position=projectionMatrix*modelViewMatrix*vec4(c,1.);}',
      fragmentShader: 'uniform float k;varying float u;void main(){float f=smoothstep(0.,.45,u)*smoothstep(1.,.86,u);gl_FragColor=vec4(mix(vec3(.05,.75,1.),vec3(.45,1.7,1.65),f)*f*k*1.5,1.);}' }); this.riscos = [];
    for (const [r, y, a, v] of [[0.74, 0.78, 3.4, 9], [0.9, 0.98, 2.3, -7.5], [0.66, 1.2, 2.8, 11], [0.98, 0.5, 1.7, 8]]) { const o = new T.Mesh(new T.TorusGeometry(r, 0.017, 6, 60, a), mr); o.userData = { y, v }; g.add(o); this.riscos.push(o); }
  }
  // o que está acontecendo no instante t: posições, poses, câmera, linhas de velocidade
  em(t, as) {
    const M = TEMPOS, corte = t >= M.corte, R = { vel: 0, luz: 0, cam: V(0, 0, 0), alvo: V(0, 0, 0), fov: 30, tela: t >= M.abre + 0.12 ? 'aceso' : 'n', giroF: 0, sua: corte ? 0.6 : 0.3 };
    R.e = { x: corte ? 4 : XE, y: 0 }; R.f = { x: corte ? 12 : XF, y: 0 };
    let corre; const calmoE = P({ qy: 0.72, tr: 2, bD: 6, aD: 14, bE: -4, aE: 12, pD: 7, cD: -6, pE: -8, cE: -6, mk: 80, cab: -2 }), baixo = P({ qy: 0.50, tr: 58, cab: -46, bD: -40, aD: 72, oD: 10, bE: 64, aE: 70, pD: 84, cD: -92, pE: -58, cE: -16, mk: 40, inc: -10 });
    corre = P({ qy: 0.56, tr: 62, cab: -46, bD: 64, aD: 58, bE: -64, aE: 60, pD: 84, cD: -70, pE: -52, cE: -92, mk: 120 });
    const braco = P({ qy: 0.72, tr: 0, bD: 24, aD: 80, bE: 0, aE: 30, pD: 8, pE: -10, lx: 0.1, ly: 0.2, la: 0, lt: -90, cab: 4, ab: 1, es: 0.22 }), aberto = P({ qy: 0.71, tr: 4, bD: 46, aD: 58, bE: 46, aE: 58, pD: 9, pE: -11, lx: 0.38, ly: 0.24, la: 2, lt: 8, cab: 6 });
    R.pf = t < M.abre - 0.04 ? braco : aberto; R.pe = calmoE; R.caraE = 'riso'; R.caraF = t > M.abre ? 'riso' : 'briga';
    if (t > 0.75 && t < 1.42) R.giroF = Math.PI * 2 * sv(faixa(t, 0.75, 1.42)); // gira enquanto a câmera desce e para de frente, abraçado ao notebook
    R.giroF += 0.42 * (1 - sv(faixa(t, M.abre - 0.1, M.abre + 0.12)));
    R.risco = sv(faixa(t, 0.7, 1.05)) * (1 - sv(faixa(t, M.abre + 0.1, M.abre + 0.55))); R.luz = sv(faixa(t, M.abre, M.abre + 0.25));
    if (!corte) { // do alto, desce em curva até a vista lateral
      const k = sv(faixa(t, M.mergulho - 0.25, M.lado)), lento = t * 0.35, d = 6.25 * Math.max(1, 1.62 / as), a = V(15.6 - lento, 13.2 - lento * 0.8, 8.4), m = V(16.4, 5.2, 11.6), b = V(8 - 0.12 * faixa(t, M.lado, M.corte), 1.22, d + 0.2 - 0.35 * faixa(t, M.lado, M.corte)), u = 1 - k;
      R.cam.set(0, 0, 0).addScaledVector(a, u * u).addScaledVector(m, 2 * u * k).addScaledVector(b, k * k); R.alvo.set(8.1 - 0.1 * k, 0.2 + 1.08 * k, 0.6 * u); R.fov = 33 - 3 * k; R.quente = 1 - sv(faixa(t, M.mergulho, M.lado - 0.1));
    } else { // atrás do Elemarzinho, câmera baixa: ele se agacha e arranca
      const q = t - M.corte, ar = Math.max(0, (t - M.arranca) / 0.65), an = 2.6 * (ar < 1 ? ar * ar : 2 * ar - 1), ri = sv(faixa(t, M.risca - 0.14, M.risca)); R.e.x = 4 + an; R.pe = q < 0.12 ? calmoE : t < M.arranca ? baixo : mix(corre = { ...corre, inc: -24 }, { ...corre, pD: -52, cD: -92, pE: 84, cE: -70, bE: -30, bD: -40 }, 0.5 + 0.5 * Math.sin((t - M.arranca) * 17)); if (ri > 0) R.pe = { ...R.pe, tr: 62 + 6 * ri, bD: R.pe.bD + (RISCA.bD - R.pe.bD) * ri, aD: R.pe.aD + (RISCA.aD - R.pe.aD) * ri, mk: R.pe.mk + (RISCA.mk - R.pe.mk) * ri }; R.tinta = sv(faixa(t, M.risca - 0.03, M.risca + 0.08)); R.alcance = 5.5 * faixa(t, M.risca - 0.03, M.risca + 0.14); R.vel = sv(faixa(t, M.arranca - 0.04, M.arranca + 0.15)); R.pf = aberto; R.luz = 1;
      R.cam.set(4 - 1.36 + an * 0.98, 0.46 + 0.05 * Math.min(1, ar) + 0.16 * ri, 1.36 - 0.08 * Math.min(1, ar) + 0.1 * ri); R.alvo.set(9.4 + an * 0.5, 1.75 - 0.3 * Math.min(1, ar) - 0.35 * ri, -2.5); R.fov = 54 + 8 * Math.min(1, ar); R.lado = 1; R.caraE = q < 0.12 ? 'briga' : t < M.arranca ? 'forca' : 'grito'; R.tr = R.vel * 0.03;
    }
    return R;
  }
  mostrar(R, t, tempo, ponta) { this.g.visible = true; this.g.children.forEach((o) => { if (!this.riscos.includes(o)) o.visible = !R.lado; }); const ti = this.tinta; ti.visible = R.tinta > 0.01 && !!ponta; if (ti.visible) { const c = Math.max(0.1, R.alcance); ti.scale.set(c, 0.5, 1); ti.position.set(ponta.x - c / 2 + 0.05, 0.025, ponta.z); ti.material.uniforms.t.value = tempo; ti.material.uniforms.k.value = R.tinta; } this.lum.rotation.z = Math.sin(tempo * 1.3) * 0.03; this.mr.uniforms.k.value = R.risco || 0; const q = R.quente || 0; this.feixe.uniforms.k.value = q; this.poca.material.opacity = 0.6 * q; for (const o of this.riscos) { o.visible = R.risco > 0.01; o.position.set(R.f.x, o.userData.y, 0); o.rotation.set(Math.PI / 2 + 0.16 * Math.sin(o.userData.v), 0.12, t * o.userData.v); } }
  esconder() { this.g.visible = false; }
}
