# Ajuste Visual — ferramenta gráfica dentro do jogo (Etapa 4b)

> 2026-12-01 · branch `etapa4b-diretor` (sem push, sem publicar) · base: tag `etapa4-visual-v1` ·
> ponto de restauração: tag `restauracao-pre-diretor` + `/home/user/palhoca-z-backups/restauracao-pre-diretor.tgz`.
> Especificação: `PEDIDO_FERRAMENTA_GRAFICA.md` (vale a revisão "sem gastar o uso do Claude"). Créditos gastos: **0**.
> Legenda: ✅ implementado e testado · 🟡 implementado, teste parcial · 📋 planejado.

## 1. O que é
Um painel no estilo ReShade, dentro do jogo, para ajustar a imagem ao vivo. Arquivo: `game/js/ajuste.js`.
- **Abrir**: `#visual` na URL, ou menu ≡ → Diagnóstico → botão **Ajuste visual** (no celular o botão fica na tela de
  Detalhes; no PC, com o mouse travado no jogo, use a tecla **V** com o diagnóstico ligado).
- **Painel**: à esquerda, nunca passa do meio da tela (a mira fica livre). Botões: **Antes** (segure = ver o Padrão do
  jogo), **–** (minimiza para uma faixa pequena à esquerda, no meio da altura), **×** (fecha; os ajustes continuam valendo).
- Com o painel aberto e expandido o jogo **não pausa** quando o cursor é solto (PC).
- Funciona por toque (Redmi deitado, iPhone) e mouse.

## 2. Regra de custo (como foi feito)
- Só valores baratos que já existiam: uniforms da atmosfera (`atmos.js`), `toneMappingExposure`, intensidade/cor das luzes
  (sol/lua e hemisfério), `scene.environmentIntensity`, cor da névoa e `sun.shadow.intensity` (uniform do three r170).
- **Nada recompila**: não troca toneMapping, número de luzes, fog nem defines. O teste AJ1 confere que o número de
  programas de shader não muda (36 → 36 no PC Médio).
- Nenhum passe de tela novo, nenhuma chamada de desenho nova.
- Duas uniforms novas em `atmos.js` (`pzGradeC`, `pzTint`) para temperatura/matiz e curva de tons. Elas ficam dentro de um
  `if` de uniform: com `pzGradeC.z = 0` (padrão) o shader faz exatamente as contas de antes.
- Sem ajuste, `aplicar()` sai na primeira linha: nada é tocado.
- **Nitidez ficou de fora**: precisa ler os pixels vizinhos, ou seja, um passe de tela cheia a mais.
- **Grão** só tem efeito no Médio/Alto (o Leve não compila o grão). **Sombra** e **reflexo do céu** só no Médio/Alto.

## 3. Controles (22)
Valor final = valor da hora (o que o jogo já calcula) **×** (controles "mul") ou **+** (controles "add") o ajuste.

| id | nome | tipo | neutro | mín–máx | onde age |
|---|---|---|---|---|---|
| exposicao | Exposição | mul | 1 | 0,4–2,5 | `renderer.toneMappingExposure` |
| pe | Curva: pé (sombras) | add | 0 | −1–1 | `pzGradeC.x` (+ aprofunda os escuros) |
| ombro | Curva: ombro (luzes) | add | 0 | −1–1 | `pzGradeC.y` (+ suaviza os claros) |
| contraste | Contraste | add | 0 | −0,5–0,8 | `ATM.gradeA.y` |
| saturacao | Saturação | add | 0 | −1–1 | `ATM.gradeA.x` |
| temperatura | Temperatura | add | 0 | −1–1 | `pzTint` (− azul, + laranja) |
| matiz | Matiz | add | 0 | −1–1 | `pzTint` (− verde, + magenta) |
| sombrasCor | Cor das sombras | addv (R,G,B) | 0,0,0 | −0,08–0,08 | `ATM.lift` |
| luzesCor | Cor das luzes | addv | 0,0,0 | −0,3–0,3 | `ATM.gain` |
| nevoaDensidade | Névoa: densidade | mul | 1 | 0–4 | `ATM.fogP.z` |
| nevoaAltura | Névoa: queda com a altura | mul | 1 | 0,1–5 | `ATM.fogP.w` |
| nevoaInicio | Névoa: começa a | mul | 1 | 0,3–2,5 | `ATM.fogP.x` (o fim, que é o limite da visão, não muda) |
| nevoaBrilho | Névoa: brilho | mul | 1 | 0,3–2 | cor da névoa e horizonte do céu |
| nevoaCor | Névoa: cor | mulv | 1,1,1 | 0,5–1,5 | cor da névoa e horizonte do céu |
| solNaNevoa | Névoa: brilho do sol | mul | 1 | 0–3 | `ATM.sunDir.w` |
| ceu | Luz do céu (hemisfério) | mul | 1 | 0–3 | `hemi.intensity` |
| reflexos | Reflexo do céu | mul | 1 | 0–3 | `scene.environmentIntensity` (Médio/Alto) |
| sol | Sol/lua: intensidade | mul | 1 | 0–3 | `sun.intensity` |
| solCor | Sol/lua: cor | mulv | 1,1,1 | 0,5–1,5 | `sun.color` |
| sombra | Força da sombra | mul | 1 | 0–1 | `sun.shadow.intensity` (Médio/Alto) |
| vinheta | Vinheta | add | 0 | −0,28–0,8 | `ATM.gradeA.z` |
| grao | Grão | add | 0 | −0,022–0,1 | `ATM.gradeA.w` (Médio/Alto) |

