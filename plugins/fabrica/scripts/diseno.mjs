// Revisa el diseño en la página ya dibujada, sin IA. Lo usa mirar.mjs.
// "roto" es legibilidad y uso; "gusto" son costumbres que hacen que todo parezca hecho por la misma máquina.
// Varias reglas parten de ideas de Impeccable (Apache 2.0) y de Emil Kowalski (MIT). Ver CREDITOS.md en la fábrica.
export function revisarDiseno(movil) {
  const roto = new Map(); const gusto = new Map(); const sumar = (m, k, e, extra = '') => { const v = m.get(k) ?? { n: 0, ej: '' }; v.n++; v.ej ||= `${extra}"${(e.innerText || e.getAttribute('aria-label') || e.tagName).trim().replace(/\s+/g, ' ').slice(0, 36)}"`; m.set(k, v); };
  const lienzo = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true }); const est = new Map(); const de = (e) => { if (!est.has(e)) est.set(e, getComputedStyle(e)); return est.get(e); };
  const pintar = (colores) => { lienzo.clearRect(0, 0, 1, 1); for (const c of colores) { lienzo.fillStyle = c; lienzo.fillRect(0, 0, 1, 1); } return [...lienzo.getImageData(0, 0, 1, 1).data]; };
  const luz = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const tono = ([r, g, b]) => { const M = Math.max(r, g, b); const d = M - Math.min(r, g, b); if (d < 40) return null; const h = M === r ? ((g - b) / d) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4; return (h * 60 + 360) % 360; };
  const todo = (r) => [...r.querySelectorAll('*')].flatMap((e) => (e.shadowRoot ? [e, ...todo(e.shadowRoot)] : [e])); const padre = (e) => e.parentElement ?? e.getRootNode().host ?? null;
  const visibles = todo(document.body).filter((e) => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && e.checkVisibility?.() !== false && de(e).visibility !== 'hidden' && !e.closest('svg:not(:scope), [aria-hidden=true], .sr-only'); });
  const propio = (e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1); const px = (v) => parseFloat(v) || 0; const tamanos = new Set();
  for (const e of visibles) {
    const s = de(e); const r = e.getBoundingClientRect(); const etiqueta = e.tagName;
    if (propio(e)) {
      const t = px(s.fontSize); tamanos.add(Math.round(t)); if (t < 12) sumar(roto, 'letra de menos de 12 px', e);
      const cadena = []; let fondo = true; let opaco = 1; for (let p = e; p; p = padre(p)) { const q = de(p); opaco *= Number(q.opacity); if (q.backgroundImage !== 'none') fondo = false; cadena.unshift(q.backgroundColor); }
      if (fondo && opaco === 1 && !e.closest(':disabled, [aria-disabled=true]') && s.webkitTextFillColor === s.color) { const base = ['#fff', ...cadena]; const a = luz(pintar([...base, s.color])); const b = luz(pintar(base)); const c = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); const min = t >= 24 || (t >= 18.6 && Number(s.fontWeight) >= 700) ? 3 : 4.5; if (c < min - 0.05) sumar(roto, 'texto con poco contraste', e, `${c.toFixed(1)} de ${min} en `); }
      if (etiqueta === 'P' && e.textContent.length > 160 && r.width / (t * 0.5) > 90) sumar(gusto, 'párrafos de más de 90 letras por línea', e);
      const m = /(^|[^\d.,:/-])1 ([a-záéíóúñ]{4,}s)\b/i.exec(e.innerText); if (m && !/^(lunes|martes|jueves|viernes|menos|virus|crisis)$/i.test(m[2])) sumar(gusto, `plural mal escrito`, e);
      const sig = e.nextElementSibling; if (s.textTransform === 'uppercase' && px(s.letterSpacing) > 0.4 && t < 15 && sig && (/^H[1-3]$/.test(sig.tagName) || sig.querySelector?.(':scope > h1, :scope > h2'))) sumar(gusto, 'etiqueta en mayúsculas encima de un título', e);
      if (/^H[1-4]$|^BUTTON$/.test(etiqueta) && /\p{Extended_Pictographic}/u.test(e.innerText)) sumar(gusto, 'emoji usado como icono', e);
    }
    if (s.backgroundClip === 'text' || s.webkitBackgroundClip === 'text') sumar(gusto, 'texto con degradado', e);
    const deg = /gradient\(/.test(s.backgroundImage) && s.backgroundImage.match(/(?:rgba?|oklab|oklch|color|lab|lch)\([^)]*\)|#[0-9a-f]{3,8}/gi); if (deg && r.width * r.height > 8000 && deg.some((c) => { const h = tono(pintar(['#fff', c])); return h !== null && h > 250 && h < 295; })) sumar(gusto, 'degradado violeta', e);
    const lados = ['Left', 'Right', 'Top', 'Bottom'].map((l) => (s[`border${l}Style`] === 'none' ? 0 : px(s[`border${l}Width`]))); if (px(s.borderTopLeftRadius) >= 4 && Math.max(lados[0], lados[1]) >= 3 && Math.max(lados[2], lados[3]) <= 1 && r.height > 30) sumar(gusto, 'franja de color al costado de una caja redondeada', e);
    const control = /^(BUTTON|A|INPUT|SELECT|TEXTAREA)$/.test(etiqueta) || ['button', 'combobox', 'switch', 'tab'].includes(e.getAttribute('role'));
    if (control) {
      if (s.transitionProperty === 'all' && px(s.transitionDuration) > 0.02) sumar(gusto, 'transition: all en controles', e);
      if (movil && /^(INPUT|SELECT|TEXTAREA)$/.test(etiqueta) && !/^(checkbox|radio|hidden|file|range|color)$/.test(e.type) && px(s.fontSize) < 16) sumar(roto, 'campos de menos de 16 px: el iPhone hace zoom al tocarlos', e);
      if (movil && etiqueta !== 'INPUT' && s.display !== 'inline' && (r.height < 32 || r.width < 24) && !(px(getComputedStyle(e, '::after').height) >= 32) && !(padre(e) && de(padre(e)).cursor === 'pointer' && padre(e).getBoundingClientRect().height >= 32) && !e.closest('p')) sumar(roto, 'botones difíciles de tocar (menos de 32 px)', e);
      const x = r.left + r.width / 2; const y = r.top + r.height / 2; let recortado = false; for (let q = padre(e); q; q = padre(q)) if (/auto|scroll|hidden|clip/.test(de(q).overflowX + de(q).overflowY)) { const c = q.getBoundingClientRect(); if (x < c.left || x > c.right || y < c.top || y > c.bottom) recortado = true; }
      if (!recortado && x > 0 && y > 0 && x < innerWidth && y < innerHeight) { const arriba = e.getRootNode().elementFromPoint(x, y); let fijo = arriba; while (fijo && !/fixed|sticky/.test(de(fijo).position)) fijo = padre(fijo); if (arriba && !fijo && !e.contains(arriba) && !arriba.contains(e) && !arriba.closest('label') && s.pointerEvents !== 'none') sumar(roto, 'algo tapa un botón o enlace', e); }
    }
  }
  const caja = (e) => { const s = de(e); const r = e.getBoundingClientRect(); return r.width > 220 && r.height > 90 && px(s.borderTopLeftRadius) >= 6 && (px(s.borderTopWidth) > 0 || s.boxShadow !== 'none') && s.position !== 'fixed' && !/^(INPUT|TEXTAREA|BUTTON|A|IMG|CANVAS|LABEL)$/.test(e.tagName); };
  for (const e of visibles.filter(caja)) { let p = padre(e); while (p && p !== document.body && !caja(p)) p = padre(p); if (p && p !== document.body && !p.closest('[role=dialog]') && getComputedStyle(e).borderStyle !== 'dashed') sumar(gusto, 'tarjeta dentro de otra tarjeta', e); }
  const llenos = visibles.filter((e) => /^(BUTTON|A)$/.test(e.tagName) && e.closest('main, body') && !e.closest('nav, aside, header') && e.innerText?.trim() && e.getBoundingClientRect().height >= 34).map((e) => ({ e, c: pintar([de(e).backgroundColor]) })).filter(({ c }) => c[3] > 250 && tono(c) !== null); const cuenta = {}; for (const { e, c } of llenos) (cuenta[c.slice(0, 3)] ??= []).push(e); for (const l of Object.values(cuenta)) if (l.length >= 4) sumar(gusto, `${l.length} botones principales compiten en la misma pantalla`, l[0]);
  let antes = 0; for (const h of visibles.filter((e) => /^H[1-6]$/.test(e.tagName))) { const n = Number(h.tagName[1]); if (antes && n > antes + 1) sumar(gusto, `salto de título (de h${antes} a h${n})`, h); antes = n; }
  if (tamanos.size > 9) gusto.set(`${tamanos.size} tamaños de letra distintos en una pantalla`, { n: 1, ej: [...tamanos].sort((a, b) => a - b).join(', ') });
  const lista = (m) => [...m].map(([k, v]) => `${k}${v.n > 1 ? ` (${v.n} veces)` : ''}: ${v.ej}`); return { roto: lista(roto), gusto: lista(gusto) };
}
/** Cambia lo que se ve por datos reales pero incómodos: nombres largos, montos grandes, correos eternos. No toca la base. */
export function estirar() {
  const NOMBRES = ['María Fernanda Gutiérrez-Villarroel de Antezana', 'Importadora y Distribuidora Hermanos Choquehuanca Mamani S.R.L.', 'Jo', 'Asociación de Productores Agropecuarios del Norte Integrado']; let i = 0; let n = 0;
  const zonas = document.querySelectorAll('main td, main dd, main li, main h1, main strong, main .truncate, table td'); const vistos = new Set();
  for (const z of zonas) { const w = document.createTreeWalker(z, NodeFilter.SHOW_TEXT); while (w.nextNode()) { const t = w.currentNode; const v = t.textContent.trim(); if (vistos.has(t) || !v || t.parentElement.closest('button, [role=button], script, style, option')) continue; vistos.add(t);
    if (/^\S+@\S+\.\S+$/.test(v)) t.textContent = 'maria.fernanda.gutierrez.villarroel@distribuidora-choquehuanca.com.bo'; else if (/^[-(]?(Bs|S\/|\$|US\$|€)\s?[\d.,]+\)?$/.test(v)) t.textContent = v.replace(/[\d.,]+/, '1.284.950,50'); else if (/^\d{1,6}$/.test(v)) t.textContent = '128.495'; else if (v.length < 60 && /^\p{Lu}[\p{L}.'-]+( (de|del|la|los|y|e|\p{Lu}[\p{L}.'-]*)){1,5}$/u.test(v)) t.textContent = NOMBRES[i++ % NOMBRES.length]; else continue; n++; } }
  return n;
}
