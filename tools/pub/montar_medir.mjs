// Etapa 7 · L0 — monta a pasta para publicar a página de medição num artifact SEPARADO (nunca no oficial XoukNyQCvhQNHLvP2ZVGGY).
// Saída (padrão test/etapa7/out/pub_medir/):
//   index.html  = test/etapa7/medir.html (fragmento: o artifact põe o esqueleto em volta; é a PÁGINA do artifact)
//   jogo.html   = game/index.html COM esqueleto (<!doctype html>…): no artifact, HTML que não é a página é servido sem esqueleto
//   js/ data/ tex/ models/ = cópia de game/ SEM os .glb (o artifact não serve .glb: o jogo lê os .glb.txt + _cor.jpg)
//   arquivos.json = mapa { "caminho publicado": "origem" } para o campo `files` da ferramenta Artifact (página = index.html)
// Uso: node tools/pub/montar_medir.mjs [pasta_saida]
import fs from 'node:fs';
import path from 'node:path';
const RAIZ = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const OUT = path.resolve(process.argv[2] || path.join(RAIZ, 'test/etapa7/out/pub_medir'));
const GAME = path.join(RAIZ, 'game');
const ESQ = '<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>Palhoça Z</title><style>body{margin:0}[hidden]{display:none!important}</style></head><body>';
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true });
const mapa = {}; let bytes = 0, n = 0;
const copiar = (de, para) => { fs.mkdirSync(path.dirname(para), { recursive: true }); fs.copyFileSync(de, para); bytes += fs.statSync(para).size; n++; mapa[path.relative(OUT, para)] = path.relative(RAIZ, para); };
(function andar(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name);
  if (e.isDirectory()) andar(f); else if (!f.endsWith('.glb') && f !== path.join(GAME, 'index.html')) copiar(f, path.join(OUT, path.relative(GAME, f))); } })(GAME);
fs.writeFileSync(path.join(OUT, 'jogo.html'), ESQ + fs.readFileSync(path.join(GAME, 'index.html'), 'utf8') + '</body></html>');
mapa['jogo.html'] = path.relative(RAIZ, path.join(OUT, 'jogo.html')); n++;
fs.copyFileSync(path.join(RAIZ, 'test/etapa7/medir.html'), path.join(OUT, 'index.html')); n++;
delete mapa['index.html'];
fs.writeFileSync(path.join(OUT, 'arquivos.json'), JSON.stringify(mapa, null, 1));
const glb = fs.readdirSync(path.join(OUT, 'models'), { recursive: true }).filter((f) => String(f).endsWith('.glb')).length;
console.log(`pasta ${OUT}: ${n} arquivos, ${(bytes / 1048576).toFixed(1)} MB (sem .glb: ${glb === 0 ? 'ok' : 'ERRO ' + glb}); página = index.html (medir.html), jogo = jogo.html`);
