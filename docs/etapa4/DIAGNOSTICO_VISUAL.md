# Diagnóstico visual — Etapa 4 (Diretor de Arte)

> 2026-12-01 · branch `etapa4-visual` · **nenhum arquivo do jogo foi alterado.**
> Legenda: ✅ medido ou lido no código · 🟡 inferido / a confirmar · 📋 proposta.
> Complementa `docs/etapa4/PESQUISA_RDR2.md` (técnicas de luz, névoa, cor e lisura). Este documento cuida do **que se vê**:
> casas, rua, céu, marcos de Palhoça e lista de recursos a gerar.

---

## 1. Resumo (10 linhas)

1. O jogo parece **"maquete de cidade"**: caixas lisas em tons pastel quase brancos, todas com a mesma janela, mesma porta, mesma faixa cinza. Falta o que torna uma rua brasileira reconhecível: **muro com portão, grade, toldo, placa, caixa d'água, fios, calha, planta, carro velho, sujeira**.
2. As cores das paredes vêm de **só 10 tons** em `map.json` (`wc`), todos com saturação 0,02–0,30 e brilho ≥ 0,87 ✅ → tudo parece branco-gelo. Casas de Palhoça têm amarelo-ouro, verde-água, salmão, azul, terracota e muito reboco cinza sem pintura.
3. O **céu é branco-acinzentado**: luminância média 234/255 e saturação 0,06 de dia ✅ (não está "estourado" — 0% de pixels ≥ 250 — está **lavado**). No pôr do sol o céu continua cinza-claro (sat. 0,09): o pôr do sol **não se percebe**.
4. **O sol anda errado** ✅ (lido em `sky.js`): nasce no **sul**, ao meio-dia fica a **oeste** e se põe no **sul**. Em Palhoça (lat. −27,6°) ele nasce a leste, passa pelo norte e se põe a oeste. Corrigir é só aparência (a regra de hora/escuridão não muda).
5. **Leve × Médio são jogos diferentes**: a cena no Leve tem luminância 80 contra 118 no Médio/Alto (−32%) ✅. No Leve as janelas não têm moldura nem grade (só no Alto há grade), e a 20 m tudo vira caixa.
6. O **chão fora da rua é a foto de satélite borrada**: manchas vermelhas (telhados fotografados) aparecem entre as casas, e a praça inicial parece um terreno baldio. É o que mais "denuncia" o jogo de perto (não mexer em `ground.jpg`; cobrir com quintal/calçada/grama 📋).
7. Telhados sem **beiral com espessura, cumeeira, calha nem rufo**: a borda do telhado é uma linha vermelha fina. Lajes com a mesma platibanda cinza em todas as casas.
8. **Nenhum marco de Palhoça aparece.** Do ponto inicial, olhando a Igreja Matriz (a 130 m), vê-se só caixas genéricas ✅ (foto `praca_dia`). A rua comercial (Caetano Silveira de Matos) parece residencial.
9. À noite o brilho da cena fica em ~24,8/255 (regra 22–25 ✅), mas **janelas são buracos pretos**, sem nenhuma luz acesa; 18–20% da imagem fica preto puro.
10. Proposta: **kit de casas brasileiro** (8 tipos, paleta de 24 cores em famílias, 15 detalhes instanciados), **9 marcos** (Igreja Matriz, Praça 7 de Setembro com relógio de sol, Mercado Público, ViaCatarina, loja com estátua, Bombeiros, Estádio, escola, postos) + **Morro do Cambirela no horizonte** + **placa da BR-101**. Custo estimado: ~70–90 créditos Higgsfield em texturas + 4 marcos por imagem→3D (~150 créditos), dentro do saldo de 235 (§7).

---

## 2. Ferramenta de capturas (✅ implementada e executada)

`test/etapa4/capturas.mjs` — reprodutível, não altera o jogo.

```sh
node test/etapa4/capturas.mjs antes 0,1,2 844x390,915x412 > test/etapa4/out/capturas_antes.log 2>&1
# depois das mudanças:
node test/etapa4/capturas.mjs depois 0,1,2 844x390,915x412 > test/etapa4/out/capturas_depois.log 2>&1
# só uma tomada: node test/etapa4/capturas.mjs teste 0 844x390 praca_dia
```

