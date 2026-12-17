# Armas de fogo — fase 1 (branch `armas-v1`)

Pedido do usuário (autorizado): "umas 10 armas de fogo diferentes, com acessórios que podemos colocar, desde mira a pentes mais longos a
balas para perfurarem melhor". **Fase 1 = projeto, dados, lógica, modelos 3D e visualizador. Nada disso está ligado ao jogo** (o `main.js`
não importa nenhum arquivo novo), porque inventário e mãos estão sendo mexidos em outras branches (`hud-v2`, `maos-v3`).

Legenda: ✅ implementado e testado · 🟡 implementado, teste parcial · 📋 planejado.

## 1. O que existe

| Parte | Arquivo | Estado |
|---|---|---|
| Dados das 10 armas, calibres, tipos de munição, materiais da bala, itens de inventário | `game/js/armas_dados.js` | ✅ (testes node) |
| Acessórios + lógica pura: status final, compatibilidade, validação, grade e giro, dano por distância, dispersão, perfuração, recarga/disparo com conservação de munição | `game/js/acessorios.js` | ✅ (testes node) |
| Testes unitários (node:test, sem navegador) | `test/armas/armas.test.mjs` | ✅ 13/13 |
| Modelagem por código no Blender 5.3 (peças, armas, acessórios), UV, assadura, exportação | `tools/armas/*.py` | ✅ |
| Modelos `.glb` (Leve e Alto de cada arma + acessórios) | `game/models/armas/` | ✅ |
| Carregar `.glb` e montar acessórios nos encaixes (three.js do jogo) | `game/js/armas_modelos.js` | 🟡 testado só no visualizador |
| Visualizador | `test/armas/visualizador.html` (+ `servir.mjs`) | ✅ capturas SwiftShader |
| Renders do Blender e folhas | `docs/armas/renders/`, `ARMAS_FOLHA.jpg`, `ARMAS_MONTADAS.jpg`, `ACESSORIOS_FOLHA.jpg` | ✅ |

Nomes, formas e acabamentos são **genéricos** (nenhuma marca, logotipo, gravação ou desenho idêntico a um modelo real). O teste unitário
confere os nomes contra uma lista de marcas e modelos conhecidos. Desenhos foram feitos do zero por código (perfis laterais extrudados,
peças torneadas), sem referência de arte de terceiros. Créditos gastos: **0** (Blender gratuito, nada no Meshy/Higgsfield).

## 2. Regras de jogo propostas (números)

Escala: zumbi tem 100 de vida; a pistola antiga do jogo dá 55 de dano, barulho 75 m e destruição 14. Dano é por projétil (escopeta: 8 bagos).
Até o "alcance cheio" o dano é inteiro; depois cai em linha reta até `danoMin` no alcance máximo. Barulho = raio do evento `noise`
que atrai zumbis. `multCabeca` = 2 (tiro na cabeça, para a fase 2).

### 2.1 Status base das 10 armas

| Arma | Calibre | Modo | Dano | Cadência (/min) | Recuo (°) | Dispersão quadril / mirando (°) | Alcance cheio–máx (m) | Pente | Recarga (s) | Barulho (m) | Perfuração | Grade |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Pistola 9 mm (`pistola_9`) | 9 mm | semi | 40 | 300 | 1,2 | 2,5 / 0,9 | 25–60 | 15 | 1,5 / vazia 1,9 | 75 | 1 | 2×2 |
| Pistola compacta (`pistola_compacta`) | 9 mm | semi | 36 | 330 | 1,6 | 3 / 1,2 | 18–45 | 10 | 1,3 / vazia 1,7 | 70 | 0,9 | 2×1 |
| Revólver .38 (`revolver_38`) | .38 | semi | 52 | 150 | 2,2 | 2,6 / 0,9 | 25–55 | 6 | 0,7 + 0,45/cart. (cheia 3,4) | 80 | 1 | 2×2 |
| Pistola .45 (`pistola_45`) | .45 | semi | 58 | 240 | 2,6 | 2,8 / 1 | 25–55 | 8 | 1,7 / vazia 2,1 | 85 | 1,1 | 2×2 |
| Submetralhadora 9 mm (`submetralhadora`) | 9 mm | auto | 30 | 750 | 0,7 | 3,2 / 1,4 | 30–70 | 30 | 2,1 / vazia 2,6 | 80 | 1 | 3×2 |
| Escopeta de bomba (`escopeta_bomba`) | calibre 12 | bomba | 16×8 | 70 | 5 | 6 / 4,5 | 12–35 | 6 | 0,4 + 0,55/cart. (cheia 3,7) | 110 | 0,5 | 5×2 |
| Escopeta de cano duplo serrada (`escopeta_dupla`) | calibre 12 | dupla | 18×8 | 300 | 6,5 | 8 / 7 | 8–25 | 2 | 2 / vazia 2,2 | 120 | 0,5 | 3×1 |
| Carabina de assalto 5,56 (`carabina`) | 5,56 | auto | 38 | 700 | 1 | 3 / 0,5 | 60–250 | 30 | 2,3 / vazia 2,9 | 120 | 2 | 5×2 |
| Fuzil de ferrolho 7,62 (`fuzil_ferrolho`) | 7,62 | ferrolho | 110 | 45 | 4 | 4 / 0,15 | 150–500 | 5 | 0,5 + 0,6/cart. (cheia 3,5) | 140 | 3 | 6×2 |
| Fuzil semiautomático de precisão 7,62 (`fuzil_precisao`) | 7,62 | semi | 80 | 200 | 2,6 | 3,5 / 0,25 | 120–400 | 10 | 2,6 / vazia 3,2 | 135 | 2,8 | 6×2 |

