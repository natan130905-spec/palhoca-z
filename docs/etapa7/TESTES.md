# Etapa 7 · bloco 1 — testes, medidas e capturas (QA, 2026-12-04)

Bloco 1 = preparação (cartaz VERDURAS) + F0 (linha de base) + L0 (base comum) + D0 (memória dos interiores) + correções da revisão.
Branch `etapa7`, worktree `/home/user/palhoca-z-etapa7`. Antes = tag `integracao-v1` (a versão da prévia), extraída em
`/home/user/palhoca-z-etapa7-antes-iv1` e servida na porta 8892; depois = esta cópia, porta 8891.

Regras seguidas: um teste de navegador por vez (SwiftShader, sem GPU), esperando a carga da máquina ficar < 5; log em
`test/etapa7/out/qa/<nome>.log` e resumo em `test/etapa7/out/qa/resumo.log` (hora, carga, código de saída, linhas "FALHA", erros de console).
Teste que não terminou não conta. Vários testes saem com código 0 mesmo falhando: a coluna "resultado" foi lida do relatório de cada log.
Repetidos: a rodada anterior fica como `<nome>_r1.log`. Roteiro: `bash test/etapa7/rodar_qa.sh <node|reg|perf|igual|cap> [nomes…]`.

## 1. Correções da revisão (o que mudou neste QA)

| Item da revisão | O que foi feito | Teste |
|---|---|---|
| medir.html: tela apagando / medida parada | `medir()` descarta os quadros da pausa (aba escondida ou jogo pausado), retoma o jogo, marca `pausou=1`; prazo de tempo de medida + 120 s (`incompleta=1`); resumo destaca "tela apagou"; aviso vermelho se a trava de tela for negada (`R.trava`); instrução nova: ajustar o tempo de tela para 30 min (página e `MEDIR_REDMI.md`) | medir_teste: pausa simulada na praça → retomou, `pausou=1`, fps > 0 |
| medir.html: corrida ao trocar de bloco | cada abertura leva um carimbo `n` em `?pz7=`; a página só aceita o jogo cujo `window.pz7.n` é o novo | medir_teste: jogo velho deixado PAUSADO na troca → mediu o novo (sombra 1024, programas 22 → 28) |
| medir.html: quadro isolado no artifact | `SecurityError` ao ler o quadro vira erro claro na hora ("quadro isolado…"), em vez de esperar 120 s | não testado (só acontece num artifact isolado) |
| crescer sem folga | cresce para max(1,25 × pedido, 1,5 × atual), múltiplo de 4096, até o teto | dd0_node 23/0: cresceu 65.536 → 131.072 para 101.958; +18.408 logo depois não realocou |
| pzTempo sem limite (fp16) | `PZ_VENTO_GLSL` declara `uniform highp` (WebGL2 garante highp; mesma precisão no vértice e no fragmento). Não voltamos o tempo a zero (cada volta seria um salto no vento). Em fp32, 24 h de jogo = passo de ~0,008 s | E7-0 C8 |
| igual_tag fraco | relatório ganhou percentil 99,9 e % de pixels > 8 níveis (tag × tag e atual) | igual_tag deste QA |
| SOMBRAS.md fora do git | commitado (`docs/etapa7/SOMBRAS.md`) | — |
| **Não mudado, com motivo** | dd0_imagem (pixels isolados até 23 níveis): as capturas antes × depois desta rodada não mostram costura (cozinha/quarto: média ≤ 0,22, > 8 níveis ≤ 0,16% px, espalhados). A hipótese mais provável é a escolha de mip em triângulos finos vistos de lado (a UV quantizada muda a derivada), não a UV caindo no vizinho do atlas (erro de UV ≤ 0,5/65535 ≈ 0,03 texel num atlas de 4096). Não confirmado em GPU real. Troca de máscara do L3: é do L3. pkill: este QA para só os PIDs dos próprios servidores. "Viva Cola": decisão do responsável. | |

## 2. Regressões — resultado (todas terminaram; ver repetições)

