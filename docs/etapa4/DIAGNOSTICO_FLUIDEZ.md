# Diagnóstico de fluidez — por que a câmera "não fica lisa" (Etapa 4)

Data: 2026-12-01 · Branch `etapa4-visual` · **Só diagnóstico: nenhum arquivo do jogo foi alterado.**
Ferramentas novas em `test/etapa4/` (ver §6). Logs e JSON em `test/etapa4/out/`.

## 1. Resumo em 6 linhas

1. **Causa principal (confirmada):** em telas acima de 60 Hz (o Redmi Note 11 tem tela de 90 Hz; iPhones Pro, POCO X6 e muitos
   PCs têm 120/144 Hz) há quadros em que a física não roda; nesses quadros o jogo **recalcula a câmera a partir da posição antiga
   e ela fica parada**. A 90 Hz, **1 de cada 3 quadros repete a posição** e o jogador anda a **2,53 m/s em vez de 3,8** (−33%).
   A 120 Hz: metade dos quadros parados, 1,89 m/s. A 144 Hz: 59% parados, 1,56 m/s.
2. **Mira "pesada" (confirmada):** a suavização da câmera atrasa a mira **46–58 ms** e leva **150–178 ms para parar** depois que o dedo para.
3. **Engasgos (confirmados):** geração das mesas sem prazo por prédio (picos de 8–23 ms; 81 ms no processador 4× lento), passos da
   Rapier de 10–34 ms (e 130–690 ms no 1º passo após teleporte), troca de resolução dinâmica (26–92 ms cada).
4. **Resolução dinâmica (confirmada pelo código + modelo):** depois de qualquer lentidão, numa tela de 60 Hz **a resolução nunca volta a subir**
   (a regra só sobe com quadro < 15 ms, e a 60 Hz o quadro dura 16,7 ms) → imagem borrada até 0,55.
5. **Lixo de memória (medido):** 380–550 KB alocados por quadro → coleta de ~26 MB a cada ~0,5–1,5 s de jogo; quadros com 47–65 ms fora de
   qualquer parte medida (provável coleta de lixo — hipótese forte).
6. **Movimento sem rampa + balanço forte (medidos):** 0 → 3,8 m/s em 1 quadro; correndo, a cabeça sobe e desce **19 cm** e balança **13,6 cm** para os lados.

## 2. Como foi medido (e limites)

- Ambiente sem GPU (SwiftShader), 4 CPUs. **fps daqui não vale.** Por isso:
  - **FLU1 (`flu1_laco.js`)** para o laço real do jogo e chama `G.loop(now)` com **relógio sintético** que imita cada tipo de tela
    (60/90/120/144 Hz, 30/45/50 fps, quadros perdidos, variação de ±0,5 ms, engasgo de 120 ms). O desenho é desligado só durante a medição
    (não muda câmera/física). Mede em **tempo de jogo**: posição do jogador quadro a quadro, passos de física por quadro, balanço, giro da câmera
    com eventos **TouchEvent reais** no `#lookZone` (perfil Redmi) e **MouseEvent movementX** reais (PC). Zumbis retirados só neste teste
    (sem eles a medição de velocidade fica limpa; com eles, colisões davam variações falsas).
  - **FLU2 (`flu2_quadros.js`)** joga em tempo real correndo por uma rua longa (Rua Padre João Batista Réus), com zumbis, desenho e carregamento
    de setores. Cada quadro do navegador avança 1/60 s de jogo (como um celular a 60 Hz). Mede o **tempo de CPU por parte** em cada quadro,
    picos e a parte culpada, alocação de memória por parte, quedas de memória (coleta), layout/estilo por quadro (CDP), chamadas e triângulos.
    Desenha 1 de cada 4 quadros (o desenho no SwiftShader é muito lento e não muda a lógica). "lento" = CPU 4× mais lenta (CDP).
  - **FLU3 (`flu3_modelo.mjs`)** modelo numérico em Node do laço e da mira, **validado contra o FLU1** (90 Hz: 2,533 m/s e 33,3% no modelo e
    no jogo; 120 Hz: 1,90 × 1,89; 144 Hz: 1,58 × 1,56), usado para estimar as correções.
- Não medido aqui: tempo real de GPU, duração real das coletas de lixo no celular, taxa real de atualização do Redmi (MIUI pode estar em 60 ou 90 Hz).

## 3. Causas confirmadas (com números)

