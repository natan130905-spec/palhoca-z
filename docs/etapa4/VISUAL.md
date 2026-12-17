# Etapa 4 — Qualidade gráfica (artista técnico): atmosfera, kit de casas e marcos de Palhoça

> 2026-12-01 · branch `etapa4-visual` (sem push) · ponto de restauração: tag `restauracao-pre-visual-etapa4` +
> `/home/user/palhoca-z-backups/restauracao-pre-visual-etapa4.tgz`.
> Legenda: ✅ implementado e testado · 🟡 implementado, teste parcial/limitado · 📋 planejado (não existe no código).
> Base: `PESQUISA_RDR2.md` (ideias dos mods de luz do RDR2), `DIAGNOSTICO_VISUAL.md` (o que deixava o jogo feio),
> `RECURSOS.md` (texturas e modelos gerados). Nenhum código de mod foi copiado, só as ideias.

## 1. Resumo
- **Atmosfera** (todas as qualidades, sem passe de tela e sem chamada nova):
  - névoa de altura com brilho quente na direção do sol;
  - gradação de cor e vinheta leve (grão só no Médio/Alto);
  - céu mais azul no alto;
  - sol no caminho certo (nasce a leste, passa ao norte, se põe a oeste);
  - Morro do Cambirela no horizonte sul;
  - exposição por hora;
  - Leve calibrado para ficar parecido com o Médio.
- **Kit de casas brasileiro** sem chamada nova:
  - atlas novo com fotos geradas: reboco, tijolo, 4 janelas, 4 portas, toldos, letreiros, telha colonial e fibrocimento;
  - paleta de 24 cores por prédio, muros de cor própria, beiral com testeira e sombra assada na base;
  - lojas com porta de aço, letreiro e toldo;
  - janelas acesas à noite.
  - A estrutura das casas é a mesma: colisão, quebra, LOD, mesas e loot idênticos (g1/g2/h1/i1 aprovados).
- **Marcos 3D**: Igreja Matriz, réplica de estátua, relógio de sol, 3 postos, 4 refletores do estádio e caminhão dos Bombeiros.
  - Carregam só perto do jogador, têm colisão simples e aparecem no diagnóstico.
- **Desempenho**:
  - a4 Leve: 86/74/61 chamadas (antes 95/85/58) e 272/193/179 mil triângulos (antes 307/227/210).
  - a4 Médio: 162/176/120 chamadas (antes 160/197/113; o teto era +15%).
  - CPU do Leve igual (FLU2 Redmi: lógica p50 1,4 ms, antes 1,5).
- **Créditos**: nenhum gasto nesta parte (os recursos já tinham sido gerados, ver `RECURSOS.md`).

## 2. Antes | depois (montagens)
Cada montagem tem 3 linhas (Leve, Médio, Alto), com ANTES à esquerda e DEPOIS à direita, na tela 844×390 (resolução interna do jogo).
- Ferramenta: `test/etapa4/capturas.mjs`, com a mesma hora, clima, lugar e câmera.
- As tomadas `igreja`, `estatua` e `loja` são novas. O "antes" delas foi tirado do código da tag de restauração, numa cópia temporária (`git worktree`) já removida.

**Rua de casas, 15h**: paleta e reboco novos, janelas variadas, muro de outra cor, céu azul.
![rua](img/antes_depois/rua_casas_antes_depois.jpg)

**Fachada de perto, 10h**: janelas de correr com grade, veneziana, basculante e colonial; porta de alumínio; tijolo; reboco cru com mofo.
![fachada](img/antes_depois/fachada_antes_depois.jpg)

**Rua comercial, 11h**
![comércio](img/antes_depois/comercio_antes_depois.jpg)

**Loja do kit**: porta de aço, letreiro inventado e toldo listrado. Nenhuma chamada nova, porque estão dentro da peça.
![loja](img/antes_depois/loja_antes_depois.jpg)

**Pôr do sol, 17h36**: o sol agora se põe a oeste, com brilho quente na névoa. A câmera olha para o sol, então a direção da tomada mudou junto.
![pôr do sol](img/antes_depois/por_do_sol_antes_depois.jpg)

**Noite, 21h, com lanterna**: cerca de 30% das janelas acesas, brilho médio dentro da regra.
![noite](img/antes_depois/noite_lanterna_antes_depois.jpg)

**Praça 7 de Setembro, 10h**: céu e cor. Nesta direção, a 130 m, a igreja fica escondida atrás das casas.
![praça](img/antes_depois/praca_dia_antes_depois.jpg)

