// O telão é uma projeção: tem ruído, perde o sinal e mostra o mundo de quem está agindo.
// Elemarzinho projeta código. Fernandinho projeta métricas de fluxo, quadro kanban e a turma da dinâmica de grupo.
import * as T from 'three';
const W = 1024, H = 474, CI = '#5ff0f2', LA = '#ffb347', BR = '#eaf2ff', AP = '#8fb0ff', FU = '#0a1896', sv = (k) => { k = k < 0 ? 0 : k > 1 ? 1 : k; return k * k * (3 - 2 * k); };
const COD = {
  parede: ['public Parede Desenhar(Tinta t)', '{', '    if (t.Nivel < 3) return Parede.Nenhuma;', '    var muro = stackalloc Tabua[15];', '    for (var i = 0; i < muro.Length; i++)', '        muro[i] = Tabua.De(i);', '    return new Parede(muro);', '}'],
  rampa: ['unsafe void Rampa(Vector2* p, int n)', '{', '    // sobe enquanto o outro planeja', '    for (var i = 0; i < n; i++)', '        p[i].Y = p[i].X * 0.61f;', '}'],
  degrau: ['int Degraus(int n) => n switch', '{', '    0 => 0,', '    1 => 1,', '    _ => Degraus(n - 1) + Degraus(n - 2),', '};'],
  riscar: ['while (true)', '{', '    var alvo = await Ler(laptop);', '    if (alvo.Carregando)', '        Marcar(alvo, forca: int.MaxValue);', '}'],
  marcar: ['[MethodImpl(AggressiveInlining)]', 'static void Marcar(ref Laptop l)', '    => l.Tela = Tela.Trincada;', '', '// sem alocar nada'],
  chute: ['$ git commit -m "kickoff sem reuniao"', '$ git push --force', '$ dotnet run -c Release', '', 'Pronto em 38 ms.'],
  mergulho: ['ponto_final:', '    mov     rax, [altura]', '    imul    rax, rax', '    add     rax, [gravidade]', '    lock xadd [dano], rax', '    ret'],
  trinca: ['Unhandled exception. OutOfMemoryException:', '   at Fernandinho.Laptop.Carregar()', '   at Fernandinho.Planilha.Abrir(int abas)', '   at Fernandinho.Reuniao.Agendar()', '', 'Core dumped.'],
};
const CHAVE = /^(public|unsafe|void|if|return|var|new|for|while|true|await|static|ref|int|switch|stackalloc|mov|imul|add|lock|xadd|ret|at|git|dotnet)$/;
export class Projecao {
  constructor() {
    // a imagem sobe sem conversão de cor, e o shader do telão converte. Pedir a conversão na subida trava o quadro por 15 a 30 ms
    const c = this.c = document.createElement('canvas'); c.width = W; c.height = H; this.g = c.getContext('2d'); this.tx = new T.CanvasTexture(c); this.tx.colorSpace = T.NoColorSpace; this.tx.anisotropy = 4; this.tx.generateMipmaps = false; this.tx.minFilter = T.LinearFilter;
    this.modo = null; this.t = 0; this.fim = 0; this.pj = 0; this.falha = 0; this.sem = 0; this.semT = 0; this.ult = -1; this.q = 0; this.fundo();
  }
  zera() { this.modo = null; this.pj = 0; this.falha = 0; this.semT = 0; this.sem = 0; }
  // prioridade: 0 golpe comum, 1 especial, 2 momento que manda na cena
  mostrar(modo, seg, prio = 0) { if (this.modo && modo !== this.modo && this.t < (prio > this.prio ? 0.25 : 2.4)) return; if (this.modo === modo) { this.fim = Math.max(this.fim, this.t + seg); return; } if (this.pj > 0.4) this.falhar(0.75); this.modo = modo; this.prio = prio; this.t = 0; this.fim = seg; this.ult = -1; }
  falhar(f) { this.falha = Math.max(this.falha, f); }
  cair(seg) { this.semT = Math.max(this.semT, seg); }
  evento(k, l) {
    const e = k.quem === 'e';
    switch (k.tipo) {
      case 'golpe': if (e) this.mostrar({ marcar: 'marcar', chute: 'chute', rasteira: 'chute', voadora: 'chute' }[k.golpe] || 'riscar', 3.2, 0); else this.mostrar({ envio: 'vazao', empurra: 'confianca', bicuda: 'turma', tampada: 'turma' }[k.golpe], 3.4, 0); break;
      case 'desenho': this.mostrar(l.e.est === 'rampaPrep' || k.que === 'rampa' ? 'rampa' : l.e.est === 'degrauPrep' ? 'degrau' : 'parede', 3.6, 1); break; case 'degrau': this.mostrar('degrau', 3.2, 1); break;
      case 'pontoFinalPrep': case 'mergulho': this.mostrar('mergulho', 2.8, 1); break; case 'abasPrep': this.mostrar('kanban', 4.2, 1); break; case 'telaCarga': this.mostrar('fluxo', 3.4, 2); break;
      case 'carregando': this.mostrar('carrega', 3, 2); this.falhar(1); break; case 'trinca': this.mostrar('trinca', 4.5, 2); this.falhar(1); break;
      case 'acerto': if (k.forte) this.falhar(0.8); break; case 'paredeQuebra': this.falhar(1); this.cair(0.45); break; case 'telaDispara': this.falhar(1); break; case 'faisca': this.falhar(0.7); break;
      case 'fimRound': this.falhar(1); this.cair(0.35); this.mostrar(k.vencedor === 'e' ? 'chute' : k.vencedor === 'f' ? 'turma' : 'kanban', 6, 2); break;
    }
  }
  passo(dt, st, l) {
    this.t += dt; if (l?.f?.carregando > 0 && this.modo === 'carrega') this.fim = this.t + 0.3; const liga = this.modo && this.t < this.fim && !st.texto ? 1 : 0; this.pj += Math.sign(liga - this.pj) * Math.min(Math.abs(liga - this.pj), dt * 3.4); if (!liga && this.pj <= 0) this.modo = null;
    this.falha *= Math.pow(0.028, dt); if (this.falha < 0.01) this.falha = 0; this.semT = Math.max(0, this.semT - dt); this.sem += ((this.semT > 0 ? 1 : 0) - this.sem) * Math.min(1, dt * 22);
    const q = Math.floor(this.t * 15); if (this.modo && this.pj > 0 && q !== this.ult) { this.ult = q; this.pintar(); this.tx.needsUpdate = true; }
  }
  fundo() { const g = this.g, d = g.createLinearGradient(0, 0, W, H); d.addColorStop(0, '#0a1cc4'); d.addColorStop(0.55, '#0814a0'); d.addColorStop(1, '#060d70'); g.globalAlpha = 1; g.fillStyle = d; g.fillRect(0, 0, W, H); g.strokeStyle = 'rgba(120,160,255,.10)'; g.lineWidth = 1; for (let x = 0; x < W; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } for (let y = 10; y < H; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); } }
  tit(s, x, y) { const g = this.g; g.fillStyle = BR; g.font = '800 30px "PJS",sans-serif'; g.textAlign = 'left'; g.fillText(s, x, y); }
  cartao(x, y, w, h, cor, k = 1) { const g = this.g; g.globalAlpha = k; g.fillStyle = cor; g.beginPath(); g.roundRect(x, y, w, h, 7); g.fill(); g.fillStyle = 'rgba(5,10,60,.55)'; g.fillRect(x + 9, y + h * 0.3, w * 0.62, 5); g.fillRect(x + 9, y + h * 0.58, w * 0.4, 5); g.globalAlpha = 1; }
  gente(x, y, s, cor, a, bra = 0, incl = 0) { const g = this.g; g.save(); g.translate(x, y); g.rotate(incl); g.scale(s, s); g.fillStyle = g.strokeStyle = cor; g.lineCap = 'round'; g.beginPath(); g.arc(0, -74, 17, 0, 7); g.fill(); g.lineWidth = 24; g.beginPath(); g.moveTo(0, -42); g.lineTo(0, -16); g.stroke(); g.lineWidth = 10; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(0, -10); g.lineTo(d * (8 + 5 * Math.sin(a + d)), 24); g.stroke(); g.beginPath(); g.moveTo(d * 8, -46); g.lineTo(d * 30, -46 - 34 * bra + 14 * (1 - bra)); g.stroke(); } g.restore(); }
  pintar() { this.fundo(); const t = this.t, m = this.modo; if (COD[m]) this.codigo(COD[m], t, m === 'trinca'); else this[m]?.(t); }
  codigo(L, t, erro) {
    const g = this.g; g.font = '700 27px "JBM","JetBrains Mono",monospace'; g.textAlign = 'left'; let n = erro ? 9999 : t * 105, y = 78 + Math.max(0, 8 - L.length) * 18, cx = 0, cy = 0; const larg = g.measureText('m').width;
    g.fillStyle = 'rgba(4,8,60,.45)'; g.beginPath(); g.roundRect(34, 28, 760, H - 56, 14); g.fill(); g.fillStyle = 'rgba(143,176,255,.5)'; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(60 + i * 22, 48, 6, 0, 7); g.fill(); }
    for (let i = 0; i < L.length; i++) { y += 41; g.fillStyle = 'rgba(143,176,255,.45)'; g.fillText(String(i + 1), 58, y); if (n <= 0) continue; const s = L[i].slice(0, Math.floor(n)); n -= L[i].length + 3; let x = 108; for (const p of s.match(/\/\/.*|"[^"]*"|\$|[A-Za-zÀ-ú_][\wÀ-ú]*|\d[\d.f]*|\s+|./g) || []) { g.fillStyle = erro ? (i ? '#ffc58a' : '#ff9d5c') : p.startsWith('//') ? '#7f97e8' : p[0] === '"' || /^\d/.test(p) ? LA : p === '$' ? LA : CHAVE.test(p) ? CI : BR; g.fillText(p, x, y); x += p.length * larg; } cx = x; cy = y; }
    if (Math.floor(t * 2.6) % 2 === 0) { g.fillStyle = CI; g.fillRect(cx + 4, cy - 23, 14, 29); }
    // memória em hexadecimal, correndo ao lado
    g.font = '700 21px "JBM",monospace'; for (let r = 0; r < 14; r++) for (let c = 0; c < 4; c++) { const v = Math.floor(Math.abs(Math.sin(r * 12.9 + c * 78.2 + Math.floor(t * (3 + (r + c) % 4)) * 3.7)) * 255); g.fillStyle = v > 205 ? LA : v > 140 ? CI : 'rgba(143,176,255,.42)'; g.fillText(v.toString(16).padStart(2, '0'), 826 + c * 44, 58 + r * 29); }
  }
  // diagrama de fluxo acumulado, com a vazão ao lado
  fluxo(t) {
    const g = this.g, X = 60, Y = 400, w = 560, h = 300, k = Math.min(1, t / 1.6), F = [['#123bd8', 1], ['#2f86ff', 0.74], [CI, 0.5], ['#f4f8ff', 0.30]]; this.tit('Fluxo acumulado', X, 62); g.save(); g.beginPath(); g.rect(X, 80, w * k, 330); g.clip();
    for (const [c, q] of F) { g.fillStyle = c; g.beginPath(); g.moveTo(X, Y); for (let i = 0; i <= 28; i++) { const u = i / 28; g.lineTo(X + u * w, Y - h * Math.min(1, u * (0.55 + 0.45 * q) * q * 1.05 + 0.03 * Math.sin(u * 13 + q * 9) + 0.12 * q)); } g.lineTo(X + w, Y); g.fill(); } g.restore();
    g.strokeStyle = BR; g.lineWidth = 3; g.beginPath(); g.moveTo(X, 90); g.lineTo(X, Y); g.lineTo(X + w, Y); g.stroke(); this.barras(680, 400, 290, 250, t, 'Vazão');
  }
  barras(X, Y, w, h, t, s) { const g = this.g; this.tit(s, X, Y - h - 46); for (let i = 0; i < 7; i++) { const v = (0.35 + 0.09 * i + 0.1 * Math.sin(i * 2.1)) * sv(t * 1.5 - i * 0.14); g.fillStyle = i === 6 ? LA : CI; g.beginPath(); g.roundRect(X + i * w / 7, Y - h * v, w / 7 - 10, h * v, 6); g.fill(); } g.strokeStyle = BR; g.lineWidth = 3; g.beginPath(); g.moveTo(X - 6, Y); g.lineTo(X + w, Y); g.stroke(); }
  vazao(t) {
    const g = this.g; this.barras(70, 400, 380, 270, t, 'Vazão'); this.tit('Tempo de ciclo', 540, 84); g.strokeStyle = 'rgba(143,176,255,.4)'; g.setLineDash([10, 9]); g.lineWidth = 3; g.beginPath(); g.moveTo(540, 210); g.lineTo(970, 210); g.stroke(); g.setLineDash([]);
    for (let i = 0; i < 34; i++) { const u = i / 34; if (u > t * 0.9) break; const y = 180 + 190 * (1 - u * 0.55) * Math.abs(Math.sin(i * 7.31)) + 20; g.fillStyle = y < 235 ? LA : CI; g.beginPath(); g.arc(548 + u * 415, Math.min(392, y), 8, 0, 7); g.fill(); } g.strokeStyle = BR; g.beginPath(); g.moveTo(534, 110); g.lineTo(534, 402); g.lineTo(972, 402); g.stroke();
  }
  kanban(t) {
    const g = this.g, N = ['A fazer', 'Fazendo', 'Feito']; for (let c = 0; c < 3; c++) { const x = 50 + c * 316; g.fillStyle = 'rgba(4,8,60,.42)'; g.beginPath(); g.roundRect(x, 30, 292, H - 60, 14); g.fill(); this.tit(N[c], x + 20, 74); }
    for (let i = 0; i < 9; i++) { const p = Math.min(2, Math.max(0, t * 0.75 - i * 0.24)), c = Math.floor(p), f = sv((p - c) * 1.6), x = 70 + (Math.min(2, c + f)) * 316, y = 96 + (i % 5) * 64 - Math.sin(f * 3.14) * 24; if (i >= 5 && p <= 0) continue; this.cartao(x, y, 252, 54, i % 3 === 0 ? '#ffd873' : i % 3 === 1 ? CI : '#dfe9ff'); }
  }
  turma(t) {
    const g = this.g; this.tit('Dinâmica de grupo', 60, 66); for (let i = 0; i < 7; i++) { const o = Math.max(0, Math.sin(t * 5.2 - i * 0.75)); this.gente(130 + i * 128, 350 - o * 46, 1.5, [CI, '#ffd873', '#dfe9ff'][i % 3], t * 5 + i, 0.2 + 0.8 * o); } g.strokeStyle = 'rgba(234,242,255,.5)'; g.lineWidth = 3; g.beginPath(); g.moveTo(50, 392); g.lineTo(974, 392); g.stroke();
  }
  // queda de confiança: um cai para trás, a turma segura
  confianca(t) {
    const g = this.g, k = sv((t - 0.35) / 0.8); this.tit('Queda de confiança', 60, 66); this.gente(470, 372, 1.9, '#ffd873', 0, 0.5 * k, -1.05 * k * (1 - 0.12 * Math.sin(Math.max(0, t - 1.15) * 9) * Math.exp(-Math.max(0, t - 1.15) * 3))); for (let i = 0; i < 3; i++) this.gente(190 + i * 82, 380, 1.5, i % 2 ? '#dfe9ff' : CI, t * 3 + i, 0.55 + 0.15 * Math.sin(t * 7 + i)); for (let i = 0; i < 3; i++) this.gente(700 + i * 100, 380, 1.5, i % 2 ? CI : '#dfe9ff', t * 5 + i, k > 0.9 ? 0.6 + 0.4 * Math.abs(Math.sin(t * 7 + i)) : 0.1); g.strokeStyle = 'rgba(234,242,255,.5)'; g.lineWidth = 3; g.beginPath(); g.moveTo(50, 420); g.lineTo(974, 420); g.stroke();
  }
  carrega(t) { const g = this.g; g.save(); g.translate(W / 2, 205); const p = Math.floor(t * 9); for (let i = 0; i < 8; i++) { g.save(); g.rotate(i * Math.PI / 4); g.fillStyle = `rgba(95,240,242,${1 - ((p - i + 80) % 8) / 9})`; g.beginPath(); g.roundRect(-11, -112, 22, 56, 11); g.fill(); g.restore(); } g.restore(); g.fillStyle = 'rgba(4,8,60,.5)'; g.beginPath(); g.roundRect(262, 376, 500, 26, 13); g.fill(); g.fillStyle = CI; g.beginPath(); g.roundRect(262, 376, 495 * Math.min(0.99, 0.7 + t * 0.25), 26, 13); g.fill(); g.fillStyle = BR; g.font = '800 30px "PJS",sans-serif'; g.textAlign = 'center'; g.fillText('99%', W / 2, 446); }
}
// quadro kanban e gráfico que aparecem dentro das janelas dele
export function telaJanela(tipo) {
  const p = Object.create(Projecao.prototype), c = document.createElement('canvas'); c.width = W; c.height = H; p.g = c.getContext('2d'); if (tipo === 'kanban') p.kanban(1.9); else p.fluxo(9); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}
