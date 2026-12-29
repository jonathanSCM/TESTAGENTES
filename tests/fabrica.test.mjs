import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
const S = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'plugins', 'fabrica', 'scripts');
const carpeta = () => { const d = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'fabrica con espacio '))); fs.mkdirSync(path.join(d, '.fabrica')); return d; };
const correr = (s, a, { d = os.tmpdir(), x, mem } = {}) => { const r = spawnSync(process.execPath, [path.join(S, s), ...a], { cwd: d, encoding: 'utf8', input: x && JSON.stringify(x), env: { ...process.env, FABRICA_MEMORIA: mem ?? path.join(d, 'mem') } }); return r.stdout + r.stderr; };
const cuidar = (d, command) => { const t = correr('ganchos.mjs', ['cuidar'], { d, x: { cwd: d, tool_input: { command } } }); return t ? JSON.parse(t).hookSpecificOutput.permissionDecision : 'libre'; };

test('cuidar: frena lo destructivo y deja trabajar', () => {
  const d = carpeta();
  for (const c of ['git push --force', 'git push -f origin main', 'npm test && git push origin +main', 'rm -rf /', 'rm -rf ~', 'rm -rf .', 'rm -rf ../otro', 'rm -rf .git', 'sudo rm -r /']) assert.equal(cuidar(d, c), 'deny', c);
  for (const c of ['git push', 'vercel --prod', 'gh repo delete x', 'git reset --hard', 'git clean -fd']) assert.equal(cuidar(d, c), 'ask', c);
  for (const c of ['npm run revisar', 'npm run bd -- reiniciar', 'rm -rf .next', 'rm -rf src/modulos/viejo', 'git commit -m "no hacer git push --force ni rm -rf /"', 'git add -A && git commit -m x', 'npx next start -p 4600']) assert.equal(cuidar(d, c), 'libre', c);
  const fuera = fs.mkdtempSync(path.join(os.tmpdir(), 'otro')); assert.equal(cuidar(fuera, 'git push --force'), 'libre');
});
test('seguir: continúa mientras falte, y se rinde si no avanza', () => {
  const d = carpeta(); const plan = (t) => fs.writeFileSync(path.join(d, '.fabrica', 'plan.md'), t); const s = (session_id = 'a') => correr('ganchos.mjs', ['seguir'], { d, x: { cwd: d, session_id } });
  assert.equal(s(), ''); plan('- [x] Base\r\n- [ ] Pedidos\r\n- [ ] Cobros\r\n'); assert.match(JSON.parse(s()).reason, /Faltan 2.*Pedidos/); plan('- [x] Pedidos\n- [ ] Cobros\n'); assert.match(s(), /Cobros/); assert.match(s(), /Cobros/); assert.equal(s(), '', 'sin avance deja de insistir'); assert.match(s('otra'), /Cobros/);
  plan('- [ ] Cobros\nESPERA: falta la clave del banco\n'); assert.equal(s('b'), ''); plan('- [x] Cobros\n'); assert.equal(s('c'), '');
});
test('memoria: aprende, no repite, olvida y se recuerda al abrir', () => {
  const d = carpeta(); const m = (...a) => correr('memoria.mjs', a, { d });
  assert.match(m('leer'), /Todavía no hay/); assert.match(m('anotar', 'Los montos van siempre a la derecha y en negrita', '--tipo', 'gusto'), /Aprendido/); assert.match(m('anotar', 'Los montos van a la derecha, siempre en negrita y grandes'), /Actualizada/); assert.match(m('anotar', 'El menú del celular va abajo', '--tipo', 'gusto'), /Aprendido/);
  assert.equal(m('leer').trim().split('\n').length, 2); assert.match(correr('ganchos.mjs', ['inicio'], { d, x: { cwd: d } }), /montos van a la derecha/); assert.match(m('olvidar', '1'), /Olvidado/); assert.equal(m('leer').trim().split('\n').length, 1); assert.match(m('anotar', 'corta'), /ERROR/);
});
test('piezas: guarda lo reutilizable y rechaza lo atado a un sistema', () => {
  const d = carpeta(); const p = (n, t) => fs.writeFileSync(path.join(d, n), t); p('mapa.tsx', "import { useState } from 'react';\nimport { Boton } from '@/components/ui/basicos';\nexport const Mapa = () => null;"); p('mal.tsx', "import { db } from '@/db';");
  assert.match(correr('memoria.mjs', ['pieza', 'mapa.tsx', 'Mapa con marcadores'], { d }), /Guardada/); assert.match(correr('memoria.mjs', ['pieza', 'mal.tsx', 'x'], { d }), /Depende de cosas/); assert.match(fs.readFileSync(path.join(d, 'mem', 'piezas', 'indice.md'), 'utf8'), /mapa\.tsx.*marcadores/);
});
test('nuevo: valida antes de copiar', () => { const d = carpeta(); assert.match(correr('nuevo.mjs', ['--nombre', 'X', '--tema', 'nada'], { d }), /--tema debe ser/); fs.writeFileSync(path.join(d, 'package.json'), '{}'); assert.match(correr('nuevo.mjs', ['--nombre', 'X', '--tema', 'casa'], { d }), /ya tiene un sistema/); });