**Igreja Matriz vista da Av. Barão do Rio Branco**
![igreja](img/antes_depois/igreja_antes_depois.jpg)

**Réplica de estátua** no estacionamento da loja grande. Atrás dela aparecem toldos e um letreiro do kit.
![estátua](img/antes_depois/estatua_antes_depois.jpg)

Imagens soltas: `img/depois/` (27) e `img/antes/` (36 + 9 das tomadas novas).
Números: `test/etapa4/out/capturas_depois.json` e `capturas_antes_extra.json`.

## 3. Números das capturas (844×390, antes → depois)
Brilho de 0 a 255 (Y′ Rec.709). Saturação média HSV. Chamadas e triângulos são da cena mais a arma, num quadro.

| Tomada | Qual. | Brilho da imagem | Brilho da cena (sem céu) | Saturação da cena | Céu brilho / saturação | Chamadas | Triângulos (mil) |
|---|---|---|---|---|---|---|---|
| praca_dia | Leve | 134,8 → 135,5 | 80,8 → 92,4 | 0,18 → 0,21 | 234 / 0,06 → 217 / 0,06 | 82 → 67 | 273 → 213 |
| praca_dia | Médio | 162,6 → 141,8 | 123,8 → 103,7 | 0,18 → 0,26 | 234 / 0,06 → 214 / 0,07 | 147 → 137 | 620 → 535 |
| praca_dia | Alto | 162,2 → 141,3 | 123,4 → 103,1 | 0,18 → 0,26 | 234 / 0,06 → 214 / 0,07 | 245 → 193 | 1267 → 705 |
| rua_casas | Leve | 113,9 → 112,4 | 80,7 → 82,7 | 0,2 → 0,26 | 224 / 0,10 → 211 / 0,09 | 85 → 87 | 257 → 246 |
| rua_casas | Médio | 142,7 → 114,1 | 118,2 → 85,9 | 0,23 → 0,36 | 224 / 0,10 → 208 / 0,10 | 160 → 161 | 631 → 578 |
| rua_casas | Alto | 142,3 → 114 | 117,6 → 85,7 | 0,23 → 0,36 | 224 / 0,10 → 208 / 0,10 | 226 → 210 | 995 → 706 |
| fachada | Leve | 110,3 → 112,4 | 79,6 → 88,6 | 0,23 → 0,26 | 230 / 0,08 → 205 / 0,09 | 84 → 91 | 258 → 264 |
| fachada | Médio | 139,7 → 121,8 | 116,6 → 101,3 | 0,26 → 0,26 | 230 / 0,08 → 202 / 0,11 | 163 → 171 | 623 → 616 |
| fachada | Alto | 139,2 → 121,8 | 115,9 → 101,2 | 0,26 → 0,26 | 230 / 0,08 → 202 / 0,11 | 220 → 214 | 941 → 715 |
| comercio | Leve | 113,8 → 102,1 | 77,3 → 61,9 | 0,23 → 0,34 | 225 / 0,09 → 225 / 0,04 | 85 → 74 | 243 → 213 |
| comercio | Médio | 144,4 → 118,6 | 117,9 → 84,7 | 0,23 → 0,41 | 225 / 0,09 → 223 / 0,05 | 169 → 175 | 664 → 657 |
| comercio | Alto | 143,7 → 118,4 | 117,1 → 84,5 | 0,23 → 0,41 | 225 / 0,09 → 223 / 0,05 | 240 → 224 | 1067 → 772 |
| por_do_sol | Leve | 76,1 → 108,3 | 61,6 → 72,8 | 0,21 → 0,21 | 222 / 0,09 → 202 / 0,10 | 88 → 102 | 269 → 284 |
| por_do_sol | Médio | 97,4 → 98,6 | 85,1 → 60,6 | 0,27 → 0,37 | 222 / 0,09 → 198 / 0,10 | 170 → 180 | 649 → 616 |
| por_do_sol | Alto | 97,1 → 98,4 | 84,7 → 60,4 | 0,28 → 0,37 | 222 / 0,09 → 198 / 0,10 | 239 → 225 | 1004 → 684 |
| noite_lanterna | Leve | 23,1 → 23,1 | 24,8 → 24,3 | 0,35 → 0,37 | 17 / 0,69 → 19 / 0,64 | 82 → 80 | 246 → 222 |
| noite_lanterna | Médio | 23 → 23,6 | 24,7 → 24 | 0,35 → 0,41 | 17 / 0,69 → 22 / 0,62 | 141 → 87 | 565 → 274 |
| noite_lanterna | Alto | 22,8 → 23,4 | 24,4 → 23,7 | 0,35 → 0,41 | 17 / 0,69 → 22 / 0,62 | 185 → 109 | 869 → 334 |
| igreja | Leve | 122,2 → 132,8 | 82,1 → 111,4 | 0,14 → 0,2 | 230 / 0,08 → 209 / 0,10 | 83 → 85 | 254 → 267 |
| igreja | Médio | 152,8 → 140,2 | 124,2 → 121,9 | 0,21 → 0,23 | 230 / 0,08 → 206 / 0,11 | 205 → 176 | 811 → 680 |
| igreja | Alto | 152,2 → 140,1 | 123,4 → 121,8 | 0,21 → 0,23 | 230 / 0,08 → 206 / 0,11 | 266 → 256 | 1210 → 913 |
| estatua | Leve | 173,2 → 160,3 | 68,4 → 91,1 | 0,28 → 0,37 | 228 / 0,08 → 202 / 0,15 | 67 → 69 | 180 → 211 |
| estatua | Médio | 183,4 → 158,2 | 98,1 → 92,7 | 0,22 → 0,41 | 228 / 0,08 → 198 / 0,17 | 146 → 153 | 467 → 521 |
| estatua | Alto | 183,4 → 158,2 | 98 → 92,7 | 0,22 → 0,41 | 228 / 0,08 → 198 / 0,17 | 219 → 247 | 800 → 800 |
| loja | Leve | 93,1 → 66,5 | 82,7 → 56,5 | 0,22 → 0,36 | 226 / 0,09 → 198 / 0,06 | 64 → 71 | 186 → 235 |
| loja | Médio | 124,8 → 73,5 | 116,8 → 64,1 | 0,18 → 0,48 | 226 / 0,09 → 196 / 0,07 | 160 → 162 | 650 → 641 |
| loja | Alto | 124,7 → 73,3 | 116,8 → 63,9 | 0,18 → 0,48 | 226 / 0,09 → 196 / 0,07 | 219 → 212 | 971 → 737 |


