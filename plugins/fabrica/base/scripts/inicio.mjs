// Enciende todo: base de datos, datos de ejemplo y sistema. Es lo único que hay que escribir para usarlo.
import { spawn, spawnSync } from 'node:child_process';
import { puertoLibre, raiz } from './comun.mjs';
if (spawnSync(process.execPath, ['scripts/bd.mjs', 'arrancar'], { cwd: raiz, stdio: 'inherit' }).status !== 0) process.exit(1);
const puerto = await puertoLibre(Number(process.env.PORT) || 3000);
console.log(`\n  Abre http://localhost:${puerto}\n  Los usuarios de prueba aparecen en la pantalla de ingreso.\n`);
spawn(process.execPath, ['node_modules/next/dist/bin/next', 'dev', '-p', String(puerto)], { cwd: raiz, stdio: 'inherit' }).on('exit', (c) => process.exit(c ?? 0));
