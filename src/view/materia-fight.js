// Matéria do Fernandinho Fight na arena. As cores do GLB já trazem a luz do estúdio (Cycles).
// Aqui elas viram a base, e as luzes do palco entram por cima: volume, contraluz azul do telão, brilho do olho e fio de cabelo.
import * as T from 'three';
import { luzDosFios } from '../../personagens/fernandinho-3d/modelo/fight/r43/fios.js';

// luz: quanto da arena entra. piso: luz mínima. ganho: exposição final. contra: força do recorte azul nas bordas
const TIPOS = {
  pele: { luz: 0.62, piso: 0.36, ganho: 1.0, contra: 0.2, aspereza: 0.55 },
  cabelo: { luz: 0.95, piso: 0.4, ganho: 1.0, contra: 0.12, aspereza: 0.5 },
  polo: { luz: 0.95, piso: 0.3, ganho: 1.0, contra: 0.26, aspereza: 0.85 },
  calca: { luz: 0.8, piso: 0.3, ganho: 1.0, contra: 0.16, aspereza: 0.9 },
  tenis: { luz: 0.7, piso: 0.32, ganho: 0.98, contra: 0.16, aspereza: 0.6 },
};
const tipoDe = (n) => /^cabelo/.test(n) ? 'cabelo' : /^(camisa|gola)/.test(n) ? 'polo' : /^calca/.test(n) ? 'calca' : /^tenis/.test(n) ? 'tenis' : /^botoes/.test(n) ? 'tenis' : 'pele';
const LUMA = 'vec3(.3,.55,.15)', f = (x) => x.toFixed(3);

