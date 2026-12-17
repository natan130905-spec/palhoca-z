# Etapa 5 — Detalhe 3D (PLANO item 6 / §8)

Data: 2026-12-03. Pasta: `palhoca-z-interiores`, porta 8801. Nenhum crédito pago foi usado (Meshy/Higgsfield: 0 gerações).
Tudo é gerado por código: geometria, atlas de textura (desenhado num canvas) e normal map (calculado da altura).

## 1. O que entrou

| Item do pedido | Como ficou | Onde |
|---|---|---|
| Quinas gastas e chanfradas | Perfil de reboco chanfrado (45°) nas quinas externas em esquadro, com lascas que mostram o tijolo (mais embaixo) | `quina()` |
| Buracos e rachaduras com profundidade | Buraco em forma de estrela com anel de reboco de 12 mm, fundo de tijolo (65%) ou emboço; marcas de bala; rachaduras com lábios dos cantos das janelas/portas e soltas na parede | `faceInterna()`, `estrela()`, `anel()`, `rachadura()` |
| Reboco caído mostrando tijolo | Paredes de dentro (externas, interna antiga e divisórias, as duas faces) e fachada (cratera com tijolo ao fundo) | `faceInterna()`, `cratera()`, `fachada()` |
| Piso com juntas em relevo | Peça por peça: topo 6 mm acima do piso, junta 2,5 mm, peça faltando mostra o contrapiso (1 mm) com caquinhos; peça trincada e peça solta. Cerâmica, azulejo (banheiro/cozinha), porcelanato, taco (fiadas desencontradas), cimento queimado | `pisoPecas()` |
| Azulejo de cozinha/banheiro | Meia parede de azulejo 20 cm (1,5 m cozinha/serviço, 1,6 m banheiro), peças faltando, rejunte ao fundo | `azulejo()` |
| Rodapé | 7 cm, madeira ou pintado, com topo chanfrado; não no banheiro nem embaixo de porta | `faceInterna()` |
| Extras | Mancha de umidade embaixo, tomada e interruptor (caixinha de 1,2 cm) | `faceInterna()` |

Níveis por distância (`detalhe_jogo.js`):

| Qualidade | Perto = nível P (geometria) | Médio = nível M | Longe |
|---|---|---|---|
| Leve | até 7 m, 1 casa | até 20 m, 5 casas: placa lisa do piso com a junta desenhada na textura | nada |
| Médio | até 10 m, 2 casas | até 28 m, 8 casas | nada |
| Alto | até 14 m, 3 casas; peças do piso com chanfro (10 triângulos) | até 34 m, 12 casas | nada |

- **Normal map só no Médio e no Alto** (MeshStandardMaterial com normalMap). No Leve: Lambert com mapa e cor por vértice, o **mesmo
  programa da mobília** (nenhum programa novo). Parallax não foi feito (custo de shader; o relevo de verdade perto já resolve).
- Teto de triângulos do nível P: 14 mil / 30 mil / 55 mil (Leve/Médio/Alto); nível M: 1,5 / 3 / 5 mil. Cômodo que passaria do teto
  vira placa (ou fica de fora). Malha fundida: 66 mil / 120 mil / 210 mil vértices (2,8 / 5 / 8,8 MB).

## 2. Regras (o que o gerador garante)

- Determinístico pelo id do prédio (mesmo resultado em qualquer ordem e no navegador × Node). Estado da casa (conservada / velha /
  saqueada) igual ao da mobília.
- Gerado por raio, liberado longe (fica no cache só o que está em uso + 2 a 4).
- 1 malha fundida, buffers pré-alocados, **1 chamada de desenho**; nada de `mergeGeometries` por quadro.
- **Sem colisor.** O detalhe é só desenho; colisão, mesas e loot não mudam. Piso sobe no máximo 6 mm (topo da peça): mesa, loot e
  jogador continuam na mesma altura.
- Mobília pendurada na parede (quadro, armário aéreo) saiu 14 mm da face, para não ficar dentro do reboco de 12 mm.
- Cada grupo de triângulos é preso à peça que o segura: parede (`c:`), laje (`l:`), trecho de divisória (`d:`) ou chão (`p`).
  **Parede quebrada ou rachada em quadrados, laje caída ou divisória quebrada → o detalhe dela some** na hora (conferido a cada 5
  quadros e no momento da quebra da divisória). A destruição e a física não foram alteradas.
