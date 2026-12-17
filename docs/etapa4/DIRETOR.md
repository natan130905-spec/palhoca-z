# Diretor de Arte gratuito (Etapa 4b)

> 2026-12-01 · branch `etapa4b-diretor` (sem push, sem publicar) · ponto de restauração: tag `restauracao-pre-diretor`.
> Especificação: `PEDIDO_FERRAMENTA_GRAFICA.md` (vale a "Revisão: sem gastar o uso do Claude"). Créditos gastos: **0**.
> Legenda: ✅ implementado e testado · 🟡 implementado, teste parcial · 📋 planejado / não feito.

## 1. O que é
Um "auto-ajuste de câmera" dentro do jogo, mirando fotos reais. O jogador não mexe em nada. Arquivo: `game/js/diretor.js`.

- Algumas vezes por minuto (a cada **15 s**; e 5 s depois de mudar de lugar, de faixa de hora, de clima ou de qualidade),
  mede a tela numa imagem reduzida (96×54) pela API do Ajuste Visual (`medirTela`).
- Compara com a **memória de realismo** (`game/data/realismo.json`, números de 295 fotos de licença livre do litoral de SC)
  para a faixa de hora e o clima atuais.
- Mexe em **4 controles** do Ajuste Visual, em passos pequenos, com transição de **4 s** (sem piscar):

| Controle | Mede | Alvo | Passo máx. | Limite de dia | Limite à noite |
|---|---|---|---|---|---|
| exposição | brilho médio (Y′) | `lum` | 5% | ×0,85–×1,20 | ×1 (não mexe) |
| contraste | desvio do brilho | `contraste` | 0,03 | −0,12–+0,15 | 0 (não mexe) |
| saturação | saturação média | `sat` | 0,04 | −0,15–+0,25 | −0,08–+0,08 |
| temperatura | cor média (K, McCamy) | só se sair da faixa `temp_k` | 0,04 | −0,25–+0,25 | −0,15–+0,15 |

Névoa, luz e sombra não são mexidas pelo Diretor (a medida de névoa das fotos é ruidosa; ver `REFERENCIAS_REALISMO.md`).

### Qual alvo
- Faixa: madrugada (<7h), manhã (7–11), meio-dia (11–14), tarde (14–17), pôr (17–19), noite (19h+). Quando o sol do jogo já
  está abaixo do horizonte (peso do dia < 0,5), a faixa é **noite**, seja 21h ou 3h.
- Clima: sol → `sol`; nublado → `nublado`; **encoberto → `nublado`** (o jogo não tem chuva; os alvos de chuva/neblina têm
  1–2 fotos e são de neblina clara, o que clarearia demais o "encoberto" escuro do jogo).
- Regra de uso do `realismo.json`: alvo fraco ou sem alvo → de dia `extra.dia[clima]`, senão `alvos[faixa].todos`.

## 2. Regras de segurança
- **Noite 22–25/255**: exposição e contraste do Diretor só valem de dia. Em `ajuste.js` eles são multiplicados por um peso
  da altura do sol (mesma conta do `day` do `main.js`): no anoitecer somem sozinhos, sem salto; à noite valem ×1 e 0.
  Saturação e temperatura quase não mudam o brilho Y′ (a saturação mistura em volta do próprio Y′).
- **Não deixa a tela escura/estourada** (de dia): com >4% de pixels estourados não clareia (>8% escurece); com >15% de pretos
  não escurece (>30% clareia); brilho médio fora de 60–200 sempre volta para dentro.
- **Sem vai-e-volta**: zona morta em volta do alvo (30% da meia-faixa das fotos), média das leituras no mesmo lugar/hora,
  passo limitado, e se um controle troca de sentido 2 vezes no mesmo lugar/hora ele fica parado ali por 3 min.
- **Passo pesou?** Se o tempo de quadro piorar >25% e >3 ms depois de um passo, desfaz o passo (2 s) e espera ≥60 s.
- **Leitura cara**: a leitura força uma espera da GPU. O intervalo entre leituras = máx(15 s, tempo da leitura × 1000)
  (10 ms → 15 s; 50 ms → 50 s; teto 120 s). Leitura acima de 150 ms duas vezes seguidas → o Diretor **para** sozinho
  ("leitura da tela lenta demais neste aparelho"); a camada que já está aplicada fica (ela não custa nada).
- **O jogador manda**: se o jogador fizer um ajuste próprio no painel, o Diretor pausa e tira a camada dele; volta quando
  o jogador zerar.
- Só uniforms/propriedades (via Ajuste Visual): nada recompila, nenhum desenho novo, nenhum passe novo.

