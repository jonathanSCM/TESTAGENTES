import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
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

// Necesita Chrome o Edge. Si no hay, no se cuenta como fallo.
const mirar = async (paginas, ...a) => {
  const srv = http.createServer((q, r) => { const h = paginas[q.url]; r.writeHead(h ? 200 : 404, { 'content-type': 'text/html; charset=utf-8' }); r.end(h && `<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>x</title><link rel="icon" href="data:,">${h}`); }); await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
  const d = carpeta(); const p = spawn(process.execPath, [path.join(S, 'mirar.mjs'), `http://127.0.0.1:${srv.address().port}`, `--carpeta=${path.join(d, 'f')}`, ...a], { env: process.env }); let t = ''; p.stdout.on('data', (x) => (t += x)); p.stderr.on('data', (x) => (t += x)); await new Promise((ok) => p.on('close', ok)); srv.close(); return t;
};
const MALA = `<style>body{font:15px sans-serif;background:#fff;color:#222}.c{border:1px solid #ddd;border-radius:12px;padding:20px;margin:8px;min-height:90px}</style><main>
<p style="text-transform:uppercase;letter-spacing:2px;font-size:12px">Bienvenido</p><h1 style="background:linear-gradient(90deg,#7c3aed,#a855f7);-webkit-background-clip:text;color:transparent">Potencia tu negocio</h1><h4>Salto</h4>
<div style="background:linear-gradient(90deg,#7c3aed,#a855f7);height:120px"></div><p style="color:#aaa">Texto demasiado claro</p><p style="font-size:10px">Letra diminuta</p>
<div class="c"><div class="c">Tarjeta adentro</div></div><div style="border-left:4px solid #06c;border-radius:8px;padding:12px;height:40px">Franja</div><p>Tienes 1 pedidos</p>
<label>Nombre <input style="font-size:13px"></label><button style="height:20px;padding:0 4px;transition:all .3s">Ir</button><h2>🚀 Rápido</h2></main>`;
const BUENA = `<style>body{font:16px/1.5 sans-serif;margin:0;padding:24px;background:#fff;color:#1b2528}h1{font-size:28px}button,input{font:inherit;min-height:44px;padding:0 16px}button{background:#0f4f5c;color:#fff;border:0;border-radius:8px;transition:scale .15s}td{padding:12px 12px 12px 0}</style><main><h1>Pedidos de hoy</h1><p>Tienes 3 pedidos por entregar y 1 pedido atrasado.</p><label>Buscar <input type="search"></label><table><tr><td>Rosa Paz</td><td>Bs 120,00</td><td>12</td></tr><tr><td>Luis Arce</td><td>Bs 80,00</td><td>4</td></tr></table><button>Entregar</button></main>`;
test('mirar --diseno: caza lo malo, no molesta con lo bueno y prueba datos extremos', async (t) => {
  const mala = await mirar({ '/': MALA }, '--diseno'); if (/necesito Chrome|ERROR: no pude/.test(mala)) return t.skip('sin navegador');
  for (const r of [/poco contraste/, /menos de 12 px/, /menos de 16 px/, /difíciles de tocar/, /texto con degradado/, /degradado violeta/, /tarjeta dentro de otra/, /franja de color/, /plural mal/, /emoji/, /salto de título/, /mayúsculas encima/, /transition: all/]) assert.match(mala, r);
  const buena = await mirar({ '/': BUENA }, '--diseno'); assert.match(buena, /Sin problemas/, buena); assert.doesNotMatch(buena, /DISEÑO/, buena);
  assert.doesNotMatch(await mirar({ '/': MALA }), /contraste|DISEÑO/, 'sin --diseno se comporta como antes');
  const fija = BUENA.replace('<table>', '<table style="table-layout:fixed;width:300px;white-space:nowrap">'); assert.match(await mirar({ '/': fija }, '--diseno'), /Sin problemas/); assert.match(await mirar({ '/': fija }, '--extremos'), /se desplaza de costado|se sale/);
  const d = carpeta(); const op = path.join(d, 'opciones.html'); fs.writeFileSync(op, fs.readFileSync(path.join(S, '..', 'plantillas', 'opciones.html'), 'utf8').replace('<!-- OPCIONES -->', '<template data-opcion="Una"><h1>Una</h1></template><template data-opcion="Dos"><style>:host{display:block;background:#123;color:#fff}</style><h1>Dos</h1><p style="color:#234">Casi no se lee</p></template>'));
  const r = correr('mirar.mjs', [op, '?1', '?2', '--diseno', `--carpeta=${path.join(d, 'f')}`], { d, mem: process.env.FABRICA_MEMORIA }); assert.match(r, /^4 fotos/m, r); assert.match(r, /\?2.*poco contraste/, r); assert.doesNotMatch(r, /\?1 .*contraste/, r);
});
test('skills: reconoce las instaladas, sugiere el resto y no instala nada', () => {
  const d = carpeta(); const casa = path.join(d, 'casa'); const poner = (r, n, extra = '') => { fs.mkdirSync(path.join(r, 'skills', n), { recursive: true }); fs.writeFileSync(path.join(r, 'skills', n, 'SKILL.md'), `---\nname: ${n}\ndescription: x\n${extra}---\nHola`); };
  const ver = (...a) => { const r = spawnSync(process.execPath, [path.join(S, 'skills.mjs'), ...a], { cwd: d, encoding: 'utf8', env: { ...process.env, CLAUDE_CONFIG_DIR: casa } }); return r.stdout + r.stderr; };
  assert.match(ver('web'), /INSTALADAS: ninguna[\s\S]*NO INSTALADAS\n- impeccable[\s\S]*npx -y skills@latest add/); assert.ok(!fs.existsSync(casa), 'solo mira');
  poner(casa, 'emil-design-eng'); poner(path.join(d, '.claude'), 'gestures', 'disable-model-invocation: true\n'); const plug = path.join(d, 'plug in'); poner(plug, 'unslop'); fs.mkdirSync(path.join(casa, 'plugins')); fs.writeFileSync(path.join(casa, 'plugins', 'installed_plugins.json'), JSON.stringify({ version: 2, plugins: { 'unslop@heydamir': [{ installPath: plug }] } }));
  const m = ver('movimiento'); assert.match(m, /^INSTALADAS\n- emil-design-eng/); assert.match(m, /escriba \/gestures/); assert.match(m, /NO INSTALADAS\n- improve-animations/); assert.match(ver('sistema'), /^INSTALADAS\n- unslop:unslop/); assert.match(ver('otra'), /Usa uno/);
  fs.writeFileSync(path.join(casa, 'plugins', 'installed_plugins.json'), '{roto'); assert.match(ver('movimiento'), /emil-design-eng/, 'un archivo dañado no lo detiene');
});

