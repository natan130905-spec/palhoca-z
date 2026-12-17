# Pesquisa: mods gráficos de Red Dead Redemption 2 → o que dá para trazer para o Palhoça Z

> Etapa 4 (visual). Autor: agente pesquisador de gráficos, 2026-12-01. **Só pesquisa: nenhum arquivo do jogo foi alterado.**
> Legenda: ✅ verificado no código ou na fonte · 🟡 inferido / não medido · 📋 proposta.
> Os números de custo são **estimativas** (não medidas). Quem implementar deve medir (tempo de CPU por quadro, chamadas de desenho, triângulos, memória, tremida) antes e depois, no ambiente de teste do projeto.

---

## 1. Resumo em 10 linhas

1. O "visual de RDR2" vem mais da **atmosfera** (névoa de altura com cor do céu, luz difusa do céu, sombras suaves, contraste quente/frio) e da **gradação de cor** do que de texturas. Os mods mais populares mudam justamente isso: ciclo de cores do dia (timecycle), névoa, curva de tons, nitidez e AO.
2. No celular, **cada passe de tela cheia custa caro** (o GPU de celular precisa gravar a imagem na memória e ler de volta). Por isso a regra deste plano: **gradação de cor, vinheta e grão dentro da própria função de tone mapping** (sem passe extra, custo ≈ 0) — vale até no Leve.
3. Névoa de altura com cor que muda na direção do sol (como a "Exponential Height Fog" do Unreal e o artigo da Inigo Quilez) substitui a `THREE.Fog` linear atual **sem passe extra** (troca do trecho de shader `fog_fragment`). Maior ganho por custo do plano.
4. AO de tela (GTAO/SSAO), SMAA/TAA e bloom só no **Alto**. No Médio, AO **assada nas peças das casas** (cor por vértice ou faixa escura no atlas) dá 70% do efeito a custo zero por quadro.
5. A tela "não lisa" (pedido principal do usuário) tem causas **no código**, não nos gráficos — achei três (§2). Elas devem ser corrigidas **antes** de qualquer efeito novo.

---

## 2. Antes da beleza: por que a câmera não está lisa (achados no código atual) ✅ lidos no código, 🟡 efeito não medido

Isto não é gráfico, mas é o que o usuário mais sente. Entrego ao agente de câmera/laço de quadro:

| # | Onde | O que acontece | Correção proposta 📋 |
|---|---|---|---|
| C1 | `player.js` `update()` (linhas ~100–110) | O jogador lê `this.body.translation()`, que só muda **depois** de `rw.step()`. Mas `player.update(dt)` roda todo quadro e a física roda em passos fixos de 1/60 (0 a 3 passos por quadro em `main.js loop`). Num quadro **sem passo** de física (tela de 90/120 Hz, ou quadro curto), o movimento calculado é descartado e o próximo parte da posição velha → o jogador anda "aos trancos" e a câmera, que usa `np`, mostra posições que vão e voltam. Em tela de 120 Hz o jogador ainda anda mais devagar. | (a) Mover o jogador **dentro** do laço de passo fixo (um `computeColliderMovement` por passo de 1/60) e **interpolar a câmera** entre a posição do passo anterior e a atual com `alpha = acc / (1/60)` (técnica "Fix Your Timestep"); ou (b) guardar a posição própria do jogador (`this.p`) em vez de ler `body.translation()`. Opção (a) é a correta para física. |
| C2 | `main.js` `_adapt()` | A resolução dinâmica muda `setPixelRatio` + `setSize` a cada 1,5 s quando o quadro passa de 24 ms. `setSize` recria o buffer de desenho → **engasgo visível** justamente quando o jogo já está pesado, e a nitidez "pulsa". | Degraus maiores e mais raros (ex.: 3 níveis fixos), histerese de vários segundos, ou desenhar a cena num `WebGLRenderTarget` de tamanho variável e só esticar na tela (o canvas nunca muda de tamanho). |
| C3 | `ui.js` toque no `lookZone` | O olhar soma deltas de `touchmove`; os eventos chegam em ritmo diferente do quadro (às vezes 2 num quadro, 0 no outro). O filtro exponencial em `player.js` (`kl`, 22/s) ajuda, mas não elimina. | Usar `pointermove` + `getCoalescedEvents()` quando existir (fallback: evento normal) e aplicar o delta acumulado uma vez por quadro (já é assim); medir a "tremida" do ângulo da câmera por quadro antes/depois. |
| C4 | `sky.js` `update()` | `PMREMGenerator.fromScene()` cria **um alvo de renderização novo** a cada mudança de hora (~a cada 27 s num dia de 30 min) e descarta o anterior → alocação de GPU no meio do jogo (possível engasgo periódico no Médio/Alto). Three 0.170 não aceita reusar o alvo nesse método. | Usar `CubeCamera` + `WebGLCubeRenderTarget` fixo (sem PMREM) ou espalhar a atualização; ou gerar só quando o jogador estiver parado. Medir primeiro. |
| C5 | `main.js` sombras | No Alto, mapa de 2048² com `PCFSoftShadowMap` redesenhado **todo quadro** de dia. | Ver §5 item 8 (sombra atualizada a cada 2 quadros quando o sol quase não se move; cascata curta). |

