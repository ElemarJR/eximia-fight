// Matéria do Elemarzinho Fight (cabeça "zero") na arena. O modelo traz só o pigmento: cor nos vértices da cabeça, textura no corpo.
// Desde a F300 as rugas, a linha da boca e o rubor já vêm nesse pigmento, lido da ficha.
// A conta de luz é a mesma do Fernandinho (materia-fight.js), para os dois parecerem estar no mesmo palco.
import * as T from 'three';
// piso: luz mínima. luz: quanto da arena entra. contra: recorte azul nas bordas
const TIPOS = {
  pele: { piso: .52, luz: .66, contra: .16, rug: .6 }, olho: { piso: .62, luz: .42, contra: 0, rug: .3 }, dente: { piso: .52, luz: .48, contra: 0, rug: .5 }, pelo: { piso: .5, luz: .7, contra: .06, rug: .85 },
  armacao: { piso: .3, luz: .8, contra: .12, rug: .22 }, aco: { piso: .4, luz: .8, contra: 0, rug: .3 }, camiseta: { piso: .56, luz: .98, contra: .22, rug: .85 }, calca: { piso: .62, luz: 1.1, contra: .2, rug: .85 }, tenis: { piso: .5, luz: .8, contra: .16, rug: .55 },
};
const tipoDe = (n) => /^(cabeca|palpebra|braco)/.test(n) ? 'pele' : /^dentes/.test(n) ? 'dente' : /^sobranc/.test(n) ? 'pelo' : /^oculos_aco/.test(n) ? 'aco' : /^oculos/.test(n) ? 'armacao' : /^olho/.test(n) ? 'olho' : /^camiseta/.test(n) ? 'camiseta' : /^calca/.test(n) ? 'calca' : 'tenis';
const L = 'vec3(.3,.55,.15)', f = (x) => x.toFixed(3);

export function vestirElemarzinho(grupo) {
  grupo.traverse((o) => {
    if (!o.isMesh) return; const a = o.material, tipo = tipoDe(o.name), c = TIPOS[tipo];
    if (o.name === 'olho_brilho') { o.material = new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }); o.userData.semContorno = true; return; }
    const m = o.material = new T.MeshStandardMaterial({ name: a.name, color: a.color.clone(), map: a.map, normalMap: a.normalMap, normalScale: a.normalScale.clone(), vertexColors: !!o.geometry.attributes.color, roughness: c.rug, metalness: tipo === 'aco' ? .6 : 0, envMapIntensity: tipo === 'armacao' ? .9 : .35 });
    if (/^(camiseta|calca)$/.test(o.name)) m.side = T.DoubleSide; o.receiveShadow = true; o.castShadow = !/^(olho|dentes|sobranc|oculos_aco|palpebra|tenis_)/.test(o.name);
    m.onBeforeCompile = (s) => {
      s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `
{
  vec3 base=diffuseColor.rgb;vec3 E=(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse)/max(diffuseColor.rgb,vec3(.004));E=E/(1.+.22*max(E.r,max(E.g,E.b)));
  ${/pele|dente|olho/.test(tipo) ? `E=mix(vec3(dot(E,${L})),E,.72);` : tipo === 'camiseta' || tipo === 'calca' ? `E=mix(vec3(dot(E,${L})),E,.55);` : ''}
  vec3 V=normalize(vViewPosition);float nv=clamp(dot(normal,V),0.,1.),fr=pow(1.-nv,3.);
  vec3 cor=base*(${f(c.piso)}+${f(c.luz)}*E);
  ${tipo === 'pele' ? `float l=dot(E,${L});cor+=base*vec3(.40,.11,.06)*(smoothstep(1.,.25,l)*.24+fr*.40);` : ''}
  ${tipo === 'olho' || tipo === 'dente' ? `vec3 R=reflect(-V,normal);cor+=vec3(.9,.95,1.)*pow(max(dot(R,normalize(vec3(-.2,.5,.84))),0.),24.)*${tipo === 'olho' ? '.10' : '.14'};` : ''}
  ${tipo === 'armacao' ? `vec3 R=reflect(-V,normal);cor+=vec3(.138,.151,.176)*exp(-pow(abs((R.y-.63)/.225),2.))*smoothstep(-.42,.41,R.z)*1.5;` : ''}
  cor+=vec3(.10,.24,1.)*fr*${f(c.contra)}*(.35+.65*smoothstep(-.3,.7,normal.y));
  outgoingLight=cor+reflectedLight.directSpecular*${tipo === 'armacao' ? '.9' : tipo === 'pele' ? '.24' : tipo === 'tenis' ? '.3' : '.14'}+reflectedLight.indirectSpecular*${tipo === 'armacao' || tipo === 'aco' ? '.8' : '.10'}+totalEmissiveRadiance;
}
#include <opaque_fragment>`);
    };
    m.customProgramCacheKey = () => 'elemar-' + tipo;
  });
}

// Cara por partes. Duas bocas somadas rasgam a malha, mas a boca e o olhar são peças separadas e podem vir de expressões diferentes.
// boca: rosto e dentes. olhar: sobrancelhas e pálpebras. piscar fecha os olhos e vale para todas as peças
export const CARA_ZERO = {
  briga: { olhar: { esforco: 1.1 } }, mudo: { olhar: { esforco: 1.1 } }, mudoDor: { piscar: 1, olhar: { esforco: 1.1 } },
  gana: { boca: { sorriso: 1 }, olhar: { esforco: 1.1 } }, forca: { boca: { esforco: 1.15 }, olhar: { esforco: 1.2 } }, forcaQ: { boca: { esforco: 1.25 }, olhar: { esforco: 1.25 } },
  grito: { boca: { fala: 1 }, olhar: { esforco: 1.2 } }, dor: { boca: { esforco: 1.2 }, olhar: { susto: 1 }, piscar: .66 },
  susto: { boca: { susto: 1.15 }, olhar: { susto: 1.3 } }, pavor: { boca: { susto: 1.2 }, olhar: { susto: 1.4 } },
  triunfo: { boca: { sorriso: 1 }, olhar: { esforco: 1.1 } }, tonto: { boca: { susto: .7 }, olhar: { susto: 1 }, piscar: .55 },
  riso: { boca: { sorriso: 1 }, olhar: { susto: 1 } }, gargalha: { boca: { fala: 1 }, olhar: { susto: 1 }, piscar: .74 }, apagado: { boca: { susto: .5 }, piscar: 1 },
};
export function alvoZero(nome, peca, alvo, pisca) { const a = CARA_ZERO[nome] || CARA_ZERO.briga; if (alvo === 'piscar') return Math.max(a.piscar || 0, pisca); return (/^(sobranc|palpebra)/.test(peca) ? a.olhar : a.boca)?.[alvo] || 0; }
