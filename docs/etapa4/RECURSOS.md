# Etapa 4 — Recursos gerados com IA (texturas e marcos 3D)

Data: 2026-12-01. Autor: agente "Gerador de recursos". **O código do jogo não foi alterado**: os arquivos estão prontos para quem for integrar (houses.js, sky.js, world.js).
Legenda: ✅ gerado, conferido em prévia e otimizado · 🟡 conferido só em prévia isolada (não visto dentro do jogo) · 📋 não feito.

## 1. Créditos (teto desta etapa: Higgsfield ≤ 100, Meshy ≤ 300)

| Conta | Saldo antes | Saldo depois | Gasto | Teto |
|---|---|---|---|---|
| Higgsfield (plano Plus) | 235,63 | 206,88 | **28,75** (23 imagens × 1,25) | 100 |
| Meshy (API direta, pelo proxy da sessão) | 521 | 311 | **210** (7 imagem→3D × 30) | 300 |

- Imagens: `gpt_image_2_6`, qualidade `high`, 1k → 1,25 crédito cada (cotação pelo `estimate_image_cost`; `medium` custaria 1,0).
- Imagem→3D: API do Meshy `POST /openapi/v1/image-to-3d`, `ai_model: latest`, `should_texture: true`, `enable_pbr: false`, `should_remesh: true`, `topology: triangle`, `target_polycount` por marco. Cada tarefa custou 30 créditos (conferido pela queda do saldo: 521 → 491 na primeira).
- A chave do Meshy não está em nenhum arquivo: o proxy da sessão a injeta; o script usa o valor de marcação `msy_proxy_injected`.
- Refeito: 1 vez (caminhão de bombeiros: o texto "BOMBEIROS" virou "ROMILEIROS" na textura do 3D → nova referência **sem letreiro** (1,25) + novo 3D (30)). O primeiro caminhão foi descartado (não está no jogo).

## 2. Registro de cada geração

### 2.1 Higgsfield — texturas (gpt_image_2_6, high, 1k, 1:1 salvo indicação)
| # | Job id | Recurso | Arquivo final | Custo |
|---|---|---|---|---|
| t01 | 888e934a-03cc-4443-9b15-dfe7a9f5c130 | reboco cinza neutro (para tingir pela cor da casa) | `game/tex/br/reboco_neutro.webp` + `_n` | 1,25 |
| t02 | 1bcf0b32-d8ee-472d-a2d4-aee8f5afbdd0 | reboco amarelo-mostarda com escorrido | `reboco_amarelo.webp` | 1,25 |
| t03 | 4ce698d7-54d3-4ddb-8caf-4050aeee5346 | reboco verde-água descascado (tijolo aparecendo, mofo) | `reboco_verde_descascado.webp` | 1,25 |
| t04 | 9155b3f8-1112-4338-b797-695cb347b740 | reboco salmão chapiscado com mofo | `reboco_salmao.webp` | 1,25 |
| t05 | 01191d05-8e0a-4104-8354-19dda2686c96 | tijolo à vista | `tijolo_vista.webp` + `_n` | 1,25 |
| t06 | 7b070e5c-2ab0-41d8-8866-2a4180ae761a | azulejo português azul e branco | `azulejo.webp` | 1,25 |
| t07 | 954bd163-cb0f-4f39-b8f3-81a2c2796fad | telha colonial cerâmica com limo (vista de cima) | `telha_colonial.webp` + `_n` | 1,25 |
| t08 | 7dda9f7a-03ff-4a82-9791-5c95bb0d88f8 | telha de fibrocimento ondulada | `telha_fibrocimento.webp` + `_n` | 1,25 |
| t09 | 7001626b-09b9-433d-b21d-5c4f4808ea9c | folha 2×2 de portões/grades (ferro, garagem branca, grade de muro enferrujada, portão verde) | `folha_portoes.webp` | 1,25 |
| t10 | de8fde63-37b4-4907-95a3-9ee0480fa684 | folha de 4 toldos em faixas (verde/branco, azul com recorte, vermelho/branco, amarelo) | `folha_toldos.webp` | 1,25 |
| t11 | ead03426-043e-4875-a0f6-bcbe705913ad | folha 2×2 de portas (madeira, alumínio com vidro, ferro com grade, porta de aço de enrolar) | `folha_portas.webp` | 1,25 |
| t12 | f5384c5b-4b3c-4c1c-8a2f-8d99fde4c9a3 | folha 2×2 de janelas (correr com grade, veneziana, basculante canelado, colonial com moldura azul) | `folha_janelas.webp` | 1,25 |
| t13 | 45100f47-23be-4372-90a0-f94ba382ed5c | folha de 8 letreiros inventados (2 colunas × 4 linhas): Mercadinho Bom Preço, Ferragem Central, Padaria Açoriana, Farmácia Popular do Sul, Bar do Zé, Materiais de Construção, Peixaria Ilha, Lanchonete Palhoça | `folha_letreiros.webp` | 1,25 |
| t14 | 2869959f-55d1-48dc-a3ab-51bcafbb3433 | Morro do Cambirela, faixa de horizonte (21:9) | `cambirela_horizonte.webp` (com alfa) | 1,25 |
| t15 | 6fb04166-33c0-4a66-844f-8b7f299e1032 | fachada de shopping (vidro + ACM) | `fachada_shopping.webp` | 1,25 |
| t16 | fe512c6f-3972-4ed8-a746-e92e7899d2c1 | folha 2×2: porta em arco açoriana, janela em arco açoriana (moldura azul), decalque de escorrido, cartazes rasgados + pichação | `folha_acoriana_decalques.webp` | 1,25 |

