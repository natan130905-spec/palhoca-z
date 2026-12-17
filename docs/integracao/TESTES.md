# Integração v1 — testes, medidas e capturas (QA final, 2026-12-03/04)

Branch `integracao-v1`, cópia `/home/user/palhoca-z-integracao`. Jogo = mapa v2 (Etapa 6 + vista de cima) + interiores (Etapa 5) +
Ajuste Visual / Diretor de Arte (Etapa 4b, Diretor **desligado por padrão**) + janelas (4c) + correção .glb.txt (4-pub).
O jogo (`game/`) **não mudou** no QA: todas as correções do QA foram em testes (ver "Correções do QA").

Regras seguidas: um teste de navegador por vez, log em `test/integracao/out/qa/<nome>.log`, resumo em `resumo.log`
(hora, carga da máquina, código de saída, nº de linhas com "FALHA", erros de console). Teste que não terminou não conta;
os que caíram foram repetidos e a rodada anterior ficou como `<nome>_rN.log`. Máquina: 4 núcleos, sem GPU (SwiftShader).
Roteiro: `bash test/integracao/rodar_qa.sh <node|reg|perf|igual> [nomes…]` (servidor `PZ_PORT=8821 node test/serve.mjs`).

Atenção: vários testes terminam com código 0 mesmo com falha — a coluna "resultado" abaixo foi lida do relatório de cada log.

## 1. Regressões — resultado final (todas terminaram)

