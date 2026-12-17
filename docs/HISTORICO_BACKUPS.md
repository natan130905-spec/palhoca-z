# Palhoça Z — histórico dos backups (feito em 2026-12-07)

Pedido do responsável: apagar os backups antigos para liberar disco, deixando só o mais recente, mas antes anotar os
principais ajustes de cada um. Este arquivo é essa anotação.

**Tudo o que foi apagado continua recuperável pelo git** em `/home/user/palhoca-z` (93 tags e as branches foram mantidas).
Para voltar a qualquer etapa: `git -C /home/user/palhoca-z worktree add /home/user/<pasta> <tag>`.
Cada arquivo de cada backup foi conferido contra o git (hash do conteúdo). O que não estava no git aparece na seção
"Só existia no backup". Datas e horas são de quando o backup foi feito (UTC).

"antes" = ponto de restauração feito antes de mexer; "depois" = resultado da etapa.

---

## Novembro de 2026 — o jogo básico

### 1. Casas detalhadas (versão 3 publicada)
- **Data:** 17/11 21:18 · **Tag/commit:** `restauracao-v3` / 3823d73 · Backup: `restauracao-v3-20261117-2118.tgz`
- Cidade com casas detalhadas, céu, ruas 3D e texturas. Ponto de partida guardado antes do diagnóstico.

### 2. Modo de diagnóstico geográfico
- **Data:** 17/11 21:30 · **Tag/commit:** `restauracao-v4` / 7af4abb · Backup: `restauracao-v4.tgz`
- Tecla P / botão Diag: mostra latitude/longitude, rua real (OSM), se o prédio é real ou gerado, teleporte e link do mapa.

### 3. Diagnóstico no celular (Etapa A)
- **Data:** 17/11 22:59 · **Tag/commit:** `restauracao-etapaA` / 60200c8 · Backup: `restauracao-etapaA.tgz`
- Diagnóstico com faixa compacta e tela de detalhes, pensado para a tela do celular.

### 4. Colisões carregadas sem travar (Etapa B)
- **Data:** 17/11 23:29 · **Tag/commit:** `restauracao-etapaB` / 7cfb0d5 · Backups: `restauracao-etapaB.tgz`, `restauracao-pre-dia-noite.tgz`
- A física da cidade passa a carregar em pedaços pequenos a cada quadro (não trava mais).
- O jogador espera "Preparando área…" se chegar num lugar ainda não carregado.

### 5. Dia e noite
- **Data:** 18/11 01:04 · **Tag/commit:** `dia-noite-v1` / 44020b5 · Backup: `restauracao-pre-inventario.tgz` (= dia e noite pronto)
- Relógio de 24 h, dia de 30 min (ajustável), fases (madrugada, manhã, tarde, pôr do sol, noite).
- Sol e lua, noite escura com postes acesos, clima do dia (sol/nublado). Hora salva no save.

### 6. Inventário + memória do projeto
- **Data:** 18/11 02:34–02:43 · **Tag/commit:** `inventario-v1` 2b28d64, `memoria-v1` 4b28a7c · Backup: `restauracao-pre-baus.tgz`
- Inventário de 20 espaços: pegar itens com USAR, usar, equipar, descartar; munição e dinamite saem do inventário.
- Criados `CLAUDE.md` e `docs/PROJECT_STATE.md` (memória do projeto).

### 7. Baús (publicado v8/v9)
- **Data:** 18/11 03:41 · **Tag/commit:** `baus-v1` / 401ec37 · Backup: `baus-v1.tgz`
- Baú de teste com 30 espaços perto do início, com colisão.
- Passar itens entre inventário e baú (1 / metade / tudo), tudo salvo.

### 8. HUD nova (publicado v10)
- **Data:** 18/11 04:07 → 06:23 · **Tag/commit:** `restauracao-pre-hud` b98b4cd → `hud-v1` 42b6534 · Backups: `restauracao-pre-hud.tgz`, `hud-v1.tgz`, `restauracao-pre-mesas.tgz` (= hud-v1)
- Tela nova inspirada no Rust: barras finas de vida/fome/fôlego, bússola com hora e rua, barra rápida 1–6.
- Botões USAR, BOMBA e LUZ só aparecem quando dá para usar; menu ≡; inventário e baú com ícones. Aprovada no Redmi.

