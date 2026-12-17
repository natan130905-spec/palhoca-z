# Etapa 6 · Mapa v2 (prédios reais do Overture, chão sem Esri)

Branch `etapa6-mapa` (cópia `/home/user/palhoca-z-mapa`), base `etapa4c-janelas-v1`. Restauração: tag `restauracao-pre-mapa`
+ `/home/user/palhoca-z-backups/restauracao-pre-mapa.tgz`. Autorizado pelo jogador (2026-12-02): trocar os prédios pelos do
Overture, mudar `map.json`, retirar a imagem Esri e o que veio dela, refazer mesas/loot (saves antigos perdem o loot).

## 1. Gerador
`python3 -I tools/build_map_v2.py` (≈ 10 s, determinístico). O antigo `tools/build_map.py` ficou como histórico (usa Esri: não rodar).

| Entrada (no repositório) | Fonte / licença | Para quê |
|---|---|---|
| `data/osm.xml` | OpenStreetMap, ODbL | ruas (idênticas ao mapa v1), nomes, praça, parques, água, árvores mapeadas, `building:levels` |
| `data/overture/buildings_2026-11-18.csv` | Overture buildings 2026-11-18.0, ODbL (OSM + Google Open Buildings + Microsoft); coluna de nome retirada | contorno dos prédios |
| `data/overture/places_categorias_2026-11-18.csv` | Overture places (Meta/Microsoft CDLA-Permissive-2.0, Foursquare Apache-2.0, AllThePlaces CC0); **só id, categoria, confiança, posição** — sem nomes | tipo/uso do prédio |
| `data/sentinel2/s2_20260821_tci_crop.png` | Copernicus Sentinel-2 L2A (cor real, 10 m), dados livres com atribuição | tom do chão e máscara de vegetação (árvores) |

Nada vem do Esri: `ground.jpg`, `minimap.jpg`, cor de telhado (`rc`), árvores e posições de casas foram todos refeitos.
`tools/sat.py` (baixava os ladrilhos Esri), `tools/sat_full.png` (mosaico Esri) e `tools/overlay.py` foram **removidos** do
repositório (continuam só no histórico do git). `tools/build_map.py` ficou marcado como obsoleto.

### Limpeza dos prédios (números da última geração em `docs/etapa6/mapa_resumo.json`)
1. Só o contorno externo (pátio interno vira prédio cheio). Fora do recorte (3 m da borda): descartado.
2. Descartados: subterrâneos e `class=roof` (coberturas, ex.: posto); < 20 m²; Google com confiança < 0,70 e < 40 m²;
   dentro de quadra/parquinho do OSM; sobre rio/água.
3. **Marcos 3D**: retângulo de cada modelo de `marcos.js` (+2 m) — nenhum prédio pode tocar (estátua, relógio, 3 postos,
   4 refletores, caminhão). Lista manual extra: `EXCLUIR_IDS` / `EXCLUIR_ZONAS` no topo do gerador (vazias hoje).
4. **Rua**: o que invade o leito (largura da rua − 0,3 m; ruas de serviço 3,6 m) é cortado; se sobra < 55% ou < 20 m², sai.
   A igreja (OSM) nunca é cortada.
5. **Sobreposição**: OSM primeiro, depois do maior para o menor. Se > 45% do menor está dentro de um já aceito, sai; senão é
   cortado (folga de 25 cm).
6. Recuo de 12 cm em todo prédio (paredes de vizinhos geminados não ficam no mesmo plano), simplificação igual ao v1
   (pontos < 0,8 m e quase colineares), lado menor do retângulo mínimo ≥ 3 m.
7. Ordem no arquivo: id do Overture (estável). Igreja Matriz = índice gravado em `map.marcos.igreja`.

### Tipo do prédio (`k`) — ordem de prioridade
1. Classe do OSM no Overture (`apartments`, `retail`, `commercial`, `church`, `school`, `warehouse`, `hotel`…).
2. Subtipo do Overture (`medical`/`civic`/`entertainment` → `public`, `education` → `school`, `religious` → `church`, `commercial`).
3. Uso pelo Overture places (ponto dentro do prédio + 2 m; senão o prédio mais perto até 10 m; confiança ≥ 0,5):
   público/saúde ≥ 400 m² → `public`; igreja → `church`; escola → `school`; hotel → `hotel`; mercado ≥ 250 m² → `supermarket`;
   indústria ≥ 300 m² → `industrial`; outro uso → `retail` (frente a < 9 m da rua) ou `commercial`.