### C1 — Câmera parada em quadros sem passo de física (a mais grave)
Código: `main.js` `loop()` chama `player.update(dt)` e só depois `rw.step()` 0–3 vezes (`acc` de 1/60 s). Em `player.js`, o jogador parte de
`this.body.translation()` e manda `setNextKinematicTranslation(np)`; a câmera vai para `np`. Se no quadro não houver passo, o corpo não anda e
no quadro seguinte o cálculo **parte da mesma posição** → câmera repetida e distância perdida.

FLU1, andar em linha reta (3,8 m/s esperado), perfil Redmi, ~3 s por padrão:

| Tela / ritmo | Velocidade real | Quadros com a câmera quase parada | Variação da velocidade por quadro (cv) | Passos de física por quadro |
|---|---|---|---|---|
| 60 Hz exato | 3,80 | 0% | 0% | 1 em todos |
| 60 Hz ± 0,5 ms | 3,80 | 0% | 0,2% | 1 |
| 60 Hz, 5% quadros perdidos | 3,77 | 0,6% | 7,7% | 1 ou 2 |
| **90 Hz (Redmi Note 11)** | **2,53** | **33,3%** | **70,7%** | 0 em 1/3 dos quadros |
| 45 fps em tela de 90 Hz | 3,78 | 0% | 4% | 1 ou 2 |
| 50 fps | 3,77 | 0,7% | 8,2% | 1 ou 2 |
| 30 fps | 3,78 | 0% | 5,9% | 2 |
| **120 Hz** | **1,89** | **50,3%** | **100%** | 0 em metade |
| **144 Hz (PC)** | **1,56** | **58,9%** | **120%** | 0 em 59% |
| 60 Hz + engasgo de 120 ms a cada 2 s | 3,67 | 1,1% | 10,8% | (limite dt = 1/20 perde 70 ms por engasgo) |

Correndo (6,8 m/s): 90 Hz → 4,52 m/s, 34% parados; 120 Hz → 3,39 m/s, 50% parados. No PC (Médio) os números são iguais (`flu1_PC_Q1_normal.json`).
**Efeito visível:** ao andar ou correr numa tela de 90/120 Hz a imagem "anda-para-anda" 30–60 vezes por segundo — exatamente a sensação de
"tela não lisa"; o jogador também fica mais lento. Zumbis, carros e destroços próximos são desenhados direto da posição da física, sem
interpolação: pelo código, sofrem o mesmo efeito (não medido).

### C2 — Suavização da mira atrasa e "arrasta"
Código: `player.js` `kl = 1 - exp(-dt*22)` (constante de tempo 45 ms). FLU1 com eventos de toque reais (dedo a 300 px/s) e mouse real (400 px/s):

| Tela | Toque 120 Hz: atraso / parar | Toque 180 Hz: atraso / parar | Mouse 1000 Hz: atraso / parar |
|---|---|---|---|
| 60 Hz | 54 ms / 167 ms | 49 ms / 167 ms | 43 ms / 150 ms |
| 90 Hz | 49 ms / 178 ms | 46 ms / 178 ms | 45 ms / 144 ms |
| 120 Hz | 58 ms / 175 ms | 51 ms / 175 ms | 46 ms / 150 ms |

(atraso = quanto a mira fica atrás do dedo/mouse; parar = tempo até ficar a menos de 0,1° do destino.) Esse atraso soma-se ao atraso
da própria tela/toque. A suavização ajuda pouco na regularidade: sem ela, a variação do giro por quadro é 0% na maioria dos casos e 15–39% só
quando a taxa do toque/mouse não combina com a da tela (90 Hz com toque a 120 Hz: 35%; mouse 125 Hz a 120 Hz: 30%); com ela, 1,5–9%.
Sensibilidade do toque: 0,0058 rad/px = **290° para arrastar a largura da tela do Redmi** (425° no PC 1280 px) — mira muito sensível (hipótese
de conforto, ver H4).

### C3 — Picos de CPU (FLU2, 60 Hz de jogo; "lento" = CPU 4×)

| Perfil | Lógica p50 / p95 / p99 (ms) | Lógica > 8 ms | > 16 ms | Pior quadro |
|---|---|---|---|---|
| Redmi Leve, normal (2.335 quadros, 260 m) | 1,7 / 3,9 / 7,2 | 0,8% | 0,3% | 141 ms (1º passo da Rapier após teleporte) |
| Redmi Leve, lento | 9,6 / 16,1 / 25,6 | 69,6% | 5,2% | 714 ms (idem) |
| iPhone 14 Médio, normal | 1,9 / 4,8 / 8,9 | 1,2% | 0,3% | 137 ms (idem) |
| iPhone 14 Médio, lento | 8,3 / 15,8 / 28,4 | 53,6% | 4,7% | 629 ms (idem) |

