# Etapa 5 — Quintais (PLANO §9)

> Branch `etapa5-interiores`, cópia `/home/user/palhoca-z-interiores`. Restauração antes desta parte: tag `restauracao-pre-quintais`
> + `/home/user/palhoca-z-backups/restauracao-pre-quintais.tgz`. Legenda: ✅ testado · 🟡 testado em parte · 📋 não feito.
> Créditos Meshy/Higgsfield usados nesta parte: **0** (as 4 peças do Meshy já existiam no kit).

## 1. Arquivos
| Arquivo | O que faz |
|---|---|
| `game/js/interiores/quintal.js` | **o quintal de cada casa** (só dados, roda no Node): lote estimado, zonas, corredor porta→portão, muro de divisa, chão, objetos, folha do portão. Semente própria `QUINTAL_SEED` (não usa o sorteio da cidade). Gerador em passos (`gerarQuintalGen`) |
| `game/js/interiores/quintal_jogo.js` | gerente no jogo (`world.interiores.qt`): gera perto do jogador em fatias, desenha numa malha só, colisores por raio, quebra e explosão |
| `game/js/kit_moveis.js` | peças novas: `muro_divisa` (reboco, tijolo, bloco, madeira, tela), `placa_cimento` (cimento, lajota, lajota cinza; trincada; peça faltando), `tufo`, `piscininha`, `arvore_frutifera` (manga, goiaba, laranja, jabuticaba), `portao` |
| `game/js/interiores/index.js` | liga o gerente (tick, golpe `quintal`/`muroq`, explosão) |
| `game/js/world.js`, `player.js` | golpe/tiro roteiam `quintal` e `muroq` (1 linha cada) |
| `game/js/zombies.js` | zumbi perseguindo bate também no muro de divisa (`muroq`), como já batia no muro da frente (PLANO A3; 1 linha) |
| `test/etapa5/qt1_validador.js` | verificador **independente** (mundo real: prédios, ruas, muro da frente, troncos, portas) + circulação na régua do g2 |
| `test/etapa5/node/qt1_node.mjs` | QT1 sem navegador: as 2.241 casas, verificador, circulação com os vizinhos, determinismo, tempo, triângulos |
| `test/etapa5/qt1_quintais.js` | QT1 no navegador (todas as casas = Node, jogo, colisão, caminho, quebra, explosão, fotos) |
| `test/etapa5/qt2_bairro.js`, `a4_qt.js`, `flu2_qt.js` | custo: andando no bairro (com × sem quintais), chamadas/triângulos parado, FLU2 com o tempo dos quintais à parte |
| `test/etapa5/rodar_quintais.sh` | QT1 Leve/Médio + medições + regressões, uma por vez |

## 2. Regras (o que o gerador faz)
- **Quem tem quintal**: casa (`tipo casa`), área ≤ 400 m², até 3 andares. 2.240 de 2.241 casas recebem quintal (1 sem área livre).
- **Lote estimado**: grade de 0,5 m alinhada ao mundo; cada célula vai para a casa mais perto (Voronoi pelos contornos, até 8 m). Fora:
  rua + calçada (meia largura + 2,4 m + 0,2), prédios, muros, troncos, o que fica do lado de fora do muro da frente, fora do mapa. Só
  fica o pedaço que encosta na casa. Zonas: frente / lateral / fundos pela normal da porta.
- **Muro da frente e portão**: mantidos como estão (`map.json` e `houses.js` não mudaram). No vão do portão entra a **folha** (uma ou
  duas se o vão > 1,6 m), aberta para dentro, sem encostar na casa nem no muro (sensor: não segura o jogador).
- **Corredor da porta**: da porta até o portão (ou 4 m para fora) fica livre e recebe caminho de placas (cimento ou lajota).
- **Muro de divisa novo** (alvenaria com chapim, tijolo aparente, bloco, cerca de madeira, tela): só na divisa entre dois lotes, nunca
  na frente, ≥ 2 m de qualquer porta, sem encostar em nada (toda célula a 1,75 m é de um dos dois lotes) — não fecha passagem. Feito
  por um só dos dois vizinhos (o de menor id). Trechos ≤ 2,5 m (cada um quebra sozinho).
- **Chão**: grama, terra, misto (manchas de terra) ou cimentado; calçada de placas em volta da casa (72%, 0,8/1,0/1,2 m); área de lajota
  nos fundos (18%). Placas com junta, algumas trincadas, 1 em 23 faltando.
- **Objetos** (todos pedidos): caixa d'água (na laje das casas de laje ou numa torre nas de telhado), tanque, varal com roupa,
  churrasqueira (no muro de divisa ou na casa), árvore frutífera, casinha de cachorro, piscininha, entulho, mesa + cadeiras de plástico,
  bicicleta, carrinho de mão, bananeira, costela-de-adão, vasos, lixeira, mangueira, pneu, tambor, tufos de capim.