Fontes: Gaffer "Fix Your Timestep" (via resumos), Chrome "Aligned input events", MDN `getCoalescedEvents`.

---

## 3. O que os mods de RDR2 mudam (o que pesquisei)

> As páginas da Nexus Mods bloquearam leitura direta (HTTP 403); usei os resumos dos buscadores, notícias e as páginas que abriram. Onde só o título/resumo foi lido, está marcado 🟡.

| Mod (tipo) | O que muda | O que aproveitamos |
|---|---|---|
| **VESTIGIA 2.0** (mod de dados, não ReShade) | Refaz o *timecycle* inteiro (tabela de cor/luz/névoa por hora e clima), transições de clima, nova paleta de névoa por hora; versões com LOD aumentado (crédito MrTorrance). 🟡 | Nossa `_sky()` já é um "timecycle" em código. Proposta: transformar em **tabela de chaves por hora × clima** (cor do céu, da névoa, do sol, intensidade do hemisfério, exposição, saturação, temperatura de cor) e interpolar. Fácil de ajustar e de testar. |
| **Visual Overhaul** (Nexus 7138) | "Iluminação melhorada e gradação de cor realista"; névoa muito melhor nos climas nebulosos; opção com LOD aumentado. 🟡 | Mesmo caminho: cor + névoa por clima. |
| **Photorealistic ReShade (DigitalDreams)** | Cores, sombras, **tone mapping** e **nitidez**; "imagem mais nítida e com mais profundidade de cor". | Tone mapping melhor + nitidez leve. |
| **Wild West 2.0** (ReShade) | Fotorrealismo: cores, HDR, sombras, equilíbrio dia/noite. 🟡 | Equilíbrio dia/noite = exposição por hora (já temos sol/lua; falta exposição). |
| **APRL** (ReShade, em andamento) | "Revisão completa de iluminação fotorrealista". 🟡 | — |
| **Simple Lighting & Color Correction** (1605) | Preset leve; comentários elogiam a noite. 🟡 | Mostra que **correção de cor simples** já dá a maior parte do ganho. |
| **Lifelike Atmosphere Visuals** (4455) | Cores que se adaptam a **cada clima**. 🟡 | Gradação por clima (sol/nublado/encoberto). |
| Presets de névoa (5093, 1356) | Névoa equilibrada, ajustes de "lente", nitidez, contraste, nova paleta de névoa. 🟡 | Cor da névoa por hora/clima. |
| **Filmic Clarity** e outros presets | CAS (nitidez adaptativa da AMD), emulação de filme (**grão**), vinheta; outros usam **MXAO** (AO de tela) + nitidez para "luz mais realista em interiores, imagem menos saturada e mais nítida". | Nitidez leve, grão quase invisível, AO. Um preset de Witcher 3 que imita RDR2 usa **vinheta sutil + leve tom azul/verde** (a "LUT" do RDR2). |
| **Increased LOD / Geometry LOD** (ex.: 3810) | Aumenta a escala de LOD (1,25–2,0). Usuários dizem que é o que mais tira o "aparecimento" de objetos; acima de 1,75 pesa. | Para nós: **transição de LOD menos visível** (troca escondida pela névoa, troca por distância com folga), não mais distância. |
| **Xtreme Grass** (5239) | Muito mais grama e plantas; derruba o fps em alguns lugares. | Grama só perto e só no Médio/Alto, instanciada. |
| **Terrain Textures Overhaul** (2189) | Troca texturas do terreno por versões melhores. | Não se aplica (nosso chão é foto de satélite; não mexer em `ground.jpg`). Possível: **textura de detalhe** repetida misturada só perto. |