Leitura:
- **Céu**: ficou menos branco (234 → 202–217).
- **Cena**: a saturação subiu de 0,18–0,23 para 0,21–0,36 de dia, e mais nas lojas.
- **Médio e Alto**: estavam lavados (cena com brilho de 116–124) e agora ficam em 86–122, com mais contraste de cor. Leve e Médio ficaram próximos (rua: 83 × 86).
- **Noite**: 23,1 / 23,6 / 23,4 (regra 22–25 ✅).
- **Noite no Médio/Alto**: 141 → 87 e 185 → 109 chamadas porque, à noite, a sombra só é redesenhada 1 vez a cada 4 quadros (regra antiga). Nessa captura não houve passe de sombra, então não comparar.
- **Pôr do sol**: a câmera agora olha para oeste (o sol mudou de lugar). Por isso chamadas e brilho não são comparáveis um a um.
- **Tomada `fachada` no Leve**: 84 → 91 chamadas. É um quadro só e o a4 (abaixo) é a medida oficial.
- **Triângulos**: caíram em quase todas as tomadas do Médio/Alto, porque a grade e o caixilho 3D viraram foto no atlas.
- **Tomadas com marco**: o modelo soma triângulos (igreja +13 mil no Leve).

## 4. O que foi feito, arquivo por arquivo

