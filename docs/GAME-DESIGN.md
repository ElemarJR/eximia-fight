# eximia FIGHT: Game Design

**Elemarzinho contra Fernandinho.** Jogo de luta para navegador, um contra um, visto de lado.

Este documento define conceito, personagens, regras gerais, IA e direção artística. Os números de cada golpe estão em `COMBATE.md`. Se os dois divergirem em um número, vale o `COMBATE.md`.

## Sumário

1. O jogo em uma página
2. As referências e o que cada uma decide
3. Pilares
4. Tom e humor
5. Personagens
6. Combate em resumo
7. A inteligência artificial do Fernandinho
8. Estrutura da partida
9. Direção artística
10. Som
11. Contrato dos modelos 3D
12. Acessibilidade
13. Restrições técnicas
14. Escopo e etapas
15. Decisões em aberto

---

## 1. O jogo em uma página

Dois consultores de tecnologia e negócios sobem ao palco para resolver uma divergência. Um desenha a solução. O outro já abriu o laptop.

**Elemarzinho** luta com um marcador. O que ele risca vira madeira: parede, rampa, degrau. **Fernandinho** luta com um laptop. Dispara raios, empilha janelas e bloqueia com a tampa, até o laptop travar carregando.

| Item | Definição |
|---|---|
| Gênero | Luta lateral, com construção de cenário |
| Jogador | Controla o Elemarzinho |
| Lados | O jogador escolhe Elemarzinho ou Fernandinho. A IA controla o outro |
| Partida | Melhor de três rounds, de 2 a 4 minutos no total |
| Plataforma | Navegador, em computador e celular |
| Visual | Personagens e palco em 3D. Impactos decisivos em desenho 2D |
| Público | Quem trabalha com tecnologia e negócios, jogue ou não jogos de luta |

**O que o jogador faz:** sobrevive aos ataques do laptop com o que desenha, espera o laptop travar e chega a tempo de punir.

---

## 2. As referências e o que cada uma decide

| Referência | O que decide |
|---|---|
| **Vídeo de luta** (30,5 s) | Mecânicas, ritmo, efeitos, linguagem dos impactos e desfecho |
| **Ficha do Elemarzinho** | Proporções da versão Original |
| **Ficha do Fernandinho** | Proporções da versão Original |
| **Arte do palco** | Nome do jogo, cenário, luz e enquadramento |

**Duas versões.** Original segue as fichas de origem. Fight, usada na arena, segue o vídeo. Como proporção de referência, a cabeça do Elemarzinho passa de cerca de 28% para 35% da altura, e a do Fernandinho de 34% para 41%, incluindo a franja. Os quadros 48, 187, 198, 216, 315, 390, 589 e 702 (24 fps, a partir do zero) ajudam a verificar escala, expressão e contato. Os desenhos de impacto são referências para quadros especiais.

O que o vídeo ensina, em cinco pontos:

1. **Cada lado tem uma cor.** Tudo que é do Elemarzinho é dourado e madeira. Tudo que é do Fernandinho é ciano.
2. **O ataque grande tem preço.** Depois do raio, o laptop carrega.
3. **A primeira tentativa falha.** O golpe defendido vira contra-ataque. A vitória vem na segunda.
4. **O impacto muda de linguagem.** O choque e o golpe final viram desenho 2D com traço grosso.
5. **Ninguém sai humilhado.** O derrotado ri e faz sinal de positivo.

---

## 3. Pilares

Toda decisão futura passa por estes quatro.

**1. Desenhar é lutar.** O marcador é arma, escudo e escada. Se uma situação puder ser resolvida com desenho, essa deve ser uma boa solução.

**2. Esperar a brecha.** Bater sem parar não vence. O jogo recompensa quem aguenta o ataque e age no travamento.

**3. Ler sem legenda.** Todo perigo é entendido por cor, forma e som. O texto na tela é mínimo.

**4. Rivalidade entre amigos.** A disputa é séria e a relação é boa. Vale para golpes, falas e desfecho.