O que **não** muda: distância da visão/fim da névoa (usada no recorte e no LOD), ciclo de dia/noite, geografia.

## 4. Por hora e por qualidade
Uma predefinição tem 4 camadas, todas opcionais:
```json
{ "nome": "Tarde quente",
  "base":  { "exposicao": 1.05 },                                   // vale sempre
  "hora":  { "temperatura": { "11": 0, "17": 0.4, "21": 0 } },     // marcas 0–24 h, interpoladas em linha reta, com volta em 24 h
  "qualidade": { "0": { "base": { "ceu": 1.1 }, "hora": {} } } }    // "0" Leve, "1" Médio, "2" Alto
```
Valor final = neutro ⊕ base ⊕ curva da hora ⊕ base da qualidade ⊕ curva da hora da qualidade (⊕ = × ou +).
- Uma curva com uma marca só vale o dia todo.
- No painel, "Só esta hora" grava uma marca na hora cheia. Na primeira marca, põe âncoras neutras 3 h antes e 3 h depois,
  para o ajuste valer só em volta daquela hora.
- "Só esta qualidade" grava na camada da qualidade atual.
- Toque duplo (ou duplo clique) no nome do controle zera aquele controle em todas as camadas.

## 5. Predefinições, salvar, exportar
- Do jogo: **Padrão do jogo** (vazio = visual da `etapa4-visual-v1`), **Tarde quente** (11–21 h), **Manhã úmida** (4–10 h 30),
  **Noite** (17 h 30–6 h 30). São só curvas por hora: fora do horário delas a imagem fica igual ao Padrão.
- Do jogador: "Salvar" grava no aparelho (`localStorage` chave `pz_ajuste`, com try/catch). O ajuste atual também fica
  gravado e volta na próxima vez que o jogo abrir (como no ReShade).
- **Exportar JSON**: baixa um arquivo `ajuste_<nome>.json` e mostra o mesmo texto no painel (se o download for bloqueado,
  copie o texto). **Importar**: por arquivo ou colando o texto.
  O que chega é validado: só controles conhecidos, números finitos, cortados nos limites, horas entre 0 e 24.
- **Virar padrão do jogo**: cole `base`/`hora`/`qualidade` do arquivo em `PADRAO_DO_JOGO` (`game/js/ajuste.js`). O botão
  "Antes" passa a mostrar esse padrão.

## 6. API para o Diretor de Arte automático — `window.ajusteVisual`
O mesmo objeto é criado pela classe `AjusteVisual` (exportada de `ajuste.js`, junto com `CONTROLES`, `LIMITES`,
`PREDEFINICOES`, `PADRAO_DO_JOGO`, `validar`, `medidas`). Todas as funções funcionam com o painel fechado.

