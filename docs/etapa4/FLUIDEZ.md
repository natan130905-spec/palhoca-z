# Fluidez — câmera e movimento lisos (Etapa 4)

Data: 2026-12-01 · Branch `etapa4-visual` · Base: diagnóstico em `docs/etapa4/DIAGNOSTICO_FLUIDEZ.md`.
Ponto de restauração: tag `restauracao-pre-fluidez` + `/home/user/palhoca-z-backups/restauracao-pre-fluidez.tgz`.

## 1. Resumo

A tela "não lisa" tinha uma causa principal: em telas de 90/120/144 Hz o jogo repetia a posição da câmera em 1 de cada 3
(90 Hz) a 6 de cada 10 (144 Hz) quadros. Isso foi corrigido: o jogador anda dentro do passo fixo da física e a câmera é
desenhada **interpolada** entre os dois últimos passos. Também: mira com ~1 quadro de suavização (antes ~3), sensibilidade
nova e ajustável no menu, balanço da cabeça ~3× menor (com opção de desligar), rampa curta de aceleração, mesas geradas
com prazo, HUD sem layout por quadro e resolução dinâmica que volta a subir.

| O que | Antes | Depois |
|---|---|---|
| Quadros com a câmera parada, andando a 90 Hz (Redmi) | 33,3% | 0,4% |
| idem 120 Hz / 144 Hz | 50,3% / 58,9% | 0,6% / 0,5% |
| Velocidade real andando a 90 / 120 / 144 Hz (deveria ser 3,8 m/s) | 2,53 / 1,89 / 1,56 | 3,76 / 3,76 / 3,76 |
| Erro da posição da câmera por quadro, p95 (90 Hz) | 4,2 cm | 0,001 cm |
| Atraso da mira no toque | 42–58 ms | 15–30 ms |
| Tempo para a mira parar depois do dedo (toque) | 167–178 ms | 33–50 ms |
| Atraso da mira no mouse | 36–57 ms | 6–21 ms |
| Balanço correndo (altura / lado / inclinação) | 19 cm / 13,6 cm / 1,15° | 5,8 cm / 3,6 cm / 0,45° |
| CPU da lógica, Redmi Leve normal (p50 / p95 / p99 / pior) | 1,7 / 3,9 / 7,2 / 141 ms | 1,5 / 2,7 / 4,2 / 9,4 ms |
| CPU da lógica, Redmi Leve lento 4× | 9,6 / 16,1 / 25,6 / 714 ms | 7,8 / 12,4 / 15,6 / 111 ms |
| CPU da lógica, iPhone 14 Médio normal | 1,9 / 4,8 / 8,9 / 137 ms | 1,5 / 2,6 / 4,0 / 88 ms |
| CPU da lógica, iPhone 14 Médio lento 4× | 8,3 / 15,8 / 28,4 / 629 ms | 6,7 / 11,2 / 14,4 / 95 ms |
| Layouts do navegador por quadro (HUD) | 1,0 | 0,02 |
| Resolução dinâmica, relógio real (Redmi) | caiu 1,0 → 0,55 e ficou (5 trocas, até 92 ms cada) | oscila 0,9 ↔ 1,0, termina em 1,0 (4 trocas, ≤ 4,4 ms) |
| Chamadas de desenho / triângulos (Leve) | 13 / 67.212 (mediana) | 13 / 67.212 (mediana) — sem mudança |

"Antes" = código na tag `restauracao-pre-fluidez`. **Tudo medido no ambiente sem GPU (SwiftShader)**: são tempos de CPU e
tempo de jogo, não fps. Nada foi medido em celular real.

## 2. O que mudou (arquivos e commits)

| Commit | Assunto | Arquivos |
|---|---|---|
| `1ec6136` | Mesas geradas com prazo **dentro** do prédio (gerador retomável) | `furniture.js`, `world.js` |
| `62bac5c` | Mesas: pausa também na verificação de circulação e na busca de área livre | `furniture.js` |
| `7d8f31b` | HUD só escreve no DOM quando o valor mostrado muda | `ui.js` |
| `9f9ed6f` | Resolução dinâmica com histerese | `main.js` |
| `effb103` | Câmera lisa (passo fixo + interpolação), mira, balanço, rampa, ajustes no menu | `main.js`, `player.js`, `ui.js`, `index.html` |