### 4.1 Atmosfera — `game/js/atmos.js` (novo), `sky.js`, `main.js` ✅
| Ideia (mods de RDR2 / palestra de Bauer) | Como ficou no jogo | Leve | Médio/Alto |
|---|---|---|---|
| Névoa de altura com cor do céu e brilho do sol (Lifelike Atmosphere, presets de névoa, RDR2 original) | troca dos trechos `fog_*` do three antes de compilar: névoa exponencial a partir de `fog.near`, mais fina no alto (prédios altos e topo de árvore aparecem), mistura com uma cor quente na direção do sol (s⁸). O limite `fog.far` continua igual (corte da visão). | no **vértice** (2 valores por vértice) | por pixel |
| Gradação de cor / LUT dos presets ReShade (Visual Overhaul, Photorealistic) | função `pzGrade` no fim do trecho de névoa de **todos** os materiais e do céu: saturação +16% de dia (+26% na hora dourada), contraste +6%, sombras levemente frias e luzes quentes | sim (≈ 12 instruções, sem passe) | sim |
| Vinheta | escurece até 28% nos cantos | sim | sim |
| Grão de filme | ±1,1% | — | sim |
| Timecycle / exposição por hora | exposição 0,95 (Leve) e 0,86 (Médio/Alto) de dia; sobe à noite (0,99 / 1,14) para manter 22–25/255 | sim | sim |
| Céu | turbidez 3, rayleigh 2,2; no alto do céu, mais saturação e −22% de brilho (céu azul em vez de branco); horizonte claro e quente | sim | sim |
| Sol no lugar certo | `sunDirAt(tod)`: leste → norte → oeste. A altura (`el`) é a mesma conta de antes, então os horários de claro e escuro e a regra de dia e noite não mudaram (c1/c2 aprovados) | sim | sim |
| Luz do céu e do sol | Leve: hemisfério 0,42 + 1,45 × dia (antes 0,85) e sol 2,15 (antes 1,7), para chegar perto do Médio. Médio/Alto: hemisfério 0,3 + 0,35 × dia, reflexo do céu 0,18 + 0,14 (antes 0,2 + 0,2). Luz que volta do chão mais quente | sim | sim |
| Morro do Cambirela (`tex/br/cambirela_horizonte.webp`) | desenhado **dentro do shader do céu** (0 chamadas), ao sul, ~46° de largura e ~6° de altura, azulado pela distância, escuro à noite. No Leve a textura é reduzida à metade | sim | sim |

Regra seguida: nada recompila durante o jogo. Os valores vão por uniforms compartilhados.
- Truque usado: o three não clona objetos simples ao montar os uniforms, então um único objeto `ATM` vale para todos os materiais.
- Grão e névoa por pixel são escolhidos uma vez, pela qualidade, antes do primeiro material.

### 4.2 Kit de casas — `game/js/houses.js`, `world.js`, `materials.js` ✅
- **Atlas novo** (o layout em `R`): reboco neutro (clareado 20%), tijolo à vista, 4 janelas, 4 portas, 4 toldos, 8 letreiros, telha colonial, fibrocimento, azulejo, além das regiões antigas.
  - Leve: 1024², como antes (mesma memória).
  - Médio/Alto: a cor em 2048² (o dobro de detalhe) e as outras folhas em 1024². Normais das telhas, do tijolo e do reboco também no Médio/Alto.
  - As fotos são liberadas depois de montar o atlas.
- **Variante por código dentro da cor da instância**: a cor de cada peça vira `cor + 2 × código`.
  - O vértice separa a cor (tinta) do código, que escolhe a variante do atlas. Canal r: reboco ou tijolo / telha colonial ou fibrocimento. Canal g: janela ou porta. Canal b: toldo × 8 + letreiro.
  - Custo: **0 texturas, 0 atributos por instância, 0 chamadas.** As peças continuam sendo as 14 geometrias compartilhadas.
- **Por prédio** (`houseStyle`, semente pelo id, sem usar o `rnd` do gerador):
  - paleta de 24 cores em 8 famílias, com 6% de tijolo à vista e 1 em 6 casas "malcuidada";
  - janela e porta sorteadas (colonial e porta açoriana são mais comuns a menos de 160 m da praça ou do Mercado);
  - telhado colonial em 3 tons, escurecido ou de fibrocimento;
  - muro: metade da cor da casa, metade cimento ou branco;
  - toldo e letreiro da loja.
- **Peças**:
  - janela com a foto no vão (o Leve ganhou grade e caixilho pintados sem triângulos) e moldura de relevo no Médio/Alto;
  - **beiral com testeira** clara nas bordas da telha;
  - **sombra assada** na base das paredes térreas e do muro (cor por vértice) e escurecido na base de cada andar (atlas);
  - **vitrine com toldo** inclinado de lona (2 faces);
  - **porta de aço com letreiro** na platibanda;
  - folha da porta com foto.
- **Janelas acesas à noite**: cerca de 30% das janelas e vitrines, sorteadas pela posição da peça, com emissivo quente no material das casas (`HOUSE_GLOW`, de 0 de dia a 1 à noite). Nenhuma luz de verdade.
- **Correção de um erro antigo** (achado agora): a tinta por peça nunca funcionava.
  - Causa: a troca da linha `vColor *= instanceColor` era feita num `#include` ainda não expandido.
  - Efeito: vidro, madeira e metal também eram tingidos pela cor da casa. Agora só reboco e telha recebem a tinta.
