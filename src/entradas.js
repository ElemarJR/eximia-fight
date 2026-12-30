// Teclado com teclas trocáveis, controle e toque. Tudo vira o mesmo objeto de comandos da simulação.
import { vazio } from './sim/sim.js';
import { op, guardar } from './opcoes.js';

export const ACOES = [
  ['esq', 'Andar para a esquerda', ['KeyA', 'ArrowLeft']], ['dir', 'Andar para a direita', ['KeyD', 'ArrowRight']],
  ['cima', 'Saltar', ['KeyW', 'ArrowUp']], ['baixo', 'Agachar', ['KeyS', 'ArrowDown']], ['correr', 'Correr', ['ShiftLeft', 'ShiftRight']],
  ['riscar', 'Riscar / Tampada', ['KeyJ']], ['marcar', 'Marcar / Empurrão', ['KeyK']], ['chutar', 'Chutar', ['KeyU', 'KeyI']], ['desenhar', 'Desenhar / Projétil', ['KeyL']], ['tela', 'Raio gigante', ['KeyO']], ['defender', 'Defender', ['Space']],
];
const NOMES = { Space: 'Espaço', ShiftLeft: 'Shift', ShiftRight: 'Shift', ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓', ControlLeft: 'Ctrl', ControlRight: 'Ctrl', AltLeft: 'Alt', Enter: 'Enter', Tab: 'Tab', Backspace: '⌫' };
export const nomeTecla = (c) => NOMES[c] || c.replace(/^Key|^Digit/, '').replace('Numpad', 'Num ');
export const teclaDe = (acao) => nomeTecla(op.teclas[acao] || ACOES.find((a) => a[0] === acao)[2][0]);
// botões do controle, no padrão dos navegadores. 9 é Start e fica fixo na pausa
const BOTOES = { cima: 0, desenhar: 1, riscar: 2, marcar: 3, chutar: 4, defender: 5, tela: 6, correr: 7 };
const NOME_BOTAO = ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'Voltar', 'Start', 'L3', 'R3', '↑', '↓', '←', '→'];
export const botaoDe = (a) => { const b = op.botoes[a] ?? BOTOES[a]; return b === undefined ? '' : NOME_BOTAO[b] || 'Botão ' + b; };
const RESERVADAS = new Set(['Escape', 'KeyM', 'KeyH', 'Period']);