4. Sem dado: ≥ 700 m² → `warehouse` (galpão); 350–700 m² a < 500 m da praça → `apartments` (alto); resto → `house`.

Ambientes do loot atual (`loot.js envOf`): casa = `house`/`apartments`/`hotel`; comércio = `retail`/`commercial`/`supermarket`;
galpão = `warehouse`/`industrial`; público = `church`/`chapel`/`school`/`public`/`grandstand`/`stadium`.

### Andares (`f`) — regra
1. `num_floors` / `height`÷3 do Overture, ou `building:levels` do OSM (33 prédios têm).
2. `apartments`: ≥ 250 m² sorteia 4/5/6/8/10/12 (pesos 3/3/2/2/1/1); menor: 3–4. `hotel` 3. Igreja/escola/público 2 (1 se ≥ 1500 m²).
   Galpão/indústria/mercado/arquibancada 1.
3. Comércio a < 350 m da praça: 1/2/3/4 (pesos 2/4/2/1), ≥ 500 m²: 1–2; longe: 1 ou 2 (3:2).
4. Casa: < 70 m² 1 (85%) ou 2; 70–160 m² 1/2/3 (65/30/5%); 160–350 m² 1/2/3 (40/50/10%); maior 1/2 (40/60%).
O sorteio usa um hash do id do Overture (não muda se outro prédio mudar). Máximo 14. Pé-direito `h` 3,0 m (3,2 m se > 1500 m²).

### Nomes fictícios da praça
22 prédios em volta da Praça 7 de Setembro recebem `n` (nome fictício, RELATORIO §7) e `u`. Sem marcas reais.
Dois nomes não acharam prédio a ≤ 18 m (Casa Sul Eletro, Ouro Já) e ficaram de fora.

## 2. Formato do `map.json` (o jogo lê; compatível com o v1)
```
{ size:[W,H], bbox:[W,S,E,N], roads:[[tipo, largura, [[x,z]…], nome]…], names:{rua:[x,z]}, spawn:[x,z],     ← iguais ao v1
  buildings:[{ p:[[x,z]…] (anti-horário, sem repetir o 1º), f:andares, k:tipo, h:pé-direito, rc:[r,g,b], wc:[r,g,b],
               s:'o'|'g'|'m' (NOVO: fonte da forma), u:uso (NOVO, opcional), n:nome fictício (NOVO, opcional) }…],
  trees:[[x,z,escala]…  ou [x,z,escala,1] = palmeira (NOVO 4º valor; o jogo atual ignora)],
  cars:[[x,z,ry,cor]…], versao:'v2-overture-2026-11-18' (NOVO), marcos:{igreja:índice} (NOVO), fontes:'…' (NOVO) }
```
- `rc`/`wc` agora são por regra (o jogo já usa o estilo do kit em `houses.js` e não lê esses campos para a cor).
- **Para a equipe de interiores**: a estrutura do prédio não mudou (`p,f,k,h`). Mudaram os índices (o prédio *i* do v1 não é
  o mesmo do v2) e o número de prédios (2.340 → 2.061). Qualquer dado por índice de prédio precisa ser refeito; prefira chavear
  pela posição/centro ou pelos campos novos. `world.js` passa `src`, `uso` e `nome` no objeto do prédio.
- **Atualização da praça (`v2-overture-2026-11-18-praca1`)**: nenhum prédio dentro da praça (o quiosque é modelado em `game/js/praca.js`);
  saiu o índice 1802 (forma da Microsoft do quiosque), então **2.060 prédios e os índices ≥ 1802 caem 1**; igreja 1951 → 1950. Os 5 táxis do
  ponto entram depois do corte dos carros (260 carros). Arquivo novo opcional `game/data/praca.json` (ver `docs/etapa6/PRACA.md`).
- **Vista de cima (2026-12-03): `map.json` não mudou** (mesmos 2.060 prédios, mesmos índices, mesma `versao`; arquivo idêntico byte a byte).
  O telhado novo é escolhido no jogo pelo id do prédio; o chão só mudou no `ground.jpg`. Nada muda para a equipe de interiores.