- **Circulação** (régua do g2: grade 0,25 m, raio do jogador 0,33 m, a partir da borda e da porta): cada muro e cada objeto **sólido** só
  entra se não deixar nenhuma célula do lote presa (tolerância 0, acumulada). Objeto sólido fica a ≥ 0,7 m do lote vizinho quando não
  há muro entre eles (dois tanques, um de cada lado da divisa, fechavam a passagem — achado do QT1).
- **Determinístico e variado**: só depende do mapa e do id; 4–5 variantes por peça; estado do quintal (cuidado / velho / abandonado)
  muda a quantidade de entulho, pneu etc.

## 3. No jogo (raios, orçamento)
| | Leve | Médio | Alto |
|---|---|---|---|
| Quintal P (perto: placas com junta, tufos, miudezas, 1 modelo do Meshy) | 7 m / máx. 1 | 12 m / 2 | 18 m / 4 |
| Quintal M (objetos grandes; calçada vira chão de cimento) | 18 m / 3 | 30 m / 7 | 45 m / 12 |
| Teto da malha | 24 mil vértices | 60 mil | 110 mil |
| Colisores | lote a ≤ 10 m (sai a > 16 m), teto 40, 15 por quadro | igual | igual |
- **Os raios ficaram menores que os do PLANO** (RQ 30/45/60 m): o orçamento de triângulos e de memória do celular já está ocupado pelos
  interiores, mobília e detalhe; com 18 m no Leve o quintal da casa ao lado e o da frente aparecem. Ver §6.
- **1 malha para todos os quintais perto**, com o material da mobília (`I.mob.mat`): nenhum programa novo (QT1 conferiu). Leve = +1
  chamada; Médio/Alto = +2 (a malha entra na passada de sombra, como o PLANO previa).
- Geração em passos dentro da fatia dos interiores (mínimo 0,15 ms quando falta quintal perto); desenho do lote em passos (3 peças por
  passo); troca P↔M só com a malha nova pronta.
- **Quebra**: hp da peça (muro de divisa 50, como o muro da frente; tanque/churrasqueira 80; cadeira 10…), destroços pelo `_shatter`,
  colisor sai, desenho recompõe. Fica quebrado ao sair e voltar (memória por casa, como a mobília; não vai para o save). Explosão quebra
  no raio. Laje que cai derruba a caixa d'água; muro da frente que cai perto do portão derruba a folha.

## 4. Testes
| Teste | Resultado |
|---|---|
| `qt1_node.mjs` (2.240 quintais) | ✅ verificador 0 falhas; circulação com os quintais dos vizinhos 0 lotes com área presa (máx. 1 célula de 0,0625 m², abaixo da régua); determinismo em ordem inversa 0 diferentes; todos os objetos pedidos aparecem; tri M p90 1.092 |
| `kit_node.mjs` | ✅ 87 tipos, 0 falhas |
| `qt1_quintais.js` Leve | ✅ 17 de 17 (ver `out/qt_final/qt1_q0.log`) |
| `qt1_quintais.js` Médio | ✅ 17 de 17 (`out/qt_final/qt1_q1.log`). Numa rodada anterior o yaw do jogador ficou NaN na fase do caminho (achado intermitente, igual ao do MB1); a armadilha do teste mostrou que nasce no `player.js:84` (suavização do olhar). Causa provável: passo de tempo negativo do relógio sintético do teste (corrigido no teste); **não confirmada** |
| a4 / a4_qt Q0–Q2, a2, g2, b4, FLU2 Redmi Leve e iPhone Médio, QT2 bairro Q0/Q1 | ✅ todos terminaram (código 0); números em §5 |

O QT1 no navegador confere: quintal de cada casa igual ao do Node (números arredondados a 1e-6: o `atan2` do Chromium e o do Node
diferem no último bit — sonda `qt_sonda.js`); casa perto desenhada no nível P numa malha só; custo em chamadas; colisor sólido segura o
jogador (tanque) e sensor deixa passar (cadeira, bicicleta); da porta até o portão andando sem travar; muro de divisa cai no 3º golpe,
continua caído depois de ir a 260 m e voltar; explosão; nenhum programa novo; posição sempre finita.

## 5. Medidas (antes = `out/dt_reg`, fim da parte do detalhe 3D; depois = `out/qt_final`)
**Atenção:** durante as rodadas "depois" outra equipe rodava testes de navegador na mesma máquina (carga ~7). Os tempos absolutos do
FLU2 ficaram piores **também nos trechos sem quintal**; por isso o custo dos quintais foi medido à parte (com × sem no mesmo trajeto, e
o tick dos quintais cronometrado dentro do FLU2).