### 9. Etapa 1 — mesas dentro das casas (publicado v11)
- **Data:** 18/11 16:14 · **Tag/commit:** `versao-11` / fd4550f · Backups: `versao-11.tgz` (+ `restauracao-pre-circulacao.tgz`, rascunho, ver abaixo)
- Todas as construções ganharam 1 a 3 mesas (3.989 no total), conforme o tamanho.
- Cada mesa é conferida para não bloquear porta nem deixar canto da casa inacessível ("circulação").

### 10. Etapa 2 — comida e itens em cima das mesas (publicado v12)
- **Data:** 18/11 17:15 · **Tag/commit:** `versao-12` / `etapa2-loot-v1` / 1545c42 · Backups: `versao-12.tgz`, `etapa2-loot-v1.tgz`
- Mesas com itens conforme o tipo de prédio (casa: comida/água/curativo; galpão: tábuas/ferramentas/dinamite…).
- O que o jogador pega fica registrado no save (não reaparece).

### 11. Etapa 3 — construir baús
- **Data:** 18/11 17:28 → 18:51 · **Tag/commit:** `etapa3-wip1` 661901a → `etapa3-baus-v1` c44d8da · Backups: `etapa3-wip1.tgz`, `etapa3-baus-v1.tgz` (+ cópias de 01/12: `etapa3-baus-v1-20261201.tgz`, `restauracao-pre-etapa4.tgz`)
- Martelo aparece nas mesas; com martelo + 8 tábuas o jogador constrói um baú.
- Modo de construção com prévia verde/vermelha, girar e cancelar; não deixa construir em porta, corredor ou atrás da parede.
- Limite de 30 baús; saves antigos convertidos sem perder itens.

---

## Dezembro de 2026 — visual, mapa real e interiores

### 12. Etapa 4 — jogo mais fluido, visual melhor e marcos de Palhoça
- **Data:** 01/12 16:28 → 20:39 · **Tag/commit:** `restauracao-pre-fluidez` dc9ed3e, `restauracao-pre-visual-etapa4` 45dcf89 → `etapa4-visual-v1` 4fe86e6 · Backups: os 3 com esses nomes
- Câmera e movimento mais lisos (o jogador anda no mesmo passo da física).
- Atmosfera nova: névoa, cores por hora do dia, vinheta; texturas de casas brasileiras geradas com IA.
- 6 marcos 3D de Palhoça (Igreja Matriz, estátua, relógio de sol, postos, caminhão dos Bombeiros…).
- Depois (`restauracao-pre-janelas.tgz`, 4dee702): marcos convertidos para um formato que o artifact consegue servir.

### 13. Etapa 4c — janelas de vidro de verdade
- **Data:** 01/12 21:24 → 23:17 · **Tag/commit:** `restauracao-pre-janelas` 4dee702 → `etapa4c-janelas-v1` 74ff5a5 · Backups: `restauracao-pre-janelas.tgz`, `etapa4c-janelas-v1.tgz`, `restauracao-pre-interiores.tgz` e `restauracao-pre-mapa.tgz` (= janelas pronto)
- Antes a janela era uma foto opaca; agora dá para ver através do vidro, sem custo extra de desenho.

### 14. Etapa 4b — Ajuste Visual e Diretor de Arte
- **Data:** 01/12 20:43 → 03/12 17:46 · **Tag/commit:** `restauracao-pre-diretor` 4fe86e6, `restauracao-pre-qa-diretor` 35487b9 → `etapa4b-diretor-v1` 5e44789 · Backups: os 3 com esses nomes
- Painel "Ajuste visual" (estilo ReShade) para mexer em cor, brilho e névoa sem programar.
- "Memória de realismo" com alvos de cor por hora e clima, e um Diretor de Arte automático que corrige a imagem.
- O Diretor ficou **desligado por padrão** depois que derrubou o navegador em testes.

