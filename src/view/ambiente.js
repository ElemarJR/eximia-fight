// Luz viva do palco: energia que o laptop puxa da rede, refletores que falham, luminárias que balançam e um clima por round.
// As falhas piscam só em refletores isolados. A luz geral muda devagar, para não haver clarão de tela inteira.
const sv = (k) => { k = k < 0 ? 0 : k > 1 ? 1 : k; return k * k * (3 - 2 * k); }, h = (n) => { const x = Math.sin(n * 91.7) * 43758.5; return x - Math.floor(x); };
const CLIMA = [{ geral: 1, quente: 1, azul: 1, gira: 0.25 }, { geral: 0.94, quente: 0.85, azul: 1.22, gira: 1 }, { geral: 0.84, quente: 1.28, azul: 0.8, gira: 0.6 }];
export class Ambiente {
  constructor() { this.t = 0; this.en = 1; this.falhas = [0, 0, 0, 0]; this.quente = [1, 1, 1, 1]; this.geral = this.azul = 1; this.gira = 0.25; this.ba = 0; this.bv = 0; this.pend = 0; this.prox = 7; this.apaga = 0; }
  zera() { this.en = 1; this.falhas.fill(0); this.apaga = 0; }
  falhar(seg, quais) { for (const i of quais ?? [0, 1, 2, 3]) this.falhas[i] = Math.max(this.falhas[i], seg * (0.7 + 0.6 * h(this.t + i))); }
  evento(k) {
    switch (k.tipo) {
      case 'acerto': if (k.forte) { this.falhar(0.5, [Math.floor(h(this.t) * 4)]); this.bv += 1.1; } break;
      case 'paredeQuebra': case 'telaFim': this.falhar(1.3); this.bv += 3.4; break; case 'carregando': this.falhar(1.6, [2, 3]); break; case 'trinca': this.falhar(1.5); this.apaga = 0.9; this.bv += 2.4; break;
      case 'mergulhoChao': this.bv += 1.2; break; case 'fimRound': if (k.motivo === 'nocaute') { this.apaga = 1.1; this.falhar(1.4); this.bv += 2.8; } break; case 'faisca': this.falhar(0.8); this.bv += 1.4; break;
    }
  }
  passo(dt, l, st, calmo, luta) {
    this.t += dt; const C = CLIMA[Math.min(2, (l?.partida?.round || 1) - 1)], f = l?.f; let alvo = 1; if (luta && f) { if (f.est === 'tela') alvo = f.t < 70 ? 1 - 0.58 * sv(f.t / 60) : 0.52; else if (l.raio) alvo = 0.52; else if (f.carregando > 0) alvo = 0.8; } this.apaga = Math.max(0, this.apaga - dt); if (this.apaga > 0.25) alvo = Math.min(alvo, 0.4);
    this.en += (alvo - this.en) * Math.min(1, dt * (alvo < this.en ? 4.5 : 2.2)); const k = Math.min(1, dt * 2), G = luta ? C : CLIMA[0]; this.geral += (G.geral * (0.62 + 0.38 * this.en) * (st.critico ? 0.93 : 1) - this.geral) * Math.min(1, dt * 5); this.azul += (G.azul * (0.25 + 0.75 * this.en) - this.azul) * Math.min(1, dt * 5); this.gira += (G.gira - this.gira) * k;
    // de vez em quando um refletor falha sozinho. Com pouca vida, mais vezes
    if (luta && this.t > this.prox) { this.prox = this.t + (st.critico ? 2.5 : 8) + h(this.t) * 6; this.falhar(0.7, [Math.floor(h(this.t * 3) * 4)]); }
    for (let i = 0; i < 4; i++) { this.falhas[i] = Math.max(0, this.falhas[i] - dt); const b = Math.floor(this.t * 13 + i * 3.3), pisca = this.falhas[i] > 0 && !calmo ? (h(b + i * 17) > 0.45 ? 1 : 0.12) : this.falhas[i] > 0 ? 0.6 : 1; this.quente[i] = G.quente * this.en * pisca; }
    // luminárias: uma mola só, com atraso diferente em cada uma
    const n = Math.max(1, Math.ceil(dt / 0.01)); for (let i = 0; i < n; i++) { const d = dt / n; this.bv += (-this.ba * 9 - this.bv * 0.55) * d; this.ba += this.bv * d; } this.ba = Math.max(-0.5, Math.min(0.5, this.ba));
  }
}
