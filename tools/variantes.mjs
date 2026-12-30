import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';

export function variante(nome = 'fight') {
  if (!['original', 'fight'].includes(nome)) throw Error('Variante inválida: ' + nome);
  return nome;
}

export function fonte(nome, versao) {
  const pasta = variante(versao) === 'fight' ? 'fight/' : '';
  return `personagens/${nome}-3d/modelo/${pasta}${nome}_jogo.glb`;
}

export function modelos(versao) {
  const pasta = 'modelos/' + variante(versao);
  const ferramenta = 'tools/aliviar-modelo.mjs';
  const opcoes = ['40000', '1024'];
  const dados = {};
  for (const [id, nome] of Object.entries({e:'elemarzinho', f:'fernandinho'})) {
    const de = fonte(nome, versao);
    if (!fs.existsSync(de)) throw Error('Modelo ausente: ' + de + '. Rode git submodule update --init');
    const hash = createHash('sha256').update(fs.readFileSync(de))
      .update(fs.readFileSync(ferramenta)).update(fs.readFileSync('package-lock.json'))
      .update(JSON.stringify(opcoes)).digest('hex');
    fs.mkdirSync(pasta, {recursive:true});
    const arquivo = pasta + '/' + nome + '.glb';
    const chave = arquivo + '.sha256';
    if (!fs.existsSync(arquivo) || !fs.existsSync(chave) || fs.readFileSync(chave,'utf8') !== hash) {
      const tmp = arquivo + '.novo.glb';
      const log = execFileSync(process.execPath,[ferramenta,de,tmp,...opcoes],{encoding:'utf8'});
      console.log(versao, nome, log.split('\n').find(l=>l.includes('triângulos')));
      fs.renameSync(tmp,arquivo);
      fs.writeFileSync(chave,hash);
    }
    dados[id] = fs.readFileSync(arquivo).toString('base64');
  }
  return dados;
}
