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
    jogo.src = `assets/img/jogo-${b.dataset.i}.webp`;
    video.src = `assets/img/video-${b.dataset.i}.webp`;
    faixa.value = 50;
    corta();
  }),
);
const capitulos = document.querySelectorAll(".capitulos button");
const fotos = document.querySelectorAll(".arte img");
const legendas = document.querySelectorAll(".chamada p");
capitulos.forEach((botao, i) =>
  botao.addEventListener("click", () => {
    capitulos.forEach((item, j) => {
      item.setAttribute("aria-pressed", i === j);
      fotos[j].hidden = i !== j;
      legendas[j].hidden = i !== j;
    });
  }),
);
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