---

## 4. Tom e humor

O humor vem do trabalho de consultoria, aplicado com seriedade a uma luta.

| Elemento comum | No jogo |
|---|---|
| Barra de vida | Credibilidade |
| Round 1, 2 e 3 | Diagnóstico, Proposta, Entrega |
| "Lutem!" | "Pauta aberta!" |
| Nocaute | "Parecer final!" |
| Vitória sem perder vida | "Sem ressalvas!" |
| Fim do tempo | "Acabou o prazo!" |
| Dificuldades | Júnior, Pleno, Sênior |

**Falas de abertura (exemplos)**

- Elemarzinho: "Posso só fazer um desenho rápido?"
- Fernandinho: "Já está pronto. Só falta carregar."

**Falas de vitória (exemplos)**

- Elemarzinho: "Eu tinha desenhado isso."
- Fernandinho: "Mando o resumo por e-mail."

**Limites**

- A piada é sobre a situação de trabalho. Nunca sobre o corpo, a idade ou a competência de alguém.
- Nenhum cliente, concorrente ou pessoa real é citado.
- Não há sangue nem ferimento. O estrago aparece no cabelo, no laptop e no cenário.
- Os dois são bons no que fazem. O jogo não diz que desenhar é melhor que usar o computador.

---

## 5. Personagens

### 5.1 Elemarzinho

| Item | Definição |
|---|---|
| Papel | Personagem do jogador |
| Ideia | Entende o problema desenhando, e o desenho vira coisa |
| Arma | Marcador grande, preto com pontas âmbar |
| Luta | Aproximação, construção e golpe na hora certa |
| Força | Muda o terreno. Tem resposta para quase tudo |
| Fraqueza | Não alcança de longe. Sem Tinta, perde a defesa e as construções |
| Forma | Curvas, arcos, madeira com veio aparente |
| Cor | Dourado e âmbar |

**Aparência (ficha 01)**

- **Totalmente careca.** Nenhum cabelo nas laterais nem na nuca, em nenhum estado, nem nos quadros 2D.
- Óculos pretos de armação grossa. Nunca caem nem quebram.
- Camiseta cinza-chumbo, jeans azul-escuro, tênis preto de sola branca.

**Personalidade em movimento**

- Parado: gira o marcador entre os dedos e observa.
- Ao notar o laptop travado: ergue as sobrancelhas e sorri (q178–192 e q529 do vídeo). É também um aviso para o jogador.
- Ao desenhar: corpo baixo, passada larga, braço esticado até o chão.
- Ao vencer: guarda o marcador, vira de costas e sai andando.

### 5.2 Fernandinho

| Item | Definição |
|---|---|
| Papel | Jogador ou adversário, conforme o lado escolhido |
| Ideia | Tem ferramenta para tudo e usa todas ao mesmo tempo |
| Arma | Laptop cinza |
| Luta | Controle de distância, pressão e contra-ataque |
| Força | Alcance, dano alto e o único golpe que ignora a defesa |
| Fraqueza | O laptop trava. Sem ele, não ataca nem defende |
| Forma | Retas, retângulos, luz |
| Cor | Ciano |

**Aparência (ficha 02)**

- Cabelo castanho volumoso, com franja. **É o medidor de humor dele:** arrumado no início, bagunçado com metade da vida, arrepiado e com faíscas na derrota.
- Polo azul-marinho com dois botões, calça cáqui, tênis branco.
- Rosto alongado, queixo marcado, olhos azuis.

**Personalidade em movimento**

- Parado: digita com uma mão e olha por cima da tela.
- Ao atacar: sorriso largo e confiante, iluminado pela tela.
- Em Carregando: aperta teclas, sacode o laptop, olha para o adversário e para a tela. Não adianta nada.
- Ao perder: senta no chão, ri e faz sinal de positivo.

### 5.3 O contraste entre os dois