### 2.1 Passo fixo + interpolação (causa principal)
- `main.js` `loop()`: `player.update(dt)` (olhar, ações, intenção de movimento) → para cada passo de 1/60 s:
  `player.step(1/60)` + `rw.step()` → `player.late(dt, alfa)` com `alfa = acc·60` (câmera, ataque, arma na mão).
- `player.step()`: o controlador do Rapier move o corpo com o passo fixo (antes: com o `dt` do quadro, e o movimento se
  perdia nos quadros sem passo). Guarda a posição de antes e de depois do passo.
- `player.late()`: câmera em `P.eye` = posição interpolada entre os 2 últimos passos (até 1 passo de atraso, média ~8 ms).
  Salto > 1 m (teleporte do DIAG, testes, reinício) não é interpolado.
- Tolerância de 0,1 ms no acumulador: numa tela de 60 Hz o acumulador ficava exatamente na divisa de 1/60 e o
  arredondamento fazia o alfa pular entre ~0 e ~1 (achado e corrigido nos testes).
- `P.pos` continua sendo a posição da física (zumbis, setores, mesas, interação não mudaram).

### 2.2 Mira (toque e mouse)
- A entrada do quadro (soma de todos os eventos de toque/mouse desde o quadro anterior) é lida **uma vez por quadro**
  (`Input.takeLook`). A soma das diferenças dá o mesmo total que `getCoalescedEvents`; por isso não foi preciso trocar para
  Pointer Events (hipótese H6 do diagnóstico).
- Suavização de ~1 quadro: toque `k = 60` (16 ms), mouse `k = 120` (8 ms). Antes `k = 22` (45 ms) para os dois.
- Sensibilidade do toque: **200° para arrastar a largura da tela** (antes 0,0058 rad/px ≈ 290° no Redmi). Curva leve:
  até 400 px/s é linear (precisão); arrastos rápidos ganham até +35% (a partir de 1.600 px/s) para virar sem arrastar a tela toda.
  Mouse: 0,0024 rad/px, sem curva (padrão de PC).
- Menu inicial/pausa: **Mira** 50–200% e **Balanço** normal / reduzido / desligado (salvos em `pz_sens` / `pz_bob`, valem na hora).

### 2.3 Movimento e balanço
- Rampa: 0 → 3,8 m/s em 7 quadros (~0,12 s); freio em 5 quadros (~0,08 s). Antes: em 1 quadro.
- Balanço da cabeça ~3× menor, entra e sai aos poucos (não liga/desliga de um quadro para o outro); inclinação lateral menor;
  aterrissagem afunda e volta em 0,3 s (antes: descia 9 cm de uma vez); respiração menor. Multiplicado pela opção "Balanço".

### 2.4 Picos de CPU
- **Mesas**: `placeTables`/`circulationGrid` viraram geradores que pausam entre tentativas e dentro das buscas na grade;
  `tablesTick` retoma o prédio em andamento até o prazo do quadro. Resultado idêntico (g2: 3989 de 3989 mesas iguais às da v11).
  Teste isolado (FLU4, processador 4× lento, prazo 0,6 ms): maior chamada **21,8 → 11,6 ms**; chamadas > 3 ms: 84 → 55.
- **HUD**: barras (passo de 0,5%), números, relógio, aviso e botão LUZ só são escritos quando mudam → layouts 1,0 → 0,02 por quadro.
- **Resolução dinâmica**: período da tela medido (10% dos intervalos mais curtos, até 16,7 ms) e média de janelas de 1 s.
  Desce 0,1 só depois de 3 janelas seguidas lentas (> 1,45× o período e > 20 ms); sobe 0,1 depois de 2 janelas no ritmo da tela
  (< 1,2×). No máximo 1 troca a cada 5 s; mínimo 0,6. Se descer não ajudou (gargalo no processador), volta e não desce de novo
  por 30 s. Usa só `setPixelRatio` (que já chama `setSize`): 1 realocação por troca em vez de 2.

## 3. Medições antes × depois

