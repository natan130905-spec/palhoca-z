# Etapa 7 · F0 — linha de base da versão fundida

Versão medida: **integração v1** (tag `integracao-v1`, 0673954; `game/` = 039eeb2) na branch `etapa7`. A única mudança em `game/` desde a
tag é a textura do cartaz (`int_tecidos.webp`, mesmo tamanho em pixels, +170 bytes), que não muda chamadas, programas nem memória de forma
mensurável. Data: 2026-12-04. Tudo medido em **SwiftShader** (sem GPU), Chrome headless, um teste por vez, carga da máquina < 5 no início.
Nenhum número abaixo é do Redmi físico nem de GPU real (isso é a R0/R1 do plano).

Fontes:
- **QA** = QA da integração, mesma versão de `game/`, rodado em 2026-12-03 19:30 (`test/integracao/out/qa/`, tabela `medidas.md`).
- **F0** = `test/etapa7/f0_base.cjs` (novo), logs e json em `test/etapa7/out/f0_q<Q>*.{log,json}`. Mesmos 3 pontos e mesma câmera do a4
  (`test/audit/a4_calls.js`), PC 640×360. Separa as chamadas em cena / sombra / arma (embrulha `shadowMap.render` e `renderer.render` no
  quadro medido; o quadro medido força a atualização da sombra). Duas formas: **sem espera** (como o a4: 3,5 s depois de chegar ao ponto) e
  **com espera** (espera mobília/detalhe/quintais pararem de carregar, regra do AJ1, máx. 300 s; padrão do script; `F0_SEM_ESPERA=1` dá
  o outro regime). No Médio e no Alto o "bairro denso" não parou em 300 s (SwiftShader): mediu-se assim mesmo, anotado no json.

## 1. a4 — chamadas de desenho e triângulos por quadro

Chamadas **total = cena + sombra + arma (1)**. "Sem espera" é o mesmo regime do a4 do QA.

| Q | ponto | a4 QA (total) | F0 sem espera: total (cena / sombra) | F0 com espera: total (cena / sombra) | triângulos F0 com espera: total (sombra) |
|---|---|---|---|---|---|
| Leve 0 | centro (praça) | 108 | 108 (107 / 0) | 109 (108 / 0) | 364.654 (0) |
| Leve 0 | bairro denso | 83 | 83 (82 / 0) | 81 (80 / 0) | 242.597 (0) |
| Leve 0 | borda/BR-101 | 55 | 60 (59 / 0) | 56 (55 / 0) | 159.468 (0) |
| Médio 1 | centro (praça) | 193 | 192–193 (123–124 / 68) | 193 (125 / 67) | 820.345 (300.021) |
| Médio 1 | bairro denso | 185 | 185 (111 / 73) | 187 (113 / 73) | 577.487 (260.508) |
| Médio 1 | borda/BR-101 | 118 | 117–118 (68–69 / 48) | 118 (70 / 47) | 379.045 (177.172) |
| Alto 2 | centro (praça) | 269 | 269 (167 / 101) | 273 (170 / 102) | 1.179.160 (489.280) |
| Alto 2 | bairro denso | 265 | 265 (160 / 104) | 267 (162 / 104) | 803.257 (362.384) |
| Alto 2 | borda/BR-101 | 166 | 166–167 (104–105 / 61) | 170 (107 / 62) | 511.253 (213.170) |

Triângulos do a4 do QA (sem espera): Leve 356.946 / 205.564 / 145.510; Médio 772.795 / 540.300 / 354.644; Alto 1.100.656 / 737.906 / 469.930.
A diferença para "com espera" (+5 a +18%) é a mobília/detalhe/quintais que terminam de aparecer.

**Base para o orçamento dos lotes (§2.15 do plano):** usar a coluna **com espera** (estado parado, o que o jogador vê depois de alguns
segundos num lugar). Pior ponto: Leve **109** chamadas / 365 mil tri; Médio **193** (sombra 67–73) / 820 mil; Alto **273** (sombra 102–104) / 1,18 mi.
A sombra do Médio/Alto é **35–40% das chamadas** e 35–48% dos triângulos do quadro — é onde o L3/L4 vai mexer.

## 2. Programas de shader por qualidade

| Q | interiores já carregados | antes de a mobília/detalhe aparecerem | fontes |
|---|---|---|---|
| Leve 0 | **22** | 22 | F0 (3 rodadas), igual_tag do QA (22) |
| Médio 1 | **51–52** | 36 | F0 com espera 52 nos pontos / 51 no fim; igual_tag do QA 52; F0 r2 (cedo) 36 |
| Alto 2 | **51–52** | 36–37 | idem |

Os 15–16 programas a mais do Médio/Alto chegam com os interiores (nomes `interior`, `detalhe` e variantes sem nome dos materiais
padrão com sombra). As referências antigas (Leve 18 / Médio 39–41) são de cópias antes da fusão e **deixam de valer**. Para o aceite do
L0 ("número de programas igual ao do F0"), comparar no mesmo regime: **com espera** (22 / 52 / 52) ou pelo igual_tag (22 / 52 / 52).

## 3. Memória