export function vestirFight(grupo) {
  grupo.traverse((o) => {
    if (!o.isMesh || !/R4[3-7]$/.test(o.material.name) || o.material.userData.fight) return;
    const m = o.material, tipo = tipoDe(o.name), c = TIPOS[tipo], rosto = o.name === 'cabeca', nova = /R4[5-7]$/.test(m.name), r46 = /R4[67]$/.test(m.name) && o.name !== 'Pegada', mat46 = /^(olho|cilio)/.test(o.name) ? '1.' : /^(dentes)/.test(o.name) ? '.5' : '0.';
    m.userData.fight = true; if (!r46 || m.map) m.color.setRGB(1, 1, 1); if (r46) { m.emissive.setRGB(0, 0, 0); m.emissiveMap = null; } m.roughness = c.aspereza; m.metalness = 0; m.envMapIntensity = 0.35; m.vertexColors = !r46 || !!o.geometry.attributes.color; o.receiveShadow = true;
    m.onBeforeCompile = (s) => {
      if (tipo === 'cabelo' && !nova) luzDosFios(s); // da R45 em diante a luz do cabelo vem das mechas
      if (rosto && !r46) { s.vertexShader = 'varying float vMat;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvMat=uv.x;'); s.fragmentShader = 'varying float vMat;\n' + s.fragmentShader; }
      s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `
{
  vec3 base=diffuseColor.rgb;
  ${tipo === 'polo' && !r46 ? `float dob=clamp(dot(base,vec3(.34))*62.,.0,1.6);base=${nova ? 'vec3(.0170,.0182,.0355)' : 'vec3(.0235,.0245,.050)'}*(.62+.5*dob);` : ''}
  // luz que chega da arena, sem a cor da superfície
  vec3 E=(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse)/max(diffuseColor.rgb,vec3(.004));
  E=E/(1.+.22*max(E.r,max(E.g,E.b)));
  ${tipo === 'polo' ? `E=mix(vec3(dot(E,${LUMA})),E,.35);` : tipo === 'cabelo' ? `E=mix(vec3(dot(E,${LUMA})),E,.3)*vec3(1.04,1.0,.94);` : ''}
  vec3 V=normalize(vViewPosition);float nv=clamp(dot(normal,V),0.,1.);${tipo === 'cabelo' ? '\n  // no arrepio a mecha vira e a normal gravada não acompanha: vale a da própria face\n  nv=max(nv,abs(dot(normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition))),V)));' : ''}float fr=pow(1.-nv,3.);
  vec3 cor=base*(${f(c.piso)}+${f(c.luz)}*E)*${f(c.ganho)};
  vec3 contra=vec3(.10,.24,1.)*fr*${f(c.contra * (nova ? 0.5 : 1))}*(.35+.65*smoothstep(-.3,.7,normal.y));
  ${tipo === 'pele' ? `${nova ? '\n  cor*=vec3(1.,1.075,1.10);' : ''}
  float mat=${r46 ? mat46 : rosto ? 'vMat' : '0.'};float carne=1.-smoothstep(.1,.2,mat),olho=smoothstep(.62,.72,mat),dente=smoothstep(.38,.46,mat)*(1.-olho);
  // pele: a luz atravessa a borda e aquece a sombra
  float l=dot(E,${LUMA});cor+=base*vec3(.42,.10,.05)*carne*(smoothstep(1.0,.25,l)*.30+fr*${nova ? '.3' : '.55'});
  // olho e dente são molhados
  vec3 R=reflect(-V,normal);float cl=smoothstep(.930,.962,dot(R,normalize(vec3(-.30,.62,.72))));float cl2=smoothstep(.90,.99,dot(R,normalize(vec3(.42,.30,.85))));
  cor=mix(cor,base*(.62+.42*E),olho*.7);cor*=1.+.28*dente;cor+=vec3(1.,.98,.95)*(cl*.95+cl2*.10)*olho;cor+=vec3(.9,.95,1.)*pow(max(dot(R,normalize(vec3(-.2,.5,.84))),0.),24.)*.16*dente;contra*=1.-.9*max(olho,dente);` : ''}
  ${tipo === 'cabelo' ? `
  // reflexo comprido, atravessado no sentido dos fios
  vec3 H=normalize(normalize(vec3(-.25,.85,.55))+V);float nh=max(dot(normal,H),0.);cor+=base*vec3(1.,.86,.62)*(pow(nh,14.)*.42+pow(nh,60.)*.35);` : ''}
  ${tipo === 'cabelo' ? `cor=max(mix(vec3(dot(cor,${LUMA})),cor,${r46 ? '.96' : '1.06'}),0.);` : ''}
  ${tipo === 'polo' ? `cor+=vec3(.05,.06,.12)*pow(1.-nv,2.)*(.25+.5*E);` : ''}
  outgoingLight=cor+contra+reflectedLight.directSpecular*${tipo === 'pele' ? '.22' : tipo === 'tenis' ? '.3' : '.12'}+totalEmissiveRadiance;
}
#include <opaque_fragment>`);
    };
    m.customProgramCacheKey = () => 'fight-' + tipo + (r46 ? '-46' + mat46 : nova ? '-45' : '') + (rosto ? '-rosto' : ''); m.needsUpdate = true;
  });
}

// O notebook da ficha é de alumínio cinza, com teclado grafite. Na luz azul do palco ele saía lilás claro
export function metalDoNotebook(base) {
  const vistos = new Map([[0xc7c6ce, [0x8d8f98, 0.55, 0.36]], [0x373744, [0x17181c, 0.1, 0.62]], [0x484655, [0x26272d, 0.35, 0.5]]]);
  base.traverse((o) => {
    const m = o.material, q = m?.color && vistos.get(m.color.getHex()); if (!q || !m.isMeshStandardMaterial) return;
    m.color.setHex(q[0]); m.metalness = q[1]; m.roughness = q[2]; m.envMapIntensity = 0.9; o.receiveShadow = true;
    m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `{float y=dot(outgoingLight,${LUMA});outgoingLight=mix(outgoingLight,vec3(y)*vec3(.96,.98,1.08),.62)+diffuseColor.rgb*.16;}\n#include <opaque_fragment>`); };
    m.customProgramCacheKey = () => 'aluminio'; m.needsUpdate = true;
  });
}
