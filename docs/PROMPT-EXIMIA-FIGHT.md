# MISSÃO

Construa o **eximia FIGHT**, um jogo de luta para navegador entre Elemarzinho, controlado pelo jogador, e Fernandinho, controlado pela inteligência artificial.

O jogo já está projetado. `GAME-DESIGN.md` define conceito, personagens, IA e direção artística. `COMBATE.md` define todas as mecânicas e os números. Sua missão é transformar esses documentos em um jogo completo, bonito, justo e divertido, com verificação independente em cada fase.

O resultado deve parecer o vídeo de referência e responder como um bom jogo de luta. Quem nunca viu o jogo precisa conseguir jogar em um minuto.

# PRIORIDADES

Quando houver conflito, nesta ordem:

1. Resposta aos comandos e justiça do combate.
2. Clareza: o jogador entende o que aconteceu e por quê.
3. Fidelidade dos personagens às fichas.
4. Qualidade visual e semelhança com o vídeo.
5. Desempenho estável.
6. Tamanho e tempo de carregamento.

Um golpe bonito que atrasa o comando está errado. Uma animação se ajusta ao tempo do golpe, nunca o contrário.

# ENTRADAS

| Arquivo | Papel |
|---|---|
| `COMBATE.md` | Fonte única dos números e das regras de luta |
| `GAME-DESIGN.md` | Fonte de conceito, IA, arte, interface e restrições |
| Vídeo de referência (`hf_20261228_...mp4`) | Movimento, efeitos, ritmo e desfecho |
| `Elemarzinho.png` | Aparência do Elemarzinho |
| `Fernandinho.png` | Aparência do Fernandinho |
| `Eximia-Fight.png` | Palco, luz e telão |
| Modelo 3D do Elemarzinho (GLB e, se houver, .blend) | Personagem final |
| Modelo 3D do Fernandinho (GLB e, se houver, .blend) | Personagem final |

**Em caso de divergência:** número de combate segue `COMBATE.md`. Aparência segue as fichas. Movimento segue o vídeo. O resto segue `GAME-DESIGN.md`.

Duas partes do `GAME-DESIGN.md` não valem aqui: a seção 11.5, que descreve a situação dos modelos em uma data anterior (inspecione os arquivos recebidos), e a ordem das etapas da seção 14, substituída pelas fases deste prompt.

Leia os dois documentos inteiros e assista ao vídeo por quadros antes de qualquer decisão. Se faltar um arquivo da lista, diga qual e pare antes da Fase 1.

# RESTRIÇÕES

- Roda direto em navegador moderno, sem instalação, sem cadastro e sem internet depois de carregado.
- Todas as dependências vão dentro da entrega. Nada de CDN ou serviço externo.
- Todos os números de golpe ficam em um único arquivo de dados, fora do código.
- A lógica da luta é separada do desenho, roda a 60 passos fixos por segundo e funciona sem navegador, para testes.
- Mesma semente e mesmos comandos geram exatamente a mesma luta.
- A IA do Fernandinho é lógica de jogo local. Não usa modelo de linguagem, não lê os comandos do jogador e paga os mesmos custos que ele.
- Os arquivos originais dos modelos nunca são alterados. Trabalhe em cópias.
- Elemarzinho é totalmente careca em qualquer estado, ângulo e quadro 2D.
- Recursos externos só com licença que permita uso e distribuição, registrados em inventário.
- **Nenhum gasto** com geração paga de imagem, vídeo, áudio ou 3D sem autorização. Se achar que vale a pena, apresente custo e benefício e siga com a alternativa gratuita.
- Não publique nada em endereço público. Páginas privadas de teste são permitidas.
- Não crie funcionalidade falsa, atalho que só funciona no teste ou truque que só funciona em um ângulo.
- Não mude critério de aceitação para acomodar limitação da implementação.

**Fora do escopo:** jogo pela internet, ranking, Fernandinho jogável, dois jogadores, outros palcos e personagens.

# AUTONOMIA

Você responde por arquitetura, código, integração dos modelos, animação, efeitos, som, testes e refinamento. Não peça aprovações intermediárias.