## 3. Ligado por padrão (decisão)
- **Ligado**, porque o pedido é "não quero mexer em nada": o Diretor tem que funcionar sem o jogador abrir menu.
- O risco é pequeno: limites estreitos, noite travada, custo médio ≈ 0, para sozinho se a leitura for cara, desfaz se pesar.
- Interruptor: menu inicial/pausa → **Diretor de Arte: ligado/desligado** (guardado no aparelho, `pz_diretor`), e o botão
  "Diretor: ligado/desligado" no painel Ajuste Visual.
- **Desligado = padrão exato**: a camada do Diretor fica vazia e o Ajuste Visual volta a sair na 1ª linha (`semAjuste`).
- Nas capturas reprodutíveis (`#captura`, `test/etapa4/capturas.mjs`) o Diretor começa desligado, para a imagem ser igual
  em toda rodada (comparação antes × depois do visual-base).

## 4. Memória no aparelho
- `localStorage` `pz_diretor_mem` (com try/catch): `{ v: 1, l: { "<célula>|<faixa>|<clima>|<qualidade>": {exposicao, contraste,
  saturacao, temperatura, u} }, g: { "<faixa>|<clima>|<qualidade>": {...} } }`.
- Célula = quadrado de 120 m do mapa. No máximo **300 lugares** (os mais antigos saem primeiro; ~25 KB no pior caso).
- Ao chegar num lugar/hora: usa a memória do lugar; senão a média da faixa × clima × qualidade (`g`, atualizada só quando
  ficou estável); senão o padrão do jogo. A volta à memória tem transição mais longa quanto maior a mudança (até 15 s).

## 5. Painel e API
- Painel Ajuste Visual → seção **Diretor de Arte**: estado (ligado/pausado/parado/desligado) e motivo, o que mudou agora
  ("exposição ×0,96, saturação +0,08"), a última leitura com o alvo e as últimas ações com o porquê
  (ex.: "14:20 brilho 148 > alvo 128 → exposição ×1,00→×0,95").
- Os deslizadores do painel mostram só o ajuste do jogador; a camada do Diretor fica por cima (Ajuste Visual:
  `camadaDiretor()`, `setCamadaDiretor(valores, {transicao})`). Segurar "Antes" mostra o padrão sem o Diretor.
- `window.diretorArte`: `estado()`, `leituras()`, `ligar(bool)`, `alvo(faixa, clima)`, `memoria()`;
  só para teste: `config({...})` (acelerar) e `lerAgora()`.
- O modo que consultaria o Claude com a foto da tela **não existe** (sem `sample`, sem custo).

## 6. Testes (2026-12-02, um por vez, servidor `PZ_PORT=8795`, sem GPU = SwiftShader, logs em `test/etapa4b/out/`)

### DIR1 (`test/etapa4b/dir1_diretor.js`)
⚠️ Só no teste: leitura a cada 4 s (jogo: 15 s), transição de 1,5 s (jogo: 4 s) e sem o limite de tempo da leitura (aqui a
leitura leva 0,3–2,5 s porque inclui desenhar o quadro na CPU; no jogo isso pararia o Diretor). O relógio do jogo é parado
em cada cena e acelerado só no trecho do anoitecer.

| Aparelho | Resultado | Log |
|---|---|---|
| Redmi (873×393, Leve) | ✅ **33/33**, 0 erros no console, 6,6 min | `dir1_redmi.log`, `dir1_cel_Q0.json` |
| PC (1280×720, Médio) | ✅ **33/33**, 0 erros no console, 13,1 min (noite: ligado 23,0 × desligado 23,0) | `dir1_pc.log`, `dir1_pc_Q1.json` |

O que o DIR1 confere:
- ligado por padrão; `realismo.json` carregado; menu com "Diretor de Arte: ligado/desligado";
- 4 cenas (rua 14h sol, praça 10h nublado, rua 17h36 sol, praça 8h encoberto): brilho e saturação andam para o alvo ou o
  controle para no limite do Diretor; nenhum controle troca de sentido mais de 1 vez (deu 0 em todas);
- sem piscar: maior velocidade de mudança de um controle 0,049/s (Redmi) e 0,030/s (PC);
- memória: 4 lugares gravados (~700 bytes); voltar à rua às 14h com sol começa exatamente no valor guardado;
- anoitecer com relógio acelerado: exposição/contraste do Diretor somem sozinhos (×1 e 0 às 20h), sem salto (≤ 0,028/s);
- noite (tomada `noite_lanterna`: rua de casas, 21h, sol, lanterna): o Diretor não mexe em exposição/contraste;
  brilho ligado 22,9 × desligado 22,7 (Redmi) → regra 22–25/255 ✅;