| | Elemarzinho | Fernandinho |
|---|---|---|
| Recurso | Tinta: começa cheia e se gasta | Processamento: começa vazio e transborda |
| Quando o recurso falha | Fica sem opções | Fica exposto |
| Distância preferida | Perto, ou por cima | Longe |
| Relação com o cenário | Constrói | Ocupa e destrói |
| Momento de maior risco | Enquanto desenha | Depois do ataque grande |

---

## 6. Combate em resumo

Regras completas, tempos e danos em `COMBATE.md`.

### 6.1 O ciclo

1. **Pressão.** Fernandinho ataca de longe e o laptop esquenta.
2. **Resposta.** O jogador escolhe: parede, rampa, salto, rolamento ou defesa.
3. **Travamento.** O laptop chega ao limite e carrega por 2 ou 3 segundos.
4. **Punição.** O jogador escolhe entre o dano garantido de perto e o golpe alto, que vale quase o dobro e pode chegar tarde.

### 6.2 Habilidades

| Elemarzinho | O que faz |
|---|---|
| **Riscar** | Sequência rápida de três golpes |
| **Marcar** | Golpe forte e lento |
| **Escopo Fechado** | Parede de madeira que segura raios |
| **Caminho Crítico** | Rampa que cresce sob os pés |
| **Passo a Passo** | Degraus, um por toque |
| **Ponto Final** | Mergulho com o marcador. Custa 1 de Tinta |

| Fernandinho | O que faz |
|---|---|
| **Tampada** | Golpe curto com o laptop fechado |
| **Envio Rápido** | Raio veloz, em linha reta |
| **Muitas Abas** | Barreira de oito janelas |
| **Tampa Fechada** | Defesa, também por cima |
| **Empurra Pauta** | Empurrão que ignora a defesa |
| **Tela Cheia** | Raio gigante. Sempre trava o laptop depois |

### 6.3 Três decisões que definem o jogo

**Não há barra de especial.** O golpe mais forte do Elemarzinho é uma situação: laptop travado, jogador no alto, tempo certo. É o final do vídeo, e o jogador precisa montá-lo.

**Defender custa.** Os dois gastam recurso ao bloquear. Ficar parado nunca é seguro por muito tempo.

**A vantagem fica visível no objeto.** A tela trincada continua trincada até o fim do round, e o laptop passa a travar mais cedo.

### 6.4 Controles

Quatro botões e as direções. Nenhum comando exige sequência complexa.

| Botão | Teclado | Ação |
|---|---|---|
| Riscar | J | Golpe leve |
| Marcar | K | Golpe forte. No ar, Ponto Final |
| Desenhar | L | Parado: parede. Com frente: rampa. Com baixo: degrau |
| Defender | Espaço | Bloqueio. Com direção: rolamento |

---

## 7. A inteligência artificial do Fernandinho

### 7.1 Princípios

- **Joga pelas mesmas regras.** Mesmos custos, mesmos tempos, mesma vida em todas as dificuldades.
- **Não lê o controle do jogador.** Enxerga o que está na tela, com atraso.
- **Erra de forma humana.** Escolhe mal ou chega tarde. Não fica parado de graça.
- **Roda no próprio navegador.** É lógica de jogo, sem modelo de linguagem e sem internet. Um LLM não responde em 14 ticks e tornaria os testes imprevisíveis.

### 7.2 Como decide

A cada 6 ticks, se estiver livre para agir, ou assim que se solta de um golpe ou de uma defesa:

1. Lê a situação como ela estava alguns ticks atrás, conforme a dificuldade.
2. Dá nota a cada ação possível, considerando distância, recurso dos dois, construções em pé e vida.
3. Soma o ajuste de personalidade e o de memória.
4. Sorteia entre as três melhores, com peso maior para a primeira.
5. Aplica a chance de erro da dificuldade.

### 7.3 Preferências por situação