- Servidor próprio (porta `PZ_PORT` ou 8771), `chromium.launch()` sem opções, CDN do three/rapier servido localmente.
- Para o laço real e chama `G.loop()` com relógio sintético (16,67 ms). Para cada tomada fixa **hora, clima (sol, cobertura 0,3), tempo das nuvens, posição, direção e inclinação da câmera**; espera as colisões do setor; 30 quadros sem desenho + 3 com desenho; lê o canvas na mesma tarefa (sem HUD).
- Zumbis escondidos e parados; resolução dinâmica desligada (pixel ratio = máximo da qualidade: 1 / 1,5 / 2). Contexto de celular (toque, `isMobile`, sem MSAA, como no aparelho).
- **Reprodutibilidade verificada**: duas execuções da mesma tomada (Leve, 844×390) deram números idênticos (lum 134,8, contraste 81,8).
- Tempo: 36 imagens em 16 min (Leve ~30 s por tela; Médio/Alto 2,5–5 min). Nenhum erro no console.

| Tomada | Onde (mundo x, z) | Hora | Câmera |
|---|---|---|---|
| `praca_dia` | Praça 7 de Setembro, ponto inicial (176,2; −1,6) | 10h | olhando a Igreja Matriz (49,4; −37,8) |
| `rua_casas` | rua residencial com 12 casas a < 30 m (−104,4; 95,4) | 15h | ao longo da rua |
| `fachada` | mesmo ponto | 10h | casa mais próxima (−103,4; 107,5), 12 m, câmera +0,12 rad |
| `comercio` | Rua Caetano Silveira de Matos (275,3; −41,6) | 11h | rumo ao Mercado Público |
| `por_do_sol` | rua de casas | 17h36 | na direção do sol (conta do `sky.js`) |
| `noite_lanterna` | rua de casas | 21h | ao longo da rua, lanterna ligada |

Medidas (pixels sRGB 0–255 da imagem final): **lum** = luminância média Y′ (Rec.709); **contraste** = desvio-padrão de Y′; p5–p95; **sat** = saturação média (HSV); **colorido** = índice Hasler–Süsstrunk; **céu %** = parte da imagem que é céu (máscara: céu escondido + fundo magenta); **céu estourado** = céu com Y′ ≥ 250; **cena** = mesmas medidas sem o céu; chamadas de desenho e triângulos (cena + arma).
Saída: imagens em `docs/etapa4/img/antes/` (36 JPG, resolução interna do jogo), números em `test/etapa4/out/capturas_antes.json`.

⚠️ Limites: ambiente sem GPU (SwiftShader). O "tempo de desenho" medido (1–8 ms) **não vale** como custo real de celular — só chamadas, triângulos e número de texturas são comparáveis. Câmera fixa: não mede tremida (isso é o `flu1_laco.js` de outro agente).

---

## 3. Antes (imagens)

Comparação Leve / Médio / Alto em 844×390 (as de 915×412 estão em `img/antes/` e dão os mesmos números ±1%).

**Praça inicial, 10h** — praça parece terreno baldio (satélite borrado), céu branco, nenhum sinal de igreja.
![praça](img/antes_praca_dia_Q012.jpg)

**Rua de casas, 15h** — caixas pastel, mesma janela, mesma faixa cinza, muro da mesma cor da casa, sem fios/plantas/carros na calçada.
![rua](img/antes_rua_casas_Q012.jpg)

**Fachada de perto, 10h** — reboco bom no Médio/Alto; porta e janela únicas; telhado sem beiral visível; mancha vermelha do satélite entre as casas; no Leve sem moldura nem grade.
![fachada](img/antes_fachada_Q012.jpg)

**Rua comercial, 11h** — nenhuma loja aparente (sem toldo, placa, porta de aço visível de longe); parece bairro residencial.
![comércio](img/antes_comercio_Q012.jpg)

**Pôr do sol, 17h36** — o "sol" está atrás das casas ao **sul**; céu cinza-claro; luz quase neutra.
![pôr do sol](img/antes_por_do_sol_Q012.jpg)

**Noite com lanterna, 21h** — brilho dentro da regra; janelas pretas; nenhum poste visível aceso neste trecho; estrelas boas.
![noite](img/antes_noite_lanterna_Q012.jpg)

### Números (844×390; tabela completa com 915×412 em `capturas_antes.json`)

