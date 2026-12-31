# eximia FIGHT: Combate

Este documento traduz o vídeo de referência em mecânicas jogáveis. É a fonte única dos números de combate. Conceito, personagens, arte e IA estão em `GAME-DESIGN.md`.

- **Vídeo:** 733 quadros, 24 quadros por segundo, 30,5 segundos, 17 planos.
- **Leitura:** folhas com um quadro a cada dois no vídeo inteiro, quadros ímpares conferidos nos instantes de contato, e medição de movimento em todos os 733.
- **Precisão:** os quadros citados têm margem de 1 a 2 para mais ou para menos.

## Sumário

1. Unidades e convenções
2. O que acontece no vídeo, quadro a quadro
3. Regras que o vídeo sugere
4. Controles
5. Recursos
6. Mecânicas do Elemarzinho
7. Mecânicas do Fernandinho
8. Interações entre mecânicas
9. Tabela geral de golpes
10. Regras de resolução
11. Onde o jogo se afasta do vídeo
12. Teste de aceitação: a luta do vídeo
13. O que ajustar primeiro no teste de jogo

---

## 1. Unidades e convenções

| Termo | Significado |
|---|---|
| **q** | Quadro do vídeo (24 por segundo) |
| **t** | Tick da simulação do jogo (60 por segundo). 1 q = 2,5 t |
| **u** | Unidade de distância. Os dois personagens têm 2,0 u de altura e 0,8 u de largura |
| **Arena** | 16 u de largura útil |
| **Vida** | 1.000 pontos por lutador, chamada de Credibilidade |
| **Preparação** | Ticks entre o comando e o primeiro instante em que o golpe acerta |
| **Execução** | Ticks em que o golpe pode acertar |
| **Recuperação** | Ticks após a execução em que o lutador não age |
| **Alcance** | Distância do centro de quem ataca até a borda mais próxima do corpo do alvo |
| **Tick zero** | O tick em que o comando é aceito. Com preparação de 5 t, o primeiro contato possível é no tick 5 |

Cada mecânica traz um selo de origem:

- **Vídeo:** está na tela, com quadros identificados.
- **Adaptada:** está na tela, mas mudou para funcionar em uma luta lateral.
- **Proposta:** não aparece no vídeo. Entrou porque o combate precisa dela.

---

## 2. O que acontece no vídeo, quadro a quadro

| Plano | Quadros | Tempo | O que se vê | Leitura de combate |
|---|---|---|---|---|
| 1 | 0–59 | 0,0–2,5 s | A câmera desce pela treliça até a vista lateral. Em q42–50 Fernandinho abre o laptop, com um giro de luz ciano | Entrada e postura inicial. A vista lateral é a câmera de jogo |
| 2 | 60–107 | 2,5–4,5 s | Elemarzinho agacha (q64), dispara (q66), encosta o marcador no chão (q77), risca e ergue o traço em arco. A madeira preenche o arco de q91 a q99. Ele fecha a guarda atrás dela | **Arrancada**, **Parede**, **Defesa** |
| 3 | 108–155 | 4,5–6,5 s | Fernandinho mira (q108–114) e dispara (q116). O raio bate na parede em q118. A madeira racha em q130 e explode em q131. Elemarzinho desliza para trás até q146, sem cair | **Raio carregado contra parede**. A parede segura por cerca de 13 q e ele sai ileso |
| 4 | 156–204 | 6,5–8,5 s | A tela do laptop apaga. Oito segmentos acendem um a um (q157–170) e passam a girar. Elemarzinho percebe (q178) e sorri (q192) | **Carregando**: o adversário fica exposto por cerca de 49 q, e o jogador é avisado |
| 5 | 205–253 | 8,5–10,6 s | Fernandinho põe o laptop fechado no chão (q212), pressiona a tampa e uma janela surge em q226. A pilha avança. Elemarzinho corre, agacha (q248) e salta (q250) | **Barreira de janelas**, com **salto** como resposta |
| 6 | 254–289 | 10,6–12,1 s | Elemarzinho voa sobre a pilha com rastro dourado, marcador erguido. Fernandinho recolhe o laptop (q266) e o levanta sobre a cabeça (q274) | **Salto em arrancada** e **defesa alta** |
| 7 | 290–313 | 12,1–13,1 s | Descida. Em q297 o marcador bate no laptop. A imagem vira desenho 2D e congela até q313 | **Choque**: ataque aéreo contra defesa |
| 8 | 314–337 | 13,1–14,1 s | O choque se mantém até q317. Fernandinho abre o laptop (q318–321), avança e acerta o peito em q323. Elemarzinho é lançado | **Contra-ataque de empurrão** |
| 9 | 338–373 | 14,1–15,6 s | Ele cai de costas (q342), rola para trás (q344–353) e levanta. Fernandinho dispara em q349. O raio chega em q358 e Elemarzinho salta no mesmo instante. O chão fica rachado. Ele pousa em q370 | **Rolamento** e **esquiva no limite** contra o **raio rápido** |
| 10 | 374–448 | 15,6–18,7 s | Corre, encosta o marcador (q382), risca uma curva. O traço vira corrimão de madeira em q400 e sobe em espiral, com ele correndo por cima. Fernandinho ergue o laptop (q430) e uma janela enorme cresce sobre ele (q433–448) | **Rampa** e **carga do raio grande** |
| 11 | 449–499 | 18,7–20,8 s | Fernandinho mira o topo (q449–457). Elemarzinho se abaixa e desce pela escada. O disparo acende em q459 e vai até q477. O telão ondula com o impacto (q480–498) | **Raio grande mirado** e **descida da rampa** |
| 12 | 500–537 | 20,8–22,4 s | Tela apagada, segmentos acendendo (q506–519), giro. Elemarzinho sorri (q529) | Segundo **Carregando** |
| 13 | 538–579 | 22,4–24,1 s | Encosta o marcador (q544), risca uma reta. O primeiro bloco sobe em q553, o segundo em q561, o terceiro em q565. Ele agacha no topo (q572) e salta (q574) | **Degraus** |
| 14 | 580–627 | 24,1–26,2 s | Voo com o braço armado. O símbolo ainda gira na tela. Em q593 o marcador acerta o laptop e a tela trinca. Desenho 2D até q627 | **Golpe final sobre o laptop travado** |
| 15 | 628–683 | 26,2–28,5 s | O laptop voa, quica no chão e para, soltando faíscas | Estado **Tela Trincada** |
| 16 | 684–708 | 28,5–29,5 s | Elemarzinho desce dos degraus. Fernandinho, sentado e de cabelo arrepiado, ri | Derrota sem humilhação |
| 17 | 709–732 | 29,5–30,5 s | Elemarzinho sai de costas. Fernandinho faz sinal de positivo (a partir de q724) | Encerramento amistoso |

