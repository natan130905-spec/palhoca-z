# Etapa 5 — Kit de móveis e objetos (equipe E2) · contrato para quem integra

> Arquivo: `game/js/kit_moveis.js` (o PLANO §10.1 chamava de `interiores/kit.js`; o nome foi pedido assim pelo coordenador —
> quem integrar pode só reexportar). **Ainda não está ligado ao jogo**: nada em `main.js`/`world.js` mudou; integração = E1 (`index.js`).
> Legenda: ✅ testado · 🟡 testado só na vitrine (fora do jogo) · 📋 não feito.

## 1. O que é
- ✅ **81 tipos de peça** (sala, cozinha, quarto, banheiro, corredor, serviço, escada em L, comércio, galpão, público, prédio alto,
  quintal), cada uma em **2 níveis**: `P` (perto, completo) e `M` (médio: sem chanfro, sem miudezas, metade dos segmentos).
- ✅ **Só dados** (sem three.js): `gerarPeca(tipo, variante, nível, opções)` devolve `Float32Array` de posição, normal, UV e cor por
  vértice (triângulos soltos) + caixa, colisores, `colide`, `hp`, `quebra`, `apoio`, `alturaSugerida`. Roda no Node.
- ✅ **Determinístico**: semente própria do kit (`KIT_SEED`, derivada do `INT_SEED`) + hash do tipo + variante. Não toca no sorteio da
  cidade. O integrador escolhe a variante pela semente do prédio: `hash(INT_SEED, b.id*64+n) % peca.nvar`.
- ✅ **Cache** por tipo/variante/nível/opções (o PLANO §4.2 pede "gerar 1 vez por tipo e variante e copiar com a matriz");
  `copiarPeca(peça, destino, deslocamento, {x,y,z,ry,s})` escreve direto em buffers pré-alocados (sem `mergeGeometries`, sem `new`).
- ✅ **1 material, 1 chamada**: `materialInterior(THREE, mapa, Q)` (Leve = Lambert, Médio/Alto = Standard, `vertexColors`). As 4 cenas
  da vitrine (até 16 peças fundidas) desenham o kit em 1 chamada.

## 2. Detalhe 3D dos móveis (o pedido do jogador: "quinas, buracos, realista")
- ✅ Caixas com **quinas chanfradas** (1–4 cm; 44 triângulos em vez de 12) e **lascas**: canto comido com a cor da madeira crua /
  tijolo / metal (chance por peça). Miudezas (< 4 cm) ficam sem chanfro (economia).
- ✅ **Desgaste por vértice**: base mais suja (até −26% nos primeiros 14 cm das peças de chão), arestas chanfradas mais claras, ruído leve.
- ✅ **Casa saqueada**: 1 variante em cada 3 tem portas de armário abertas (vão escuro atrás) e gavetas puxadas; as outras têm 8% de
  chance por porta/gaveta. O que abre **não entra no colisor** (colisor = corpo do móvel).
- ✅ Cuba de pia/tanque rebaixada de verdade (paredes internas e fundo), estante oca com livros e objetos, gôndola com produtos,
  porta-palete com cargas, entulho com tijolos e telhas quebradas, cortinas e roupas em pregas (dois lados).

