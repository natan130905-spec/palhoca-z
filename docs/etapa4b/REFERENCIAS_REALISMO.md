# Memória de realismo — referências (fontes, autores e licenças)

Etapa 4b, 2026-12-01. Créditos gastos: **0** (sem Higgsfield, Meshy nem capacidade `sample`).

## O que é
- `game/data/realismo.json` (~20 KB; ~6 KB com gzip): números medidos em fotos reais do litoral de SC, por
  **hora** (madrugada, manhã, meio-dia, tarde, pôr, noite) × **clima** (sol, nublado, chuva/neblina).
- Cada número vem como `[média, faixa_baixa, faixa_alta]` (p10–p90 com 5 fotos ou mais), com `n` (quantas fotos
  sustentam o alvo) e `confianca` (boa ≥ 8, média 4–7, fraca < 4). Tem `versao` e `data`.
- Números: histograma de luminância (16 faixas), média/mediana/p5/p95, contraste, saturação (geral e por sombras,
  meios e luzes), cor média das sombras/meios/luzes, cor/brilho/saturação/área do céu, temperatura de cor,
  névoa (canal escuro no horizonte), perda de contraste com a altura, colorido, preto% e estourado%.
- As definições são as mesmas de `test/etapa4/capturas.mjs` (Y' Rec.709 sobre sRGB, saturação HSV), para o futuro
  Diretor de Arte medir a tela do jogo do mesmo jeito. Medido em cópia reduzida (512 px no lado maior).
- **As fotos não entram no repositório nem no jogo.** Ficam fora, em `/home/user/palhoca-z-refs/<lote>/` (ambiente
  temporário). O manifesto de cada lote guarda a página, o autor e a licença de cada foto.

## Como refazer
```sh
python3 -I tools/realismo/baixar.py lote1 --max 300
python3 -I tools/realismo/baixar.py lote3 --max 150 --fontes tools/realismo/fontes_lote3.json \
    --pular /home/user/palhoca-z-refs/lote1/manifesto.json
R=/home/user/palhoca-z-refs
python3 -I tools/realismo/extrair.py $R/lote1 $R/lote3 --curadoria tools/realismo/curadoria.json \
    --saida game/data/realismo.json --folha docs/etapa4b/folha_contato_realismo.jpg \
    --medidas $R/medidas.json --referencias $R/referencias_tabela.md [--candidatas $R/_candidatas]
python3 -I tools/realismo/testar.py $R/lote1 $R/lote3     # estável + igual ao do jogo + formato
```
Precisa de Python 3 com numpy e Pillow (só no desenvolvimento; o jogo não usa Python).

## Fontes e o que aconteceu
- **Wikimedia Commons (API)** — única fonte usada. Só JPEG com licença CC0, CC BY, CC BY-SA ou domínio público,
  largura ≥ 800 px. Categorias e buscas: Palhoça, São José, Biguaçu, Tijucas, Garopaba, Imbituba, Paulo Lopes,
  Governador Celso Ramos, Santo Amaro da Imperatriz, Laguna, Florianópolis (continente e ilha), Balneário Camboriú,
  Itajaí; e buscas de chuva, neblina, nublado, noite e pôr do sol.
  - Lote 1: 2.201 títulos → 2.014 com licença livre → 300 baixadas (amostra equilibrada por origem).
  - Lote 3 (chuva/nublado/noite): 526 títulos → 474 com licença livre → 150 baixadas.
  - A API limita muito (429 a cada poucos pedidos; o script espera e obedece `Retry-After`).
  - O servidor de originais (`upload.wikimedia.org`) devolveu 429 com espera de 600 s para este IP. Solução: pedir a
    miniatura padrão de 500 px ao servidor de miniaturas (`thumb.wikimedia.org`), que respondeu.
- **Openverse (Flickr)** — testado no lote 2, **não usado**: as fotos do Flickr deram 403 (`live.staticflickr.com`) e
  as 13 que vieram eram fora do tema (Barra da Tijuca/RJ, reunião no Senado). Fica `tools/realismo/baixar_openverse.py`.
- **Unsplash/Pexels** — não usados: têm licença própria (não CC), sem como conferir foto a foto pela API sem chave.

## Curadoria e classificação
- Olhei todas as 450 fotos em folhas de contato (fora do repositório). `tools/realismo/curadoria.json` tira
  140 fotos fora do tema e corrige a hora de 23:
  - fora do tema: close de planta/bicho/objeto, preto e branco, jornal, interior, mural, evento com multidão, fogos;
  - também: moldura, foto aérea, serra/cânion, Rio de Janeiro e oeste de SC.
- Também saem 15 com GPS fora do litoral de SC (ex.: Ponta Delgada, Porto, Tijuca/RJ). Ficam **295 fotos**:
  - 201 com hora;
  - 94 de dia sem hora certa (entram só em `extra.dia`).
- **Hora**: pela data/hora da foto (151) → altura do sol em Palhoça. Se a hora da câmera não bate com a imagem, ou não
  há hora, decide a própria imagem (27): noite pelo brilho, pôr pela cor do céu. A curadoria corrige 23 (pôr do sol
  marcado como "dia"/"noite").
- **Clima**:
  - pelas palavras do título, da descrição e das categorias (11);
  - de dia, pela cor e saturação do céu e pela névoa (207);
  - de noite, sem chuva no nome, conta como "sol" (céu limpo) (44);
  - sem céu visível, conta como sol (32; aproximação).

| hora | sol | nublado | chuva/neblina |
|---|---|---|---|
| madrugada (0–7 h, inclui amanhecer) | 7 | 7 | 1 |
| manhã (7–11 h) | 18 | 9 | 0 |
| meio-dia (11–14 h) | 17 | 4 | 0 |
| tarde (14–17 h) | 22 | 16 | 1 |
| pôr (17–19 h) | 41 | 16 | 2 |
| noite (19–24 h) | 38 | 1 | 1 |
| dia sem hora (`extra.dia`) | 65 | 22 | 7 |

## Limites (não esconder)
- **Chuva/neblina e noite nublada têm pouquíssimas fotos** no Commons (confiança "fraca"). Use `extra.dia.chuva_neblina`
  (7 fotos, todas as horas do dia juntas) e trate como indicação, não alvo firme. Mais fotos: só com nova pesquisa.
- Foto de turista não é medidor: a câmera já aplica exposição automática, HDR e realce de cor. Os alvos dizem
  "como uma foto real fica", não "como o olho vê". Pôr do sol e noite com ponte iluminada estão super-representados
  (são o que as pessoas fotografam). Florianópolis é 43% das fotos (127).
- A névoa pelo canal escuro sobe em fotos de pôr do sol (horizonte brilhante); compare só dentro da mesma hora.
  A perda de contraste com a altura é ruidosa (faixa larga).
- A hora pela câmera pode estar errada (fuso, horário de verão até 2019, relógio sem ajuste); só parte foi conferida.
- Temperatura de cor (McCamy) passa de 10.000 K em fotos muito azuis; serve para comparar, não como valor físico.
- Ainda **não usado no jogo**: o Diretor de Arte que lê este arquivo não existe (planejado). Nada em `game/js` mudou.

## Testes
- ✅ `tools/realismo/testar.py`: duas rodadas → json idêntico (sha1 igual); igual ao `game/data/realismo.json`; faixas
  em ordem e dentro dos limites; hist16 soma 1; tamanho 20.010 bytes.
- ✅ Folha de contato `docs/etapa4b/folha_contato_realismo.jpg` (6 por hora, misturando climas; legenda: clima ·
  brilho médio · cidade). Conferida a olho: a hora e o clima batem na amostra.
- ❌ Não testado no navegador (não há código de jogo novo).

## Todas as fotos usadas (295)
Licenças: CC BY-SA 3.0 (94), CC BY-SA 4.0 (90), CC BY 2.0 (61), CC BY 3.0 (16), CC BY-SA 2.0 (11),
domínio público (10), CC0 (5), CC BY 3.0 BR (3), CC BY-SA 2.5 (3), CC BY 4.0 (2).
A licença e o autor vêm dos metadados do Commons (campos `LicenseShortName` e `Artist`/`Credit`). As fotos só foram
**medidas**; nenhuma é redistribuída. Se alguma imagem derivada delas for publicada, dê o crédito como na tabela.

| # | Foto (página da fonte) | Autor | Licença | Cidade | Hora / clima | Data da foto |
|---|---|---|---|---|---|---|
| 1 | [A caminho do Ouvidor (15431008300).jpg](https://commons.wikimedia.org/wiki/File:A_caminho_do_Ouvidor_(15431008300).jpg) | Otávio Nogueira from Fortaleza, BR | CC BY 2.0 | Garopaba | meio-dia / nublado | 2014-07-26 12:37 |
| 2 | [Arco Iris 05-2012 By Mauro Soares - panoramio.jpg](https://commons.wikimedia.org/wiki/File:Arco_Iris_05-2012_By_Mauro_Soares_-_panoramio.jpg) | Mauro Soares | CC BY-SA 3.0 | São José | dia / sol | 21 de maio de 20 |
| 3 | [Areia, Mar e Céu (5885859731).jpg](https://commons.wikimedia.org/wiki/File:Areia,_Mar_e_C%C3%A9u_(5885859731).jpg) | Rafaela Ely | CC BY 2.0 | Florianópolis | manha / sol | 2011-04-14 09:00 |
| 4 | [Balneário do Estreito, Florianópolis.jpg](https://commons.wikimedia.org/wiki/File:Balne%C3%A1rio_do_Estreito,_Florian%C3%B3polis.jpg) | Pedro Soares de Oliveira Neto | CC BY-SA 4.0 | Florianópolis | meio-dia / sol | 2016-06-26 12:10 |
| 5 | [Barba de bruxa - panoramio.jpg](https://commons.wikimedia.org/wiki/File:Barba_de_bruxa_-_panoramio.jpg) | guithesmann | CC BY-SA 3.0 | Santo Amaro | dia / sol | Tirada em 16 de  |
| 6 | [Beira Mar de Florianópolis - SC - Brasil.jpg](https://commons.wikimedia.org/wiki/File:Beira_Mar_de_Florian%C3%B3polis_-_SC_-_Brasil.jpg) | Luan Oliveira | CC BY-SA 4.0 | Florianópolis | por / sol | 2017-11-11 |
| 7 | [Beira mar após chuva - panoramio.jpg](https://commons.wikimedia.org/wiki/File:Beira_mar_ap%C3%B3s_chuva_-_panoramio.jpg) | Lucas Migliorelli | CC BY 3.0 | Florianópolis | dia / chuva-neblina | Tirada em 11 de  |
| 8 | [Beira mar.JPG](https://commons.wikimedia.org/wiki/File:Beira_mar.JPG) | Rejane Teixeira | CC BY-SA 3.0 | Florianópolis | por / sol | 2013-04-07 18:46 |
| 9 | [Beiramarsaojose.jpg](https://commons.wikimedia.org/wiki/File:Beiramarsaojose.jpg) | Luis | Public domain | São José | dia / sol | — |
| 10 | [Biguaçu banner.jpg](https://commons.wikimedia.org/wiki/File:Bigua%C3%A7u_banner.jpg) | Josue Marinho | CC BY 3.0 | Biguaçu | por / sol | Tirada em 20 de  |
| 11 | [Biguaçu.jpg](https://commons.wikimedia.org/wiki/File:Bigua%C3%A7u.jpg) | Vfk3 | CC BY-SA 4.0 | Biguaçu | manha / sol | 2013-12-25 09:32 |
| 12 | [Brasil - Florianópolis - Canasvieiras - Rua Maria Villac.jpg](https://commons.wikimedia.org/wiki/File:Brasil_-_Florian%C3%B3polis_-_Canasvieiras_-_Rua_Maria_Villac.jpg) | Leandro Kibisz | CC BY-SA 4.0 | Florianópolis | manha / nublado | 2012-12-27 08:59 |
| 13 | [CTG Os Praianos Loteamento Palmares By Mauro Soares - panoramio (1).jp](https://commons.wikimedia.org/wiki/File:CTG_Os_Praianos_Loteamento_Palmares_By_Mauro_Soares_-_panoramio_(1).jpg) | Mauro Soares | CC BY-SA 3.0 | São José | dia / sol | Tirada em 19 de  |
| 14 | [CTG Os Praianos Loteamento Palmares By Mauro Soares - panoramio (2).jp](https://commons.wikimedia.org/wiki/File:CTG_Os_Praianos_Loteamento_Palmares_By_Mauro_Soares_-_panoramio_(2).jpg) | Mauro Soares | CC BY-SA 3.0 | São José | dia / sol | Tirada em 19 de  |
| 15 | [CTG Os Praianos Loteamento Palmares By Mauro Soares - panoramio.jpg](https://commons.wikimedia.org/wiki/File:CTG_Os_Praianos_Loteamento_Palmares_By_Mauro_Soares_-_panoramio.jpg) | Mauro Soares | CC BY-SA 3.0 | São José | dia / sol | Tirada em 19 de  |
| 16 | [Caieira da Barra Sul (5418256817).jpg](https://commons.wikimedia.org/wiki/File:Caieira_da_Barra_Sul_(5418256817).jpg) | Andreia Reis from São Paulo, Brasil | CC BY 2.0 | Florianópolis | tarde / sol | 2011-01-13 15:17 |
| 17 | [Caieira da Barra Sul (5418848640).jpg](https://commons.wikimedia.org/wiki/File:Caieira_da_Barra_Sul_(5418848640).jpg) | Andreia Reis from São Paulo, Brasil | CC BY 2.0 | Florianópolis | tarde / sol | 2011-01-13 15:16 |
| 18 | [Caieira da Barra Sul (5418862600).jpg](https://commons.wikimedia.org/wiki/File:Caieira_da_Barra_Sul_(5418862600).jpg) | Andreia Reis from São Paulo, Brasil | CC BY 2.0 | Florianópolis | tarde / nublado | 2011-01-13 15:16 |
| 19 | [Caio Vilela Ribeirâo da Ilha Florianopolis SC (25992635257).jpg](https://commons.wikimedia.org/wiki/File:Caio_Vilela_Ribeir%C3%A2o_da_Ilha_Florianopolis_SC_(25992635257).jpg) | MTur Destinos | Public domain | Ribeirão da Ilha | por / sol | 2018-03-03 17:19 |
| 20 | [Cambirela - panoramio.jpg](https://commons.wikimedia.org/wiki/File:Cambirela_-_panoramio.jpg) | Antônio João | CC BY-SA 3.0 | Palhoça | dia / sol | Tirada em 4 de f |
| 21 | [Canto dos Ganchos (20244255651).jpg](https://commons.wikimedia.org/wiki/File:Canto_dos_Ganchos_(20244255651).jpg) | Otávio Nogueira from Fortaleza, BR | CC BY 2.0 | Governador Celso Ramos | tarde / sol | 2015-07-29 14:11 |
| 22 | [Casa Natal de Victor Meirelles - Florianópolis - 20230325122654.jpg](https://commons.wikimedia.org/wiki/File:Casa_Natal_de_Victor_Meirelles_-_Florian%C3%B3polis_-_20230325122654.jpg) | Joalpe | CC BY-SA 4.0 | Florianópolis | dia / sol | 2023-03-25 |
| 23 | [Casa Natal de Victor Meirelles - Florianópolis - 20230325130232.jpg](https://commons.wikimedia.org/wiki/File:Casa_Natal_de_Victor_Meirelles_-_Florian%C3%B3polis_-_20230325130232.jpg) | Joalpe | CC BY-SA 4.0 | Florianópolis | dia / sol | 2023-03-25 |
| 24 | [Casa Natal de Victor Meirelles - Florianópolis - 20230325130235.jpg](https://commons.wikimedia.org/wiki/File:Casa_Natal_de_Victor_Meirelles_-_Florian%C3%B3polis_-_20230325130235.jpg) | Joalpe | CC BY-SA 4.0 | Florianópolis | dia / sol | 2023-03-25 |
| 25 | [Casa antiga - panoramio (1).jpg](https://commons.wikimedia.org/wiki/File:Casa_antiga_-_panoramio_(1).jpg) | guithesmann | CC BY-SA 3.0 | Santo Amaro | por / sol | Tirada em 16 de  |
| 26 | [Casa antiga 2 - panoramio.jpg](https://commons.wikimedia.org/wiki/File:Casa_antiga_2_-_panoramio.jpg) | guithesmann | CC BY-SA 3.0 | Santo Amaro | dia / sol | Tirada em 16 de  |
| 27 | [Casa da Alfândega Este.jpg](https://commons.wikimedia.org/wiki/File:Casa_da_Alf%C3%A2ndega_Este.jpg) | Danilo Alves Milhome | CC BY-SA 4.0 | Florianópolis | meio-dia / sol | 2018-09-17 11:00 |
| 28 | [Casa da Alfândega Oeste.jpg](https://commons.wikimedia.org/wiki/File:Casa_da_Alf%C3%A2ndega_Oeste.jpg) | Danilo Alves Milhome | CC BY-SA 4.0 | Florianópolis | meio-dia / sol | 2018-09-17 11:02 |
| 29 | [Casa de Cultura e Biblioteca Pública Municipal de Garopaba - 17.12.202](https://commons.wikimedia.org/wiki/File:Casa_de_Cultura_e_Biblioteca_P%C3%BAblica_Municipal_de_Garopaba_-_17.12.2025_01.jpg) | Parzeus | CC BY 4.0 | Garopaba | tarde / nublado | 2025-12-17 17:33 |
| 30 | [Casarão Born Biguacu - Decoração Natal.jpg](https://commons.wikimedia.org/wiki/File:Casar%C3%A3o_Born_Biguacu_-_Decora%C3%A7%C3%A3o_Natal.jpg) | PetrusTemplarii | CC0 | Biguaçu | por / sol | 2023-01-04 19:34 |
| 31 | [Casarão Gallotti.jpg](https://commons.wikimedia.org/wiki/File:Casar%C3%A3o_Gallotti.jpg) | Dee Becker | CC BY-SA 4.0 | Tijucas | meio-dia / sol | 2021-06-13 13:15 |
| 32 | [Cefetsccontinente.JPG](https://commons.wikimedia.org/wiki/File:Cefetsccontinente.JPG) | Felipe FB Silva | Public domain | Florianópolis | dia / sol | 2008-08-18 |
| 33 | [Cefetscdirecaogeral.JPG](https://commons.wikimedia.org/wiki/File:Cefetscdirecaogeral.JPG) | Felipe FB Silva | Public domain | Florianópolis | dia / sol | 2008-04-07 |
| 34 | [Centro Floripa - panoramio.jpg](https://commons.wikimedia.org/wiki/File:Centro_Floripa_-_panoramio.jpg) | Erico Rechenmacher | CC BY-SA 3.0 | Florianópolis | dia / sol | 12 de dezembro d |
| 35 | [Centro, Biguaçu - SC, Brazil - panoramio.jpg](https://commons.wikimedia.org/wiki/File:Centro,_Bigua%C3%A7u_-_SC,_Brazil_-_panoramio.jpg) | Josue Marinho | CC BY 3.0 | Biguaçu | dia / sol | Tirada em 20 de  |
| 36 | [Cond. Villa dos Açores - panoramio (13).jpg](https://commons.wikimedia.org/wiki/File:Cond._Villa_dos_A%C3%A7ores_-_panoramio_(13).jpg) | Nivaldo Cit filho | CC BY-SA 3.0 | Governador Celso Ramos | dia / sol | Tirada em 24 de  |
| 37 | [Cond. Villa dos Açores - panoramio (17).jpg](https://commons.wikimedia.org/wiki/File:Cond._Villa_dos_A%C3%A7ores_-_panoramio_(17).jpg) | Nivaldo Cit filho | CC BY-SA 3.0 | Governador Celso Ramos | dia / sol | Tirada em 24 de  |
| 38 | [Cond. Villa dos Açores - panoramio (28).jpg](https://commons.wikimedia.org/wiki/File:Cond._Villa_dos_A%C3%A7ores_-_panoramio_(28).jpg) | Nivaldo Cit filho | CC BY-SA 3.0 | Governador Celso Ramos | dia / sol | Tirada em 24 de  |
| 39 | [Cond. Villa dos Açores - panoramio (40).jpg](https://commons.wikimedia.org/wiki/File:Cond._Villa_dos_A%C3%A7ores_-_panoramio_(40).jpg) | Nivaldo Cit filho | CC BY-SA 3.0 | Governador Celso Ramos | dia / nublado | Tirada em 24 de  |
| 40 | [Cond. Villa dos Açores - panoramio (5).jpg](https://commons.wikimedia.org/wiki/File:Cond._Villa_dos_A%C3%A7ores_-_panoramio_(5).jpg) | Nivaldo Cit filho | CC BY-SA 3.0 | Governador Celso Ramos | dia / sol | Tirada em 24 de  |
| 41 | [Cond. Villa dos Açores - panoramio (51).jpg](https://commons.wikimedia.org/wiki/File:Cond._Villa_dos_A%C3%A7ores_-_panoramio_(51).jpg) | Nivaldo Cit filho | CC BY-SA 3.0 | Governador Celso Ramos | dia / nublado | Tirada em 24 de  |
| 42 | [Condomínio Villa dos Açores - panoramio.jpg](https://commons.wikimedia.org/wiki/File:Condom%C3%ADnio_Villa_dos_A%C3%A7ores_-_panoramio.jpg) | Nivaldo Cit filho | CC BY-SA 3.0 | Governador Celso Ramos | dia / sol | Tirada em 24 de  |
| 43 | [Conjunto do Centro Histórico - Florianópolis - 20230324172958.jpg](https://commons.wikimedia.org/wiki/File:Conjunto_do_Centro_Hist%C3%B3rico_-_Florian%C3%B3polis_-_20230324172958.jpg) | Joalpe | CC BY-SA 4.0 | Florianópolis | dia / sol | 2023-03-24 |
| 44 | [Coqueiros By Mauro Soares - panoramio.jpg](https://commons.wikimedia.org/wiki/File:Coqueiros_By_Mauro_Soares_-_panoramio.jpg) | Mauro Soares | CC BY-SA 3.0 | Florianópolis | dia / sol | Tirada em 29 de  |
| 45 | [Costeira da Armação (20655388946).jpg](https://commons.wikimedia.org/wiki/File:Costeira_da_Arma%C3%A7%C3%A3o_(20655388946).jpg) | Otávio Nogueira from Fortaleza, BR | CC BY 2.0 | Governador Celso Ramos | manha / nublado | 2015-08-04 10:12 |
| 46 | [DanielVianna RibeiraodaIlha Florianopolis SC (40676467055).jpg](https://commons.wikimedia.org/wiki/File:DanielVianna_RibeiraodaIlha_Florianopolis_SC_(40676467055).jpg) | MTur Destinos | Public domain | Ribeirão da Ilha | manha / sol | 2018-04-08 09:09 |
| 47 | [DanielVianna RibeiraodaIlha Florianopolis SC (41528320772).jpg](https://commons.wikimedia.org/wiki/File:DanielVianna_RibeiraodaIlha_Florianopolis_SC_(41528320772).jpg) | MTur Destinos | Public domain | Ribeirão da Ilha | manha / nublado | 2018-04-08 08:53 |
| 48 | [Dunas de Itapiruba Vista Norte.jpg](https://commons.wikimedia.org/wiki/File:Dunas_de_Itapiruba_Vista_Norte.jpg) | MarcoGPS | CC BY-SA 4.0 | Imbituba | tarde / sol | 2014-01-31 14:54 |
| 49 | [Edifício da Guarda Fiscal - 2023-03-13 - Image 224225.jpg](https://commons.wikimedia.org/wiki/File:Edif%C3%ADcio_da_Guarda_Fiscal_-_2023-03-13_-_Image_224225.jpg) | Rui Carita | CC BY-SA 4.0 | São José | dia / sol | 2023-03-13 |
| 50 | [Engenho Lanches - panoramio.jpg](https://commons.wikimedia.org/wiki/File:Engenho_Lanches_-_panoramio.jpg) | Érico Rechenmacher | CC BY-SA 3.0 | Paulo Lopes | dia / sol | Tirada em 16 de  |
| 51 | [Entardecer em Floripa - vista da praia da saudade.JPG](https://commons.wikimedia.org/wiki/File:Entardecer_em_Floripa_-_vista_da_praia_da_saudade.JPG) | Cilmarmr | CC BY-SA 3.0 | Florianópolis | por / sol | 2008-06-14 17:41 |
| 52 | [Escola Silveira de Matos - panoramio.jpg](https://commons.wikimedia.org/wiki/File:Escola_Silveira_de_Matos_-_panoramio.jpg) | guithesmann | CC BY-SA 3.0 | Santo Amaro | dia / sol | Tirada em 16 de  |
| 53 | [Escola Silveira de Matos 2 - panoramio.jpg](https://commons.wikimedia.org/wiki/File:Escola_Silveira_de_Matos_2_-_panoramio.jpg) | guithesmann | CC BY-SA 3.0 | Santo Amaro | por / sol | Tirada em 16 de  |
| 54 | [Escola Silveira de Matos 3 - panoramio.jpg](https://commons.wikimedia.org/wiki/File:Escola_Silveira_de_Matos_3_-_panoramio.jpg) | guithesmann | CC BY-SA 3.0 | Santo Amaro | dia / sol | Tirada em 16 de  |
| 55 | [Ferrugem - Garopaba - SC - panoramio.jpg](https://commons.wikimedia.org/wiki/File:Ferrugem_-_Garopaba_-_SC_-_panoramio.jpg) | Antônio João | CC BY-SA 3.0 | Garopaba | dia / sol | Tirada em 24 de  |
| 56 | [Florianopolis HLuz bridge sunset.jpg](https://commons.wikimedia.org/wiki/File:Florianopolis_HLuz_bridge_sunset.jpg) | R'eyes | CC BY 2.0 | Florianópolis | por / sol | 2006-07-09 |
| 57 | [Florianópolis (4616029007).jpg](https://commons.wikimedia.org/wiki/File:Florian%C3%B3polis_(4616029007).jpg) | Otávio Nogueira from Fortaleza, BR | CC BY 2.0 | Florianópolis | manha / sol | 2009-05-16 09:19 |
| 58 | [Florianópolis - Santa Catarina.jpg](https://commons.wikimedia.org/wiki/File:Florian%C3%B3polis_-_Santa_Catarina.jpg) | HelenCampos | CC BY-SA 4.0 | Florianópolis | por / nublado | 2016-09-10 18:06 |
| 59 | [Florianópolis - panoramio (4).jpg](https://commons.wikimedia.org/wiki/File:Florian%C3%B3polis_-_panoramio_(4).jpg) | FernandoSantos | CC BY-SA 3.0 | Florianópolis | dia / nublado | Tirada em 21 de  |
| 60 | [Florianópolis street 2005 130 3041.jpg](https://commons.wikimedia.org/wiki/File:Florian%C3%B3polis_street_2005_130_3041.jpg) | ver página da fonte | CC BY-SA 2.5 | Florianópolis | dia / sol | — |
| 61 | [Florianópolis, Calçadão da Praia do Meio - panoramio.jpg](https://commons.wikimedia.org/wiki/File:Florian%C3%B3polis,_Cal%C3%A7ad%C3%A3o_da_Praia_do_Meio_-_panoramio.jpg) | Boris Karpuk | CC BY-SA 3.0 | Florianópolis | dia / nublado | Tirada em 11 de  |
| 62 | [Florianópolis, Pedras na Praia Do Meio - panoramio.jpg](https://commons.wikimedia.org/wiki/File:Florian%C3%B3polis,_Pedras_na_Praia_Do_Meio_-_panoramio.jpg) | Boris Karpuk | CC BY-SA 3.0 | Florianópolis | dia / sol | Tirada em 11 de  |
| 63 | [Floripa aos olhos de uma Paulistana (8409085995).jpg](https://commons.wikimedia.org/wiki/File:Floripa_aos_olhos_de_uma_Paulistana_(8409085995).jpg) | Andreia Reis from São Paulo, Brasil | CC BY 2.0 | Governador Celso Ramos | meio-dia / sol | 2013-01-17 12:31 |
| 64 | [Floripa aos olhos de uma Paulistana (8409097639).jpg](https://commons.wikimedia.org/wiki/File:Floripa_aos_olhos_de_uma_Paulistana_(8409097639).jpg) | Andreia Reis from São Paulo, Brasil | CC BY 2.0 | Governador Celso Ramos | tarde / sol | 2013-01-17 16:22 |
| 65 | [Fluss auf einem Ausflug in Garopaba 6 (22103657502).jpg](https://commons.wikimedia.org/wiki/File:Fluss_auf_einem_Ausflug_in_Garopaba_6_(22103657502).jpg) | Janko Hoener from Brühl, Germany | CC BY-SA 2.0 | Garopaba | tarde / sol | 2015-03-23 16:13 |
| 66 | [GOVERNADOR CELSO RAMOS (Palmas do Arvoredo), Santa Catarina, Brasil by](https://commons.wikimedia.org/wiki/File:GOVERNADOR_CELSO_RAMOS_(Palmas_do_Arvoredo),_Santa_Catarina,_Brasil_by_Maria_de_Lourdes_Dalcomuni_(Ude)_-_panoramio.jpg) | Nivaldo Cit filho | CC BY-SA 3.0 | Governador Celso Ramos | por / nublado | Tirada em 29 de  |
| 67 | [GOVERNADOR CELSO RAMOS (Palmas do Arvoredo), Santa Catarina, Brasil by](https://commons.wikimedia.org/wiki/File:GOVERNADOR_CELSO_RAMOS_(Palmas_do_Arvoredo),_Santa_Catarina,_Brasil_by_Nivaldo_Cit_Filho_-_panoramio_(14).jpg) | Nivaldo Cit filho | CC BY-SA 3.0 | Governador Celso Ramos | por / sol | Tirada em 30 de  |
| 68 | [GOVERNADOR CELSO RAMOS (Palmas do Arvoredo), Santa Catarina, Brasil by](https://commons.wikimedia.org/wiki/File:GOVERNADOR_CELSO_RAMOS_(Palmas_do_Arvoredo),_Santa_Catarina,_Brasil_by_Nivaldo_Cit_Filho_-_panoramio_(7).jpg) | Nivaldo Cit filho | CC BY-SA 3.0 | Governador Celso Ramos | dia / sol | Tirada em 24 de  |
| 69 | [Gamboa (20541593946).jpg](https://commons.wikimedia.org/wiki/File:Gamboa_(20541593946).jpg) | Otávio Nogueira from Fortaleza, BR | CC BY 2.0 | Governador Celso Ramos | manha / nublado | 2015-08-03 10:27 |
| 70 | [Ganchos de Fora (20457889386).jpg](https://commons.wikimedia.org/wiki/File:Ganchos_de_Fora_(20457889386).jpg) | Otávio Nogueira from Fortaleza, BR | CC BY 2.0 | Governador Celso Ramos | meio-dia / sol | 2015-08-01 11:59 |
| 71 | [Ganchos do Meio (20306853052).jpg](https://commons.wikimedia.org/wiki/File:Ganchos_do_Meio_(20306853052).jpg) | Otávio Nogueira from Fortaleza, BR | CC BY 2.0 | Governador Celso Ramos | por / sol | 2015-07-30 16:50 |
| 72 | [Garopaba playa de ferrugen - panoramio.jpg](https://commons.wikimedia.org/wiki/File:Garopaba_playa_de_ferrugen_-_panoramio.jpg) | yoryet | CC BY 3.0 | Garopaba | dia / sol | Tirada em 4 de m |
| 73 | [Guarda do Embau (5326929239).jpg](https://commons.wikimedia.org/wiki/File:Guarda_do_Embau_(5326929239).jpg) | Otávio Nogueira from Fortaleza, BR | CC BY 2.0 | Palhoça | tarde / nublado | 2010-01-04 17:10 |
| 74 | [Guarda do Embaú Paisagem.JPG](https://commons.wikimedia.org/wiki/File:Guarda_do_Emba%C3%BA_Paisagem.JPG) | LíviaBuhring | CC BY-SA 3.0 | Palhoça | meio-dia / sol | 2012-02-25 13:03 |
| 75 | [Guarda do Embaú Por do Sol.JPG](https://commons.wikimedia.org/wiki/File:Guarda_do_Emba%C3%BA_Por_do_Sol.JPG) | LíviaBuhring | CC BY-SA 3.0 | Palhoça | manha / sol | 2012-02-26 07:09 |
| 76 | [Guarda do Embaú, Santa Catarina, Brasil (3590677295).jpg](https://commons.wikimedia.org/wiki/File:Guarda_do_Emba%C3%BA,_Santa_Catarina,_Brasil_(3590677295).jpg) | Rodrigo Soldon from Rio de Janeiro, Brazil | CC BY 2.0 | Palhoça | meio-dia / sol | 2009-03-24 13:29 |
| 77 | [Guarda do Embaú, Santa Catarina, Brasil (3590682851).jpg](https://commons.wikimedia.org/wiki/File:Guarda_do_Emba%C3%BA,_Santa_Catarina,_Brasil_(3590682851).jpg) | Rodrigo Soldon from Rio de Janeiro, Brazil | CC BY 2.0 | Palhoça | meio-dia / sol | 2009-03-24 13:20 |
| 78 | [Guarda do Embaú, Santa Catarina, Brasil (3590945005).jpg](https://commons.wikimedia.org/wiki/File:Guarda_do_Emba%C3%BA,_Santa_Catarina,_Brasil_(3590945005).jpg) | Rodrigo Soldon from Rio de Janeiro, Brazil | CC BY 2.0 | Palhoça | meio-dia / nublado | 2009-03-24 11:29 |
| 79 | [Guarda do Embaú, Santa Catarina, Brasil (3591534674).jpg](https://commons.wikimedia.org/wiki/File:Guarda_do_Emba%C3%BA,_Santa_Catarina,_Brasil_(3591534674).jpg) | Rodrigo Soldon from Rio de Janeiro, Brazil | CC BY 2.0 | Palhoça | meio-dia / sol | 2009-03-24 12:47 |
| 80 | [Guarda do Embaú, Santa Catarina, Brasil (3591687864).jpg](https://commons.wikimedia.org/wiki/File:Guarda_do_Emba%C3%BA,_Santa_Catarina,_Brasil_(3591687864).jpg) | Rodrigo Soldon from Rio de Janeiro, Brazil | CC BY 2.0 | Palhoça | meio-dia / nublado | 2009-03-24 11:35 |
| 81 | [Guarda do Embaú, Santa Catarina, Brasil (3592469774).jpg](https://commons.wikimedia.org/wiki/File:Guarda_do_Emba%C3%BA,_Santa_Catarina,_Brasil_(3592469774).jpg) | Rodrigo Soldon from Rio de Janeiro, Brazil | CC BY 2.0 | Palhoça | meio-dia / sol | 2009-03-24 11:21 |
| 82 | [Historia de Portugal em Florianópolis (30363677324).jpg](https://commons.wikimedia.org/wiki/File:Historia_de_Portugal_em_Florian%C3%B3polis_(30363677324).jpg) | Marinelson Almeida - Traveling through Brazil from Niteroi,  | CC BY 2.0 | Florianópolis | tarde / sol | 2016-11-20 14:25 |
| 83 | [Igreja Matriz de São José I.jpg](https://commons.wikimedia.org/wiki/File:Igreja_Matriz_de_S%C3%A3o_Jos%C3%A9_I.jpg) | Maria Lucia P. Sampaio | CC BY-SA 4.0 | São José | tarde / sol | 2014-08-02 15:03 |
| 84 | [Igreja Matriz de São José II.jpg](https://commons.wikimedia.org/wiki/File:Igreja_Matriz_de_S%C3%A3o_Jos%C3%A9_II.jpg) | Maria Lucia P. Sampaio | CC BY-SA 4.0 | São José | tarde / sol | 2014-08-02 15:04 |
| 85 | [Igreja Sto Amaro.JPG](https://commons.wikimedia.org/wiki/File:Igreja_Sto_Amaro.JPG) | Eversonrachadel | Public domain | Santo Amaro | dia / sol | 160/08/2008 |
| 86 | [Igrja Nossa Senhora Lapa.jpg](https://commons.wikimedia.org/wiki/File:Igrja_Nossa_Senhora_Lapa.jpg) | Caroline | CC BY-SA 4.0 | Florianópolis | meio-dia / sol | 2019-04-02 13:41 |
| 87 | [Ilhas Tijucas.jpg](https://commons.wikimedia.org/wiki/File:Ilhas_Tijucas.jpg) | Eduardo Dias Campos | CC BY-SA 4.0 | Tijucas | tarde / nublado | 2019-11-30 17:54 |
| 88 | [Kreuzung von Rua Biron Barcelos und Rua Joe Collaço 2 (22089973086).jp](https://commons.wikimedia.org/wiki/File:Kreuzung_von_Rua_Biron_Barcelos_und_Rua_Joe_Colla%C3%A7o_2_(22089973086).jpg) | Janko Hoener from Brühl, Germany | CC BY-SA 2.0 | Florianópolis | dia / sol | 2015-02-14 23:56 |
| 89 | [Lagoa da Tijuca.jpg](https://commons.wikimedia.org/wiki/File:Lagoa_da_Tijuca.jpg) | Eduardo P | CC BY-SA 3.0 | Tijucas | dia / sol | 2011-03-20 |
| 90 | [Lagoa de Garopaba - panoramio - Antônio João (21).jpg](https://commons.wikimedia.org/wiki/File:Lagoa_de_Garopaba_-_panoramio_-_Ant%C3%B4nio_Jo%C3%A3o_(21).jpg) | Antônio João | CC BY-SA 3.0 | Garopaba | dia / sol | Tirada em 23 de  |
| 91 | [Lagos temporários.jpg](https://commons.wikimedia.org/wiki/File:Lagos_tempor%C3%A1rios.jpg) | Adriana Cigognini | CC BY-SA 4.0 | Florianópolis | meio-dia / sol | 2012-05-01 13:13 |
| 92 | [Legenda do Monumento aos Mortos na manhã de 3 de Dezembro de 1916, cem](https://commons.wikimedia.org/wiki/File:Legenda_do_Monumento_aos_Mortos_na_manh%C3%A3_de_3_de_Dezembro_de_1916,_cemit%C3%A9rio_das_Ang%C3%BAstias,_S%C3%A3o_Martinho,_Funchal_-_2010-01-11_-_Image_67665.jpg) | Lemos Silva | CC BY-SA 4.0 | São José | dia / sol | 2010-01-11 |
| 93 | [Magestoso Por do Sol - Praia do Forte - Floripa-SC By Mauro Soares - p](https://commons.wikimedia.org/wiki/File:Magestoso_Por_do_Sol_-_Praia_do_Forte_-_Floripa-SC_By_Mauro_Soares_-_panoramio.jpg) | Mauro Soares | CC BY-SA 3.0 | Florianópolis | por / nublado | Tirada em 19 de  |
| 94 | [Mar, areia, árvore solitária,arbustos, serras, por do sol, Santa Catar](https://commons.wikimedia.org/wiki/File:Mar,_areia,_%C3%A1rvore_solit%C3%A1ria,arbustos,_serras,_por_do_sol,_Santa_Catarina,_Rio_Grande_do_Sul.....e_uma_viagem_maravilhosa,_inesquec%C3%ADvel_-_panoramio.jpg) | Sofia Prado | CC BY-SA 3.0 | Imbituba | por / nublado | Tirada em 20 de  |
| 95 | [Mirante do Morro Da Cruz-Florianópolis.JPG](https://commons.wikimedia.org/wiki/File:Mirante_do_Morro_Da_Cruz-Florian%C3%B3polis.JPG) | Aline schlichting | CC BY-SA 3.0 | Florianópolis | dia / nublado | 2015-01-30 |
| 96 | [Morro do Cambirela 07.jpg](https://commons.wikimedia.org/wiki/File:Morro_do_Cambirela_07.jpg) | SilvanaRoth | CC BY-SA 4.0 | Palhoça | manha / nublado | 2017-04-30 08:14 |
| 97 | [Morro do Tabuleiro.jpg](https://commons.wikimedia.org/wiki/File:Morro_do_Tabuleiro.jpg) | Edina.Justen | CC BY-SA 3.0 | Santo Amaro | dia / sol | 2014-05-14 23:50 |
| 98 | [NSDALAPA1.jpg](https://commons.wikimedia.org/wiki/File:NSDALAPA1.jpg) | Mariane C Galvao | CC BY-SA 4.0 | Florianópolis | dia / sol | 2020-10-31 19:44 |
| 99 | [Navegando (5886426678).jpg](https://commons.wikimedia.org/wiki/File:Navegando_(5886426678).jpg) | Rafaela Ely | CC BY 2.0 | Florianópolis | manha / sol | 2011-04-14 08:36 |
| 100 | [Noite de neblina em florianopolis.jpg](https://commons.wikimedia.org/wiki/File:Noite_de_neblina_em_florianopolis.jpg) | ULIANO EDI | CC BY-SA 4.0 | Florianópolis | por / sol | 2018-07-20 00:46 |
| 101 | [OCASO TEATRAL I.jpg](https://commons.wikimedia.org/wiki/File:OCASO_TEATRAL_I.jpg) | Eerrecejota | CC BY-SA 4.0 | Tijucas | por / sol | 2018-07-18 16:55 |
| 102 | [Parque Florestal do Rio vermelho ,Florianópolis,Brasil.jpg](https://commons.wikimedia.org/wiki/File:Parque_Florestal_do_Rio_vermelho_,Florian%C3%B3polis,Brasil.jpg) | Thales Araujo Machado | CC BY-SA 4.0 | Florianópolis | tarde / sol | 2019-03-05 17:15 |
| 103 | [Paulo Lopes (53468840407).jpg](https://commons.wikimedia.org/wiki/File:Paulo_Lopes_(53468840407).jpg) | Federação de Consórcios, Associações e Municípios de Santa C | CC BY 2.0 | Paulo Lopes | madrugada / sol | 2024-01-16 05:30 |
| 104 | [Paulo Lopes (53468840597).jpg](https://commons.wikimedia.org/wiki/File:Paulo_Lopes_(53468840597).jpg) | Federação de Consórcios, Associações e Municípios de Santa C | CC BY 2.0 | Paulo Lopes | madrugada / nublado | 2024-01-16 05:39 |
| 105 | [Paulo Lopes (53468841257).jpg](https://commons.wikimedia.org/wiki/File:Paulo_Lopes_(53468841257).jpg) | Federação de Consórcios, Associações e Municípios de Santa C | CC BY 2.0 | Paulo Lopes | madrugada / nublado | 2024-01-16 05:56 |
| 106 | [Paulo Lopes (53468841912).jpg](https://commons.wikimedia.org/wiki/File:Paulo_Lopes_(53468841912).jpg) | Federação de Consórcios, Associações e Municípios de Santa C | CC BY 2.0 | Paulo Lopes | manha / sol | 2024-01-16 08:03 |
| 107 | [Paulo Lopes (53469742146).jpg](https://commons.wikimedia.org/wiki/File:Paulo_Lopes_(53469742146).jpg) | Federação de Consórcios, Associações e Municípios de Santa C | CC BY 2.0 | Paulo Lopes | madrugada / chuva-neblina | 2024-01-16 05:43 |
| 108 | [Paulo Lopes (53469742721).jpg](https://commons.wikimedia.org/wiki/File:Paulo_Lopes_(53469742721).jpg) | Federação de Consórcios, Associações e Municípios de Santa C | CC BY 2.0 | Paulo Lopes | manha / sol | 2024-01-16 06:41 |
| 109 | [Paulo Lopes (53469885788).jpg](https://commons.wikimedia.org/wiki/File:Paulo_Lopes_(53469885788).jpg) | Federação de Consórcios, Associações e Municípios de Santa C | CC BY 2.0 | Paulo Lopes | madrugada / sol | 2024-01-16 05:41 |
| 110 | [Paulo Lopes (53469887293).jpg](https://commons.wikimedia.org/wiki/File:Paulo_Lopes_(53469887293).jpg) | Federação de Consórcios, Associações e Municípios de Santa C | CC BY 2.0 | Paulo Lopes | manha / sol | 2024-01-16 09:08 |
| 111 | [Paulo Lopes (53470062889).jpg](https://commons.wikimedia.org/wiki/File:Paulo_Lopes_(53470062889).jpg) | Federação de Consórcios, Associações e Municípios de Santa C | CC BY 2.0 | Paulo Lopes | madrugada / nublado | 2024-01-16 05:55 |
| 112 | [Paulo Lopes (53470063334).jpg](https://commons.wikimedia.org/wiki/File:Paulo_Lopes_(53470063334).jpg) | Federação de Consórcios, Associações e Municípios de Santa C | CC BY 2.0 | Paulo Lopes | manha / nublado | 2024-01-16 06:46 |
| 113 | [Paulo Lopes (53470161015).jpg](https://commons.wikimedia.org/wiki/File:Paulo_Lopes_(53470161015).jpg) | Federação de Consórcios, Associações e Municípios de Santa C | CC BY 2.0 | Paulo Lopes | madrugada / nublado | 2024-01-16 05:32 |
| 114 | [Paulo Lopes (53470161645).jpg](https://commons.wikimedia.org/wiki/File:Paulo_Lopes_(53470161645).jpg) | Federação de Consórcios, Associações e Municípios de Santa C | CC BY 2.0 | Paulo Lopes | madrugada / nublado | 2024-01-16 05:54 |
| 115 | [Paulo Lopes (53470161985).jpg](https://commons.wikimedia.org/wiki/File:Paulo_Lopes_(53470161985).jpg) | Federação de Consórcios, Associações e Municípios de Santa C | CC BY 2.0 | Paulo Lopes | madrugada / sol | 2024-01-16 05:57 |
| 116 | [Paulo Lopes (53470162230).jpg](https://commons.wikimedia.org/wiki/File:Paulo_Lopes_(53470162230).jpg) | Federação de Consórcios, Associações e Municípios de Santa C | CC BY 2.0 | Paulo Lopes | manha / nublado | 2024-01-16 06:45 |
| 117 | [Pico do CAMBIRELA (SANTO AMARO- SC) - panoramio.jpg](https://commons.wikimedia.org/wiki/File:Pico_do_CAMBIRELA_(SANTO_AMARO-_SC)_-_panoramio.jpg) | Antônio João | CC BY-SA 3.0 | Palhoça | dia / sol | Tirada em 4 de f |
| 118 | [Pico do Tabuleiro - Parque Estadual da Serra do Tabuleiro.JPG](https://commons.wikimedia.org/wiki/File:Pico_do_Tabuleiro_-_Parque_Estadual_da_Serra_do_Tabuleiro.JPG) | FFaria | CC BY-SA 3.0 | Santo Amaro | tarde / sol | 2013-11-12 17:29 |
| 119 | [Plantio de Ortaliças - panoramio.jpg](https://commons.wikimedia.org/wiki/File:Plantio_de_Ortali%C3%A7as_-_panoramio.jpg) | Lairto Mafioletti | CC BY 3.0 | Biguaçu | dia / sol | Tirada em 15 de  |
| 120 | [Playa ferrugen - panoramio.jpg](https://commons.wikimedia.org/wiki/File:Playa_ferrugen_-_panoramio.jpg) | yoryet | CC BY 3.0 | Garopaba | dia / sol | Tirada em 23 de  |
| 121 | [Ponta do Simao (20429208155).jpg](https://commons.wikimedia.org/wiki/File:Ponta_do_Simao_(20429208155).jpg) | Otávio Nogueira from Fortaleza, BR | CC BY 2.0 | Governador Celso Ramos | meio-dia / sol | 2015-07-30 13:36 |
| 122 | [Ponte Colombo Salles.jpg](https://commons.wikimedia.org/wiki/File:Ponte_Colombo_Salles.jpg) | Augusto Ferreira | CC BY-SA 2.0 | Florianópolis | por / sol | 2008-06-14 17:39 |
| 123 | [Ponte Hercilio Luz ao entardecer - Florianópolis-SC - por Carlos Alkmi](https://commons.wikimedia.org/wiki/File:Ponte_Hercilio_Luz_ao_entardecer_-_Florian%C3%B3polis-SC_-_por_Carlos_Alkmin.jpg) | Carlos Alkmin | CC BY-SA 4.0 | Florianópolis | tarde / sol | 2002-12-28 15:51 |
| 124 | [Ponte Hercílio Luz, Florianópolis SC Brasil.jpg](https://commons.wikimedia.org/wiki/File:Ponte_Herc%C3%ADlio_Luz,_Florian%C3%B3polis_SC_Brasil.jpg) | Fernanda Nucci | CC BY-SA 3.0 | Florianópolis | por / sol | 2015-04-25 17:51 |
| 125 | [Por do Sol aqui em casa - panoramio.jpg](https://commons.wikimedia.org/wiki/File:Por_do_Sol_aqui_em_casa_-_panoramio.jpg) | Antônio João | CC BY-SA 3.0 | Garopaba | por / sol | Tirada em 31 de  |
| 126 | [Por do Sol de inverno.jpg](https://commons.wikimedia.org/wiki/File:Por_do_Sol_de_inverno.jpg) | Renato Silveira | CC BY-SA 3.0 | Florianópolis | por / sol | 2013-06-19 |
| 127 | [Por do sol Morro da Cruz.jpg](https://commons.wikimedia.org/wiki/File:Por_do_sol_Morro_da_Cruz.jpg) | Gabriela Dias Lira | CC BY-SA 4.0 | Florianópolis | por / sol | 2019-06-08 16:56 |
| 128 | [Por do sol em Floripa.jpg](https://commons.wikimedia.org/wiki/File:Por_do_sol_em_Floripa.jpg) | Alex Fabiano João | CC BY-SA 4.0 | Florianópolis | por / nublado | 2019-05-10 |
| 129 | [Por do sol enlatado.jpg](https://commons.wikimedia.org/wiki/File:Por_do_sol_enlatado.jpg) | Fotografo terapeuta | CC BY-SA 4.0 | Florianópolis | por / sol | 2018-04-12 17:53 |
| 130 | [Por do sol-Cacupé Florianópolis SC.jpg](https://commons.wikimedia.org/wiki/File:Por_do_sol-Cacup%C3%A9_Florian%C3%B3polis_SC.jpg) | Adtormena | CC BY-SA 4.0 | Florianópolis | por / sol | 2015-09-12 19:05 |
| 131 | [Por do sol-Sambaqui Florianópolis SC.jpg](https://commons.wikimedia.org/wiki/File:Por_do_sol-Sambaqui_Florian%C3%B3polis_SC.jpg) | Adtormena | CC BY-SA 4.0 | Florianópolis | por / sol | 2015-09-12 19:13 |
| 132 | [Porto de imbituba.jpg](https://commons.wikimedia.org/wiki/File:Porto_de_imbituba.jpg) | canoafurada | CC BY 2.0 | Imbituba | dia / sol | 1 de setembro de |
| 133 | [Praia da Daniela Florianópolois - Ana Paula (03).jpg](https://commons.wikimedia.org/wiki/File:Praia_da_Daniela_Florian%C3%B3polois_-_Ana_Paula_(03).jpg) | Paulesca | CC0 | Florianópolis | por / sol | 2018-12-21 20:16 |
| 134 | [Praia de Cima - Pinheira - panoramio (2).jpg](https://commons.wikimedia.org/wiki/File:Praia_de_Cima_-_Pinheira_-_panoramio_(2).jpg) | Larissa Fraga | CC BY 3.0 | Palhoça | dia / sol | Tirada em 24 de  |
| 135 | [Praia de Itaguacu.jpg](https://commons.wikimedia.org/wiki/File:Praia_de_Itaguacu.jpg) | Cilmarmr | CC BY-SA 3.0 | Florianópolis | por / sol | 2014-11-07 19:38 |
| 136 | [Praia do Antenor (20040588134).jpg](https://commons.wikimedia.org/wiki/File:Praia_do_Antenor_(20040588134).jpg) | Otávio Nogueira from Fortaleza, BR | CC BY 2.0 | Governador Celso Ramos | tarde / sol | 2015-08-03 15:43 |
| 137 | [Praia do Meio, Coqueiros, Florianópolis.jpg](https://commons.wikimedia.org/wiki/File:Praia_do_Meio,_Coqueiros,_Florian%C3%B3polis.jpg) | Fernando Gonzaga2 | CC BY-SA 3.0 | Florianópolis | madrugada / nublado | 2015-04-26 06:35 |
| 138 | [Praia do Rosa (5413949537).jpg](https://commons.wikimedia.org/wiki/File:Praia_do_Rosa_(5413949537).jpg) | Andreia Reis from São Paulo, Brasil | CC BY 2.0 | Palhoça | meio-dia / sol | 2011-01-10 12:02 |
| 139 | [Praça Governador Ivo Silveira, Santo Amaro da Imperatriz, Santa Catari](https://commons.wikimedia.org/wiki/File:Pra%C3%A7a_Governador_Ivo_Silveira,_Santo_Amaro_da_Imperatriz,_Santa_Catarina,_Brasil_04_Centro_Administrativo_Municipal.JPG) | Eugenio Hansen, OFS | CC BY-SA 3.0 | Palhoça | tarde / nublado | 2012-11-16 15:25 |
| 140 | [Praça XV 1.jpg](https://commons.wikimedia.org/wiki/File:Pra%C3%A7a_XV_1.jpg) | JúliaRRO | CC BY-SA 4.0 | Florianópolis | dia / sol | 20 de junho de 2 |
| 141 | [Prontas By Mauro Soares - panoramio.jpg](https://commons.wikimedia.org/wiki/File:Prontas_By_Mauro_Soares_-_panoramio.jpg) | Mauro Soares | CC BY-SA 3.0 | São José | dia / sol | Tirada em 5 de m |
| 142 | [Punta de la playa de ferrujen - panoramio.jpg](https://commons.wikimedia.org/wiki/File:Punta_de_la_playa_de_ferrujen_-_panoramio.jpg) | yoryet | CC BY 3.0 | Garopaba | dia / nublado | Tirada em 26 de  |
| 143 | [Pôr do Sol em Balneário Arroio do Silva.jpg](https://commons.wikimedia.org/wiki/File:P%C3%B4r_do_Sol_em_Balne%C3%A1rio_Arroio_do_Silva.jpg) | Leandro Neckel from Florianópolis, Brasil | CC BY 2.0 | Florianópolis | madrugada / nublado | 2010-02-07 05:23 |
| 144 | [Pôr do Sol no Forte Santana - panoramio.jpg](https://commons.wikimedia.org/wiki/File:P%C3%B4r_do_Sol_no_Forte_Santana_-_panoramio.jpg) | Ricardo Gomes Faraco | CC BY 3.0 | Florianópolis | por / nublado | Tirada em 27 de  |
| 145 | [Pôr do sol Santo Antônio de Lisboa-SC.JPG](https://commons.wikimedia.org/wiki/File:P%C3%B4r_do_sol_Santo_Ant%C3%B4nio_de_Lisboa-SC.JPG) | Marinna Mendonca | CC BY-SA 3.0 | Florianópolis | por / sol | 2014-05-27 19:37 |
| 146 | [Rafting Class-V.jpg](https://commons.wikimedia.org/wiki/File:Rafting_Class-V.jpg) | Jean Lagartixa | CC BY-SA 4.0 | Palhoça | dia / sol | Data desconhecid |
| 147 | [Raios do sol na beira mar norte em Florianópolis.jpg](https://commons.wikimedia.org/wiki/File:Raios_do_sol_na_beira_mar_norte_em_Florian%C3%B3polis.jpg) | Joao Paulo Cavalcanti Rolim | CC BY-SA 4.0 | Florianópolis | dia / nublado | 2016-03-05 |
| 148 | [Restaurante BR 101 SC, Guanaco - panoramio.jpg](https://commons.wikimedia.org/wiki/File:Restaurante_BR_101_SC,_Guanaco_-_panoramio.jpg) | caetano051068 | CC BY-SA 3.0 | Imbituba | dia / nublado | Tirada em 18 de  |
| 149 | [Ribeirao da Ilha (5316435807).jpg](https://commons.wikimedia.org/wiki/File:Ribeirao_da_Ilha_(5316435807).jpg) | Otávio Nogueira from Fortaleza, BR | CC BY 2.0 | Ribeirão da Ilha | tarde / nublado | 2010-01-01 15:32 |
| 150 | [Ribeirao da Ilha (5316998196).jpg](https://commons.wikimedia.org/wiki/File:Ribeirao_da_Ilha_(5316998196).jpg) | Otávio Nogueira from Fortaleza, BR | CC BY 2.0 | Ribeirão da Ilha | tarde / sol | 2010-01-01 16:15 |
| 151 | [Ribeirao da Ilha (5317025328).jpg](https://commons.wikimedia.org/wiki/File:Ribeirao_da_Ilha_(5317025328).jpg) | Otávio Nogueira from Fortaleza, BR | CC BY 2.0 | Ribeirão da Ilha | tarde / chuva-neblina | 2010-01-01 16:39 |
| 152 | [Ribeirao da Ilha (5320204441).jpg](https://commons.wikimedia.org/wiki/File:Ribeirao_da_Ilha_(5320204441).jpg) | Otávio Nogueira from Fortaleza, BR | CC BY 2.0 | Ribeirão da Ilha | tarde / nublado | 2010-01-01 14:50 |
| 153 | [Ribeirao da Ilha (5320269151).jpg](https://commons.wikimedia.org/wiki/File:Ribeirao_da_Ilha_(5320269151).jpg) | Otávio Nogueira from Fortaleza, BR | CC BY 2.0 | Ribeirão da Ilha | tarde / sol | 2010-01-01 16:02 |
| 154 | [Ribeirao da Ilha (5320821730).jpg](https://commons.wikimedia.org/wiki/File:Ribeirao_da_Ilha_(5320821730).jpg) | Otávio Nogueira from Fortaleza, BR | CC BY 2.0 | Ribeirão da Ilha | tarde / nublado | 2010-01-01 15:27 |
| 155 | [Ribeirao da ilha 02.jpg](https://commons.wikimedia.org/wiki/File:Ribeirao_da_ilha_02.jpg) | SergioRDG | CC BY-SA 4.0 | Ribeirão da Ilha | tarde / nublado | 2011-01-02 17:42 |
| 156 | [Ribeirão da Ilha (5418348591).jpg](https://commons.wikimedia.org/wiki/File:Ribeir%C3%A3o_da_Ilha_(5418348591).jpg) | Andreia Reis from São Paulo, Brasil | CC BY 2.0 | Ribeirão da Ilha | meio-dia / sol | 2011-01-13 13:52 |
| 157 | [Ribeirão da Ilha (5418939114).jpg](https://commons.wikimedia.org/wiki/File:Ribeir%C3%A3o_da_Ilha_(5418939114).jpg) | Andreia Reis from São Paulo, Brasil | CC BY 2.0 | Ribeirão da Ilha | meio-dia / sol | 2011-01-13 13:51 |
| 158 | [Ribeirão da Ilha (5418955274).jpg](https://commons.wikimedia.org/wiki/File:Ribeir%C3%A3o_da_Ilha_(5418955274).jpg) | Andreia Reis from São Paulo, Brasil | CC BY 2.0 | Ribeirão da Ilha | meio-dia / nublado | 2011-01-13 13:44 |
| 159 | [Rio Palha em Florianópolis em set2018- ao lado SC401 2.jpg](https://commons.wikimedia.org/wiki/File:Rio_Palha_em_Florian%C3%B3polis_em_set2018-_ao_lado_SC401_2.jpg) | André Ganzarolli Martins | CC0 | Florianópolis | tarde / sol | 2018-09-21 15:31 |
| 160 | [Rio Palha em Florianópolis em set2018- ao lado SC401.jpg](https://commons.wikimedia.org/wiki/File:Rio_Palha_em_Florian%C3%B3polis_em_set2018-_ao_lado_SC401.jpg) | André Ganzarolli Martins | CC0 | Florianópolis | tarde / sol | 2018-09-21 15:31 |
| 161 | [Rua Esaú Pereira da Silva in Santa Mônica (21927940678).jpg](https://commons.wikimedia.org/wiki/File:Rua_Esa%C3%BA_Pereira_da_Silva_in_Santa_M%C3%B4nica_(21927940678).jpg) | Janko Hoener from Brühl, Germany | CC BY-SA 2.0 | Florianópolis | dia / nublado | 2015-02-14 22:09 |
| 162 | [Rua Lauro Linhares.jpg](https://commons.wikimedia.org/wiki/File:Rua_Lauro_Linhares.jpg) | Boaventuravinicius | CC BY-SA 3.0 | Florianópolis | dia / sol | 2019-07-17 |
| 163 | [Rua Professora Enoé Schutel und Blick auf Morro da Cruz (22103281022).](https://commons.wikimedia.org/wiki/File:Rua_Professora_Eno%C3%A9_Schutel_und_Blick_auf_Morro_da_Cruz_(22103281022).jpg) | Janko Hoener from Brühl, Germany | CC BY-SA 2.0 | Florianópolis | dia / nublado | 2015-02-15 20:39 |
| 164 | [Rua Tenente Jerônimo Borges (21927934968).jpg](https://commons.wikimedia.org/wiki/File:Rua_Tenente_Jer%C3%B4nimo_Borges_(21927934968).jpg) | Janko Hoener from Brühl, Germany | CC BY-SA 2.0 | Florianópolis | dia / nublado | 2015-02-14 22:11 |
| 165 | [Rua do Morro das Pedras - panoramio.jpg](https://commons.wikimedia.org/wiki/File:Rua_do_Morro_das_Pedras_-_panoramio.jpg) | Erico Rechenmacher | CC BY-SA 3.0 | Florianópolis | dia / sol | Tirada em 4 de a |
| 166 | [SANTOS RIBEIRÃO DA ILHA FLORIANÓPOLIS SANTA CATARINA8.JPG](https://commons.wikimedia.org/wiki/File:SANTOS_RIBEIR%C3%83O_DA_ILHA_FLORIAN%C3%93POLIS_SANTA_CATARINA8.JPG) | Ademir Santos | CC BY-SA 3.0 | Florianópolis | tarde / nublado | 2013-10-13 16:02 |
| 167 | [Saint Maurus Church, Santo Amaro da Imperatriz, Santa Catarina State, ](https://commons.wikimedia.org/wiki/File:Saint_Maurus_Church,_Santo_Amaro_da_Imperatriz,_Santa_Catarina_State,_Brazil_04.JPG) | Eugenio Hansen, OFS | CC BY-SA 3.0 | Santo Amaro | tarde / nublado | 2012-11-16 14:51 |
| 168 | [Saint Maurus Church, Santo Amaro da Imperatriz, Santa Catarina State, ](https://commons.wikimedia.org/wiki/File:Saint_Maurus_Church,_Santo_Amaro_da_Imperatriz,_Santa_Catarina_State,_Brazil_30.JPG) | Eugenio Hansen, OFS | CC BY-SA 3.0 | Santo Amaro | tarde / nublado | 2012-11-16 15:16 |
| 169 | [Saint Maurus Church, Santo Amaro da Imperatriz, Santa Catarina State, ](https://commons.wikimedia.org/wiki/File:Saint_Maurus_Church,_Santo_Amaro_da_Imperatriz,_Santa_Catarina_State,_Brazil_32.JPG) | Eugenio Hansen, OFS | CC BY-SA 3.0 | Santo Amaro | tarde / nublado | 2012-11-16 15:16 |
| 170 | [Saint Maurus Church, Santo Amaro da Imperatriz, Santa Catarina State, ](https://commons.wikimedia.org/wiki/File:Saint_Maurus_Church,_Santo_Amaro_da_Imperatriz,_Santa_Catarina_State,_Brazil_34.JPG) | Eugenio Hansen, OFS | CC BY-SA 3.0 | Santo Amaro | tarde / nublado | 2012-11-16 15:21 |
| 171 | [Santo Amaro da Imperatriz.Igreja Matriz.2.jpg](https://commons.wikimedia.org/wiki/File:Santo_Amaro_da_Imperatriz.Igreja_Matriz.2.jpg) | Adailton | CC BY 3.0 | Santo Amaro | dia / sol | 2008-04-07 |
| 172 | [Santo Amaro da Imperatriz.Igreja Matriz.3.jpg](https://commons.wikimedia.org/wiki/File:Santo_Amaro_da_Imperatriz.Igreja_Matriz.3.jpg) | Adailton | CC BY 3.0 | Santo Amaro | dia / sol | 2008-04-07 |
| 173 | [Sede da fábrica em Palhoça, Santa Catarina.jpg](https://commons.wikimedia.org/wiki/File:Sede_da_f%C3%A1brica_em_Palho%C3%A7a,_Santa_Catarina.jpg) | Audaces Brasil | CC BY-SA 4.0 | Palhoça | dia / sol | 2025-03-26 |
| 174 | [Servidão Sol e Mar - panoramio.jpg](https://commons.wikimedia.org/wiki/File:Servid%C3%A3o_Sol_e_Mar_-_panoramio.jpg) | Erico Rechenmacher | CC BY-SA 3.0 | Florianópolis | dia / sol | Tirada em 5 de d |
| 175 | [Shopping Tijuca.jpg](https://commons.wikimedia.org/wiki/File:Shopping_Tijuca.jpg) | Junius | Public domain | Tijucas | dia / sol | 2010-06-04 |
| 176 | [Sicht von UFSC während Vorbereitung (22089343386).jpg](https://commons.wikimedia.org/wiki/File:Sicht_von_UFSC_w%C3%A4hrend_Vorbereitung_(22089343386).jpg) | Janko Hoener from Brühl, Germany | CC BY-SA 2.0 | Florianópolis | dia / nublado | 2015-02-19 22:45 |
| 177 | [Sicht von UFSC während Vorbereitung 2 (21494610183).jpg](https://commons.wikimedia.org/wiki/File:Sicht_von_UFSC_w%C3%A4hrend_Vorbereitung_2_(21494610183).jpg) | Janko Hoener from Brühl, Germany | CC BY-SA 2.0 | Florianópolis | dia / nublado | 2015-02-19 22:45 |
| 178 | [Sid Signs Suprimentos Especiais "Comunicação Visual" By Mauro Soares -](https://commons.wikimedia.org/wiki/File:Sid_Signs_Suprimentos_Especiais_%22Comunica%C3%A7%C3%A3o_Visual%22_By_Mauro_Soares_-_panoramio.jpg) | Mauro Soares | CC BY-SA 3.0 | São José | dia / nublado | Tirada em 11 de  |
| 179 | [Sobre o Homem, o céu. - panoramio.jpg](https://commons.wikimedia.org/wiki/File:Sobre_o_Homem,_o_c%C3%A9u._-_panoramio.jpg) | Ricardo Gomes Faraco | CC BY 3.0 | Florianópolis | dia / sol | Tirada em 17 de  |
| 180 | [Sobre-Voo Policia Militar ao fundo Pedra Branca By Mauro Soares - pano](https://commons.wikimedia.org/wiki/File:Sobre-Voo_Policia_Militar_ao_fundo_Pedra_Branca_By_Mauro_Soares_-_panoramio.jpg) | Mauro Soares | CC BY-SA 3.0 | São José | dia / sol | Tirada em 7 de m |
| 181 | [Solar de Santa Catarina.jpg](https://commons.wikimedia.org/wiki/File:Solar_de_Santa_Catarina.jpg) | NunoSalgueiro96 | CC BY-SA 4.0 | São José | tarde / sol | 2020-09-05 16:38 |
| 182 | [Straße in Santa Mônica (22103154192).jpg](https://commons.wikimedia.org/wiki/File:Stra%C3%9Fe_in_Santa_M%C3%B4nica_(22103154192).jpg) | Janko Hoener from Brühl, Germany | CC BY-SA 2.0 | Florianópolis | dia / nublado | 2015-02-14 22:10 |
| 183 | [Sunset Florianópolis.jpg](https://commons.wikimedia.org/wiki/File:Sunset_Florian%C3%B3polis.jpg) | Edina.Justen | CC BY-SA 3.0 | Florianópolis | por / sol | 2014-05-14 23:40 |
| 184 | [Sunset driving 2016.jpg](https://commons.wikimedia.org/wiki/File:Sunset_driving_2016.jpg) | Rachmaninoff | CC BY-SA 4.0 | Florianópolis | por / sol | 2016-11-29 19:42 |
| 185 | [Tchê Barbaridade no CTG Os Praianos 2012 By Mauro Soares - panoramio.j](https://commons.wikimedia.org/wiki/File:Tch%C3%AA_Barbaridade_no_CTG_Os_Praianos_2012_By_Mauro_Soares_-_panoramio.jpg) | Mauro Soares | CC BY-SA 3.0 | São José | noite / sol | Tirada em 4 de m |
| 186 | [Tijucas do Sul Serra do mar.jpg](https://commons.wikimedia.org/wiki/File:Tijucas_do_Sul_Serra_do_mar.jpg) | Nilson Cunha | CC BY-SA 4.0 | Tijucas | manha / sol | 2018-11-11 08:56 |
| 187 | [Trilha Pinheira - Guarda - panoramio.jpg](https://commons.wikimedia.org/wiki/File:Trilha_Pinheira_-_Guarda_-_panoramio.jpg) | Larissa Fraga | CC BY 3.0 | Palhoça | dia / sol | Tirada em 2 de j |
| 188 | [Vila de São Miguel - conjunto arquitetônico e paisagístico - Igreja, A](https://commons.wikimedia.org/wiki/File:Vila_de_S%C3%A3o_Miguel_-_conjunto_arquitet%C3%B4nico_e_paisag%C3%ADstico_-_Igreja,_Aqueduto,_Carioca_1.jpg) | Isabel Rodrigues Pereira | CC BY-SA 4.0 | Biguaçu | tarde / nublado | 2016-09-30 17:11 |
| 189 | [Vila de São Miguel - conjunto arquitetônico e paisagístico - Igreja, A](https://commons.wikimedia.org/wiki/File:Vila_de_S%C3%A3o_Miguel_-_conjunto_arquitet%C3%B4nico_e_paisag%C3%ADstico_-_Igreja,_Aqueduto,_Carioca_12.jpg) | Isabel Rodrigues Pereira | CC BY-SA 4.0 | Biguaçu | por / nublado | 2016-09-30 17:51 |
| 190 | [Vila de São Miguel - conjunto arquitetônico e paisagístico - Igreja, A](https://commons.wikimedia.org/wiki/File:Vila_de_S%C3%A3o_Miguel_-_conjunto_arquitet%C3%B4nico_e_paisag%C3%ADstico_-_Igreja,_Aqueduto,_Carioca_13.jpg) | Isabel Rodrigues Pereira | CC BY-SA 4.0 | Biguaçu | por / nublado | 2016-09-30 17:51 |
| 191 | [Vila de São Miguel - conjunto arquitetônico e paisagístico - Igreja, A](https://commons.wikimedia.org/wiki/File:Vila_de_S%C3%A3o_Miguel_-_conjunto_arquitet%C3%B4nico_e_paisag%C3%ADstico_-_Igreja,_Aqueduto,_Carioca_2.jpg) | Isabel Rodrigues Pereira | CC BY-SA 4.0 | Biguaçu | tarde / nublado | 2016-09-30 17:11 |
| 192 | [Vila de São Miguel - conjunto arquitetônico e paisagístico - Igreja, A](https://commons.wikimedia.org/wiki/File:Vila_de_S%C3%A3o_Miguel_-_conjunto_arquitet%C3%B4nico_e_paisag%C3%ADstico_-_Igreja,_Aqueduto,_Carioca_3.jpg) | Isabel Rodrigues Pereira | CC BY-SA 4.0 | Biguaçu | por / nublado | 2016-09-30 17:20 |
| 193 | [Vila de São Miguel - conjunto arquitetônico e paisagístico - Igreja, A](https://commons.wikimedia.org/wiki/File:Vila_de_S%C3%A3o_Miguel_-_conjunto_arquitet%C3%B4nico_e_paisag%C3%ADstico_-_Igreja,_Aqueduto,_Carioca_4.jpg) | Isabel Rodrigues Pereira | CC BY-SA 4.0 | Biguaçu | por / nublado | 2016-09-30 17:24 |
| 194 | [Vila de São Miguel - conjunto arquitetônico e paisagístico - Igreja, A](https://commons.wikimedia.org/wiki/File:Vila_de_S%C3%A3o_Miguel_-_conjunto_arquitet%C3%B4nico_e_paisag%C3%ADstico_-_Igreja,_Aqueduto,_Carioca_5.jpg) | Isabel Rodrigues Pereira | CC BY-SA 4.0 | Biguaçu | por / nublado | 2016-09-30 17:48 |
| 195 | [Vila de São Miguel - conjunto arquitetônico e paisagístico - Igreja, A](https://commons.wikimedia.org/wiki/File:Vila_de_S%C3%A3o_Miguel_-_conjunto_arquitet%C3%B4nico_e_paisag%C3%ADstico_-_Igreja,_Aqueduto,_Carioca_7.jpg) | Isabel Rodrigues Pereira | CC BY-SA 4.0 | Biguaçu | por / nublado | 2016-09-30 17:49 |
| 196 | [Vila de São Miguel - conjunto arquitetônico e paisagístico - Igreja, A](https://commons.wikimedia.org/wiki/File:Vila_de_S%C3%A3o_Miguel_-_conjunto_arquitet%C3%B4nico_e_paisag%C3%ADstico_-_Igreja,_Aqueduto,_Carioca_9.jpg) | Isabel Rodrigues Pereira | CC BY-SA 4.0 | Biguaçu | por / nublado | 2016-09-30 17:50 |
| 197 | [Vista Por do sol, Palhoça SC Brasil.jpg](https://commons.wikimedia.org/wiki/File:Vista_Por_do_sol,_Palho%C3%A7a_SC_Brasil.jpg) | Fernanda Nucci | CC BY-SA 3.0 | Palhoça | por / sol | 2015-04-25 18:06 |
| 198 | [Vista da Lagoa de Ibiraquera - panoramio.jpg](https://commons.wikimedia.org/wiki/File:Vista_da_Lagoa_de_Ibiraquera_-_panoramio.jpg) | Antônio João | CC BY-SA 3.0 | Imbituba | dia / sol | Tirada em 29 de  |
| 199 | [Vista da cidade brasileira de Florianópolis, em Santa Catarina (2004).](https://commons.wikimedia.org/wiki/File:Vista_da_cidade_brasileira_de_Florian%C3%B3polis,_em_Santa_Catarina_(2004).jpg) | ver página da fonte | CC BY-SA 2.5 | São José | dia / sol | — |
| 200 | [Vista do alto da pedra branca - Garopaba - panoramio.jpg](https://commons.wikimedia.org/wiki/File:Vista_do_alto_da_pedra_branca_-_Garopaba_-_panoramio.jpg) | Antônio João | CC BY-SA 3.0 | Garopaba | dia / nublado | Tirada em 29 de  |
| 201 | [Ônibus florianópolis.jpg](https://commons.wikimedia.org/wiki/File:%C3%94nibus_florian%C3%B3polis.jpg) | Boaventuravinicius | CC BY-SA 3.0 | Florianópolis | dia / sol | 2019-07-17 |
| 202 | [2013 Hora do Planeta em Brasília (1).jpg](https://commons.wikimedia.org/wiki/File:2013_Hora_do_Planeta_em_Bras%C3%ADlia_(1).jpg) | Marcello Casal Jr/Agência Brasil | CC BY 3.0 br | Florianópolis | noite / sol | 2013-03-23 21:58 |
| 203 | [2013 Hora do Planeta em Brasília (2).jpg](https://commons.wikimedia.org/wiki/File:2013_Hora_do_Planeta_em_Bras%C3%ADlia_(2).jpg) | Marcello Casal Jr/Agência Brasil | CC BY 3.0 br | Florianópolis | noite / sol | 2013-03-23 |
| 204 | [2013-01-20 19.36.00 Florianópolis 247 (8595416110).jpg](https://commons.wikimedia.org/wiki/File:2013-01-20_19.36.00_Florian%C3%B3polis_247_(8595416110).jpg) | atramos | CC BY 2.0 | Florianópolis | por / chuva-neblina | 2013-01-20 19:36 |
| 205 | [Amanhecer em Florianopolis - Morro da Cruz.jpg](https://commons.wikimedia.org/wiki/File:Amanhecer_em_Florianopolis_-_Morro_da_Cruz.jpg) | Cilmarmr | CC BY-SA 3.0 | Florianópolis | por / sol | 2006-01-15 19:34 |
| 206 | [Amanhecer em Florianópolis.jpg](https://commons.wikimedia.org/wiki/File:Amanhecer_em_Florian%C3%B3polis.jpg) | Cilmarmr | CC BY-SA 3.0 | Florianópolis | por / sol | 2010-01-07 20:57 |
| 207 | [Antiga ponte férrea - canal das Laranjeiras - panoramio.jpg](https://commons.wikimedia.org/wiki/File:Antiga_ponte_f%C3%A9rrea_-_canal_das_Laranjeiras_-_panoramio.jpg) | Alessandrocbs | CC BY-SA 3.0 | Laguna | dia / nublado | Tirada em 29 de  |
| 208 | [Avenida Beira Mar em Florianópolis a noite .jpg](https://commons.wikimedia.org/wiki/File:Avenida_Beira_Mar_em_Florian%C3%B3polis_a_noite_.jpg) | Boaventuravinicius | CC BY-SA 3.0 | Florianópolis | dia / sol | 19 de outubro de |
| 209 | [Biblioteca Pública Municipal Professor Romeu Ulysséa.jpg](https://commons.wikimedia.org/wiki/File:Biblioteca_P%C3%BAblica_Municipal_Professor_Romeu_Ulyss%C3%A9a.jpg) | Wilson Schuelter | CC BY-SA 4.0 | Laguna | dia / sol | 2020-10-19 |
| 210 | [CAIR DA NOITE EM BALNEÁRIO CAMBORIÚ, Santa Catarina, Brasil by Maria d](https://commons.wikimedia.org/wiki/File:CAIR_DA_NOITE_EM_BALNE%C3%81RIO_CAMBORI%C3%9A,_Santa_Catarina,_Brasil_by_Maria_de_Lourdes_Dalcomuni_(Ude)_-_panoramio.jpg) | Nivaldo Cit filho | CC BY-SA 3.0 | Balneário Camboriú | por / sol | 28 de outubro de |
| 211 | [CIDADE DE FLORIANOPOLIS, BRAZIL.JPG](https://commons.wikimedia.org/wiki/File:CIDADE_DE_FLORIANOPOLIS,_BRAZIL.JPG) | EDI GALVANI ULIANO | CC BY-SA 4.0 | Florianópolis | madrugada / sol | 2014-11-28 05:07 |
| 212 | [Cabo de Santa Marta - Laguna - SC 01.jpg](https://commons.wikimedia.org/wiki/File:Cabo_de_Santa_Marta_-_Laguna_-_SC_01.jpg) | Valter Castanho | CC BY-SA 4.0 | Laguna | por / sol | 2009-08-15 17:25 |
| 213 | [Cabo de Santa Marta - Laguna - SC 02.jpg](https://commons.wikimedia.org/wiki/File:Cabo_de_Santa_Marta_-_Laguna_-_SC_02.jpg) | Valter Castanho | CC BY-SA 4.0 | Laguna | por / nublado | 2009-08-15 17:42 |
| 214 | [Caiqueiros contornam faral de Santa Marta - panoramio.jpg](https://commons.wikimedia.org/wiki/File:Caiqueiros_contornam_faral_de_Santa_Marta_-_panoramio.jpg) | Lairto Mafioletti | CC BY 3.0 | Laguna | dia / nublado | Tirada em 2 de j |
| 215 | [Campeche-Floripa.jpg](https://commons.wikimedia.org/wiki/File:Campeche-Floripa.jpg) | SolangeZ | CC BY-SA 4.0 | Florianópolis | dia / nublado | 11/01/2019 |
| 216 | [Casario do Centro Histórico de Laguna.jpg](https://commons.wikimedia.org/wiki/File:Casario_do_Centro_Hist%C3%B3rico_de_Laguna.jpg) | Wilson Schuelter | CC BY-SA 4.0 | Laguna | dia / sol | 2020-10-19 |
| 217 | [Catedral iluminada à noite.jpg](https://commons.wikimedia.org/wiki/File:Catedral_iluminada_%C3%A0_noite.jpg) | Maria Lucia P. Sampaio | CC BY-SA 4.0 | Florianópolis | noite / sol | 2013-12-28 21:00 |
| 218 | [Centro Histórico Laguna - Fonte da Carioca.jpg](https://commons.wikimedia.org/wiki/File:Centro_Hist%C3%B3rico_Laguna_-_Fonte_da_Carioca.jpg) | Tuami Pricila Matielo | CC BY-SA 4.0 | Laguna | madrugada / sol | 2011-03-22 03:19 |
| 219 | [Centro histórico Casa Pinto D'Ulisséa.jpg](https://commons.wikimedia.org/wiki/File:Centro_hist%C3%B3rico_Casa_Pinto_D%27Uliss%C3%A9a.jpg) | Wilson Schuelter | CC BY-SA 4.0 | Laguna | dia / sol | 2020-10-19 |
| 220 | [Church at Night - Florianopolis - Brazil.jpg](https://commons.wikimedia.org/wiki/File:Church_at_Night_-_Florianopolis_-_Brazil.jpg) | Adam Jones Adam63 | CC BY-SA 3.0 | Florianópolis | por / sol | 2009-07-26 |
| 221 | [Chuva - panoramio.jpg](https://commons.wikimedia.org/wiki/File:Chuva_-_panoramio.jpg) | Denise Vendrami | CC BY-SA 3.0 | ? | dia / chuva-neblina | 15 de dezembro d |
| 222 | [Chuva Santa Catarina2.jpg](https://commons.wikimedia.org/wiki/File:Chuva_Santa_Catarina2.jpg) | enviada por moradores à página da Agência Brasil | CC BY 3.0 br | ? | dia / chuva-neblina | 2008-11-26 |
| 223 | [Chuva de verão - panoramio.jpg](https://commons.wikimedia.org/wiki/File:Chuva_de_ver%C3%A3o_-_panoramio.jpg) | Denise Vendrami | CC BY-SA 3.0 | ? | dia / chuva-neblina | 15 de dezembro d |
| 224 | [Cloudy Sky (242532653).jpeg](https://commons.wikimedia.org/wiki/File:Cloudy_Sky_(242532653).jpeg) | Marcos Pereira Júnior | CC0 | Florianópolis | dia / chuva-neblina | 14 de janeiro de |
| 225 | [Cores após o pôr-do-sol.JPG](https://commons.wikimedia.org/wiki/File:Cores_ap%C3%B3s_o_p%C3%B4r-do-sol.JPG) | Rodneycruz | CC BY-SA 4.0 | ? | por / sol | 2014-12-27 20:17 |
| 226 | [Creek discharges into the ocean in Cardoso beach at Laguna.jpg](https://commons.wikimedia.org/wiki/File:Creek_discharges_into_the_ocean_in_Cardoso_beach_at_Laguna.jpg) | Possantti | CC BY 4.0 | Laguna | tarde / sol | 2024-07-16 15:52 |
| 227 | [Curiosidades locais. Florianópolis-SC, Brasil..jpg](https://commons.wikimedia.org/wiki/File:Curiosidades_locais._Florian%C3%B3polis-SC,_Brasil..jpg) | Porraloca | CC BY-SA 3.0 | Florianópolis | madrugada / sol | 2013-07-21 05:41 |
| 228 | [Curtindo a noite (10199481815).jpg](https://commons.wikimedia.org/wiki/File:Curtindo_a_noite_(10199481815).jpg) | Igor Menezes Fotógrafo from Florianópolis, Brasil | CC BY 2.0 | Florianópolis | noite / sol | 2013-10-09 20:46 |
| 229 | [Farol de Santa Marta, Laguna, SC (52114718918).jpg](https://commons.wikimedia.org/wiki/File:Farol_de_Santa_Marta,_Laguna,_SC_(52114718918).jpg) | Marinha do Brasil | CC BY-SA 2.0 | Laguna | manha / sol | 2021-06-16 09:19 |
| 230 | [Farol do Cabo de Santa Marta - Laguna - SC.jpg](https://commons.wikimedia.org/wiki/File:Farol_do_Cabo_de_Santa_Marta_-_Laguna_-_SC.jpg) | Valter Castanho | CC BY-SA 4.0 | Laguna | por / chuva-neblina | 2009-08-15 17:52 |
| 231 | [Florianopolis HLuz bridge night.jpg](https://commons.wikimedia.org/wiki/File:Florianopolis_HLuz_bridge_night.jpg) | Amnemona | CC BY 2.0 | Florianópolis | noite / sol | 2006-09-11 |
| 232 | [Florianopolis downtown night2.jpg](https://commons.wikimedia.org/wiki/File:Florianopolis_downtown_night2.jpg) | Amnemona | CC BY 2.0 | Florianópolis | noite / sol | 2006-12-20 |
| 233 | [Florianópolis (4616371762).jpg](https://commons.wikimedia.org/wiki/File:Florian%C3%B3polis_(4616371762).jpg) | Otávio Nogueira from Fortaleza, BR | CC BY 2.0 | Florianópolis | por / sol | 2009-05-15 17:52 |
| 234 | [Florianópolis (4616372196).jpg](https://commons.wikimedia.org/wiki/File:Florian%C3%B3polis_(4616372196).jpg) | Otávio Nogueira from Fortaleza, BR | CC BY 2.0 | Florianópolis | por / sol | 2009-05-15 17:54 |
| 235 | [Florianópolis (4645379365).jpg](https://commons.wikimedia.org/wiki/File:Florian%C3%B3polis_(4645379365).jpg) | Otávio Nogueira from Fortaleza, BR | CC BY 2.0 | Florianópolis | noite / sol | 2009-05-17 18:17 |
| 236 | [Florianópolis (4645992818).jpg](https://commons.wikimedia.org/wiki/File:Florian%C3%B3polis_(4645992818).jpg) | Otávio Nogueira from Fortaleza, BR | CC BY 2.0 | Florianópolis | noite / sol | 2009-05-17 18:15 |
| 237 | [Florianópolis - panoramio (3).jpg](https://commons.wikimedia.org/wiki/File:Florian%C3%B3polis_-_panoramio_(3).jpg) | FernandoSantos | CC BY-SA 3.0 | Florianópolis | dia / chuva-neblina | Tirada em 21 de  |
| 238 | [Florianópolis.jpg](https://commons.wikimedia.org/wiki/File:Florian%C3%B3polis.jpg) | Felipe cancian | CC BY-SA 3.0 | Florianópolis | por / sol | 2014-05-28 |
| 239 | [Fonte da Carioca.jpg](https://commons.wikimedia.org/wiki/File:Fonte_da_Carioca.jpg) | Wilson Schuelter | CC BY-SA 4.0 | Laguna | dia / sol | 2020-10-19 |
| 240 | [Galheta 01.jpg](https://commons.wikimedia.org/wiki/File:Galheta_01.jpg) | Geraldo D'Alascio | CC BY-SA 4.0 | Laguna | por / nublado | 2019-03-05 |
| 241 | [Galheta 02.jpg](https://commons.wikimedia.org/wiki/File:Galheta_02.jpg) | Geraldo D'Alascio | CC BY-SA 4.0 | Laguna | por / sol | 2019-03-05 |
| 242 | [Hercilio Luz bridge florianopolis.jpg](https://commons.wikimedia.org/wiki/File:Hercilio_Luz_bridge_florianopolis.jpg) | Dilciomar Junior Baldin | CC BY-SA 3.0 | Florianópolis | noite / sol | 2013-01-01 |
| 243 | [Hercilio Luz bridge.jpg](https://commons.wikimedia.org/wiki/File:Hercilio_Luz_bridge.jpg) | Pmichelazzo | CC BY-SA 3.0 | ? | noite / sol | 2009-05-21 23:49 |
| 244 | [Igreja Matriz Santo Antônio dos Anjos - Laguna, 07.01.2022 05.jpg](https://commons.wikimedia.org/wiki/File:Igreja_Matriz_Santo_Ant%C3%B4nio_dos_Anjos_-_Laguna,_07.01.2022_05.jpg) | Parzeus | CC BY-SA 4.0 | Laguna | manha / nublado | 2022-01-07 08:54 |
| 245 | [Igreja Nossa Senhora das Necessidades vista frontal.jpg](https://commons.wikimedia.org/wiki/File:Igreja_Nossa_Senhora_das_Necessidades_vista_frontal.jpg) | Boaventuravinicius | CC BY-SA 4.0 | Florianópolis | noite / sol | 2019-09-21 23:19 |
| 246 | [Igreja Nossa Senhora das Necessidades vista lateral.jpg](https://commons.wikimedia.org/wiki/File:Igreja_Nossa_Senhora_das_Necessidades_vista_lateral.jpg) | Boaventuravinicius | CC BY-SA 4.0 | Florianópolis | noite / sol | 2019-09-21 23:15 |
| 247 | [Igreja em Santo Antônio de Lisboa vista frontal.jpg](https://commons.wikimedia.org/wiki/File:Igreja_em_Santo_Ant%C3%B4nio_de_Lisboa_vista_frontal.jpg) | Boaventuravinicius | CC BY-SA 4.0 | Florianópolis | noite / sol | 2019-09-21 23:19 |
| 248 | [Iguatemi natal noite.jpg](https://commons.wikimedia.org/wiki/File:Iguatemi_natal_noite.jpg) | Rafaelomondini | CC BY-SA 3.0 | Florianópolis | noite / sol | 2009-11-29 |
| 249 | [Lagoa do Peri - Florianópolis SC Brasil 01.jpg](https://commons.wikimedia.org/wiki/File:Lagoa_do_Peri_-_Florian%C3%B3polis_SC_Brasil_01.jpg) | Luciano Vidal Lyra Pereira | CC BY-SA 4.0 | Florianópolis | tarde / sol | 2016-03-23 14:57 |
| 250 | [Lagoa do Peri - Florianópolis SC Brasil 02.jpg](https://commons.wikimedia.org/wiki/File:Lagoa_do_Peri_-_Florian%C3%B3polis_SC_Brasil_02.jpg) | Luciano Vidal Lyra Pereira | CC BY-SA 4.0 | Florianópolis | tarde / sol | 2016-03-23 14:58 |
| 251 | [Laguna, Santa Catarina - SG106756-HDR.jpg](https://commons.wikimedia.org/wiki/File:Laguna,_Santa_Catarina_-_SG106756-HDR.jpg) | Felipe Valduga | CC BY 2.0 | Laguna | por / sol | 2015-04-25 17:43 |
| 252 | [Luzes de Florianopolis By Mauro Soares 2010 - panoramio.jpg](https://commons.wikimedia.org/wiki/File:Luzes_de_Florianopolis_By_Mauro_Soares_2010_-_panoramio.jpg) | Mauro Soares | CC BY-SA 3.0 | Florianópolis | noite / sol | Tirada em 24 de  |
| 253 | [Luzes que iluminam nossa mais bela anciã - ponte Hercílio Luz.jpg](https://commons.wikimedia.org/wiki/File:Luzes_que_iluminam_nossa_mais_bela_anci%C3%A3_-_ponte_Herc%C3%ADlio_Luz.jpg) | Alfabilesantana | CC BY-SA 4.0 | Florianópolis | noite / sol | 2016-07-09 18:06 |
| 254 | [Mirante Morro da Glória.jpg](https://commons.wikimedia.org/wiki/File:Mirante_Morro_da_Gl%C3%B3ria.jpg) | Mathuzza | CC BY-SA 4.0 | Laguna | dia / nublado | 11 de outubro de |
| 255 | [Morro dos Macacos 1, Rio Vermelho,Florianópolis-SC--By Silvia Ganzo.jp](https://commons.wikimedia.org/wiki/File:Morro_dos_Macacos_1,_Rio_Vermelho,Florian%C3%B3polis-SC--By_Silvia_Ganzo.jpg) | Silvia Araujo Osório | CC BY-SA 4.0 | Florianópolis | manha / sol | 2016-03-29 07:57 |
| 256 | [Morro dos Macacos 2, Rio Vermelho,Florianópolis-SC--By Silvia Ganzo.jp](https://commons.wikimedia.org/wiki/File:Morro_dos_Macacos_2,_Rio_Vermelho,Florian%C3%B3polis-SC--By_Silvia_Ganzo.jpg) | Silvia Araujo Osório | CC BY-SA 4.0 | Florianópolis | manha / sol | 2016-03-29 08:14 |
| 257 | [Morro dos Macacos 3, Rio Vermelho,Florianópolis-SC--By Silvia Ganzo.jp](https://commons.wikimedia.org/wiki/File:Morro_dos_Macacos_3,_Rio_Vermelho,Florian%C3%B3polis-SC--By_Silvia_Ganzo.jpg) | Silvia Araujo Osório | CC BY-SA 4.0 | Florianópolis | manha / sol | 2016-05-24 08:13 |
| 258 | [Morro dos Macacos 4, Rio Vermelho,Florianópolis-SC--By Silvia Ganzo.jp](https://commons.wikimedia.org/wiki/File:Morro_dos_Macacos_4,_Rio_Vermelho,Florian%C3%B3polis-SC--By_Silvia_Ganzo.jpg) | Silvia Araujo Osório | CC BY-SA 4.0 | Florianópolis | manha / sol | 2016-05-24 08:18 |
| 259 | [Morro dos Macacos 5, Rio Vermelho,Florianópolis-SC--By Silvia Ganzo.jp](https://commons.wikimedia.org/wiki/File:Morro_dos_Macacos_5,_Rio_Vermelho,Florian%C3%B3polis-SC--By_Silvia_Ganzo.jpg) | Silvia Araujo Osório | CC BY-SA 4.0 | Florianópolis | manha / nublado | 2016-05-24 08:20 |
| 260 | [Morro dos Macacos 6, Rio Vermelho,Florianópolis-SC--By Silvia Ganzo.jp](https://commons.wikimedia.org/wiki/File:Morro_dos_Macacos_6,_Rio_Vermelho,Florian%C3%B3polis-SC--By_Silvia_Ganzo.jpg) | Silvia Araujo Osório | CC BY-SA 4.0 | Florianópolis | manha / sol | 2016-05-02 08:06 |
| 261 | [Morro dos Macacos 7, Rio Vermelho,Florianópolis-SC--By Silvia Ganzo.jp](https://commons.wikimedia.org/wiki/File:Morro_dos_Macacos_7,_Rio_Vermelho,Florian%C3%B3polis-SC--By_Silvia_Ganzo.jpg) | Silvia Araujo Osório | CC BY-SA 4.0 | Florianópolis | manha / sol | 2016-05-24 08:28 |
| 262 | [Natalino (55120870).jpeg](https://commons.wikimedia.org/wiki/File:Natalino_(55120870).jpeg) | Jonatas Florencio | CC BY 3.0 | Florianópolis | noite / sol | 5 de dezembro de |
| 263 | [Night in Florianópolis 2925.jpg](https://commons.wikimedia.org/wiki/File:Night_in_Florian%C3%B3polis_2925.jpg) | Felipe Micaroni Lalli | CC BY-SA 2.5 | Florianópolis | noite / sol | 2004-01-01 |
| 264 | [Old Customs House - Florianopolis - Brazil.jpg](https://commons.wikimedia.org/wiki/File:Old_Customs_House_-_Florianopolis_-_Brazil.jpg) | Adam Jones Adam63 | CC BY-SA 3.0 | Florianópolis | noite / sol | 2009-07-26 |
| 265 | [PONTE HERCÍLIO LUZ, EM FLORIANÓPOLIS-SC, BRASIL.JPG](https://commons.wikimedia.org/wiki/File:PONTE_HERC%C3%8DLIO_LUZ,_EM_FLORIAN%C3%93POLIS-SC,_BRASIL.JPG) | EDI GALVANI ULIANO | CC BY-SA 4.0 | Florianópolis | madrugada / sol | 2014-11-28 04:41 |
| 266 | [PONTE LAGUNA - panoramio (1).jpg](https://commons.wikimedia.org/wiki/File:PONTE_LAGUNA_-_panoramio_(1).jpg) | caetano051068 | CC BY-SA 3.0 | Laguna | dia / nublado | Tirada em 18 de  |
| 267 | [PONTE LAGUNA - panoramio.jpg](https://commons.wikimedia.org/wiki/File:PONTE_LAGUNA_-_panoramio.jpg) | caetano051068 | CC BY-SA 3.0 | Laguna | dia / nublado | Tirada em 18 de  |
| 268 | [Panorama Centro Florianópolis Noite - panoramio.jpg](https://commons.wikimedia.org/wiki/File:Panorama_Centro_Florian%C3%B3polis_Noite_-_panoramio.jpg) | Érico Rechenmacher | CC BY-SA 3.0 | Florianópolis | noite / sol | Tirada em 17 de  |
| 269 | [Parque Nacional da Serra do Itajaí - Liu Idárraga Orozco (01).jpg](https://commons.wikimedia.org/wiki/File:Parque_Nacional_da_Serra_do_Itaja%C3%AD_-_Liu_Id%C3%A1rraga_Orozco_(01).jpg) | Liu Idárraga Orozco | CC BY-SA 4.0 | Itajaí | por / nublado | 2022-01-06 19:38 |
| 270 | [Parque Natural Municipal das Dunas da Lagoa da Conceição Todd Southgat](https://commons.wikimedia.org/wiki/File:Parque_Natural_Municipal_das_Dunas_da_Lagoa_da_Concei%C3%A7%C3%A3o_Todd_Southgate-1.jpg) | Toddyno | CC BY-SA 4.0 | Florianópolis | noite / sol | 2016-08-11 20:26 |
| 271 | [Ponte HLuz Florianópolis night.jpg](https://commons.wikimedia.org/wiki/File:Ponte_HLuz_Florian%C3%B3polis_night.jpg) | Alexandre Machado | CC BY-SA 2.0 | Florianópolis | noite / sol | 2006-04-01 |
| 272 | [Ponte Hercilio Luz - Florianopolis - SC - Ilum Natal - por Carlos Alkm](https://commons.wikimedia.org/wiki/File:Ponte_Hercilio_Luz_-_Florianopolis_-_SC_-_Ilum_Natal_-_por_Carlos_Alkmin.jpg) | Carlos Alkmin | CC BY-SA 4.0 | Florianópolis | noite / sol | 2002-12-15 |
| 273 | [Ponte Hercilio Luz a noite.jpg](https://commons.wikimedia.org/wiki/File:Ponte_Hercilio_Luz_a_noite.jpg) | Herr stahlhoefer | Public domain | Florianópolis | por / sol | 2008 |
| 274 | [Ponte Hercílio Luz FREITASFOTOS 002.jpg](https://commons.wikimedia.org/wiki/File:Ponte_Herc%C3%ADlio_Luz_FREITASFOTOS_002.jpg) | FREITASFOTOS | CC BY-SA 4.0 | ? | noite / sol | 2013-07-21 21:58 |
| 275 | [Ponte Hercílio Luz FREITASFOTOS.jpg](https://commons.wikimedia.org/wiki/File:Ponte_Herc%C3%ADlio_Luz_FREITASFOTOS.jpg) | FREITASFOTOS | CC BY-SA 3.0 | ? | noite / sol | 2013-07-10 23:26 |
| 276 | [Ponte Hercílio Luz Noturna - Florianópolis - panoramio - Vanderlei Bis](https://commons.wikimedia.org/wiki/File:Ponte_Herc%C3%ADlio_Luz_Noturna_-_Florian%C3%B3polis_-_panoramio_-_Vanderlei_Bissiato.jpg) | Vanderlei Bissiato | CC BY-SA 3.0 | Florianópolis | noite / sol | Tirada em 26 de  |
| 277 | [Ponte Hercílio Luz Noturna - Florianópolis - panoramio.jpg](https://commons.wikimedia.org/wiki/File:Ponte_Herc%C3%ADlio_Luz_Noturna_-_Florian%C3%B3polis_-_panoramio.jpg) | Vanderlei Bissiato | CC BY-SA 3.0 | Florianópolis | noite / sol | Tirada em 26 de  |
| 278 | [Ponte Hercílio Luz Noturna.jpg](https://commons.wikimedia.org/wiki/File:Ponte_Herc%C3%ADlio_Luz_Noturna.jpg) | Diego Andres Campos Ormeño | CC BY-SA 3.0 | ? | noite / sol | 2013-04-01 00:37 |
| 279 | [Ponte Hercílio Luz de noite (01).jpg](https://commons.wikimedia.org/wiki/File:Ponte_Herc%C3%ADlio_Luz_de_noite_(01).jpg) | Thaismay | CC BY-SA 4.0 | Florianópolis | noite / sol | 2025-05-24 |
| 280 | [Ponte Hercílio Luz de noite (02).jpg](https://commons.wikimedia.org/wiki/File:Ponte_Herc%C3%ADlio_Luz_de_noite_(02).jpg) | Thaismay | CC BY-SA 4.0 | Florianópolis | noite / sol | 2025-05-24 |
| 281 | [Ponte Hercílio Luz de noite (03).jpg](https://commons.wikimedia.org/wiki/File:Ponte_Herc%C3%ADlio_Luz_de_noite_(03).jpg) | Thaismay | CC BY-SA 4.0 | Florianópolis | noite / sol | 2025-05-24 |
| 282 | [Ponte Hercílio Luz em Florianópolis.JPG](https://commons.wikimedia.org/wiki/File:Ponte_Herc%C3%ADlio_Luz_em_Florian%C3%B3polis.JPG) | Bruno B. Zaffari | CC BY-SA 3.0 | Florianópolis | noite / sol | 2010-03-07 19:57 |
| 283 | [Ponte Hercílio Luz um patrimônio catarinense grandioso.jpg](https://commons.wikimedia.org/wiki/File:Ponte_Herc%C3%ADlio_Luz_um_patrim%C3%B4nio_catarinense_grandioso.jpg) | Luluhgomes | CC BY-SA 4.0 | ? | noite / sol | 2013-09-22 18:37 |
| 284 | [Ponte Hercílio Luz, em Florianópolis.JPG](https://commons.wikimedia.org/wiki/File:Ponte_Herc%C3%ADlio_Luz,_em_Florian%C3%B3polis.JPG) | Ednei Fialho Lopes | CC BY-SA 4.0 | Florianópolis | noite / sol | 2014-10-05 20:11 |
| 285 | [Ponte Hercílio Luz.jpg](https://commons.wikimedia.org/wiki/File:Ponte_Herc%C3%ADlio_Luz.jpg) | Este ficheiro foi inicialmente carregado por Farleir em Wiki | Public domain | Florianópolis | por / sol | 14 de setembro d |
| 286 | [Ponte Pedro Ivo Campos e Ponte Colombo Salles.jpg](https://commons.wikimedia.org/wiki/File:Ponte_Pedro_Ivo_Campos_e_Ponte_Colombo_Salles.jpg) | Bruno B. Zaffari | CC BY-SA 3.0 | Florianópolis | noite / sol | 2010-03-07 19:55 |
| 287 | [Ponte de Florianópolis.jpg](https://commons.wikimedia.org/wiki/File:Ponte_de_Florian%C3%B3polis.jpg) | Carlos Eduardo marques | CC BY-SA 4.0 | Florianópolis | noite / sol | 2015-08-30 21:50 |
| 288 | [Praia da Ponta - Laguna SC (21665587406).jpg](https://commons.wikimedia.org/wiki/File:Praia_da_Ponta_-_Laguna_SC_(21665587406).jpg) | Felipe Valduga from Porto Alegre, Brazil | CC BY 2.0 | Laguna | manha / sol | 2015-09-12 07:02 |
| 289 | [Praça República Juliana - vista para o centro histórico.JPG](https://commons.wikimedia.org/wiki/File:Pra%C3%A7a_Rep%C3%BAblica_Juliana_-_vista_para_o_centro_hist%C3%B3rico.JPG) | Lucianaparizoto | CC BY-SA 4.0 | Laguna | por / sol | 2015-04-04 |
| 290 | [Previsão de chuva - panoramio.jpg](https://commons.wikimedia.org/wiki/File:Previs%C3%A3o_de_chuva_-_panoramio.jpg) | Denise Vendrami | CC BY-SA 3.0 | ? | noite / chuva-neblina | 16 de dezembro d |
| 291 | [Santo Antônio à noite II.jpg](https://commons.wikimedia.org/wiki/File:Santo_Ant%C3%B4nio_%C3%A0_noite_II.jpg) | Maria Lucia P. Sampaio | CC BY-SA 4.0 | Florianópolis | noite / nublado | 2017-08-16 18:43 |
| 292 | [Street Scene at Night - Florianopolis - Brazil.jpg](https://commons.wikimedia.org/wiki/File:Street_Scene_at_Night_-_Florianopolis_-_Brazil.jpg) | Adam Jones Adam63 | CC BY-SA 3.0 | Florianópolis | noite / sol | 2009-07-26 |
| 293 | [Summer storm in praia Mole, Florianopolis - panoramio.jpg](https://commons.wikimedia.org/wiki/File:Summer_storm_in_praia_Mole,_Florianopolis_-_panoramio.jpg) | Lucas Migliorelli | CC BY 3.0 | Florianópolis | dia / chuva-neblina | Tirada em 6 de j |
| 294 | [Um Farol.JPG](https://commons.wikimedia.org/wiki/File:Um_Farol.JPG) | Nativadailha | CC BY-SA 3.0 | Laguna | tarde / sol | 2013-05-26 16:09 |
| 295 | [Vista da Prainha do Farol de Santa Marta do alto do morro - panoramio.](https://commons.wikimedia.org/wiki/File:Vista_da_Prainha_do_Farol_de_Santa_Marta_do_alto_do_morro_-_panoramio.jpg) | Leonardo Foletto | CC BY-SA 3.0 | Laguna | dia / sol | Tirada em 1 de j |