- Nada dentro de vão de porta/janela/vitrine; reboco e rodapé param antes do vão da parede vizinha na quina; piso só dentro do contorno.
- Geração em passos (1 fiada de piso, 1 pedaço de face, 2 paredes de fachada ou 1 quina por passo) dentro da fatia dos interiores. A
  troca de conjunto é sem buraco (o antigo fica até o novo estar pronto). Enquanto o mundo não está pronto (teleporte, setores com
  colisão carregando), o detalhe espera.
- Atlas desenhado em passos nos primeiros quadros (não trava a abertura).

## 3. Testes (porta 8801, um por vez, logs em arquivo)

Implementado e testado:

| Teste | Resultado | Log |
|---|---|---|
| DT1 Node, 2328 prédios × (P térreo, P andar 1, M), Leve/Médio/Alto | 8 OK em cada: verificador independente sem falha (piso na faixa e no contorno, nada em vão, M liso), determinismo em ordem inversa, tetos, relevo em 100% dos pisos P, nenhuma camada sobre outra no mesmo plano (z-fighting), mobília a 14 mm | `test/etapa5/out/dt_node_q{0,1,2}.log` |
| DT1 navegador Leve | 16 OK, 0 FALHA | `out/dt_final/dt1_q0.log` |
| DT1 navegador Médio / Alto | 15 OK, 0 FALHA cada | `out/dt_final/dt1_q1.log`, `dt1_q2.log` |
| a1, a3 (cena, LOD) | terminaram; LOD igual (lodDist 20) | `out/dt_reg/` |
| a4, a4_mob, a4_det (Leve/Médio/Alto) | terminaram (números na seção 4) | `out/dt_reg/`, `out/dt_final/` |
| b4 (setores no celular) | terminou; ver seção 4 | `out/dt_reg/b4_q0.log` |
| c1 Médio, c2 Redmi e iPhone | 14 OK / 4 OK / 4 OK, 0 falha | `out/dt_reg/` |
| h1 (loot) | sem falha | `out/dt_reg/h1_q1.log` |
| MB1 Leve (mobília, depois da mudança de 14 mm) | 18 OK, 0 FALHA | `out/dt_reg/mb1_q0.log` |
| FLU2 Redmi Leve / iPhone Médio | terminaram | `out/dt_final/flu2_*.log` |

O que o DT1 de navegador confere: casa perto no nível P (piso com 10 alturas, reboco em 18 peças de parede e 6 trechos de divisória),
verificador independente na casa, nível M liso e sem parede, custo +1 chamada, nenhum colisor novo (refazer o detalhe mantém os
mesmos colisores), parede rachada e divisória quebrada → reboco some, longe (260 m) a casa sai do desenho, raios respeitados,
nada compila depois da abertura (11 fotos), no Leve o mesmo programa da mobília.

Capturas de perto (com e sem detalhe, antes/depois): `test/etapa5/out/dt/dt1_q{0,1,2}_{piso_rasante,sala_canto,cozinha_azulejo,fachada,quina}_{com,sem}.jpg`
e `dt1_q*_depois_quebra.jpg`; sonda da cozinha: `out/dt/sonda_coz_*.jpg`.

Erros achados e corrigidos nesta etapa (com teste que pega a volta):
1. Reboco por cima do azulejo (cortes de altura fora de ordem → z-fighting em manchas na cozinha/banheiro). Visto na foto, confirmado
   na sonda, corrigido; o DT1 Node agora reprova (443 níveis antes, 0 depois).
2. Olhar do jogador NaN no Médio/Alto logo na abertura: o atlas era desenhado de uma vez no construtor. Sonda: com o detalhe NaN, sem o
   detalhe ok, com o atlas em passos ok. Causa provável (não confirmada): passo de tempo negativo no 1º quadro depois do bloco longo.
3. Ler o canvas da altura na GPU levou 11,7 s num passo (Médio, sem GPU). Canvas de CPU (`willReadFrequently`): 248 ms no total.
4. Triângulo de chanfro do piso fora do contorno em prédio fora de esquadro (Alto); peça conferida em 8 pontos e chanfro em 3.

## 4. Medidas (antes = rodada final da mobília `out/mb_final`, `out/mb_v2`; depois = esta etapa)

Custo do detalhe (a4_det: mesma vista com a malha ligada × desligada, 3 pontos do a4):