## 3. Jogo (o que mudou no código)
- `main.js`: carrega `data/minimap.jpg` (mapa desenhado) para o minimapa; antes o minimapa usava a foto do chão.
- `world.js`: prédio guarda `src`, `uso`, `nome` (só leitura; nada de física/setores/LOD mudou).
- `marcos.js`: igreja encaixa no índice `map.marcos.igreja` (se faltar, usa o antigo 12).
- `diag.js`: "real × gerado" virou "real · OpenStreetMap / Google Open Buildings / Microsoft" + nome fictício + uso.
- `invui.js`: o save grava `map: versao`. Save de outra versão: **registro do loot das mesas zerado**, itens que estavam em mesa
  descem para o chão, itens e baús construídos que caem dentro de um prédio novo vão para o lado de fora mais próximo.
- `index.html`: atribuição no HUD, no menu (créditos) e no diagnóstico; removida a menção ao Esri.
- `world.js` `inOtherBuilding(x, z, pegada, folga)`: consulta os polígonos do `map.json` (grade de 16 m).
- `houses.js`: com prédios reais encostados, a **porta** não pode dar para dentro de outro prédio (testa 3 pontos a 0,4 e 1,0 m para fora;
  tenta outro trecho da mesma parede; na frente, se nenhum trecho servir, fica a porta original) e o **muro** da frente (com laterais)
  não é criado se atravessar outro prédio. Os sorteios do `rnd` mudam por isso (só afeta o próprio mapa v2).
- `furniture.js` `obstaclesFor`: a passagem da porta do prédio vizinho (até 3 m da caixa do prédio) também é obstáculo para mesa e baú.
- **Telhados (vista de cima, 2026-12-03)** — `houses.js`: o telhado de duas águas continua igual (regra `pitched` e sorteio `rnd`
  intocados: mesas, portas e colisão não mudam). O telhado **sem duas águas** (laje com platibanda; estimativa ~58% dos prédios do mapa v2, porque
  muitos contornos reais têm mais de 4 cantos) deixou de ser sempre concreto cinza: a peça `flat` usa a região da telha do atlas com
  variante pelo código da instância (0 cerâmica colonial, 1 fibrocimento, 2 laje de concreto = o visual antigo). `flatRoofStyle(id…)`:
  casa 65% cerâmica (telhado embutido atrás da platibanda) / 15% fibrocimento / 20% laje; comércio 45% fibrocimento / 35% laje / 20%
  cerâmica; galpão/indústria/mercado ou > 600 m² 70% fibrocimento (cinza ou zinco claro) / 30% laje; prédio alto (apartamentos, hotel,
  4+ andares) 85% laje clara / 15% fibrocimento; público 45% cerâmica. Tom por prédio (nova, gasta, clara, escura). Determinístico pelo id
  (chaves próprias 20–22). Longe (LOD): a caixa simplificada do telhado usava a foto `roofg_c` (cinza quadriculada — de cima parecia a
  fachada com janelas); agora usa a foto de concreto (neutra, já carregada) × a cor média da variante (`farRoofColor`). Sem malha,
  material, textura ou chamada de desenho a mais; `roofg_c` deixa de ser enviada à GPU.
  **Revisão (2026-12-03):** no Médio/Alto a caixa de longe usa o mesmo tipo de material do telhado de perto (PBR, rugosidade 0,9, reflexo
  do céu 0,9). Medido com `test/etapa6/lod_telhado.js` (centro do telhado visto de 45 m): no Alto a laje de longe saía 130,126,121 contra
  154,164,169 de perto, e a cerâmica 91,33,7 contra 114,60,31 (era o "marrom-escuro" de longe); agora 155,166,171 e 113,59,31. No Leve
  já batia (Lambert nos dois) e continua batendo. A cor de cada peça varia ±4% e o shader desenha fiadas/canais de telha (colonial) e
  ondas (fibrocimento) em metros da própria peça, sumindo quando ficam menores que um pixel. Sem textura, malha ou chamada a mais.
- Mesas e loot: continuam sendo geradas por prédio (id `prédio×8+n`), agora sobre os prédios reais — **todas mudaram**.
  → Depois refeitas como **mesas v13** (quantidade pela área, 4.489 mesas, fixtures `mesas_v13.json`/`loot_v13.json`): ver `docs/etapa6/MESAS.md`.
  `test/audit/fixtures/mesas_v11.json`, `mesas_antes_circulacao.json` e `loot_v12.json` ficaram obsoletos (g2/i1 comparam com eles).