### Como o RDR2 original faz a atmosfera (fontes técnicas)
- **Fabian Bauer (Rockstar), SIGGRAPH 2019 "Creating the Atmospheric World of RDR2"**: o céu é a fonte principal de luz; arte inspirada na pintura da Hudson River School (luz volumétrica, tons naturais). Espalhamento com transmitância exponencial; mapa de nuvens do mundo inteiro (2 camadas) que muda com hora e clima; **névoa de altura** guiada por um mapa de 3 canais (altura inicial, distância, densidade) que muda com hora e clima — névoa da manhã sobre a água que some durante o dia; bolsões de névoa colocados à mão; sombras cuja suavidade cresce com a distância.
- **Estudo de quadro (imgeself, 2020)**: 4 cascatas de sombra (1024² cada no Médio); **AO assada em grande escala + SSAO para detalhe**; mapa de luz visto de cima assado; cubemaps de ambiente (céu reconvolvido para reflexos); bloom de 7 níveis (método do CoD AW); TAA, bloom, desfoque de movimento, profundidade de campo; névoa e "raios de luz" volumétricos; bloom mais forte ao longe em áreas com névoa.
- **Digital Foundry (via resumos)**: o maior salto do RDR2 é **iluminação, sombreamento e pós-processamento**, não textura/terreno. Isso confirma a ordem de prioridades abaixo.

**Tradução para o nosso jogo:** a atmosfera do RDR2 = (1) névoa de altura com cor do céu e brilho na direção do sol, (2) luz do céu forte e colorida (azul em cima, quente/terra embaixo), (3) sol quente × sombra fria, (4) AO grande assada + AO pequena só no alto, (5) curva de tons suave e cor levemente dessaturada, (6) céu que define tudo (reflexos e ambiente tirados dele) — isto já temos parcialmente (Sky + PMREM no Médio/Alto).

---

## 4. Como está hoje (lido em `main.js`, `sky.js`, `materials.js`, `houses.js`) ✅

- `ACESFilmicToneMapping`, exposição 0,95 fixa (não muda com a hora).
- `THREE.Fog` **linear** (near/far por hora e clima), cor calculada em `_sky()`; o céu mistura a cor da névoa no horizonte (`uFog` em `sky.js`).
- `HemisphereLight` + 1 `DirectionalLight` (sol/lua). Médio/Alto: `scene.environment` do céu via PMREM.
- Leve: Lambert, sem sombras, sem antialias, `maxPR` 1. Médio: PBR, sombra 1024² PCF, `maxPR` 1,5. Alto: 2048² PCFSoft, `maxPR` 2. Antialias nativo (MSAA) só fora do celular.
- Casas: atlas 1024² em canvas (reboco, madeira, vidro com reflexo pintado, moldura, metal…), cor por instância (`aTint`), sem AO, sem sujeira.
- Sem `EffectComposer` (nenhum passe de pós-processamento). Disponíveis no three 0.170 (CDN): `GTAOPass`, `SAOPass`, `SSAOPass`, `SMAAPass`, `TAARenderPass`, `UnrealBloomPass`, `OutputPass`, `LUTPass`, `FXAAShader`, `VignetteShader`, `FilmPass`; tone mappings `AgX`, `Neutral`, `ACES`, e `CustomToneMapping` (✅ conferido em `node_modules/three@0.170.0`).

