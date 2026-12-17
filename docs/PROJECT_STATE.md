> **Aviso (2026-12-17):** o servidor de trabalho foi trocado e a cópia local se perdeu (testes, ferramentas, backups,
> `docs/mapa`, arquivos crus do Meshy). Este repositório foi montado com:
> - `game/` = o jogo publicado v34 (repositório `palhoca-z-jogo`, commit 521d7cf) — a fonte em uso;
> - `docs/` e `tools/` = cópia de 2026-12-09 (anterior às versões 32–34).
> Versões depois desta cópia: v32 (zumbis novos e furtividade, cabine do carro, 7 chefes, mineração, tela de fabricar,
> sons do inventário, parkour e escada), v33 (abertura nova, Osni com voz gravada, tutorial, sem "surgir do nada",
> cache por service worker), v34 (armas mais fáceis de achar: `game/js/loot.js`).
> v35 (2026-12-17): começa só com o celular (`items.js` STARTING_KIT); taco no chão ao acordar (`historia.js` `_tacoAoAcordar`)
> e no ponto inicial (`invui.js`); botão "Novo jogo" no menu (`main.js` SAVES_JOGO + `index.html`). Teste leve com Playwright
> (`?historia=1`, pois a história desliga sob webdriver): save apagado, abertura roda, mochila = celular, taco a 1,4 m, 0 erros.
> App 1.0 (2026-12-17): `app/` (Capacitor 9) — Android AAB/APK assinados (targetSdk 37), projeto iOS pronto para Xcode (precisa Mac).
> Passo a passo em `app/LEIA-ME.md`. Chave de envio fora do git (`app/chave/`). Política: `game/privacidade.html`.
> Teste do www do app com rede de fora bloqueada: 0 pedidos externos, 0 erros, abertura roda.
> v35.1 / app 1.0.1 (versionCode 2): caixa da conversa do Osni some com o celular aberto (a voz continua) e a última fala
> ("abre esse celular aí") termina ao abrir o celular; caixa acima da camada do celular (z 8).
> Publicar: copiar `game/` para o repositório `palhoca-z-jogo`. Ao mudar arquivo listado em `game/sw.js` (ARQ),
> atualizar o hash sha1 (12 letras) e trocar o BUILD em `game/sw.js` e `game/js/inicio.js`.

# Palhoça Z — Estado do projeto

> Memória permanente. Atualize ao fim de cada etapa. Legenda: ✅ implementado e testado · 🟡 implementado, teste parcial/limitado · 📋 planejado (não existe no código).

## 1. Visão
Jogo de sobrevivência zumbi em **primeira pessoa**, mundo aberto, no **centro real de Palhoça (SC)**, para jogar com amigos no **celular** (navegador) e no PC. Inspirações declaradas pelo usuário: estilo Project Zomboid em primeira pessoa; visual "tipo CoD Mobile" no futuro. Pilares: destruir **tudo** com física, sobreviver (comida, saque, noite perigosa), construir, explorar a cidade real.
**Modos planejados 📋:** solo (o único hoje), **cooperativo**, **PvP com zumbis**.
**Prioridade atual do usuário:** mecânicas antes de gráficos.

## 2. Tecnologia e hospedagem
- HTML + JavaScript (módulos ES, **sem build**). Three.js **0.170.0** e Rapier3D-compat **0.21.0** via importmap (cdn.jsdelivr.net). Fontes: Google Fonts.
- Publicado como artifact privado do claude.ai: **https://claude.ai/artifact/XoukNyQCvhQNHLvP2ZVGGY** (página `game/index.html` + arquivos). Publicar = ferramenta Artifact com o mesmo `file_path`/`url`. Service worker/PWA não funcionam no artifact.
  **Desde 2026-12-08 a oficial tem a `integracao-2`** (mãos V3.1 + vegetação v1 + HUD v2 + gráfico na pausa; versões 27/28 do artifact; ver §10an/§10ao).
  Antes: `maos-v2` = versões 25/26 (v26 id `1796657671-fa03`, §10ag); `integracao-1` = versões 22/23/24 (v24 id `1796642345-c63c`, §10ae); `cidade-p3` = versões 19/20/21 (v21 id `1796596855-0564`, §10z); `cidade-p2` = versões 16/17/18 (v18 id
  `1796510706-1d54`, §10y); `cidade-p1` = versões 13/14/15 (v15 id `1796482391-98c4`); v12 antiga = versão 12 (id `1795022554-05f7`).
- **Decisão do responsável (2026-12-05):** "Publica de uma vez, em vez de mandar prévia, me manda o jogo inteiro de uma vez". Daqui em diante **a publicação vai direto na oficial** (XoukNyQCvhQNHLvP2ZVGGY); a prévia não é mais usada para novas entregas.
- **Prévia (antiga, não é mais usada):** https://claude.ai/artifact/XbrsfUFFJJ3xkaGT1sbZH1 — desde 2026-12-04 tem a **integração v1** (tag `integracao-v1`, commit 0673954; ver §10o).
- **Publicação / recuperação (v8+)**: o artifact também guarda `projeto/CLAUDE.md`, `projeto/docs/PROJECT_STATE.md` e `projeto/test/` (testes). Em um ambiente novo: ler o artifact (ação `read`, `path` de cada arquivo) e recriar `game/` (`index.html`, `js/`, `data/`, `tex/`) e `projeto/*` na raiz. Ao republicar, enviar no `files` os arquivos alterados + docs e testes.
- Qualidade gráfica: Leve (0, celular fraco/Redmi Note 11), Médio (1), Alto (2). Leve = Lambert sem sombras; Médio/Alto = PBR + sombras.
  Trocar no menu de pausa salva e recarrega a página, voltando ao mesmo ponto (§10ak, branch `grafico-pausa`).
- Celulares disponíveis para testes reais (lista registrada; nenhuma mudança feita só por causa dela): **Redmi Note 11** (referência, mais fraco), iPhone 14 Pro, iPhone 15, iPhone 16 Pro, POCO X6, Moto G 5G (geração a confirmar), Moto G06, Motorola Edge 60 Neo.

## 3. Dados e geografia
- Área: lon −48.6760…−48.6620, lat −27.6520…−27.6400 (1380,6 × 1326,8 m). Mundo: **x = leste, z = sul (norte = −z)**, metros, Mercator linear no recorte. Ponto inicial: Praça 7 de Setembro (−27,645986, −48,667213), mundo (176,2; −1,6).
- **Mapa v2 (Etapa 6, branch `etapa6-mapa`, ver `docs/etapa6/MAPA.md`)**: `game/data/map.json` gerado por `tools/build_map_v2.py` — **2.060 prédios
  reais** (versão `v2-overture-2026-11-18-praca1`; eram 2.061 até a praça tirar a forma do quiosque, índice 1802) do Overture Maps 2026-11-18.0 (104 OSM, 1.753 Google Open Buildings, 204 Microsoft; limpeza: < 20 m², sobreposição, leito da rua,
  marcos 3D), tipo pelo Overture places/OSM, andares por regra; 285 ruas (idênticas ao v1, OSM), 3.000 árvores (OSM + praça + vegetação do
  Sentinel-2), 260 carros. Campos novos: `s` (fonte), `u` (uso), `n` (nome fictício), `versao`, `marcos.igreja`, árvore com 4º valor (palmeira).
- `game/data/ground.jpg` e `minimap.jpg`: **gerados dos vetores** (ruas, calçadas, praça, quintais, parques do OSM) e tingidos com Copernicus
  Sentinel-2 (2026). Desde §10k o chão é desenhado por lotes (Voronoi dos prédios), com muros, baldios/mato e textura procedural; o
  Sentinel-2 só tinge 12%. **A imagem Esri saiu do jogo e do repositório** (`tools/sat.py`, `sat_full.png`, `overlay.py` removidos; `build_map.py` obsoleto).
- Atribuição no HUD, menu e DIAG: "© colaboradores do OpenStreetMap · Overture Maps Foundation · Google Open Buildings (CC BY 4.0) · Microsoft
  (ODbL)" + Copernicus Sentinel-2. O `map.json` é banco derivado sob ODbL.
- `game/data/landmarks.json` (`tools/landmarks.py`): 84 lugares reais com nome (OSM); desde §10k os 62 estabelecimentos comerciais têm nome fictício. A lista `predios_osm` não é mais usada (DIAG usa `s`).
- (v1, até a Etapa 4c: 2.340 construções, só 114–117 reais, resto gerado onde a imagem Esri mostrava telhado.)
- Texturas `game/tex/*`: ambientCG (CC0; não reconfirmado na última verificação).
- Auditoria verificou: alinhamento OSM×satélite correto, orientação correta, transformação ida-e-volta exata. Constantes de escala têm erro de 0,22% N-S (~3 m) e 0,07% L-O — **não corrigido** (aguarda autorização).

## 4. Arquivos principais (`game/js`)
| Arquivo | Função |
|---|---|
| main.js | `Game`: inicialização, loop (física fixa 1/60, até 3 passos), `_sky` (luz sol/lua, neblina), save do relógio, resolução dinâmica, eventos (`noise`, `loot`, `explosion`, `gameOver`) |
| world.js | Mundo: chão, prédios→peças, malhas por quarteirão + LOD, setores de física (`streamTick`, `_loadStep`, `_unloadStep`), destruição (`damageChunk`, `_fracture`, `checkSupport`, debris), portas, árvores, carros, caixas, explosões |
| houses.js | Atlas de textura (Etapa 4: fotos geradas em `tex/br`, 1024² no Leve, 2048² na cor no Médio/Alto), 14 peças-modelo (parede, janela, porta, vitrine, porta de aço, telha, laje, oitão, muro…), paleta de 24 cores e variantes por prédio (codificadas na cor da instância), `genBuilding` |
| roads.js / materials.js / sky.js | Ruas 3D e calçadas; materiais; céu (Sky three.js + nuvens + lua + estrelas; Etapa 4: sol leste→norte→oeste, Cambirela no horizonte) |
| atmos.js | Etapa 4: névoa de altura com brilho do sol, gradação de cor, vinheta, grão (Médio/Alto), exposição por hora — tudo por uniforms compartilhados (`ATM`), sem passe extra e sem recompilar |
| marcos.js | Etapa 4: marcos 3D (GLB em `game/models`): igreja, estátua, relógio de sol, postos, refletores, caminhão dos Bombeiros — carregam perto, liberam longe, colisão por caixas, nome no DIAG |
| player.js | Controlador cinemático Rapier, armas (Taco, Marreta, Pistola), dinamite, lanterna, fome/fôlego, câmera (respiração, balanço) |
| zombies.js | Zumbis instanciados, IA (visão, audição, perseguição, bater em paredes), física só perto (58 m) |
| clock.js | Relógio de 24 h (horas totais), fases, eventos `hour/phase/day`, ciclo de 7 dias, save |
| build.js | Etapa 3: modo de construção de baú — prévia verde/vermelha, validação (limite, alcance, visão, colisores, porta, item solto, circulação dentro de casa), confirmar/girar/cancelar (PC: E/clique, R, Esc; celular: OK/GIRAR/SAIR) |
| loot.js | Etapa 2: loot das mesas — ambiente por tipo de construção, tabela de probabilidades, `lootFor(mesa)` determinístico (semente fixa + id da mesa), vagas no tampo sem sobreposição, `TableLoot` (cria itens a ≤ 30 m, retira a > 45 m, registra coletados) |
| furniture.js | Mesas: posição por prédio (semente própria), validação 2D (paredes, portas, caixas, árvores, mesas), circulação (grade 0,2 m, raio do jogador, nenhum canto inacessível ≥ 0,1 m²), modelo da mesa |
| items.js / inventory.js / pickups.js / invui.js | Catálogo de itens; contêiner genérico (`ItemContainer`, `transfer`); itens no mundo + mesa; tela do inventário/baú, coleta, `xfer` |
| chests.js | `ChestRegistry` (Etapa 3: malha única para todos os baús, altura do piso, remoção, recriação dos construídos no save e migração do baú de teste): baús com `id` único, `kind` (`teste`/futuro `construido`), `owner` (futuro multiplayer), colisor, `pick`, `toJSON/load` |
| diag.js | Modo de diagnóstico geográfico |
| ui.js / fx.js / audio.js | Controles (toque/teclado/mouse), HUD (barras, bússola, barra rápida, menu ≡, BOMBA/LUZ contextuais), minimapa; partículas; sons sintetizados |
| interact.js | Interação contextual: alvo do USAR (item/baú/porta), raio contra paredes, aviso perto da mira, botão USAR só quando possível, 0,25 s sem piscar |
| icons.js | Ícones próprios em SVG (HUD, controles, itens) |
| visao.js | Personagem V1: campo de visão (~100° horizontal), desfoque periférico (Médio/Alto real, Leve névoa), liga/desliga e ordem do nariz/ombros; opções `pz_nariz`/`pz_desfoque` (§10aa, §10ab) |
| corpo.js | Personagem V1b: nariz 3D (2 cópias = visão dos 2 olhos) e ombros 3D de camiseta preta presos à câmera, iluminados pela cena; `setPele(hex)` (§10ab) |
| maos.js | Personagem V2/V3: braços e mãos em 1ª pessoa (1 malha com ossos, 1 chamada: braços + item na mão + bandagem + relógio), pegada em cada arma (IK de 2 ossos, dedos por pose), ombros dos braços, animações por quadros-chave ligadas aos eventos (trocar, pegar, comer, beber, curativo, usar, arremessar, recarregar), `setPele(hex)` igual ao nariz (§10af); V2.1: formas redondas, unhas, nós dos dedos, tom de pele no shader, manga grafite, relógio com mostrador (§10ah); **V3**: malha da mão/braço feita no Blender (`models/maos/maos_v3_{leve,alto}.glb`, 3 falanges, unhas, normal assada), V2.1 como plano B (§10ai) |

## 5. Sistemas implementados
- ✅ **Desenho por quarteirões (96 m) + LOD**: peças agrupadas por tipo em `InstancedMesh` com 1 material (atlas) e 14 geometrias compartilhadas; perto = peças detalhadas, longe = caixas (−88% triângulos); interiores só < 20 m; portas/árvores/ruas somem além da visão. ⚠️ Toda a cidade é criada na abertura (3.230 malhas) — não é carregamento real de desenho (etapa C pendente).
- ✅ **Física por setores (48 m, 812 setores)**: carga/descarga **em fatias de tempo real** (12%/5% do quadro), área crítica de 24 m pronta antes de mover (jogador "segura" com aviso "Preparando área…"), teleporte espera, corpo fixo único para colisores estáticos, guardas contra colisor duplicado/órfão, zumbis só ativam em setor pronto.
- ✅ **Destruição**: paredes em placas que viram grade de quadrados (~4×4) no golpe; grafo de apoio + regra de carga por andar (desaba); lajes que se partem; destroços com limite e congelamento; explosões; portas que abrem/quebram.
- ✅ **Casas**: telhado de duas águas (72%) ou laje com platibanda, janelas com vidro, porta de madeira, barra, muro com portão, piso, parede interna, lojas com vitrine.
- ✅ **Dia e noite**: dia de 30 min (menu 10/20/30/60, `pz_daymin`), fases (Madrugada, Amanhecer, Manhã, Tarde, Pôr do sol, Noite), sol e lua na **mesma luz direcional**, noite com luz mínima (brilho ~22–25/255), postes acesos, clima diário sol/nublado/encoberto (sem chuva), `isNight` 18h05–5h54 (igual ao critério antigo dos zumbis), save `pz_clock_v1`, controles de teste no diagnóstico (+1 h, +6 h, ×60; teclas T/Y).
- ✅ **Inventário** (20 espaços): empilháveis (munição 60, comida, materiais), armas individuais com `uid`; tela (botão Inv / tecla I) com usar, equipar, mover, descartar 1/tudo; coleta com USAR (aviso na tela); mesa + 8 itens de teste perto do início; controles bloqueados com a tela aberta (relógio continua). **Munição e dinamite vêm do inventário**; saque de caixas vai para o inventário (ou chão se cheio). Save único por transação `pz_inv_v1` (inventário + itens no chão). Última arma não pode ser descartada.
- ✅ **Baús** (30 espaços): baú de teste `bau-teste-1` (caixas simples, sem textura) a 3,4 m do início, com colisão. USAR abre inventário + baú juntos; transferir **1 / Metade / Tudo** nos dois sentidos (armas: só Tudo, mantêm `uid`); mover dentro do baú; o que não cabe fica na origem (“Baú cheio.”, “Inventário cheio.”, “Só couberam n.”); última arma não sai do inventário. USAR escolhe o alvo mais centralizado na mira (item ou baú; alcance do baú ~2,4 m da borda); item só aos pés perde para baú mirado. Baú = 1 malha com cores por vértice (+1 chamada de desenho). Salvo junto no `pz_inv_v1` (`chests: [{id, kind, owner, x, z, ry, items}]`), carregamento valida itens e ignora baú desconhecido. Jogo novo = baú vazio.
- 🟡 **HUD nova (estilo próprio inspirado no Rust)** — testada em emulador (Redmi, iPhone 14, PC), **falta teste no Redmi físico**: barras finas vida/fome/fôlego (topo esq.), bússola + dia/hora/rua (topo centro), mochila + menu ≡ + minimapa 76 px (topo dir.), barra rápida = espaços 1–6 do inventário (toque ou teclas 1–6; arma equipada destacada), botões só com ícones em arco no polegar direito (ATACAR 82 px). Contextuais: **USAR** só mirando item/baú/porta ao alcance e sem parede no meio (aviso com nome + ação; "E" no PC); **BOMBA** só com dinamite (mostra a quantidade); **LUZ** à noite, lusco-fusco, sob telhado ou com lanterna ligada (de dia: menu ≡ ou F). Menu ≡: lanterna, DIAG, pausar, fase e abates. fps só no DIAG. Inventário/baú com ícones, rótulos maiores, botão Fechar grande; toque duplo num item com baú aberto = mover tudo. Botão ARMA removido (barra rápida e Q fazem a troca).
- ✅ **Mesas nas casas (sem itens)** — v11: todas as 2.328 construções têm 1–3 mesas (3.989), por tamanho (< 90 m²: 1; < 250 m²: 2; maior: 3). Id estável `prédio×8 + n`. Determinísticas, não vão para o save. Geradas na largada só perto do início (~60 ms); o resto aos poucos (`tablesTick`, ~1 ms/quadro) e sempre antes do setor ganhar colisão. Colisão por setor (fase 6 do streaming), desenho só a ≤ 24 m (1 chamada). Mesa fixa e itens de teste do início só com `#teste` no endereço; saves antigos: itens que estavam na mesa fixa descem para o chão. Indestrutíveis por enquanto.
- 🟡 **Loot nas mesas** (branch `etapa2-loot`, **não publicado**): ~35% das mesas vazias; casa: comida/água/curativo, às vezes munição, raro taco/pistola; comércio: comida/água; galpão: tábuas/pregos/ferramentas/dinamite; público: água/curativos. 1–3 itens por mesa, parados sobre o tampo. Itens só existem perto do jogador e não vão para o save; o save guarda `loot: {idMesa: vagas coletadas}`. Coleta parcial: o resto vira item comum salvo (sem duplicar). Desligado no `#teste`.
- ✅ **Diagnóstico** (P / menu ≡ → Diagnóstico): lat/lon, mundo, bússola, rua OSM, referências reais, real×gerado, teletransporte, copiar ponto, link OSM; celular: faixa compacta + tela de detalhes.
- 🟡 Zumbis (caixas, sem modelo realista), carros (empurráveis, alarme), árvores derrubáveis, fome/vida/fôlego, armas e dinamite — funcionam, testes só indiretos.

## 6. Problemas conhecidos e limitações
- Desempenho em **celular real não medido** (ambiente de teste sem GPU; usado processador 4× mais lento simulado). Picos raros da Rapier (~14 ms em 0,4% dos quadros no simulado).
- Etapas pendentes da auditoria: **C** (criar/liberar malhas por quarteirão), **D** (LOD mais fino/menos chamadas: Médio 115–194 chamadas), **E** (botões USAR e BOMBA se sobrepõem no iPhone).
- Geografia: 95% dos prédios gerados (não reconhecíveis), alturas inventadas, atribuição OSM incompleta no HUD ("© colaboradores do OpenStreetMap, ODbL" correto), imagem Esri com problema de licença, escala aproximada.
- Interiores vazios (sem móveis), sem escadas. Save não guarda posição do jogador, destruição nem zumbis.
- Mancha escura no chão vista uma vez em teste, não reproduzida.

## 7. Pontos de restauração (git local + `/home/user/palhoca-z-backups/*.tgz`)
| Tag | Conteúdo | Artifact |
|---|---|---|
| restauracao-v3 | casas detalhadas (antes do diagnóstico) | v3 |
| diagnostico-v1 / restauracao-v4 | modo diagnóstico | v4 |
| restauracao-etapaA | DIAG no celular | — |
| restauracao-etapaB | colisões seguras | v5 |
| restauracao-pre-dia-noite / dia-noite-v1 | ciclo dia e noite | v6 |
| restauracao-pre-inventario / inventario-v1 | inventário | v7 |
| memoria-v1 / restauracao-pre-baus | CLAUDE.md + este arquivo (antes dos baús) | — |
| baus-v1 | baús e armazenamento | v8/v9 |
| restauracao-pre-hud | antes da HUD nova (+ protótipos em docs/hud) | — |
| hud-v1 | HUD nova (aprovada no Redmi físico) | v10 |
| restauracao-pre-mesas | antes das mesas | — |
| versao-11 | Etapa 1: mesas nas casas + circulação | v11 |
| restauracao-pre-armas-v1 / **armas-v1** | Armas de fogo fase 1 (dados, acessórios, modelos, visualizador; branch `armas-v1`) — §10ap | não publicado |
| restauracao-pre-armas-v2 (= integracao-2, 84b9a83) / **armas-v2** | Armas de fogo fase 2: as 10 armas e 19 acessórios no jogo (inventário, mãos, tiro, mira, recarga, loot, save; §10aq, branch `armas-v2`, worktree `/home/user/palhoca-z-armas2`; `.tgz` de cada) | não publicado |
| restauracao-pre-mapa-v1 (= armas-v2) / **mapa-v1** | Celular + app Mapa: marcações, tela inicial de apps, números/zonas só no modo de revisão privado (§10ar, branch `mapa-v1`, worktree `/home/user/palhoca-z-mapa`; `.tgz` de cada). `docs/mapa` é privado | não publicado |
| restauracao-pre-mapa-v2 (= mapa-v1) / **mapa-v2** | Celular 3D na mão direita (aparelho genérico, tela inicial escura, Mapa em retrato, toque no aparelho, fundo nítido) (§10as) | não publicado |
| restauracao-pre-mapa-v3 (= mapa-v2) / **mapa-v3** | Celular no meio, duas mãos parado / uma andando, fundo levemente borrado só no mundo, tela em canvas HD (§10at) | não publicado |
| restauracao-pre-mapa-v4 (= mapa-v3) / **mapa-v4** | Mãos no celular: pegada calculada sobre o aparelho (dedos encostam, polegar inteiro sobre o vidro), teste de contato (§10au). Backup da v4 incremental (disco cheio) | não publicado |
| restauracao-pre-escala-v1 (= armas-v2, 67b06a5) / **escala-v1** | Escala: campo de visão 90° + opção no menu, andar 1,8 m/s com passo de 0,75 m, pés no piso desenhado (§10as, branch `escala-v1`, worktree `/home/user/palhoca-z-escala2`; `.tgz` de cada) | não publicado |
| restauracao-pre-armas-v2.1 / restauracao-pre-ombro-v21 / **armas-v2.1** | Armas v2.1: mãos refeitas (armas de fogo, taco/marreta, comer/beber/curativo, mão esquerda, nariz na mira, ponta dos ombros; §10ar, branch `armas-v2`; `.tgz` de cada) | não publicado |
| versao-12 | Etapa 2: loot nas mesas | v12 |
| restauracao-pre-etapa3 / etapa3-baus-v1 | Etapa 3: baús construídos | — |
| restauracao-pre-etapa4 | antes da Etapa 4 (= Etapa 3 pronta) | — |
| restauracao-pre-fluidez / restauracao-pre-visual-etapa4 | antes da fluidez / antes da parte visual da Etapa 4 | — |
| **etapa4-visual-v1** | Etapa 4: fluidez + visual + marcos (branch `etapa4-visual`, `.tgz` em palhoca-z-backups) | não publicado |
| restauracao-pre-diretor | antes da Etapa 4b (= etapa4-visual-v1) | — |
| **etapa4b-diretor-v1** | Etapa 4b: Ajuste Visual + memória de realismo + Diretor de Arte, depois do QA (branch `etapa4b-diretor`) | não publicado |
| restauracao-pre-janelas / **etapa4c-janelas-v1** | Etapa 4c: janelas de vidro (branch `etapa4c-janelas`, §10f) | não publicado |
| restauracao-pre-mapa / etapa6-mapa-dados-v1 | Etapa 6: só o mapa v2 (§10g; era a tag `etapa6-mapa-v1` até o QA final) | não publicado |
| restauracao-pre-praca / etapa6-praca-v1 | Etapa 6: Praça 7 de Setembro e lojas em volta (§10h) | não publicado |
| restauracao-pre-mesas-v13 / etapa6-mesas-v13 | Etapa 6: mesas v13 (§10i) | não publicado |
| **etapa6-mapa-v1** | **Etapa 6 completa + QA final** (mapa v2, praça, mesas v13; §10j) | não publicado |
| restauracao-pre-vista-cima / **etapa6-vista-cima-v1** | Vista de cima: telhados variados, chão por lotes, DIAG sem marcas (§10k) | não publicado |
| restauracao-pre-revisao-vista-cima / **etapa6-vista-cima-v2** | Revisão da vista de cima: pegada com cor do telhado, quintais, muro, LOD do telhado (§10k) | não publicado |
| **etapa6-mapa-v2** | **Etapa 6 + vista de cima (6b) + QA final** (§10k) | não publicado |
| restauracao-pre-interiores (+ pre-plantas/-mobilia/-detalhe3d/-quintais) / **etapa5-interiores-v1** | Etapa 5: interiores (branch `etapa5-interiores`, §10l) | não publicado |
| **restauracao-pre-integracao** (= etapa6-mapa-v2) | antes da integração mapa v2 + interiores + Diretor (branch `integracao-v1`, §10m) | — |
| integracao-v1-rc1 / restauracao-pre-qa-integracao (= b763544) | integração antes do QA final (§10m) | — |
| **integracao-v1** | **Integração v1 depois do QA final** (§10n; `.tgz` em palhoca-z-backups) | **prévia** 2026-12-04 (XbrsfUFF…, §10o); oficial não |
| restauracao-pre-pub-previa-integracao (= integracao-v1) | antes de publicar a prévia (§10o; `.tgz` em palhoca-z-backups) | — |
| etapa7-antes-inicio / etapa7-antes-L0 | Etapa 7: antes da preparação (§10p) / antes do L0 (§10q); `.tgz` em palhoca-z-backups | — |
| **etapa7-L0** | Etapa 7 · L0 base comum (§10q, branch `etapa7`) | não publicado |
| decor-antes-D0 | Decoração densa: antes do D0 (§10r); `.tgz` em palhoca-z-backups | — |
| **decor-D0** | Decoração densa · D0 memória primeiro (§10r, branch `etapa7`) | não publicado |
| etapa7-antes-qa-bloco1 | Etapa 7: antes do QA do bloco 1 (§10s); `.tgz` em palhoca-z-backups | — |
| **etapa7-bloco1** | **Etapa 7 · bloco 1 depois do QA** (§10s; `.tgz` em palhoca-z-backups) | não publicado |
| correcoes-antes / correcoes-pre-qa / **correcoes-previa-1** | Correções da prévia 1 e QA final (§10t; branch `correcoes-previa-1`, juntada à `etapa7` no merge; `.tgz` de cada) | não publicado |
| etapa7-antes-merge-correcoes (= etapa7-bloco1) | antes de juntar as correções da prévia 1 (§10u; `.tgz` em palhoca-z-backups) | — |
| **etapa7-bloco1-correcoes** | **Etapa 7 bloco 1 + correções da prévia 1 juntos, testado** (§10u; `.tgz` em palhoca-z-backups) | prévia (§10u) |
| cidade-p1-antes (= etapa7-bloco1-correcoes, 64f6024) / **cidade-p1** | Cidade parte 1: antes / depois do abrigo de ônibus da praça com modelos do Meshy e rua em volta (§10v, branch `cidade-p1`; `.tgz` em palhoca-z-backups) | oficial v13/v14/v15 (2026-12-05) |
| restauracao-pre-pub-oficial-cidade-p1 (= cidade-p1, 96c54ad) | antes de publicar a `cidade-p1` na oficial (`.tgz` em palhoca-z-backups; registro na branch `cidade-p1`, §10w de lá) | oficial v12 |
| cidade-p2-antes (= cidade-p1) / **cidade-p2** (07ec498) | Cidade parte 2 + pedidos do responsável (§10w; `.tgz` de cada) | oficial v16/v17/v18 (2026-12-05, §10y) |
| restauracao-pre-pub-oficial-cidade-p2 (= cidade-p2, 07ec498) | antes de publicar a `cidade-p2` na oficial (§10y; `.tgz` em palhoca-z-backups) | oficial v15 |
| cidade-p3-antes (= cidade-p2) / **cidade-p3** (f594925) | Cidade parte 3 + pedidos do responsável (§10x; `.tgz` de cada) | **oficial v19/v20** (2026-12-06, §10z) |
| restauracao-pre-pub-oficial-cidade-p3 (= cidade-p3, f594925) | antes de publicar a `cidade-p3` na oficial (§10z; `.tgz` em palhoca-z-backups) | oficial v18 |
| restauracao-pre-personagem-v1 (= cidade-p3, f594925) / **personagem-v1** | Personagem V1: visão em 1ª pessoa (§10aa, branch `personagem-v1`, worktree `/home/user/palhoca-z-personagem1`; `.tgz` de cada) | não publicado |
| restauracao-pre-personagem-v1b (= personagem-v1, 74f3dbb) / **personagem-v1b** | Personagem V1b: nariz e ombros refeitos em 3D (§10ab, mesma branch; `.tgz` de cada) | não publicado |
| restauracao-pre-correcoes-p3 (= cidade-p3, f594925) / **correcoes-p3** | Correções da parte 3: Guarda, mesa/cadeira, persiana com USAR, portas 3D (§10ac, era §10y na branch `correcoes-p3`; `.tgz` de cada) | não publicado |
| restauracao-pre-integracao-1 (= personagem-v1b, 68361cc) / **integracao-1** | Integração 1: personagem V1b + correções da parte 3 (§10ad, branch `integracao-1`, worktree `/home/user/palhoca-z-integracao1`; `.tgz` de cada) | **publicada na oficial** v22/v23 (+ v24 PROJECT_STATE), §10ae; antes de publicar: tag `restauracao-pre-pub-oficial-integracao-1` (= `integracao-1`) + `.tgz` |
| restauracao-pre-maos-v2 (= integracao-1 bb82c30) / **maos-v2** | Personagem V2/V3: braços, mãos e animações (§10af, branch `maos-v2`, worktree `/home/user/palhoca-z-maos`; `.tgz` de cada) | **publicada na oficial** v25, §10ag; antes de publicar: tag `restauracao-pre-pub-oficial-maos-v2` (= `maos-v2`) + `.tgz` |
| restauracao-pre-maos-v2.1 (= c881eba) / **maos-v2.1** | Personagem V2.1: mãos e braços mais realistas (§10ah, mesma branch `maos-v2`; `.tgz` de cada) | não publicado |
| restauracao-pre-maos-v3 (= maos-v2.1, 2c46c20) / **maos-v3** | Personagem V3: mãos e braços modelados no Blender (§10ai, branch `maos-v3`, worktree `/home/user/palhoca-z-maos3`; `.tgz` de cada) | não publicado |
| restauracao-pre-maos-v3.1 (= maos-v3, 481a98d) / **maos-v3.1** | Personagem V3.1: poses de segurar feitas no Blender, enquadramento, luz e correções (§10aj, mesma branch `maos-v3`; `.tgz` de cada) | não publicado |
| restauracao-pre-grafico-pausa (= c881eba) / **grafico-pausa-v1** | Correção: Gráficos trocados no menu de pausa passam a valer (salva + recarrega no mesmo ponto); Continuar clicável no PC depois de ≡ → Pausar (§10ak, era §10ah na branch `grafico-pausa`, worktree `/home/user/palhoca-z-grafico`; `.tgz` de cada) | não publicado |
| restauracao-pre-vegetacao-v1 (= c881eba) / **vegetacao-v1** | Vegetação v1: árvores com folhas, matas, capim/mato, riachos e vento (§10al, era §10ah na branch `vegetacao-v1`, worktree `/home/user/palhoca-z-vegetacao`; `.tgz` de cada) | não publicado |
| restauracao-pre-hud-v2 (= c881eba) / **hud-v2** | HUD v2: pílula de ação + inventário em grade (§10am, era §10ai na branch `hud-v2`, worktree `/home/user/palhoca-z-hud2`; `.tgz` de cada) | não publicado |
| restauracao-pre-integracao-2 (= c881eba) / **integracao-2** | Integração 2: mãos V3.1 + vegetação v1 + HUD v2 + gráfico na pausa (§10an, branch `integracao-2`, worktree `/home/user/palhoca-z-integracao2`; `.tgz` de cada) | ver §10ao |
Artifact v1 = protótipo; v2 = céu, ruas 3D, texturas. ⚠️ Git e backups ficam só no ambiente temporário.

## 8. Testes (`test/audit`, ver README lá)
Preparar (uma vez por ambiente): `cd tools && npm i three@0.170.0 @dimforge/rapier3d-compat@0.14.0` e `mkdir -p r21 && cd r21 && npm init -y && npm i @dimforge/rapier3d-compat@0.21.0`. Servidor: `node test/serve.mjs` (porta 8765). Executar: `cd test/audit && NODE_PATH=$(npm root -g) node runner.cjs <teste.js> <qualidade> [Redmi|"iPhone 14 landscape"] [normal|lento]`.
- a1 cena · a2 setores/vazamento · a3 LOD · a4 chamadas · a6/a7 diagnóstico celular/PC · b1 custo setor · b2 colisões seguras (verificador peça por peça) · b3 fatias · b4 celular simulado · c1/c2 dia e noite · d1/d2 inventário (conservação de itens) · e1/e2 baús (transferências, cheio, salvar, reabrir, celular) · g1 mesas · g2 circulação das mesas · f1 HUD celular (Redmi/iPhone) · f2 HUD PC · f3 área segura do iPhone simulada (entalhe 47 px, barra 21 px).
- Testes longos: cada aparelho leva ~5 min no ambiente sem GPU. Rode um por vez, com log (`> out/x.log`); ação travada falha em 30 s no f1 (não aumente o tempo sem investigar).
Últimos resultados (Etapa 4, branch `etapa4-visual`): ver §10d — todas as regressões rodadas uma por vez, logs em `test/etapa4/out/qa/`.
Testes da Etapa 4 (`test/etapa4`, runner próprio, porta `PZ_PORT`): FLU1 laço em tempo de jogo (câmera/mira), FLU2 tempo de CPU por quadro correndo, FLU3 modelo, FLU4 geração das mesas, `capturas.mjs` (mesmos pontos/horas/câmera, medidas de imagem). Comandos em `docs/etapa4/FLUIDEZ.md` §7 e `VISUAL.md` §7.
Resultados antigos (v10, HUD nova): f1 35/35 Redmi e 35/35 iPhone 14 · f2 PC 14/14 · f3 área segura iPhone/Redmi ok · e1 28/28 · e2 Redmi/iPhone ok · d1 27/27 · d2 Redmi/iPhone ok · c1 ok · c2 ok · a6 ok · b2 0 erros · a4 Q0 94/79/56 chamadas. Todos terminaram (código 0) sem erros no console.
- Isolamento do f1: zumbis afastados e vida reposta durante o teste (é teste de HUD, não de combate; menor vida registrada 85).
- Limitação conhecida (PC): com o mouse travado no jogo, cliques vão para o jogo; ≡ só é clicável com o cursor livre. Funções do menu no PC: F, P, Esc.

## 9. Decisões técnicas e motivos
- **Web/Three.js** em vez de app nativo: roda em qualquer celular via link; sem loja.
- **Peças geradas por código + instâncias** em vez de OBJ/GLB por casa: download pequeno (mapa 415 KB), cópias compartilhadas, destruição por peça. GLB só para modelos únicos futuros (personagens, armas, móveis, marcos).
- **Rapier 0.21**: 2,5× mais rápido que 0.14 em cena estática.
- **Fatias de tempo real** em vez de carregar 9 setores de uma vez: setor custa até ~21 ms (mais no celular).
- **Uma luz direcional para sol e lua**; não desligar sombras em tempo real (recompilaria shaders → engasgo); sombra da lua atualiza 1 a cada 4 quadros.
- **Relógio em horas totais** (evita erro de arredondamento); `game.tod/day/night` são atalhos para o relógio.
- **Contêiner de itens genérico + transações** (salva só no fim): base para baús, equipamentos e multiplayer (servidor autoritativo no futuro).
- Pontos de restauração e testes antes/depois de cada etapa; sem alterar geografia/sistemas fora do pedido.
- **Resolução dinâmica com meta de quadro por qualidade (Etapa 7 · L0, 2026-12-04, aprovado no plano):** `QUAL.metaMs` em `game/js/qualidade.js`
  (Leve 33,3 ms; Médio/Alto 16,7 ms). No Leve, lento = média > 1,15 × max(período, meta) e rápido = média < 0,8 × max(período, meta): 30 fps
  estáveis não derrubam mais a resolução (antes a 33 ms o Leve era sempre "lento" e descia até 0,6). **Médio/Alto seguem a regra de antes
  exatamente** (lento > 1,45 × período e > 20 ms; rápido < 1,2 × período): a fórmula nova aplicada a eles mudaria a decisão a 90 Hz, e o aceite do
  plano exige "decide igual a antes" (E7-0b: mesmo log em 60/60 sequências). Teste de 4 s, bloqueio de 30 s e 1 troca a cada 5 s não mudaram.
  `G.adaptTravado = true` faz o `_adapt` só medir (página de medição).

## 10. Planejado 📋 (nada disso existe ainda)
- **Baús construídos** (o registro já aceita `kind`/`owner`; falta criar/recriar baús no save e a mecânica de construção).
- **Interiores**: móveis (cama, sofá, mesa, geladeira, armário), loot em cima/dentro com porcentagens por tipo de casa.
- **Armas**: garfo, faca, pá, fuzil e outras (dano, alcance, barulho, poder de destruição).
- **Construção**: paredes, pisos, portas, barricadas encaixáveis; reforçar prédios existentes.
- **Chão quebrável**: terreno em voxels para cavar túneis/bunkers (só perto do jogador).
- **Zumbis especiais** (tipos a definir) e zumbis realistas (modelos/animações Mixamo, enviados pelo usuário).
- **Sobrevivência de 7 dias** usando `clock.cycleDay` e eventos do relógio.
- **Multiplayer**: cooperativo e PvP com zumbis (precisa de servidor; artifact não permite WebRTC).
- Clima com chuva e poças; personagens a partir de imagens do usuário (imagem→3D→Mixamo); cenas em vídeo.
- Geografia: corrigir escala/atribuição, chão sem imagem Esri (OSM ou imagem aberta), prédios reais (bases abertas a verificar), marcos 3D.

## 10b. Em desenvolvimento: Etapa 2 — loot nas mesas (branch `etapa2-loot`, cópia em `/home/user/palhoca-z-etapa2`)
- Não publicado e sem merge no `master` até autorização.
- **Pronto para v12 (aguardando autorização):** na cópia principal, `git merge --ff-only etapa2-loot` (o `master` não mudou desde a v11) → `git tag versao-12` → backup `versao-12.tgz` → publicar com `files`: `js/loot.js`, `js/pickups.js`, `js/invui.js` + `projeto/CLAUDE.md`, `projeto/docs/PROJECT_STATE.md`, `projeto/test/` (h1, h2, g2, fixtures, runner, serve, README). Testes da v12 já aprovados na branch: h1 19/19, h2 2/2, g1 18/18, g2 5/5, b2 0 erros, a4 sem chamadas extras, b4 ok, d1/e1/d2/f1 ok.
- g2 não depende mais de arquivo temporário: referências em `test/audit/fixtures/` (mesas antes da circulação e mesas aprovadas da v11). Correções da v11 vão no `master` e depois entram na branch (`git merge master` dentro da cópia da etapa).
- Bugs achados na implementação e corrigidos: conflito de nome (`invUI.loot` já era o saque das caixas → sistema novo chama `tableLoot`); setor com mesas geradas aos poucos não era marcado pronto (loot pedia `tblReady`); "novo jogo" limpava os itens depois de zerar o loot (referências velhas) → itens substituídos marcados `gone`; loot atualizado depois do desenho (1 quadro desatualizado ao retirar) → agora antes.

## 10c. Em desenvolvimento: Etapa 3 — baús construídos (branch `etapa3-baus`, cópia em `/home/user/palhoca-z-etapa3`, porta 8768)
- **Não publicado e sem merge** até autorização. Base: `versao-12`. Correções da v12 vão no `master` e depois entram na branch.
- Decisões do usuário: impedir baú em porta/corredor/cômodo/canto inacessível; limite de 30 baús construídos por save; baús indestrutíveis por enquanto; martelo em 12% das mesas de galpão e 2% das de casa (sorteio independente); baú fixo removido do jogo normal (fica no `#teste`) com migração de saves antigos.
- Martelo: item `martelo` (categoria Ferramenta, individual). No loot, sorteio separado (`TOOL_SEED`) numa vaga extra (3): os 4.635 itens da v12 ficam idênticos (`fixtures/loot_v12.json`).
- Receita: martelo (não é gasto) + 8 tábuas. Botão "Construir baú" no inventário (explica o que falta). Tábuas só são gastas quando o baú é criado (mesma transação).
- Save: baús construídos com id, tipo, dono, x, y, z, ry e conteúdo; recriados ao carregar. Save antigo com itens no baú de teste → `bau-migrado-1` no mesmo lugar; vazio → descartado.
- Problemas achados e corrigidos: Esc no PC cancelava e também pausava (soltura do mouse) → ignorada logo após o Esc; motivo "atrás de parede" aparecia em vez de "encostando em algo" (ordem das verificações); aviso da prévia encostava no GIRAR na tela baixa do iPhone → aviso à esquerda da mira; toque "não cancelável" do Chrome gerava aviso no console → só cancela quando permitido.
- **Achado na HUD publicada (v10–v12), não corrigido:** no Safari deitado do iPhone (750×340) o aviso de interação encosta ~21 px no botão USAR. No Redmi não acontece. Aguarda decisão do usuário.

## 10d. Etapa 4 — fluidez + visual + marcos de Palhoça (branch `etapa4-visual`, cópia `/home/user/palhoca-z-etapa4`) — pronta, **não publicada**
- Pedido do usuário (2026-12-01): câmera/jogo "travado, a tela não está lisa"; melhorar a qualidade gráfica estudando mods de Red Dead;
  melhorar as casas; pontos de referência de Palhoça (casas não precisam ser iguais). Créditos Higgsfield/Meshy autorizados com teto.
- Base: `restauracao-pre-etapa4` (= Etapa 3). Tag final **`etapa4-visual-v1`** + `/home/user/palhoca-z-backups/etapa4-visual-v1.tgz`.
  Pontos intermediários: `restauracao-pre-fluidez`, `restauracao-pre-visual-etapa4`. Sem merge no `master` e sem publicar (o diretor publica a prévia).
- Documentos: `docs/etapa4/` — PESQUISA_RDR2 (mods estudados), DIAGNOSTICO_FLUIDEZ, **FLUIDEZ**, DIAGNOSTICO_VISUAL, **RECURSOS**
  (créditos e cada geração), **VISUAL**, PEDIDO_FERRAMENTA_GRAFICA, **ANTES_DEPOIS.jpg** (9 tomadas × Leve/Médio/Alto).

**O que mudou**
- ✅ **Fluidez** (`main.js`, `player.js`, `ui.js`, `world.js`, `furniture.js`): jogador anda dentro do passo fixo de física (1/60 s) e a
  câmera é desenhada interpolada entre os 2 últimos passos (`P.eye`; `P.pos` continua sendo a física; teleporte > 1 m não interpola).
  Mira lida 1×/quadro com suavização ≤ 1 quadro; toque 200°/largura da tela; menu com **Mira** (50–200%) e **Balanço** (normal/reduzido/
  desligado). Aceleração 0,12 s / parada 0,08 s, balanço ~3× menor. Mesas geradas com prazo dentro do prédio (mesmo resultado). HUD só
  escreve no DOM quando muda. Resolução dinâmica com histerese (≥ 5 s entre trocas, volta a subir).
- ✅ **Atmosfera** (`atmos.js`, `sky.js`): névoa de altura com brilho do sol, gradação, vinheta (todas), grão (Médio/Alto), exposição por
  hora, céu mais azul, sol leste→norte→oeste com a **mesma altura** (regra de dia/noite igual), Cambirela no céu (0 chamadas). Sem passe.
- ✅ **Kit de casas brasileiro** (`houses.js`, `world.js`, `materials.js`): atlas com texturas geradas (`game/tex/br`, 3,0 MB WebP),
  paleta de 24 cores, variantes de janela/porta/telhado/muro/toldo/letreiro por prédio, beiral, sombra pintada na base, lojas com toldo e
  letreiro, ~30% das janelas acesas à noite (só material). Mesma estrutura de peças: colisão, quebra, LOD, mesas e loot iguais.
  Corrigido: a tinta por peça nunca funcionava (vidro/madeira/metal pegavam a cor da casa); esfera de recorte das malhas de casa justa.
- ✅ **Marcos 3D** (`marcos.js`, `game/models/*.glb`, 4,9 MB; 3,7–12 mil triângulos cada): Igreja Matriz (envolve o prédio real #12, que
  continua destrutível por dentro), réplica de estátua (estacionamento da loja grande), relógio de sol, 3 postos, 4 refletores do estádio,
  caminhão dos Bombeiros. Carregam a ≤ visão + 110 m, liberam longe, 1 chamada por arquivo, colisão por caixas, não destrutíveis.

- ✅ **Publicação dos marcos (2026-12-01, branch `etapa4-pub`, tag `etapa4-visual-v1b`)**: o artifact do claude.ai não serve `.glb`. `tools/pub/glb_para_artifact.py` gera, para cada modelo, `<nome>.glb.txt` (GLB em base64, sem a imagem) + `<nome>_cor.jpg` (a textura); `marcos.js` baixa o `.txt`, decodifica e usa `GLTFLoader.parse`. Os `.glb` originais ficam no repositório como fonte (não publicados). Teste novo `test/etapa4/pub1_marcos.js` (os 6 marcos carregam com textura, 0 pedidos de `.glb`, 0 erros): Leve e Alto OK.
- **Créditos (2026-12-01):** o usuário liberou **todo o saldo do Meshy e do Higgsfield para o jogo todo** ("pode gastar todos os meus créditos do meshy e do higsfild"). Registrar cada geração em `docs/etapa4/RECURSOS.md`.
**Créditos gastos (registrados em `docs/etapa4/RECURSOS.md`):** Higgsfield 28,75 (235,63 → 206,88; teto 100) = 23 imagens;
Meshy 210 (521 → 311; teto 300) = 7 imagem→3D (1 refeita: caminhão com letreiro errado). Fluidez, visual e QA: 0 créditos.

**Testes do QA final (2026-12-01, um por vez, logs em `test/etapa4/out/qa/`, servidor `PZ_PORT=8774`)**
- test/audit — todos terminaram com código 0 e sem erro no console: a1 (73 geometrias/24 texturas na GPU), a2 (setores e colisão ao
  sair/voltar ok), a3 (LOD 140 m/260 m igual; 92,5 mil tri perto), a4 Leve **86/78/61** chamadas (antes 95/85/58), Médio 159/176/120,
  Alto 229/241/146, a6 Redmi 20/20 e iPhone 20/20, a7 PC ok, b1 ok, b2 normal e lento **0 erros**, b3 lento ok, b4 (pronto em 4 quadros a
  30 fps / 2 a 60 fps, 0 setores fora do limite), c1 14 ok, c2 Redmi 4/4 e iPhone 4/4, d1 27/27, d2 Redmi e iPhone ok, e1 ok, e2 Redmi e
  iPhone ok, **f1 Redmi 35/35 e iPhone 35/35**, f2 PC ok, f3 iPhone ok, g1 ok (ver bug abaixo), **g2 3.989 mesas idênticas à v11**,
  h1 ok, h2 ok, i1 ok, i2 Redmi e iPhone ok. a5 é referência histórica (precisa de aparelho com toque: rodado com Redmi, terminou).
- test/etapa4: FLU1 Redmi/PC (câmera repetida a 90/120/144 Hz 0,4/0,6/0,5%; velocidade 3,76 m/s; atraso da mira no toque 15–30 ms),
  FLU2 lógica por quadro p50/p95/p99: Redmi Leve 1,3/2,6/4,1 ms, Redmi lento 4× 6,0/11,0/15,1 ms, iPhone Médio 1,4/2,5/3,9 ms;
  chamadas 13 e triângulos 67 mil (mediana, corrida na rua) iguais ao antes; FLU3 ok; FLU4 mesas lento: maior chamada 10,4 ms.
- Capturas finais antes (tag `restauracao-pre-etapa4`) × depois, 9 tomadas × 3 qualidades, 844×390, mesmas posições/horas/clima:
  `docs/etapa4/img/final_antes|final_depois`, montagem `docs/etapa4/ANTES_DEPOIS.jpg`, medidas em `test/etapa4/out/capturas_final_*.json`.
  Noite 21h: brilho 23,1/23,6/23,4 (regra 22–25 ✅). Saturação de dia 0,13–0,22 → 0,16–0,45. Triângulos no Alto caíram até 44%.

**Bugs / observações do QA**
- 🟡 g1: na 1ª rodada a captura de tela do passo "mesa vista de dentro da casa" estourou 30 s (SwiftShader lento: esse trecho leva ~80 s
  nas duas versões). Repetido: passou inteiro (18 ok, 0 falhas). Não é erro do jogo; é o limite fixo de 30 s do `page.screenshot`.
- 🟡 g1 na versão **antes** (tag `restauracao-pre-etapa4`) falhou "save antigo… (11 flutuando)"; na Etapa 4 passa nas 2 rodadas. Não
  investigado (versão antiga).
- 🟡 a2: o número de geometrias na GPU sobe um pouco a cada volta (150 → 201 em 6 voltas; heap estável ~100 MB). Na versão antes também
  sobe (179 → 192). Comportamento anterior à Etapa 4; vale investigar (itens de loot/mesas criados e liberados perto do jogador).
- 🟡 Leve baixa mais arquivos na abertura que antes: ~1,9 MB de texturas `tex/br` + Cambirela, e os marcos perto da largada (~1,6 MB).
  Custo por quadro igual ou menor; o tempo de download no 4G do Redmi não foi medido.
- Visual (olhado nas capturas): lojas do kit ficaram bem mais escuras (brilho da cena 83–117 → 56–64); pôr do sol no Médio/Alto com
  reflexo forte do sol no asfalto; muitas paredes cinza-concreto na paleta. Questão de gosto — decidir com o usuário.

**Pendências (não feito / sem teste)**
- 📋 Medir no **Redmi Note 11 físico** (Leve) e num iPhone (Médio): fps, temperatura, memória de GPU, sensação da câmera a 90 Hz,
  conforto dos 200°/largura e se a mira ficou serrilhada. Custo de GPU não medido aqui (sem GPU).
- 🟡 Seletores Mira/Balanço do menu: nenhum teste clica neles. Curva do toque acima de 400 px/s sem teste.
- 📋 Zumbis, carros e destroços não são interpolados (podem tremer acima de 60 Hz; não medido). P6 (lixo da Rapier), P8 (passo de
  aquecimento após teleporte), limite dt 1/20. Pico de ~105–132 ms na geração de mesas no Redmi lento (hipótese: coleta de lixo).
- 🟡 Igreja: escadaria e beiral do modelo sem colisão; por dentro aparece o interior do kit. Nomes dos marcos só no DIAG (bússola não).
- 📋 Direção real do Cambirela e aparência real da Matriz/Bombeiros não confirmadas (usuário: não precisa ser igual).
- ✅ Ferramenta "Ajuste Visual": feita na Etapa 4b (§10e). 📋 bloom/SMAA só no Alto; Mercado Público com azulejo; versões leves dos
  marcos se o Redmi pedir (sobram ~71 créditos Higgsfield e ~90 Meshy dentro dos tetos).

## 10e. Etapa 4b — Ajuste Visual (branch `etapa4b-diretor`, cópia `/home/user/palhoca-z-etapa4`) — pronta, **não publicada**
- Pedido: `docs/etapa4/PEDIDO_FERRAMENTA_GRAFICA.md` (ferramenta gráfica própria; vale a revisão "sem gastar o uso do Claude").
  Documento: **`docs/etapa4/AJUSTE_VISUAL.md`** (controles, camadas por hora/qualidade, formato JSON, **API do Diretor**).
- Base: tag `etapa4-visual-v1`. Ponto de restauração: tag `restauracao-pre-diretor` + `/home/user/palhoca-z-backups/restauracao-pre-diretor.tgz`.
- Créditos: 0 (sem Higgsfield, Meshy nem capacidade `sample`).

**O que mudou**
- ✅ `game/js/ajuste.js` (novo): painel estilo ReShade, aberto por `#visual` ou menu ≡ → Diagnóstico → **Ajuste visual**
  (PC com mouse travado: tecla **V** com o diagnóstico ligado). 22 controles por uniforms/propriedades:
  - exposição, curva pé/ombro, contraste, saturação, temperatura, matiz, cor das sombras e das luzes;
  - névoa (densidade, queda com a altura, início, brilho, cor, brilho do sol), luz do céu, reflexo do céu;
  - sol/lua (intensidade e cor), força da sombra, vinheta, grão.
  - Por hora (curva interpolada) e por qualidade.
  - Predefinições: Padrão do jogo, Tarde quente, Manhã úmida, Noite. As do jogador ficam no aparelho; exportar/importar JSON.
  - Segurar **Antes** = ver o Padrão. Medidor de custo (quadro, chamadas, triângulos, custo do ajuste).
  - `window.ajusteVisual`: API para o Diretor (getParams/setParams com transição em segundos, setEfetivo, limites, medirTela 64×36, custo).
- ✅ `atmos.js`: uniforms `pzGradeC`/`pzTint` dentro de um `if` de uniform, desligado por padrão. `main.js`: `ajuste.aplicar()` no fim do
  `_sky` e ganchos antes/depois do desenho. `index.html`: botão `dVisual` no diagnóstico. O jogo não pausa ao soltar o cursor
  com o painel aberto.
- Fora: **nitidez** (precisa de passe de tela cheia). Grão, sombra e reflexo só agem no Médio/Alto.

**Testes (2026-12-01, um por vez, servidor `PZ_PORT=8795`, logs em `test/etapa4b/out/`)**
- ✅ AJ1 (`test/etapa4b/aj1_ajuste.js`): **Redmi Leve 44/44**, **PC Médio 45/45**, 0 erros no console. Confere:
  - abrir pelo menu ou tecla V; o painel não cobre a mira, aberto nem minimizado;
  - toque no deslizador muda a imagem; segurar Antes mostra o Padrão; Zerar volta;
  - cada controle tem efeito; ajuste "só esta hora"; predefinições com transição; transição de 3 s suave;
  - corte nos limites; salvar, carregar, exportar e importar; custo; nenhum shader novo (Leve 16 → 16, Médio 36 → 36).
- ✅ Prova "fechada e sem ajuste = imagem da etapa4-visual-v1" (`test/etapa4b/igual_tag.mjs`): pixels crus, 4 tomadas
  (10h, 15h, 17h36, 21h com lanterna) × Leve/Médio/Alto.
  - Tag × atual tem a mesma diferença que a tag desenhada duas vezes (ruído do navegador: máx. 3–17 níveis em 0,04–0,29% dos pixels).
  - Painel aberto sem ajuste (Médio): igual ao ruído na repetição.
  - Em 2 das 28 comparações uma das imagens saiu com um modelo/material ainda carregando: aconteceu uma vez na tag × tag e
    uma vez no painel aberto. Repetido: igual ao ruído. É o tempo de carregar da captura, não o ajuste.
- ✅ Regressões (`test/etapa4b/out/regressao/`):
  - f1: Redmi 35/35 e iPhone 35/35; f2 PC 14/14; c2: Redmi 4/4 e iPhone 4/4.
  - a4 chamadas: Leve 86/78/57 (QA 86/78/61); Médio 161/176/120 (QA 159/176/120).
  - Todos terminaram com código 0 e 0 erros no console.
- 🟡 AJ1 no iPhone não rodado (só Redmi e PC).

**Observações / pendências**
- 🟡 `medirTela()` força uma espera da GPU por leitura (no máximo 2 por segundo; nada por quadro). No SwiftShader leva
  0,25–2,5 s porque inclui desenhar o quadro na CPU. No Redmi/iPhone reais **não foi medido** 📋. Sugestão ao Diretor:
  1 leitura a cada 10–20 s.
- 🟡 A predefinição "Noite" no Leve às 22h ficou com brilho 20,3 (sem ajuste: 20,9, nesse ponto do teste). A regra 22–25 é medida
  noutra tomada (21h, lanterna); não conferida com a predefinição.
- ✅ Memória de realismo (só dados, sem código de jogo): `game/data/realismo.json` (20 KB) com alvos por hora × clima
  medidos em 295 fotos de licença livre do Commons (litoral de SC). Ferramenta `tools/realismo/` (baixar, extrair,
  curadoria, testar). Fontes e licenças: `docs/etapa4b/REFERENCIAS_REALISMO.md`. Teste offline: estável (2 rodadas
  iguais). 🟡 Chuva/neblina com poucas fotos (confiança fraca). 0 créditos.
- ✅ **Diretor de Arte gratuito** (`game/js/diretor.js`, documento **`docs/etapa4/DIRETOR.md`**), ligado por padrão:
  - mede a tela a cada 15 s (e 5 s depois de mudar de lugar/hora/clima/qualidade) em 96×54, compara com `realismo.json`
    e mexe em exposição, contraste, saturação e temperatura em passos pequenos com transição de 4 s;
  - noite travada (exposição/contraste do Diretor só valem de dia → regra 22–25/255), limites estreitos, zona morta,
    trava contra vai-e-volta, desfaz o passo se o quadro piorar, para sozinho se a leitura da tela for cara (>150 ms 2×);
  - memória por célula de 120 m × faixa de hora × clima × qualidade no aparelho (`pz_diretor_mem`, máx. 300 lugares);
  - interruptor no menu inicial/pausa ("Diretor de Arte: ligado/desligado", `pz_diretor`) e no painel Ajuste Visual, que
    mostra o que o Diretor mudou e por quê. Desligado = padrão exato. Com ajuste próprio do jogador, pausa. `#captura` = desligado.
  - Sem IA externa (o modo que consultaria o Claude não existe). `ajuste.js` ganhou a camada do Diretor (`setCamadaDiretor`).
  - Testes: DIR1 Redmi Leve **33/33**, PC Médio **33/33**; regressões c1 14 ok, c2 Redmi/iPhone 4/4, a4 Leve 85/78/61 e
    Médio 161/176/120, b4 ok, FLU2 Redmi lógica 1,2/2,2/3,4 ms; todos código 0 e 0 erros (logs em `test/etapa4b/out/`).
  - 🟡 Achados: o Diretor leva a saturação ao teto (+0,25) e de dia a temperatura ao mais frio (−0,25) com os alvos de hoje;
    à noite esquenta (+0,15, luz de rua das fotos). Decidir a olho com o usuário (limites em `LIM`).
  - 📋 Não medido em aparelho real: tempo da leitura de tela numa GPU (decide o intervalo e se o Diretor para), engasgo da
    leitura, e se fica bonito a olho. DIR1 no iPhone não rodado.

### QA final independente da Etapa 4b (2026-12-02) — tag **`etapa4b-diretor-v1`**, não publicada
- Ponto de restauração antes da 4b: tag `restauracao-pre-diretor` + `/home/user/palhoca-z-backups/restauracao-pre-diretor.tgz`.
  Final: tag `etapa4b-diretor-v1` + `/home/user/palhoca-z-backups/etapa4b-diretor-v1.tgz`. Créditos: 0.
- Logs de todos os testes do QA: `test/etapa4b/out/qa/` (`resumo.log` = ordem, hora, carga da máquina e código de saída; filas
  `rodar_qa*.sh`). ⚠️ A máquina estava dividida com outras sessões (carga 9–16 em 4 núcleos, até 3 navegadores sem GPU ao mesmo
  tempo): tudo ficou 2–4× mais lento e vários testes estouraram limites fixos de 30 s do Playwright (ver abaixo).

**Revisão de código (bugs reais achados e corrigidos, um commit cada)**
- ✅ `ed1585a` menu do Diretor mostrava "ligado" com `#captura` (Diretor desligado).
- ✅ `6de1c43` `ajuste.js`: sem predefinição do jogador, os valores neutros criavam objetos a cada quadro (lixo no celular, caminho
  comum com o Diretor ligado por padrão).
- ✅ `15387c8` o Diretor media a temperatura de cor diferente das fotos (média sRGB com pretos/estourados → 250–800 K mais quente) e
  esfriava demais a imagem. Agora mede como `tools/realismo/extrair.py`.
- ✅ `97ddf15` **queda do navegador**: com o Diretor ligado, f2 e i1 caíram ("Target crashed") 2× cada no mesmo ponto; com o Diretor
  desligado o f2 passou. O diagnóstico (`test/audit/_qa_f2_diag.js`, log `f2_diag.log`) mostrou uma leitura de tela de **58 s** logo
  antes da queda (navegador sem GPU + máquina carregada). Correção: com o jogo abaixo de 5 quadros/s (intervalo real médio > 200 ms) o
  Diretor adia a leitura; uma leitura > 4× o limite (600 ms) já o para. Depois disso **f2 passou com o Diretor ligado** e o i1 passou do
  ponto da queda. DIR1/capturas desligam a trava no teste (`quadroLentoMs: 1e9`).
- Conferido e sem problema: nada recompila em jogo (só uniforms; o `if (pzGradeC.z > 0.5)` em `atmos.js` é compilado no início);
  leitura de pixels só sob pedido (≤ 2/s; Diretor ≥ 15 s); todo `localStorage` com try/catch; valores-base recalculados a cada
  quadro em `_sky`/`atmosUpdate` (o ajuste multiplica/soma por cima, sem acumular); Diretor desligado = camada vazia = `aplicar()` sai
  na 1ª linha; painel não passa do meio da tela.
- 🟡 Pequeno, não corrigido: se o `localStorage` falhar e o jogador escolher "Diretor: desligado" no menu **antes** de jogar, a
  escolha se perde (o Diretor nasce ligado). Raro (navegador sem armazenamento).

**Testes (um por vez; Diretor ligado salvo onde dito)**
- ✅ Passaram (código 0, 0 falhas, 0 erros no console): a1, a2, a3, a4 (Leve 86/74/61, Médio 159/176/120, Alto 229/241/146 —
  Etapa 4: 86/78/61, 159/176/120, 229/241/146; nenhuma chamada a mais), a5, a6 Redmi 20/20 e iPhone 20/20, a7, b1, b2 normal/lento 0 erros, b3, b4, c2 Redmi/iPhone 4/4,
  d1 27/27, d2 Redmi/iPhone 16/16, e1 28/28, e2 Redmi/iPhone 9/9, f1 Redmi 35/35 e iPhone 35/35, g2 5/5, h2, i2 Redmi/iPhone 9/9;
  FLU1 Redmi/PC; FLU2 lógica p50/p95/p99: Redmi Leve 1,4/3,1/6,8 ms, Redmi lento 5,8/13/48,6 ms, iPhone Médio 1,6/4,5/12,2 ms
  (máquina carregada; no QA da Etapa 4: 1,3/2,6/4,1 · 6,0/11,0/15,1 · 1,4/2,5/3,9). Estes rodaram antes de `97ddf15`.
- ✅ Depois de `97ddf15`: **f2 PC 13/13** (antes caía); **DIR1 Redmi 33/33**; AJ1 Redmi 44/44 (rodado antes, Diretor desligado no teste).
- 🟡 **c1**: 13 ok e 1 falha "×60 avança 0,29–0,37 h em 10 s (pede > 0,5)" — com o Diretor **desligado** dá o mesmo (0,37 h):
  é o navegador lento (passo de tempo limitado a 1/20 s por quadro), não o Diretor. No QA da Etapa 4 (máquina livre) deu 0,61.
- **Diretor desligado por padrão** (decisão do jogador, 2026-12-02, commit `34f1102`; antes dele as correções do QA até `fe67a92`): só liga se o jogador escolher no menu; o DIR1 confere o padrão desligado e liga pelo `ligar(true)`.
- ✅ Filas 15–17 (código `34f1102`, um teste por vez, log em `test/etapa4b/out/qa/resumo.log`):
  - fila 15: c1, AJ1 Redmi, DIR1 Redmi, a4 Q0, f1 Redmi e **igual_tag** (Diretor desligado = imagem igual à versão anterior) com código 0;
  - f3 iPhone passou na fila 16;
  - fila 17 (máquina livre, carga 0,4–4,5): **g1, h1, i1** (falhas []), **AJ1 PC 45/45**, **DIR1 PC 34/34** — todos código 0.
  - Não contam (filas 15/16, máquina com carga 10–19 por outras equipes): tempo esgotado em captura/recarga (g1, h1, i1, f3), aba travou (DIR1 PC) e a transição de 3 s do AJ1 PC com só 0–1 quadro no meio (depende da taxa de quadros; passou com a máquina livre).
- Não rodado: AJ1 e DIR1 no iPhone; nada em aparelho real.

**Antes × depois** (`docs/etapa4b/ANTES_DEPOIS.jpg`; antes = tag `etapa4-visual-v1`, depois = Diretor ligado trabalhando ~3–5 min em cada
tomada; 9 tomadas × Leve/Médio/Alto, 844×390, mesmas posições/horas/clima de `test/etapa4/capturas.mjs`; imagens em
`docs/etapa4b/img/antes|depois`, medidas em `test/etapa4b/out/qa/capturas_qa4b_*.json`). Olhei as imagens. Opinião honesta:
- A diferença é **pequena** (brilho ±6–12 níveis em 255). Nenhuma tomada ficou claramente mais realista.
- Praça 10h e Igreja 9h: um pouco mais escuras e com um pouco mais de cor → **igual** (talvez levemente melhor).
- Rua comercial 11h e Rua de casas 15h: mais claras e com menos contraste → **igual a levemente pior** (um pouco lavado).
- Fachada 10h: Leve quase igual; Médio/Alto um pouco mais escuro e colorido → **igual**.
- Estátua 16h: o céu ficou mais cinza-azulado e a cena mais escura → **levemente pior**.
- Loja do kit 11h: clareou (×1,2, no limite) e no Médio/Alto **tirou cor** (saturação −0,15) → vidro e toldo mais apagados → **pior**.
- Pôr do sol 17h36: **igual**. Noite 21h: **igual** (brilho 23,2/23,6/23,4 → regra 22–25 ✅).
- Por quê: o Diretor compara a **tela inteira** com a média de fotos de turista; cenas fechadas (loja na sombra, céu grande) ficam longe
  da média e ele vai até o limite (exposição 0,85 ou 1,2, contraste −0,12, saturação +0,25 em muitas tomadas). A mesma loja recebeu
  saturação +0,25 no Leve e −0,15 no Médio. **Recomendação: decidir com o usuário se o Diretor fica desligado por padrão** até ver
  no aparelho; ou estreitar `LIM` (ex.: exposição 0,93–1,1, saturação ±0,1) e usar o alvo só como direção.

**Pendências**
- 📋 Redmi Note 11 e iPhone reais: tempo da leitura de tela numa GPU, engasgo, fps com o painel aberto, e se a imagem agrada.
- 📋 Decidir: Diretor ligado ou desligado por padrão; limites mais estreitos.
- 📋 Repetir com a máquina livre o que a carga derrubou (lista acima), para ter 100% verde.

## 10f. Janelas de vidro (Etapa 4c, branch `etapa4c-janelas`, cópia `/home/user/palhoca-z-janelas`) — pronta, **não publicada**
- Pedido do jogador: "as janelas não dá pra ver através delas". Base: tag `etapa4-visual-v1b`. Restauração: tag `restauracao-pre-janelas`
  + `/home/user/palhoca-z-backups/restauracao-pre-janelas.tgz`. Final: tag **`etapa4c-janelas-v1`** + `etapa4c-janelas-v1.tgz`. 0 créditos.
- **Como era**: a parede da janela já tinha o vão de verdade; dentro dele, uma placa opaca com a foto da janela. Colisão = caixa inteira
  da peça (jogador, zumbi, tiro e USAR não passam pela janela; janela quebrada abre o vão).
- ✅ **O que mudou** (`houses.js`, `materials.js`, `world.js`; nova `game/tex/br/janelas_vidro.webp`, 16 KB, de `tools/etapa4c/mascara_vidro.py`):
  - a placa saiu das peças `win`/`winB` e virou a peça `T.pane`, desenhada em **1 malha de vidro por quarteirão** (mesma matriz e mesma
    variante de foto; `castShadow` desligado → o sol entra pela janela no Médio/Alto);
  - material de vidro = mesmo atlas + máscara (grade/caixilho opacos, vidro com sujeira nas bordas; veneziana opaca; basculante canelado
    translúcido). Perto: vidro quase transparente (vê-se paredes, teto, portas internas e mesas de verdade); mais reflexo olhando de lado;
    volta a ser a foto opaca entre 9→24 m (Leve) e 12→32 m (Médio/Alto). Reflexo do céu no Médio/Alto (PBR);
  - janela acesa à noite (~30%) continua igual, translúcida e quente; prédios com 4+ andares (sem laje, interior oco) ficam opacos;
  - a placa entra 0,5–0,8 cm na parede (antes havia frestas que com vidro viravam um risco claro);
  - quebra: `_hideStatic` também esconde o vidro. Colisores, quebra, LOD, mesas, loot, setores, mapa e dia/noite **não mudaram**.
  - Programa do vidro compilado na abertura (nada compila no jogo); sem dependência nova.
- **Testes** (um por vez, porta 8791, logs `test/etapa4c/out/depois/`, roteiro `test/etapa4c/rodar_regressoes.sh`; todos código 0, sem erro
  no console): a1 (15 modelos de peça, 74 geometrias/25 texturas), a2 ok, a3 (troca 140/260 m igual), a4, b2 normal e lento 0 erros, b4 ok,
  c1 falhas [], c2 Redmi e iPhone falhas [], g1 falhas [], g2 3.989 mesas iguais à v11, h1 falhas [], i1 falhas [], PUB1 Leve e Alto OK,
  FLU2 Redmi Leve lógica p50/p95/p99 1,4/2,4/3,5 ms (13 chamadas, 67 mil tri), iPhone Médio 1,3/2,4/3,6 ms (17 chamadas).
  **JAN1 novo** (`test/etapa4c/jan1_janelas.js`, 14/14 em Leve, Médio e Alto): placa magenta 1,4 m dentro da casa aparece em ~60% do vão
  a 2,6 m (antes 0% — a mesma checagem FALHA na versão antiga, `out/antes/jan1_q0.log`), à noite também; a 28/35 m volta a 0% (foto);
  raio pela janela bate no colisor dela; jogador andando contra a janela para fora (0,47 m); LOD 0 desencontros; 4.414 janelas de prédios
  altos opacas; quebra esconde vidro e peça, quadrados com colisor, vão aberto 65%.
- **Chamadas de desenho (a4, praça/bairro/borda)**: Leve 86/78/57–61 → 88–89/76–80/63 (+2 a +4); Médio 159/176/120 → 162–165/179/122 (+3);
  Alto 229/241/146 → 234–238/246/149 (+5 a +9). Triângulos praticamente iguais (a placa só saiu da sombra: Médio/Alto −1 a −2%).
- **Capturas** antes × depois (8 tomadas × Leve/Médio/Alto, 844×390): `docs/etapa4c/img/{antes,depois,antes_depois}/`, montagem
  `docs/etapa4c/ANTES_DEPOIS.jpg`, números `test/etapa4c/out/capturas_*.json`. Noite com lanterna 23,1/23,6/23,4 (igual ao antes).
- **Limitações (olhado nas imagens)**: o que se vê dentro é o interior que já existia — paredes da cor da fachada, teto branco, vãos de porta
  e mesas baixas (de fora quase não aparecem, o peitoril é a 1,2 m); casas vazias de móveis. De 8–20 m as janelas ficaram mais claras/cinza
  que a foto escura de antes (o interior iluminado aparece). Vitrines de loja continuam opacas. Veneziana não é transparente (de propósito).
  Custo de GPU no Redmi/iPhone físicos **não medido** (sem GPU aqui). Ordem de transparência: vidro atrás de vidro pode sumir (raro).
- 📋 Pendências: vitrines de loja de vidro; cortina/persiana em parte das janelas; testar no Redmi físico.

## 10g. Etapa 6 — Mapa v2 (branch `etapa6-mapa`, cópia `/home/user/palhoca-z-mapa`) — pronta, **não publicada**
- Pedido/autorização do jogador (2026-12-02): trocar os prédios pelos do Overture, retirar a imagem Esri e o que veio dela, refazer mesas/loot
  (saves antigos perdem o loot), decorar tudo; praça como nas fotos. Base `etapa4c-janelas-v1`; restauração `restauracao-pre-mapa` (+ `.tgz`). 0 créditos.
- ✅ Gerador `tools/build_map_v2.py` (dados fixados em `data/overture/`, `data/sentinel2/`), formato e regras em `docs/etapa6/MAPA.md`,
  números em `docs/etapa6/mapa_resumo.json`. Chão/minimapa sem Esri. Atribuição no jogo.
- ✅ Código: `main.js` (minimapa próprio), `world.js` (`src/uso/nome` no prédio; `inOtherBuilding`), `marcos.js` (igreja pelo índice do mapa),
  `diag.js` (fonte da forma em vez de real×gerado), `invui.js` (save com versão do mapa: outra versão zera o loot das mesas, itens de mesa descem,
  itens/baús dentro de prédio novo vão para fora), `houses.js` (muro e porta não invadem o prédio vizinho), `furniture.js` (mesa/baú não bloqueia
  a porta do vizinho), `index.html` (créditos). Física, setores, LOD, dia/noite e zumbis não mudaram.
- Mesas: 3.569 (antes 3.989), todas novas; fixtures `mesas_v11.json`, `mesas_antes_circulacao.json`, `loot_v12.json` **obsoletos** (g2/i1 vão falhar
  na comparação com eles até serem regenerados e reaprovados). → Feito em §10i (mesas v13, fixtures novas).
- Testes e números: ver `docs/etapa6/TESTES.md`. Imagens antes × depois: `docs/etapa6/ANTES_DEPOIS_q0.jpg`, `_q2.jpg`, `img/planta_*.jpg`.
- 📋 Pendente: ~~modelar a praça~~ (feito, §10h), loot por uso de loja (`u`), regenerar fixtures g2/i1, f1/a6 por causa
  do texto maior dos créditos no HUD, teste no Redmi físico, interiores (equipe própria) sobre os índices novos.

## 10h. Etapa 6 — Praça 7 de Setembro e lojas em volta (mesma branch `etapa6-mapa`) — pronta, **não publicada**
- Pedido: praça como nas fotos do jogador (descrição em texto; nenhuma imagem do Street View no jogo/repositório). Restauração
  `restauracao-pre-praca` (+ `.tgz`); final `etapa6-praca-v1` (+ `.tgz`). 0 créditos (tudo procedural; Meshy/Higgsfield não usados).
- ✅ `tools/etapa6/praca_layout.py` → `game/data/praca.json` (só vetores); `game/js/praca.js` (piso espinha de peixe com faixas e piso tátil,
  frades, grelhas, quiosque-restaurante de madeira aberto com mesas, "A quilo" e cavalete + módulo da Guarda, relógio de sol com bancos de deque,
  canteiros com palmeira, árvores com murinho, parquinho, varais de lâmpadas acesos à noite, postes com câmera, contêineres, patinetes, 6 tendas,
  táxis com placa, ciclofaixa, abrigo e ônibus, fiação, semáforos, 18 fachadas com pastilha/marquise/placa fictícia); `world.js` (palmeiras);
  `main.js` (carrega e atualiza). 5 malhas, 31 mil triângulos (Leve), 281 colisores fixos tipo `landmark`. Detalhes: `docs/etapa6/PRACA.md`.
- Mudança de formato: `map.json` 2.060 prédios — índices ≥ 1802 caem 1 (avisar a equipe de interiores); save do mapa anterior perde o loot.
- Física, setores, LOD, dia/noite e zumbis não mudaram.
- Testes (`docs/etapa6/TESTES.md` §Praça; máquina dividida com outras equipes): PR1 Leve 2/2 ok; PR1 Alto: entrada no quiosque não terminou
  (tempo); a4 Leve 104/79/58 (+5 na praça), Médio 186/182/121 (+9), Alto praça 262 (+6); b4 mesma faixa do antes, 0 fora do limite; c2 Redmi
  e iPhone ok; c1: só "×60 avança o tempo" falha, igual no antes (navegador lento); FLU2 Redmi mesma mediana do antes.
- 📋 Pendências: Redmi físico; PR1 Alto numa máquina livre; c1 numa máquina livre; torres altas/prédio de vidro ao fundo; barbearia, "compro ouro",
  ótica e escola sem prédio; loot por uso de loja (`u`); fixtures g2/i1; iPhone f1/a6/f3.

## 10i. Etapa 6 — Mesas v13 e loot no mapa v2 (mesma branch `etapa6-mapa`) — pronta, **não publicada**
- Pedido: refazer as mesas de todos os prédios (pode haver mais, coerente com o tamanho), manter a circulação (g2 0 áreas inacessíveis),
  loot por tipo de prédio como antes, saves antigos sem quebrar, fixtures e testes g1/g2/h1/h2/i1/e1 no mapa novo. Restauração
  `restauracao-pre-mesas-v13` (+ `.tgz`); final `etapa6-mesas-v13` (+ `.tgz`). 0 créditos. Detalhes: `docs/etapa6/MESAS.md`.
- ✅ `furniture.js`: mesas pela área do térreo (1 < 60 m², 2 < 150, 3 < 400, 4 < 1.000, 5 < 2.000, 6 acima) → **4.489 mesas** (antes 3.567),
  todas as pedidas colocadas; as mesas que já existiam não mudaram de lugar (as novas entram depois). `MESAS_VERSAO = 'v13'`.
  Loot: mesma regra da v12 por ambiente → 5.424 itens.
- ✅ `invui.js`: save grava `mesas`. Save de outro mapa ou outra regra de mesas: só o registro do loot é zerado; resto de loot "sobre a mesa"
  desce; mapa diferente: item/baú dentro de prédio novo vai para fora (busca até 90 m) ou, sem lugar, para perto do início com o conteúdo.
  `main.js`: aviso "Cidade atualizada: as mesas foram refeitas." ao continuar um save antigo.
- ✅ Fixtures `test/audit/fixtures/mesas_v13.json` e `loot_v13.json` (gerador `test/etapa6/gerar_fixtures.js`); saíram `mesas_v11`,
  `mesas_antes_circulacao`, `loot_v12`. Testes ajustados (motivos em MESAS.md §4).
- Testes (`docs/etapa6/TESTES.md` §Mesas v13): g2 ✅, g1 Leve ✅, h1 ✅ (+ saves antigos), h2 ✅, e1 ✅ 29/29, save_mapa ✅, mesas_geo ✅.
  🟡 i1 29/30 (validação dentro de casa > 6 ms — o antes falha igual: não é das mesas); g1 Médio: 3 rodadas 🟡 (carregamento > 150 ms com a
  máquina carregada — mesmo custo da regra antiga medido lado a lado — e jogador parado por **defeito do laço**: `dt` negativo no 1º quadro
  lento, ver TESTES.md); 4ª rodada com o g1 esperando `G.acc ≥ 0` ✅ 18/18. Defeito do laço não corrigido (mexe no laço/física; precisa de autorização).
- Física, setores, LOD, dia/noite, zumbis e `map.json` não mudaram.
- 📋 Pendências: corrigir o `dt` negativo do `main.js loop()` (autorização); i1 "validação dentro de casa" numa máquina livre / Redmi;
  loot por uso de loja (`u`); interiores: móveis no térreo precisam entrar em `obstaclesFor`/circulação e subir `MESAS_VERSAO`.

## 10j. Etapa 6 completa — resumo e QA final independente (branch `etapa6-mapa`) — pronta, **não publicada**
(Consolida §10g mapa, §10h praça e §10i mesas; detalhes e números em `docs/etapa6/TESTES.md` §"QA final".)
- **O que mudou (Etapa 6):** prédios trocados pelos do Overture (2.060 reais: OSM 104, Google 1.753, Microsoft 203; antes 2.328, ~117 reais);
  `map.json` v2 (`v2-overture-2026-11-18-praca1`, campos novos opcionais `s/u/n`, `versao`, `marcos.igreja`, palmeira = 4º valor da árvore;
  formato em `docs/etapa6/MAPA.md`); imagem Esri retirada (chão e minimapa desenhados dos vetores + tom do Sentinel-2; cor de telhado,
  árvores e casas que vinham dela saíram); Praça 7 de Setembro modelada (`praca.js`, `praca.json`, `docs/etapa6/PRACA.md`); 18 fachadas
  com nomes fictícios; mesas refeitas pela área (4.489, `MESAS_VERSAO = 'v13'`) e loot pela regra antiga (5.424 itens); saves antigos
  perdem só o loot das mesas (resto desce/vai para fora). Física, setores, LOD, dia/noite e zumbis: sem mudança (só o necessário:
  muro/porta não invadem o vizinho, mesa não bloqueia porta do vizinho, igreja pelo índice).
- **Equipe de interiores:** índices dos prédios mudaram (2.060; igreja = 1950); móveis no térreo precisam entrar em `obstaclesFor` e na
  circulação e subir `MESAS_VERSAO` (MESAS.md §6).
- **Licenças/atribuição** (no HUD, no menu e no DIAG; `MAPA.md` §5): "© colaboradores do OpenStreetMap · Overture Maps Foundation · Google
  Open Buildings (CC BY 4.0) · Microsoft (ODbL) · Copernicus Sentinel-2"; `map.json` é banco derivado sob ODbL. Usos de loja só por
  categoria (Overture places), nomes de loja fictícios. Nenhuma imagem do Street View no jogo ou no repositório.
- **Créditos pagos:** 0 (Meshy e Higgsfield não usados em nenhuma parte da Etapa 6).
- **QA (2026-12-02/03):** todas as regressões de `test/audit`, FLU1, FLU2, PUB1, JAN1 e `test/etapa6`, um por vez, logs em
  `test/etapa6/out/qa/`. ✅ a2, a3, a5, a6 (Redmi/iPhone), a7, b1–b4, c2, d1, e1, e2, f1 Redmi, f1 e f3 iPhone (com captura de 120 s), g1 Leve/Médio,
  g2, h1, h2, i1 30/30, i2, FLU1, PUB1 Alto, JAN1 ×3, smoke, PR1 Leve e **Médio**, save_mapa, mesas_geo, custo_mesas, referências idênticas.
  🟡 intermitentes (passaram na repetição, antes passou): d2 Redmi/iPhone e f2 ("aviso de coleta" atrasado), PUB1 Leve (corrida do teste).
  🟡 c1 "×60 avança o tempo" (velocidade do navegador; não conta). f1/f3 iPhone: 2 rodadas cada não terminaram (captura > 30 s; causa medida =
  tempo de desenho no SwiftShader, 37–44 s depois × 29–35 s antes); f1/f3 passaram a usar 120 s na captura e então passaram. Nenhum erro de console.
- **Desempenho vs `restauracao-pre-mapa` (lado a lado):** praça no Leve 87 → 104 chamadas (+20%) e +31% triângulos; bairro/borda iguais;
  Médio praça 162 → 187, Alto 234 → 263. Memória JS após coleta +8 MB (≈102 → 110 MB). FLU2 Redmi Leve normal lógica p50/p95/p99
  1,8/4,6/34,9 → 2,0/5,0/29,9 ms; lento 6,6/15,9/51,1 → 7,0/16,0/52,5 ms; iPhone Médio 2,0/6,3/29,7 → 2,0/5,1/39,4 ms (ruído); +20% memória
  alocada por quadro no Redmi normal. Custo de GPU e aparelhos físicos **não medidos**.
- **Esri:** nada no jogo publicado (`game/`); o histórico do git ainda tem `tools/sat_full.png` e capturas antigas em `docs/` mostram o chão Esri.
- **Imagens:** `docs/etapa6/ANTES_DEPOIS.jpg` (vista de cima, ruas, praça dia/noite; Leve e Alto). Honesto: praça muito melhor; ruas
  parecidas; **vista de cima do bairro pior** (chão borrado do Sentinel-2, terrenos vazios, telhados quase todos cinza).
- **Bugs:** `dt` negativo no 1º quadro (`main.js loop()`, confirmado, não corrigido — precisa de autorização); marcas reais nos pontos do
  DIAG (`landmarks.json`, antigo); risco de item de save antigo dentro de sólido da praça (não confirmado).
- 📋 **Pendências:** Redmi Note 11 e iPhone físicos (GPU, +17 chamadas na praça); corrigir o `dt` negativo; tirar marcas do DIAG; loot por
  uso de loja (`u`); deixar a vista de cima menos borrada/vazia (decisão de visual); torres e prédio de vidro ao fundo da praça; decidir sobre
  o histórico do git se o repositório for público; PR1 no Alto e g1/h1 no Alto numa máquina livre; publicar (não feito: pedido "não publique").
- **Restauração:** antes da Etapa 6 `restauracao-pre-mapa` (+ `.tgz`); intermediárias `etapa6-praca-v1`, `etapa6-mesas-v13`; a tag do
  mapa sem praça/mesas foi renomeada para `etapa6-mapa-dados-v1` (+ `.tgz` renomeado); **final `etapa6-mapa-v1`** +
  `/home/user/palhoca-z-backups/etapa6-mapa-v1.tgz`.

## 10k. Vista de cima do bairro — subetapa 6b (branch `etapa6-mapa`, depois de `etapa6-mapa-v1`; final `etapa6-mapa-v2`) — pronta, **não publicada**
- Pedido (QA + autorização do responsável 2026-12-03): melhorar a vista de cima (chão borrado, terrenos vazios, telhados cinza, campo
  verde liso, telhado parecendo parede) sem mudar a geografia e sem subir o custo no Leve. Restauração `restauracao-pre-vista-cima`
  (+ `.tgz`); final `etapa6-vista-cima-v1` (+ `.tgz`). 0 créditos (Meshy/Higgsfield não usados).
- ✅ **Telhados** (`houses.js`, `world.js`, `materials.js`): telhado de laje (estimativa ≈58% dos prédios reais: só ~1.190 têm 4 cantos e < 260 m², e 72% destes saem com duas águas) ganha cerâmica, fibrocimento ou laje
  clara por tipo de prédio e pelo id (casa 65% cerâmica embutida, galpão 70% fibrocimento, prédio alto 85% laje); duas águas como antes.
  LOD longe: foto neutra × cor média da telha (antes a telha quadriculada parecia fachada). Sem malha/material/textura/chamada a mais.
- ✅ **Chão** (`tools/build_map_v2.py` → `ground.jpg`, mesmo 2048²): lotes por Voronoi dos prédios com quintal (grama, cimentado, terra,
  misto), calçada em volta da casa e muro na divisa; resto = baldio ou mato (Sentinel-2); quadras com linhas, estacionamento com vagas;
  Sentinel-2 só tinge. Nenhum prédio inventado. O "campo verde" era a quadra coberta da escola (OSM) → quadra pintada (acrescentar o
  ginásio como prédio fica para decisão: muda mesas/versão do mapa).
- ✅ **`map.json` e `minimap.jpg` idênticos**: mesmos 2.060 prédios e índices (nada muda para interiores), gerador determinístico.
- ✅ **DIAG sem marcas reais**: 62 nomes trocados por fictícios (`tools/etapa6/nomes_ficticios_landmarks.json`); lugares públicos com nome
  real; a6/a7 buscam "Magazine Grande Sul". Busca no resto de `game/`: nenhuma outra marca (letreiros e texturas já eram fictícios).
- Testes (`docs/etapa6/TESTES.md` §Vista de cima, logs `test/etapa6/out/vista_cima/`): ✅ a1, a4 Leve/Médio/Alto (106/79/58, 186/182/121,
  262/262/156 = antes), smoke_mapa, mesas_geo, PR1 Leve, a6 Redmi, a7 — todos código 0, sem erro de console. Heap 159 → 153 MB (ruído);
  texturas na GPU 27 → 26.
- Imagem `docs/etapa6/ANTES_DEPOIS_vista_cima.jpg`: de cima bem melhor que o v1 e parecido com o pré-mapa (este ainda parece mais cheio:
  tinha casas inventadas e foto de satélite); andando, rua e praça iguais.
- **Revisão (restauração `restauracao-pre-revisao-vista-cima`, final `etapa6-vista-cima-v2`):** ✅ pegada dos prédios no `ground.jpg` com a
  cor do telhado que o jogo desenha (exportada do jogo: `test/etapa6/dump_telhados.js` → `data/etapa6/telhados_jogo.json`; rodar de novo
  se `houses.js` mudar o sorteio dos telhados) → no Leve, longe, telhados no lugar de blocos cinza; ✅ menos cimentado nos lotes e manchas
  mais fracas; ✅ muro pintado suave e sem calçada pintada de 1 m nas casas (andando, sumiu a faixa clara borrada); ✅ telhado de longe no
  Médio/Alto com o mesmo material do de perto (medido: a cor não muda mais na troca; acabou o marrom-escuro), ±4% por peça e desenho de
  telha no shader. Recusados com motivo: telhado do ginásio e anexos pintados no chão (andando, ficariam deitados no chão). Testes: a1,
  a4 ×3 (Leve 106/75/58, Médio 186/182/121, Alto 262/262/156: nenhuma chamada a mais), smoke, mesas_geo, PR1, a6, a7 — código 0
  (`TESTES.md` §Vista de cima — revisão). `ground.jpg` 2048², 831 KB. `map.json`/`minimap.jpg` iguais.
- **QA final da subetapa 6b (2026-12-03, `TESTES.md` §"Vista de cima — QA final", logs `test/etapa6/out/vista_cima_qa/`):** "antes" =
  `etapa6-mapa-v1` num worktree temporário em `/tmp` (8812, removido no fim), "agora" = 8811; um teste por vez; nenhum estourou o tempo.
  ✅ código 0, sem FALHA e sem erro de console: a1, a2, a3, a4 Leve/Médio/Alto, a6 Redmi/iPhone, a7, b1, b2 normal, b4, f1 Redmi,
  smoke_mapa (`esri: false`), mesas_geo (4.489, 0 erros), save_mapa, PR1 Leve e Médio, g1 Leve, h1, FLU2 Redmi Leve normal.
  Repetidos por oscilação/medida inválida: a4 Leve (3 rodadas de cada lado), a4 Alto "agora" (1ª rodada mediu antes do teletransporte), b1, a1.
- **Medidas (v1 → agora):** a4 Leve praça/bairro/borda oscila nos mesmos valores dos dois lados (104–106 / 75–79 / 58–62; pior caso
  106/79/62 = 106/79/62) → **0 chamada a mais** (limite +3 ✅); Médio 186/182/121 e Alto 262/262/156 iguais. Memória JS após coleta
  +0,7 MB (Leve) e +1,0 MB (Alto) (limite +10 MB ✅); GPU: mesmas geometrias, 1 textura a menos; `ground.jpg` 2048² igual (831 KB no
  arquivo). FLU2 Redmi Leve lógica p50/p95/p99 1,9/3,6/6,1 → 1,7/3,4/5,8 ms (ruído). 🟡 b1 "descarregar" (pico único em 760 setores)
  2,6–5,5 → 4,7–56,5 ms em 4 rodadas; o código de setores/física não mudou; provável coleta de lixo, não comprovado.
- **Marcas/Esri (busca ampla em `game/`):** nenhuma marca real; nada de Esri. Observação: o marco "Réplica da Estátua da Liberdade (loja
  de departamentos)" no DIAG lembra uma rede real (sugerido nome neutro); igrejas com nome real seguem a regra de lugar público.
- **Visual (montagem `docs/etapa6/ANTES_DEPOIS_vista_cima.jpg`, da revisão; o jogo não mudou no QA):** de cima, bem melhor que o v1 e
  comparável ao pré-mapa (telhados laranja em quantidade parecida; o pré-mapa ainda parece mais cheio por ter casas inventadas e foto de
  satélite; o chão agora é visivelmente sintético). Andando: rua, comércio e praça iguais ao v1. A montagem tem o chão Esri do pré-mapa:
  não usar em versão pública.
- **Restauração:** antes `restauracao-pre-vista-cima`; intermediárias `etapa6-vista-cima-v1`, `etapa6-vista-cima-v2`; **final
  `etapa6-mapa-v2`** + `/home/user/palhoca-z-backups/etapa6-mapa-v2.tgz`.
- 📋 Pendências: Redmi/iPhone físicos (GPU); ginásio coberto como prédio e casas geradas (decisão do responsável: mudam mesas/saves); lotes
  são aproximação (não cadastro); de longe o telhado pintado no chão é chapado; nome do marco da estátua; b1 "descarregar" a medir numa
  máquina livre; g2, i1, b3, c1/c2, d1/d2, e1/e2, f2/f3, JAN1, PUB1, FLU1, PR1 Alto não rodados no QA (sistemas não tocados); publicar
  (não feito: pedido "não publique").

## 10l. Etapa 5 — interiores (branch `etapa5-interiores`, cópia `/home/user/palhoca-z-interiores`, porta 8801) — pronta, **não publicada** (era a §10g na branch `etapa5-interiores`; renumerada na integração `integracao-v1` porque a §10g é a do mapa v2)
- Pedido: casas por dentro (cômodos, móveis, piso e paredes com detalhe, quintais), cenário apocalíptico. Base: tag
  `restauracao-pre-interiores`. Restaurações parciais: `restauracao-pre-plantas`, `-pre-mobilia`, `-pre-detalhe3d`, `-pre-quintais`.
  Final: tag **`etapa5-interiores-v1`** + `/home/user/palhoca-z-backups/etapa5-interiores-v1.tgz`. Detalhes: `docs/etapa5/` (PLANO,
  KIT, PLANTAS, MOBILIA, DETALHE, QUINTAIS, **QA_FINAL**).
- ✅ **O que mudou** (tudo novo em `game/js/interiores/` + `kit_moveis.js`; ganchos pequenos em `world.js`, `player.js`, `interact.js`,
  `zombies.js`, `houses.js`, `main.js`):
  - **plantas**: cômodos, divisórias com porta, corredor e escada em L nos sobrados; colisão, quebra (2 golpes), explosão; geradas em
    fatias perto do jogador (Leve 28 m, Médio/Alto 40 m), desenho ≤ 20 m;
  - **mobília**: kit de 87 tipos de peça (procedurais + 4 modelos Meshy) em 1 malha fundida; sólida/sensor; quebra;
  - **detalhe 3D**: piso em peças com falhas, reboco com buracos e tijolo, rachaduras, azulejo, rodapé, quinas gastas (atlas procedural);
  - **quintais**: chão, muro de divisa, portão, varal, vasos, árvores frutíferas, bicicleta, caixa d'água; colisão e quebra.
  - Mesas, loot, baús, mapa, dia/noite, zumbis, LOD e setores **não mudaram** (g2: 3.989 mesas iguais à v11).
- **QA final** (`docs/etapa5/QA_FINAL.md`): 6 erros do jogo corrigidos — passo de tempo negativo (yaw NaN intermitente), colisores
  da mobília em vaivém na divisa de 10 m, dados da mobília sem limite, **detalhe preto no jogo** (atlas 4×4 na GPU), contrapiso preto,
  raio de dados do Leve 40 → 28 m (sem ganho medido). 4 testes antigos ajustados porque mediam algo que os interiores mudaram de
  propósito: JAN1 (escada/divisória tapava a placa de prova), g1 (loot das mesas nasce no 1º quadro), PL1 (tanque na divisória; raio 28 m).
- **Testes** (um por vez, logs `test/etapa5/out/qa/`): toda a lista de `rodar_qa.sh` (88 execuções) + 2ª/3ª rodadas. Etapa 5:
  QA1 11/0 Leve e Médio, PL1 22/0 Leve/Médio/Alto, PL2 5/0, MB1 18/0 ×2, DT1 16/0 15/0 15/0, QT1 17/0 ×2, testes em Node OK. Regressões:
  a1–a4, a6, a7, b1–b4, c1, c2, d1, d2, e1, e2, f1–f3, g1 (com folga), g2, h1 (com folga), h2, i2, a5 (Redmi), JAN1 14/14 ×3, PUB1,
  FLU1, FLU2 — limpos. 🟡 **i1**: "construir atrás da parede" agora é recusado como "objeto" e não "atrás" (continua recusado; causa
  provável: móvel/divisória no ponto; não confirmada). 🟡 g1/h1 sem folga estouram 30 s de captura/recarga nesta máquina (igual antes).
- **Desempenho antes → depois** (sem GPU; QA2 = andar entrando em 4 prédios):
  | Aparelho | Lógica p50 / p95 / p99 (ms) | Chamadas p50 | Triângulos p50 | Memória JS após GC |
  |---|---|---|---|---|
  | Redmi Leve | 2,2 / 3,9 / 6,8 → 2,9 / 7,5 / 11,0 | 88 → 93 | 249 → 273 mil | 101 → 134 MB (+33) |
  | Redmi Leve lento (CPU 4×) | 9,6 / 18,2 / 33,9 → 11,5–13,6 / 29–34 / 42–50 | 88 → 93 | 249 → 273 mil | — |
  | iPhone Médio | 2,5 / 4,1 / 6,3 → 3,0 / 7,4 / 12,2 | 112 → 116 | 347 → 402 mil | 104 → 150 MB (+46) |

  a4 (praça/bairro/borda): +1 a +3 chamadas, +1 a +2% triângulos. FLU2 (correr na rua): igual. A CPU a mais está no passo da física
  (Rapier, p95 3,1 → 5,6 ms) e no tick dos interiores (p95 1,5 ms); hipótese: quadros que criam colisores. Memória **acima do teto**
  do PLANO (+25 MB). Raio de dados do Leve 40 → 28 m: sem ganho medido.
- **Capturas**: `docs/etapa5/ANTES_DEPOIS.jpg` + `docs/etapa5/img/qa_antes_depois/` (11 tomadas × Leve/Médio/Alto). Bom: salas mobiliadas,
  piso de madeira/cerâmica com falhas, tijolo aparecendo, azulejo, quintais vivos. Ruim: comércio e igreja quase vazios; da rua quase não se
  vê a mobília pela janela gradeada; à noite o interior fica muito escuro; buracos viram manchas de longe; paredes internas todas brancas.
- **Créditos**: Etapa 5 inteira = Higgsfield 15 + Meshy 120 (só no kit, `docs/etapa4/RECURSOS.md` §7); plantas, detalhe, quintais e QA: 0.
- 📋 **Pendências**: CPU no Leve (p95 dobrou entrando em casas) e memória acima do teto do PLANO (+25 MB) — ver QA_FINAL §3; comércio,
  galpão e igreja mobiliados; luz interna à noite; teste no Redmi/iPhone físicos (GPU não medida); motivo do i1; publicar (só com
  autorização).

## 10m. Integração — mapa v2 + interiores + Ajuste/Diretor (branch `integracao-v1`, cópia `/home/user/palhoca-z-integracao`, porta 8821) — **não publicada**
- Base: tag `etapa6-mapa-v2`. Ponto de restauração: tag `restauracao-pre-integracao` (= `etapa6-mapa-v2`) +
  `/home/user/palhoca-z-backups/restauracao-pre-integracao.tgz`. Logs: `test/integracao/out/`.
- **Merges** (sem squash): `etapa5-interiores` (inclui a correção do passo de tempo negativo 27c2045, autorizada — `Math.max(0, …)` no
  laço de `main.js`, conferido) e `etapa4b-diretor` (só Ajuste/Diretor e testes; Diretor continua **desligado por padrão**).
  Conflitos: `test/audit/g1_mesas.js` (busca de ponto livre do mapa v2 + critério de divisória dos interiores + filtro do loot das
  mesas), `game/js/main.js` (imports da praça e do Ajuste/Diretor; onLock do painel + minimapa novo), este arquivo (seções juntas;
  a §10g dos interiores virou **§10l**; §10e do Diretor entra antes da §10f).
- **Correções de integração** (um commit cada):
  1. mobília confere as paredes reais inteiras (porta = laterais + verga) e os vãos de janela/porta/vitrine: no mapa v2 os prédios reais
     ficam fora de esquadro e muitas plantas são abertas com a parede interna antiga no meio. MB1 Node 39 → 4 prédios com falha;
  2. folha do portão do quintal não entra em tronco de árvore (casa #1055). QT1 Node 1 → 0;
  3. testes da Etapa 5 sem índice fixo (QA1, QA3, MB3, PL2 usavam a casa #292 / lista fixa do mapa antigo).
  Igreja: os interiores não guardam índice; o marco usa `map.marcos.igreja` (1950). Mesas/loot: iguais às referências v13.
- **Testes** (um por vez): Node — PL1 Q0 (0 falhas do verificador, determinismo ok), MB1 Q0 (4 falhas, ver abaixo), DT1 Q0 (6 prédios),
  QT1 0 falhas, kit 0 falhas, mesas = `mesas_v13.json` (4.489). Navegador — fumaça (30 s jogando, entrar em casa, Ajuste abre/fecha,
  Diretor liga/desliga) Leve 16/16 e Alto 16/16, 0 erros de console; a1 Leve e a4 Leve (+2 a +4 chamadas e +3 a +6% triângulos sobre o
  mapa v2 sozinho, como os interiores já mediam); g1 (com folga) Médio todo OK; g2 Leve OK (mesas v13 idênticas); PL2 Leve 5/0;
  i1 Leve: 1ª rodada 1 falha (martelo não "achado" pela mira), 2ª e 3ª rodadas limpas (30 OK) — intermitente (sonda: a mira acha o
  martelo, nada no caminho); AJ1 Redmi Leve 44/0 e DIR1 Redmi Leve 34/0, 0 erros. Não rodados: f1–f3, b1–b4, c1/c2, d1/d2, e1/e2, h1, JAN1, FLU.
- 📋 **Pendências / limites**: PL1 metas de qualidade caem no mapa v2 — casas retangulares sem divisória 17% (meta ≤ 5%) e sobrados com
  escada 50% (meta ≥ 90%): os prédios reais têm muito contorno em L (571 plantas abertas) e casas pequenas; mudar o gerador de plantas é
  trabalho novo, não integração. MB1: 4 prédios (#295 chuveiro/cesto fora do contorno, #821/#1065 0,1–0,3 m² presos, #2056 cama na
  divisória). DT1: 9 casos (prédio × nível) em 6 prédios — #354, #482, #689, #1336, #1431: triângulos do detalhe dentro de vão de porta/janela (porta da parede interna antiga encostando na externa); #1342 (comércio): 4 triângulos de piso fora do contorno (outro defeito). (Correção da revisão: o relatório dizia 6 casos do mesmo tipo; o dt negativo está em `main.js:317`, não 306.)
  i1 intermitente. Testes de navegador antigos da Etapa 5 (capturas, MB1/PL1/DT1/QT1 no navegador) não rodados aqui. Texturas/quadros
  dos interiores não conferidos imagem a imagem nesta integração (busca de texto: nenhuma marca real, nada de Esri/Street View).

## 10n. Integração v1 — QA final (branch `integracao-v1`, tag **`integracao-v1`**) — pronta, **não publicada**
- **O que entrou** (ver §10m): mapa v2 (2.060 prédios Overture/Google/Microsoft, praça, mesas e loot v13, vista de cima) + interiores (plantas,
  mobília, detalhe 3D, quintais, correção do passo de tempo negativo) + Ajuste Visual e Diretor de Arte (**Diretor desligado por padrão**) +
  janelas de vidro + correção .glb.txt. O QA **não mexeu no jogo** (`git diff b763544 HEAD -- game` vazio); só testes e documentação.
- **Revisão independente — o que foi feito**: (1) referências Node de MB1/QT1 regeradas no mapa v2 (6dcb350) — MB1/QT1 de navegador agora
  batem com o Node; (2) a fumaça entra andando na casa (abre a porta com USAR) e não entrar é FALHA (09df4d3, 2df1589); (3) smoke_mapa,
  mem_qa, save_mapa, PR1 Leve/Médio, mesas_geo e lod_telhado entraram no roteiro e rodaram; (5) ponto "borda/BR-101" do a4 saiu de dentro de
  prédio (89b9838); (7) erros do relatório corrigidos no §10m; (8) i1 espera o aviso do USAR (d2a870e) — passou 30/0.
  **Não feito, com motivo:** (4) o tipo do interior continua vindo da classe OSM (`k`) e não do uso do Overture (`u`): o próprio prédio da
  Igreja Matriz (#1950, marco `map.marcos.igreja`) vem com uso "escola", e a sonda achou também #344 "saude" e #1819 "comida" em prédios
  marcados como igreja no OSM — o `u` não é confiável o bastante para trocar o interior; usar o uso para a mobília das lojas (saúde, beleza,
  roupa…) é trabalho novo (📋). (6) as sondas de desenvolvimento da Etapa 5 (`dt_sonda`, `sonda_programa*`, `jan_sonda_qa`) com índice fixo
  não são regressões e ficaram como estão; o ponto de rua do `capturas_qa` ainda cai numa rua no mapa v2.
- **Testes** (todos terminaram; um por vez; logs `test/integracao/out/qa/`, resumo `resumo.log`; tabela em `docs/integracao/TESTES.md`):
  fumaça Leve 18/0 e Alto 18/0 (entra andando na #246); a2, a3, a5, a6 (20/0 ×2), a7, b1, b2 (0 erros normal e lento), b3, b4, c1 14/0, c2 4/0 ×2,
  d1 27/0, d2 16/0 ×2, e1 29/0, e2 9/0 ×2, f1 35/0 ×2, f2 14/0, f3 3/0, g1 18/0, g2 6/0, h1 19/0, h2 2/0, i1 30/0, i2 9/0 ×2; FLU1; FLU2
  Redmi normal/lento e iPhone Médio (0 quadros segurados); PUB1 Leve/Alto OK; AJ1 Redmi 44/0 e PC 45/0; DIR1 Redmi 34/0 e PC 34/0; igual_tag
  (integração × integração sem Ajuste/Diretor) pior 16 = ruído; JAN1 Leve/Médio/Alto 14/0; QA1 11/0; QA2 medido; PL1 20/2 (as 2 metas);
  PL2 5/0; MB1 17/1 (4 prédios conhecidos); DT1 16/0; QT1 17/0; Node: kit 0, PL1 0 (+2 metas), MB1 4, DT1 9 casos/6 prédios, QT1 0, mesas =
  v13; smoke_mapa (`esri: false`, igreja #1950), mesas_geo 4489/0 erros, save_mapa ok, PR1 Leve/Médio sem falhas, lod_telhado ≤ 3/canal.
  Repetidos por carga/instabilidade (rodada anterior guardada como `_rN`): fumaça Alto, c1, DIR1 Redmi, AJ1 PC (3×), igual_tag.
  0 erros de console em todos.
- **Correções de teste no QA**: FLU2 tolera sistemas ausentes (641abd3, para medir a v12); AJ1 desliga o desenho só na amostragem da
  transição (12080dd) e espera os interiores pararem de carregar antes de medir o brilho (60fa0f0; no PC levaram 273 s).
- **Medidas** (antes = v12 publicada; 2ª referência = etapa6-mapa-v2): a4 centro +13/+34/+12 chamadas (Leve/Médio/Alto) sobre a v12, −3 a
  +8 sobre o mapa v2, triângulos +0 a +4% sobre o mapa v2; memória JS após coleta Leve 103 → 124 MB, Médio 98 → 151 MB (+30 sobre o mapa v2);
  FLU2 Redmi Leve lógica média 1,42 → 1,64 ms, p99 3,5 → 3,7 ms, igual ao mapa v2. Tabela: `test/integracao/out/qa/medidas.md`.
- **Capturas**: `docs/integracao/ANTES_DEPOIS.jpg` (+ `_1_exterior`, `_2_casa`): antes = etapa6-mapa-v1 (sem Esri, sem interiores),
  Leve e Alto, 10 tomadas. Conferidas a olho.
- **Marcas**: as 4 texturas dos interiores (`game/tex/int/*.webp`) foram olhadas imagem por imagem: nenhuma marca real reconhecível. Cartaz
  de refrigerante "Viva Cola" e "HORTIFRUTI" são inventados (RECURSOS.md r7), mas "hortifruti" é palavra comum e também nome de rede; **a
  decidir pelo responsável** se troca. Cristo Redentor aparece em um quadro (monumento, não marca).
- 📋 **Pendências**: PL1 metas de qualidade (17% e 50%) no mapa v2; MB1 4 prédios; DT1 6 prédios; portão de grade do quintal de longe vira
  retângulo preto no Leve (nível M do kit, `portao`); uso do Overture não muda interior/mobília; ~~cartaz "Viva Cola"/"HORTIFRUTI" a confirmar~~ (resolvido na Etapa 7: HORTIFRUTI → VERDURAS, §10p);
  AJ1 PC e DIR1 dependem de esperar os interiores em máquina lenta (testes, não jogo); celular físico, GPU real e publicação não testados.
- **Restauração**: tag `integracao-v1` + `/home/user/palhoca-z-backups/integracao-v1.tgz`; antes do QA: `restauracao-pre-qa-integracao`
  (= `integracao-v1-rc1`); antes da integração: `restauracao-pre-integracao` (= `etapa6-mapa-v2`).

## 10o. Prévia publicada — integração v1 (2026-12-04)
- **Onde:** https://claude.ai/artifact/XbrsfUFFJJ3xkaGT1sbZH1 (prévia; versões 4 e 5 do artifact, rótulos "Prévia integracao-v1 (1/2)" e "(2/2 testes)").
  **A oficial (XoukNyQCvhQNHLvP2ZVGGY) não foi tocada.** Conteúdo do jogo = tag `integracao-v1` (commit 0673954; `game/` igual ao b763544).
- **Enviado (277 arquivos, em 2 publicações por causa do limite de 255):** página `game/index.html`; `js/` (inclui `interiores/`, `kit_moveis.js`,
  `ajuste.js`, `diretor.js`, `praca.js`), `data/` (map.json v2, ground/minimap sem Esri, landmarks, praca.json, realismo.json), `tex/` (inclui `tex/int/`),
  `models/*.glb.txt` + `_cor.jpg` e `models/int/*.glb.txt` (os `.glb` não vão: o artifact não os serve); `projeto/CLAUDE.md`, `projeto/docs/` (só `.md`/`.json`,
  sem imagens), `projeto/test/` (só arquivos versionados, sem `out/`, imagens e logs; `.sh`/`.py` como text/plain), `projeto/tools/pub/glb_para_artifact.py`.
- **Removido da prévia:** `projeto/docs/etapa4/ANTES_DEPOIS.jpg` e `projeto/docs/etapa4c/ANTES_DEPOIS.jpg` (capturas da época do chão Esri) e as fixtures
  antigas `loot_v12`, `mesas_v11`, `mesas_antes_circulacao` (mapa v1). Nenhuma imagem do Street View, nenhum `tools/` pesado, nenhum log.
- **Verificação:** lista de arquivos lida de volta (277; sha256 conferido em map.json, ground.jpg, main.js, kit_moveis.js, um modelo int e uma fixture).
  No visualizador do artifact simulado: menu carrega, "2060 construções · 285 ruas · 3000 árvores", botão Jogar liberado, 0 pedidos com erro, sem "Esri";
  o 3D não pôde ser visto ali (sem WebGL nesse simulador). Contra os mesmos arquivos publicados servidos localmente (porta 8821, sem `.glb`):
  fumaça Leve 18 OK / 0 FALHA (entra andando na casa #246), PUB1 Leve OK (6 marcos, 0 pedidos de `.glb`, 0 erros); os 4 modelos `int` decodificam para glTF.
  Logs: `test/integracao/out/previa/`. **Não testado:** abrir a prévia real no claude.ai (navegador com GPU), celular físico, Safari/iOS.
- Restauração antes da publicação: tag `restauracao-pre-pub-previa-integracao` + `/home/user/palhoca-z-backups/restauracao-pre-pub-previa-integracao.tgz`.

## 10p. Etapa 7 — preparação (branch `etapa7`, worktree `/home/user/palhoca-z-etapa7`, 2026-12-04)
- **Base:** tag `integracao-v1` (0673954) + o commit de documentação da prévia (4b9b368, só `docs/` e logs; `game/` igual). Restauração
  antes de tudo: tag `etapa7-antes-inicio` + `/home/user/palhoca-z-backups/etapa7-antes-inicio.tgz`. Planos aprovados:
  `/home/user/palhoca-z-planos/ETAPA7_CINEMATOGRAFICO.md` e `DECORACAO_DENSA.md`.
- ✅ **Cartaz HORTIFRUTI trocado por VERDURAS** (pedido do responsável: "hortifruti" é nome de rede de mercados). Única cópia no jogo:
  `game/tex/int/int_tecidos.webp`, linha 4, célula `cartaz3` (usada pela peça `cartaz` do kit em comércio, `kit_moveis.js`). Os `.glb.txt`
  não embutem essa textura; a prévia publicada ainda tem a folha antiga (nada foi republicado). Texto desenhado localmente com PIL
  (`tools/etapa7/cartaz_verduras.py`, chamado por `tools/etapa5/folhas_higgsfield.py` a partir dos originais r4–r7 do Higgsfield, que a
  sessão ainda tinha no rascunho: a folha antiga foi reproduzida bit a bit antes da troca). Só a faixa do título muda; mesmo q 54 do WebP;
  189.246 → 189.416 bytes; fora do título PSNR 46 dB (recompressão). Antes/depois ampliado: `docs/etapa7/cartaz_antes_depois.jpg` (olhado).
  **Testado:** vitrine do kit (`kit_vitrine.cjs 1 P` com `KIT_VAR=cartaz`, 0 erros; captura das 4 variantes em
  `test/etapa7/out/cartaz_vitrine_q1.png`, mostra "VERDURAS" com o material do jogo) e fumaça Leve 18 OK / 0 FALHA (entra andando na casa
  #246; `test/etapa7/out/fumaca_q0_cartaz.log`). **Não testado:** o cartaz visto dentro de uma loja no jogo andando, GPU real, celular.
- **"Viva Cola"** (cartaz1) mantido: nome e logotipo inventados (não copia letreiro de marca conhecida). Ressalva honesta: a garrafa vermelha
  de cola lembra o gênero "refrigerante de cola" em geral, e existe uma marca estrangeira de nome parecido ("Vita Cola"). Sem motivo forte
  para trocar; fica a critério do responsável.
- ✅ **F0 — linha de base da versão fundida** (`docs/etapa7/BASE.md`; SwiftShader, PC 640×360; nada do Redmi físico). Reaproveita o QA da
  integração (mesma versão de `game/`: a4, a1, mem_qa, FLU2) e mede o que faltava com o novo `test/etapa7/f0_base.cjs` (chamadas separadas em
  cena/sombra/arma, programas, memória após coleta, tempo de abertura; com e sem esperar os interiores). Pior ponto, interiores carregados:
  **Leve 109 chamadas / 365 mil tri; Médio 193 (sombra 67–73) / 820 mil; Alto 273 (sombra 102–104) / 1,18 mi**. Programas **22 / 52 / 52**
  (Médio/Alto 36 antes de a mobília aparecer; as referências antigas 18 / 39–41 deixam de valer). Heap JS após coleta: Leve ~124–141 MB,
  Médio ~134–151, Alto ~144–157. Abertura (SwiftShader, local): botão Jogar em 0,4–0,6 s, HUD em 2–5 s; interiores em volta parados em 52 s
  (Leve) a > 300 s (Alto) — não representa o celular. **igual_tag** com referência nova `/home/user/palhoca-z-etapa7-ref-f0/game`
  (F0 × F0): pior 31 com código idêntico (Médio, noite) = ruído; aceite do L0 = "dentro do ruído".
- ✅ **Guardião do chão** `test/etapa7/chao_md5.mjs` (md5 do `ground.jpg` = fe60f725…; reprova o Esri 0dce0c06…), ligado em
  `test/etapa7/rodar.sh node` e no grupo `node` de `test/integracao/rodar_qa.sh`. Testado: passa; reprova com o Esri e sem o arquivo.
- ✅ L0 feito: ver §10q.

## 10q. Etapa 7 · L0 — base comum (branch `etapa7`, 2026-12-04) — **não publicada**
Restauração: tag `etapa7-antes-L0` + `/home/user/palhoca-z-backups/etapa7-antes-L0.tgz`. Plano: `ETAPA7_CINEMATOGRAFICO.md` §2 L0.
- ✅ **`game/js/shaderutil.js` — `encadearShader(mat, chave, fn)`**: chama todos os ganchos na ordem e monta `customProgramCacheKey` com as
  chaves (`pz:tintable+glassify`). Usado nos 5 ganchos que existiam: `houses.js` (tintable, glassify), `materials.js` (telhado de longe,
  chão), `roads.js` (rua). O kit de interiores não tem gancho de shader (nada a trocar). Teste **E7-0** (Node): 3 ganchos aplicam os 3; o
  texto final dos shaders desses 5 materiais é **idêntico** ao da referência do F0 nas 3 qualidades (hash); 5 chaves distintas como antes.
- ✅ **Relógio visual `pzTempo` e vento `pzWind`** em `ATM` (`atmos.js`, `atmosQuadro(dt)` 1× por quadro no `loop`): nunca volta (dt negativo,
  NaN, infinito ignorados; salto ≤ 0,25 s), pode ser congelado (`congelarTempo`), vento com rajadas determinísticas pelo tempo. Nenhum shader
  lê os dois ainda (os lotes L2/L7/L11 vão ler com `PZ_VENTO_GLSL`). Dia/noite e `G.time` intocados. E7-0 parte C.
- ✅ **`QUAL.metaMs` e regra nova do `_adapt`** (`game/js/qualidade.js`; decisão em §9). Leve 33,3 ms: 30 fps não baixam mais a resolução;
  Médio/Alto: regra antiga, idêntica. `G.adaptTravado` = só mede. Teste **E7-0b** (Node, roda o `_adapt` real e o da referência do F0).
- 🟡 **Página de medição `test/etapa7/medir.html`** (+ `docs/etapa7/MEDIR_REDMI.md` para o responsável): jogo num quadro (`jogo.html`), 6
  tomadas fixas (praça, bairro denso, borda BR-101, rua com carros, baldio, cozinha da casa 461) × 3 horas (10h, 17h30, 22h), R1 = resolução do
  Leve 1,0/1,25/1,5 × sombra do Leve desligada/1024² (±20 m; nasce na abertura, a página recarrega o jogo), aquecimento de 10 min, `_adapt`
  travado, **sem relógio de GPU** (custo inferido pelo tempo de quadro; o resultado diz isso), código `PZ7Z-…` (JSON comprimido em base64) para
  colar no chat; lido por `tools/etapa7/ler_codigo_medir.mjs`. Montagem para um artifact **separado**: `tools/pub/montar_medir.mjs` (sem
  `.glb`; o jogo lê `.glb.txt`). Chaves no jogo: `?pz7={json}` → `window.pz7` (`lotes`, `sombraLeve`); `Q.sombra` decide quem projeta sombra
  no `world.js` (casas, árvores, carros, destroços, mesas; sem `?pz7=` igual a antes). Testado só no SwiftShader (modo teste curto, pasta de
  publicação simulada): `test/etapa7/medir_teste.cjs` OK. **Não testado:** dentro de um artifact de verdade e no Redmi. Não publicado.
- **Testes (SwiftShader, um por vez, logs em `test/etapa7/out/`):** E7-0 OK; E7-0b OK (Leve 33 ms a 90 Hz não baixa; 45 ms baixa; Médio a
  33 ms baixa igual a antes; Médio/Alto mesmo log em 60/60 sequências); medir_teste OK (código de 1.189 letras; programas Leve 22, Leve com
  sombra 28); a1 Q0/Q1 OK (3.489 malhas, 352.418 instâncias, 63/15 e 83/29 geometrias/texturas — iguais ao QA); a4 Q0 109/79/56, Q1
  192/185/117, Q2 269/265/166 (= F0 sem espera; a 1ª rodada do Q2 repetiu o "bairro" na "borda" por carga da máquina — a4 mede 3,5 s depois
  de teleportar — e foi refeita); c1 Q1 OK na 2ª rodada (a 1ª teve a falha conhecida "×60 avança 0,32 h < 0,5 h", que depende do fps do
  navegador lento; o QA da integração teve a mesma em `c1_q1_r1`); **igual_tag contra a referência do F0: pior diferença 18** (ruído do F0 = 31),
  médias < 0,01, 0 erros; programas 22 / 37–52 / 37–52 — a variação 37×52 aparece também na tag (depende de a mobília já ter aparecido).
  **Programas, mesmo procedimento nas duas versões** (`test/etapa7/sonda_programas.cjs`, Médio, praça, 3/30/90 s depois de os interiores
  pararem): referência do F0 **37** e L0 **37**, com os mesmos usos por programa; só 5 chaves ficaram mais curtas (os 5 materiais com gancho:
  texto da função → `pz:…`). Leve 22 = F0 (igual_tag e medir_teste). O f0_base Médio "com espera" refeito deu 36–37 (o F0 tinha anotado 52;
  a mesma oscilação 37×52 aparece na tag: o número depende do caminho/tempo de carga, não do código) — logs `f0_q1_l0.log`,
  `programas_{ref_f0,l0}_q1.log`.
- Próximo (plano): publicar a página de medição num artifact separado e fazer a R0/R1 no Redmi com o responsável.

## 10r. Decoração densa · D0 — memória primeiro (branch `etapa7`, 2026-12-04) — **não publicada**
Restauração: tag `decor-antes-D0` + `/home/user/palhoca-z-backups/decor-antes-D0.tgz`. Tag final `decor-D0`. Detalhes e tabela completa:
`docs/decor/D0_MEMORIA.md`.
- ✅ **Medição** (`test/decor/d0_memoria.js`):
  - o heap JS conta ArrayBuffer;
  - antes do D0, no Leve, o que mais segurava memória era o cache de peças do kit sem limite (7,5 MB), os `bufs` em Float32 (7,4 MB) e as
    malhas fundidas pré-alocadas no teto (9,6 MB em 44 B por vértice);
  - o atlas (~10,7 MB, canvas + GPU) não fica no heap e não foi mexido.
- ✅ **Vértice compacto 44 → 25 B** (`game/js/interiores/vertq.js`; mobília, detalhe 3D, quintal e os `bufs`):
  - posição Float32, normal Int8, UV Uint16;
  - cor em meia precisão, e não Uint8: o detalhe tem cor > 1 e cores muito escuras. Por isso 25 B, e não os 24 B do plano.
- ✅ **`_compor` conta as casas que não couberam** (`stats.descartes`; DIAG linha "Interiores"; `interiores.resumoMemoria()`).
- ✅ **Cache do kit com teto LRU**: Leve 3 MB, Médio 4 MB, Alto 6 MB.
- ✅ **Malhas fundidas crescem e encolhem sob demanda**: nascem com 1/4 do teto, crescem ×1,5 até o teto, e voltam a 1,5 × o usado
  depois de 15 s usando ≤ 1/3. Tetos, atlas e o que é desenhado não mudaram.
- **Medidas** (mesma máquina, antes = tag `decor-antes-D0`):
  - mem_qa Leve 123,6 → **115,8 MB** (+4,7 sobre o mapa v2);
  - mem_qa Médio 142,8 → **126,7 MB** (+5,9 sobre o mapa v2);
  - geometria da cena: Leve 19 → 10,9 MB e Médio 29 → 13,4 MB;
  - QA2 Leve, heap após coleta: 140,6 → 125,5 MB;
  - QA2 Médio (desenhando 1 de 40 quadros), heap após coleta: 160,1 → 136,5 MB;
  - FLU2 Redmi Leve, lógica média: 1,84 → 1,70 ms.
- **Testes** (SwiftShader, logs em `test/decor/out/`):
  - DD0 (0 descartes no percurso do QA2);
  - dd0_node 22/0;
  - dd0_imagem Q0/Q1 41/0. Critério: ≥ 99,95% dos pixels ≤ 1 nível. Há exceções isoladas em faixas finas do detalhe, iguais a olho;
  - igual_tag: pior 18 = ruído tag×tag (a 1ª rodada teve 185 no Médio; a tag contra ela mesma deu 141 na mesma rodada; refeito: 18);
  - a1 = QA; a4 Q0/Q1 = F0, Q2 ver o doc;
  - MB1: Node idêntico, navegador 17/1 (os 4 prédios conhecidos);
  - FLU2 Redmi Leve OK.
- **Não testado:** Redmi de verdade. Médio no iPhone emulado: o QA2 do Médio só termina no SwiftShader desenhando 1 de 40 quadros.
- **Atenção:** no Médio, o detalhe 3D chegou a 88% do teto (105,6 de 120 mil vértices) no QA2. Com o D1+ isso aparece no contador de
  descartes.

## 10s. Etapa 7 — bloco 1 (preparação + F0 + L0 + D0 + QA, branch `etapa7`, tag **`etapa7-bloco1`**, 2026-12-04) — pronto, **não publicado**
Restauração antes do QA: tag `etapa7-antes-qa-bloco1` + `/home/user/palhoca-z-backups/etapa7-antes-qa-bloco1.tgz`. Final: tag `etapa7-bloco1` +
`/home/user/palhoca-z-backups/etapa7-bloco1.tgz`. Tabelas completas: `docs/etapa7/TESTES.md`; logs `test/etapa7/out/qa/` (`resumo.log`).
- **O que entrou no bloco 1** (detalhes em §10p, §10q, §10r): cartaz HORTIFRUTI → VERDURAS; linha de base F0 e guardião do chão; L0
  (`encadearShader`, relógio visual `pzTempo`/vento `pzWind`, `QUAL.metaMs` no `_adapt` do Leve, página de medição `medir.html` + `?pz7=`);
  D0 (vértice 25 B, contador de descartes, cache do kit com teto, malhas que crescem/encolhem); decisão do L3p (`docs/etapa7/SOMBRAS.md`:
  luzes próprias, sem CSM.js; protótipo só no ramo `etapa7-l3p`). Nenhuma geração paga, nada publicado, sem push.
- ✅ **Correções da revisão (QA):** medir.html aguenta tela apagada (quadros da pausa fora da conta, `pausou`/`incompleta`, prazo, aviso quando
  a trava de tela é negada, instrução de ajustar o tempo de tela), espera o jogo novo ao trocar de bloco (carimbo `pz7.n`) e acusa quadro
  isolado; malha fundida cresce com folga de 25%; `PZ_VENTO_GLSL` em `highp`; igual_tag mede percentil 99,9 e % > 8 níveis; SOMBRAS.md no git.
  Testados: medir_teste (pausa e troca de bloco simuladas), dd0_node 23/0, E7-0 C8. Não mudados, com motivo: dd0_imagem (ver TESTES §1),
  troca de máscara do L3 (é do L3), "Viva Cola" (decisão do responsável).
- **Testes** (SwiftShader, um por vez, carga < 5): fumaça Leve/Alto 18/0; a1 = QA; a3 = QA; b2 0 erros; c2 4/0; f1 Redmi 35/0; g1 18/0; g2 6/0;
  h1 19/0 (2ª rodada); i1 30/0; JAN1 Leve 14/0; AJ1 Redmi 44/0; DIR1 Redmi 34/0 (2ª rodada); MB1 17/1 (os 4 prédios conhecidos); DT1 16/0;
  QT1 17/0; QA2+DD0 Leve e Médio 0 descartes; FLU2 Redmi Leve 0 quadros segurados; igual_tag Q0/Q1/Q2 0 erros, pior p99,9 = 7 (tag×tag 4),
  pior % > 8 níveis 0,05% (noite com lanterna; dia ≤ tag×tag); E7-0, E7-0b, dd0_node, guardião do chão OK; medir_teste OK.
  ⚠️ **c1 Q1 não passou** (3 rodadas: "×60 avança 0,47/0,41/0,33 h < 0,5 h"); a versão integracao-v1 passou 1× (0,53). Sonda antes × depois:
  mesmo padrão de quadros lentos no SwiftShader; relógio/laço não mudaram. Não explicado; ver `docs/etapa7/TESTES.md` §2b.
- **Medidas antes (integracao-v1) × depois (etapa7):** a4 iguais (Leve 109/83/60→56, Médio 193/185/117 → 192/185/118, Alto 269/265/166 =);
  memória JS após coleta Leve 123,3 → 122,2 MB (oscilou; D0 tinha 123,6 → 115,8), Médio 142,6 → 126,9 MB, geometria da cena 19 → 10,9 e
  29 → 13,4 MB; FLU2 Redmi Leve lógica 2,13/3,4/5,2 → 1,88/3,0/4,8 ms (média/p95/p99), memória no fim 140 → 115 MB; programas 22/52/52 =
  22/52/52 com os mesmos usos.
- **Capturas** `docs/etapa7/ANTES_DEPOIS_bloco1.jpg` (Leve e Alto: rua de casas, praça, cozinha, quarto, cartaz), olhadas: só o cartaz muda;
  cozinha no Alto com uma faixa fina levemente diferente numa soleira (provável sombra × normal Int8, não confirmado).
- 📋 **Pendências:** R0/R1 no Redmi do responsável (medir.html nunca rodou num artifact de verdade nem no celular); c1 (acima); faixa da soleira
  e os pixels do dd0_imagem em GPU real; Médio: detalhe a 87% do teto (104 de 120 mil) no QA2; atlas do Médio (~48 MB) fora do heap; "Viva
  Cola" a decidir; QA2 Médio só mede desenhando 1 de 10 chamadas no SwiftShader; GPU real, celular e Safari não testados.
- **Próximo passo:** publicar a página de medição num artifact **novo e separado** (`tools/pub/montar_medir.mjs`) e fazer a **R0/R1 no Redmi do
  responsável** (`docs/etapa7/MEDIR_REDMI.md`). Os lotes seguintes (L1+, D1+) dependem desses números.

## 10t. Correções da prévia 1 (branch `correcoes-previa-1`, a partir da tag `integracao-v1`, tag final **`correcoes-previa-1`**) — juntadas à `etapa7` (ver §10u)
**Destruição ampliada com autorização do responsável** (pedido da prévia: "tudo tem que quebrar"), usando o sistema de quebra que já existia
(vida, vértices zerados, colisores tirados, destroços do conjunto com limite). Baús continuam indestrutíveis (decisão antiga).

| Bug da prévia | Causa | Correção |
|---|---|---|
| 1 · listra da faixa de pedestre "anda junto" com o jogador | pintura da rua na mesma malha `coisas`, brigando em profundidade com o asfalto (z-fighting muda com a distância) | malha própria `praca:marcas` com polygonOffset −4/−8 (asfalto −2/−2) e renderOrder 1 (4931a43) |
| 2 · quiosque, parquinho, lixeiras e coisas físicas não quebram | praça inteira era um colisor `landmark` sem vida; carros, postes da rua, marcos e mesas também sem vida | praça vira registros por objeto (vida, faixa de vértices e colisores); mesas, carros (carcaça queimada), postes da rua, marcos 3D e peças `colide 'nao'` quebram (69a0817). No QA: cada mesa do quiosque, floreira, gangorra e patinete é objeto próprio; explosão sem loot (1fa0eaa) |
| 3 · portão do quintal = retângulo preto no Leve | nível M do kit (`portao`) usava a placa `grade` opaca | barras no nível M (104614f); no QA a mesma causa no alambrado (`tela`) e no berço (2f43d64) |
| 5 · parede branca/bloco perto da Pizzaria (fora do pedido; **confirmar com o responsável**) | parede interna, laje e telhado cobrem a caixa do prédio sem teste do polígono | `World._recortar()` esconde/encolhe a peça desenhada e o colisor fora do contorno (d169c3b) |

- **Correções feitas no QA** (um assunto por commit, depois de `correcoes-pre-qa`):
  - 0fd1a5e — peças "nao" (cortina, varal, filtro…) viravam **sensor no Rapier**: o tiro (`player._hit`) e a visão do zumbi (`_canSee`)
    passam por sensores e paravam neles, e elas gastavam o limite de colisores. Agora não têm colisor no Rapier: caixa leve (`naoBox`)
    testada pelo tiro depois do Rapier e da mira nos zumbis. 1513060 — o cache dessas peças ficava gravado no item (MB1/QT1 viam a mobília
    diferente da de fora); foi para um WeakMap.
  - 1fa0eaa — caixa do objeto da praça pelos eixos do mundo (Guarda e ônibus tinham caixa gigante); patinetes e gangorra com colisor sólido;
    placa "TÁXI" some com o carro queimado.
  - 2f43d64 — alambrado só com tela no nível P; berço no nível M com placa da cor do berço (barras passariam do orçamento 196 > 150 tri).
  - Testes que não testavam o que diziam (b94227b, d49b362, 569cd80): quebra_tudo mede colisores/corpos por quebra, testa as peças "nao"
    pelo tiro real e o zumbi atrás delas; faixa_anda lê 3×3 px na malha `praca:marcas`, ciclofaixa a 5/10/20 m; portao_m no nível M por
    qualidade (22 m Leve, 34 m Alto). b2 aceita sem colisor a peça escondida do bug 5 (82bcbb0). PR1 aceita 6 malhas (pintura em malha
    própria = +1 chamada; df1853e — **a confirmar pelo responsável**).
- **Testes** (navegador SwiftShader, um por vez, carga < 5 antes de cada; logs `test/correcoes/out/qa/`, resumo `resumo.log`; a outra equipe
  manteve a carga em 5–9 durante tudo): quebra_tudo Leve Redmi 40/0 e Alto 40/0 (25 tipos da praça quebram pelo tiro real, quiosque em 15
  tiros, ônibus em 25; carro, poste da rua, estátua, mesa, móvel e quintal "nao" quebram; zumbi atrás de peça "nao" é atingido; explosão
  quebra no raio); faixa_anda Leve 11/1 e Alto 10/2 (listras 42/42 pontos a 22/18/14/10/6/2 m, malha parada; ciclofaixa 7/7; **falham só as
  vagas do táxi** 4/7 e 2/7 — a câmera do teste não fica no eixo da vaga; a captura mostra as linhas amarelas inteiras); portao_m Leve 3/0
  (0% preto a 22 m, nível M) e Alto 3/0 (34 m); fumaça Leve 18/0 e Alto 18/0; a1 ok; a4 Leve/Médio/Alto ok; b2 0 erros; c1 Médio 1 falha
  (×60 avança 0,29–0,31 h em 10 s — depende da carga; falhou 2×, na integração também precisou de carga baixa); c2 Redmi 4/0; d1 27/0;
  d2 Redmi 16/0; e1 29/0; e2 Redmi 9/0; f1 Redmi 35/0; g1 Médio 18/0; g2 0 falhas (4489 mesas = v13); h1 0 falhas; i1 30/0; i2 Redmi 0
  falhas; MB1 17/1 (os 4 prédios conhecidos, igual à integração); QT1 17/0; PR1 Leve sem falhas; FLU2 Redmi Leve. Node: quebra_node 4/0,
  contorno 4/4, kit_node 0 falhas. Repetidos (rodada anterior em `_rN`): quebra, faixa, portão Alto, b2, c1, MB1, QT1, PR1. 0 erros de
  console em todos.
- **Medidas** (Leve = Redmi; antes = `integracao-v1`, mesma máquina e fila):
  - a4 chamadas antes → depois: Leve centro 108 → 109, bairro 79 → 83, borda 55 → 56; Médio 192 → 193, 185 → 185, 117 → 117; Alto 269 → 269,
    265 → 264, 166 → 165 (Alto repetido: a 1ª rodada mediu o bairro no mesmo ponto do centro). Triângulos ±1%.
  - PR1 Leve praça: 111 → 112 chamadas (+1 = malha `praca:marcas`), 6 → 7 malhas visíveis, colisores da praça 281 → 287 (gangorra, patinetes).
  - FLU2 Redmi Leve 120 s: lógica média 2,45 → 2,13 ms, p99 6,8 → 6,3 ms, máx. 89,7 → 58,7 ms (diferença = ruído de carga); memória JS
    início 177,8 → 193,7 MB, fim 126,3 → 135,9 MB (+10 a +16 MB; não investigado).
  - Quebra: pior caso por quebra +7 colisores (Guarda); soma das 25 quebras da praça +57; destroços do conjunto com limite (Redmi ok).
  - Recorte do contorno (bug 5) na abertura: 411,5 ms (662 prédios, 4783 peças, 500 escondidas), Redmi Leve sob carga.
- **Capturas**: `docs/correcoes/ANTES_DEPOIS.jpg` (Redmi Leve, 10h, mesma câmera; fotos em `docs/correcoes/img/{antes,depois}`). Olhadas: faixa
  invisível no ANTES a 18 m e 6 m, visível no DEPOIS; quiosque, escorregador e contêiner não quebram no ANTES (dono `landmark`) e quebram no
  DEPOIS (destroços no chão; as 8 mesas do quiosque ficam como objetos separados). Portão a 22 m: pequeno demais para julgar a olho nas
  duas fotos; vale o portao_m (0% preto).
- 📋 **Pendências**: vagas do táxi no faixa_anda (conferência numérica imprecisa); c1 ×60 sob carga; PR1 6 malhas (+1 chamada) e o bug 5
  (fora do pedido, 411 ms na abertura, b2 ajustado) **para o responsável decidir**; memória JS +10 a +16 MB no FLU2 não investigada;
  ônibus não é empurrável; carro quebrado fica como carcaça; quebra não vai ao save; mancha escura na praça (geografia, não mexido);
  varredura de 3 min de jogo não rodou no QA; celular físico, GPU real e alambrado no Alto na tela não testados; não publicado.
- **Restauração**: antes das correções `correcoes-antes` + `.tgz`; antes do QA `correcoes-pre-qa` + `.tgz`; final `correcoes-previa-1` +
  `/home/user/palhoca-z-backups/correcoes-previa-1.tgz`.


## 10u. Etapa 7 bloco 1 + correções da prévia 1 juntos (branch `etapa7`, tag **`etapa7-bloco1-correcoes`**, 2026-12-04)
Restauração antes do merge: tag `etapa7-antes-merge-correcoes` (= `etapa7-bloco1`, e450825) + `/home/user/palhoca-z-backups/etapa7-antes-merge-correcoes.tgz`.
Final: tag `etapa7-bloco1-correcoes` + `/home/user/palhoca-z-backups/etapa7-bloco1-correcoes.tgz`. Logs: `test/etapa7/out/merge/` (`resumo.log`);
roteiro `test/etapa7/rodar_merge.sh <node|nav>` (um teste por vez, espera carga < 5; o c1 espera < 2).
- **Merge** `115f621` (commit de merge, sem squash) de `correcoes-previa-1` (06610b3, §10t) na `etapa7` (e450825, §10p–§10s). As duas saíram de
  `integracao-v1` (0673954). Conflitos:
  - `game/js/interiores/mobilia_jogo.js`: comentário do `CAP` do D0 (25 B/vértice) + `sensorNao`/`raioCaixa`/`caixaNao` das correções;
  - `game/js/interiores/quintal_jogo.js`: imports do D0 (`vertq.js`) + os das correções; o `copiarPeca` Float32 das correções saiu (o quintal usa
    `copiarPecaQ` desde o D0; nada mais o chamava);
  - este arquivo: as duas seções (a §10o das correções virou **§10t**, porque a §10o daqui é a prévia publicada).
  - Fundidos sem conflito e conferidos: `world.js` (recorte do contorno, `Q.sombra` do L0), `kit_moveis.js` (portão/alambrado/berço no nível M +
    cache LRU do D0), `interiores/index.js`, `detalhe.js`, `praca.js`, `marcos.js`, `player.js`, `b2_stream_safe.js`, `pr1_praca.js`.
  - As correções mexem em colisores/caixas leves e nas peças do kit; o D0 mexe no formato dos buffers. A quebra da mobília/quintal tira a peça da
    lista e refaz a unidade (chave com a versão), então funciona igual com o vértice compacto — conferido pelo teste novo **quebra_d0** (Node) e
    pelo MB1 no navegador ("quebra: 10080 → 9548 triângulos").
  - Nenhuma correção de código foi necessária depois do merge.
- **Testes** (SwiftShader, um por vez, carga < 5 antes de cada; ⚠️ outras sessões mantiveram a carga em 3–5 durante quase tudo):
  - Node: guardião do chão OK (md5 `fe60f725…`); E7-0 OK; E7-0b OK; dd0_node 23/0; quebra_node 4/0; contorno 4/0 (11 divisórias recortadas, 2,47%
    da laje/telhado plano); kit_node 0 falhas; **quebra_d0 10/0** (novo: mobília quebrada some da unidade — 7746 → 6870 vértices —, buffers e
    malha fundida continuam 25 B/vértice com o conteúdo certo; peça "nao" só com caixa leve, sai ao quebrar; quintal quebrado 12408 → 11880).
    1ª rodada do quebra_d0 teve 1 falha do próprio teste (não montava a lista `perto`); corrigido no teste.
  - Navegador: fumaça Leve 18/0 e Alto 18/0 (entra andando na casa); quebra_tudo Leve Redmi 40/0 e Alto 40/0; faixa_anda Leve Redmi **11/1**
    (a falha conhecida das vagas do táxi a ~4 m, 4/7; §10t); portao_m Leve Redmi 3/0 (0% preto a 22 m); b2 0 erros; f1 Redmi 35/0; g1 Médio 18/0;
    i1 30/0 (0 falhas); MB1 17/1 (os 4 prédios conhecidos, mesmo texto do QA do bloco 1); QT1 17/0; PR1 Leve sem falhas (112 chamadas, 7 malhas
    da praça = §10t); QA2+DD0 Leve 0 descartes, 25/25/25 B por vértice; FLU2 Redmi Leve 0 quadros segurados; medir_teste OK (0 falhas, 0 `.glb`,
    9 `.glb.txt`). 0 erros de console em todos.
  - **c1 Q1**: 1ª rodada (carga 1,65 no início, 4,35 no fim) 13/1 — "×60 avança 0,37 h < 0,5 h"; 2ª rodada com a máquina livre no início
    (carga 1,98; 4,40 no fim por outras sessões) **14/0, 0,55 h em 10 s**. Continua dependendo do fps do SwiftShader (pendência conhecida, §10s).
- **Medidas** (mesma máquina, carga 3–5):
  - FLU2 Redmi Leve 120 s, lógica média/p95/p99: **1,90/2,9/4,1 ms** (máx. 24,5) — bloco 1: 1,88/3,0/4,8 (máx. 79,1); integracao-v1 2,13/3,4/5,2.
  - FLU2 memória JS início → fim: **185,3 → 130,5 MB** (bloco 1: 162,9 → 115,2): +15 MB, o mesmo aumento que as correções mediram sozinhas
    (+10 a +16 MB, §10t). Não investigado.
  - QA2 Leve: heap após coleta **128 MB** (bloco 1: 125,5); vértices usados/alocados/teto: móveis 28,4/69,6/140 mil, detalhe 23,2/32,8/66 mil.
  - PR1 Leve: 112 chamadas na praça (= correções).
  - a4/mem_qa/igual_tag **não rodados** depois do merge.
- **Não testado depois do merge:** a1–a7 (exceto o que a fumaça cobre), b1/b3/b4, c2, d1/d2, e1/e2, f2/f3, g2, h1/h2, i2, JAN1, AJ1, DIR1, DT1,
  faixa/portão/quebra no Médio, faixa no Alto, iPhone, celular físico, GPU real.
- 📋 **Pendências:** as da §10s (R0/R1 no Redmi, c1 sob carga, soleira, detalhe a 87% do teto no Médio) + as da §10t (vagas do táxi no faixa_anda,
  PR1 +1 chamada e bug 5 para o responsável decidir, memória +15 MB no FLU2, ônibus não empurrável, quebra fora do save).

## 10v. Cidade parte 1 — abrigo de ônibus da praça, ônibus e ~36 m de rua (branch `cidade-p1`, worktree `/home/user/palhoca-z-cidade1`, porta 8851, 2026-12-05) — **publicada na oficial** (v13/v14/v15; registro na branch `cidade-p1`)
Restauração: tag `cidade-p1-antes` (= `etapa7-bloco1-correcoes`, 64f6024) + `/home/user/palhoca-z-backups/cidade-p1-antes.tgz`. Final: tag **`cidade-p1`** +
`cidade-p1.tgz`. Foto antes/depois: **`docs/cidade/P1_ANTES_DEPOIS.jpg`** (6 câmeras × Leve/Alto, mesmas câmeras, 10h, jogador em pé). Logs:
`test/cidade/out/` (`resumo.log`); roteiro `test/cidade/rodar.sh <nomes>` (um por vez, espera carga < 5, servidor próprio na 8851).
- ✅ **O que entrou** (`game/js/cidade_p1.js`, chamado por `praca._onibus`; sem o arquivo/modelos, volta o abrigo e o ônibus procedurais de antes):
  - **6 modelos do Meshy** (abrigo, ônibus sem marca, boca de lobo ×2, tampa de esgoto ×2, lixeira de poste ×2, entulho ×2), medida real,
    num atlas 4 × 2 (Leve 1024 × 512 com células de 256 e modelos ≤ 380 tri; Médio/Alto 2048 × 1024, células de 512, ≤ 1.500 tri). Leve baixa
    293 KB, Médio/Alto 852 KB. Registro de créditos: `docs/etapa4/RECURSOS.md` §8 (Meshy 205 de 300; Higgsfield 2,50).
  - **Rua** (ao longo da rua #148, do lado do abrigo, s0 ± 18 m): meio-fio em pedras de 1 m na altura real (15 cm, uma afundada/quebrada,
    pintura amarela gasta ± 7,5 m do ônibus), sarjeta de concreto, calçada de placas estriadas (Higgsfield), 8 manchas (óleo, rachadura, remendo,
    molhado) e "ÔNIBUS" pintado na faixa (lido por quem vai para o sul, sentido do ônibus). Placa do ponto (poste com ÔNIBUS) mantida.
  - **Não mudou:** `map.json`, `ground.jpg` (md5 `fe60f725…`, guardião OK), posição das ruas, posição do abrigo e do ônibus (`praca.json`).
  - 2 malhas novas na praça (`praca:cidade` opaca com sombra no Médio/Alto; `praca:cidade_chao` transparente, sem sombra): **+2 chamadas**.
    O PR1 passou a aceitar `malhas <= 8` (era 6) e ignora no "leito da rua" peças com topo < 12 cm (as tampas de esgoto, 3 cm).
  - **Destruição:** cada peça é um objeto do registro `praca` com colisor simples (caixas; cilindro na lixeira), nunca a malha do Meshy. Quebrar zera
    a faixa do modelo (`m0..m1`, novo) e a do kit (placa do ponto). O painel "FEIRA NA PRAÇA" do abrigo antigo saiu (o abrigo novo tem painel branco).
- **Ajustes depois de olhar as fotos:** lixeira (textura do Meshy quase branca) tingida de verde-escuro; a 2ª lixeira caía em cima de um poste de
  concreto da fiação → movida 1,7 m; a 1ª tapava a câmera do meio-fio → movida para 5,6 m do abrigo; boca de lobo mais baixa (24 cm) e mais
  clara; "ÔNIBUS" saía espelhado e ilegível (ruído fino) → UV corrigido, desgaste em manchas largas, 3,2 m de comprimento.
- **Testes** (SwiftShader, um por vez, carga < 5 antes de cada; outras sessões mantinham a carga em 3–5):
  - guardião do chão OK; fumaça Leve 18/0 e Alto 18/0; quebra_tudo Leve Redmi **44/0** (29 tipos, incluindo os 6 novos); faixa_anda Leve Redmi
    **12/0**; PR1 Leve sem falhas (1ª rodada: "colisor da praça no leito da rua" = as 2 tampas de esgoto → regra do teste ajustada, ver acima);
    a4 Leve/Médio/Alto sem falhas; FLU2 Redmi Leve 120 s sem falhas; **quebra_p1** (novo) Leve **48/0** e Alto **48/0**: as 10 peças apoiadas
    no chão (base entre 2,5 e 15,3 cm), colisor simples, quebram pelo tiro (2–25 tiros), modelo e kit zerados, 0 colisor restante, destroços
    parados no chão (y ≤ 0,44 m) e nada do trecho no ar depois de quebrar tudo. 0 erros de console em todos.
  - 1ª rodada do quebra_p1 tinha falhas do próprio teste (5 no Leve, 1 no Alto) (esperava 4,5 s reais; no SwiftShader o jogo anda devagar) → espera pelo tempo do jogo.
  - Captura Alto: na rodada completa a foto `outro_lado` saiu com o 3D todo preto (HUD normal, 292 chamadas medidas); refeita sozinha, normal.
    Não se repetiu; causa não investigada (provável captura no meio do quadro no SwiftShader).
- **Medidas antes → depois** (mesma máquina e câmeras; chamadas / triângulos desenhados):
  - Leve: calçada 116/300,2 mil → 118/304,1 mil; outro lado 119/310,7 mil → 121/314,7 mil; rua longe 106/307,8 mil → 108/311,8 mil;
    meio-fio 116/315,7 mil → 120/320,9 mil; detalhes 108/293,0 mil → 111/297,6 mil; texto 122/309,0 mil → 125/314,0 mil. Heap após coleta 122,8 → 122,3 MB.
  - Alto: calçada 268/948,6 mil → 271/968,4 mil; outro lado 289/1,061 mi → 292/1,081 mi; rua longe 253/931,9 mil → 257/951,6 mil; meio-fio
    260/954,0 mil → 264/973,9 mil; detalhes 267/1,023 mi → 271/1,032 mi; texto 287/1,053 mi → 290/1,071 mi. Heap 129,7 → 124,2 MB.
  - Praça: triângulos 31.252 → 35.110 (Leve) e 37.412 → 47.116 (Alto); colisores 287 → 297; objetos 220 → 228; malhas 6 → 8.
  - a4 centro (praça) antes → depois: Leve 110 → 113 chamadas (358 → 362 mil tri); Médio 194 → 198 (771 → 791 mil); Alto 271 → 274 (1,102 → 1,118 mi).
    Bairro denso e borda iguais (± 0,1%). PR1 Leve: 111 chamadas na praça (§10u: 112).
  - FLU2 Redmi Leve (rota fora da praça): lógica média/p95/p99 1,71/2,7/3,8 ms (§10u: 1,90/2,9/4,1); memória 168,3 → 118 MB (§10u: 185,3 → 130,5).
- **Não testado:** Médio nas fotos e no quebra_p1, faixa_anda/quebra_tudo no Alto, iPhone, celular físico, GPU real (luz, cor e costuras finais só
  numa GPU de verdade), noite, colisão do jogador andando entre as peças novas (só o tiro e o autostep de 0,55 m).
- 📋 **Pendências:** o responsável ver a foto antes de publicar; lixeira do Meshy fraca de forma (parece amassada — gerar de novo só com
  autorização); "ÔNIBUS" fica pequeno de longe no Leve; partes 2+ da cidade.

## 10w. Cidade parte 2 + pedidos do responsável (branch `cidade-p2`, worktree `/home/user/palhoca-z-cidade2`, porta 8855, 2026-12-05) — **publicada na oficial** (v16/v17/v18, §10y)
Restauração: tag `cidade-p2-antes` (= `cidade-p1`) + `/home/user/palhoca-z-backups/cidade-p2-antes.tgz`. Final: tag **`cidade-p2`** + `cidade-p2.tgz`.
Foto antes/depois: **`docs/cidade/P2_ANTES_DEPOIS.jpg`** (14 câmeras × Leve/Alto; fotos em `docs/cidade/img_p2/{antes,depois}`). Logs:
`test/cidade/out/p2/` (`resumo.log`; ANTES em `out/p2/antes/`); roteiro `test/cidade/rodar_p2.sh <nomes>` (um por vez, carga < 5).
Um commit por pedido (D, A, B, C, E, F, G, H + 2 ajustes de C). Créditos: `docs/etapa4/RECURSOS.md` §9 — **Meshy 720** (teto 700, depois
900 autorizado pelo coordenador no pedido H; 24 tarefas × 30, 2 rejeitadas), **Higgsfield 0**. Sem marcas reais em nada.
- ✅ **D — correr e atacar junto:** PC Shift + clique; celular segurar CORRER e tocar ATACAR. Golpe correndo não desliga o correr (commit 4b5b846).
- ✅ **A — lixeiras refeitas no Meshy:** lixeira de poste (3ª tentativa), contêiner de lixo, lixeira de madeira da praça e lixeira de
  casa/quintal do kit (todos os níveis; Leve 260 tri). Atlas da cidade agora 4 × 5 (Alto 2048 × 2560, Leve 1024 × 1280); preparo em
  `tools/cidade/preparar_p2.py` (redução local com pymeshlab, sem remesh pago).
- ✅ **B — garrafa d'água** = modelo de garrafa sem marca (300 / 120 tri, textura 256 px), malha instanciada própria; sem o arquivo volta a caixa.
- ✅ **C — praça quebra de verdade, aos poucos.** Causa de "não quebrar": quiosque era 1 objeto de 900 de vida (15 golpes de marreta, 57 de
  taco), brinquedos com colisor fino/baixo e o golpe só testava o raio do meio da tela. Agora:
  - quiosque em partes: 12 pilares (110), telhado (400, 4 pedaços), parede do fundo em 5 painéis (90), 6 trechos de mureta+vidro (60),
    3 balcões (120, 2 pedaços), cavalete, 8 mesas, Guarda (240, 3 pedaços), floreiras. **Cada golpe/tiro tira o pedaço mais perto do acerto**
    (faixa de vértices do modelo zerada + lascas atrás da peça) e o **pilar racha e entorta** a cada golpe; o último pedaço sai quando a vida acaba.
  - com 4 pilares no chão o **telhado cai** (0,8 s, leve giro para o lado que cedeu), leva junto o que estava em pé embaixo e vira um monte
    baixo ainda quebrável. Derrubar: 6–7 golpes de marreta nos pilares + 1 pilar a tiro (pedido 5–10).
  - modelos do Meshy: telhado (1,6× mais alto e clareado depois de ver as fotos), balcão, mesa com cadeiras, Guarda, floreira,
    escorregador, balanço, gira-gira, casinha, gangorra; brinquedos com vida para 3–6 golpes de marreta e colisor na caixa do modelo.
  - golpe largo (`player.js`): se o raio do meio não pega nada quebrável, mais 6 raios em arco; lasca solta na frente não "come" o golpe.
- ✅ **E — meio-fio de 15 cm em volta da praça:** 575 pedras de 1 m em 6 ruas + sarjeta, 2.300 tri, fundido nas 2 malhas que já existiam
  (0 chamadas a mais). `map.json`, `ground.jpg` (md5 `fe60f725…`, guardião OK) e ruas sem mudança.
- ✅ **F — TV, fogão, geladeira, cama, sofá do Meshy** nas casas no Médio/Alto (esticados para a caixa da peça procedural: pegada,
  colisão e sorteio iguais). Leve fica no procedural (memória/download do Redmi).
- ✅ **G — comida estragada de decoração** (bacia de pipoca, lata de refri genérica, prato de arroz e feijão): cozinha e mesa de centro das
  casas (≈ 600 de cada tipo nos 2.060 prédios) e mesas do quiosque. Sem colisão; some com o móvel de baixo.
- ✅ **H — comida que se pega:** o jogo só tem 2 comidas (`items.js`): água (B) e **lata de feijão**, agora modelo do Meshy (240 / 100 tri;
  o Meshy pintou "BEAN" no rótulo, coberto no preparo). **Não existe maçã nem banana**: criar loot novo é mudar a mecânica (decisão do
  responsável). Comida não aparece na mão (é usada pelo inventário), então só o modelo do chão/prateleira.
- **Medidas antes → depois** (mesmas câmeras; chamadas / triângulos desenhados):
  - Leve: quiosque 92/295 mil → 97/313 mil; parquinho 98/324 mil → 103/341 mil; meio-fio 125/387 mil → 126/401 mil; cozinha 118/374 mil →
    123/392 mil; vitrine 112/316 mil → 120/339 mil. Alto: quiosque 250/1,070 mi → 255/1,160 mi; meio-fio 272/1,116 mi → 274/1,204 mi;
    cozinha 240/951 mil → 246/1,058 mi; vitrine 250/964 mil → 261/1,093 mi.
  - a4 centro (cenário fixo): Leve 113 → 114 chamadas (362 → 373 mil tri); Médio 197 → 200 (788 → 870 mil); Alto 274 → 277 (1,119 → 1,200 mi).
    Bairro denso e borda: ± 5 chamadas, triângulos iguais (± 0,5%).
  - Praça: triângulos 35.110 → 46.026 (Leve) e 47.116 → 86.024 (Alto); colisores 297 → 311; objetos 228 → 255; malhas 8 → 8.
  - Memória (mem_qa Leve): heap após coleta 117,4 → 119,0 MB; geometrias 60 → 64; texturas 16 → 19. FLU2 Redmi Leve: lógica média/p95/p99
    1,77/2,8/4,3 → 1,51/2,3/3,4 ms; memória 176,9 → 133,7 MB (antes) e 170,6 → 135,8 MB (depois).
  - Download Leve a mais: atlas da cidade 210 KB (era 122 KB; Alto 710 KB), modelos da cidade Leve ~600 KB juntos, lixeira de casa leve, garrafa e lata.
- **Testes (DEPOIS, um por vez, carga < 5; logs em `test/cidade/out/p2/`):**
  - ✅ chão md5 OK; fumaça Q0 18/0 e Q2 18/0; quebra_tudo Q0 49/0; quebra_p1 48/0 (o teste agora confere só os objetos que ele mesmo
    quebrou); **quebra_p2 Q0 34/0 e Q2 34/0** (telhado em 4 pedaços, balcão perde 1 pedaço por golpe, pilar entorta com 1 taco, painel do
    fundo abre buraco, telhado cai com 4 pilares, brinquedos 3–6 golpes); **correr_atacar PC 14/0 e celular 15/0**; faixa 12/0; pr1, qt1
    17/0, f1 Redmi, d1, d2, e1, e2, c2 sem falha; a4 Leve/Médio/Alto OK; flu2 Redmi OK; mem OK; capturas Leve e Alto OK.
  - ⚠️ mb1 17/1 = as 4 casas já conhecidas (igual ao ANTES; referência Node `mb1_node_q0.json` regenerada porque a mobília mudou no F/G).
    quebra_tudo Q2 47/2 (`móvel "nao"`) também falha no ANTES (42/2): não é desta rodada.
  - Ajustes de teste: correr_atacar solta o dedo certo no CDP (`touchEnd` com o ponto que levanta) e, com fôlego < 10, só exige o golpe.
- **Não testado:** fotos no Médio (só números do a4), iPhone (f1 iPhone não rodado), GPU real/celular de verdade, noite e chuva na praça
  nova, quiosque caindo com zumbi embaixo, som das lascas.
- **Pendências:** maçã/banana não existem no jogo (pedido H precisa de decisão para criar loot novo); Leve sem móveis do Meshy (de propósito);
  2 tentativas do Meshy descartadas (lixeira de poste 1 e 2) entram nos 720 créditos.
- **Próximo passo (parte 3, NÃO feito):** vidros e portas das casas estão feios; o vidro tem uma **persiana falsa desenhada (png)**. O
  responsável quer: **sem persiana/cortina pintada no vidro**; se houver persiana ou cortina, que seja **objeto de verdade que o jogador abre e
  fecha**.

## 10x. Cidade parte 3 — destruição por material, janelas/portas, persianas e cortinas 3D, frutas + pedidos do responsável (branch `cidade-p3`, worktree `/home/user/palhoca-z-cidade3`, porta 8865, 2026-12-05/06) — **publicada na oficial** (v19/v20, §10z)
Restauração: tag `cidade-p3-antes` (= `cidade-p2`) + `/home/user/palhoca-z-backups/cidade-p3-antes.tgz`; cópia do ANTES em
`/home/user/palhoca-z-cidade3-antes`. Final: tag **`cidade-p3`** + `cidade-p3.tgz`.
Fotos antes/depois (mesmas câmeras): **`docs/cidade/P3_ANTES_DEPOIS.jpg`**, `_2`, `_3`, … (8 linhas por imagem; quiosque/mesa só Leve
Redmi; fotos em `docs/cidade/img_p3/{antes,depois}`) e **`docs/cidade/P3_MODELOS_LEVE.jpg`** (modelos refeitos). Logs `test/cidade/out/p3/`
(`resumo.log`; ANTES em `out/p3/antes/`); roteiro `test/cidade/rodar_p3.sh <nomes>` (um por vez, carga < 5; `RAIZ=<cópia>` roda no ANTES).
Créditos: **Meshy 60** (maçã e banana, teto 450; saldo 1.266 → 1.206), **Higgsfield 0** — `docs/etapa4/RECURSOS.md` §10. Sem marcas.
- ✅ **Janelas, portas e vidro (cee85af):** sem persiana pintada no vidro; janelas desenhadas no atlas (alumínio de correr com grade,
  correr branca, basculante, colonial de madeira), vidro com reflexo barato do céu e transparente; maçaneta 3D nas portas (dobradiças no
  Médio/Alto); vitrine de loja vira vidro de verdade.
- ✅ **Frutas (4dc66ba):** maçã (fome +12) e banana (+14) no loot de mesas de cozinha/comércio (sorteio à parte, `lootFor` igual), ícones
  próprios, modelos do Meshy (300/120 e 260/110 tri). Pegar e comer testados (frutas_p3).
- ✅ **Destruição por material (8e775bc):** alvenaria/concreto com fratura tipo Voronoi pré-calculada (`tools/cidade/fratura.mjs` →
  `game/data/fratura.json`, Leve ~11 / Alto ~20 células), vidro em cacos, madeira em tábuas/farpas, metal entorta e vira chapa/barra,
  telhas, pó; destroço com a cor/textura da peça; pools e limites por qualidade (`LIM` em `destrocos.js`); pedaço pequeno sem física
  ("leve") e entulho parado numa malha única.
- ✅ **Persianas e cortinas 3D (09dbe61):** ~40% das janelas com cortina viram persiana; USAR (E / botão) abre e fecha; quebram (lâminas,
  pano rasgado); quebrada não abre mais.
- ✅ **Pedido 1 do responsável — "mesa com cadeiras" do quiosque como triângulos pontudos no Leve (9153e35).** Causa: a redução local
  (pymeshlab) para 380 tri; a 2ª passada (sem travar a borda) amassava as cadeiras finas. Mesa Leve 380 → 700 tri, escorregador 400 → 600
  (pernas pontudas), lata 100 → 200 (virava octaedro). Todos os outros modelos do Meshy das partes 1 e 2 conferidos de perto no Leve e no
  Alto com `tools/cidade/ver_modelos.py` (sem navegador): sem defeito (a floreira tem plantas secas pontudas de propósito no original).
- ✅ **Pedido 2 — o pedaço quebrado não some, se desfaz em muitos pedacinhos que ficam no chão (d5a6538, 52d0711).** `World.desfaz` é o
  mesmo sistema para quiosque, parquinho, lixeiras, móveis e casas: madeira → lascas finas, concreto/alvenaria → caquinhos, telha, chapa,
  vidro → cacos; cor da peça; caem, quicam, deitam e viram entulho (malha única). Custo: só instâncias sem corpo do Rapier ("leves") +
  1 malha de entulho; teto por peça 14 / 26 / 40 (Leve/Médio/Alto). Medido: 1 golpe no balcão = 14 pedacinhos (Leve) / 40 (Alto), antes
  2 lascas; mesa inteira = 28 / 70, antes 3 blocos. **Achado e corrigido:** o piso da praça é desenhado a 0,16 m e o deque do quiosque a
  0,30 m, mas o chão físico é 0 — os pedacinhos assentavam escondidos embaixo do piso (`Praca.chaoY` + `W.chaoVisual`). Pedaço com corpo
  que rola/escorrega 10 s vira leve e assenta. `damageChunk` com direção `{x,y,z}` simples quebrava o `desfaz` (achado no pr1; corrigido).
- ✅ DIAG: "centro da tela" mirando praça/marco/poste/mesa dava erro de console (anterior à parte 3; de1281c).
- **Medidas antes → depois:**
  - a4 (chamadas; triângulos): Leve centro 115 → 117 (374 → 381 mil), bairro 85 → 82, borda 62 → 58; Médio centro 199 → 201
    (866 → 874 mil); Alto centro 277 → 279 (1,200 → 1,210 mi), bairro 267 → 271, borda 168 → 168.
  - FLU2 Redmi Leve: lógica média 1,56 → 1,52 ms (p95 2,4 → 2,2); intervalo p99 99,9 → 83,4 ms; memória no fim 131,7 → 123,6 MB.
    Chamadas variam 14,6–18,3 nas DUAS versões (ANTES 14,56 e 17,06; DEPOIS 14,57, 17,37 e 18,25): são as 4 malhas de zumbi quando
    um zumbi entra na tela (sorteio). Sem zumbi: 14,56 × 14,57. Diagnóstico em `test/cidade/diag_chamadas_correndo.js` e linhas
    `chamadasPorTrecho`/`destrocos` no fim do flu2.
  - Memória (mem Leve): heap após coleta [118,4; 119,0; 128,4] → [122,6; 122,9; 123,0] MB; geometrias 64 → 79; texturas 19 → 20;
    geometria da cena 12,3 → 15,3 MB.
  - Estresse (parede inteira + 10 janelas): Leve 25 golpes, pior golpe 10,5 ms, CPU média 10,8 ms, tudo assentou (ANTES 29 golpes, 5 ms,
    10,8 ms). Alto 33 golpes, pior 13,8 ms, CPU média 8,7 / p95 15,6 ms, tudo assentou (ANTES: 6 peças ainda se mexendo 12 s depois).
    O entulho do Alto enche o anel (1.300; o mais velho sai).
- **Testes DEPOIS (um por vez, carga < 5):** logs em `test/cidade/out/p3/`.
  - ✅ quiosque_p3 Leve Redmi 7/7 e Alto 6/6 (mesa no Leve com forma; balcão e mesa viram pedacinhos; assentam; 0 embaixo do piso);
    quebra_p3 Leve e Alto; estresse Leve e Alto (tudo assentou); persiana Leve (toque Redmi) e Alto; frutas Leve e Alto; fumaça Leve
    18/0; quebra_tudo Leve 49/0 e **Alto 49/0** (o `móvel "nao"` da parte 2 não falhou); quebra_p1 48/0; **quebra_p2 Leve 34/0 e Alto
    34/0**; correr_atacar celular 15/0; pr1 ok (depois da correção da direção); qt1 17/0; f1 Redmi e **iPhone 14 deitado 35/35**; f2 PC;
    f3 iPhone 3/3; a6 Redmi 20/20 sem erro de console (depois da correção do DIAG); b2, g1, i1, d1, d2, e1, e2, c2 sem falha; a4 Leve/
    Médio/Alto; flu2 Redmi; mem; chão md5 OK (`map.json`/`ground.jpg` sem mudança); capturas Leve e Alto.
  - ⚠️ mb1 17/1 = as 4 casas já conhecidas (igual à parte 2).
  - Ajustes de teste: f1/f3 do iPhone rodavam o aparelho em pé (o projeto usa "iPhone 14 landscape"); capturas refazem foto escura
    (SwiftShader) e esperam a casa ser redesenhada depois de abrir/fechar (no Alto 1,5 s fotografava o estado velho da persiana).
- **Não testado:** GPU real/celular de verdade (tudo em SwiftShader), fotos no Médio, quebra do quiosque à noite/chuva, som dos
  pedacinhos, quiosque/mesa no Alto só em 640 × 360 (asserções ok, foto pequena), persiana com zumbi batendo.
- **Pendências:** nenhuma do pedido. Observado e não mexido: azulejos com retângulos pretos na cozinha (iguais no ANTES).

## 10y. Publicação OFICIAL da `cidade-p2` (2026-12-05) — resumo (texto completo na branch `cidade-p2`, §10x de lá, commits 530448e/cd45041)
- Conteúdo = tag `cidade-p2` (07ec498), `git archive`. Antes: v15 (`cidade-p1`, 349 arquivos). Publicado: **v16** (id `1796510198-0a8b`, jogo + docs)
  e **v17** (id `1796510254-a220`, testes) = **399 arquivos** (50 novos, nenhum removido); **v18** (id `1796510706-1d54`) só troca o PROJECT_STATE.
- Fumaça Leve contra os arquivos publicados (porta 8863): 18 OK / 0 FALHA, 0 erros de console, 0 pedidos 404. Logs na branch `cidade-p2`
  (`test/cidade/out/pub_oficial_p2/`). Restauração: tag `restauracao-pre-pub-oficial-cidade-p2` + `.tgz`.

## 10z. Publicação OFICIAL da `cidade-p3` (2026-12-06) — https://claude.ai/artifact/XoukNyQCvhQNHLvP2ZVGGY
- **Decisão:** publicar direto na oficial (§2), autorizado pelo responsável. Conteúdo = tag **`cidade-p3`** (commit f594925; §10x; a branch e a
  tag têm o mesmo nome: usado `refs/tags/cidade-p3`). Montado com `git archive refs/tags/cidade-p3` (só o que está no commit), mesmas regras da
  `cidade-p2`: jogo de `game/` (sem `.glb`; os `.glb.txt`/`_cor.jpg` já estão no commit), `projeto/CLAUDE.md`, `projeto/docs` 29 `.md`/`.json`
  (sem imagens), `projeto/test/` (sem `out/`, imagens, logs e `.gitignore`; `.sh`/`.py` como text/plain) e `projeto/tools` 3 (`pub/` + `etapa7/ler_codigo_medir.mjs`).
- **Antes (oficial):** versão **18** (id `1796510706-1d54`) = `cidade-p2`, 399 arquivos.
- **Publicado:** versões **19** (id `1796571556-4888`, "cidade-p3 (1/2 jogo + docs)": página + 201 arquivos) e **20** (id `1796575756-b195`,
  "cidade-p3 (2/2 testes)": 214 arquivos de `projeto/test/`). **416 arquivos** no total (era 399): **17 novos** — `data/fratura.json`,
  `js/destrocos.js`, `models/itens/{maca,maca_leve,banana,banana_leve}.glb.txt`, `tex/itens/{maca,banana}.webp` e os testes `capturas_p3.js`,
  `diag_chamadas.js`, `diag_chamadas_correndo.js`, `estresse_p3.js`, `frutas_p3.js`, `persiana_p3.js`, `quebra_p3.js`, `quiosque_p3.js`, `rodar_p3.sh`.
  Fora de propósito: `docs/cidade/img_p3/`, `P3_ANTES_DEPOIS*.jpg`, `P3_MODELOS_LEVE.jpg` e toda imagem de documentação.
- **Removido (null): nenhum** — todos os 399 arquivos da v18 ainda existem na `cidade-p3` (substituídos/mantidos). `tex/br/folha_janelas.webp` e
  `janelas_vidro.webp` continuam no commit e foram mantidos, embora as janelas agora sejam desenhadas no código.
- **Conferido antes:** `ground.jpg` md5 `fe60f725…` (igual ao local); 0 hash em comum com as 506 imagens de `/home/user/palhoca-z-refs/`, nenhuma imagem
  de Street View (a palavra só aparece em textos que dizem que não há); sem segredos (varredura de chaves/tokens); nada do guia secreto do EDM (só o
  caminho de ferramenta já citado em `RECURSOS.md`); texturas novas olhadas: `tex/itens/maca.webp` e `banana.webp` (256², só cor da fruta, folha e
  fundo; sem letra nem adesivo); janelas e portas novas são desenhadas no código (`desenhaJanela`, sem texto; maçaneta 3D); textos novos no código
  só "ABRIR"/"FECHAR". Os `.glb.txt` novos/alterados não trazem imagem embutida.
- **Conferido depois:** lista lida de volta = **416 arquivos**; sha256 iguais aos locais em ground.jpg, map.json, fratura.json, main.js, world.js,
  destrocos.js, houses.js, praca.js, loot.js, items.js, pickups.js, `maca`/`maca_leve`/`banana`/`banana_leve`/`mesa_leve`/`escorregador_leve`/`lata_leve`
  `.glb.txt`, `maca.webp`, `banana.webp`, PROJECT_STATE, RECURSOS.md, CLAUDE.md, quiosque_p3.js, rodar_p3.sh, flu2_quadros.js. Os 169 arquivos do jogo
  baixados de volta: 168 iguais byte a byte; `index.html` = o local + só o esqueleto que o serviço põe em volta.
- **Fumaça Leve contra os arquivos publicados** (os 169 baixados, servidor próprio na porta 8867, carga 0,01 antes): **18 OK / 0 FALHA** em 65 s
  (mapa v2 2060 prédios, nenhum "Esri", entra andando na casa #246, Ajuste e Diretor sem erro), 0 erros de console, 117 pedidos, **0 pedidos 404**,
  0 pedidos de `.glb`; pedidos e servidos `js/destrocos.js`, `data/fratura.json`, os modelos Leve refeitos (mesa, escorregador, lata), maçã, banana e
  `tex/itens/{maca,banana}.webp`. Logs: `test/cidade/out/pub_oficial_p3/` (`fumaca_q0.log`, `pedidos.log`).
- **Não testado:** a oficial aberta no claude.ai com GPU real, celular físico, Safari/iOS, Médio/Alto contra os arquivos publicados.
  `projeto/test/etapa7/medir.html` sai sem `<!doctype>` (arquivo de teste, igual antes).
- **Como voltar:** o serviço guarda as versões. Baixar os arquivos da versão desejada com a ação `read` (`path`/`paths` + `ver`) ou copiar com
  `files` `{artifact, path, ver}`, publicar de novo no mesmo url (levas de até 255) e remover (null) o que não existia naquela versão:
  - **v18 (`cidade-p2`)**: id `1796510706-1d54`, 399 arquivos — remover os 17 novos listados acima.
  - **v15 (`cidade-p1`)**: id `1796482391-98c4`, 349 arquivos — remover os 17 acima + os 50 novos da `cidade-p2` (§10y; lista na branch `cidade-p2`).
  - **v12**: id `1795022554-05f7`, 69 arquivos — remover tudo o que não está nela.
  Código também no git local (tags `cidade-p2`, `cidade-p1`, `versao-12`) enquanto o ambiente existir.
- **Versão 21** (id `1796596855-0564`, "cidade-p3 (PROJECT_STATE §10z)"): só troca `projeto/docs/PROJECT_STATE.md` por este texto (sem esta
  linha; sha256 conferido); o jogo é o mesmo da v20, 416 arquivos. Versão atual da oficial = **v21**.
- Restauração antes de publicar: tag `restauracao-pre-pub-oficial-cidade-p3` + `/home/user/palhoca-z-backups/restauracao-pre-pub-oficial-cidade-p3.tgz`.

## 10aa. Personagem · V1 — visão em 1ª pessoa (branch `personagem-v1`, worktree `/home/user/palhoca-z-personagem1`, porta 8871, 2026-12-06/07) — **não publicada**
Pedido do responsável: "a tela do celular é o olho do personagem" (plano `/home/user/palhoca-z-planos/PERSONAGEM_1A_PESSOA.md`, etapa V1 só).
Base: tag `cidade-p3` (f594925; usado `refs/tags/cidade-p3`). Este PROJECT_STATE veio da ponta da branch `cidade-p3` (traz o §10z da publicação).
Restauração: tag `restauracao-pre-personagem-v1` (= f594925) + `/home/user/palhoca-z-backups/restauracao-pre-personagem-v1.tgz`. Final: tag **`personagem-v1`** + `personagem-v1.tgz`.
Créditos: **0** (nada gerado no Meshy/Higgsfield). Sem marcas, sem nada de `palhoca-z-refs`. Sistemas protegidos sem mudança (mapa, chão, dia/noite, zumbis, destruição, física, LOD).
Foto antes/depois: **`docs/personagem/V1_ANTES_DEPOIS.jpg`** (rua) e `V1_ANTES_DEPOIS_2.jpg` (praça): colunas ANTES (cidade-p3) | DEPOIS padrão | DEPOIS com nariz e
desfoque desligados; linhas Leve parado/correndo e Alto parado/correndo (Redmi 873×393, 10h30). Fotos soltas em `docs/personagem/img/`. Montagem: `tools/personagem/montar_v1.py`.
Logs: `test/personagem/out/v1/` (`resumo.log`; ANTES em `out/v1/antes/`); roteiro `test/personagem/rodar_v1.sh <nomes>` (um por vez, carga < 5).

**O que mudou** (código novo em `game/js/visao.js`; `main.js` cria/desenha; `index.html` 2 opções no menu)
- ✅ **Campo de visão:** alvo 100° na horizontal; o vertical sai da proporção da tela, preso entre 58° e 75°. Celular deitado (2,22:1): 101,8° × 58°
  (antes era vertical fixo 72° = **116° na horizontal**, mais largo que o pedido e esticado nas bordas); iPhone deitado 101,4° × 58°; PC 16:9 100° × 67,7°
  (antes 104° × 72°); em pé: vertical 75° (≈ 38° horizontal). A câmera da arma continua 65° (arma igual na tela); mira/sensibilidade não dependem do FOV.
- ✅ **Visão periférica embaçada:** máscara pelo ângulo real de cada pixel, rampa de 40° a 54° do centro (só as laterais e cantos; o meio e o alto/baixo
  do centro ficam iguais). **Médio/Alto:** desfoque de verdade — copia só as 2 faixas laterais da tela (≈ 25% de cada lado), gera mipmaps e desenha a
  faixa borrada (5 amostras num nível baixo) + 10% de escurecimento; sem passe de tela inteira. **Leve:** só névoa escura suave (2 quads com mistura,
  sem textura, sem cópia, sem passe extra).
- ✅ **Ponta do nariz:** forma suave, cor de pele na sombra, ~55% de opacidade no meio, borda muito borrada, embaixo no centro (30% da altura; a barra
  rápida da HUD cobre a parte de baixo). Escurece à noite (mesma luz da arma). Ligado por padrão.
- ✅ **Pontas dos ombros:** roupa escura (quase preta), só a ponta nos cantos de baixo, borrada; sobem/descem com o passo e alternam (andando 2% da
  altura, correndo 7%, e entram um pouco ao correr); Balanço "desligado" = parados. Sempre ligados (sem opção, não foi pedida).
- ✅ **Menu (início/pausa):** "Nariz" e "Desfoque lateral" (ligado/desligado), valem na hora, salvos em `pz_nariz` / `pz_desfoque`.
- Ordem do desenho: mundo → arma → leitura de tela do Ajuste/Diretor (medida igual a antes) → faixas → ombros → nariz. Arma na borda também embaça.

**Testes (DEPOIS, um por vez, carga < 5 no início; SwiftShader):**
- ✅ teste novo `test/personagem/v1_visao.js`: **Leve Redmi 19/19, Médio iPhone 14 deitado 19/19, Alto PC 18/18** — padrão ligado, modo por
  qualidade, FOV, centro sem mudança (dif 0), nariz aparece/some, ombros escurecem os cantos, Leve escurece as laterais, Médio/Alto tira detalhe das
  laterais (fica 32–40% do detalhe), desligar cada opção tira só o que deve, menu salva e volta depois de recarregar a página, ombros seguem o passo,
  em pé/deitado. (1ª rodada do iPhone: 1 falha do próprio teste — leu a proporção antes do evento resize, que no SwiftShader sai ~2 s depois; o teste
  agora espera; repetido: 19/19.)
- ✅ fumaça Leve 18/0; **f1 Redmi 35/35 e iPhone 14 deitado 35/35**; f2 PC 14/0; f3 iPhone 3/3; a6 Redmi 20/0; c2 Redmi 4/0; d1 0 falhas; d2 Redmi
  0 falhas; e1 0 falhas; e2 Redmi 0 falhas; mem ok. Nenhum erro de console em nenhum.
- FLU2 Redmi Leve (120 s correndo): lógica média/p95/p99 **1,63 / 2,4 / 3,9 ms** (ANTES na mesma sessão 1,88 / 3,1 / 6,2; na cidade-p3 1,52 / 2,2);
  CPU do desenho 2,41 ms (ANTES 2,38); **chamadas 19,5 (ANTES 14,0): +5** (2 faixas + 2 ombros + nariz); memória no fim 135,9 MB (ANTES 142,5).
- mem Leve: heap após coleta [122,3; 122,5; 131,2] MB (cidade-p3 [122,6; 122,9; 123,0]); geometrias 80 (79); texturas 20 (20).

**Custo medido (limite: sem GPU — o SwiftShader desenha na CPU; vale só como proporção, não como ms do celular):**
- Leve, Redmi 873×393: mundo 679 ms por quadro; efeitos **3,95 ms = 0,6%** (nariz 0,44; ombros 0,58; névoa 2,68). CPU (JS) do `visao.desenhar` 0,1–0,25 ms.
  Área desenhada com mistura: ~52% da tela (faixas) + cantos + nariz, shader de poucas contas, sem textura. Estimativa (não medida) no Adreno 610 a 1×:
  bem abaixo de 1 ms; o maior custo real provável são as **+5 chamadas**.
- Médio, iPhone 1125×510: mundo 2.075–2.176 ms; efeitos 69–80 ms = **3,3–3,7%** — quase tudo é a cópia das faixas + mipmap (no SwiftShader isso é
  caro; numa GPU de verdade é uma cópia de ~50% da tela + mipmap). Alto PC 640×360: 1,2%.
- **Não medido:** tempo de GPU real no Redmi/iPhone (precisa do aparelho; a página de medição da Etapa 7 pode ganhar um bloco com/sem visão).

**Limites / não testado:** celular físico e GPU real; conforto do FOV menor (116° → 102° no celular: zumbis parecem um pouco maiores); se o nariz está
visível o bastante (ficou sutil e a barra rápida cobre a base); noite/lanterna nas fotos; Médio só pelo teste (sem foto); resize no Safari de verdade;
desfoque com antialias do PC real (no teste o PC usa antialias e passou).
**Próximo passo (não feito, precisa de autorização):** V2 braços e mãos (manga da roupa escura, relógio) — ver plano.

## 10ab. Personagem · V1b — nariz e ombros refeitos em 3D (branch `personagem-v1`, worktree `/home/user/palhoca-z-personagem1`, porta 8871, 2026-12-07) — **não publicada**
Motivo: o responsável recusou o V1 — "não vejo direito o nariz, não parece nariz, parece um fantasma. E os ombros, não existe ombro… Dá uma repaginada."
Restauração: tag `restauracao-pre-personagem-v1b` (= `personagem-v1`, 74f3dbb; o `personagem-v1.tgz` serve de cópia). Final: tag **`personagem-v1b`** + `/home/user/palhoca-z-backups/personagem-v1b.tgz`.
Créditos: **0** (nada gerado; modelos feitos no código, sem usar `palhoca-z-personagem-assets`). Sem marcas, nada de `palhoca-z-refs`. Sistemas protegidos sem mudança.
Imagens: **`docs/personagem/V1B_ANTES_DEPOIS.jpg`** (rua) e `V1B_ANTES_DEPOIS_2.jpg` (praça): colunas ANTES (cidade-p3) | V1 recusado | V1b; linhas Leve/Alto ×
parado/correndo (Redmi 873×393, 10h30). **`docs/personagem/V1B_PERTO.jpg`**: parte de baixo da tela ampliada — Leve (Redmi) | Médio (iPhone 14) | Alto (Redmi) ×
dia parado, dia correndo, noite com lanterna, em pé. Fotos soltas em `docs/personagem/img/` (`v1b_*`, `perto_*`). Montagem: `tools/personagem/montar_v1b.py`.
Logs: `test/personagem/out/v1b/` (`resumo.log`; os do V1 continuam em `out/v1/`). Roteiro: `SAIDA=<pasta> bash test/personagem/rodar_v1.sh <nomes>`.

**O que mudou** (novo `game/js/corpo.js`; `visao.js` perdeu o nariz/ombros 2D e chama o corpo; `main.js` desenha os ombros logo depois do mundo)
- ✅ **Nariz 3D:** malha pequena de pele (936 triângulos) presa à câmera, embaixo no centro, iluminada pela cena (sol/lua na direção do mundo, céu/chão,
  e uma luz quente fraca quando a lanterna está acesa — sem ela o nariz sumia à noite). Escurece à noite. **Visão dos 2 olhos:** desenhado 2 vezes; cada
  cópia mostra só o lado do nariz voltado para o centro (o lado de fora some), mais afastadas embaixo e juntas na ponta → "V de cabeça para baixo",
  mais sólido embaixo, a ponta some aos poucos. **Sem linha divisória.** Contorno na sombra e dorso mais claro (dá forma). Fica acima da barra rápida
  (deitado e em pé). Pele padrão `#b47a58`; `visao.corpo.setPele(hex)` troca (para o criador de personagem).
- ✅ **Ombros 3D:** deltoide + braço + gola/trapézio de camiseta preta (3 elipsoides por lado, 1 malha para os 2 lados, textura de malha feita no código),
  nos dois cantos de baixo (menores em pé), iluminados pela cena com brilho de tecido na borda. Seguem respiração (0,6% da altura),
  passo (andando alternam 3,2%, correndo 9,2% e entram um pouco) e atrasam ao virar (até 7%); Balanço desligado = parados. Não somem ao mirar (o jogo não
  tem mirar). Ficam atrás da arma (desenhados antes dela); a leitura de tela do Ajuste/Diretor agora vê os ombros.
- **Leve:** desenhados direto na tela com borda macia pelo ângulo da superfície (sem passe extra). **Médio/Alto:** desenhados numa textura de 1/3 da tela e
  compostos com desfoque de verdade (nariz raio 1,0, ombros 0,6) e luz da roupa ×1,7 (o 1/3 + desfoque apagava a malha; na 1ª tentativa, com raio 1,8/1,1,
  o nariz voltava a ficar "névoa" e os ombros manchas pretas — corrigido antes do commit, ver fotos).
- Triângulos / chamadas: **Leve** nariz 936 × 2 + ombros 2.160 = **3 chamadas** (+2 das faixas = 5, igual ao V1). **Médio/Alto** nariz 936 × 2 + ombros
  5.376 + 2 composições = **5 chamadas** (+2 faixas, + cópia das faixas). Texturas: malha 64 px (Leve) / 128 px; 2 alvos de 1/3 da tela só no Médio/Alto.

**Testes (um por vez, carga < 5; SwiftShader):**
- ✅ `test/personagem/v1_visao.js` (atualizado: nariz/ombros 3D, 2 cópias, `setPele`, nariz acima da barra rápida e mais sólido embaixo, centro da mira
  sem mudança, cantos escurecem, ombros com passo/corrida/respiração/atraso ao virar, sem vazamento de memória no custo): **Leve Redmi 23/23, Médio iPhone 14
  deitado 23/23, Alto 22/22** (última rodada, depois do ajuste do desfoque).
- ✅ fumaça Leve 18/0; f1 Redmi 41/0 e iPhone 41/0; f2 PC 14/0; f3 iPhone 3/0; a6 Redmi 20/0; c2 Redmi 4/0; d1 33/0; d2 Redmi 17/0; e1 37/0; e2 Redmi
  10/0 (itens "ok"/"falhas" do log); mem ok. Nenhum
  erro de console. (Rodados com o código V1b antes do ajuste de desfoque/luz do Médio/Alto; o ajuste só muda o caminho Médio/Alto do corpo, e esses testes
  rodam no Leve — os v1_visao Médio/Alto foram repetidos depois.)
- FLU2 Redmi Leve (120 s): lógica média/p95/p99 **2,25 / 4,5 / 6,0 ms** (V1 na mesma máquina 2,24 / 4,3 / 5,3); chamadas **19,5** (V1 19,5); memória ok.
- mem Leve: heap após coleta [122,8; 123,5; 132,4] MB (V1 [122,3; 122,5; 131,2]).
- Rodadas que falharam e por quê: (1) iPhone: "centro sem mudança" 0,61 > 0,6 — a ponta desfocada do nariz chega a 60–65% da altura; o teste agora
  mede o centro da mira (30–60%) e mostra a ponta à parte. (2) Alto: navegador morto por falta de memória (5,2 GB) no meio do custo, 2 vezes. Diagnóstico
  (`test/personagem/mem_corpo.js`, `mem_corpo3.js`, logs `out/v1b/mem_corpo*`): o nariz/ombros/faixas **não vazam** (800 desenhos: memória parada); quem
  cresce é o jogo **depois de pausar e voltar** (menu), ~50 MB/s no Alto do SwiftShader — **igual na cidade-p3 sem nada do personagem**
  (`mem_corpo3_base_cidade-p3.log`: 678 → 1.490 MB em 20 s) e igual com a visão desligada. Não é da V1b; o teste agora mede o custo antes do passo do menu.
  ⚠️ **Achado para investigar depois (fora desta etapa):** memória crescendo depois de pausar/voltar no Alto (pode ser só do SwiftShader; ver no aparelho).

**Custo medido (SwiftShader, só proporção):** Leve Redmi: efeitos **7,5 ms = 1,6% do mundo** (nariz 1,8; ombros 4,8; névoa 1,6) — V1 era 0,6%; o maior
custo é a malha dos ombros cobrindo os cantos. Médio iPhone: 79,7 ms = **6,9%** (nariz 14,9; ombros 25,7; faixas 37,7). Alto 640×360: 42,4 ms = **2,5%**.
CPU (JS) do desenho 0,3–0,7 ms. **Não medido:** GPU real no Redmi/iPhone.

**Limites / não testado:** celular físico e GPU real; se o nariz "lê" como nariz para o responsável (no teste lê como um V de pele com contorno, mais
nítido no Leve que no Médio); em pé o nariz fica pequeno e a HUD cobre parte; o ombro direito fica quase todo atrás dos botões da direita; cor da pele só
padrão (sem tela de escolha). Médio/Alto à noite: a roupa preta quase some (é preta e está no escuro). Nada publicado.
**Próximo passo (não feito, precisa de autorização):** V2 braços e mãos.

## 10ac. Correções da parte 3 — Guarda, mesa/cadeira, persiana com USAR, portas 3D (branch `correcoes-p3`, worktree `/home/user/palhoca-z-correcoes-p3`, porta 8873, 2026-12-07) — **não publicada** (era a §10y na branch `correcoes-p3`; renumerada na `integracao-1` porque a §10y é a publicação da `cidade-p2`)
Base: tag `cidade-p3` (f594925). Restauração: tag `restauracao-pre-correcoes-p3` + `/home/user/palhoca-z-backups/restauracao-pre-correcoes-p3.tgz`.
Final: tag **`correcoes-p3`** + `correcoes-p3.tgz`. Foto antes/depois: **`docs/correcoes_p3/ANTES_DEPOIS.jpg`** (montada por
`test/correcoes_p3/montar_antes_depois.py`). Testes novos em `test/correcoes_p3/` (logs em `out/`); regressões por `test/cidade/rodar_p3.sh`
(logs `test/cidade/out/p3/`). Sem créditos pagos. Sem interiores de loja (pedido C). Não mexe em HUD/configurações.
- ✅ **Guarda Municipal quebrada (71409ae).** Causas (fotos de `repro.js` na base): a placa "GUARDA MUNICIPAL" e a lâmpada não pertenciam a
  nenhum pedaço e ficavam no ar; o colisor continuava a caixa inteira 3,4 × 2,7 × 5,4 m depois dos pedaços saírem (parede invisível); o modelo
  é casca oca de uma face (cortado ficava "de papel"); no Leve cada pedaço virava só 14 retalhos minúsculos. Correção: 1 colisor por pedaço
  (`cols[i].parte`, sai com o pedaço em `_soltaParte`), placa sai com o 1º pedaço e lâmpada com o pedaço dela, lado de dentro escurecido
  (`modeloPartes(..., interno)`, +400 tri no Leve / +1.500 no Alto só neste modelo) e 2 chapas grandes dobradas por pedaço. Teste `guarda.js`
  (1º pedaço pelo tiro real): Leve Redmi 11/0, Alto 11/0.
- ✅ **Quebrar uma cadeira juntava mesa e cadeiras (7c0578b).** Causa: o modelo do Meshy "mesa com cadeiras" era 1 objeto quebrável (mesa +
  4 cadeiras + comida, 1 colisor só na mesa): acertar a cadeira quebrava o conjunto e os destroços saíam do centro da mesa. Correção:
  `componentesModelo`/`modeloTris` (cidade_p1.js) separam as 5 peças soltas → 8 "mesa do quiosque" + 32 "cadeira do quiosque" (vida 25),
  cada uma com vértices e colisor (no procedural também). Teste `mesa_cadeira.js` (golpe real de marreta): Leve 7/0, Alto 7/0 — a cadeira
  sai em 1 golpe, mesa e outras 3 ficam; destroços nascem a 0,20 m da cadeira (0,60 m do centro da mesa). Bancos/lixeiras/floreiras da
  praça já eram objetos próprios (quebra_tudo confere).
- ✅ **Persiana não abria com USAR (3111093).** Causa: a caixa do USAR era a caixa da peça como está; metade das persianas nasce recolhida
  (caixa de 6,8 cm só no alto da janela: 44% do vão coberto, medido em `repro_pano_cobertura.js`; cortina 100%). Mirando a janela não
  achava nada. O `persiana_p3` não pegava porque mirava o centro da caixa atual com o olho a 2,2 m. Correção: o USAR usa a caixa da peça
  FECHADA (cobre a janela; golpe/tiro seguem com a caixa justa). Teste `persiana_usar.js` (jogador no piso, mira o meio da janela, toque no
  botão USAR no celular / tecla E no PC; persiana recolhida, fechada e cortina): **falha no código antigo** (alvo null), passa Redmi 13/0,
  PC Leve 13/0 e Alto 13/0.
- ✅ **Portas 3D procedurais (3694681, 6aa181f).** Folha com montantes e travessas em relevo (almofadas rebaixadas 1 cm), recuada na
  parede (19 cm da face de fora, rente ao lado de dentro; parede interna no meio) com o colisor junto; batente mais fino, alizar saliente
  (por fora sempre, por dentro no Médio/Alto), soleira de pedra; maçaneta (espelho no Médio/Alto) e 3 dobradiças no Médio/Alto. Textura das
  4 variantes DESENHADA (`desenhaPorta`, houses.js): madeira com veio e almofadas, alumínio escovado com vidro fumê e lambri, ferro pintado
  com ferrugem, açoriana de tábuas com arco; sujeira embaixo, mancha perto da maçaneta, riscos. Cor por porta (aTint): madeira clara/escura/
  avermelhada ou pintada; ferro e açoriana em cores. Saiu `folha_acoriana_decalques` da carga (não é mais usada). Folha: Leve **104 tri**
  (antes 60), Médio/Alto 224 (antes 84); vão +34 tri no Leve / +60 no Médio/Alto. Continua 1 InstancedMesh por quarteirão (177/177).
  Quebra pelo material igual (madeira → tábuas, alumínio → chapa + cacos, ferro → chapa). **Não foi criada mecânica de abrir**: abrir/fechar
  com USAR (`toggleDoor`) já existia e continua. Teste `portas3d.js`: Leve Redmi 7/0, Alto 7/0; no código antigo 5/2 (folha 60 tri, sem recuo).
- **Item 3 (outros defeitos da quebra):** nenhum outro confirmado. Ajuste de teste: `quebra_p2` atirava no centro da Guarda até quebrar; com
  o colisor por pedaço o tiro passa pelo vão vazio (antes acertava a parede invisível) → agora mira um pedaço em pé (só objetos com `decos`).
- **Regressões (um por vez, carga < 5):** chão md5 OK; quiosque_p3 Leve 6/0; quebra_p3 Leve 17/0; persiana_p3 Leve 15/0; fumaça Leve 18/0;
  quebra_tudo Leve 50/0; quebra_p1 48/0; quebra_p2 Leve 34/0 (depois do ajuste do tiro; antes do ajuste 33/1); estresse Leve 4/0 (tudo assentou); pr1 sem falha (119 chamadas); qt1 17/0; f1 Redmi e iPhone 14
  deitado sem falha; a4 Leve 115/85/61 e Alto 279/271/168 chamadas; flu2 Redmi CPU média 2,22 ms, p95 4,2; chamadas p95 20; mem heap
  [129,6; 122,5; 122,7] MB, geometrias 79, texturas 20 (iguais à parte 3). ⚠️ mb1 17/1 = as 4 casas já conhecidas (sem mudança).
- **Não testado:** GPU real/celular de verdade (tudo SwiftShader); fotos no Médio; portas à noite; quebra_p2/quebra_tudo/quiosque no Alto
  nesta rodada; som das chapas da Guarda. Observação: outro agente na mesma máquina roda `pkill -f chrome-headless-shell` entre os testes dele
  — vários testes caíram ("Target page closed") e foram repetidos; só contam os que terminaram.

## 10ad. Integração 1 — personagem V1b + correções da parte 3 (branch `integracao-1`, worktree `/home/user/palhoca-z-integracao1`, porta 8881, 2026-12-07)
Junta a `personagem-v1` (tag `personagem-v1b`, 68361cc; §10aa/§10ab) e a `correcoes-p3` (tag `correcoes-p3`, d4621e8; §10ac). As duas saem da tag
`cidade-p3` (f594925). Também entrou a ponta da branch `cidade-p3` (c9d0d9b/4c9c5b7: registro da publicação oficial v19–v21 + logs `test/cidade/out/pub_oficial_p3/`).
Restauração: tag `restauracao-pre-integracao-1` (= `personagem-v1b`) + `/home/user/palhoca-z-backups/restauracao-pre-integracao-1.tgz`. Final: tag **`integracao-1`** + `integracao-1.tgz`.
Créditos: 0. Nenhuma mudança de código feita na integração (só juntar).
- **Conflitos:** só no `docs/PROJECT_STATE.md`. (1) Ponta da `cidade-p3`: o mesmo texto já estava na personagem → mantido o lado da personagem.
  (2) `correcoes-p3`: a §10y dela virou **§10ac** (aqui a §10y é a publicação da `cidade-p2`); tabela de restauração com as linhas das duas.
  Código sem conflito: personagem mexe em `main.js`, `index.html`, `visao.js`, `corpo.js`; correções em `world.js`, `houses.js`, `praca.js`,
  `cidade_p1.js`, `interiores/mobilia_jogo.js`, `test/cidade/quebra_p2.js` (nenhum arquivo do jogo tocado pelas duas).
- **Testes no código juntado** (SwiftShader, um por vez, carga < 5 no início; roteiro `test/integracao1/rodar.sh`, logs `test/integracao1/out/`,
  resumo em `resumo.log`; o contêiner reiniciou no meio — o f1_redmi que estava rodando não conta e foi repetido inteiro):
  fumaça Leve 18/0; v1_visao Leve Redmi 23/0, Médio iPhone 14 deitado 23/0, Alto PC 22/0 (= personagem-v1b);
  persiana_usar Redmi 13/0, PC Leve 13/0, Alto 13/0; portas3d Leve Redmi 7/0, Alto 7/0; guarda Leve Redmi 11/0, Alto 11/0; mesa_cadeira Leve Redmi 7/0,
  Alto 7/0; quebra_tudo Leve Redmi 50/0; quebra_p3 Leve 17/0; persiana_p3 Leve 15/0; f1 Redmi 35/0 e iPhone 14 deitado 35/0; f2 PC 14/0; f3 iPhone 3/0;
  a6 Redmi 20/0; c2 Redmi 4/0; d1 27/0; d2 Redmi 16/0; e1 29/0; e2 Redmi 9/0; PR1 Leve sem falha (praça 121 chamadas, 9 malhas); QT1 17/0;
  **MB1 17/1 = os mesmos 4 prédios conhecidos (#295, #821, #1065, #2056), não piorou**; FLU2 Redmi Leve 120 s: lógica média/p95/p99 1,9 / 3,1 / 4,2 ms,
  desenho CPU 2,95 ms, chamadas média 22,2 (p95 25 = 20 das correções + 5 da visão), memória fim 143,7 MB; mem heap [122,6; 129,5; 122,9] MB,
  geometrias 82, texturas 21 (= personagem-v1b). Todos código 0, **0 erros de console**.
- **Não testado:** GPU real/celular físico; Médio/Alto nos testes de quebra (quebra_tudo/quebra_p3/persiana_p3 só Leve); a4, b2, g1, i1, estresse,
  quiosque_p3, frutas, quebra_p1/p2 (sistemas já testados nas branches; integração não muda código); fotos antes/depois (não feitas).

## 10ae. Publicação OFICIAL da `integracao-1` (2026-12-07) — https://claude.ai/artifact/XoukNyQCvhQNHLvP2ZVGGY
- **Decisão:** publicar direto na oficial (§2), autorizado pelo responsável. Conteúdo = tag **`integracao-1`** (commit dac94f6; §10ad; branch e tag
  com o mesmo nome: usado `refs/tags/integracao-1`). Montado com `git archive refs/tags/integracao-1`, mesmas regras da §10z: jogo de `game/`,
  `projeto/CLAUDE.md`, `projeto/docs` 29 `.md`/`.json` (sem imagens), `projeto/test/` (sem `out/`, imagens, logs e `.gitignore`; `.sh`/`.py` como
  text/plain, `.cjs` como text/javascript) e `projeto/tools` 3. Créditos: 0.
- **Antes (oficial):** versão **21** (id `1796596855-0564`) = `cidade-p3`, 416 arquivos.
- **Publicado:** versões **22** (id `1796640451-fa3d`, "integracao-1 (1/2 jogo + docs)": página + 203 arquivos) e **23** (id `1796642064-abf2`,
  "integracao-1 (2/2 testes)": 233 arquivos de `projeto/test/`). **437 arquivos** no total (era 416): **21 novos** — `js/corpo.js`, `js/visao.js`,
  11 testes de `projeto/test/correcoes_p3/`, 7 de `projeto/test/personagem/` e `projeto/test/integracao1/rodar.sh`.
  Alterados no jogo: `index.html`, `js/main.js`, `js/world.js`, `js/houses.js`, `js/praca.js`, `js/cidade_p1.js`, `js/interiores/mobilia_jogo.js`;
  fora do jogo: PROJECT_STATE e `test/cidade/quebra_p2.js`. **Removido (null): nenhum.**
- **Conferido antes:** `ground.jpg` md5 `fe60f725…` (igual); nenhuma imagem igual às de `/home/user/palhoca-z-refs/` e nenhuma de Street View; sem
  segredos (varredura de chaves/tokens); sem marcas reais nos arquivos novos/alterados; nada do guia secreto do EDM; nenhuma imagem de documentação.
  Nenhuma textura nova (o corpo/visão são desenhados no código).
- **Conferido depois:** lista lida de volta = **437 arquivos**. Baixados de volta os 171 do jogo + PROJECT_STATE, CLAUDE.md e 4 testes (177):
  **176 iguais byte a byte** ao `git archive`; `index.html` = o local + só o esqueleto que o serviço põe em volta. `ground.jpg` baixado md5 `fe60f725…`.
- **Fumaça Leve contra os arquivos publicados** (os baixados, servidor próprio na porta 8883, carga 0,08 antes): **18 OK / 0 FALHA** em 65 s
  (mapa v2 2060 prédios, nenhum "Esri", entra andando na casa #246, Ajuste e Diretor sem erro), **0 erros de console** (arquivo faltando apareceria
  como erro de console; pedidos não contados à parte desta vez). Log: `test/integracao1/out/pub_oficial/fumaca_q0.log`.
- **Não testado:** a oficial aberta no claude.ai com GPU real, celular físico, Safari/iOS, Médio/Alto contra os arquivos publicados. Sem miniatura
  (dá para pôr pelo menu Compartilhar). `projeto/test/etapa7/medir.html` sai sem `<!doctype>` (arquivo de teste, igual antes).
- **Como voltar:** igual à §10z (ação `read` com `ver`, ou `files` `{artifact, path, ver}`; publicar no mesmo url; remover com null o que não existia):
  - **v21 (`cidade-p3`)**: id `1796596855-0564`, 416 arquivos — repor os 9 alterados e remover os 21 novos listados acima.
  - Versões mais antigas: ver §10z. Código também no git local (tags `cidade-p3`, `integracao-1`) enquanto o ambiente existir.
- **Versão 24** (id `1796642345-c63c`, "integracao-1 (PROJECT_STATE §10ae)"): só troca `projeto/docs/PROJECT_STATE.md` por este texto (sem o id
  desta linha; sha256 `92990b9d…` conferido); o jogo é o mesmo da v23, 437 arquivos. Versão atual da oficial = **v24**.
- Restauração antes de publicar: tag `restauracao-pre-pub-oficial-integracao-1` (= `integracao-1`) + `/home/user/palhoca-z-backups/restauracao-pre-pub-oficial-integracao-1.tgz`.

## 10af. Personagem · V2/V3 — braços, mãos e animações em 1ª pessoa (branch `maos-v2`, worktree `/home/user/palhoca-z-maos`, porta 8891, 2026-12-07) — **publicada na oficial** (v25, §10ag)
Pedido: braços e mãos visíveis segurando armas e itens, com animações ligadas aos eventos; arrumar os ombros do V1b (manchas escuras atrás dos botões
da direita no celular). Base: tag `integracao-1` (bb82c30). Plano: `/home/user/palhoca-z-planos/PERSONAGEM_1A_PESSOA.md`.
Restauração: tag `restauracao-pre-maos-v2` + `/home/user/palhoca-z-backups/restauracao-pre-maos-v2.tgz`. Final: tag **`maos-v2`** + `maos-v2.tgz`.
Créditos: **0**. Nada de `palhoca-z-personagem-assets` entrou (os braços de lá são GLB com várias chamadas; tudo aqui foi feito no código, sem
licença de terceiros). Sem marcas, nada de `palhoca-z-refs`. `ground.jpg` md5 fe60f725250183dcd2d822d2b9a41d75 (conferido). Sistemas protegidos sem mudança.
Commits: 1dd56fc (V2 braços/mãos/ombros), e37d43f (V3 animações nos eventos), ef14156 (V2b: sem lixo por quadro; item à vista ao comer/pegar), 55ce679 (testes), ea6e681 (logs, imagens, vídeo), PROJECT_STATE.

**O que mudou** (novo `game/js/maos.js`; `player.js`, `main.js`, `corpo.js`, `visao.js`, `interact.js`, `invui.js` com poucas linhas)
- ✅ **Braços e mãos:** manga de camiseta preta, pele com a mesma cor do nariz (`corpo.setPele` → `maos.setPele`; padrão `#b47a58`), relógio no
  pulso esquerdo. Saem dos ombros (IK de 2 ossos: ombro → cotovelo → mão), mãos com 4 dedos de 2 partes + polegar, poses (aberta, relaxada, punho,
  gatilho, apoio, segura, empurra). **Uma malha só** (SkinnedMesh, 37 ossos, cor por vértice): braços + item na mão + bandagem + relógio = **1 chamada**.
- ✅ **Pegam as armas:** Taco (mão direita no cabo, esquerda pronta embaixo), Marreta (as duas no cabo), Pistola (direita no cabo com o dedo no gatilho,
  esquerda apoiando). As caixas de "mão" antigas saíram. O balanço de andar/correr e a respiração agora movem os braços (e a arma junto).
- ✅ **Itens na mão:** maçã, banana, lata, água (garrafa), bandagem, carregador (munição), dinamite; outros itens = caixa com a cor do item.
- ✅ **Ombros:** os do V1b (corpo.js) ficam desligados quando há braços; os novos são o começo da manga, **para dentro** dos cantos no celular deitado
  (direito entre a barra rápida e os botões — não fica mais atrás deles), iluminados pelo sol/lua da cena (luz própria da cena da arma, mesma direção).
  O menu "Nariz" continua funcionando (só o nariz); a opção de ombros desliga os ombros dos braços.
- ✅ **Animações (só apresentação, regras iguais):** trocar arma 0,55 s (abaixa/levanta) · golpe e tiro (já existiam; agora a mão segue a arma) ·
  recarregar 1,3 s (o jogo não tem recarga: toca quando entra munição com a pistola na mão) · pegar 0,95 s (abaixa a arma, pega, mostra na palma,
  guarda) · comer 1,7 s (palma para cima, leva à boca, 3 mordidas: a maçã diminui) · beber 1,7 s (garrafa inclinada) · curativo 2,3 s (guarda a arma,
  a direita dá voltas em volta da mão esquerda; a faixa fica no pulso 45 s) · USAR em porta/baú/persiana/cortina 0,55 s (empurra) · arremessar 0,7 s
  (dinamite). Fila de até 3. Ligadas a: barra rápida/inventário (`activateSlot`, `useSel`), USAR (`interact.use`), troca de arma (`setWeapon`), BOMBA.
- Leve: MeshLambert, **2.346 triângulos**, sem sombra própria. Médio/Alto: MeshStandard, **4.340 triângulos**, borda de tecido e pele mais macia.
- Folha dos quadros-chave: **`docs/maos/QUADROS_CHAVE.jpg`** (10 animações × 5 momentos, no jogo, Redmi Leve) + `QUADROS_CHAVE.txt` (valores exatos). Antes/depois: **`docs/maos/ANTES_DEPOIS.jpg`**
  (Redmi deitado, integracao-1 × maos-v2: taco, pistola, maçã). Vídeo: **`docs/maos/MAOS_V2.mp4`** (16 s: andar, trocar, tiro, golpe, pegar maçã,
  comer, curativo, andar). Capturas com o laço parado e passo fixo (`test/maos/capturas.js`), não em tempo real.

**Testes (SwiftShader, um por vez, carga < 5; logs em `test/maos/out/`, resumo em `resumo.log`; roteiro `bash test/maos/rodar.sh <nomes>`):**
- ✅ Novo `test/maos/maos_v2.js` (braços em cada arma e item, cada animação começa e termina, regras iguais, sem erro de console): **Leve Redmi 23/23,
  Médio iPhone 14 deitado 23/23, Alto 23/23**. (1ª rodada do Médio estourou o tempo da fila em 120 s — o SwiftShader roda < 1 quadro/s no Médio;
  limite de espera passou a contar quadros e 300/600 s; a rodada seguinte passou. Depois do V2b o Leve foi repetido: 23/23.)
- ✅ v1_visao (atualizado para os ombros dos braços): Leve Redmi 23/23, Médio iPhone 23/23, Alto 22/22.
- ✅ fumaça Leve 18/0; persiana_usar Redmi 13/0; quebra_tudo 50/0; f1 Redmi 35/0 e iPhone 35/0; f2 PC 14/0; f3 iPhone ok; a6 20/0; c2 4/0; d1 27/0;
  d2 16/0; e1 29/0; e2 9/0 (mesmos números de itens da integracao-1); mem ok. Nenhum erro de console.
- **FLU2 Redmi Leve 120 s, mesma hora e mesma máquina** (`out/antes_integracao1/` × `out/`): lógica média/p95/p99 **2,20 / 3,4 / 5,5 ms → 2,45 / 3,6 / 5,8 ms**
  (parte "jogador" 0,13 → 0,22 ms: os braços custam ~0,1 ms; o resto é variação da máquina); chamadas média **22,0 → 22,0**, p95 **25 → 25** (mesmas
  por trecho: braços +1, caixas das mãos −1, ombros do corpo −1); memória no fim 137,6 → 133,3 MB; alocação do jogador 2,9 → 6,5 KB/quadro.
  Referência antiga (integracao-1, de manhã): 1,9 / 3,1 / 4,2 ms, 22,2 / 25, 143,7 MB. mem: heap após coleta [123,4; 130,3; 123,5] MB.
- Ordem: a suíte toda rodou com e37d43f; o V2b (ef14156) repetiu maos Leve, maos Médio, v1 Leve, FLU2 e mem (logs da 1ª rodada em `out/rodada1/`).
  O ajuste de quadros-chave de comer/pegar do V2b foi conferido pelo maos Leve (23/23, de novo) e pelas capturas; maos Médio/Alto não repetidos depois dele.

**Fraquezas (honesto):** o jogo **não tem faca** (corpo a corpo = Taco/Marreta; as fotos usam o Taco) e **não tem recarga** (a animação só toca ao entrar
munição); perspectiva dos ombros é estilizada (os braços saem de baixo da tela); a cabeça da marreta é grande perto da mão; a maçã ao comer fica grande
e o polegar abre para fora; dedos são blocos simples (sem unhas/textura); no recarregar a mão esquerda com o carregador quase não aparece (a pistola cobre); as voltas do
curativo ficam baixas na tela, perto da barra rápida. Médio/Alto à noite: manga preta quase some.
**Não testado:** celular físico e GPU real (tudo no SwiftShader); como fica para o responsável; criador de personagem (só cor padrão da pele).
Publicado depois na oficial (v25, §10ag).

## 10ag. Publicação OFICIAL da `maos-v2` (2026-12-07) — https://claude.ai/artifact/XoukNyQCvhQNHLvP2ZVGGY
- **Decisão:** publicar direto na oficial (§2), pedido do coordenador com a autorização do responsável. Conteúdo = tag **`maos-v2`** (commit 6bf5d63;
  §10af), montado com `git archive refs/tags/maos-v2`, mesmas regras da §10z/§10ae (jogo de `game/`; `projeto/CLAUDE.md`; `projeto/docs` só
  `.md`/`.json`; `projeto/test/` sem `out/`, imagens, logs e `.gitignore`; `projeto/tools` 3). **Fora:** `docs/maos/ANTES_DEPOIS.jpg`,
  `QUADROS_CHAVE.jpg`, `MAOS_V2.mp4` (imagens/vídeo de docs nunca vão) e `docs/maos/QUADROS_CHAVE.txt`/`tools/maos/grade.py` (fora das regras
  de publicação: só `.md`/`.json` de docs e 3 arquivos de tools). Créditos: 0.
- **Antes (oficial):** versão **24** (id `1796642345-c63c`) = `integracao-1`, 437 arquivos.
- **Publicado:** versão **25** (id `1796656156-d8e3`, "maos-v2 (jogo + docs + testes)"): página + 14 arquivos (só os novos e alterados; os outros
  429 ficam como estavam, conferidos iguais). **443 arquivos** no total (era 437): **6 novos** — `js/maos.js` e `projeto/test/maos/{capturas.js,
  foto_rapida.js, maos_v2.js, ver.mjs, rodar.sh}`. **8 alterados:** `js/{corpo,interact,invui,main,player,visao}.js`, PROJECT_STATE,
  `projeto/test/personagem/v1_visao.js`. **Removido (null): nenhum.** `index.html` não mudou.
- **Conferido antes:** `ground.jpg` md5 `fe60f725…`; 0 hash em comum com as 490 imagens de `/home/user/palhoca-z-refs/`; nenhuma imagem fora de
  `game/`; sem segredos (varredura de chaves/tokens); nos arquivos novos/alterados: nenhuma marca real (só "iPhone"/"Redmi" já existentes na
  detecção de aparelho e em comentário; relógio do pulso é genérico, "sem marca"), Street View e guia do EDM só citados no PROJECT_STATE como
  coisas que não existem. Nenhuma textura nova (braços desenhados no código).
- **Conferido depois:** lista lida de volta = **443 arquivos**. Baixados de volta os 172 do jogo + PROJECT_STATE, CLAUDE.md e 8 testes (182):
  **181 iguais byte a byte** ao `git archive`; `index.html` = o local + só o esqueleto do serviço (mesmo sha256 da v23/v24). `ground.jpg` md5 `fe60f725…`.
- **Testes contra os arquivos publicados** (os baixados, servidor próprio na porta 8893, `RAIZ=` no `test/maos/rodar.sh`, um por vez, carga 0,00
  no início): **maos_v2 Leve Redmi 23 OK / 0 FALHA** em 267 s (igual à rodada do agente das mãos; 14 animações contadas, fila termina, arma na mão
  no fim); **fumaça Leve 18 OK / 0 FALHA** em 68 s. Código 0 e **0 erros de console** nos dois. Logs (fora do git):
  `test/maos/out/pub_oficial/` (`maos_q0_redmi.log`, `fumaca_q0.log`, `resumo.log`).
- **Não testado contra a publicação:** maos_v2 Médio/Alto, f1–f3, v1_visao e o resto da suíte (rodados pelo agente das mãos no código da tag, §10af);
  a oficial aberta no claude.ai com GPU real, celular físico, Safari/iOS. Sem miniatura (menu Compartilhar).
- **Como voltar:** igual à §10z. **v24 (`integracao-1`)**: id `1796642345-c63c`, 437 arquivos — repor os 8 alterados (`read` com `ver`, ou `files`
  `{artifact, path, ver}`) e remover (null) os 6 novos. Código no git local (tags `integracao-1`, `maos-v2`) enquanto o ambiente existir.
- Restauração antes de publicar: tag `restauracao-pre-pub-oficial-maos-v2` (= `maos-v2`) + `/home/user/palhoca-z-backups/restauracao-pre-pub-oficial-maos-v2.tgz`
  (mesmo arquivo do `maos-v2.tgz`, conferido igual à tag em `game/js` e PROJECT_STATE).
- **Versão 26** (id `1796657671-fa03`, "maos-v2 (PROJECT_STATE §10ag)"): só troca `projeto/docs/PROJECT_STATE.md` por este texto (sem o id desta
  linha; sha256 `914efa27…` conferido); o jogo é o mesmo da v25, 443 arquivos. (Depois substituída pela v27/v28, §10ao.)

## 10ah. Personagem · V2.1 — mãos e braços mais realistas (branch `maos-v2`, a partir de c881eba, worktree `/home/user/palhoca-z-maos`, porta 8891, 2026-12-07) — **não publicada**
Pedido: mãos/braços pareciam blocos; pele laranja chapada; manga sem dobras e sumindo à noite; relógio sem mostrador; ajustes apontados no §10af
(maçã grande e polegar para fora, cabeça da marreta, mão esquerda escondida no recarregar, voltas do curativo baixas) e o punho meio aberto no taco.
Commits: 35f8d4a (formas, pele, manga, relógio, poses, ajustes), 43a1ffe (curativo mais alto), f3498c6 (testes), 4bab418 (registros), PROJECT_STATE.
Restauração: tag `restauracao-pre-maos-v2.1` (= c881eba) + `/home/user/palhoca-z-backups/restauracao-pre-maos-v2.1.tgz`. Final: tag **`maos-v2.1`** + `maos-v2.1.tgz`.
Créditos: **0**. Tudo no código (sem arquivo novo, sem textura, sem dependência). A malha de mão MakeHuman CC0 de `palhoca-z-personagem-assets`
**não** foi usada: os braços de lá são GLB próprios daquela pasta com 3 materiais (pele, unha, manga = 3 chamadas) e precisariam de outro esqueleto;
o próprio README de lá aponta pose de "garra". Sem marcas, nada de `palhoca-z-refs`. `ground.jpg` md5 fe60f725… conferido. Sistemas protegidos sem mudança.

**O que mudou** (`game/js/maos.js`; `player.js` só a cabeça da marreta)
- ✅ **Forma:** dedos redondos com junta na base, "cintura" e dobra da falange do meio, ponta redonda e **unha** (também no Leve); **nós dos dedos**
  no dorso; palma com volume (calcanhar da mão e base do polegar mais grossos); antebraço com **músculo** perto do cotovelo afinando até o pulso
  achatado (com o osso do pulso). Mais lados nos tubos. `Malha.tubo` ganhou raio por ângulo (`rf`) para dobras e músculo.
- ✅ **Pele (sem textura, "textura" procedural no shader):** ruído em 3 escalas na posição do vértice no osso (manchas de tom, poros), um pouco menos
  saturada (sai do laranja chapado, mesma cor escolhida), nós dos dedos e dobras mais rosados, unha mais clara com ponta branca, palma mais clara,
  sombra nos lados da base dos dedos, borda da pele mais quente; **brilho leve**: Leve agora **Phong** (antes Lambert), força do brilho por vértice
  (pele 0,45, unha 1,4, metal do relógio 1,6, tecido 0).
- ✅ **Manga:** tecido **grafite** (#4a4b52, não preto puro) com **dobras** (raio ondulado + claro/escuro), bainha dobrada mais clara, trama fina e borda
  com um pouco de luz própria → lê à noite. **Relógio:** aro de metal, **mostrador claro** com 4 marcas e ponteiros de hora/minuto (também no Leve);
  a mão esquerda em repouso gira menos para o mostrador ficar de frente.
- ✅ **Ajustes:** maçã menor (raio 3,9 → 3,2 cm) e pose nova "concha" (comer/pegar) com o **polegar por cima** da fruta; **cabeça da marreta**
  0,13×0,13×0,30 → 0,075×0,075×0,19 m; **recarregar**: a pistola sobe um pouco e a mão esquerda com o carregador aparece acima da barra rápida;
  **curativo**: voltas a ~57% da altura da tela (antes ~88%; 1ª tentativa ~75% ainda perto da barra, subida de novo).
- ✅ **Pose do taco:** punho fecha os dedos em volta do cabo e o polegar por cima. Causa do "meio aberto": o polegar tinha giro +0,95 e "baixo" +0,65,
  que no esqueleto apontam para FORA (achado com o visualizador `test/maos/ver.mjs`, que ganhou close, noite e troca de pose).
- Custo: Leve **4.594 triângulos** (antes 2.346), Médio/Alto **7.222** (antes 4.340); continua **1 chamada**, 37 ossos, sem sombra própria.

**Imagens:** **`docs/maos/ANTES_DEPOIS_V21.jpg`** (Redmi deitado, Leve, maos-v2 × maos-v2.1, close de taco, pistola, maçã e curativo, de dia 10h30
e de noite 22h sem lanterna). **Vídeo:** **`docs/maos/MAOS_V21.mp4`** (16 s; mesmo roteiro do MAOS_V2, andando menos no começo — antes chegava
perto de uma barraca da feira). `docs/maos/QUADROS_CHAVE.txt` atualizado (poses e quadros-chave da V2.1). Capturas brutas apagadas (disco).

**Testes (SwiftShader, um por vez, carga < 5 no início de cada um; logs `test/maos/out/v21/`, `v21b/`):**
- ✅ maos_v2 (limite do Leve 3.500 → 5.000 triângulos; material Phong): **Leve Redmi 23/23, Médio iPhone 23/23, Alto 23/23**; depois da última subida
  do curativo, Leve de novo: **23/23** (`out/v21b/`).
- ✅ v1_visao Redmi 23/23 · fumaça Leve 18/0 · f1 Redmi 35/0 (mesmo número de itens de antes) · mem: heap após coleta [125,1; 124,3; 131,8] MB.
  Nenhum erro de console. (v1, fumaça, f1 e mem rodaram com o código final; maos Médio/Alto com o curativo a ~75%, a única diferença depois.)
- FLU2 Redmi Leve 120 s, **maos-v2 × maos-v2.1 na mesma hora** (`out/v21_antes_maos-v2/` × `out/v21c/`; máquina carregada: 1.867 e 2.287 quadros
  de ~2.900): lógica média/p95/p99 **3,12 / 5,2 / 9,5 → 3,04 / 4,7 / 12,8 ms**; parte "jogador" (onde estão os braços) **0,24 → 0,25 ms**; alocação do
  jogador 6,8 → 6,5 KB/quadro; memória no fim 137,0 → 135,3 MB. Chamadas 21,2 → 19,0: **não é dos braços** — a mesma maos-v2 deu 19 em todos os
  trechos numa rodada (§10af, `out/rodada1/`) e 23 em outra; o que muda é o que carregou na rota. Os braços continuam 1 chamada (conferido no teste).
- ⚠️ A carga da máquina (outros agentes) chegou a 11–16 durante a suíte; a 1ª FLU2 (1.166 quadros em vez de ~2.900, lógica p99 46 ms) **não conta**.

**Fraquezas (honesto):** ainda é estilizado (low-poly arredondado, não foto-realista); de perto a palma e o dorso mostram facetas no Leve; a pele
varia pouco a distância normal (a variação é sutil de propósito); o mostrador do relógio é pequeno na tela do celular e fica de lado em algumas poses;
a pegada de cada item foi conferida no visualizador e no jogo só nas poses das fotos; o punho do taco fica em boa parte atrás do cabo.
**Não testado:** celular físico e GPU real; f1 iPhone, f2/f3, a6, c2, d1/d2/e1/e2, quebra e persiana (fora da lista desta rodada); como fica para o responsável.
Nada publicado.

## 10ai. Personagem · V3 — mãos e braços modelados no Blender (branch `maos-v3`, a partir de `maos-v2.1`, worktree `/home/user/palhoca-z-maos3`, porta 8893, 2026-12-07) — **não publicada**
Pedido: mãos/braços com cara humana de verdade (3 falanges, juntas, unhas, tendões no dorso, almofadas da palma, base do polegar), malha feita
no Blender no lugar das primitivas do `maos.js`, mantendo poses, animações e a integração (corpo/interact/invui/player/visao); Leve ≤ ~5 mil
triângulos, 1 material, 1 chamada, texturas ≤ 512; Médio/Alto ~10–12 mil, ≤ 1024; pele sem laranja; `.glb` com SkinnedMesh pelo GLTFLoader;
V2.1 como plano B.
Commits: 65ffd39 (malha, `.glb`, scripts, licenças), 88eaae7 (`maos.js`), 6c829c5 (testes), 2f55d57 (teste do plano B), ae71f94 (imagem e vídeo),
logs, PROJECT_STATE. Restauração: tag `restauracao-pre-maos-v3` (= `maos-v2.1`, 2c46c20) + `/home/user/palhoca-z-backups/restauracao-pre-maos-v3.tgz`.
Final: tag **`maos-v3`** + `maos-v3.tgz`. Créditos pagos: **0** (nada de Meshy/Higgsfield, nenhuma conta). Fontes e licenças: **`docs/maos/FONTES_V3.md`**
(malha hm08 do MakeHuman/MPFB 2.0.18, pesos e alvos: CC0; pele MakeHuman CC0 só como detalhe; ⚠️ os `.target.gz` não têm cabeçalho de licença
próprio, a conferência é pelo pacote). Arquivos do jogo tocados: só `game/js/maos.js` + `game/models/maos/maos_v3_{leve,alto}.glb` (novos).
`ground.jpg` md5 fe60f725… conferido; sistemas protegidos sem mudança; nenhuma dependência nova (o GLTFLoader já vem no three/addons).

**Como foi feito** (`tools/maos3/`, Blender 5.3 como módulo `bpy`, sem interface; passos A → B → C → E → D, cada script diz como rodar)
- A `a_extrair.py`: malha hm08 com alvos leves (homem adulto, +músculo no antebraço, dedos mais grossos), recorte do meio do braço às pontas,
  punho e cotovelo recentrados pelo anel de vértices, escala para 19 cm do punho à ponta do médio, antebraço 24,6 cm.
- B `b_malhas.py`: esqueleto com os nomes do jogo (braço, antebraço, mão, 3 falanges × 4 dedos, polegar 3) e pesos do MakeHuman; malha
  **alto** (3.858 tri/braço) e **leve** (1.700 tri/braço, decimada); malha **hi** subdividida (124 mil vértices) e **esculpida por código**: rugas
  dos nós, vincos das falanges, almofadas, unhas com borda, tendões e veias leves no dorso, linhas da palma, vincos do punho, cotovelo, poros.
  Também mede as seções reais do pulso/palma para o relógio e a faixa feitos no código.
- C `c_assar.py` (Cycles): normal da hi assada na alto (1024) e na leve (512); mapa de tom (acentos: nós e dobras rosados, unha clara, palma).
- E `e_texturas.py`: tom final = detalhe da pele MakeHuman (só a variação local, quase só luz/sombra) × acentos, gravado ×0,5 (128 = neutro).
- D `d_exportar.py`: `.glb` com o braço DIREITO (o esquerdo é espelhado no jogo), 1 material, texturas JPEG, frames dos ossos em extras.
- Renders: **`docs/maos/BLENDER_V3.jpg`** (hi × alto × leve, dorso/palma/¾) e `docs/maos/BLENDER_V3_BASE.jpg` (malha de partida).

**No jogo** (`game/js/maos.js`)
- ✅ Carrega `models/maos/maos_v3_leve.glb` (Leve) ou `maos_v3_alto.glb` (Médio/Alto) e junta numa **única SkinnedMesh** com o que continua feito
  no código: ombros, manga grafite com dobras, relógio com mostrador (agora encaixado na seção real do pulso), faixa do curativo e itens na mão.
  **1 material, 1 chamada**, 47 ossos. Cor da pele continua de `setPele` (mapa de tom × cor escolhida × 2), um pouco menos saturada (sem laranja).
- ✅ Dedos com **3 falanges** por FK a partir do bind (a ponta segue 0,72 da do meio); polegar com 3 ossos; tabela de poses própria da V3
  (aberta, relaxada, punho, gatilho, apoio, segura, concha, empurra) e pontos de pegada ajustados à mão nova (cabo, item, carregador).
- ✅ **Plano B:** se o `.glb` falhar (rede, erro), fica a V2.1 com aviso no console; `#maos21` no endereço força a V2.1. Testado no visualizador com
  os `.glb` bloqueados (`SEM_GLB=1`): mostra a V2.1, 4.594 triângulos (`test/maos/out/v3/plano_b_sem_glb.png`).
- Custo: **Leve 4.910 triângulos** (V2.1: 4.594), **Médio/Alto 10.268** (V2.1: 7.222); `.glb` 97 KB (Leve) e 212 KB (Médio/Alto); texturas 2 × 512²
  ou 2 × 1024² (JPEG dentro do `.glb`). Sem sombra própria.

**Imagens:** **`docs/maos/ANTES_DEPOIS_V3.jpg`** (Redmi deitado, Leve, V2.1 × V3, mesmos closes do ANTES_DEPOIS_V21: taco mão direita, taco mão
esquerda/relógio, pistola, maçã, curativo; dia 10h30 e noite 22h). **Vídeo:** **`docs/maos/MAOS_V3.mp4`** (16 s, mesmo roteiro do MAOS_V21).
Capturas brutas apagadas (disco).

**Testes (SwiftShader, um por vez, carga < 5 no início de cada um; logs `test/maos/out/v3/`, `v3_antes_v21/`):**
- ✅ maos_v2 (agora confere `versao = v3` e limite 12 mil no Médio/Alto): **Leve Redmi, Médio iPhone e Alto: tudo OK** (24 linhas OK, 0 falha
  em cada; 4.910 / 10.268 / 10.268 triângulos, 1 chamada, Phong no Leve e PBR no Médio/Alto).
- ✅ v1_visao Redmi tudo OK · fumaça Leve 18 OK/0 falha · f1 Redmi 35 OK/0 falha · mem: heap após coleta [131,5; 131,1; 130,7] MB (V2.1:
  [125,1; 124,3; 131,8], outra hora e outra carga). Nenhum erro de console em nenhum teste.
- FLU2: Redmi Leve 120 s, **V2.1 × V3 alternadas, 3 pares** (`out/v3_antes_v21/flu2_redmi_q0{_r1,_r2,}.log` ×
  `out/v3/flu2_redmi_q0{_r1,_r2,}.log`). ⚠️ A máquina estava carregada por outros agentes (carga 4,8 no início e 10–19 no fim): nenhuma rodada
  chegou aos ~2.900 quadros (V2.1: 735 / 1.851 / 1.427; V3: 1.091 / 1.227 / 1.275), então **os totais não servem para comparar**; o par 1 (735
  quadros) não conta. O que dá para ler: lógica p50 **2,4–2,5 → 2,3–2,4 ms** (igual); parte "jogador" (onde estão os braços) média
  **0,20–0,21 → 0,25–0,26 ms** (~+0,05 ms, o esqueleto com mais ossos e vértices); alocação do jogador **6,6–7,0 → 8,9 KB/quadro**; memória no fim
  130–152 → 130–132 MB. Chamadas 19 ou 23 nas duas versões (muda com o que carregou na rota, não com os braços: os braços são 1 chamada).
- Visualizador (`test/maos/ver.mjs`, Leve): todas as animações (trocar, pegar, comer, beber, curativo, arremessar, recarregar, usar) rodam com a V3.

**Fraquezas (honesto):** bem mais humana que a V2.1 de perto (falanges, unhas, nós, tendões), mas na tela do celular a diferença é moderada;
o punho no taco visto por trás fica meio "bolha"; a mão de apoio na pistola parece um punho fechado; os vincos da palma dos dedos parecem
faixas; no Leve as pontas dos dedos ficam um pouco facetadas; a mão ficou um pouco fina; o mostrador do relógio fica de lado em algumas poses;
o carregador foi reposicionado, mas não conferi a visibilidade no recarregar dentro do jogo; o nariz continua com a dessaturação antiga
(tom levemente diferente da mão); +316 triângulos no Leve e +3 mil no Médio/Alto.
**Não testado:** celular físico e GPU real; f1 iPhone, f2/f3, a6, c2, d1/d2/e1/e2, quebra e persiana (fora da lista); v1 iPhone; como fica para o
responsável. Nada publicado.

## 10aj. Personagem · V3.1 — poses de segurar feitas no Blender, enquadramento, luz e correções (branch `maos-v3`, worktree `/home/user/palhoca-z-maos3`, 2026-12-07/08) — **não publicada**
Pedido: poses de segurar feitas no Blender com os dedos em volta de cada objeto (taco, pistola + mão de apoio, faca, marreta, maçã, curativo,
recarregar, mão vazia) exportadas por osso e usadas pelo `maos.js`; braços maiores na tela do celular sem cobrir mira/HUD; luz um pouco mais clara
no Leve e noite escura mas legível; corrigir vincos da palma em faixas, mão fina, pontas facetadas no Leve, relógio, tom do nariz, carregador.
Limites: Leve ≤ ~5,5 mil tri, 1 chamada, 512; Médio/Alto ≤ 12 mil; V2.1 continua como plano B. Créditos pagos: **0**.
Restauração: tag `restauracao-pre-maos-v3.1` (= `maos-v3`, 481a98d) + `.tgz`. Final: tag **`maos-v3.1`** + `maos-v3.1.tgz`.
Commits: 0d873d2 (passo F das poses, malha e `.glb`), 2fb5b1e (`player.js`: cabos e enquadramento), d06e0d5 (`maos.js`), e290213 (`corpo.js`: nariz),
afd6689 (testes), 37bb98d (imagens e vídeo), c7cda1a (logs), PROJECT_STATE. Arquivos do jogo tocados: `game/js/maos.js`, `player.js`, `corpo.js`,
`game/models/maos/maos_v3_{leve,alto}.glb`. `ground.jpg` md5 fe60f725… conferido; sistemas protegidos sem mudança; nenhuma dependência nova.

**Como foi feito** (`tools/maos3/`, Blender 5.3 como módulo)
- Novo passo F `f_poses.py`: para cada objeto, uma forma analítica (cilindro do cabo, caixa arredondada do punho da pistola, esfera da maçã, rolo do
  curativo, carregador, faca) e um otimizador que gira cada falange até a pele (vértices da malha com os pesos reais) encostar na superfície sem
  atravessar (folga², penetração com peso 60, tolerância 0,6 mm, DIP ≈ 0,7 × PIP); polegar por alvo + colisão. Resultado: 13 poses (aberta,
  relaxada, empurra, punho/taco, marreta, dinamite, gatilho, apoio, concha, segura, curativo, carregador, faca), cada uma com quaternions por osso,
  a matriz do objeto na mão (H) e, no apoio, a posição da mão de apoio relativa à que atira (K). Gravadas como **ações `pose_<nome>` no `.blend`**,
  em `tools/maos3/poses_v31.json` e nos extras do `.glb` (`poses`, versão 2). Conferência pela malha avaliada no Blender: erro 0,0001 mm.
- Malha: mão mais larga (1,07) e grossa (1,05), dedos +0,5 de diâmetro; vincos da palma mais rasos e menos tingidos (sem faixas); no Leve a
  decimação protege as pontas dos dedos (grupo de vértices) → pontas menos facetadas. Leve 1.950 tri/braço.
- Render: **`docs/maos/BLENDER_V31_POSES.jpg`** (13 poses × 4 vistas, Cycles).

**No jogo**
- ✅ `maos.js` lê as poses do `.glb` (`versao = 'v3.1'`, `estado().posesBlender`); taco/marreta/pistola/itens usam a pose e a matriz H do Blender
  (mão = cabo · H⁻¹; esquerda espelhada); mão de apoio da pistola colada à direita por K; maçã/banana em concha, lata/água em "segura", curativo
  e carregador com pose própria; transições e animações iguais. A pose `faca` existe mas o jogo não tem faca.
- ✅ Enquadramento (`player.js`): pistola, taco e marreta mais perto/maiores; mão livre com o taco mais à vista. Conferido nas telas do Redmi:
  não cobre barra rápida nem botões; a pistola fica logo à direita do centro (não tapa o centro).
- ✅ Luz: sol do Leve nos braços 0,45 → 0,62 e um piso mínimo de pele (noite legível sem ficar clara). Nariz com o mesmo tom da mão (`corpo.js`).
- ✅ Recarregar: chave extra, carregador visível na mão esquerda (por pouco tempo).
- Custo: **Leve 5.406 tri** (V3: 4.910), **Médio/Alto 10.268** (igual), 1 chamada, 47 ossos; `.glb` 115 KB / 219 KB.

**Imagens:** **`docs/maos/ANTES_DEPOIS_V31.jpg`** (V3 × V3.1, Redmi deitado, Leve, mesmos closes, dia e noite, + tela inteira do Redmi com taco e
pistola). **Vídeo:** **`docs/maos/MAOS_V31.mp4`** (16 s). Capturas brutas apagadas.

**Testes (SwiftShader, um por vez, carga < 5 no início; logs `test/maos/out/v31/`):**
- ✅ maos_v2 Leve Redmi, Médio iPhone e Alto: **25 OK / 0 falha cada** (inclui o novo teste da mão de apoio: pulsos a 0,118 m).
- ✅ fumaça Leve 18 OK/0 falha (o resumo conta "1 FALHA" só porque a linha final diz "0 FALHA") · v1_visao Redmi 23 OK · f1 Redmi 35 OK/0 falha ·
  mem: heap após coleta [132; 136,2; 132,7] MB (V3: [131,5; 131,1; 130,7]). Nenhum erro de console.

**Fraquezas (honesto):** o polegar no punho do taco fica ~15 mm longe do alvo ideal; na pistola o polegar do gatilho fica do lado escondido e
os dedos da mão de apoio têm folga perto da palma; o relógio na mão de apoio fica de lado (é a anatomia da pose) e a pulseira parece uma linha;
no recarregar a arma ainda passa perto do centro (inclinação vinda da V2.1) e o carregador aparece só um instante; a pistola continua uma caixa
preta (fora do pedido). +496 triângulos no Leve.
**Não testado:** celular físico e GPU real; FLU2 (desempenho) nesta versão; f1 iPhone, f2/f3, d1/d2/e1/e2, a6, c2; v1 iPhone; opinião do
responsável. Nada publicado.

## 10ak. Correção — Gráficos trocados no menu de pausa (branch `grafico-pausa`, worktree `/home/user/palhoca-z-grafico`, porta 8903, 2026-12-07) — **não publicada** (era a §10ah na branch `grafico-pausa`; renumerada na `integracao-2`, §10an, porque a §10ah é a das mãos V2.1)
Pedido: pausar pelo menu ≡, trocar Gráficos (ex.: Alto → Leve) e apertar Continuar deixava o jogo no Alto. Base: c881eba (oficial v26).
Restauração: tag `restauracao-pre-grafico-pausa` + `/home/user/palhoca-z-backups/restauracao-pre-grafico-pausa.tgz`. Final: tag **`grafico-pausa-v1`** + `grafico-pausa-v1.tgz`.
Créditos: 0. Mudou só `game/js/main.js` (+ testes em `test/grafico/`). map.json, ground.jpg, dia/noite, zumbis, destruição, física, LOD e HUD (`ui.js`) sem mudança.

**Causa (confirmada no código e no teste):** o botão do menu fazia `if (G) { G.resume(); return; }` — com o jogo já criado, só continuava; o seletor
só gravava `pz_quality` no aparelho (valia na próxima abertura). A qualidade nasce no construtor do `Game` e o menu inicial só a usa ali.

**Por que não é ao vivo:** nenhuma parte da troca é segura ao vivo. Leve × Médio/Alto mudam os materiais (Lambert × PBR) do mundo, praça, marcos,
interiores e braços; ligar/desligar sombras recompila todos os shaders; Médio × Alto mudam distância do LOD (`world.lodDist`), limites das
peças/destroços (criados no construtor do mundo), mapa e tipo de sombra, geometria das copas, modelos da cidade por nível e o antialias do
contexto WebGL (só na criação). Trocar só a razão de pixels/distância deixaria uma qualidade "meio a meio".

**O que mudou (main.js):**
- ✅ Continuar com outra qualidade → botão vira "Aplicar e continuar" + aviso no menu ("o jogo salva e recarrega; posição, inventário e hora
  continuam; paredes quebradas e zumbis recomeçam") → salva com o save existente (relógio `pz_clock_v1` + inventário `pz_inv_v1`) e grava
  `pz_retorno_v1` (posição, mira, vida, fome, fôlego, arma, lanterna, abates; vale 10 min, apagado ao ser lido) → tela "Aplicando gráfico…" →
  `location.reload()`. Na volta o jogo entra sozinho na qualidade nova e no mesmo ponto (segura o jogador até a área ficar pronta, igual ao
  teleporte do DIAG). Sem armazenamento no aparelho: não recarrega, avisa e continua na qualidade atual.
- ✅ Mesma qualidade → continua na hora, sem recarregar. Ao pausar, o seletor mostra a qualidade em uso.
- ✅ Celular: depois de recarregar sozinho, a tela cheia é pedida no primeiro toque (o navegador só permite com gesto). 🟡 sem teste em aparelho.
- ✅ **Defeito anterior achado pelo teste (PC):** depois de ≡ → Pausar o ponteiro ficava travado no canvas e o clique em Continuar não chegava
  ao botão (confirmado no código antigo: `test/grafico/out/rodada1/sonda_pc_menu_antigo.log`). Causa: o menu do HUD pede a trava ao fechar com o
  jogo rodando. Agora a pausa solta o ponteiro e, se a trava chegar com o menu de pausa aberto, solta de novo (`pointerlockchange`).

**Testes (SwiftShader, um por vez, carga < 5; `bash test/grafico/rodar.sh`; logs em `test/grafico/out/`, rodadas antigas em `out/rodada1/`):**
- Novo `test/grafico/grafico_pausa.js`: entra numa qualidade, muda de lugar/mira/vida/arma, pausa pelo ≡ → Pausar, troca, Continuar; confere a
  qualidade **efetiva** (nível, razão de pixels, sombras e mapa, distância de visão/far, LOD, material das casas, antialias), botão, recarga,
  aviso, mesmo ponto, mira, vida/fome, arma/lanterna/abates, inventário, dia/hora; depois o inverso; por fim Continuar sem troca (não recarrega).
  - **Antes da correção (falha, como esperado):** Redmi Alto→Leve 42 OK / **8 FALHA**; Redmi Leve→Alto 41 OK / **9 FALHA** (`out/antes/`).
  - **Depois:** Redmi começando no Alto **56/0**, Redmi começando no Leve **54/0**, PC Alto (antialias ligado) **56/0**. 0 erros de console.
- Regressões: fumaça Leve 18/0 · f1 Redmi 35/0 · f2 PC 14/0 · mem ok (heap após coleta [136,5; 138,4; 129,1] MB). Todos código 0, sem erros de console.

**Limites / não testado:** a recarga perde o que o save não guarda (paredes quebradas, destroços, zumbis, portas abertas) — avisado no menu;
Médio não testado (mesmo caminho); celular físico, GPU real, Safari/iOS e o artifact publicado não testados; tela cheia no 1º toque sem teste.

## 10al. Vegetação v1 — árvores com folhas, florestas, capim/mato, riachos e vento (branch `vegetacao-v1`, worktree `/home/user/palhoca-z-vegetacao`, porta 8901, 2026-12-07) — **não publicada** (era a §10ah na branch `vegetacao-v1`; renumerada na `integracao-2`, §10an)
Pedido do responsável (pelo coordenador): "as árvores, matos e os mini rios que tem não existem no jogo… as árvores não têm folha, é só uma bola verde,
e o mato não existe, é só um png verde do chão". Depois: vento visível (riscos brancos finos, às vezes) e "nada de bola verde", nem no LOD de longe.
Autorização explícita para mexer na vegetação e na água. Base: c881eba (oficial v26). Restauração: tag `restauracao-pre-vegetacao-v1` +
`/home/user/palhoca-z-backups/restauracao-pre-vegetacao-v1.tgz`. Final: tag **`vegetacao-v1`** + `vegetacao-v1.tgz`.
Créditos: **0** (tudo desenhado no código). Sem Esri, sem Street View, nada de `palhoca-z-refs`, sem marcas. `ground.jpg` md5 fe60f725… (conferido;
o gerador sai com erro se mudar). `map.json` não mudou. Prédios, ruas, zumbis, dia/noite, destruição de prédios e LOD de prédios: sem mudança.
Commits: 404c36b (dados), f440c7e (jogo), f90a6e8 (testes), 2700907 (riscos de vento visíveis), 1c93899 (imagens/vídeo), logs + PROJECT_STATE.

**Dados (de onde vieram)** — `tools/vegetacao/natureza.py` → `game/data/natureza.json` (245 KB) + `natureza_chao.png` (690×664, grade de 2 m):
- Matas, rios e margens: **OSM** (API do OSM, `data/vegetacao/osm_2026-12-07.xml`; o Overpass estava bloqueado na rede): `natural=wood/scrub`,
  `landuse=forest`, mangue, `waterway=stream/river` (13 trechos; "Rio Passa Vinte" 7 m, córregos 2,6 m; galerias/canos fora).
- Vegetação: **Copernicus Sentinel-2** pela mesma máscara do chão (`tools/build_map_v2.py`, rodado numa cópia; mato + baldio com verde alto).
- Máscara = mato ∪ (baldio com verde > 0,45) ∪ polígonos OSM − construído − 3,5 m dos prédios − 1,5 m das ruas. 18 regiões de mata, 267.052 m².
- **11.257 plantas** sorteadas (semente fixa) dentro dessas áreas: 3.263 copa larga, 787 eucaliptos, 476 jerivás, 6.731 arbustos (mata 8.019,
  capoeira 2.456, margem dos rios 782). **A mata é real; cada árvore não.** As 3.000 árvores do `map.json` continuam onde estavam.
- Mapa: **`docs/vegetacao/MAPA.jpg`** (`tools/vegetacao/mapa.py`).

**O que mudou** (novo `game/js/natureza.js`; `world.js`, `main.js`, `player.js`, `index.html` com poucas linhas)
- ✅ **Árvores com galhos e folhas** (nenhuma bola): tronco + galhos 3D (madeira) e tufos de folhas em cartões cruzados com alpha, num atlas desenhado
  em canvas. 4 espécies: copa larga, eucalipto, **jerivá com folhas de verdade** (9 folhas com folíolos, caídas), arbusto. `InstancedMesh`.
- ✅ **LOD:** perto (raio 40/62/85 m Leve/Médio/Alto) = árvore 3D; longe = **impostor desenhado com folhas** (billboard no shader, 1 malha para as
  14.257 árvores; some dentro do raio do perto, mesmo centro e raio — sem buraco nem duplicada).
- ✅ **Florestas** nas matas do natureza.json; **colisão só perto** (troncos da mata ganham colisor a ≤ 30 m, soltos a > 42 m, dono `tree`).
- ✅ **Derrubar continua**: golpes e dinamite derrubam árvores do mapa e da mata; o impostor some; a caída continua com galhos e folhas.
- ✅ **Capim 3D** perto do jogador (raio 15/26/38 m) pela grade do chão (gramado, baldio, mato alto, margem); **mato alto** no baldio/mata.
- ✅ **Riachos:** malha de leito + barranco + margem com a textura do chão; **shader de água** (cor de água rasa, reflexo do céu, brilho do sol, ondinhas);
  margem com arbustos e capim. **Feito: o jogador anda a 55% da velocidade dentro da água** (`player.js`, `nat.fatorAndar`).
- ✅ **Vento:** um só vento (`pzWind`/`pzTempo` do atmos.js) balança capim, arbustos e copas em rajadas; **riscos brancos finos** passam às vezes na
  direção do vento (1 malha = 1 chamada; 14/24/32 riscos Leve/Médio/Alto; mais com vento forte, fracos à noite).
- ✅ **Menu:** "Vegetação" pouca/normal/muita (`pz_veg`) e "Vento visível" ligado/desligado (`pz_vento`).
- Vegetação = **no máximo 6 chamadas** (folhas, madeira, impostores, capim, rios, riscos).
- Imagens: **`docs/vegetacao/ANTES_DEPOIS.jpg`** (Redmi deitado, Leve, 10h30, mesmos pontos: árvore da praça, floresta, baldio, riacho; v26 × agora),
  **`docs/vegetacao/ALTO.jpg`** (Alto: praça e floresta), vídeo **`docs/vegetacao/VEGETACAO.mp4`** (14 s andando pela mata até o riacho, vento forte).
  Capturas com o laço parado e passo fixo (`test/vegetacao/capturas.js`).

**Testes (SwiftShader, um por vez, carga < 5 no início; logs em `test/vegetacao/out/`, resumo em `resumo.log`; `bash test/vegetacao/rodar.sh <nomes>`):**
- ✅ Novo `test/vegetacao/vegetacao.js`: **Leve Redmi 28 OK / 0 FALHA**, 0 erros de console (folhagem sem bola, impostores com folhas, floresta na maior
  mata, colisores, capim perto e no baldio, água no rio e 55% de velocidade, vento + opções do menu, **riscos aparecem na imagem** (4.188 pixels em 7/8
  momentos), derrubar árvore do mapa e da mata, dinamite, ≤ 6 chamadas).
- ✅ fumaça Leve 18/0 · quebra_tudo 50/0 · f1 Redmi 35/0 · f2 PC 14/0 · f3 iPhone 3/0 · MB1 17 OK / 1 FALHA = **a mesma falha conhecida nas 4 casas** (#295, #821, #1065, #2056),
  não piorou · mem e a4 rodaram (números abaixo). Nenhum erro de console.
- **FLU2 Redmi Leve 120 s, antes (`restauracao-pre-vegetacao-v1`, worktree `/home/user/palhoca-z-vegetacao-antes`, porta 8902) × depois, rodados
  em seguida** (`out/antes/` × `out/`). ⚠️ A máquina estava com carga 5–19 (outros agentes): a 1ª rodada do depois fez só 515 quadros (descartada);
  os pares valem como ordem de grandeza.
  | rodada (hora) | quadros | lógica média / p50 / p95 ms | chamadas média / p95 | memória fim MB |
  |---|---|---|---|---|
  | antes 1 (19:32) | 2.107 | 3,12 / 2,6 / 5,0 | 19,0 / 19 | 139,2 |
  | depois 2 (19:46) | 1.003 | 3,55 / 2,4 / 6,0 | 21,0 / 21 | 147,6 |
  | antes 2 (19:50) | 919 | 4,34 / 2,5 / 8,4 | 19,0 / 19 | 133,4 |
  Chamadas **+2** (meta ≤ +3): na rua do FLU2 aparecem os impostores e o capim; as árvores 3D antigas saíram. Lógica: **sem diferença
  mensurável** (p50 2,4 × 2,5–2,6 ms; médias e p95 mandadas pela carga); parte "visibilidade" (onde roda `nat.update`) 0,15 × 0,23–0,26 ms.
  Memória: mem_q0 heap após coleta **[141,2; 134,0; 131,4] → [147,4; 140,4; 146,6] MB (+9 MB na média)**; FLU2 fim +8 a +14 MB (meta ≤ +20).
  a4 (Leve): praça 117 → 110 chamadas, bairro 89 → 87, borda 65 → 57 — não comparável (as casas carregadas perto variaram: 86/61/61 × 60/39/35). Referência do pedido
  (22 / 25 chamadas, 133 MB) era de outra hora/rota; comparei só antes × depois na mesma hora.
  ⚠️ O FLU2 anda pela rua: **não mede a mata**. Na mata (teste vegetacao.js): 169–214 árvores perto, ~1.500 tufos, 450 de capim, 31 chamadas na
  cena toda; refazer o conjunto perto 1–9 ms a cada 4 m no SwiftShader.

**Fraquezas (honesto):** texturas das folhas pixeladas no Leve (atlas 512); folhas do jerivá são planos retos (sem curva); ao fundo da floresta os
troncos dos impostores parecem cerca; a árvore derrubada quase não inclinou em 3 s no SwiftShader (física da queda não foi mexida); o refazer do
conjunto perto custa 1–9 ms no SwiftShader a cada 4 m andados (picos curtos); no Alto a floresta chega a ~760 árvores perto (6.000 tufos);
riscos de vento são discretos (brancos contra céu claro somem). As árvores das matas são sorteadas (não são as reais, uma a uma).
**Não testado:** celular físico e GPU real; vegetacao.js no Médio e no Alto (só fotos no Alto; as capturas com laço parado no Alto estouraram o tempo —
usei o foto.js com o laço normal); f1 iPhone, d1/d2/e1/e2/a6/c2 (o index.html só ganhou 2 opções no menu; f1 Redmi, f2 e f3 passaram); o vídeo passa pela beira do riacho
(não confirmei que entra na água; o teste confirma 55% na água); noite e chuva com a vegetação nova.

## 10am. HUD v2 — pílula de ação + inventário em grade (branch `hud-v2`, worktree `/home/user/palhoca-z-hud2`, porta 8911, 2026-12-07/08) — **não publicada**
(Era a §10ai na branch `hud-v2` — escolhida lá porque a §10ah é da `maos-v2.1`; renumerada na `integracao-2`, §10an, porque a §10ai é a das mãos V3.)
Pedido do responsável (via coordenador): tirar a mão e o botão redondo USAR; a ação vira uma pílula tocável com o verbo; inventário em grade estilo
"organizar a maleta" (itens ocupam células, giram), visual escuro com cantos marcados (original, sem copiar jogo nenhum), abas, segurar para selecionar
com ações à direita e prévia verde/vermelha. Base: `c881eba` (versão 26). Restauração: tag `restauracao-pre-hud-v2` +
`/home/user/palhoca-z-backups/restauracao-pre-hud-v2.tgz`. Final: tag **`hud-v2`** + `/home/user/palhoca-z-backups/hud-v2.tgz`.
Créditos: **0**. Ícones feitos em código (SVG próprio, sem licença de terceiros). Sem marcas, sem dependência nova, sem fonte nova. `world.js` não foi tocado.
Etapas: 1 pílula = `77a8589` (tag `hud-v2-e1-pilula`); 2+3 visual e grade = `58accef` (ícones), `dfa463a` (contêiner em grade), `a818de5` (tela),
`d3584de` (testes), depois ajustes `68c70ec`, `3f34fb9`, `42c28ea` e testes `b334e4d`, `fd5c109`, `b889945`. O visual novo e a grade saíram juntos
porque o painel foi refeito para a grade (**não houve etapa 2 separada testada**).

**O que mudou** (`interact.js`, `ui.js`, `index.html`, `icons.js`, `inventory.js`, `items.js`, `chests.js`, `invui.js`)
- ✅ **Pílula de ação** (sem mão, sem botão redondo): "ABRIR porta"/"FECHAR porta", "PEGAR maçã", "ABRIR baú de teste 12/60", "ABRIR persiana"/
  "FECHAR cortina". Tocar na pílula faz a ação (baú abre o inventário). Arrastar o dedo a partir dela vira olhar (não dispara). PC: tecla E (a pílula
  mostra "E"). Toque ≥ 44 px de altura (48 no Redmi). Some durante a construção. Em tela baixa (≤ 360 px) fica um pouco acima, para não cobrir a arma.
- ✅ **Grade:** mochila 8×5, baú 10×6. Tamanhos (largura×altura, deitado): taco 4×1, marreta 4×2, pistola 2×2, dinamite 1×2, água 1×2, tábua 3×1,
  martelo 3×1, maçã/banana/lata/munição/bandagem/pregos 1×1. Pilhas com os mesmos limites. Pegar do chão encaixa sozinho (gira se precisar); sem lugar
  → "Sem espaço na mochila" e o item fica no chão.
- ✅ **Save:** mesmo registro `pz_inv_v1`, agora `v: 2` (posição, giro e atalhos). Save `v: 1` é rearrumado (maiores primeiro); o que não couber vai
  para o chão perto do jogador (mochila) ou perto do baú (baú) — nada some, identificadores mantidos. Save adulterado (sobreposto, id repetido) é arrumado.
- ✅ **Tela:** abas INVENTÁRIO | FABRICAÇÃO | HABILIDADES ("Em breve"). Abrir pelo baú vai direto para Inventário + baú (baú ao lado, com rótulo).
  Controles de jogo e HUD somem com o inventário aberto. Abre/fecha com animação curta (sem animação com "reduzir movimento").
  Toque simples = ficha (imagem grande, nome, tipo pela cor, descrição, durabilidade).
  Segurar ~350 ms = seleciona (vibração curta) e aparecem à direita GIRAR, USAR/EQUIPAR (só quando faz sentido), ATALHO, DESCARTAR, CANCELAR (≥ 48 px
  no Redmi, ≥ 44 px no iPhone). Com item selecionado: o dedo sobre uma célula mostra a forma ali — **verde: soltar coloca** (variante escolhida: o
  dedo mostra a prévia e soltar coloca); **vermelha: não coloca, o item treme e aparece "Não cabe aqui"**. Células do baú aceitam o item. 1 / Metade /
  Tudo continuam. PC: clicar e arrastar, R gira durante o arrasto, botão direito abre as ações, Esc cancela.
  Toque × segurar usam o **tempo do próprio evento** (não o relógio do quadro), para um quadro lento não transformar toque em segurar.
- ✅ **Fabricação:** lista de receitas (por enquanto o baú: martelo 1/1 "não é gasto" + tábua x/8, ícones dos ingredientes) com FABRICAR; mesma
  transação de antes (cancelar a construção não gasta nada). Sem material: botão apagado e a mensagem do que falta.
- ✅ **Atalhos 1–6** apontam para itens da mochila (a arma equipada fica destacada na barra do HUD e marcada "EQ" na grade).
- Regras mantidas: não dá para largar/guardar a última arma; receita do baú martelo + 8 tábuas.
- Não existe durabilidade nem raridade no jogo: a barra de durabilidade aparece cheia em armas/ferramentas ("não se desgasta"); a cor da borda mostra o
  tipo (arma, munição, comida, cura, material, ferramenta).

**Imagens** (`docs/hud2/`, JPG pequenos): `ANTES_DEPOIS.jpg` (Redmi: porta, inventário, inventário + baú, ficha; antes = c881eba), `ANTES_DEPOIS_iphone.jpg`,
`ANTES_DEPOIS_pc.jpg`; `TELAS_NOVAS.jpg` / `_iphone` / `_pc` (item selecionado com botões, prévia vermelha e verde, itens girados, abas Fabricação e
Habilidades, arrastar para o baú). Capturas brutas em `test/hud2/out/cap/` (fora do git).

**Testes (SwiftShader, um por vez, carga < 5 no início de cada um; `bash test/hud2/rodar.sh <nomes>`; logs fora do git em `test/hud2/out/`):**
- ✅ Novos: **hud2 Redmi 40/0, iPhone 40/0, PC 45/0** (verbos da pílula, toque faz a ação, sem botão da mão, abre/fecha, alvos ≥ 44 px no Redmi,
  nada fora da tela/área segura, 0 erros de console, não cabe, giro, encaixe ao pegar, arrastar mochila↔baú, segurar, botões à direita, controles
  escondidos, prévia verde/vermelha, abas, fabricar pela aba) · **grade 20/0** (tamanhos, não cabe, giro automático ao pegar, mochila cheia, save v2
  ida e volta, migração v1, save adulterado). Rodada final `out/final3/` com o código final.
- ✅ Regressões com o código final (`out/final3/`): **d1 27/0, d2 17/0, e1 29/0, e2 10/0, i1 30/0**. **f1 Redmi 36/0, f1 iPhone 36/0, i2 9/0** (`out/final4/`). 0 erros de console em todas.
- ✅ Regressões numa rodada anterior (`out/final/`, antes de `3f34fb9`/`42c28ea`, que só mexeram na largura da ficha, no tempo do toque e no
  Descartar 1): **f2, f3, a6, c2 0 falhas; persiana_usar 13/0; fumaça Leve 0 falhas**. Etapa 1 sozinha: persiana 13/0, f1 Redmi e f2 sem falha.
- Testes ajustados à mudança (não ao contrário): f1 (baú 0/60, célula mínima 44 no Redmi / 30 no iPhone), d1/d2/e1/e2 (toque com tempo real),
  i1 (martelo pelo nome, mira de novo depois de FABRICAR), i2 (pílula no lugar do `#bUse`).

**Pontos fracos (honesto)**
- **iPhone deitado (750×340): células de ~30–36 px**, abaixo de 44 px — a grade 8×5 (e 10×6 do baú ao lado) não cabe maior nessa altura. No Redmi
  ficam 44–47 px. Os botões de ação têm ≥ 44 px nos dois.
- No Chrome sem tela, depois de FABRICAR a câmera gira quando a mira volta (pointer lock); o i1 mira de novo. Não visto em navegador real — não sei se acontece.
- Durabilidade só visual (não existe no jogo). Etapa 2 (visual) não foi entregue separada. Fabricação só tem a receita do baú.
- Itens com nome longo ficam com reticências nos botões do modo baú.

**Não testado:** celular físico (Redmi, iPhone), GPU real, Safari/iOS, toque de verdade com vibração; PC com mouse real; f2/f3/a6/c2/persiana/fumaça
com os 3 últimos commits de código (ver acima); como fica para o responsável. **Nada publicado.**

## 10an. Integração 2 — mãos V3.1 + vegetação v1 + HUD v2 + gráfico na pausa (branch `integracao-2`, worktree `/home/user/palhoca-z-integracao2`, porta 8921, 2026-12-08)
Pedido do coordenador: juntar as 4 branches prontas (todas a partir de c881eba = oficial v26) e publicar na oficial. Restauração: tag
`restauracao-pre-integracao-2` (= c881eba) + `/home/user/palhoca-z-backups/restauracao-pre-integracao-2.tgz`. Final: tag **`integracao-2`** + `integracao-2.tgz`.
Créditos: 0. `ground.jpg` md5 fe60f725… e `map.json` iguais à c881eba; zumbis, dia/noite, destruição, física/setores e LOD de prédios sem mudança nesta integração.

**Merges (nesta ordem, `--no-ff`):** `grafico-pausa-v1` (e277655) → `vegetacao-v1` (f863565) → `hud-v2` (8ec2372) → `maos-v3.1` (43e74f6).
- **Conflitos de texto: só no PROJECT_STATE** (as 4 branches criaram §10ah/§10ai com o mesmo número). Resolvido sem perder texto (conferido linha a linha:
  toda linha nova das 4 branches está no arquivo, menos os títulos renumerados): mãos ficam §10ah (V2.1), §10ai (V3), §10aj (V3.1) — números que
  o próprio texto delas e a nota da HUD já usavam —, gráfico vira **§10ak**, vegetação **§10al**, HUD v2 **§10am**; tabela de restauração ganhou as
  linhas da vegetação e da HUD v2 (não tinham).
- `main.js` (gráfico × vegetação), `index.html` (vegetação × HUD) e `player.js` (vegetação × mãos) juntaram sozinhos: cada branch mexeu em trechos
  diferentes (conferido no diff: opções Vegetação/Vento no menu + pílula e grade; velocidade na água + enquadramento das armas).
  `interact.js`/`invui.js`: só a HUD v2 mudou; os ganchos das mãos (`P.maos?.usarItem`, `maos.gesto('usar')`, `setWeapon` → `maos.trocar`) continuaram.
- `docs/HISTORICO_BACKUPS.md` (estava sem commit em `/home/user/palhoca-z-maos/docs/`) entrou nesta branch.

**Ajustes da integração (commits próprios):**
- ✅ **Mãos no artifact:** o artifact não serve `.glb` (§10d) e o `maos.js` da V3 lia `models/maos/*.glb` direto — publicado assim, cairia sempre na V2.1.
  Agora lê `models/maos/maos_v3_{leve,alto}.glb.txt` (GLB em base64, sem imagem) + `_cor.jpg` (tom) e `_cor1.jpg` (normal), gerados por
  `python3 tools/pub/glb_para_artifact.py game/models/maos` (o mesmo dos marcos); `GLTFLoader.parse(…, 'models/maos/')`. Os `.glb` ficam no git como
  fonte (não vão para o artifact). Falha no `.txt` → V2.1 com aviso, como antes. `test/maos/ver.mjs` (`SEM_GLB=1`) bloqueia também o `.glb.txt`.
- Testes velhos que as branches não alcançavam (o jogo não mudou por causa deles):
  - `test/maos/maos_v2.js` e `capturas.js` chamavam `activateSlot(<índice da célula>)`, que na HUD v2 é o **atalho** 1–6 → agora `setAtalho(5, célula)`
    + `activateSlot(5)` (o caminho do toque na barra rápida). Sem isso: 7 falhas (trocar/comer/beber/curativo "não começaram").
  - `test/audit/f2_hud_pc.js` esperava 20 espaços; a grade tem 8×5 = 40 células. **Essa falha já existia na `hud-v2`** (logs `out/final/` de lá) e passou
    despercebida porque o resumo do `rodar.sh` de lá só contava linhas "FALHA", não a lista `falhas` do JSON. O resumo daqui foi conferido log a log.
  - `test/grafico/grafico_pausa.js`: antes de trocar o gráfico, gira e muda um item de lugar e troca os atalhos 1/2; depois confere grade (posição, giro,
    quantidades), atalhos e save `v: 2`.
  - Novo `test/integracao2/maos_inventario.js` (toques de verdade no Redmi): EQUIPAR pela grade → mãos tocam "trocar" e terminam com a pistola;
    USAR maçã pela grade → "comer" com a maçã na mão e a fome sobe; tocar na pílula "Pegar maçã" → "pegar"; mãos V3.1 pelo `.glb.txt`, 0 pedido de `.glb`.
    Observação: com o inventário aberto o jogo continua rodando, então a animação de trocar/comer pedida pela grade toca **atrás do painel** (90% opaco)
    e quase sempre já acabou ao fechar — igual à v26 (mesmo painel cheio). Não mudei (seria mudança de comportamento, não integração).

**Testes (SwiftShader, um por vez, carga < 5 no início de cada um; `bash test/integracao2/rodar.sh <nomes>`; logs em `test/integracao2/out/`, 1ª rodada
dos testes corrigidos em `*_r1.log`, ensaio inicial em `out/rodada0/`):** todos código 0 e **0 erros de console**.
- fumaça Leve **18/0** · maos_inventario Redmi **11/0**
- f1 Redmi **36/0**, f1 iPhone **36/0**, f2 PC **14/0** (depois do ajuste; 13/1 antes, ver acima), f3 iPhone **3/0**, d1 **27/0**, d2 Redmi **17/0**, e1 **29/0**,
  e2 Redmi **10/0**, a6 Redmi **20/0**, c2 Redmi **4/0**, i1 **30/0**, i2 Redmi **9/0**
- hud2 Redmi **40/0**, iPhone **40/0**, PC **45/0**; grade **20/0**
- maos_v2 Leve Redmi **26/0** (5.406 tri, 1 chamada, Phong), Médio iPhone **26/0** (10.268 tri, PBR), Alto **26/0** — os três com o teste novo do
  `.glb.txt`; v1_visao Redmi **23/0**
- vegetação Leve Redmi **28/0**
- grafico_pausa Redmi começando no Alto (Alto→Leve→Alto) **61/0**; PC Alto **61/0** (inclui grade, atalhos e save v2 depois da recarga)
- quebra_tudo **50/0** · persiana_usar Redmi **13/0** · persiana_p3 Redmi **15/0** · mem: heap após coleta [141,5; 141,7; 141,9] MB
- FLU2 Redmi Leve 120 s: 1.511 quadros (carga ~4: a máquina é dividida com outro agente; vale como ordem de grandeza): lógica média/p50/p95/p99
  **2,3 / 2,1 / 3,2 / 6,1 ms**, parte "jogador" 0,19 ms, chamadas média/p95 **21,0 / 21**, memória no fim 173,3 MB (início 200,5).
- MB1 **17/1** = a mesma falha conhecida só nos prédios **#295, #821, #1065, #2056**.

**Não testado:** celular físico e GPU real; Safari/iOS; vegetação Médio/Alto (só Leve); grafico_pausa Redmi começando no Leve e no Médio; FLU2 na mata;
noite/chuva com a vegetação; o resto da suíte antiga (g1/g2/h1/h2, b2, pr1, qt1, portas3d, guarda, mesa_cadeira, quebra_p3) não rodou nesta integração.

## 10ao. Publicação OFICIAL da `integracao-2` (2026-12-08) — https://claude.ai/artifact/XoukNyQCvhQNHLvP2ZVGGY
- **Decisão:** publicar direto na oficial (§2), ação padrão autorizada pelo coordenador. Conteúdo = tag **`integracao-2`** (commit 9047c7b; §10an), montado
  com `git archive refs/tags/integracao-2`, mesmas regras da §10ag (jogo de `game/` sem `.glb` — modelos vão como `.glb.txt` + `_cor*.jpg`;
  `projeto/CLAUDE.md`; `projeto/docs` só `.md`/`.json`; `projeto/test/` sem `out/`, imagens, logs e `.gitignore`; `projeto/tools` 3). **Fora:** imagens e
  vídeos de `docs/` (ex.: `docs/vegetacao/ANTES_DEPOIS.jpg`), os `.glb` de `game/models/maos/` (fonte, ficam no git). Créditos: 0.
- **Antes (oficial):** versão **26** (id `1796657671-fa03`) = `maos-v2`, 443 arquivos.
- **Publicado:** versão **27** (id `1796702451-945b`, "integracao-2 (jogo + docs + testes)"): página + 55 arquivos = **56 enviados** (só novos e alterados;
  os outros ficaram como estavam, conferidos iguais pelo sha256). **469 arquivos** no total (era 443): **26 novos** — `data/natureza.json`,
  `data/natureza_chao.png`, `js/natureza.js`, 6 das mãos (`models/maos/maos_v3_{leve,alto}.glb.txt`, `_cor.jpg`, `_cor1.jpg`), 3 docs e 14 testes.
  **30 alterados** (inclui `index.html`). **Removido (null): nenhum.** `.sh`/`.py` como `text/plain`, `.mjs` como `text/javascript`.
- **Conferido antes:** `ground.jpg` md5 `fe60f725…`; 0 hash em comum com as 506 imagens de `/home/user/palhoca-z-refs/`; nenhuma imagem fora de
  `game/`; nenhuma imagem Esri (só citações em `.md`); sem segredos (varredura de chaves/tokens: só a palavra "desenha"); marcas: só "Street View" já
  citado no PROJECT_STATE.
- **Conferido depois:** lista lida de volta = **469 arquivos**. Baixados de volta os 181 do jogo + CLAUDE.md, PROJECT_STATE e 8 testes (191):
  **190 iguais byte a byte** ao `git archive`; `index.html` = o local inteiro + só o esqueleto do serviço (+547 bytes). `ground.jpg` md5 `fe60f725…`.
- **Testes contra os arquivos publicados** (os baixados, montados em `game/` + `test/serve.mjs`, `RAIZ=`/`SAIDA=` no `test/integracao2/rodar.sh`,
  porta 8921, um por vez, carga 0,03 no início): **fumaça Leve 18 OK / 0 FALHA** (78 s), **f1 Redmi 36 OK / 0 FALHA** (346 s), **hud2 Redmi
  40 OK / 0 FALHA** (408 s). Código 0 e **0 erros de console** nos três; o servidor confirmou a raiz = pasta baixada. Logs (fora do git):
  `test/integracao2/out/pub_oficial/` (`fumaca_q0.log`, `f1_redmi.log`, `hud2_redmi.log`, `resumo.log`).
- **Não testado contra a publicação:** o resto da suíte da §10an (rodada no código da tag); a oficial aberta no claude.ai com GPU real, celular físico,
  Safari/iOS. Sem miniatura (menu Compartilhar).
- **Como voltar:** **v26 (`maos-v2`)**: id `1796657671-fa03`, 443 arquivos — repor os 30 alterados (`files` `{artifact, path, ver}` ou `read` com `ver`)
  e remover (null) os 26 novos. Código no git local (tags `maos-v2`, `integracao-2`) enquanto o ambiente existir.
- Restauração antes de publicar: tag `restauracao-pre-pub-oficial-integracao-2` (= `integracao-2`) +
  `/home/user/palhoca-z-backups/restauracao-pre-pub-oficial-integracao-2.tgz` (mesmo arquivo do `integracao-2.tgz`).
- **Versão 28**: só troca `projeto/docs/PROJECT_STATE.md` por este texto; o jogo é o mesmo da v27, 469 arquivos. Versão atual da oficial = **v28**.

## 10ap. Armas de fogo · fase 1 — 10 armas, acessórios, modelos do Blender, visualizador (branch `armas-v1`, worktree `/home/user/palhoca-z-armas`, porta 8893, 2026-12-07) — **integrada na `armas-v2` (§10aq), não publicada** (era a §10aj provisória na branch `armas-v1`; renumerada na `armas-v2` porque a §10aj é a das mãos V3.1)
Pedido do usuário (autorizado): "umas 10 armas de fogo diferentes, com acessórios que podemos colocar, desde mira a pentes mais longos a balas
para perfurarem melhor". Fase 1 sem tocar no jogo (inventário e mãos estão em `hud-v2`/`maos-v3`): **nenhum arquivo existente foi alterado;
o `main.js` não importa nada novo.** Base: `c881eba`. Restauração: tag `restauracao-pre-armas-v1` + `/home/user/palhoca-z-backups/restauracao-pre-armas-v1.tgz`.
Final: tag **`armas-v1`** + `armas-v1.tgz`. Créditos: **0** (Blender gratuito). Sem marcas reais (régua de nomes no teste). Documento completo: **`docs/armas/ARMAS.md`**.
- ✅ **Dados** (`game/js/armas_dados.js`): 10 armas genéricas — Pistola 9 mm, Pistola compacta, Revólver .38, Pistola .45, Submetralhadora 9 mm,
  Escopeta de bomba, Escopeta de cano duplo serrada, Carabina de assalto 5,56, Fuzil de ferrolho 7,62, Fuzil semiautomático de precisão 7,62 —
  com dano, cadência, recuo, dispersão (quadril/mirando), alcance (cheio/máximo), pente, recarga (pente ou cartucho a cartucho), barulho,
  perfuração, destruição, zoom, peso, grade do inventário. 6 calibres compartilhados (9 mm em 3 armas; 12 e 7,62 em 2), 3 tipos de munição
  (comum, perfurante, expansiva; no 12: chumbo e balote). `municao_9mm` continua com o id atual. Itens no formato do `items.js` da HUD v2.
- ✅ **Acessórios + lógica pura** (`game/js/acessorios.js`): 19 acessórios (3 miras, 7 pentes/tambores/extensor/carregador rápido, 2 silenciadores,
  quebra-chamas, estrangulador, empunhadura, lanterna, laser, coronha) em 6 slots; `statusFinal` (base × acessórios × munição, ordem fixa),
  `validarConfig` (motivo da recusa), `compativeis`, `slotPara`, `gradeFinal`/`girar`/`desmontar`, `danoNaDistancia`, `dispersaoAtual`,
  `penetrar` (materiais com os **mesmos nomes da destruição**: madeira, vidro, alvenaria, concreto, metal, zumbi… — só dados, destruição intocada),
  `recarregar`/`disparar`/`ajustarAoPente` com conservação de munição.
- ✅ **Testes unitários** `node --test test/armas/*.test.mjs`: **13/13** (campos e números, marcas, munição compartilhada, compatibilidade,
  validação, efeito de cada acessório, recarga por pente/cartucho, perfuração por material, queda de dano, grade/giro, conservação da munição).
- ✅ **Modelos 3D no Blender 5.3 por código** (`tools/armas/`): perfis laterais extrudados com chanfro, peças torneadas, trilhos com dentes,
  ferrolho com ranhuras, guarda-mato, gatilho, cão, tambor com câmaras, bocas ocas. 1 material por arma, cor assada no Cycles (desgaste nas quinas,
  sujeira por AO, veio da madeira); Alto com normal assada (quinas arredondadas + relevo). Encaixes (empties): `mira`, `cano`, `trilho_baixo`,
  `trilho_lateral`, `pente`, `coronha` + `boca`, `mao_direita`, `mao_esquerda`. Peças padrão separadas (`pente_padrao`, `coronha_padrao`,
  `cano_padrao`) que somem quando o slot recebe acessório. `game/models/armas/<id>_leve.glb` / `<id>_alto.glb` + `acessorios_<nivel>.glb`.
  Triângulos: **Leve 464–1.068** por arma (atlas 512, sem normal), **Alto 916–2.072** (cor + normal 1024); acessórios Leve 24–420, Alto 92–836.
  Arquivos: 10 armas Leve 951 KB / Alto 3.246 KB no total (+ acessórios ~0,25 / ~0,7 MB). Refazer: `tools/armas/construir.py` (~35 min, 3 núcleos).
  Bug achado e corrigido no caminho: o Blender corta o `material_index` ao número de slots ao entrar no modo de edição → primeira assadura saiu toda cinza; slots criados antes do UV.
- ✅ **Renders e folhas**: `docs/armas/ARMAS_FOLHA.jpg` (10 armas), `ARMAS_MONTADAS.jpg` (com acessórios), `ACESSORIOS_FOLHA.jpg`, renders
  individuais em `docs/armas/renders/` (com e sem acessórios, feitos a partir dos `.glb` exportados).
- ✅ **Visualizador** `test/armas/visualizador.html` (servido por `test/armas/servir.mjs`, `/armas.html`) com `game/js/armas_modelos.js`
  (GLTFLoader do jogo, monta acessórios nos empties, junta por material). Capturas SwiftShader (`bash test/armas/rodar.sh capturas`, Leve e Alto, 10 armas sem e com todos os acessórios): **215 OK / 0 FALHA**, 0 erros de console; arma = 1 chamada, com acessórios = 2 (juntando por material).
- **Não testado / limites:** nada disso roda no jogo ainda (sem tiro, recarga, mãos, inventário, loot); números de balanceamento não jogados;
  Leve não medido em celular físico; visualizador só no SwiftShader. Fraquezas: ver ARMAS.md §8.
- **Próximo (aguarda autorização):** fase 2 — inventário em grade (`hud-v2`), poses de empunhar nas mãos V3 (`maos-v3`), tiro/recarga/perfuração
  no `player.js`, drop/loot na cidade (plano em ARMAS.md §7).

## 10aq. Armas de fogo · fase 2 — as 10 armas e os 19 acessórios no jogo (branch `armas-v2`, worktree `/home/user/palhoca-z-armas2`, porta 8941, 2026-12-08) — **não publicada**
Pedido do coordenador (autorizado pelo usuário): ligar ao jogo as armas da fase 1 (§10ap) — inventário, mãos, tiro, mira, recarga, loot, save,
modelos no formato do artifact, testes e mídia. Base: `integracao-2` (84b9a83) + merge da `armas-v1`. Restauração: tag `restauracao-pre-armas-v2`
+ `/home/user/palhoca-z-backups/restauracao-pre-armas-v2.tgz`. Final: tag **`armas-v2`** + `armas-v2.tgz`. Commits: f949a03, 5c56d25, 5ac9cca, fdaf4c6, 40ba560, 2dcc239, c05e5ec, 90a6f6a (+ este registro). **Créditos: 0** (nada de Meshy/Higgsfield).
Sem marcas reais. `map.json`, `ground.jpg` (md5 fe60f725…), dia/noite, IA dos zumbis, física/setores e LOD: **sem mudança**.

**Arquivos novos:** `game/js/armas_estado.js` (estado da arma no item, encaixar/tirar, tipo de munição, migração), `game/js/armas_jogo.js`
(classe `ArmaFogo`: tiro, perfuração, mira/zoom, recarga, modelo na mão, pose), `game/tex/armas/ic_*.webp` (ícones das armas e acessórios, tirados
dos renders da fase 1 por `tools/armas2/icones.py`), `game/models/armas/*.glb.txt` + `*_cor.jpg` (mesmo formato das mãos). **Alterados:** `items.js`
(57 itens), `inventory.js`, `invui.js`, `pickups.js`, `loot.js`, `player.js`, `maos.js`, `ui.js`, `index.html`, `icons.js`, `audio.js`, `visao.js`,
`main.js`, `armas_modelos.js`.

### Implementado e testado ✅
- **Itens na grade:** 10 armas (tamanho da fase 1; silenciador alarga), 14 munições (calibre × tipo: comum, perfurante, expansiva; 12 = chumbo e
  balote), 19 acessórios. Estado da arma no item `e.a = {cfg, n, t, m}` (acessórios, balas carregadas, tipo carregado, tipo da próxima recarga).
  A Pistola 9 mm mantém o id `pistola`. Atalhos 1–6 e Q por uid (duas armas iguais são diferentes).
- **Acessórios:** ENCAIXAR na ficha do acessório, ou soltar o acessório em cima da arma na grade; TIRAR na ficha da arma (`#invArma`). Slot ocupado
  devolve o velho; pente menor devolve as balas que sobram; sem lugar = nada muda e aparece o motivo.
- **Munição:** X (PC) troca o tipo — vale na próxima recarga; a recarga devolve as balas do tipo antigo à mochila. R recarrega: pente (uma animação,
  tempo da arma) ou cartucho a cartucho (escopeta, revólver, ferrolho; atirar interrompe). Munição sempre conservada (nada some; o que não cabe cai aos pés).
- **Tiro:** dano com queda por distância, cabeça ×2, dispersão (quadril/mirando/andando), recuo na mira, cadência e modos (semi/auto/ferrolho),
  clarão na boca, som (`audio.shot` mais abafado com silenciador), **barulho pelo evento existente** (`game.noise`; pistola = 75 m como a antiga,
  silenciador 22,5 m). **Perfuração** com Rapier (vários castRay) e os materiais da destruição: perfurante atravessa zumbis e paredes finas,
  expansiva para no 1º. Dano nas peças destrutíveis acumulado e aplicado a cada 0,15 s no automático. IA dos zumbis intocada.
- **Mira (ADS):** botão direito / botão MIRAR no celular (alterna); a linha da mira do acessório (ponto vermelho, holográfica, luneta) vai ao centro.
  Zoom pelo fov (sensibilidade dividida pelo zoom). Luneta 4x: desenho da luneta cobre a tela, braços e nariz escondidos.
- **Mãos V3.1:** `maos.pegadaFogo` — curtas com gatilho + apoio, longas com a esquerda no guarda-mão (ajustada pela carabina em fotos de lado).
  Animação nova `cartucho` (bala/cartucho na mão esquerda). A pistola antiga (caixas) saiu; taco e marreta continuam.
- **Loot:** sorteio próprio (vagas 6 e 7 das mesas, semente separada; loot v13 das outras vagas idêntico): armas 1,19% das mesas (longas 0,22%),
  acessórios 2,0%, munição 6,9%; caixas de madeira podem dar munição (inclusive de outro calibre) e acessórios. Arma no chão guarda acessórios e balas.
- **Save:** saves antigos migram (`pistola_9` → `pistola`, acessório inválido vira item, balas acima da capacidade voltam como item; nada some).
- **Modelos:** `.glb.txt` + jpg como as mãos; só a arma equipada é carregada (+ `acessorios_<nível>`), a anterior é liberada.
- **Testes** (Redmi = 873×393 dpr 2,75 com toque, Leve):
  - `node test/armas2/unidade.mjs`: **16/16** (estado, encaixar/tirar, migração, conservação). `test/armas/*.test.mjs` da fase 1 continuam 13/13.
  - `test/armas2/armas2.js` (27 verificações: equipar, atalhos, Q, tiro, cabeça, barulho, recuo, recarga por pente e bala a bala, troca de tipo,
    acessórios pela tela, silenciador, ADS ponto vermelho, luneta, perfuração com 3 munições, loot forçado, caixa, save antigo, armas brancas,
    formato .glb.txt, só a arma equipada carregada): **Redmi tudo OK** e **iPhone 14 (Médio) tudo OK**, 0 erros de console.
    (1ª rodada do iPhone: 1 falha de tempo do teste — esperava 400 ms pela troca de tipo; o jogo estava certo. Teste passou a esperar o estado.)
  - Regressões (`bash test/armas2/rodar.sh`, um por vez, carga < 5): fumaça Q0 18/0, mãos+inventário Redmi 11/0, f1 Redmi e iPhone (0 falhas),
    f2 PC, f3 iPhone, d1, d2 Redmi, e1, e2 Redmi, a6 Redmi, c2 Redmi, hud2 Redmi 40/0 · iPhone 40/0 · PC 45/0, grade 20/0, mãos V2 Q0/Q1/Q2
    tudo OK, gráfico na pausa Redmi 61/0, mem Q0, FLU2 Redmi Q0, MB1 Q0 (só as 4 falhas aceitas: #295, #821, #1065, #2056 — iguais à integracao-2).
  - **Bug achado pela suíte e corrigido** (40ba560): um `//` no meio da linha do kit inicial comentava `world.load`, `tableLoot.load` e os itens de
    teste num jogo novo (d1 e e1 quebraram). Depois da correção, todos os testes que rodaram antes dela foram repetidos (passaram).
  - **d1 ajustado** (mudança de regra, não de bug): a HUD da arma de fogo mostra "carregadas/capacidade · reserva" (antes "12 balas") e o tiro gasta as
    balas carregadas na arma; o d1 agora conta carregadas + mochila e recarrega a pistola nova (vem vazia) antes de atirar.
  - Luneta: o desenho preto estava **dentro** do `.hud` e cobria os botões de toque (ATACAR/MIRAR sumiam na luneta). Passou para fora do `.hud`
    (abaixo dos controles e do HUD). Conferido na foto `redmi_carabina_mira.jpg` e no armas2 Redmi.

### Números (Redmi, Leve, SwiftShader — compare entre si, não com fps de aparelho)
- **Arma na mão** (`desempenho.js`, mesma sessão, parado, 240 quadros): CPU do jogador por quadro (Player.late) taco 0,275 ms · pistola 0,420 ms
  (+0,16) · carabina com luneta+empunhadura+silenciador 0,324 ms (+0,06) · escopeta 0,302 ms (+0,04). Cena da arma: 2 chamadas de desenho
  (carabina com acessórios: 3), arma 516 tri (pistola) a 1.656 tri (carabina montada); desenho da cena da arma 0,21–0,37 ms no SwiftShader.
  Memória JS depois de gc() 141–147 MB (taco 144); GPU 85 geo/25 tex com taco → 86–87/26–27 com arma; voltando ao taco fica 86/27
  (a geometria/textura de acessórios fica em cache — ~1 geo + 2 tex).
- **FLU2 Redmi Q0** (corrida de 120 s): CPU da lógica média 2,36 ms (integracao-2: 2,30), p95 3,5 (3,2), p99 6,8 (6,1); parte "jogador"
  0,20 ms (0,19); memória fim 170 MB (173). Chamadas de desenho no fim da rua 25 (integracao-2: 21): a diferença são 4 caixas de mobília
  (24 vértices) geradas na hora; uma sonda no mesmo ponto (`test/armas2/sonda_caixas.js`) mostra as **mesmas 21** caixas antes e depois.
- **mem Q0**: heap depois de gc 141,7 / 149,3 / 141,9 MB (integracao-2: 141,5 / 141,7 / 141,9); GPU 85 geo / 25 tex (igual).
- Arquivos: armas Leve 2,7 MB no total (`.glb.txt` base64 + jpg; só a equipada é baixada, ~0,15–0,35 MB cada + acessórios).

### Implementado sem teste / não testado 🟡
- Celular físico (Redmi, iPhones): só emulação SwiftShader. Balanceamento (dano, recuo, raridade) não foi jogado de verdade.
- Pistola compacta, pistola .45, escopeta dupla, fuzil de precisão: carregam e atiram pelo mesmo código, mas sem verificação própria no teste;
  pegada das mãos só ajustada a olho nelas.
- Lanterna e laser: encaixam e mudam os números (dispersão), mas **não acendem luz nem desenham o laser** na tela.
- Multiplayer: não existe.

### Fraquezas honestas (inclui visual)
- **Visual da pistola no quadril**: vista quase por trás (forma alta e escura); as mãos ficam meio estranhas (dedos grossos, polegar alto).
- **Armas longas no quadril**: a coronha desce para o canto de baixo à direita e passa perto dos botões ATACAR/MIRAR no celular; a carabina
  cobre um pedaço da tela. Pegada só ajustada com fotos de lado na carabina; nas outras foi a olho.
- Entrando na luneta, por um instante a mão esquerda passa grande e borrada na frente da câmera (antes do desenho da luneta cobrir).
- O HUD (relógio, nome da arma, atalhos) continua por cima dentro da luneta.
- Armas e acessórios no chão/mesa aparecem como a **caixa genérica** de item (sem modelo 3D no mundo).
- `acessorios_<nível>.glb` é baixado junto com qualquer arma, mesmo sem acessório (≈ +1 geo, +2 tex).
- Toque em ATACAR durante a animação de troca de arma é ignorado (o tiro é por toque; segurar não dispara depois da troca).
- No SwiftShader a recarga e a mira parecem lentas (o relógio do jogo limita o passo); no celular de verdade não foi medido.
- Lanterna e laser só mudam números (sem luz/laser na tela). Balanceamento não jogado.
- O vídeo é feito de capturas (não tempo real) e um zumbi da cidade chega perto e tampa parte da tela em alguns trechos.

### Mídia
- `docs/armas2/ANTES_DEPOIS.jpg` (pistola antiga × nova, mesmo lugar e hora, Redmi Leve), `docs/armas2/redmi_<arma>.jpg` (pistola, revólver,
  submetralhadora, escopeta, carabina, fuzil de ferrolho), `docs/armas2/REDMI_ARMAS.jpg` (folha), `redmi_carabina_lado.jpg` e `redmi_carabina_mira.jpg`
  (luneta), `docs/armas2/ARMAS2.mp4` (155 capturas do SwiftShader juntadas a 6 quadros/s, 26 s; não é tempo real; gravado **antes** da correção da luneta, por isso nele os botões somem na luneta).
- Refazer: `bash test/armas2/midia.sh` e `python3 tools/armas2/folhas.py`. Suíte: `bash test/armas2/rodar.sh [nomes]` (logs em `test/armas2/out/suite/`, fora do git).

### Próximo (aguarda autorização)
Publicar (o coordenador publica depois de ver); teste no Redmi físico; luz da lanterna e ponto do laser; modelo da arma no chão; ajuste fino das poses.

## 10ar. Celular + app Mapa — mapa-v1 (branch `mapa-v1`, worktree `/home/user/palhoca-z-mapa`, porta 8963, 2026-12-08) — **não publicada**
Pedido do coordenador (autorizado pelo usuário): item Celular com app Mapa feito dos dados do jogo; números dos prédios e zonas vazias
(só para o dono); marcações para todos; tela inicial com registro de apps; proposta de recompensas (só documento). Base: tag `armas-v2`.
Restauração: tag `restauracao-pre-mapa-v1` + `/home/user/palhoca-z-backups/restauracao-pre-mapa-v1.tgz`. Final: tag **`mapa-v1`**.
**Créditos: 0.** Sem dependências novas. Celular genérico (sem marca, logo ou ícone de app real). `map.json`, `ground.jpg` (md5 fe60f725…),
dia/noite, zumbis, destruição, física/setores e LOD: **sem mudança** (o mapa só lê). Nenhuma imagem Esri/Street View; nada de `palhoca-z-refs`.
Não mexe em `maos*`, `armas*`, `acessorios*`, `visao.js`, `player.js`, `corpo.js` (merge limpo com armas2/escala2).

**Arquivos novos:** `game/js/mapa_dados.js` (numeração dos prédios e detecção de zonas, sem three.js; roda no navegador e no Node),
`game/js/mapa_desenho.js` (desenho do mapa em canvas 2D), `game/js/mapa_celular.js` (aparelho, tela inicial, app Mapa, marcações, fundo
borrado, trava de movimento), `tools/mapa/gerar.mjs` (gera `docs/mapa`), `test/mapa/{mapa.js,video.js,rodar.sh}`.
**Ganchos mínimos:** `items.js` (item `celular`, kit inicial), `icons.js` (desenho do item), `invui.js` (atalho/USAR abre), `main.js` (5 linhas).

**⚠️ PRIVADO — `docs/mapa/` não deve ir para o artifact publicado** (o dono pediu "só eu tenha esse mapa"). Números e zonas não estão
gravados em `game/`; só aparecem com `?revisao=1` (calculados na hora; `mapa_dados.js` nem é baixado sem isso).

### Implementado e testado ✅
- **Celular:** vem no kit inicial (save antigo ganha um, uma vez); abre/fecha pelo atalho da barra (o mesmo atalho fecha), USAR na ficha,
  tecla M (PC), toque no minimapa (ícone no canto), botão ✕ (44 px) e Esc. Animação curta de subir/descer (320/220 ms, CSS).
- **Com o celular aberto:** jogo continua atrás; anda a 45%, não ataca/mira/pula/corre/recarrega; zumbis continuam atacando (vida caiu de
  100 para 37 na foto do Redmi). ATACAR/mira/pílula escondidos; no celular sobra ≥ 200 px à esquerda para o joystick.
- **Fundo borrado barato:** resolução do jogo cai para 0,4 × (≈ 84% menos pixels; Redmi 343.089 → 54.793 px) + `filter: blur(3px)` no
  canvas (CSS, sem passe extra no WebGL); resolução dinâmica travada enquanto aberto; tudo volta ao fechar.
- **App Mapa:** ruas (principais em amarelo), prédios, rios, praça, mato/gramado do chão, nomes de rua; seta amarela = posição e direção
  real do jogador (conferido por pixels, com teleporte e com yaw 0/90°); zumbis a até 90 m; zoom (+/−, pinça, roda) e arrastar; botão de
  voltar a seguir; escala e N. Desenho do mapa: 0,2–0,4 ms por quadro (até ~15 por segundo).
- **Tela inicial** com registro de apps (`registrarApp`); hoje só o Mapa. Nenhum app falso ou "em breve".
- **Marcações (todos):** segurar ~0,55 s no mapa → nome (até 40 letras), 5 ícones, 6 cores; tocar (ou segurar) numa marcação edita/apaga;
  até 50; salvas em `pz_marcadores_v1` (try/catch, versão, limpeza de dados inválidos); texto só por `textContent` (teste com `<b>`);
  aparecem na bússola e no minimapa. Digitar no campo não move o jogador. Esc fecha só o editor.
- **Teclado virtual:** editor fica dentro da área visível (`visualViewport`), com o resto rolando dentro dele (teste com tela de 170 px).
- **Modo de revisão privado (`?revisao=1`):** números dos prédios (2060, ordem de leitura em faixas de 40 m) e 172 zonas com contorno e
  legenda; botões # e Z; tocar mostra prédio/zona. Cálculo no navegador 258 ms (Redmi), 882 ms (PC Q1 com máquina carregada). Iguais nas duas cargas e iguais a `docs/mapa`.
- **Documentos (`docs/mapa`, privados):** `MAPA_NUMERADO.jpg` (3,6 px/m), `MAPA_REGIAO_A1…C3.jpg` (5,5 px/m), `ZONAS.md` (172 zonas,
  686.176 m²: mato 28 · gramado 59 · terra 84 · pavimento 1; com vértices), `PREDIOS.md`, `zonas.json`, `predios.json`, `LEIA.md`,
  `RECOMPENSAS_PROPOSTA.md` (**só proposta; nada implementado**).
- **Bugs achados pelos testes e corrigidos:** (1) soltar o dedo depois de segurar apertava Apagar/Salvar do editor que abria embaixo do
  dedo (b38de1e); (2) editor passava da tela com teclado (612891e); (3) Esc no campo de texto fechava o celular inteiro.
- **Testes** (um por vez, logs em `test/mapa/out/suite/`, fora do git):
  - `test/mapa/mapa.js` (abrir/fechar, fundo, seta = posição real, zoom/arrastar, tela inicial, marcações, teclado simulado, modo normal
    sem números/zonas, custo, revisão estável em 2 cargas = docs): **Redmi 47/0**, **iPhone 14 41/0** (sem a parte de revisão),
    **PC 46/0**; 0 erros de console. Números iguais nas duas cargas e iguais a `docs/mapa` (2060 prédios, 172 zonas).
  - Regressões da HUD e afins (todas na versão final do código do jogo): fumaça Q0 18/0 · f1 Redmi 36/0 · f1 iPhone 36/0 · f2 PC 14/0 ·
    f3 iPhone 3/0 · d1 Q0 sem falhas · d2 Redmi sem falhas · e1 Q0 30/0 · e2 Redmi sem falhas · a6 Redmi sem falhas · c2 Redmi sem falhas ·
    hud2 Redmi 40/0 · grade 20/0 · mãos V2 Q0 Redmi tudo OK · armas2 Redmi tudo OK.
  - **Testes ajustados por mudança de regra (kit agora tem o celular, 6 espaços), não por bug:** d1 e e1 (contagem do kit), hud2 (o celular
    vai para o canto antes do teste do taco em pé), armas2 (a pistola com silenciador pode ficar girada, 2×3 = 3×2). d1 também espera a
    recarga começar (com quadro lento o tiro caía no meio dela).
  - Rodadas que **não contam** (repetidas depois): 4 reinícios do contêiner, um limite de tempo da tarefa, o Chrome do PC morto por falta
    de memória duas vezes no desenho sincronizado (o teste do PC agora mede só o rAF), screenshot do e2 que estourou 30 s com carga 11.
    Desde o fim, todos os testes de navegador rodam com a trava `flock /home/user/palhoca-z-backups/.navegador.lock` (um por vez na máquina).

### Números (SwiftShader, máquina carregada — compare entre si)
- Desenho do jogo sincronizado (render + leitura de 1 pixel, mediana de 8): **Redmi fechado 911 ms → aberto 539 ms** (−41%); iPhone 912 →
  718 ms. Só desfoque CSS sem baixar a resolução: 976 ms (não economiza) — por isso o modo escolhido é "baixa + CSS".
- fps por requestAnimationFrame no SwiftShader (~5) não diz nada sobre o celular real; não foi usado como critério.

### Implementado sem teste / não testado 🟡
- Celular físico (Redmi/iPhone): só emulação. Teclado virtual real (só simulado por tamanho de tela). Custo real do `blur` CSS na GPU do Redmi.
- Mão segurando o celular: **não existe** (pedido: sem mãos por enquanto).

### Fraquezas honestas
- Zonas são aproximação feita do chão do jogo (grade de 2 m) e dos dados do mapa: podem incluir quintais e cantos que não são "vazios".
- No celular, o botão ✕ fica por cima do canto do minimapa.
- Com quadros muito lentos (SwiftShader carregado) um toque curto pode virar "segurar"; agora isso abre a edição em vez de criar outra.
- Nas rodadas sob carga alta houve 2 falhas que não se repetiram (toque no app Mapa não abriu e a recarga `?revisao=1` não chegou ao jogo
  em 400 s); com diagnóstico novo no teste, passaram nas rodadas seguintes. Causa não confirmada.
- No PC (qualidade 1, SwiftShader) 9 desenhos seguidos com leitura de pixel levaram o Chrome a ~6 GB e ele foi morto por falta de memória
  (2 vezes); no Redmi/iPhone (Leve) não aconteceu. Não é o caminho normal do jogo; causa não investigada.
- O vídeo é feito de capturas (não é tempo real).

### Onde a mão vai entrar depois
`MapaCelular.poseMao(estado, t)` (vazio hoje) é chamado a cada quadro com `estado` = `abrindo/aberto/fechando/fechado` e `t` de 0 a 1
(durações `ABRIR_MS`/`FECHAR_MS`). A tela do celular é um canvas (`inst.mapa.cv`) e pode virar `CanvasTexture` num modelo 3D na mão.

### Mídia
- `docs/mapa/CELULAR_REDMI.jpg`, `CELULAR_PC.jpg`, `REVISAO_REDMI.jpg` (privado), `MAPA_NUMERADO.jpg` e `MAPA_REGIAO_*.jpg` (privados),
  `CELULAR.mp4` (69 capturas do Redmi no SwiftShader a 4 quadros/s, 17 s; não é tempo real).
- Refazer docs: `NODE_PATH=$(npm root -g) node tools/mapa/gerar.mjs`. Suíte: `bash test/mapa/rodar.sh [nomes]`.

### Próximo (aguarda autorização)
Mão segurando o celular; decorar as zonas vazias; teste no Redmi físico; recompensas (exige multiplayer e servidor — ver proposta).

## 10as. Celular 3D na mão — mapa-v2 (branch `mapa-v1`, worktree `/home/user/palhoca-z-mapa`, porta 8963, 2026-12-09) — **não publicada**
Pedido (usuário, pelo coordenador): "celular igual do GTA … na mão do personagem mesmo", mais longe; print de referência (não copiado).
Mesmo conteúdo do mapa-v1 (mapa, marcações, modo de revisão privado); **só o aparelho mudou**.
Restauração: tag `restauracao-pre-mapa-v2` + `/home/user/palhoca-z-backups/restauracao-pre-mapa-v2.tgz`. Final: tag **`mapa-v2`** (+ `.tgz`).
**Créditos: 0.** Sem dependências novas, sem imagens (tudo procedural). `map.json`, `ground.jpg` (md5 fe60f725…), dia/noite, zumbis,
destruição, física/setores, LOD: sem mudança. **Não edita** `maos.js`, `player.js`, `armas*`, `visao.js`, `corpo.js`.

**Arquivos:** novo `game/js/celular3d.js` (modelo, pose, mão, raio de toque); `game/js/mapa_celular.js` reescrito (tela em canvas, tela
inicial, app Mapa em retrato, toque); `test/mapa/{mapa.js,video.js}` refeitos; novos `test/mapa/ver_cel.mjs` (visualizador rápido da
mão + aparelho, sem a cidade) e `test/mapa/capturas.js`. `main.js`, `items.js`, `icons.js`, `invui.js`: sem mudança desde a mapa-v1.

### Implementado e testado ✅
- **Aparelho 3D genérico** (sem logo/nome/ícone real): corpo prata extrudado de cantos redondos com chanfro, botões laterais, câmera de
  trás, vidro com a tela; câmera de pontinho e alto-falante desenhados na tela. ~346 triângulos, 1 textura de canvas 400×860.
- **Na mão direita, no canto de baixo à direita**, em pé, inclinado (topo ~11° para a esquerda e mais longe); desenhado na cena das mãos
  (`vmScene`/`vmCam`, depois do `clearDepth`): **não atravessa paredes**. A arma some enquanto ele está na mão; a mão esquerda fica solta
  embaixo (relógio à vista). Altura na tela **na mão: 42,8%** (Redmi, iPhone e PC); **com o Mapa aberto chega mais perto: 60,3%**
  (legibilidade; medido no Redmi deitado); com o editor de marcação aberto volta para a mão.
- **Mão:** dedos por trás e na borda esquerda, polegar por cima da tela; **o polegar desce a cada toque**. Animação de tirar do bolso
  (350 ms) e guardar (260 ms); balança com o passo e com a respiração (mesma fase do balanço dos ombros).
- **Tela inicial** (tema escuro, nossa versão): relógio grande, dia/fase, cartões arredondados (título, subtítulo, ícone redondo desenhado
  à direita); só apps reais (Mapa). Barra de status (hora, sinal, bateria), barra de baixo (volta ao início).
- **App Mapa em retrato** desenhado no canvas da tela: botões redondos ‹ voltar, +, −, centralizar; N; escala; dica; na revisão # e Z,
  legenda e texto do prédio/zona. Desenho da tela inteira: 0,2–0,4 ms; no máximo ~15 por segundo e só quando muda.
- **Toque no aparelho** (camada invisível `#celToque` em cima do aparelho → raio da câmera das mãos contra o plano do vidro → px da tela):
  tocar cartões e botões, arrastar, pinça, segurar 0,55 s para marcar, tocar no alfinete para editar; PC: mouse e roda em cima do aparelho.
  Segurar também conta se o dedo sai depois de 0,55 s sem mexer (quadro lento atrasa o cronômetro).
- **M, barra rápida, ficha (USAR), minimapa, ✕ (44 px, ao lado do aparelho) e Esc** continuam abrindo/fechando.
- **Fundo nítido por padrão** (sem baixar a resolução, sem filtro). Opção só de comparação `FUNDO_CEL = 'leve'`: desfoque CSS leve na
  periferia com um furo no aparelho (`docs/mapa/CELULAR_V2_FUNDO.jpg`).
- **Testes** (trava global `flock`, um por vez; logs em `test/mapa/out/suite2/`, fora do git):
  - `test/mapa/mapa.js`: **Redmi 52/0 · iPhone 14 46/0 (sem revisão) · PC 52/0**, 0 erros de console. Toques feitos em pontos
    projetados do aparelho 3D (`cel3d.pontoCliente`), tamanho na tela, canto, espaço do joystick (x 604 px), fundo nítido, 45% de
    velocidade, seta = posição real, marcações, teclado simulado, revisão estável em 2 cargas = docs/mapa.
  - Regressões (código final): fumaça Q0 18/0 · f1 Redmi 36/0 · f1 iPhone 36/0 · mãos V2 Q0 Redmi tudo OK · f2 PC 14/0 · f3 iPhone 3/0 ·
    d1 Q0 sem falhas · d2 Redmi 17/0 · e1 Q0 29/0 · e2 Redmi 10/0 · a6 Redmi 20/0 · c2 Redmi 4/0; 0 erros de console. hud2, grade e armas2
    **não foram rodados de novo** (inventário/kit/invui sem mudança desde a mapa-v1, onde passaram).
  - Capturas `test/mapa/capturas.js` (Redmi e PC) e vídeo `test/mapa/video.js` (85 capturas, 5 quadros/s, 17 s; não é tempo real).
- **Custo** (desenho sincronizado, mediana; SwiftShader carregado): Redmi fechado 579/532 ms → aberto nítido 554 ms (opção leve 541 ms);
  iPhone 470/438 → 442 ms. O aparelho 3D não pesa de forma mensurável aqui. (A mapa-v1 economizava baixando a resolução do fundo; a v2
  não economiza, por pedido: fundo nítido.)

### Ajustado durante o trabalho
- Pegada da mão: as pegadas do Blender (`carregador`, `segura`, `concha`, `curativo`) fechavam os dedos na frente da tela. A mão agora é
  posta direto no frame do aparelho (`MAO_CEL`: direção dos dedos, para onde olha a palma, ponto do punho) com os dedos de `segura`;
  medido no visualizador que, na mão V3, a palma olha para +Y do osso da mão.
- Teste: no SwiftShader (~1 s por quadro) o primeiro movimento de um arrasto pode chegar depois dos 0,55 s e virar "segurar" (abriu o
  editor e o teste seguinte falhou na 1ª rodada). O teste agora registra (`AVISO`) e fecha o editor; nas rodadas finais não aconteceu.
- Teste: a resolução dinâmica pode mudar sozinha durante o teste (1 → 0,8); a checagem de "fechar" compara com a resolução atual do jogo.

### Para o merge com as mãos (outro agente)
`celular3d.js › Celular3D._mao` usa só: `Maos.pegadaFogo` (trocado e devolvido na mesma chamada), `Maos.o` (neutro durante a chamada),
`Maos.atualizar(P, modelo, 2, visao)` chamado **depois** do Player (sobrescreve os ossos do quadro), `Maos._alvos.D` (p, q, f[60];
polegar = quaternions 48–59), `Maos._S.D`, `Maos._braco3`/`_braco`, `Maos.ossosList[].updateMatrix()`, `Maos.v3`. Se algum desses mudar
de nome/forma, só `_mao()` precisa de ajuste. A pegada é uma **entrada nova isolada** (`PEGADA_CEL`/`MAO_CEL` em `celular3d.js`);
nada em `maos.js` foi editado.

### Implementado sem teste / não testado 🟡
- Celular físico (só emulação); toque real com o polegar; teclado virtual real.

### Fraquezas honestas
- Texto da tela inicial pequeno na pose "na mão" (título do cartão ≈ 7 px CSS no Redmi: 13,5 px lógicos × 168/344); por isso o Mapa chega mais perto.
- Botões do mapa na tela do aparelho ficam com ~24 px de diâmetro na pose de perto (abaixo de 44 px); a área de toque é um pouco maior
  que o desenho.
- No PC (tela do teste 640×360) o aparelho de perto cobre os atalhos 5–6 da barra rápida.
- Com o desfoque leve (opção), o desfoque também pega a HUD da periferia.
- A captura `Redmi_aberto.png` de uma das rodadas saiu preta (quadro em branco do SwiftShader no meio do teste); as outras capturas
  da mesma rodada estão normais. Não investigado.
- O vídeo é feito de capturas (não é tempo real).

### Mídia (docs/mapa, privado)
`CELULAR_V2_REDMI.jpg` (fechado / tela inicial / mapa / marcação), `CELULAR_V2_PC.jpg`, `CELULAR_V2_ANTES_DEPOIS.jpg`,
`CELULAR_V2_FUNDO.jpg` (nítido × leve), `CELULAR_V2.mp4`.

### Próximo (aguarda autorização)
Teste no Redmi físico; ajuste fino da pose com o usuário; decorar zonas; recompensas (proposta).

## 10at. Celular 3D — mapa-v3: no meio, duas mãos parado / uma andando, fundo levemente borrado, tela nítida (branch `mapa-v1`, worktree `/home/user/palhoca-z-mapa`, porta 8963, 2026-12-09) — **não publicada**
Pedido (usuário, pelo coordenador): fundo levemente borrado por padrão sem borrar a HUD; celular no meio da tela sem cobrir a barra rápida
nem botões; parado = duas mãos, andando = uma mão (a esquerda solta e desce), transições suaves (~0,25–0,4 s) sem "stop motion"; letras
e botões maiores; arrasto não virar "segurar". Adendo: tela do aparelho nítida (≥ 1 texel por pixel físico, anisotropia máxima, sRGB,
fonte em pixel inteiro), borrão nunca no celular nem nas mãos, conferir se a resolução reduzida do jogo (Leve) borra o celular.
Restauração: tag `restauracao-pre-mapa-v3` + `/home/user/palhoca-z-backups/restauracao-pre-mapa-v3.tgz`. Final: tag **`mapa-v3`** (+ `.tgz`).
**Créditos: 0.** Sem dependências novas. `map.json`, `ground.jpg`, dia/noite, zumbis, destruição, física/setores, LOD: sem mudança.
**Não edita** `maos.js`, `player.js`, `armas*`, `visao.js`, `corpo.js`, `main.js` (a pose das duas mãos fica isolada em `celular3d.js`).

**Arquivos:** `game/js/celular3d.js` (pose no meio, duas mãos/uma mão, canvas HD, caixa das mãos, densidade), `game/js/mapa_celular.js`
(borrão entre o canvas e a HUD com furo, limite da barra rápida, letras/botões maiores, segurar em 2 etapas, fonte em pixel inteiro),
`game/js/mapa_desenho.js` (só arredonda o tamanho das fontes para pixel inteiro); testes `test/mapa/{mapa.js,capturas.js,video.js,ver_cel.mjs}`.

### Implementado e testado ✅
- **Posição:** centro horizontal da tela, logo acima da barra rápida (a borda de cima da `#hotbar` é medida a cada 0,5 s e quando a altura
  da tela muda → `cel3d.limiteBaixo`). Altura na mão 38,8% (Redmi) / 38,5% (iPhone); com o Mapa chega mais perto (58%). Teste mede a
  sobreposição com `#hotbar`, `#bInv`, `#bMenu`, `#mm` e os botões de ação visíveis: **0 px** no Redmi, iPhone e PC (na v2 cobria os
  atalhos 5–6 no PC).
- **Parado = duas mãos** (`MAOS2_CEL`: cada mão na lateral de baixo, dedos por trás, polegares na borda da tela); **andando = uma mão**
  (`MAO_CEL`; a esquerda volta à pose solta de `maos.js` baixada 24 cm para fora da vista, `BAIXA_E`). Troca por rampa de `TROCA_S` = 0,38 s
  passada por smoothstep (medida no teste: soltar 0,333 s, segurar 0,333 s, a partir do limiar); balanço do passo suavizado (`hsC`, entra
  e sai devagar); histerese parado/andando (0,12/0,2); dt limitado a 0,1 s por quadro. A esquerda só entra quando o aparelho já saiu do
  bolso. O polegar do lado tocado desce no toque (esquerdo se tocar na metade esquerda, com as duas mãos).
- **Sem salto de pose** (teste simula o laço a 60 e a 10 quadros/s, parado → andando → parado, e mede o maior passo por quadro):
  60 q/s mão D 1,4 mm, mão E 20 mm, aparelho 1,2 mm, giro 0,010 rad; 10 q/s mão E 109 mm (limites: mão 1,5 m/s, aparelho 0,6 m/s,
  giro 3 rad/s → passo proporcional ao tempo do quadro). Vídeo do jogo de verdade: maior passo do aparelho 2,4 mm por quadro (30 q/s).
- **Fundo levemente borrado por padrão** (`FUNDO_CEL = 'leve'`): `#celVinheta` (backdrop-filter blur 2,2 px) logo depois do canvas do jogo,
  z-index 1, abaixo de `#touch` (2) e `#hud` (3) → **só o mundo 3D borra**; HUD sem filtro (testado). Máscara = elipse transparente em
  volta do aparelho + punhos + braços (`caixaMaos`, só a parte dentro da tela) → o borrão não pega celular nem mãos (testado: cantos da
  caixa dentro do furo). Opção `'nenhum'` continua para comparação.
- **Nitidez (adendo):** o jogo desenha com razão de pixels < devicePixelRatio (Redmi: 1 × dpr 2,75) e isso borrava a tela (v2: 1 pixel do
  jogo por px CSS). Agora o aparelho fica na camada 1 (a câmera das mãos do jogo só vê a camada 0) e é desenhado num **segundo
  WebGLRenderer em canvas próprio `#celHD`** do tamanho do aparelho (+22%/8% de folga) × devicePixelRatio, recortando a mesma vista
  (`setViewOffset`), por cima do borrão e por baixo da HUD; as mãos também são desenhadas nele (o polegar fica na frente da tela). Sem WebGL
  extra → volta para o canvas do jogo. Textura: anisotropia = máximo do renderer (16 no teste), mipmaps + LinearMipmapLinear, sRGB;
  canvas da tela com K = 2,5–4 conforme tamanho × dpr; fontes em pixel inteiro (tela e mapa).
  **Densidade medida (texels da tela por pixel físico):** Redmi 2,09 na mão / 1,42 perto · iPhone 14 2,23 / 1,51 · PC (dpr 1) 6,3 / 4,28.
  Recorte 1:1 antes × depois: `docs/mapa/CELULAR_V3_NITIDEZ.jpg`.
- **Letras e botões maiores:** tela inicial (px lógicos: relógio 40→48, título do cartão 13,5→19, subtítulo 9,5→12,5, data 10,5→13, barra de status 9,5→11); botões do mapa raio
  desenhado 26 e de toque 36 px lógicos → **área de toque na tela: Redmi 45–47 px, PC 42 px, iPhone 39–40 px** (v2: ~24 px).
- **Arrasto não vira "segurar":** o cronômetro de 0,55 s só marca; a confirmação roda **quatro quadros** depois (`requestAnimationFrame`;
  ~130 ms a 30 q/s), quando o navegador já entregou os movimentos do dedo (vêm alinhados ao quadro), e só abre a marcação se nenhum
  movimento chegou (nem nos últimos 110 ms). Soltar parado depois de 0,55 s também conta como segurar. Novo teste
  `test/mapa/arrasto.js` (8 arrastos no Redmi emulado, linha do tempo baixo/move/cima): com 2 quadros 1 de 8 virou "segurar" (o 1º
  movimento chegou 3,5 s depois do toque, quadros de ~1,5 s); com 4 quadros **8/8 OK**. O `mapa.js` também confere (arrasto não abre o
  editor; segurar parado abre).
- **Testes** (trava global `flock`, um por vez; logs em `test/mapa/out/suite3/`, fora do git):
  - `test/mapa/mapa.js` no código final: **Redmi 64/0 · iPhone 14 58/0 (sem revisão) · PC 64/0**, 0 erros de console. Novos itens:
    centro da tela, sobreposição com barra rápida/botões (0 px), borrão só no mundo (ordem no DOM e z-index; HUD sem filtro), furo cobre
    aparelho e mãos, canvas HD por cima do borrão, duas mãos parado, transições sem salto (60 e 10 q/s), duração da troca, densidade
    ≥ 1 texel/px (na mão e perto), botões do mapa ≥ 38 px na tela, arrasto não abre o editor, custo com o HD.
  - `test/mapa/arrasto.js` (Redmi): 8/8.
  - Regressões (rodadas com o código desta etapa antes do último ajuste do "segurar", que só mexe no toque longo do mapa): fumaça Q0 18/0 ·
    f1 Redmi 36/0 · f1 iPhone 36/0 · f2 PC 14/0 · f3 iPhone 3/0 · d1 Q0 27/0 · d2 Redmi 17/0 · e1 Q0 29/0 · e2 Redmi 10/0 · a6 Redmi
    20/0 · c2 Redmi 4/0; 0 erros de console. hud2, grade, mãos V2 e armas2 não foram rodados de novo (inventário/kit/maos.js sem mudança).
  - Capturas `test/mapa/capturas.js` (Redmi) e vídeo `test/mapa/video.js` (210 quadros de jogo a 1/30 s).

### Para o merge com as mãos
Além do que a §10as lista, `_mao()` agora usa também `Maos._alvos.E` (p, q, f) e `Maos._S.E` (mão esquerda segurando) e chama
`_braco3` para as duas mãos. Nada em `maos.js` foi editado. O aparelho e as mãos também são desenhados no canvas `#celHD` (camada 1 +
0 da `vmScene`); o jogo continua desenhando a camada 0.

### Custo (SwiftShader, máquina dividida; medir no aparelho real)
Rodada final, desenho sincronizado do jogo (mediana) e intervalo entre quadros (rAF, referência ruidosa):
| aparelho | fechado: jogo / rAF | aberto c/ borrão: jogo + **canvas HD** / rAF | aberto sem HD (referência) rAF |
|---|---|---|---|
| Redmi | 665 (2ª: 564) ms / 171 ms | 545 + **39** ms / 293 ms | 205 ms |
| iPhone 14 | 601 (2ª: 591) ms / 216 ms | 617 + **35** ms / 263 ms | 195 ms |
O desenho do canvas HD custa 35–39 ms (≈ 7% do desenho do jogo aqui); no rAF o aberto com HD fica 60–90 ms acima do aberto sem HD
(desenho + composição de 2 canvas WebGL pela CPU no SwiftShader). Rodadas anteriores: +55–60 ms. v2 (sem HD): fechado 148 → aberto
162–175 ms. Num celular com GPU o custo esperado é bem menor (~0,3 Mpx de desenho a mais, ~350 triângulos + mãos), mas **não foi medido
em aparelho real**. Se pesar: reduzir a folga da caixa HD (hoje +22%/+8%) ou desenhar o HD a cada 2 quadros.

### Fraquezas honestas
- iPhone: botões do mapa com 39–40 px de área de toque (meta 44): o aparelho de perto tem ~190 px de largura nessa tela; aumentar mais
  tomaria o meio do mapa (uma tentativa com 38 px lógicos fez um arrasto começar no botão −).
- Na pose de duas mãos os polegares ficam na borda da tela (não no meio): com o punho mais à frente a mão passa para a frente do vidro
  (o z do punho é sensível, ~4 mm). O toque do polegar com as duas mãos é sutil.
- As mãos fora da caixa HD continuam na resolução do jogo (emenda de resolução nos braços, pouco visível).
- Teste: em 2 rodadas (iPhone e Redmi) "✕ fecha" falhou com 2 falhas em cascata. Diagnóstico `DIAG_X` mostrou a causa: o **jogador
  morreu** no meio do teste (zumbis novos chegam durante os ~6–9 min do SwiftShader; tela de fim por cima). Não é do celular. O teste agora
  desliga o dano (`player.hurt`) e enche a vida antes do ✕.
- Teste: um arrasto que começava a ~1,7 px lógicos da área do botão − às vezes começava NO botão (o aparelho oscila com a respiração entre
  medir o ponto e tocar) e não movia o mapa. O arrasto do teste agora começa longe dos botões.
- O vídeo é "tempo de jogo": o relógio do jogo é virtual (1/30 s por quadro, uma captura por quadro) porque o SwiftShader não faz 30 q/s;
  as animações aparecem na velocidade real, mas não é tempo de relógio da máquina.

### Implementado sem teste 🟡
- Celular físico (Redmi/iPhone reais): nitidez, custo do segundo canvas WebGL, toque com o polegar.

### Mídia (docs/mapa, privado)
`CELULAR_V3_REDMI.jpg` (parado duas mãos / andando uma mão / mapa / marcação), `CELULAR_V3_ANTES_DEPOIS.jpg` (v2 × v3),
`CELULAR_V3_NITIDEZ.jpg` (recorte 1:1 antes × depois), `CELULAR_V3.mp4` (parado → andando → parado, 7 s a 30 q/s de tempo de jogo).

### Próximo (aguarda autorização)
Teste no Redmi físico (nitidez, custo, pegada); ajuste fino da pose das duas mãos com o usuário.

## 10au. Celular 3D — mapa-v4: pegada de verdade das mãos no celular (branch `mapa-v1`, worktree `/home/user/palhoca-z-mapa`, porta 8963, 2026-12-09) — **não publicada**
Pedido (usuário, pelo coordenador): (1) "parece que ele tá de mão aberta segurando o celular": pegada de verdade — parado, duas mãos,
dedos nas laterais e na traseira encostando, polegares sobre o vidro; andando, uma mão, dedos da direita envolvendo a lateral e as costas
(referência GTA). (2) "o dedão que fica na tela está sumindo, perdeu uma parte do dedo": achar a causa real; polegar inteiro, apoiado
sobre o vidro, sem entrar nele. Usar a técnica da armas-v2 (pegada calculada sobre a malha + teste de contato). Transições suaves da v3.
Restauração: tag `restauracao-pre-mapa-v4` (= `mapa-v3`, c46ebd5) + `/home/user/palhoca-z-backups/restauracao-pre-mapa-v4.tgz` (**hardlink**
de `mapa-v3.tgz`: mesmo commit e árvore limpa; o disco da máquina estava cheio, 14 MB livres). Final: tag **`mapa-v4`** + backup
**incremental** (ver "Backup"). **Créditos: 0.** Sem dependências novas. `map.json`, `ground.jpg`, dia/noite, zumbis, destruição,
física/setores, LOD: sem mudança. **Não edita** `maos.js`, `player.js`, `armas*`, `visao.js`, `corpo.js`, `main.js`; nada da armas-v2 foi editado.

**Arquivos:** `tools/mapa/pegada_celular.py` (novo, gerador), `game/js/celular_pegada.js` (novo, GERADO: 4 poses), `game/js/celular3d.js`
(aplica as poses; caixa do canvas HD cobre dedos/polegares), `test/mapa/contato_cel.mjs` (novo), `test/mapa/{rodar.sh,video.js,capturas.js,ver_cel.mjs}`.
Entregas em `docs/mapa` (privado): `CELULAR_V4_MAOS.jpg` (closes antes × depois com as medidas), `CELULAR_V4_REDMI.jpg` (quadro do jogo no
Redmi), `CELULAR_V4_MAOS.mp4` (vídeo curto: parado, toque direito, toque esquerdo, andando, toque andando, parou).

### Causa real do "dedão sumindo" (medida, não suposição)
O teste novo mediu a v3 (código da tag `mapa-v3`): **0 % do polegar visível** (falanges do meio e da ponta) em todos os casos. Na v3 os
dedos vinham da pose genérica `segura` (pegada da lata, polegar que dá a volta no objeto): o polegar dobrava **para trás do aparelho**, e o
que aparecia na borda era só a base dele — o resto ficava escondido pelo corpo do celular. Não era o canvas HD, nem o borrão, nem o near
plane (polegar a 26–34 cm da câmera; near 1 cm). Os dedos também não encostavam (indicador a 28–30 mm, médio a 8 mm) e a palma entrava
4 mm no aparelho; andando, uma falange atravessava o aparelho inteiro.
Problema secundário achado no caminho: com o polegar sobre o vidro, ele passa da folga fixa do canvas HD (+22 %) em até 26 px → a parte de
fora era desenhada só no canvas do jogo (resolução menor). Corrigido (abaixo).

### Implementado e testado ✅
- **Gerador `tools/mapa/pegada_celular.py`** (Blender, mesma máquina da armas-v2.2: começo de `tools/maos3/f_poses.py` — malha `alto`,
  ossos, `dedo()` que fecha junta por junta até encostar, `polegar()` que leva a polpa a um alvo sem atravessar). Cópia mínima da
  `tools/armas2/pegadas.py` (documentada no arquivo): `guarda_pose`, `q_jogo`, `col`, `relat`, `afasta_posada`. O aparelho é a forma
  EXATA do `celular3d.js` (DIM: retângulo de cantos redondos extrudado com borda arredondada) como distância com sinal analítica + botões
  laterais e câmera de trás. Uso: `MAOS3_TRAB=<scratchpad>/maos3 <scratchpad>/bpyenv/bin/python -I tools/mapa/pegada_celular.py`.
  - **Aparelho fino:** o celular tem 8,2 mm; os anéis de vértices de uma falange ficam a ~4 mm um do outro e o otimizador achava um
    "túnel" (falange atravessando o aparelho inteiro sem nenhum vértice dentro; a ponta aparecia na frente do vidro). `folgas()` passou a
    medir também o eixo de cada falange (amostras a cada ~1 mm, menos 80 % do raio). O teste do navegador mede o mesmo.
  - **Folga de 1,2 mm** (os dedos fecham até ~1,2 mm, não −0,6 mm como nas armas): a pele do jogo entra ~2 mm a mais que a pele linear do
    Blender (medido no navegador).
  - Poses (+ H = aparelho na mão; punho = aparelho · H⁻¹; esquerda = espelho de H): `cel_duas` (parado: palma atrás da metade de baixo,
    θ = 38°, dedos subindo pelas costas na diagonal, pontas dobrando na lateral do outro lado/no topo; polegar dando a volta na borda até
    o vidro, polpa 3 mm acima), `cel_duas_toque` (polpa no vidro), `cel_uma` (andando: aparelho na palma, θ = 52°, dedos atravessando as
    costas, pontas na lateral esquerda), `cel_uma_toque`. Escolhidas numa varredura (θ 15–85°, centro, canto na palma, inclinação):
    as outras deixavam o mínimo no ar, dedos dando a volta para a frente do vidro ou atravessando.
  - Folgas no Blender (mm; negativo = entra): parado indicador/médio/anelar/mínimo nas pontas 1,1/1,2/1,1/1,1, eixos a ≥ 6,8 mm fora;
    andando 1,2/1,2/4,0/1,2. Polegar parado: ponta 4,5 mm acima do vidro (repouso) → 0,6 mm (toque).
- **`celular3d.js`:** `_mao()` põe o punho direito = aparelho · H⁻¹ (uma mão ↔ duas mãos pela mesma rampa `w2` da v3), dedos = quaternions
  das poses misturados osso a osso (mesmo hemisfério); esquerda = espelho de H da pose de duas mãos, entrando com `wE` da v3 (`BAIXA_E`
  quando solta). Toque: os dedos do polegar que toca vão da pose de repouso para a de toque com `toqueT` (esquerdo se tocar na metade
  esquerda com as duas mãos). Removidos `MAO_CEL`, `MAOS2_CEL`, `_frame`, `_polegar` (ajuste à mão da v3). Sem mãos V3.1 (`poseQ`
  falso) os dedos ficam como o `maos.js` montar (só os punhos mudam).
- **Canvas HD:** a caixa (`caixaHDCliente()`) agora é aparelho + 22 %/8 % **unido** aos ossos dos dedos e polegares que seguram (com raio),
  então o polegar inteiro é desenhado no canvas HD (antes saía até 26 px).
- **Teste `test/mapa/contato_cel.mjs`** (cena leve com `player.js`/`maos.js`/`celular3d.js` reais; Redmi 873×393; trava global):
  casos parado, andando, tocando com o polegar direito, tocando com o esquerdo, andando tocando. Mede (pele do jogo com skinning na CPU ×
  malha do aparelho): contato palma e indicador/médio/anelar/mínimo ≤ 5 mm (médio, anelar e mínimo obrigatórios), nenhum vértice > 3 mm
  dentro, **polegar ≤ 0,5 mm dentro**, **eixo de nenhuma falange dentro do aparelho**, **área visível do polegar ÷ área esperada ≥ 97 %**
  (polegar desenhado sozinho × com tudo na frente, por contagem de pixels), polegar inteiro dentro da caixa do canvas HD e ≥ 2 cm do near.
  | caso | v3 (antes) | v4 (depois) |
  |---|---|---|
  | parado | FALHA: médio 7,8 mm, palma entra 4,1 mm, polegar visível 0 % | OK: contatos 0–1,3 mm, entra 0,8 mm, polegar 100 % |
  | andando | FALHA: médio 8 mm, entra 3,9 mm, falange atravessa, polegar 0 % | OK: contatos 0–3,5 mm, entra 0,7 mm, polegar 100 % |
  | tocando (D / E) | FALHA (iguais ao parado) | OK: polegar 99,8 % (o resto é a polpa encostada no vidro) |
  | andando tocando | FALHA | OK |
  Fotos de cada caso (`<caso>_olho.png`, `<caso>_costas.png`) e `contato.json` em `test/mapa/out/contato_cel/` (fora do git).
  `DBG_POL=1` pinta o polegar; `TRANSP=1` deixa o aparelho transparente; `VISTAS=olho,costas,lado`.
- **Transições:** as mesmas da v3 (rampa 0,38 s + smoothstep). Vídeo do jogo (Redmi, relógio virtual de 1/30 s, 205 quadros): maior passo
  do aparelho 2,8 mm/quadro; punho esquerdo variando suave (sobe e desce em ~0,4 s, pico de 4 cm/quadro no meio da troca, sem salto).
- **Testes** (trava global `flock`, um por vez; logs em `test/mapa/out/suite4/`, fora do git), no código final:
  `contato_cel` **5/5 OK** · `mapa.js` **Redmi 64/0 · iPhone 14 58/0 · PC 64/0** · `arrasto.js` (Redmi) **8/8** · 0 erros de console.
  **Não rodados** nesta etapa (pedido do usuário pelo coordenador: ele testa o resto pessoalmente): fumaça, f1 Redmi/iPhone e as outras
  regressões. Nada da HUD foi mexido.

### Backup
O disco da máquina (compartilhada) estava cheio (14–120 MB livres; o `.tgz` completo tem ~430 MB). `restauracao-pre-mapa-v4.tgz` é hardlink
de `mapa-v3.tgz` (mesmo commit). `mapa-v4` foi salvo como **incremental**: `mapa-v4.bundle` (git bundle `mapa-v3..mapa-v4`) + `mapa-v4.tgz`
só com os arquivos que mudaram desde a `mapa-v3`. Para restaurar: extrair `mapa-v3.tgz`, depois `git fetch <bundle> mapa-v4` (ou extrair
`mapa-v4.tgz` por cima).

### Fraquezas honestas
- Parado: com as duas mãos os dedos das duas mãos se cruzam **atrás** do aparelho (a mão do jogo tem ~8,5 cm de largura e o aparelho
  7,1 cm; não cabem as duas lado a lado). Da vista do jogador não aparece; as pontas dos dedos de cada mão dobram na lateral do outro lado e
  a ponta do indicador passa um pouco acima do topo, por trás. O mínimo e o anelar encostam (1,1–1,3 mm).
- Mão contra mão não é medida (só mão × aparelho).
- O toque do polegar é curto (`toqueT` cai em ~0,17 s, como na v3): o polegar desce ~4 mm até o vidro.
- Andando, o anelar fica a 3,5 mm (dentro do limite de 5 mm).
- Não medido em aparelho real; `contato_cel` usa a qualidade Leve das mãos (mesma malha do jogo).
## 10as-escala. Escala v1 — campo de visão 90°, andar em passo de gente, pés no piso (branch `escala-v1`, worktree `/home/user/palhoca-z-escala2`, porta 8951, 2026-12-08) — **não publicada**
Pedido do responsável ("a gente parece maior que as casas"), diagnóstico em `escala-diag` (`/home/user/palhoca-z-escala/docs/escala/DIAGNOSTICO.md`).
Autorizado pelo usuário ("Faz os 3"): FOV, velocidade (física do jogador) e pisos. Base: tag `armas-v2` (67b06a5). Restauração: tag
`restauracao-pre-escala-v1` + `/home/user/palhoca-z-backups/restauracao-pre-escala-v1.tgz`. Final: tag **`escala-v1`**. Créditos: 0.
`map.json`, `ground.jpg` (md5 fe60f725…), dia/noite, zumbis, destruição, setores e LOD: **sem mudança**. Nenhum arquivo de mãos/armas mexido.
Commits: 6cc749e (FOV), e61a409 (velocidade), 2b0bd9e (piso), 2c65eda (testes), cf24603 (folhas), 538301e (vídeo), + logs e este registro.

### O que mudou
1. **Campo de visão** (`visao.js`, `corpo.js`, `index.html`, `main.js`): horizontal 100° → **90°** (padrão); vertical mínimo 58° → 40° (antes as telas
   compridas abriam além do escolhido: Redmi 101,8°, celular 2,4:1 106°). Menu → **"Campo de visão" 80 / 90 / 100 / 105**, vale na hora, salvo em
   `pz_fov` (com try/catch). Desfoque lateral 40/54° → 35/47° a 90° (proporcional à opção: 100° ≈ 39/52°). Nariz/ombros do `corpo.js` com o
   **mesmo tamanho na tela de antes** (fator tan(V novo/2)/tan(V antigo/2), ex. Redmi ×0,81). Mãos (câmera própria 65°) e HUD iguais.
2. **Velocidade** (`player.js`): andar 3,8 → **1,8 m/s**; correr 6,8 → **6,0 m/s** (medido em regime antes: 6,73, acima de 6,5). Balanço da câmera
   pela cadência: andar **2,4 passos/s = 0,75 m**, correr 3,3 passos/s; joystick pela metade = metade da velocidade com passos mais curtos.
   Som de passo **em cada pé** (antes 1 som a cada 2 passos). Gravidade, pulo, colisão, zumbis: iguais.
3. **Pés no piso** (`piso.js` novo, `player.js`, `main.js`, `invui.js`): o piso do térreo das casas (placas a 0,10 m + piso em peças 6 mm) e o da
   praça (0,16; deque 0,30) não têm colisor; o jogador ficava 10–16 cm abaixo. Agora o corpo assenta na altura desenhada (consulta numa grade de
   4 m; sobe no máx. 3,5 cm por passo de 1/60 s, como um degrau) e item descartado cai no piso desenhado. **Nenhum colisor novo** (setores e
   destruição intactos). Zumbis continuam no chão físico (sistema protegido) — dentro de casa seguem ~10 cm abaixo do piso, como antes.

### Números medidos (Redmi 873×393 Leve, SwiftShader; `test/escala_v1/out/`)
| Medida | Antes (armas-v2) | Depois (escala-v1) |
|---|---|---|
| FOV horizontal Redmi deitado | 101,8° × 58° | **90° × 48,5°** (opções 80/90/100/105 → 80,0/90,0/100,0/105,0°) |
| FOV iPhone 14 deitado (750×340) | 101,4° × 58° | **90° × 48,8°** (opções exatas) |
| FOV PC 16:9 | 100° × 67,7° | **90° × 58,7°** (opções exatas) |
| Celular 2,4:1 (calculado, não medido) | 106° | 90° |
| Andar (regime, direção livre) | 3,78 m/s, 2,86 passos/s → 1,32 m | **1,80 m/s, 2,40 passos/s → 0,75 m** |
| Correr | 6,73 m/s, 4,87 passos/s → 1,38 m | **6,00 m/s, 3,30 passos/s → 1,82 m** |
| Joystick pela metade | 1,85 m/s | 0,90 m/s (metade), passo 0,47 m |
| Som de passo (andar / correr) | 1,58 / 2,37 por s (1 a cada 2 passos) | 2,38 / 3,16 por s (cada pé) |
| Balanço vertical da câmera | 3,2 cm / 6,7 cm | 3,1 cm / 6,5 cm |
| Olho sobre o piso VISÍVEL — praça | **1,42 m** | **1,58 m** |
| Olho sobre o piso visível — 4 casas | **1,47–1,48 m** | **1,58–1,59 m** |
| Entrar pela porta da casa #1415 | entra; olho fica 1,47 m sobre o piso | entra; câmera sobe ≤ 2,7 cm por passo; olho 1,58 m |
| Item descartado dentro de casa / praça | y = 0 (embaixo do piso) | y = 0,106 / 0,16 (no piso) |
Zumbis (sem mudança): perseguindo 1,35–2,4 m/s, corredor 3,6 (noite ×1,2 → até 2,9 / 4,3). **Correndo (6,0) o jogador escapa de todos;
andando (1,8) não escapa de zumbi perseguindo** (antes andando 3,8 escapava de quase todos). Fôlego sem mudança (≈ 6 s correndo).

### Testes (um por vez, logs em `test/escala_v1/out/suite/`, `bash test/escala_v1/rodar.sh`)
Todos no SwiftShader (sem GPU), um por vez; desde 09/12 01:46 dentro da trava global `flock /home/user/palhoca-z-backups/.navegador.lock`.
Testes cortados por reinício do contêiner foram descartados e refeitos (marcados no `resumo.log`).
| Teste | Resultado |
|---|---|
| `escala_v1` Redmi (novo: FOV, velocidade, passos, olho sobre o piso, porta, item no piso) | **tudo OK (13 OK)** |
| `v1_visao` Redmi Q0 / iPhone Q1 / PC Q2 (90° padrão, menu 80/105/100, lembra após recarregar, mãos 65°) | **tudo OK** nos 3 |
| `maos_v2` Q0 Redmi / Q2 PC | **tudo OK** |
| `maos_v2` Q1 iPhone (2 vezes) | **1 FALHA** nas 2: "mãos seguram Taco, Marreta e Pistola" — a pistola estava invisível no instante da 1ª medida (`escondeVm`, modelo ainda carregando); distâncias do pulso **idênticas à base** (0,079/0,295/0,081); todos os outros testes da pistola OK (troca termina com ela na mão, tiro, recarga). Base armas-v2 passou nessa medida (1 vez). Causa confirmada pela branch armas-v2 (commit 754de1b, "maos_v2 espera o modelo da pistola montar antes de medir"): é o teste, não o jogo; esta etapa não mexe em carregamento nem em mãos/armas. Some ao mesclar. |
| `f1` Redmi / iPhone (HUD celular) | **0 FALHA** nos 2 (após ajuste do teste, abaixo) |
| `f2` PC | 0 FALHA |
| fumaça Q0 | 18 OK / 0 FALHA |
| `d1` / `e1` Q0 | 0 FALHA / 0 FALHA |
| `i1` Q0 (construção) | **8 FALHA — pré-existente**: a base armas-v2 dá as **mesmas 8 falhas** (`out/antes/i1_q0.log`; martelo da mesa 15114 nunca é criado → o resto encadeia). Não é desta etapa. |
| FLU2 Redmi Q0 | código 0; CPU lógica média 2,38 ms (base 2,36), p95 4,0, p99 11,9; parte "jogador" 0,19 ms; 21 chamadas; memória fim 155 MB (carga da máquina 6–11; percurso ~12% menor porque correr é 6,0) |
| Sondas antes/depois (Redmi, iPhone, PC), capturas, vídeo | OK |

**Ajuste de teste (f1):** com os pés no piso, o olho dentro de casa fica 10,6 cm mais alto; o item de teste atrás da porta (a 0,8 m, criado 5 cm *abaixo* do
piso) ficava ~1 cm além do alcance de 2,6 m e a pré-condição "a seleção antiga o alcançaria" falhava. Agora o item nasce a 0,7 m e no piso desenhado
(`G.piso.y`). O comportamento do jogo (porta é o alvo, item intocado) passou antes e depois. Commit b3af58e.
**Mesclagem com armas-v2 (af17b36, já com a v2.1 das mãos):** código mescla sozinho (`index.html`, `corpo.js`, `player.js` sem conflito); só `docs/PROJECT_STATE.md` conflita (as duas branches inserem seção no mesmo lugar — esta virou §10as, a das mãos é §10ar): resolver mantendo as duas.

### Mídia
- `docs/escala_v1/ESCALA_ANTES_DEPOIS.jpg` (Redmi, rua e porta da casa #1415: 101,8° antigo × 90° novo), `FOV_OPCOES.jpg` (80/90/100/105),
  `PISO_ANTES_DEPOIS.jpg` (dentro da casa e praça: antes × depois × depois com 100°), `VELOCIDADE.mp4` (12 s; cima = antes, baixo = depois;
  o jogo foi avançado à mão 1/30 s por quadro, então a velocidade no vídeo é a do jogo, não a do SwiftShader).
- Refazer: `bash test/escala_v1/rodar.sh cap_depois cap_opcoes cap_piso100 video` (+ o mesmo com `RAIZ=<cópia antiga> SONDA_TAG=antes` para
  `cap_antes`/`video`) e `python3 tools/escala_v1/folhas.py`.

### Não testado / limites
- **Celular físico** (Redmi, iPhones): só emulação; o conforto do FOV e a sensação da velocidade só o responsável pode julgar.
- Escadas internas: não medidas de propósito (o piso só levanta o corpo até 0,106 m; degraus têm colisor próprio). Deque do quiosque (0,30) e
  bordas da praça: só pelo código (sobe como degrau), sem teste próprio.
- Zumbis dentro de casa continuam 10 cm abaixo do piso desenhado (chão físico; mexer seria no sistema protegido de zumbis/física).
- Destroços/entulho dentro de casa assentam no chão físico (como antes; só a praça já tinha `chaoVisual`).
- Mudança de jogabilidade: andar não foge mais de zumbi perseguindo (precisa correr). Balanceamento não jogado.
- A opção 105° com nariz: o nariz fica do tamanho de antes (fator 1,06), o desfoque começa em 41°.

### Próximo (aguarda autorização)
Teste no Redmi físico; publicar (o coordenador decide); se o responsável quiser, colisor de verdade no piso (para zumbis/destroços), o que mexe em
setores.

## 11. Última etapa publicada: Etapa 1 — mesas nas casas (v11, tag `versao-11`)
- Decisões do usuário: M1A1 = Bazooka; calibres realistas; carregador e recarga; botão MIRAR contextual; orçamento de destruição no tiro automático sem perder dano; baú = 8 tábuas + martelo (do loot); manter caixas de madeira.
- Resultados: g2 (circulação, régua independente) 0 construções com área inacessível; 301 construções tiveram mesas reposicionadas (313 mesas), todas com canto inacessível antes; 2.027 idênticas. g1 18/18, b2 0 erros, a4 95/84/57 (+1 chamada), b4 ok, d1/e1/d2/f1 ok.
- Limitação: 50 construções têm porta estreita demais para passar com folga (geometria antiga, não alterada).
- **Fluxo de trabalho:** `master` = versão publicada. Etapas novas em branch própria (ex.: `etapa2-loot`) até aprovação; correções da versão publicada vão no `master` e depois entram na branch.
- Próximo: Etapa 2 (loot nas mesas) em desenvolvimento na branch `etapa2-loot`, sem publicar.

## 11b. HUD nova (v10, tag `hud-v1`) — aprovada no Redmi físico (8/8)
- Protótipos aprovados pelo usuário em `docs/hud/` (imagens + `prototipo.html`). Ajustes pedidos: legibilidade/contraste do inventário, polegares confortáveis, Fechar fácil, LUZ acessível de dia (menu/F), fps só no DIAG, 20 + 30 espaços com barra rápida integrada.
- Mecânicas não alteradas (inventário, baús, armas, física, zumbis, dia/noite, geografia). Única mudança de regra de alvo: o USAR não alcança mais itens/baús/portas **através de paredes/portas fechadas** e o item "aos pés" só vale se estiver na direção da mira (~34°).
- Bugs achados e corrigidos: tela de menu atrás da camada de toque (botão Jogar não respondia); painel do baú passava da borda em telas baixas (Safari com barras/celular sem tela cheia) → layout compacto ≤ 380 px de altura; aviso aparecia olhando para o céu (regra "aos pés"). Testes: tempo esgotado era toque esperando 300 s + dois aparelhos num único limite de 600 s.
- Próximo: usuário testar no Redmi Note 11. Pendentes antigos: etapas C/D/E (E = sobreposição USAR/BOMBA no iPhone deve estar resolvida pela HUD nova; confirmar no aparelho).

## 12. Etapa anterior: Baús e armazenamento (v8, tag `baus-v1`)
- Novo: `chests.js`; alterados `invui.js` (modo baú, `xfer`, `_focus`), `pickups.js` (ângulo da mira), `player.js` (USAR abre baú), `index.html` (grade do baú, botões 1/Metade/Tudo). Geografia, dia/noite, zumbis, destruição, física e LOD não foram tocados.
- Bugs achados e corrigidos nos testes: item aos pés tinha prioridade sobre o baú mirado; alcance do baú medido até o centro (curto demais); baú com 5 malhas (+5 chamadas) → 1 malha.
- Limitações: só existe o baú de teste; baús não são destrutíveis; save ainda é local (`localStorage`), sem servidor.
- Próximo: **aguardando autorização** (sugestões: etapas C/D/E da auditoria, interiores com loot, armas novas, construção).

## 10ar-armas. Armas v2.1 — mãos refeitas (armas de fogo, corpo a corpo, consumíveis, mão esquerda) (branch `armas-v2`, worktree `/home/user/palhoca-z-armas2`, porta 8941, 2026-12-08) — **não publicada**
Pedido do responsável: "A mão tá muito bugada ainda, refaça essa animação" e "muito feias, quero PERFEITO". Restauração: tag
`restauracao-pre-armas-v2.1` + `.tgz`. Final: tag **`armas-v2.1`** + `/home/user/palhoca-z-backups/armas-v2.1.tgz`. Plano curto por assunto:
`docs/armas2/PLANO_V21.md`. Commits (um por assunto): f7c7898 armas de fogo · 336b246 corpo a corpo · 4afc684 consumíveis · cd9a32c mão
esquerda ociosa · 9faa690 nariz na mira · dfa5e7c pistolas fora da barra · ddbd4f4 testes/ferramentas · 007da5e mídia · c913895 testes ajustados · 89e95bf ponta dos ombros ·
0c0f4a4 folha dos ombros · (+ vídeo novo e este registro). Restauração antes dos ombros: tag `restauracao-pre-ombro-v21` + `.tgz`.
**Créditos: 0** (nada de Meshy/Higgsfield). Sem marcas reais. `map.json`, `ground.jpg`, dia/noite, zumbis, física/setores e LOD: **sem mudança**.

### Causas achadas (não ajuste no olho)
- **Arma em pé / torta:** a arma era posta pelo centro do modelo com um giro fixo por classe; o encaixe da mão não vinha da arma. Agora a pegada
  vem de dados medidos no Blender (`tools/armas2/pegadas.py` → `game/js/armas_pegada.js`: frame do punho, dedos, apoio) e a pose do quadril é
  por âncora (punho ou soleira da coronha) apontando para um alvo. Pente das pistolas: sinal trocado em `pegadas.py` deixava a mão 10 cm abaixo.
- **"Mão grande e borrada" ao mirar/entrar na luneta:** era o **nariz 3D** do Personagem V1b (`corpo.js`), não a mão. Ele tinha tamanho angular
  fixo e crescia com o zoom (0,60 → 0,81 na mira; **2,29** ao entrar na luneta). Agora nariz e ombros escalam com o zoom (9faa690).
- **Corpo a corpo:** uma mão só no cabo e golpe por giro simples. Agora duas mãos no cabo e golpe por quadros-chave (`golpe.js`: preparo → impacto
  no instante do dano → seguimento → volta).
- **Ombro "inteiro e nítido"** (pedido do usuário: "na vida real vejo as pontas dos ombros; no jogo dá pra ver ele todo"): sem arma de fogo, o
  ombro (âncora do IK) ficava 2,2 cm abaixo da borda da vista a 24 cm do olho; o deltoide (elipsoide de 5,6 cm) e o braço de cima com a manga
  subiam para dentro da tela como blocos escuros nítidos. Agora a âncora fica abaixo e atrás (y −hV−0,08, z −0,18, como nas armas de fogo): só o
  antebraço entra; o deltoide da malha não é desenhado; no lugar, `criaPontas()` (maos.js): borda arredondada, quase preta, bem desfocada, só no
  extremo dos cantos de baixo, andando com passo/respiração/giro (89e95bf). **Só `maos.js`** — `corpo.js`/`visao.js` não mexidos nos ombros.
- **Consumíveis / mão esquerda:** a outra mão ficava congelada; lata e garrafa com a mesma pegada; a faixa não enrolava a mão.

### Implementado e testado ✅
- 10 armas de fogo: pegada por dados, quadril por âncora, mira pela linha de visada (ponto, holo, alça, massa, luneta), animações de recarga por
  mecanismo (`armas_anim.js`: pente, bala a bala, bomba, ferrolho). Pistolas 5 cm à direita e 1 cm acima (pente fora da barra).
- Taco e marreta com as duas mãos no cabo; comer, beber (garrafa e lata inclinada), curativo enrolando a mão esquerda; mão esquerda ociosa viva
  (passo, respiração, atraso do giro, corrida).
- **Teste novo `test/armas2/pose.js`** (escrito antes da correção; VERMELHO na v2 = 22 falhas; VERDE na v2.1):
  cano × câmera < 14° no quadril e < 1,5° na mira, giro < 25°, pulso a 3–11 cm do punho, mão esquerda no apoio (≤ 9 cm) ou junto da direita
  (≤ 11 cm), nenhum corte visível no plano próximo (arma e braço), arma ≤ 12% de cada botão e da barra (armas longas: barra ≤ 32%, exceção),
  visada no centro < 1,5%, nariz não cresce. **Redmi tudo OK · iPhone 14 tudo OK.**
- **Teste novo `test/armas2/maos_acoes.js`:** água, lata, curativo (animação certa, item certo, mão esquerda anda > 4 cm, faixa fica) e golpe de
  taco/marreta (golpe sai, arco ≥ 8/12 cm, as duas mãos presas ao cabo com variação ≤ 3 cm). **Redmi 22/0** · PC 22/0.
- **Teste novo `test/armas2/ombro.js`** (com × sem ombro e braço de cima, na imagem): só os cantos (área ≤ 7%, ≤ 3% fora), a ponta entra pelos
  dois cantos, sem degraus de borda nítida (< 0,6), escurece, anda com passo e giro. Antes: 3 falhas (Redmi 2,89 · PC 3,3 degraus; 35% fora dos
  cantos). Depois: **Redmi tudo OK** (2,4%, 0,09 degraus, passo 2,3 px, giro 4,3 px) · **PC tudo OK** (3,0%, 0,36 degraus).
- **maos_v2 ajustado** (mudança de regra, c913895): recarga agora é da arma (mede recarga feita + balas + mão esquerda > 5 cm, até 120 s);
  lata = "beber". Antes do ajuste: q0/q1 2 falhas e q2 1 (só essas duas checagens).
- Suíte (`bash test/armas2/rodar.sh`, um por vez, carga < 5): antes dos ombros: armas2 Redmi e iPhone tudo OK, maos_inventario
  Redmi 11/0, fumaça Q0 18/0, f1 Redmi e iPhone (0 falhas), f2 PC (0 falhas), f3 iPhone OK, hud2 Redmi 40/0, mem Q0 (ver abaixo), unidade 16/16.
  Depois dos ombros (89e95bf): armas2 Redmi tudo OK, pose Redmi tudo OK, maos_inventario 11/0, maos_acoes Redmi 22/0, maos_v2 Q0 tudo OK,
  Q2 tudo OK, **Q1 iPhone tudo OK** (reteste dentro da trava `flock`, 748 s, 0 erros de console; a 1ª rodada teve 1 falha de tempo do teste — modelo da pistola ainda carregando; teste corrigido em 754de1b).
- Desde 2026-12-09 todo teste de navegador roda dentro da trava global `flock /home/user/palhoca-z-backups/.navegador.lock <comando>` (vários agentes; o contêiner reiniciava por falta de memória). Testes interrompidos por reinício foram refeitos.
- **mem Q0:** 1ª rodada deu 149,2/154,0/151,1 MB depois do gc (v2 registrada: 141,7/149,3/141,9). Repetido lado a lado
  (A/B, 2× cada, mesma máquina, depois dos ombros): **v2 141,8–149,3 MB · v2.1 142,2–151,9 MB** — faixas se sobrepõem (o heap oscila entre ~142 e
  ~150); sem diferença clara. Código novo: ~43 KB de JS (armas_anim, armas_pegada, golpe).
- Unidade: `unidade.mjs` 16/16, `pegada.mjs` OK.

### Implementado sem teste / não testado 🟡
- Celular físico: só emulação SwiftShader. Sensação (tempo das animações) não jogada de verdade.
- Os guardiões não medem a imagem final (luz, cor, beleza da mão): isso só nas fotos/vídeo abaixo.

### Fraquezas honestas
- **Armas longas no quadril:** a coronha passa **atrás do fim da barra de atalhos** (20–30% da barra). É geometria: a faixa da coronha é mais larga
  que o vão entre a barra e o botão MIRAR (Redmi e iPhone); escolhido deixar os **botões livres** (0%).
- **Pistolas no iPhone:** ainda cobrem 7–10% da barra e do botão MIRAR (no Redmi ≤ 3%).
- **Taco parado** fica por cima dos botões da direita (igual à v2; o teste de cobertura só mede armas de fogo).
- **Marreta no impacto:** a cabeça aponta para a frente e quase não aparece.
- **Ponta dos ombros** é efeito de tela (não malha): no celular a do canto direito fica quase toda atrás dos botões; no PC a borda é um pouco mais
  marcada (0,36 degraus). Com arma de fogo os ombros já vinham de fora (sem mudança). Luz: só escurece com o sol/lua (sem sombra real).
- **Nariz:** em repouso, a mancha cor de pele em baixo no centro é o nariz 3D do V1b (opção "Nariz" do menu) — parece mão borrada. Não mexido (visão do responsável).
- Ainda de antes: dedos da escopeta dupla na mira, recarga do revólver parcialmente escondida, folga anelar/mínimo na bomba, poses "bala"/"puxa"
  simples, pose de corrida baixa, pistolas usam a pose de bala do tamanho do cartucho, revólver sem ejetar estojos.

### Mídia (`docs/armas2/`)
`OMBRO_ANTES_DEPOIS.jpg` (Redmi deitado e PC) · `ANTES_DEPOIS_V21.jpg` (10 armas no quadril, Redmi Leve, v2 × v2.1) · `MIRA_V21.jpg` · `CORPO_A_CORPO_V21.jpg` · `COMER_V21.jpg` (quadros-chave
v2 × v2.1) · `ARMAS21.mp4` (sacar, atirar, recargas, bomba, ferrolho, miras, luneta, andar, taco, marreta, comer, beber, lata, curativo; capturas,
não tempo real; zumbis só longe).

### Commits e tag (branch `armas-v2`)
f7c7898 armas de fogo · 336b246 corpo a corpo · 4afc684 consumíveis · cd9a32c mão esquerda · 9faa690 nariz na mira (corpo.js) · dfa5e7c armas curtas
no quadril · ddbd4f4 testes/ferramentas · 007da5e mídia · c913895 testes ajustados · 89e95bf ponta dos ombros (só maos.js) · 0c0f4a4 folha dos ombros ·
754de1b maos_v2 espera a pistola · 2bacd83/af17b36 registro · 301928e vídeo em 2 partes · 09dbe9d ARMAS21.mp4 (196 quadros). Tag **armas-v2.1** + `/home/user/palhoca-z-backups/armas-v2.1.tgz`.

### Nota para o merge (corpo.js)
Os ombros novos estão **só em `game/js/maos.js`** (`criaPontas`, âncora do ombro). `corpo.js` só mudou no 9faa690: em `_atualizar`, escala do nariz
(escN/escO) × `kz = tanV / tan(fovBase/2)` — conferir junto com a mudança do nariz do agente de `palhoca-z-escala2`.

### Skills usadas
systematic-debugging (achou a causa do "borrão": nariz × zoom), test-driven-development (`pose.js` vermelho na v2 e verde na v2.1), writing-plans
(`PLANO_V21.md`), render-visual (folhas de imagem; o modo JPEG travava aqui, gerado em PNG e convertido), requesting-code-review (revisão feita
no mesmo agente — sem ferramenta de subagente), verification-before-completion, GameGene (定石 "手触り": responder já, perdoar um pouco, exagerar um pouco).

## 10as-armas. Armas v2.2 — dedão, mão esquerda, armas curtas no punho e contato mão × arma (branch `armas-v2`, worktree `/home/user/palhoca-z-armas2`, porta 8941, 2026-12-09) — **não publicada**
Pedido do responsável (via coordenador): "O que tá me agoniando muito é o DEDÃO" (pegada de força: o polegar dá a volta no cabo e encosta no
indicador/médio; pistola: polegar ao longo da armação), "a mão esquerda tá naquela posição estranha", armas curtas "segurando o vento", "objetos
grandes e armas estão entrando pra dentro da mão". **Ombros: cancelado** ("Esquece os ombros") — nada mudado neles, sem `OMBRO_V22.jpg`.
Restauração: tag `restauracao-pre-armas-v2.2` + `.tgz`. Final: tag **`armas-v2.2`** + `/home/user/palhoca-z-backups/armas-v2.2.tgz`.
**Créditos: 0.** Sem marcas reais. `map.json`, `ground.jpg`, dia/noite, zumbis, física/setores, LOD: **sem mudança**.

### Causas achadas
- **Mão atravessando a arma (até 20 mm):** a pegada da v2.1 era resolvida num **cabo analítico** (cilindro/caixa), não na malha da arma. Agora
  `tools/armas2/pegadas.py` resolve na **malha de verdade** (`test/armas2/malhas.mjs` → `tools/armas2/malhas22.json.gz`): distância com sinal pela
  face mais próxima (regra do empate até 2 cm) + **número de enrolamento** (superfícies abertas, ex. folha da maçã, davam sinal falso).
- **Dedão em "U" / solto:** o polegar era posto por ângulos fixos. Agora: armas com cabo = polegar de força (polpa no indicador/médio, por cima
  do cabo, com a base — tênar — fora da arma); pistolas = polegar ao longo da armação (alinhado com o cano, cos 0,7–0,9).
- **Indicador longe do gatilho (8–12 mm) / "segurando o vento":** o alvo vinha do centro do gatilho; agora é a face da frente do gatilho na malha,
  e o punho desliza (±12 mm ao longo, 0–8 mm para trás) até o indicador alcançar sem tirar anelar/mínimo do cabo.
- **Pulso esquerdo torto (−123° / 142°):** o cotovelo do IK tinha polo fixo (fora/baixo). Agora `_braco3` puxa o polo 80% para onde o antebraço
  continua a mão (`POLO_PULSO` em `maos.js`).
- **Medição errada no próprio teste** (achado no caminho): peças animadas (`prepararPartes`) dividem a geometria com `drawRange`; o teste contava
  a arma inteira e via "dedo dentro do tambor" que não existia. Corrigido no teste.

### Implementado e testado ✅
- **Teste novo `test/armas2/contato.mjs`** (59 casos: 10 armas × quadril/mira/correr/sacar/recarga, taco/marreta parado/andando/golpe, maçã,
  água, lata, curativo, dinamite): pele das duas mãos × malha real, penetração ≤ 3 mm e contato ≤ 5 mm. **v2.1: 53/59 FALHA · v2.2: 0/59.**
  (pior antes: água 20,6 mm, fuzil de ferrolho 17,7 mm, submetralhadora 15 mm; depois: máx 3 mm.)
- Pulso (flexão/desvio, graus): pistola quadril E −123/142 → −44/−15, D −56/−53 → −3/−7; taco parado D −97/108 → −3/2, E −83/76 → −69/−14.
- Regerar do zero (`MAOS3_TRAB=… bpyenv/bin/python -I tools/armas2/pegadas.py`) reproduz `armas_pegada.js` (3408 números, diferença 0).
- Recarga: cartucho da bomba entra por baixo (não cruza o guarda-mato); revólver com o tambor aberto usa a pose `rec_revolver_38` (indicador fora
  do gatilho de propósito).
- Regressões (SwiftShader, uma por vez, cada uma na trava `flock`): unidade 16/16 · armas2 Redmi tudo OK · pose Redmi tudo OK · **pose iPhone tudo OK** (1ª rodada
  parada pelo limite de tempo da minha fila, não conta; refeita: 81 OK, 0 FALHA) · maos_acoes Redmi 22/0 · maos_inventario Redmi 11/0 · maos_v2 Q0
  tudo OK · f1 Redmi 0 falhas · f2 PC 0 falhas · f3 iPhone OK · hud2 Redmi 40/0 · contato final 59/59 OK. Todos com 0 erros de console.
  **Não rodados nesta etapa:** maos_v2 Q1/Q2, f1 iPhone, hud2 iPhone/PC, d1/d2/e1/e2/a6/c2 (HUD não foi mexido), memória, desempenho.

### Implementado sem teste / limites 🟡
- Celular físico: só emulação. Beleza da mão (luz, pele) só nas fotos.
- **Mira com o braço esticado ao máximo** (escopeta dupla, fuzil de ferrolho, bomba na mira): pulso D ainda ~−100/100 — vem da geometria do ombro
  (fora deste pedido: ombros cancelados). Pistola na mira: pulso E −109/122 → −58/−49, ainda dobrado.
- Nas **trocas de animação** dos itens os dedos misturam poses por ~0,4 s (o teste mede depois de assentar).
- Polegar da pistola: fica ao longo da armação, mas ~30 mm do ponto nominal (a malha não deixa chegar mais perto sem entrar).
- O resolvedor não considera o antebraço (só a mão).
- Vídeo curto: revólver e água aparecem em poucos quadros.

### Mídia (`docs/armas2/`)
`PEGADA_DEDAO_ANTES_DEPOIS.jpg` (taco, marreta, pistola 9, carabina; vista do polegar e de lado) · `MAO_ESQUERDA_V22.jpg` (pistola quadril/mira,
carabina, taco; olho + dorso, com o pulso em graus) · `CONTATO_MAOS_V22.jpg` (10 armas antes × depois + tabela dos 59 casos) · `ARMAS22.mp4`
(70 quadros, 14 s; capturas, não tempo real).

### Commits
d053ebf teste de contato · e990efe pegada v2.2 (pegadas.py, malhas, armas_pegada.js, poses no maos.js, armas_anim.js) · 37fd37d cotovelo/pulso ·
1ee1be3 mídia · (+ este registro). Tag **armas-v2.2** + `/home/user/palhoca-z-backups/armas-v2.2.tgz`.

## 10av. Integração 3 — mãos v2.2 + escala v1 + celular v4 (branch `integracao-3`, worktree `/home/user/palhoca-z-mapa`, 2026-12-09) — **publicada na oficial**
- Aprovação do usuário: dedão no taco ("ficou muito bom"), escala ("ficou ótimo"); celular v4 entregue. Pedido: "terminar o celular, testa e não precisa testar tudo de novo, deixa que eu testo".
- Base `mapa-v4` (f0d2c71) + merge `escala-v1` + merge `armas-v2` (armas-v2.2). Conflitos só em `PROJECT_STATE.md` (as duas versões mantidas; seções renomeadas `10as-escala`, `10ar-armas`, `10as-armas`), `.gitignore` e um PNG de teste. Código juntou sem conflito; a API de `maos.js` usada por `celular3d.js` continua igual.
- Ajuste: `maos.js` (pontas dos ombros) tolera material trocado; o teste `contato_cel` quebrava porque troca os materiais.
- Testes rodados (um por vez, flock): fumaça Leve 18 OK / 0 FALHA; mapa Redmi 64 OK / 0 FALHA; contato_cel 5/5 OK; 0 erros de console. **Não rodados** (o usuário vai testar): resto da suíte, iPhone, PC, armas2, HUD.
- Zumbis/entulho 10 cm abaixo do piso: **não mexer** (o usuário vai trocar os zumbis).
- Restauração: tag `restauracao-pre-integracao-3` (= `mapa-v4`). Final: tag **`integracao-3`**; backup incremental `/home/user/palhoca-z-backups/integracao-3.bundle` (disco cheio).
- Limite de 512 arquivos por versão do artifact: os testes saíram de `projeto/test/*` (253 removidos) e foram juntados em **`projeto/testes.json`** (291 testes; chave = caminho, valor = conteúdo; o campo `leia` traz a linha de Python que recria a pasta `test/`).
- Publicação: oficial https://claude.ai/artifact/XoukNyQCvhQNHLvP2ZVGGY, só novos e alterados desde `integracao-2` (v27), sem `docs/mapa` (privado), sem `.glb`, sem imagens de `docs/`. Site dos amigos (GitHub Pages) **não** atualizado.