| Tomada | Q | Lum | Contraste | Sat | Céu % | Céu lum / sat | Cena lum | Cena sat | Preto % | Chamadas | Triângulos |
|---|---|---|---|---|---|---|---|---|---|---|---|
| praça | Leve | 134,8 | 81,8 | 0,14 | 35 | — | 80,8 | 0,18 | 0,2 | 82 | 273 mil |
| praça | Médio | 162,6 | 62,8 | 0,14 | 35 | 234 / 0,06 | 123,8 | 0,18 | 0 | 147 | 620 mil |
| praça | Alto | 162,2 | 63,1 | 0,14 | 35 | — | 123,4 | 0,18 | 0 | 245 | 1.267 mil |
| rua | Leve | 113,9 | 72,8 | 0,17 | 23 | — | 80,7 | 0,20 | 0,7 | 85 | 257 mil |
| rua | Médio | 142,7 | 62,2 | 0,20 | 23 | — | 118,2 | 0,23 | 0 | 160 | 631 mil |
| rua | Alto | 142,3 | 62,6 | 0,20 | 23 | — | 117,6 | 0,23 | 0 | 226 | 995 mil |
| fachada | Leve | 110,3 | 68,8 | 0,20 | 21 | — | 79,6 | 0,23 | 1,7 | 84 | 258 mil |
| fachada | Médio | 139,7 | 56,3 | 0,22 | 21 | — | 116,6 | 0,26 | 0 | 163 | 623 mil |
| comércio | Leve | 113,8 | 76,7 | 0,19 | 25 | — | 77,3 | 0,23 | 0,3 | 85 | 243 mil |
| comércio | Médio | 144,4 | 63,8 | 0,20 | 25 | — | 117,9 | 0,23 | 0 | 169 | 664 mil |
| pôr do sol | Leve | 76,1 | 54,5 | 0,20 | 9 | — | 61,6 | 0,21 | 1,8 | 88 | 269 mil |
| pôr do sol | Médio | 97,4 | 50,6 | 0,26 | 9 | 222 / 0,09 | 85,1 | 0,27 | 0 | 170 | 649 mil |
| noite | Leve | 23,1 | 15,7 | 0,43 | 23 | — | 24,8 | 0,35 | 19,9 | 82 | 246 mil |
| noite | Médio | 23,0 | 15,5 | 0,43 | 23 | — | 24,7 | 0,35 | 18,0 | 141 | 565 mil |
| noite | Alto | 22,8 | 15,3 | 0,43 | 23 | — | 24,4 | 0,35 | 18,1 | 185 | 869 mil |

Céu estourado (Y′ ≥ 250): **0% em todas as 36 imagens**. Memória: Leve 52 geometrias / 10 texturas; Médio 103 / 23; Alto 123 / 23.

**Leitura dos números**
- Saturação da cena 0,18–0,26 de dia = imagem quase sem cor (uma rua brasileira ensolarada fotografada fica em ~0,30–0,45 🟡 referência de fotos, não medida aqui).
- Céu de dia com lum 234 e sat 0,06: **azul quase inexistente**; névoa linear muito perto (`fog.near` = 15–35% da distância de visão) achata o fundo.
- **Leve 32% mais escuro que Médio** na mesma hora (Lambert + intensidades diferentes em `main.js _sky`). As duas qualidades deveriam ter o mesmo "clima" de cor.
- Pôr do sol: contraste 50 e sat 0,26 — parece dia nublado, não fim de tarde.
- Noite: 24,8 está na regra; o problema é a **falta de pontos de luz** (janelas, postes visíveis), não o brilho médio.
- Leve já desenha 243–273 mil triângulos e 82–88 chamadas: há folga para detalhe **dentro das peças existentes**, não para chamadas novas.

---

## 4. O que deixa o jogo feio (por ordem de impacto)