export class Entradas {
  constructor() {
    this.press = {}; this.pulso = {}; this.toque = {}; this.mapa = {}; this.usaToque = false; this.remapear();
  }
  remapear() {
    this.mapa = {}; const escolhidas = new Set(Object.values(op.teclas));
    for (const [a, , padrao] of ACOES) { if (op.teclas[a]) this.mapa[op.teclas[a]] = a; else for (const c of padrao) if (!escolhidas.has(c)) this.mapa[c] = a; }
  }
  // Devolve null se deu certo, ou o motivo da recusa.
  trocar(acao, codigo) {
    if (RESERVADAS.has(codigo)) return 'Essa tecla já tem função fixa.';
    const outra = this.mapa[codigo];
    if (outra && outra !== acao) { const minha = op.teclas[acao] || ACOES.find((a) => a[0] === acao)[2][0]; op.teclas[outra] = minha; }
    op.teclas[acao] = codigo; guardar(); this.remapear(); return null;
  }
  trocarBotao(acao, i) {
    if (BOTOES[acao] === undefined) return 'Andar e agachar ficam no direcional.'; if (i === 9 || i >= 12) return 'Esse botão já tem função fixa.';
    const outra = Object.keys(BOTOES).find((a) => a !== acao && (op.botoes[a] ?? BOTOES[a]) === i); if (outra) op.botoes[outra] = op.botoes[acao] ?? BOTOES[acao]; op.botoes[acao] = i; guardar(); return null;
  }
  // primeiro botão que acabou de ser apertado, ou -1
  novoBotao() { const g = [...(navigator.getGamepads?.() || [])].find((p) => p && p.connected); if (!g) return -1; const a = this.bAntes || [], n = g.buttons.map((b) => b.pressed); this.bAntes = n; return n.findIndex((v, i) => v && !a[i]); }
  padrao() { op.botoes = {}; op.teclas = {}; guardar(); this.remapear(); }
  baixa(ev) { const b = this.mapa[ev.code]; if (!b) return false; this.press[ev.code] = true; if (!ev.repeat) this.pulso[b] = true; return true; }
  solta(ev) { this.press[ev.code] = false; }
  // houve um toque que a luta ainda não leu?
  get esperando() { for (const b in this.pulso) return true; return false; }
  limpar() { this.press = {}; this.pulso = {}; for (const k in this.toque) this.toque[k] = false; }
  ler() {
    const c = vazio();
    for (const k in this.press) if (this.press[k] && this.mapa[k]) c[this.mapa[k]] = true;
    for (const b in this.toque) if (this.toque[b]) c[b === 'sobe' ? 'cima' : b] = true;
    for (const b in this.pulso) { c[b] = true; delete this.pulso[b]; }
    const g = [...(navigator.getGamepads?.() || [])].find((p) => p && p.connected);
    if (g) {
      const b = (i) => g.buttons[i]?.pressed, x = g.axes[0] || 0, y = g.axes[1] || 0;
      if (x < -0.45 || b(14)) c.esq = true; if (x > 0.45 || b(15)) c.dir = true; if (b(12)) c.cima = true; if (y > 0.5 || b(13)) c.baixo = true;
      for (const a in BOTOES) if (b(op.botoes[a] ?? BOTOES[a])) c[a] = true;
    }
    return c;
  }
  // Botão do controle apertado agora mesmo (para menus)
  apertou(i) { const g = [...(navigator.getGamepads?.() || [])].find((p) => p && p.connected), v = !!g?.buttons[i]?.pressed, a = (this.gp ||= {})[i]; this.gp[i] = v; return v && !a; }
  // Direcional deslizante à esquerda, seis botões à direita, com o de saltar maior e no canto do polegar. Empurrar até a borda corre.
  ligarToque(raiz) {
    semZoom(raiz.querySelector('#tq') || raiz);
    const dir = raiz.querySelector('#tdir'), bola = dir.firstElementChild, T = this.toque; let id = null, cx = 0, cy = 0;
    const mover = (t) => { const r = dir.offsetWidth / 2; let x = (t.clientX - cx) / r, y = (t.clientY - cy) / r; const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; } bola.style.transform = `translate(${x * r * 0.55}px,${y * r * 0.55}px)`; T.esq = x < -0.32; T.dir = x > 0.32; T.sobe = y < -0.78 && Math.abs(x) < 0.5; T.baixo = y > 0.55; T.correr = Math.abs(x) > 0.86; };
    const fim = () => { id = null; bola.style.transform = ''; for (const k of ['esq', 'dir', 'sobe', 'baixo', 'correr']) T[k] = false; };
    dir.addEventListener('pointerdown', (e) => { id = e.pointerId; dir.setPointerCapture(id); const b = dir.getBoundingClientRect(); cx = b.left + b.width / 2; cy = b.top + b.height / 2; mover(e); e.preventDefault(); });
    dir.addEventListener('pointermove', (e) => { if (e.pointerId === id) mover(e); }); for (const n of ['pointerup', 'pointercancel']) dir.addEventListener(n, (e) => { if (e.pointerId === id) fim(); });
    for (const b of raiz.querySelectorAll('[data-a]')) {
      const a = b.dataset.a, solta = () => { T[a] = false; b.classList.remove('on'); };
      b.addEventListener('pointerdown', (e) => { b.setPointerCapture(e.pointerId); T[a] = true; this.pulso[a] = true; b.classList.add('on'); navigator.vibrate?.(8); e.preventDefault(); });
      for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, solta);
    }
  }
}
// O Safari do iPhone amplia a página com toque duplo ou com dois dedos, mesmo quando o CSS e o viewport pedem para não ampliar.
// Direcional e botão apertados ao mesmo tempo contam como pinça para ele. Os menus continuam rolando com um dedo.
function semZoom(controles) {
  const nao = (e) => { if (e.cancelable) e.preventDefault(); }, firme = { passive: false }; let antes = 0;
  for (const n of ['gesturestart', 'gesturechange', 'gestureend', 'dblclick']) document.addEventListener(n, nao, firme);
  for (const n of ['touchstart', 'touchmove', 'touchend']) controles.addEventListener(n, nao, firme);
  document.addEventListener('touchmove', (e) => { if (e.touches.length > 1) nao(e); }, firme);
  document.addEventListener('touchend', (e) => { const t = e.timeStamp; if (t - antes < 350 && !e.target.closest?.('button,a,input,select,summary')) nao(e); antes = t; }, firme);
}