### 2.2 Higgsfield — imagens de referência dos marcos (fundo cinza neutro, vista 3/4)
| Job id | Marco | Custo |
|---|---|---|
| ad057cc1-b6af-49a7-95c6-a3742a6166f4 | Igreja Matriz (frontão + torre + nave) | 1,25 |
| ada28cba-2fa5-410c-82f4-d2197889fa51 | Réplica da Estátua da Liberdade em pedestal (sem marca) | 1,25 |
| 15b838d4-c575-46ab-a21c-11733675c12e | Relógio de sol (quadrante solar) da praça | 1,25 |
| 1d363a15-a661-4d19-8983-9ee033c0fdef | Cobertura de posto com 2 bombas (sem marca) | 1,25 |
| 4fb5ce5e-290f-447c-a15a-94af0da739ec | Torre de refletor do estádio (9:16) | 1,25 |
| e3de2efc-fbdb-4ca7-8e25-ebaa42e49251 | Caminhão de bombeiros (v1, com texto — descartado no 3D) | 1,25 |
| f449336e-c5be-4e54-8f65-5cb079959650 | Caminhão de bombeiros v2 **sem letreiro** (edição da v1 com referência) | 1,25 |

### 2.3 Meshy — imagem→3D (30 créditos cada)
| Tarefa Meshy | Marco | Alvo de polígonos | Resultado |
|---|---|---|---|
| 01a2329d-9156-7326-bc37-42ff138759d2 | Igreja Matriz | 12.000 | ✅ `igreja_matriz.glb` |
| 01a2329d-a35d-7379-b10c-41bd12248dbe | Estátua réplica | 12.000 | ✅ `estatua_replica.glb` |
| 01a2329d-a7da-7461-b9d7-b86c29426d6b | Relógio de sol | 4.000 | ✅ `relogio_sol.glb` |
| 01a2329d-ad02-700d-98c8-56b6a1dd5248 | Cobertura de posto | 8.000 | ✅ `posto_cobertura.glb` |
| 01a2329d-b1ca-74e4-8e8d-48c880f6304d | Torre de refletor | 5.000 | ✅ `refletor_estadio.glb` |
| 01a2329d-b5ea-75ad-a142-4cd0d124521c | Caminhão v1 | 12.000 | ❌ descartado (texto "ROMILEIROS") |
| 01a232a4-992f-75e6-b6b4-8480707bdf08 | Caminhão v2 (sem letreiro) | 12.000 | ✅ `caminhao_bombeiros.glb` |

## 3. Arquivos entregues

### 3.1 Texturas — `game/tex/br/` (20 arquivos, 3,0 MB no total; nenhum passa de 200 KB)
| Arquivo | Tamanho | Uso sugerido | Repete (tileável)? |
|---|---|---|---|
| reboco_neutro.webp / _n | 179 KB / 62 KB | parede de qualquer cor (multiplicar pela cor da paleta §6.2) | sim, x e y |
| reboco_amarelo.webp | 171 KB | família amarela | sim; escorrido no topo → 1 repetição por andar (fica como mancha sob a laje) |
| reboco_verde_descascado.webp | 198 KB | variante "malcuidada" (1 em 6 casas) | sim |
| reboco_salmao.webp | 190 KB | família salmão | sim; igual ao amarelo (1 por andar) |
| tijolo_vista.webp / _n | 194 KB / 107 KB | tijolo à vista (6% das casas), buraco de destruição | sim (faixa de 96 px misturada na emenda) |
| azulejo.webp | 175 KB | fachada/barra açoriana, Mercado | sim (recorte exato de 4×4 azulejos) |
| telha_colonial.webp / _n | 199 KB / 112 KB | telhado de duas águas | sim |
| telha_fibrocimento.webp / _n | 184 KB / 119 KB | casas simples e galpões | sim |
| fachada_shopping.webp | 60 KB | ViaCatarina / loja grande | sim (período detectado 569 × 314 px) |
| folha_portoes.webp | 131 KB | 4 portões/grades (2×2) | não (folha de atlas) |
| folha_toldos.webp | 185 KB | 4 toldos (faixas horizontais de ~256 px) | sim na horizontal |
| folha_portas.webp | 196 KB | 4 portas (2×2) | não |
| folha_janelas.webp | 149 KB | 4 janelas (2×2) | não |
| folha_letreiros.webp | 195 KB | 8 placas (2 colunas × 4 linhas, ~512 × 256 px cada) | não |
| folha_acoriana_decalques.webp | 187 KB | arco açoriano (porta/janela), escorrido, cartazes | não |
| cambirela_horizonte.webp | 91 KB | faixa de horizonte (1344 × 308, alfa: céu recortado, laterais esmaecidas 8%) | não (colocar ao sul/sudoeste — direção ainda 🟡) |