| Situação | Preferência | Evita |
|---|---|---|
| Longe (mais de 6 u) | Envio Rápido, Tela Cheia | Empurra Pauta |
| Médio (2,5 a 6 u) | Muitas Abas, recuar, Envio Rápido | Tela Cheia |
| Perto (menos de 2,5 u) | Tampada, Empurra Pauta, Tampa Fechada | Envio Rápido |
| Parede em pé | Aproximar e empurrar, ou esperar cair | Gastar raios à toa |
| Jogador na defesa | Recuar e espalhar janelas, ou empurrar | Tampada repetida |
| Jogador no topo da rampa | Tela Cheia | Muitas Abas |
| Jogador mergulhando | Tampa Fechada | Ficar parado |
| Jogador sem Tinta | Tela Cheia, Empurra Pauta | Recuar |
| Processamento em 6 ou 7 | Recuar e esfriar | Qualquer ataque de laptop |
| Carregando | Fugir para o lado mais distante, saltar | – |

### 7.4 Personalidade

- **Gosta de mostrar.** Com vantagem de vida, a nota da Tela Cheia sobe 30%. É a brecha que o jogador aprende a esperar.
- **Não aceita ficar encurralado.** Com as costas na borda, empurra ou salta para trocar de lado.
- **Fica apressado no fim.** Com menos de 25% de vida, ataca mais e esfria menos.

### 7.5 Memória

Ele guarda as últimas 12 escolhas do jogador no round e muda as notas em até 30%.

- Muita parede: passa a se aproximar e empurrar.
- Muito salto: passa a esperar com a Tampa Fechada.
- Muito rolamento: atrasa o segundo ataque.

**Aprende apanhando.** No Pleno e no Sênior, a ação que ele fazia ao levar um golpe perde força no resto do round, e a que acertou recupera. Vale para qualquer repetição do jogador, não só para as três acima.

**Não fica parado.** Há um limite de tempo sem fazer nada: 86 ticks no Júnior, 55 no Pleno e 45 no Sênior. E quanto mais tempo passa sem atacar, mais peso os ataques ganham.

### 7.6 Dificuldade

| | Júnior | Pleno | Sênior |
|---|---|---|---|
| Atraso para reagir | 30 t (0,50 s) | 22 t (0,37 s) | 14 t (0,23 s) |
| Chance de erro | 35% | 20% | 7% |
| Cuidado com o Processamento | Nenhum: trava com frequência | Recua em 6, na maioria das vezes | Recua sempre em 6 |
| Memória | Desligada | 80% do efeito | Efeito completo |
| Defesa contra o mergulho | Rara, 22% | 82%, se houver tempo | 87%, se houver tempo |
| Pressão após o empurrão | Não faz | Às vezes | Sempre |

O Sênior reage em 14 ticks, próximo do limite humano. Os golpes de Riscar são mais rápidos que isso: contra eles, só pode se defender por previsão, como uma pessoa faria.

**Metas para calibrar:** jogador novo vence o Júnior em até 3 tentativas. Contra o Sênior, um jogador experiente vence cerca de metade das partidas.

---

## 7-B. A inteligência artificial do Elemarzinho

Vale para ela tudo o que está em 7.1. O jeito de pensar é outro, porque ele luta de perto: em vez de dar nota a cada botão, escolhe uma **jogada** e vai até o fim dela.

1. Reconhece a situação: longe, médio, perto, encurralado, adversário na defesa, exposto, caído, com o laptop travado, ou barreira no caminho.
2. Sorteia uma jogada pelos pesos do nível. São cerca de trinta, de "finge a entrada e recua" a "dois degraus e Ponto Final".
3. Reage ao que vê começar: projétil, raio gigante, empurrão, golpe de perto e janelas.
4. Lembra dos últimos 14 gestos do jogador e do resultado de cada jogada. O que deu certo ganha peso, o que custou vida perde.
5. Entre uma jogada e outra, não espera parado: mede a distância com passos curtos.

| | Júnior | Pleno | Sênior |
|---|---|---|---|
| Vê com atraso de | 30 ticks | 22 ticks | 14 ticks |
| Escolhe ao acaso | 35% | 19% | 5% |
| Lembra do jogador | Não | Em parte | Sim |

