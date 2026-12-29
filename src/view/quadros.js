// Quadros desenhados: as imagens fixas que entram no auge do golpe, como nos trechos de anime do vídeo.
// A imagem é uma só, mas não fica parada: estoura a partir do ponto do golpe, treme, avança e o traço vibra a 12 quadros por segundo.
import * as T from 'three';
// c: ponto do golpe na imagem (0 a 1, a partir de baixo). cor: brilho do choque
export const QUADROS = {
  faisca: { c: [0.50, 0.585], cor: 0xffc23a }, trinca: { c: [0.595, 0.35], cor: 0x57f0ff }, mergulho: { c: [0.46, 0.50], cor: 0xffa52a }, nocaute: { c: [0.545, 0.50], cor: 0xffa52a },
  raio: { c: [0.335, 0.475], cor: 0x57f0ff }, empurrao: { c: [0.405, 0.27], cor: 0x57f0ff }, 'close-e': { c: [0.80, 0.70], cor: 0xffa52a, y: 0.56 }, 'close-f': { c: [0.42, 0.36], cor: 0x57f0ff, y: 0.52 },
};
const FRAG = `varying vec2 u;uniform sampler2D tx;uniform float a,k,sai,esp,t,modo,mov,clr,yc,lado;uniform vec2 c;uniform vec3 cor;
float h1(float n){return fract(sin(n*91.7)*43758.5);}float h2(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
const float AI=16./9.;
vec3 img(vec2 q){return texture2D(tx,vec2(esp>0.?q.x:1.-q.x,q.y)).rgb;}
float raios(vec2 d,float n,float ts){float g=atan(d.y,d.x)/6.2832+.5,q=floor(g*n),z=h1(q+ts*7.);return step(.60,z)*smoothstep(.5,.08,abs(fract(g*n)-.5));}
void main(){float ts=floor(t*12.);vec2 cc=vec2(esp>0.?c.x:1.-c.x,c.y);
if(modo<.5){ // tela cheia
vec2 e=a>AI?vec2(1.,AI/a):vec2(a/AI,1.);vec2 q=(u-.5)*e+.5;
vec2 g=.5+(cc-.5);float sl=exp(-k*13.)*mov;float z=1.045+.20*sl+.030*min(k,1.6)*mov;float ro=lado*(.075*exp(-k*10.)+.006)*mov;
vec2 p=(q-g)*vec2(AI,1.);p=mat2(cos(ro),-sin(ro),sin(ro),cos(ro))*p;q=g+p/vec2(AI,1.)/z;
q+=vec2(sin(ts*5.1+1.),cos(ts*7.3))*.011*exp(-k*7.)*mov;q+=(vec2(ns(q*7.+ts*3.),ns(q*7.-ts*5.))-.5)*.0016;
q=clamp(q,.002,.998);vec3 k3=img(q);vec2 d=(q-cc)*vec2(AI,1.);float r=length(d);
if(sl>.04){vec2 dv=(q-cc)*sl*.10;for(int i=1;i<6;i++)k3+=img(q-dv*float(i)*.2);k3/=6.;}
float fu=smoothstep(.34,.60,k3.b-k3.r)*smoothstep(.85,.55,k3.g);
float li=raios(d,110.,ts)*smoothstep(.45,1.0,r);k3+=mix(vec3(.10,.28,.55),cor*.55,.35)*li*fu*(.5+.5*exp(-k*2.));
float pu=.55+.45*sin(ts*2.4);k3+=cor*(exp(-r*r*26.)*(.16+.12*pu)+exp(-r*r*3.2)*.10)*(1.+2.*exp(-k*6.));
for(int i=0;i<18;i++){float f=float(i),an=f*2.399+h1(f)*.8,v=fract(k*(.9+.9*h1(f+3.))+h1(f+9.)),R=.06+v*(.75+.5*h1(f+5.));vec2 w=vec2(cos(an),sin(an)),s=d-w*R+vec2(0.,v*v*.10);float al=dot(s,w),pe=dot(s,vec2(-w.y,w.x));float ta=.030*(1.-v)+.006;k3+=mix(cor,vec3(1.,.97,.85),.6)*smoothstep(ta,.0,abs(al))*smoothstep(.0035,.0,abs(pe))*(1.-v)*1.3;}
// primeiro instante: só tinta e luz, como o quadro de impacto dos desenhos
if(clr>.5&&k<.075){float l=dot(k3,vec3(.35,.5,.15)),b=step(k<.038?.42:.50,l);vec3 pa=k<.038?mix(vec3(1.,.99,.94),vec3(.01,.01,.03),b):mix(vec3(.01,.01,.04),mix(cor,vec3(1.),.45),b);k3=pa;}
float vi=length((u-.5)*vec2(a,1.));k3*=1.-.30*smoothstep(.62,1.12,vi);
// entra em estouro a partir do ponto do golpe e sai rasgando no mesmo ponto
vec2 sc=(cc-.5)/e+.5;vec2 ds=(u-sc)*vec2(a,1.);float an=atan(ds.y,ds.x),rs=length(ds);float ser=abs(fract(an/6.2832*17.+.3*h1(3.))-.5)*2.,se2=abs(fract(an/6.2832*41.)-.5)*2.;float den=.62+.42*ser*ser+.16*se2;
float en=clamp(k/.085,0.,1.),R1=en*en*3.2*den-.02,R2=pow(clamp(1.-sai/.13,0.,1.),1.6)*2.9*den;if(mov<.5){R1=9.;R2=0.;}
float al=step(rs,R1)*step(R2,rs);float bo=max(smoothstep(.10,.0,R1-rs)*step(rs,R1),R2>.01?smoothstep(.12,.0,rs-R2)*step(R2,rs):0.);k3=mix(k3,mix(cor*1.1,vec3(1.),.55),bo);
if(mov<.5)al=min(smoothstep(0.,.08,k),smoothstep(0.,.08,sai));gl_FragColor=vec4(min(k3,1.),al);return;}
// faixa: o rosto de quem vai soltar o golpe corta a tela na diagonal
float en=clamp(k/.13,0.,1.);en=1.-pow(1.-en,3.);float fe=clamp(sai/.12,0.,1.);float hh=.305*mix(en,1.,step(mov,.5))*fe*fe*(1.+.10*exp(-k*9.)*sin(k*40.)*mov);
float inc=.115*lado;float y=u.y-.5-inc*(u.x-.5)*min(a,1.8);float d=abs(y)-hh;
vec2 q;float zo=1.10+.05*exp(-k*5.);float la=(a>AI?1.:a/AI);q.x=.5+(u.x-.5)*la/zo+lado*((1.-en)*.42-.028*k)*mov;q.y=yc+(u.y-.5)*la/a*AI/zo;
q+=(vec2(ns(q*7.+ts*3.),ns(q*7.-ts*5.))-.5)*.0016;q.x=1.-abs(1.-abs(q.x));vec3 k3=img(clamp(q,.002,.998));
float fu=max(smoothstep(.34,.60,k3.b-k3.r),smoothstep(.18,.02,k3.g)*.0);float fi=fract(y*61.),id=floor(y*61.);float fx=step(.62,h1(id+ts))*smoothstep(.5,.1,abs(fi-.5))*smoothstep(.0,.25,fract(u.x*.8*lado+h1(id*3.)+t*3.2))*smoothstep(1.,.5,fract(u.x*.8*lado+h1(id*3.)+t*3.2));k3+=cor*fx*fu*.35;
vec2 dc=(q-cc)*vec2(AI,1.);k3+=cor*exp(-dot(dc,dc)*9.)*(.12+.14*(.5+.5*sin(ts*2.1)));k3+=vec3(1.)*exp(-k*22.)*clr*.8;
float px=1.5/900.;float de=smoothstep(px,-px,d);float li=smoothstep(.030,.026,abs(d-.004))*step(-.03,d);vec3 bo=mix(mix(cor,vec3(1.),.35),vec3(.01,.01,.03),step(d,.004));
// em volta, a cena escurece e corre
float ge=fract(u.y*46.+0.),ig=floor(u.y*46.);float co=step(.80,h1(ig+ts*3.))*smoothstep(.5,.1,abs(ge-.5))*smoothstep(.0,.4,fract(u.x*.5*lado+h1(ig)+t*2.6));vec3 fo=vec3(.004,.008,.05)+cor*co*.22*mov;float ao=(.74+.1*co)*min(en,fe);
vec3 r3=mix(fo,k3,de);float A=mix(ao,1.,de);r3=mix(r3,bo,li*step(.012,hh));A=max(A,li*step(.012,hh));gl_FragColor=vec4(r3,A);}`;
export class Quadros {
  constructor() {
    this.tx = {}; this.s = new T.Scene(); this.cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.u = { tx: { value: null }, a: { value: 1.78 }, k: { value: 0 }, sai: { value: 1 }, esp: { value: 1 }, t: { value: 0 }, modo: { value: 0 }, mov: { value: 1 }, clr: { value: 1 }, yc: { value: 0.5 }, lado: { value: 1 }, c: { value: new T.Vector2() }, cor: { value: new T.Color() } };
    const m = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: this.u, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: FRAG })); m.frustumCulled = false; this.s.add(m);
    for (const [n, b] of Object.entries(globalThis.__quadros || {})) { const i = new Image(); i.onload = () => { const t = new T.Texture(i); t.colorSpace = T.NoColorSpace; t.generateMipmaps = false; t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; this.tx[n] = t; this.pronta?.(t); }; i.src = 'data:image/webp;base64,' + b; }
  }
  tem(n) { return !!this.tx[n]; }
  // true quando a imagem já cobre a tela inteira e a cena 3D pode descansar
  cobre(p) { return p.modo === 0 && p.k > 0.1 && p.sai > 0.14; }
  desenhar(r, p, a, tempo, op) {
    const q = QUADROS[p.qual], u = this.u; u.tx.value = this.tx[p.qual]; u.a.value = a; u.k.value = p.k; u.sai.value = p.sai; u.t.value = tempo; u.modo.value = p.modo; u.c.value.set(...q.c); u.cor.value.set(q.cor).convertLinearToSRGB(); u.yc.value = q.y ?? 0.5; u.mov.value = op.mov ? 1 : 0; u.clr.value = op.clr ? 1 : 0;
    u.esp.value = p.dir > 0 ? 1 : -1; u.lado.value = p.modo ? (p.qual === 'close-f' ? -p.dir : p.dir) : p.dir; const ac = r.autoClear; r.autoClear = false; r.render(this.s, this.cam); r.autoClear = ac;
  }
}
