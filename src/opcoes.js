// Preferências do jogador. Ficam só no navegador dele. Se o armazenamento falhar, valem até fechar a página.
const CHAVE = 'eximia-fight';
const PADRAO = { qualidade: 'auto', clarao: false, movimento: false, cine: true, calmo: false, volume: 0.8, musica: 0.5, som: true, aula: false, aulaF: false, lado: 'e', dicaTela: 0, dicaCalor: 0, dicaGuarda: 0, nivel: 'junior', teclas: {}, botoes: {} };
let salvo = {};
try { salvo = JSON.parse(localStorage.getItem(CHAVE) || '{}'); } catch { /* sem armazenamento */ }
if (salvo.movimento === undefined && globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches) salvo.movimento = true;
export const op = { ...PADRAO, ...salvo };
export function guardar() { try { localStorage.setItem(CHAVE, JSON.stringify(op)); } catch { /* idem */ } }