Envio do desenho (CPU, SwiftShader): Redmi Leve 2,5 ms (normal) / 12,2 ms (lento) por quadro desenhado; 13 chamadas e ~67 mil triângulos
(Leve), 17 chamadas (Médio). **No lento, lógica + desenho ≈ 22 ms por quadro: não cabe em 16,7 ms (60 Hz) nem em 11,1 ms (90 Hz).**

Culpados dos picos (repetidos durante a corrida):
- **Mesas** (`world.tablesTick`): o prazo (0,6 ms celular / 1 ms PC) só é checado **entre prédios**; um prédio custa em média **1,28 ms** e até
  **12 ms** (normal) / **23–81 ms** (lento). Ainda faltavam **2.284 prédios** no começo (~2,9 s de CPU no normal, ~12 s no lento), ou seja,
  ~1 prédio por quadro durante os primeiros ~40 s de jogo.
- **Rapier** (`rw.step`): picos de 10–15 ms (normal) e 17–34 ms (lento) a cada poucos segundos; 121–151 ms no iPhone Médio lento logo após
  o início; 134 ms (normal) / 590–690 ms (lento) no 1º passo depois de teleportar (área inteira nova). Média 0,55 ms (normal) / 2,7–3,2 ms (lento).
- **Visibilidade** (`updateVisibility`): pico isolado de 16 ms (normal) / 54 ms (lento).
- **Fora de todas as partes medidas**: 47–65 ms em alguns quadros do lento, sem parte culpada → provável coleta de lixo (ver C5).
- **Resolução dinâmica**: cada troca chama `setSize` (realoca o buffer): **26 ms e 92 ms** medidos (relógio real, `flu2_Redmi_Q0_normal_real.json`).
- Carregamento de setores: bem fatiado (máx. 2,5–2,8 ms) — **não** é causa.

### C4 — Resolução dinâmica não volta (imagem borrada)
Regra em `main.js` `_adapt`: a cada 1,5 s, desce 0,1 se a média > 24 ms; sobe 0,05 só se a média < 15 ms. Modelo FLU3 (mesma regra):
- 5 s a 30 fps (ex.: carregando) e depois 60 s cravados a 60 Hz → **fica em 0,70 para sempre**.
- 60 s a 40 fps (ou alternando 16,7/33,3) → **cai para 0,55 e fica** (5 trocas, cada uma com o engasgo do `setSize`).
- A 90 Hz volta a 1,0, mas em 9 trocas (9 engasgos).
No relógio real do SwiftShader caiu 1,0 → 0,55 em ~7,5 s (5 trocas).

### C5 — Lixo de memória por quadro
Média por quadro (FLU2, memória exata): Redmi Leve **378 KB** (normal) / 395 KB (lento); iPhone Médio **546 KB** / 450 KB.
Por parte: física ≈ **185–200 KB/quadro** (isolado: **54 KB por passo** com 2.057 colisores e 270 corpos — origem ainda não identificada,
hipótese H5), mesas 126–275 KB/quadro (enquanto gera; 58 KB por prédio), zumbis 9–16 KB, visibilidade 10–13 KB, desenho 5–9 KB.
Resultado: **queda de ~26 MB a cada ~30–70 quadros** (81 coletas grandes em 39 s de jogo no Redmi normal).

### C6 — HUD força layout todo quadro
CDP: **1,0 layout + 1,0 recálculo de estilo por quadro** (textos de vida/fome/fôlego/relógio e `style` reescritos todo quadro em `hud.update`).
Custo: 0,33–0,44 ms/quadro (normal) e **1,77 ms/quadro no lento**.

### C7 — Movimento e balanço da câmera
- Sem rampa: velocidade 0 → 3,8 m/s no 1º quadro e 3,8 → 0 no 1º quadro depois de soltar (medido).
- Balanço medido (60 Hz): **andando** 7,5 cm de altura (pico a pico), 4 cm para os lados, inclinação 0,95°;
  **correndo** 19,1 cm de altura, 13,6 cm para os lados, 1,15°. O balanço vertical acontece 2× por "passo" de som (o som toca 1 vez por ciclo).
- Limite `dt ≤ 1/20 s`: num engasgo de 120 ms o jogo "perde" 70 ms (velocidade média 3,67 m/s com 1 engasgo a cada 2 s).

