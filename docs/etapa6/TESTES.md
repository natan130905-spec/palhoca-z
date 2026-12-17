# Etapa 6 · Mapa v2 — testes (2026-12-02)

Todos rodados **um por vez**, com log, no ambiente sem GPU (SwiftShader). "Antes" = tag `restauracao-pre-mapa` (cópia em pasta
temporária, servidor 8813); "depois" = branch `etapa6-mapa` (servidor `PZ_PORT=8811`). Roteiro: `test/etapa6/rodar_regressoes.sh`.
Logs: `test/etapa6/out/antes/`, `test/etapa6/out/depois/` (a rodada `depois_v0/` é de antes da correção de muro/porta e não conta).

## Regressões pedidas (a1–a4, b1–b4) — todas terminaram com código 0 e sem erro no console

| Teste | Antes | Depois | Leitura |
|---|---|---|---|
| a1 (Médio) | 2.328 construções · 144.308 peças · heap 146 MB · 74 geometrias/24 texturas na GPU | 2.061 · 153.977 peças (+7%) · heap 126 MB · 74/24 | mesma estrutura; um pouco mais de peças (prédios reais maiores) |
| a2 (Médio) | setores e colisão ao sair/voltar ok; geoGPU na 6ª volta 194 | ok; 214 | a subida a cada volta já existia (PROJECT_STATE §10d); não piorou de forma nova, não investigado |
| a3 (Médio) | troca 100→120 m detalhado/simplificado, oculto 260 m | igual; 50 mil tri perto, −82% longe | igual |
| a4 Leve (praça/bairro/borda) | 89 / 80 / 59 chamadas | **99 / 79 / 58** | praça +10 chamadas (mais prédios com vidro/peças diferentes perto); resto igual |
| a4 Médio | 162 / 179 / 179 | 177 / 180 / 121 | praça +15 |
| a4 Alto | 234 / 246 / 149 | 256 / 260 / 156 | +7 a +22 |
| b1 (Leve) | 766 setores · carga p99 17,2 ms · máx 99,6 · descarga máx 10,4 | 760 · p99 36,9 · máx 115 · descarga máx 3,1 (outras 2 rodadas: p99 23–24, máx 103–145, descarga 22–145) | máximos variam muito entre rodadas (coleta de lixo); p99 subiu (setores do centro mais densos) |
| b2 normal | 0 erros nas 3 verificações; pronto em 212–537 ms; jogador parado até pronto | 0 erros; 48–561 ms; parado | ok |
| b2 lento (4×) | 0 erros; 301–2.414 ms; andou 0 m | 0 erros; 200–3.177 ms; **andou 0,78 m num teleporte** (−560; −520), nas 2 rodadas | ver nota abaixo |
| b3 lento | tick máx 47,8 ms · carga máx 34,2 · descarga máx 12,8 | tick máx 29,5 · carga máx 27,2 · descarga máx 4,9 | ok (fatias menores) |
| b4 Leve, 30 fps | segurado 4 quadros correndo · fatia máx 193 ms | segurado 3 · máx 73,8 ms · 0 setores fora do limite | ok |
| b4 Leve, 60 fps | segurado 3 · máx 256 ms | segurado 1 · máx 23,4 ms | ok |

Nota b2 lento: o medidor acumula a distância ao ponto do teleporte enquanto `W.ready` é falso. Hipótese (não confirmada): a área
fica pronta, o jogador anda, e um setor vizinho pesado do mapa novo deixa `ready` falso de novo — o valor seria o caminho já andado,
não movimento sem colisão. Não houve erro de colisor (0 nas verificações). Vale investigar no próximo passo.

## Testes extras (desta etapa)
- **Fumaça** `test/etapa6/smoke_mapa.js` (Leve, modo normal): 2.061 prédios, igreja encaixada no prédio 1951 na mesma posição de antes
  (63,3; −33,7), fontes o/g/m = 104/1.753/204, atribuição nova no HUD e no menu, minimapa 1024², nenhuma menção a Esri na página. ✅
- **Mesas** `test/etapa6/mesas_geo.js` (verificação geométrica do g1, todas as 3.569 mesas): antes da correção 12 mesas atravessavam o
  muro do vizinho e 3 bloqueavam a porta do vizinho; depois 0 em tudo. ✅
- **Save de mapa antigo** `test/etapa6/save_mapa.js`: loot antigo zerado, item de mesa desce ao chão, item e baú que caíam dentro de
  prédio novo foram para fora, versão gravada, loot da mesma versão preservado. 0 falhas. ✅
- **g1** (Médio, normal): os 14 primeiros itens passam (todas as construções com mesa, nenhuma fora/atravessando parede/bloqueando porta,
  colisão real, desenho perto, 84 ms na largada). 🟡 O passo seguinte (captura "mesa vista de dentro") estourou o limite fixo de 30 s do
  `page.screenshot` em 3 rodadas (mesmo problema do SwiftShader registrado no §10d); determinismo e "save antigo" do g1 **não rodaram**.

## Imagens antes × depois (mesmas posições/horas/câmera; 844×390; Leve e Alto)
`docs/etapa6/ANTES_DEPOIS_q0.jpg`, `ANTES_DEPOIS_q2.jpg` (7 tomadas: praça oeste/leste, rua de casas, comércio, Barão, vista de cima da praça
e do bairro), imagens soltas em `docs/etapa6/img/{antes,depois}/`, números em `test/etapa6/out/capturas_*.json`.
Planta só de vetores: `docs/etapa6/img/planta_area.jpg`, `planta_praca.jpg`.
As imagens "antes" mostram o chão Esri: são só para comparação interna e **não** devem ir para versão pública.

- **a6 Redmi** (HUD/DIAG no celular, por causa do texto maior dos créditos): "nenhuma sobreposição com barras, botões, arma, minimapa,
  relógio", falhas []. ✅  **f1 Redmi**: 35 itens OK, falhas [], sem erro no console. ✅

## Não testado
- f1/a6/f3 no iPhone 14 com os créditos novos.
- g2/h1/i1 (comparam com fixtures da v11/v12, que ficaram obsoletos com as mesas novas).
- Redmi Note 11 físico; custo de GPU; c1/c2/d/e (sistemas não tocados).

