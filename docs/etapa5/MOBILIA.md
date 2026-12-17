# Etapa 5 — Mobília dos cômodos (integração do kit nas plantas)

> Branch `etapa5-interiores`, cópia `/home/user/palhoca-z-interiores`. Restauração antes desta parte: tag `restauracao-pre-mobilia`
> + `/home/user/palhoca-z-backups/restauracao-pre-mobilia.tgz`. Legenda: ✅ testado · 🟡 testado em parte · 📋 não feito.

## 1. Arquivos
| Arquivo | O que faz |
|---|---|
| `game/js/interiores/mobilia.js` | **onde vai cada peça** do kit em cada cômodo (só dados, roda no Node). Determinístico pelo id do prédio (`hashId(id, 7)`: não usa o sorteio da cidade nem o da planta) |
| `game/js/interiores/mobilia_jogo.js` | gerente no jogo (`world.interiores.mob`): gera em passos, desenha numa malha só, colisores, quebra |
| `game/js/interiores/index.js` | liga o gerente (tick, golpe `movel`, explosão, divisória quebrada derruba o que estava pendurado) |
| `game/js/world.js`, `player.js` | golpe/tiro roteiam o tipo `movel` (1 linha cada) |
| `game/js/interact.js` | raios do USAR ignoram **sensores** (cadeira não tampa a mesa do loot) — antes desta etapa não existia nenhum sensor no jogo |
| `game/js/audio.js` | distância não finita não derruba o som (achado intermitente no MB1, causa não confirmada) |
| `test/etapa5/mb1_validador.js` | verificador **independente** (mundo real: peças das paredes, divisórias, caixas do kit) |
| `test/etapa5/node/mb1_node.mjs` | MB1 sem navegador (todos os prédios, determinismo, tempo) |
| `test/etapa5/mb1_mobilia.js` | MB1 no navegador (todos os prédios + jogo + fotos) |
| `test/etapa5/rodar_mobilia.sh` | MB1 Leve/Médio + regressões, uma por vez |

## 2. O que cada cômodo recebe (receitas em `mobilia.js`)
- **Sala**: sofá (ou em L), rack com TV (de tubo ou plana) de frente para o sofá, mesa de centro e tapete na frente do sofá, poltrona,
  estante, luminária de pé, vaso, 1–3 quadros, cortina em ~55% das janelas, ventilador de teto.
- **Cozinha**: pia com gabinete (de preferência embaixo da janela), fogão ao lado, armário aéreo em cima, botijão, geladeira no canto,
  armário de chão, filtro de barro, panela no fogão, relógio, calendário; sem mesa do loot: mesinha + 2 cadeiras.
- **Sala/cozinha conjugada**: as duas receitas, mais enxutas.
- **Quarto**: cama (casal em quarto ≥ 9 m²) com a cabeceira na parede, criado-mudo (1 ou 2) com abajur, crucifixo ou quadro sobre a cama,
  tapete ao lado, guarda-roupa, cômoda, berço (raro), cadeira com roupa, cortina, ventilador. Andar de cima **inacessível** (sobrado sem
  escada) é mobiliado como quarto (visto pela janela).
- **Banheiro**: box no canto (chuveiro + cortina; a área fica livre), vaso, pia de coluna com espelho, cesto, tapete.
- **Corredor**: quadros; sapateira na ponta; aparador se a largura deixar (raro).
- **Área de serviço**: tanque (embaixo da janela), máquina de lavar ao lado, varal de teto, balde, vassoura, botijão.
- **Comércio** (salão): balcão perto da entrada com caixa registradora; 1 de 3 tipos pela semente — mercado (prateleiras de aço, gôndolas
  em fileiras, geladeiras de bebida, freezer), bar (geladeiras, freezer, mesas de plástico com cadeiras) ou loja (prateleiras, caixas);
  cartazes. **Estoque/depósito**: prateleiras, caixas, tambores, palete.
