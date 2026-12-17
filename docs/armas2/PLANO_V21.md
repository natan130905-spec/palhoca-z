# Armas v2.1 — plano curto por assunto (mãos refeitas)

Pedido do responsável: "A mão tá muito bugada ainda, refaça essa animação" e depois "muito feias, quero PERFEITO".
Regra: um commit por assunto; cada assunto tem teste automático com número (não só foto); foto antes × depois no fim.

## 1. Armas de fogo (10 armas)
- **Causa achada (não ajustar no olho):** a arma era posta pelo centro do modelo com um giro fixo por classe; o ponto de encaixe
  da mão (punho) não vinha da arma, então cada modelo ficava torto/em pé de um jeito. Pente das pistolas: o empty marca a BASE do
  pente (nas longas, a boca) — sinal trocado em `pegadas.py` deixava a mão 10 cm abaixo.
- **Mudança:** pegada por dados medidos no Blender (`tools/armas2/pegadas.py` → `armas_pegada.js`: frame do punho G, pose dos dedos,
  apoio K/G); quadril por âncora (punho ou soleira da coronha) apontando para um alvo; mira pela linha de visada; animações de
  recarga por mecanismo (`armas_anim.js`).
- **Testes:** `test/armas2/pose.js` (Redmi e iPhone): cano × frente < 14° no quadril e < 1,5° na mira; giro em volta do cano < 25°;
  pulso direito a 3–11 cm do centro do punho; mão esquerda no apoio (≤ 9 cm) ou junto da direita (≤ 11 cm); nenhum corte visível
  no plano próximo; arma fora dos botões de toque e da barra (≤ 12% de cada, aviso acima de 5%; armas longas: barra ≤ 32%,
  exceção documentada — ver abaixo); visada no centro (< 1,5%); nariz não cresce na mira nem ao entrar na luneta.
  Mais `armas2.js` (tiro, recarga, mira, luneta) e `unidade.mjs`.
- **Causa da "mão grande e borrada" na mira (achada com o teste, não no olho):** era o **nariz 3D** (V1b), não a mão. Ele tem tamanho angular
  fixo; com o zoom da mira (fov menor) ficava maior na tela — 0,60 → 0,81 na mira e **2,29** no instante de entrar na luneta. Correção
  (`corpo.js`): nariz e ombros escalam por tan(fov atual/2) / tan(fov base/2) durante o zoom. v2: 22 falhas no `pose.js` (VERMELHO); v2.1: tudo OK.
- **Exceção aceita (geometria):** a faixa da coronha das armas longas no canto de baixo é mais larga que o vão entre a barra de atalhos e o botão
  MIRAR (Redmi e iPhone). Não cabe sem cobrir um dos dois; escolhido deixar os **botões livres** (0%) e a coronha passar atrás do fim da barra (20–30%).

## 2. Corpo a corpo (taco, marreta)
- **Causa:** uma mão só no cabo e golpe por giro simples (sem preparo nem seguimento).
- **Mudança:** duas mãos no cabo (punho fechado do Blender), golpe por quadros-chave (`golpe.js`: parado → preparo → impacto no
  instante do dano → seguimento → volta).
- **Teste:** `test/armas2/maos_acoes.js`: golpe sai, arma percorre arco, as duas mãos presas ao cabo o golpe todo (variação ≤ 3 cm).

## 3. Consumíveis (comer, beber, curativo)
- **Causa:** a outra mão ficava congelada; lata e garrafa com a mesma pegada; bandagem não enrolava a mão.
- **Mudança:** quadros-chave novos (boca, mão esquerda acompanha), lata "bebida" inclinada, curativo enrola a mão esquerda.
- **Teste:** `maos_acoes.js` (água, lata, bandagem: animação certa, item certo na mão, mão esquerda anda > 4 cm, faixa fica) e
  `integracao2/maos_inventario.js` (maçã, equipar, pegar).

## 4. Mão esquerda ociosa
- **Causa:** só um seno pequeno; não seguia passo, giro da câmera nem respiração.
- **Mudança:** passo (lado/altura), atraso do giro, respiração, "bombear" correndo, dedos entre relaxada e punho.
- **Teste:** `maos_v2.js` (q0/q1/q2) + fotos de quadros-chave andando.

## Fora do escopo (achado no diagnóstico)
- A "mancha" cor de pele no centro de baixo da tela é o **nariz 3D** do Personagem V1b (`corpo.js`, opção "Nariz" no menu), não a mão.
  Não mexido (decisão de visão do responsável) — só o tamanho dele na mira foi corrigido (acima).