## Praça 7 de Setembro (2026-12-02, depois de `etapa6-mapa-v1`)
"Antes" = `etapa6-mapa-v1` servido na porta 8812; "depois" = branch (praça), porta 8811. Um teste por vez, com log, em
`test/etapa6/out/praca/` (1ª rodada) e `test/etapa6/out/praca2/` (2ª rodada, antes × depois em sequência). Roteiros:
`test/etapa6/rodar_praca.sh` e `rodar_praca2.sh`.
**Atenção:** nas duas rodadas a máquina estava dividida com testes de outras equipes (carga 8–15 em 4 núcleos; o `resumo.log`
grava a carga a cada teste; houve um processo morto por falta de memória e o servidor "antes" caiu uma vez). Tempos em ms
valem só como indicação; por isso b4, FLU2 e c1 foram repetidos antes × depois lado a lado.

| Teste | Resultado | Leitura |
|---|---|---|
| **PR1 Leve** (novo, `test/etapa6/pr1_praca.js`) | 2 rodadas, falhas [] ✅ | montagem, contagens (115 frades, 6 bancos, 17 canteiros, 6 tendas, 270 lâmpadas, 18 fachadas, 5 táxis), início livre (colisor mais perto a 9,7 m), entra no quiosque pela frente e para no balcão, não atravessa o vidro norte nem o banco, 281/281 colisores achados por raio, luzes 0,42 → 2,6 à noite, fachada some com a parede quebrada, placa acompanha o táxi empurrado, palmeira derrubada leva a copa, 0 colisores dentro de prédio ou no leito da rua |
| **PR1 Alto** | 1ª: "não entrou no quiosque" · 2ª: o item da entrada **não terminou** (2,6 de 4 s de jogo em 201 s de relógio); todos os outros itens ok | no Alto o SwiftShader daqui roda ~0,013 s de jogo por segundo; a caminhada bate no limite de 180 s. O teste agora diz "não terminou" em vez de falha de colisão. Os colisores são os mesmos em todas as qualidades. **Não conta como aprovado** no Alto |
| Custo da praça | Leve 31.252 tri / 66.929 vért.; Alto 37.412 / 82.649; 5 malhas + copa das palmeiras; 281 colisores; montagem 125–480 ms (Leve) e 178 ms (Alto) | as fachadas custavam 277 ms (18 buscas em 154 mil peças) → 16 ms depois da correção (commit `413706e`) |
| **a4 Leve** (praça/bairro/borda) | 99/79/58 → **104/79/58** | praça +5 chamadas (piso, coisas, luzes, vidro, palmeiras); resto igual |
| **a4 Médio** | 177/180/121 → **186/182/121** | praça +9 |
| **a4 Alto** | praça 256 → **262** (2 rodadas) | bairro/borda **não confiáveis** nas duas rodadas: os números repetiram os da tomada anterior (a cena não atualizou depois do teleporte sob carga) |
| **b4 Leve** 30/60 fps, segurado (quadros) | antes 2/1 e 6/1 · depois 3/2 e 1/2 (2 rodadas cada, alternadas); 1ª rodada depois 2/3 | mesma faixa; 0 setores fora do limite em todas ✅ |
| **c1** (Médio) | 2 rodadas depois e 1 antes: falha só "×60 avança o tempo" (depois 0,21 h, antes 0,27 h em 10 s; pede > 0,5) | falha **igual no antes** → vem do navegador lento/carregado, não da praça. Todos os outros itens ok. Não conta como aprovado |
| **c2** Redmi e iPhone 14 | falhas [] ✅ | relógio "Dia 2 · 21:30 Praça 7 de Setembro" sem sobreposição |
| **FLU2** Redmi Leve normal (lógica p50/p95/p99, ms) | antes 2,0/5,0/14,9 · depois 2,0/5,2/34,3 (13 chamadas nos dois) | mesma mediana; p99 varia muito com a carga (1ª rodada depois: 2,1/4,0/7,6) |
| **FLU2** Redmi Leve lento 4× | antes 8,3/16,4/35,9 (carga 15) · depois 10,0/17,2/28,0 (carga 9,5); 1ª rodada depois 7,9/17,4/52,2 | mesma faixa. Quando a praça entra na vista são 17 chamadas (antes 13–14). Por quadro a praça só testa 5 distâncias e atualiza 5 placas de táxi |

Capturas da praça: 13 tomadas (quiosque dia e noite, relógio de sol, feira e parquinho, Barão, táxi, lojas norte e sul, ponta
leste, varais à noite, ônibus, vista de cima de dia e de noite), Leve e Alto, em `docs/etapa6/img/praca/`; medidas em
`test/etapa6/out/capturas_praca.json`. Comparação com a descrição das fotos: `docs/etapa6/PRACA.md` §5.

Não testado (praça): Redmi Note 11 e iPhone físicos (GPU, sombra das palmeiras e transparência do vidro/lona); PR1 no Médio;
a1–a3, b1–b3 (não rodaram de novo nesta parte); g1/g2 (a praça não tem mesas; o mapa perdeu 1 prédio, ver PRACA.md §4).

## Mesas v13 e loot no mapa v2 (2026-12-02, depois de `etapa6-praca-v1`)
Branch `etapa6-mapa`, servidor `PZ_PORT=8811`; "antes" = tag `restauracao-pre-mesas-v13` servida na porta 8814. Um teste por vez, com log.
Roteiro: `test/etapa6/rodar_mesas.sh`. Logs: `test/etapa6/out/mesas/` (1ª rodada, enquanto ajustava os testes) e `test/etapa6/out/mesas2/`
(rodada final, `resumo.log` com a carga da máquina em cada teste). A máquina estava carregada (carga 11–14 em 4 núcleos, outras equipes):
tempos em ms valem só como indicação. O que mudou e por quê: `docs/etapa6/MESAS.md`.