---

## 3. Regras que o vídeo sugere

O vídeo repete o mesmo ciclo duas vezes. Ele é a base do combate.

1. Fernandinho gasta o laptop em um ataque grande.
2. Elemarzinho sobrevive com algo que desenhou.
3. O laptop trava e fica carregando.
4. Elemarzinho se aproxima e tenta punir.

A primeira tentativa (planos 5 a 8) falha: Fernandinho consegue se defender e devolve com o empurrão. A segunda (planos 12 a 14) funciona: o laptop ainda está carregando quando o golpe chega. A diferença entre as duas define a condição de vitória do jogo: **o golpe certo é o que chega enquanto o laptop está travado.**

---

## 4. Controles

| Ação | Teclado | Controle | Toque |
|---|---|---|---|
| Andar | A / D ou ← / → | Direcional ou analógico | Direcional virtual |
| Saltar | W ou ↑ | A | Direcional virtual para cima |
| Agachar | S ou ↓ | Baixo | Baixo |
| Arrancada | Dois toques na direção, ou Shift + direção | RT + direção | Direcional virtual até a borda |
| **Riscar** (leve) | J | X | Botão 1 |
| **Marcar** (forte) | K | Y | Botão 2 |
| **Desenhar** | L | B | Botão 3 |
| **Defender** | Espaço | RB | Botão 4 |

"Frente" e "trás" são sempre relativos ao adversário. Comandos dados até 8 t antes do fim de uma recuperação ficam guardados e saem assim que possível.

O jogador escolhe o lado. No Fernandinho, os mesmos botões valem outros golpes, e o Raio gigante tem botão próprio: O no teclado, LT no controle. Cada mecânica dele traz o **gatilho da IA** e o **comando** de quem joga.

---

## 5. Recursos

Não existe barra de especial. Cada lutador administra um recurso de oito segmentos. O número vem do símbolo de carregamento do vídeo, que tem oito traços.

### Tinta (Elemarzinho)

| Evento | Efeito |
|---|---|
| Início do round | 8 segmentos |
| Regeneração | +1 a cada 90 t. **Para enquanto houver parede em pé** |
| Fechar a sequência de Riscar | +1 |
| Acertar Marcar | +1 |
| Esquiva no limite | +1 |
| Parede | −4 |
| Ponto Final | −1 |
| Rolamento | −2 |
| Rampa | −3 |
| Cada degrau | −1 |
| Defender um golpe | −1 (raio grande: −3) |
| Defender sem Tinta suficiente | A guarda quebra: 60 t sem ação |

A pausa na regeneração impede ficar escondido atrás de paredes seguidas até o tempo acabar.

### Processamento (Fernandinho)

| Evento | Efeito |
|---|---|
| Início do round | 0 de 8 segmentos |
| Resfriamento | −1 a cada 60 t, depois de 90 t sem gastar |
| Raio rápido | +2 |
| Barreira de janelas | +2 |
| Empurrão | +1 |
| Defender golpe leve / forte / Ponto Final baixo / alto | +1 / +2 / +1 / +3 |
| Raio grande | Vai direto a 8 |
| **Chegar a 8** | Entra em **Carregando** |

Para os dois lados, defender custa recurso. Pressionar a guarda do Fernandinho leva o laptop a travar.

---

## 6. Mecânicas do Elemarzinho

### 6.1 Arrancada

| Campo | Definição |
|---|---|
| Origem | **Vídeo**, q60–76 |
| Comando | Dois toques para a frente, ou Shift + frente |
| Preparação | 4 t (no vídeo, a flexão de q64) |
| Execução | Corre a 7 u/s enquanto a direção estiver pressionada. Andar normal: 4 u/s para a frente, 3,2 u/s para trás |
| Alcance | Livre |
| Dano | Nenhum |
| Recuperação | 6 t ao soltar. Zero se emendar em golpe, salto ou desenho |
| Sucesso | Encurta a distância e habilita o salto em arrancada e a rampa |
| Falha | Não dá para defender correndo: é preciso parar, e isso custa os 6 t |

### 6.2 Riscar (sequência leve)

| Campo | Definição |
|---|---|
| Origem | **Proposta**. O vídeo não mostra golpes curtos, mas sem eles não há jogo de perto |
| Comando | Riscar, até três vezes |
| Preparação | 5 t / 6 t / 8 t |
| Execução | 3 t / 3 t / 4 t |
| Alcance | 1,2 u |
| Dano | 35 / 35 / 50. Total de 120 |
| Recuperação | 11 t / 10 t / 16 t |
| Sucesso | Cada acerto permite emendar o próximo. O terceiro derruba, lança a 3,5 u e devolve 1 de Tinta. Cada golpe avança de 0,15 a 0,25 u |
| Falha | Defendido, para ali e deixa em desvantagem de 4 t. O segundo e o terceiro, se soltos fora da emenda, deixam 2 t e 6 t. No vazio, também não emenda |

