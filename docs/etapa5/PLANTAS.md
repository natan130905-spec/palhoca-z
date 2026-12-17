# Etapa 5 — Plantas dos prédios (equipe E1: PLANO itens 1–4)

> Branch `etapa5-interiores`, cópia `/home/user/palhoca-z-interiores`. Restauração antes desta parte: tag `restauracao-pre-plantas`
> + `/home/user/palhoca-z-backups/restauracao-pre-plantas.tgz`. Legenda: ✅ testado · 🟡 testado em parte · 📋 não feito.

## 1. O que existe agora
| Arquivo | O que faz |
|---|---|
| `game/js/interiores/planta.js` | gerador de planta (só dados, roda no Node): `descrever(W, b)` lê o prédio do mundo; `gerarPlantaGen(d)` (gerador com `yield`) devolve a planta |
| `game/js/interiores/index.js` | gerente no jogo (`world.interiores`): raios, fatias de tempo, desenho, colisores, quebra, vão da escada |
| `game/js/houses.js` (A1) | parede interna dos andares de cima ganha o painel de porta ao lado do vão do térreo (antes era toda fechada) |
| `game/js/world.js` (A2/A3) | `abrirVaoEscada(ch)`, `hitStatic` encaminha `divisoria`/`escada`, `explode` chama `interiores.explode`, `interiores` criado no construtor |
| `game/js/main.js` | `world.interiores.tick(...)` logo depois do `tablesTick` |
| `game/js/player.js`, `zombies.js` | só a lista de tipos que o golpe/tiro e o zumbi batem (`divisoria`, `escada`) |

## 2. Regras da planta (o que o gerador decide)
- **Determinística pelo id** (`INT_SEED = 0x1a7e5101`, semente própria). Não usa o sorteio da cidade. Lê a estrutura **original** (peças vivas
  ou mortas, todas as caixas): o que o jogador quebra não muda a planta. Igual no Leve e no Alto (hash das 2.328 plantas igual em Q0 e Q2).
- **Mesas e caixas são âncoras**: nada muda nelas (g1/g2/h1). Divisória fica a ≥ 0,95 m de mesa, caixa e vão de escada (sem fresta onde
  o jogador de 0,66 m mal passa); a mesa continua com um lado longo livre; cada mesa é marcada no cômodo onde caiu (`mesasNoComodo`).
- **Casa** (retangular, ≤ 400 m²): a parede interna existente divide em 2 metades.
  - Metade da porta da rua = **sala + cozinha** (divisória com porta, ou vão largo de 1,6 m "cozinha americana" em ~40%); sem espaço: sala/cozinha conjugadas.
  - Outra metade = **corredor + 2 quartos + banheiro** ou **corredor + quarto + banheiro** (portas na parede do corredor), ou quarto + banheiro, ou 1 quarto.
  - **Sobrado**: térreo = sala (+escada) e cozinha + serviço/lavabo; andares de cima = corredor, quartos, banheiro.
  - Casa sem parede interna: 1 divisória (sala/cozinha + quarto).
- **Comércio**: salão + estoque (+ banheiro). Andar de cima: depósito aberto.
- **Galpão, público, alto, casa > 400 m² e contorno não retangular**: planta aberta (1 cômodo com o tipo). Prédio alto ganha **forro** a 2,94 m
  (só desenho) escondendo o oco.
- **Escada em L** (sobrados com laje): numa placa de laje inteira (recortada pelo vão livre ≥ 2,3 m), preferindo canto com 2 paredes externas e o
  lado oposto à porta; 1º lance + patamar + 2º lance (0,8–0,9 m de largura, ~36–47°), degraus maciços desenhados; colisão = 2 rampas inclinadas +
  bloco maciço do patamar + parede lateral do 2º lance + guarda-corpo (mureta de 1 m) em volta do vão no andar de cima. Em casa de 3 andares,
  a 2ª escada fica em outra placa. A placa escolhida vira vão (A2) quando a planta é gerada pela 1ª vez.