---

## 5. Lista priorizada (ganho visual ÷ custo) — por qualidade

Custo: **0** = sem passe e sem chamada de desenho a mais; **B** = baixo (alguns ALU por pixel); **M** = médio (um passe de tela ou mais chamadas); **A** = alto (vários passes / leitura de profundidade).
Leve = Redmi Note 11 (não pode ficar mais pesado) · Médio · Alto.

| Ordem | Técnica | Leve | Médio | Alto | Custo | Ganho | Como fazer em Three.js 0.170 |
|---|---|---|---|---|---|---|---|
| 1 | **Correções de lisura (§2: C1–C3)** | sim | sim | sim | 0 / ganha | muito alto (é a queixa do usuário) | ver §2 |
| 2 | **Timecycle por tabela** (cor céu/névoa/sol/hemisfério, **exposição por hora**, temperatura e saturação por hora × clima) | sim | sim | sim | 0 (CPU desprezível) | alto | Trocar as fórmulas soltas de `_sky()` por chaves (madrugada, amanhecer, manhã, meio-dia, tarde, pôr do sol, noite) × (sol, nublado, encoberto) e `lerp`. Exposição: `renderer.toneMappingExposure` por hora (noite mais alta para "olho adaptado", sem mudar a regra de escuridão — calibrar para o brilho médio da noite continuar ~22–25/255). |
| 3 | **Tone mapping + gradação "de graça"** (`CustomToneMapping`): AgX ou ACES, mais contraste suave, leve dessaturação, sombras frias / luzes quentes (split‑toning), **vinheta** suave e **grão** quase invisível | sim (sem grão) | sim | sim | B (≈10–20 instruções por pixel nos objetos; **sem passe**) | alto | Definir `renderer.toneMapping = THREE.CustomToneMapping` e substituir `THREE.ShaderChunk.tonemapping_pars_fragment` trocando o corpo de `CustomToneMapping(color)`: aplicar exposição → curva (AgX/ACES do próprio chunk) → saturação/temperatura/lift‑gamma‑gain por uniforms → vinheta com `gl_FragCoord.xy / uRes` → grão com hash de `gl_FragCoord + uTime`. Uniforms compartilhados: criar um objeto `GRADE` e injetar via `onBeforeCompile` só nos materiais do mundo (ou trocar o chunk global antes de compilar e atualizar uniforms por um `UniformsGroup`/referência). ⚠️ Vale por objeto: transparentes sobrepostos recebem duas vezes (aceitável se fraco); o céu (`Sky`) usa `tonemapping_fragment`, entra junto. Alternativa "certa" no Alto: `OutputPass` + `LUTPass` com LUT 32³ (passe extra). Por que não ACES puro: ACES do three escurece e satura; AgX é mais dessaturado (mais "RDR2"), Neutral (Khronos) preserva cor de textura — **testar os três em capturas**. |
| 4 | **Névoa de altura com cor do céu e do sol** | sim | sim | sim | B (substitui a névoa atual) | muito alto | Substituir `fog_pars_vertex/fog_vertex/fog_pars_fragment/fog_fragment` no `ShaderChunk` (antes de compilar) por: posição no mundo no vértice (`vFogWorld`), densidade exponencial com queda por altura (`d = a·exp(-b·(y - y0))`, integral analítica ao longo do raio — Quilez/Wenzel/UE), e **cor que fica quente na direção do sol** (`mix(corNevoa, corSol, pow(max(dot(dirVista, dirSol),0), 8))` — "directional inscattering" do Unreal). Mesmo cálculo no céu (`sky.js` já mistura `uFog` no horizonte → passar direção do sol). Por qualidade: Leve calcula no **vértice** (mais barato), Médio/Alto no pixel. Manter `scene.fog.far` usado por `updateVisibility` (a distância de corte não pode mudar sem medir). Benefício extra: esconde a troca de LOD e o limite de visão (como fazem os mods de névoa). |
| 5 | **Luz do céu (hemisfério) mais forte e colorida + sol mais quente e sombra fria** | sim | sim | sim | 0 | alto | Hemisfério: céu azul‑claro forte, chão marrom‑esverdeado (reflexo do terreno). Sol de tarde ~3500–4500 K, céu ~7000 K; à noite azul. Médio/Alto: `scene.environmentIntensity` maior e `envMapIntensity` por material (reboco fosco 0,3–0,5; vidro 1). Ajustar junto com a exposição (item 2). |
| 6 | **AO assada nas casas** (cantos, base das paredes, sob o beiral, dentro de janelas/portas) | sim | sim | sim | 0 (cor por vértice ou faixa no atlas) | alto | As peças são 14 geometrias compartilhadas: adicionar **atributo de cor por vértice** (escurecer vértices de base, cantos internos, recuo de janela) ou multiplicar no shader por `smoothstep` da altura local da peça. Base da parede escura (~0,6) até 0,8 m = "sujeira de respingo" + AO ao mesmo tempo. Também uma **sombra de contato falsa no chão**: faixa escura (decal) em volta da base de cada prédio, instanciada pelo quarteirão (1 chamada por quarteirão, ou dentro da malha do chão de LOD). |
| 7 | **Variação e sujeira nas paredes** (decalques de umidade/mofo, manchas de chuva sob janelas e beirais, pichação rara, reboco descascado) | 🟡 só no atlas | sim | sim | 0–B | alto | No atlas: 3–4 variantes de reboco com manchas verticais (escorrido) e mofo na base; escolher variante por instância (hash do id → deslocamento de UV, sem chamada nova). Médio/Alto: segundo mapa de "sujeira" em espaço do mundo (triplanar barato só em Y + X/Z) misturado por altura e por normal — evita repetição. Texturas: ambientCG CC0 ou geradas (Higgsfield/Meshy **só com autorização e teto de créditos**). Manter 1 material por tipo (não aumentar chamadas). |
| 8 | **Sombras suaves e estáveis** | — (sem sombra) | 1024², raio menor, atualizar a cada 2 quadros | 2048² com **2 cascatas** curtas (ex.: 0–25 m e 25–80 m) ou 1 cascata + suavização PCF (`shadow.radius`, `blurSamples` com `VSMShadowMap` testar) | M | médio‑alto | Já há encaixe no grid de texels (bom). Medir `PCFSoftShadowMap` × `PCFShadowMap` + `radius`. Cascata: `CSM` do three (examples/jsm/csm) custa 1 desenho da cena por cascata — só no Alto e com `shadowMap.autoUpdate=false` alternando cascatas por quadro. Sombra mais azulada vem do item 5. |
| 9 | **Janelas com reflexo falso / interior falso** | só reflexo pintado (já existe) | **reflexo do céu barato**: vidro com `envMap` do céu (já existe no Médio) + **fresnel** maior | **interior mapping** (quarto falso atrás do vidro: raio dentro de uma caixa no shader, 1 textura de cômodo) | 0–B | médio‑alto | Vidro hoje é uma faixa do atlas. Médio: no `onBeforeCompile` do material das casas, quando a região for vidro (máscara no canal B do metalness já usado), aumentar fresnel e misturar `envMap`. Alto: interior mapping (Joost van Dongen 2008) — cortinas, luz quente acesa à noite em ~10% das janelas (hash do id) = vida na cidade sem luz real. |
| 10 | **Luzes de noite** | janelas acesas via cor emissiva (0) | + **halo/sprite** nos postes (instanciado) | + 4–8 `PointLight` reais só perto (pool reaproveitado; **número fixo** para não recompilar shader) | 0 / B / M | alto à noite | Postes já têm `lampHeads` emissivos. Halo = 1 `InstancedMesh` de planos virados para a câmera com textura radial, aditivo, sem gravar profundidade. Luz no chão sob o poste: **decal circular emissivo** no chão (barato). Atenção: o número de luzes muda o shader → manter fixo e só mexer na intensidade (mesma regra já usada para sombras em `PROJECT_STATE §9`). |
| 11 | **Telhados com variação** | sim | sim | sim | 0 | médio | Cor de telha por instância (já há `aTint`): paleta realista de telhas cerâmicas (laranja queimado, marrom, cinza de fibrocimento, telha escurecida por limo), musgo/escurecimento na parte baixa da água (gradiente por UV), algumas telhas faltando (variante de peça), caixas d'água azuis/brancas (marca muito típica de SC/Brasil) e antenas — instanciadas. |
| 12 | **Nitidez** (tipo CAS) | — | — | só se houver passe (junto do AA) | M | baixo‑médio | Só faz sentido junto do SMAA/TAA no Alto (o TAA borra). No celular, a resolução dinâmica + nitidez ajuda pouco; prioridade baixa. |
| 13 | **Antialias** | nada (resolução já baixa) | FXAA (1 passe barato) **só se** já houver composer; senão nada | SMAA (`SMAAPass`) ou MSAA no render target (`samples: 4`) | M | médio no Alto | TAA (`TAARenderPass`) acumula só com câmera parada → ruim para FPS com movimento; **não recomendado**. `WebGLRenderTarget({samples:4})` + `OutputPass` dá MSAA mesmo com pós‑processo (WebGL2). |
| 14 | **AO de tela (GTAO)** | — | — | `GTAOPass` em meia resolução, poucas amostras; ou N8AO (dependência externa — evitar) | A | médio (a AO assada já cobre a maior parte) | Só no Alto e com opção de desligar. Precisa de normais/profundidade = desenha a cena de novo ou MRT → caro. |
| 15 | **Bloom** | — | — | `UnrealBloomPass` em meia resolução, limiar alto (só sol, postes, janelas à noite) | A | médio à noite | Combina com item 10. |
| 16 | **Grama/vegetação instanciada** | — | tufos só a < 25 m, 1 `InstancedMesh`, balanço no vértice | < 40 m, mais densidade | M | médio | Distribuir em canteiros, terrenos baldios e beira de calçada (pelo `map.json`, sem alterar o arquivo: só leitura). Sem colisão. Densidade por hash da posição (determinística). Cuidado com sobreposição sobre ruas e casas. |
| 17 | **Raios de sol / névoa volumétrica real** | — | — | 📋 futuro: raios de sol falsos (planos aditivos na direção do sol nas janelas/árvores), não volumétrico de verdade | A | médio | Volumétrico real (raymarching) é caro demais para WebGL no celular. |
| 18 | **Profundidade de campo, desfoque de movimento** | — | — | — | A | baixo em FPS | Não recomendado (borra, enjoa e esconde detalhe). Só DOF ao mirar, se um dia houver MIRAR. |