- **Galpão**: porta-paletes em fileiras duplas com corredores de 2,2 m; paletes, tambores e caixas nas paredes.
- **Igreja**: altar na parede mais longe da porta, vasos, bancos em fileiras com corredor central, quadros (santos). **Escola**: quadro-negro
  e carteiras em fileiras. **Atendimento**: balcão, prateleiras, cadeiras de espera, cartazes. **Arquibancada**: entulho. **Portaria** do
  prédio alto: balcão do porteiro, caixas de correio, porta de elevador, sofá, vasos, tapete, quadros.
- **Mesas do loot** (não mudam de lugar): cadeiras nos lados curtos e, às vezes, num lado longo (nunca nos dois); no quarto, 1 cadeira.
- **Bagunça com moderação** (estado da casa pela semente: 39% conservada, 41% velha, 20% saqueada): papéis no chão, cadeira tombada,
  quadro torto e variantes do kit com portas/gavetas abertas nas casas saqueadas; alguns papéis nas velhas.

## 3. Regras (o que o gerador garante)
- Nada encosta em **porta** (vão + 1 m dos dois lados), vão da parede interna, passagem da porta da rua/vitrine/porta de aço (1,2 m),
  **escada** (lances, entrada, saída) nem no **vão da escada** do andar de cima.
- **Janela**: nada mais alto que o peitoril na frente dela; quadro/armário/relógio não ficam sobre janela nem porta; cortina só na janela.
- Peça encostada na **face real** da parede (a casa quase nunca é um retângulo perfeito: a face é calculada da caixa girada de cada painel).
- **Mesas do loot**: móvel sólido a ≥ 0,3 m; continua com um lado longo livre.
- **Circulação** (régua do g2, na grade do mundo de 0,1 m, raio do jogador 0,33 m): cada móvel sólido só entra se não deixar área perdida
  (> 0,05 m²), não isolar cômodo, não tampar a entrada da escada nem o lado livre das mesas. Vão "de raspão" (0,58–0,95 m) entre um sólido e
  a parede/outro sólido é recusado (na grade girada ele vira canto morto).
- Altura: chão no piso (0,10 m / laje + 0,10), em cima de móvel no tampo do móvel, pendurado na altura do kit, teto no forro/laje.

## 4. No jogo (`mobilia_jogo.js`)
| | Leve | Médio | Alto |
|---|---|---|---|
| Mobília (dados) | prédio a ≤ 40 m, **1 peça por passo** dentro da fatia dos interiores (plantas + mobília ≤ 1 ms/quadro no Leve, 1,5 no Médio/Alto; o desenho do que já está perto ganha no mínimo 0,25 ms) | igual | igual |
| Peças P (completas) | casa a ≤ 7 m, 1 casa | ≤ 10 m, 2 | ≤ 14 m, 3 |
| Peças M (sem miudezas) | até 20 m, 5 casas | 28 m, 8 | 34 m, 12 |
| Prédio grande (> 400 m²) | zonas de 12 m: P ≤ 9 m, M ≤ 18 m, até 6 zonas | 12/24 m, 9 | 16/30 m, 12 |
| Malha | **1 malha, 1 chamada**, 140 mil vértices pré-alocados (≈ 6 MB) | 260 mil | 380 mil |
| Colisores | prédio a ≤ 10 m (fora a > 16 m), teto 130, ≤ 30 por quadro | igual | igual |
- Material único (`materialInterior` do kit: Lambert no Leve, Standard no Médio/Alto) com o atlas de interior num canvas do tamanho final;
  a malha nasce visível com um triângulo nulo, então o programa compila **na abertura** (testado: nenhum programa novo depois).
  Sem sombra própria (só recebe). Os modelos Meshy (quintal) **não** são carregados: nenhuma peça de quintal entra aqui.