### 15. Etapa 6 — mapa real do centro de Palhoça
- **Data:** 02/12 04:02 · **Tag/commit:** `etapa6-mapa-dados-v1` c3499bd · Backups: `etapa6-mapa-dados-v1.tgz`, `restauracao-pre-praca.tgz` (= mapa pronto)
- Prédios trocados por 2.060 prédios reais (Overture, Google, Microsoft); antes eram só ~117 reais.
- A imagem de satélite Esri saiu do jogo (problema de licença); chão e minimapa desenhados a partir dos mapas abertos.

### 16. Etapa 6 — Praça 7 de Setembro
- **Data:** 02/12 16:26 · **Tag/commit:** `etapa6-praca-v1` ef179ce · Backups: `etapa6-praca-v1.tgz`, `restauracao-pre-mesas-v13.tgz` (= praça pronta)
- Praça modelada como nas fotos: piso, quiosque-restaurante, relógio de sol, parquinho, tendas, táxis, ônibus, postes, varais de luz.
- 18 fachadas em volta com nomes fictícios (sem marcas reais).

### 17. Etapa 6 — mesas e loot refeitos no mapa novo (v13)
- **Data:** 02/12 20:39 · **Tag/commit:** `etapa6-mesas-v13` 54f7bce · Backup: `etapa6-mesas-v13.tgz`
- 4.489 mesas conforme a área do prédio (antes 3.567) e 5.424 itens; saves antigos continuam funcionando.

### 18. Etapa 6 completa (QA) e vista de cima do bairro
- **Data:** 03/12 02:28 → 05:42 · **Tag/commit:** `etapa6-mapa-v1` 5295768 → `etapa6-vista-cima-v1` 950ddd3 → `etapa6-vista-cima-v2` bcbf9e7 → `etapa6-mapa-v2` ed61144 · Backups: esses 4 + `restauracao-pre-vista-cima.tgz`, `restauracao-pre-revisao-vista-cima.tgz`, `restauracao-pre-integracao.tgz` (= etapa6-mapa-v2)
- Revisão independente da Etapa 6 (desempenho, testes antigos, código).
- Vista de cima melhorada: telhados variados (cerâmica, fibrocimento, laje), chão desenhado por lotes, quintais e muros.

### 19. Etapa 5 — interiores das casas
- **Data:** 01/12 23:56 → 03/12 16:41 · **Tag/commit:** `restauracao-pre-interiores` 74ff5a5, `-pre-plantas` f2d8569, `-pre-mobilia` d386fe3, `-pre-detalhe3d` 2682d42, `-pre-quintais` 2536d45 → `etapa5-interiores-v1` 89bd0dd · Backups: esses 6
- Casas por dentro: cômodos, portas internas, corredor e escada nos sobrados.
- 87 tipos de móveis (quebráveis), piso e parede com desgaste, rachaduras, azulejo; quintais com muro, varal, árvores.
- 6 erros achados no QA e corrigidos (entre eles uma tela preta e um tempo negativo que travava a câmera).

### 20. Integração v1 — tudo junto (publicado na prévia)
- **Data:** 03/12 19:10 → 04/12 02:13 · **Tag/commit:** `restauracao-pre-qa-integracao` b763544 → `integracao-v1` 0673954 · Backups: `restauracao-pre-qa-integracao.tgz`, `integracao-v1.tgz`, `restauracao-pre-pub-previa-integracao.tgz`, `etapa7-antes-inicio.tgz`, `correcoes-antes.tgz` (os 4 últimos = integracao-v1)
- Juntou mapa real + praça + interiores + janelas de vidro + Ajuste Visual/Diretor numa versão só.
- Publicada na prévia (link antigo XbrsfUFF…) para o responsável testar.

### 21. Etapa 7 bloco 1 — base técnica e memória
- **Data:** 04/12 04:52 → 15:34 · **Tag/commit:** `etapa7-antes-L0` 1ae5111, `decor-antes-D0` a3ae17d, `etapa7-antes-qa-bloco1` e714057 → `etapa7-bloco1` e450825 · Backups: `etapa7-antes-L0.tgz`, `etapa7-l3p-antes.tgz`, `decor-antes-D0.tgz`, `etapa7-antes-qa-bloco1.tgz`, `etapa7-bloco1.tgz`, `etapa7-antes-merge-correcoes.tgz`
- Cartaz "HORTIFRUTI" trocado por "VERDURAS" (era nome de rede de mercados).
- Medição de referência e guardião do chão; no celular fraco o jogo para de baixar a resolução quando está estável em 30 fps.
- Menos memória usada (dados menores, cache com limite).

