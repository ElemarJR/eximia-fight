// Pedaços comuns aos efeitos: ruído, cores e a mistura que soma luz sem apagar o fundo.
import * as T from 'three';
export const RUIDO = `float h1(float n){return fract(sin(n)*43758.5453);}float h2(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}float fbm(vec2 p){return ns(p)*.5+ns(p*2.03+7.1)*.27+ns(p*4.1+3.3)*.15+ns(p*8.3+1.7)*.08;}`;
export const hdr = (c, k) => new T.Color(c).multiplyScalar(k);
export const OURO = hdr(0xff8a10, 1.9), OUROB = hdr(0xffb030, 2.6), CIANO = hdr(0x22d8f6, 2.0), BRANCO = hdr(0xe8ffff, 2.4);
export const suave = (k) => { k = k < 0 ? 0 : k > 1 ? 1 : k; return k * k * (3 - 2 * k); };
export const SOMA = { transparent: true, depthWrite: false, blending: T.AdditiveBlending };
// vidro: soma a própria luz e escurece um pouco o que está atrás
export const VIDRO = { transparent: true, depthWrite: false, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, side: T.DoubleSide };
export const VUV = 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