- A malha é recomposta (cópia de buffers prontos) quando muda a lista de casas/níveis ou algo quebra; os buffers de cada casa são montados
  em passos e guardados (alguns além dos desenhados, para voltar rápido).
- **Colisão** (PLANO §5): móvel grande = caixa sólida estática (corpo fixo único); cadeira, mesa de centro, vaso, criado-mudo, luminária,
  botijão, sapateira, carteira, mesa de bar, palete, caixa de papelão = **sensor** (o jogador e o zumbi passam; o tiro/golpe acerta);
  quadro, tapete, cortina, objetos em cima de móvel, papel = sem colisor. Colisor sólido nascendo em cima do jogador → `_desencaixar`.
- **Quebra**: hp do kit (madeira 30, metal/louça 60–80, sensores 10–20); vira destroço com a cor média da peça, som (louça = vidro),
  pó; o que está em cima cai junto; quadro/armário pendurado cai quando a divisória (trecho) ou o painel externo cai; móvel do andar de
  cima cai quando a laje cai; explosão quebra no raio. A quebra fica em memória ao sair e voltar (não vai para o save, como a destruição).
- Zumbis: **não mudou nada** neles (ignoram os móveis, como diz o PLANO; os sensores não os seguram).

## 5. Testes e resultados (porta 8801, um por vez; máquina dividida com outras equipes — load 10–13 em 4 núcleos)
- ✅ **MB1 Node** (`node --import ./registrar.mjs mb1_node.mjs 0`, `out/mb/mb1_node_q0.log`): 2.328 prédios, **0 falhas** no verificador
  independente; determinístico (2ª rodada em ordem inversa igual); nenhum tipo de cômodo com > 5% vazios.
- ✅ **MB1 navegador, Leve** (`out/mb/mb1_q0.log`, versão final): **18 OK, 0 falha** — ver a lista no log: verificador nos 2.328 prédios (99.323 peças),
  mobília igual à do Node (mesmo código), casa gerada no jogo idêntica à de fora, 1 malha com 6 casas (1 P + 5 M), atlas 4/4, colisores
  (sólido para a 0,8 m do meio do sofá; jogador atravessa a cadeira), golpe acerta a cadeira e o USAR passa por ela, sofá quebra no 2º golpe
  e continua quebrado ao ir a 260 m e voltar, explosão quebrou 19 peças, **nenhum programa novo** (18 → 18) em 17 fotos, posição do jogador sempre finita. Fotos: `out/mb/mb1_q0_*.jpg` (sala, quarto,
  cozinha e banheiro de 3 casas; 4 casas vistas de fora pela janela de vidro; comércio, igreja, galpão).
- ✅ **MB1 navegador, Médio** (versão final com a defesa de NaN, `out/mb_v2/mb1_q1.log`): **18 OK, 0 falha**. A rodada anterior (sem a defesa) **quebrou o jogo** com posição NaN — ver §8 e §9.
- O verificador independente achou, durante o desenvolvimento, ~1.300 prédios com problema na 1ª versão (paredes fora de esquadro,
  janela, vão de raspão, caixa do loot girada, porta da rua tampada pela parede interna, sort com comparador aleatório que muda entre
  o Node e o Chrome) — tudo corrigido no gerador, sem afrouxar o verificador (a única mudança nele: a faixa da janela é simétrica).

**Contagem por cômodo (média de peças, sem papel)**: sala 8,7 · cozinha 8,2 · sala/cozinha 15,5 · quarto 6,0 · banheiro 4,6 · serviço 4,5 ·
corredor 1,8 · salão 15,9 · estoque 14,1 · galpão 158,6 · igreja 42,5 · escola 48 · portaria 11,2 · andar inacessível 8,1.
Na cidade: 99.323 peças (33.466 sólidas, 19.134 sensores, 46.723 sem colisor) — 3.315 camas, 3.059 vasos sanitários, 2.965 fogões,
2.876 geladeiras, 1.505 sofás, 7.764 quadros, 4.424 cortinas, 2.113 tapetes, ~10 mil papéis.

