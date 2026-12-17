# Etapa 6 · Mesas e loot no mapa v2 (regra de mesas v13)

Branch `etapa6-mapa` (cópia `/home/user/palhoca-z-mapa`), depois de `etapa6-praca-v1`. Ponto de restauração: tag
`restauracao-pre-mesas-v13` + `/home/user/palhoca-z-backups/restauracao-pre-mesas-v13.tgz`. Autorizado pelo jogador: refazer as
mesas e o loot (pode haver mais mesas), saves antigos podem perder o loot. 0 créditos pagos.

## 1. O que mudou no jogo
| Arquivo | Mudança |
|---|---|
| `game/js/furniture.js` | `tablesWanted(área)`: 1 mesa < 60 m² · 2 < 150 · 3 < 400 · 4 < 1.000 · 5 < 2.000 · 6 acima (antes 1 < 90 · 2 < 250 · 3). `MESAS_VERSAO = 'v13'`. Posição, validação e circulação **não mudaram**. |
| `game/js/invui.js` | o save grava `mesas: 'v13'`. Save sem esse campo, com outro valor ou de outro mapa: **só o registro do loot das mesas é zerado**; inventário, itens no chão e baús ficam. Resto de loot que estava "sobre a mesa" (`f:1`) desce para o chão. Mapa diferente: item ou baú construído dentro de prédio novo vai para o lado de fora mais próximo (busca até 90 m; antes 25 m); se não houver lugar fora, vai para perto do ponto inicial **com o conteúdo** (nada se perde). |
| `game/js/main.js` | ao continuar um save antigo, o aviso do início ganha " · Cidade atualizada: as mesas foram refeitas." |
| `game/js/loot.js` | só o comentário (a regra do loot por tipo de prédio é a mesma da v12: `envOf` + `LOOT`). |

Por que as mesas antigas continuam iguais dentro de cada prédio: o sorteio das posições é o mesmo; a regra nova só **acrescenta**
mesas depois das que já existiam (prédios de 60–90 m² e ≥ 150 m²). As mesas 0…n do mapa v2-praca1 têm as mesmas posições e o mesmo loot
(id = prédio×8 + n). Mesmo assim o save do mapa v2 sem `mesas` perde o loot: a versão serve para qualquer mudança futura da regra.

## 2. Números (mapa `v2-overture-2026-11-18-praca1`, 2.060 prédios)
| Faixa de área | Prédios | Mesas pedidas | Mesas colocadas |
|---|---|---|---|
| < 60 m² | 452 | 452 | 452 |
| 60–150 | 921 | 1.842 | 1.842 |
| 150–400 | 587 | 1.761 | 1.761 |
| 400–1.000 | 76 | 304 | 304 |
| 1.000–2.000 | 14 | 70 | 70 |
| ≥ 2.000 | 10 | 60 | 60 |
| **Total** | **2.060** | **4.489** | **4.489** (antes: 3.567 no mapa v2-praca1 com a regra antiga, medido no i1 do antes; v1 3.989) |

Por ambiente (loot como antes): casa 1.646 prédios / 3.325 mesas / 3.812 itens; comércio 343 / 908 / 1.340; galpão 19 / 93 / 145;
público 52 / 163 / 127. Total 5.424 itens (mais mesas = mais loot no total; por mesa a chance e os itens são os mesmos da v12).
Circulação: 319 posições recusadas por criarem canto inacessível (o sorteio tenta outra); 0 construções com área inacessível.

## 3. Referências dos testes (`test/audit/fixtures/`)
- `mesas_v13.json` (por prédio `[id, x, z, ry, w, d]`, com o mapa de origem) e `loot_v13.json` (por mesa `[vaga, item, qtd, u, v, ry]`, sem o martelo).
  Geradas por `test/etapa6/gerar_fixtures.js` (comando no topo do arquivo). Só gerar de novo se a regra mudar de propósito.
- Saíram `mesas_v11.json`, `mesas_antes_circulacao.json` e `loot_v12.json` (mapa v1; continuam na tag `restauracao-pre-mesas-v13` e em `versao-12`).

## 4. Testes ajustados (e por quê)
- **g2**: compara com `mesas_v13.json` e confere que a referência é do mesmo mapa. Saiu a comparação "só mudaram prédios com canto
  inacessível" (era histórica da v11: compara com as mesas de antes da correção de circulação, que não existem para prédios novos).
  Entrou a verificação da quantidade pela área (nenhum prédio com menos ou mais mesas do que a regra pede).
- **g1**: (a) o ponto de onde o jogador anda até a mesa agora também precisa estar livre de parede/caixa/outra mesa (salvaguarda);
  (b) antes de andar, espera o jogador ser liberado (`P.hold`, colisões do entorno carregando) e quadros segurados não contam como
  "parou" — numa rodada carregada o jogador ficou parado a 1,65 m e o teste marcou falha de colisão (causa exata não confirmada;
  na rodada seguinte, com a mesma mesa e o mesmo ponto, passou); (c) a captura de tela (só ilustração) tem 90 s e não derruba mais
  o teste — antes estourava 30 s e o determinismo e o save antigo nunca rodavam; (d) recarregar a página espera até 120 s (no Médio
  carregado passou de 30 s).
- **h1**: passo 7b novo — save v12 (sem `map`/`mesas`) e save do mesmo mapa com mesas v12: inventário idêntico, loot zerado, mesa
  com todos os itens, resto de loot sobre a mesa no chão (fora do prédio se o mapa mudou), save regravado com `mesas: 'v13'`.
- **i1**: referência `loot_v13.json` em vez de `loot_v12.json`.
- **e1**: confere que o baú de teste e os itens do início ficam fora dos prédios do mapa v2.
- **h2**: sem mudança (modo `#teste`).
- `test/etapa6/save_mapa.js`: + baú com itens no meio do maior prédio, + save com mesas antigas (loot zerado, nada movido),
  + "sem lugar fora" simulado (baús e item vão para perto do início com o conteúdo).
- `test/etapa6/custo_mesas.js`: custo de gerar as mesas perto do início, regra antiga × v13, no mesmo navegador.

## 5. Resultados
Ver `docs/etapa6/TESTES.md` §Mesas v13 (logs em `test/etapa6/out/mesas/` e `test/etapa6/out/mesas2/`).

## 6. Para a equipe de interiores
O formato do prédio não mudou. As mesas continuam por prédio (`b.tables`, id prédio×8 + n, até 6 por prédio). Se os interiores
colocarem móveis no térreo, eles precisam entrar como obstáculos em `obstaclesFor`/`circulationGridGen` (`furniture.js`) e a
`MESAS_VERSAO` precisa subir (as mesas mudariam de lugar e o loot salvo deixaria de bater).