| Teste | Resultado (rodada final) | Leitura |
|---|---|---|
| Referências (`gerar_fixtures.js`) | código 0; geradas de novo **idênticas** às do commit (determinismo) | 4.489 mesas, 5.424 itens |
| **g2** Leve | ✅ 6/6 | 0 construções com área inacessível (2.059 analisadas, maior perda 0,08 m²; 1 prédio grande demais para a grade de 0,2 m não é analisado); quantidade pela área certa em todas; mesas idênticas a `mesas_v13.json`; 319 posições recusadas pela circulação |
| **g1** Leve | ✅ todos os itens (2 rodadas) | todas com mesa; 0 fora/parede/porta/sobreposição; tampo 0,84 m; colisão real (encosta a 0,71 m, borda + raio 0,68); determinismo; save antigo sem item flutuando; captura saiu |
| **g1** Médio | 🟡 3 rodadas sem a espera nova: "carregamento < 150 ms" falhou (173, 168, 369 ms); "andando contra a mesa" falhou em 2 de 3. ✅ 4ª rodada (`g1_q1b`, com a espera por `G.acc ≥ 0`): 18/18, carregamento 133 ms, encosta a 0,71 m | carregamento: ver `custo_mesas` abaixo (mesmo custo da regra antiga; o tempo varia 108–487 ms com a carga). Caminhada: **defeito do laço do jogo**, não das mesas — ver nota. Determinismo e save antigo passaram no Médio. Uma rodada `g1_q1b` anterior foi interrompida (servidor caiu no limite de 2 h do ambiente) e não conta. O carregamento < 150 ms no Médio ainda depende da carga da máquina |
| **h1** Leve | ✅ 21/21 (2 rodadas) | determinístico, 34,9% vazias, distribuição por ambiente < 4σ, coleta, setor, parcial, recarregar; **7b novo**: save v12 e save com mesas v12 → inventário idêntico, loot zerado, resto da mesa no chão |
| **h2** Leve `#teste` | ✅ 2/2 | sem loot no modo de teste |
| **i1** Leve | 🟡 29/30: só "validação dentro de casa < 6 ms" falha (27,7 e 14,2 ms) | o **antes** (mesmo mapa, regra antiga) falha igual: 17,2 ms (`out/mesas2/antes/i1_q0.log`). Isolado, no mesmo ponto: validação 1,0–2,2 ms, circulação v13 1,4–1,7 ms × regra antiga 0,9–11,4 ms (`diag_validacao*.log`). Não vem das mesas novas; não conta como aprovado. Loot igual a `loot_v13.json`; martelo 2,1% das mesas de casa, 7,5% das de galpão |
| **e1** Leve `#teste` | ✅ 29/29 | + baú de teste e itens do início fora dos prédios do mapa v2 |
| `save_mapa.js` | ✅ falhas [] | mapa antigo: loot zerado, item de mesa desce, item/baús (inclusive no maior prédio) vão para fora com o conteúdo; mesma versão preserva o loot; mesas v12: loot zerado sem mover nada; sem lugar fora (simulado): 2 baús e itens perto do início, nada perdido |
| `mesas_geo.js` | ✅ 4.489 mesas, 0 erros | |
| `custo_mesas.js` (27 prédios a < 80 m do início, 3 repetições, mediana) | regra antiga 64 / 106 / 122 ms × v13 60 / 83 / 49 ms (PC, Redmi, PC) | mesmo custo dentro do ruído (as mesas novas entram depois das antigas, a maioria sem a grade de circulação) |

O antes (`restauracao-pre-mesas-v13`) tinha 3.567 mesas e 4.315 itens: as 3.567 são **idênticas** às primeiras mesas de cada prédio na v13
(i1 do antes: "3.567 mesas iguais, 0 diferentes"; só faltam as mesas acrescentadas).

**Nota — jogador parado no g1 Médio (causa confirmada, não corrigida):** `main.js loop()` faz `real = min(0.1, (now − this.last)/1000)` sem
limite de baixo. No Médio do SwiftShader (≈ 3 s por quadro) o 1º quadro depois do "Jogar" traz um carimbo de tempo anterior ao `this.last`
gravado no clique; `dt` sai negativo, `G.acc` (acumulador da física) e `G.time` ficam em ≈ −2 s e nenhum passo de física roda por dezenas
de quadros (`test/etapa6/diag_g1_caminhada.js`, logs `out/mesas2/diag_g1_caminhada_q1*.log`: acc −1,97 → −1,42, posição parada, hv = 0).
Num celular a 30–60 fps o efeito seria de 1 quadro. Correção sugerida (fora desta tarefa, mexe no laço/física): `Math.max(0, …)` no `real`.
O g1 agora espera `G.acc ≥ 0` antes de andar.

## QA final independente da Etapa 6 (2026-12-02/03, branch `etapa6-mapa` em `54f7bce`)
"Antes" = tag `restauracao-pre-mapa` extraída (`git archive`) numa pasta temporária e servida na porta 8812; "depois" = esta cópia na
porta 8811. Um teste por vez, com log em `test/etapa6/out/qa/` (`resumo.log` traz hora, carga da máquina e quantos navegadores de outras
equipes rodavam). Roteiros: `test/etapa6/rodar_qa.sh` (perf/reg), `rodar_qa_mem.sh` (memória), `rodar_qa_fim.sh` (repetições e antes).
A máquina esteve dividida com outras equipes o tempo todo (carga 5–18 em 4 núcleos, 2–23 navegadores de outros): **tempos em ms são só
indicação**; por isso as medidas de desempenho foram feitas antes × depois **lado a lado**, uma logo depois da outra.
Uma 1ª tentativa (20h40–21h35) foi interrompida por reinício da máquina; seus logs ficaram em `out/qa_interrompido/` e **não contam**
(as capturas antes × depois dela terminaram com código 0 antes do reinício e foram usadas). O roteiro em lote foi cortado pelo limite de
2 h da ferramenta no meio do i1 (`out/qa/i1_q0_interrompido_limite_2h.log`, não conta); o i1 foi rodado de novo inteiro.