### 22. Correções da prévia 1
- **Data:** 04/12 07:12 → 11:30 · **Tag/commit:** `correcoes-pre-qa` 4ae5a13 → `correcoes-previa-1` 06610b3 · Backups: `correcoes-previa-1-fim.tgz`, `correcoes-pre-qa.tgz`, `correcoes-previa-1.tgz`
- Faixa de pedestre que "andava junto" com o jogador corrigida.
- "Tudo tem que quebrar": quiosque, parquinho, lixeiras, carros, postes e mesas passaram a quebrar.
- Portão preto no modo Leve e parede branca perto da Pizzaria corrigidos.

### 23. Etapa 7 + correções juntas
- **Data:** 04/12 16:47 · **Tag/commit:** `etapa7-bloco1-correcoes` 64f6024 · Backups: `etapa7-bloco1-correcoes.tgz`, `cidade-p1-antes.tgz` (= o mesmo)
- Juntou o bloco 1 da Etapa 7 com as correções da prévia e testou tudo junto.

### 24. Cidade parte 1 — ponto de ônibus e rua (publicado na oficial v13–v15)
- **Data:** 05/12 04:37 · **Tag/commit:** `cidade-p1` 96c54ad · Backups: `cidade-p1.tgz`, `restauracao-pre-pub-oficial-cidade-p1.tgz`, `cidade-p2-antes.tgz` (= cidade-p1)
- Abrigo de ônibus, ônibus, bocas de lobo, tampas de esgoto, lixeiras e entulho feitos no Meshy.
- ~36 m de rua com meio-fio de 15 cm, sarjeta, calçada, manchas de óleo e "ÔNIBUS" pintado no asfalto.

### 25. Cidade parte 2 + pedidos do responsável (oficial v16–v18)
- **Data:** 05/12 19:39 · **Tag/commit:** `cidade-p2` 07ec498 · Backups: `cidade-p2.tgz`, `restauracao-pre-pub-oficial-cidade-p2.tgz`, `cidade-p3-antes.tgz` (= cidade-p2)
- Correr e atacar ao mesmo tempo; a praça quebra aos poucos; meio-fio em volta da praça.
- Modelos novos: lixeiras, garrafa d'água, lata de feijão; TV, fogão, geladeira, cama e sofá dentro das casas; comida estragada de decoração.

### 26. Cidade parte 3 — destruição por material (oficial v19–v21)
- **Data:** 06/12 08:13 · **Tag/commit:** `cidade-p3` f594925 · Backups: `cidade-p3.tgz`, `restauracao-pre-pub-oficial-cidade-p3.tgz`, `restauracao-pre-personagem-v1.tgz`, `restauracao-pre-correcoes-p3.tgz` (= cidade-p3)
- Paredes quebram conforme o material (alvenaria em pedaços irregulares); o que quebra vira pedacinhos que ficam no chão.
- Janelas, portas e vidro redesenhados; persianas e cortinas 3D que abrem com USAR.
- Frutas novas: maçã e banana nas mesas.

### 27. Personagem V1 e V1b — visão em 1ª pessoa
- **Data:** 07/12 01:43 → 06:10 · **Tag/commit:** `personagem-v1` 74f3dbb → `personagem-v1b` 68361cc · Backups: `personagem-v1.tgz`, `personagem-v1b.tgz`, `restauracao-pre-integracao-1.tgz` (= V1b)
- "A tela é o olho do personagem": campo de visão mais largo (~100°), desfoque nas bordas, nariz e ombros visíveis.
- O responsável recusou o V1 ("parece um fantasma"); no V1b nariz e ombros foram refeitos em 3D.

### 28. Correções da parte 3
- **Data:** 07/12 04:37 · **Tag/commit:** `correcoes-p3` d4621e8 · Backup: `correcoes-p3.tgz`
- Módulo da Guarda Municipal quebrava errado (placa no ar, parede invisível): corrigido.
- Quebrar uma cadeira não leva mais a mesa junto; persiana abre com USAR; portas com relevo 3D.

