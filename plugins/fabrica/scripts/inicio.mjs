// Al abrir la sesión, cuenta en qué quedó el trabajo. Fuera de un proyecto de la fábrica no dice nada.
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { raiz, VERSION } from './fabrica.mjs';
const r = raiz();
if (r) {
  const motor = path.join(path.dirname(fileURLToPath(import.meta.url)), 'fabrica.mjs');
  const x = spawnSync(process.execPath, [motor, 'estado', '--breve'], { cwd: r, encoding: 'utf8' });
  console.log(`[Fábrica ProShop] ${(x.stdout || '').trim()}`);
  const copia = path.join(r, '.fabrica', 'bin', 'fabrica.mjs');
  if (!fs.existsSync(copia) || !fs.readFileSync(copia, 'utf8').includes(`VERSION = '${VERSION}'`)) console.log('El motor de este proyecto es de otra versión. Sugiere al usuario /fabrica:iniciar para actualizarlo.');
}