### Desempenho: restauracao-pre-mapa × Etapa 6 completa (mapa v2 + praça + mesas v13)
| Medida | Antes | Depois | Leitura |
|---|---|---|---|
| a1 (Médio): construções / peças / instâncias | 2.328 / 144.308 / 329.873 | 2.060 / 153.847 / 352.394 | +6,6% peças com menos prédios (prédios reais maiores) |
| a1: geometrias / texturas na GPU | 74 / 24 | 80 / 26 | +praça (piso, coisas, luzes, vidro, placa do táxi, copa das palmeiras) e o atlas das placas |
| Memória JS após coleta de lixo (`mem_qa.js`, 3 medidas) Leve / Alto | 101,6–104,4 / 101,5–102 MB | 109,3–110,6 / 110,5–110,6 MB | **+8 MB** (praça, mais mesas, polígonos do mapa); geometria na cena 6,6 → 8,3 MB (Leve) |
| a4 Leve: chamadas praça / bairro / borda | 87 / 76 / 59 | 104 / 75 / 62 | **praça +17 chamadas (+20%)**; resto igual |
| a4 Leve: triângulos praça / bairro / borda | 258 mil / 193 mil / 182 mil | 338 mil / 201 mil / 167 mil | praça **+31%** |
| a4 Médio: chamadas | 162 / 179 / 122 | 187 / 182 / 121 | praça +25 |
| a4 Médio: triângulos | 579 mil / 509 mil / 454 mil | 746 mil / 533 mil / 384 mil | praça +29% |
| a4 Alto: chamadas | 234 / 246 / 149 | 263 / 262 / 156 | praça +29 |
| a4 Alto: triângulos | 821 mil / 735 mil / 541 mil | 1,06 mi / 729 mil / 475 mil | praça +29% |
| FLU2 Redmi Leve normal (120 s): lógica p50/p95/p99 | 1,8 / 4,6 / 34,9 ms | 2,0 / 5,0 / 29,9 ms | igual dentro do ruído |
| — quadro inteiro (CPU) p50/p95/p99 | 2,1 / 6,9 / 36,2 ms | 2,2 / 8,1 / 29,9 ms | p95 +1,2 ms |
| — chamadas de desenho na rota (p50) | 13 | 17 | +4 (a rota passa pela praça) |
| — memória alocada por quadro | 449 KB | 538 KB | +20% (mais coleta de lixo) |
| FLU2 Redmi Leve lento (CPU 4× mais lenta, 150 s): lógica p50/p95/p99 | 6,6 / 15,9 / 51,1 ms | 7,0 / 16,0 / 52,5 ms | igual dentro do ruído |
| — quadro inteiro p50/p95/p99; quadros com lógica > 16 ms | 7,6 / 25,2 / 85,1 ms; 4,9% | 8,0 / 27,6 / 75,4 ms; 4,9% | igual |
| FLU2 iPhone Médio normal (120 s): lógica p50/p95/p99 | 2,0 / 6,3 / 29,7 ms | 2,0 / 5,1 / 39,4 ms | igual dentro do ruído (1 pico isolado de 343 ms fora das partes no depois) |
| — quadro inteiro p50/p95/p99; chamadas p50 | 2,2 / 10,3 / 48,9 ms; 17 | 2,2 / 8,3 / 58,7 ms; 17 | igual |
| Colisores fixos no início (FLU2) | 1.004 | 1.316 | +312 (281 da praça + vizinhos) |
| Montagem da praça (uma vez, na abertura) | — | Leve 91–145 ms; Médio 108 ms; Alto 311 ms (178 ms só no passo "verde", provável coleta de lixo) | medido no SwiftShader daqui |

FLU2 só mede o processador (o SwiftShader desenha na CPU; custo de GPU do celular **não** é medido). Redmi Note 11 e iPhone físicos: **não testados**.

### Regressões (depois), um teste por vez
| Teste | Resultado | Leitura |
|---|---|---|
| a2 Médio | ✅ código 0 | 25/25 setores em 200 ms; colisão some/volta certa; geometrias na GPU sobem a cada volta (112 → 206), como já acontecia antes |
| a3 Médio | ✅ | troca de detalhe 100 m / 120 m / 260 m, igual ao antes |
| a5 (Redmi; precisa de toque) | ✅ código 0 | a 1ª tentativa sem aparelho de toque quebrava no `tap` (erro do roteiro, não do jogo) |
| a6 Redmi / iPhone | ✅ / ✅ | sem sobreposição com os créditos maiores |
| a7 Médio | ✅ | |
| b1 Leve | ✅ | p99 de carga de setor 47,6 ms na rodada em lote; **lado a lado**: antes 22,5 ms × depois 14,8 ms (máx. 101 × 227 ms) → é ruído da máquina, não do mapa |
| b2 Leve normal / lento | ✅ 0 erros / ✅ 0 erros | lento em lote: andou 0,42 m antes da área ficar pronta num teleporte (antes 0); **lado a lado**: antes 0 × depois 0 nos 5 teleportes. "foraDoLimite" 10–18 depois da corrida igual ao antes (16–20) |
| b3 Leve lento | ✅ | |
| b4 Leve | ✅ 0 setores fora do limite | |
| c1 Médio | 🟡 só "×60 avança o tempo" falha (0,35 h em 10 s; pede > 0,5) | antes, lado a lado: passou nesta rodada (falhou igual na rodada da praça). Depende da velocidade do navegador; **não conta como aprovado** |
| c2 Redmi / iPhone | ✅ / ✅ | |
| d1 Leve | ✅ | |
| d2 Redmi / iPhone | 🟡 **intermitente**: 1ª rodada falhou nos dois ("aviso de coleta aparece") e a 2ª passou nos dois; antes 2/2 passou | ver nota "aviso de coleta" abaixo |
| e1 Leve `#teste` / e2 Redmi / e2 iPhone | ✅ / ✅ / ✅ | |
| f1 Redmi | ✅ | |
| f1 iPhone, f3 iPhone | ⛔ 2 rodadas cada **não terminaram**: a captura de tela com o baú aberto passou do limite fixo de 30 s | antes terminou (f3 85 s, f1 633 s). Causa medida (`diag_foto_bau.js`): é tempo de desenho no SwiftShader, não travamento — captura com o baú aberto 37–44 s depois × 29–35 s antes (HUD 32 × 18 s). Testes passaram a usar 120 s na captura: **nova rodada ✅ f3 iPhone (113 s) e ✅ f1 iPhone (980 s), sem falha** |
| f2 Médio (PC) | 🟡 intermitente: 1ª rodada falhou "aviso no PC mostra a tecla E"; 2ª passou; antes passou | mesmo sintoma do d2 |
| g1 Leve / Médio | ✅ / ✅ (todos os itens, sem falha) | |
| g2 Leve | ✅ | 0 áreas inacessíveis; 4.489 mesas idênticas às de `mesas_v13` |
| h1 Leve / h2 `#teste` | ✅ / ✅ | |
| i1 Leve | ✅ 30/30 | validação dentro de casa 1,98 ms (antes, lado a lado: 1,17 ms); as falhas de > 6 ms da rodada das mesas eram carga da máquina |
| i2 Redmi / iPhone | ✅ / ✅ | |
| FLU1 Redmi / PC | ✅ código 0 (só medidas) | velocidades e repetições iguais às da Etapa 4 |
| PUB1 Leve | 🟡 1ª rodada "FALHOU" (estátua com estado `off` no fim); repetido lado a lado: antes OK, depois OK | corrida do próprio teste (o marco carrega e o `update` do jogo descarrega o que está longe do jogador enquanto o teste espera os outros) |
| PUB1 Alto | ✅ | |
| JAN1 Leve / Médio / Alto | ✅ / ✅ / ✅ | |
| smoke_mapa | ✅ | 2.060 prédios (OSM 104, Google 1.753, Microsoft 203), igreja no índice 1950 em (63,3; −33,7), atribuição nova, `esri: false` |
| PR1 Leve / **Médio** | ✅ / ✅ | Médio (não tinha sido testado): entra no quiosque e para no balcão, não atravessa vidro nem banco, 281/281 colisores, luzes, fachada, táxi, palmeira |
| save_mapa | ✅ falhas [] | |
| mesas_geo | ✅ 4.489 mesas, 0 erros | |
| custo_mesas | ✅ | regra antiga 41,6 ms × v13 30,5 ms (mediana; ruído) |
| Referências (`gerar_fixtures.js`) | ✅ geradas de novo **idênticas** às do commit | |