### 6.3 Marcar (golpe forte)

| Campo | Definição |
|---|---|
| Origem | **Adaptada** do golpe de q592–594, na versão com os pés no chão |
| Comando | Marcar |
| Preparação | 18 t, com o marcador erguido atrás da cabeça |
| Execução | 4 t |
| Alcance | 1,7 u, com 0,2 u de avanço |
| Dano | 90 |
| Recuperação | 18 t |
| Sucesso | Devolve 1 de Tinta, interrompe a carga do raio grande e apaga até 3 janelas. Defendido, soma 2 ao Processamento |
| Falha | Defendido, deixa em desvantagem de 8 t: a até 1,19 u, dá para levar uma Tampada (7 t). No vazio, fica exposto por 18 t |

### 6.3.1 Chutes

Pedidos pelo Elemar em 29/12/2026. O vídeo não mostra chutes, então os números são **proposta**, ajustados para não virar o golpe certo para tudo.

| Campo | Kickoff | Rasteira | Voadora |
|---|---|---|---|
| Comando | Chutar | Baixo + Chutar | Chutar, no ar |
| Preparação | 8 t | 9 t | 6 t |
| Execução | 4 t | 4 t | 9 t |
| Alcance | 1,35 u, com 0,3 u de avanço | 1,3 u, com 0,2 u de avanço, rente ao chão | 1,35 u |
| Dano | 55 | 45 | 55 |
| Recuperação | 15 t | 20 t | Até o pouso |
| Sucesso | Afasta 1,3 u: abre espaço para desenhar | Derruba e lança a 1,6 u | Afasta 1 u |
| Falha | Defendido, deixa em desvantagem de 7 t | Defendida, deixa em desvantagem de 12 t. Não pega quem está no ar | Depende da altura |

Nenhum dos três emenda com Riscar nem devolve Tinta. A rasteira só sai com os pés no piso, não em cima de construção.

### 6.4 Escopo Fechado (parede)

| Campo | Definição |
|---|---|
| Origem | **Vídeo**, q77–131 |
| Comando | Desenhar, no chão, sem direção |
| Preparação | 20 t. O traço dourado aparece no tick 1 e a madeira sobe a partir do tick 8 |
| Execução | Parede de 2,2 u de altura, a 1,0 u à frente. Dura 360 t ou até perder 3 pontos de resistência |
| Alcance | Protege quem está atrás de tudo que vem pelo chão |
| Dano | 70 e derruba, se o Fernandinho estiver a até 0,8 u de onde a madeira sobe. Uma vez por parede. A defesa segura |
| Recuperação | 8 t |
| Custo | 4 de Tinta. Só uma parede por vez; a nova desfaz a antiga |
| Sucesso | Segura três raios rápidos, ou um raio grande por 36 t. No raio grande ela explode, o raio acaba junto e Elemarzinho desliza 1,5 u sem dano, como em q131–146 |
| Quem passa | Elemarzinho atravessa a própria parede; seus golpes, não. O Ponto Final só vale depois que o corpo passou. Fernandinho não atravessa. Encostado nela, a menos de 0,25 u, o corpo aparece do outro lado e pode levar golpe |
| Perto da borda | Com o Fernandinho encostado na borda, a parede nasce antes dele, a menos de 1 u do jogador. A proteção é a mesma |
| Falha | Golpeado durante a preparação, perde a parede e a Tinta. O empurrão destrói a parede de uma vez, e os estilhaços causam 40 em quem estiver a menos de 1,5 u atrás dela, com a parede entre ele e o Fernandinho |

**Desgaste:** Tampada tira 1 ponto, raio rápido tira 1, empurrão tira 3.

**Quando dá para usar por reflexo:** o raio rápido leva 24 t de preparação mais 2 t por unidade de distância. Contando 15 t de reação e 20 t da parede, ela sai a tempo a partir de 6,4 u, medido na simulação (a parede fica 1 u à frente e recebe o raio antes do corpo). Mais perto, a resposta é rolar ou defender.

### 6.5 Caminho Crítico (rampa)

| Campo | Definição |
|---|---|
| Origem | **Adaptada**, q382–428. A espiral do vídeo vira uma rampa no plano da luta |
| Comando | Frente + Desenhar, parado ou em arrancada |
| Preparação | 12 t, com o marcador riscando o chão |
| Execução | A rampa cresce sob os pés: 5 u de comprimento, 2,0 u de altura no fim. Ele sobe a 9 u/s, em 33 t |
| Alcance | 5 u à frente |
| Dano | 60 e derruba quem a ponta alcança enquanto cresce. Uma vez por rampa. A defesa segura |
| Recuperação | Nenhuma: dá para saltar a qualquer momento |
| Custo | 3 de Tinta. Dura 240 t. Só uma por vez |
| Sucesso | Dá altura para o Ponto Final alto, atravessa a barreira de janelas com um salto, se começar entre 3,27 e 5,90 u da janela mais próxima, e tira o jogador da linha do raio rápido |
| Falha | Perto da borda fica mais curta e mais baixa; com menos de 1,5 u de espaço, não sai e nada é gasto. É maciça para o Fernandinho: ele não atravessa, e um golpe ou o raio rápido a quebram. Quem está em cima cai em pé. O raio grande passa por ela. No topo, ele vira alvo do raio grande. Golpeado na subida, cai e a rampa some |

