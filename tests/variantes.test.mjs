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
  const a=ler(fonte(nome,'original')), b=ler('personagens/'+nome+'-3d/modelo/fight/'+nome+'_jogo.glb');
  assert.equal(b.scenes[b.scene].extras.variante,'fight');
  assert.notEqual(a.scenes[a.scene].extras?.variante,'fight');
  const ossos=g=>g.skins[0].joints.map(i=>g.nodes[i].name).sort();
  const clips=g=>g.animations.map(a=>a.name).sort();
  const cabeca=g=>g.meshes.find(m=>m.name==='cabeca');
  assert.deepEqual(ossos(a),ossos(b));
  assert.deepEqual(clips(a),clips(b));
  assert.deepEqual(cabeca(a).extras.targetNames,cabeca(b).extras.targetNames);
  const topo=g=>g.accessors[cabeca(g).primitives[0].attributes.POSITION].max[1];
  assert.ok(topo(b)>topo(a));
});