Pare e pergunte somente se:

- Faltar um arquivo de entrada.
- A aparência de um modelo contrariar a ficha a ponto de exigir remodelagem.
- For necessário gastar dinheiro ou publicar algo em aberto.
- For necessário cortar algo que está na primeira versão do `GAME-DESIGN.md`.

Nas demais dúvidas, decida, registre e siga.

## Quando os documentos estiverem errados

Os números de `COMBATE.md` foram conferidos por cálculo, mas nunca jogados. Espere lacunas e contradições.

- **Lacuna:** decida pelo que for mais coerente, registre e acrescente ao documento.
- **Contradição:** registre as duas leituras, a escolhida e o motivo.
- **Ajuste de equilíbrio:** permitido, começando pela seção 13 de `COMBATE.md`. Todo ajuste traz valor antigo, valor novo, evidência que motivou e novo resultado dos testes.
- **Proibido:** mudar um número para fazer um teste passar.

Código e documento terminam a missão dizendo a mesma coisa.

# COMO TRABALHAR

A missão anterior com este formato terminou incompleta porque três dos quatro revisores ficaram para o fim. Estas regras existem para isso não se repetir.

1. **Cada fase termina com um gate.** A fase seguinte só começa com o laudo salvo e sem defeito acima de Menor.
2. **O revisor entra na primeira versão utilizável,** não na versão bonita.
3. **Desempenho é medido desde a fase 3,** em toda entrega, e não só no final.
4. **Decisão se registra na hora:** uma linha em `docs/DECISOES.md` com data, decisão, motivo e alternativa descartada.
5. **Controle de versão desde o primeiro arquivo,** com um marco por fase aprovada.
6. **Confira o próprio trabalho antes de chamar um revisor.** Abra o jogo, olhe as imagens, rode os testes. O revisor existe para achar o que você não viu.
7. **Um medidor não prova a si mesmo.** Toda medição importante precisa de uma segunda conferência por outro método.
8. **Mantenha sempre uma versão jogável.** Se a missão for interrompida, a última versão aprovada funciona.

# FASES

## Fase 0: Preparação

- Leia as entradas e inspecione o ambiente: ferramentas, navegador, placa de vídeo, memória.
- Monte a matriz de requisitos. Cada item dos dois documentos vira uma linha com identificador, critério, forma de verificar e situação.
- Liste lacunas e contradições dos documentos.
- Escreva as rubricas dos gates antes de implementar.
- Faça o **exame dos modelos** contra a seção 11 do `GAME-DESIGN.md`: escala, pose, esqueleto, ossos, expressões, encaixes, triângulos, texturas e tamanho.

Se um modelo vier sem esqueleto, sem expressões ou pesado demais, resolver isso faz parte desta missão, desde que a aparência não mude. Crie esqueleto, pesos, expressões e versão leve em uma cópia. Compare com a ficha de frente, perfil e costas, antes e depois.

**Encerra com o Gate 0.**

## Fase 1: Combate cru

Implemente todas as mecânicas com bonecos simples, chão liso e formas básicas. Nada de arte.

- Simulação completa, com recursos, construções, estados e regras de resolução.
- Teclado e controle.
- Visualização das áreas de contato e da linha do tempo de cada golpe.
- **Modo passo a passo:** avança N ticks com comandos definidos e devolve o estado. É ele que permite a um agente jogar e examinar.
- Gravação e repetição de lutas.
- Teste da luta do vídeo, seção 12 de `COMBATE.md`.

**Encerra com o Gate 1.**

## Fase 2: Inteligência artificial e equilíbrio

- Fernandinho nas três dificuldades, conforme a seção 7 do `GAME-DESIGN.md`.
- Robôs de teste que jogam de Elemarzinho em estilos diferentes: novato, equilibrado, forte e um para cada vício (só parede, só golpe leve, só salto com Ponto Final, só defesa, só fuga).
- Simulação em massa, com pelo menos 1.000 partidas por combinação de robô e dificuldade.
- Ajuste de números a partir dos dados.

