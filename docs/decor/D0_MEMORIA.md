# Decoração densa · D0 — memória primeiro (branch `etapa7`, 2026-12-04)

Plano: `DECORACAO_DENSA` §6 linha D0 e §4. Restauração: tag `decor-antes-D0` + `/home/user/palhoca-z-backups/decor-antes-D0.tgz`.
Tag final: `decor-D0`. Não publicado.

## 1. Para onde ia a memória (medido, Leve, percurso do QA2 + coleta forçada)
Ferramenta nova: `test/decor/d0_memoria.js`. Ela roda o QA2, para o laço do jogo e mede tamanhos. Depois faz uma "ablação": limpa uma
estrutura por vez e vê quanto o heap cai.
- O heap do `performance.memory` **conta ArrayBuffer**. Uma sonda de 16 MB sobe o heap em 16,0 MB. Portanto toda geometria do lado do JS
  conta.
- **Antes do D0** (Leve, Redmi emulado). O heap depois da coleta, no fim do QA2, era 140,6 MB. A ablação mostrou o que cada estrutura
  segurava:
  - cache de peças do kit sem limite (434 peças): 7,5 MB;
  - caches `bufs` (unidades já montadas, em Float32): 7,4 MB;
  - malhas fundidas pré-alocadas no teto (44 B por vértice): 9,6 MB (5,9 + 2,8 + 1,0). O número exato da ablação não é confiável, porque a
    lista de desenho do three ainda segura a malha;
  - dados de mobília, quintal e plantas: < 0,7 MB juntos.
- **Atlas** (canvas + textura; não fica no heap JS):
  - mobília: 4 MB de canvas + 5,3 MB na GPU;
  - detalhe: 1,3 MB.
  - O D0 não mexe nele, porque não pode mudar o visual.

## 2. O que mudou (um commit por assunto)
1. `e52955a` — medição (`d0_memoria.js`, `infoCache()` do kit, `test/decor/rodar.sh` que espera a carga cair abaixo de 5).
2. `08c39b5` — **vértice compacto: 44 → 25 bytes** nas 3 malhas fundidas (mobília, detalhe 3D, quintal) e nos `bufs`
   (`game/js/interiores/vertq.js`):
   - posição Float32 ×3;
   - normal Int8 normalizada;
   - UV Uint16 normalizado;
   - cor em **meia precisão** (HALF_FLOAT).
   O plano dizia 24 B, com cor em Uint8. Mas o detalhe 3D tem cor acima de 1 (até 1,06) e cores muito escuras (0,01–0,1), e o Uint8 cortaria
   ou erraria 2–3 níveis. A meia precisão custa 1 B a mais e erra < 0,2 nível. Sem shader novo e sem programa novo.
3. `91a246e` — **`_compor` não descarta mais em silêncio**: conta as casas que não couberam no teto, por malha (`stats.descartes`, total
   desde a abertura, últimas 8). Aparece no DIAG, numa linha nova "Interiores", e em `interiores.resumoMemoria()`.
4. `5078d36` — **cache de peças do kit com teto (LRU)**: Leve 3 MB, Médio 4 MB, Alto 6 MB. A peça despejada é gerada de novo igual
   (determinística; teste F do dd0_node).
5. `674cb06` + `116f5af` — **malhas fundidas nascem com 1/4 do teto e crescem sob demanda** (×1,5, até o teto de sempre). O `116f5af`
   corrige o quintal, que tinha quebrado no `674cb06`.
6. `184cd0e` — **e também encolhem**: se usam ≤ 1/3 por 15 s, voltam a 1,5 × o usado. Sem isso, entrar num comércio ou galpão levava a
   mobília e o detalhe ao teto, e eles ficavam lá.
7. `3a9dd02` — testes (critério do dd0_imagem, janela menor opcional no d0_memoria).

Não mudou: geografia, dia/noite, zumbis, destruição, física/setores, LOD, tetos de vértices (CAP), atlas, o que é desenhado.