| # | Problema | Onde (código) | Evidência | Correção 📋 | Custo Leve |
|---|---|---|---|---|---|
| 1 | Paleta de paredes: 10 tons pastel lavados, sem reboco cru, sem tijolo | `map.json` `wc` (não mexer) → **reinterpretar em `houses.js`** (cor nova por hash do id, ignorando `wc`) | HSV: S 0,02–0,30, V 0,87–0,96 | paleta de 24 cores em famílias (§6.2) | 0 |
| 2 | Céu branco, névoa linear perto, pôr do sol sem cor | `main.js _sky`, `sky.js` | céu lum 234 sat 0,06; pôr do sol sat 0,09 | timecycle por tabela + névoa de altura (PESQUISA_RDR2 itens 2–4); `rayleigh`/`turbidity` por hora | 0 |
| 3 | Trajetória do sol errada (nasce/põe ao sul, meio-dia a oeste) | `sky.js update()` (`sunDir`) | lido no código | leste→norte→oeste com inclinação de 27,6° S; mesma `el` (mesmo horário de escuro) | 0 |
| 4 | Satélite borrado no chão (manchas de telhado vermelhas, praça "baldia") | `materials.js` ground (não mexer em `ground.jpg`) | fotos `fachada`, `praca_dia` | **quintal/lote**: piso cimentado ou grama dentro do muro + calçada até o muro + praça com piso/grama/canteiros (geometria por cima, sem colisão) | +1 chamada por quarteirão no Médio; no Leve dentro da malha do chão de LOD 🟡 medir |
| 5 | Repetição: 1 janela, 1 porta, faixa cinza em todas | `houses.js` `makeTemplates`, `buildAtlas` | todas as fotos | 3 variantes de janela/porta no atlas, escolha por instância (deslocamento de UV por `instanceColor` ou atributo) | 0 chamadas |
| 6 | Telhado sem beiral/cumeeira/calha; laje sempre igual | `houses.js` telha `tile`, `flat` | fotos `fachada` | beiral com testeira (faixa de madeira/fibrocimento) embutido na peça `tile` da borda; cumeeira; caixa d'água azul em 60% das lajes e 30% dos telhados | triângulos +; 0 chamadas se dentro das peças |
| 7 | Rua sem vida: sem fios visíveis, placas, lixeiras, árvores na calçada, carros na frente das casas | `roads.js` (postes/fios existem) | fotos `rua_casas`, `comercio` | ver kit §6.4 | instanciado, só Médio/Alto acima de 25 m |
| 8 | Comércio irreconhecível | `genBuilding` `isShop` | foto `comercio` | toldo + placa + porta de aço aberta/fechada + produtos na calçada | 0–1 chamada |
| 9 | Leve sem moldura/grade e LOD a 20 m | `makeTemplates` (`mid`, `hi`), `world.js lodDist [20,40,70]` | Leve × Médio | grade e moldura **pintadas no atlas** no Leve (0 triângulos); caixa distante com janela pintada já existe — melhorar a textura `wallFar` com cor da casa | 0 |
| 10 | Noite sem luz nas janelas | atlas vidro, `world.js` | foto `noite` | ~12% das janelas acesas por hash (emissivo quente no vidro), postes com halo (PESQUISA_RDR2 item 10) | 0 (emissivo no atlas) |
| 11 | Leve mais escuro e frio que Médio | `main.js _sky` (ramos `STD`) | cena 80 × 118 | calibrar hemisfério/sol do Lambert para a mesma luminância média do Médio (±10%) | 0 |
| 12 | Sem marcos de Palhoça | — | foto `praca_dia` | §5 | ver §5 |

---

## 5. Pontos de referência de Palhoça (escolhidos)

Critério: o jogador precisa **se orientar** (ver de longe ou reconhecer de perto) e **reconhecer a cidade**. Posições de `game/data/landmarks.json` e pegadas de `map.json` (✅). Descrições visuais: 🟡 — as buscas na web não trouxeram fotos/descrições confiáveis da Igreja Matriz e do Mercado; **pedir ao usuário 1–2 fotos de cada marco principal** (ou autorizar consulta ao Street View) antes de gerar. Como pedido: não precisa ser igual.

