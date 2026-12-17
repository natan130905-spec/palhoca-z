// Monta app/www (o que vai dentro do APK/iOS) a partir de ../game, sem depender de sites de fora:
// - three, os addons usados e o rapier saem de node_modules para www/vendor (antes vinham do cdn.jsdelivr.net);
// - as fontes do Google viram arquivos locais (www/vendor/fontes);
// - sem service worker (no app os arquivos já estão no aparelho).
// Só o rádio do carro (YouTube) continua precisando de internet.
// Uso: node montar.mjs   (depois: npx cap sync)
import fs from 'node:fs';
import path from 'node:path';

const AQUI = path.dirname(new URL(import.meta.url).pathname);
const GAME = path.join(AQUI, '..', 'game'), WWW = path.join(AQUI, 'www'), NM = path.join(AQUI, 'node_modules');
const VEN = path.join(WWW, 'vendor');

fs.rmSync(WWW, { recursive: true, force: true });
fs.cpSync(GAME, WWW, { recursive: true, filter: (s) => !/[\\/]\.git([\\/]|$)/.test(s) });
fs.rmSync(path.join(WWW, 'sw.js'), { force: true });
fs.mkdirSync(VEN, { recursive: true });

// three + addons (segue os imports relativos de cada addon usado)
const T = path.join(NM, 'three');
fs.mkdirSync(path.join(VEN, 'three/build'), { recursive: true });
fs.copyFileSync(path.join(T, 'build/three.module.js'), path.join(VEN, 'three/build/three.module.js'));
const usados = new Set();
for (const f of fs.readdirSync(path.join(WWW, 'js'), { recursive: true })) {
  if (!String(f).endsWith('.js')) continue;
  const s = fs.readFileSync(path.join(WWW, 'js', String(f)), 'utf8');
  for (const m of s.matchAll(/three\/addons\/([A-Za-z0-9_/.-]+\.js)/g)) usados.add(m[1]);
}
const fila = [...usados], feitos = new Set();
while (fila.length) {
  const rel = fila.pop(); if (feitos.has(rel)) continue; feitos.add(rel);
  const de = path.join(T, 'examples/jsm', rel), para = path.join(VEN, 'three/examples/jsm', rel);
  fs.mkdirSync(path.dirname(para), { recursive: true }); fs.copyFileSync(de, para);
  const s = fs.readFileSync(de, 'utf8');
  for (const m of s.matchAll(/(?:from|import)\s*\(?\s*['"](\.{1,2}\/[^'"]+)['"]/g)) fila.push(path.posix.normalize(path.posix.join(path.posix.dirname(rel), m[1])));
}
fs.copyFileSync(path.join(NM, '@dimforge/rapier3d-compat/dist/rapier.mjs'), path.join(VEN, 'rapier.mjs'));

// fontes do Google (licença OFL) baixadas uma vez para app/fontes e copiadas
const FONTES = path.join(AQUI, 'fontes');
if (!fs.existsSync(path.join(FONTES, 'fontes.css'))) {
  const UA = 'Mozilla/5.0 (Linux; Android 12) AppleWebKit/537.36 Chrome/130 Mobile Safari/537.36';
  let css = await (await fetch('https://fonts.googleapis.com/css2?family=Black+Ops+One&family=Barlow+Condensed:wght@400;600&display=swap', { headers: { 'User-Agent': UA } })).text();
  fs.mkdirSync(FONTES, { recursive: true }); let n = 0;
  for (const m of [...css.matchAll(/url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\)/g)]) {
    const nome = `f${n++}.woff2`; fs.writeFileSync(path.join(FONTES, nome), Buffer.from(await (await fetch(m[1])).arrayBuffer()));
    css = css.replace(m[1], nome);
  }
  fs.writeFileSync(path.join(FONTES, 'fontes.css'), css);
}
fs.cpSync(FONTES, path.join(VEN, 'fontes'), { recursive: true });

// index.html: importmap e fontes locais
const IX = path.join(WWW, 'index.html');
let ix = fs.readFileSync(IX, 'utf8');
const troca = (a, b) => { if (!ix.includes(a)) throw new Error('não achei no index.html: ' + a); ix = ix.replace(a, b); };
troca('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js', './vendor/three/build/three.module.js');
troca('https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/', './vendor/three/examples/jsm/');
troca('https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.21.0/dist/rapier.mjs', './vendor/rapier.mjs');
troca('https://fonts.googleapis.com/css2?family=Black+Ops+One&family=Barlow+Condensed:wght@400;600&display=swap', './vendor/fontes/fontes.css');
if (/cdn\.jsdelivr\.net|fonts\.googleapis/.test(ix)) throw new Error('ainda há endereço externo no index.html');
fs.writeFileSync(IX, ix);

// sem service worker no app
const IN = path.join(WWW, 'js/inicio.js');
let ini = fs.readFileSync(IN, 'utf8');
ini = ini.replace(/var B = '[^']*'/, "var B = '__APP__'");
if (!ini.includes("var B = '__APP__'")) throw new Error('inicio.js mudou');
fs.writeFileSync(IN, ini);

let tam = 0; for (const f of fs.readdirSync(WWW, { recursive: true })) { const p = path.join(WWW, String(f)); if (fs.statSync(p).isFile()) tam += fs.statSync(p).size; }
console.log(`www pronto: ${(tam / 1048576).toFixed(1)} MB, addons: ${[...feitos].join(', ')}`);
