// O raio do laptop: feixe com miolo branco, corpo ciano, fios que correm e luz no chão. O mesmo desenho serve para o disparo curto.
import * as T from 'three';
import { RUIDO, SOMA, VIDRO } from './comum.js';
export class Feixe {
  constructor(s) {
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    this.u = { a: { value: new T.Vector3() }, b: { value: new T.Vector3() }, W: { value: 1.5 }, t: { value: 0 }, k: { value: 1 }, R: { value: 0.26 }, com: { value: 0 }, cone: { value: 0 } };
    // o plano gira em volta do próprio eixo para ficar sempre de frente para a câmera
    this.m = new T.Mesh(g, new T.ShaderMaterial({ ...VIDRO, side: T.DoubleSide, uniforms: this.u, vertexShader: 'uniform vec3 a,b;uniform float W;varying vec2 p;varying float L;void main(){vec3 A=(viewMatrix*vec4(a,1.)).xyz,B=(viewMatrix*vec4(b,1.)).xyz;L=length(B-A);vec3 d=(B-A)/max(L,1e-4),n=normalize(cross(d,normalize(-(A+B))));float e=W*.8;vec3 q=mix(A-d*e*.5,B+d*e*.5,position.x)+n*position.y*W;p=vec2(position.x*(L+e)-e*.5,position.y*W);gl_Position=projectionMatrix*vec4(q,1.);}', fragmentShader: `varying vec2 p;varying float L;uniform float t,k,R,com,cone;${RUIDO}
void main(){float s=p.x,f=clamp(s/max(L,.01),0.,1.);float v=abs(p.y);
// contra a parede, a tela vira um cone de luz limpo que fecha no ponto onde bate, como no vídeo
if(cone>.5){float w=mix(.50,.05,pow(f,.9)),q=v/w,dentro=smoothstep(1.02,.97,q)*step(0.,s)*step(s,L);float ra=ns(vec2(p.y/w*9.+2.,s*.35-t*6.))*.6+ns(vec2(p.y/w*27.,s*.5-t*11.))*.4;float bo=smoothstep(.10,.0,abs(q-.97)),fc=pow(f,3.);
vec3 c=mix(vec3(.02,.62,.78),vec3(.10,.95,1.05),ra)*(.62+.5*f)+vec3(.35,1.05,1.1)*bo*.9+vec3(.9,1.2,1.2)*(fc*1.1+smoothstep(.72,.98,ra)*.35);float a=dentro*clamp(.50+.22*ra+bo*.4+fc*.5,0.,.95);gl_FragColor=vec4(c*a*k,a*min(k,1.));return;}
float n1=ns(vec2(s*1.1-t*30.,p.y*5.)),n2=ns(vec2(s*.55-t*46.,p.y*21.+9.)),n3=fbm(vec2(s*2.2-t*24.,p.y*3.));
float w=R*(.62+.80*n1+.22*(n2-.5))*mix(1.,mix(.10,1.,pow(f,.75)),com);w*=mix((1.+.30*exp(-s*2.2))*(.42+2.1*f*f+.35*f),1.,com);
float ponta=smoothstep(-.22,.06,s)*smoothstep(L+.22+.30*(n2-.5),L-.16,s);
float jan=clamp(1.-v/1.55,0.,1.);float miolo=smoothstep(w*.70,w*.34,v+(n2-.5)*w*.30),corpo=smoothstep(w*1.18,w*.98,v+(n1-.5)*w*.30),halo=exp(-v*v/(w*w*4.2))*.20;
float fio=(pow(n2,3.)*exp(-v/(w*.85))*2.2+smoothstep(.60,.92,n3)*exp(-v/(w*1.1))*.7)*jan*jan;
float o1=w*2.6*(ns(vec2(s*1.7-t*23.,3.))-.5)+w*1.3*(ns(vec2(s*6.5-t*37.,8.))-.5),o2=w*3.*(ns(vec2(s*1.3-t*19.,13.))-.5)+w*1.5*(ns(vec2(s*7.7-t*41.,18.))-.5);
float arco=smoothstep(.022,.0,abs(p.y-o1))*step(.35,ns(vec2(s*.9-t*9.,1.)))+smoothstep(.018,.0,abs(p.y-o2))*step(.45,ns(vec2(s*1.1-t*11.,5.)));
float ch=smoothstep(w*2.1,w*1.0,v)*smoothstep(.46,.70,ns(vec2(s*1.25-t*27.,p.y/w*2.3+7.))*.6+n2*.4)*(1.-corpo)*smoothstep(0.,.8,s);
float faixa=smoothstep(.52,.80,n2)*corpo*(1.-miolo);float dg=smoothstep(.2,1.,v/(w*1.15));vec3 b3=mix(vec3(.10,.86,.93),vec3(.0,.42,.92),dg);float fb=smoothstep(.45,.75,ns(vec2(s*.8-t*38.,p.y/w*5.+3.)));b3=mix(b3,vec3(.03,.55,.86),fb*.55*(1.-miolo));b3=mix(b3,vec3(.62,1.,1.),faixa*.8);vec3 c=mix(b3,vec3(.92,1.2,1.2),miolo)*corpo;float al=corpo;c+=(vec3(.0,.24,.75)*halo+vec3(.02,.60,.90)*fio*.8)*(1.-corpo)+vec3(.3,.95,1.)*arco*.12*(1.-miolo);al=max(al,clamp(arco*.4,0.,1.)*.4);c=mix(c,mix(vec3(.02,.42,.95),vec3(.35,.95,1.),smoothstep(w*1.6,w,v)),ch*.9);al=max(al,ch*.9);
gl_FragColor=vec4(c*k*ponta,al*min(k,1.)*ponta*.96);}` })); this.m.frustumCulled = false; this.m.visible = false; this.m.renderOrder = 7; s.add(this.m);
    // luz que o feixe deixa no piso
    this.c = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({ ...SOMA, uniforms: { t: this.u.t, k: { value: 1 }, L: { value: 1 } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 u;uniform float t,k,L;${RUIDO}void main(){float y=abs(u.y*2.-1.);float r=.7+.6*ns(vec2(u.x*L*.5-t*14.,u.y*16.));float px=min(u.x,1.-u.x)*L;float a=pow(clamp(1.-y,0.,1.),2.2)*r*smoothstep(0.,1.6,px);gl_FragColor=vec4(vec3(.01,.22,.36)*a*k,1.);}` })); this.c.rotation.x = -Math.PI / 2; this.c.visible = false; this.c.renderOrder = 1; s.add(this.c);
  }
  por(ax, ay, bx, by, z, raio, larg, k, tempo, cometa = 0, chao = 1, cone = 0) { const u = this.u; u.cone.value = cone; u.a.value.set(ax, ay, z); u.b.value.set(bx, by, z); u.R.value = raio; u.W.value = larg; u.k.value = k; u.t.value = tempo; u.com.value = cometa; this.m.visible = true; const L = Math.abs(bx - ax), c = this.c; c.visible = chao > 0; c.position.set((ax + bx) / 2, 0.018, z + 0.1); c.scale.set(L + 0.6, 4.6, 1); c.material.uniforms.k.value = k * chao; c.material.uniforms.L.value = L; }
  esconder() { this.m.visible = this.c.visible = false; }
}
// Estouros: estrela de impacto, anel de choque e clarão. Um conjunto fixo, reaproveitado
export class Estouros {
  constructor(s) {
    this.l = []; for (let i = 0; i < 12; i++) { const m = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ ...VIDRO, uniforms: { v: { value: 0 }, c: { value: new T.Color() }, tipo: { value: 0 }, sem: { value: 0 }, k: { value: 1 } }, vertexShader: 'varying vec2 u;varying float wy;void main(){u=uv*2.-1.;wy=(modelMatrix*vec4(position,1.)).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 u;varying float wy;uniform float v,tipo,sem,k;uniform vec3 c;${RUIDO}void main(){float r=length(u),a=atan(u.y,u.x);if(r>1.)discard;vec3 o=vec3(0.);
if(tipo<.5){float q=(a/6.2832+.5)*floor(mix(13.,29.,fract(sem*1.73))),i=floor(q),h=h1(i+sem*17.),g=(.35+.65*h)*mix(.55,1.,smoothstep(0.,.3,v));float w=max(.001,(1.-r/g)*.40*(.35+.65*h));float e=smoothstep(w,w*.25,abs(fract(q)-.5))*step(r,g);float n=exp(-r*r*(60.+90.*v));float f=clamp(1.-v,0.,1.);o=c*(e*.62+n*.7)*f+vec3(1.,.98,.92)*(smoothstep(w*.5,.0,abs(fract(q)-.5))*step(r,g*.8)*.55+exp(-r*r*200.)*1.3)*f*f;}
else if(tipo<1.5){float z=clamp(1.-v,0.,1.),R=mix(.10,.96,1.-pow(z,2.6)),w=.045*z+.006;float n=smoothstep(.30,.80,ns(vec2(a*2.6+sem*9.,v*2.)))*(.5+.7*ns(vec2(a*14.+sem*5.,v*4.)));float e=smoothstep(w,.0,abs(r-R))*n+smoothstep(R,R-.16*z,r)*step(r,R)*n*.10;o=c*e*z*.85;}
else if(tipo>2.5){float z=clamp(1.-v,0.,1.),R=mix(.50,1.,1.-pow(z,2.4)),bu=R*k*(.62+.55*v);float ab=a+(ns(u*2.6+sem)-.5)*.9*r,lr=log(max(r,.02));
vec2 q1=vec2(ab*3.2+sem*7.,lr*2.6-v*2.6),q2=vec2(ab*8.5+sem*3.,lr*4.2-v*4.4),q3=vec2(ab*21.,lr*8.5-v*7.);float n1=ns(q1),n2=ns(q2),n3=ns(q3),d=ns(u*7.+sem*5.);
// lascas: células esticadas para fora, com frestas que abrem enquanto o estouro cresce
float bi=bu*(.66+.5*n1),bo=R*(.80+.20*n2);vec3 m=vec3(0.);float A=0.;
for(int j=0;j<2;j++){float N=j==0?38.:74.;vec2 q=vec2((a/6.2832+.5)*N,lr*(j==0?2.7:5.2)-v*(j==0?2.6:4.6)+sem*3.),ic=floor(q),fr=q-ic;float f1=9.,f2=9.;vec2 id=vec2(0.),de=vec2(0.);
for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y)),ci=ic+g;ci.x=mod(ci.x,N);float h=h1(dot(ci,vec2(7.13,31.7))+sem),h3=h1(dot(ci,vec2(19.1,5.7))+sem*2.);vec2 e=g+vec2(.15+.7*h,.15+.7*h3)-fr;float dd=dot(e*vec2(1.,.62+.5*h),e*vec2(1.,.62+.5*h));if(dd<f1){f2=f1;f1=dd;id=ci;de=e;}else if(dd<f2)f2=dd;}
float h=h1(dot(id,vec2(3.7,11.9))+sem*5.),br=sqrt(f2)-sqrt(f1),fe=.05+.10*h+.55*v,la=smoothstep(fe,fe+.05,br)*step(.18+.62*v+(j==0?0.:.12),h1(dot(id,vec2(23.,3.1))+sem));
la*=smoothstep(bi,bi+.10*R,r)*smoothstep(bo,bo-.12*R,r);float lz=clamp(.5+de.x*.9-de.y*.7,0.,1.);
vec3 md=mix(vec3(.20,.050,.004),vec3(.98,.36,.030),lz*(.45+.55*h));md*=.80+.35*ns(q*vec2(6.,1.6));md+=vec3(1.5,.80,.14)*smoothstep(fe+.11,fe+.03,br)*(1.-v)*.55*step(.35,h);
m=mix(md,m,A);A=max(A,la);}
m+=vec3(1.3,.55,.07)*exp(-pow((r-bi)/(.12*R),2.))*.6*(1.-v)*A;
A*=smoothstep(1.,.62,v)*smoothstep(.06,.62,wy);gl_FragColor=vec4(m*A,A);return;}
else{float n=exp(-r*r*6.)*(1.-r);o=c*n*(1.-v)*(1.-v)*.42;}o*=k;gl_FragColor=vec4(o,clamp(max(o.r,max(o.g,o.b))*.75,0.,.92));}` })); m.visible = false; m.renderOrder = 8; m.frustumCulled = false; s.add(m); this.l.push({ m, t: 1, d: 1 }); } this.i = 0; this.q = new T.Quaternion().setFromEuler(new T.Euler(-Math.PI / 2, 0, 0));
  }
  // tipo: estrela, anel ou clarao. chao: deitado no piso
  novo(tipo, x, y, z, e, cor, d, o = {}) { const p = this.l[this.i++ % this.l.length], u = p.m.material.uniforms; p.t = 0; p.d = d; p.chao = !!o.chao; p.fr = !!o.frente; p.g = Math.random() * 6.3; u.tipo.value = { estrela: 0, anel: 1, clarao: 2, estilhaco: 3 }[tipo]; u.c.value.copy(cor); u.sem.value = Math.random() * 9; u.k.value = o.k ?? 1; p.m.position.set(x, y, z); p.m.scale.set(e, e * (o.ach || 1), 1); }
  passo() { for (const p of this.l) if (p.t < p.d) p.t++; }
  desenhar(k, cam) { for (const p of this.l) { p.m.material.depthTest = !p.fr; const v = Math.max(0, p.t - 1 + k) / p.d; p.m.visible = p.t < p.d; if (!p.m.visible) continue; p.m.material.uniforms.v.value = v; if (p.chao) p.m.quaternion.copy(this.q); else { p.m.quaternion.copy(cam.quaternion); p.m.rotateZ(p.g); } } }
  limpar() { for (const p of this.l) p.t = p.d; }
}
// estrela contínua da boca do raio e do ponto onde ele bate
export function brasao(s) { const m = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ ...SOMA, uniforms: { t: { value: 0 }, k: { value: 1 } }, vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 u;uniform float t,k;${RUIDO}void main(){float r=length(u),a=atan(u.y,u.x);if(r>1.)discard;float o=0.;for(int j=0;j<2;j++){float n=j==0?17.:29.,q=(a/6.2832+.5)*n,i=floor(q),h=h1(i*3.1+floor(t*24.)*7.+float(j)*40.),g=.25+.75*h*h;float w=max(.001,(1.-r/g)*.36);o+=smoothstep(w,w*.2,abs(fract(q)-.5))*step(r,g)*(j==0?1.:.6);}float n=exp(-r*r*34.),b=exp(-r*r*7.)*(1.-r);gl_FragColor=vec4((vec3(.05,.72,1.)*(o*.26+b*.62)+vec3(.95,1.2,1.2)*(n*1.25+o*exp(-r*6.)*.45))*k,1.);}` })); m.visible = false; m.renderOrder = 8; m.frustumCulled = false; s.add(m); return m; }