## 6. Números (Leve, MB1 no navegador sem GPU)
- 1 casa P + 5 casas M = **12,2 mil triângulos** numa chamada; no ponto mais cheio do teste, 23,4 mil (4 unidades com prédio grande).
- Colisores da mobília: 51 com o jogador dentro de casa (teto 130) + 30 das divisórias.
- Recomposição da malha: pior 2,3 ms; passos: 6.412, dos quais 52 (0,8%) > 4 ms; maior 64 ms (prédio grande/1ª vez de cada peça;
  varia entre rodadas na mesma casa: coleta de lixo/máquina). Geração na hora (só com teleporte para dentro de casa): pior 76 ms.
- Memória JS no fim do MB1: 152 MB (base do censo: 202 MB com todas as mesas geradas — medidas não comparáveis; ver FLU2 na §7).
- Node (máquina dividida): passo p50 0,5 ms, p95 4,5 ms; casa já "aquecida" ≤ 1,5 ms por passo.

## 7. Regressões e medidas (porta 8801, uma por vez; logs em `test/etapa5/out/mb/` e `out/mb_final/`)
Versão final = commit `e5816be` (fatia dos interiores no Leve ≤ 1 ms). Máquina dividida com outras equipes (load 11–15 em 4 núcleos):
os tempos variam muito entre rodadas iguais.

| Teste | Resultado | Versão |
|---|---|---|
| MB1 Leve (navegador) | ✅ 18 OK, 0 falha (`out/mb/mb1_q0.log`) | final |
| MB1 Médio (navegador) | rodada de `e5816be`: **quebrou** (NaN, `out/mb/mb1_q1_queda_nan_22h43.log`); com a defesa: ✅ 18 OK, 0 falha (`out/mb_v2/mb1_q1.log`) | v2 (§9) |
| g2 (mesas, circulação) | ✅ mesas idênticas à v11 (3.989 de 3.989), 0 falha (`out/mb_final/g2_q1.log`) | final |
| h1 (loot) | ✅ 19 OK, 0 falha (`out/mb/h1_q1.log`, via `com_folga.js`) | antes de `e5816be` (só muda o tempo da fatia) |
| b4 (setores, celular) | ✅ terminou; teleporte pronto em 67 ms (30 FPS) / 17 ms (60 FPS); correndo: 2 e 0 quadros segurando o jogador (`out/mb_final/b4_q0.log`) | final |
| a4 (3 pontos × 3 qualidades) | ✅ terminou (`out/mb/a4_q*.log`) — mas o a4 espera só 3,5 s e a mobília ainda não está pronta: por isso o `a4_mob.js` | antes |
| a4_mob (a4 esperando a mobília) | ✅ terminou nas 3 qualidades (`out/mb/a4mob_q*.log`) | final |
| FLU2 Redmi Leve / iPhone Médio | ✅ terminaram (`out/mb_final/flu2_*.log`) | final |

**a4_mob — custo da mobília (mesma cena com e sem a malha dos móveis)**: sempre **+1 chamada**.
| Ponto | Leve | Médio | Alto |
|---|---|---|---|
| praça | +8,1 mil tri (4 casas) | +17,0 mil (7) | +29,1 mil (10) |
| bairro denso | +16,1 mil (5) | +30,5 mil (10) | +44,0 mil (14) |
| borda | +3,5 mil (3) | +3,5 mil (3) | +4,4 mil (3) |
Leve no pior ponto: 80 chamadas / 213 mil triângulos (base antes da Etapa 5: 80 / 193 mil) — dentro do teto do PLANO (+8 chamadas,
+40 mil triângulos, plantas incluídas). Colisores da mobília: até 96 no bairro denso (teto 130).

