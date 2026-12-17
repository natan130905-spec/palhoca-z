# Etapa 5 — QA final dos interiores

> Branch `etapa5-interiores`, cópia `/home/user/palhoca-z-interiores`, porta 8801. Base de comparação: tag `restauracao-pre-interiores`
> (cópia extraída com `git archive`, servida na mesma porta, um navegador por vez). Legenda: ✅ testado · 🟡 testado em parte · 📋 não feito.
> Créditos usados no QA: **0** (nenhuma geração Meshy/Higgsfield).

## 1. Erros reais achados e corrigidos (código do jogo)

| Commit | Erro | Como achou | Correção |
|---|---|---|---|
| `27c2045` | Passo de tempo do laço podia ser **negativo** (carimbo do rAF anterior a `this.last`). A suavização do olhar `1 − exp(−dt·k)` divergia → yaw NaN. Era o "NaN intermitente" do MB1/QT1/DT1 (causa antes não confirmada) | QA1 chama `G.loop` com tempo voltando | `main.js`: `dt = max(0, …)` |
| `ce49168` | Colisores da mobília criados a ≤ 10 m e tirados a > 10 m: andando na divisa, cria/tira em vaivém | QA1 (vaivém ±1,5 m na divisa) | tira só a > 16 m (histerese) |
| `ce49168` | Dados da mobília de prédios longe **cresciam sem limite** andando pela cidade | QA1 (volta de 12 casas) | prédios longe liberados (teto ~60 Leve / ~140 Médio/Alto) |
| `865e92e` | **Detalhe 3D saía PRETO no jogo** (reboco e piso): o canvas do atlas nascia 4×4 e crescia depois; o three r170 reserva a textura no 1º envio (`texStorage2D`) e o desenho final nunca chegava à GPU | capturas antes/depois + fotos do DT1 | canvas nasce no tamanho final (como o da mobília) |
| `b041aca` | Peça de piso faltando mostrava contrapiso quase preto | capturas | cor de fundo `0xd2cdc4` (cimento) |
| `33427d6` | Leve: plantas e mobília (dados) eram geradas até 40 m (o desenho vai só até 20 m) | QA2 Redmi Leve: memória JS +35 MB no fim | Leve gera dados só até **28 m** e guarda ~60 prédios. **Medido depois: sem ganho claro** (ver §3) |

Revisados sem erro: geometria que vaza (geometrias crescem 57→191 na volta, **igual na base** 49→189: vem do carregamento por setores,
`qa3_geo.js`), recompilação de shader (programas 18→18 Leve, iguais na volta; JAN1 18→19 é o vidro, da Etapa 4c), colisores órfãos
(0 → 0 no corpo estático; todo colisor dos interiores existe e a contagem bate em 12 pontos), móvel bloqueando porta (verificador do
MB1 em Node e no navegador; porta interna atravessada andando na sonda `pl_sonda_qa.js`).

## 2. Testes (um por vez, logs em `test/etapa5/out/qa/`, roteiros `rodar_qa.sh` e `rodar_qa_pos.sh`)

**88 execuções na cadeia completa + 2ª rodada.** Atenção: vários testes de `test/audit` terminam com código 0 mesmo com FALHA no relatório;
os logs foram lidos um a um (grep de `FALHA` e de `"falhas": [` não vazio).

- ✅ Etapa 5 sem navegador: kit_node, pl1_node Q0/Q2, mb1_node, dt1_node Q0/Q1/Q2, qt1_node — todos OK.
- ✅ Etapa 5 no navegador: **QA1** Leve 11/0 e Médio 11/0; PL2 5/0; MB1 Leve 18/0 e Médio 18/0; MB2 0 eventos NaN; MB3 sofá OK;
  DT1 Leve 16/0, Médio 15/0, Alto 15/0; QT1 Leve 17/0, Médio 17/0; qt2, a4_mob, a4_det, a4_qt, flu2int, flu2qt, censo, vitrine: código 0.
- 🟡 **PL1**: Leve 20/2, Médio 21/1, Alto 21/1 na cadeia. As duas reprovações vinham do teste: (a) "divisória lisa" escolhia um trecho com
  **tanque** encostado (o jogador para no tanque a 0,98 m — certo); (b) no Leve, com o raio de 28 m, a planta de prédio longe não existe e o
  teste quebrava. Teste corrigido (ignora trecho com móvel sólido a < 1,2 m; usa `plantaDe`). Resultado da 3ª rodada: ver §2.1.