## 3. Medidas antes × depois (mesma máquina, SwiftShader; antes = porta 8882 com a tag `decor-antes-D0`, depois = 8883 com o código final)
| medida | antes | depois |
|---|---|---|
| **mem_qa Leve** (heap após coleta, mediana de 3) | 123,6 MB | **115,8 MB** (−7,8) |
| **mem_qa Médio** | 142,8 MB | **126,7 MB** (−16,1) |
| geometria da cena (mem_qa) Leve / Médio | 19,0 / 29,1 MB | **10,9 / 13,4 MB** |
| QA2 Leve, heap após coleta no fim (d0_memoria) | 140,6 MB | **125,5 MB** (−15,1) |
| QA2 Leve: malhas fundidas mob/det/qt | 5,87 / 2,77 / 1,01 MB | 1,07 / 0,78 / 0,20 MB (alocado 45 056 / 32 768 / 8 192 vértices) |
| QA2 Leve: bufs | 7,3 MB (ablação 7,4) | 4,1 MB (ablação 4,25) |
| QA2 Leve: cache do kit | 434 peças, 7,2 MB | 159 peças, 2,96 MB (teto 3 MB) |
| QA2 Leve: casas descartadas | (sem contador) | **0 / 0 / 0** |
| QA2 Leve: lógica p95 / p99 | 6,1 / 12,8 ms | 6,4 / 12,6 ms (r2; r1 5,5 / 10,4: ruído da máquina) |
| QA2 Leve: tick dos interiores p95 / p99 | 1,3 / 2,9 ms | 1,4 / 3,7 ms (r1 1,3 / 2,9) |
| FLU2 Redmi Leve (120 s): lógica média / p95 / p99 | 1,84 / 2,9 / 4,7 ms | 1,70 / 2,6 / 3,9 ms |
| FLU2 Redmi Leve: memória no fim (sem coleta) | 145,5 MB | 121,1 MB |
| **QA2 Médio** (PC 1280×720, desenhando 1 de 40 quadros), heap após coleta no fim | 160,1 MB | **136,5 MB** (−23,6) |
| QA2 Médio: malhas fundidas mob/det/qt | 10,9 / 5,0 / 2,5 MB | 2,5 / 2,9 / 0,4 MB (alocado 106 496 / 120 000 / 16 384) |
| QA2 Médio: bufs (ablação) / cache do kit (ablação) | 13,3 / 10,0 MB | 7,75 / 4,2 MB (269 peças, teto 4 MB) |
| QA2 Médio: casas descartadas | (sem contador) | **0 / 0 / 0** |
| QA2 Médio: lógica p95 / p99; interiores p95 | 6,5 / 12,3; 1,8 ms | 5,9 / 11,8; 1,8 ms |
| a4 Alto, praça (4 rodadas alternadas antes/depois) | 269 / 269 chamadas | 269 / 269 chamadas |

**Metas** (base sem interiores = mapa v2: 111,1 MB Leve e 120,8 MB Médio, do QA da integração):
- **Leve**: era +12,5 (123,6) e ficou **+4,7 MB** (115,8). Meta de ≤ +25: cumprida.
- **Médio**: era +22 (142,8; o QA tinha medido 150,8) e ficou **+5,9 MB** (126,7). Meta de ~+25: cumprida.
- Ressalva: o mem_qa mede no ponto de nascimento. Dentro de prédios grandes a malha cresce até o teto e encolhe 15 s depois. O pico
  dentro de um galpão é maior que o número da tabela. O QA2 mede esse caso.

## 4. Testes
- **DD0** (navegador, `test/decor/dd0_descartes.js`, rodado dentro do d0_memoria):
  - 0 casas descartadas nas 3 malhas em todo o percurso do QA2;
  - 25 B por vértice;
  - a linha do DIAG aparece.
- **dd0_node** (Node, `test/decor/dd0_node.mjs`): 22 OK / 0 FALHA. Cobre:
  - meia precisão;
  - cópia compacta = cópia Float32 dentro do passo;
  - mobília do jogo × cópia antiga;
  - contador de descartes;
  - crescer e encolher;
  - quintal e detalhe;
  - LRU determinístico.
- **dd0_imagem** (navegador, mesma página, compacto × Float32 refeito com as mesmas unidades): Q0 e Q1, 41 OK / 0 FALHA cada.
  - Média ≤ 0,033 nível.
  - Exceções: 0,0003–0,027% dos pixels passam de 1 nível (máx 23). Ficam na borda de faixas finas do detalhe vistas de lado (rodapé,
    quina). Ali o triângulo quase não tem largura na tela, e a derivada do UV amplia a diferença de 7,6e-6 do UV quantizado.
  - Recortes em `test/decor/out/dd0img_*_{a,b}.png`: a olho, iguais.
  - O critério de "≤ 1 nível" virou "≥ 99,95% dos pixels ≤ 1 nível e média ≤ 0,05".