### 29. Integração 1 (oficial v22–v24)
- **Data:** 07/12 08:01 · **Tag/commit:** `integracao-1` dac94f6 · Backups: `integracao-1.tgz`, `restauracao-pre-pub-oficial-integracao-1.tgz`, `restauracao-pre-maos-v2.tgz` (bb82c30, mesmo jogo)
- Juntou o personagem V1b com as correções da parte 3, sem mudar código. Publicada na oficial.

### 30. Personagem V2/V3 — braços, mãos e animações (oficial v25) — **MANTIDO**
- **Data:** 07/12 14:27 · **Tag/commit:** `maos-v2` 6bf5d63 · Backup **mantido:** `maos-v2.tgz` (o `restauracao-pre-pub-oficial-maos-v2.tgz` era idêntico e foi apagado)
- Braços e mãos visíveis segurando cada arma (taco, marreta, pistola) e itens (fruta, lata, água, bandagem…).
- Animações ligadas ao que o jogador faz: trocar arma, pegar, comer, beber, curativo, arremessar, recarregar.
- Ombros refeitos (sem manchas escuras atrás dos botões no celular).

### 31. Trabalho em andamento agora — **MANTIDOS**
- **Data:** 07/12 15:35 e 15:47 · **Tag/commit:** `restauracao-pre-maos-v2.1` e `restauracao-pre-vegetacao-v1` / c881eba
- Pontos de restauração das etapas que outros agentes estão fazendo agora (mãos v2.1 e vegetação).

### Backups que não são do jogo em si
- `lojas-assets-v1-20261207.tgz` (07/12): pasta das lojas (`palhoca-z-loja-assets`), que não tem git. **Mantido.**
- `palhoca-z-personagem-assets_criador-assets-v2.tar.gz` (07/12 02:43): criador de personagem v2. **Mantido.**
- `personagem-assets_criador-v1_20261207.tar.gz` (07/12 00:36): criador de personagem v1. **Apagado** — tudo dele está no
  git da própria pasta `palhoca-z-personagem-assets` (commit e66de73, tag `criador-assets-v1`).

---

## Só existia no backup

1. **`restauracao-pre-circulacao.tgz` (18/11 15:33) — NÃO apagado.** Tem um rascunho de código que nunca foi commitado:
   versões de `game/js/world.js`, `game/js/furniture.js`, `test/audit/g1_mesas.js` e `test/audit/README.md` do meio da
   Etapa 1 (mesas já nas casas, mas antes da regra de circulação). Foi substituído pela `versao-11`, mas como é código
   que não está em nenhum commit, ficou guardado (50 MB). Pode ser apagado se o responsável quiser.
2. **`restauracao-pre-mobilia.tgz` — 7 scripts de depuração** (`test/etapa5/node/dbg*.mjs`, `smoke*.mjs`, 5 a 23 linhas
   cada) usados para investigar a mobília. Não são código do jogo. Cópia guardada em
   `/home/user/palhoca-z-historico/so_no_backup/restauracao-pre-mobilia/`; o backup foi apagado.
3. **Capturas e saídas de teste** (pastas `test/*/out/`: fotos, vídeo de quadros, logs, medições) de vários backups, que
   nunca foram para o git. Apagadas, conforme o pedido. As maiores: `maos-v2` (quadros do vídeo das mãos, ficam no `maos-v2.tgz`
   mantido), `etapa5-interiores-v1` (fotos do kit de móveis), `integracao-1` e `correcoes-previa-1` (fotos dos testes).

---

## O que foi apagado