### Resumo por qualidade (proposta)
- **Leve (Redmi)**: itens 1, 2, 3 (sem grão), 4 (névoa no vértice), 5, 6, 7 (só atlas), 9 (como hoje), 10 (só emissivo), 11. **Nenhum passe novo, nenhuma chamada nova**. Custo novo estimado: < 0,3 ms de GPU (só instruções a mais no fragmento) 🟡 — medir. Se o tone mapping customizado custar, cair para ACES sem extras.
- **Médio**: tudo do Leve + névoa por pixel, grão, sujeira em espaço de mundo, vidro com fresnel/envMap, halos dos postes, grama < 25 m, sombra 1024² estável. Sem `EffectComposer` (ou, no máximo, 1 passe FXAA/saída se medir bem).
- **Alto**: tudo + `EffectComposer` com render target MSAA → GTAO meia resolução → bloom meia resolução → `OutputPass` (tone mapping + LUT no fim); 2 cascatas de sombra; luzes reais perto à noite; interior mapping; grama < 40 m.

---

## 6. Ordem de implementação recomendada (um commit por assunto)
1. Lisura (C1 física/câmera interpolada → medir tremida da câmera; C2 resolução dinâmica; C3 toque). Teste: tremida da posição/ângulo da câmera por quadro em tempo de jogo, quadros sem passo de física.
2. Timecycle por tabela + exposição por hora (sem mudar a regra de dia/noite; conferir c1/c2 e brilho da noite).
3. Tone mapping customizado + gradação + vinheta (+ grão no Médio/Alto). Comparação lado a lado ACES × AgX × Neutral em 4 horários.
4. Névoa de altura com espalhamento do sol (vértice no Leve, pixel no Médio/Alto) + céu coerente.
5. Hemisfério/ambiente/cores do sol.
6. Casas: AO assada + sujeira + telhados + caixas d'água + vidro (cada um seu commit). Manter destruição e colisão (as peças continuam as mesmas 14 geometrias; só cor/UV/atributos).
7. Noite: janelas acesas por hash, halos, decal de luz no chão.
8. Alto: composer (MSAA RT, GTAO, bloom, OutputPass+LUT) e cascatas.
9. Grama instanciada.

