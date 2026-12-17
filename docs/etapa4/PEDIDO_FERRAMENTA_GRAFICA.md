# Pedido do usuário (2026-12-01): ferramenta gráfica própria
> "Seria bom a gente mesmo criar uma ferramenta gráfica, você não acha? Copiando talvez até de outro motor gráfico."

Decisão do diretor:
- **Não** escrever um motor gráfico do zero: o Three.js já é o motor; trocar custaria meses e não deixaria o jogo mais bonito.
- **Sim** a uma ferramenta própria em cima dele: **Ajuste Visual** (estilo ReShade, dentro do jogo, aberta por `#visual`
  ou pelo menu ≡ → Diagnóstico): controles ao vivo de exposição, curva de tons, contraste, saturação, temperatura de
  cor, névoa (cor, altura, densidade), luz do céu e do sol, sombras, vinheta, grão, nitidez, por hora do dia e por
  qualidade; **predefinições** (ex.: "Tarde quente", "Manhã úmida", "Noite") salvas no aparelho e **exportadas** como
  arquivo para virar o padrão do jogo; comparação antes/depois na própria tela; e um medidor do custo de cada efeito.
- **Copiar de outros motores só o que a licença permite**: código aberto com licença permissiva (exemplos e addons do
  Three.js — MIT; shaders do Godot — MIT; Babylon.js — Apache 2.0), sempre citando a origem. Código de motores
  fechados (Unreal, Unity, RAGE do Red Dead) e arquivos de mods **não** são copiados: deles só se estudam as ideias.
- Entra logo depois da rodada atual da Etapa 4 (o artista técnico está mexendo nos mesmos arquivos agora).

## Complemento (2026-12-01): agente de arte dentro do jogo
> "Faz a ferramenta, mas não quero mexer em nada. A gente pode colocar um agente dentro do jogo pra sempre, melhorando
> isso de acordo com o que ele entende de realismo, com a gente sempre acompanhando o personagem dentro do jogo."

Decisão do diretor:
- **Diretor de Arte IA dentro do jogo** (o jogador não precisa mexer em nada): enquanto se joga, de tempos em tempos
  (ex.: a cada 2–3 min de jogo, ou ao chegar num lugar/hora nova) o jogo tira uma foto da própria tela, manda ao Claude
  junto com os ajustes atuais e a hora/lugar, e recebe de volta ajustes do Ajuste Visual (exposição, cor, névoa, luz,
  sombras…) pensando em realismo; aplica devagar (transição de alguns segundos), mede o custo e desfaz se pesar.
- Técnica: capacidade `sample` do artifact do claude.ai (com imagens). Só funciona no jogo publicado no claude.ai, com o
  consentimento pedido na primeira vez; respeita limite de uso (sem repetir em laço; espera quando o serviço pede).
  O que ele aprende (ajustes aprovados por lugar e hora, e as notas dele) fica guardado na capacidade `db` do artifact,
  para valer para quem jogar e para eu ler depois e transformar no padrão do jogo.
- Interruptor no menu (Diretor de Arte IA: ligado/desligado) e o painel Ajuste Visual continua disponível para quem
  quiser ver o que mudou.
- Entra depois da rodada atual da Etapa 4.

## Revisão (2026-12-01): sem gastar o uso do Claude
> "Não tem como fazer de forma que ela não interaja com você, que ela procure na internet, identifique, guarde na
> memória dela o que ela vê de realismo, sem gastar meus créditos contigo?"

Decisão revista — o Diretor de Arte do jogo passa a ser **sem IA externa e sem custo**:
- **Memória de realismo feita uma vez, aqui no desenvolvimento**: a equipe junta fotos de referência de licença livre
  (Wikimedia Commons/Unsplash/Pexels — de Palhoça e de cidades parecidas do litoral de SC, em várias horas e climas) e
  extrai delas números: histograma de luminância, contraste, saturação, cor média das sombras/luzes/céu, cor e
  intensidade da névoa por distância, temperatura de cor. Esses números viram um arquivo pequeno (`realismo.json`,
  poucos KB) que vai junto com o jogo. As fotos não vão no jogo (só os números), e as fontes/licenças ficam registradas.
- **No jogo (para sempre, grátis)**: o Diretor mede a própria tela algumas vezes por minuto (barato, numa imagem
  reduzida), compara com a memória para aquela hora/clima/lugar e ajusta sozinho os controles do Ajuste Visual em
  passos pequenos (como um "auto-ajuste" de câmera de celular, mas mirando a referência real). Guarda no aparelho o que
  ficou melhor por lugar e hora e não deixa o desempenho cair (desfaz se pesar).
- Navegador não "pesquisa a internet" sozinho de forma confiável (bloqueio de acesso entre sites e licenças); por isso
  a pesquisa é feita aqui e a memória viaja com o jogo. Atualizar a memória = nova rodada de pesquisa da equipe.
- O modo que consulta o Claude com a foto da tela fica **desligado por padrão** (opcional; usa o limite do plano).
- Modelos de IA rodando no próprio celular (avaliadores de estética) foram avaliados e descartados por ora: centenas de
  MB, pesados demais para o Redmi.
