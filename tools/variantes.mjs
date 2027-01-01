import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';

export function variante(nome = 'fight') {
  if (!['original', 'fight'].includes(nome)) throw Error('Variante inválida: ' + nome);
  return nome;
}

export function fonte(nome, versao = 'fight') {
  if (nome === 'fernandinho' && versao === 'fight') {
    return 'personagens/fernandinho-3d/modelo/fight/r46/animado.glb';
  }
  if (nome === 'elemarzinho' && versao === 'fight') return 'personagens/elemarzinho-3d/modelo/fight/livre/Elemarzinho-Fight.glb';
  const pasta = variante(versao) === 'fight' ? 'fight/' : '';
  return `personagens/${nome}-3d/modelo/${pasta}${nome}_jogo.glb`;
}

export function modelos(versao) {
  versao = variante(versao);
  const pasta = 'modelos/' + versao;
  fs.mkdirSync(pasta, {recursive:true});
  const dados = {};
  for (const [id, nome] of Object.entries({e:'elemarzinho', f:'fernandinho'})) {
    const de = fonte(nome, versao);
    if (!fs.existsSync(de)) throw Error('Modelo ausente: ' + de + '. Rode git submodule update --init');
    if (id === 'f' && versao === 'fight') {
      // A malha da R46 já passou pela redução e pela compressão meshopt.
      const glb = fs.readFileSync(de);
      const json = JSON.parse(glb.toString('utf8', 20, 20 + glb.readUInt32LE(12)));
      const info = json.scenes[json.scene].extras;
      if (info?.variante !== 'fight' || info.revisao !== 'R46' || info.luz !== 'Cycles' || !info.blendSha256) {
        throw Error('Fernandinho Fight exige o GLB R46 da arena. Atualize os submódulos.');
      }
      fs.writeFileSync(pasta + '/fernandinho.glb', glb);
      fs.rmSync(pasta + '/fernandinho.glb.sha256', {force:true});
      dados.f = glb.toString('base64');
      continue;
    }
    // a Fight do Elemarzinho tem redução própria, que junta as peças da cabeça
    const zero = id === 'e' && versao === 'fight';
    const ferramenta = zero ? 'tools/aliviar-elemarzinho.mjs' : 'tools/aliviar-modelo.mjs';
    const opcoes = zero ? [] : ['40000', '1024'];
    const hash = createHash('sha256').update(fs.readFileSync(de))
      .update(fs.readFileSync(ferramenta)).update(fs.readFileSync('package-lock.json'))
      .update(JSON.stringify(opcoes)).digest('hex');
    const arquivo = pasta + '/' + nome + '.glb';
    const chave = arquivo + '.sha256';
    if (!fs.existsSync(arquivo) || !fs.existsSync(chave) || fs.readFileSync(chave,'utf8') !== hash) {
      const tmp = arquivo + '.novo.glb';
      const log = execFileSync(process.execPath,[ferramenta,de,tmp,...opcoes],{encoding:'utf8'});
      console.log(versao, nome, log.split('\n').findLast(l=>l.includes('triângulos')));
      fs.renameSync(tmp,arquivo);
      fs.writeFileSync(chave,hash);
    }
    dados[id] = fs.readFileSync(arquivo).toString('base64');
  }
  return dados;
}