Cada passo: medir no Leve (Redmi simulado, `b4`) que **não piorou**: tempo de CPU por quadro, chamadas (`a4`: hoje Q0 ~94/79/56), triângulos, memória de texturas.

---

## 7. Riscos e cuidados
- **Recompilação de shader = engasgo**: trocar `ShaderChunk` só **antes** de criar os materiais; nunca trocar `toneMapping`, número de luzes, `fog` ou `defines` durante o jogo (mesma lição registrada no PROJECT_STATE §9). Ajustes só por uniforms.
- **Passes de tela no celular** custam banda de memória (o GPU de celular grava a imagem e lê de volta a cada passe — Arm). No Leve: zero passes.
- **LUTPass no Safari/iPhone** teve relato de listras pretas (2023) — se usado no Alto, testar no iPhone.
- **AgX** é menos saturado que ACES: trocar exige reajustar luzes (senão fica "lavado").
- O brilho da noite (~22–25/255) é regra do jogo; a exposição por hora deve manter esse valor medido no c1/c2.
- Grama e decalques não podem ganhar colisão nem entrar no save.
- Ambiente de teste sem GPU: o custo real de GPU no celular **não** é medido aqui; contar instruções/passes e confirmar no Redmi físico.
- Créditos pagos (Higgsfield/Meshy): o pedido do usuário autoriza o uso, mas este documento **não gerou nada**; quem gerar deve registrar cada geração e respeitar o teto definido pelo coordenador.