- **Portas internas**: vão de 1,0 m (painel `T.door` de 2,5 m com batente); parede curta = vão sem batente. Sem folha (decoração fica para o kit).
- **Validação de cada andar** (grade de 0,2 m, raio 0,33 m, régua do g2): todos os cômodos alcançáveis a partir da porta da rua (térreo) ou do topo
  da escada (andares de cima); a divisória não pode deixar ≥ 0,1 m² inacessível; entrada da escada alcançável; nenhuma ponta de divisória em
  janela/porta/vitrine nem na passagem da porta da rua ou dos vãos da parede interna. Modelo que falha → desloca (±1,2 m) → outro modelo → sem divisória (aviso).

## 3. No jogo (`index.js`)
| | Leve | Médio | Alto |
|---|---|---|---|
| Planta (dados) gerada | prédio a ≤ 40 m (borda do contorno), fatia de 0,6–1,5 ms/quadro; a ≤ 8 m termina na hora | igual | igual |
| Desenhada | ≤ 20 m, no máximo 5 casas | ≤ 28 m / 8 | ≤ 34 m / 12 |
| Colisores | casas a ≤ 12 m (removidos a > 20 m), teto 150, ≤ 40 novos por quadro | igual | igual |
| Liberada | dados de prédios a > 90 m quando passa de 140 plantas (refeita igual ao voltar) | igual | igual |
- Desenho: **3 malhas instanciadas** (divisória lisa, divisória com porta, degrau/forro) com o **material das casas** (mesmo programa: nada
  compila no jogo), sem sombra própria. Guarda-corpos e corrimãos vão na malha lisa.
- **Quebra**: trecho de divisória tem hp 45 (como a parede interna); vira destroço (`_shatter`) com som e pó; colisor sai; a quebra fica em
  memória por prédio (`estado`), não vai para o save (igual à destruição atual). Explosão quebra no raio. Divisória de andar de cima cai se as
  lajes embaixo dela caírem; prédio com ≥ 50% das peças mortas perde o interior. **Escada indestrutível** nesta etapa.
- Zumbis batem e quebram divisórias (como paredes).
- **Colisor nascendo em cima do jogador** (save carregado parado onde havia um trecho quebrado — a quebra não vai para o save —,
  nascer ou teleportar dentro de casa): `_desencaixar` empurra o jogador para o lado em que ele já está, para fora da caixa.

## 4. Testes
- ✅ `test/etapa5/node/pl1_node.mjs` (Node, monta o World de verdade sem navegador): 2.328 plantas, verificador **independente**
  `test/etapa5/pl1_validador.js` (grade girada de 0,1 m no referencial do mundo, caixas das peças reais) → **0 prédios com falha**;
  determinismo (2ª rodada em ordem inversa igual); Q0 = Q2 (mesmo hash). Logs `test/etapa5/out/pl/pl1_node_q*.{log,json}`.
- `test/etapa5/pl1_plantas.js` (navegador): ver resultados na §5.
- `test/etapa5/pl2_desencaixe.js` (navegador): colisores da casa nascem com o jogador dentro de um trecho; ele tem de sair e andar.
- `test/etapa5/node/passos.mjs` (Node): passo mais longo do gerador por prédio em 3 rodadas (pico que repete = algoritmo; que muda = máquina).
- Regressões: `test/etapa5/rodar_regressoes.sh` (uma por vez; logs `test/etapa5/out/plantas/`).

## 5. Resultados (porta 8801, um teste por vez; máquina dividida com outras equipes — load 13–16 em 4 núcleos)
**PL1 (navegador)** — Leve: **22 OK, 0 FALHA** (`test/etapa5/out/pl/pl1_q0.log`, rodado de novo depois do `_desencaixar`).
Médio (`pl1_q1.log`): **21 OK, 1 FALHA** — ver abaixo.
- Médio, 1ª rodada: falhou "nada compilou". A sonda `test/etapa5/sonda_programa2.js` (`out/plantas/sonda2_q1.log`) mostrou que o programa
  novo é do **marco "relógio de sol"/igreja (marcos.js)**, que compila na 1ª vez que aparece — visto do andar de cima do sobrado. Não é das
  plantas. O teste passou a separar: falha só se o programa novo for das malhas dos interiores ou do material das casas → 2ª rodada: OK
  (1 novo, do marco; 0 dos interiores). ⚠️ Achado fora desta parte: os marcos compilam durante o jogo no Médio (sem aquecimento).