- ✅ **JAN1** (Etapa 4c): reprovava 4 checagens em Leve/Médio/Alto — a placa de prova 1,4 m dentro da casa ficava **atrás da escada e de uma
  divisória** (10% do vão visível mesmo sem vidro). Sonda `jan_sonda_qa.js`: escondendo as malhas dos interiores, 76% sem vidro / 60% com
  vidro (igual à 4c). Teste ajustado para esconder os interiores só no desenho da placa: **14/14 em Leve, Médio e Alto**.
- ✅ Regressões `test/audit` com relatório limpo: a1, a2, a3, a4 Q0/Q1/Q2, a6 Redmi/iPhone, a7, b1, b2 normal/lento (0 erros), b3, b4, c1,
  c2 Redmi/iPhone, d1, d2, e1, e2, f1 Redmi/iPhone, f2, f3, g2 (3.989 mesas iguais à v11), h1 com folga (19 OK), h2, i2 Redmi/iPhone,
  a5 no Redmi (o a5 só roda com toque: no PC falha em 4 s "page does not support tap", igual antes).
- ✅ Etapa 4: FLU1 Redmi, PUB1 Leve/Alto, FLU2 Redmi Leve normal/lento e iPhone Médio — código 0.
- 🟡 **h1** sem folga: estourou 30 s numa recarga/captura (2 vezes). Com folga (`com_folga.js`, mesmas checagens): 19 OK, falhas []. Já
  acontecia antes dos interiores (máquina sem GPU; ver `out/plantas/ab_antes_*`).
- 🟡 **i1**: "do outro lado da parede: recusado (objeto)" — o teste espera o motivo `atras`. A construção continua **recusada**, mas o
  motivo agora é "objeto": provavelmente uma divisória ou móvel ocupa o ponto 1 m dentro da casa. **Causa não confirmada**; o teste não
  foi mudado.
- 🟡 **g1**: "partida nova: só os 4 itens do chão" listou também 11 itens de loot de mesas perto (água, feijão, munição). Na fase das
  plantas passava. Resultado na base e na versão nova de novo: ver §2.1.

### 2.1 Segunda e terceira rodadas (`rodar_qa_pos.sh`, `resumo2.log`, `resumo3.log`)
- ✅ JAN1 ajustado: Leve 14/14, Médio 14/14, Alto 14/14 (`jan1_q*_v2.log`).
- ✅ PL1 ajustado: **Leve 22/0, Médio 22/0, Alto 22/0** (`pl1_q*_v4.log`). A porta interna que "parava a 0,34 m" no Leve era o mesmo
  problema do teste (trecho escolhido); na sonda e na rodada nova o jogador atravessa (1,04 m do outro lado).
- ✅ **g1**: a base passa e a nova reprovava — reprodutível. Causa (pelo código): o loot das mesas perto do início nascia **alguns quadros
  depois** porque o 1º passo de tempo era negativo e deixava o temporizador do loot positivo; com o passo ≥ 0 (`27c2045`) nasce no 1º
  quadro e o g1 contava esses itens como "do chão". Não houve A/B do passo de tempo. Teste ajustado (ignora itens com origem em mesa):
  g1 com folga 18 OK, falhas [] (`g1f_q1_v3.log`); g1 sem folga estoura 30 s numa captura (`g1_q1_v3.log`, como o h1).
- ✅ a5 no Redmi: código 0. pl_sonda: porta interna atravessada; divisória lisa: o 1º colisor atingido é o tanque.

## 3. Desempenho antes × depois (sem GPU: SwiftShader; o custo de GPU real **não** foi medido)