**Backups `.tgz` (80 arquivos, em `/home/user/palhoca-z-backups/`):**
baus-v1, cidade-p1, cidade-p1-antes, cidade-p2, cidade-p2-antes, cidade-p3, cidade-p3-antes, correcoes-antes, correcoes-p3,
correcoes-pre-qa, correcoes-previa-1, correcoes-previa-1-fim, decor-antes-D0, etapa2-loot-v1, etapa3-baus-v1,
etapa3-baus-v1-20261201, etapa3-wip1, etapa4-visual-v1, etapa4b-diretor-v1, etapa4c-janelas-v1, etapa5-interiores-v1,
etapa6-mapa-dados-v1, etapa6-mapa-v1, etapa6-mapa-v2, etapa6-mesas-v13, etapa6-praca-v1, etapa6-vista-cima-v1,
etapa6-vista-cima-v2, etapa7-antes-L0, etapa7-antes-inicio, etapa7-antes-merge-correcoes, etapa7-antes-qa-bloco1,
etapa7-bloco1, etapa7-bloco1-correcoes, etapa7-l3p-antes, hud-v1, integracao-1, integracao-v1, personagem-v1,
personagem-v1b, personagem-assets_criador-v1_20261207 (.tar.gz), restauracao-etapaA, restauracao-etapaB,
restauracao-pre-baus, restauracao-pre-correcoes-p3, restauracao-pre-detalhe3d, restauracao-pre-dia-noite,
restauracao-pre-diretor, restauracao-pre-etapa4, restauracao-pre-fluidez, restauracao-pre-hud, restauracao-pre-integracao,
restauracao-pre-integracao-1, restauracao-pre-interiores, restauracao-pre-inventario, restauracao-pre-janelas,
restauracao-pre-maos-v2, restauracao-pre-mapa, restauracao-pre-mesas, restauracao-pre-mesas-v13, restauracao-pre-mobilia,
restauracao-pre-personagem-v1, restauracao-pre-plantas, restauracao-pre-praca, restauracao-pre-pub-oficial-cidade-p1,
restauracao-pre-pub-oficial-cidade-p2, restauracao-pre-pub-oficial-cidade-p3, restauracao-pre-pub-oficial-integracao-1,
restauracao-pre-pub-oficial-maos-v2, restauracao-pre-pub-previa-integracao, restauracao-pre-qa-diretor,
restauracao-pre-qa-integracao, restauracao-pre-quintais, restauracao-pre-revisao-vista-cima, restauracao-pre-vista-cima,
restauracao-pre-visual-etapa4, restauracao-v3-20261117-2118, restauracao-v4, versao-11, versao-12.

**Worktrees antigos (23, removidos com `git worktree remove`; branches e tags continuam no git):**
palhoca-z-cidade1, -cidade2, -cidade2-antes, -cidade3, -cidade3-antes, -correcoes, -correcoes-p3, -correcoes-ref,
-correcoes-teste, -d0-ref, -d0-teste, -etapa2, -etapa3, -etapa4, -etapa7, -etapa7-sombras, -integracao, -integracao1,
-interiores, -janelas, -mapa, -personagem1, -pub. Todos tinham só saídas de teste fora do git.

**Pastas de cópia sem git (8, todo o conteúdo conferido no git):**
palhoca-z-antes-correcoes, -antes-mapa1, -antes-mapa2, -antes-v12, -etapa7-antes-iv1, -etapa7-ref-f0, -igual-base, -qa4b-tag.
(Alguns roteiros antigos de teste citam essas pastas como "ANTES"; dá para recriá-las a partir da tag. O teste `e7_0`
usa o arquivo fixo `e7_0_ref.json` quando a pasta `palhoca-z-etapa7-ref-f0` não existe.)

## O que ficou

Em `/home/user/palhoca-z-backups/`:
- `maos-v2.tgz` — versão publicada mais recente do jogo.
- `restauracao-pre-maos-v2.1.tgz`, `restauracao-pre-vegetacao-v1.tgz` — pontos de restauração do trabalho em andamento.
- `lojas-assets-v1-20261207.tgz` — único backup da pasta das lojas (sem git).
- `palhoca-z-personagem-assets_criador-assets-v2.tar.gz` — backup mais recente do criador de personagem.
- `restauracao-pre-circulacao.tgz` — guardado por segurança (código que só existe nele; ver acima).

Fora dos backups:
- `/home/user/palhoca-z-mapa-pesquisa` — **não apagada**: pesquisa do mapa com dados baixados (OSM, Overture, Google Open
  Buildings, Microsoft), scripts e imagens de comparação. 38 de 39 arquivos não estão no git.
- Repositório `/home/user/palhoca-z` (93 tags, branches) e worktrees ativos `palhoca-z-maos` e `palhoca-z-vegetacao`.