Ferramentas: `test/etapa4/flu1_laco.js` (laço em tempo de jogo, relógio sintético), `flu2_quadros.js` (tempo de CPU por parte,
correndo 120–150 s por uma rua, com zumbis), `flu4_mesas.js` (novo: só a geração das mesas). Arquivos: `test/etapa4/out/antes2/`
(antes, mesma versão das ferramentas) e `test/etapa4/out/depois/`. O FLU2 "antes" é o do diagnóstico (`test/etapa4/out/*.json`).

**Mudança nas ferramentas** (para medir o que o jogador vê): FLU1 agora mede a posição da **câmera** (`P.eye`; no código antigo é a
mesma posição do jogador + 0,83 m) e aceita `FLU1_YAW` (mesma direção nas duas versões; usei 4,712 rad, a que o diagnóstico
escolheu). FLU2 soma `player.step`/`player.late` na parte "jogador". O FLU1 antigo foi rodado de novo com a ferramenta nova
(`out/antes2/`) e deu os mesmos números do diagnóstico.

### 3.1 FLU1 — andar e correr (Redmi Leve; PC Médio dá os mesmos números de movimento)

| Tela / ritmo | Velocidade (m/s) antes → depois | Câmera parada | Variação da velocidade por quadro (cv) |
|---|---|---|---|
| 60 Hz exato | 3,80 → 3,80 | 0% → 0% | 0% → 0,7% |
| 60 Hz ± 0,5 ms | 3,80 → 3,76 | 0% → 0% | 0,2% → 6,7% |
| 60 Hz, 5% perdidos | 3,77 → 3,76 | 0,6% → 0% | 7,7% → 6,4% |
| **90 Hz** | **2,53 → 3,76** | **33,3% → 0,4%** | **70,7% → 7,9%** |
| 45 fps | 3,78 → 3,76 | 0% → 0% | 4,0% → 6,5% |
| 30 fps | 3,78 → 3,73 | 0% → 0% | 5,9% → 9,2% |
| **120 Hz** | **1,89 → 3,76** | **50,3% → 0,6%** | **100% → 8,3%** |
| **144 Hz** | **1,56 → 3,76** | **58,9% → 0,5%** | **120% → 8,3%** |
| Correndo 90 Hz (6,8) | 4,52 → 6,73 | 33,6% → 0,7% | 71% → 8,7% |
| Correndo 120 Hz | 3,39 → 6,73 | 50% → 0,5% | 100% → 9,0% |

O que sobra (0,4–0,7% e cv 6–9%) é **1 quadro por percurso** em que o controlador do Rapier fica preso no chão/meio-fio (colisão
com o corpo fixo, normal para cima; investigado quadro a quadro). Acontece nas duas versões, em lugares diferentes conforme a posição
exata (antes: 50 fps 0,7%, 5% perdidos 0,6%, correndo 60 Hz 1%). Esse quadro também explica o "desvio do movimento uniforme" de ~2 cm.
O erro da câmera por quadro, p95, é ≤ 0,07 cm em todos os ritmos (antes 2,6–7,6 cm a 90/120/144 Hz).

### 3.2 FLU1 — mira

| | Antes | Depois |
|---|---|---|
| Toque (Redmi, 300 px/s, toque a 120/180 Hz): atraso / parar | 42–58 ms / 167–178 ms | 15–30 ms / 33–50 ms |
| Toque: variação do giro por quadro, pior caso (90 Hz × toque 120 Hz) | 5,0% | 12,9% |
| Mouse (PC, 400 px/s, mouse 125/1000 Hz): atraso / parar | 36–57 ms / 133–156 ms | 6–21 ms / 8–33 ms |
| Mouse: variação do giro por quadro (125 Hz / 1000 Hz) | 4–9% / 1,5–7% | 10–25% / 4–10% |

A variação maior é o preço de tirar o atraso: com toque a 120 Hz numa tela de 90 Hz, ou mouse barato de 125 Hz numa tela de
90/120 Hz, alguns quadros recebem 1 amostra e outros 2. Sem suavização nenhuma seria 35% (toque) e 39% (mouse). Se no
aparelho real a mira parecer "serrilhada", dá para subir a suavização do toque só um pouco (k = 40 → ~25 ms de atraso).