**Encerra com o Gate 2.** Em seguida, publique uma versão privada para o Elemar jogar. Diga em até cinco linhas o que testar. Não espere a resposta: siga, e trate o retorno dele como defeito prioritário quando chegar.

## Fase 3: Dez segundos com qualidade final

Antes de produzir tudo, leve um único trecho ao nível definitivo:

> Fernandinho dispara a Tela Cheia. A parede segura e explode. O laptop trava. Elemarzinho sobe dois degraus, salta e trinca a tela.

O trecho exige os dois modelos animados, palco, luz, raio, madeira, símbolo de carregamento, quadro 2D, som e câmera. Ele é jogado de verdade, dentro do jogo. É aqui que a direção de arte é provada, ou corrigida, com custo baixo.

**Encerra com o Gate 3 aplicado ao trecho e a primeira medição do Gate 4.**

## Fase 4: Produção completa

- Todas as animações, efeitos, reações do palco e expressões.
- Os quatro quadros 2D, nas duas orientações.
- Interface, entrada, intervalo entre rounds, desfecho e resultado.
- Primeira partida guiada e modo treino.
- Som.
- Toque, para celular na horizontal.
- Acessibilidade.

**Quadros 2D:** o caminho padrão é usar os próprios modelos 3D em pose exagerada, com contorno preto grosso, cor chapada, sombra dura e linhas de velocidade. Assim o personagem não muda de rosto entre uma linguagem e outra. Se o resultado não alcançar a referência, registre e proponha ilustração.

**Vozes:** só se arquivos forem fornecidos. Sem eles, o jogo sai sem vozes. Não gere vozes que imitem pessoas reais.

**Encerra com os Gates 2, 3 e 4.**

## Fase 5: Verificação final

Aplique os Gates 1 a 4 à versão final empacotada, com **revisores novos**, que não participaram das fases anteriores. Corrija, repita os testes afetados e teste regressão.

# VERIFICAÇÃO

## Regras para todos os gates

- Os revisores são subagentes com contexto próprio. Quem implementa não julga.
- **O trabalho do revisor é apontar problemas.** Ele não corrige, não reescreve e não faz o teste que cabia a quem implementou.
- Entregue ao revisor apenas o que o gate lista. Nunca envie explicações, justificativas, histórico ou autoavaliação.
- Quem reprovou uma vez reavalia as correções. Na fase 5, entram revisores novos.
- Guarde todos os laudos, inclusive os negativos, sem edição.
- Se não for possível criar subagentes, declare isso. Nunca apresente autoavaliação como revisão independente.

**Gravidade**

| Nível | Significado |
|---|---|
| Crítico | Impede jogar ou quebra uma regra fundamental |
| Grave | Compromete muito o combate, a clareza, o visual ou a estabilidade |
| Moderado | Defeito que qualquer jogador percebe |
| Menor | Imperfeição limitada, que não viola requisito |

**Cada defeito traz:** descrição, gravidade, evidência, como reproduzir e critério objetivo de resolução.

**Um gate é aprovado quando** todos os critérios dele são cumpridos e não resta defeito acima de Menor. Defeito Menor não dispensa critério obrigatório.

Se um mesmo critério falhar três vezes seguidas, pare de ajustar e mude a abordagem. Registre a troca.

---

## Gate 0: Modelos

**Revisor:** diretor de personagens.

**Recebe:** as duas fichas e imagens dos modelos em pose neutra, nos ângulos das fichas, em cada expressão e em seis poses extremas (agachado, corrida, salto, braço erguido, caído, sentado).

**Não recebe:** código, malha nem explicações.

**Verifica:** semelhança com a ficha, proporção da cabeça, deformação de ombros, quadril, joelhos e mãos, peças atravessando o corpo, leitura das expressões à distância.

**Aprova quando:**

- Cada personagem é reconhecido de imediato em qualquer pose.
- Altura da cabeça com até 2 pontos percentuais de diferença em relação à ficha (28% no Elemarzinho, 34% no Fernandinho).
- Nenhum cabelo no Elemarzinho.
- Os requisitos da seção 11.1 do `GAME-DESIGN.md` são cumpridos. Esta parte é medida por script e anexada ao laudo, porque o revisor só vê imagens.