- **Esfera de recorte justa** nas malhas das casas: a esfera padrão usa a maior escala em todos os eixos e, com o toldo saindo da parede fina, ficava cerca de 5× maior.
  - Isso reduziu as chamadas do Leve e do Médio no a4.
  - O LOD não mudou: a3 deu a mesma troca a 140 m e 260 m, e o mesmo raio de bloco, 87.
- **Igual ao de antes** (conferido): colisores (`COLLIDERS`, `HOLES`), quebra (`FRACT`, quadrados), apoio e desabamento, LOD (20/40/70 m), mesas, loot e baús.
  - Os quadrados da quebra herdam reboco ou tijolo.

### 4.3 Marcos 3D — `game/js/marcos.js` (novo), `main.js`, `player.js`, `diag.js`, `tools/etapa4_marcos/lugar.mjs` ✅/🟡
| Marco | Onde (x, z) | Como | Colisão |
|---|---|---|---|
| Igreja Matriz (`igreja_matriz.glb`) | prédio real #12 do `map.json` (centro 63,3; −33,7) | o modelo **envolve** o prédio do kit, com escala pela caixa da pegada real (1,85 × 1,45 × 1,98), fachada para a Av. Barão do Rio Branco; as paredes do kit continuam dentro (portas, mesas, loot e quebra iguais) | a do kit |
| Réplica de estátua | (89,2; −317,5), ao lado da loja grande #23 | 35 m de altura | caixas da malha (pedestal) |
| Relógio de sol | (174,9; −18,9), Praça 7 de Setembro | ×1,3 | 1 caixa |
| Postos de combustível (3) | (201,8; −404,6) · (50,5; −341,8) · (−322,6; −24,9) | 1 InstancedMesh, ×1,4 em x/z | caixas (bombas e pilares) |
| Refletores do estádio (4) | cantos do estádio #70, virados para o campo | 1 InstancedMesh | caixa do poste |
| Caminhão dos Bombeiros | (7,7; 253,9) | ×1,25 | caixas |

- **Lugar**: `lugar.mjs` procura, a partir do ponto real, um retângulo livre de prédio, rua + calçada + muro, árvore e carro. Não havia área livre de 19 × 34 m perto da Matriz, por isso a igreja envolve o próprio prédio.
- **Carga**: cada arquivo carrega quando o jogador fica a menos de min(alcance, visão + 110 m) e é liberado 90 m além disso (geometria, textura e colisores). Fica visível só dentro da visão.
  - No Leve, a largada baixa só a igreja e o relógio (~1,6 MB).
- **Desenho**: 1 chamada por arquivo visível. Leve com Lambert, Médio/Alto com PBR e sombra.
- **Colisão**: caixas tiradas da própria malha (grade de 0,75 m com os triângulos na altura do corpo, 0,2–1,9 m, juntadas em retângulos), num corpo fixo à parte.
  - Fora dos setores, do save e da quebra. Não são destrutíveis: o tiro só faz faísca.
- **Nome**: entram no diagnóstico (rótulos flutuantes, lista de teletransporte "Marco 3D" e "o que está na mira").
- **Bússola da HUD**: 📋 não alterada (mexer na HUD pede f1/f2/f3 de novo).

## 5. Testes (um por vez, log em `test/audit/out/visual/`; todos terminaram com código 0 e sem erro no console)
| Teste | Resultado | Antes (referência) |
|---|---|---|
| a1 cena (Médio) | 14 modelos de peça compartilhados, 2.158 malhas com o material das casas, 73 geometrias e 24 texturas na GPU | 73 / 23 (rodado na tag) |
| a3 LOD (Médio) | troca 140 m simplificado e 260 m oculto (igual); detalhe perto 92,5 mil triângulos | 109,5 mil |
| a4 chamadas Leve (praça/bairro/borda) | **86/74/61** chamadas · **272/193/179** mil triângulos | 95/85/58 · 307/227/210 |
| a4 Médio | **162/176/120** · 608/519/469 mil | 160/197/113 · 663/724/554 (teto +15% = 184/226/130 ✅) |
| a4 Alto | **233/241/146** · 871/753/556 mil | 258/245/159 · 1.278/1.048/903 |
| b2 colisões (Leve) | **0 erros** em todas as etapas (início, 5 teleportes, parede quebrada carregando, corrida) | 0 |
| b4 celular simulado | teleporte 4 quadros a 30 fps e 2 a 60 fps; maior fatia 13,1 / 6,6 ms; correndo 3 / 2 quadros segurado | 4 / 2; 13,4 / 6,7; 4 / 1 |
| c1 dia e noite (Médio) | falhas: [] (fases, horários, lua > 20°, noite não custa mais que o dia, salvar/continuar) — rodado de novo depois do ajuste de exposição | — |
| c2 dia e noite no Redmi | 4/4 ok | — |
| g1 mesas | falhas: [] (todas as construções com mesa, dentro das casas novas) | — |
| g2 circulação | 5/5 ok: **3.989 mesas idênticas às da v11**, 0 construções com área inacessível | igual |
| h1 loot | 19 ok, falhas: [] | — |
| i1 baús (PC) | falhas: [] (1 chamada dos baús, validação 0,05–0,08 ms) | — |
| i2 baús no Redmi | falhas: [] | — |
| f1 HUD Redmi | 35 ok, falhas: [] | 35/35 |