- Formato: WebP com perdas, qualidade escolhida automaticamente para ficar ≤ 200 KB (60 a 88). Três.js 0.170 lê WebP com `TextureLoader` normalmente.
- **Mapas normais** (`_n`, 512²): gratuitos, calculados localmente a partir do brilho da imagem (Sobel), convenção OpenGL (verde para cima, a do Three.js). São aproximações — servem para Médio/Alto; no Leve não usar.
- **Leve**: a regra da etapa é não acrescentar textura no Leve; as folhas foram feitas para serem **copiadas para dentro do atlas 1024²** de `houses.js` (recortes de 256/512 px), não carregadas como textura nova.
- Prévias: `docs/etapa4/img/recursos/folha_texturas_lado_a_lado.jpg` (cada textura repetida 2×2 para mostrar a emenda), `folha_folhas_de_atlas.jpg`, `cambirela_e_normais.jpg`.

### 3.2 Marcos 3D — `game/models/`
Todos em metros, base em y = 0, centrados em x = z = 0 (matriz no único nó), 1 malha + 1 material + 1 textura de cor JPEG 1024².

| Arquivo | Triângulos | Tamanho do arquivo | Medidas L × A × P (m) | Onde (DIAGNOSTICO_VISUAL §5) |
|---|---|---|---|---|
| igreja_matriz.glb | 11.661 | 1,07 MB | 15,3 × 26,0 × 27,1 | prédio #12 (49,4; −37,8) — a pegada real tem 1.353 m²; reescalar se for usar o modelo inteiro, ou usar só como torre/frontão sobre o corpo do kit |
| estatua_replica.glb | 12.016 | 0,97 MB | 9,6 × 35,0 × 8,2 | estacionamento da loja #23 (25,6; −308,2) |
| relogio_sol.glb | 3.725 | 0,49 MB | 1,3 × 1,6 × 1,3 | Praça 7 de Setembro (174,9; −18,9) |
| posto_cobertura.glb | 6.368 | 0,67 MB | 9,5 × 5,5 × 7,3 | postos (165,6; −397,2), (40,9; −373,4), (−312,5; −12,5); pode escalar em x/z até ~1,6× |
| refletor_estadio.glb | 4.865 | 0,53 MB | 12,7 × 30,0 × 4,7 | 4 torres no estádio (462,3; −24,8), mesma malha instanciada |
| caminhao_bombeiros.glb | 11.530 | 1,06 MB | 6,3 × 3,3 × 2,7 | Bombeiros (8,4; 245,9); comprimento real ~8 m → escala 1,25 se quiser |

- Todos ≤ 15 mil triângulos e ≤ 1,5 MB. O peso maior é a geometria sem compressão (~0,8 MB por modelo de 12 mil); com quantização/meshopt (gltf-transform) cairia para ~0,3 MB, mas isso pede o decodificador meshopt no jogo (dependência a decidir).
- Otimização: `/home/user/entre-dois-mundos/tools/glb_optimize.py --max 1024 --quality 80` (textura 2048 → 1024 JPEG) + `tools/etapa4_recursos/escalar.py` (altura real, base no chão).
- Prévias (4 vistas: frente, 3/4, lado, cima, renderizadas com three 0.170 no Chromium sem GPU): `docs/etapa4/img/recursos/modelo_*.jpg`; referências usadas: `ref_*.jpg`.
- Avaliação visual: igreja, estátua, relógio de sol e caminhão v2 ficaram bons; posto bom de lado, com o teto de cima borrado (não se vê do chão); refletor com a cabeça plana de lado (aceitável a 30 m de altura).
- **Integração (para quem for fazer)**: são enfeites **não destrutíveis**; colisão por caixa simples (ex.: pedestal da estátua 8 × 8 m, colunas do posto). Desenho: +1 chamada por modelo visível; no Leve só carregar além de 60 m a igreja, a estátua e os refletores (marcos de orientação) ou usar uma caixa/impostor. O caminhão pode ficar só no Médio/Alto. Sem LOD gerado (📋: gerar uma versão de ~2–3 mil triângulos se o Leve precisar).