| Medida | Antes (`dt_reg`) ou sem quintais (mesma rodada) | Depois |
|---|---|---|
| a4_qt Leve, praça: chamadas / triângulos | 90 / 275 mil (sem quintais) | **91 / 281 mil** (+1 chamada, +6,2 mil tri; 4 quintais: 292 P + 3 M) |
| a4_qt Leve, bairro denso | 81 / 228 mil | **82 / 234 mil** (+1, +6,4 mil) |
| a4_qt Médio, praça / bairro | 165 / 616 mil · 180 / 586 mil | **167 / 644 mil · 182 / 614 mil** (+2 com a sombra; 9 quintais, 14 mil tri) |
| a4_qt Alto, praça / bairro | 238 / 897 mil · 251 / 863 mil | **240 / 956 mil · 253 / 909 mil** (16 quintais, 23–30 mil tri) |
| a4 original (espera 3,5 s: quintal ainda não pronto) | Q0 91/79/64 · Q1 167/182/123 | Q0 91/79/64 · Q1 167/182/124 (igual) |
| Malha dos quintais (vértices usados / teto) | — | Leve 18,7–19,3 mil / 24 mil · Médio 41,8 mil / 60 mil · Alto 89 mil / 110 mil |
| Programas | Leve 18 · Médio 43 | iguais; QT1: 0 programa novo da malha dos quintais |
| QT2 bairro Leve: tempo do quadro (CPU, sem desenho) média / p95 / p99 | sem quintais 2,41 / 5,9 / 9,9 ms | com 2,72 / 6,4 / 9,2 ms; tick dos quintais média 0,44, p95 1,3, p99 3,2, máx 12,6 ms (48 quintais gerados, 87 recomposições) |
| QT2 bairro Médio | sem 6,9 (p95) / 12,3 (p99) ms | com 6,8 / 10,0 ms; tick média 0,58, p95 1,7, p99 3,4, máx 22,4 ms (69 gerados) |
| FLU2 Redmi Leve (rua longa) cpuTotal p95 / p99 / máx | 4,1 / 5,1 / 58 ms | 6,0 / 10,0 / 113 ms (máquina carregada); tick dos quintais: soma 119 ms em 120 s, p99 1,0, máx 18 ms |
| FLU2 iPhone Médio cpuTotal p95 / p99 / máx | 4,8 / 6,7 / 99 ms | 7,4 / 13,3 / 104 ms (máquina carregada); tick dos quintais: soma 124 ms em 120 s, p99 1,8, máx 17,7 ms |
| FLU2 chamadas p50 / triângulos p50 | Redmi 13 / 67 mil · iPhone 17 / 67 mil | Redmi 13 / 67 mil · iPhone 17 / 67 mil |
| a2 (6 voltas): colisores / heap | 8.367 / 104 MB (estável) | 8.359 / 127 MB (estável entre as voltas: não vaza) |
| g2 (mesas) / b4 | OK / OK | OK, mesas idênticas às da v11 / OK |
| Memória: geração de um quintal | — | grades temporárias ~0,5 MB; buffer por quintal P ~0,9 MB, M ~0,15 MB (soltos ao sair) |

Tempo da geração (Node, aquecido, 2.240 casas): por quintal p50 18 ms, p95 39 ms (em ~310 passos); passo p50 0,9 ms, p95 4,9 ms.
No navegador sem GPU: por casa p50 17 ms, p95 40 ms; o passo mais longo registrado no QT1 foi 53–88 ms (primeiras gerações depois de
teleporte, código frio e máquina carregada); andando no bairro (QT2) o tick dos quintais passou de 8 ms em 2–4 de 2.988 quadros.

## 6. Limitações e pendências
- Os raios são mais curtos que os do PLANO (§3). Ampliar exige medir de novo no aparelho real.
- O PLANO pedia malha por setor de 48 m e o muro por instâncias com o material `house`; aqui é uma malha só para os quintais perto,
  com o material da mobília (mais simples, mesma chamada, sem programa novo).
- O muro de divisa é desenhado pela malha do quintal (some além do raio M). De longe não há muro de divisa.
- O lote é estimado (não há dado de lote): em quarteirões muito apertados o quintal pode ficar pequeno ou em pedaços.
- **Passos longos**: no navegador ainda aparecem passos de 10–90 ms (primeiras gerações, código frio, coleta de lixo). Próximo passo:
  achar o trecho (provável: busca de circulação na grade fina num lote grande, ou a malha do chão inteira num passo) e dividir; reduzir o
  lixo (a `pegada` cria arrays a cada tentativa).
- FLU2 depois foi medido com outra equipe usando a máquina; repetir o antes/depois com a máquina livre.
- O teste de colisão por raio de golpe/tiro foi feito chamando `hitStatic` direto (não pelo raio da arma).
- Testes sem GPU não medem a imagem final (luz, sombra, costuras).
- `docs/PROJECT_STATE.md` não foi atualizado aqui (fica para o coordenador ao fechar a etapa).