### 2.2 Encaixes e acessórios por arma

| Arma | Encaixes | Acessórios compatíveis |
|---|---|---|
| Pistola 9 mm | mira, cano, trilho_baixo, pente | **Mira**: Mira de ponto vermelho<br>**Cano**: Silenciador de pistola<br>**Trilho de baixo**: Lanterna de trilho, Laser de trilho<br>**Pente**: Pente estendido 9 mm<br>**Munição**: Comum, Perfurante, Expansiva (ponta oca) |
| Pistola compacta | cano, trilho_baixo, pente | **Cano**: Silenciador de pistola<br>**Trilho de baixo**: Lanterna de trilho, Laser de trilho<br>**Pente**: Pente estendido 9 mm<br>**Munição**: Comum, Perfurante, Expansiva (ponta oca) |
| Revólver .38 | pente | **Pente**: Carregador rápido .38<br>**Munição**: Comum, Perfurante, Expansiva (ponta oca) |
| Pistola .45 | mira, cano, trilho_baixo, pente | **Mira**: Mira de ponto vermelho<br>**Cano**: Silenciador de pistola<br>**Trilho de baixo**: Lanterna de trilho, Laser de trilho<br>**Pente**: Pente estendido .45<br>**Munição**: Comum, Perfurante, Expansiva (ponta oca) |
| Submetralhadora 9 mm | mira, cano, trilho_baixo, trilho_lateral, pente, coronha | **Mira**: Mira de ponto vermelho, Mira holográfica<br>**Cano**: Silenciador de pistola<br>**Trilho de baixo**: Empunhadura frontal, Lanterna de trilho, Laser de trilho<br>**Trilho lateral**: Lanterna de trilho, Laser de trilho<br>**Pente**: Pente estendido 9 mm, Tambor 9 mm<br>**Coronha**: Coronha tática<br>**Munição**: Comum, Perfurante, Expansiva (ponta oca) |
| Escopeta de bomba | mira, cano, trilho_lateral, pente, coronha | **Mira**: Mira de ponto vermelho, Mira holográfica<br>**Cano**: Estrangulador cal. 12<br>**Trilho lateral**: Lanterna de trilho<br>**Pente**: Extensor de tubo cal. 12<br>**Coronha**: Coronha tática<br>**Munição**: Comum, Perfurante |
| Escopeta de cano duplo serrada | — (nenhum) | só munição<br>**Munição**: Comum, Perfurante |
| Carabina de assalto 5,56 | mira, cano, trilho_baixo, trilho_lateral, pente, coronha | **Mira**: Mira de ponto vermelho, Mira holográfica, Luneta 4x<br>**Cano**: Silenciador de fuzil, Quebra-chamas<br>**Trilho de baixo**: Empunhadura frontal, Lanterna de trilho, Laser de trilho<br>**Trilho lateral**: Lanterna de trilho, Laser de trilho<br>**Pente**: Pente estendido 5,56, Tambor 5,56<br>**Coronha**: Coronha tática<br>**Munição**: Comum, Perfurante, Expansiva (ponta oca) |
| Fuzil de ferrolho 7,62 | mira, cano, pente | **Mira**: Mira de ponto vermelho, Luneta 4x<br>**Cano**: Silenciador de fuzil, Quebra-chamas<br>**Pente**: Pente estendido 7,62<br>**Munição**: Comum, Perfurante, Expansiva (ponta oca) |
| Fuzil semiautomático de precisão 7,62 | mira, cano, trilho_baixo, trilho_lateral, pente, coronha | **Mira**: Mira de ponto vermelho, Mira holográfica, Luneta 4x<br>**Cano**: Silenciador de fuzil, Quebra-chamas<br>**Trilho de baixo**: Empunhadura frontal, Lanterna de trilho, Laser de trilho<br>**Trilho lateral**: Lanterna de trilho, Laser de trilho<br>**Pente**: Pente estendido 7,62<br>**Coronha**: Coronha tática<br>**Munição**: Comum, Perfurante, Expansiva (ponta oca) |