## Gate 1: Fidelidade do combate

**Revisor:** auditor de combate.

**Recebe:** `COMBATE.md`, `docs/DECISOES.md`, a simulação executável e a descrição do modo passo a passo.

**Não recebe:** os testes escritos por quem implementou. Ele escreve os próprios, a partir do documento.

**Verifica:**

- Preparação, execução, recuperação, alcance e dano de cada golpe, medidos na simulação em funcionamento.
- Custos e ganhos de Tinta e Processamento.
- Todas as combinações da tabela 8.2, "Quem vence quem".
- Os oito passos e os testes extras da seção 12.
- As condições da Faísca, da Tela Trincada e do Ponto Final alto.
- Situações de canto, troca de lado, golpes simultâneos e construção sobre construção.

**Aprova quando:**

- 100% dos tempos em ticks são iguais ao documento.
- Distâncias e danos têm diferença máxima de 1%.
- 100% das combinações e dos testes da seção 12 passam.
- 1.000 lutas repetidas com a mesma semente terminam em estado idêntico.
- Nenhuma situação deixa um lutador preso ou fora da arena.

## Gate 2: Jogabilidade e IA

**Revisor:** crítico de jogos de luta.

**Recebe:** o jogo em execução, o modo passo a passo, as seções 6 a 8 do `GAME-DESIGN.md`, os dados brutos das simulações e gravações de lutas.

**Verifica:** se há estratégia dominante, se a IA é justa e variada, se cada derrota do jogador tem explicação visível, se o ciclo de ataque, resposta, travamento e punição acontece, e se a primeira partida ensina.

**Aprova quando:**

| Critério | Limite |
|---|---|
| Duração mediana do round, com robô equilibrado | 20 a 50 s |
| Vitórias do robô novato contra o Júnior | Pelo menos 1 em 3 |
| Vitórias do robô forte contra o Sênior | 35% a 65% |
| Vitórias de qualquer robô de vício contra o Pleno | No máximo 35% |
| Vitórias de qualquer robô de vício contra o Sênior | No máximo 15% |
| Dano em uma sequência sem chance de resposta | No máximo 400 |
| Rounds com ao menos um travamento do laptop | Pelo menos 90% |
| Rounds decididos pelo tempo | No máximo 15% |
| Tempo entre o comando e a primeira mudança na tela | No máximo 50 ms |
| Reação da IA a algo novo na tela | Nunca abaixo do atraso da dificuldade |

O revisor também procura, por conta própria, formas de vencer sem mérito e de deixar a IA parada.

**Limite honesto deste gate:** robôs e agentes medem equilíbrio e clareza. Eles não provam que o jogo é divertido nem que o som funciona. Isso depende de pessoas jogando, e o relatório final deve dizer quantas jogaram e o que disseram.

## Gate 3: Qualidade visual

**Revisor:** crítico de arte de jogos.

**Recebe:** o vídeo de referência, as fichas, a arte do palco, imagens em 1920 × 1080 e gravações do jogo real. Além das imagens escolhidas por quem implementou, ele define outros momentos para captura.

**Não recebe:** código, explicações, histórico nem desculpas.

**Rubrica, de 0 a 10, com âncoras escritas antes da avaliação:**

| Critério | Peso |
|---|---|
| Fidelidade dos personagens às fichas | 20% |
| Leitura do combate | 20% |
| Animação e peso dos golpes | 15% |
| Efeitos: madeira, raio, janelas, travamento | 15% |
| Palco e luz | 15% |
| Quadros 2D e transição | 10% |
| Coerência e ausência de defeitos | 5% |

**Teste de leitura:** o revisor recebe 40 quadros parados, sem texto e sem interface, sorteados de lutas reais. Para cada um, responde quem ataca, com o quê e quem está em perigo.

**Procura em especial:** pés deslizando, corpo atravessando peças, golpe sem impacto, efeito que cobre os lutadores, ciano do ataque confundido com o telão, elemento encostando na borda, câmera que perde alguém, personagem diferente entre 3D e 2D.

