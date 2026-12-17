# Etapa 5 — Interiores, mobília, detalhe 3D e quintais — PLANO (contrato entre as equipes)

> Branch `etapa5-interiores`, cópia `/home/user/palhoca-z-interiores`, porta de testes `PZ_PORT=8801`.
> Base: tag `etapa4c-janelas-v1` (prévia com janelas de vidro). Restauração: tag `restauracao-pre-interiores` +
> `/home/user/palhoca-z-backups/restauracao-pre-interiores.tgz`.
> Este documento é **diagnóstico + plano**. Nada do jogo foi alterado nesta fase (só testes de medição novos em `test/etapa5/`).
> Legenda: ✅ medido/testado · 🟡 estimado (conta, não medido) · 📋 planejado.

**Pedido do jogador:** "Quero que você faça a mobília de todas as casas, lembrando que quero detalhes em 3D como quinas, buracos,
para parecer realista. As paredes também devem ter 3D nos buracos, nas rachaduras; no piso, as lacunas deles, as fugas (juntas).
Pode mobiliar tudo, mas deve conter os espaços dos quartos, janelas, corredores (escadas se necessário), cozinha, sala, tudo
mobiliado, quadros, tapetes. Os quintais também devem ser mobiliados e feitos."

---

## 0. Resumo em 10 linhas
1. A cidade tem **2.328 prédios**; **2.254 são casas** (97%), quase todas retangulares (2.237), com ~100 m² (p10 73, p90 133),
   1 andar (1.412), 2 andares (670) ou 3 (172). Todas as casas já têm **uma parede interna** com vão e 1 porta externa (média 1,03).
2. Interior e quintal serão uma **camada nova** (`game/js/interiores/`), gerada **só perto do jogador**, de forma determinística pelo
   id do prédio (semente própria), e **liberada longe**. A estrutura das casas (peças, colisão, quebra, LOD, setores) não muda, com
   2 exceções pequenas e justificadas (§1.6): vão de passagem na parede interna dos andares de cima e vão de escada na laje.
3. **Mesas e loot não mudam de lugar** (g2 continua comparando com a v11): a planta é desenhada **em volta das mesas** (âncoras).
4. Planta por tipo: casa (sala, cozinha, quartos, banheiro, corredor, área de serviço), sobrado (escada em L), comércio (salão/estoque/
   banheiro), galpão (zonas), público (por tipo), prédio alto (só térreo detalhado + forro; andares de cima continuam ocos e opacos).
5. Desenho: **1 malha fundida por casa** (interior) com 2 níveis (perto = completo; médio = só móveis grandes e piso liso),
   divisórias como instâncias (2 malhas no total), quintais fundidos **por setor de 48 m**. Tudo num **atlas de interior** novo e
   **1 material** a mais (programa compilado na abertura).
6. Orçamento extra no pior ponto: Leve **+8 chamadas / +40 mil triângulos / +25 MB**, Médio +14 / +90 mil / +40 MB,
   Alto +22 / +150 mil / +60 MB; CPU da geração ≤ 1 ms por quadro no Redmi (fatias de tempo), p95 da lógica sobe no máximo +0,5 ms.
7. Colisão: divisórias e móveis grandes = caixas estáticas no corpo fixo único, criadas só para casas a ≤ 12 m (≤ 150 colisores a
   mais); quadros, tapetes, cortinas e objetos pequenos não colidem. Tudo que colide quebra (regras simples, sem grafo de apoio).
8. Detalhe 3D real perto: piso em peças com junta rebaixada e chanfro, revestimento interno das paredes com **rachaduras e buracos
   recortados de verdade** (profundidade 1–2 cm, tijolo no fundo), quinas chanfradas/lascadas; normal map só no Médio/Alto; sem parallax.
9. Quintal: piso (grama/terra/cimento), muro de divisa com portão, objetos (varal, churrasqueira, tanque, caixa d'água, cadeiras,
   bicicleta, entulho, plantas, casinha de cachorro, botijão…). Quase tudo **procedural**; Meshy só em 3–5 peças difíceis.
10. Testes novos INT1–INT9 em `test/etapa5/` + regressões (lista §8). Medidas de base deste documento: §2.

---

## 1. Diagnóstico: como os prédios são feitos hoje

### 1.1 Geração (`houses.js` → `genBuilding`, chamado em `world.js` `_buildings()`)
- Entrada: `map.json` (contorno `p`, andares `f`, altura por andar `h` = **3,0 m** em 2.322 prédios e 3,2 m em 18, tipo OSM `k`).
- Usa **um único sorteio global** `rng(1234)` na ordem dos prédios (`rnd`). ⚠️ **Regra de ouro: nenhuma equipe pode chamar
  `rnd` a mais ou a menos em `genBuilding`/`_buildings`** — isso muda a cidade inteira (telhados, janelas, portas, mesas, caixas).
  Tudo que for novo usa semente própria pelo id do prédio (como `houseStyle`, mesas e loot).
- Classificação: `isShop` (retail/commercial/supermarket, ou `yes` ≤ 2 andares > 150 m² com 50%), `isApt` (apartments/hotel ou
  ≥ 4 andares), telhado de 2 águas (72% dos retangulares < 260 m² ≤ 2 andares não-loja).
- Paredes externas: cada aresta vira painéis de ~2,6 m (`ns = round(L/2,6)`) × andares (+1 fileira de platibanda nas casas de laje).
  Tipos de painel: `plain`, `plainB` (barra), `win`, `winB`, `door`, `shop`, `roll`; espessura 0,22 m.
  Porta externa: na aresta da frente (a mais perto da rua), segmento do meio; prédios grandes (perímetro > 90 m) têm mais portas.
- Telhado: placas inclinadas (`tile`) + oitões (`gable`), ou laje (`flat`) em grade de 3,2–6 m.
- **Lajes entre andares (`slab`)** só para 2–3 andares, em grade de ~3,0 m (4,5 m se > 700 m²), espessura 0,2 m, em y = f × h.
  **Prédios de 4+ andares não têm lajes: são ocos** (janelas deles ficam opacas desde a Etapa 4c).
- Piso do térreo: `floorTiles` (só desenho, sem colisor; o chão de colisão é o plano y = 0), placa a y ≈ 0,07–0,10.
- **Parede interna** (casas e lojas pequenas, não `isApt`, não grandes, s > 6,5 m e t > 4 m): uma linha perpendicular ao eixo maior,
  perto do meio (± 0,75 m), espessura 0,14 m, painéis de ~2,4 m; no térreo um painel é vão livre (`gap`) e o vizinho é tipo `door`
  (vão com batente, **sem folha**). ⚠️ **Nos andares de cima a parede interna é toda fechada** (sem passagem).
- Muro da frente com portão (vão sem folha), só se a rua estiver a 1,3–9 m; laterais do muro até a casa.
- Cada peça = `chunk` `{id, b, kind 0 parede/1 telhado/2 laje, t, x,y,z, sx,sy,sz, q, hp, col, cv}`.

### 1.2 Desenho, LOD, vidro
- Peças agrupadas por tipo em `InstancedMesh` **por quarteirão de 96 m** (2 × 2 setores), 1 material `house` (atlas 1024 Leve /
  2048 Médio-Alto, `tintable`: cor + código da variante na cor da instância). 15 geometrias-modelo compartilhadas.