## 4. Chão e minimapa
**Vista de cima (2026-12-03, autorizado pelo responsável: mudar o visual do chão/telhados sem mudar a geografia).** Restauração
`restauracao-pre-vista-cima` (+ `.tgz`). Antes o chão era o Sentinel-2 desfocado (10 m/pixel) + faixa de 3,5 m de quintal: de cima
ficava borrado e os terrenos sem prédio pareciam buracos.
- `ground.jpg` continua **2048²** (0,67 m/px; 621 → ~831 KB no arquivo depois da revisão; mesma memória na GPU). Cada pixel recebe um **tipo** vindo dos
  vetores (imagem de tipos + imagem de cor-base) e depois textura procedural por tipo:
  1. **Quadras** = recorte − leito − calçadas. **Lotes** = Voronoi dos contornos dos prédios (pontos a cada 2 m no contorno; cada
     prédio fica com o chão mais perto dele, até 18 m), cortado na quadra. É uma aproximação (não é o cadastro real dos lotes).
  2. Quintal por lote, sorteio estável pelo id do Overture: casa 42% grama / 28% cimentado / 18% terra / 12% misto; comércio 45%
     cimentado / 25% terra / 15% grama / 15% misto; galpão 45% cimentado / 35% terra / 10% grama / 10% misto; prédio alto 55% cimentado
     / 45% grama; público 50% grama. Se o Sentinel-2 vê vegetação em > 50% do lote, vira grama (ou misto); se < 8% e saiu grama numa
     casa, vira cimentado ou terra. **Revisão:** o cimentado fica só junto do prédio (4 m na casa, 6 m em comércio/prédio alto/público,
     8 m no galpão); o resto do lote é grama, terra ou misto. Manchas do cimentado mais fracas (de cima pareciam camuflagem).
  3. Calçada de 2 m em volta dos prédios altos (revisão: a de 1 m em volta das casas virava, andando, faixa clara borrada de 2–3 m);
     **muro** (linha clara de 1 px + sombra) nas divisas entre lotes, misturado ao chão (45% / 25%), fora do trecho encostado em prédio
     e fora da frente do lote (junto da calçada, onde parte das casas tem muro 3D).
  3b. **Piso do prédio = cor do telhado** (revisão): o jogo só desenha prédios até a distância de visão; além dela (o terço mais longe
     da vista de cima no Leve) aparecia o piso cinza pintado no chão. Agora a pegada é pintada com a cor média do telhado que o jogo usa
     naquele prédio (tinta × média linear da foto da variante), meia-água mais escura nos de duas águas e borda escura. A escolha do
     telhado vem de `data/etapa6/telhados_jogo.json`, exportado do próprio jogo (`test/etapa6/dump_telhados.js`, guarda o md5 do
     `map.json`; o gerador avisa e volta ao cinza se não bater), porque "duas águas" depende do sorteio `rnd` sequencial do `world.js`.
     **Rodar o dump de novo se `houses.js` mudar o sorteio dos telhados.** De perto o piso fica escondido pelo piso do jogo; no Médio
     (piso do jogo some a 20 m, prédio a 40 m) a cor do telhado pode aparecer por uma porta aberta entre 20 e 40 m.
  4. O que sobra da quadra longe de prédio = **terreno baldio** (terra com manchas de capim de 5–15 m) ou **mato** onde o Sentinel-2
     vê vegetação. **Nenhum prédio foi inventado** (não há evidência clara de prédio sem pegada; `s="gerado"` não foi usado).
  5. Por cima, áreas do OSM: parques (grama), mata, **quadras** (campo de grama com faixas de corte de 5 m, linhas, área e terra gasta
     na boca do gol; quadra de cimento pintada em verde-acinzentado com linhas; areia), entorno do estádio em terra, **estacionamentos
     com vagas** a cada 2,5 m, água, rios, praça (paver com faixas terracota, igual a antes), parquinho, calçadas, trilhas, ruas, piso
     dos prédios.
  6. Textura: grama com manchas e partes secas, cimentado com manchas de sujeira, terra com tufos de capim, mato com touceiras; ruído
     fino em tudo. **Sentinel-2 só tinge 12%** (o tom geral do lugar, sem o borrado).
