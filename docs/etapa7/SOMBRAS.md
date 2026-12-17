# Etapa 7 · L3p — Protótipo de sombras: decisão

Data: 2026-12-04. Ramo isolado `etapa7-l3p` (worktree `/home/user/palhoca-z-etapa7-sombras`, criado da branch `etapa7` em 1ae5111).
Ponto de restauração: tag `etapa7-l3p-antes` + `/home/user/palhoca-z-backups/etapa7-l3p-antes.tgz`. **Nada disto vai para o jogo**: o
protótipo só liga com `?sombra=<modo>` na URL e fica no ramo isolado. **Os caminhos `game/js/sombras_proto.js` e
`test/etapa7/l3p/…` citados abaixo existem só no ramo `etapa7-l3p`** (commits abf0b74, fb41f39, 88048d4).

## 1. Decisão

**Caminho escolhido para o L3/L4/L5: (b) luzes próprias** — 2 (Médio) ou 3 (Alto) `DirectionalLight`, a luz 0 é o próprio `G.sun`, as
outras têm cor e intensidade 0 e só emprestam o mapa de sombra; a escolha da cascata fica num **trecho global do shader** (troca só o
bloco das luzes direcionais do `lights_fragment_begin` e acrescenta uma função no `shadowmap_pars_fragment`, do mesmo jeito que o
`atmos.js` já troca a névoa). O encaixe por texel é a mesma conta do `CSM.js` (feita no espaço da luz). O `CSM.js` **não** entra.

Por quê (tudo medido ou lido no código, detalhes abaixo):
1. **Mesma imagem e mesmas chamadas** que o CSM corrigido (diferença média de 0,6–1,4 níveis de cinza para a referência; chamadas de
   sombra dentro de ±10% entre as duas opções). A escolha é de integração, não de qualidade.
2. **Nenhum programa novo** no Médio e no Alto (53 = 53 do jogo atual, contando todos os materiais). O CSM dá +1 (54).
3. **Nenhum registro de material.** Com o CSM cada material precisa de `setupMaterial` antes de compilar; no protótipo 27–28
   materiais foram registrados na abertura e **3–4 chegaram depois** (interiores criados aos poucos) → recompilação no meio do jogo,
   contra a regra do plano. Com (b) todo material padrão do three já sai certo, inclusive os criados em jogo.
4. **Não apaga os ganchos.** O `CSM.setupMaterial` **substitui** o `onBeforeCompile`: 5 materiais com gancho próprio (tintable/vidro
   das casas, telhado de longe, chão, rua) perderiam o gancho. No protótipo do CSM foi preciso encadear à mão e criar a chave de
   programa (`customProgramCacheKey`), senão materiais diferentes com o mesmo gancho encadeado ganhariam a mesma chave. Com (b) os
   ganchos ficam intactos (o trecho mexe em `#include`s que nenhum gancho do jogo troca).
5. **Menos código copiado do three.** O `CSMShader` traz uma cópia inteira do `lights_fragment_begin`, e **essa cópia já está velha
   no 0.170**: a chamada `getPointShadow` não tem o argumento `shadowIntensity` (não compila se um dia houver `PointLight` com sombra).
   (b) só substitui o bloco das direcionais e acusa erro na abertura se o texto do three mudar.
6. **Transição mais barata**: (b) mistura o *fator de sombra* das duas cascatas e chama `RE_Direct` uma vez; o CSM com `fade` chama
   `RE_Direct` duas vezes na faixa de transição. Tamanho de mapa por cascata (2048/2048/1024) já é natural em (b); no CSM precisou de
   correção (ver §3).
7. **`G.sun` continua sendo a luz 0 de verdade** (o `ajuste.js`, `c1_dia_noite`, `capturas.mjs`, `dark*.js` seguem lendo/escrevendo nela).

Risco principal de (b): é uma troca global de trecho de shader do three (como a névoa). Se o three for atualizado, o trecho pode
precisar de ajuste — o protótipo já para com erro claro na abertura se não achar o texto esperado.