## 4. Ferramentas (gratuitas, locais) — `tools/etapa4_recursos/`
- `seamless.py` (mistura 96 px nas bordas para emendar), `periodo.py` (recorta um número inteiro de períodos: azulejo, shopping), `costura.py` (mede a emenda), `folha.py` (folhas de prévia), `finalizar.py` (WebP ≤ 200 KB, normais, recorte do Cambirela), `meshy_criar.py` / `meshy_estado.py` (envio único por nome e consulta da tarefa no Meshy; nada é reenviado se o nome já existe), `escalar.py` (altura real), `previa.mjs` (render de 4 vistas + contagem de triângulos, `chromium.launch()` sem opções).
- Os scripts esperam as pastas de trabalho `raw/`, `sl/`, `ref/`, `glb/` (ficaram no rascunho da sessão, não no repositório — as imagens originais PNG somam ~45 MB).

## 5. Limites e pendências
- 🟡 Nada foi testado **dentro do jogo** (o código não foi tocado). Custo de desenho e memória no Leve/Redmi: não medido; medir com `test/etapa4/capturas.mjs depois` + a4/b4 depois da integração.
- 🟡 As imagens não são fotos de Palhoça: a igreja é uma igreja colonial genérica (pedido do usuário: as casas e marcos não precisam ser iguais). Aparência real da Matriz, do Mercado e dos Bombeiros continua não confirmada.
- 🟡 Direção do Cambirela a partir do centro (estimada sul/sudoeste) não confirmada.
- Licença: imagens e modelos gerados pelas contas do usuário no Higgsfield e no Meshy (uso conforme os termos de cada serviço); sem marcas reais (estátua sem nome de loja, posto sem bandeira, letreiros inventados).
- 📋 Não gerado: decalque de pichação separado (está dentro de `folha_acoriana_decalques`), placa da BR-101 (simples de fazer em canvas, sem crédito), LOD baixo dos marcos.

## 6. Etapa 4c — janelas de vidro (2026-12-01)
- **0 créditos** (nenhuma geração no Higgsfield nem no Meshy). Saldos não consultados nesta etapa.
- `game/tex/br/janelas_vidro.webp` (16 KB, 1024 × 256, cinza): máscara de opacidade do vidro das 4 janelas de `folha_janelas.webp`,
  **gerada localmente** por `tools/etapa4c/mascara_vidro.py` (retângulos dos vidros medidos na foto + barras da grade achadas pela
  coluna mais escura; sujeira nas bordas/embaixo e manchas suaves; veneziana opaca; basculante canelado translúcido).

## 7. Etapa 5 — kit de móveis e objetos (2026-12-02, branch `etapa5-interiores`)
Autor: equipe E2 (kit). Usuário liberou todo o saldo para o jogo; teto proposto no PLANO §12: Meshy 200, Higgsfield 60.

| Conta | Saldo antes | Saldo depois | Gasto |
|---|---|---|---|
| Higgsfield (plano Plus) | 206,88 | 191,88 | **15,00** (12 imagens × 1,25; cotação `estimate_image_cost` = 1,25) |
| Meshy (API, pelo proxy da sessão) | 311 | 191 | **120** (4 imagem→3D × 30, conferido pela queda do saldo a cada envio) |