QA2 = andar pela rua e **entrar** em 4 prédios (térrea #292, sobrado #293, comércio #86, igreja #11), relógio sintético 60 Hz, desenho de
1 quadro em 4. Lógica = CPU do quadro sem o desenho.

#### QA2 — percurso andando e entrando em 4 prédios (lógica por quadro, ms; chamadas e triângulos nos quadros desenhados)

| Aparelho | Lógica p50 / p95 / p99 / máx (antes → depois) | Interiores p50 / p95 / p99 / máx | Chamadas p50 / máx | Triângulos p50 / máx | Memória JS início / fim / máx (MB) |
|---|---|---|---|---|---|
| Redmi Leve | 2.2 / 4.5 / 9.2 / 47.8 → **2.2 / 6.1 / 8.5 / 31.7** | 0.1 / 1.2 / 2.1 / 26.4 | 88 / 107 → 93 / 112 | 249 mil / 314 mil → 273 mil / 347 mil | 141 / 117 / 227 → 161 / 152 / 327 |
| Redmi Leve lento (CPU 4×) | 9.6 / 18.2 / 33.9 / 203.1 → **11.5 / 29.2 / 41.7 / 90.6** | 1.2 / 4.6 / 10.7 / 40.1 | 88 / 106 → 93 / 112 | 249 mil / 314 mil → 273 mil / 347 mil | 148 / 111 / 203 → 158 / 165 / 279 |
| iPhone Médio | 2 / 3.5 / 5.2 / 14.8 → **2.3 / 6.4 / 9.7 / 18.4** | 0.1 / 1.7 / 2.7 / 9.8 | 112 / 143 → 116 / 150 | 347 mil / 447 mil → 402 mil / 523 mil | 124 / 125 / 198 → 148 / 197 / 238 |
| Redmi Leve (depois do raio 28 m) | 2.2 / 4.5 / 9.2 / 47.8 → **2.4 / 6.7 / 9.9 / 32.2** | 0.1 / 1.5 / 2.9 / 25 | 88 / 107 → 93 / 112 | 249 mil / 314 mil → 274 mil / 347 mil | 141 / 117 / 227 → 162 / 215 / 302 |
| Redmi Leve lento (depois do raio 28 m) | 9.6 / 18.2 / 33.9 / 203.1 → **13.6 / 34.3 / 49.9 / 102.5** | 1.2 / 5.7 / 13.1 / 69.4 | 88 / 106 → 94 / 114 | 249 mil / 314 mil → 275 mil / 348 mil | 148 / 111 / 203 → 169 / 206 / 298 |
| Redmi Leve (raio 28 m, memória com coleta forçada) | 2.2 / 3.9 / 6.8 / 52 → **2.9 / 7.5 / 11 / 34.1** | 0.1 / 1.5 / 3.2 / 10.4 | 88 / 106 → 93 / 113 | 249 mil / 314 mil → 273 mil / 347 mil | 141 / 110 / 233 (após GC 101) → 140 / 154 / 287 (após GC 134) |
| iPhone Médio (memória com coleta forçada) | 2.5 / 4.1 / 6.3 / 17.2 → **3 / 7.4 / 12.2 / 30.5** | 0.1 / 1.9 / 3.2 / 13.5 | 112 / 142 → 116 / 150 | 347 mil / 446 mil → 402 mil / 523 mil | 150 / 124 / 185 (após GC 104) → 147 / 190 / 259 (após GC 150) |

#### FLU2 — 120 s correndo na rua mais longa (CPU da lógica por quadro, ms)

| Aparelho | Lógica p50 / p95 / p99 / máx (antes → depois) | > 4 ms | Chamadas p50 | Triângulos p50 | Memória início → fim (MB) | Quedas (GC) |
|---|---|---|---|---|---|---|
| Redmi Leve | 1.7 / 3.2 / 4.7 / 42.5 → **1.7 / 3.2 / 5 / 10.5** | 1.8% → 2.3% | 13 → 17 | 67 mil → 67 mil | 141.3 → 104 → 170.7 → 116.8 | 160 → 137 |
| Redmi Leve lento | 6.9 / 12.4 / 16.1 / 123.4 → **7.2 / 13.4 / 17.4 / 306.7** | 97% → 96.5% | 13 → 17 | 67 mil → 67 mil | 130.5 → 108 → 156.7 → 127.6 | 94 → 84 |
| iPhone Médio | 1.5 / 2.8 / 4.5 / 98.7 → **1.7 / 3.3 / 5.7 / 45.7** | 1.6% → 2.9% | 17 → 13 | 67 mil → 67 mil | 120.7 → 121.9 → 143.7 → 125.9 | 31 → 98 |

#### a4 — chamadas e triângulos (praça / bairro denso / borda)

| Qualidade | Chamadas antes → depois | Triângulos antes → depois |
|---|---|---|
| Leve | 88 / 80 / 63 → 90 / 83 / 64 | 270 mil / 193 mil / 182 mil → 273 mil / 197 mil / 183 mil |
| Médio | 165 / 179 / 122 → 166 / 182 / 123 | 598 mil / 508 mil / 454 mil → 601 mil / 517 mil / 456 mil |
| Alto | 238 / 246 / 149 → 240 / 249 / 150 | 852 mil / 734 mil / 541 mil → 862 mil / 745 mil / 544 mil |

#### Onde está a CPU a mais (Redmi Leve, QA2 com tempo por parte do quadro, `qa2_redmi_q0_sec.log` base × nova)

| Parte do quadro | média (ms) antes → depois | p95 antes → depois | p99 antes → depois |
|---|---|---|---|
| **física (`rw.step`, Rapier)** | 1,95 → 2,34 | **3,1 → 5,6** | 5,5 → 9,0 |
| tick dos interiores (só existe depois) | — → ~0,2 | — → 1,5 | — → 3,1 |
| jogador, mundo, zumbis, visibilidade, USAR, HUD, mesas, setores | iguais (±0,01) | iguais | iguais |
| **lógica do quadro inteira** | — | **4,1 → 7,1** | 6,6 → 11,2 |

A diferença está quase toda no **passo da física** e no tick dos interiores. Os interiores somam só ~160 colisores aos ~9.200 do mundo
(+2%), então não é a quantidade em si. **Hipótese (não confirmada)**: o custo vem dos quadros em que colisores são criados/retirados
(o percurso cria colisores de casa a casa) e da reorganização da árvore de colisão do Rapier nesses quadros. Próximo passo sugerido:
espalhar a criação (menos colisores por quadro no Leve) e/ou raio de colisão menor no Leve, medindo com este mesmo QA2.


Leitura honesta:
- **Chamadas e triângulos** sobem pouco: +5 chamadas no Leve, +4 no Médio; +10% triângulos no Leve, +16% no Médio. a4 (praça/bairro/borda):
  +1 a +3 chamadas, +1 a +2% triângulos.
- **CPU**: p50 sobe pouco (+0,1 a +0,7 ms); **o p95 quase dobra** (Leve 3,9–4,5 → 6,1–7,5 ms; Médio 3,5–4,1 → 6,4–7,4 ms); quadros
  acima de 8 ms: Leve 40 → 260 de 7.058 (0,6% → 3,7%). O máximo não piorou. No Leve lento (CPU 4×) o p95 foi de 18 para 29–34 ms: num
  celular fraco de verdade, andar entrando em casas deve dar quedas para ~30 fps. Num quadro de 16,7 ms (60 fps) o Leve normal ainda cabe.
- A redução do raio no Leve (40 → 28 m) **não mostrou ganho** nas medidas (diferença dentro do ruído entre rodadas, ±20%). Ficou porque
  gera menos prédios que nunca serão vistos; não piorou nenhum teste.
- **Memória** (com coleta de lixo forçada no fim; o "fim" sem coleta varia ±60 MB conforme a hora do GC e não serve): Leve 101 → 134 MB
  (**+33 MB**), Médio 104 → 150 MB (**+46 MB**). O PLANO previa no máximo +25 MB: **acima do teto** nos dois.
- FLU2 (correr na rua, sem entrar): igual à base em p50/p95; Redmi lento teve 1 pico de 307 ms (base 123 ms; nos dois casos 1 quadro).

## 4. Capturas antes × depois

`docs/etapa5/ANTES_DEPOIS.jpg` (resumo) e `docs/etapa5/img/qa_antes_depois/<tomada>.jpg` (Leve/Médio/Alto). 11 tomadas: casa térrea
(entrada, piso, parede), sobrado, comércio, igreja, janela de fora, 2 quintais, casa à noite, janela à noite. Mesmo ponto, hora e clima nas
duas versões. Roteiro: `test/etapa5/capturas_qa.mjs`, montagem `tools/etapa5/montagem_qa.py`.

**Bom**: casas com sala montada (sofá, TV, rack, tapete, quadros, vaso, luminária), piso de madeira e de cerâmica em peças com falhas,
reboco com buracos mostrando tijolo, azulejo no banheiro/cozinha, porta interna com batente; quintal com grama, cimento, varal com roupa,
vasos, bicicleta.
**Ruim**:
- comércio e igreja continuam **quase vazios** por dentro (só piso novo e algumas falhas);
- da rua, pela janela gradeada, quase não se vê a mobília (peitoril alto, vidro + grade);
- à noite o interior fica **muito escuro**; só a lanterna mostra algo;
- de longe os buracos do reboco viram manchas escuras;
- as paredes internas ficaram **brancas** (reboco claro): a cor de antes (amarelo/cinza da fachada) sumiu por dentro;
- no Leve o quintal da térrea quase não tem objetos (só chão).

## 5. Limitações
- Sem GPU: tempos de desenho e custo de sombras no Redmi/iPhone reais **não medidos**.
- Colisores dos interiores: 160 no fim do QA2 (plantas + mobília + quintal); PLANO previa ≤ 150 por sistema; nenhum teste reprovou.
- Memória acima do teto do PLANO (+25 MB): Leve +33 MB, Médio +46 MB (com coleta forçada).
- CPU: p95 da lógica quase dobra ao entrar em casas (física + tick dos interiores) — §3.
