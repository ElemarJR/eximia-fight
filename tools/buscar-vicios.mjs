// Roteiros de vício: passos curtos e fixos, repetidos sempre. Gerador escrito pelo crítico do Gate 2, aqui para procurar vícios novos com outras sementes.
// node tools/buscar-vicios.mjs nivel semente segundos [saida.json]
import { Luta, vazio } from '../src/sim/sim.js'; import { Fernandinho } from '../src/ai/fernandinho.js';
export class Roteiro{
  constructor(p,s,at=18){this.p=p;this.se=s;this.at=at;this.zerar()}
  zerar(){this.fo=[];this.t=0;this.i=0;this.k=0;this.um=0;this.bl=0}
  rnd(){this.a=((this.a??(this.se>>>0))*1664525+1013904223)>>>0;return this.a/2**32}
  prox(){this.i=this.p.sorte?Math.floor(this.rnd()*this.p.passos.length):(this.i+1)%this.p.passos.length;this.k=0}
  comando(l){const c=vazio(),e=l.e,f=l.f,p=this.p;this.t++;this.um=this.t%2===0
    if(!l.congelado){this.fo.push({x:f.x,car:f.carregando,est:f.est,g:f.golpe});if(this.fo.length>40)this.fo.shift()}
    const v=this.fo[Math.max(0,this.fo.length-1-this.at)]||{x:12};const d=Math.abs(v.x-e.x),fr=v.x>e.x?'dir':'esq',tr=fr==='dir'?'esq':'dir'
    if(l.faisca){if(l.faisca.t===l.faisca.abre+8)c.defender=true;return c}
    if(l.congelado){return c}
    if(p.env&&(v.g==='envio'&&v.est==='golpe')&&d>3){c.cima=this.um;return c}
    if(p.pune&&v.car>15){ if(d>1.6){c[fr]=true;c.correr=true}else c.riscar=this.um;return c}
    const livre=['parado','andar','agachado','correr','correrPrep','defesa'].includes(e.est)
    if(this.k===0){ if(!livre)return c; if(d>p.dist){c[fr]=true;if(p.corre)c.correr=true;else if(p.guarda){} return c} }
    const a=p.passos[this.i];this.k++
    const golpes={R:1,RR:2,RRR:3}
    if(golpes[a]){ if(this.k===1){c.riscar=true;return c} if(e.est==='golpe'){const n={riscar1:1,riscar2:2,riscar3:3}[e.golpe]||3;if(n<golpes[a])c.riscar=this.um;return c} if(this.k>3)this.prox();else c.riscar=this.um;return c}
    if(a==='M'){ if(this.k<3)c.marcar=this.k===1; else if(e.est!=='golpe')this.prox();return c}
    if(a[0]==='J'){ // JF pular frente, JR riscar no ar cedo, JT riscar tarde, JM mergulho, JV vazio
      if(this.k<7&&e.est!=='ar'){c.cima=this.um;if(d>(p.cola||.8))c[fr]=true}
      else if(e.est==='ar'){const q=a[1];if(q==='R')c.riscar=e.t>8&&this.um;if(q==='T')c.riscar=e.t>27&&this.um;if(q==='M')c.marcar=e.t>12&&this.um;if(q==='N')c.marcar=e.t>24&&this.um}
      else if(livre&&this.k>9)this.prox();else if(this.k>90)this.prox();return c}
    if(a==='B'){ // salto para tras
      if(this.k<7&&e.est!=='ar'){c.cima=this.um;c[tr]=true}else if(livre&&this.k>9)this.prox();return c}
    if(a[0]==='D'){const n=+a.slice(1);c.defender=true;if(e.est==='bloqueado')this.bl=1;if(this.bl&&e.est!=='bloqueado'||this.k>n&&e.est!=='bloqueado'){this.bl=0;c.defender=false;this.prox()}return c}
    if(a[0]==='W'){if(this.k>+a.slice(1))this.prox();return c}
    if(a[0]==='T'){c[tr]=true;if(this.k>+a.slice(1))this.prox();return c}
    if(a[0]==='A'){c.baixo=true;if(this.k>+a.slice(1))this.prox();return c}
    if(a==='LF'||a==='LT'){if(e.rec<2&&this.k===1){this.prox();return c} if(e.est==='rolar'){if(this.k>3)this.k=50;return c} if(this.k>=50||this.k>6){this.prox();return c} c.defender=true;c[a==='LF'?fr:tr]=true;return c}
    if(a==='P'){if(l.parede||e.rec<4||this.k>40){this.prox();return c}c.desenhar=this.um;return c}
    if(a==='G'){if(e.rec<1||this.k>60||(l.degraus?.blocos.length||0)>=3){this.prox();return c}c.baixo=true;c.desenhar=this.um;return c}
    if(a==='X'){if(e.rec<3||this.k>50||e.y>1.9){this.prox();return c}c[fr]=true;if(e.est!=='subir')c.desenhar=this.um;return c}
    this.prox();return c}
}
const at=['R','RR','RRR','M','JR','JT','JM','JN','JV'],ou=['B','D10','D20','D40','W5','W12','W25','T8','T16','T30','A20','LF','LT','P','G','X']
export function sorteia(r){const x=a=>a[Math.floor(r()*a.length)],n=1+Math.floor(r()*4),P=[];for(let i=0;i<n;i++)P.push(r()<.6?x(at):x(ou));if(!P.some(k=>at.includes(k)))P[0]=x(at)
  return {passos:P,dist:x([1.4,1.7,2,2.3,2.8,3.5,4.5]),corre:r()<.6,pune:r()<.5,env:r()<.4,cola:x([.4,.8,1.4,2])}}
export function partida(p, nivel, s, aj) { const l = new Luta(s), ia = new Fernandinho(nivel, s, aj), r = new Roteiro(p, s); for (let g = 0; g < 12 && !l.partida.fim; g++) { let n = 0; while (!l.fimRound && n++ < 20000) { const c = r.comando(l), f = ia.comando(l); l.passo(c, f); } if (l.partida.fim) break; l.proximoRound(); ia.zerar(); r.zerar(); } return l.partida.fim === 'e' ? 1 : 0; }
export const gerador = (a) => () => { a = a + 1831565813 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const chave = (p) => `${p.sorte ? 'sorte ' : ''}${p.passos.join('-')} dist=${p.dist}${p.corre ? ' corre' : ''}${p.pune ? ' pune' : ''}${p.env ? ' pulaEnvio' : ''} cola=${p.cola}`;
if (process.argv[1].endsWith('buscar-vicios.mjs')) {
  const [, , nivel, sem, seg, saida] = process.argv, r = gerador(+sem >>> 0), lim = Date.now() + seg * 1000, out = []; let n = 0;
  while (Date.now() < lim) { const p = { ...sorteia(r), sorte: r() < 0.3 }; let w = 0, k = 0; for (; k < 30; k++) { w += partida(p, nivel, 300000 + k * 13); if ((k === 3 && w < 1) || (k === 9 && w < 3) || (k === 19 && w < 6)) { k++; break; } } n++; if (k === 30) out.push([+(w / k).toFixed(2), p]); }
  out.sort((a, b) => b[0] - a[0]); console.log(nivel, 'testados', n, 'acima de 35%:', out.filter((x) => x[0] > 0.35).length, 'acima de 15%, dos que passaram a triagem:', out.length); for (const [w, p] of out.slice(0, 12)) console.log((100 * w).toFixed(0) + '%', chave(p));
  if (saida) (await import('node:fs')).writeFileSync(saida, JSON.stringify(out));
}