### 7.1 Higgsfield — `gpt_image_2_6`, qualidade `high`, 1k, 1:1 (todas usadas; nenhuma refeita)
| # | Job id | O quê | Onde foi parar |
|---|---|---|---|
| r0 | d4d73550-0aed-42e0-b3eb-cb5d6270f80c | 2×2 quadros: praia açoriana, Sagrado Coração, flores, foto de família | `game/tex/int/int_quadros.webp` linha 1 |
| r1 | 6fcb7778-36e5-4c38-9d0d-6843ee1170aa | 2×2 quadros: morro e mangue, Cristo, calendário, time de futebol | int_quadros linha 2 |
| r2 | 7562fc29-6752-4782-b988-0cdaa4047b95 | 2×2 quadros: diploma, Nossa Senhora, abstrato anos 70, farol | int_quadros linha 3 |
| r3 | 976bdee0-234b-4d59-89a5-b398b3c36cc8 | 2×2 quadros: foto de casamento, desenho de criança, pôr do sol, cavalo | int_quadros linha 4 |
| r4 | 15f41b27-1d00-4963-a0a6-0636042ee604 | 2×2 tapetes vistos de cima (persa, retalhos, barbante, kilim) | `int_tecidos.webp` linha 1 |
| r5 | 53823a9b-a318-49cd-baf1-cc1c1f1f18cf | 2×2 colchas (chenile rosa, retalhos, xadrez, lençol florido) | int_tecidos linha 2 |
| r6 | c4473b4f-4503-4b32-9922-ce762764d41d | 2×2 tecidos (cortina floral anos 80, linho, veludo cotelê, veludo verde) | int_tecidos linha 3 |
| r7 | 3b355c7a-8099-4f44-b5e7-711e656e0db5 | 2×2 cartazes de mercadinho inventados (OFERTA, refrigerante "Viva", preços a mão, ~~HORTIFRUTI~~ → **VERDURAS** desde a Etapa 7) | int_tecidos linha 4 |
| r8 | e0311d35-aaa7-4811-8d12-286e699d1b7c | referência: bicicleta velha vermelha com cestinha | imagem do Meshy (bicicleta) |
| r9 | de741a08-2856-4b8a-b776-9e6d6f083d8f | referência: carrinho de mão de obra | imagem do Meshy (carrinho_mao) |
| r10 | 44024ee8-89fc-4f6b-87d0-ba8eb0bfa7df | referência: costela-de-adão em vaso de barro | imagem do Meshy (costela_adao) |
| r11 | 28f1dbda-37c7-4325-9768-9e9c6ee1fc1a | referência: bananeira jovem | imagem do Meshy (bananeira) |
- Recorte das folhas 2×2: `tools/etapa5/folhas_higgsfield.py` (acha a calha branca, tira 2,5% de borda, 256² por célula). Originais PNG
  (~2 MB cada) ficaram no rascunho da sessão, fora do repositório.
- Sem marcas reais: refrigerante, time e mercadinho são inventados.
- **Etapa 7 (2026-12-04):** o título "HORTIFRUTI" do 4º cartaz (r7, célula `cartaz3`) foi trocado por **"VERDURAS"** a pedido do responsável
  ("hortifruti" é também nome de rede de mercados). Desenhado localmente com PIL (fonte FreeSans Bold, livre; 0 crédito): letras antigas
  apagadas por preenchimento do papel, texto novo na mesma cor, inclinação e desgaste; só a faixa do título (x 768–1024, y 768–858 da folha)
  muda. Código: `tools/etapa7/cartaz_verduras.py`, chamado por `folhas_higgsfield.py` ao montar a folha a partir dos originais (uma só
  compressão; mesmo q 54; 189.246 → 189.416 bytes; fora do título PSNR 46 dB por causa da recompressão). Antes/depois:
  `docs/etapa7/cartaz_antes_depois.jpg`. O cartaz "Viva Cola" foi mantido (nome inventado; ver PROJECT_STATE §10p).

### 7.2 Meshy — imagem→3D (`ai_model: latest`, `should_texture`, sem PBR, `should_remesh`, `topology: triangle`), 30 créditos cada
| Tarefa | Peça | Alvo | Resultado (triângulos, medida final) | Saldo antes → depois |
|---|---|---|---|---|
| 01a2343e-06b7-7713-8509-0977b53af638 | carrinho de mão | 1.500 | ✅ 1.537 tri, 1,42 × 0,65 × 0,62 m | 311 → 281 |
| 01a2343e-0c78-7722-9e2a-f5006a6b3e97 | costela-de-adão em vaso | 2.000 | ✅ 1.930 tri, 1,02 × 1,10 × 0,85 m | 281 → 251 |
| 01a2343e-124e-74ab-a5ea-38c59298b508 | bananeira jovem | 1.800 | ✅ 1.696 tri, 1,92 × 2,30 × 1,16 m | 251 → 221 |
| 01a2343f-cb97-7707-a22c-895d2666d229 | bicicleta | 2.000 | ✅ 1.705 tri, 1,72 × 1,08 × 0,64 m | 221 → 191 |
- Registro de envio (sem chave): `tools/etapa5/meshy_tarefas.json`; envio/consulta: `tools/etapa5/meshy.py`.
- Preparo: `tools/etapa5/modelo_int.py` (medida real, base no chão, UV remapeado para a região do atlas, textura copiada para
  `game/tex/int/int_modelos.webp`, GLB só com geometria) → `tools/pub/glb_para_artifact.py game/models/int` → `<nome>.glb.txt`
  (sem `_cor.jpg`: a cor está no atlas). Não feitos: empilhadeira (opcional no PLANO) e cachorro (decisão do usuário, PLANO §7.2).

### 7.3 Arquivos novos (download)
| Arquivo | Tamanho |
|---|---|
| `game/tex/int/int_materiais.webp` (procedural local, 0 crédito; tijolo/cimento recortados de texturas que o jogo já tem) | 66 KB |
| `game/tex/int/int_quadros.webp` · `int_tecidos.webp` · `int_modelos.webp` | 177 · 189 · 172 KB |
| `game/models/int/*.glb.txt` (4 modelos) | 147–202 KB cada, 715 KB juntos |
| **Total** | **1,32 MB** (Leve pode pular os modelos: as peças têm versão procedural de reserva) |