### 6.6 Descer a rampa

| Campo | Definição |
|---|---|
| Origem | **Vídeo**, q455–480 |
| Comando | Baixo, em cima da rampa. Andar para trás também desce, mais devagar e em pé |
| Preparação | 1 t |
| Execução | Desliza agachado a 9 u/s até o chão. O corpo fica com 1,2 u de altura |
| Alcance | Até 5 u |
| Dano | Nenhum |
| Recuperação | 6 t ao chegar ao chão |
| Sucesso | O raio grande trava a mira 30 t antes de disparar. Do topo da rampa, com 11 u entre os dois no início, escapa quem começa a descer entre 16 t antes e 23 t depois da trava |
| Falha | Descer muito antes da trava faz a mira acompanhar até o chão. Descer tarde leva o raio inteiro |

### 6.7 Passo a Passo (degraus)

| Campo | Definição |
|---|---|
| Origem | **Vídeo**, q544–572 |
| Comando | Baixo + Desenhar. Repetir para subir mais, até três |
| Preparação | 14 t por degrau |
| Execução | Um bloco de 0,6 u sobe sob os pés e leva o lutador junto, avançando 0,8 u. Três degraus: 1,8 u |
| Alcance | 0,8 u à frente por degrau |
| Dano | 30 e derruba quem estiver encostado no bloco que sobe. A defesa segura |
| Recuperação | Nenhuma se emendar em outro degrau ou salto. 8 t ao parar |
| Custo | 1 de Tinta por degrau. Dura 240 t. Só uma escada por vez |
| Sucesso | Com dois degraus, qualquer salto já tem altura para o Ponto Final alto |
| Falha | Golpeado, cai e a escada some. Raio rápido, Tampada ou empurrão que acertam um bloco destroem a escada. O raio se desfaz ao bater em bloco mais alto que 0,7 u |

### 6.8 Salto e salto em arrancada

| Campo | Salto | Salto em arrancada |
|---|---|---|
| Origem | **Vídeo**, q358–370 | **Vídeo**, q248–289 |
| Comando | Cima | Cima durante a arrancada |
| Preparação | 4 t | 4 t |
| Execução | 43 t no ar, altura de 2,2 u, até 5 u/s na horizontal | 48 t no ar, altura de 2,6 u, 8 u/s na horizontal, com rastro dourado |
| Alcance | 3,6 u | 6,4 u |
| Dano | Nenhum. No ar, Riscar causa 40 e Marcar vira Ponto Final | Igual |
| Recuperação | 4 t ao pousar | 6 t ao pousar |
| Sucesso | Fica 28 t acima do raio rápido | Fica 30 t acima da barreira e percorre 4,0 u nesse tempo. A barreira mais o corpo ocupam 3,2 u |
| Falha | Não atravessa a barreira inteira: percorre só 1,9 u acima dela. Não escapa do raio grande, que dura 45 t | Cedo ou tarde demais, bate na barreira. No ar, não há defesa |

### 6.9 Esquiva no limite

| Campo | Definição |
|---|---|
| Origem | **Vídeo**, q357–370: ele salta no mesmo quadro em que o raio chega e pousa sorrindo |
| Comando | Saltar ou rolar no último instante |
| Preparação | A do salto ou do rolamento |
| Execução | Vale quando o ataque passaria pelo corpo até 8 t depois de o lutador sair da linha ou ficar intocável |
| Alcance | O próprio corpo |
| Dano | Nenhum |
| Recuperação | A do movimento usado |
| Sucesso | +1 de Tinta, tempo desacelerado por 10 t e o sorriso do vídeo |
| Falha | Adiantado, vira uma esquiva comum, sem bônus. Atrasado, leva o golpe |

### 6.10 Defesa e Rolamento

| Campo | Defesa | Rolamento |
|---|---|---|
| Origem | **Vídeo**, q96–107 e q134–146 | **Vídeo**, q342–356 |
| Comando | Segurar Defender | Defender + direção. Ao cair, Defender + trás |
| Preparação | 3 t | 3 t |
| Execução | Enquanto segurar | 30 t no total, 2,5 u percorridas, intocável do tick 3 ao 19 |
| Alcance | Vira sozinha para o adversário | 2,5 u |
| Dano | Zero nos golpes comuns; 60 no raio grande | Nenhum |
| Recuperação | 6 t ao soltar. Logo depois de defender, há 8 t para contra-atacar sem essa espera | Do tick 20 ao 30 |
| Custo | 1 de Tinta por golpe defendido | 2 de Tinta. Ao cair, é grátis e sai até sem Tinta |
| Sucesso | Anula o golpe em troca de Tinta e desliza para trás | Atravessa golpe, raio rápido e empurrão |
| Falha | Não segura o empurrão. Sem Tinta, a guarda quebra | O raio grande dura mais que o rolamento. O fim é punível |

**Ao ser derrubado:** Defender + trás, entre 12 t antes e 12 t depois de tocar o chão, transforma a queda em rolamento. Sem o comando, ele fica 40 t no chão. Nos dois casos, é intocável até levantar. Quem não rola continua intocável por mais 10 t.

### 6.11 Ponto Final (golpe aéreo)

| Campo | Definição |
|---|---|
| Origem | **Vídeo**, q574–627, e a tentativa defendida de q264–313 |
| Comando | Marcar, no ar |
| Preparação | 10 t, com o braço erguido e o arco dourado |
| Execução | Desce na diagonal a 14 u/s até tocar algo |
| Alcance | Cerca de 1 u à frente para cada unidade de altura |
| Custo | 1 de Tinta |
| Dano | Ver tabela abaixo |
| Recuperação | 16 t ao acertar, 24 t no vazio |
| Sucesso | A versão alta derruba e lança a 3 u. A baixa atordoa por 18 t e empurra 1 u. Sobre o laptop travado, a versão alta trinca a tela |
| Falha | Contra a Tampa Fechada, abre a **Faísca** (seção 8.1). No vazio, fica exposto |