- LOD por quarteirão: perto (`lodDist` 20/40/70 m da borda do quarteirão) peças detalhadas; longe caixas (`wallFar`, `roofFar`).
  Piso do térreo só a < 20 m. Mesas desenhadas só a ≤ 24 m (1 malha, até 160).
- Vidro (Etapa 4c): `T.pane` em 1 malha transparente por quarteirão; perto é transparente (vê-se o interior), volta a ser foto opaca
  entre **9→24 m (Leve)** e **12→32 m (Médio/Alto)**. ⇒ **O interior precisa existir pelo menos até onde o vidro ainda é
  transparente** (senão vê-se casa vazia de 9 a 24 m).
- Sombras só Médio/Alto (lajes não projetam). Programas compilados na abertura (nada pode recompilar no jogo).

### 1.3 Física, setores, quebra
- Setores de 48 m (812), carga/descarga de colisores em fatias de tempo real (`streamTick`, 12%/5% do quadro), área crítica 24 m pronta
  antes de mover; todos os colisores estáticos num **corpo fixo único** (`staticBody`); `owner` mapeia colisor → `{type, ref}`.
  Fases da carga: peças, quadrados, portas, árvores, caixas, mesas.
- Colisor da peça = caixa inteira (porta: 3 caixas em volta do vão; oitão: 1 caixa). O chão é um cuboide único em y < 0.
- Jogador: cápsula (raio 0,33, meia-altura 0,5) com controlador de personagem Rapier: **degrau automático 0,55 m, rampa até 55°,
  gruda no chão 0,4 m** ⇒ uma escada pode ter colisor de **rampa** (caixa inclinada) com degraus só no desenho.
- Quebra: painel `FRACT` vira grade de quadrados (`_fracture`, `subPool`); outros tipos estilhaçam (`_shatter`, `debrisPlain`/`debrisWall`
  com limite e congelamento); grafo de apoio + regra de carga por andar (`checkSupport`); explosões (`explode`) percorrem as peças dos
  3 × 3 setores. Portas: abrem/fecham (`toggleDoor`), quebram (hp 45).
- Golpe/tiro: raio do jogador → `owner` → `hitStatic` (tipos `chunk`/`sub`/`door`), `tree`, `crate`, `car`, `debris`, `landmark`.
  Zumbis batem em `chunk`/`sub`/`door` e quebram `crate`. USAR (interact.js) usa raio e não atravessa paredes/portas.

### 1.4 Mesas, circulação, loot, baús
- Mesas (`furniture.js`): 1–3 por prédio (< 90 m²: 1; < 250: 2; maior: 3), 3.989 no total; posição com semente própria pelo id,
  validada em 2D contra paredes do térreo (peças com base < 1,2 m), áreas de porta (vão + 1,2 m dos dois lados), caixas, árvores;
  **circulação** em grade de 0,2 m com raio do jogador 0,33 m: nenhuma mesa cria área inacessível ≥ 0,1 m². Id estável `prédio×8+n`.
  Geradas aos poucos (`tablesTick`), sempre antes do setor ganhar colisão. Colisor = caixa da mesa inteira.
- Loot (`loot.js`): `lootFor(mesa)` determinístico pelo id + tamanho da mesa; itens só a ≤ 30 m.
- Baús construídos (`build.js`): recusam lugar que encoste em colisor ou que tranque a circulação (`circulationGrid` + mesas).
- ⇒ Se uma divisória nova mudar as **paredes do térreo vistas pelas mesas** (peças `kind 0` com `ch.b === b.id`), as mesas mudam.
  Por isso **divisórias e móveis novos NÃO entram em `b.cell.chunks`** (são de outra camada) e as mesas ficam idênticas à v11.

### 1.5 Censo (✅ medido no jogo, `test/etapa5/base_censo.js`, Leve; `test/etapa5/out/base/censo_q0.json`)
Tipo = regra do loot/gerador: alto (`isApt` ou ≥ 4 andares) › galpão (warehouse/industrial) › público › comércio (`isShop`) › casa.

| Tipo | Qtde | Área p10/p50/p90 (m²) | Andares | Lado maior / menor p50 (m) | Detalhes |
|---|---|---|---|---|---|
| Casa | **2.254** | 73 / 100 / 133 (máx. 20.760*) | 1: 1.412 · 2: 670 · 3: 172 | 11,2 / 8,9 (menor p10 7,4) | 2.237 retangulares, 1.483 telhado 2 águas, 2.236 com parede interna, **842 com laje entre andares**, 821 com muro (recuo p50 1,8 m), 10 janelas e 56 peças em média, 3.779 mesas, 1.529 caixas |
| Comércio | 38 | 213 / 666 / 2.502 | 1: 20 · 2: 18 | 35 / 19 | 15 com parede interna, 18 com laje, 3 portas/aço em média, 107 mesas |
| Galpão | 8 | 273 / 3.012 / 4.899 | 1: 7 · 2: 1 | 63 / 48 | 1 com parede interna, 287 peças em média, 24 mesas |
| Público | 12 | 112 / 451 / 1.353 | 1: 5 · 2: 7 | 37 / 16 | 5 igrejas, 1 capela, 1 escola, 1 público, 3 arquibancadas, 1 estádio |
| Alto | 16 | 288 / 428 / 773 | ≥ 8: 14 (2 "apartments" com 1 andar) | 28 / 22 | sem laje, sem parede interna, 277 janelas em média |

\* 13 "casas" têm > 400 m² (6 com > 800 m²): tratadas pelo gerador de salão/galpão por zonas (§3.5).
- Densidade: prédios por setor de 48 m p50 4 / p90 7 / máx. 13; por quarteirão de 96 m p50 13 / p90 23 / máx. 30.
- **Prédios com centro a até R m de um prédio** (≈ o que fica perto do jogador): R 15 m p50 2 / p90 4 / máx. 6 · R 25 m 5 / 7 / 11 ·
  R 40 m 10 / 14 / 20 · R 60 m 21 / 31 / 37.
- Quintal (🟡 estimativa em Python sobre `map.json`, 400 casas sorteadas): área livre (fora de prédios e fora de rua+calçada) no
  retângulo da casa + 6 m: p10 212 / p50 318 / p90 456 m² — dividida com os vizinhos, sobra tipicamente **100–200 m² de quintal**
  por casa. O muro da frente atual tem recuo de só ~1,8 m: o quintal "de verdade" é o lateral e o dos fundos.