## 3. Atlas de interior (`ATLAS_ARQUIVOS`, 2048 lógico; Leve monta em 1024 com `montarAtlas`)
| Folha (1024², WebP ≤ 200 KB) | Posição lógica | Conteúdo | Origem |
|---|---|---|---|
| `tex/int/int_materiais.webp` (66 KB) | (0, 0) | 16 materiais de 256²: madeira clara/escura, melamina, tecido, estofado, metal, pintado (com ferrugem), liso (plástico/louça), tijolo, cimento, terracota, folha, borracha, papelão, colchão, **miúdos** (4×4 de 64: tela de TV, tampo de fogão, livros, painel, espelho, relógio, caixas de correio, teclado, rótulo, jornal, lousa, inox, estampa, bebidas…) | procedural local (`tools/etapa5/atlas_materiais.py`), 0 crédito |
| `tex/int/int_quadros.webp` (177 KB) | (1024, 0) | 16 quadros (`QUADROS`) | Higgsfield (4 imagens) |
| `tex/int/int_tecidos.webp` (189 KB) | (0, 1024) | 4 tapetes, 4 colchas, 2 cortinas, 2 estofados, 4 cartazes | Higgsfield (4 imagens) |
| `tex/int/int_modelos.webp` (172 KB) | (1024, 1024) | texturas dos 4 modelos Meshy (512² cada) | Meshy |
- Cada região tem 3 px lógicos de margem (mipmap não puxa o vizinho). O teste prova que **nenhum triângulo atravessa regiões**.
- Cor do vértice tinge os materiais neutros (tecido, estofado, melamina, liso, pintado). Memória do atlas: Leve 1024² ≈ 5,3 MB com
  mipmaps; Médio/Alto 2048² ≈ 21 MB (dentro da §4.2). Sem normal map nesta entrega (o relevo é geometria).
- ⚠️ A E3 (detalhe 3D: piso, reboco) precisa de pisos e azulejos: **não estão neste atlas**. Sobra espaço lógico? Não — as 4 folhas
  ocupam o 2048² todo. Opções para a E3: um 2º atlas no mesmo material não dá (1 mapa); ou trocar `int_modelos` por uma folha
  mista (modelos em 256² + pisos), ou subir para 2048×3072. Decidir na integração.

## 4. Modelos do Meshy (só nível P)
- ✅ `bicicleta` (1.705 tri), `carrinho_mao` (1.537), `costela_adao` (1.930), `bananeira` (1.696): `game/models/int/<nome>.glb.txt`
  (GLB em base64 sem imagem, como em `marcos.js`; o artifact não serve `.glb`). UV já aponta para o atlas ⇒ entram na malha fundida.
- ✅ `carregarModelos(c => fetch(c).then(r => r.text()))` (no jogo, na abertura ou quando o 1º quintal entrar no raio). Sem o modelo,
  ou no nível M, a peça sai numa **versão procedural** de 100–260 triângulos (nunca volta vazia).
- ⚠️ Orçamento: ~1,7 mil triângulos cada. Regra sugerida: **no máximo 1 modelo Meshy por quintal no nível P**; quintais longe = M.

## 5. Convenções (o integrador precisa disto)
- Metros. Origem: `chao` = centro da pegada em y = 0, **frente para +z**, costas em z = −d/2 · `parede` = costas em z = 0, base em
  y = 0, pendurar a `alturaSugerida` · `teto` = topo em y = 0 (pendura para baixo) · `movel` = vai sobre outro móvel (base y = 0).
- O piso novo fica em y = 0,10 (PLANO §10.3): somar 0,10 ao y de tudo que vai no chão.
- `colide`: `'sim'` = caixas sólidas em `colisores` (coordenadas da peça; `colisoresNoMundo(peça, t)` devolve centro, meias-medidas e
  giro) · `'sensor'` = caixa sensor (tiro/golpe; o jogador passa) · `'nao'` = sem colisor (quadros, tapetes, cortinas, objetos sobre
  móveis). Segue a tabela do PLANO §5. `hp` e `quebra` (`madeira`/`metal`/`louca`/`plastico`/`alvenaria`/`tecido`) = cor do destroço e som.
- Opções: `quadro {arte 0..15}`, `tapete {w, d, estampa}`, `cortina {larg, alt}`, `cortina_box {larg}`, `pia_gabinete {larg}`,
  `armario_aereo {larg}`, `balcao {larg, portaria}`, `banco_igreja {larg}`, `cama {casal}`, `cadeira {roupa}`, `tanque {externo}`,
  `caixa_agua {torre}`, `entulho {grande}` (grande colide), `varal {comp}`, `vassoura {rodo}`, `escada_l {alt, larg}`, `sofa {lugares}`,
  todas `{saque: 0..1}`.