| Situação | Versão baixa | Versão alta (ponto máximo do salto a 3,3 u ou mais) |
|---|---|---|
| Adversário normal | 60 | 130 |
| Adversário em Carregando | 75 | **300 e Tela Trincada** |

**Como chegar à versão alta:** o salto comum chega a 2,2 u e o salto em arrancada a 2,6 u, então do chão não dá. Dois degraus mais salto comum chegam a 3,4 u. O topo da rampa mais salto chega a 4,2 u. Um degrau com salto em arrancada chega a 3,2 u e fica de fora por pouco, de propósito.

---

## 7. Mecânicas do Fernandinho

### 7.1 Tampada (golpe leve)

| Campo | Definição |
|---|---|
| Origem | **Proposta**. Ele precisa de uma resposta rápida de perto |
| Gatilho da IA | Jogador a menos de 1,5 u, ou para punir um golpe defendido |
| Comando | Riscar |
| Preparação | 7 t |
| Execução | 3 t, com o laptop fechado, na horizontal |
| Alcance | 1,1 u, com 0,5 u de avanço |
| Dano | 60, e empurra 1,2 u |
| Recuperação | 12 t |
| Sucesso | Interrompe a aproximação, com vantagem de 2 t |
| Falha | Defendida, deixa em desvantagem de 1 t. Não funciona em Carregando |

### 7.1.1 Bicuda (chute)

| Campo | Definição |
|---|---|
| Origem | **Proposta**, pedida pelo Elemar em 29/12/2026 |
| Gatilho da IA | Jogador a menos de 2,3 u, no chão. Pesa mais quando ele está exposto ou quando o Fernandinho está encurralado |
| Comando | Chutar |
| Preparação | 11 t |
| Execução | 4 t, com o laptop recolhido junto ao corpo |
| Alcance | 1,4 u, com 0,4 u de avanço |
| Dano | 55, e empurra 1,6 u. Tira 1 ponto da parede |
| Recuperação | 17 t |
| Sucesso | Joga o jogador para a distância em que os raios funcionam |
| Falha | Defendida, deixa em desvantagem de 8 t. Não funciona em Carregando |

### 7.2 Envio Rápido (raio rápido)

| Campo | Definição |
|---|---|
| Origem | **Vídeo**, q347–369 |
| Gatilho da IA | Distância acima de 5 u, ou jogador levantando de uma queda |
| Comando | Desenhar |
| Preparação | 24 t, com a tela acesa em ciano e reflexo no chão |
| Execução | Projétil a 30 u/s, entre 0,7 e 1,3 u de altura. Um por vez |
| Alcance | A arena inteira |
| Dano | 80 |
| Recuperação | 22 t |
| Custo | +2 de Processamento |
| Sucesso | Empurra 1 u e mantém o jogador longe |
| Falha | Saltado, rolado ou parado pela parede, deixa 22 t de abertura. Quatro disparos seguidos, em 3,1 segundos, travam o laptop |

No vídeo, o disparo desce e racha o chão. No jogo ele é horizontal, e a rachadura aparece onde o projétil morre.

### 7.3 Tela Cheia (raio grande)

| Campo | Definição |
|---|---|
| Origem | **Vídeo**, q430–479. O raio de q108–131 é a mesma técnica, em linha reta |
| Gatilho da IA | Jogador sem Tinta para uma parede, no topo da rampa, ou a mais de 7 u |
| Comando | Botão próprio: O, ou LT no controle |
| Preparação | 70 t. Uma janela gigante cresce acima da cabeça. A mira segue o jogador até o tick 40 e **trava nos últimos 30 t**, com som e mudança de cor |
| Execução | 45 t de raio contínuo, com 0,8 u de espessura |
| Alcance | A arena inteira, em qualquer ângulo para cima |
| Dano | 260, uma vez por disparo |
| Recuperação | 20 t e, em seguida, 180 t de Carregando |
| Sucesso | O maior dano dele. Quebra a parede. Defendido, ainda causa 60 e tira 3 de Tinta |
| Falha | Dano somado de 80 ou mais durante a preparação cancela o raio e trava o laptop na hora, por 120 t. Dano menor não interrompe. Acertando ou não, ele sempre termina travado, a menos que seja derrubado: a queda zera o Processamento |

**Quem consegue interromper:** com arrancada e Marcar, reagindo ao início da carga, dá tempo a até 6,2 u, medido na simulação.

### 7.4 Muitas Abas (barreira de janelas)

| Campo | Definição |
|---|---|
| Origem | **Vídeo**, q206–288 |
| Gatilho da IA | Jogador em arrancada, entre 3 e 7 u |
| Comando | Baixo + Desenhar |
| Preparação | 30 t, agachado com as mãos na tampa |
| Execução | 8 janelas surgem em sequência, em 20 t, e ficam 150 t. Ele pode se levantar e agir depois da recuperação |
| Alcance | Começa a 0,8 u dele e ocupa 2,4 u, com 1,6 u de altura |
| Dano | 40, e empurra pelo menos 2 u para trás, até o jogador sair da pilha. Depois de se soltar, ele tem 24 t em que as janelas não o atingem. Quem encosta depois disso leva de novo |
| Recuperação | 16 t |
| Custo | +2 de Processamento |
| Sucesso | Para quem vem correndo e compra tempo |
| Falha | Não cobre o alto: salto em arrancada, rampa e degraus passam por cima. Riscar apaga 1 janela por acerto, Marcar apaga 3. O raio rápido dele também não atravessa a pilha |