### 3.3 FLU1 — aceleração e balanço
- Apertar: 0,08 → 0,61 → 1,15 → … → 3,74 → 3,80 m/s (95% em 7 quadros). Soltar: 3,68 → 2,88 → 2,08 → 1,28 → 0,51 → 0 (5 quadros).
- Balanço andando: 7,5 / 4,0 cm / 0,95° → **3,5 / 1,8 cm / 0,40°**; correndo: 19 / 13,6 cm / 1,15° → **5,8 / 3,6 cm / 0,45°**.

### 3.4 FLU2 — tempo de CPU por quadro (jogo a 60 Hz; "lento" = processador 4× mais lento)

| Perfil | Lógica p50/p95/p99/pior (ms) antes | depois | > 8 ms antes → depois | > 16 ms antes → depois |
|---|---|---|---|---|
| Redmi Leve normal | 1,7 / 3,9 / 7,2 / 141 | 1,5 / 2,7 / 4,2 / 9,4 | 0,8% → 0% | 0,3% → 0% |
| Redmi Leve lento | 9,6 / 16,1 / 25,6 / 714 | 7,8 / 12,4 / 15,6 / 111 | 69,6% → 45,4% | 5,2% → 0,9% |
| iPhone 14 Médio normal | 1,9 / 4,8 / 8,9 / 137 | 1,5 / 2,6 / 4,0 / 88 | 1,2% → 0,1% | 0,3% → 0% |
| iPhone 14 Médio lento | 8,3 / 15,8 / 28,4 / 629 | 6,7 / 11,2 / 14,4 / 95 | 53,6% → 29,5% | 4,7% → 0,8% |

Partes (média / pior), antes → depois:
- Mesas: Redmi normal 0,27 / 12 → 0,18 / 4,8 ms; iPhone lento 2,08 / 23 → 1,12 / 10,9 ms. Redmi lento 1,57 / 81 → 1,13 / 105 ms:
  **1 pico de 105 ms** (o resto ≤ 18,5 ms). No teste isolado (FLU4) a maior chamada é 11,6 ms → o pico provavelmente é uma coleta
  de lixo que caiu dentro da geração das mesas (**hipótese**, não confirmada).
- HUD: 0,12–0,57 → 0,04–0,19 ms em média; layouts por quadro 1,0 → 0,015–0,018.
- Física: o pior quadro (primeiro passo depois de ir ao começo da rua) ficou em 8–88 ms em vez de 134–690 ms, mas não mudei nada
  nisso (P8 não feito); a diferença provavelmente é de ordem de carregamento, não da correção.
- Lixo de memória: 378–546 → 342–414 KB por quadro (parte das mesas: 126–275 → 83–157 KB). As coletas continuam (P6 não feito).
- Chamadas / triângulos (mediana): Redmi 13 / 67.212 → 13 / 67.212; iPhone 17 → 13–17. O máximo variou (14–18 → 20–45 em um quadro)
  porque os percursos novos foram mais longos (420–431 m em vez de 224–260 m) e passaram por outros lugares; o desenho não foi alterado.

### 3.5 Resolução dinâmica (FLU2 com relógio real, Redmi Leve — o SwiftShader é sempre lento)
- Antes: 5 trocas seguidas (0,9 → 0,8 → 0,7 → 0,6 → 0,55) e ficou em 0,55; parte "resolução" com pico de 92 ms.
- Depois: desce para 0,9, vê que não ajudou (o gargalo é o processador), volta para 1,0 e espera 30 s: 0,9 → 1 → 0,9 → 1 em 60 s,
  final 1,0; pico da parte 4,4 ms. Num celular a 60 Hz que ficou lento só por um tempo, a regra nova volta a subir (antes nunca subia).

## 4. Regressões (test/audit, uma por vez, todas com código 0 e sem erro no console)

| Teste | Resultado |
|---|---|
| f1 HUD celular — Redmi (Leve) | 35/35 |
| f1 HUD celular — iPhone 14 (Médio) | 35/35 |
| f2 HUD PC | 14/14 |
| b4 celular simulado (30/60 fps, 4× lento) | terminou; teleporte pronto em 4 / 2 quadros, 0 setores fora do limite |
| a6 DIAG celular (Redmi) | 20/20 (inclui teleporte e joystick depois) |
| d1 inventário | 27/27 |
| e1 baús | 28/28 |
| g2 circulação das mesas (modo normal) | 5/5 — **mesas idênticas às da v11: 3989 de 3989** |