### 2.3 Acessórios (efeito sobre o status)

| Acessório | Slot | Efeito | Armas | Grade solta | Aumenta a arma |
|---|---|---|---|---|---|
| Mira de ponto vermelho (`mira_ponto`) | Mira | dispersaoMira ×0,8; zoom = 1,35 | P9, P45, SMG, E12, C56, F762, FP | 1×1 | — |
| Mira holográfica (`mira_holo`) | Mira | dispersaoMira ×0,75; dispersao ×0,95; tempoMira ×1,05; zoom = 1,5 | SMG, E12, C56, FP | 1×1 | — |
| Luneta 4x (`luneta_4x`) | Mira | dispersaoMira ×0,55; dispersao ×1,15; tempoMira ×1,6; zoom = 4 | C56, F762, FP | 2×1 | — |
| Pente estendido 9 mm (`pente_9mm_estendido`) | Pente | recarga ×1,1; recargaVazia ×1,1; tempoMira ×1,03; pente P9 15→24; pente PC 10→15; pente SMG 30→40 | P9, PC, SMG | 1×2 | — |
| Tambor 9 mm (`tambor_9mm`) | Pente | recarga ×1,45; recargaVazia ×1,45; tempoMira ×1,12; pente SMG 30→50 | SMG | 2×2 | — |
| Pente estendido .45 (`pente_45_estendido`) | Pente | recarga ×1,1; recargaVazia ×1,1; pente P45 8→12 | P45 | 1×2 | — |
| Pente estendido 5,56 (`pente_556_estendido`) | Pente | recarga ×1,1; recargaVazia ×1,1; tempoMira ×1,03; pente C56 30→40 | C56 | 1×2 | — |
| Tambor 5,56 (`tambor_556`) | Pente | recarga ×1,5; recargaVazia ×1,5; tempoMira ×1,15; recuo ×0,95; pente C56 30→60 | C56 | 2×2 | — |
| Pente estendido 7,62 (`pente_762_estendido`) | Pente | recarga ×1,1; recargaVazia ×1,1; tempoMira ×1,04; pente FP 10→20; pente F762 5→10; recarga de F762 vira pente (2,6 s) | FP, F762 | 1×2 | — |
| Extensor de tubo cal. 12 (`extensor_tubo_12`) | Pente | tempoMira ×1,05; pente E12 6→8 | E12 | 2×1 | — |
| Carregador rápido .38 (`carregador_rapido_38`) | Pente | recarga de R38 vira pente (1,6 s) | R38 | 1×1 | — |
| Silenciador de pistola (`silenciador_pistola`) | Cano | barulho ×0,3; dano ×0,95; alcance ×0,9; clarao ×0; tempoMira ×1,05 | P9, PC, P45, SMG | 2×1 | +1 de largura |
| Silenciador de fuzil (`silenciador_fuzil`) | Cano | barulho ×0,4; dano ×0,97; recuo ×0,9; clarao ×0; tempoMira ×1,06 | C56, F762, FP | 2×1 | +1 de largura |
| Quebra-chamas (`quebra_chamas`) | Cano | clarao ×0,3; recuo ×0,92 | C56, F762, FP | 1×1 | — |
| Estrangulador cal. 12 (`estrangulador_12`) | Cano | dispersao ×0,65; dispersaoMira ×0,65; alcance ×1,25 | E12 | 1×1 | — |
| Empunhadura frontal (`empunhadura_frontal`) | Trilho de baixo | recuo ×0,75; recuoLateral ×0,6; dispersao ×0,9; tempoMira ×1,05 | SMG, C56, FP | 1×2 | — |
| Lanterna de trilho (`lanterna_trilho`) | Trilho lateral ou Trilho de baixo | luz 25 m / 30° | P9, PC, P45, SMG, E12, C56, FP | 1×1 | — |
| Laser de trilho (`laser_trilho`) | Trilho lateral ou Trilho de baixo | dispersao ×0,7 | P9, PC, P45, SMG, C56, FP | 1×1 | — |
| Coronha tática (`coronha_tatica`) | Coronha | recuo ×0,8; dispersaoMira ×0,9; tempoMira ×1,04 | SMG, E12, C56, FP | 2×1 | — |