### 7.5 Tampa Fechada (defesa)

| Campo | Definição |
|---|---|
| Origem | **Vídeo**, q266–313 |
| Gatilho da IA | Golpe aéreo a caminho, ou leitura de repetição do jogador |
| Comando | Defender |
| Preparação | 3 t |
| Execução | Enquanto segurar. Cobre a frente e o alto |
| Alcance | O próprio corpo |
| Dano | Nenhum |
| Recuperação | 6 t |
| Custo | +1 leve, +2 forte, +1 Ponto Final baixo, +3 Ponto Final alto |
| Sucesso | Anula o golpe. Contra o Ponto Final, abre a Faísca |
| Falha | O Processamento pode chegar a 8 no meio da defesa, e aí o laptop trava. Em Carregando, não há defesa |

### 7.6 Empurra Pauta (contra-ataque)

| Campo | Definição |
|---|---|
| Origem | **Vídeo**, q318–342 |
| Gatilho da IA | Jogador defendendo de perto, parede próxima, ou logo depois de uma Faísca |
| Comando | Marcar |
| Preparação | 18 t. Depois de uma Faísca, 14 t |
| Execução | 5 t, com o laptop aberto e um passo largo à frente |
| Alcance | 1,3 u, mais 0,8 u de avanço |
| Dano | 70. Depois de uma Faísca, 110 |
| Recuperação | 20 t |
| Custo | +1 de Processamento. Depois de uma Faísca, nada |
| Sucesso | **Ignora a defesa**. Lança o jogador 4 u para trás, com 30 t no ar, e destrói a parede de uma vez |
| Falha | Errado ou atravessado pelo rolamento, deixa 20 t de abertura, o bastante para a sequência de Riscar |

**Pressão depois do empurrão:** no vídeo, o raio sai 26 q depois do acerto (65 t). A IA espera 20 t após a recuperação e só então prepara o Envio Rápido, o que dá 69 t. O projétil chega por volta de 84 t. O jogador que rolou fica livre em 60 t e precisa sair do chão até 74 t. Sobram cerca de 14 t para saltar, contando os 4 do preparo. É apertado e possível, como no vídeo.

### 7.7 Carregando (estado de exposição)

| Campo | Definição |
|---|---|
| Origem | **Vídeo**, q156–204 e q500–592 |
| Como entra | Processamento em 8, ou fim da Tela Cheia |
| Preparação | Assim que termina o golpe em andamento, a tela apaga e os segmentos acendem um a um |
| Duração | **120 t** por sobrecarga (no vídeo, cerca de 122 t). **180 t** depois da Tela Cheia |
| O que ele pode fazer | Andar a 60% da velocidade e saltar. Sem golpe, defesa ou laptop |
| Dano recebido | +25%, já incluído na tabela do Ponto Final |
| Como sai | O tempo acaba, ou ele é derrubado. Sempre volta com Processamento zero. Derrubado no meio do golpe que o levaria a 8, ele nem trava, e também volta com zero |
| Sucesso para o jogador | Uma punição grande por travamento |
| Falha para o jogador | Chegar tarde encontra a Tampa Fechada, como na primeira tentativa do vídeo |

A derrubada encerra o estado. Por isso há uma escolha a cada travamento: **150** de dano garantido com a sequência de Riscar, ou **300** com o Ponto Final alto, que exige Tinta, tempo e altura.

**O Ponto Final alto chega a tempo?** Conta com 15 t de reação, arrancada, dois degraus, salto e descida:

| Distância | Tempo total | Depois da Tela Cheia (180 t) | Depois de sobrecarga (120 t) |
|---|---|---|---|
| 4 u | 71 t | Sim | Sim |
| 8 u | 89 t | Sim | Sim |
| 10 u | 107 t | Sim | Sim |
| 11,3 u | 118 t | Sim | No limite |
| 14 u | 141 t | Sim | Não |

Tempos medidos na simulação, com a melhor execução possível. Uma pessoa gasta mais.

### 7.8 Tela Trincada (consequência)

| Campo | Definição |
|---|---|
| Origem | **Vídeo**, q593–683 |
| Como entra | Ponto Final alto durante o Carregando |
| Efeito | O laptop perde 2 segmentos: passa a travar com 6 em vez de 8. Uma segunda trinca leva a 4, que é o mínimo |
| Duração | Até o fim do round |
| Visual | Rachaduras na tela, faíscas e dois traços apagados no símbolo |
| Sucesso | Cada acerto encurta o caminho até o próximo travamento |
| Falha | A versão baixa do golpe causa dano, mas não trinca |

---

## 8. Interações entre mecânicas

### 8.1 Faísca (o choque em desenho 2D)

**Origem:** vídeo, q297–323.

1. O Ponto Final encontra a Tampa Fechada.
2. A imagem vira o quadro 2D e congela por 40 t. É nesse corte que os dois são postos no chão, a 1,4 u um do outro.
3. O Processamento sobe 1 na versão baixa e 3 na alta. **Se chegar a 8, o laptop trava ali mesmo** e a sequência acaba a favor do Elemarzinho.
4. Se não travar, Fernandinho emenda o Empurra Pauta com 14 t de preparação.
5. O jogador responde com **Defender**, em uma janela de 24 t: os últimos 10 do congelamento e os 14 da preparação.