## 4. Hipóteses (não confirmadas aqui)

- **H1** O Redmi Note 11 roda o navegador a 90 Hz (depende do ajuste "Taxa de atualização" do MIUI; o padrão pode ser 60). Se estiver em 60 Hz,
  C1 quase não aparece nele — mas aparece em POCO X6 / Edge 60 Neo / Moto G 5G (120 Hz) e PCs de 144 Hz. **Conferir no aparelho:** mostrar no DIAG a
  mediana do intervalo entre quadros e a % de quadros sem passo de física.
- **H2** Safari em iPhone Pro limita a página a 60 Hz por padrão (ajuste "Prefer Page Rendering Updates near 60fps") → C1 não apareceria no iPhone Pro
  com Safari; apareceria no Chrome Android a 120 Hz.
- **H3** Os quadros "fora das partes" (47–65 ms no lento) são coletas de lixo maiores; no celular cada coleta pequena deve custar 1–5 ms. Precisa de
  perfil de memória no aparelho (ou trace do Chrome) para confirmar.
- **H4** A sensibilidade do toque (290° por largura de tela) torna a mira nervosa; com suavização de 45 ms isso vira "pesado e nervoso" ao mesmo tempo.
- **H5** A alocação de ~54 KB por passo da Rapier vem do código de ligação JS↔WASM do `rapier3d-compat` (ou de consultas por quadro com objetos
  novos). Investigar com o perfil de alocação do Chrome antes de mexer.
- **H6** Chrome Android entrega `touchmove` alinhado ao quadro (já agrupado); por isso `getCoalescedEvents`/Pointer Events **não** mudariam a
  regularidade: o jogo já usa a diferença entre a última posição e a anterior (a soma não perde movimento). Prioridade baixa.
- **H7** Zumbis/carros/destroços tremem a 90/120 Hz pelo mesmo motivo de C1 (desenhados direto da física, sem interpolação). Pelo código; não medido.

## 5. Correções propostas (uma por commit, nesta ordem), com números esperados

| # | Correção | Números esperados (medidos no modelo FLU3 validado / medições) | Custo/risco |
|---|---|---|---|
| P1 | **Passo fixo + interpolação**: mover o jogador dentro do passo de 1/60 s (como a física) e desenhar a câmera interpolada entre os 2 últimos passos (`alfa = acc·60`). Rotação (yaw/pitch) continua aplicada por quadro, sem interpolação. Depois, o mesmo para zumbis/carros perto (H7). | 0% quadros parados e 3,80 m/s em **todas** as taxas (60/90/120/144 Hz, 30–50 fps, com variação). Hoje: 33% (90 Hz), 50% (120 Hz), 59% (144 Hz). | +0 ms de CPU; posição até 1 passo atrás (média 8 ms). Mexe em `main.js`/`player.js`; rodar b2, b4, f1, d1, e1, i1. |
| P1-alt | (mais simples) 1 passo de física por quadro com passo = dt do quadro (limitado a 1/30; 2 passos acima disso). | Mesmo resultado visual (0% parados, 3,80 m/s). | Física roda 90–144×/s em telas rápidas (+50% a +140% de CPU de física por segundo; Redmi lento a 90 Hz: ~+1,1 ms por quadro, de 2,1 para 3,2 ms). Pior no Redmi → **preferir P1**. |
| P2 | **Mira mais direta**: suavização k 22 → 60 no toque e **sem suavização no mouse** (padrão de jogos de PC). Sensibilidade do toque proporcional à largura (ex.: 180° por largura; Redmi 0,0036 rad/px) + controle no menu. | Toque: atraso 46–58 → **18–23 ms**, parar 167–178 → **42–50 ms**; variação do giro 0–13% (pior caso 90 Hz × toque 120 Hz). Mouse: atraso 43–57 → **8–11 ms**, parar → 0. | Só `player.js`/`ui.js`. Teste novo: FLU1. |
| P3 | **Mesas sem pico**: dividir `placeTables` em etapas com prazo (retomável) **ou** gerar as mesas na abertura num Web Worker / pré-calcular (são determinísticas; conferir com `fixtures/mesas_v11.json` + g1/g2/h1). | Nenhuma fatia > 2 ms (hoje 8–23 ms normal, até 81 ms lento); −126–275 KB/quadro de lixo nos primeiros ~40 s. | Mesas/loot não podem mudar de lugar: g2 e h1 garantem. |
| P4 | **Resolução dinâmica estável**: medir o período da tela (mediana do intervalo) e subir quando a média < 85% desse período; descer só com média > 1,4× o período por 3 s seguidos; no máximo 1 troca a cada 5 s; mínimo 0,7 no Leve. | Sem resolução "presa" em 0,55–0,70 depois de uma lentidão; ≤ 1 engasgo de `setSize` (26–92 ms aqui) a cada 5 s em vez de 5–9 seguidos. | Só `main.js` `_adapt`. |
| P5 | **HUD sem layout por quadro**: escrever texto/estilo só quando o valor muda (vida, fome, fôlego, relógio a cada minuto de jogo). | Layout/estilo por quadro 1,0 → ~0,05; −0,4 ms (normal) / −1,8 ms (lento) por quadro. | `ui.js`; rodar f1 (Redmi/iPhone), f2, f3. |
| P6 | **Menos lixo**: investigar a alocação da Rapier (H5) e reaproveitar objetos nas consultas por quadro (zumbis, visibilidade). | Meta: < 100 KB/quadro (hoje 378–546) → coletas 4–5× mais raras. | Investigação primeiro (perfil de alocação). |
| P7 | **Movimento com peso**: rampa 0 → 3,8 m/s em ~0,12 s e freio em ~0,08 s; balanço menor (andando ~3 cm de altura, 2 cm lado; correndo ~6 cm / 4 cm; inclinação ≤ 0,6°) + opção "balanço da câmera" (normal / reduzido / desligado). | Balanço correndo 19 → ~6 cm; mudança de velocidade espalhada em 7 quadros em vez de 1. | Ajuste de sensação: comparar em vídeo antes/depois. |
| P8 | Primeiro passo após teleporte/abertura: o jogo já segura o jogador ("Preparando área…"); fazer 1–2 passos de física "de aquecimento" durante a espera. | Tira o pico de 130–690 ms do primeiro quadro jogável. | Baixo. |