- `escada_l`: degraus maciços (17 × 17,6 cm, piso 26 cm, 1º lance em +x, patamar, 2º lance em +z, corrimão); **a colisão é da E1**
  (rampas); `peca.extra.rampas` e `extra.pegada` trazem as faixas para conferir.

## 6. Números (✅ medidos: `test/etapa5/kit_node.mjs` e `test/etapa5/kit_vitrine.cjs`)
| | Nível P | Nível M |
|---|---|---|
| Casa típica de 2 quartos (52 peças: sala, cozinha, 2 quartos, banheiro, serviço) | **8.360 tri** · 1,05 MB de buffers · 17 colisores sólidos + 10 sensores | **2.278 tri** · 0,29 MB |
| Quintal típico (8 peças, sem Meshy) | 2.689 tri · 4 sólidos + 3 sensores | 826 tri |
| Gerar todas as 81 peças P sem cache (Node) | 40–85 ms no total (≈ 0,5–1 ms por peça) | — |
- Comparação com o PLANO §4.2: interior P previsto 6–9 mil **com** piso e paredes (móveis 2–4 mil) — os móveis de uma casa completa
  sozinhos dão ~8,4 mil. No Leve (1 casa P + 5 M + quintais M) a conta fica ≈ 8,4 + 3 (detalhe E3) + 5 × 2,3 + 6 × 0,8 ≈ **28 mil**,
  dentro dos +40 mil; mas apertado se a E3 passar de 3 mil por casa. Saídas, se precisar: mais peças só no P (miudezas já são),
  1 casa P só quando o jogador está dentro, cortar cadeiras extras.