---

## 8. Fontes
**RDR2 técnico**
- Fabian Bauer, "Creating the Atmospheric World of Red Dead Redemption 2", SIGGRAPH 2019 Advances in Real-Time Rendering — slides: https://advances.realtimerendering.com/s2019/index.htm · vídeo (a partir de 1:58:00): https://dl.acm.org/doi/10.1145/3305366.3335036
- Resumo da palestra (russo, DTF): https://dtf.ru/id17412/62607-kak-v-red-dead-redemption-2-ustroeny-vizualnye-effekty
- Estudo de quadro do RDR2 (imgeself, 2020): https://imgeself.github.io/posts/2020-06-19-graphics-study-rdr2
- Disney Animation, "The Atmosphere of Raya and the Last Dragon" (cita a aproximação de espalhamento múltiplo de Bauer): https://media.disneyanimation.com/technology/publications/2021/the-atmosphere-of-raya-and-the-last-dragon.pdf
- Configurações do PC / Digital Foundry (resumos): https://www.neogaf.com/threads/red-dead-redemption-2-all-settings-explained-by-df.1510327/ · https://www.techpowerup.com/review/red-dead-redemption-2-benchmark-test-performance-analysis · https://www.tweaktown.com/news/68591/red-dead-redemption-2-vulkan-dx12-40-graphics-options-tweak/index.html