### 2.4 Munição e perfuração

| Tipo de munição | Dano no zumbi | Perfuração | Perda ao atravessar | Destruição |
|---|---|---|---|---|
| Comum | ×1 | ×1 | ×1 | ×1 |
| Perfurante | ×0,92 | ×2,2 | ×0,5 | ×1,25 |
| Expansiva (ponta oca) | ×1,3 | ×0,35 | ×1,6 | ×0,8 |

| Material | Custo para atravessar | Dano perdido |
|---|---|---|
| tecido | 0,1 | 5% |
| vidro | 0,15 | 10% |
| plastico | 0,3 | 15% |
| persiana | 0,3 | 15% |
| madeira | 0,6 | 30% |
| zumbi | 0,8 | 35% |
| telha | 0,7 | 35% |
| ceramica | 0,7 | 35% |
| aluminio | 0,9 | 35% |
| metal | 1,8 | 55% |
| alvenaria | 2,6 | 60% |
| concreto | 3,4 | 70% |

Exemplos de perfuração (calculados por `penetrar`):

- Pistola 9 mm → zumbi → zumbi → zumbi: zumbi dano 40 (atravessa), zumbi dano 26 (para)
- Pistola 9 mm (perfurante) → zumbi → zumbi → zumbi: zumbi dano 36,8 (atravessa), zumbi dano 30,36 (atravessa), zumbi dano 25,05 (para)
- Pistola 9 mm → madeira → zumbi: madeira destr. 14 (atravessa), zumbi dano 28 (para)
- Carabina de assalto 5,56 → alvenaria → zumbi: alvenaria destr. 16 (para)
- Carabina de assalto 5,56 (perfurante) → alvenaria → zumbi: alvenaria destr. 20 (atravessa), zumbi dano 24,47 (atravessa)
- Fuzil de ferrolho 7,62 → alvenaria → zumbi → zumbi: alvenaria destr. 30 (atravessa), zumbi dano 44 (para)
- Escopeta de bomba → madeira → zumbi: madeira destr. 9 (para)

**Tamanho no inventário** (grade da HUD v2, mochila 8×5; girar troca largura e altura): o valor da tabela é a arma sem acessório.
Silenciadores alargam a arma em 1 célula (`aumentaGrade`); os outros acessórios cabem no contorno. A maior montagem possível de cada arma
cabe na mochila (teste). Acessório solto ocupa a grade da tabela de acessórios; munição 1×1 (pilhas: 9 mm 60, .38 50, .45 40, 12 25, 5,56 60, 7,62 40).

## 3. Modelos 3D — triângulos e arquivos

Orçamento pedido: Leve até ~800–1.500 triângulos e 1 material (atlas 256–512); Médio/Alto até ~3 mil com normal assada.
Feito: **Leve 464–1.068** (atlas de cor 512, sem normal), **Alto 916–2.072** (cor 1024 + normal 1024). Triângulos contados no Blender e conferidos
no navegador pelo visualizador (mesmos números).