| Grupo | Teste | Resultado | Obs. |
|---|---|---|---|
| fumaça | fumaca Q0 / Q2 | 18 OK, 0 FALHA / 18 OK, 0 FALHA | entra **andando** na casa #246 (abre a porta com USAR). Q2 1ª rodada: 17/1 (porta ainda abrindo; teste corrigido em 2df1589) |
| audit | a1 Q0/Q1 · a4 Q0/Q1/Q2 | medidas (ver §2) | |
| audit | a2 Q1 | 6 voltas: colisores 8221, heap 136 MB, programas 50 iguais em todas (sem vazamento) | |
| audit | a3 Q1 | LOD: troca 100→120 m, oculto 260 m, −82% triângulos longe | |
| audit | a5 Redmi | painel do DIAG dentro da tela, não cobre o joystick | |
| audit | a6 Redmi / iPhone | 20 ok, 0 falhas / 20 ok, 0 falhas | |
| audit | a7 Q1 (PC) | diagnóstico OK; marcas do DIAG fictícias ("Magazine Grande Sul") | |
| audit | b1 Q0 | carga de setor p99 15,6 ms, máx 28,6 ms | |
| audit | b2 Q0 normal / lento | 0 erros de colisão nos 4 teleportes / 0 erros | lento: "fora do limite" 15 logo após teleporte — igual ao mapa v2 sozinho (12–18 em test/etapa6/out/qa) |
| audit | b3 Q0 lento | fatias medidas (tick p95 35 ms) | |
| audit | b4 Q0 | 30 fps: 0 quadros segurando o jogador; 60 fps: 1 | igual às etapas anteriores |
| audit | c1 Q1 | 14 ok, 0 falhas | 1ª rodada: 1 falha "×60 avança 0,49 h em 10 s neste navegador lento" (carga); 2ª limpa |
| audit | c2 Redmi / iPhone | 4/0 · 4/0 | |
| audit | d1 Q0 · d2 Redmi / iPhone | 27/0 · 16/0 · 16/0 | |
| audit | e1 Q0 · e2 Redmi / iPhone | 29/0 · 9/0 · 9/0 | |
| audit | f1 Redmi / iPhone · f2 Q1 · f3 iPhone | 35/0 · 35/0 · 14/0 · 3/0 | |
| audit | g1 Q1 · g2 Q0 | 18/0 · 6/0 (mesas v13 idênticas) | |
| audit | h1 Q0 · h2 Q0 | 19/0 · 2/0 | |
| audit | i1 Q0 · i2 Redmi / iPhone | 30/0 · 9/0 · 9/0 | i1 com a espera do aviso do USAR (d2a870e) |
| Etapa 4 | FLU1 Redmi | laço/mira medidos, sem erro | |
| Etapa 4 | FLU2 Redmi Leve normal / lento · iPhone Médio | medidas (§2); 0 quadros segurados nos três | lento: lógica média 8,5 ms, p99 17 ms, 1 pico 235 ms |
| Etapa 4 | PUB1 Leve / Alto | PUB1 OK (0 pedidos .glb, 0 erros) / OK | |
| Etapa 4b | AJ1 Redmi / PC | 44/0 · **45/0** | PC: 3 rodadas antes com 1–4 falhas (ver "Correções do QA") |
| Etapa 4b | DIR1 Redmi / PC | 34/0 · 34/0 | Redmi 1ª rodada: 33/1 (brilho "desligado" 125,8 × 127,2); 2ª limpa |
| Etapa 4b | igual_tag Q0/Q1/Q2 | Ajuste fechado e Diretor desligado = mesma imagem | ver §1.1 |
| Etapa 4c | JAN1 Leve / Médio / Alto | 14/0 · 14/0 · 14/0 | |
| Etapa 5 | QA1 Q0 | 11 OK, 0 FALHA | inclui "passo de tempo negativo: olhar finito" |
| Etapa 5 | QA2 Redmi Leve | medida: lógica p50 2,3 / p95 4,9 / p99 9,7 ms; interiores p99 2,1 ms (máx 12,5) | Etapa 5 sozinha: 2,2 / 6,1 / 8,5 ms |
| Etapa 5 | PL1 Q0 (navegador) | 20 OK, **2 FALHA** | as 2 metas de qualidade (casas sem divisória 17%, sobrados com escada 50%) — pendência conhecida |
| Etapa 5 | PL2 Q0 | 5 OK, 0 FALHA | |
| Etapa 5 | MB1 Q0 (navegador) | 17 OK, **1 FALHA** | os 4 prédios conhecidos (#295, #821, #1065, #2056); mobília do navegador = Node (4dc70e4d) |
| Etapa 5 | DT1 Q0 (navegador) | 16 OK, 0 FALHA | |
| Etapa 5 | QT1 Q0 (navegador) | 17 OK, 0 FALHA | quintal igual ao Node nas 1607 casas |
| Etapa 5 Node | kit · PL1 Q0/Q2 · MB1 Q0 · DT1 Q0/Q1/Q2 · QT1 · mesas | 0 · 0 do verificador (+2 metas) · 4 prédios · 9 casos em 6 prédios · 0 · 4489 = v13 | |
| Etapa 6 | smoke_mapa | 2060 prédios, igreja = #1950, `esri: false`, sem erro | |
| Etapa 6 | mesas_geo | 4489 mesas, 0 erros (fora/parede/porta/caixa/árvore/mesa/carro) | |
| Etapa 6 | save_mapa | falhas [] | |
| Etapa 6 | PR1 Leve / Médio | falhas [] / falhas [] | |
| Etapa 6 | lod_telhado Leve / Alto | cor do telhado perto × longe difere ≤ 3 por canal | |

Nenhum teste teve erro de console (`ERROS:`) em nenhuma rodada.

### 1.1 igual_tag (faz sentido assim)
Não compara com uma tag antiga: compara a integração com **a mesma integração sem `ajuste.js`/`diretor.js`** (`/home/user/palhoca-z-igual-base`,
diferenças só nos imports/ganchos do main.js, atmos.js e index.html). Resultado final (2ª rodada): pior diferença 16 de 255, médias iguais ao
ruído base×base. Na 1ª rodada a tomada "pôr do sol" Q0 deu máx 81 / 0,49% px — a diferença está numa janela da casa verde (o que se vê pela
janela, interior carregando), e na 2ª rodada **o mesmo 81 apareceu entre base × base** (sem Ajuste nenhum). É carregamento assíncrono dos
interiores, não o Ajuste.

## 2. Medidas antes × depois (rodadas lado a lado, mesma máquina)
"antes" = **v12 publicada** (tag `versao-12`); 2ª referência = **etapa6-mapa-v2** (o mapa sem interiores). Tabela completa:
`test/integracao/out/qa/medidas.md` (gerada por `python3 test/integracao/medidas.py`).

- **a4 (chamadas / triângulos)** — sobre a v12: centro +13 / +34 / +12 chamadas (Leve/Médio/Alto) e +16/+17/−14% triângulos; bairro e borda
  com **menos** triângulos (−9 a −39%: o mapa v2 tem menos construções, 2.060 × 2.328). Sobre o mapa v2 sozinho: −3 a +8 chamadas
  (Leve −1 a +4); triângulos +0 a +4%.
- **a1 (cena)** — malhas 3238 → 3489, materiais 22 → 30, geometrias/texturas na GPU (Leve) 53/10 → 63/15.
- **memória JS após coleta (mem_qa, mediana de 3)** — Leve: 102,9 → 124,1 MB (+21; +13 sobre o mapa v2). Médio: 97,7 → 150,8 MB (+53; +30 sobre
  o mapa v2). Geometria da cena: 5,5 → 19 MB (Leve) e 5,5 → 29 MB (Médio).
- **FLU2 Redmi Leve normal (120 s correndo)** — lógica média/p95/p99: 1,42/2,2/3,5 ms → 1,64/2,5/3,7 ms; acima de 8 ms 0% → 0,1%;
  memória no fim 103 → 150 MB; 0 quadros segurados. Sobre o mapa v2: lógica igual (1,64 → 1,63 ms). Observação: a v12 só rodou o FLU2 depois
  de o teste ignorar sistemas que ela não tem (641abd3).

## 3. Capturas antes × depois
`docs/integracao/ANTES_DEPOIS.jpg` (completo), `ANTES_DEPOIS_1_exterior.jpg`, `ANTES_DEPOIS_2_casa.jpg`; imagens soltas em `docs/integracao/img/`.
"antes" = **etapa6-mapa-v1** (a v12 publicada tem chão Esri; a v1 do mapa já tem o chão sintético, sem interiores). Mesma câmera, hora e clima;
Leve e Alto; 10 tomadas: rua de casas, comércio, praça 10h e 21h, vista de cima, sala, cozinha, quarto, banheiro (casa #461) e quintal (#311).
Roteiro: `test/integracao/capturas.mjs` (rodar o "depois" primeiro: grava os pontos) e `montar_antes_depois.py`.

O que se vê (olhado imagem por imagem): dentro de casa o antes é uma caixa de tijolo vazia com o baú; o depois tem reboco, piso, móveis,
azulejo, cama, armário — mesma câmera. O quintal ganha chão de terra/grama, varal e mesa. Rua e praça quase iguais (mapa v2 nos dois).
**Defeito visto:** no Leve, o portão de grade do quintal de longe aparece como **retângulo preto** (Alto mostra a grade) — nível "M" do kit
(`kit_moveis.js`, `portao`: placa com a textura `grade`). Não corrigido (mudança visual no jogo, fora do QA).

## 4. Correções do QA (só testes; um commit cada)
09df4d3 fumaça entra andando (USAR na porta; não entrar = FALHA) · 89b9838 ponto "borda/BR-101" do a4 fora de prédio · 6dcb350 referências
Node da Etapa 5 regeradas no mapa v2 · d2a870e i1 espera o aviso do USAR · 2df1589 fumaça espera a porta abrir (Alto) · 641abd3 FLU2 ignora
sistemas ausentes (v12) · 12080dd AJ1 desliga o desenho só durante a amostragem da transição de 3 s (no PC Q1 o quadro chegou a 3,2 s; desfaz
f5f5906) · 60fa0f0 AJ1 espera os interiores pararem de carregar antes de medir o brilho (no PC levaram 273 s; antes o Padrão mudava 145 → 141,8).

## 5. Não testado
Celular físico (GPU real), memória da GPU em aparelho, Safari/iOS real, rede lenta real, sessão longa (> 15 min) jogando, publicação.