Ganho esperado no orçamento do Redmi Leve (lento 4×): P3 + P5 tiram ~1,5–3 ms por quadro nos primeiros 40 s e os picos de 20–80 ms;
P1 e P2 não custam CPU. Nenhuma das correções aumenta chamadas de desenho ou triângulos.

## 6. Ferramentas (não mudam o jogo)

Servidor: `PZ_PORT=8769 node test/serve.mjs` (serve o `game/` desta cópia). Playwright via `/opt/node-tools/node_modules/playwright`,
`chromium.launch()` sem opções (com `FLU_MEM=1` acrescenta só `--enable-precise-memory-info`). Rode **um por vez**:

```sh
cd test/etapa4
PZ_PORT=8769 node runner.cjs flu1_laco.js 0 Redmi > out/flu1_redmi.log          # ~40 s
PZ_PORT=8769 node runner.cjs flu1_laco.js 1 "" > out/flu1_pc.log                  # mouse
FLU2_S=120 FLU_MEM=1 PZ_PORT=8769 node runner.cjs flu2_quadros.js 0 Redmi normal > out/flu2_redmi_q0_normal.log   # ~2,5 min
FLU2_S=150 FLU_MEM=1 PZ_PORT=8769 node runner.cjs flu2_quadros.js 0 Redmi lento  > out/flu2_redmi_q0_lento.log
FLU2_S=120 FLU_MEM=1 PZ_PORT=8769 node runner.cjs flu2_quadros.js 1 "iPhone 14 landscape" normal > out/flu2_iphone_q1_normal.log
FLU2_HZ=0 ... flu2_quadros.js   # relógio real (mostra a resolução dinâmica caindo)
node flu3_modelo.mjs                                                               # modelo: atual × P1 × P1-alt, mira, resolução
```

Critérios para aprovar as correções depois (re-rodar FLU1/FLU2/FLU3): quadros parados 0% e velocidade 3,8 ± 0,05 m/s em 60/90/120/144 Hz;
atraso da mira ≤ 25 ms (toque) e ≤ 12 ms (mouse); nenhuma parte > 4 ms no normal fora do 1º quadro; layout ≤ 0,1 por quadro;
alocação < 100 KB/quadro; resolução volta ao máximo em ≤ 10 s depois de uma lentidão; chamadas e triângulos iguais aos de hoje.

## 7. Implementado × testado

- ✅ Ferramentas FLU1/FLU2/FLU3 implementadas e executadas (resultados acima, todos terminaram com código 0, sem erros no console).
- 📋 Correções P1–P8: **planejadas**, nenhuma implementada.
- ⚠️ Nada foi medido em celular real; GPU real não medida.