**Aprova quando:**

- Nota ponderada de pelo menos 9,0 e nenhum critério abaixo de 8,0.
- Pelo menos 90% de acerto no teste de leitura.
- Lado a lado com o vídeo, o trecho da Fase 3 é reconhecido como o mesmo universo.

## Gate 4: Técnica e desempenho

**Revisor:** auditor técnico.

**Recebe:** jogo em execução, código, instruções de montagem, pacote final e ferramentas de medição.

**Mede:** uma luta gravada de 60 segundos com todas as mecânicas, após aquecimento, em 1920 × 1080.

**Aprova quando:**

| Critério | Limite |
|---|---|
| Tempo médio por quadro | 16,7 ms |
| Percentil 99 | 25 ms |
| Pior quadro após o aquecimento | 50 ms |
| Trabalho da simulação por tick | 2 ms |
| Memória após 20 partidas seguidas | Sem crescimento contínuo |
| Pacote completo | 15 MB |
| Tela inicial, em conexão de 20 Mbps | 3 s |
| Erros no console | Zero |
| Funciona sem internet após carregar | Sim |
| Montagem repetida do zero, só com o README | Sim |
| Requisitos de acessibilidade da seção 12 do `GAME-DESIGN.md` | Todos |

**Máquinas de referência:** MacBook Pro com chip Apple M3 Max e Google Chrome para computador; celular intermediário na horizontal, com mínimo de 30 quadros por segundo.

Se o ambiente não tiver essas máquinas, inclua no jogo uma página de medição que o Elemar abra com um clique e que mostre o resultado pronto para copiar. Até lá, o item fica **pendente**: não impede a fase seguinte, mas impede declarar a missão completa. Estimativa nunca é apresentada como medição.

# PRONTO QUANDO

1. Uma partida completa é jogada do menu ao resultado, nas três dificuldades.
2. Todas as mecânicas de `COMBATE.md` funcionam.
3. A luta do vídeo pode ser reproduzida do começo ao fim.
4. Os dois modelos finais estão no jogo, animados e fiéis às fichas.
5. O palco reage à luta como descrito.
6. A primeira partida ensina o essencial sem tela de instruções.
7. Os Gates 0 a 4 foram aprovados, com os Gates 1 a 4 repetidos na versão final por revisores novos.
8. Não resta defeito acima de Menor.
9. O desempenho foi medido nas máquinas de referência.
10. Documentos e jogo dizem a mesma coisa.
11. Cada requisito obrigatório tem evidência ligada na matriz.

**Terminar o código não é terminar a missão.** Se algum item não puder ser cumprido ou verificado, declare a missão **INCOMPLETA** e diga o que falta, por quê, o que foi tentado e qual é o próximo passo. Não suavize.

# ENTREGAS

1. **O jogo,** em uma pasta que abre no navegador, e uma página privada para jogar.
2. **Código-fonte,** com README: como montar, abrir, testar e medir.
3. **`GAME-DESIGN.md` e `COMBATE.md` atualizados,** com a lista do que mudou.
4. **`docs/DECISOES.md`,** com decisões, lacunas e ajustes de equilíbrio.
5. **`docs/REQUISITOS.md`,** a matriz com evidências.
6. **`docs/gates/`,** com todos os laudos originais, correções e reavaliações.
7. **Testes automáticos e simulações,** com os dados brutos.
8. **Inventário de recursos,** com origem e licença.
9. **Gravação de uma luta completa,** capturada do jogo real.
10. **Relatório final,** em uma página: situação, resultado de cada gate, desempenho medido, defeitos abertos, pendências e quantas pessoas jogaram.

# COMUNICAÇÃO

- Escreva em português, direto, sem travessões.
- Ao fim de cada fase, envie até cinco linhas: o que ficou pronto, resultado do gate, próxima fase e o link jogável, quando houver.
- Se algo atrasar ou mudar o que será entregue, avise na hora.
- Nunca diga que verificou o que não verificou.

Comece pela Fase 0.