### 1.6 O que precisa mudar fora da camada nova (mínimo, justificado)
| Mudança | Arquivo | Por quê | Efeito nas mesas/loot/cidade |
|---|---|---|---|
| A1. Parede interna dos andares ≥ 1: o painel `(gap+1)%ns` vira `door` (vão com batente) | `houses.js` (sem `rnd`) | sem isso metade do andar de cima fica trancada (hoje é toda fechada) | nenhum (mesas só olham o térreo); muda só 1 painel por andar de cima em ~840 casas |
| A2. Vão de escada: 1 placa de laje por andar removida **na geração do interior** (marca `alive=false` sem destroços, como peça já destruída) | `world.js` (função nova `openStairWell(ch)`) + `interiores` | a escada precisa de abertura; a escolha depende das mesas (que só existem depois), por isso não pode ser feita em `genBuilding` | nenhum nas mesas; o carregador de setores já ignora peça morta; grafo de apoio não é recalculado (laje não sustenta nada) |
| A3. Ganchos: `hitStatic` aceita tipos `movel`/`divisoria`/`muroq`; `explode` chama `interiores.explode`; `_hideStatic`/`_fracture`/`checkSupport` avisam `interiores.onChunkGone(ch)`; `updateVisibility` chama `interiores.update` | `world.js`, `player.js`, `zombies.js` (só a lista de tipos que o zumbi bate) | colisão/quebra dos objetos novos e esconder revestimento de parede que caiu | nenhum |
| A4. Prédios altos: **não criar lajes**; o térreo ganha só um **forro** da camada nova | — | criar 14 × 8 andares de lajes custaria milhares de peças/colisores; andares de cima continuam opacos | nenhum |

Nada muda em `map.json`, `ground.jpg`, dia/noite, zumbis (IA), LOD das casas, carregamento por setores (as fases não mudam).

---

## 2. Medidas de base (✅, porta 8801, um teste por vez, logs em `test/etapa5/out/base/`)
| Medida | Leve (Q0) | Médio (Q1) | Alto (Q2) |
|---|---|---|---|
| a4 chamadas praça / bairro / borda | **89 / 80 / 63** | 165 / 179 / 122 | 234 / 246 / 149 |
| a4 triângulos praça / bairro / borda | 273 mil / 193 mil / 182 mil | 598 mil / 509 mil / 454 mil | 821 mil / 735 mil / 541 mil |
| a4 malhas de casa perto (praça/bairro/borda) | 66 / 60 / 54 | 76 / 102 / 68 | 142 / 167 / 90 |
| Memória JS (censo, depois de gerar todas as mesas) | 202 MB · 49 geometrias · 12 texturas · 17 programas | (Etapa 4c a1: 74 geometrias / 25 texturas) | — |

**FLU2 Redmi Leve** (corrida de 120 s por rua de 280 m, jogo a 60 Hz, sem GPU): lógica p50/p95/p99 **1,2 / 2,6 / 4,8 ms**
(lógica > 4 ms em 1,9% dos quadros, > 8 ms 0,2%), CPU total p50 1,5 ms; chamadas mediana **17**; triângulos mediana **67 mil**;
"1.004 colisores" lidos pelo FLU2 (número suspeito, ver §2.1); memória JS 132 → 104 MB, coleta de lixo ~24 MB a cada ~1,2 s (103 quedas),
alocação média 390 KB/quadro (física 207 KB, mesas 128 KB); picos de física já existentes (127 ms no início, 33 ms uma vez).
**FLU2 iPhone Médio:** ver §2.1 (preenchido ao fim da rodada).
⚠️ Sem GPU: tempo de desenho e fps não valem; custo de GPU no Redmi/iPhone físicos **não medido**.

### 2.1 FLU2 iPhone Médio (✅ mesma rua, 120 s, percorreu 125 m)
Lógica p50/p95/p99 **1,6 / 3,7 / 8,4 ms** (> 4 ms em 4,8% dos quadros, > 8 ms 1%; na Etapa 4c foi 1,3/2,4/3,6 — variação do ambiente
sem GPU, a mesma versão do jogo); chamadas mediana 17; triângulos mediana 67 mil; memória JS 147 → 124 MB; picos de física 83 e 46 ms.
⚠️ O FLU2 leu **1.004 colisores do início ao fim** nas duas corridas, mesmo carregando setores — a contagem (`rw.colliders.len()`)
provavelmente não reflete os colisores vivos. O INT6 deve contar pelo `world.owner.size` (antes e depois).
JSON completos: `test/etapa5/out/base/flu2_*_60Hz.json` (o FLU2 grava em `test/etapa4/out/`; os arquivos de lá foram restaurados).

---

## 3. Gerador de planta (contrato)

### 3.1 Princípios
- Função pura `planta(b, mesas, opcoes) → Planta`, **determinística pelo id do prédio** (`seed = hash(INT_SEED, b.id)`, constante na §10.3),
  independente da qualidade gráfica, da ordem de geração e do histórico (mesmo prédio ⇒ mesma planta, sempre). A qualidade só muda o
  **desenho** (quantos detalhes), nunca a posição de paredes, portas, escadas e móveis que colidem.
- Trabalha no **referencial da casa** já calculado por `genBuilding` (`info`: eixo `u` = aresta mais longa, `v` perpendicular,
  `s0..s1`, `t0..t1`). 99% das casas são retângulos; contorno não retangular → planta "aberta" (sem divisórias novas, só móveis
  validados por `pip`).
- **Âncoras fixas** (não se movem): paredes externas, parede interna existente (`b.inner`), portas externas (vão + 1,2 m de passagem
  dos dois lados), **mesas** (caixa + 0,3 m), caixas de saque, árvores dentro/perto do contorno, painéis de janela (a divisória só
  encosta na parede externa fora do vão da janela: |x local| > 0,25·L + 0,10 m) e portas de aço/vitrines.
- Saída em **dados** (fácil de testar em Node, sem three):
  ```js
  Planta = { b, tipo, andares: [{ f, comodos: [{ id, tipo, poly:[[s,t]…], piso, parede, teto }],
             divisorias: [{ a:[s,t], b:[s,t], esp:0.10, portas:[{ pos, larg:0.8, folha:'aberta'|'nenhuma' }] }],
             escada: null | { tipo:'L', placaLaje: chunkId, pegada:[[s,t]…], rampas:[…] } }],
             mesasNoComodo: {mesaId: comodoId}, avisos: [] }
  ```
- Validação obrigatória de cada andar antes de aceitar: (1) todos os cômodos alcançáveis pela grade de circulação (0,2 m, raio
  0,33 m) a partir das portas externas (térreo) ou do topo da escada (andares de cima); (2) nenhuma área inacessível ≥ 0,1 m² (mesma
  régua do g2), já com divisórias **e** móveis que colidem; (3) cada mesa com pelo menos 1 lado longo livre (faixa de 0,6 m alcançável)
  para o USAR; (4) passagem das portas externas livre (1,2 m). Falhou → tenta deslocar a divisória (± 0,6 m, passo 0,1 m) → tenta
  outro modelo → cai para planta "aberta" (registrar em `avisos`; meta: ≤ 5% das casas abertas).
- Reaproveitar `circulationGridGen` de `furniture.js` (estender para receber obstáculos extras e sementes do topo da escada), sem mudar
  o comportamento usado pelas mesas e pelo baú (os testes g2/i1 provam).