- Médio, 2ª rodada: falhou o tempo da **geração na hora** (só por teleporte): pior 84,6 ms e uma fatia de 69,9 ms, com a máquina dividida
  (load 10–12 em 4 núcleos). Na 1ª rodada do Médio foi 22 ms / 11 ms e no Leve (depois) 15,6 / 31,2 ms. `passos.mjs`: os picos mudam de
  prédio a cada rodada; o melhor de 5 rodadas dos prédios "piores" fica em ≤ 3 ms por passo (Node). 🟡 Não tenho como provar no Redmi
  real que a fatia fica ≤ 1 ms: o passo do gerador entre dois `yield` é de ~0,3 ms (mediana) a ~3 ms (pior prédio) aqui.
- **PL2** (`out/pl/pl2_q0.log`): 5 OK, 0 FALHA — colisores criados com o jogador dentro do trecho, 1 empurrão, jogador a 0,41 m do meio,
  anda 1,72 m depois. A/B sem a correção (`pl2_q0_sem_correcao.log`): o jogador fica dentro da parede (0 m do meio) → a verificação falha.
- 2.328 plantas, verificador independente: 0 falhas; determinismo; 3,0% das casas sem divisória no térreo; 91,2% dos sobrados com escada
  (791 de 867); 3.708 mesas de casa, todas num cômodo; A1 em 1.027 de 1.027 andares de cima.
- Cômodos na cidade: 3.884 quartos, 3.093 banheiros, 2.734 cozinhas, 1.967 salas, 995 corredores, 543 áreas de serviço, 282 salas/cozinhas
  conjugadas, 43 salões, 7 estoques, 16 portarias (com forro).
- No jogo: planta igual à de fora; vão da escada aberto sem colisor; o jogador **subiu** a escada andando (3,13 m; laje em 3,10) e **desceu**
  (0,03 m); encosta na divisória e para a 0,41 m do meio; atravessa a porta interna; 2 golpes derrubam um trecho (hp 45), colisor sai,
  continua quebrado depois de ir a 260 m e voltar; explosão quebrou 11 trechos no raio; colisores ≤ 150 (95 no ponto medido).
- Nenhum programa novo ao desenhar divisórias/escadas (Leve 17 → 17).
- Tempo da planta no navegador (sem GPU): p50 0,4 ms · p95 3,6 ms (Leve); no jogo a maior fatia em segundo plano foi 11 ms e a geração
  na hora (regra dura, só por teleporte no teste) 22 ms no pior caso. 🟡 Há picos raros de 100–400 ms por planta no Node e no navegador que
  mudam de prédio a cada rodada (coleta de lixo / máquina carregada, não o algoritmo; p99 da fatia ≈ 4 ms numa rodada aquecida).

**a4 (chamadas / triângulos, praça · bairro · borda)** — antes → depois:
| | Leve | Médio | Alto |
|---|---|---|---|
| chamadas | 89/80/63 → **91/83/64** | 165/179/122 → 164/182/123 | 234/246/149 → 237/249/150 |
| triângulos | 273/193/182 mil → 276/197/183 mil | 598/509/454 mil → 585/517/456 mil | 821/735/541 mil → 834/745/543 mil |
Dentro do teto do PLANO (Leve ≤ +8 chamadas, ≤ +40 mil triângulos).

