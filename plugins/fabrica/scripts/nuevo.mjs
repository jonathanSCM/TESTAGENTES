#!/usr/bin/env node
// Copia la base a la carpeta actual, le pone tema y deja todo instalado. Cero tokens en andamiaje.
// node nuevo.mjs --nombre "Mi sistema" --tema evento
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const BASE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'base'); const DESTINO = process.cwd();
const o = {}; const a = process.argv.slice(2); for (let i = 0; i < a.length; i++) if (a[i].startsWith('--')) o[a[i].slice(2)] = a[i + 1]?.startsWith('--') || a[i + 1] === undefined ? true : a[++i];
const TEMAS = fs.readdirSync(path.join(BASE, 'temas')).map((t) => t.replace('.css', ''));
const morir = (m) => { console.error(`ERROR: ${m}`); process.exit(1); };
if (typeof o.nombre !== 'string') morir('Falta --nombre "Nombre del sistema"'); if (!TEMAS.includes(o.tema)) morir(`--tema debe ser uno de: ${TEMAS.join(', ')}`);
if (fs.existsSync('package.json') || fs.existsSync('src')) morir('Esta carpeta ya tiene un sistema. Usa una carpeta vacía.');
fs.cpSync(BASE, DESTINO, { recursive: true, force: false, errorOnExist: false }); if (!fs.existsSync('.gitignore')) fs.renameSync('gitignore', '.gitignore'); else { fs.appendFileSync('.gitignore', `\n${fs.readFileSync('gitignore', 'utf8')}`); fs.rmSync('gitignore'); }
fs.copyFileSync(path.join('temas', `${o.tema}.css`), path.join('src', 'app', 'tema.css')); fs.rmSync('temas', { recursive: true });
const limpio = o.nombre.replace(/['\\\n]/g, ''); const slug = limpio.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'sistema';
const cambiar = (f, x, y) => fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace(x, () => y));
cambiar('package.json', '"name": "sistema"', `"name": "${slug}"`); cambiar('src/marca.ts', "nombre: 'Sistema'", `nombre: '${limpio}'`);
const color = /--destello:\s*(#\w+)/.exec(fs.readFileSync('src/app/tema.css', 'utf8'))?.[1] ?? '#13b38b'; cambiar('src/app/icon.svg', '#13b38b', color); cambiar('src/app/icon.svg', '>S<', `>${limpio.trim()[0].toUpperCase().replace(/[<&]/, 'S')}<`);
// Piezas guardadas de sistemas anteriores.
const MIAS = path.join(process.env.FABRICA_MEMORIA ?? path.join(os.homedir(), '.claude', 'fabrica'), 'piezas');
if (fs.existsSync(MIAS)) { const l = fs.readdirSync(MIAS).filter((f) => f.endsWith('.tsx')); if (l.length) { fs.cpSync(MIAS, path.join('src', 'components', 'propias'), { recursive: true, filter: (f) => !f.endsWith('.md') }); fs.appendFileSync('CLAUDE.md', `\n## Piezas de sistemas anteriores (\`src/components/propias\`)\n${fs.readFileSync(path.join(MIAS, 'indice.md'), 'utf8')}`); } }
fs.mkdirSync('.fabrica', { recursive: true });
const npm = spawnSync('npm', ['install', '--no-audit', '--no-fund', '--loglevel=error'], { stdio: 'inherit', shell: process.platform === 'win32' }); if (npm.status !== 0) morir('npm install falló. Revisa la conexión y repite npm install.');
const git = (...x) => spawnSync('git', x, { encoding: 'utf8' }); if (git('rev-parse', '--git-dir').status !== 0) git('init', '-b', 'main'); git('add', '-A'); git('commit', '-m', 'Base del sistema');
console.log(`Listo: "${limpio}" con el tema ${o.tema}. Lee CLAUDE.md: explica qué piezas ya existen.`);