| Qualidade | Chamadas | Triângulos a mais (praça / bairro denso / borda) | Casas no desenho |
|---|---|---|---|
| Leve | +1 | +10,0 / +14,9 / +14,5 mil | 4 / 5 / 3 |
| Médio | +1 | +16,7 / +38,1 / +31,0 mil | 7 / 10 / 3 |
| Alto | +1 | +36,6 / +70,0 / +58,7 mil | 10 / 4 / 3 |

Orçamento do PLANO para o Leve: +8 chamadas e +40 mil triângulos no total dos interiores (plantas ~4 mil, mobília ~16 mil). Com o
detalhe (máx. +14,9 mil) o Leve fica em ~35 mil e +3 chamadas: dentro. Maior passo de geração no a4_det: 5–9 ms.

Triângulos por prédio no nível P (média do Node, Leve / Médio / Alto): casa 10,2 / 11,2 / 17,5 mil; alto 13,1 / 21,5 / 35,1 mil.
Nível M: casa 141 triângulos.

Memória: buffer fixo 2,8 / 5 / 8,8 MB + atlas 512² (Leve, sem normal) ou 1024² com normal map (Médio/Alto, ~8 MB de textura com mipmaps).

Programas: Leve 18 (igual ao antes, nenhum novo). Médio/Alto: +1 programa do detalhe por estado do reflexo do céu (2 no total).
A contagem do Médio subiu de 28 para 41 no a4, mas **sem o detalhe também dá 39** (`out/dt/sonda_prog_q1_semdet.log`): todos os
materiais Standard compilam 2 vezes porque o reflexo do céu (PMREM) aparece depois dos primeiros quadros. Achado anterior, não desta etapa.

b4 (setores, Leve, 30/60 FPS): teleporte pronto em 133 / 33 ms com o detalhe; **sem o detalhe, na mesma hora, 100–133 / 33 ms**. A
diferença para a rodada da mobília (67 / 17 ms) é da máquina (dividida com outras equipes), não do detalhe; o detalhe soma no máximo 1
quadro em "jogador seria segurado" (4 × 3).

FLU2 (120 s andando na rua, com FLU_MEM): Redmi Leve cpu por quadro p50 1,4 / p95 4,0 / p99 5,0 ms, máx. 61,7; iPhone Médio
p50 2,0 / p95 5,8 / p99 9,3 ms, máx. 99,8; memória sem crescer (Redmi 160 → 115 MB, iPhone 139 → 121 MB). Na rodada da mobília:
Redmi p95 5,5 / p99 26,3; iPhone p95 9,8 / p99 40,6. A máquina estava menos carregada agora (3983 × 1463 quadros em 120 s), então a
comparação só mostra que não piorou, não que melhorou.

Tempo de geração (Node, máquina carregada): uma casa leva 10–50 ms no total, em 90–450 passos; passo típico < 2 ms, maior passo
2–15 ms medido isolado (`#524`, `#1558`), com picos raros de 100–800 ms quando o coletor de lixo do JS entra (carga alta).

## 5. Limitações (honestas)

- Relevo do piso é de no máximo 6 mm, o reboco tem 12 mm, a fachada ~8 mm: dá para ver de perto e de lado, não é escultura.
  Rachadura é uma fita com lábios levantados, não um sulco aberto na parede.
- Sem parallax. O normal map é procedural e simples (Sobel da altura desenhada).
- Casas fora de esquadro / não retangulares: o piso sai, mas as paredes de dentro não recebem reboco (só fachada e quinas em esquadro).
- Parede rachada em quadrados perde o reboco inteiro (não acompanha cada quadrado).
- Reboco da parede interna antiga que já nasce dentro de um vão (achado anterior das plantas) continua sendo desenhado ali (~500
  prédios × nível); o verificador conta à parte.
- No Alto, no bairro denso, a malha chegou no limite (209.988 de 210.000 vértices): casas M a mais ficaram de fora naquele ponto.
- Guardiões sem GPU não medem a imagem final no celular de verdade (luz, cor). FLU2 e a4 rodaram em navegador sem GPU.
- Primeiro passo do atlas no Médio/Alto ainda leva até 35 ms (1 vez, na abertura).

## 6. Pendências

- Passo de tempo do laço principal pode ficar negativo (`main.js`, `real = min(0.1, (now - last)/1000)`); sem limite em 0. Não
  mexido (fora do assunto); defesa do lado do detalhe feita (sem bloco longo).
- Programas Standard compilando 2 vezes no Médio/Alto por causa do reflexo do céu (achado anterior).
- Testar em celular de verdade (Redmi Note 11 no Leve, iPhone no Médio).