Nenhum teste teve erro de console.

**Nota — "aviso de coleta" intermitente (d2, f2).** No caso que falhou, o diagnóstico (`test/etapa6/diag_d2_coleta.js`,
`out/qa/diag_d2_coleta_depois.log`) mostra `Interact.find()` achando o item, mas `Interact.cur` ainda vazio: o laço de `Interact.update`
(roda a cada 0,08 s de jogo) não tinha rodado. Na rodada que passou, `G.acc`, `G.time` e o temporizador estavam normais. **Hipótese não
confirmada:** é o defeito do laço já registrado (`dt` negativo no 1º quadro depois do "Jogar", §Mesas v13): o temporizador do `Interact`
cresce com o `dt` negativo e não diminui enquanto o inventário está aberto. Com o mapa novo os quadros do SwiftShader ficaram mais lentos
e o efeito aparece mais. Não é perda de função no jogo normal (em 30–60 fps seria 1 quadro), mas o defeito do laço deve ser corrigido
(precisa de autorização: mexe no laço/física).

### Esri: nada sobrou no jogo publicado
- `game/` (o que é publicado: `index.html`, `js/`, `data/`, `tex/`, `models/`): busca por esri/maxar/earthstar/arcgis/world imagery
  sem resultado, inclusive dentro dos binários `ground.jpg` e `minimap.jpg`. `data/` tem só `map.json`, `ground.jpg`, `minimap.jpg`,
  `praca.json`, `landmarks.json`. O fumaça confirma `esri: false` na página.
- `ground.jpg`/`minimap.jpg` saem de `tools/build_map_v2.py`, que só lê `data/osm.xml`, `data/overture/*.csv` e
  `data/sentinel2/s2_20260821_tci_crop.png`; cor de telhado (`rc`) é por regra (tipo e sorteio), árvores do OSM/praça/Sentinel-2.
- No repositório sobra a palavra "Esri" só em documentação, no aviso de obsoleto do `tools/build_map.py` (que não roda sem o mosaico
  removido) e em comentários do `build_map_v2.py`. **Atenção:** o histórico do git ainda guarda `tools/sat_full.png` (removido no
  commit `952e566`, existe desde `3823d73`) e as capturas antigas em `docs/` mostram o chão Esri. Não vão para o jogo publicado; se o
  repositório for para um lugar público, é preciso decidir se reescreve o histórico (operação destrutiva: decisão do responsável).
- Street View: nenhum arquivo do Street View no repositório (`git ls-files`).

### Revisão do código novo (diferença `restauracao-pre-mapa..HEAD` em `game/`)
Lidos: `praca.js` (inteiro nas partes de montagem, colisão, atualização e fachadas), `world.js`, `houses.js`, `furniture.js`, `invui.js`,
`main.js`, `diag.js`, `marcos.js`, `loot.js`, `index.html`; checagem de sintaxe de todos os módulos.
- **Defeito confirmado (já registrado, não corrigido):** `main.js loop()` sem limite de baixo em `real` (§Mesas v13); provável causa das
  intermitências d2/f2 acima.
- **Nomes de marcas reais ainda aparecem no modo diagnóstico** (não é código novo; existe desde o DIAG): `game/data/landmarks.json`
  (pontos do OSM) leva nomes como Havan, McDonald's, Droga Raia, Panvel, Bradesco, Santander, Giassi; aparecem nos rótulos flutuantes e
  na lista "Ir para…" do DIAG (o teste a6 até usa "chegou perto da Havan"). A regra da Etapa 6 diz que marcas reais não entram. Corrigir
  mexe no DIAG e nos testes a6/a7 → decisão do responsável (sugestão: trocar `nome` por categoria, ex. "loja de departamentos").
- Risco pequeno (não confirmado por teste): `invui._outside()` tira de dentro de **prédio** os itens/baús de saves antigos, mas não
  confere os sólidos da praça (quiosque, canteiros, bancos). Um item largado na praça num save do mapa antigo pode ficar dentro de um
  sólido. Os itens de teste do início ficam livres (nada sólido a < 7 m do início).
- Pequenos: a copa das palmeiras é uma malha única para o mapa todo (não some com o quarteirão, só pela distância de visão; 17 palmeiras,
  custo baixo). `obstaclesFor` procura portas vizinhas só nas 3×3 células em volta da célula do prédio (prédio maior que uma célula
  poderia ter vizinho fora disso; nenhum caso achado: g2/mesas_geo 0 erros).