**Mods (Nexus Mods; páginas bloquearam leitura direta, usados resumos)**
- VESTIGIA: https://www.nexusmods.com/reddeadredemption2/mods/1549
- Visual Overhaul: https://www.nexusmods.com/reddeadredemption2/mods/7138
- Photorealistic ReShade (DigitalDreams): https://screenrant.com/red-dead-redemption-2-photorealistic-reshade-mod/
- Wild West 2.0: https://www.nexusmods.com/reddeadredemption2/mods/992 · APRL: https://www.nexusmods.com/reddeadredemption2/mods/142/
- Simple Lighting & Color Correction: https://www.nexusmods.com/reddeadredemption2/mods/1605/
- Lifelike Atmosphere Visuals: https://www.nexusmods.com/reddeadredemption2/mods/4455 · presets de névoa: https://nexusmods.com/reddeadredemption2/mods/5093 · https://www.nexusmods.com/reddeadredemption2/mods/1356
- Netnatural Lighting: https://www.nexusmods.com/reddeadredemption2/mods/6729
- Increased LOD (discussão): https://www.nexusmods.com/reddeadredemption2/mods/3810?tab=posts · Xtreme Grass: https://www.nexusmods.com/reddeadredemption2/mods/5239 · Terrain Textures Overhaul: https://www.nexusmods.com/reddeadredemption2/mods/2189
- Preset de Witcher 3 que imita a LUT/vinheta do RDR2: https://www.nexusmods.com/witcher3/mods/4157
- Notícia "Massive Realism Mod": https://www.invenglobal.com/articles/20184/massive-realism-mod-transforms-red-dead-redemption-2s-weather-graphics-and-performance

**Técnicas para implementar**
- Inigo Quilez, "Fog" (névoa por altura e colorida pela direção do sol): https://iquilezles.org/articles/fog/
- Unreal Engine, Exponential Height Fog (directional inscattering): https://dev.epicgames.com/documentation/unreal-engine/exponential-height-fog-in-unreal-engine
- Unity, "Atmospheric Scattering in The Blacksmith": https://unity.com/blog/technology/atmospheric-scattering-in-the-blacksmith
- three.js — tone mapping (fórum): https://discourse.threejs.org/t/tone-mapping-overview/75204 · AgX: https://discourse.threejs.org/t/is-agx-tonemapping-implemented-correctly/60609 · Khronos PBR Neutral: https://gamedev.net/news/khronos-pbr-neutral-tone-mapper-released-for-true-to-life-color-rendering-of-3d-objects-r2733
- three.js GTAOPass: https://threejs.org/docs/pages/GTAOPass.html · LUTPass no iPhone (listras): https://discourse.threejs.org/t/streaks-appear-after-postprocessing-is-enabled-on-apple-devices-iphone-macbook/55245
- Arm (pós‑processamento e banda em GPU de celular): https://community.arm.com/arm-community-blogs/b/graphics-gaming-and-vr-blog/posts/new-developer-guide-arm-mali-application-developer-best-practices · https://www.vulkan.org/user/pages/09.events/vulkanised-2025/T18-Pete-Harris-Arm-MobileBestPractices.pdf
- Passo fixo com interpolação ("Fix Your Timestep"): https://gafferongames.com/post/fix_your_timestep/ · https://jakubtomsu.github.io/posts/fixed_timestep_without_interpolation
- Entrada alinhada ao quadro: https://developer.chrome.com/blog/aligning-input-events · https://developer.mozilla.org/docs/Web/API/PointerEvent/getCoalescedEvents
- Interior mapping (Joost van Dongen, 2008): https://www.proun-game.com/Oogst3D/CODING/InteriorMapping/InteriorMapping.pdf (não aberto nesta pesquisa; referência clássica)