Pesos em `src/data/ia-elemarzinho.json`. Medição: `node tools/simular-elemarzinho.mjs`. Ajuste: `node tools/treinar-elemarzinho.mjs`.

---

## 8. Estrutura da partida

### 8.1 Fluxo

1. **Tela inicial.** O palco vazio, com "eximia FIGHT" no telão. Botão de jogar e escolha de dificuldade.
2. **Entrada.** Refaz os 3 primeiros segundos do vídeo: alto da treliça, mergulho até a vista lateral, Fernandinho gira e abre o laptop, Elemarzinho se agacha e arranca visto por trás. Dura 3,5 s e pode ser pulada.
3. **Rounds.** 60 segundos cada. Vence quem ganhar dois.
4. **Entre rounds.** 3 segundos, com o placar no telão.
5. **Desfecho.** O vencedor sai de costas. O derrotado ri e faz o sinal.
6. **Resultado.** Placar, tempo, travamentos provocados, telas trincadas. Botões de revanche e de compartilhar.

**Fim do tempo:** vence quem tiver mais Credibilidade. Se empatar, o round se repete.

### 8.2 Primeira partida

O jogador aprende em quatro momentos, com ícones de botão e sem tela de instruções. O tempo desacelera até ele responder.

| Momento | Situação criada pela IA | O que se aprende |
|---|---|---|
| 1 | Um Envio Rápido lento, de longe | Desenhar faz parede |
| 2 | Uma barreira de janelas | Correr e saltar passa por cima |
| 3 | Um golpe de perto, em câmera quase parada | Defender segura |
| 4 | O laptop trava, de perto | Esse é o momento de bater |

Nas três primeiras vezes em que ele carrega a Tela Cheia, um ícone mostra uma resposta possível: parede, se houver Tinta, ou defesa.

O Ponto Final alto não é ensinado ali. Aparece como dica na tela de resultado, com uma animação curta. Na derrota, a tela de resultado mostra o golpe que mais tirou vida e como responder a ele.

### 8.3 Modos

| Modo | Versão |
|---|---|
| Duelo contra a IA | Primeira |
| Treino livre, com caixas de contato visíveis | Primeira |
| Fernandinho jogável, contra a IA do Elemarzinho | Pronto em 30/12/2026 |
| Dois jogadores no mesmo computador | Depois |
| Outros palcos e consultores | Depois |

---

## 9. Direção artística

### 9.1 A regra principal

**O palco é azul. O que importa brilha em dourado ou ciano.** Se um elemento novo não for do Elemarzinho nem do Fernandinho, ele fica azul, cinza ou branco.

| | Elemarzinho | Fernandinho |
|---|---|---|
| Traço | Curvo, orgânico, com espessura variável | Reto, geométrico, com espessura constante |
| Matéria | Madeira sólida, com borda incandescente | Luz translúcida, com borda de janela |
| Surgimento | Risca, brilha, endurece | Acende, multiplica |
| Destruição | Racha e estilhaça | Pisca e apaga |

As duas cores nunca são a única pista: forma e som sempre acompanham.

### 9.2 Paleta

Valores aproximados, medidos nas referências e arredondados.

| Uso | Cor |
|---|---|
| Telão, azul principal | `#022FEF` |
| Telão, azul profundo | `#0017C1` |
| Formas claras do telão | `#399BFD` |
| Ciano do telão | `#00D1F9` |
| Linhas do piso | `#9EE3FB` |
| Piso | `#3E457E` |
| Fundo e estrutura | `#0A091D` |
| Luz quente no piso | `#FDD59C` |
| **Raio e janelas (Fernandinho)** | `#5DEEF7` |
| Tela do laptop em Carregando | `#03253D` |
| **Madeira na sombra (Elemarzinho)** | `#AF5716` |
| **Madeira na luz (Elemarzinho)** | `#F2964C` |
| **Traço incandescente (Elemarzinho)** | `#FFC020`, a ajustar no motor com brilho |