### 3.2 Casa térrea (1 andar) — modelos por tamanho (lado menor `t`, área)
A parede interna existente divide a casa em **A** (lado da porta da frente) e **B** (fundos/outro lado). Se a porta da frente estiver
numa aresta paralela à divisória, A = metade cujo trecho da aresta da frente é maior.
| Classe | Qtde (🟡) | A (frente) | B (fundos) |
|---|---|---|---|
| < 70 m² | ~150 | sala + cozinha conjugadas (balcão/pia junto à parede de fundo) | 1 quarto + banheiro (1,5–1,8 × 2,2 m) |
| 70–120 m² | ~1.600 | sala; cozinha separada por divisória paralela à frente (se `t` ≥ 7 m), senão cozinha americana | corredor (0,9–1,1 m) junto à parede interna, 2 quartos (≥ 2,6 × 2,8 m) + banheiro |
| 120–160 m² | ~470 | sala + copa/cozinha + **área de serviço** (2–3 m², tanque e máquina) | corredor + 3 quartos ou 2 quartos + suíte |
| 160–400 m² | ~30 | sala de estar + jantar, cozinha, área de serviço, lavabo | corredor, 3 quartos, 2 banheiros, escritório |
| > 400 m² | 13 | gerador de salão por zonas (§3.5) | — |
- Cozinha sempre encostada numa parede externa com janela quando houver (pia embaixo da janela). Banheiro preferencialmente sem
  janela grande de frente (se só houver janela, usar basculante — a variante de janela é da casa toda, não mudar).
- Divisórias novas: 0,10 m de espessura, altura do pé-direito (2,9 m), cor/revestimento por cômodo; portas internas 0,8 × 2,1 m
  com batente; 50% com folha aberta encostada (decoração, sem colisor), 50% só o vão.

### 3.3 Sobrado (2–3 andares com laje: 842 casas + 18 comércios + 7 públicos)
- Térreo: sala, cozinha, lavabo, área de serviço, **escada**. Andar 1: corredor + quartos + banheiro. Andar 2 (172 casas): quartos ou
  **terraço/varanda** (se o telhado for de laje).
- **Escada em L** (cabe numa placa de laje de ~3 × 3 m): 1º lance 0,9 m de largura subindo 1,5 m em ~2,1 m, patamar 0,9 × 0,9 m,
  2º lance subindo 1,5 m; desenho com degraus de 17,6 cm × 26 cm (17 degraus em 3,0 m), corrimão; **colisor = 2 rampas** (caixas
  inclinadas ~35°) + patamar + guarda-corpo em volta do vão no andar de cima (caixa de 1,0 m), sem colisor por degrau.
- Escolha da placa: entre as placas inteiras (ds, dt ≥ 2,5 m, centro e cantos dentro do contorno), preferir canto (2 paredes externas)
  no lado B, fora da linha da parede interna, sem mesa/caixa (+ 0,3 m) embaixo, fora da passagem da porta externa, e que não tranque a
  circulação do térreo (o espaço embaixo da escada fica fechado — vira depósito). A mesma placa nos andares 1 e 2. Nenhuma placa serve →
  sem escada (aviso; meta ≥ 90% dos sobrados com escada). A placa escolhida vira vão (A2) só quando o interior é gerado pela 1ª vez.
- O vão de passagem da parede interna de cima (A1) já existe desde a abertura (painel `door`).

### 3.4 Comércio (38): salão (balcão, gôndolas/prateleiras, freezer horizontal, geladeira de bebidas, mesas e cadeiras de bar,
caixa registradora, cartazes), **estoque** nos fundos (prateleiras de aço, caixas, fardos), banheiro pequeno. Portas de aço (`roll`) e
vitrines ficam livres (1,2 m). Lojas > 400 m² usam zonas (§3.5).

### 3.5 Galpão (8), "casas" > 400 m² (13) e salões grandes: **zonas de 12 × 12 m** geradas só as que estão no raio (não o prédio
inteiro): porta-paletes em fileiras (instância), paletes, caixas, tambores, entulho, empilhadeira quebrada (Meshy, opcional), escritório
de divisória com mesa e arquivo no canto mais perto de uma porta; corredores de ≥ 1,5 m entre fileiras.

### 3.6 Público (12): igreja/capela (bancos em fileiras, altar, imagens, corredor central), escola (carteiras, quadro-negro, mesa do
professor), público (balcão de atendimento, cadeiras de espera, armários); arquibancada/estádio: nada dentro (só entulho e lixo).

### 3.7 Prédio alto (16): só o **térreo**: portaria/hall (balcão do porteiro, caixas de correio, sofá, vasos), porta de elevador
(metal, fechada), escada que sobe até um patamar com **porta trancada/entulho** (sem acesso aos andares), **forro** a 3,0 m (placa
única da camada nova, com colisor) escondendo o oco. Janelas dos andares de cima continuam opacas (regra da 4c).

---

## 4. Raio de geração e orçamento por qualidade

### 4.1 Três camadas por casa
| Camada | O que tem | Gerada (dados) | Desenho | Colisores |
|---|---|---|---|---|
| **Planta** (dados) | cômodos, divisórias, escada, posição de todos os móveis | casa a ≤ 40 m (todas as qualidades) | — | — |
| **Interior P (perto)** | tudo: piso em peças com juntas, revestimento com rachaduras/buracos, quinas, objetos pequenos, quadros, tapetes, cortinas | — | casa onde o jogador está + casas a ≤ R0 | casas a ≤ **12 m** (borda do contorno), igual em todas as qualidades |
| **Interior M (médio)** | móveis grandes simplificados (caixas chanfradas), divisórias, escada, piso liso com textura, sem objetos pequenos | — | casas a ≤ R1 | — |
| **Quintal** | piso do quintal, muros de divisa/portão, objetos | casa a ≤ 60 m | setor de 48 m com casa a ≤ RQ | casas a ≤ 12 m |

| | Leve | Médio | Alto |
|---|---|---|---|
| R0 (interior P) / máx. casas | 6 m / 1 | 10 m / 2 | 14 m / 3 |
| R1 (interior M) / máx. casas | **20 m / 5** | 28 m / 8 | 34 m / 12 |
| RQ (quintal) | 30 m | 45 m | 60 m |
| Atlas de interior | 1024² só cor | 1024² cor + normal | 2048² cor + 1024² normal |
- R1 ≥ distância em que o vidro ainda deixa ver (Leve 9→24 m, Médio/Alto 12→32 m): de 20–24 m no Leve o vidro já está ~70% opaco.
- Prioridade quando passar do máximo: mais perto primeiro, depois as que estão na tela. Sem casa nenhuma com interior "pela metade":
  a troca P↔M acontece quando a malha nova já está pronta (sem buraco visível); histerese de 2 m na distância.

### 4.2 Orçamento (pior ponto do a4: praça e bairro denso; e mediana do FLU2)
| Métrica | Leve | Médio | Alto |
|---|---|---|---|
| Chamadas extras (cena + sombra) | **≤ +8** (89 → ≤ 97) | ≤ +14 | ≤ +22 |
| Triângulos extras no a4 | ≤ +40 mil | ≤ +90 mil | ≤ +150 mil |
| Triângulos extras FLU2 (corrida na rua, mediana) | ≤ +15 mil (67 → ≤ 82 mil) | ≤ +30 mil | — |
| Memória extra (JS + geometria + atlas) | ≤ +25 MB | ≤ +40 MB | ≤ +60 MB |
| CPU de geração por quadro (Redmi normal) | ≤ 1,0 ms (fatia), pico ≤ 4 ms | ≤ 1,5 ms | ≤ 2 ms |
| FLU2 lógica p95 / p99 | ≤ 3,1 / ≤ 5,3 ms (base 2,6 / 4,8) | base iPhone + 0,5 | — |
| Colisores extras no Rapier | ≤ 150 (base a medir pelo `owner.size`) | igual | igual |
| Programas novos | +1 material interior (+ variante com sombra) compilados na abertura | igual | igual |
- Conta por casa (🟡): interior P ≈ 6–9 mil triângulos (piso em peças ~1.000/cômodo, revestimento com rachaduras ~1.500/cômodo,
  móveis 2–4 mil); interior M ≈ 1,5–2,5 mil; quintal ≈ 0,8–1,5 mil. Leve pior caso: 1 × 8 mil + 4 × 2 mil + 6 quintais × 1,2 mil
  ≈ 23 mil (+ divisórias/escadas instanciadas) ⇒ dentro dos +40 mil.