| Arma | Leve: triângulos (corpo + peças padrão) | Leve: arquivo | Alto: triângulos | Alto: arquivo | Encaixes |
|---|---|---|---|---|---|
| Pistola 9 mm | **516** (corpo 504 + pente_padrao 12) | 73 KB | **952** (corpo 924 + pente_padrao 28) | 279 KB | cano, mira, pente, trilho_baixo |
| Pistola compacta | **492** (corpo 480 + pente_padrao 12) | 71 KB | **916** (corpo 888 + pente_padrao 28) | 276 KB | cano, mira, pente, trilho_baixo |
| Revólver .38 | **696** (corpo 696) | 94 KB | **1420** (corpo 1420) | 331 KB | cano |
| Pistola .45 | **604** (corpo 592 + pente_padrao 12) | 90 KB | **1120** (corpo 1092 + pente_padrao 28) | 314 KB | cano, mira, pente, trilho_baixo |
| Submetralhadora 9 mm | **920** (corpo 792 + pente_padrao 24 + coronha_padrao 104) | 120 KB | **1724** (corpo 1468 + pente_padrao 56 + coronha_padrao 200) | 383 KB | cano, coronha, mira, pente, trilho_baixo, trilho_lateral |
| Escopeta de bomba | **596** (corpo 528 + pente_padrao 36 + coronha_padrao 32) | 87 KB | **1088** (corpo 940 + pente_padrao 76 + coronha_padrao 72) | 289 KB | cano, coronha, mira, pente, trilho_lateral |
| Escopeta de cano duplo serrada | **464** (corpo 464) | 71 KB | **920** (corpo 920) | 268 KB | — |
| Carabina de assalto 5,56 | **1000** (corpo 828 + pente_padrao 48 + coronha_padrao 40 + cano_padrao 84) | 127 KB | **2072** (corpo 1556 + pente_padrao 256 + coronha_padrao 88 + cano_padrao 172) | 430 KB | cano, coronha, mira, pente, trilho_baixo, trilho_lateral |
| Fuzil de ferrolho 7,62 | **552** (corpo 540 + pente_padrao 12) | 80 KB | **1052** (corpo 1024 + pente_padrao 28) | 253 KB | cano, mira, pente |
| Fuzil semiautomático de precisão 7,62 | **1068** (corpo 860 + pente_padrao 24 + coronha_padrao 52 + cano_padrao 132) | 138 KB | **2012** (corpo 1624 + pente_padrao 56 + coronha_padrao 112 + cano_padrao 220) | 422 KB | cano, coronha, mira, pente, trilho_baixo, trilho_lateral |
| **Total das 10 armas** | | 951 KB | | 3246 KB | |

| Acessório | Leve (tri) | Alto (tri) |
|---|---|---|
| `mira_ponto` | 200 | 400 |
| `mira_holo` | 124 | 252 |
| `luneta_4x` | 420 | 836 |
| `pente_9mm_estendido` | 24 | 92 |
| `pente_9mm_estendido__submetralhadora` | 24 | 92 |
| `tambor_9mm` | 124 | 452 |
| `pente_45_estendido` | 24 | 92 |
| `pente_556_estendido` | 48 | 256 |
| `tambor_556` | 124 | 452 |
| `pente_762_estendido` | 24 | 92 |
| `pente_762_estendido__fuzil_ferrolho` | 24 | 92 |
| `extensor_tubo_12` | 84 | 180 |
| `carregador_rapido_38` | 184 | 336 |
| `silenciador_pistola` | 220 | 444 |
| `silenciador_fuzil` | 220 | 444 |
| `quebra_chamas` | 112 | 216 |
| `estrangulador_12` | 92 | 188 |
| `empunhadura_frontal` | 100 | 212 |
| `lanterna_trilho` | 168 | 340 |
| `laser_trilho` | 104 | 200 |
| `coronha_tatica` | 108 | 240 |
| arquivo | 237 KB | 663 KB |

Arma com todos os acessórios montados (visualizador, `test/armas/out/capturas.log`): Leve até 1.904 triângulos, Alto até 3.940 (carabina com
luneta + tambor + silenciador + empunhadura + laser + coronha) — **sempre 2 chamadas de desenho** com `juntar` (sem juntar: até 7).

## 4. Testes

| Teste | Como rodar | Resultado |
|---|---|---|
| Unitários (lógica, 13 testes) | `node --test test/armas/*.test.mjs` | ✅ 13/13 (`test/armas/out/unit.log`) |
| Visualizador no SwiftShader, Leve e Alto, 10 armas × (sem / com todos os acessórios) | `bash test/armas/rodar.sh capturas` (espera carga < 5, servidor próprio na 8893, mata só os próprios processos) | ✅ **215 OK / 0 FALHA**, 0 erros de console (`test/armas/out/capturas.log`) |

O que as capturas conferem: cada `.glb` carrega pelo GLTFLoader do jogo; nenhum encaixe/modelo faltando; triângulos da arma sem acessório
dentro do orçamento; juntar malhas não perde nem duplica triângulos; arma = 1 chamada sem acessório e 2 com acessórios.
Imagens: `docs/armas/VISUALIZADOR_LEVE.jpg` e `VISUALIZADOR_ALTO.jpg`. **Não testado:** nada no jogo (as armas não estão ligadas),
celular físico, desempenho com GPU real.

