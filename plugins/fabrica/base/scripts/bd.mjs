// npm run bd -- arrancar | cambio | sembrar | reiniciar | parar
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import pg from 'pg';
import { correr, entorno, raiz } from './comun.mjs';

const DATOS = path.join(raiz, '.datos', 'postgres');
const { url, incluida, local } = entorno();

async function programas() {
  const so = process.platform === 'win32' ? 'windows' : process.platform;
  const cpu = { x64: 'x64', arm64: 'arm64' }[process.arch] ?? process.arch;
  return import(`@embedded-postgres/${so}-${so === 'windows' ? 'x64' : cpu}`);
}
const lanzar = (p, args, opciones) => spawnSync(p, args, { encoding: 'utf8', windowsHide: true, ...opciones });

async function arrancar() {
  if (incluida) {
    const { initdb, pg_ctl } = await programas();
    if (!fs.existsSync(path.join(DATOS, 'PG_VERSION'))) {
      fs.mkdirSync(path.dirname(DATOS), { recursive: true });
      const r = lanzar(initdb, ['-D', DATOS, '-U', 'local', '-A', 'trust', '-E', 'UTF8', '--locale=C']);
      if (r.status !== 0) throw new Error(`No se pudo crear la base local:\n${r.stdout}${r.stderr}${r.error ?? ''}`);
    }
    if (lanzar(pg_ctl, ['status', '-D', DATOS]).status !== 0) {
      const registro = path.join(raiz, '.datos', 'postgres.log');
      const socket = process.platform === 'win32' ? '' : " -c unix_socket_directories=''";
      const r = lanzar(pg_ctl, ['start', '-w', '-D', DATOS, '-l', registro, '-o', `-p ${url.port} -c listen_addresses=127.0.0.1${socket}`], { stdio: 'ignore' });
      if (r.status !== 0) throw new Error(`La base local no arrancó. Revisa ${registro}`);
    }
  }
  const nombre = url.pathname.slice(1); const admin = new URL(url); admin.pathname = '/postgres';
  if (local) {
    const c = new pg.Client({ connectionString: admin.href }); await c.connect();
    if (!(await c.query('select 1 from pg_database where datname = $1', [nombre])).rowCount) await c.query(`create database "${nombre.replaceAll('"', '')}"`);
    await c.end();
  }
}
const vacia = async () => { const c = new pg.Client({ connectionString: url.href }); await c.connect(); const { rows } = await c.query('select count(*)::int n from usuarios'); await c.end(); return rows[0].n === 0; };
const generar = () => { const r = correr('drizzle-kit', ['generate', '--name', process.argv[3] ?? 'cambio'], { callado: true }); if (!r.ok) throw new Error(r.texto); };
const migrar = () => { const r = correr('drizzle-kit', ['migrate', '--config', 'drizzle.config.ts'], { callado: true }); if (!r.ok) throw new Error(r.texto); };
const sembrar = () => { const r = correr('tsx', ['src/db/seed.ts']); if (!r.ok) throw new Error('Fallaron los datos de ejemplo.'); };

const comandos = {
  arrancar: async () => { await arrancar(); if (!fs.existsSync('drizzle')) generar(); migrar(); if (local && await vacia()) sembrar(); },
  /** Tras cambiar src/db/schema.ts en un sistema que ya tiene datos. */
  cambio: async () => { await arrancar(); generar(); migrar(); },
  sembrar: async () => { await arrancar(); sembrar(); },
  /** Mientras se construye: borra todo, rehace una sola migración y vuelve a sembrar. */
  reiniciar: async () => {
    if (!local) throw new Error('Solo se reinicia una base local.');
    await arrancar(); const c = new pg.Client({ connectionString: url.href }); await c.connect();
    await c.query('drop schema if exists drizzle cascade; drop schema public cascade; create schema public'); await c.end();
    fs.rmSync('drizzle', { recursive: true, force: true }); process.argv[3] = 'inicial'; generar(); migrar(); sembrar();
  },
  parar: async () => { if (incluida) lanzar((await programas()).pg_ctl, ['stop', '-D', DATOS, '-m', 'fast'], { stdio: 'ignore' }); },
};
const comando = process.argv[2] ?? 'arrancar';
try {
  if (!comandos[comando]) throw new Error(`Usa: ${Object.keys(comandos).join(', ')}`);
  await comandos[comando](); console.log(`Base de datos: ${comando} listo.`);
} catch (e) { console.error(`ERROR: ${e.message}`); process.exit(1); }