## 2. O que foi confirmado no código do three 0.170 (cópia usada: `tools/node_modules/three`, a mesma servida no lugar do CDN)

- **`shadow.camera.layers` NÃO é respeitado.** `WebGLShadowMap.renderObject` faz `object.layers.test( camera.layers )` com a câmera
  **da cena** (a que o `WebGLRenderer.render` passa para `shadowMap.render( shadowsArray, scene, camera )`), não com a câmera da sombra
  (`three.module.js`, linhas ~22640 e 30081). Confirmado também no navegador: com a câmera de sombra da cascata 2 numa camada vazia
  (30), as chamadas dela continuaram **143 → 143** (luzes) e **145 → 145** (CSM).
- **Saída que funciona (testada):** trocar a máscara da câmera da cena **durante a passada daquela luz** (gancho no
  `shadow.updateMatrices` de cada luz, que o `WebGLShadowMap` chama uma vez por luz antes de desenhar; restaura ao fim do
  `shadowMap.render`). A lista da cena já foi montada antes da passada de sombra, então a imagem não muda. Com a cascata 2 só com
  objetos parados (camada 2; copas e zumbis fora): **143 → 122** chamadas (luzes) e **145 → 122** (CSM). Custo: 0 chamada, 0 programa.
  → O ritmo do plano (cascata 2 a cada 2 quadros, só parados) **é possível**, por esse caminho e não pelo `shadow.camera.layers`.
- `shadow.autoUpdate/needsUpdate` são lidos **por luz** no `WebGLShadowMap.render` (linha ~22420): dá para atualizar a cascata 2 a cada
  2 quadros. O `shadow.matrix` só é refeito quando a luz é desenhada, então mapa e matriz ficam sempre do mesmo quadro (não descasa).
- `gl.finish()` **não espera** no Chrome (medido: 0 ms). Para medir tempo no SwiftShader é preciso `readPixels` de 1 pixel.

## 3. Correções que o `CSM.js` do 0.170 precisa (se um dia for usado)

