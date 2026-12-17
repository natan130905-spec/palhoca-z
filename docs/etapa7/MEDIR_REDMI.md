# Medir o jogo no Redmi Note 11 (rodadas R0 e R1)

Para o responsável. Leva cerca de **20 minutos**, quase todos sem mexer no celular.

## O que você precisa
- O Redmi Note 11, com **Chrome** atualizado.
- O **carregador** (o celular esquenta e gasta bateria durante a medição).
- O link da página de medição, que o Claude manda no chat. É um link separado do jogo oficial: o jogo publicado não muda.

## Passo a passo
1. Conecte o carregador. Deixe o brilho da tela como você costuma jogar.
2. Feche os outros aplicativos (principalmente vídeo, câmera e jogos).
   **Antes de começar, aumente o tempo para a tela apagar:** Configurações → Tela → Suspensão (ou "Tempo limite da tela") → 30 minutos
   (ou o maior que houver). A página tenta segurar a tela acesa sozinha, mas dentro do artifact o Chrome pode não deixar. Depois da medição,
   volte como estava.
3. Abra o link no Chrome. Espere o botão **Começar** ficar laranja. Se aparecer "Carregando…", espere; se aparecer "Jogo não encontrado", avise
   o Claude.
4. Deixe as opções como estão (Leve, as três marcadas).
5. Deite o celular (tela na horizontal), apoie numa mesa e toque em **Começar**.
6. O jogo abre sozinho e passa por 6 lugares (praça, bairro, borda da BR-101, rua com carros, terreno baldio, cozinha) em 3 horários
   (manhã, fim de tarde e noite). Depois testa resoluções e sombra, recarrega o jogo uma ou duas vezes e fica **10 minutos parado na praça**
   para ver se o celular perde força quando esquenta. **Não toque na tela** até acabar. A barra de cima mostra o que está sendo medido.
7. No fim aparece **"Pronto!"** e um código grande (começa com `PZ7Z-`). Toque em **Copiar código**.
8. Cole o código no chat do Claude e envie. Se o botão não copiar, toque e segure no código, escolha "Selecionar tudo" e depois "Copiar".

Se precisar parar no meio, toque em **Parar**: a página mostra o código com o que já foi medido (vale mandar também).

## Cuidados
- Se a tela apagar ou você sair do Chrome, o jogo pausa. Ao voltar, toque na tela uma vez: a medição continua sozinha, os quadros do tempo
  apagado ficam de fora da conta e aquele lugar sai marcado ("tela apagou" no resumo). Se várias linhas saírem marcadas, ajuste o tempo de
  tela e meça de novo (mande os dois códigos).
- Se o navegador não deixar a página segurar a tela acesa, a barra de cima mostra um aviso em vermelho no começo.
- O som do jogo fica mudo durante a medição.
- Não precisa estar no 4G: a página baixa o jogo uma vez (cerca de 14 MB).

## O que a página mede (para o Claude)
- Colunas novas (revisão do bloco 1): `pausou` (o jogo pausou durante a medida; os intervalos da pausa não entram) e `incompleta`
  (passou o prazo de tempo de medida + 120 s; devolve o que mediu). `R.trava` = `ok` / `negada: …` / `sem` (trava de tela).
- Por lugar e horário: quadros por segundo, tempo médio e pior 5% / 1% dos quadros, % de quadros acima de 50 ms (travadas), tempo de CPU do
  jogo e do envio do desenho, chamadas de desenho, triângulos, memória JS, resolução real do desenho.
- **R0**: versão atual (Leve, resolução 1,0, sem sombra), 6 lugares × 3 horários.
- **R1**: resolução 1,0 / 1,25 / 1,5 × sombra do Leve desligada / ligada (mapa único de 1024², ±20 m em volta do jogador), na praça, na rua com
  carros e no bairro, de manhã. A sombra nasce na abertura do jogo, por isso a página recarrega o jogo para ligar e desligar.
- **Aquecimento**: 10 minutos na praça (quadros por segundo a cada 30 s) e, depois de quente, a praça de novo com resolução 1,0 e 1,25.
- Aparelho: modelo pelo navegador, placa de vídeo (ex.: Adreno 610), extensões (`EXT_disjoint_timer_query_webgl2`, `WEBGL_multi_draw`,
  `WEBGL_compressed_texture_etc`, ASTC, anisotropia), precisão `mediump`, tamanho máximo de textura. Nenhum dado pessoal.
- **Sem relógio de GPU**: o Chrome do Android quase nunca tem `EXT_disjoint_timer_query`. O custo da GPU é **deduzido** do tempo de quadro com a
  resolução dinâmica (`_adapt`) travada: se o quadro passa de ~11 ms (tela de 90 Hz) e a CPU do jogo é bem menor que o quadro, a diferença é
  espera pela GPU (ou pelo vsync). É uma estimativa, e o resultado diz isso.

## Para o Claude: ler o código e publicar a página
- Ler: `node tools/etapa7/ler_codigo_medir.mjs "PZ7Z-…"` (tabela) ou `--json` (objeto inteiro). Colunas em `test/etapa7/medir.html`
  (função `tomada`).
- Montar a pasta: `node tools/pub/montar_medir.mjs` → `test/etapa7/out/pub_medir/` (página `index.html` = `medir.html`; o jogo vai como
  `jogo.html` com esqueleto; `js/ data/ tex/ models/` sem `.glb`; `arquivos.json` = mapa para o campo `files`).
- Publicar num artifact **novo e separado** (nunca no oficial `XoukNyQCvhQNHLvP2ZVGGY`, nem na prévia). A página roda o jogo num quadro
  (iframe) da mesma origem e lê `window.__game` dele.
- Testado só no navegador de teste (SwiftShader, modo teste curto, simulando a pasta publicada): `test/etapa7/medir_teste.cjs`.
  **Não testado:** dentro de um artifact de verdade (quadro da mesma origem, cópia para a área de transferência, tela cheia e trava de
  tela) e no Redmi.