- Chamadas (Leve): 1 (P) + até 5 (M, cada casa 1 malha fundida; recortadas por visão) + 2 (divisórias: modelo liso e com porta,
  instâncias de todas as casas) + 1 por setor de quintal na tela (2–3) ⇒ 6–8 típicas, no limite +8 com o teto de casas M.
  Médio/Alto: interior não projeta sombra (castShadow off); quintal sim (+2–3 na passada de sombra).
- Memória: geometria P ~0,7 MB por casa, M ~0,15 MB, quintal ~0,1 MB; cache de no máximo 2 casas P extras (LRU); atlas Leve 1024² ≈ 5 MB
  com mipmaps, Alto 2048² ≈ 21 MB + normal 1024² ≈ 5 MB. Geometrias liberadas (`dispose`) ao sair do raio + 10 m (histerese).
- Geração em **fatias** (gerador com `yield`, como `placeTablesGen`), dentro de um tick próprio `interiores.tick(ms)` chamado depois
  do `tablesTick` com 8% do quadro (mín. 0,6 ms, máx. 1,5 ms). Regra dura: casa a ≤ 8 m sem colisores prontos → termina a geração dela
  **no mesmo quadro** (registrar quanto custou; meta: nunca acontecer no b2/FLU2 normal).
- Fusão de malhas: escrever direto em `Float32Array` pré-alocados (sem `mergeGeometries` no jogo, que aloca muito); cada peça do kit
  é gerada 1 vez por tipo e variante (cache) e copiada com a matriz. Nada de `new` por quadro.

---

## 5. Colisão e quebra (regra decidida)

