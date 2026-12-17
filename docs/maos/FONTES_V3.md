# Personagem V3 — fontes e licenças das mãos/braços modelados no Blender

Arquivos do jogo: `game/models/maos/maos_v3_leve.glb` (Leve) e `game/models/maos/maos_v3_alto.glb` (Médio/Alto).
Como refazer: `tools/maos3/` (passos A → B → C → E → D, ver o cabeçalho de cada script). Blender 5.3 (módulo `bpy`, sem interface).
Créditos pagos usados: **0** (nada de Meshy, Higgsfield ou outro serviço; nenhuma conta criada).

| Fonte | Uso | Licença (como foi conferida) |
|---|---|---|
| MakeHuman `base.obj` (malha hm08), pasta `data/3dobjs` do MPFB 2.0.18 (extensions.blender.org) | forma do braço e da mão (do meio do braço às pontas dos dedos), UV da mão | **CC0**: cabeçalho do arquivo ("explicitly released as CC0 in september 2020"); já registrada em `palhoca-z-personagem-assets/dados/licencas_mh.json` |
| MPFB 2.0.18 `data/rigs/standard/weights.game_engine.json` | pesos dos ossos (braço, antebraço, mão, 3 falanges × 4 dedos, polegar) | **CC0**: campo `"license": "CC0"` do próprio JSON |
| MPFB 2.0.18 `data/targets` (`macrodetails/universal-male-young-maxmuscle-averageweight` ×0,35, `arms/r-lowerarm-muscle-incr` ×0,3, `hands/r-hand-fingers-diameter-incr` ×0,25) | um pouco mais de músculo no antebraço e dedos mais grossos (mão de homem adulto) | **CC0** segundo o MakeHuman/MPFB (pacote de assets do sistema liberado em CC0 em 2020). ⚠️ Estes arquivos `.target.gz` não têm cabeçalho próprio de licença: a conferência é pelo pacote, não por arquivo |
| MakeHuman pele `young_caucasian_male/young_lightskinned_male_diffuse.png` | só o **detalhe** da mão (unhas, dobras, manchas finas), dividido pela própria média: a cor da pele vem do jogo (`setPele`) | **CC0**: cabeçalho do `.mhmat` e registro em `licencas_mh.json` |
| Escultura por código (rugas dos nós, vincos, unhas, tendões, veias, linhas da palma, poros), mapas de tom, assadura de normais, scripts | autoria própria (esta etapa) | do projeto |

Não usados: nenhum arquivo de `palhoca-z-refs` (fotos de referência), nenhuma marca. Os GLB antigos `braco_1p_*.glb` de `palhoca-z-personagem-assets`
não foram usados (3 materiais e outro esqueleto); a malha V3 sai direto do hm08.