| problema | efeito | correção no protótipo |
|---|---|---|
| encaixe usa `this.shadowMapSize` para todas as cascatas | com 2048/2048/**1024** a cascata 2 do Alto **treme meio texel** (teste numérico: 0,5 texel) | subclasse `CSMPz.update()` usa o `mapSize` de cada luz → 0 |
| `setupMaterial` substitui o `onBeforeCompile` | apaga tintable/vidro/telhado/chão/rua | encadear + `customProgramCacheKey` próprio (o que o L0 chama de `encadearShader`) |
| `CSMShader` com `getPointShadow` sem `shadowIntensity` | não compila com `PointLight` com sombra | acrescentar o argumento |
| cada cascata usa a cor da própria luz; materiais fora do registro somam todas | material não registrado ficaria N× mais claro | luzes 1..N com cor 0 + trecho do CSM lendo a cor da luz 0 |
| precisa registrar cada material antes de compilar | 3–4 recompilações em jogo no protótipo | (sem correção simples; é a razão principal para (b)) |

## 4. Números (SwiftShader, PC 960×540, praça, câmera fixa; zumbis escondidos)

Tomadas: praça (176,2; −1,6) olhando a Igreja Matriz e olhando o chão, às **08h** e **17h30**, tempo e clima congelados.
Script: `test/etapa7/l3p/l3p.cjs` (um por vez, `rodar.sh`, carga < 5 no início; logs e json em `test/etapa7/l3p/out/`).
Divisões: Médio 0–20 / 20–70 m (1024²+1024²); Alto 0–12 / 12–45 / 45–140 m (2048²+2048²+1024²); transição 2 m / 6 m e esmaecimento
final de 10 m (Médio) / 20 m (Alto); lightMargin 70 m (e uma rodada extra com 160 m); bias proporcional ao texel. Leve: um mapa 1024², caixa ±20 m, 8 m à frente
da câmera, esmaece nos últimos 4 m.

### 4.1 Chamadas de sombra por quadro (cena igual nas três opções)

| Q | tomada | atual (1 mapa) | (b) luzes: total (por cascata) | (a) CSM: total (por cascata) |
|---|---|---|---|---|
| Médio | 08h igreja | 60 | 136 (58 / 78) | 136 (58 / 78) |
| Médio | 08h chão | 60 | 141 (58 / 83) | 133 (58 / 75) |
| Médio | 17h30 igreja | 68 | 120 (48 / 72) | 135 (55 / 80) |
| Médio | 17h30 chão | 68 | 120 (46 / 74) | 133 (55 / 78) |
| Alto | 08h igreja | 97 | 309 (63 / 103 / 143) | 314 (65 / 104 / 145) |
| Alto | 08h chão | 97 | 309 (61 / 101 / 147) | 282 (63 / 97 / 122) |
| Alto | 17h30 igreja | 105 | 256 (40 / 83 / 133) | 321 (60 / 109 / 152) |
| Alto | 17h30 chão | 106 | 266 (41 / 83 / 142) | 302 (62 / 99 / 141) |
| Leve | 08h igreja / chão / 17h30 igreja / chão | 0 | 71 / 70 / 56 / 54 (mapa único) | — |

Cena (sem sombra): Médio 112–125, Alto 142–150, Leve 90–104 chamadas, iguais nas opções.

**Leitura:** com "todo objeto que já projeta sombra hoje" em todas as cascatas, o Médio fica **+52 a +81** (orçamento do plano
+35–70, ainda sem o L4) e o Alto **+150 a +216** (orçamento +70–130). **Não cabe sem o filtro "cascatas de longe só com objetos
grandes"** do plano: a cascata 2 sozinha tem 122–152 chamadas. Com a cascata 2 só de objetos parados (−21) e a cada 2 quadros, a média
do Alto cai ~60–75 chamadas/quadro, ainda acima. O L3 precisa de um corte por tamanho/distância nas cascatas 1 e 2 (ex.: só prédios,
caixas do LOD, troncos e copas grandes) — a ser medido no L3.

Texel (cm): Médio 5,8 / 20,3 (hoje 7,8 até 40 m); Alto 1,7 / 6,5 / 40,5 (hoje 5,4 até 55 m); Leve 3,9 (±20 m).

### 4.2 Tempo de desenho (SwiftShader — só indicativo)

O SwiftShader é CPU e a máquina estava com carga 4–7 (outros agentes testando): o mesmo quadro variou até ±30% entre rodadas.
Mediana de 5 quadros (sincronizado por `readPixels`), ms:

| Q | opção | 08h igreja | 08h chão | 17h30 igreja | 17h30 chão |
|---|---|---|---|---|---|
| Médio | atual | 2616 | 3314 | 2668 | 3487 |
| Médio | luzes | 1609 | 2183 | 2984 | 3990 |
| Médio | CSM | 1582 | 2001 | 1663 | 3118 |
| Alto | atual | 4185 | 5122 | 3379 | 4244 |
| Alto | luzes | 3695 | 4736 | 4032 | 4591 |
| Alto | CSM | 4213 | 4738 | 4364 | 4962 |
| Leve | atual | 577 | 876 | 716 | 876 |
| Leve | mapa 1024² | 596 | 702 | 565 | 683 |

Segunda rodada do Médio (mesmo código, 20 min depois): luzes 1606 / 2044 / 1639 / 4869 e CSM 2980 / 3812 / 3041 / 3995 — a ordem
entre as opções inverteu, ou seja, é ruído da máquina. As chamadas foram idênticas nas duas rodadas.

Dentro do mesmo teste, desligando só a passada de sombra: Médio luzes −150 a −260 ms, CSM −180 a −200 ms; Alto luzes e CSM −500 a
−900 ms; Leve −100 a −135 ms (≈ 20% do quadro). **Conclusão honesta:** o SwiftShader não separa (a) de (b) — o ruído é maior que a
diferença; o custo real de GPU só o Redmi (R1/R2) e um iPhone/PC com GPU mostram.

### 4.3 Programas de shader

Contagem = todos os materiais da cena compilados (inclusive interiores escondidos), `programasTodos` no log. Só vale nas rodadas em
que os interiores em volta já tinham carregado (programas nas tomadas = 52–53): numa rodada em que não carregaram em 150 s deu 38.

| Q | atual | (b) luzes | (a) CSM |
|---|---|---|---|
| Leve | 23 | 35 com o mapa 1024² (**+12**) | — |
| Médio | 53 | **53 (+0)** | 54 (+1) |
| Alto | 53 | **53 (+0)** | 54 (+1) |

No Leve, ligar a sombra cria a variante "com mapa de sombra" de cada material Lambert (+12). Precisa nascer na abertura (o plano já
manda) e entra no tempo de abertura do Redmi.

### 4.4 Tremor (teste numérico, sem GPU) — `test/etapa7/l3p/tremor.mjs`

Sol parado, câmera anda 100 m em passos de 13 cm (e gira 360° parada); pontos fixos do mundo projetados na matriz de sombra que o
three usa. Pior deslocamento dentro do texel (0 = sem tremor), Médio e Alto, 08h e 17h30:

| opção | andando | girando |
|---|---|---|
| (b) luzes | **0** em todas as cascatas | **0** |
| (a) CSM corrigido | **0** | **0** |
| CSM.js do 0.170 sem correção | 0 / 0 / **0,5 texel na cascata 2 do Alto** | idem |
| jogo atual (encaixe em X/Z do mundo) | **0,5 texel** | 0 |

O "rastejar" com o sol girando continua (limite assumido no plano). O teste vira o aceite (a) do L3.

### 4.5 Brilho

Luminância média das capturas comparada com o jogo atual: Médio −0,1% a +1,1%; Alto −0,3% a +0,9%, exceto **17h30 olhando o chão:
+4,8% (luzes) / +5,3% (CSM)** com lightMargin 70 — sombra faltando, resolvida com 160 m (−0,2%), ver §5. Luzes 1..N com cor 0 funcionam: nenhum material ficou mais claro. Leve com sombra: −2% a
−10% (a sombra escurece um Lambert que foi calibrado sem sombra; o L5 já prevê recalibrar).

## 5. O que as capturas mostram (olhadas uma a uma)

Folhas: `test/etapa7/l3p/out/folha_q1.jpg`, `folha_q2.jpg`, `folha_q0.jpg` (colunas atual / luzes / CSM).
- 08h: sombras das palmeiras, árvores e prédios no lugar nas três opções; perto da câmera a borda fica visivelmente mais nítida no
  Alto (texel 1,7 cm contra 5,4). Sem acne nem "descolamento" visível com o bias proporcional ao texel.
- **17h30 olhando o chão (Alto e Médio): faltava sombra com lightMargin 70 m — corrigido com 160 m (testado no Alto).** No jogo
  atual a parede cinza da esquerda e a rua estão na sombra de um prédio do lado do sol; em (a) e (b) com margem 70 a parede aparecia
  iluminada (+4,8% / +5,3% de luminância). Causa: com o sol a ~7° o prédio que faz a sombra fica fora da profundidade da caixa
  (o jogo atual põe a luz a 150 m). Rodada extra de (b) no Alto com `&margem=160`: a sombra volta (luminância −0,2% do atual, diferença
  média 1,0), custo +1 a +13 chamadas de sombra por quadro (310 / 322 / 263 / 270). Imagem: `test/etapa7/l3p/out/m160_17h30_chao.jpg`
  (atual / margem 70 / margem 160). **O plano dizia lightMargin 60–80 m: usar ≥ 150–160 m.** O padrão do `sombras_proto.js` passou
  para 160 depois das rodadas (as rodadas principais da tabela usaram 70; o teste de tremor foi refeito com 160 e segue 0).
- **17h30 Médio, rua da esquerda:** o CSM mostra uma faixa escura na rua que o atual e (b) não mostram (diferença média 1,8 contra
  0,6). Não investigado; mais um motivo para não usar o CSM sem estudar.
- Leve: o mapa de 1024² dá sombra nítida até ~16 m e esmaece até 20 m (sem linha dura, mas dá para ver onde ela acaba olhando a rua
  longa às 08h). Às 17h30 a sombra do Leve quase some (o Lambert do Leve tem pouco sol direto nessa hora).

## 6. O que cabe no Leve (plano L5)

- **Funciona** (testado no SwiftShader): um mapa 1024² numa caixa de ±20 m um pouco à frente, esmaecendo nos últimos 4 m, no mesmo
  trecho de shader de (b) com N = 1. Texel 3,9 cm. Sem tremor (mesmo encaixe).
- **Custo medido (SwiftShader):** +54 a +71 chamadas de sombra (orçamento do L5: +15–35), +12 programas, ~+20% de tempo de quadro.
  O protótipo mandou projetar sombra "tudo que não é chão/vidro/interior" (2.954 malhas); o L5 precisa limitar à lista do plano
  (prédios < 25 m, árvores, carros, postes, zumbis) e cortar por distância os `InstancedMesh` com `frustumCulled=false`.
- **Não medido:** GPU do Redmi. Pela prioridade do responsável (imagem nítida primeiro, sombra que se mexe reduz primeiro), o L5 só
  liga a sombra real se a R1/R2 mostrar folga; senão ficam as bolhas + escurecido.

## 7. Consequências para L2, L3, L4, L5, L6, L11

- **`customDepthMaterial` (vento L2, copas L6, pássaros L11):** caminho padrão do three (`MeshDepthMaterial` + `RGBADepthPacking` com o
  mesmo deslocamento no vértice). Com (b) vale para todas as cascatas sem nada especial (o `WebGLShadowMap` usa o
  `customDepthMaterial` da malha em toda luz direcional).
- **L3:** usar o `sombras_proto.js` do ramo isolado como ponto de partida (`esferaFatia`, `encaixar`, `instalarChunkCascatas`,
  `medirPorLuz`). Trocar no plano "por `layers` da câmera de sombra" por "troca da máscara da câmera da cena durante a passada da
  cascata 2 (gancho no `shadow.updateMatrices`)". Incluir o corte por tamanho nas cascatas 1–2 (o orçamento não fecha sem ele) e
  usar lightMargin ≥ 150–160 m (§5).
- **L4:** cada objeto novo que projeta sombra entra em todas as cascatas cuja caixa ele toca; o custo do L4 é maior que o previsto se
  não houver o corte por tamanho.
- **L5:** mesmo trecho (N = 1). A troca de `castShadow`/`receiveShadow` e o `shadowMap.enabled` precisam acontecer na abertura (o
  protótipo fez antes do 1º quadro: 0 erros).

## 8. Testado × não testado

- **Testado (SwiftShader):** as três opções no Médio e no Alto e o Leve 1024², 0 erros de console/compilação em todas as rodadas;
  chamadas por cascata; programas; tremor (Node); `shadow.camera.layers` ignorado; troca de máscara funcionando; brilho; capturas.
- **Não testado:** GPU real (PC, iPhone, Redmi) — custo de verdade e precisão `mediump`; noite (lua) e lanterna; atualização da cascata
  2 a cada 2 quadros andando (o mecanismo foi lido no código e a máscara testada, mas o ritmo alternado não foi rodado); outras
  tomadas além da praça; o filtro por tamanho; tela de celular (só PC 960×540).
- **Planejado (não feito aqui):** tudo do L3/L4/L5 no jogo.

## 9. Arquivos (ramo `etapa7-l3p`)

- `game/js/sombras_proto.js` — protótipo (modos `atual`, `csm`, `luzes`, `leve`; `&camadas=1`, `&margem=<m>`).
- `game/js/main.js` — 2 linhas: importa e liga o protótipo só com `?sombra=`.
- `test/etapa7/l3p/l3p.cjs` (medida + capturas), `rodar.sh` (um por vez), `tremor.mjs` (Node), `folha.py`, `lum.py`.
- Saídas: `test/etapa7/l3p/out/` (logs, json, `img/`, folhas).