- O "campo verde liso" da vista do bairro era o polígono OSM `way/992773916` (`building=school`, `leisure=pitch`, `sport=multi`,
  `roof:shape=round`): uma **quadra coberta** da Escola Ivo Silveira. O gerador sempre o tratou como quadra (e retira prédios dentro
  de quadra), então no jogo não há telhado. Agora é desenhado como quadra poliesportiva pintada com linhas. **Pendente (decisão):**
  acrescentar o ginásio como prédio (fim da lista, índice 2060) mudaria mesas, referências g2/mesas e a versão do mapa (saves perdem o loot).
  A revisão sugeriu pintar no chão um telhado curvo de metal no lugar da quadra; **não foi feito**: andando, o jogador veria um telhado
  deitado no chão (pior que a quadra, que parece uma quadra aberta), e a regra é não piorar o chão. O certo é o prédio (decisão acima).
- Densidade (revisão): **não** foram pintados anexos/edículas no chão dos quintais nem criadas casas `s="gerado"`. Telhado pintado no
  chão só engana de longe; andando nos quintais ele apareceria deitado no chão. Casas geradas no fim da lista (sem mudar índices) ficam
  para decisão do responsável (mudam mesas, loot e saves).
- Técnica: os furos dos polígonos (lote sem o prédio) são desenhados por máscara; antes o Pillow desenhava o contorno do furo em branco.
- `minimap.jpg` 1024² e `map.json`: **idênticos** aos de `etapa6-mapa-v1` (o gerador refaz os dois; conferido com `git status` depois de rodar).
- Árvores: 4 do OSM + 17 palmeiras dos canteiros da praça + 3 de copa larga + vegetação do Sentinel-2 (grade de 7 m, 42% onde
  é verde no satélite, 20% em parque/mata do OSM), fora de prédios (1,8 m), calçadas, trilhas, quadras, água, estacionamentos,
  parquinho e da praça. Máximo 3.000.
- Carros: mesma regra do v1 (semente 7), sem cair em prédio/praça/marco, + 5 táxis brancos no ponto da praça (rua norte).

## 5. Atribuição (obrigatória)
"© colaboradores do OpenStreetMap · Overture Maps Foundation · Google Open Buildings (CC BY 4.0) · Microsoft (ODbL)" +
"contém dados Copernicus Sentinel-2 modificados (2026)" + "usos das lojas: Overture places (Meta, Microsoft, Foursquare)".
O `map.json` é um banco derivado e deve ser oferecido sob ODbL 1.0 (campo `fontes`).

## 5b. Nomes no DIAG (`game/data/landmarks.json`)
Os 84 pontos com nome do OSM continuam, mas os **62 estabelecimentos comerciais** (lojas, bancos, farmácias, lanchonetes, postos,
hotéis, clínicas e escolas particulares, shopping) receberam **nomes fictícios** coerentes com a categoria
(`tools/etapa6/nomes_ficticios_landmarks.json`, chave = elemento do OSM; aplicado por `tools/etapa6/landmarks_ficticios.py` e por
`tools/landmarks.py`). Lugares públicos (igrejas, escolas públicas, praças, órgãos públicos, estádio, bibliotecas, bombeiros) e o
endereço ficam com o nome real. Ex.: Havan → Magazine Grande Sul (a6/a7 buscam esse nome), McDonald's → Burguer da Esquina.

## 6. Limitações
- Alturas por regra (nenhuma fonte aberta tem altura aqui, exceto ~33 prédios do OSM). Formato de telhado continua do kit.
- Google pode ter 10–20% de falsos prédios (precisão do próprio Google); imagens de ~2022–2023.
- O recorte do Sentinel-2 é um retângulo em UTM esticado para o recorte do jogo (erro de ~10–20 m; só usado desfocado).
- Lotes do chão por Voronoi (aproximação); muros só desenhados no chão (não há muro 3D novo). Telhado cerâmico em laje é "embutido"
  (plano atrás da platibanda): de cima parece telhado; de perto, na rua, não aparece.
- A praça (quiosque, bancos, tendas, varais…) não foi modelada nesta tarefa: ficaram só o chão de paver, as palmeiras como
  árvores, o quiosque como prédio real (Microsoft) com nome fictício e o ponto de táxi.