- Sem problema: `inOtherBuilding` compara o polígono pelo mesmo objeto (`B.p`), então o próprio prédio nunca conta como vizinho;
  save de mapa antigo, mesas antigas e mesma versão cobertos por `save_mapa.js` e h1.

### Capturas antes × depois — `docs/etapa6/ANTES_DEPOIS.jpg`
Mesmas posições, horas e câmera (`test/etapa6/capturas_mapa.mjs`, 844×390; Leve: 11 tomadas; Alto: 5). Originais em
`docs/etapa6/img/qa_antes/` e `qa_depois/`; montagem `tools/etapa6/montagem_qa.py`. Olhando as imagens, honestamente:
- **Praça (dia e noite): muito melhor e reconhecível** — piso de paver com faixas terracota, canteiros com palmeira, quiosque de madeira com
  mesas, relógio de sol, parquinho, varais acesos à noite. Antes era grama borrada da foto de satélite e duas árvores.
- **Ruas de casas e comércio (chão):** parecidas com o antes; o comércio ganhou postes com fiação e carros; muros e casas continuam simples.
- **Vista de cima do bairro: ficou pior em aparência.** O chão virou manchas bege/verde borradas (o Sentinel-2 tem 10 m por pixel), há
  muitos terrenos vazios onde o antes tinha casas inventadas (o Overture não tem prédio ali), quase todos os telhados ficaram cinza (poucos
  laranja), um campo verde saturado e liso, e prédios altos com o telhado parecendo a textura da parede. Agora é real, mas parece menos
  "cidade cheia" de cima.
- Quiosque visto de trás (lado leste) é uma caixa escura fechada; à noite o quiosque fica quase preto e as lâmpadas são pontos pequenos.
- Palmeiras de poucos polígonos (folhas em tiras retas); módulo da Guarda é uma caixa cinza com faixa azul.

### Não testado no QA
Redmi Note 11 e iPhone físicos (GPU, sombras, transparência; as +17 chamadas da praça no Leve); PR1, g1 e h1 no Alto; d2/f2 numa máquina
livre (para fechar a intermitência). As capturas antes × depois são da 1ª tentativa do QA (código 0, terminaram antes do reinício da
máquina, mesma versão `54f7bce`).

## Vista de cima (2026-12-03, depois de `etapa6-mapa-v1`)
Pedido do QA: a vista de cima do bairro estava pior que antes (chão borrado, terrenos vazios, telhados cinza, campo verde liso,
telhado parecendo parede). Autorização do responsável: mudar o visual do chão/telhados sem mudar a geografia. Restauração
`restauracao-pre-vista-cima` (+ `.tgz`). Detalhes do que mudou: `docs/etapa6/MAPA.md` §3 (telhados), §4 (chão), §5b (nomes do DIAG).
"Antes" = `etapa6-mapa-v1` extraído numa pasta e servido na 8812; "agora" = esta cópia na 8811. Roteiro
`test/etapa6/rodar_vista_cima.sh`, um teste por vez; logs e `resumo.log` em `test/etapa6/out/vista_cima/`. Carga da máquina 7–9
(outras equipes testando ao mesmo tempo). **Todos terminaram com código 0, sem linha FALHA e sem erro de console.**

| Teste | Antes (v1) | Agora | Leitura |
|---|---|---|---|
| a1 Médio | 153.847 peças · heap 159 MB · GPU 80 geometrias / 27 texturas | 153.847 · heap 153 MB · 80 / **26** | mesma estrutura; a foto `roofg_c` não vai mais para a GPU; heap igual (ruído) |
| a4 Leve (praça/bairro/borda) | 106 / 79 / 62 chamadas | **106 / 79 / 58** | nenhuma chamada a mais (borda oscila entre rodadas: 58–62) |
| a4 Médio | 186 / 182 / 121 | 186 / 182 / 121 | igual |
| a4 Alto | 262 / 262 / 156 | 262 / 262 / 156 | igual; triângulos ±0,05% |
| smoke_mapa | — | ✅ 2.060 prédios, atribuição, minimapa 1024², `esri: false` | |
| mesas_geo | — | ✅ 4.489 mesas, 0 erros | telhado não mexe em mesa (sorteio `rnd` intocado) |
| PR1 Leve | — | ✅ falhas [] | praça igual |
| a6 Redmi | — | ✅ falhas []; "Ir para… Magazine Grande Sul" chega a 15 m | nome fictício no lugar da Havan |
| a7 Médio | — | ✅ estádio e "Magazine Grande Sul" acham o lugar | |
| Gerador | — | ✅ duas rodadas seguidas dão `ground.jpg` idêntico (md5); `map.json` e `minimap.jpg` idênticos aos do commit | |

Capturas (mesmas tomadas, `capturas_mapa.mjs`; medidas em `test/etapa6/out/capturas_vc_*.json`): vista de cima do bairro (200 m) no
Leve 160 chamadas antes e agora (333 mil tri); praça (120 m) 143 = 143; Alto 319 = 319. A câmera de cima não é a do jogo (usa a
distância do LOD do chão), então esses números só servem para comparar antes × agora.
Montagem: `docs/etapa6/ANTES_DEPOIS_vista_cima.jpg` (colunas pré-mapa | etapa6-mapa-v1 | agora; linhas bairro e praça no Leve e no
Alto, e rua de casas/comércio no chão). As imagens pré-mapa têm o chão Esri: estão só na montagem, para comparação interna (as soltas
não foram para o repositório).

Olhando as imagens, honestamente:
- **Agora × v1: bem melhor de cima.** Muitos telhados de cerâmica laranja, galpões e comércio em fibrocimento cinza, prédios altos em
  laje clara; chão nítido com quintais, muros nas divisas, canteiros de grama, terra, baldios e mato; o campo verde liso virou quadra
  com linhas; o telhado dos prédios longe não parece mais fachada.
