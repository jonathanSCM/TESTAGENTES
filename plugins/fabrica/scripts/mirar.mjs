#!/usr/bin/env node
// Mira cualquier web, no solo las hechas con la fábrica: fotos en escritorio y celular, y lo que está roto.
// node mirar.mjs http://localhost:3000 [ruta ...] [--entrar=login] [--solo=celular] [--diseno] [--extremos] [--max=20] [--carpeta=.fotos]
// --diseno revisa contraste, zona táctil y señales de diseño genérico. --extremos pone nombres largos y montos grandes en pantalla, sin tocar los datos.
// También mira un archivo suelto: node mirar.mjs .fabrica/opciones.html ?1 ?2 ?3 --diseno
// Usuario y clave de prueba van en las variables QA_USUARIO y QA_CLAVE.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { estirar, revisarDiseno } from './diseno.mjs';

// Git Bash en Windows convierte /ruta en C:/Program Files/Git/ruta. Se acepta con o sin la barra inicial.
const comoRuta = (t) => `/${t.replace(/^[A-Za-z]:[\\/](?:.*?[\\/])?Git(?:[\\/]|$)/i, '').replace(/^\/+/, '')}`;
const args = process.argv.slice(2); const suelto = args.find((a) => /\.html?$/i.test(a) && fs.existsSync(a)); if (suelto) args.splice(args.indexOf(suelto), 1);
const local = suelto && http.createServer((q, r) => { const raiz = path.resolve(path.dirname(suelto)); const u = decodeURIComponent(q.url.split('?')[0]); const f = u === '/' ? path.resolve(suelto) : path.join(raiz, u); const vale = (f === path.resolve(suelto) || f.startsWith(raiz + path.sep)) && fs.existsSync(f) && fs.statSync(f).isFile(); const tipo = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.svg': 'image/svg+xml' }[path.extname(f).toLowerCase()]; r.writeHead(vale ? 200 : 404, tipo ? { 'content-type': tipo } : {}); r.end(vale ? fs.readFileSync(f) : ''); });
if (local) { await new Promise((ok) => local.listen(0, '127.0.0.1', ok)); local.unref(); args.push(`http://127.0.0.1:${local.address().port}`); }
const base = args.find((a) => /^https?:\/\//.test(a))?.replace(/\/$/, ''); const pedidas = args.filter((a) => !a.startsWith('--') && !/^https?:\/\//.test(a)).map(comoRuta);
const op = Object.fromEntries(args.filter((a) => a.startsWith('--')).map((a) => { const [k, v = true] = a.slice(2).split('='); return [k, v]; }));
if (typeof op.entrar === 'string') op.entrar = comoRuta(op.entrar);
if (!base) { console.log('Uso: node mirar.mjs http://localhost:3000 [ruta ...] [--entrar=login]'); process.exit(1); }
// El navegador se maneja con una copia propia: el proyecto que se revisa no se toca.
const casa = path.join(process.env.FABRICA_MEMORIA ?? path.join(os.homedir(), '.claude', 'fabrica'), 'herramientas'); const pedir = createRequire(path.join(casa, 'x.js')); let pw;
try { pw = pedir('playwright-core'); } catch {
  fs.mkdirSync(casa, { recursive: true }); fs.writeFileSync(path.join(casa, 'package.json'), '{"private":true}'); const r = spawnSync('npm', ['install', 'playwright-core@1.66.1', '--no-audit', '--no-fund', '--loglevel=error'], { cwd: casa, stdio: 'inherit', shell: process.platform === 'win32' }); if (r.status) { console.log('ERROR: no se pudo instalar el control del navegador.'); process.exit(1); } pw = pedir('playwright-core');
}
const dir = op.carpeta ?? '.fotos'; fs.mkdirSync(dir, { recursive: true }); for (const f of fs.readdirSync(dir)) if (/^(escritorio|celular|lamina)-.*\.png$/.test(f)) fs.rmSync(path.join(dir, f)); const problemas = new Set(); const gustos = new Map(); const anotarGusto = (g, r) => { const k = g.split(':')[0].replace(/ \(\d+ veces\)$/, ''); const v = gustos.get(k) ?? { ej: g.slice(g.indexOf(':') + 2), en: new Set() }; v.en.add(r); gustos.set(k, v); }; const max = Number(op.max) || 20; const forma = (r) => r.split(/[?#]/)[0].replace(/[0-9a-f]{8}-[0-9a-f-]{27}|\/\d+(?=\/|$)/g, (x) => (x[0] === '/' ? '/:id' : ':id')); let nav; let hechas = 0;
for (const o of [{ executablePath: process.env.NAVEGADOR || undefined }, { channel: 'chrome' }, { channel: 'msedge' }]) { try { nav = await pw.chromium.launch(o); break; } catch { /* prueba el siguiente */ } }
if (!nav) { console.log('ERROR: necesito Chrome o Edge instalado.'); process.exit(1); }
try {
  let rutas = pedidas.length ? [...pedidas] : ['/'];
  for (const [nombre, viewport] of Object.entries({ escritorio: { width: 1360, height: 850 }, celular: { width: 390, height: 844 } })) {
    if (op.solo && op.solo !== nombre) continue; const movil = nombre === 'celular';
    const c = await nav.newContext({ viewport, isMobile: movil, hasTouch: movil, reducedMotion: 'reduce', ignoreHTTPSErrors: true }); const p = await c.newPage(); p.setDefaultTimeout(30000); let aqui = op.entrar || '/'; const anotar = (m) => problemas.add(`${aqui} (${nombre}): ${m}`);
    p.on('pageerror', (e) => anotar(`error de JavaScript: ${e.message.slice(0, 200)}`)); p.on('console', (m) => { if (m.type() === 'error' && !/favicon/.test(m.text() + m.location().url)) anotar(`consola: ${m.text().slice(0, 200)}`); }); p.on('response', (r) => { if (r.status() >= 500) anotar(`${new URL(r.url()).pathname} respondió ${r.status()}`); }); p.on('dialog', (d) => { anotar(`ventana del navegador: ${d.message().slice(0, 80)}`); d.dismiss().catch(() => {}); });
    const ir = async (r) => { const x = await p.goto(base + r, { waitUntil: 'load' }); await p.waitForLoadState('networkidle', { timeout: 6000 }).catch(() => {}); return x; };
    if (op.entrar) {
      await ir(op.entrar); const clave = p.locator('input[type=password]').first(); if (!(await clave.count())) { console.log(`ERROR: no hay campo de contraseña en ${op.entrar}`); process.exitCode = 1; break; } if (!process.env.QA_USUARIO || !process.env.QA_CLAVE) { console.log('ERROR: faltan QA_USUARIO y QA_CLAVE.'); process.exitCode = 1; break; }
      await p.locator('input:not([type=password]):not([type=hidden]):not([type=checkbox]):visible').first().fill(process.env.QA_USUARIO); await clave.fill(process.env.QA_CLAVE); await clave.press('Enter'); await clave.waitFor({ state: 'detached', timeout: 15000 }).catch(() => {}); await p.waitForLoadState('networkidle', { timeout: 6000 }).catch(() => {});
      if (await p.locator('input[type=password]').count()) { console.log('ERROR: no se pudo ingresar con ese usuario.'); process.exitCode = 1; break; } if (!pedidas.length && rutas.length === 1) rutas = [new URL(p.url()).pathname];
    }
    for (let i = 0; i < rutas.length && i < max; i++) {
      aqui = rutas[i]; const r = await ir(aqui).catch((e) => { anotar(`no abrió: ${e.message.split('\n')[0]}`); return null; }); if (!r) continue; if (r.status() >= 400) anotar(`respondió ${r.status()}`);
      // Solo se siguen enlaces normales: nunca salir, borrar ni descargar.
      if (!pedidas.length && !movil) for (const h of await p.$$eval('a[href]:not([download])', (l) => l.map((a) => a.href))) { const u = new URL(h); const x = u.pathname + u.search; if (u.origin === new URL(base).origin && !/log-?out|sign-?out|salir|cerrar|delete|eliminar|borrar|\.(pdf|zip|csv|xlsx?|png|jpe?g)$/i.test(x) && !rutas.some((y) => forma(y) === forma(x))) rutas.push(x); }
      const nota = op.extremos ? ' con datos extremos' : ''; if (op.extremos) { await p.evaluate(estirar); await p.waitForTimeout(150); }
      const v = op.diseno || op.extremos ? await p.evaluate(revisarDiseno, movil) : { roto: [], gusto: [] }; v.roto.forEach((x) => anotar(x + nota)); if (!op.extremos) v.gusto.forEach((g) => anotarGusto(g, aqui));
      const m = await p.evaluate(() => { const an = document.documentElement.clientWidth; const visibles = [...document.body.querySelectorAll('*')].filter((e) => e.getClientRects().length); const nom = (e) => `${e.tagName.toLowerCase()} "${(e.textContent || e.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 40)}"`; const l = [];
        if (document.documentElement.scrollWidth > an + 1) { const f = visibles.find((e) => e.getBoundingClientRect().right > an + 1); l.push(`la página se desplaza de costado${f ? `, por ${nom(f)}` : ''}`); }
        const raro = document.body.innerText.match(/\b(undefined|NaN|Invalid Date|\[object Object\])\b/); if (raro) l.push(`aparece "${raro[0]}"`); if (!document.body.innerText.trim()) l.push('pantalla en blanco');
        const rotas = visibles.filter((e) => e.tagName === 'IMG' && e.complete && !e.naturalWidth).length; if (rotas) l.push(`${rotas} imágenes rotas`); const sin = visibles.filter((e) => /^(INPUT|SELECT|TEXTAREA)$/.test(e.tagName) && e.type !== 'hidden' && !e.labels?.length && !e.getAttribute('aria-label') && !e.getAttribute('aria-labelledby') && !e.title).length; if (sin) l.push(`${sin} campos sin etiqueta`);
        const mudos = visibles.filter((e) => /^(BUTTON|A)$/.test(e.tagName) && !e.textContent.trim() && !e.getAttribute('aria-label') && !e.title && !e.querySelector('img[alt]:not([alt=""]), svg title')).length; if (mudos) l.push(`${mudos} botones o enlaces sin nombre`); return l; }); m.forEach(anotar);
      await p.screenshot({ path: path.join(dir, `${nombre}-${forma(aqui).replace(/[^\w]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) || 'inicio'}.png`) }); hechas++;
    }
    await c.close();
  }
  if (!process.exitCode) { for (const nombre of ['escritorio', 'celular']) { const l = fs.readdirSync(dir).filter((f) => f.startsWith(`${nombre}-`)); const n = nombre === 'celular' ? 6 : 2; const an = nombre === 'celular' ? 300 : 760; const por = nombre === 'celular' ? 6 : 4; if (!l.length) continue; const h = await nav.newPage({ viewport: { width: n * (an + 16) + 16, height: 600 } });
    for (let i = 0; i < l.length; i += por) { await h.setContent(`<body style="margin:16px;display:grid;grid-template-columns:repeat(${n},${an}px);gap:16px;font:600 15px sans-serif;background:#ccc">${l.slice(i, i + por).map((f) => `<figure style="margin:0"><figcaption>${f}</figcaption><img style="width:100%;display:block" src="data:image/png;base64,${fs.readFileSync(path.join(dir, f)).toString('base64')}"></figure>`).join('')}</body>`); await h.screenshot({ path: path.join(dir, `lamina-${nombre}-${i / por + 1}.png`), fullPage: true }); } await h.close(); }
  console.log(`${hechas} fotos. Láminas para mirar: ${fs.readdirSync(dir).filter((f) => f.startsWith('lamina')).map((f) => path.join(dir, f)).join(', ')}`); console.log(problemas.size ? `PROBLEMAS (${problemas.size}):\n- ${[...problemas].join('\n- ')}` : 'Sin problemas detectados.');
    if (gustos.size) console.log(`DISEÑO, para decidir con criterio (${gustos.size}):\n- ${[...gustos].map(([k, v]) => `${k}: ${v.ej}, en ${[...v.en].slice(0, 4).join(' ')}${v.en.size > 4 ? ` y ${v.en.size - 4} más` : ''}`).join('\n- ')}`); }
} finally { await nav.close(); }