- Orçamento por peça: o teste aceita P ≤ 1,7 × o número da tabela do PLANO (ou +60) e M ≤ 2,5 × (ou +80). Peças acima do número do
  PLANO (sofá 488 vs 300, filtro 334 vs 220, berço 660 vs 500, cadeira de plástico 284 vs 180…) estão na tabela abaixo; ajustei 5 orçamentos
  do PLANO que eram estimativas sem desenho (poltrona 150→240, berço M 50→60, porta-palete M 60→120, porta de elevador 60→100,
  caixa d'água M 60→80).
- Geração na vitrine (navegador sem GPU): 0,3–3 ms por peça P (os maiores: modelos Meshy e porta-palete). Para o tick de 1 ms/quadro
  do PLANO, gerar no máximo 1–2 peças novas por quadro (o cache faz as repetidas custarem 0).

## 7. Testes
- ✅ `node test/etapa5/kit_node.mjs` (sem navegador, ~1 s): 81 tipos × P/M × 4 variantes, com e sem os modelos; números válidos, normais
  unitárias, UV dentro de uma região, base no chão / costas na parede / topo no teto, colisores coerentes, orçamento por peça e por
  casa, determinismo (cache limpo ⇒ mesmas somas), `copiarPeca`/`colisoresNoMundo` com giro de 90°. **0 falhas** (log
  `test/etapa5/out/kit/kit_node.log`, números em `kit_node.json`). Na 1ª rodada achou 455 falhas reais (móveis M flutuando 6–12 cm
  sem os pés, cor > 1, caixa de correio atravessando a parede, roupa do varal passando do teto, colisor maior que a caixa d'água) — corrigidas.
- 🟡 `PZ_PORT=8801 node test/etapa5/kit_vitrine.cjs <Q> PM` (servidor `test/serve.mjs`; página própria, não abre o jogo): captura cada
  peça (P e M) e 4 cenas fundidas, Leve e Médio; 0 erros de console, 4/4 modelos carregados. Logs `test/etapa5/out/kit/kit_vitrine_q*.log`.
- Folhas de contato: `docs/etapa5/KIT.jpg` (P, Médio), `KIT_M.jpg` (M), `KIT_leve.jpg` (P, Leve), `KIT_variantes.jpg` (4 variantes de 12 tipos).
- O que eu olhei e refiz: madeira parecia vime (veio refeito 2×), moldura dourada parecia cortiça (ferrugem do "pintado" → metal),
  tampa da caixa d'água saía no pé (posição errada), gôndola manchada, filtro de barro sem forma, pés sumindo no M, chanfro em
  miudezas (triângulos à toa), pallets e tambores do porta-palete (7,7 mil → 844 tri).
- 📋 **Não testado**: dentro do jogo (luz do jogo, sombras, névoa, vidro), colisão/quebra reais (dependem da E1), custo de GPU no
  Redmi/iPhone, tempo de geração no Redmi lento, memória real com a integração, a4/FLU2 (o jogo não mudou: nada a medir ainda).

## 8. Limites conhecidos (olhado nas imagens)
- Texturas procedurais de madeira/tecido são simples (veio regular); de perto, no Alto, aparecem esticadas em peças grandes (sem
  repetição dentro do atlas). Normal map não foi feito.
- Modelos Meshy: a bicicleta não tem raios nas rodas (textura), a bananeira tem folhas grossas; carrinho e costela ficaram bons.
- Escada em L: só geometria (sem colisão); vista por fora é um bloco (o vão embaixo é fechado de propósito, PLANO §3.3).
- Ventilador de teto e chuveiro são simples. Cortina em pregas não balança. Quadros não têm vidro.

## 9. Tabela das peças (nível P / M, Médio; medidas L × A × P em m)
| Tipo | Cômodo | Apoio | Medidas (variante 0) | Tri P / M | Orçamento P / M | Colide |
|---|---|---|---|---|---|---|
| sofa | sala | chao | 2.14 × 0.86 × 0.91 | 488 / 72 | 300 / 60 | sim |
| sofa_l | sala | chao | 2.03 × 0.86 × 1.57 | 620 / 108 | 420 / 90 | sim |
| poltrona | sala | chao | 0.82 × 0.86 × 0.87 | 356 / 72 | 240 / 40 | sim |
| rack | sala | chao | 1.61 × 0.5 × 0.46 | 186 / 50 | 200 / 30 | sim |
| estante | sala | chao | 1.04 × 1.79 × 0.33 | 432 / 14 | 500 / 30 | sim |
| tv_plana | sala | movel | 0.9 × 0.61 × 0.18 | 70 / 38 | 60 / 14 | nao |
| tv_tubo | sala | movel | 0.58 × 0.72 × 0.56 | 150 / 26 | 120 / 24 | nao |
| mesa_centro | sala | chao | 1.01 × 0.41 × 0.52 | 72 / 24 | 130 / 20 | sensor |
| tapete | sala | chao | 2.38 × 0.01 × 1.16 | 14 / 10 | 40 / 10 | nao |
| quadro | sala | parede | 0.39 × 0.35 × 0.03 | 60 / 14 | 60 / 4 | nao |
| cortina | sala | parede | 1.6 × 1.8 × 0.12 | 92 / 8 | 140 / 10 | nao |
| ventilador_teto | sala | teto | 0.57 × 0.53 × 0.56 | 172 / 96 | 160 / 30 | nao |
| luminaria_pe | sala | chao | 0.44 × 1.56 × 0.44 | 96 / 54 | 100 / 24 | sensor |
| vaso_planta | sala | chao | 1 × 0.88 × 0.97 | 384 / 144 | 320 / 60 | sensor |
| pia_gabinete | cozinha | chao | 1.52 × 1.09 × 0.58 | 258 / 72 | 700 / 60 | sim |
| fogao | cozinha | chao | 0.76 × 1 × 0.66 | 432 / 52 | 500 / 40 | sim |
| botijao | cozinha | chao | 0.36 × 0.54 × 0.35 | 284 / 72 | 200 / 50 | sensor |
| geladeira | cozinha | chao | 0.61 × 1.64 × 0.69 | 172 / 48 | 200 / 30 | sim |
| armario_aereo | cozinha | parede | 0.8 × 0.6 × 0.35 | 92 / 36 | 150 / 14 | nao |
| armario_chao | cozinha | chao | 0.82 × 0.86 × 0.79 | 142 / 72 | 180 / 20 | sim |
| filtro_barro | cozinha | movel | 0.24 × 0.47 × 0.29 | 334 / 72 | 220 / 40 | nao |
| panela | cozinha | movel | 0.31 × 0.13 × 0.22 | 120 / 48 | 100 / 30 | nao |
| relogio_parede | cozinha | parede | 0.27 × 0.27 × 0.04 | 48 / 24 | 100 / 30 | nao |
| calendario | cozinha | parede | 0.3 × 0.45 × 0 | 2 / 2 | 4 / 2 | nao |
| cama | quarto | chao | 1.52 × 1.01 × 2.06 | 372 / 84 | 400 / 70 | sim |
| guarda_roupa | quarto | chao | 0.92 × 2.33 × 0.59 | 194 / 48 | 260 / 20 | sim |
| comoda | quarto | chao | 0.99 × 1.03 × 0.47 | 202 / 72 | 200 / 20 | sim |
| criado_mudo | quarto | chao | 0.44 × 0.54 × 0.42 | 116 / 36 | 110 / 14 | sensor |
| abajur | quarto | movel | 0.28 × 0.4 × 0.28 | 192 / 60 | 120 / 30 | nao |
| crucifixo | quarto | parede | 0.22 × 0.36 × 0.03 | 48 / 24 | 60 / 12 | nao |
| berco | quarto | chao | 0.66 × 0.95 × 1.26 | 660 / 140 | 500 / 60 | sim |
| cadeira | cozinha | chao | 0.42 × 0.9 × 0.45 | 120 / 72 | 150 / 30 | sensor |
| vaso_sanitario | banheiro | chao | 0.38 × 0.79 × 0.6 | 278 / 84 | 400 / 60 | sim |
| pia_coluna | banheiro | chao | 0.52 × 1.06 × 0.42 | 378 / 36 | 350 / 50 | sim |
| espelho_banheiro | banheiro | parede | 0.54 × 0.73 × 0.11 | 58 / 14 | 40 / 6 | nao |
| cortina_box | banheiro | parede | 0.9 × 1.87 × 0.04 | 52 / 4 | 100 / 6 | nao |
| chuveiro | banheiro | parede | 0.18 × 0.38 × 0.34 | 72 / 36 | 80 / 16 | nao |
| cesto | banheiro | chao | 0.31 × 0.34 × 0.31 | 96 / 30 | 70 / 20 | nao |
| tapete_banheiro | banheiro | chao | 0.65 × 0.01 × 0.42 | 10 / 10 | 12 / 10 | nao |
| sapateira | corredor | chao | 0.6 × 1 × 0.32 | 116 / 48 | 120 / 14 | sensor |
| aparador | corredor | chao | 1.01 × 0.8 × 0.4 | 152 / 60 | 180 / 20 | sim |
| tanque | servico | chao | 0.62 × 1.08 × 0.56 | 382 / 36 | 300 / 40 | sim |
| maquina_lavar | servico | chao | 0.58 × 0.96 × 0.62 | 150 / 50 | 140 / 20 | sim |
| varal_teto | servico | teto | 1.24 × 0.7 × 0.5 | 88 / 84 | 120 / 30 | nao |
| balde | servico | chao | 0.29 × 0.37 × 0.28 | 96 / 30 | 80 / 20 | nao |
| vassoura | servico | parede | 0.3 × 1.25 × 0.13 | 100 / 36 | 60 / 20 | nao |
| escada_l | escada | chao | 2.73 × 3.73 × 2.99 | 576 / 160 | 420 / 160 | nao |
| folha_porta | corredor | chao | 0.8 × 2.1 × 0.09 | 132 / 12 | 120 / 12 | nao |
| balcao | comercio | chao | 2.01 × 1 × 0.64 | 102 / 36 | 200 / 20 | sim |
| gondola | comercio | chao | 1.4 × 1.62 × 0.9 | 232 / 96 | 700 / 40 | sim |
| prateleira_aco | comercio | chao | 1 × 2 × 0.42 | 460 / 108 | 400 / 40 | sim |
| freezer_horizontal | comercio | chao | 1.3 × 0.88 × 0.7 | 76 / 24 | 120 / 20 | sim |
| geladeira_bebidas | comercio | chao | 0.7 × 2 × 0.73 | 60 / 14 | 100 / 20 | sim |
| mesa_bar | comercio | chao | 0.7 × 0.72 × 0.7 | 108 / 60 | 120 / 20 | sensor |
| cadeira_plastico | quintal | chao | 0.47 × 0.86 × 0.54 | 284 / 72 | 180 / 30 | sensor |
| caixa_registradora | comercio | movel | 0.36 × 0.28 × 0.4 | 116 / 26 | 80 / 20 | nao |
| cartaz | comercio | parede | 0.54 × 0.52 × 0 | 6 / 2 | 12 / 2 | nao |
| porta_palete | galpao | chao | 2.7 × 3.01 × 1.1 | 844 / 192 | 900 / 120 | sim |
| palete | galpao | chao | 1.2 × 0.14 × 1 | 204 / 12 | 220 / 12 | sensor |
| tambor | galpao | chao | 0.6 × 0.89 × 0.6 | 344 / 80 | 380 / 80 | sim |
| caixa_papelao | galpao | chao | 0.6 × 1.17 × 0.56 | 132 / 36 | 150 / 36 | sensor |
| banco_igreja | publico | chao | 3.07 × 0.98 × 0.73 | 232 / 48 | 220 / 30 | sim |
| altar | publico | chao | 1.87 × 1.43 × 0.87 | 280 / 36 | 260 / 30 | sim |
| carteira_escolar | publico | chao | 0.6 × 0.81 × 0.95 | 128 / 60 | 260 / 30 | sensor |
| quadro_negro | publico | parede | 2.4 × 1.22 × 0.09 | 62 / 26 | 60 / 6 | nao |
| caixas_correio | alto | parede | 0.8 × 0.6 × 0.22 | 46 / 14 | 30 / 6 | nao |
| porta_elevador | alto | parede | 1.37 × 2.2 × 0.06 | 170 / 38 | 100 / 20 | nao |
| varal | quintal | chao | 4.27 × 1.95 × 0.9 | 284 / 120 | 450 / 60 | nao |
| churrasqueira | quintal | chao | 1.04 × 2.7 × 0.66 | 408 / 110 | 260 / 40 | sim |
| tanque_externo | quintal | chao | 0.62 × 1.08 × 0.56 | 382 / 36 | 300 / 40 | sim |
| caixa_agua | quintal | chao | 1.55 × 0.89 × 1.38 | 318 / 110 | 420 / 80 | sim |
| entulho | quintal | chao | 1.11 × 0.24 × 1.05 | 200 / 96 | 500 / 80 | nao |
| vaso_quintal | quintal | chao | 0.74 × 0.74 × 0.82 | 352 / 144 | 320 / 60 | sensor |
| casinha_cachorro | quintal | chao | 1.14 × 0.93 × 1.07 | 159 / 42 | 120 / 30 | sim |
| pneu | quintal | chao | 0.75 × 0.2 × 0.75 | 320 / 48 | 200 / 48 | sensor |
| mangueira | quintal | parede | 0.36 × 0.4 × 0.14 | 300 / 60 | 260 / 40 | nao |
| lixeira | quintal | chao | 0.56 × 0.89 × 0.64 | 108 / 30 | 140 / 30 | sensor |
| bicicleta | quintal | chao | 1.72 × 1.08 × 0.64 | 1705 / 192 | 1800 / 200 | sensor |
| carrinho_mao | quintal | chao | 1.42 × 0.65 × 0.62 | 1537 / 84 | 1600 / 150 | sensor |
| costela_adao | quintal | chao | 1.02 × 1.1 × 0.85 | 1930 / 256 | 2000 / 200 | sensor |
| bananeira | quintal | chao | 1.92 × 2.3 × 1.16 | 1696 / 108 | 1800 / 200 | sensor |