| # | Marco | Mundo (x, z) | Pegada em `map.json` | Ideia visual simples | Como fazer | Prioridade |
|---|---|---|---|---|---|---|
| 1 | **Igreja Matriz Senhor Bom Jesus de Nazaré** (Av. Barão do Rio Branco, 203) | (49,4; −37,8) | prédio #12, `church`, 1.353 m² (OSM real) ✅ | igreja católica clara com **torre alta com relógio/cruz**, escadaria e portas grandes de madeira, adro na frente. Visível de longe (torre ≥ 25 m) | corpo pelo kit (paredes destrutíveis); **torre + frontão = modelo 3D** decorativo (imagem→3D) com colisor de caixa | 1 |
| 2 | **Praça 7 de Setembro** + **Quadrante Solar** (relógio de sol) | (196,6; −15,6) / (174,9; −18,9) — ponto inicial | área livre (sem prédio) ✅ | piso de paver/petit-pavê, canteiros com grama, **árvores grandes**, bancos, postes de praça, relógio de sol no centro, ponto de táxi (134,5; −41,0) | geometria simples + 1 modelo 3D pequeno (relógio de sol, ~3 mil triângulos) | 1 |
| 3 | **Mercado Público de Palhoça** (revitalizado em 2021, "arquitetura açoriana") | (321,3; −84,1) | prédio #51, 139 m² ✅ | casarão açoriano: fachada na calçada, **portas e janelas altas em arco com moldura colorida**, beiral, telhado de 4 águas, bancas (peixaria, café) | kit "casa açoriana" (§6) + placa "MERCADO PÚBLICO" | 1 |
| 4 | **Eixo comercial** — R. Caetano Silveira de Matos / Av. Barão do Rio Branco (Lojas Americanas 277,3; −25,2 · Supermercado Imperatriz 268,1; 13,4 · bancos 221,9; 40,2 e 133,9; 71,5) | ao redor de (260; −40) | vários | **sobrados com loja embaixo**, toldos, placas grandes, portas de aço, faixa amarela na calçada, moto/bicicleta | só kit (§6): tipo "sobrado misto" obrigatório num raio de 120 m da praça | 1 |
| 5 | **Shopping ViaCatarina** | (−173,6; −431,9) | prédio #0, 20.761 m² (OSM real) ✅ | caixa enorme com **fachada de vidro e painéis**, letreiro alto genérico "SHOPPING", estacionamento com carros | kit "galpão/comercial grande" + painel de fachada (textura) + letreiro; ponto de saque grande | 2 |
| 6 | **Loja de departamentos com réplica de estátua** (Havan, OSM) | (25,6; −308,2) | prédio #23, `retail`, 2.502 m² ✅ | caixa branca/azul de loja grande + **réplica da Estátua da Liberdade** no estacionamento (marco muito conhecido da região; **sem nome/logotipo da empresa**) | estátua = modelo 3D (imagem→3D, ~12 mil triângulos), visível de longe | 2 |
| 7 | **Corpo de Bombeiros Militar** | (8,4; 245,9) | ocupado por casa gerada (#1331, 100 m²) 🟡 conferir pegada OSM | prédio **vermelho e branco**, 2–3 portões grandes de garagem, **torre de treino**, caminhão (prop) | kit + torre (caixas) + textura vermelha | 2 |
| 8 | **Estádio Renato Silveira** | (462,3; −24,8) | `stadium` #70 + 3 `grandstand` ✅ | gramado, arquibancadas de concreto, **4 torres de refletor** (acesas à noite = farol de orientação) | geometria simples + torres instanciadas | 2 |
| 9 | **Escola Estadual Gov. Ivo Silveira** | (−102,0; 29,8) | prédio #63, `school`, 3.096 m² ✅ | escola pública de SC: muro com grade, pátio, **quadra coberta** (arco metálico), pintura institucional (bege/verde), placa | kit + quadra (geometria simples) | 3 |
| 10 | **Postos de combustível** (Agripino 165,6; −397,2 · Caminho do Mar 40,9; −373,4 · Ultra −312,5; −12,5) | — | casas geradas ocupam parte 🟡 | **cobertura** sobre bombas, loja de conveniência, totem de preço (sem bandeira de marca) | 1 modelo de cobertura reutilizado (instância), destrutível como peça | 3 |
| H | **Morro do Cambirela** (1.043–1.052 m, Serra do Tabuleiro) | fora do mapa, ao **sul/sudoeste** 🟡 conferir direção | — | silhueta de montanha verde-escura com topo de capim, sempre no horizonte → **referência de direção** | faixa de horizonte no céu (`sky.js`: textura panorâmica com alfa ou silhueta procedural), 0 chamadas extras se desenhada no shader do céu | 1 |
| B | **BR-101** (Rod. Gov. Mário Covas), oeste do mapa | linha (−350; 130) → (−600; 540) | ruas `motorway` ✅ | **placa verde** "Florianópolis / Porto Alegre", defensas, passarela | 2–3 placas instanciadas | 3 |

Notas
- Os prédios OSM reais (#12 igreja, #0 ViaCatarina, #23 loja, #63 escola, #51 mercado) **já têm pegada correta**: o marco reaproveita a pegada e as paredes do kit (destrutíveis, mesma colisão) e só **acrescenta** peças decorativas. A torre da igreja e a estátua são objetos à parte com colisor de caixa simples (não destrutíveis no começo — decidir com o usuário).
- Igreja Luterana (105,0; 157,6, `church` 451 m²) e Capela N. S. do Parto (495,4; −480,4) podem receber a versão simples do kit "igreja" (frontão + torre baixa) sem modelo 3D.

---

## 6. Kit de casas brasileiro (proposta 📋)

### 6.1 Princípios
- **Mesmas peças, mesma destruição**: as 14 geometrias de `makeTemplates` continuam sendo a base (paredes em placas, telhas, lajes, oitões, muro). A variação entra por **atlas, cor por instância, variantes de peça (mesmo tamanho de colisor)** e **detalhes decorativos sem colisão**.
- Detalhe decorativo (calha, toldo, placa, caixa d'água, ar-condicionado, plantas) é **filho da peça onde está preso**: some quando a peça quebra (lista `deco` por chunk → `count`/matriz zerada). Sem física própria.
- Leve: detalhes **pintados no atlas** + no máximo 3 tipos de detalhe 3D muito baratos (caixa d'água, toldo, placa) **dentro das peças de parede/laje** (mesma chamada). Médio/Alto: detalhes instanciados por quarteirão (1 chamada por tipo, só < 40/60 m).

### 6.2 Paleta (24 cores em famílias, saturação 0,25–0,55; escolha por hash do id do prédio, nunca igual ao vizinho de pegada)
| Família | Peso | Cores (sRGB aprox.) |
|---|---|---|
| Reboco cru / cinza cimento (sem pintura) | 15% | #a9a59c, #b8b2a6, #8f8c86 |
| Branco/gelo sujo | 12% | #e8e2d4, #d9d3c3 |
| Amarelos (ouro, creme, mostarda) | 18% | #e2b84c, #edd28a, #c9a24a, #f0d9a0 |
| Verde-água / menta / verde-musgo | 14% | #8fc4b4, #a7d3c2, #6f8f6a |
| Salmão / rosa / pêssego | 12% | #e5a58a, #e8b9a6, #d98c7a |
| Azuis (céu, colonial) | 10% | #8fb3d9, #4f7fae, #a9c6de |
| Terracota / ocre / laranja queimado | 9% | #c2703f, #b5653a, #d9894e |
| Tijolo à vista (região própria do atlas, não tinta) | 6% | — |
| Moldura/barra (cor de contraste: branco, cinza-escuro, a cor da família mais escura) | — | por casa |
Telhas: colonial cerâmico (laranja #b8613a ±, escurecida por limo na parte baixa), **fibrocimento cinza** (#9a9a94, 30% das casas simples e galpões), telha esmaltada escura (5%).

### 6.3 Tipos (escolha pela pegada, andares, `k` e distância da praça)
| Tipo | Quando | O que muda |
|---|---|---|
| A. Casa térrea colonial | 1 andar, < 120 m², 4 lados | telhado 2 águas (existe) + **beiral com testeira**, muro com portão de ferro, 40% com área (varanda) frontal com pilares |
| B. Casa de laje com platibanda | 1–2 andares | platibanda com **pingadeira**, caixa d'água azul visível, escada externa em 20% |
| C. Sobrado | 2 andares, residencial | **sacada com guarda-corpo** (grade ou vidro) no 2º andar, janela de veneziana, garagem com portão basculante |
| D. Loja térrea | `isShop` | **toldo** (lona listrada/lisa, metal), **placa** sobre a porta (atlas de letreiros inventados), porta de aço (aberta/fechada/meio aberta), produtos na calçada |
| E. Sobrado misto (loja + casa) | 2 andares a < 120 m da praça ou em `primary/secondary` | térreo tipo D, 2º andar tipo C — **assinatura do centro de Palhoça** |
| F. Prédio 3–4 andares | `apartments`, F ≥ 3 | sacadas, ar-condicionado split nas fachadas, caixa d'água/reservatório na cobertura, portaria com grade |
| G. Galpão | `warehouse`, `industrial`, áreas > 600 m² | fibrocimento ondulado, portão de aço grande, platibanda com letreiro |
| H. Casarão açoriano | 15 prédios mais perto da praça/mercado | sem recuo (na calçada), portas e janelas altas com **moldura colorida em contraste**, telhado de 4 águas, beiral, cores fortes (azul colonial, amarelo, rosa) |

### 6.4 Detalhes (15) e onde valem
| Detalhe | Leve | Médio | Alto |
|---|---|---|---|
| grade de janela (ferro) | pintada no atlas | 3D (existe só no Alto) | 3D |
| moldura/peitoril | pintada | 3D | 3D |
| beiral com testeira + cumeeira | 3D (na peça de telha da borda) | 3D | 3D |
| calha + condutor | — | 3D | 3D |
| caixa d'água de fibra azul | 3D (cilindro 12 lados) | 3D | 3D |
| antena / parabólica | — | 3D | 3D |
| ar-condicionado split | — | 3D (fachada F) | 3D |
| toldo de loja | 3D (caixa inclinada) | 3D | 3D |
| placa de loja | 3D (1 quad, atlas de letreiros) | 3D | 3D |
| portão de ferro / grade do muro | pintado no muro | 3D | 3D |
| varanda com pilares | 3D (peças do kit) | 3D | 3D |
| plantas (vaso, arbusto, bananeira, palmeira) | — | ≤ 25 m | ≤ 40 m |
| fios entre postes | existe (`roads.js`) | + fios para as casas | + |
| relógio de luz, número, interfone | pintado | pintado | pintado |
| sujeira/umidade/limo e pichação rara | atlas (variante) | atlas + mundo | atlas + mundo |

### 6.5 Regras de variação
- Tudo determinístico por **id do prédio** (semente própria, como móveis/loot): mesma cidade em todas as partidas e no multiplayer futuro.
- Vizinhos de pegada (distância < 3 m) não repetem família de cor nem tipo de porta.
- 1 em cada 6 casas "malcuidadas": reboco descascado, mais limo, portão enferrujado (variante de atlas).
- Janelas: 3 modelos (2 folhas de correr com grade, veneziana, basculante de vidro canelado); portas: 3 (madeira, alumínio branco, ferro com vidro).
- Lojas: placa e toldo sorteados de listas fechadas; nomes **inventados** (ex.: "Mercadinho Bom Preço", "Ferragem Central", "Padaria Açoriana") — sem marcas reais.

---

## 7. Recursos a gerar e custo (📋 nada foi gerado)

Saldo consultado agora (consulta gratuita): **Higgsfield 235,63 créditos** (plano Plus). Meshy direto: saldo **não consultado** (exige login no CLI) — a confirmar.
Cotações Higgsfield (gratuitas, 2026-12-01): `gpt_image_2` 1k **média = 1,25 cr**, **alta = 3,5 cr**; `meshy_v7_image_to_3d` com textura, 15 mil polígonos = **38 cr**; `tripo_p2_image_to_3d` com textura, 15 mil faces = **34 cr**.

**Antes de gastar:** texturas genéricas tileáveis (reboco, tijolo, telha cerâmica, fibrocimento, concreto, metal ondulado) existem **grátis (CC0) no ambientCG** — usar essas primeiro. Créditos só para o que é **brasileiro/específico** e não existe livre.

### 7.1 Texturas / folhas de atlas (Higgsfield `gpt_image_2`, 1024², qualidade alta)
| # | Recurso | Qtde | Créditos |
|---|---|---|---|
| T1 | Folha de **janelas brasileiras** (correr com grade, veneziana alumínio, basculante canelado) frontal, sem perspectiva | 2 | 7 |
| T2 | Folha de **portas e portões** (madeira, alumínio, ferro com vidro, portão de garagem basculante, portão de ferro de muro) | 2 | 7 |
| T3 | **Letreiros de lojas inventados** (8 placas por folha, texto em português) | 2 | 7 |
| T4 | **Toldos** de lona (listrado verde/branco, azul, vermelho, amarelo) e lona desbotada | 1 | 3,5 |
| T5 | **Reboco envelhecido** para tingir (cinza neutro: liso, chapisco, com manchas de umidade, descascado) — se o ambientCG não bastar | 2 | 7 |
| T6 | **Fachada açoriana** (moldura de janela/porta em arco, cunhal) frontal | 1 | 3,5 |
| T7 | **Morro do Cambirela** — faixa panorâmica (horizonte, fundo transparente ou céu chapado para recorte) | 2 | 7 |
| T8 | Painel de fachada de **shopping** (vidro + ACM) e de **loja grande** | 1 | 3,5 |
| T9 | Decalques: pichação leve, cartazes, sujeira de escorrido | 1 | 3,5 |
| — | Reserva para refazer (~40%) | — | ~20 |
| | **Subtotal texturas** | 14 + reserva | **~70 (teto 90)** |

### 7.2 Marcos 3D (imagem de referência `gpt_image_2` alta 3,5 cr → imagem→3D; alvo ≤ 15 mil triângulos, textura 1024²)
| # | Marco | Caminho | Créditos |
|---|---|---|---|
| M1 | Torre + frontão da Igreja Matriz | ref. 3,5 + tripo_p2 34 | 37,5 |
| M2 | Réplica de estátua (loja de departamentos) | ref. 3,5 + tripo_p2 34 | 37,5 |
| M3 | Relógio de sol da praça + banco/poste de praça (1 folha com 2 objetos → 2 gerações) | 2 × 37,5 | 75 (ou procedural: 0) |
| M4 | Cobertura de posto com bombas | ref. 3,5 + tripo_p2 34 | 37,5 (ou procedural: 0) |
| | **Subtotal se M1+M2 por imagem→3D e M3/M4 procedurais** | | **75** |
| | **Se tudo por imagem→3D** | | **~190** |

Recomendação de orçamento total: **teto 160 créditos** (texturas ≤ 90 + marcos M1 e M2 ≤ 75), deixando ~75 de reserva. Mercado, Bombeiros, Estádio, Escola, ViaCatarina, postos e praça: **procedurais pelo kit** (destrutíveis, leves, sem crédito).
Riscos da geração imagem→3D: prédio sai "derretido" (bom para estátua, ruim para arquitetura — por isso só torre/frontão); a malha precisa de redução para ≤ 15 mil e de textura 1024 (`gltf-transform` local, gratuito) e de **KTX2/WebP** para não pesar no Redmi. Cada geração deve ser registrada (data, modelo, créditos, prompt, arquivo) num `docs/etapa4/REGISTRO_GERACOES.md`.

### 7.3 Orçamento de desempenho (regra da etapa)
- **Leve (Redmi Note 11): igual ou mais leve que hoje** — hoje 82–88 chamadas e 243–273 mil triângulos nas tomadas. Kit no Leve: só atlas + detalhes dentro das peças (0 chamadas novas); marcos com 1 LOD simples (≤ 3 mil triângulos) além de 60 m; texturas novas **dentro do atlas 1024²** (sem textura nova no Leve).
- Médio/Alto: até +1 chamada por tipo de detalhe por quarteirão visível; marcos com textura própria 1024² (+4 texturas no total).
- Medir com `capturas.mjs depois` (chamadas, triângulos, texturas) + `test/audit` a4/b4 (custo no celular simulado).

---

## 8. Ordem sugerida para a equipe

1. **Sem crédito, maior ganho**: paleta nova (§6.2) + trajetória do sol + céu/névoa/timecycle (PESQUISA_RDR2) + calibrar Leve = Médio. Medir com `capturas.mjs`.
2. **Kit sem crédito**: beiral/cumeeira, caixa d'água, toldo/placa (com letreiros provisórios desenhados em canvas), variantes de janela/porta no atlas, lotes/quintais e piso da praça.
3. **Marcos procedurais**: Igreja (corpo), praça, Mercado açoriano, eixo comercial, estádio (refletores), Bombeiros.
4. **Com crédito (após aprovação do teto)**: T1–T9, depois M1 e M2.
5. Noite: janelas acesas por hash, halos dos postes, refletores do estádio.

## 9. O que está implementado × planejado
- ✅ Implementado e executado: `test/etapa4/capturas.mjs`; 36 imagens "antes" + 6 folhas de comparação em `docs/etapa4/img/`; medidas em `test/etapa4/out/capturas_antes.json`.
- 🟡 A confirmar: aparência real da Igreja Matriz, do Mercado e dos Bombeiros (pedir fotos ao usuário), direção do Cambirela a partir do centro, pegada dos Bombeiros e dos postos no OSM, saldo do Meshy.
- 📋 Planejado: todo o §4 (correções), §5 (marcos), §6 (kit), §7 (geração). Nenhum crédito gasto.

## 10. Fontes
- Código: `game/js/houses.js`, `sky.js`, `main.js` (`_sky`, `loop`, `_adapt`), `materials.js`, `roads.js`, `world.js` (`lodDist`); dados `game/data/map.json`, `landmarks.json`.
- Mercado Público de Palhoça reinaugurado em 24/04/2021, "preserva traços da cultura e arquitetura açoriana": https://acontecendoaqui.com.br/comunicacao/prefeitura-de-palhoca-reinaugura-neste-sabado-24-o-mercado-publico-municipal/
- Paróquia Senhor Bom Jesus de Nazaré, Av. Barão do Rio Branco, 203, Centro: https://arquifln.org.br/site/wp-content/uploads/2023/03/Palhoca-Centro.pdf · histórico da freguesia (1882): https://biblioteca.ibge.gov.br/visualizacao/dtb/santacatarina/palhoca.pdf
- Palhoça (ruas centrais, Casa da Cultura): https://pt.wikipedia.org/wiki/Palhoça · Morro do Cambirela (1.043–1.052 m, granito/basalto, Mata Atlântica até ~800 m, capim acima): https://pt.wikipedia.org/wiki/Morro_do_Cambirela · Commons: https://commons.wikimedia.org/wiki/Category:Palhoça
- Técnicas de atmosfera/mods RDR2: `docs/etapa4/PESQUISA_RDR2.md`.