- quadro pior depois de um passo (simulado no teste) → desfaz o passo e espera 60 s;
- desligar pelo menu de pausa → camada vazia, Ajuste Visual sem nada a aplicar, brilho igual à linha de base (117,4 × 117,8);
  desligado não lê a tela;
- painel mostra estado, o que mudou e por quê; ajuste próprio do jogador pausa o Diretor; zerar volta;
- custo: nenhum shader novo (Leve 16 → 16, Médio 36 → 36); laço do Diretor 0,005–0,013 ms/quadro; aplicar a camada
  0,03–0,04 ms/quadro (CPU lenta daqui).

Bug achado pelo DIR1 e corrigido: na camada do Diretor, um controle que entrava na camada pela primeira vez saltava em vez
de transitar (0,24/s; agora 0,049/s). Duas outras mudanças de comportamento saíram das rodadas: lugar/hora sem memória começa
no padrão (antes herdava o valor do lugar anterior e ia para os limites aos poucos) e a volta à memória tem velocidade
máxima (transição até 15 s).

### Regressões (`test/etapa4b/out/regressao_diretor/`, Diretor ligado por padrão)
| Teste | Resultado |
|---|---|
| c1 dia/noite (PC Médio) | ✅ 14 ok, 0 falhas |
| c2 Redmi / iPhone 14 | ✅ 4/4 e 4/4 |
| a4 chamadas | ✅ Leve 85/78/61 (QA 86/78/61) · Médio 161/176/120 (QA 159/176/120) |
| b4 celular 4× lento | ✅ pronto em 3 quadros a 30 fps / 2 a 60 fps; 0 setores fora do limite |
| FLU2 Redmi Leve 120 s | ✅ lógica p50/p95/p99 1,2/2,2/3,4 ms (QA 1,3/2,6/4,1) |

Todos terminaram com código 0 e 0 erros no console. Rodados antes da correção da transição (ela só muda a camada do
Diretor, que esses testes não medem).
- FLU2: chamadas p50 deu 17 (QA 13). Investigado: a tag sem Diretor dá 13, o atual com o Diretor desligado dá 13, e uma
  rodada com contagem de zumbis mostrou que os quadros com 18–20 chamadas são os com zumbi à vista (+4–5 malhas
  instanciadas; sem zumbi 13–14). Mudar a camada do Diretor não muda as chamadas (84/86 com e sem, medido). É a sorte dos
  zumbis no trajeto, não o Diretor (`flu2_redmi_q0_normal_contagem_zumbis.log`).
- O maior quadro de desenho no FLU2 (125 ms) é a leitura de tela do Diretor no SwiftShader; depois de 2 leituras lentas
  assim o Diretor para sozinho, como previsto.

### Não testado
- 📋 Aparelho real (Redmi Note 11, iPhone): tempo de `medirTela()` numa GPU de verdade (decide o intervalo e se o Diretor
  para), engasgo de uma leitura, e se a imagem ajustada fica boa a olho.
- 📋 iPhone no DIR1 (só Redmi e PC).
- 📋 Comparação visual antes/depois com o Diretor (capturas): as capturas (`#captura`) rodam com o Diretor desligado.

## 7. Observações (para decidir com o usuário)
- Com os alvos de hoje o Diretor **leva quase sempre a saturação ao teto (+0,25)** e, de dia, **a temperatura ao mais frio
  (−0,25)**: o jogo é menos colorido e mais quente que as fotos. Parte disso é das fotos de turista (câmera com cor realçada
  e balanço de branco automático; ver pendências do `REFERENCIAS_REALISMO.md`). Se ficar exagerado a olho, baixar os limites
  em `LIM` (`diretor.js`).
- À noite as fotos são de cidade com luz de rua (quentes, ~4700 K); o jogo é de luar (frio). O Diretor esquenta a noite até
  +0,15 (o contrário da predefinição "Noite"). O brilho não muda.
- "Encoberto" pede brilho 140 das fotos de céu nublado; o jogo dá ~108–116 e o Diretor clareia até ×1,2 (limite).

## 8. Como repetir
```sh
PZ_PORT=8795 node test/serve.mjs &
cd test/etapa4b
PZ_PORT=8795 node runner.cjs dir1_diretor.js 0 Redmi > out/dir1_redmi.log   # ~7 min
PZ_PORT=8795 node runner.cjs dir1_diretor.js 1 ""    > out/dir1_pc.log      # ~13 min
```
Rodadas anteriores (antes das correções) ficam em `out/dir1_redmi_rodada1.log` e `out/dir1_pc_rodada2.log` (1 falha cada:
"sem piscar", que levou à correção da transição).