O ciano aparece no telão e nos ataques. Para não confundir, o telão fica 35% mais escuro durante a luta e volta ao normal na entrada, entre rounds e no desfecho.

### 9.3 O palco

Segue a arte de referência.

- **Telão** central, com o X grande à esquerda, formas arredondadas à direita e "eximia FIGHT".
- **Texto do telão:** só na tela inicial, na entrada e entre rounds. Durante a luta ficam apenas as formas, como no vídeo.
- **Piso** escuro em placas, com o círculo de luz recortado nas laterais e a borda frontal acesa.
- **Duas treliças** com dois refletores quentes cada, caixas de som, luminárias pendentes e painéis acústicos com luz azul por trás.
- **Profundidade em camadas:** fundo e telão, treliças, linha de luta, borda do palco.

**O palco reage à luta**

| Evento | Reação |
|---|---|
| Tela Cheia sem acertar | Ondas circulares no telão |
| Raio no chão | Rachadura escura que fica até o fim da partida |
| Laptop travado | Refletores fecham no Fernandinho |
| Um lutador com menos de 25% de vida | Luz ambiente mais baixa, refletores mais fortes |
| Fim da partida | Refletores abrem nos dois |

### 9.4 Duas linguagens visuais

**Em jogo: 3D com cara de boneco de vinil.** Materiais lisos, pele com brilho suave, luz quente de cima e contorno azul vindo do telão.

**No impacto decisivo: desenho 2D.** Traço preto grosso, cor chapada com sombra dura, linhas de velocidade, olhos arregalados, dentes cerrados.

| Quadro 2D | Quando | Referência |
|---|---|---|
| Faísca | Ponto Final contra a Tampa Fechada | q297–313 |
| Tela trincada | Ponto Final alto com laptop travado | q593–627 |
| Empurrão | Só quando encerra o round | A criar |
| Tela Cheia no rosto | Só quando encerra o round | A criar |

São ilustrações paradas, com três variações cada, alternadas para tremer. No vídeo o quadro também quase não se move. A transição de 3D para 2D é um corte seco no tick do contato.

Os quadros 2D precisam existir nas duas orientações, porque os lutadores podem trocar de lado. **Não basta espelhar:** o marcador fica sempre na mesma mão.

### 9.5 Câmera

- **Posição:** lateral, na altura do peito, com o telão ao fundo.
- **Distância:** mostra de 9 a 16 u, conforme o afastamento dos lutadores. Os dois sempre visíveis, com respiro nas bordas.
- **Altura:** sobe quando há alguém na rampa.
- **Impacto forte:** aproxima 6% e volta em 20 t.
- **Tela Cheia:** inclina levemente durante a carga.
- **Ângulos do vídeo** (atrás do personagem, close na tela) ficam para entrada, nocaute e desfecho. Durante a luta a câmera não troca de lado.

### 9.6 Interface

Texto mínimo. O recurso de cada um é o próprio objeto dele.

- **Credibilidade:** duas barras no topo, com nome. O dano recente aparece em branco antes de sumir.
- **Tinta:** um marcador deitado sob a barra do Elemarzinho, com oito divisões que esvaziam.
- **Processamento:** o símbolo de carregamento sob a barra do Fernandinho. Cada segmento gasto acende. Com os oito acesos, gira.
- **O mesmo símbolo aparece na tela do laptop.** O jogador não precisa tirar os olhos da luta.
- **Tempo:** no centro.
- **Rounds vencidos:** pequenos X, do lado de cada um.
- **Fonte:** Plus Jakarta Sans nos textos e JetBrains Mono nos números.

Nada encosta na borda da tela, e nada cobre os lutadores.

### 9.7 Efeitos por mecânica

