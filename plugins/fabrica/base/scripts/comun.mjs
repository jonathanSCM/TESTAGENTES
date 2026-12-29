import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
process.chdir(raiz);
const externa = !!process.env.DATABASE_URL;

/** Carga .env, y lo crea la primera vez con una base local propia de esta carpeta. */
export function entorno() {
  if (!fs.existsSync('.env') && !externa) {
    const puerto = 55000 + (parseInt(createHash('sha1').update(raiz).digest('hex').slice(0, 6), 16) % 5000);
    fs.writeFileSync('.env', `DATABASE_URL="postgresql://local:local@127.0.0.1:${puerto}/sistema"\nCARPETA_ARCHIVOS=".datos/archivos"\n`);
  }
  if (fs.existsSync('.env')) process.loadEnvFile('.env');
  const url = new URL(process.env.DATABASE_URL);
  return { url, incluida: !externa && url.username === 'local' && url.hostname === '127.0.0.1', local: ['127.0.0.1', 'localhost'].includes(url.hostname) };
}
/** Corre un programa de node_modules sin depender de npx ni de la terminal. */
export function correr(paquete, args, { callado = false } = {}) {
  const { bin } = JSON.parse(fs.readFileSync(path.join('node_modules', paquete, 'package.json'), 'utf8'));
  const archivo = typeof bin === 'string' ? bin : (bin[paquete] ?? Object.values(bin)[0]);
  const r = spawnSync(process.execPath, [path.join('node_modules', paquete, archivo), ...args], { encoding: 'utf8', stdio: callado ? 'pipe' : 'inherit', env: process.env });
  return { ok: r.status === 0, texto: `${r.stdout ?? ''}${r.stderr ?? ''}` };
}
export const puertoLibre = (desde) => new Promise((listo) => {
  const s = net.createServer().once('error', () => listo(puertoLibre(desde + 1))).once('listening', () => s.close(() => listo(desde))).listen(desde);
});
export const responde = (url) => fetch(url, { signal: AbortSignal.timeout(20000), redirect: 'manual' }).then((r) => r.status < 500, () => false);
