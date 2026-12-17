# Etapa 6 · Praça 7 de Setembro e lojas em volta

Base: branch `etapa6-mapa` (depois de `etapa6-mapa-v1`). Ponto de restauração: tag `restauracao-pre-praca` +
`/home/user/palhoca-z-backups/restauracao-pre-praca.tgz`. Referência: RELATORIO §7 da pesquisa (layout em metros) e
`PRACA_REFERENCIA_JOGADOR.md` (descrição em texto das fotos do jogador). **Nenhuma imagem do Street View entra no jogo nem
no repositório**: tudo foi modelado do zero, com texturas desenhadas em canvas no próprio jogo.

## 1. Arquivos

| Arquivo | O que faz |
|---|---|
| `tools/etapa6/praca_layout.py` | Gera `game/data/praca.json` (6,9 KB) só de vetores: contorno da praça e do parquinho (OSM) + ruas e prédios do `map.json`. Uso: `python3 -I tools/etapa6/praca_layout.py` |
| `game/data/praca.json` | Eixo da praça, pedaços do piso (paver, faixa terracota, emborrachado), bordas com rua, faixas de pedestre, linhas de fiação, semáforos, ciclofaixa, vagas de táxi, ônibus, parquinho |
| `game/js/praca.js` | Monta a praça e as fachadas das lojas uma vez na abertura (procedural, fundido). Sem `praca.json`, a praça fica só com o chão |
| `game/js/main.js` | Carrega `praca.json`, cria `G.praca` e chama `praca.update()` por quadro |
| `game/js/world.js` | Palmeiras: árvore com 4º valor 1 ganha tronco alto e copa de folhas (1 malha instanciada para o mapa todo) |
| `tools/build_map_v2.py` | Versão `v2-overture-2026-11-18-praca1`: nenhum prédio dentro da praça; 5 táxis do ponto entram depois do corte dos carros |
| `test/etapa6/pr1_praca.js` | Teste novo PR1 |
| `test/etapa6/rodar_praca.sh` | Roda PR1, a4, b4, c1, c2 e FLU2 um por vez, com log em `test/etapa6/out/praca/` |

## 2. O que tem na praça (tudo implementado; ver §5 o que foi testado)

- **Piso**: paver cinza em espinha de peixe (textura de canvas repetida), faixas terracota transversais, piso tátil avermelhado
  nas bordas, emborrachado azul no parquinho.
- **Bordas com a rua**: frades cinza-escuro a cada ~1,5 m (115), canaletas com grelha junto ao meio-fio, faixas de pedestre.
- **Quiosque-restaurante de madeira escura** "Café & Restaurante da Praça" (nome fictício): telhado de telha com beiral largo,
  letreiro escuro, placa vermelha "A quilo", frente aberta, laterais de vidro, mesas e cadeiras de madeira dentro, balcão,
  luminárias (acendem à noite), cavalete "SALGADOS R$ 4,00 / R$ 6,00" na frente.
- **Módulo cinza da Guarda Municipal** colado no quiosque (faixa azul e placa).
- **Relógio de sol** (modelo que já existia nos marcos) com **6 bancos de deque** de madeira em volta (retos e em L).
- **Verde**: 17 canteiros de grama com meio-fio branco, cada um com palmeira (tronco alto, copa de folhas); árvores grandes de
  copa larga com **murinho de pedra** redondo; floreiras.
- **Parquinho** colorido com grade, escorregador, balanços e casinha.
- **Varais de lâmpadas**: 10 varais, 270 lâmpadas entre os postes (acesos à noite).
- **Postes** curvos da praça + 2 postes altos com câmera de segurança.
- **Contêineres de lixo** pretos com rodinhas (7), lixeiras de madeira, **patinetes** elétricos (sem colisão: pequenos).
- **Feira**: 6 tendas (verde, azul, laranja) com roupas penduradas, caixas de frutas e lona plástica transparente.
- **Ruas em volta**: ponto de táxi com 5 táxis (brancos e azuis, placa "TÁXI" que acompanha o carro empurrado), ciclofaixa
  vermelha na Barão, abrigo de ônibus e ônibus verde e branco parado, semáforos com braço longo, 36 postes de concreto com
  travessas, transformador e fiação aérea (Leve: 4 fios por trecho; Médio/Alto: 6).