| Objeto | Colide (jogador, zumbi, tiro, USAR) | Forma | Quebra | Ao quebrar |
|---|---|---|---|---|
| Divisória nova (alvenaria leve) | sim | 1 caixa por trecho cheio; trecho com porta = 3 caixas (como `COLLIDERS.door`) | hp 45 (= parede interna atual); golpe forte/explosão | some inteira → 3–6 blocos no `debrisPlain` (limites atuais), pó e som; **não** entra no grafo de apoio e não derruba nada |
| Escada (rampas, patamar, guarda-corpo) | sim | 2 caixas inclinadas + patamar + guarda-corpo | **não** (indestrutível nesta etapa) | — se a laje de cima cair, a escada fica (vira rampa para o vazio) |
| Forro do prédio alto | sim (só por cima não importa) | 1 caixa fina | não | — |
| Móveis grandes (h ≥ 0,4 m e base ≥ 0,25 m²: cama, sofá, guarda-roupa, cômoda, estante, rack, geladeira, fogão, pia/gabinete, máquina de lavar, vaso sanitário, balcão, gôndola, porta-palete, tanque, churrasqueira, caixa d'água no chão, casinha de cachorro, entulho grande) | sim | 1 caixa (às vezes 2: sofá em L, pia + armário) | madeira hp 30, metal hp 60, alvenaria/louça hp 80 | some → 2–4 blocos de destroço com a cor do móvel + burst; louça/vidro: som de vidro |
| Cadeiras, banquetas, mesa de centro, bicicleta, vasos grandes | **não colidem** com o jogador (não trancam passagem nem a mesa do loot); o raio do tiro/golpe acerta por uma **caixa sensor** (colisor `sensor`, ignorado pelo controlador do jogador que já usa `EXCLUDE_SENSORS`) | caixa sensor | hp 10–20 | some → 1–2 destroços |
| Quadros, tapetes, cortinas, luminárias, objetos sobre móveis, plantas pequenas, varal (fios), juntas/rachaduras | não | — | somem com o pai (móvel/parede) ou com explosão no raio | — |
| Muro de divisa novo (quintal) | sim | caixa (como `T.muro`) | hp 50 (= muro atual); estilhaça | igual ao muro atual, sem grafo |

- Todos os colisores são **cuboides estáticos no `staticBody` único** (nada de malha/convexo; nenhum corpo dinâmico novo além dos
  destroços que já existem). `owner` com tipos novos `divisoria`, `movel`, `muroq`, `escada`; o jogador roteia para `interiores.hit(...)`.
- Criados só para casas a ≤ 12 m, em fatias (no máximo 40 por quadro), e removidos a > 20 m (histerese). Estimativa: ~10 colisores de
  divisória + ~15 de móveis + ~5 de quintal por casa × até 4–6 casas ⇒ 120–180; teto 150 (as casas mais longe esperam).
- **Estado da quebra fica em memória** por casa (`Map b.id → Set(idDaPeça)`), para a casa regenerada lembrar o que foi quebrado
  (como as peças da casa hoje). Não vai para o save (igual à destruição atual).
- Parede externa que caiu ou rachou (`_hideStatic`/`_fracture`): o revestimento interno daquele painel some (faixa de vértices da
  malha zerada, sem refazer a malha) e os quadros/objetos presos nele caem como destroço. Laje que caiu: móveis em cima viram destroço.
  Prédio que desabou (≥ 50% das peças mortas): interior inteiro removido.
- Zumbis: tratam `divisoria`/`muroq` como parede (batem e quebram) e ignoram móveis (contornam pelo controlador). ⚠️ Risco de zumbi
  preso entre móveis — medir no INT6.

---

## 6. Mesas e loot dentro dos cômodos
- Mesas são âncoras (§3.1); a planta marca cada mesa no cômodo onde ela caiu: sala/cozinha/copa = **mesa de jantar** (até 4 cadeiras
  sem colisor, nunca nos 2 lados longos ao mesmo tempo); quarto = escrivaninha (1 cadeira); estoque/galpão = bancada; área de serviço =
  mesa de apoio. Nenhum móvel que colide a menos de 0,3 m da mesa; tapete pode passar por baixo (desenhado abaixo, y = piso + 1 cm).
- Loot (`lootFor`) e `TableLoot` **não mudam** (h1 igual). Itens continuam no tampo da mesa a `TABLE.floorY + TABLE.h`: o piso novo
  do cômodo fica **na mesma altura** do piso atual (y ≈ 0,10) — o relevo das juntas é para baixo (rebaixo), não para cima.
- g2 continua: 0 prédios com área inacessível e mesas idênticas à v11. Teste novo INT2 repete a régua do g2 **com** divisórias, escada e
  móveis que colidem, em todos os andares.
- Baú construído (`build.js`): a validação "encostando em algo" já usa os colisores reais (pega os móveis novos); a de circulação passa a
  usar a grade com os obstáculos da planta (função nova de `interiores`). i1 tem de continuar passando.
- 📋 Futuro (não nesta etapa, precisa de autorização): loot dentro de armários/geladeira/gavetas.

---

## 7. Kit de móveis e objetos

### 7.1 Regras do kit
- **Procedural no código por padrão** (caixas chanfradas, cilindros, tornos/lathe, extrusões), com UV no **atlas de interior** e cor
  por vértice (desgaste nas quinas mais claro/escuro, sujeira na base). Variação por semente: medidas ± 10%, 3–6 cores/tecidos por tipo.
- Quinas: helper `caixaChanfrada(w,h,d, chanfro 0,6–2 cm, lascas)`: 44–60 triângulos em vez de 12; lasca = canto recortado com a cor
  da "madeira crua" ou do "tijolo".
- Meshy só onde o procedural fica feio e a peça é vista de perto: no máximo **5 modelos**, cada um reduzido a ≤ 2.000 triângulos e
  **textura copiada para uma região do atlas de interior** (UV remapeado por script) ⇒ entra na malha fundida da casa, 0 chamadas a mais.
  Publicação: `tools/pub/glb_para_artifact.py` (`.glb.txt` + `_cor.jpg`), como em `marcos.js`; registrar cada geração (modelo, custo,
  saldo antes/depois) em `docs/etapa4/RECURSOS.md` §7 (nova seção "Etapa 5").
- Higgsfield (imagens) para folhas do atlas que pedem arte: **quadros** (16 artes: paisagens de SC, santinhos, foto de família
  desbotada, calendário, pôster de time fictício, diploma, Cristo, flores), **tecidos** (colchas, tapetes, cortinas, sofá, 12),
  **revestimentos** (2 azulejos de cozinha/banheiro, pastilha, piso cerâmico 60s, taco, vermelhão/cimento queimado se o ambientCG não
  tiver). Estimativa ≤ 30 imagens ≈ 15–40 créditos. Texturas CC0 do ambientCG continuam preferidas para madeira, concreto, tijolo.

### 7.2 Lista por cômodo (tri = triângulos no interior P / M; C = colide; P = procedural; Y = Meshy; H = arte Higgsfield no atlas)
| Cômodo | Itens | Origem | tri P / M | C |
|---|---|---|---|---|
| Sala | sofá 2–3 lugares (± em L) | P (caixas chanfradas + almofadas) | 300 / 60 | sim |
| | poltrona, rack/estante, TV (tela plana ou tubo), mesa de centro | P | 150 / 30 cada | rack/estante sim |
| | tapete (borda com franja), quadros 2–3, cortina na janela, ventilador de teto, luminária, vaso com planta | P + H (arte, tecido) | 20–200 | não |
| Cozinha | pia com gabinete + bancada, fogão 4 bocas + botijão, geladeira, armário aéreo, armário de chão, filtro de barro, panelas, pano de prato, relógio de parede, calendário | P (+ H calendário) | 2.000 total / 300 | pia, fogão, geladeira, armário |
| | azulejo em faixa acima da pia (meia parede) e piso cerâmico | detalhe §8 | — | — |
| Quarto | cama casal/solteiro (colcha, travesseiros), guarda-roupa 2–4 portas, cômoda, criado-mudo, abajur, quadro/crucifixo, tapete, cortina, ventilador, roupas na cadeira, bicama/berço (casas com 3 quartos) | P + H (colchas) | 1.500 / 250 | cama, guarda-roupa, cômoda |
| Banheiro | vaso sanitário (torno), pia com coluna, espelho, box/cortina de chuveiro + chuveiro elétrico, cesto, tapete, azulejo até 1,5 m | P | 900 / 120 | vaso, pia |
| Corredor | quadros, sapateira, aparador, luminária | P | 200 / 40 | aparador |
| Área de serviço | tanque (concreto), máquina de lavar, varal de teto, balde, vassoura/rodo, botijão | P | 500 / 80 | tanque, máquina |
| Escada | degraus, corrimão, guarda-corpo, rodapé | P | 400 / 150 | rampas |
| Comércio | balcão, gôndolas, prateleiras, freezer horizontal, geladeira de bebidas, mesas/cadeiras de bar (plástico), caixa, cartazes | P (+ H cartazes) | 3–6 mil / 600 | balcão, gôndolas, freezer |
| Galpão | porta-palete, palete, caixas, tambores, empilhadeira quebrada | P (+ Y empilhadeira, opcional) | por zona 3 mil / 500 | sim |
| Público | bancos de igreja, altar, carteiras, quadro-negro, balcão | P | — | bancos, altar, balcão |
| Prédio alto | balcão do porteiro, caixas de correio, porta de elevador, sofá, forro | P | 1.500 / 300 | balcão, forro |
| **Quintal** | **varal** (2 postes + fios + roupas), **churrasqueira** de tijolo, **tanque** externo com torneira, **caixa d'água** (azul 500/1000 L sobre a laje ou numa torre de madeira em casa de telhado), **cadeiras** de plástico, **bicicleta** encostada, **entulho** (tijolos, telhas quebradas), **plantas** (vasos, latas, bananeira/costela-de-adão), **casinha de cachorro**, botijão, carrinho de mão, pneu, mangueira enrolada, tambor, lixeira, mesa de plástico | P (bicicleta, carrinho de mão e 2 plantas grandes = Y) | 100–1.500 cada; total por quintal ≤ 1.500 (M: 400) | churrasqueira, tanque, caixa d'água, casinha, entulho grande |
- Meshy proposto (5, ~30 créditos cada ≈ 150): **bicicleta**, **carrinho de mão**, **costela-de-adão em vaso**, **bananeira jovem**,
  **empilhadeira velha** (galpão, opcional). Cachorro deitado: **não** (pode confundir com inimigo; decidir com o usuário).
  Saldo atual a consultar antes (cotação e saldo são livres); a última anotação é Meshy ~311.

---

## 8. Detalhe 3D (o pedido principal do jogador)

### 8.1 Piso com juntas ("fugas") e lacunas
- Tipos por cômodo: **cerâmica** 45 × 45 (sala/quartos), **porcelanato/granilite** (comércio), **azulejo/cerâmica 30 × 30**
  (cozinha/banheiro), **taco de madeira** em espinha ou paralelo (sala/quartos de casas antigas, perto da praça/mercado), **cimento
  queimado** (vermelhão ou cinza: área de serviço, garagem, quintal coberto, galpão com juntas de dilatação a cada 3 m).
- Interior P: **geometria real**: cada peça é um quadrado com topo + chanfro de 2 mm e a junta é um rebaixo de 3 mm × 4 mm (a peça
  é desenhada; a junta é o fundo de argamassa visível entre elas) ⇒ ~10 triângulos por peça; peças **faltando** (buraco com contrapiso e
  entulho), **trincadas** (peça dividida em 2–3 polígonos com leve desnível de 1–2 mm), **soltas** (inclinadas 0,5°). Taco: régua a
  régua com alturas ± 1 mm e algumas faltando. Altura do topo = altura do piso atual (y ≈ 0,10) para não mudar mesa/loot/jogador.
- Interior M e Leve longe: placa lisa com a textura (junta pintada no atlas; Médio/Alto + normal map).
- O piso atual (`floorMesh` do quarteirão) continua existindo: o piso novo cobre por cima só nas casas com interior P/M (1–2 mm acima,
  com `polygonOffset`), sem mexer no `floorMesh` (que volta a aparecer quando o interior é liberado).

### 8.2 Paredes com rachaduras e buracos de verdade
- **Revestimento interno**: cada cômodo ganha, por face de parede (externa, interna existente e divisória), uma **placa de reboco de
  1,5 cm** feita com `ExtrudeGeometry` (forma 2D da face com **furos**), chanfro de 3 mm nas bordas:
  - **Rachaduras**: furos finos (3–6 mm) em zigue-zague, saindo dos cantos de janelas/portas (diagonal típica de recalque), do teto e
    horizontais na base; profundidade real 1,5 cm, fundo escuro (argamassa).
  - **Buracos / reboco caído**: manchas irregulares (10–60 cm) recortadas, com o **tijolo à mostra** no fundo (placa de tijolo do atlas
    1,5 cm atrás) e borda lascada; furos de bala e de prego/bucha; umidade escura na base (cor por vértice).
  - Rodapé (cerâmica/madeira), meia parede de azulejo (cozinha/banheiro) com algumas peças faltando, tomadas/interruptores (caixinhas).
  - Cada placa guarda o id do painel externo/interno que reveste ⇒ some quando o painel cai (§5).
  - Densidade por "estado da casa" (semente): conservada 40% (poucas rachaduras), velha 40%, abandonada/saqueada 20% (muitos buracos,
    pichação, tapete sujo). Custo: ~1.000–1.500 triângulos por cômodo no P; no M a placa vira quad simples com textura.
- **Paredes externas (perto)**: a peça instanciada não pode ser recortada; por isso ganha **remendos em relevo** sobre a fachada a ≤ R0:
  reboco caído com tijolo à mostra e borda de 8–12 mm, rachaduras diagonais nos cantos das janelas (sulco em V de 3 mm entre lábios de
  reboco de 2 mm), manchas de umidade e escorridos. Só nas casas do interior P (o resto continua só textura). ⚠️ Honestidade: na
  fachada a profundidade é ~1 cm (relevo sobre a parede), não um furo atravessando — furo de verdade só pela destruição que já existe.
- **Normal / parallax por qualidade**: Leve = só geometria (Lambert, sem normal); Médio = geometria + normal map do atlas de interior;
  Alto = geometria mais densa (mais rachaduras e peças lascadas) + normal map. **Sem parallax/POM** (custo de fragmento no celular e
  a geometria já dá o relevo onde importa). Decisão revisável se o Alto pedir.

### 8.3 Quinas chanfradas e desgastadas
- Quinas externas das casas do interior P: perfil vertical chanfrado (3–4 cm) com **lascas** recortadas mostrando tijolo, mais
  frequentes até 1 m de altura (batidas) — peça extrudada por andar, ~60–120 triângulos.
- Batentes de porta e peitoris de janela lascados; quinas internas das placas de revestimento com chanfro do próprio `ExtrudeGeometry`.
- Móveis: chanfro no helper do kit, quinas com cor de desgaste.

---

## 9. Quintais
- **Lote estimado** (sem dado real de lote): grade de 0,5 m em volta da casa (bbox + 8 m), célula pertence à casa mais próxima (tipo
  Voronoi pelos contornos), fora de outros prédios, fora de rua + calçada (largura/2 + 2,4 m), fora das árvores (raio 0,6 m). Resultado:
  polígono do quintal da frente (até o muro atual, quando houver), laterais e fundos. Determinístico (só depende do mapa).
- **Chão**: retalhos (`ShapeGeometry` com borda irregular, 2 cm acima do chão, `polygonOffset`): **grama** (tons do satélite), **terra
  batida**, **cimento** (calçada lateral de 0,8–1,2 m em volta da casa, área do tanque/varal), **brita** em garagem. Cor por vértice
  esmaecida na borda para casar com a foto do satélite.
- **Muro de divisa** nos fundos/laterais (alvenaria com chapim igual ao `T.muro`, 1,8 m; ou **cerca de madeira/tela** em 30%), com
  **portão** (folha de ferro estática, aberta) quando o lote encosta na rua. Regras: não atravessa prédio, rua, árvore, carro, porta
  de outro prédio; não fecha nenhum pedaço de quintal sem saída (circulação a partir da rua, régua do g2); nunca bloqueia a porta da casa.
  Desenho por instâncias (mesmo modelo do muro, material `house`), 1 chamada para todos.
- **Objetos** (§7.2): 3–8 por quintal conforme a área (< 30 m²: 2–3), por regras: varal e tanque nos fundos perto da área de serviço;
  churrasqueira encostada no muro dos fundos; caixa d'água sobre a laje (casas de laje) ou em torre (casas de telhado, 30%); bicicleta e
  cadeiras perto da porta; entulho e plantas nos cantos; casinha de cachorro em 25%. Validação 2D (OBB) contra muro, casa, árvores,
  outros objetos, e circulação (sem trancar passagem).
- Desenho: **malha fundida por setor de 48 m** (quintais de todas as casas do setor; 1 chamada; recriada quando o setor entra no raio RQ;
  quebra = faixa de vértices zerada). Médio/Alto projetam sombra.

---

## 10. Arquivos, equipes e ordem de trabalho

### 10.1 Arquivos novos (📋)
| Arquivo | Conteúdo | Testável sem navegador |
|---|---|---|
| `game/js/interiores/planta.js` | gerador de planta (dados), validação de circulação (reusa `furniture.js`) | sim (Node) |
| `game/js/interiores/kit.js` | peças procedurais (geometria em arrays + UV do atlas), cache por tipo/variante | sim |
| `game/js/interiores/detalhe.js` | piso em peças, revestimento com rachaduras/buracos, quinas, remendos de fachada | sim |
| `game/js/interiores/quintal.js` | lote estimado, chão, muros, objetos | sim |
| `game/js/interiores/index.js` | gerente: raios, fatias de tempo, fusão de malhas, colisores, quebra, ganchos com `world`, números no DIAG | — |
| `game/tex/int/*.webp` | folhas do atlas de interior (cor; normais no Médio/Alto) | — |
| `tools/etapa5/` | scripts do atlas, remapeamento de UV dos modelos Meshy, prévias | — |
| `test/etapa5/` | testes INT1–INT9 + `rodar_regressoes.sh` | parte em Node |

### 10.2 Equipes (cada uma: ponto de restauração antes, commits pequenos, testes da sua parte, sem mexer no que é de outra)
1. **E1 Planta + colisão + ganchos** (`planta.js`, `index.js`, A1–A3): primeiro, porque é o contrato de dados. Entrega: planta de todas
   as casas em Node (INT1/INT2 verdes), colisores e quebra de divisórias e caixas-provisórias no jogo.
2. **E2 Kit de móveis** (`kit.js`, atlas, Higgsfield/Meshy): usa as posições da E1; entrega peças com orçamento de triângulos da §7.
3. **E3 Detalhe 3D** (`detalhe.js`): piso, revestimento, quinas, remendos; com fotos antes/depois de perto.
4. **E4 Quintais** (`quintal.js`).
5. **E5 QA/desempenho**: mede a cada entrega (a4, FLU2 Redmi Leve e iPhone Médio, memória), roda as regressões (uma por vez) e as capturas.
Ordem: E1 → (E2, E3, E4 em paralelo, cada uma em branch própria a partir da E1) → integração → E5.

### 10.3 Constantes compartilhadas (não trocar sem atualizar este PLANO)
`INT_SEED = 0x1a7e5101`, `QUINTAL_SEED = 0x9a7105e5`, tipos de `owner`: `divisoria`, `movel`, `muroq`, `escada`;
`R_COL = 12 m` (colisores), `R_PLANTA = 40 m`, `R_QDADOS = 60 m`; raios de desenho por qualidade na §4.1; piso novo em y = 0,10 (topo).

---

## 11. Testes

### 11.1 Novos (`test/etapa5/`, runner da etapa 4, porta 8801, um por vez, log em arquivo)
| Teste | O que prova |
|---|---|
| **INT1 planta** (Node + navegador) | todas as 2.328 plantas geradas; mesma planta em 2 rodadas, em Q0 e Q2 e em ordem diferente; cômodos mínimos por classe; ≤ 5% plantas abertas; ≥ 90% sobrados com escada; nenhuma divisória sobre janela/porta/mesa; tempo por casa (p50/p95/máx., normal e 4× lento) |
| **INT2 circulação** | régua do g2 com divisórias + escada + móveis que colidem, **em todos os andares**: 0 áreas inacessíveis ≥ 0,1 m²; toda mesa com 1 lado livre; porta externa livre; g2 original continua com mesas idênticas à v11 |
| **INT3 colisão real** | jogador anda casa a casa: entra pela porta, passa por todas as portas internas, sobe e desce a escada (altura final = laje), não atravessa divisória/móvel, não fica preso (tempo máximo por percurso); tiro/golpe acerta móvel e divisória; USAR pega loot da mesa em casa mobiliada |
| **INT4 quebra** | divisória e móveis quebram (hp), viram destroço no pool, colisor some, ficam quebrados ao sair e voltar; parede externa rachada esconde o revestimento; laje que cai derruba os móveis; explosão quebra no raio; nenhum colisor órfão (verificador do b2 estendido aos tipos novos) |
| **INT5 raio/LOD** | interior P/M/quintal aparecem e somem nos raios por qualidade; troca sem buraco; memória e geometrias voltam ao normal depois de 6 voltas (comparar com a2); nada recompila (`renderer.info.programs` igual do início ao fim) |
| **INT6 desempenho** | a4 (3 pontos × 3 qualidades) e FLU2 Redmi Leve/iPhone Médio dentro do orçamento da §4.2; corrida **por dentro** de um bairro (casa a casa); zumbis perseguindo dentro de casa (não ficam presos > 5 s) |
| **INT7 quintal** | lotes sem invadir rua/prédio/árvore; muros sem trancar quintal nem porta; objetos dentro do lote; colisão dos que colidem |
| **INT8 capturas** | mesmas tomadas antes × depois (sala, cozinha, quarto, banheiro, escada, quintal, fachada com rachadura, piso rente ao chão) × Leve/Médio/Alto, dia e noite com lanterna (brilho 22–25 mantido) |
| **INT9 prédios especiais** | prédio alto (forro, hall, escada trancada, janelas de cima opacas), comércio, galpão por zonas, igreja/escola |

### 11.2 Regressões a rodar (uma por vez; roteiro `test/etapa5/rodar_regressoes.sh` no modelo do da 4c)
a1, a2, a3, **a4 (Q0/Q1/Q2)**, b2 normal e lento (verificador peça por peça), b4, c1, c2 Redmi/iPhone, **g1, g2, h1**, i1, i2 Redmi,
d1, e1, f1 Redmi (USAR dentro de casa mobiliada), **JAN1 Q0/Q1/Q2** (interior visto pelo vidro), PUB1 Q0/Q2, FLU2 Redmi Leve e iPhone
Médio com `FLU_MEM=1`. Teste que não terminou não conta.

---

## 12. Riscos
1. **Desempenho no Redmi físico (GPU)** não é medível aqui: interiores aumentam pixels sobrepostos (overdraw) atrás do vidro. Mitigação:
   tetos de casas por qualidade, interior não projeta sombra, nada transparente novo; pedir teste no aparelho antes de publicar.
2. **Colisores**: a base real ainda não foi bem medida (o FLU2 leu 1.004 fixo; ver §2.1) — medir pelo `owner.size` antes de começar.
   Se a base for ~1.000, +150 é +15%. Picos de física já existem (127 ms na largada, 33 ms). Mitigar com fatias e teto.
3. **Coleta de lixo** já a cada ~1,2 s (24 MB): fusão de malhas pode piorar. Mitigar com buffers reaproveitados (pool por tamanho).
4. **Mesas fixas** podem impedir plantas boas em casas pequenas (mesa no meio do cômodo) → planta aberta (aviso). Aceitar ≤ 5%.
5. **Escada** depende de placa de laje inteira ≥ 2,5 m; casas estreitas podem ficar sem escada (andar de cima inacessível como hoje).
6. **Zumbis** podem ficar presos em móveis/divisórias (IA simples); testar no INT6. Não mexer na IA sem autorização.
7. **Vão de escada (A2)** é a única peça estrutural alterada em tempo de jogo; se o prédio já estiver danificado, a escolha continua
   igual (determinística). Conferir no b2 que nenhum colisor é recriado para a placa aberta.
8. **Vidro**: ver o interior novo pode mostrar ordem de transparência errada (vidro atrás de vidro) mais vezes; e as casas "vazias"
   entre R1 e o limite do vidro (Médio 28–32 m).
9. **Lote estimado** pode cortar quintal de vizinho de forma estranha (casas coladas); conferir nas capturas.
10. **Créditos**: modelos Meshy custam ~30 cada; teto proposto 200 Meshy + 60 Higgsfield nesta etapa (o usuário liberou o saldo, mas
    usar com critério e registrar).
11. **Tamanho do download**: atlas de interior + modelos ≈ +1,5–3 MB (Leve menos). Medir.
12. **Prédios enormes** (casa de 20.760 m², galpões de 4.900 m²): só zonas no raio; nunca gerar o prédio inteiro.

---

## 13. O que foi feito nesta fase (diagnóstico)
- ✅ Leitura de `houses.js`, `world.js`, `furniture.js`, `loot.js`, `materials.js`, `build.js`, `player.js`, `PROJECT_STATE` §10d/§10f.
- ✅ Teste novo `test/etapa5/base_censo.js` (censo + memória; logs `test/etapa5/out/base/censo_q0.*`).
- ✅ Medidas de base: a4 Q0/Q1/Q2, FLU2 Redmi Leve, FLU2 iPhone Médio (roteiro `test/etapa5/rodar_base.sh`, logs em `test/etapa5/out/base/`).
- 🟡 Estimativa de quintal em Python (não é teste do jogo).
- Nada do jogo foi alterado; 0 créditos gastos.
