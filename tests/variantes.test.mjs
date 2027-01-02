import {test} from 'node:test';
import assert from 'node:assert/strict';
import { variante, fonte } from '../tools/variantes.mjs';
import { readFileSync } from 'node:fs';
test('publicação usa Fight e rejeita variantes desconhecidas',()=>{
  assert.equal(variante(),'fight');
  assert.throws(()=>variante('outro'));
});
function ler(path) {
  const b=readFileSync(path);
  assert.equal(b.toString('utf8',0,4),'glTF');
  return JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12)));
}
for (const nome of ['elemarzinho','fernandinho']) test(nome+' preserva os contratos de animação do catálogo',()=>{
  // a Fight atual do Elemarzinho é a livre; a do Fernandinho ainda tem o arquivo de catálogo ao lado da R46
  const a=ler(fonte(nome,'original')), b=ler(nome==='elemarzinho'?fonte(nome,'fight'):'personagens/fernandinho-3d/modelo/fight/fernandinho_jogo.glb');
  assert.equal(b.scenes[b.scene].extras.variante.toLowerCase(),'fight');
  assert.notEqual(a.scenes[a.scene].extras?.variante,'fight');
  const ossos=g=>g.skins[0].joints.map(i=>g.nodes[i].name).sort();
  const clips=g=>g.animations.map(a=>a.name).sort();
  assert.deepEqual(ossos(a),ossos(b));
  assert.deepEqual(clips(a),clips(b));
  if(nome==='fernandinho'){
    const cabeca=g=>g.meshes.find(m=>m.name==='cabeca');
    assert.deepEqual(cabeca(a).extras.targetNames,cabeca(b).extras.targetNames);
    const topo=g=>g.accessors[cabeca(g).primitives[0].attributes.POSITION].max[1];
    assert.ok(topo(b)>topo(a));
  }
});

test('Elemarzinho da arena: F300 reduzida sem perder esqueleto, peças do rosto nem expressões',()=>{
  const a=ler(fonte('elemarzinho','fight')), b=ler('modelos/fight/elemarzinho.glb'), ossos=g=>g.skins[0].joints.map(i=>g.nodes[i].name).sort();
  assert.equal(a.scenes[a.scene].extras.revisao,'F300');
  assert.deepEqual(b.scenes[b.scene].extras,{variante:'fight',revisao:'F300',cabeca:'zero'});
  for(const s of b.skins) for(const i of s.joints) assert.ok(ossos(a).includes(b.nodes[i].name));
  const alvos=n=>b.meshes.find(m=>m.name===n)?.extras?.targetNames;
  assert.deepEqual(alvos('cabeca'),['sorriso','susto','esforco','fala']); // na piscada só a pálpebra e o olho se mexem
  assert.deepEqual(alvos('palpebra_DE'),['sorriso','susto','esforco','piscar']);
  assert.deepEqual(alvos('sobrancelha'),['sorriso','susto','esforco']);
  for(const n of ['olho_D','olho_E','dentes','oculos','camiseta','calca','braco_D','tenis_E']) assert.ok(b.meshes.some(m=>m.name===n),n);
  const tri=b.meshes.flatMap(m=>m.primitives).reduce((s,p)=>s+b.accessors[p.indices].count/3,0); assert.ok(tri<120000,String(tri));
  assert.equal(b.animations,undefined);
});