// Las demos descargan sus letras e iconos la primera vez: necesita internet y Chrome o Edge.
const demo = (d, ...a) => { const r = spawnSync(process.execPath, [path.join(S, 'demo.mjs'), ...a], { cwd: d, encoding: 'utf8', env: process.env }); return r.stdout + r.stderr; };
test('demo: dos demos completas pasan su recorrido, y el archivo no necesita nada de afuera', (t) => {
  const d = path.join(carpeta(), 'mis demos'); fs.cpSync(path.join(S, '..', '..', '..', 'tests', 'demos'), d, { recursive: true });
  for (const [n, f, pasos] of [['miga', 'miga-demo.html', 16], ['brasa', 'la-brasa-demo.html', 12]]) {
    const r = demo(d, 'probar', n); if (/necesito Chrome/.test(r)) return t.skip('sin navegador'); assert.match(r, new RegExp(`Recorrido: ${pasos} pasos`), r); assert.match(r, /Sin problemas detectados/, r); assert.doesNotMatch(r, /AVISOS/, r);
    const h = fs.readFileSync(path.join(d, n, f), 'utf8'); assert.doesNotMatch(h, /(src|href)=["']https?:|url\(["']?https?:|@import/); assert.match(h, /noindex/); assert.match(h, /demo-titulo/); const g = fs.readFileSync(path.join(d, n, 'guion.md'), 'utf8'); assert.match(g, /toca \*\*/); assert.ok(!h.includes(JSON.parse(fs.readFileSync(path.join(d, n, 'guion.json'), 'utf8'))[0].di), 'lo que se dice en voz alta no viaja al cliente');
  }
});
test('demo: lo roto se nota', (t) => {
  const d = carpeta(); assert.match(demo(d, 'nueva', 'x', '--nombre', 'Prueba', '--estructura', 'rara'), /ERROR: Estructura/); assert.match(demo(d, 'nueva', 'x', '--nombre', 'Prueba Ñandú', '--estructura', 'movil', '--tema', 'mercado'), /Demo creada/); assert.match(demo(d, 'nueva', 'x', '--nombre', 'Prueba'), /ya hay una demo/);
  const f = path.join(d, 'x', 'demo.js'); const bueno = fs.readFileSync(f, 'utf8'); const poner = (a, b) => { assert.ok(bueno.includes(a), a); fs.writeFileSync(f, bueno.replace(a, () => b)); };
  poner('<div class="caja cifra">', '<img src="https://ejemplo.com/a.png"><div class="caja cifra">'); assert.match(demo(d, 'armar', 'x'), /no puede depender de internet/); poner('datos: (h) =>', 'datos: (h) = >'); assert.match(demo(d, 'armar', 'x'), /demo\.js no se puede leer/);
  poner('<div class="caja cifra">', '<button class="boton" type="button">Exportar</button><p style="color:#ccc">Casi no se lee</p>${d.nada}${String(d.nada)}<div class="caja cifra">'); const g = path.join(d, 'x', 'guion.json'); fs.writeFileSync(g, fs.readFileSync(g, 'utf8').replace('"Guardar pedido"', '"Guardar todo"'));
  const r = demo(d, 'probar', 'x'); if (/necesito Chrome/.test(r)) return t.skip('sin navegador'); for (const x of [/"Exportar" no hace nada/, /poco contraste/, /se lee "undefined"/, /no encuentro \{"toca":"Guardar todo"\}/, /no aparece "Bs 2\.050"/]) assert.match(r, x, r);
});
