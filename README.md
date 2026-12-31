[![eximia FIGHT — Elemarzinho enfrenta Fernandinho com um marcador e um laptop](docs/home.jpg)](https://elemarjr.github.io/eximia-fight/)

# eximia FIGHT

**Um desenha a solução. O outro já abriu o laptop.**

Escolha o seu lado. De Elemarzinho, desenhe paredes e rampas e ataque quando o laptop travar. De Fernandinho, atire de longe, feche o caminho com janelas e não deixe o laptop esquentar.

**[Jogar agora ↗](https://elemarjr.github.io/eximia-fight/jogar/)** · [Comparar vídeo e jogo](https://elemarjr.github.io/eximia-fight/#t-comp) · [Elemarzinho em 3D](https://elemarjr.github.io/elemarzinho-3d/) · [Fernandinho em 3D](https://elemarjr.github.io/fernandinho-3d/) · [Design](docs/GAME-DESIGN.md) · [Combate](docs/COMBATE.md) · [O prompt](docs/PROMPT-EXIMIA-FIGHT.md)

A primeira versão tem aula, treino e três níveis de dificuldade. O [Elemarzinho](https://github.com/ElemarJR/elemarzinho-3d) e o [Fernandinho](https://github.com/ElemarJR/fernandinho-3d) são modelos em 3D, com rosto e expressão. A ilustração da capa vem do [vídeo de referência](assets/video/referencia.mp4).

## Como jogar

| Tecla | Elemarzinho | Fernandinho |
| --- | --- | --- |
| `A` `D` `W` `S` | Andar, saltar, agachar | Andar, saltar, agachar |
| `Shift` | Correr | |
| `J` | Riscar, golpe rápido | Tampada, golpe rápido |
| `K` | Marcar, golpe forte | Empurrão, que ignora a defesa |
| `U` | Chutar | Chutar |
| `L` | Desenhar uma parede | Projétil |
| `S` + `L` | Desenhar um degrau | Barreira de janelas |
| `O` | | Raio gigante. O laptop trava depois |
| `Espaço` | Defender | Defender |

Os outros golpes estão em **Comandos**, no menu. Dá para trocar todas as teclas e jogar com controle ou no celular. Prefira um computador com aceleração gráfica.

## Rodar no seu computador

O jogo é um arquivo só. Baixe o repositório e abra `jogar/index.html` no navegador. Depois de carregar, não precisa de internet.

Para alterar o código, use Node 22 ou mais novo.

```sh
git submodule update --init   # os modelos dos personagens
npm ci
npm test         # testes das regras da luta
npm run build    # gera o jogar/index.html
npm run build -- original  # comparação local em modelos/original/jogar/
```

## Original e Fight

A publicação carrega somente os arquivos de `modelo/fight/` das revisões fixadas nos submódulos. A montagem Original é separada. O cache considera a variante, o conteúdo do GLB, o simplificador e suas dependências. As regras de combate são as mesmas.

O Fernandinho usa [a malha da arena R43](https://github.com/ElemarJR/fernandinho-3d/tree/ef8fa56e57eb36fba636e75e77ab838bbece2781/modelo/fight/r43). A R34 continua no catálogo de animações. A R43 leva para o jogo as malhas reduzidas, a armadura de 54 ossos e as expressões. O jogo calcula o movimento, a posição do notebook e o contato das mãos. A câmera e a luz da arena diferem das oito imagens do Blender.

Para regenerar o GLB, use o [Blender de origem](https://github.com/ElemarJR/fernandinho-3d/tree/6e95849f88721df4bed1992fec180dccb81d250c/modelo/r43) e as versões de bpy, NumPy e SciPy de `requirements.txt` daquela pasta. A conversão independe dos GLBs anteriores.

```sh
python3 tools/extrair-r43.py /caminho/fernandinho-r43.blend modelos/extracao
node tools/arena-r43.mjs modelos/extracao modelos/fernandinho-r43.glb
cmp modelos/fernandinho-r43.glb personagens/fernandinho-3d/modelo/fight/r43/fernandinho.glb
```

O teste da arena confere o SHA-256 do Blender registrado no GLB e exige que o HTML incorpore o arquivo do submódulo byte a byte. Para trocar a revisão, publique o GLB no personagem, atualize o submódulo e o hash esperado no teste, rode `npm run build` e depois `npm test`.

Para atualizar o catálogo de animações, use Python com NumPy, Playwright e Chrome (ou CHROME_BIN). O comando `npm run movimentos` escreve o acessório e o arquivo de poses em `modelo/fight/` de cada submódulo. Para trabalhar diretamente em um clone vizinho, execute, por exemplo, `python3 tools/gravar-movimentos.py fernandinho ../fernandinho-3d/modelo/fight`. Depois, regenere os modelos seguindo o README da variante, publique as revisões dos personagens e atualize os submódulos antes de montar o jogo.

## Roadmap

- [x] **A luta inteira, com bonecos.** Três níveis, aula, treino e a abertura do vídeo.
- [x] **O Elemarzinho de verdade.** Modelo em 3D com rosto, expressão e movimentos próprios.
- [x] **O Fernandinho de verdade.** O mesmo para ele, com o laptop nas mãos.
- [x] **Os dois lados.** Dá para jogar de Fernandinho, com tutorial próprio, contra um Elemarzinho que luta sozinho em três níveis.
- [ ] **Mais perto do vídeo.** Quadros desenhados, câmera que gira, chutes, passos com peso, menus, telão e o rosto novo do Fernandinho já entraram. Faltam fogo e raio com mais luz e quem apanha sentir o golpe. O que falta está nas [issues](https://github.com/ElemarJR/eximia-fight/issues).
- [ ] **Em breve: Gabrielzinho, o arquiteto furioso!** O [modelo em 3D](https://github.com/ElemarJR/gabrielzinho-3d) está pronto e se mexe. Faltam os golpes próprios e a entrada na luta.
- [ ] **Adversários mais espertos.** Ler melhor o salto e o mergulho, e acertar a dificuldade dos dois com gente jogando.
- [ ] **Vozes e celular.** Interjeições gravadas pelos dois e jogo fluido em telefones comuns.

## Por dentro

| Pasta | O que tem |
| --- | --- |
| [`src/sim/`](src/sim/) | As regras da luta, separadas do desenho. A mesma semente e os mesmos comandos dão sempre a mesma luta |
| [`src/data/combate.json`](src/data/combate.json) | Todos os números de golpes e recursos |
| [`src/ai/`](src/ai/) | As inteligências do Fernandinho e do Elemarzinho, e os robôs que jogam contra elas nos testes |
| [`src/view/`](src/view/) | Palco, câmera, efeitos, poses e som |
| [`personagens/`](personagens/) | O repositório oficial de cada personagem, como submódulo. [Elemarzinho](https://github.com/ElemarJR/elemarzinho-3d) e [Fernandinho](https://github.com/ElemarJR/fernandinho-3d) |
| [`jogar/`](jogar/) | O jogo montado, em um arquivo só |
| [`tools/`](tools/) | Montagem, simulação em massa e ajuste da inteligência artificial |

Os adversários não usam modelo de linguagem. São lógica de jogo e rodam no seu navegador: veem a luta com atraso, como uma pessoa, e mudam de ideia quando percebem que você está se repetindo. Eles ainda perdem para algumas jogadas repetidas com precisão. Se achar uma, conte nas [issues](https://github.com/ElemarJR/eximia-fight/issues).

Partidas simuladas: [IA do Fernandinho](docs/dados/simulacao.md) e [IA do Elemarzinho](docs/dados/simulacao-elemarzinho.md) · [Recursos e licenças](docs/INVENTARIO.md)

## Projetos irmãos

**[elemarzinho-3d](https://github.com/ElemarJR/elemarzinho-3d)** é a casa do lutador: o modelo em 3D, os arquivos para baixar e a [página para mexer com ele](https://elemarjr.github.io/elemarzinho-3d/). **[fernandinho-3d](https://github.com/ElemarJR/fernandinho-3d)** é a casa do adversário, com [página própria](https://elemarjr.github.io/fernandinho-3d/). O jogo usa os modelos direto de lá.

## Sobre o projeto

Um experimento de [Elemar Jr](https://elemarjr.com/), feito com o Claude. Para levar IA à engenharia de software da sua empresa, [conheça a eximia.co](https://eximia.co/).