## 5. Encaixes (empties) e montagem

Cada `<arma>_<nivel>.glb` tem: a malha da arma (nó com o id da arma), peças padrão como filhas (`pente_padrao`, `coronha_padrao`,
`cano_padrao`, só onde existem) e empties filhos. Todos usam **o mesmo material** (1 atlas por arma).

| Empty | Para quê | Orientação (o acessório é modelado no próprio "chão") |
|---|---|---|
| `mira` | miras (em cima do trilho/ferrolho) | sem giro; acessório cresce para cima |
| `cano` | silenciador, quebra-chamas, estrangulador | sem giro; cresce para a frente (some `cano_padrao`) |
| `trilho_baixo` | empunhadura, lanterna, laser (pistolas: embaixo da armação) | 180° no eixo do cano (de cabeça para baixo) |
| `trilho_lateral` | lanterna, laser (lado direito das armas longas) | 90° no eixo do cano |
| `pente` | pentes estendidos, tambores, extensor de tubo | inclinado como o punho/poço; cresce para baixo (some `pente_padrao`) |
| `coronha` | coronha tática | cresce para trás (some `coronha_padrao`) |
| `boca` | ponto do clarão/tiro (fase 2) | — |
| `mao_direita`, `mao_esquerda` | pontos de pegada para as mãos V3 (fase 2) | — |

`acessorios_<nivel>.glb` tem um nó por acessório com a origem no ponto de encaixe; variantes por arma usam o nome
`<acessório>__<arma>` (ex.: `pente_9mm_estendido__submetralhadora`, `pente_762_estendido__fuzil_ferrolho`). O carregador rápido do
revólver não tem peça montada (`visivel: false`): só muda os números (modelo existe para o inventário/chão).

`armas_modelos.js → ModelosArmas.montar(id, cfg, { juntar })` valida a configuração, esconde a peça padrão do slot ocupado, coloca cada
acessório na matriz do empty e, com `juntar: true`, funde tudo o que tem o mesmo material: **arma montada = 2 chamadas de desenho**
(arma + acessórios), qualquer que seja o número de acessórios. No Leve troca o PBR por Lambert com a mesma textura (igual ao resto do jogo).

## 6. Pipeline do Blender (refazer os modelos)

```sh
B=<python com bpy 5.3>          # ex.: scratchpad/bpyenv/bin/python
nice -n 10 $B tools/armas/construir.py game/models/armas armas acessorios --trab /tmp/trab   # ~35 min (3 núcleos)
bash tools/armas/previa.sh /tmp/p.jpg 1 pistola_9 carabina   # prévia rápida sem assar (cores lisas)
node tools/armas/trabalhos_render.mjs docs/armas/renders_png && $B tools/armas/render.py game/models/armas docs/armas/renders_png/trabalhos.json
python3 tools/armas/folhas.py docs/armas/renders_png docs/armas
node tools/armas/tabela.mjs     # tabelas desta página, geradas dos dados
```
- `malha.py`: peças (prisma de perfil lateral com chanfro, torno, cilindro, boca oca, tira, trilho com dentes), zonas de acabamento
  (aço escuro, aço gasto, polímero, pegada pontilhada, madeira com veio, borracha, latão, vidro, serrilha…), quinas duras/lisas por ângulo.
- `modelos_pistolas.py`, `modelos_longas.py`, `modelos_acessorios.py`: os desenhos. Detalhe 0 = Leve (cilindros de 8–12 lados, sem chanfro,
  metade das ranhuras e dentes), detalhe 1 = Médio/Alto (16–24 lados, chanfros de 0,5–4 mm, todas as ranhuras e dentes do trilho).
- `construir.py`: triangula, desdobra (Smart UV), **assa no Cycles** a cor (cor da zona + desgaste nas quinas com o nó Bevel + manchas +
  sujeira nos cantos por AO + veio da madeira) e, no Alto, a **normal** (quinas arredondadas do nó Bevel + relevo das ranhuras, pontilhado do punho
  e veio), troca tudo por 1 material e exporta `.glb` (JPEG 86%, tangentes). Peças separadas (pente/coronha/cano padrão e cada acessório) são
  assadas juntas e só depois viram objetos (mesma textura).