**Custo de CPU no Leve**, FLU2 Redmi Leve normal (60 Hz de jogo, 3.600 quadros), log em `test/etapa4/out/visual/`, comparado com o "depois" da fluidez:

| Medida | Depois da fluidez | Agora |
|---|---|---|
| lógica p50 / p95 / p99 | 1,5 / 2,7 / 4,2 ms | 1,4 / 2,8 / 4,2 ms |
| CPU total média | 2,24 ms | 2,25 ms |
| envio do desenho, média | 2,30 ms | 2,36 ms |
| chamadas, mediana | 13 | 13 |
| triângulos, mediana | 67 mil | 67 mil |
| lixo por quadro | — | 368 KB |

O pior quadro, de 47 ms, foi um pico conhecido da física (Rapier, 45 ms), sem colisor novo.

Limites (não esconder):
- 🟡 Sem GPU: SwiftShader. O custo de GPU no celular **não foi medido**.
  - O Leve ganhou ≈ 12 instruções por pixel (gradação e vinheta) e a névoa por vértice. O Médio/Alto ganhou a névoa por pixel e o grão.
  - Falta medir no Redmi físico.
- 🟡 A igreja tem partes do modelo (escadaria e beiral) fora do prédio do kit, sem colisão: dá para atravessar a escada. Por dentro se vê o interior do kit (o modelo só tem faces de fora).
- 🟡 O atlas de 2048² no Médio/Alto soma cerca de 16 MB de GPU na cor. Não foi medido num iPhone.
- 🟡 A posição real do Cambirela (sul, levemente a leste) não foi confirmada.
- 🟡 Os marcos baixam cerca de 0,5–1 MB cada na primeira vez (sem compressão meshopt).
- 🟡 Barra de janela: no Leve, a janela térrea continua sem barra (como antes) para não somar triângulos. No Médio/Alto tem barra.

## 6. Próximos passos sugeridos
- 📋 Ferramenta "Ajuste Visual" (`PEDIDO_FERRAMENTA_GRAFICA.md`): os controles já existem como uniforms (`ATM` em `atmos.js`, `HOUSE_GLOW`). Falta só o painel.
- 📋 Medir no Redmi Note 11 físico (fps e temperatura) com Leve, e no iPhone com Médio.
- 📋 Alto: bloom e SMAA com `EffectComposer` (pesquisa, itens 13–15). Não foi feito aqui para não mexer no laço de desenho junto com a fluidez.
- 📋 Quintais e piso da praça sobre o satélite; caixas d'água e antenas (precisam de malha nova = +1 chamada por quarteirão no Médio).
- 📋 Mercado Público com azulejo e arco açoriano (a região `azulejo` já está no atlas, mas sem peça que use).
- 📋 Versões leves (2–3 mil triângulos) dos marcos para o Leve, se o Redmi pedir.

## 7. Como repetir
```sh
cd /home/user/palhoca-z-etapa4
node test/serve.mjs   # ou PZ_PORT=8772 node test/serve.mjs
CAP_EXTRA=1 node test/etapa4/capturas.mjs depois 0,1,2 844x390 > test/etapa4/out/capturas_depois.log 2>&1
python3 -I tools/etapa4_recursos/montagem.py "$PWD" antes depois 844x390 docs/etapa4/img/antes_depois
cd test/audit && ./out/visual/rodar.sh    # regressões a4×3, a1, a3, b2, b4, c1, c2, g1, g2, h1, i1, i2, f1 (porta 8772)
```