### Etapa 5 — quintais (2026-12-03)
Nenhuma geração paga: 0 crédito Meshy, 0 crédito Higgsfield. As peças novas do quintal são procedurais (`kit_moveis.js`); bicicleta,
carrinho de mão, costela-de-adão e bananeira usam os modelos do Meshy que já estavam no kit.

## 8. Cidade parte 1 — abrigo de ônibus da praça e rua em volta (2026-12-04/05, worktree `palhoca-z-cidade1`)
Teto autorizado pelo responsável: **Meshy ≤ 300 créditos**; Higgsfield liberado para a textura da calçada (registrar créditos).

| Conta | Saldo antes | Saldo depois | Gasto |
|---|---|---|---|
| Meshy (CLI `meshy-cli@0.4.0`) | 2191 | 1986 | **205** (6 modelos; conferido pela queda do saldo e pelo `consumed_credits` de cada tarefa) |
| Higgsfield (plano Plus) | 191,88 | 189,38 | **2,50** (2 imagens × 1,25; cotação `estimate_image_cost` = 1,25; saldo conferido depois) |

### 8.1 Meshy — texto→3D (prévia `ai_model: latest`, `should_remesh`, `topology: triangle` = 20; refine sem PBR, textura 2k = 10; remesh para o Leve = 5)
| Peça | Prévia | Refine | Remesh Leve | Triângulos Alto / Leve | Créditos |
|---|---|---|---|---|---|
| abrigo de ônibus | 01a2437d-9614-7738-bc12-5be908d1a01b | 01a2437f-116e-76fe-8622-6ddcfe8c59f6 | 01a24389-c412-72d8-a49c-0f0f03092915 | 1.460 / 370 | 35 |
| ônibus (sem marca) | 01a2437f-e032-7002-9238-c092247b4d24 | 01a24380-d048-71ae-8a0d-8bae63ef1a6a | 01a2438a-1668-74b9-943b-01478336aa64 | 1.468 / 380 | 35 |
| boca de lobo | 01a24382-12b6-72b7-8e71-773f4a488fad | 01a24382-f2be-779e-92b3-3c067d2918ec | 01a2438a-4055-70ba-86e3-ea9d93a1af7f | 1.500 / 376 | 35 |
| tampa de esgoto | 01a24384-ac36-74be-8a72-c05c7b8f7a97 | 01a24385-5dd4-7278-888f-316889775719 | — (300 tri serve aos dois) | 300 / 300 | 30 |
| lixeira de poste | 01a24385-fd62-74fe-93fd-7e2b73309d31 | 01a24386-ad5b-7669-97c4-856fa99a627f | 01a2438a-6a09-72bd-b7d5-599dbb347176 | 692 / 380 | 35 |
| entulho (meio-fio quebrado) | 01a24387-d1b7-752f-9799-828abe73a262 | 01a24389-214f-77f5-9bd8-a31ffda2d3f2 | 01a2438a-937c-7265-ae02-3542be9b3bc0 | 778 / 380 | 35 |
- Prompts, prompts de textura e saldo a cada passo: `tools/cidade/meshy_tarefas.json` (sem chave). Todos pedem "no text, no logos, no brand".
- A textura da lixeira saiu quase branca: no jogo ela é tingida de verde-escuro (cor de vértice), sem gerar de novo.
- Originais (GLB 2–3 MB com textura 2048) ficaram no rascunho da sessão, fora do repositório.

### 8.2 Higgsfield — `gpt_image_2_6`, qualidade `high`, 1k, 1:1
| Job id | O quê | Onde foi parar |
|---|---|---|
| 7d9c0db4-2259-435f-a9e6-af5cf01a9dce | calçada de placas de concreto estriadas, gasta, vista de cima, emendável | célula 6 do atlas da cidade |
| 4baf9509-109c-43b2-93da-3960059b8d25 | 2×2 manchas no asfalto (óleo, rachadura, remendo, molhado) | célula 7 do atlas (alfa tirado da escuridão) |
- Concreto da sarjeta/meio-fio: `game/tex/concrete_c.jpg` (ambientCG CC0, já no jogo). "ÔNIBUS" pintado: desenhado localmente (FreeSans Bold, livre).