| Chamada | Retorno / efeito |
|---|---|
| `versao` | `1` |
| `controles()` | lista `[{ id, nome, grupo, tipo, neutro, min, max, passo, qualidades?, nota? }]` (22 itens) |
| `limites` | `{ id: { tipo, neutro, min, max, passo, qualidades } }` |
| `foraDoAjuste` | `{ nitidez: 'motivo' }` |
| `getParams()` | cópia da predefinição atual `{ nome, base, hora, qualidade }` |
| `getEfetivos()` | valores finais agora (hora e qualidade atuais, com transição): `{ exposicao: 1, sombrasCor: [0,0,0], … }` |
| `setParams(parcial, { transicao = 0, substituir = false })` | `parcial` = `{ id: valor }` (vai para a base) **ou** `{ base, hora, qualidade, nome }` (mescla; `null` apaga a chave). `transicao` em segundos (suave, smoothstep). Devolve `Promise` que resolve no fim da transição. Valores fora do limite são cortados. |
| `setEfetivo(id, valor, { escopo = 'tudo', transicao })` | faz o valor **final** ficar igual a `valor`. `escopo`: `'tudo'` (base), `'hora'` (marca na hora cheia ± 3 h), `'qualidade'`, `'hora+qualidade'`. `Promise`. |
| `zerar({ transicao })` | volta ao Padrão (sem ajuste) |
| `predefinicoes()` | `{ jogo: [...nomes], jogador: [...nomes] }` |
| `aplicarPredefinicao(nome, { transicao })` | `Promise` |
| `salvarPredefinicao(nome)` | grava o ajuste atual no aparelho com esse nome |
| `exportarJSON()` / `importarJSON(texto, { transicao })` | texto JSON (`formato: 'palhocaz-ajuste-visual'`) / aplica (valida antes; erro se não for JSON) |
| `medirTela({ largura = 64, altura = 36 })` | `Promise<{ largura, altura, lum, contraste, p5, p50, p95, sat, rgb: [r,g,b], preto_pct, estourado_pct, lumTercoSuperior, lumResto, histograma: [16 frações], ms, hora, qualidade, comparando, quando }>` |
| `custo({ medir = true })` | `{ quadroMs, fps, desenhoMs, chamadas, triangulos, ferramentaMs, painelMs, medidoHaMs }` (chamadas contam a sombra) |
| `estado()` | `{ aberto, minimizado, comparando, semAjuste, emTransicao, hora, qualidade, qualidadeNome, predefinicao }` |
| `comparar(true/false)` | mostra o Padrão (como segurar "Antes") |
| `abrir()`, `fechar()`, `minimizar(true/false)` | painel |

Medidas: brilho = luminância Y′ (Rec.709) 0–255 da imagem final, contraste = desvio-padrão de Y′, saturação = média HSV
(as mesmas definições de `test/etapa4/capturas.mjs`). `lumTercoSuperior` ≈ céu, `lumResto` ≈ chão e prédios.

### Como medirTela() lê a tela
- Logo depois do desenho do quadro, na mesma tarefa (o buffer ainda vale), copia o canvas reduzido para um canvas 2D de
  64×36 (`drawImage`, reduzido na GPU) e lê só esses 64×36 pixels (`getImageData`).
- No máximo uma leitura a cada 0,5 s; pedidos feitos nesse intervalo esperam e recebem a mesma leitura.
- Não há `readPixels` por quadro.
- Custo: a leitura força a GPU a terminar o quadro (uma espera por leitura).
  - Aqui (SwiftShader, sem GPU) ela leva 1,3–2,5 s, porque inclui desenhar o quadro inteiro na CPU. Esse número não vale para celular.
  - No Redmi/iPhone reais **não foi medido** (📋).
- Recomendação para o Diretor: no máximo 1 leitura a cada 10–20 s (o pedido fala em "algumas vezes por minuto").

### Exemplo (Diretor)
```js
const A = window.ajusteVisual;
const m = await A.medirTela();                       // { lum: 92.4, sat: 0.21, … }
if (m.lum < 80) await A.setEfetivo('exposicao', Math.min(A.limites.exposicao.max, A.getEfetivos().exposicao * 1.05), { escopo: 'hora', transicao: 4 });
const k = A.custo(); if (k.quadroMs > 30) await A.zerar({ transicao: 2 }); // desfaz se pesar
```

