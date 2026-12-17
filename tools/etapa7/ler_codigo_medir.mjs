// Etapa 7 · L0 — lê o CÓDIGO que a página de medição (test/etapa7/medir.html) mostra no fim e imprime as tabelas.
// Uso: node tools/etapa7/ler_codigo_medir.mjs "PZ7Z-…"      (ou: … < arquivo.txt)   · --json = imprime o objeto inteiro
import zlib from 'node:zlib';
import fs from 'node:fs';
const arg = process.argv.slice(2).filter((a) => !a.startsWith('--'))[0] || fs.readFileSync(0, 'utf8');
const m = String(arg).trim().match(/PZ7([ZJ])-([A-Za-z0-9+/=\s]+)/);
if (!m) { console.error('código não reconhecido (começa com PZ7Z- ou PZ7J-)'); process.exit(1); }
const b = Buffer.from(m[2].replace(/\s+/g, ''), 'base64');
const R = JSON.parse((m[1] === 'Z' ? zlib.inflateRawSync(b) : b).toString('utf8'));
if (process.argv.includes('--json')) { console.log(JSON.stringify(R, null, 1)); process.exit(0); }
console.log(`versão ${R.v}${R.teste ? ' (MODO TESTE)' : ''} · ${R.data} · qualidade ${R.q} · duração ${R.dur} s · ${R.nota}`);
console.log('aparelho:', JSON.stringify(R.d));
console.log('extensões (timer_query, multi_draw, etc, astc, aniso, float_linear):', R.d.ext, '· programas', JSON.stringify(Object.fromEntries(Object.entries(R).filter(([k]) => k.startsWith('pg')))));
const C = ['bloco', 'tomada', 'hora', 'maxPR', 'sombra', 'pr', 'desenho', 'fps', 'media', 'p50', 'p95', 'p99', 'max', '%>50', 'vsync', 'cpu', 'envio', 'chamadas', 'mil_tri', 'heapMB', 'pausou', 'incompleta'];
console.log(C.join('\t')); for (const l of R.m) console.log(l.join('\t'));
if (R.aq.length) { console.log('\naquecimento: t(s)\tfps\tp95\t%>50\tcpu\theapMB'); for (const l of R.aq) console.log(l.join('\t')); }
if (R.err.length) console.log('\navisos:', R.err.join(' | '));