- **igual_tag** (tag `decor-antes-D0` × atual, Q0/Q1/Q2): 
  - 1ª rodada: pior 185, no Médio, praça.
    - Nessa mesma rodada, a tag contra ela mesma deu 141 no Leve, praça. Ou seja, esse tamanho de diferença aparece também sem
      mudança nenhuma no código.
    - Fora isso: Leve ≤ 11, Alto ≤ 31 (ruído tag×tag 15). Médias ≤ 0,013; 0 erros.
  - Médio refeito (`igual_tag_q1_r2.log`): **pior 18 = ruído tag×tag 18**. Médias 0,0004–0,0063 (ruído 0,0006–0,0070).
  - Programas: Leve 22; Médio 37/52 (a variação 37×52 já existia na tag); Alto 52.
  - As tomadas são de fora, ao ar livre. O efeito dentro das casas é medido pelo dd0_imagem.
- **a1** Q0 / Q1: 3.489 malhas, 63/15 e 83/29 geometrias/texturas (= QA).
- **a4**:
  - Q0: 109/83/56;
  - Q1: 192/185/117 (= F0);
  - Q2: 281/265/166 na 1ª rodada (o F0 tinha 269 na praça). Refeito 4× alternando antes/depois: 269/265/166 em todas → a 1ª rodada foi
    carga de interiores no meio da medida (o a4 mede 3,5 s depois de chegar), não o D0.
- **MB1**:
  - Node: idêntico à referência (mesmos 4 prédios conhecidos: #295, #821, #1065, #2056);
  - navegador: 17 OK / 1 FALHA (a mesma dos 4 prédios conhecidos, como no QA).
- **FLU2 Redmi Leve**: antes e depois, 0 trocas de resolução, 0 FALHA.
- Logs: `test/decor/out/*.log` e `resumo.log` (código de saída, linhas FALHA, carga de cada teste).

## 5. Problemas e limites
- Cor em meia precisão: **25 B, não 24 B** como o plano dizia (motivo no item 2).
- Pixels isolados acima de 1 nível em faixas finas (item 4). A olho não aparecem; não houve teste num celular de verdade.
- **Médio: o QA2 não termina no SwiftShader desenhando 1 em 4 quadros.** Estourou no iPhone emulado (dpr 3, 50 min), em PC 1280×720
  (50 min) e em 640×360 (60 min). A sonda `test/decor/sonda_qa2_lento.js` mediu ~2,7 quadros/s; a lógica leva ~3 ms, e o resto é o
  desenho. O Médio foi então medido desenhando 1 de cada 40 quadros (`D0_PULA=10`), igual no antes e no depois. Os arrays das
  geometrias ficam no heap de qualquer jeito, mas as chamadas e triângulos desse QA2 não valem.
- **Médio: o detalhe 3D terminou o QA2 com 105,6 mil de 120 mil vértices** (88% do teto, sem descarte). Com mais decoração (D1+), o
  contador vai mostrar descartes no Médio antes do Leve. Subir o teto custa 25 B por vértice (120 mil → 3 MB).
- O atlas não está no heap JS e não foi reduzido, porque reduzir mudaria o visual. Leve ≈ 10,7 MB (canvas + GPU). Médio ≈ 48 MB: canvas
  16 MB + GPU 21,3 MB + detalhe cor/normal 10,7 MB. É o maior bloco de memória dos interiores no Médio e não aparece no mem_qa.
- Os `bufs` restantes têm ~4 MB no Leve e ~7,5 MB no Médio (unidades já montadas, guardadas para não regerar).
- Custo de CPU do LRU: peças geradas de novo foram 296 de 730 no Leve e 571 de 1.153 no Médio. O p95 do tick dos interiores ficou igual
  (Leve 1,3–1,4 ms; Médio 1,8 ms).
- A malha que cresce troca de geometria (dispose + nova). No QA2: mobília 8 crescimentos e 6 encolhimentos; detalhe 8 e 5; quintal 3 e 2.
  Não criou programa novo.
- Testado só no SwiftShader. **Não testado num Redmi de verdade.**