**FLU2 (120 s correndo na rua)** — lógica p50 / p95 / p99:
| | Base (antes da Etapa 5) | Plantas | Mobília (final) |
|---|---|---|---|
| Redmi Leve | 1,2 / 2,6 / 4,8 ms | 1,2 / 2,6 / 5,0 | 1,7 / 3,9 / 25,8 (outras 4 rodadas: p99 8,9–28) |
| iPhone Médio | 1,6 / 3,7 / 8,4 ms | 1,8 / 5,2 / 23,6 | 1,9 / 6,1 / 27,4 |
- A parte "mesas" do FLU2 (inclui o tick dos interiores) passou de p50 0 para **0,6 ms** por quadro: a mobília dos prédios a ≤ 40 m é
  gerada continuamente em fatias enquanto se corre (teto do PLANO no Leve: 1 ms). p99 1,2–1,8 ms.
- A física subiu de p99 1,2 para 2,2–4,6 ms (média 0,45 → 0,6–0,86): os colisores dos móveis das casas da rua (≤ 10 m). Testei
  criar menos por quadro (10 em vez de 30, raio 8 m): em 2 A/B seguidos não houve diferença clara (`out/ab2_*`) e voltei ao valor
  testado. **Não está provado** que o p99 alto da lógica é da mobília: os picos grandes vêm de física, setores e HUD, e mudam muito
  com a carga da máquina. Precisa de medida num aparelho real.
- Chamadas e triângulos do FLU2 não mudam (17 / 67 mil): a câmera do FLU2 corre na rua e o vidro esconde o interior de longe.
- Memória JS no FLU2: Redmi 144 → 108 MB (base 132 → 104); iPhone 137 → 122 MB (base 147 → 124). No MB1 Leve: 177 MB no fim.

**Mudanças no MB1 nesta rodada** (o teste ficou mais exigente, não mais frouxo):
- as fotos são tiradas **antes** da quebra/explosão (antes saíam destroços nas fotos); as de fora usam só casas com janela de **vidro**
  (a veneziana é opaca) — 4 casas;
- o teste do sofá exige que o jogador **ande** e pare (0,5 < distância < 1,1 m); antes aceitava ficar parado a 1,3 m;
- vigia de posição não finita do jogador (ver §8).

## 8. Limitações (honestas)
- 🟡 **Posição/câmera NaN (intermitente, causa não confirmada)**: 3 vezes em ~10 rodadas do MB1 (2 no Leve em sessões anteriores, 1 no
  **Médio** em 2026-12-02 22h43, logo depois do teste do USAR, na fase da quebra do sofá) o jogo quebrou com "reading 'cz'" em
  `world._tablesNear` (câmera com posição NaN). A vigia do teste não pegava: a quebra acontece **dentro** do mesmo quadro. A sonda
  `test/etapa5/mb2_nan.js` repetiu 24 vezes a sequência colisão → USAR → quebra → explosão em 6 casas, com o passo do jogador instrumentado,
  e **não reproduziu** (0 eventos). **Defesa no jogo** (`player.js`, v2): movimento do controlador não finito → o jogador fica parado
  naquele passo; corpo não finito → volta ao último ponto válido; alfa da câmera não finito → 1. A defesa conta quantas vezes agiu
  (`player.nanFix`) e guarda o 1º caso (`player.nanInfo`); o MB1 mostra o número (0 em todas as rodadas v2). Se a origem não for o passo
  do jogador (ex.: tremor da câmera), a defesa não cobre — não está provado.
- 🟡 **Teste do sofá intermitente no Leve**: 2 de 4 rodadas v2 do MB1 Leve (22h47 e 23h42) o jogador **não saiu do lugar** (1,3 m) ao andar
  contra o sofá, com a área pronta, sem `hold`, no chão; nas outras 2 (e na sonda `mb3_sofa.js`, 4 passeios na mesma casa antes e depois
  de visitar outras casas) andou e parou a 0,8 m como devia. A cadeira, logo depois, funcionou nas 4. Causa não achada; o MB1 agora
  grava, se falhar, com o que o controlador colidiu, a velocidade e o estado da entrada (`colsV`, `mvV`, `inp0`).