- **Lojas em volta (18 fachadas)**: faixa de pastilha/azulejo (vermelho, bege ou azul), pilastras, placa grande com nome fictício,
  marquise de concreto com faixa colorida. Portas de enrolar e vitrines vêm do kit de comércio das casas (`houses.js`).
  Nomes: Tudo a Dez (placa azul com nota), Galeria Estação do Povo, Tem-Tudo Lar & Cozinha, Peça Certa Autopeças,
  MegaLar Eletro & Móveis, Moda Feirão, Brechó Linha & Agulha, Vitrine Jeans, Salgadaria Quentinho, Lanchonete Passagem,
  Farmácia Bem-Estar, Sorriso Centro Odontologia, Essência da Ilha Cosméticos, Perfumaria Flor de Maio, Pizzaria Massa Boa,
  Hotel Morro Azul, Agência Postal, Biblioteca Municipal. Sem marca real e sem imitar logotipo.

## 3. Desenho, custo e colisão

- **5 malhas** para tudo: piso, "coisas" (atlas de canvas 1024² × cor de vértice), luzes (material básico; cor sobe à noite),
  vidro/lona (transparente) e placa dos táxis (instanciada). Cada malha some quando sai da distância de visão.
- **31.252 triângulos** e 66.929 vértices no Leve; montagem ~125 ms no SwiftShader (uma vez, na abertura; fachadas 47 ms).
- **Colisão**: 281 caixas/cilindros num corpo fixo próprio, tipo `landmark` (indestrutível, como os marcos). Não entram nos
  setores, no save, na quebra, nas mesas nem no loot. Patinetes, lâmpadas, fios e placas não têm colisão.
- **Fachada danificada**: se a parede da frente do prédio quebra ou racha, a placa/marquise/pastilha daquela loja some
  (a cada 0,5 s).
- **Palmeiras**: são árvores do mapa (derrubáveis); a copa de folhas acompanha o tronco caído.
- **Dia/noite, zumbis, física, setores e LOD não mudaram.** O que mudou por causa da praça: `world.js` (palmeiras) e a
  versão do mapa (abaixo).

## 4. Mudança de formato (aviso para a equipe de interiores)

- `map.json` agora é `v2-overture-2026-11-18-praca1`: **2.060 prédios** (antes 2.061). Saiu o índice **1802** (forma da
  Microsoft que era o quiosque, "Café & Restaurante da Praça"); **todos os índices a partir de 1802 caem 1**. Índices 0–1801
  não mudaram. A igreja passou de 1951 para 1950 (`marcos.igreja` já grava o novo índice).
- Save de `v2-overture-2026-11-18` é tratado como mapa diferente: perde o loot das mesas (mesma regra do v1 → v2).
- `houses.js` não mudou. `praca.json` é arquivo novo e opcional.

## 5. Comparação com a descrição das fotos (olhando as capturas, não as fotos)

Capturas: `docs/etapa6/img/praca/pq_*_q0_844x390.jpg` (Leve) e `pq_*_q2_844x390.jpg` (Alto), 13 tomadas, medidas em
`test/etapa6/out/capturas_praca.json`.

Parecido com a descrição: piso cinza em espinha de peixe com faixas terracota; frades escuros, piso tátil vermelho e grelhas
na borda; quiosque de madeira escura com telhado de telha, "A quilo" vermelho, mesas dentro, frente aberta e vidro; módulo
cinza da Guarda ao lado; relógio de sol com bancos de deque; canteiros de grama com meio-fio branco e palmeira; tendas
coloridas com roupas e frutas; varais de lâmpadas acesos à noite; táxis brancos e azuis em fila; ciclofaixa vermelha;
ônibus verde e branco; fiação aérea e semáforos; lojas com placas grandes coloridas e marquises.

Diferenças que ficaram:
- Estilo é low-poly: palmeiras e copas de árvore são simples; táxis são o carro genérico do jogo com placa.
- O letreiro do quiosque fica na frente oeste (virada para o relógio de sol); nas tomadas em diagonal ele aparece de lado e
  meio cortado.
- Não há as torres residenciais de 15–25 andares nem o prédio de vidro azul ao fundo (os prédios vêm do Overture; alturas
  por regra). O morro Cambirela já existia no horizonte.
- Faltam alguns tipos de loja da lista (barbearia, "compro ouro", escola de cursos, ótica): "Ouro Já" e "Casa Sul Eletro"
  ficaram sem prédio a ≤ 18 m (pendência do mapa v2).
- Grama dos canteiros é grama comum (não tem aspecto de sintética).
- Flores das floreiras são simples (losangos coloridos).

## 6. Recursos pagos

Nenhum. Meshy/Higgsfield estavam liberados, mas tudo foi feito procedural (barato para o Redmi e sem download). 0 créditos.

## 7. Testes

Ver `docs/etapa6/TESTES.md` §Praça.