### 8.3 Arquivos novos (download)
| Arquivo | Tamanho |
|---|---|
| `game/tex/cidade/cidade_p1.webp` (Médio/Alto, 2048 × 1024, 8 células de 512) | 359 KB |
| `game/tex/cidade/cidade_p1_leve.webp` (Leve, 1024 × 512, células de 256) | 122 KB |
| `game/models/cidade/<peça>.glb.txt` (6, Médio/Alto, ≤ 1.500 tri) | 493 KB juntos |
| `game/models/cidade/<peça>_leve.glb.txt` (6, Leve, ≤ 400 tri) | 171 KB juntos |
| **Leve baixa** | **293 KB** · **Médio/Alto baixa** 852 KB |
- Preparo: `tools/cidade/preparar.py` (medida real, base no chão, frente em +z, UV para a célula do atlas, só geometria no GLB) →
  `tools/pub/glb_para_artifact.py game/models/cidade` → `.glb.txt`.

## 9. Cidade parte 2 — lixeiras, garrafa, quiosque/parquinho, móveis, comida (2026-12-05, worktree `palhoca-z-cidade2`)
Teto autorizado: **Meshy ≤ 700 créditos** (o coordenador subiu para ≤ 900 ao pedir o item H); Higgsfield ≤ 20 (não usado).

| Conta | Saldo antes | Saldo depois | Gasto |
|---|---|---|---|
| Meshy (CLI `meshy-cli@0.4.0`) | 1986 | 1266 | **720** (24 tarefas × 30; conferido pela queda do saldo a cada tarefa) |
| Higgsfield | — | — | **0** |

### 9.1 Meshy — texto→3D (prévia `ai_model: latest`, `should_remesh`, `topology: triangle` = 20; refine sem PBR, textura 2k = 10; sem remesh pago)
| Peça | Prévia | Refine | Triângulos Alto / Leve | Créditos |
|---|---|---|---|---|
| lixeira poste v1 rejeitada — rejeitada | 01a24688-30c2-758e-94c6-19b505b6fc0e | 01a24688-df30-7740-82a1-f58149bb117c | — | 30 |
| lixeira poste v2 rejeitada — rejeitada | 01a24689-e245-755f-8956-25517de68b36 | 01a2468a-8fd6-7404-a72c-40340a2d5b49 | — | 30 |
| contêiner de lixo (A) | 01a2468b-4cd2-741d-a5a1-871d57b337c2 | 01a2468b-f8d6-76ea-9ac5-fe43744ebe87 | 1.200 / 360 | 30 |
| lixeira de poste (A) | 01a2468c-ece2-7272-81eb-b16d2ae0cf0d | 01a2468d-9ae4-703d-88cb-06fbd888c044 | 1.500 / 380 | 30 |
| lixeira de madeira (A) | 01a2468e-507b-7095-8fde-cf150f045036 | 01a2468f-4b4d-7607-bcf8-1020960dd8d1 | 900 / 300 | 30 |
| lixeira de casa / kit (A) | 01a24690-078f-75fc-a09a-9f17f74c7c30 | 01a24690-b2c0-709e-bb0e-cb0bb0bfaa2c | 700 / 260 | 30 |
| garrafa d'água (B) | 01a24691-7078-742c-af3c-5cec05aa5424 | 01a24692-1cd6-77c1-8903-48e0846c4de1 | 300 / 120 | 30 |
| telhado do quiosque (C) | 01a24692-9d87-77dc-912c-c51efd40266e | 01a24693-4940-7742-bb8f-14e5f5cf970f | 1.500 / 400 | 30 |
| balcão do quiosque (C) | 01a24694-05c3-70b7-88ab-197ec79d98cf | 01a24694-b1ee-70d7-8fa0-6947e98370ae | 1.300 / 380 | 30 |
| mesa com cadeiras (C) | 01a24695-752e-7777-9787-82b2099a922c | 01a24696-72d4-72ee-9601-aa67017ca921 | 1.200 / 380 | 30 |
| floreira (C) | 01a24697-3358-7023-9deb-b427573f87c9 | 01a24698-32c9-7793-b897-033cc469a4ea | 974 / 260 | 30 |
| Guarda (C) | 01a24698-f334-777b-929f-f64cf2d43a8b | 01a24699-a1ee-71d6-b956-2d90bdc7b501 | 1.500 / 400 | 30 |
| escorregador (C) | 01a2469a-b1c5-713b-9964-977035cd5c99 | 01a2469b-5f71-75f3-bdb1-b7ec0b5338c8 | 1.500 / 400 | 30 |
| balanço (C) | 01a2469c-6fa9-766d-b687-6ffdb260428f | 01a2469d-1e3f-72d7-99b8-6cf7cb130e82 | 1.300 / 380 | 30 |
| gira-gira (C) | 01a2469e-2fca-72b1-9c2a-37fbeb1254c3 | 01a2469e-dd45-75e2-863e-437a06ce0645 | 1.300 / 380 | 30 |
| casinha (C) | 01a2469f-ed10-770f-9348-cf2b9d8950b2 | 01a246a0-eb4b-7227-ab47-95fd87d63806 | 1.200 / 380 | 30 |
| gangorra (C) | 01a246a1-fc1d-71e3-93b1-2ff9bd5ec88c | 01a246a2-b28d-7208-baf2-02e3bae318c8 | 998 / 300 | 30 |
| TV (F) | 01a246a3-32dc-705b-b365-a04645920dd6 | 01a246a3-e023-72d8-8315-a89385feddbe | 500 (Médio/Alto; Leve procedural) | 30 |
| fogão (F) | 01a246a4-9e7c-703b-a1f7-0b62690fa2fa | 01a246a5-4b60-71e2-88c5-2f8d822b4b59 | 900 (Médio/Alto; Leve procedural) | 30 |
| geladeira (F) | 01a246a6-0c54-73b0-b8cb-8bed9d66e60d | 01a246a6-b9c6-71a9-9245-df25d8971603 | 700 (Médio/Alto; Leve procedural) | 30 |
| cama (F) | 01a246a7-3c8a-7797-b078-0de508524b45 | 01a246a8-38cf-764b-8122-72e09581ee14 | 1.100 (Médio/Alto; Leve procedural) | 30 |
| sofá (F) | 01a246a9-0019-75de-95a9-0bd0bda9d54d | 01a246aa-9861-743c-8300-63f6d0e61eee | 1.100 (Médio/Alto; Leve procedural) | 30 |
| comida estragada (G) | 01a246ab-58af-778e-acca-3037c5785034 | 01a246ac-04ff-7782-bdff-4b5496130045 | pipoca 300/120, refri 42/42, prato 220/90 | 30 |
| lata de feijão (H) | 01a246b2-a734-72d9-90a8-bee45ee92dfc | 01a246b3-5679-7556-94f2-b2561407501c | 240 / 100 | 30 |
- Prompts, prompts de textura e saldo a cada passo: `tools/cidade/meshy_tarefas.json` (`parte2`, sem chave). Todos pedem "no text, no logos".
- Leve e Alto reduzidos localmente (pymeshlab, `tools/cidade/preparar_p2.py`). Móveis do kit (TV, fogão, geladeira, cama, sofá) só no
  Médio/Alto; no Leve fica o procedural (menos a lixeira de casa, que tem versão Leve).
