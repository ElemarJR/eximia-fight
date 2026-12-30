const tela = document.getElementById("tela"),
  faixa = tela.querySelector("input"),
  [jogo, video] = tela.querySelectorAll("img"),
  cenas = document.querySelectorAll(".cenas button");
const corta = () => tela.style.setProperty("--c", faixa.value + "%");
faixa.addEventListener("input", corta);
corta();
cenas.forEach((b) =>
  b.addEventListener("click", () => {
    cenas.forEach((x) => x.setAttribute("aria-pressed", x === b));
    jogo.src = `assets/img/jogo-${b.dataset.i}.webp?v=fight`;
    video.src = `assets/img/video-${b.dataset.i}.webp`;
    faixa.value = 50;
    corta();
  }),
);
const capitulos = document.querySelectorAll(".capitulos button");
const fotos = document.querySelectorAll(".arte img");
const legendas = document.querySelectorAll(".chamada p");
const percurso = document.querySelector(".percurso");
const abertura = percurso.querySelector(".abre");
const reduzir = matchMedia("(prefers-reduced-motion: reduce)");
const ultimo = capitulos.length - 1;
let distancia = 0;
let atual = -1;
let posicao = -1;

function mostrar(indice) {
  if (atual === indice) return;
  atual = indice;
  capitulos.forEach((botao, i) => {
    botao.setAttribute("aria-pressed", i === indice);
    for (const camada of [fotos[i], legendas[i]]) {
      camada.hidden = !distancia && i !== indice;
      camada.setAttribute("aria-hidden", i !== indice);
    }
  });
}

function desenhar() {
  if (!distancia) return;
  const progresso = Math.max(
    0,
    Math.min(1, -percurso.getBoundingClientRect().top / distancia),
  );
  if (posicao === progresso) return;
  posicao = progresso;
  // Deixa a última cena em repouso antes de liberar a abertura.
  const passo = progresso * (ultimo + 0.32);
  mostrar(Math.min(ultimo, Math.round(passo)));
  abertura.style.setProperty("--percurso", progresso);
  fotos.forEach((foto, i) => {
    const deslocamento = i - passo;
    const d = Math.abs(deslocamento);
    const opacidade = Math.min(1, Math.max(0, (0.76 - d) / 0.52));
    foto.style.opacity = opacidade;
    legendas[i].style.opacity = Math.min(1, Math.max(0, (0.5 - d) / 0.19));
    if (opacidade) {
      foto.style.transform = `translate3d(${deslocamento * 12}%,${deslocamento * 6}%,0) scale(${1 - deslocamento * 0.09})`;
      legendas[i].style.transform = `translateY(${deslocamento * 65}%)`;
    }
    capitulos[i].style.setProperty(
      "--avanco",
      Math.max(
        0,
        Math.min(
          1,
          i === 0
            ? passo * 2
            : i === ultimo
              ? (passo - ultimo + 0.5) / 0.82
              : passo - i + 0.5,
        ),
      ),
    );
  });
}

function configurar() {
  const animar = !reduzir.matches && abertura.offsetHeight <= innerHeight + 2;
  percurso.classList.toggle("parallax", animar);
  distancia = animar ? percurso.offsetHeight - abertura.offsetHeight : 0;
  const anterior = atual;
  posicao = atual = -1;
  if (distancia) desenhar();
  else {
    for (const camada of [...fotos, ...legendas]) {
      camada.style.removeProperty("opacity");
      camada.style.removeProperty("transform");
    }
    mostrar(Math.max(0, anterior));
  }
}

capitulos.forEach((botao, i) =>
  botao.addEventListener("click", () => {
    if (!distancia) return mostrar(i);
    const inicio = scrollY + percurso.getBoundingClientRect().top;
    window.scrollTo({
      top: inicio + (distancia * i) / (ultimo + 0.32),
      behavior: "smooth",
    });
  }),
);
configurar();
new ResizeObserver(configurar).observe(abertura);
reduzir.addEventListener("change", configurar);
window.addEventListener("resize", configurar);
window.addEventListener("scroll", desenhar, { passive: true });

const dialogo = document.querySelector("dialog");
const cinema = document.querySelector("#cinema");
const filme = cinema.querySelector("video");
document.querySelector("#assistir").addEventListener("click", (event) => {
  event.preventDefault();
  dialogo.append(filme);
  dialogo.showModal();
  filme.play().catch(() => {
    /* Os controles nativos seguem disponíveis. */
  });
});
dialogo.addEventListener("click", (event) => {
  if (event.target !== filme) dialogo.close();
});
dialogo.addEventListener("close", () => {
  filme.pause();
  cinema.append(filme);
});

function mudarCapitulo(direcao) {
  const ativo = Array.from(capitulos).findIndex(
    (botao) => botao.getAttribute("aria-pressed") === "true",
  );
  const proximo =
    capitulos[(ativo + direcao + capitulos.length) % capitulos.length];
  proximo.click();
  return proximo;
}
document.querySelector(".capitulos").addEventListener("keydown", (evento) => {
  if (evento.key === "ArrowLeft" || evento.key === "ArrowRight") {
    evento.preventDefault();
    mudarCapitulo(evento.key === "ArrowLeft" ? -1 : 1).focus();
  }
});
const arte = document.querySelector(".arte");
let inicio;
arte.addEventListener("pointerdown", (evento) => {
  if (evento.isPrimary && evento.pointerType !== "mouse") inicio = evento;
});
arte.addEventListener("pointercancel", () => (inicio = null));
arte.addEventListener("pointerup", (evento) => {
  if (inicio?.pointerId !== evento.pointerId) return;
  const dx = evento.clientX - inicio.clientX,
    dy = evento.clientY - inicio.clientY;
  inicio = null;
  if (Math.abs(dx) > Math.max(40, Math.abs(dy))) mudarCapitulo(dx < 0 ? 1 : -1);
});