| Mecânica | Efeito |
|---|---|
| Arrancada | Rastro dourado baixo, linhas de velocidade |
| Desenho | Traço incandescente, faíscas no contato, borda dourada que esfria em 30 t |
| Parede quebrada | Explosão de lascas em direção ao desenhista |
| Raio | Núcleo branco, borda ciano, reflexo no piso |
| Janelas | Surgem uma dentro da outra e se abrem como cartas |
| Carregando | Tela apaga, segmentos acendem um a um, giro |
| Ponto Final | Arco dourado que fica no ar |
| Tela trincada | Rachaduras radiais, pequenos raios |

---

## 10. Som

O vídeo tem três picos claros de volume: a quebra da parede (5,0 s), o raio no chão (15,0 s) e o raio grande (19,2 a 20,2 s). Medi o volume; não ouvi a trilha. A direção abaixo é proposta.

- **Silêncio antes do golpe.** Tudo abaixa por alguns ticks antes do Ponto Final e da Tela Cheia.
- **Elemarzinho soa a matéria:** marcador raspando, madeira encaixando, lasca caindo.
- **Fernandinho soa a máquina:** teclas, zumbido elétrico, notificações.
- **O travamento tem som próprio,** curto e reconhecível sem olhar. É o som mais importante do jogo.
- **A trava da mira** da Tela Cheia tem um estalo claro.
- **Vozes:** só interjeições durante a luta. Falas na abertura e no fim.
- **Música:** base eletrônica discreta, que ganha uma camada a cada round.
- O som começa desligado até o primeiro clique, por regra dos navegadores.

---

## 11. Contrato dos modelos 3D

Os modelos do Elemarzinho e do Fernandinho estão sendo feitos em conversas separadas. Para entrarem no jogo sem retrabalho, precisam cumprir esta lista. **Um modelo parado e bonito não basta: ele precisa se mexer.**

### 11.1 Requisitos dos dois modelos

| Item | Requisito |
|---|---|
| Formato | GLB, com texturas embutidas |
| Escala | 2,0 unidades de altura, pés na origem, olhando para +Z |
| Pose de origem | Braços afastados do corpo, em A. Nas fichas eles estão colados, o que atrapalha a deformação dos ombros |
| Esqueleto | O mesmo nos dois, com os mesmos nomes de ossos, para compartilhar animações |
| Ossos mínimos | Quadril, coluna (2), pescoço, cabeça, ombros, braços, antebraços, mãos, coxas, canelas, pés |
| Mãos | Dedos agrupados: polegar e um bloco para os demais |
| Pontos de encaixe | `mao_dir`, `mao_esq` e `cabeca` |
| Peso | Até 25 mil triângulos e texturas de até 2048 px por personagem |
| Arquivo | Até 4 MB por personagem, já comprimido |

### 11.2 Rosto

Expressões por deformação da malha, com estes nomes:

`neutro`, `sorriso`, `esforco`, `surpresa`, `dor`, `riso`, `piscar`

São as que o vídeo usa. A mais importante é `sorriso`, porque avisa o jogador sobre o travamento.

### 11.3 Específico de cada um

| Elemarzinho | Fernandinho |
|---|---|
| Óculos em peça separada, presos à cabeça | Cabelo em três versões: arrumado, bagunçado e arrepiado |
| Marcador em arquivo próprio, com a ponta como ponto de encaixe | Laptop em arquivo próprio, com a tampa articulada |
| Nenhum cabelo, em nenhuma versão | A tela do laptop com material próprio, para trocar a imagem |
| | Versão da tela trincada |

### 11.4 Animações

| Comuns | Elemarzinho | Fernandinho |
|---|---|---|
| Parado | Riscar 1, 2 e 3 | Tampada |
| Andar para a frente e para trás | Marcar | Envio Rápido |
| Saltar, no ar, pousar | Desenhar parede | Muitas Abas |
| Defender | Desenhar em corrida | Tela Cheia: carga, disparo, fim |
| Levar golpe leve e forte | Degrau | Empurra Pauta |
| Cair e levantar | Mergulho | Carregando |
| Entrada | Arrancada | Recolher o laptop |
| Vitória | Rolamento | Derrota sentado, rindo |
| | Descer a rampa | Sinal de positivo |