- A lata saiu com "BEAN" pintado no rótulo: coberto com a cor do papel no preparo (sem gerar de novo).
- Originais (GLB 2–4 MB, textura 2048) ficaram no rascunho da sessão, fora do repositório.

### 9.2 Arquivos novos / trocados (download)
| Arquivo | Tamanho |
|---|---|
| `game/tex/cidade/cidade_p1.webp` (Médio/Alto, 2048 × 2560, 20 células de 512) | 710 KB |
| `game/tex/cidade/cidade_p1_leve.webp` (Leve, 1024 × 1280) | 210 KB |
| `game/models/cidade/*.glb.txt` (Médio/Alto, 21 arquivos) | 1683 KB juntos |
| `game/models/cidade/*_leve.glb.txt` (Leve, 21 arquivos) | 600 KB juntos |
| `game/tex/int/int_modelos.webp` (4 × 4 células de 256) | 129 KB |
| `game/models/int/*.glb.txt` novos (5 móveis, lixeira de casa, 3 comidas; Médio/Alto) | 516 KB juntos |
| `game/models/itens/*.glb.txt` + `game/tex/itens/*.webp` (garrafa, lata) | 82 KB juntos |

## 10. Cidade parte 3 — frutas da comida (2026-12-05, worktree `palhoca-z-cidade3`)
Meshy CLI 0.4.0, texto→3D: prévia (20) + refine sem PBR (10) = 30 por fruta. Saldo **1266 → 1206 (60 créditos; teto 450)**.
Higgsfield: nada gerado. Prompts sem marca ("no text, no logos, no sticker"); detalhes em `tools/cidade/meshy_tarefas.json` (`parte3`).

| Objeto | Prévia | Refine | Triângulos Médio/Alto / Leve | Créditos |
|---|---|---|---|---|
| maçã | 01a247bf-127f-7675-ba3d-18fd60f000d9 | 01a247c1-fdde-7395-948b-27a710e69e48 | 300 / 120 | 30 |
| banana | 01a247bf-1cda-7393-98ae-2ba7a2f02980 | 01a247c2-099b-7681-95d3-e1b204777572 | 260 / 110 | 30 |

- Reduzidas localmente (pymeshlab, `tools/cidade/preparar_p2.py` com `P2_SO=maca` / `banana`), textura 256 px.
- Arquivos: `game/models/itens/{maca,maca_leve,banana,banana_leve}.glb.txt` (58 KB juntos), `game/tex/itens/{maca,banana}.webp` (9,5 KB juntos).
- Originais (GLB com textura 2048) ficaram no rascunho da sessão, fora do repositório.