**FLU2 Redmi Leve** (120 s correndo na rua): lógica p50/p95/p99 1,2 / 2,6 / 5,0 ms (antes 1,2 / 2,6 / 4,8; teto 3,1 / 5,3) ✅; chamadas
mediana 13, triângulos 67 mil (igual); memória JS 143 → 104 MB (antes 132 → 104).
**FLU2 iPhone Médio**: lógica 1,8 / 5,2 / 23,6 ms (antes 1,6 / 3,7 / 8,4) ⚠️ — rodada com a máquina bem mais lenta (863 quadros em 120 s
contra 1.147 na base); os picos apontam mesas/física/céu, não as plantas. Repetido com o tick dos interiores medido à parte (`flu2_int.js`): ver abaixo.

**Regressões** (`test/etapa5/out/plantas/resumo.log`): g2 ✅ (mesas idênticas à v11: 3.989 de 3.989), i1 ✅ (30 OK), e1 ✅ (0 falhas),
a2 ✅, a4 Q0/Q1/Q2 ✅, b2 normal e lento ✅, b4 ✅, FLU2 ✅ (terminaram com código 0). g1 e h1 não terminaram nas 2 primeiras rodadas: tempo de 30 s
fixo no teste estourou na captura (g1) e na recarga da página (h1). **A versão anterior às plantas falha igual, no mesmo passo**
(`ab_antes_g1_q1.log`, `ab_antes_h1_q1.log`) → máquina sem GPU e dividida, não as plantas. Rodados com folga de espera
(`test/etapa5/com_folga.js`: só troca o tempo limite do Playwright para 180 s; as verificações são as mesmas) — `resumo3.log`:
- **h1 ✅ 19 OK, 0 falha** (`h1_q1_folga.log`).
- **g1**: 1ª rodada com folga, 2 falhas (`g1_q1_folga.log`): (a) carregamento 544 ms (outras rodadas: 82–93 ms; máquina); (b) **achado real**:
  o ponto escolhido pelo g1 a 1,3 m da mesa (casa #292) caiu **dentro de uma divisória nova** (parede do banheiro) e o jogador não andou.
  A mesa continua acessível (1,26 m livres entre a mesa e a divisória, do lado do quarto). Correções: o g1 pula pontos a < 0,45 m de
  divisória (ajuste do teste à planta nova, mesma verificação) e o jogo ganhou o `_desencaixar` (PL2). 2ª rodada (com o ajuste do teste, antes do `_desencaixar`): **g1 ✅ 18 OK,
  0 falha** (`g1_q1_folga2.log`, encostou a 0,71 m como antes).

## 6. Limitações e achados
- 🟡 3% das casas retangulares ficam sem divisória no térreo (nenhum modelo coube entre mesas, caixas, janelas e portas); ~9% dos sobrados ficam sem escada (andar de cima inacessível, como antes).
- Achado (antes desta etapa, **não corrigido**): em algumas casas a parede interna nasce dentro do vão da porta da rua (ex.: #259, #479) — a
  porta fica bloqueada. O verificador trata essas casas como "sem entrada definida".
- 📋 Não feito aqui: móveis (kit da E2), piso/reboco 3D (E3), quintais (E4), baú construído usando a grade com as divisórias (build.js
  ainda usa a grade antiga para a regra de circulação; a regra "encostando em algo" já pega os colisores novos), folha de porta interna.
- ⚠️ Sem GPU: custo de desenho no Redmi/iPhone físicos não medido.
- 🟡 Tick dos interiores no FLU2 (`flu2_int.js`, `out/plantas/flu2int_*.log`): Redmi Leve p99 0,1 ms, máx 12,1 ms (1 geração na hora,
  9 ms); iPhone Médio p99 0,1 ms, máx 1 ms. O FLU2 corre na rua: não mede dentro de casa.
- As regressões a2/a4/b2/b4/e1/i1/FLU2 foram rodadas **antes** do `_desencaixar` (mudança pequena, só na criação de colisores, e só age
  com o jogador dentro de uma caixa nova); depois dele rodei PL1 Leve e PL2 (o g1 com folga também rodou antes dele).