Os tempos de cada golpe estão em `COMBATE.md`. A animação se ajusta ao tempo do golpe, e não o contrário.

### 11.5 Situação hoje

- **Elemarzinho:** em modelagem no Blender, em peças separadas, com exportação para GLB prevista. Não encontrei menção a esqueleto nem a animação no que consegui consultar da conversa.
- **Fernandinho:** a conversa existe, mas ainda não mostra conteúdo para consulta.

**O que fazer:** levar as seções 11.1 a 11.3 para as duas conversas antes de a malha ser fechada. Pose em A, dedos e expressões são caros de corrigir depois.

Enquanto os modelos não chegam, o combate é construído com bonecos simples de mesma altura e largura.

---

## 12. Acessibilidade

- Todos os botões podem ser trocados.
- **Reduzir clarões:** troca o branco dos impactos por cor chapada. Mesmo com a opção desligada, nunca há mais de três clarões por segundo.
- **Reduzir movimento:** desliga tremor e aproximação de câmera.
- Dourado e ciano se distinguem nos tipos mais comuns de daltonismo, e a forma sempre confirma.
- Os avisos sonoros têm equivalente visual.
- **Ritmo tranquilo:** o jogo roda a 80% da velocidade.
- Joga-se inteiro só com o teclado, ou só com o controle.

---

## 13. Restrições técnicas

O design supõe estas condições. A arquitetura vem na próxima etapa.

| Item | Condição |
|---|---|
| Desenho | 3D em tempo real no navegador, com WebGL 2 |
| Biblioteca sugerida | Three.js, que lê GLB com esqueleto e expressões |
| Lógica da luta | Em 2D, separada do desenho, a 60 passos fixos por segundo |
| Repetibilidade | Mesma semente e mesmos comandos geram a mesma luta. Serve para testes e replays |
| Dados | Todos os números de golpe em um único arquivo, fora do código |
| Desempenho | 60 quadros por segundo em notebook comum, 30 no mínimo em celular intermediário |
| Carregamento | Até 15 MB no total. Tela inicial em até 3 s em conexão de 20 Mbps |
| Instalação | Nenhuma. Sem cadastro |
| Celular | Só na horizontal |

---

## 14. Escopo e etapas

| Etapa | Conteúdo | Pronta quando |
|---|---|---|
| **1. Combate cru** | Bonecos simples, chão, todas as mecânicas, sem arte | O teste da seção 12 de `COMBATE.md` passa do começo ao fim |
| **2. IA** | Fernandinho nas três dificuldades | Uma pessoa que nunca viu o jogo termina uma partida sem ajuda |
| **3. Personagens** | Modelos, esqueleto e animações no lugar dos bonecos | Todo golpe é reconhecido sem texto |
| **4. Palco e efeitos** | Cenário, luz, raios, madeira, quadros 2D | Um quadro parado da luta parece o vídeo |
| **5. Som e acabamento** | Áudio, interface, primeira partida, resultado | O travamento é percebido de olhos fechados |
| **6. Publicação** | Celular, desempenho, acessibilidade | As metas da seção 13 são atingidas |

**A etapa 1 vem antes da arte de propósito.** Se a luta não for boa com caixas, os modelos não vão resolver.

**Fora da primeira versão:** jogo pela internet, ranking, outros personagens, outros palcos, história.

---

## 15. Decisões em aberto

| Decisão | Minha recomendação | Por que importa |
|---|---|---|
| Quem faz as vozes? | Vocês dois, só interjeições e quatro falas cada | Dá identidade com meia hora de gravação |
| Os quadros 2D serão ilustrados como? | Partir dos dois do vídeo e refazer em alta resolução, conforme as fichas | O vídeo tem 848 × 480, pouco para tela cheia |
| Onde publicar? | Página própria, com link para compartilhar | Define endereço, medição e texto de divulgação |