- `render.py`: renders de conferência a partir dos `.glb` exportados (monta acessórios nos empties, como o jogo).

## 7. Plano da fase 2 (📋 nada disso existe)

1. **Inventário em grade (`hud-v2`)**: juntar `ITENS_ARMAS`, `ITENS_MUNICAO`, `ITENS_ACESSORIOS` ao `ITEMS`; arma guarda no slot
   `{ uid, cfg, carregado, tipo }`; grade da arma = `gradeFinal(id, cfg)` (silenciador alarga 1) com `girar`; tela de "montar arma"
   (arrastar acessório para o slot, `validarConfig` mostra o motivo da recusa); `desmontar` devolve os acessórios como itens;
   `ajustarAoPente` devolve as balas que não cabem; migração do save (`pistola` antiga → `pistola_9`, `municao_9mm` mantém o id).
2. **Mãos V3 (`maos-v3`)**: uma pose de empunhar por classe (pistola, revólver, smg, escopeta, fuzil) usando os empties `mao_direita`/
   `mao_esquerda` como alvo do IK; ombro na coronha para as longas; ajuste por arma só onde precisar. Arma no `vmScene` com `montar()`
   (2 chamadas) e material da cena da arma.
3. **Tiro e recarga**: `disparar`/`recarregar` do `acessorios.js` no `player.js` (substitui `this.ammo`); cadência e modo (semi/auto/bomba/
   ferrolho/dupla); recuo e dispersão por `dispersaoAtual`; zoom ao mirar (botão MIRAR contextual já decidido pelo usuário); clarão na
   `boca` (some com silenciador); barulho do `noise` = `barulho` do status; animação de recarga por tipo (pente × cartucho a cartucho, com
   interrupção); **perfuração**: o raio continua depois do 1º acerto e cada objeto vira um item de `penetrar()` usando os nomes de material
   que a destruição já usa (`materialDaPeca`, `materialPorta`, `materialMobilia`, zumbi) — sem mudar a destruição.
4. **Drop/loot na cidade**: armas raras em casas/delegacia/quartel/lojas de caça; munição comum mais frequente, perfurante/expansiva raras;
   acessórios raros; zumbis "policiais" ou "militares" (se o usuário quiser) largando itens. Tabelas no `loot.js`.
5. Testes de navegador do jogo inteiro (f1/f2/d1/d2/e1/e2, mãos e FLU2 no Redmi) e medição de chamadas/memória com a arma montada.

## 8. Fraquezas e limites (honesto)

- **Nada está no jogo.** Sem tiro, recarga, mãos segurando, inventário ou loot com as armas novas — só dados, lógica testada em node, modelos e
  visualizador. Os números de balanceamento são uma proposta no papel, **não jogada**.
- **Modelos:** formas feitas de perfis laterais extrudados — de lado ficam bem; de cima/de frente as peças são "chapadas" (laterais retas, sem
  afinar o ferrolho, sem curvas no punho). Peças pequenas (gatilho, retém, cão) são simples. Armas estilizadas, não fotorrealistas.
  O Leve tem bem menos que o orçamento (as pistolas ~500 triângulos): há espaço para detalhar mais se o visual pedir.
- **Textura:** 1 atlas por arma com Smart UV automático — sem costura planejada; densidade de pixel baixa nas armas longas no Leve (512 para ~1 m).
  Metal/aspereza são constantes no material (não há mapa de metalicidade): madeira e aço refletem igual no Médio/Alto.
- **Acessórios:** o mesmo modelo serve em várias armas (ponto vermelho em pistola e fuzil, silenciador de pistola na submetralhadora); a mira
  de ponto vermelho na pistola fica "em cima" do ferrolho (não há rebaixo cortado). A luneta no ferrolho fica no trilho curto; o pente de 7,62 do
  ferrolho é uma variante própria. A coronha tática usa a mesma forma em todas as armas.
- **Encaixes** foram conferidos em renders e capturas, não com as mãos V3 (a fase 2 pode pedir pequenos ajustes de posição).
- **Tamanho dos arquivos:** Alto ≈ 0,3 MB por arma (+ 0,7 MB os acessórios) e Leve ≈ 0,05–0,1 MB; na fase 2 carregar só a arma equipada.
- **Visualizador:** testado só no SwiftShader (sem GPU) — não mede desempenho real nem a imagem do Redmi físico.