- **Agora × pré-mapa: parecido, não melhor em tudo.** Telhados laranja em quantidade parecida; o pré-mapa ainda parece mais "cheio"
  (tinha ~2.300 casas, a maioria inventada, e o chão era foto de satélite com piscinas e árvores). Agora há mais espaço aberto (o que é
  real: o Overture não tem prédio ali) e o chão é desenhado (bom de cima, mas visivelmente sintético: lotes com recorte de Voronoi).
- No Alto, longe (LOD), alguns telhados de cerâmica ficam marrom-escuros e alguns prédios mostram a fachada inclinada na borda da imagem
  (perspectiva da câmera de cima).
- **No chão, andando:** rua de casas e comércio praticamente iguais ao v1; o pedaço de quintal visível ao lado da calçada trocou grama
  lisa por terra/cimentado do lote. Praça igual (PR1 ✅; o piso da praça não mudou).

Não testado nesta parte: Redmi Note 11 e iPhone físicos (custo real de GPU; a textura do chão tem o mesmo tamanho), g2/h1/i1 (mesas,
loot e construção não foram tocados; mesas_geo confirma as 4.489 mesas), b1–b4 (setores não mudaram), FLU2.

### Vista de cima — revisão (2026-12-03, depois de `etapa6-vista-cima-v1`)
Restauração `restauracao-pre-revisao-vista-cima` (+ `.tgz`); final `etapa6-vista-cima-v2` (+ `.tgz`). 0 créditos.
O que mudou (detalhes em `MAPA.md` §3 e §4): pegada dos prédios no `ground.jpg` com a cor do telhado do jogo (o terço longe da vista no
Leve deixa de ser blocos cinza); menos cimentado nos lotes (só junto do prédio) e manchas mais fracas; muro pintado misturado ao chão e
sem calçada pintada de 1 m em volta das casas; telhado de longe (LOD) com o mesmo material do de perto no Médio/Alto, ±4% por peça e
desenho de telha/onda no shader. Recusados, com motivo: telhado do ginásio pintado no chão e anexos pintados nos quintais (andando,
ficariam deitados no chão); casas geradas (decisão do responsável).

Testes (um por vez, logs em `test/etapa6/out/vista_cima/`, `resumo.log` seção "Revisão"; carga 5–8; "antes" = `*_antes.log` da
rodada anterior, o v1 não mudou). Todos código 0, sem FALHA e sem erro de console:

| Teste | Antes (v1) | Agora (revisão) | Leitura |
|---|---|---|---|
| a1 Médio | 153.847 peças · heap 159 MB · GPU 80 / 27 | 153.847 · heap 160 MB · 80 / 26 | igual (heap = ruído) |
| a4 Leve (praça/bairro/borda) | 106 / 79 / 62 | 106 / 75 / 58 (2ª rodada 104 / 75 / 58) | nenhuma chamada a mais |
| a4 Médio | 186 / 182 / 121 | 186 / 182 / 121 | 1ª rodada inválida (bairro = praça, número idêntico: mediu antes do teletransporte assentar; `a4_q1_tentativa1.log`), repetida |
| a4 Alto | 262 / 262 / 156 | 262 / 262 / 156 | igual |
| smoke_mapa | — | ✅ 2.060 prédios, `esri: false` | |
| mesas_geo | — | ✅ 4.489 mesas, 0 erros | |
| PR1 Leve | — | ✅ falhas [] (praça 108 chamadas) | |
| a6 Redmi | — | ✅ falhas [] | |
| a7 Médio | — | ✅ | |
| LOD do telhado (`lod_telhado.js`, cor sRGB do centro do telhado, de 45 m) | Alto: laje 154,164,169 perto × 130,126,121 longe; cerâmica 114,60,31 × 91,33,7 | Alto: 154,165,169 × 155,166,171; 114,60,31 × 113,59,31 · Leve igual antes e depois (180,177,171 × 181,178,173) | a troca perto/longe não muda mais a cor |
| Gerador | — | ✅ duas rodadas = mesmo md5 do `ground.jpg`; `map.json` (9d704ee1…) e `minimap.jpg` iguais | |

`ground.jpg`: 2048² (igual na GPU), arquivo 795 → 831 KB. Nenhuma textura nova. O `lod_telhado.js` registra `pageerror … 'cz'` vindo do
próprio roteiro de medição (aparece já na rodada feita antes de qualquer mudança no jogo); os testes do jogo acima não têm erro.

Capturas (`capturas_mapa.mjs`, rótulo `vc_agora`; pontos do revisor `rv_baldio`, `rv_baldio2`, `rv_baixo_60` também no v1, rótulo
`vc_v1`, json `capturas_vc_v1_rv.json`). Montagem: `docs/etapa6/ANTES_DEPOIS_vista_cima.jpg` (colunas pré-mapa | v1 | agora; linhas:
bairro e praça de cima Leve/Alto, casas a 60 m Alto, rua de casas, comércio, praça no chão Leve, gramado/divisa de lote no chão Alto).
Olhando as imagens, honestamente:
- **Bairro de cima, Leve:** o terço longe agora mostra telhados laranja, cinza e claros no lugar dos blocos cinza; fica parecido com o
  pré-mapa em quantidade de telhado. Os telhados longe são chapados (é pintura no chão) e o pré-mapa ainda tem mais casas (inventadas).
- **Alto:** cerâmica de longe com a mesma cor da de perto (sumiu o marrom-escuro); laje de longe clara como a de perto.
- **Quintais:** menos cinza "camuflado"; mais grama/terra no fundo dos lotes. Continua sintético (recorte de Voronoi).
- **Chão, andando:** gramado do ponto do revisor (x −140, z 172, Alto) contínuo como no v1 (sem a faixa clara borrada); rua de casas,
  comércio e praça iguais ao v1.
Não testado: Redmi Note 11 e iPhone físicos, g2/h1/i1, b1–b4, FLU2, PR1 Médio/Alto.

### Vista de cima — QA final da subetapa 6b (2026-12-03, branch `etapa6-mapa` em `bcbf9e7` = `etapa6-vista-cima-v2`)
QA independente. "Antes" = `etapa6-mapa-v1` num worktree temporário (`git worktree add --detach /tmp/pz-qa-v1 etapa6-mapa-v1`,
removido no fim) servido na 8812; "agora" na 8811. Roteiros `test/etapa6/rodar_vista_cima_qa.sh` (bateria) e
`rodar_vista_cima_qa_rep.sh` (repetições); um teste por vez; logs e `resumo.log` em `test/etapa6/out/vista_cima_qa/`.
Carga da máquina 3,6–9,2 (outras equipes testando). **Todos os testes terminaram (nenhum estourou o tempo), código 0, sem linha
FALHA e sem erro de console.** Nenhuma alteração no jogo durante o QA.

