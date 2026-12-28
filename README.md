[![eximia FIGHT — Elemarzinho enfrenta Fernandinho com um marcador e um laptop](docs/home.jpg)](https://elemarjr.github.io/eximia-fight/)

# eximia FIGHT

**Um desenha a solução. O outro já abriu o laptop.**

Você controla o Elemarzinho. Desenhe uma parede para bloquear os raios do Fernandinho. Quando o laptop travar, avance e ataque.

**[Jogar agora ↗](https://elemarjr.github.io/eximia-fight/jogar/)** · [Comparar vídeo e jogo](https://elemarjr.github.io/eximia-fight/#t-comp) · [Elemarzinho em 3D](https://elemarjr.github.io/elemarzinho-3d/) · [Design](docs/GAME-DESIGN.md) · [Combate](docs/COMBATE.md) · [O prompt](docs/PROMPT-EXIMIA-FIGHT.md)

A primeira versão tem aula, treino e três níveis de dificuldade. O Elemarzinho já é o [modelo em 3D](https://github.com/ElemarJR/elemarzinho-3d) dele, com rosto e expressão. O Fernandinho ainda é um boneco simples. A ilustração da capa vem do [vídeo de referência](assets/video/referencia.mp4).

## Como jogar

| Ação | Tecla |
| --- | --- |
| Andar, saltar, agachar | `A` `D` `W` `S` |
| Correr | `Shift` |
| Riscar, golpe rápido | `J` |
| Marcar, golpe forte | `K` |
| Desenhar uma parede | `L` |
| Defender | `Espaço` |

As outras construções estão em **Comandos**, no menu. Dá para trocar todas as teclas e jogar com controle ou no celular. Prefira um computador com aceleração gráfica.

## Rodar no seu computador

O jogo é um arquivo só. Baixe o repositório e abra `jogar/index.html` no navegador. Depois de carregar, não precisa de internet.

Para alterar o código, use Node 22 ou mais novo.

```sh
git submodule update --init   # os modelos dos personagens
npm ci
npm test         # testes das regras da luta
npm run build    # gera o jogar/index.html
npm run movimentos   # grava os golpes no modelo oficial do Elemarzinho
```

## Roadmap

- [x] **A luta inteira, com bonecos.** Três níveis, aula, treino e a abertura do vídeo.
- [x] **O Elemarzinho de verdade.** Modelo em 3D com rosto, expressão e movimentos próprios.
- [ ] **O Fernandinho de verdade.** O mesmo para ele, e o desfecho do vídeo.
- [ ] **Um Fernandinho mais esperto.** Ler melhor o salto e o mergulho, e acertar a dificuldade com gente jogando.
- [ ] **Vozes e celular.** Interjeições gravadas pelos dois e jogo fluido em telefones comuns.
- [ ] **Em aberto:** jogar com o Fernandinho.

## Por dentro

| Pasta | O que tem |
| --- | --- |
| [`src/sim/`](src/sim/) | As regras da luta, separadas do desenho. A mesma semente e os mesmos comandos dão sempre a mesma luta |
| [`src/data/combate.json`](src/data/combate.json) | Todos os números de golpes e recursos |
| [`src/ai/`](src/ai/) | O Fernandinho e os robôs que jogam contra ele nos testes |
| [`src/view/`](src/view/) | Palco, câmera, efeitos, poses e som |
| [`personagens/`](personagens/) | O repositório oficial de cada personagem, como submódulo. Por enquanto, o [Elemarzinho](https://github.com/ElemarJR/elemarzinho-3d) |
| [`jogar/`](jogar/) | O jogo montado, em um arquivo só |
| [`tools/`](tools/) | Montagem, simulação em massa e ajuste da inteligência artificial |

O Fernandinho não usa modelo de linguagem. Ele é lógica de jogo e roda no seu navegador: vê a luta com atraso, como uma pessoa, e muda de estilo quando percebe que você está se repetindo. Ele ainda perde para algumas jogadas repetidas com precisão. Se achar uma, conte nas [issues](https://github.com/ElemarJR/eximia-fight/issues).

[Resultados das partidas simuladas](docs/dados/simulacao.md) · [Recursos e licenças](docs/INVENTARIO.md)

## Projeto irmão

**[elemarzinho-3d](https://github.com/ElemarJR/elemarzinho-3d)** é a casa do lutador: o modelo em 3D, os arquivos para baixar e a [página para mexer com ele](https://elemarjr.github.io/elemarzinho-3d/). O jogo usa o modelo direto de lá.

## Sobre o projeto

Um experimento de [Elemar Jr](https://elemarjr.com/), feito com o Claude. Para levar IA à engenharia de software da sua empresa, [conheça a eximia.co](https://eximia.co/).
