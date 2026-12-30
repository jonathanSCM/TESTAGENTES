// Recorre el sistema como una persona, saca fotos y avisa lo que está roto. Reemplaza a decenas de pruebas de pantalla.
// npm run fotos                      todas las pantallas del menú y una ficha de cada lista, en escritorio y celular
// npm run fotos -- pedidos pedidos/nuevo --solo=celular --rol=operador@demo.com --oscuro
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { chromium } from 'playwright-core';
import { entorno, puertoLibre, raiz, responde } from './comun.mjs';

entorno();
// Git Bash en Windows convierte /ruta en C:/Program Files/Git/ruta. Se acepta con o sin la barra inicial.
const comoRuta = (t) => `/${t.replace(/^[A-Za-z]:[\\/](?:.*?[\\/])?Git(?:[\\/]|$)/i, '').replace(/^\/+/, '')}`;
const args = process.argv.slice(2); const op = Object.fromEntries(args.filter((a) => a.startsWith('--')).map((a) => { const [k, v = true] = a.slice(2).split('='); return [k, v]; })); const pedidas = args.filter((a) => !a.startsWith('--')).map(comoRuta);
const CORREO = op.rol ?? 'dueno@demo.com'; const CLAVE = op.clave ?? 'demo1234'; const DIR = '.fotos'; fs.rmSync(DIR, { recursive: true, force: true }); fs.mkdirSync(DIR);
let servidor; let base = op.url;
if (!base) {
  if (spawnSync(process.execPath, ['scripts/bd.mjs', 'arrancar'], { stdio: 'inherit' }).status) process.exit(1);
  const p = await puertoLibre(4300); base = `http://localhost:${p}`;
  const listo = fs.existsSync('.next/BUILD_ID') && !op.dev; // compilado va mucho más rápido
  if (!listo) console.log('Compila en modo desarrollo; la primera vez tarda más. Con `npm run build` antes, es más rápido.');
  servidor = spawn(process.execPath, ['node_modules/next/dist/bin/next', listo ? 'start' : 'dev', '-p', String(p)], { cwd: raiz, stdio: 'ignore', env: { ...process.env, MOSTRAR_DEMO: '1' } });
  for (let i = 0; i < 60 && !(await responde(`${base}/ingresar`)); i++) await new Promise((r) => setTimeout(r, 500));
}
const abrir = async () => { for (const o of [{ executablePath: process.env.NAVEGADOR || undefined }, { channel: 'chrome' }, { channel: 'msedge' }]) { try { return await chromium.launch(o); } catch { /* prueba el siguiente */ } } throw new Error('Necesito Chrome o Edge instalado para sacar las fotos.'); };
const problemas = new Set(); const MEDIDAS = { escritorio: { width: 1360, height: 850 }, celular: { width: 390, height: 844 } }; let nav; let hechas = 0;
try {
  nav = await abrir(); let rutas = pedidas;
  for (const [nombre, viewport] of Object.entries(MEDIDAS)) {
    if (op.solo && op.solo !== nombre) continue;
    const ctx = await nav.newContext({ viewport, locale: 'es-BO', timezoneId: 'America/La_Paz', isMobile: nombre === 'celular', hasTouch: nombre === 'celular', reducedMotion: 'reduce' }); const pag = await ctx.newPage(); pag.setDefaultTimeout(45000); let aqui = '/ingresar';
    pag.on('console', (m) => { if (m.type() === 'error' && !/favicon|404 \(Not Found\)/.test(m.text())) problemas.add(`${aqui} (${nombre}): consola: ${m.text().slice(0, 220)}`); }); pag.on('pageerror', (e) => problemas.add(`${aqui} (${nombre}): error: ${e.message.slice(0, 220)}`));
    pag.on('response', (r) => { if (r.status() >= 500) problemas.add(`${aqui} (${nombre}): respondió ${r.status()}`); });
    const foto = async (ruta) => {
      aqui = ruta; const r = await pag.goto(base + ruta, { waitUntil: 'load' }); await pag.waitForLoadState('networkidle', { timeout: 6000 }).catch(() => {}); if (r && r.status() >= 400) problemas.add(`${ruta}: respondió ${r.status()}`);
      const m = await pag.evaluate(() => { const an = document.documentElement.clientWidth; const fuera = [...document.querySelectorAll('main *')].filter((e) => { const b = e.getBoundingClientRect(); if (b.width === 0 || b.right <= an + 1) return false; for (let p = e.parentElement; p; p = p.parentElement) if (/(auto|scroll|hidden|clip)/.test(getComputedStyle(p).overflowX)) return false; return true; })[0]; const cortado = [...document.querySelectorAll('main h1, main h2, main th, main button, main a, main span')].find((e) => e.clientWidth > 0 && e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).textOverflow !== 'ellipsis' && !/(auto|scroll)/.test(getComputedStyle(e).overflowX) && !e.classList.contains('sr-only') && !e.querySelector('.truncate')); return { fuera: fuera && `${fuera.tagName.toLowerCase()} "${(fuera.textContent ?? '').trim().slice(0, 40)}"`, cortado: cortado?.textContent?.trim().slice(0, 40), raros: (document.querySelector('main')?.innerText.match(/\b(undefined|NaN|Invalid Date|\[object Object\]|null)\b/) ?? [])[0] }; });
      if (m.fuera) problemas.add(`${ruta} (${nombre}): se sale de la pantalla: ${m.fuera}`); if (m.cortado) problemas.add(`${ruta} (${nombre}): texto que no entra en su espacio: ${m.cortado}`); if (m.raros) problemas.add(`${ruta} (${nombre}): aparece "${m.raros}" en la pantalla`);
      await pag.screenshot({ path: `${DIR}/${nombre}${ruta.replace(/[^\w]+/g, '-').replace(/-$/, '').slice(0, 40) || '-inicio'}.png` }); hechas++;
    };
    if (!pedidas.length) await foto('/ingresar'); else await pag.goto(`${base}/ingresar`, { waitUntil: 'networkidle' });
    await pag.fill('input[name=correo]', CORREO); await pag.fill('input[name=clave]', CLAVE); await pag.click('button[type=submit]'); await pag.waitForURL((u) => !u.pathname.startsWith('/ingresar'));
    if (op.oscuro) await pag.evaluate(() => localStorage.setItem('theme', 'dark'));
    if (!rutas.length) {
      const menu = await pag.$$eval('nav a, aside a', (l) => [...new Set(l.map((a) => a.getAttribute('href')))].filter((h) => h?.startsWith('/'))); rutas = [...menu]; const forma = (x) => x.split('?')[0].replace(/[0-9a-f-]{36}/, ':id'); const sumar = (h) => { if (!h.startsWith('/archivos') && !rutas.some((x) => forma(x) === forma(h))) rutas.push(h); };
      for (const r of menu) { await pag.goto(base + r, { waitUntil: 'networkidle' }).catch(() => {}); const hijas = await pag.$$eval('main a[href^="/"]', (l) => l.map((a) => a.getAttribute('href'))); for (const h of hijas) sumar(h);
        const fila = await pag.$('tbody tr[tabindex]'); if (fila) { const antes = pag.url(); await fila.click(); await pag.waitForURL((u) => u.href !== antes, { timeout: 3000 }).catch(() => {}); const u = new URL(pag.url()).pathname; sumar(u); } }
      // Segunda vuelta: lo que solo se alcanza desde una ficha (editar, registrar).
      for (const r of rutas.slice(menu.length)) { await pag.goto(base + r, { waitUntil: 'networkidle' }).catch(() => {}); for (const h of await pag.$$eval('main a[href^="/"]', (l) => l.map((a) => a.getAttribute('href')))) sumar(h); }
      rutas = rutas.slice(0, 24);
    }
    for (const r of rutas) await foto(r);
    // Una sola lámina por tamaño: mirar todo cuesta lo mismo que mirar una foto.
    const lista = fs.readdirSync(DIR).filter((f) => f.startsWith(nombre)); const por = nombre === 'celular' ? 6 : 4; const ancho = nombre === 'celular' ? 300 : 760; const hoja = await nav.newPage({ viewport: { width: (nombre === 'celular' ? 6 : 2) * (ancho + 16) + 16, height: 800 } });
    for (let i = 0; i < lista.length; i += por) { await hoja.setContent(`<body style="margin:16px;display:grid;grid-template-columns:repeat(${nombre === 'celular' ? 6 : 2},${ancho}px);gap:16px;font:600 15px sans-serif;background:#ccc">${lista.slice(i, i + por).map((f) => `<figure style="margin:0"><figcaption>${f}</figcaption><img style="width:100%;display:block" src="data:image/png;base64,${fs.readFileSync(`${DIR}/${f}`).toString('base64')}"></figure>`).join('')}</body>`); await hoja.screenshot({ path: `${DIR}/lamina-${nombre}-${i / por + 1}.png`, fullPage: true }); }
    await hoja.close(); await ctx.close();
  }
  console.log(`${hechas} fotos en ${DIR}/. Láminas para mirar: ${fs.readdirSync(DIR).filter((f) => f.startsWith('lamina')).map((f) => `${DIR}/${f}`).join(', ')}`);
  console.log(problemas.size ? `PROBLEMAS (${problemas.size}):\n- ${[...problemas].join('\n- ')}` : 'Sin problemas detectados.');
} finally { await nav?.close(); servidor?.kill(); }
process.exit(problemas.size ? 1 : 0);
