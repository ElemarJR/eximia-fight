// nome no jogo -> nomes aceitos no arquivo (Blender, Mixamo, português)
export const NOMES = {
  quadril: /^(quadril|hips?|pelvis|bacia)$/, coluna: /^(coluna|spine|tronco|torso|spine_?0?1|coluna_?0?1)$/, peito: /^(peito|chest|spine_?0?2|coluna_?0?2|upper_?chest)$/, pescoco: /^(pescoco|neck)$/, cabeca: /^(cabeca|head)$/,
  bracoD: /^(braco|upper_?arm|arm)(_?d(ir)?|_?r|_?right)$|^right_?(upper_?)?arm$/, bracoE: /^(braco|upper_?arm|arm)(_?e(sq)?|_?l|_?left)$|^left_?(upper_?)?arm$/,
  anteD: /^(antebraco|ante|fore_?arm|lower_?arm)(_?d(ir)?|_?r|_?right)$|^right_?(fore|lower)_?arm$/, anteE: /^(antebraco|ante|fore_?arm|lower_?arm)(_?e(sq)?|_?l|_?left)$|^left_?(fore|lower)_?arm$/,
  maoD: /^(mao|hand)(_?d(ir)?|_?r|_?right)$|^right_?hand$/, maoE: /^(mao|hand)(_?e(sq)?|_?l|_?left)$|^left_?hand$/,
  pernaD: /^(coxa|perna|thigh|up_?leg|upper_?leg)(_?d(ir)?|_?r|_?right)$|^right_?up_?leg$/, pernaE: /^(coxa|perna|thigh|up_?leg|upper_?leg)(_?e(sq)?|_?l|_?left)$|^left_?up_?leg$/,
  canelaD: /^(canela|shin|calf|lower_?leg|leg)(_?d(ir)?|_?r|_?right)$|^right_?leg$/, canelaE: /^(canela|shin|calf|lower_?leg|leg)(_?e(sq)?|_?l|_?left)$|^left_?leg$/,
  peD: /^(pe|foot)(_?d(ir)?|_?r|_?right)$|^right_?foot$/, peE: /^(pe|foot)(_?e(sq)?|_?l|_?left)$|^left_?foot$/,
};
export const limpo = (n) => n.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/^(mixamorig|def|rig|bip\d*|armature)[:_.\-|]*/, '').replace(/[.\-\s]/g, '_').replace(/_+$/, '');
export function acharNomes(lista) { const r = {}; for (const x of lista) { const n = limpo(x); for (const k in NOMES) if (!r[k] && NOMES[k].test(n)) r[k] = x; } return r; }