| Resposta | Resultado |
|---|---|
| Defender na janela | O empurrão é anulado, o Processamento sobe mais 1 e o jogador age 2 t antes, em qualquer tick da janela |
| Outro botão, ou nada | O empurrão acerta: 110 de dano e 4 u para trás, como no vídeo |
| Nada, com a parede entre os dois | O empurrão quebra a parede, os estilhaços causam 40, e acaba ali |
| Nada, com degraus entre os dois | O empurrão quebra os degraus e não causa dano. O jogador volta a agir na hora |
| Defender antes da janela | Conta como erro. Não adianta apertar sem parar |

É a única situação em que Defender para o empurrão. O ícone do botão aparece na tela durante a janela nas primeiras três vezes.

### 8.2 Quem vence quem

| Resposta do Elemarzinho | Envio Rápido | Tela Cheia | Muitas Abas | Empurra Pauta | Tampada |
|---|---|---|---|---|---|
| **Defesa** | Segura, −1 Tinta | Leva 60, −3 Tinta | Segura, −1 Tinta | **Perde** | Segura, −1 Tinta |
| **Parede** | Segura, −1 ponto | Segura e explode | Impede o avanço | **Perde a parede** | Segura, −1 ponto |
| **Rolamento** | Atravessa | **Perde** no chão | **Perde** | Atravessa | Atravessa |
| **Salto** | Passa por cima | **Perde**, a menos que cruze por cima dele, saltando a até 3,55 u | **Perde**, exceto na trégua depois de levar a barreira | Passa por cima | Passa por cima |
| **Salto em arrancada** | Passa por cima | **Perde**, a menos que cruze por cima dele, saltando a até 6,83 u | Passa por cima | Passa por cima | Passa por cima |
| **Rampa** | Quebra a rampa, e ele cai sem dano | Saindo da altura do raio depois da trava, ou cruzando por cima dele, com a rampa iniciada a até 4,8 u, ou 5,06 u segurando Frente | Passa por cima | Quebra a rampa | Quebra a rampa |
| **Atacar antes** | De perto | Marcar cancela | Apaga janelas | Riscar é mais rápido | Depende do tempo |

As distâncias são medidas entre os dois centros, no instante do comando. A mira acompanha o lugar onde o jogador está ou vai pousar, seja chão, rampa ou degrau. Por isso, saltar no mesmo lugar nunca escapa. No alto da rampa, escapa quem deixa aquela altura depois da trava: descendo, rolando para trás, caindo pela ponta ou saltando para trás de perto. Também escapa quem salta no meio da subida depois da trava, ou cruza por cima dele. Os degraus também escapam da Tela Cheia quando o segundo e o terceiro sobem depois da trava da mira. Custa 3 de Tinta e deixa poucos ticks de margem.

Nenhuma resposta resolve tudo, e todo ataque do Fernandinho tem pelo menos duas respostas.

### 8.3 Dano no cenário

- **Rachadura no chão** (q359–372): fica até o fim da partida. Só visual.
- **Estilhaços de madeira** (q131–155): somem em 120 t. Só visual, exceto quando o empurrão quebra a parede.
- **Telão** (q479–498): ondula quando a Tela Cheia passa sem acertar ninguém.

---

## 9. Tabela geral de golpes

Vantagem é a diferença de ticks até cada um poder agir. Positiva favorece quem atacou.

| Golpe | Prep. | Exec. | Recup. | Total | Dano | Alcance | Se acerta | Se defendido |
|---|---|---|---|---|---|---|---|---|
| Riscar 1 | 5 | 3 | 11 | 19 | 35 | 1,2 u | +1 | −4 |
| Riscar 2 | 6 | 3 | 10 | 19 | 35 | 1,2 u | +1 | −2 |
| Riscar 3 | 8 | 4 | 16 | 28 | 50 | 1,2 u | Derruba | −6 |
| Marcar | 18 | 4 | 18 | 40 | 90 | 1,7 u | +2 | −8 |
| Riscar no ar | 5 | 6 | Pouso | – | 40 | 1,2 u | Depende da altura | Depende da altura |
| Kickoff | 8 | 4 | 15 | 27 | 55 | 1,35 u | −2, a 1,3 u | −7 |
| Rasteira | 9 | 4 | 20 | 33 | 45 | 1,3 u | Derruba | −12 |
| Voadora | 6 | 9 | Pouso | – | 55 | 1,35 u | Depende da altura | Depende da altura |
| Ponto Final | 10 | Até tocar | 16, ou 24 no vazio | – | 60 a 300 | Diagonal | A versão alta derruba | Faísca |
| Tampada | 7 | 3 | 12 | 22 | 60 | 1,1 u | +2 | −1 |
| Bicuda | 11 | 4 | 17 | 32 | 55 | 1,4 u | −4, a 1,6 u | −8 |
| Empurra Pauta | 18 | 5 | 20 | 43 | 70 ou 110 | 2,1 u | Derruba | Ignora defesa |
| Envio Rápido | 24 | Projétil | 22 | 46 | 80 | Arena | Empurra 1 u | Depende da distância |
| Muitas Abas | 30 | 20 + 150 | 16 | – | 40 | 3,2 u | Empurra 2 u | Desliza |
| Tela Cheia | 70 | 45 | 20 + 180 | 315 | 260 | Arena | Derruba | 60 de dano |

---

## 10. Regras de resolução

