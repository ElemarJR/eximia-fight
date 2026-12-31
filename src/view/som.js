// Sons e música sintetizados na hora: nenhum arquivo, nenhuma licença. Elemarzinho soa a madeira e marcador, Fernandinho soa a máquina.
import { op } from '../opcoes.js';
let A, M, Mu, mudo = false, vivo = false;
export function volumes() { if (!A) return; const t = A.currentTime; mudo = !op.som; M.gain.setTargetAtTime(mudo ? 0 : op.volume * 0.5, t, 0.02); Mu.gain.setTargetAtTime(mudo ? 0 : op.musica * 0.4, t, 0.05); }
// criar o áudio custa mais de 100 ms: fica pronto antes, calado, e o primeiro toque só o liga
export function preparar() { if (!A) { A = new AudioContext(); const c = A.createDynamicsCompressor(); c.connect(A.destination); M = A.createGain(); M.gain.value = 0; M.connect(c); Mu = A.createGain(); Mu.gain.value = 0; Mu.connect(c); volumes(); } }
export function acordar() { preparar(); vivo = true; if (A.state === 'suspended') A.resume(); }
// Silêncio curto antes do golpe grande
export function abaixar(seg) { if (!vivo || mudo) return; const t = A.currentTime, v = op.musica * 0.4; Mu.gain.cancelScheduledValues(t); Mu.gain.setTargetAtTime(v * 0.08, t, 0.03); Mu.gain.setTargetAtTime(v, t + seg, 0.08); }
// Base eletrônica discreta: 104 batidas por minuto, uma camada nova a cada round
let mus = null; const NOTA = (n) => 55 * 2 ** (n / 12), BAIXO = [0, 0, 7, 0, 3, 3, 10, 3, 5, 5, 0, 5, -2, -2, 5, 7], ARP = [12, 19, 24, 19, 15, 22, 27, 22, 17, 24, 29, 24, 10, 17, 22, 26];
function voz(f, d, tipo, v, t, corte) { const o = A.createOscillator(), g = A.createGain(), b = A.createBiquadFilter(); o.type = tipo; o.frequency.value = f; b.type = 'lowpass'; b.frequency.setValueAtTime(corte, t); b.frequency.exponentialRampToValueAtTime(corte * 0.35, t + d); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.008); g.gain.exponentialRampToValueAtTime(0.001, t + d); o.connect(b); b.connect(g); g.connect(Mu); o.start(t); o.stop(t + d + 0.02); }
function bate(t, v) { const o = A.createOscillator(), g = A.createGain(); o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.12); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.2); o.connect(g); g.connect(Mu); o.start(t); o.stop(t + 0.22); }
function chiado(t, d, v, f) { const s = A.createBufferSource(), b = A.createBiquadFilter(), g = A.createGain(); s.buffer = bufRuido(); b.type = 'highpass'; b.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + d); s.connect(b); b.connect(g); g.connect(Mu); s.start(t, Math.random() * 0.5); s.stop(t + d + 0.01); }
export function musica(camada) {
  if (!vivo) return; if (camada < 0) { clearInterval(mus?.id); mus = null; return; } if (mus) { mus.c = camada; return; }
  mus = { c: camada, n: 0, t: A.currentTime + 0.08 };
  mus.id = setInterval(() => { const m = mus, p = 60 / 104 / 4; if (!m || A.state !== 'running') return; if (m.t < A.currentTime - 0.3) m.t = A.currentTime + 0.05; while (m.t < A.currentTime + 0.18) { const i = m.n % 16, comp = Math.floor(m.n / 16) % 4, raiz = [0, 0, 3, -2][comp]; if (i % 4 === 0 && m.c >= 1) bate(m.t, 0.62); if (i % 2 === 0) voz(NOTA(BAIXO[i] * 0.5 | 0) * 2 ** (raiz / 12), 0.2, 'sawtooth', 0.26, m.t, 420); if (m.c >= 1 && i % 4 === 2) chiado(m.t, 0.05, 0.16, 7000); if (m.c >= 2) { if (i % 8 === 4) chiado(m.t, 0.14, 0.24, 1800); if (i % 2 === 1) chiado(m.t, 0.025, 0.08, 9000); voz(NOTA(ARP[i] + raiz + 12), 0.11, 'triangle', 0.11, m.t, 2600); } if (m.c >= 3 && i % 4 !== 1) voz(NOTA(ARP[(i * 5) % 16] + raiz + 24), 0.07, 'square', 0.035, m.t, 3800); m.t += p; m.n++; } }, 50);
}
function tom(f0, f1, d, tipo = 'sine', v = 0.4, at = 0) { const t = A.currentTime + at, o = A.createOscillator(), g = A.createGain(); o.type = tipo; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + d); o.connect(g); g.connect(M); o.start(t); o.stop(t + d + 0.02); }
let R; function bufRuido() { if (!R) { R = A.createBuffer(1, A.sampleRate, A.sampleRate); const c = R.getChannelData(0); for (let i = 0; i < c.length; i++) c[i] = Math.random() * 2 - 1; } return R; }
function ruido(d, f, q, v = 0.5, tipo = 'bandpass', f1) { bufRuido(); const t = A.currentTime, s = A.createBufferSource(), b = A.createBiquadFilter(), g = A.createGain(); s.buffer = R; s.loop = true; b.type = tipo; b.frequency.setValueAtTime(f, t); if (f1) b.frequency.exponentialRampToValueAtTime(f1, t + d); b.Q.value = q; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + d); s.connect(b); b.connect(g); g.connect(M); s.start(t, Math.random()); s.stop(t + d + 0.02); }
export function tocar(k) {
  if (!vivo || mudo) return; const p = 0.94 + Math.random() * 0.12;
  switch (k.tipo) {
    case 'acerto': k.forte ? (tom(150 * p, 42, 0.24, 'sine', 0.9), ruido(0.12, 900, 0.8, 0.6)) : (tom(240 * p, 90, 0.1, 'sine', 0.5), ruido(0.06, 1800, 1, 0.4)); break;
    case 'golpe': if (k.golpe === 'envio') { tom(300, 900, 0.36, 'triangle', 0.14); for (let i = 0; i < 4; i++) tom(2600 + Math.random() * 900, 1800, 0.018, 'square', 0.07, i * 0.055); } else ruido(0.12, 700 * p, 1.4, 0.18, 'bandpass', 2200); break;
    case 'envio': tom(1500, 260, 0.26, 'sawtooth', 0.2); ruido(0.2, 3000, 1, 0.2, 'bandpass', 700); break;
    case 'desenho': ruido(0.22, 3400 * p, 6, 0.4, 'bandpass', 4600); break;
    case 'paredeErguida': [0, 0.035, 0.075].forEach((a, i) => { tom((210 + i * 45) * p, 130, 0.09, 'triangle', 0.4, a); }); ruido(0.1, 520, 5, 0.6); break; case 'degrau': case 'rampa': case 'rampaErguida': tom(230 * p, 130, 0.09, 'triangle', 0.45); ruido(0.08, 620, 5, 0.6); break;
    case 'paredeBate': case 'raioParede': tom(170, 80, 0.12, 'square', 0.2); ruido(0.1, 700, 1, 0.5); break;
    case 'paredeQuebra': case 'degrausQuebram': ruido(0.5, 1200, 0.5, 0.9, 'lowpass', 200); tom(110, 40, 0.3, 'sine', 0.7); for (let i = 0; i < 9; i++) tom(300 + Math.random() * 700, 180, 0.05, 'triangle', 0.16, 0.05 + Math.random() * 0.45); break;
    case 'aba': tom(700 + Math.random() * 500, 1500, 0.05, 'triangle', 0.09); break;
    case 'telaCarga': tom(90, 620, 1.1, 'sawtooth', 0.1); break; case 'miraTrava': tom(2100, 2100, 0.05, 'square', 0.16); tom(2100, 2100, 0.05, 'square', 0.16, 0.09); break;
    case 'telaDispara': tom(62, 48, 0.75, 'sawtooth', 0.4); tom(480, 70, 0.8, 'sawtooth', 0.3); ruido(0.75, 1600, 0.6, 0.45, 'bandpass', 500); break;
    case 'carregando': [880, 698, 523].forEach((f, i) => tom(f, f, 0.14, 'triangle', 0.4, i * 0.11)); break; case 'carregou': tom(520, 1040, 0.14, 'triangle', 0.2); break;
    case 'defende': tom(620 * p, 320, 0.09, 'triangle', 0.3); ruido(0.05, 2600, 2, 0.3); break; case 'limite': tom(1300, 2200, 0.16, 'sine', 0.24); break;
    case 'voo': ruido(0.75, 420, 0.7, 0.5, 'bandpass', 2200); break; case 'giro': ruido(0.32, 1800, 2, 0.22, 'bandpass', 5200); tom(420, 1250, 0.34, 'sine', 0.12); break; case 'abre': tom(660, 660, 0.12, 'triangle', 0.22); tom(990, 990, 0.3, 'triangle', 0.2, 0.09); break; case 'arranca': ruido(0.5, 700, 0.8, 0.7, 'bandpass', 3800); tom(110, 48, 0.3, 'sine', 0.7); break;
    case 'foco': tom(620, 700, 0.03, 'triangle', 0.1); break; case 'clique': tom(900, 1300, 0.05, 'triangle', 0.25); break; case 'faisca': tom(3200, 2400, 0.7, 'sine', 0.2); tom(1800, 300, 0.5, 'sawtooth', 0.24); ruido(0.5, 5000, 0.8, 0.5, 'highpass'); break; case 'trinca': ruido(0.7, 4200, 0.7, 0.9, 'highpass'); tom(130, 30, 0.7, 'sine', 1); break;
    case 'corte': ruido(0.34, 900, 0.9, 0.55, 'bandpass', 6500); tom(180, 720, 0.26, 'sawtooth', 0.16); tom(70, 45, 0.5, 'sine', 0.8, 0.1); break; case 'quadro': tom(120, 34, 0.5, 'sine', 1); ruido(0.32, 2600, 0.6, 0.6, 'bandpass', 500); break;
    case 'guardaQuebra': tom(400, 90, 0.35, 'square', 0.3); break; case 'semTinta': tom(210, 170, 0.09, 'square', 0.14); break; case 'salto': ruido(0.1, 500, 1, 0.14, 'bandpass', 1300); break; case 'cai': tom(90, 40, 0.16, 'sine', 0.6); break;
    case 'passo': { const E = k.q === 'e'; ruido(0.05, (E ? 240 : 420) * p, 1.2, 0.05 + 0.16 * k.f, 'bandpass', E ? 120 : 260); if (k.f > 0.5) tom((E ? 96 : 120) * p, 48, 0.07, 'sine', 0.16 * k.f); break; }
    case 'fimRound': [392, 523, 659, 784].forEach((f, i) => tom(f, f, 0.22, 'triangle', 0.3, i * 0.1)); break;
  }
}