**Regressões (agora):**

| Teste | Resultado |
|---|---|
| a2 Médio | ✅ 6 voltas: colisores 8.134 estáveis, heap 112–114 MB, geometrias 207 estáveis |
| a3 Médio | ✅ |
| a6 Redmi / iPhone | ✅ falhas [] nos dois (a lista rola e chega ao fim) |
| a7 Médio | ✅ "Ir para… loja de departamentos" chega a 15 m do Magazine Grande Sul |
| b2 Leve normal | ✅ erros 0 |
| b4 Leve | ✅ fora do limite 0 |
| f1 Redmi | ✅ falhas [] |
| smoke_mapa | ✅ 2.060 prédios, `esri: false` |
| mesas_geo | ✅ 4.489 mesas, 0 erros (fora/parede/porta/caixa/árvore/mesa/carro) |
| save_mapa | ✅ falhas [] (mesas v13) |
| PR1 Leve / Médio | ✅ falhas [] nos dois; 0 colisor dentro de prédio ou no leito; praça 104 / 179 chamadas |
| g1 Leve | ✅ falhas []: 2.060 construções com mesa (4.489) |
| h1 Leve | ✅ falhas []: loot determinístico, 5.424 itens no tampo, sem sobreposição |

**Desempenho antes (v1) × agora, lado a lado:**

| Medida | Antes (v1) | Agora | Leitura |
|---|---|---|---|
| a4 Leve (praça/bairro/borda), 3 rodadas | 104/75/62 · 106/79/62 · 104/79/58 | 104/79/58 · 104/79/58 · 106/75/62 | **mesmos valores possíveis dos dois lados** (praça 104/106, bairro 75/79, borda 58/62 oscilam por rodada); pior caso igual (106/79/62). Limite +3: ✅ |
| a4 Médio | 186/182/121 | 186/182/121 | igual |
| a4 Alto | 262/262/156 (2 rodadas) | 262/262/156 (repetição) | a 1ª rodada "agora" deu borda = 262 (= bairro: mediu antes do teletransporte assentar) e não conta; repetida |
| Triângulos a4 | — | ±0,1% | igual |
| Memória JS após coleta (`mem_qa`, Leve) | 109,9 MB | 110,6 MB | +0,7 MB |
| Memória JS após coleta (`mem_qa`, Alto) | 110,5 MB | 111,5 MB | +1,0 MB |
| GPU (`mem_qa`): geometrias / texturas | Leve 56/15 · Alto 83/27 | Leve 56/14 · Alto 83/26 | 1 textura a menos (a foto `roofg_c` não vai mais) |
| a1 Médio | 153.847 peças · GPU 80/27 · heap 141 e 150 MB | 153.847 · 80/26 · heap 163 e 145 MB | heap sem coleta oscila ±20 MB entre rodadas (ruído); a medida após coleta acima é a que vale |
| `ground.jpg` | 2048², 621 KB | 2048², 831 KB | mesma memória de GPU (≈16 MB descomprimida + mipmaps, igual) |
| FLU2 Redmi Leve normal, lógica p50/p95/p99 | 1,9/3,6/6,1 ms | 1,7/3,4/5,8 ms | igual (ruído); desenho p50 2,6 → 2,5 ms; alocado/quadro 462 → 453 KB |
| b1 Leve (setores), carregar mediana/p90 | 1,1–1,3 / 4,2–5,0 ms | 1,2–1,3 / 3,8–4,9 ms | igual |
| b1 descarregar (máximo de 760 setores), 4 rodadas | 2,6 · 5,4 · 4,9 · 5,5 ms | 56,5 · 16,4 · 14,4 · 4,7 ms | 🟡 é um único pico por rodada; o código de setores e física não mudou (diferença v1→agora só em `houses.js`, `materials.js`, `world.js` na cor da caixa de longe, `ground.jpg`, `landmarks.json`, `index.html`); provável coleta de lixo. Não comprovado |

Limites pedidos: chamadas no a4 Leve ✅ (0 a mais no pior caso); heap/GPU ✅ (+1 MB após coleta; 1 textura a menos; `ground.jpg`
com a mesma resolução).

**Marcas reais e Esri em `game/` (busca ampla, ~100 marcas: varejo, bancos, farmácias, postos, supermercados, fast-food, telefonia,
bebidas, celulares; e esri/arcgis/virtualearth/bing/street view/mapbox):** nenhuma marca nos nomes (`landmarks.json`: 84 pontos,
estabelecimentos com nome fictício; `praca.json` e fachadas: nomes fictícios). Achados que não são marca: "Koch" = Rua Arnoldo
Reinaldo Koch (nome de rua); "Street View" = comentário em `praca.js` dizendo que nada vem dele; "TESRI" = bytes aleatórios dentro de
`tex/asphalt_c.jpg`. `smoke_mapa`: `esri: false`. 🟡 Observação: `marcos.js` mostra no DIAG o nome "Réplica da Estátua da Liberdade
(loja de departamentos)": não é marca escrita, mas lembra uma rede real; sugerido trocar por algo neutro (decisão de texto, não feito no QA).
Igrejas com nome real (Santos dos Últimos Dias, Quadrangular) seguem a regra "lugar público com nome real"; o responsável pode confirmar.

**Imagem antes/depois:** `docs/etapa6/ANTES_DEPOIS_vista_cima.jpg` (da revisão; o QA não gerou capturas novas, porque o jogo não mudou
desde então). Contém o chão Esri do pré-mapa: não usar em versão pública.

Não testado no QA: Redmi Note 11 e iPhone físicos (custo real de GPU), a1/a4 no aparelho, g2, i1, b3, c1/c2, d1/d2, e1/e2, f2/f3,
JAN1, PUB1, FLU1 (sistemas não tocados nesta subetapa), FLU2 lento/iPhone, PR1 Alto.