- Vidro das janelas visto de fora a 2 m: o interior aparece, mas com o reflexo/sujeira da foto da janela (material da Etapa 4c).
- 🟡 Passo da geração: a 1ª vez de cada tipo/variante de peça e os prédios grandes (igreja, mercado, galpão) dão passos de 10–60 ms
  aqui; não provei ≤ 1 ms por fatia no Redmi real. Casas já aquecidas: ≤ 1,5 ms.
- Janelas com **veneziana** (1 dos 4 estilos de janela da cidade) são opacas: por elas não se vê a mobília (só pelas de vidro).
- Peças pequenas (panela, abajur, filtro, papel…) só no nível P; de longe a casa mostra móveis grandes.
- Paredes do comércio/galpão por zonas: as zonas longe (> 18 m no Leve) não são desenhadas.
- Prédio não retangular: só peças soltas e encostadas nos lados que coincidem com o retângulo da casa.
- Quintais (E4), piso/reboco 3D (E3) e folha de porta interna: não feitos aqui. Custo de GPU no Redmi/iPhone físicos: não medido.
- O verificador usa as caixas do kit (a caixa da peça inteira); uma peça com saliência fina (alça, puxador) pode encostar 1 cm na parede.

## 9. Rodada final v2 (2026-12-02/03, depois da defesa de NaN; porta 8801, uma por vez; load da máquina 12–16 em 4 núcleos)
Logs em `test/etapa5/out/mb_v2/` (resumo: `resumo.log`). Mudança no jogo desde a §7: só a defesa de NaN em `player.js`.

| Teste | Resultado |
|---|---|
| MB1 Médio | ✅ 18 OK, 0 falha (passo mais longo 201 ms, recomposição pior 32,9 ms, memória JS 166 MB, defesa de NaN 0×) |
| MB1 Leve | 4 rodadas: 17/1, 17/1 (sofá — §8), ✅ 18/0 (`mb1_q0_rodada3.log`), ✅ 18/0 (`mb1_q0.log`; passo mais longo 490 ms em #277, com a máquina carregada) |
| PL2 (desencaixe, toca no passo do jogador) | ✅ 5 OK, 0 falha |
| g2 | ✅ mesas idênticas à v11 (3.989 de 3.989) |
| h1 (via `com_folga.js`) | ✅ 19 OK, 0 falha |
| b4 | ✅ terminou: teleporte pronto em 267 ms (30 FPS; antes 67 ms com a máquina menos carregada), 4 quadros segurando o jogador correndo |
| a4_mob Leve/Médio/Alto | ✅ terminaram; números iguais aos da §7 (sempre +1 chamada; Leve: +8,1 / +16,1 / +3,5 mil tri; 96 colisores no bairro denso) |
| FLU2 Redmi Leve | ✅ terminou: lógica p50/p95/p99 2,0 / 4,5 / 36,1 ms; parte "mesas" (inclui interiores) 0,6 / 0,8 / 1,7; 13 chamadas, 67 mil tri; memória 129 → 110 MB |
| FLU2 iPhone Médio | ✅ terminou: lógica 2,2 / 8,3 / 63,2 ms; "mesas" 0,7 / 1,2 / 9,3; 17 chamadas, 67 mil tri; memória 157 → 135 MB |
- Os p99 do FLU2 pioraram em relação à §7 com a máquina mais carregada (load 12–16); a parte "mesas"/interiores ficou igual (p50 0,6 ms).
  **Não dá para separar** carga da máquina × código sem um aparelho real.
- Sondas novas: `test/etapa5/mb2_nan.js` (NaN no passo do jogador: 0 em 24 sequências, Médio, antes da defesa) e `test/etapa5/mb3_sofa.js`
  (sofá: 4 de 4 passeios certos, Leve).
