// Janelas do Fernandinho: placas de vidro aceso, com barra de título. Sem texto dentro, para o que está atrás continuar visível.
import * as T from 'three';
import { RUIDO, VIDRO, SOMA } from './comum.js';
export function placa(l, a) {
  const m = new T.Mesh(new T.PlaneGeometry(l + 0.5, a + 0.5), new T.ShaderMaterial({ ...VIDRO, uniforms: { S: { value: new T.Vector2(l, a) }, t: { value: 0 }, k: { value: 1 }, ch: { value: 1 }, sem: { value: 0 }, br: { value: 0 }, tk: { value: null }, kt: { value: 0 } }, vertexShader: 'varying vec2 p;varying float F;uniform vec2 S;void main(){p=(uv-.5)*(S+.5);vec4 v=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*vec3(0.,0.,1.));F=1.-abs(dot(n,normalize(v.xyz)));gl_Position=projectionMatrix*v;}', fragmentShader: `varying vec2 p;varying float F;uniform vec2 S;uniform float t,k,ch,sem,br,kt;uniform sampler2D tk;${RUIDO}
float cx(vec2 q,vec2 b,float r){vec2 d=abs(q)-b+r;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}
void main(){vec2 h=S*.5;float d=cx(p,h,.10),ap=fwidth(d);float dentro=smoothstep(ap,-ap,d);
float fio=smoothstep(.024+ap,.008,abs(d+.012)),luz=exp(-abs(d)*13.)*.55;
float topo=h.y-p.y,barra=dentro*smoothstep(.215+ap,.215-ap,topo),risco=dentro*smoothstep(.010+ap,.0,abs(topo-.215));
float b=0.;for(int i=0;i<3;i++)b+=smoothstep(.030+ap,.030-ap,length(vec2(p.x+h.x-.15-float(i)*.105,topo-.112)));
float canto=smoothstep(.010+ap,.0,abs(cx(vec2(p.x-h.x+.20,topo-.112),vec2(.055,.035),.01)));
float var=fbm(p*1.3+sem*5.+vec2(t*.12,-t*.07));float refl=smoothstep(.16,.0,abs(fract((p.x+p.y*.7)*.28+sem*.37-t*.05)-.5))*.16;
float sobe=smoothstep(-h.y,h.y,p.y);float vid=dentro*(.035+.075*var+refl*.7+.07*(1.-sobe)+.10*F*F);
vec3 c=vec3(.02,.52,.80)*vid*1.5+vec3(.04,.60,.80)*barra*.14+vec3(.12,.80,.98)*(fio*.95+luz*.26+risco*.5+b*.8+canto*.5)+vec3(.7,1.,1.)*fio*.18;c*=1.+br*1.6;
c+=vec3(.01,.50,.68)*dentro*(.34+.16*(1.-sobe)+.12*F);if(kt>.001){vec2 q=vec2(p.x/S.x+.5,(p.y+h.y)/(S.y-.215));vec3 w=texture2D(tk,q).rgb;float lu=max(0.,max(w.r,w.g)-.10);c+=w*lu*kt*dentro*step(q.y,1.);}float al=clamp(dentro*(.40+.10*F)+fio*.5,0.,.85);float v=smoothstep(ch*(S.y+.5)-h.y+.02,ch*(S.y+.5)-h.y-.10,p.y);
c+=vec3(.6,1.,1.)*smoothstep(.10,.0,abs(p.y-(ch*(S.y+.5)-h.y-.05)))*dentro*(1.-smoothstep(.9,1.,ch))*1.2;gl_FragColor=vec4(c*k*v,al*k*v);}` })); m.renderOrder = 4; m.userData.semContorno = true; return m;
}
// mancha de luz ciano no piso
export const luzChao = (s, l, a) => { const m = new T.Mesh(new T.PlaneGeometry(l, a), new T.ShaderMaterial({ ...SOMA, uniforms: { k: { value: 1 }, t: { value: 0 } }, vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 u;uniform float k,t;${RUIDO}void main(){float r=length(u*vec2(.92,1.));float a=pow(max(0.,1.-r),1.6)*.62*(.75+.5*ns(vec2(u.x*3.,u.y*22.+t*.4)));gl_FragColor=vec4(vec3(.02,.46,.66)*a*k,1.);}` })); m.rotation.x = -Math.PI / 2; m.visible = false; m.renderOrder = 1; s.add(m); return m; };