| Teste | Resultado | Obs. |
|---|---|---|
| chao_md5 (guardião do chão) | OK, md5 fe60f725… | |
| E7-0 (Node) | tudo OK (+C8 highp) | |
| E7-0b (Node, `_adapt`) | tudo OK | |
| dd0_node (Node) | 23 OK / 0 FALHA | +1 conferência da folga |
| medir_teste (medir.html modo teste) | MEDIR OK, 0 falhas, 247 s | pausa e troca de bloco simuladas |
| fumaça Leve / Alto | 18/0 · 18/0 | entra andando na casa #246 |
| a1 Q0 / Q1 | 3.489 malhas, 352.418 instâncias, 63/15 e 83/29 geometrias/texturas | = QA da integração |
| a3 Q1 | idêntico ao QA da integração (diff do log vazio, fora o heap) | |
| a4 Q0/Q1/Q2 | ver §3 | |
| b2 Q0 normal | 0 erros nos teleportes | |
| c1 Q1 | **13/1 nas 3 rodadas** (0,47 / 0,41 / 0,33 h; precisa > 0,5) | **não passou.** A mesma versão de antes (integracao-v1) passou 1 vez com 0,53 h. Ver §2b |
| c2 Redmi | 4/0 | |
| f1 Redmi | 35/0 | |
| g1 Q1 · g2 Q0 | 18/0 · 6/0 | |
| h1 Q0 | 19/0 na 2ª rodada | 1ª: 18/1 — achou o item, mas o texto do aviso ainda estava vazio (o teste lê o `#pickHint` no mesmo quadro em que `find()` acha o item; `interact` não mudou) |
| i1 Q0 | 30/0 | |
| JAN1 Leve | 14/0 | |
| AJ1 Redmi | 44/0 | |
| DIR1 Redmi | 34/0 na 2ª rodada | 1ª: 33/1 — "regra 22–25/255 com o Diretor ligado: 25,1" (beira do limite; o Diretor está desligado por padrão e não foi tocado) |
| MB1 Leve | 17/1 | a mesma falha do QA: os 4 prédios conhecidos (#295, #821, #1065, #2056) |
| DT1 Leve · QT1 Leve | 16/0 · 17/0 | |
| QA2 + DD0 Leve (d0_memoria Q0 Redmi) | 0 descartes nas 3 malhas, 25 B/vértice, DIAG com contador | 923 s |
| QA2 + DD0 Médio (d0_memoria Q1, desenhando 1 de 10 chamadas) | 0 descartes; detalhe 104,1 de 120 mil vértices (87% do teto) | 1308 s; chamadas/triângulos desse QA2 não valem (`D0_PULA=10`) |
| FLU2 Redmi Leve normal | 0 quadros segurados, 0 trocas de resolução | §3 |
| programas (sonda_programas) | §3 | |
| igual_tag (contra a referência do F0 = integracao-v1 + cartaz) | Q0/Q1/Q2, 0 erros, programas 22/52/52 nas duas. Pior máximo 31 (noite com lanterna, Médio e Alto); **pior percentil 99,9 = 7** (tag × tag 4); **pior % de pixels > 8 níveis = 0,051%** (tag × tag 0,020%); médias < 0,01 | a diferença da noite fica em volta de uma janela acesa e da linha do muro (interiores ainda carregando; o F0 com código idêntico já tinha dado 31 nessa tomada). Dia: abaixo ou igual ao tag × tag |

Repetições (rodada anterior em `<nome>_r1.log`): h1 (passou), DIR1 Redmi (passou), c1 (falhou 3×), capturas (1ª rodada pegou quintais pela
metade nas duas versões: o teste foi corrigido para esperar "pronto" por 90 quadros seguidos). `prog_q1` foi cortado pelo limite de 2 h da
tarefa em segundo plano (`prog_q1_r1_interrompido.log`, não conta) e refeito.

### 2b. c1 — por que não passou (investigado, não resolvido)
- O c1 mede quantas horas de jogo andam em 10 s reais com o relógio ×60 e exige > 0,5 h. O laço do jogo limita o passo a 0,1 s por quadro
  (`main.js`, `real = min(0.1, …)`, inalterado desde antes): com quadros de 1 a 25 s no SwiftShader, o tempo de jogo "perdido" depende de
  quantos quadros lentos caem dentro da janela.
- Sonda `test/etapa7/sonda_c1.js` (4 janelas de 10 s seguidas, alternando antes × depois, 2 rodadas): antes 0,97 / 0,08 / 0,27 / 0,37 e
  0,93 / 0,12 / 0,17 / 0,45 h; depois 0,99 / (nenhum quadro em 10 s) e 1,01 / 0,08 / 0,28 / 0,31 h. O padrão de quadros lentos é o mesmo nas
  duas versões (render 92–115 ms por quadro na 1ª janela, quadros de 23–26 s na 2ª, interiores ainda carregando).
- O relógio, o laço e o dia/noite não mudaram no bloco 1 (`git diff integracao-v1 -- game/js/main.js`: só `atmosQuadro`, `?pz7=` e o `_adapt`).
- Conclusão honesta: **não encontrei diferença de código que explique**; com 4 rodadas do c1 (3 depois, 1 antes) não dá para afirmar nem
  descartar uma piora pequena de ritmo no Médio durante a carga. Fica pendente: medir o ritmo de quadros no PC/celular reais.

## 3. Medidas antes (integracao-v1) × depois (etapa7) — mesma máquina, alternadas

**a4 — chamadas / triângulos (praça · bairro · borda):**

| Qualidade | antes | depois |
|---|---|---|
| Leve | 109 / 358 mil · 83 / 206 mil · 60 / 148 mil | 109 / 358 mil · 83 / 206 mil · 56 / 147 mil |
| Médio | 193 / 773 mil · 185 / 540 mil · 117 / 353 mil | 192 / 770 mil · 185 / 540 mil · 118 / 355 mil |
| Alto | 269 / 1,10 mi · 265 / 738 mil · 166 / 470 mil | 269 / 1,10 mi · 265 / 738 mil · 166 / 470 mil |

A borda do Leve oscila entre 55 e 60 entre rodadas também na mesma versão (F0: 55–56; aqui antes 60): o a4 mede 3,5 s depois do teleporte.

**Memória JS após coleta (mem_qa, 3 leituras):**

| Qualidade | antes | depois | geometria da cena |
|---|---|---|---|
| Leve | 123,3 / 129,7 / 123,3 (mediana 123,3 MB) | 123,7 / 122,2 / 115,5 (mediana 122,2 MB) | 19,0 → 10,9 MB |
| Médio | 142,8 / 142,2 / 142,6 (mediana 142,6 MB) | 126,6 / 126,9 / 127,1 (mediana 126,9 MB) | 29,1 → 13,4 MB |

O Leve oscilou mais nesta rodada (o D0 tinha medido 123,6 → 115,8). A geometria da cena caiu igual ao D0 nas duas.
QA2 com coleta no fim (só depois): Leve 126 MB (D0: 125,5), Médio 137 MB (D0: 136,5).

**FLU2 Redmi Leve (120 s):**

| | antes | depois |
|---|---|---|
| lógica média / p95 / p99 | 2,13 / 3,4 / 5,2 ms | 1,88 / 3,0 / 4,8 ms |
| quadros segurados | 0 | 0 |
| trocas de resolução | 0 | 0 |
| memória no fim | 140,4 MB | 115,2 MB |

**Programas (sonda_programas, praça, 3 / 30 / 90 s depois de os interiores pararem):** Leve 22 → 22, Médio 52 → 52, Alto 52 → 52,
com a mesma lista de usos por programa nas três qualidades. (O L0 tinha medido 37 no Médio com a mesma sonda; desta vez as duas versões
deram 52: o número depende de a mobília ter carregado, e as duas versões andaram juntas.)

## 4. Capturas antes × depois

`docs/etapa7/ANTES_DEPOIS_bloco1.jpg` (Leve e Alto; rua de casas, praça de dia, cozinha e quarto da casa #461, cartaz). Imagens em
`docs/etapa7/img/{antes,depois}/`. Script: `test/etapa7/capturas_bloco1.mjs` + `test/etapa7/montar_antes_depois.py`. Olhada a olho, inteira.
- Cartaz: **HORTIFRUTI → VERDURAS** visível no comércio #1655 (perto da praça), Leve e Alto. É a única diferença grande (0,29–0,31% dos pixels > 8 níveis, todos no cartaz).
- Rua de casas e praça: iguais (> 8 níveis em ≤ 0,02% dos pixels; média ≤ 0,02). Mesmo número de unidades de interior e quintal nas duas versões.
- Quarto: igual (≤ 0,008%). Cozinha: média 0,22, 0,19% dos pixels > 8 níveis no Alto — pontos espalhados no piso e, o maior, uma faixa
  diagonal levemente mais escura numa soleira clara perto da câmera (largura de poucos pixels). Provável borda de sombra mudando com a normal
  em 8 bits (Int8) do D0 — **não confirmado**. A olho, só se vê ampliando.