Logs: `test/etapa4/out/depois/regressoes/`. O g2 foi rodado de novo depois do último ajuste em `furniture.js` (o log é desse).

## 5. Implementado × testado

- ✅ Passo fixo + interpolação da câmera do jogador — FLU1 (Redmi e PC), regressões.
- ✅ Mira com ~1 quadro de suavização, sensibilidade por largura, curva do toque — FLU1 (toque real no `#lookZone`, mouse real).
- ✅ Rampa de aceleração e balanço menor — FLU1.
- ✅ Mesas com prazo dentro do prédio — FLU2, FLU4, g2 (resultado idêntico).
- ✅ HUD sem layout por quadro — FLU2 (CDP), f1/f2.
- ✅ Resolução dinâmica com histerese — FLU2 relógio real (só o caso "processador lento"; o caso "GPU lenta que melhora ao baixar"
  não dá para reproduzir sem GPU).
- 🟡 Opções **Mira** e **Balanço** no menu: o efeito foi medido (balanço, sensibilidade), mas **nenhum teste clica nos seletores**;
  o layout do menu inicial com 2 seletores a mais não foi conferido em captura (o menu já quebra linha; f1/f2 passaram).
- 🟡 Curva do toque acima de 400 px/s: implementada, o FLU1 só usa 300 px/s (sem teste do trecho rápido).
- 📋 Não feito: interpolação de zumbis, carros e destroços (H7 — zumbis estão fora do escopo desta etapa); P6 (lixo da Rapier);
  P8 (passo de aquecimento após teleporte); limite `dt ≤ 1/20` (engasgo de 120 ms ainda perde 70 ms).

## 6. Limites e o que conferir no celular

- Sem GPU: tempos de desenho, fps e o custo real de `setSize` não foram medidos. Celular real não medido.
- Conferir no Redmi Note 11 físico: (1) se o navegador está a 90 Hz (MIUI); (2) se andar/girar parece liso; (3) se 200°/largura
  é confortável (o menu permite 50–200%); (4) se a mira não ficou "serrilhada" a 90 Hz.
- A câmera fica até 1 passo (16,7 ms, média ~8 ms) atrás da física — é o custo normal da interpolação; o atraso total da mira caiu
  bem mais do que isso.
- Orçamento do Leve: nenhuma chamada de desenho, triângulo, textura ou passe novo. CPU por quadro menor em todos os perfis medidos.

## 7. Como repetir

```sh
PZ_PORT=8769 node test/serve.mjs &           # versão atual
cd test/etapa4
FLU1_YAW=4.71238898038469 PZ_PORT=8769 node runner.cjs flu1_laco.js 0 Redmi > out/flu1_redmi.log
FLU1_YAW=4.71238898038469 PZ_PORT=8769 node runner.cjs flu1_laco.js 1 "" > out/flu1_pc.log
FLU2_S=120 FLU_MEM=1 PZ_PORT=8769 node runner.cjs flu2_quadros.js 0 Redmi normal > out/flu2_redmi_q0_normal.log
FLU2_S=150 FLU_MEM=1 PZ_PORT=8769 node runner.cjs flu2_quadros.js 0 Redmi lento > out/flu2_redmi_q0_lento.log
FLU2_S=120 FLU_MEM=1 PZ_PORT=8769 node runner.cjs flu2_quadros.js 1 "iPhone 14 landscape" normal > out/flu2_iphone_q1_normal.log
FLU2_S=150 FLU_MEM=1 PZ_PORT=8769 node runner.cjs flu2_quadros.js 1 "iPhone 14 landscape" lento > out/flu2_iphone_q1_lento.log
FLU2_HZ=0 FLU2_S=60 FLU_MEM=1 PZ_PORT=8769 node runner.cjs flu2_quadros.js 0 Redmi normal > out/flu2_redmi_normal_real.log
PZ_PORT=8769 node runner.cjs flu4_mesas.js 0 Redmi lento > out/mesas_prazo_lento.log
```
Versão "antes": `git archive restauracao-pre-fluidez game test/serve.mjs | tar x -C <pasta>` e servir com `PZ_PORT=8771`.