## 7. Testes (2026-12-01, um por vez, servidor `PZ_PORT=8795`, sem GPU = SwiftShader)
| Teste | Resultado | Log |
|---|---|---|
| AJ1 Redmi (873×393, Leve) | ✅ 44/44, 0 erros, programas 16 → 16 | `test/etapa4b/out/aj1_redmi.log`, `aj1_cel_Q0.json`, `aj1_cel_*.png` |
| AJ1 PC (1280×720, Médio) | ✅ 45/45, 0 erros, programas 36 → 36 | `aj1_pc.log`, `aj1_pc_Q1.json`, `aj1_pc_*.png` |
| Tag × atual (pixels crus) | ✅ igual ao ruído de base (tag × tag) nas 12 tomadas; painel aberto sem ajuste também (repetição) | `igual_tag.log/.json`, `igual_tag_q1_repeticao.*` |
| f1 HUD celular | ✅ Redmi 35/35 · iPhone 14 35/35 | `out/regressao/f1_*.log` |
| f2 HUD PC | ✅ 14/14 | `out/regressao/f2_pc.log` |
| a4 chamadas | ✅ Leve 86/78/57 (QA: 86/78/61) · Médio 161/176/120 (QA: 159/176/120) | `out/regressao/a4*.log` |
| c2 noite celular | ✅ Redmi 4/4 · iPhone 4/4 | `out/regressao/c2_*.log` |

Todos terminaram com código 0 e sem erro no console.

### O que o AJ1 confere
- Sem abrir: a API existe, nada é aplicado, o painel não existe no DOM.
- Abrir: pelo menu (toque no celular; tecla V no PC, que também solta o cursor sem pausar).
- O painel fica dentro da tela e não cobre a mira, aberto nem minimizado.
- Toque/clique no deslizador da exposição a 85% → exposição 2,22 → imagem mais clara (Redmi 141 → 172; PC 148 → 181).
- Segurar Antes volta ao brilho do Padrão (±1); soltar volta ao ajuste.
- Cada controle muda a imagem:
  - saturação −1: 0,19 → 0,08;
  - temperatura +1: R/B +0,27;
  - névoa densa/perto/alta: brilho +8 a +18;
  - vinheta +0,8: brilho −41;
  - pé +1: mediana −32.
- Zerar volta ao Padrão.
- "Só esta hora": vale às 14h e não às 20h.
- Predefinições:
  - Tarde quente às 17h: R/B +0,15 a +0,17;
  - Noite às 22h: R/B −0,03 a −0,04; brilho Médio 24,6 → 24,0, Leve 20,9 → 20,3;
  - Manhã úmida às 7h: névoa mais densa.
- Transição de 3 s sobe sem voltar e termina no valor pedido.
- Valor 99 é cortado em 2,5.
- Salvar no aparelho, carregar, exportar, colar texto e importar arquivo (descarta chave desconhecida e hora fora de 0–24).
- Medidor: chamadas, quadro e custo do ajuste (0,03–0,4 ms/quadro na CPU lenta daqui).

### Prova "fechada = etapa4-visual-v1" (números)
Diferença máxima de canal (0–255) e % de pixels diferentes, 844×390 ×2,625 (resolução interna):

| Qualidade | tag × tag (ruído) | tag × atual fechada |
|---|---|---|
| Leve | máx 3–12, 0,05–0,26% px | máx 3–15, 0,06–0,29% px |
| Médio | máx 6–14, 0,05–0,26% px | máx 5–15, 0,05–0,27% px |
| Alto | máx 7–14, 0,05–0,26% px (+1 tomada com modelo ainda carregando) | máx 5–17, 0,05–0,25% px |

- A diferença média fica em 0,0005–0,008 níveis.
- A diferença vem do próprio navegador (SwiftShader), que não sai igual duas vezes nem na mesma versão.
- Não é a imagem final de um celular real: luz e cor numa GPU de verdade não foram vistas aqui.

## 8. Não testado / pendente
- 📋 Custo real no Redmi Note 11 e no iPhone: fps com o painel aberto, tempo da `medirTela()` e se arrastar o deslizador é confortável.
- 📋 Download de arquivo no artifact do claude.ai: pode ser bloqueado; por isso o texto também aparece no painel.
- 🟡 iPhone com o painel aberto: não rodado no AJ1 (rodado só Redmi e PC). O f1 do iPhone passou.
- ✅ O Diretor de Arte automático existe: `game/js/diretor.js`, documento `DIRETOR.md`. Ele usa a camada própria
  `camadaDiretor()` / `setCamadaDiretor(valores, { transicao })` (por cima da predefinição; exposição e contraste só de dia).
  Os deslizadores do painel mostram só o ajuste do jogador; a seção "Diretor de Arte" mostra o resto.