| medida | Leve 0 | Médio 1 | Alto 2 | fonte |
|---|---|---|---|---|
| a1: heap JS sem coleta, MB | 166 (154 na 2ª rodada) | 131 (140) | — | QA `a1_q*.log` |
| a1: malhas na cena / instâncias | 3.489 / 352.418 | 3.489 / 352.454 | — | QA |
| a1: geometrias / texturas na GPU | 63 / 15 | 83 / 29 | — | QA |
| heap JS **após coleta** (mediana de 3, gc duplo), MB — mem_qa | **124,1** (124,2) | **150,8** (142,9) | — | QA `mem_q*.log` |
| heap JS após coleta, F0 sem espera, MB | 126,3 | 141,5 / 134,0 | 143,7 / 144,9 | F0 |
| heap JS após coleta, F0 com espera (interiores carregados), MB | 141,4 | 143,0 | 156,5 | F0 |
| geometrias / texturas na GPU (fim do F0) | 98 / 15 | 127 / 29 | 151 / 29 | F0 |
| FLU2 Redmi Leve (120 s correndo): memória no fim, MB | 149,7 (137,2) | — | — | QA |

Variação entre rodadas: ±10 MB. Leitura simples: **Leve ~125 MB** logo depois de entrar, **~140 MB** com os interiores em volta
carregados; **Médio ~140–150 MB**; **Alto ~145–157 MB**.

## 4. Tempo de abertura (SwiftShader, PC 640×360, servidor local — não é o tempo do celular)

| Q | página → botão Jogar liberado | Jogar → HUD (jogo aparece) | Jogar → interiores em volta parados |
|---|---|---|---|
| Leve 0 | 0,44–0,57 s | 2,1–2,6 s | 51,6 s |
| Médio 1 | 0,40–0,60 s | 2,7–5,1 s | 200 s |
| Alto 2 | 0,35–0,61 s | 2,7–5,0 s | > 313 s (não parou em 300 s) |

O tempo até "interiores parados" é dominado pelo SwiftShader (quadros de 1–3 s; a mobília carrega um pedaço por quadro). No Redmi real
(quadros de ~16–33 ms) deve ser muito menor — **não medido**. Rede não conta (servidor local).

## 5. Lógica por quadro (do QA, mesma versão)
FLU2 Redmi Leve normal, 120 s correndo na rua mais longa: CPU da lógica média / p95 / p99 = **1,64 / 2,5 / 3,7 ms**; lógica > 8 ms em 0,1% dos
quadros; alocação ~446 KB/quadro.

## 6. Referência do `igual_tag` no mapa fundido
O `igual_tag` compara ao vivo duas pastas `game/`. A referência do F0 é a pasta extraída deste ponto:
`git archive <commit F0> game | tar -x -C /home/user/palhoca-z-etapa7-ref-f0` (já feita; `game/` = c6943af). Uso no L0:
`node test/etapa4b/igual_tag.mjs /home/user/palhoca-z-etapa7-ref-f0/game 0,1,2` (o teste grava em `test/etapa4b/out/`; copiar para
`test/etapa7/out/` e não comitar o churn de `test/etapa4b/out/`). Rodada de referência (F0 × F0, ruído do próprio navegador):
`test/etapa7/out/igual_tag_ref_f0.{log,json}` (+ capturas em `igual_tag_ref_f0/`), terminou, 0 erros, programas 22 / 52 / 52.
Como "atual" e "tag" são arquivos idênticos, toda diferença é ruído do SwiftShader:

| Q | praça dia | rua tarde | pôr do sol | noite lanterna |
|---|---|---|---|---|
| 0 | máx 11 / 8 | 7 / 7 | 18 / 12 | 5 / 2 |
| 1 | 13 / 14 | 10 / 10 | 15 / 14 | 4 / **31** (média 0,0056; 0,14% px) |
| 2 | 13 / 11 | 12 / 10 | 13 / 13 | 6 / 5 |

(máx. diferença de canal "tag×tag / fechada"; médias ≤ 0,0084.) **Pior: 31, com código idêntico** (Médio, noite: a sombra da lua só é
atualizada 1 quadro em 4, então depende de em que quadro a captura cai). No QA da integração o pior foi 16. Consequência para o aceite
do L0: "idêntico" significa **dentro deste ruído** (máx. ≤ ~31 só em noite_lanterna, médias < 0,01, < 0,3% px); acima disso, repetir a
tomada antes de concluir que a imagem mudou.

## 7. Guardião do chão
`test/etapa7/chao_md5.mjs` (Node): `game/data/ground.jpg` tem de ter md5 `fe60f725250183dcd2d822d2b9a41d75` (chão desenhado da Etapa 6);
o `0dce0c06…` das cópias interiores/etapa4 é o mosaico Esri, proibido. Ligado em `test/etapa7/rodar.sh node` e no grupo `node` de
`test/integracao/rodar_qa.sh`. Testado: passa nesta cópia (código 0); com o arquivo Esri reprova (código 1, diz "mosaico Esri"); sem o
arquivo reprova (código 1).

## 8. O que não foi medido
GPU real, Redmi físico (R0/R1), Safari/iOS, tempo de abertura com rede, memória da GPU (o navegador não informa).
