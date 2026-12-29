// Comprobación rápida: tipos y pruebas de reglas. Con --todo, también compila.
import fs from 'node:fs';
import { correr, entorno } from './comun.mjs';
entorno();
if (!fs.existsSync('next-env.d.ts')) correr('next', ['typegen'], { callado: true });
const pasos = [['tipos', 'typescript', ['--noEmit', '--pretty', 'false']], ['reglas', 'tsx', ['--test', '--test-reporter=dot', 'src/**/*.test.ts']]];
if (process.argv.includes('--todo')) pasos.push(['compilación', 'next', ['build']]);
let mal = 0;
for (const [nombre, paquete, args] of pasos) {
  const t = Date.now(); const r = correr(paquete, args, { callado: true });
  console.log(`${r.ok ? 'OK' : 'FALLA'} ${nombre} (${((Date.now() - t) / 1000).toFixed(1)}s)`);
  if (!r.ok) { mal++; console.log(r.texto.trim().split('\n').slice(0, 40).map((l) => l.slice(0, 260)).join('\n')); }
}
process.exit(mal ? 1 : 0);
