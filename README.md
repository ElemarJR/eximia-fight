# eximia FIGHT

Dois consultores de tecnologia sobem ao palco para resolver uma divergência. O Elemarzinho desenha a solução com um marcador, e o desenho vira parede, rampa e degrau. O Fernandinho já abriu o laptop, e ele dispara raios até travar carregando.

**[Jogar no navegador](https://elemarjr.github.io/eximia-fight/jogar/)** · [Página do projeto](https://elemarjr.github.io/eximia-fight/) · [Como o jogo foi pensado](docs/GAME-DESIGN.md) · [Como a luta funciona](docs/COMBATE.md) · [O prompt](docs/PROMPT-EXIMIA-FIGHT.md)

[![O palco do eximia FIGHT, com o Elemarzinho e o Fernandinho frente a frente](docs/home.jpg)](https://elemarjr.github.io/eximia-fight/)

Esta é a primeira versão. A luta, a aula, o treino e os três níveis já funcionam, ainda com bonecos simples. O [vídeo de referência](assets/video/referencia.mp4) mostra aonde o jogo quer chegar, e a [página do projeto](https://elemarjr.github.io/eximia-fight/) compara os dois, cena a cena.

## Como jogar

Aguente os ataques do laptop. Quando ele travar carregando, é a sua vez.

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
npm ci
npm test         # testes das regras da luta
npm run build    # gera o jogar/index.html
```

## Roadmap

- [x] **A luta inteira, com bonecos.** Três níveis, aula, treino e a abertura do vídeo.
- [ ] **Os personagens de verdade.** Modelos em 3D do Elemarzinho e do Fernandinho, com rosto, expressão e movimento próprios, e o desfecho do vídeo.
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
| [`jogar/`](jogar/) | O jogo montado, em um arquivo só |
| [`tools/`](tools/) | Montagem, simulação em massa e ajuste da inteligência artificial |

O Fernandinho não usa modelo de linguagem. Ele é lógica de jogo e roda no seu navegador: vê a luta com atraso, como uma pessoa, e muda de estilo quando percebe que você está se repetindo. Ele ainda perde para algumas jogadas repetidas com precisão. Se achar uma, conte nas [issues](https://github.com/ElemarJR/eximia-fight/issues).

[Resultados das partidas simuladas](docs/dados/simulacao.md) · [Recursos e licenças](docs/INVENTARIO.md)

## Sobre o projeto

Um experimento de [Elemar Jr](https://elemarjr.com/), feito com o Claude. Para levar IA à engenharia de software da sua empresa, [conheça a eximia.co](https://eximia.co/).
