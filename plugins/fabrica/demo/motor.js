/* Motor de demos: todo en un archivo, sin internet y sin servidor. El contrato está en guias/demo.md. */
(() => {
  'use strict';
  const PAQUETE = window.__PAQUETE ?? { version: 'x', guion: [], iconos: {} }; const $ = (s, r = document) => r.querySelector(s); const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches; const esperar = (ms) => new Promise((ok) => setTimeout(ok, quieto() ? Math.min(ms, 60) : ms));

  // ---------- HTML seguro: lo que se inserta se escapa solo, salvo otro html`` ----------
  const HTML = Symbol('html'); const esc = (v) => String(v).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const pasar = (v) => (v == null || v === false || v === true ? '' : Array.isArray(v) ? v.map(pasar).join('') : v[HTML] !== undefined ? v[HTML] : esc(v));
  const html = (t, ...v) => ({ [HTML]: t.reduce((a, x, i) => a + (typeof v[i - 1] === 'boolean' && /=["']$/.test(t[i - 1]) ? v[i - 1] : pasar(v[i - 1])) + x) }); const texto = (h) => pasar(h);

  // ---------- fechas, dinero y piezas ----------
  const iso = (f) => `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, '0')}-${String(f.getDate()).padStart(2, '0')}`; const deIso = (s) => { const [a, m, d] = s.slice(0, 10).split('-').map(Number); return new Date(a, m - 1, d); };
  const dia = (n = 0, desde) => { const f = desde ? deIso(desde) : new Date(); f.setDate(f.getDate() + n); return iso(f); }; const distancia = (s) => Math.round((deIso(s) - deIso(dia())) / 864e5);
  let C; let D; let V = {}; let ruta = ''; const LUGAR = 'es-BO';
  const h = {
    html, dia, distancia,
    plata: (n, dec) => `${C.moneda ?? 'Bs'} ${Number(n).toLocaleString(LUGAR, { minimumFractionDigits: dec ?? (Number.isInteger(Math.round(n * 100) / 100) ? 0 : 2), maximumFractionDigits: dec ?? 2, useGrouping: 'always' })}`,
    numero: (n) => Number(n).toLocaleString(LUGAR, { useGrouping: 'always' }), cuantos: (n, uno, varios = `${uno}s`) => `${Number(n).toLocaleString(LUGAR)} ${n === 1 ? uno : varios}`,
    fecha: (s, forma = { day: 'numeric', month: 'short' }) => deIso(s).toLocaleDateString(LUGAR, forma).replace(/\./g, ''),
    cuando: (s) => { const n = distancia(s); return { 0: 'hoy', 1: 'mañana', '-1': 'ayer' }[n] ?? (n > 1 && n < 7 ? deIso(s).toLocaleDateString(LUGAR, { weekday: 'long' }) : n < 0 && n > -7 ? `hace ${-n} días` : h.fecha(s)); },
    azar: (semilla = 7) => { let s = semilla; const r = () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; }; r.entre = (a, b) => Math.floor(a + r() * (b - a + 1)); r.uno = (l) => l[Math.floor(r() * l.length)]; return r; },
    suma: (l, f = (x) => x) => l.reduce((a, x) => a + f(x), 0), nuevoId: (l) => Math.max(0, ...l.map((x) => Number(x.id) || 0)) + 1,
    icono: (n, t = 20) => ({ [HTML]: PAQUETE.iconos[n] ? `<svg class="icono" width="${t}" height="${t}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PAQUETE.iconos[n]}</svg>` : '' }),
    insignia: (t, tono = 'neutro') => html`<span class="insignia ${tono}">${t}</span>`,
    inicial: (n) => html`<span class="inicial" aria-hidden="true">${n.split(' ').filter((p) => /^\p{Lu}/u.test(p)).slice(0, 2).map((p) => p[0]).join('')}</span>`,
    vacio: (t, que, accion = '') => html`<div class="vacio"><strong>${t}</strong><p>${que}</p>${accion}</div>`,
    /** Barras con el valor escrito: [{texto, valor, destaca, muestra}] */
    barras: (l) => { const m = Math.max(1, ...l.map((x) => x.valor)); return html`<ul class="barras">${l.map((x) => html`<li class="${x.destaca ? 'destaca' : ''}"><span>${x.texto}</span><i style="--p:${Math.max(1.5, (x.valor / m) * 100)}%"></i><b>${x.muestra ?? h.numero(x.valor)}</b></li>`)}</ul>`; },
    /** Columnas en el tiempo: [{texto, valor, destaca, muestra}] */
    columnas: (l, alto = 160) => { const m = Math.max(1, ...l.map((x) => x.valor)); return html`<div class="columnas" style="--alto:${alto}px">${l.map((x) => html`<div class="${x.destaca ? 'destaca' : ''}"><b>${x.muestra ?? ''}</b><i style="height:${Math.max(2, (x.valor / m) * (alto - 44))}px"></i><span>${x.texto}</span></div>`)}</div>`; },
    /** Así le llegaría un mensaje al cliente. No envía nada, y lo dice. */
    mensaje: (para, t, hora = '') => html`<figure class="mensaje"><figcaption>Así le llega a ${para}</figcaption><blockquote>${t}${hora && html`<time>${hora}</time>`}</blockquote><small>Vista previa. En la demo no se envía nada.</small></figure>`,
    ir: (r) => ir(r), abrir: (n, id) => { V.ventana = { n, id: id == null ? undefined : String(id) }; }, cerrar: () => { V.ventana = null; },
  };

  // ---------- guardar: en el navegador si se puede, en memoria si la página lo prohíbe ----------
  const GUARDA = (() => { try { localStorage.setItem('__p', '1'); localStorage.removeItem('__p'); return localStorage; } catch { return null; } })(); const llave = () => `demo:${C.nombre}`;
  const guardar = () => { try { GUARDA?.setItem(llave(), JSON.stringify({ version: PAQUETE.version, dia: dia(), D })); } catch { /* lleno: sigue en memoria */ } };
  const sembrar = () => { D = JSON.parse(JSON.stringify(C.datos(h))); };
  const cargar = () => { try { const g = JSON.parse(GUARDA?.getItem(llave()) ?? 'null'); if (g?.version === PAQUETE.version) { const n = -distancia(g.dia); /* otro día: todo se corre para que "hoy" siga lleno */ D = n ? JSON.parse(JSON.stringify(g.D).replace(/"(\d{4}-\d{2}-\d{2})/g, (_, f) => `"${dia(n, f)}`)) : g.D; return; } } catch { /* datos viejos o dañados */ } sembrar(); };

  // ---------- pintar sin perder el foco ni lo escrito ----------
  const clave = (e) => (e.nodeType === 1 ? e.dataset.k || e.id || '' : '');
  function igualar(a, b) {
    if (a.nodeType !== b.nodeType || a.nodeName !== b.nodeName || clave(a) !== clave(b)) { a.replaceWith(b); return; } if (a.nodeType !== 1) { if (a.data !== b.data) a.data = b.data; return; }
    for (const { name } of [...a.attributes]) if (!b.hasAttribute(name) && !(name === 'open' && a.nodeName === 'DETAILS')) a.removeAttribute(name); for (const { name, value } of [...b.attributes]) if (a.getAttribute(name) !== value) { a.setAttribute(name, value); if (name === 'value') a.value = value; if (name === 'checked') a.checked = true; if (name === 'selected') a.selected = true; }
    if (a.nodeName === 'INPUT' && a.type !== 'radio' && a.dataset.v && a.type === 'checkbox') a.checked = b.checked; if (a.nodeName === 'TEXTAREA') { if (a.defaultValue !== b.defaultValue) { a.defaultValue = b.defaultValue; a.value = b.defaultValue; } return; }
    let i = a.firstChild; for (const n of [...b.childNodes]) { if (!i) { a.append(n); continue; } const k = clave(n); if (k && clave(i) !== k) { const m = [...a.children].find((x) => clave(x) === k); if (m) { a.insertBefore(m, i); igualar(m, n); } else a.insertBefore(n, i); continue; } const s = i.nextSibling; igualar(i, n); i = s; } while (i) { const s = i.nextSibling; i.remove(); i = s; }
  }
  const poner = (raiz, h2) => { const t = document.createElement(raiz.nodeName); t.innerHTML = texto(h2); const v = raiz.cloneNode(false); v.append(...t.childNodes); igualar(raiz, v); };
  const rol = () => C.roles?.find((r) => r.id === V.rol) ?? C.roles?.[0]; const menu = () => { const r = rol(); return r?.menu ? r.menu.map((x) => C.menu.find((m) => m.ruta === x)).filter(Boolean) : C.menu; }; const inicio = () => rol()?.inicio ?? menu()[0].ruta;
  function pintar() {
    const [n, ...arg] = ruta.split('/'); const p = C.pantallas[n] ?? C.pantallas[inicio()]; const r = p(D, V, ...arg); const { titulo, acciones, cuerpo, lado, resumen } = r[HTML] !== undefined ? { cuerpo: r } : r; const activa = V.menuDe ?? n;
    const enlaces = menu().map((m) => { const cuenta = m.cuenta?.(D); return html`<a href="#/${m.ruta}" data-k="m-${m.ruta}" ${{ [HTML]: m.ruta === n || m.agrupa?.includes(n) ? 'aria-current="page"' : '' }}>${h.icono(m.icono, 21)}<span>${m.texto}</span>${cuenta ? html`<b class="cuenta">${cuenta}</b>` : ''}</a>`; });
    document.documentElement.dataset.estructura = C.estructura ?? 'superior';
    poner($('#app'), html`<header class="marco"><a class="marca" href="#/${inicio()}" aria-label="${C.nombre}">${C.logo ? html`<img src="${C.logo}" alt="">` : C.simbolo ?? ''}<span><strong>${C.nombre}</strong>${C.lema && html`<small>${C.lema}</small>`}</span></a><nav aria-label="Menú">${enlaces}</nav></header>
      <main class="${lado ? 'con-lado' : ''}" data-k="p-${n}-${arg.join('-')}"><div class="principal">${titulo && html`<div class="encabezado"><h1>${titulo}</h1>${acciones && html`<div class="acciones">${acciones}</div>`}</div>`}${cuerpo}${lado && resumen && html`<button type="button" class="boton principal grande todo resumen" data-baja>${resumen}</button>`}</div>${lado && html`<aside class="lado">${lado}</aside>`}</main>`);
    const w = V.ventana && C.ventanas?.[V.ventana.n]; const c = w && w(D, V, V.ventana.id); const antes = $('#ventana [role=dialog]');
    poner($('#ventana'), c ? html`<div class="velo" data-cierra data-k="velo"></div><section role="dialog" aria-modal="true" aria-label="${c.titulo}" class="${c.clase ?? ''}" data-k="w-${V.ventana.n}-${V.ventana.id ?? ''}" tabindex="-1"><header><h2>${c.titulo}</h2><button type="button" class="cerrar" data-cierra aria-label="Cerrar">${h.icono('x')}</button></header><div class="dentro">${c.cuerpo}</div></section>` : '');
    const ahora = $('#ventana [role=dialog]'); $('#app').inert = !!ahora; document.body.classList.toggle('hay-ventana', !!ahora);
    if (ahora && ahora !== antes) { V.volver ??= document.activeElement; const f = $('[autofocus]', ahora); (f && matchMedia('(pointer:fine)').matches ? f : ahora).focus({ preventScroll: true }); } else if (!ahora && antes) { V.volver?.isConnected && V.volver.focus({ preventScroll: true }); V.volver = null; }
    document.title = `${titulo ? `${texto(titulo).replace(/<[^>]+>/g, '')} · ` : ''}${C.nombre} (demo)`; Guia.marcar();
  }

  // ---------- moverse ----------
  function ir(r, deAtras) { r = String(r).replace(/^#?\/?/, '') || inicio(); const cambia = r !== ruta; ruta = r; V.ventana = null; if (cambia) limpiar(); if (!deAtras && cambia) try { history.pushState(null, '', `#/${r}`); } catch { /* hay visores que no dejan tocar la dirección */ } if (cambia) requestAnimationFrame(() => { scrollTo(0, 0); $('main')?.scrollTo?.(0, 0); $('main > .principal')?.scrollTo?.(0, 0); }); }

  // ---------- avisos, con deshacer ----------
  const limpiar = () => $('#avisos')?.replaceChildren();
  let copia; function avisar(t, tono, deshacer) {
    const a = $('#avisos'); a.replaceChildren(); const e = document.createElement('div'); e.className = `aviso ${tono ?? ''}`; e.innerHTML = texto(html`<span>${t}</span>${deshacer && html`<button type="button" data-deshacer>Deshacer</button>`}`); a.append(e); clearTimeout(avisar.t); avisar.t = setTimeout(() => e.remove(), deshacer ? 7000 : 4500);
  }
  function hacer(nombre, el, form) {
    const f = C.acciones?.[nombre]; if (!f) { console.error(`Falta la acción "${nombre}"`); return; } const antes = JSON.stringify(D); const vAntes = V.ventana;
    try { const r = f(D, { id: el?.dataset.id, valor: el?.dataset.valor, form, v: V, el }); if (r?.then) throw new Error('Las acciones de la demo no esperan a nadie'); if (JSON.stringify(D) !== antes) { copia = antes; guardar(); } if (typeof r === 'string') avisar(r, 'bien', JSON.stringify(D) !== antes); pintar(); } catch (e) { D = JSON.parse(antes); V.ventana = vAntes; pintar(); avisar(e.message, 'mal'); if (!e.esperado && !(e instanceof Error && e.constructor === Error)) console.error(e); }
  }

  document.addEventListener('click', (ev) => {
    const t = ev.target; const a = t.closest('a[href^="#/"]'); if (a) { ev.preventDefault(); ir(a.getAttribute('href')); pintar(); return; }
    if (t.closest('[data-deshacer]')) { if (copia) { D = JSON.parse(copia); copia = null; guardar(); $('#avisos').replaceChildren(); pintar(); avisar('Listo, quedó como antes'); } return; }
    const abre = t.closest('[data-abre]'); if (abre) { V.volver = abre; limpiar(); h.abrir(abre.dataset.abre, abre.dataset.id); pintar(); return; } if (t.closest('[data-cierra]')) { h.cerrar(); pintar(); return; }
    if (t.closest('[data-baja]')) { $('.lado')?.scrollIntoView({ block: 'start', behavior: quieto() ? 'auto' : 'smooth' }); return; }
    const pon = t.closest('[data-pon]'); if (pon) { V[pon.dataset.pon] = pon.dataset.valor; pintar(); return; } const e = t.closest('[data-haz]:not(form)'); if (e && !e.matches(':disabled')) hacer(e.dataset.haz, e, e.closest('form') && leer(e.closest('form')));
  });
  const leer = (f) => { const o = {}; for (const [k, x] of new FormData(f)) o[k] = k in o ? [].concat(o[k], x) : typeof x === 'string' ? x.trim() : x; return o; };
  document.addEventListener('submit', (ev) => { ev.preventDefault(); const f = ev.target; if (f.dataset.haz) hacer(f.dataset.haz, f, leer(f)); });
  const alEscribir = (ev) => { const e = ev.target; const f = e.closest?.('form[data-vivo]'); if (e.dataset?.v) V[e.dataset.v] = e.type === 'checkbox' ? e.checked : e.value; if (f) V[f.dataset.vivo] = leer(f); if (e.dataset?.v || f) pintar(); }; document.addEventListener('input', alEscribir); document.addEventListener('change', (ev) => { if (ev.target.nodeName !== 'INPUT' || /date|time|radio|checkbox/.test(ev.target.type)) alEscribir(ev); });
  document.addEventListener('dragstart', (ev) => { const e = ev.target.closest?.('[data-arrastra]'); if (e) { ev.dataTransfer.setData('text/plain', e.dataset.arrastra); ev.dataTransfer.effectAllowed = 'move'; requestAnimationFrame(() => e.classList.add('viaja')); } }); document.addEventListener('dragend', () => $$('.viaja, .recibe').forEach((e) => e.classList.remove('viaja', 'recibe')));
  document.addEventListener('dragover', (ev) => { const z = ev.target.closest?.('[data-suelta]'); $$('.recibe').forEach((e) => e !== z && e.classList.remove('recibe')); if (z) { ev.preventDefault(); z.classList.add('recibe'); } }); document.addEventListener('drop', (ev) => { const z = ev.target.closest?.('[data-suelta]'); if (z) { ev.preventDefault(); hacer(z.dataset.haz ?? 'mover', { dataset: { id: ev.dataTransfer.getData('text/plain'), valor: z.dataset.suelta } }); } });
  addEventListener('popstate', () => { ir(location.hash.slice(2) || inicio(), true); pintar(); });

  // ---------- recorrido: el mismo guion guía al cliente, se presenta con flechas y se prueba solo ----------
  const plano = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim().toLowerCase(); const seVe = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; };
  const nombreDe = (e) => plano(e.getAttribute('aria-label') || e.innerText || e.getAttribute('title') || e.placeholder || '');
  const mejor = (l, t) => { const b = plano(t); const v = l.filter(seVe).map((e) => ({ e, n: nombreDe(e) })); return (v.find((x) => x.n === b) ?? v.filter((x) => x.n.startsWith(b)).sort((x, y) => x.n.length - y.n.length)[0] ?? v.filter((x) => x.n.includes(b)).sort((x, y) => x.n.length - y.n.length)[0])?.e ?? null; };
  const zona = () => $('#ventana [role=dialog]') ?? $('#app');
  function buscar(que) { const [tipo, valor] = Object.entries(que)[0]; const t = [].concat(valor)[0]; if (tipo === 'toca') return mejor($$('button, a[href], summary, [data-haz]:not(form), [data-abre], [data-pon], label:has(input[type=radio], input[type=checkbox])', zona()), t); const l = mejor($$('label', zona()).filter((x) => x.control), t); return l?.control ?? mejor($$('input, select, textarea', zona()), t); }
  const escribirEn = (e, x) => { const p = { INPUT: HTMLInputElement, TEXTAREA: HTMLTextAreaElement, SELECT: HTMLSelectElement }[e.nodeName].prototype; Object.getOwnPropertyDescriptor(p, 'value').set.call(e, x); e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); };
  const valorDe = (e, que) => { const x = String(Object.values(que)[0][1]); if (/^hoy([+-]\d+)?$/.test(x)) return dia(Number(x.slice(3)) || 0); return e.nodeName === 'SELECT' ? ([...e.options].find((o) => plano(o.text).includes(plano(x)))?.value ?? x) : x; };
  const Guia = {
    paso: null, hecho: 0, modo: null, ocupado: false, get total() { return PAQUETE.guion.length; }, get actual() { return PAQUETE.guion[this.paso]; },
    empezar(modo) { this.modo = modo; reiniciar(true); this.paso = 0; this.hecho = 0; this.pintar(); }, terminar() { this.paso = null; this.modo = null; this.pintar(); },
    pendiente() { return this.actual?.haz?.[this.hecho]; },
    marcar() { $$('.aqui').forEach((e) => e.classList.remove('aqui')); if (this.paso === null || this.modo === 'presentar') return; const q = this.pendiente(); const e = q && buscar(q); if (e) (e.nodeName === 'INPUT' && e.type !== 'text' && e.closest('label')) || e.classList.add('aqui'); const sitio = `${this.paso}.${this.hecho}`; if (e && sitio !== this.sitio && !this.ocupado) { const r = e.getBoundingClientRect(); if (r.top < 70 || r.bottom > innerHeight - 210) e.scrollIntoView({ block: 'center', behavior: quieto() ? 'auto' : 'smooth' }); } this.sitio = sitio; },
    async hacerUno(que, rapido) {
      const e = buscar(que); if (!e) return false; const tipo = Object.keys(que)[0]; const cursor = $('#cursor');
      if (!rapido) { const r0 = e.getBoundingClientRect(); if (r0.top < 70 || r0.bottom > innerHeight - 130) { e.scrollIntoView({ block: 'center', behavior: quieto() ? 'auto' : 'smooth' }); await esperar(380); } const r = e.getBoundingClientRect(); cursor.hidden = false; await esperar(20); cursor.style.translate = `${r.left + Math.min(r.width / 2, 120)}px ${r.top + r.height / 2}px`; await esperar(520); cursor.classList.add('toca'); await esperar(130); cursor.classList.remove('toca'); }
      if (tipo === 'toca') e.click(); else { const x = valorDe(e, que); if (rapido || e.nodeName === 'SELECT' || !/^(text|search|tel|)$/.test(e.type === 'textarea' ? '' : e.type)) escribirEn(e, x); else for (let i = 1; i <= x.length; i++) { escribirEn(e, x.slice(0, i)); await esperar(26); } } if (!rapido) await esperar(360); return true;
    },
    async siguiente() {
      if (this.ocupado || this.paso === null) return; if (this.paso >= this.total - 1 && !this.pendiente()) { this.terminar(); return; } this.ocupado = true; $('#guia').classList.add('ocupada'); $$('.aqui').forEach((e) => e.classList.remove('aqui'));
      try { while (this.pendiente()) { const q = this.pendiente(); this.solo = true; const ok = await this.hacerUno(q); this.solo = false; if (!ok) { await this.saltar(this.paso + 1); return; } this.hecho++; } this.avanzar(); } finally { this.ocupado = false; this.solo = false; $('#guia').classList.remove('ocupada'); $('#cursor').hidden = true; this.pintar(); }
    },
    avanzar() { if (this.paso < this.total - 1) { this.paso++; this.hecho = 0; } }, async anterior() { if (this.ocupado || !this.paso) return; await this.saltar(this.paso - 1); this.pintar(); },
    async saltar(n) { this.solo = true; reiniciar(true); for (const p of PAQUETE.guion.slice(0, n)) for (const q of p.haz ?? []) await this.hacerUno(q, true); $('#avisos').replaceChildren(); this.solo = false; this.paso = Math.min(n, this.total - 1); this.hecho = 0; },
    /** Si la persona lo hace con su mano, el recorrido avanza igual. */
    mirarClic(ev) { if (this.paso === null || this.solo) return; const q = this.pendiente(); if (!q || ev.target.closest('#guia')) return; if ('toca' in q ? buscar(q)?.contains(ev.target) : false) this.cumplir(); else { const l = this.actual.haz.findIndex((x, i) => i > this.hecho && 'toca' in x && buscar(x)?.contains(ev.target)); if (l > 0) { this.hecho = l; this.cumplir(); } } },
    cumplir() { this.hecho++; if (!this.pendiente()) this.avanzar(); setTimeout(() => { this.pintar(); }, 0); },
    pintar() {
      const g = $('#guia'); document.body.classList.toggle('con-guia', this.paso !== null && this.modo !== 'presentar'); const p = this.actual; const ultimo = this.paso === this.total - 1; const cierre = C.cierre;
      poner(g, html`${V.portada && this.paso === null && this.total ? html`<section class="panel portada" data-k="portada" aria-label="Bienvenida"><strong>${C.portada?.titulo ?? `Así funciona ${C.nombre}`}</strong><p>${C.portada?.texto ?? 'Es una demo con datos de ejemplo. Puedes tocar todo sin miedo.'}</p><div><button type="button" class="boton principal" data-guia="recorrido">Mostrarme en ${this.total} pasos</button><button type="button" class="boton" data-guia="solo">Explorar solo</button></div></section>` : ''}
        ${p && this.modo !== 'presentar' ? html`<section class="panel paso" data-k="paso" aria-live="polite" aria-label="Recorrido"><div class="avance"><i style="width:${((this.paso + 1) / this.total) * 100}%"></i></div><p>${p.guia}</p><div><small>${this.paso + 1} de ${this.total}</small><button type="button" class="boton" data-guia="cerrar">Salir</button>${this.paso ? html`<button type="button" class="boton" data-guia="anterior">Atrás</button>` : ''}${ultimo && cierre?.url ? html`<a class="boton principal" href="${cierre.url}" target="_blank" rel="noopener">${cierre.boton}</a>` : html`<button type="button" class="boton principal" data-guia="siguiente">${ultimo ? 'Terminar' : 'Siguiente'}</button>`}</div></section>` : ''}
        <details class="chapa" data-k="chapa"><summary aria-label="Opciones de la demo">Demo</summary><div><p>Datos de ejemplo. Lo que cambies queda solo en este navegador.</p>${this.total ? html`<button type="button" data-guia="recorrido">${h.icono('play', 17)}Ver el recorrido</button><button type="button" class="solo-pc" data-guia="presentar">${h.icono('presentation', 17)}Presentar con las flechas</button>` : ''}${C.roles?.map((r) => html`<button type="button" data-guia="rol" data-rol="${r.id}">${h.icono('user', 17)}Ver como ${r.texto}</button>`)}<button type="button" data-guia="reiniciar">${h.icono('rotate-ccw', 17)}Reiniciar la demo</button></div></details>`); this.marcar();
    },
  };
  document.addEventListener('click', (ev) => { if (V.portada && ev.target.closest('#app a, #app button')) { V.portada = false; Guia.pintar(); } Guia.mirarClic(ev); }, true);
  document.addEventListener('change', (ev) => { if (Guia.paso === null || Guia.solo) return; const q = Guia.pendiente(); if (q && !('toca' in q) && buscar(q) === ev.target && ev.target.value) Guia.cumplir(); });
  document.addEventListener('click', (ev) => { const b = ev.target.closest('[data-guia]'); if (!b) { if (!ev.target.closest('.chapa')) $('.chapa')?.removeAttribute('open'); return; } const q = b.dataset.guia; if (!['siguiente', 'anterior'].includes(q)) { V.portada = false; $('.chapa')?.removeAttribute('open'); } ({ recorrido: () => Guia.empezar('guia'), presentar: () => { Guia.empezar('presentar'); avisar('Flecha derecha avanza, izquierda vuelve, Esc sale'); }, solo: () => Guia.pintar(), cerrar: () => Guia.terminar(), siguiente: () => Guia.siguiente(), anterior: () => Guia.anterior(), reiniciar: () => { Guia.terminar(); reiniciar(); }, rol: () => { V.rol = b.dataset.rol; Guia.terminar(); ir(inicio()); pintar(); } })[q](); });
  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape') { if (Guia.modo === 'presentar') Guia.terminar(); else if (V.ventana) { h.cerrar(); pintar(); } return; } if (Guia.modo === 'presentar' && !Guia.ocupado) { if (['ArrowRight', 'PageDown'].includes(ev.key)) { ev.preventDefault(); Guia.siguiente(); } if (['ArrowLeft', 'PageUp'].includes(ev.key)) { ev.preventDefault(); Guia.anterior(); } }
    if (ev.key === 'Tab' && V.ventana) { const l = $$('button, a[href], input, select, textarea, summary', $('#ventana [role=dialog]')).filter((e) => seVe(e) && !e.disabled); if (!l.length) return; const f = document.activeElement; if (ev.shiftKey ? f === l[0] || !zona().contains(f) : f === l.at(-1)) { ev.preventDefault(); (ev.shiftKey ? l.at(-1) : l[0]).focus(); } }
  });
  function reiniciar(callado) { const r = V.rol; V = { ...(C.vista ?? {}), rol: callado ? undefined : r }; sembrar(); guardar(); copia = null; $('#avisos').replaceChildren(); ir(inicio()); pintar(); if (!callado) { Guia.pintar(); avisar('La demo volvió al principio'); } }

  window.Demo = (config) => {
    C = config; document.body.insertAdjacentHTML('afterbegin', '<div id="app"></div><div id="ventana"></div><div id="guia"></div><div id="avisos" role="status"></div><div id="cursor" hidden></div>'); V = { ...(C.vista ?? {}), portada: true };
    cargar(); const [, q = ''] = location.hash.split('?'); ruta = location.hash.slice(2).split('?')[0] || inicio(); pintar(); Guia.pintar(); if (/presentar/.test(location.search + q)) { V.portada = false; Guia.empezar('presentar'); }
  };
  Object.defineProperties(window.Demo, Object.getOwnPropertyDescriptors({ h, html, buscar, valorDe, reiniciar, Guia, guion: PAQUETE.guion, get rutas() { return menu().map((m) => m.ruta); }, get estado() { return JSON.stringify([ruta, D, { ...V, volver: 0 }]); }, irA: (r) => { ir(r); pintar(); } }));
})();