1. A simulação anda em passos fixos de 60 por segundo, independente do desenho na tela.
2. **Ordem em cada tick:** ler comandos, mover, criar e gastar construções, testar contatos, aplicar dano e recursos, trocar estados.
3. Se os dois golpes acertam no mesmo tick, os dois valem. A exceção é a Tela Cheia: acertar o Fernandinho no tick do disparo, ou durante ele, corta o raio.
4. Um golpe acerta cada alvo uma única vez. A barreira de janelas é a exceção: cada novo contato vale, passada a trégua de 24 t.
5. Construção de madeira é testada antes do corpo. O que a parede segura não chega ao lutador.
6. **Congelamento no impacto:** 4 t no golpe leve, 8 t no forte, 40 t na Faísca, 85 t no Ponto Final que trinca a tela. Os dois últimos usam o quadro 2D.
7. O quadro 2D completo aparece uma vez por round para cada caso. Nas repetições, dura 18 t.
8. O relógio do round para durante o congelamento.
9. Sequência são os acertos em quem ainda não teve 3 ticks livres seguidos desde o último, o tempo de erguer a guarda. A partir do quarto, cada golpe causa 10% a menos, até o mínimo de 50%. O Ponto Final alto não sofre redução, mas também para no teto; mesmo cortado, trinca a tela. **Nenhuma sequência passa de 400 de dano:** no golpe que chega lá, o alvo cai, e a queda protege.
10. Lutadores não se atravessam no chão. Pelo ar, dá para trocar de lado.
11. Quem é derrubado fica intocável do lançamento até levantar.
12. Vida zerada para os dois no mesmo tick: o round se repete.

---

## 11. Onde o jogo se afasta do vídeo

O vídeo foi montado para ser visto. Alguns tempos mudam para o jogador conseguir responder.

| Mecânica | No vídeo | No jogo | Motivo |
|---|---|---|---|
| Parede | 22 q (55 t) entre encostar o marcador e fechar a madeira | 20 t | Com 55 t ela não sairia a tempo contra o raio rápido |
| Resistência da parede | 13 q (32 t) | 36 t | Praticamente igual |
| Raio rápido, preparação | Aviso de 2 a 4 q (5 a 10 t) | 24 t | Ninguém reage a 10 t |
| Raio rápido, trajeto | 9 q (22 t) | 20 t a 10 u | Praticamente igual |
| Empurrão, preparação | 5 q (12 t) | 18 t, ou 14 t após a Faísca | Precisa ser visto, porque ignora a defesa |
| Barreira, preparação | 20 q (50 t) | 30 t | Com 50 t a IA nunca conseguiria usar |
| Raio grande, carga | 29 q (72 t) | 70 t | Igual |
| Raio grande, duração | 18 q (45 t) | 45 t | Igual |
| Rolamento | 12 q (30 t) | 30 t | Igual |
| Choque em 2D | 17 q (42 t) | 40 t | Igual |
| Golpe final em 2D | 34 q (85 t) | 85 t | Igual |
| Primeiro Carregando | 49 q (122 t) | 120 t | Igual |
| Segundo Carregando | Pelo menos 86 q (215 t) | 180 t | Com 215 t qualquer punição caberia, sem risco |
| Rampa | Espiral em 3D | Rampa no plano | A luta é lateral. O visual pode manter a curva ao fundo |
| Punição do primeiro Carregando | O laptop volta a tempo da defesa | Depende da distância | A regra é a mesma; quem decide é o jogador |

---

## 12. Teste de aceitação: a luta do vídeo

O combate está pronto quando esta sequência puder ser jogada do começo ao fim, com a IA forçada a seguir o roteiro.

| Passo | Ação | Resultado esperado |
|---|---|---|
| 1 | Fernandinho usa Tela Cheia. Jogador faz a parede | A parede explode, o jogador desliza 1,5 u, dano zero, laptop trava por 180 t |
| 2 | O jogador demora. Fernandinho destrava e usa Muitas Abas | A barreira aparece com 8 janelas e 1,6 u de altura |
| 3 | Jogador usa salto em arrancada e Ponto Final | Passa pela barreira sem contato. Versão baixa, porque veio do chão |
| 4 | Fernandinho usa Tampa Fechada | Faísca, quadro 2D por 40 t, Processamento +1, porque o golpe veio de baixo |
| 5 | O jogador não responde | Empurrão: −110 de vida, 4 u para trás |
| 6 | Jogador rola na queda. Fernandinho usa Envio Rápido | Há tempo para saltar. Com o tempo certo, +1 de Tinta |
| 7 | Jogador faz a rampa. Fernandinho usa Tela Cheia no topo | A mira trava 30 t antes. Descendo na hora, dano zero |
| 8 | Laptop trava. Jogador faz dois degraus, salta e usa Ponto Final | 300 de dano, tela trincada, quadro 2D por 85 t |

**Outros testes:**

- Parede contra raio rápido, por reflexo: funciona a 6,4 u, falha a 6 u.
- Salto comum sobre a barreira: sempre falha, exceto na trégua de 24 t depois de levar a barreira.
- Um degrau mais salto em arrancada: nunca gera a versão alta.
- Defesa contra empurrão fora da Faísca: sempre falha.
- Parede em pé: a Tinta não sobe.

---

## 13. O que ajustar primeiro no teste de jogo

Os números acima já passaram por milhares de partidas simuladas, com robôs de vários estilos. Ainda faltam pessoas jogando.

| Se acontecer | Ajustar |
|---|---|
| Rounds com menos de 20 s ou mais de 50 s | Vida total, antes de mexer nos danos |
| O jogador só usa parede | Já ajustado: o custo da parede foi de 3 para 4 |
| O jogador nunca usa degraus | Preparação do degrau, de 14 t para 11 t |
| Ninguém consegue pular o raio após o empurrão | A espera da IA, de 20 t para 28 t |
| O Ponto Final alto parece impossível | Carregando por sobrecarga, de 120 t para 140 t |
| Fernandinho nunca trava sozinho | Resfriamento, de 60 t para 80 t por segmento |
| A Faísca cansa | Mostrar o quadro 2D só na primeira vez da partida |
