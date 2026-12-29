#!/usr/bin/env node
// Motor de la fábrica: guarda el estado, exige las puertas humanas y ejecuta las verificaciones.
// Sin dependencias. Requiere Node 18 o superior y git.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const VERSION = '1.1.0';
const MAX_RECHAZOS = 3;
const FALLOS_POR_INTENTO = 4;
// Dólares por millón de tokens (diciembre de 2026): entrada, salida, escritura de caché 5 min, 1 h, lectura de caché.
const PRECIOS = { fable: [8, 40, 10, 16, 0.2], opus: [4, 20, 5, 8, 0.2], sonnet: [2, 10, 2.5, 4, 0.1], haiku: [0.1, 0.5, 0.125, 0.2, 0.01], haiku_largo: [0.5, 2.5, 0.625, 1, 0.05] };
const ESCALERA = ['haiku', 'sonnet', 'opus'];
const DELICADO = /\b(pagos?|cobr\w*|dinero|precios?|stock|inventario|permisos?|roles?|sesi[oó]n|contrase\w*|login|token|migraci\w*|webhooks?|factur\w*|sald\w*|multiempresa)\b/i;
const modoDe = (c) => (c.modo === 'completo' ? 'completo' : 'economico');
const VEREDICTOS = { economico: ['qa', 'revision'], completo: ['qa', 'seguridad'] };
const exigeRevision = (c, t) => modoDe(c) === 'completo' || t.riesgo !== 'bajo';
const modeloDe = (c, t, y) => ESCALERA[(modoDe(c) === 'completo' || t.riesgo !== 'bajo' ? 1 : 0) + (y?.nivel || 0)] || null;
const PUERTAS = { funcionalidad: ['funcional', 'tecnica'], correccion: ['tecnica'] };
const AGENTES_AREA = ['backend', 'frontend', 'flutter', 'devops'];

export class ErrorFabrica extends Error {}
const falla = (m) => { throw new ErrorFabrica(m); };
const ahora = () => new Date().toISOString();
const barra = (p) => p.split(path.sep).join('/');
const sha = (x) => createHash('sha256').update(x).digest('hex');
const leer = (f) => fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
const leerJson = (f) => {
  try { return JSON.parse(leer(f)); } catch (e) { return falla(`${barra(f)} no es JSON válido: ${e.message}`); }
};
const escribirJson = (f, d) => {
  fs.mkdirSync(path.dirname(f), { recursive: true });
  const tmp = `${f}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(d, null, 2) + '\n');
  fs.renameSync(tmp, f);
};

// ---------- repositorio ----------
export function raiz(desde = process.cwd()) {
  let d = path.resolve(desde);
  for (;;) {
    if (fs.existsSync(path.join(d, '.fabrica', 'config.json'))) return d;
    const p = path.dirname(d);
    if (p === d) return null;
    d = p;
  }
}
function git(r, args, { ok = false } = {}) {
  const x = spawnSync('git', args, { cwd: r, encoding: 'utf8', maxBuffer: 1 << 28 });
  if (x.status !== 0 && !ok) falla(`git ${args.slice(0, 2).join(' ')} falló: ${(x.stderr || x.error?.message || '').trim()}`);
  return x.status === 0 ? x.stdout : null;
}
export const ramaActual = (r) => (git(r, ['symbolic-ref', '--short', 'HEAD'], { ok: true }) || '').trim();
export const config = (r) => leerJson(path.join(r, '.fabrica', 'config.json'));
const dirTrabajo = (r, id) => path.join(r, '.fabrica', 'trabajos', id);
const listaTrabajos = (r) => {
  const d = path.join(r, '.fabrica', 'trabajos');
  return fs.existsSync(d) ? fs.readdirSync(d).filter((x) => /^\d{3}-/.test(x) && fs.existsSync(path.join(d, x, 'estado.json'))).sort() : [];
};
export function trabajoActivo(r, pedido) {
  const todos = listaTrabajos(r);
  if (pedido) {
    return todos.find((t) => t === pedido || t.startsWith(String(pedido).padStart(3, '0') + '-')) || falla(`No existe el trabajo ${pedido}. Hay: ${todos.join(', ') || 'ninguno'}`);
  }
  const rama = process.env.GITHUB_HEAD_REF || ramaActual(r);
  const m = /^fabrica\/(.+)$/.exec(rama);
  return m && todos.includes(m[1]) ? m[1] : null;
}
const exigirTrabajo = (r, o) => trabajoActivo(r, o.trabajo) || falla('No hay un trabajo activo en esta rama. Cambia a una rama fabrica/NNN-nombre, usa --trabajo NNN, o crea uno con /fabrica:especificar.');
export const estadoDe = (r, id) => leerJson(path.join(dirTrabajo(r, id), 'estado.json'));

// Varios agentes pueden escribir a la vez: el estado se cambia siempre bajo candado.
function mutar(r, id, fn) {
  const candado = path.join(dirTrabajo(r, id), '.candado');
  const limite = Date.now() + 15000;
  for (;;) {
    try { fs.mkdirSync(candado); break; } catch (e) {
      if (e.code !== 'EEXIST') throw e;
      try { if (Date.now() - fs.statSync(candado).mtimeMs > 30000) { fs.rmdirSync(candado); continue; } } catch { continue; }
      if (Date.now() > limite) falla('El estado está ocupado por otro proceso. Intenta de nuevo.');
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 50);
    }
  }
  try {
    const e = estadoDe(r, id);
    const res = fn(e);
    escribirJson(path.join(dirTrabajo(r, id), 'estado.json'), e);
    return res;
  } finally { fs.rmdirSync(candado); }
}

// ---------- huellas ----------
const EXCLUIDOS = /^(\.fabrica|\.claude|docs)\//;
function archivos(r, rutas) {
  const out = git(r, ['ls-files', '-co', '--exclude-standard', '-z', '--', ...rutas]);
  return [...new Set(out.split('\0').filter(Boolean))].filter((f) => !EXCLUIDOS.test(f) && f !== 'CLAUDE.md').sort();
}
function huellas(r, rutas) {
  const m = new Map();
  for (const f of archivos(r, rutas)) {
    const abs = path.join(r, f);
    if (!fs.existsSync(abs) || !fs.statSync(abs).isFile()) continue;
    let b = fs.readFileSync(abs);
    if (!b.includes(0)) b = Buffer.from(b.toString('latin1').replace(/\r\n/g, '\n'), 'latin1'); // mismo valor en Windows y Linux
    m.set(f, sha(b));
  }
  return m;
}
const resumir = (m) => sha([...m].map(([f, h]) => `${f}:${h}`).join('\n')).slice(0, 16);
export const huella = (r, rutas) => resumir(huellas(r, rutas));
const rutasDe = (a) => (a.rutas?.length ? a.rutas : [a.directorio || '.']);
const rutasTodas = (c) => [...new Set([...Object.values(c.areas || {}).flatMap(rutasDe), ...(c.compartidas || []), ...(c.e2e?.rutas || [])])];
const existentes = (r, rutas) => rutas.filter((x) => fs.existsSync(path.join(r, x)));
const huellaTodo = (r, c) => huella(r, existentes(r, rutasTodas(c)));

function huellaPuerta(r, id, puerta) {
  const d = dirTrabajo(r, id);
  const t = (n) => (fs.existsSync(path.join(d, n)) ? leer(path.join(d, n)) : '');
  if (puerta === 'funcional') return sha(t('especificacion.md')).slice(0, 16);
  const c = config(r);
  if (puerta === 'tecnica') return sha([t('especificacion.md'), t('plan.md'), t('tareas.json'), JSON.stringify([c.areas, c.e2e, c.compartidas, modoDe(c)])].join('\0')).slice(0, 16);
  return huellaTodo(r, c);
}
export function puertaValida(r, id, e, puerta) {
  const a = e.aprobaciones?.[puerta];
  if (!a) return { ok: false, motivo: 'pendiente' };
  return a.huella === huellaPuerta(r, id, puerta) ? { ok: true } : { ok: false, motivo: 'el contenido cambió después de aprobarse' };
}
export const puedeCodificar = (r, id, e) => (PUERTAS[e.tipo] || PUERTAS.funcionalidad).every((p) => puertaValida(r, id, e, p).ok);

// ---------- especificación ----------
const RE_CA = /^\s*[-*]\s+\*\*(CA-\d{3}-\d{2,3})\*\*\s*(?:\((RF-\d{2,3})\))?\s*:?\s*(.*)$/;
const VAGAS = /\b(r[aá]pid[oa]s?|f[aá]cil(?:mente)?|intuitiv[oa]s?|amigables?|etc\.?|adecuad[oa]s?|robust[oa]s?|eficientes?|user-friendly)\b/i;
const criterios = (texto) => texto.split('\n').map((l) => RE_CA.exec(l)).filter(Boolean).map((m) => ({ id: m[1], rf: m[2], texto: m[3] }));
function secciones(t) {
  const s = {}; let k = null;
  for (const l of t.split('\n')) {
    const m = /^##\s+(?:\d+[.)]\s*)?(.+?)\s*$/.exec(l);
    if (m) { k = m[1].toLowerCase(); s[k] = ''; } else if (k) s[k] += l + '\n';
  }
  return s;
}
const SECCIONES = {
  funcionalidad: ['objetivo', 'usuarios y permisos', 'requisitos', 'criterios de aceptación', 'datos y reglas de negocio', 'textos, estados vacíos y errores', 'fuera de alcance'],
  correccion: ['problema', 'causa raíz', 'criterios de aceptación'],
};
function revisarSpec(r, id) {
  const e = estadoDe(r, id); const err = []; const avisos = [];
  const f = path.join(dirTrabajo(r, id), 'especificacion.md');
  if (!fs.existsSync(f)) return { err: ['Falta especificacion.md'], avisos, cas: [] };
  const t = leer(f); const s = secciones(t);
  for (const n of SECCIONES[e.tipo]) {
    if (!(n in s)) err.push(`Falta la sección "## ${n}"`);
    else if (!s[n].trim()) err.push(`La sección "${n}" está vacía (si no aplica, escribe por qué)`);
  }
  t.split('\n').forEach((l, i) => { if (/\[ACLARAR|<COMPLETAR/.test(l)) err.push(`Línea ${i + 1}: queda algo sin resolver: ${l.trim().slice(0, 90)}`); });
  const cas = criterios(t); const vistos = new Set();
  if (!cas.length) err.push(`No hay criterios de aceptación con el formato "- **CA-${e.numero}-01** (RF-01): DADO ... CUANDO ... ENTONCES ..."`);
  for (const c of cas) {
    if (vistos.has(c.id)) err.push(`${c.id} está repetido`);
    vistos.add(c.id);
    if (!c.id.startsWith(`CA-${e.numero}-`)) err.push(`${c.id} debe empezar con CA-${e.numero}-`);
    if (!/\bCUANDO\b/.test(c.texto) || !/\bENTONCES\b/.test(c.texto)) err.push(`${c.id} debe tener CUANDO y ENTONCES en la misma línea`);
    const v = VAGAS.exec(c.texto); if (v) err.push(`${c.id} usa una palabra que no se puede probar: "${v[0]}"`);
  }
  if (e.tipo === 'funcionalidad') {
    const rfs = new Set([...(s.requisitos || '').matchAll(/\*\*(RF-\d{2,3})\*\*/g)].map((m) => m[1]));
    if (!rfs.size) err.push('No hay requisitos con el formato "- **RF-01**: ..."');
    for (const rf of rfs) if (!cas.some((c) => c.rf === rf)) err.push(`${rf} no tiene ningún criterio de aceptación`);
    for (const c of cas) if (!c.rf || !rfs.has(c.rf)) err.push(`${c.id} no está ligado a un requisito existente`);
    if (cas.length > 40) avisos.push(`${cas.length} criterios es mucho para un solo trabajo. Conviene dividirlo.`);
  }
  return { err, avisos, cas };
}

// ---------- plan ----------
const TRIVIAL = /^\s*(true|:|exit 0|echo\b.*)\s*$|\|\|\s*(true|exit 0|:|echo\b)|--passWithNoTests|--no-?fail\b/i;
const tareasDe = (r, id) => {
  const f = path.join(dirTrabajo(r, id), 'tareas.json');
  return fs.existsSync(f) ? leerJson(f).tareas || [] : [];
};
function revisarPlan(r, id) {
  const e = estadoDe(r, id); const c = config(r); const err = []; const avisos = [];
  const { cas, err: es } = revisarSpec(r, id);
  if (es.length) err.push('La especificación tiene errores; corre validar-spec');
  const p = path.join(dirTrabajo(r, id), 'plan.md');
  if (e.tipo === 'funcionalidad') {
    if (!fs.existsSync(p)) err.push('Falta plan.md');
    else if (/\[ACLARAR|<COMPLETAR/.test(leer(p))) err.push('plan.md tiene puntos sin resolver');
  }
  const textoPlan = fs.existsSync(p) ? leer(p) : '';
  const ts = tareasDe(r, id); const ids = new Set(ts.map((t) => t.id));
  if (!ts.length) err.push('tareas.json no tiene tareas');
  if (ids.size !== ts.length) err.push('Hay ids de tarea repetidos');
  const cubiertos = new Set();
  for (const t of ts) {
    const q = t.id || '(sin id)';
    if (!/^T-\d{3}$/.test(t.id || '')) err.push(`${q}: el id debe ser T-001`);
    if (!t.titulo) err.push(`${q}: falta titulo`);
    if (!t.descripcion || t.descripcion.length < 40) err.push(`${q}: la descripcion debe bastar para trabajar sin preguntar`);
    if (!['alto', 'bajo'].includes(t.riesgo)) err.push(`${q}: falta "riesgo": "alto" o "bajo"`);
    else if (t.riesgo === 'bajo' && DELICADO.test(`${t.titulo} ${t.descripcion}`)) avisos.push(`${q}: dice riesgo bajo pero toca algo delicado ("${DELICADO.exec(`${t.titulo} ${t.descripcion}`)[0]}"). Confírmalo al aprobar.`);
    for (const h of t.plan || []) if (!seccionPlan(textoPlan, h)) err.push(`${q}: plan.md no tiene un título que contenga "${h}"`);
    const a = c.areas?.[t.area];
    if (!a) err.push(`${q}: el área "${t.area}" no existe en .fabrica/config.json`);
    if (!Array.isArray(t.archivos) || !t.archivos.length) err.push(`${q}: falta archivos`);
    if (!Array.isArray(t.listo_cuando) || !t.listo_cuando.length) err.push(`${q}: falta listo_cuando`);
    for (const d of t.depende_de || []) if (!ids.has(d)) err.push(`${q}: depende de ${d}, que no existe`);
    for (const x of t.cubre || []) { cubiertos.add(x); if (!cas.some((k) => k.id === x)) err.push(`${q}: cubre ${x}, que no existe`); }
    if (!(t.cubre || []).length && t.tipo !== 'base') err.push(`${q}: no cubre ningún criterio. Si es andamiaje, pon "tipo": "base"`);
    if ((t.cubre || []).length > 8) avisos.push(`${q}: cubre ${t.cubre.length} criterios. Conviene dividirla.`);
  }
  if (ts.length > 8) avisos.push(`${ts.length} tareas. Cada una arranca un agente desde cero: junta las que tocan los mismos archivos.`);
  for (const k of cas) if (!cubiertos.has(k.id)) err.push(`Ninguna tarea cubre ${k.id}`);
  const color = {}; const porId = Object.fromEntries(ts.map((t) => [t.id, t]));
  const dfs = (n) => { color[n] = 1; for (const d of porId[n]?.depende_de || []) { if (color[d] === 1) return true; if (!color[d] && dfs(d)) return true; } color[n] = 2; return false; };
  if (ts.some((t) => !color[t.id] && dfs(t.id))) err.push('Las dependencias forman un ciclo');
  for (const n of new Set(ts.map((t) => t.area))) {
    const a = c.areas?.[n]; if (!a) continue;
    if (!AGENTES_AREA.includes(a.agente)) err.push(`Área ${n}: agente debe ser uno de ${AGENTES_AREA.join(', ')}`);
    if (!a.comandos?.pruebas) err.push(`Área ${n}: falta el comando "pruebas"`);
    for (const [k, v] of Object.entries(a.comandos || {})) if (TRIVIAL.test(v)) err.push(`Área ${n}: el comando "${k}" no verifica nada: ${v}`);
  }
  if (c.e2e?.comando && TRIVIAL.test(c.e2e.comando)) err.push('El comando e2e no verifica nada');
  return { err, avisos, cas, ts };
}

// Devuelve la parte del plan cuyo título contiene el texto pedido, hasta el siguiente título del mismo nivel.
function seccionPlan(t, busca) {
  const l = t.split('\n'); const i = l.findIndex((x) => /^#{2,4}\s/.test(x) && x.toLowerCase().includes(String(busca).toLowerCase())); if (i < 0) return '';
  const n = /^#+/.exec(l[i])[0].length; const j = l.findIndex((x, k) => k > i && /^#+\s/.test(x) && /^#+/.exec(x)[0].length <= n);
  return l.slice(i, j < 0 ? undefined : j).join('\n').trim();
}

// ---------- gasto ----------
export function sumarUso(archivo) {
  const porId = new Map(); if (!archivo || !fs.existsSync(archivo)) return null;
  for (const l of fs.readFileSync(archivo, 'utf8').split('\n')) {
    if (!l.includes('"usage"')) continue;
    try { const m = JSON.parse(l).message; if (m?.usage && m.id) porId.set(m.id, m); } catch { /* línea a medio escribir */ }
  }
  const s = { tokens: 0, salida: 0, usd: 0, modelos: {} };
  for (const { usage: u, model = '' } of porId.values()) {
    const cr = u.cache_read_input_tokens || 0; const cw = u.cache_creation_input_tokens || 0; const h1 = u.cache_creation?.ephemeral_1h_input_tokens || 0; const e = u.input_tokens || 0; const o = u.output_tokens || 0;
    let fam = Object.keys(PRECIOS).find((k) => model.includes(k)); if (!fam) { if (!(e + cw + cr + o)) continue; fam = 'opus'; }
    const p = PRECIOS[fam === 'haiku' && e + cw + cr > 100000 ? 'haiku_largo' : fam];
    const usd = (e * p[0] + o * p[1] + (cw - h1) * p[2] + h1 * p[3] + cr * p[4]) / 1e6;
    s.tokens += e + cw + cr + o; s.salida += o; s.usd += usd; s.modelos[fam] = (s.modelos[fam] || 0) + usd;
  }
  return s;
}
const dirGasto = (r) => path.join(r, '.fabrica', 'registro', 'gasto');
const gastos = (r) => (fs.existsSync(dirGasto(r)) ? fs.readdirSync(dirGasto(r)).filter((x) => x.endsWith('.json')).map((x) => leerJson(path.join(dirGasto(r), x))) : []);
export function anotarGasto(r, { clave, sesion, rol, trabajo, uso }) {
  if (!uso || !uso.tokens) return;
  if (sesion) for (const g of gastos(r)) if (g.sesion === sesion && g.trabajo !== trabajo) { uso.usd -= g.usd; uso.tokens -= g.tokens; } // la misma conversación pudo servir a otro trabajo
  escribirJson(path.join(dirGasto(r), `${`${clave}-${trabajo}`.replace(/[^\w-]/g, '_')}.json`), { sesion, rol, trabajo, tokens: Math.max(0, uso.tokens), usd: Math.max(0, uso.usd), modelos: uso.modelos, fecha: ahora() });
}
const gastoDe = (r, id) => gastos(r).filter((g) => g.trabajo === id).reduce((a, g) => a + g.usd, 0);
const topeDe = (r) => Number(config(r).limite_usd) || 0;

// ---------- pruebas y trazabilidad ----------
const ES_PRUEBA = /(\.(spec|test|e2e-spec|cy)\.[cm]?[jt]sx?$)|(_test\.(dart|py|go)$)|((^|\/)test_[^/]+\.py$)|((^|\/)(e2e|integration_test)\/.+\.(ts|js|tsx|dart|py)$)/;
export const esPrueba = (f) => ES_PRUEBA.test(barra(f));
const SALTADA = /\b(?:it|test|describe)\.(?:skip|only|todo|fixme)\b|\b(?:xit|xdescribe|xtest|fit|fdescribe)\s*\(|\bskip:\s*(?:true|['"])|@pytest\.mark\.skip/;
function pruebasEn(r, rutas) {
  const mapa = {}; const saltadas = [];
  for (const f of archivos(r, existentes(r, rutas).length ? existentes(r, rutas) : ['.fabrica-vacio'])) {
    if (!esPrueba(f) || !fs.existsSync(path.join(r, f))) continue;
    leer(path.join(r, f)).split('\n').forEach((l, i) => {
      if (SALTADA.test(l)) saltadas.push(`${f}:${i + 1}`);
      if (/^\s*(\/\/|\*|#)/.test(l)) return; // un comentario no prueba nada
      for (const m of l.matchAll(/CA-\d{3}-\d{2,3}/g)) (mapa[m[0]] ||= new Set()).add(f);
    });
  }
  return { mapa, saltadas };
}

function correr(r, dir, nombre, comando, registro) {
  const t0 = Date.now();
  const x = spawnSync(comando, { cwd: path.join(r, dir || '.'), shell: true, encoding: 'utf8', maxBuffer: 1 << 28, env: { ...process.env, CI: '1', FORCE_COLOR: '0' }, timeout: 30 * 60000 });
  const salida = `${x.stdout || ''}${x.stderr || ''}${x.error ? `\n${x.error.message}` : ''}`;
  fs.appendFileSync(registro, `\n===== ${nombre}: ${comando} (código ${x.status}) =====\n${salida}`);
  const ok = x.status === 0; const seg = Math.round((Date.now() - t0) / 100) / 10;
  console.log(`${ok ? 'OK   ' : 'FALLA'} ${nombre} (${seg}s): ${comando}`);
  if (!ok) console.log(salida.trim().split('\n').slice(-40).map((l) => l.slice(0, 300)).join('\n'));
  return { nombre, comando, ok, segundos: seg };
}
function nuevoRegistro(r, n) {
  const d = path.join(r, '.fabrica', 'registro'); fs.mkdirSync(d, { recursive: true });
  const f = path.join(d, `${ahora().replace(/[:.]/g, '-')}-${n}.log`); fs.writeFileSync(f, ''); return f;
}
function verificarArea(r, c, n, cas, { quieto = false } = {}) {
  const a = c.areas[n] || falla(`El área ${n} no existe`);
  const rutas = existentes(r, rutasDe(a));
  if (!rutas.length) falla(`Las rutas del área ${n} todavía no existen: ${rutasDe(a).join(', ')}`);
  const reg = nuevoRegistro(r, n); const antes = huellas(r, rutas); const comandos = [];
  for (const [k, v] of Object.entries(a.comandos || {})) comandos.push(correr(r, a.directorio, `${n}/${k}`, v, reg));
  const problemas = comandos.filter((x) => !x.ok).map((x) => `${x.nombre} falló`);
  const { mapa, saltadas } = pruebasEn(r, rutas);
  for (const x of cas) if (!mapa[x]) problemas.push(`Ninguna prueba del área ${n} menciona ${x} en su nombre`);
  if (saltadas.length) problemas.push(`Hay pruebas saltadas o aisladas (skip, only, todo): ${saltadas.join(', ')}`);
  const despues = huellas(r, rutas);
  const cambiados = [...new Set([...antes.keys(), ...despues.keys()])].filter((f) => antes.get(f) !== despues.get(f));
  if (cambiados.length) problemas.push(`La verificación modificó archivos (${cambiados.slice(0, 5).join(', ')}). Si son generados, agrégalos a .gitignore; si no, vuelve a verificar`);
  if (!quieto) problemas.forEach((p) => console.log(`FALLA ${p}`));
  return { ok: !problemas.length, huella: resumir(despues), fecha: ahora(), comandos, problemas, registro: barra(path.relative(r, reg)) };
}

const SECRETOS = [
  [/AKIA[0-9A-Z]{16}/, 'clave de AWS'], [/sk-ant-[A-Za-z0-9_-]{20,}/, 'clave de Anthropic'], [/\bsk-(?:proj-)?[A-Za-z0-9_-]{32,}/, 'clave de OpenAI'],
  [/\bgh[pousr]_[A-Za-z0-9]{30,}/, 'token de GitHub'], [/\bEAA[A-Za-z0-9]{60,}/, 'token de Meta/WhatsApp'], [/\bAIza[0-9A-Za-z_-]{35}/, 'clave de Google'],
  [/\bxox[bpars]-[A-Za-z0-9-]{20,}/, 'token de Slack'], [/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/, 'clave privada'],
  [/\b(?:postgres(?:ql)?|mysql|mongodb(?:\+srv)?|redis):\/\/[^:\s/]+:[^@\s$<{]+@(?!localhost|127\.0\.0\.1|postgres[:/]|db[:/])[^\s'"]+/, 'cadena de conexión con contraseña'],
];
export const esEnv = (f) => { const b = path.basename(barra(f)).toLowerCase(); return /^\.env(\..+)?$/.test(b) && !/(example|ejemplo|sample|template|test)$/.test(b); };
function escanear(r) {
  const hallazgos = [];
  for (const f of (git(r, ['ls-files', '-co', '--exclude-standard', '-z']) || '').split('\0').filter(Boolean)) {
    const abs = path.join(r, f);
    if (esEnv(f)) { hallazgos.push(`${f}: archivo de entorno que git no ignora`); continue; }
    if (/(^|\/)(node_modules|build|dist)\/|\.(png|jpe?g|gif|webp|ico|pdf|zip|woff2?|ttf|mp[34])$/i.test(f)) continue;
    if (!fs.existsSync(abs) || !fs.statSync(abs).isFile() || fs.statSync(abs).size > 2e6) continue;
    leer(abs).split('\n').forEach((l, i) => { for (const [re, n] of SECRETOS) if (re.test(l)) hallazgos.push(`${f}:${i + 1}: posible ${n}`); });
  }
  return hallazgos;
}

// ---------- detección de tecnología ----------
function detectar(r) {
  const areas = {}; let gestorRaiz = null;
  const gestor = (d) => (fs.existsSync(path.join(d, 'pnpm-lock.yaml')) ? 'pnpm' : fs.existsSync(path.join(d, 'yarn.lock')) ? 'yarn' : fs.existsSync(path.join(d, 'package-lock.json')) ? 'npm' : null);
  gestorRaiz = gestor(r);
  const mirar = (rel) => {
    const d = path.join(r, rel);
    if (fs.existsSync(path.join(d, 'pubspec.yaml')) && /\bflutter\s*:/.test(leer(path.join(d, 'pubspec.yaml')))) {
      return { agente: 'flutter', tecnologia: 'Flutter', preparar: 'flutter pub get', comandos: { formato: 'dart format --output=none --set-exit-if-changed lib test', lint: 'flutter analyze', pruebas: 'flutter test' } };
    }
    if (!fs.existsSync(path.join(d, 'package.json'))) return null;
    const p = leerJson(path.join(d, 'package.json')); const deps = { ...p.dependencies, ...p.devDependencies }; const s = p.scripts || {};
    const g = gestor(d) || gestorRaiz || 'npm'; const run = (x) => (g === 'npm' ? `npm run ${x}` : `${g} ${x}`);
    let agente; let tecnologia;
    if (deps.next) [agente, tecnologia] = ['frontend', deps['@prisma/client'] ? 'Next.js con Prisma (web y API en la misma app)' : 'Next.js'];
    else if (deps['@nestjs/core']) [agente, tecnologia] = ['backend', 'NestJS'];
    else if (deps.express || deps.fastify) [agente, tecnologia] = ['backend', deps.express ? 'Express' : 'Fastify'];
    else if (deps.react || deps.vue || deps.vite) [agente, tecnologia] = ['frontend', deps.react ? 'React' : 'Vue/Vite'];
    else return null;
    const comandos = {};
    if (s.lint) comandos.lint = run('lint');
    if (s.typecheck) comandos.tipos = run('typecheck'); else if (deps.typescript) comandos.tipos = g === 'npm' ? 'npx tsc --noEmit' : `${g} exec tsc --noEmit`;
    if (s.test && !/no test specified/.test(s.test)) comandos.pruebas = g === 'npm' ? 'npm test' : `${g} test`;
    if (s.build) comandos.build = run('build');
    return { agente, tecnologia, preparar: g === 'npm' ? (gestor(d) ? 'npm ci' : 'npm install') : `${g} install --frozen-lockfile`, comandos };
  };
  const candidatos = ['.'];
  const baja = (rel, n) => {
    for (const x of fs.readdirSync(path.join(r, rel), { withFileTypes: true })) {
      if (!x.isDirectory() || /^(\.|node_modules$|build$|dist$|android$|ios$)/.test(x.name)) continue;
      const q = rel === '.' ? x.name : `${rel}/${x.name}`; candidatos.push(q); if (n > 1) baja(q, n - 1);
    }
  };
  baja('.', 2);
  for (const q of candidatos) {
    const a = mirar(q); if (!a) continue;
    let n = q === '.' ? a.agente : path.basename(q); if (areas[n]) n = q.replace(/\//g, '-');
    areas[n] = { directorio: q, rutas: [q], ...a };
    if (q === '.') break;
  }
  return areas;
}

// ---------- comandos ----------
const aca = path.dirname(fileURLToPath(import.meta.url));
const plantilla = (n) => {
  const f = [path.join(aca, '..', 'plantillas', n), path.join(aca, 'plantillas', n)].find(fs.existsSync);
  return f ? leer(f) : falla(`No encuentro la plantilla ${n}. Escribe /fabrica:iniciar en Claude Code para reinstalar.`);
};
const guardarCommit = (r, rutas, msg) => {
  const v = rutas.filter((x) => fs.existsSync(path.join(r, x)) || (git(r, ['ls-files', '--', x], { ok: true }) || '').trim());
  if (!v.length) return null;
  git(r, ['add', '-A', '--', ...v]);
  if (git(r, ['diff', '--cached', '--quiet', '--', ...v], { ok: true }) !== null) return null;
  git(r, ['commit', '-m', msg, '--', ...v]);
  return git(r, ['rev-parse', '--short', 'HEAD']).trim();
};
const carpeta = (id) => `.fabrica/trabajos/${id}`;

const cmd = {
  iniciar(o) {
    if (path.basename(path.dirname(aca)) === '.fabrica') falla('La instalación se hace desde el plugin. En Claude Code escribe /fabrica:iniciar');
    let r = git(process.cwd(), ['rev-parse', '--show-toplevel'], { ok: true })?.trim();
    if (!r) { git(process.cwd(), ['init', '-b', 'main']); r = process.cwd(); }
    const f = path.join(r, '.fabrica', 'config.json'); const hecho = [];
    const poner = (rel, t, pisar = false) => {
      const d = path.join(r, rel); if (fs.existsSync(d) && !pisar) return;
      fs.mkdirSync(path.dirname(d), { recursive: true }); fs.writeFileSync(d, t); hecho.push(rel);
    };
    if (!fs.existsSync(f)) {
      const base = ramaActual(r) || 'main';
      escribirJson(f, {
        proyecto: path.basename(r), rama_base: /^fabrica\//.test(base) ? 'main' : base, ramas_protegidas: ['main', 'master', 'production'],
        aprobadores: { funcional: [], tecnica: [], produccion: [] }, areas: detectar(r), compartidas: [],
        modo: 'economico', limite_usd: 10, e2e: { comando: '', rutas: [] },
        despliegue: { staging: { webhook_env: 'DESPLIEGUE_STAGING', token_env: 'DESPLIEGUE_TOKEN', salud: '' }, produccion: { webhook_env: 'DESPLIEGUE_PRODUCCION', token_env: 'DESPLIEGUE_TOKEN', salud: '' } },
      });
      hecho.push('.fabrica/config.json');
    }
    // El motor viaja dentro del proyecto para que GitHub Actions use exactamente las mismas reglas.
    poner('.fabrica/bin/fabrica.mjs', leer(fileURLToPath(import.meta.url)), true);
    for (const n of ['especificacion.md', 'correccion.md', 'plan.md']) poner(`.fabrica/bin/plantillas/${n}`, plantilla(n), true);
    poner('.fabrica/principios.md', plantilla('principios.md'));
    poner('.fabrica/.gitignore', 'registro/\n.candado\n*.tmp\n');
    if (o['con-github']) poner('.github/workflows/fabrica.yml', plantilla('ci.yml'));
    const cl = path.join(r, 'CLAUDE.md'); const t = fs.existsSync(cl) ? leer(cl) : '';
    if (!t.includes('<!-- fabrica -->')) { fs.writeFileSync(cl, `${t}${t ? '\n' : ''}${plantilla('CLAUDE.md')}`); hecho.push('CLAUDE.md'); }
    const sf = path.join(r, '.claude', 'settings.json'); const s = fs.existsSync(sf) ? leerJson(sf) : {}; const previo = JSON.stringify(s);
    s.permissions ||= {}; s.permissions.allow = [...new Set([...(s.permissions.allow || []), 'Bash(node .fabrica/bin/fabrica.mjs *)'])];
    s.permissions.deny = [...new Set([...(s.permissions.deny || []), 'Read(./.env)', 'Read(./**/.env)'])];
    s.extraKnownMarketplaces = { ...s.extraKnownMarketplaces, agentes: { source: { source: 'github', repo: 'jonathanSCM/TESTAGENTES' } } };
    s.enabledPlugins = { ...s.enabledPlugins, 'fabrica@agentes': true };
    s.env = { BASH_MAX_OUTPUT_LENGTH: '12000', ...s.env }; // las salidas largas se pagan en cada turno siguiente
    if (JSON.stringify(s) !== previo) { escribirJson(sf, s); hecho.push('.claude/settings.json'); }
    const gi = path.join(r, '.gitignore'); const g = fs.existsSync(gi) ? leer(gi) : ''; const lineas = g.split('\n').map((x) => x.trim());
    const faltan = ['node_modules/', '.env', '.env.*', '!.env.example', '!.env.test'].filter((x) => !lineas.includes(x) && !lineas.includes(x.replace(/\/$/, '')));
    if (faltan.length) { fs.writeFileSync(gi, `${g}${g && !g.endsWith('\n') ? '\n' : ''}${faltan.join('\n')}\n`); hecho.push('.gitignore'); }
    if (git(r, ['rev-parse', 'HEAD'], { ok: true }) === null) { // una rama de trabajo necesita una base
      guardarCommit(r, ['.fabrica', '.github', '.claude', 'CLAUDE.md', '.gitignore'], 'chore: instala la fábrica'); hecho.push('(primer commit)');
    }
    console.log(hecho.length ? `Listo. Creado o actualizado: ${hecho.join(', ')}` : 'La fábrica ya estaba al día.');
    const a = config(r).areas; console.log(Object.keys(a).length ? `Áreas:\n${Object.entries(a).map(([n, x]) => `  ${n}: ${x.tecnologia || ''} en ${x.directorio} -> agente ${x.agente}; comandos: ${Object.keys(x.comandos || {}).join(', ') || 'NINGUNO'}`).join('\n')}` : 'Sin código todavía: el arquitecto define las áreas en el primer plan.');
  },
  detectar(o, r) { console.log(JSON.stringify(detectar(r), null, 2)); },
  nuevo(o, r) {
    const tipo = o.tipo || 'funcionalidad'; if (!PUERTAS[tipo]) falla('--tipo debe ser funcionalidad o correccion');
    const titulo = o.titulo || falla('Falta --titulo "..."');
    const slug = (o._[0] || titulo).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || falla('El nombre no sirve');
    const c = config(r);
    if (ramaActual(r) !== c.rama_base) falla(`Hay que partir de ${c.rama_base} (estás en ${ramaActual(r) || 'ninguna rama'}).`);
    const usados = [...listaTrabajos(r), ...(git(r, ['branch', '-a', '--format=%(refname:short)'], { ok: true }) || '').split('\n').map((x) => x.split('fabrica/')[1]).filter(Boolean)];
    const numero = String(Math.max(0, ...usados.map((x) => parseInt(x, 10) || 0)) + 1).padStart(3, '0'); const id = `${numero}-${slug}`;
    git(r, ['checkout', '-b', `fabrica/${id}`]);
    const d = dirTrabajo(r, id); fs.mkdirSync(d, { recursive: true });
    escribirJson(path.join(d, 'estado.json'), { id, numero, titulo, tipo, ticket: o.ticket || '', rama: `fabrica/${id}`, base: c.rama_base, creado: ahora(), aprobaciones: {}, tareas: {}, validacion: null, veredictos: {}, despliegues: [] });
    fs.writeFileSync(path.join(d, 'especificacion.md'), plantilla(tipo === 'correccion' ? 'correccion.md' : 'especificacion.md').replaceAll('{{TITULO}}', titulo).replaceAll('{{NUM}}', numero));
    if (tipo === 'funcionalidad') fs.writeFileSync(path.join(d, 'plan.md'), plantilla('plan.md').replaceAll('{{TITULO}}', titulo));
    escribirJson(path.join(d, 'tareas.json'), { tareas: [] });
    console.log(`Trabajo ${id} creado en la rama fabrica/${id}.\nArchivos: ${carpeta(id)}/\nLos criterios de este trabajo se numeran CA-${numero}-01, CA-${numero}-02, ...`);
  },
  'validar-spec'(o, r) { return informar(revisarSpec(r, exigirTrabajo(r, o)), 'Especificación', (x) => `${x.cas.length} criterios`); },
  'validar-plan'(o, r) { return informar(revisarPlan(r, exigirTrabajo(r, o)), 'Plan', (x) => `${x.ts.length} tareas cubren ${x.cas.length} criterios`); },
  aprobar(o, r) {
    const id = exigirTrabajo(r, o); const e = estadoDe(r, id); const c = config(r);
    const p = (o._[0] || '').normalize('NFD').replace(/[\u0300-\u036f]/g, ''); const validas = [...PUERTAS[e.tipo], 'produccion'];
    if (!validas.includes(p)) falla(`Indica qué apruebas: ${validas.join(', ')}. Ejemplo: /fabrica:aprobar ${validas[0]}`);
    const nombre = (git(r, ['config', 'user.name'], { ok: true }) || '').trim(); const email = (git(r, ['config', 'user.email'], { ok: true }) || '').trim();
    if (!email) falla('Configura tu identidad en git: git config user.email "tu@correo"');
    const permitidos = c.aprobadores?.[p] || [];
    if (permitidos.length && !permitidos.map((x) => x.toLowerCase()).includes(email.toLowerCase())) falla(`${email} no puede aprobar "${p}". Pueden: ${permitidos.join(', ')}`);
    if (p === 'tecnica' && e.tipo === 'funcionalidad' && !puertaValida(r, id, e, 'funcional').ok) falla('Primero falta la aprobación funcional vigente.');
    if (p === 'produccion' && !validado(r, id, e).ok) falla(`No se puede aprobar producción: ${validado(r, id, e).motivo}`);
    if (p !== 'produccion') { const x = p === 'funcional' ? revisarSpec(r, id) : revisarPlan(r, id); if (x.err.length) falla(`No se puede aprobar, hay errores:\n- ${x.err.join('\n- ')}`); }
    const h = huellaPuerta(r, id, p);
    mutar(r, id, (x) => { x.aprobaciones[p] = { huella: h, por: o.por || nombre, registrado_por: `${nombre} <${email}>`, fecha: ahora(), nota: o.nota || '' }; });
    guardarCommit(r, [carpeta(id), '.fabrica/config.json'], `chore(${id}): aprobación ${p} de ${o.por || nombre}`);
    console.log(`APROBADO: ${p} de ${id}, por ${o.por || nombre} (${email}).\n${siguientePaso(r, id)}`);
  },
  siguientes(o, r) {
    const id = exigirTrabajo(r, o); const e = estadoDe(r, id); exigirPuertas(r, id, e);
    const c = config(r); const ts = tareasDe(r, id); const est = (t) => e.tareas[t]?.estado || 'pendiente';
    const ocupadas = new Set(ts.filter((t) => est(t.id) === 'en_progreso').map((t) => t.area)); const lote = [];
    for (const t of ts) {
      if (est(t.id) !== 'pendiente' || ocupadas.has(t.area) || !(t.depende_de || []).every((d) => est(d) === 'completa')) continue;
      // Una tarea por área a la vez, y nunca dos áreas que compartan carpetas.
      const choca = [...ocupadas].some((n) => rutasDe(c.areas[n]).some((a) => rutasDe(c.areas[t.area]).some((b) => a === '.' || b === '.' || `${a}/`.startsWith(`${b}/`) || `${b}/`.startsWith(`${a}/`))));
      if (choca) continue;
      ocupadas.add(t.area); lote.push({ id: t.id, titulo: t.titulo, riesgo: t.riesgo, agente: `fabrica:${c.areas[t.area].agente}`, modelo: modeloDe(c, t, e.tareas[t.id]), revision: exigeRevision(c, t) });
    }
    const por = (s) => ts.filter((t) => est(t.id) === s).map((t) => t.id);
    console.log(JSON.stringify({ trabajo: id, modo: modoDe(c), gasto_usd: Number(gastoDe(r, id).toFixed(2)), limite_usd: topeDe(r), listas: lote, en_progreso: ts.filter((t) => est(t.id) === 'en_progreso').map((t) => ({ id: t.id, agente: `fabrica:${c.areas[t.area].agente}`, modelo: modeloDe(c, t, e.tareas[t.id]), revision: exigeRevision(c, t), verificada: !!e.tareas[t.id].evidencia?.ok })), bloqueadas: por('bloqueada'), completas: por('completa').length, total: ts.length }, null, 2));
  },
  empezar(o, r) {
    const { id, t } = tareaPedida(r, o); const e = estadoDe(r, id); exigirPuertas(r, id, e);
    const g = gastoDe(r, id); const tope = topeDe(r); if (tope && g >= tope) falla(`Se alcanzó el límite de gasto de este trabajo: US$ ${g.toFixed(2)} de ${tope}. Una persona decide si sigue, con /fabrica:gasto ${Math.ceil(tope * 1.5)}`);
    for (const d of t.depende_de || []) if (e.tareas[d]?.estado !== 'completa') falla(`${t.id} depende de ${d}, que no está completa`);
    mutar(r, id, (x) => {
      const y = (x.tareas[t.id] ||= { rechazos: 0 }); if (y.estado === 'completa') falla(`${t.id} ya está completa`);
      if (y.estado === 'bloqueada' && !o.desbloquear) falla(`${t.id} está bloqueada: ${y.motivo}. Una persona debe decidir; luego usa --desbloquear`);
      if (o.desbloquear) { y.rechazos = 0; y.fallos = 0; y.nivel = Math.min(y.nivel || 0, 1); }
      delete y.escalar;
      y.estado = 'en_progreso'; y.inicio ||= ahora(); delete y.motivo;
    });
    const c = config(r); console.log(`${t.id} en progreso. Agente: fabrica:${c.areas[t.area].agente}. Modelo: ${modeloDe(c, t, estadoDe(r, id).tareas[t.id]) || 'opus'}.`);
  },
  verificar(o, r) {
    const c = config(r);
    if (o.area) return verificarArea(r, c, o.area, []).ok ? 0 : 1;
    const { id, t } = tareaPedida(r, o); const e = estadoDe(r, id); exigirPuertas(r, id, e);
    if (e.tareas[t.id]?.estado !== 'en_progreso') falla(`${t.id} no está en progreso. Usa: empezar ${t.id}`);
    const ev = verificarArea(r, c, t.area, t.cubre || []);
    const s = mutar(r, id, (x) => {
      const y = x.tareas[t.id]; y.evidencia = ev; if (ev.ok) return '';
      y.fallos = (y.fallos || 0) + 1; if (y.fallos % FALLOS_POR_INTENTO) return '';
      y.nivel = (y.nivel || 0) + 1; const m = modeloDe(c, t, y); y.escalar = true; // insistir con el mismo modelo solo gasta
      if (!m) { y.estado = 'bloqueada'; y.motivo = `${y.fallos} verificaciones fallidas, incluso con el modelo más fuerte`; return 'DETENTE: la tarea queda bloqueada y decide una persona. Entrega tu informe.'; }
      return `DETENTE: ${y.fallos} fallos. Entrega ahora tu informe con lo que intentaste y tu hipótesis; seguirá el modelo ${m}.`;
    });
    console.log(ev.ok ? `EVIDENCIA GUARDADA: ${t.id} verificada (${ev.huella}). ${exigeRevision(c, t) ? 'Falta la revisión.' : 'Riesgo bajo: se revisa junto con todo al final.'}` : `${t.id} NO pasa la verificación. Registro completo: ${ev.registro}${s ? `\n${s}` : ''}`);
    return ev.ok ? 0 : 1;
  },
  revision(o, r) {
    const { id, t } = tareaPedida(r, o); const c = config(r); const v = o._[1];
    if (!['aprobada', 'rechazada'].includes(v)) falla('Uso: revision T-001 aprobada|rechazada --informe "..."');
    const informe = String(o.informe || ''); if (informe.length < 40) falla('Falta --informe con lo que revisaste y lo que encontraste (mínimo 40 caracteres)');
    const y = estadoDe(r, id).tareas[t.id]; const h = huella(r, existentes(r, rutasDe(c.areas[t.area])));
    if (y?.estado !== 'en_progreso') falla(`${t.id} no está en progreso`);
    if (!y.evidencia?.ok || y.evidencia.huella !== h) falla(`${t.id} no tiene una verificación vigente en verde. Primero: verificar ${t.id}`);
    const b = mutar(r, id, (x) => {
      const z = x.tareas[t.id]; z.revision = { veredicto: v, huella: h, fecha: ahora(), informe };
      if (v === 'rechazada') { z.rechazos = (z.rechazos || 0) + 1; if (modeloDe(c, t, z) === 'haiku') z.nivel = (z.nivel || 0) + 1; if (z.rechazos >= MAX_RECHAZOS) { z.estado = 'bloqueada'; z.motivo = `rechazada ${MAX_RECHAZOS} veces por el revisor`; return true; } }
      return false;
    });
    console.log(b ? `${t.id} BLOQUEADA: ${MAX_RECHAZOS} rechazos. Tiene que decidir una persona.` : `Revisión de ${t.id}: ${v}.`);
  },
  completar(o, r) {
    const { id, t } = tareaPedida(r, o); const c = config(r); const e = estadoDe(r, id); exigirPuertas(r, id, e);
    const y = e.tareas[t.id]; const rutas = existentes(r, rutasDe(c.areas[t.area])); const h = huella(r, rutas);
    if (y?.estado !== 'en_progreso') falla(`${t.id} no está en progreso`);
    if (!y.evidencia?.ok) falla(`${t.id} no tiene verificación en verde`);
    if (y.evidencia.huella !== h) falla(`El código de ${t.id} cambió después de verificarse. Vuelve a verificar y a revisar.`);
    if (exigeRevision(c, t) && (y.revision?.veredicto !== 'aprobada' || y.revision.huella !== h)) falla(`${t.id} no tiene la aprobación del revisor sobre este código`);
    mutar(r, id, (x) => { x.tareas[t.id].estado = 'completa'; x.tareas[t.id].fin = ahora(); });
    const extra = ['package.json', 'package-lock.json', 'pnpm-lock.yaml', 'yarn.lock', 'pnpm-workspace.yaml', '.gitignore', ...(c.compartidas || []), ...(t.archivos || []).filter((x) => !/[*?]/.test(x))];
    const k = guardarCommit(r, [...new Set([...rutas, ...extra, carpeta(id)])], `feat(${t.area}): ${t.titulo} [${t.id}]\n\nTrabajo: ${id}\nCriterios: ${(t.cubre || []).join(', ') || 'andamiaje'}`);
    const sobra = (git(r, ['status', '--porcelain', '-uall'], { ok: true }) || '').split('\n').filter(Boolean).map((x) => x.slice(3));
    console.log(`${t.id} completa${k ? ` (commit ${k})` : ''}.${sobra.length ? `\nAVISO: quedan cambios fuera de esta tarea: ${sobra.slice(0, 8).join(', ')}` : ''}`);
  },
  reabrir(o, r) {
    const { id, t } = tareaPedida(r, o); const m = o.motivo || falla('Falta --motivo "..." con el defecto encontrado');
    mutar(r, id, (x) => { const y = x.tareas[t.id]; if (y?.estado !== 'completa') falla(`${t.id} no está completa`); y.estado = 'en_progreso'; y.motivo_reapertura = m; delete y.evidencia; delete y.revision; });
    console.log(`${t.id} reabierta: ${m}`);
  },
  bloquear(o, r) {
    const { id, t } = tareaPedida(r, o); const m = o.motivo || falla('Falta --motivo "..."');
    mutar(r, id, (x) => { const y = (x.tareas[t.id] ||= { rechazos: 0 }); if (y.estado === 'completa') falla('Ya está completa'); y.estado = 'bloqueada'; y.motivo = m; });
    console.log(`${t.id} bloqueada: ${m}`);
  },
  trazabilidad(o, r) {
    const id = exigirTrabajo(r, o); const x = trazar(r, id);
    console.log('| Criterio | Tareas | Pruebas |\n|---|---|---|');
    x.filas.forEach((f) => console.log(`| ${f.ca} | ${f.tareas.join(', ') || '-'} | ${f.pruebas.join('<br>') || '**SIN PRUEBA**'} |`));
    x.saltadas.forEach((s) => console.log(`FALLA prueba saltada o aislada: ${s}`));
    return x.ok ? 0 : 1;
  },
  escanear(o, r) { const h = escanear(r); console.log(h.length ? `FALLA posibles secretos:\n- ${h.join('\n- ')}` : 'OK    sin secretos detectados'); return h.length ? 1 : 0; },
  validar(o, r) {
    const id = exigirTrabajo(r, o); const e = estadoDe(r, id); const c = config(r); exigirPuertas(r, id, e);
    const faltan = tareasDe(r, id).filter((t) => e.tareas[t.id]?.estado !== 'completa').map((t) => t.id);
    if (faltan.length) falla(`Faltan tareas por completar: ${faltan.join(', ')}`);
    const antes = huellaTodo(r, c); const problemas = [];
    for (const n of Object.keys(c.areas)) if (existentes(r, rutasDe(c.areas[n])).length) problemas.push(...verificarArea(r, c, n, []).problemas);
    if (c.e2e?.comando) { if (!correr(r, '.', 'e2e', c.e2e.comando, nuevoRegistro(r, 'e2e')).ok) problemas.push('e2e falló'); } else console.log('AVISO no hay comando e2e configurado');
    const x = trazar(r, id); x.filas.filter((f) => !f.pruebas.length).forEach((f) => problemas.push(`${f.ca} no tiene prueba`)); x.saltadas.forEach((s) => problemas.push(`prueba saltada: ${s}`));
    problemas.push(...escanear(r));
    const h = huellaTodo(r, c); if (h !== antes) problemas.push('la validación modificó archivos del código; revisa .gitignore y repite');
    mutar(r, id, (y) => { y.validacion = { ok: !problemas.length, huella: h, fecha: ahora(), problemas }; });
    console.log(problemas.length ? `NO VALIDADO:\n- ${problemas.join('\n- ')}` : `VALIDACIÓN AUTOMÁTICA EN VERDE (${h}). Faltan los veredictos sobre este código: ${VEREDICTOS[modoDe(c)].join(' y ')}.`);
    return problemas.length ? 1 : 0;
  },
  veredicto(o, r) {
    const id = exigirTrabajo(r, o); const [quien, v] = o._; const e = estadoDe(r, id); const h = huellaTodo(r, config(r));
    if (!['qa', 'seguridad', 'revision'].includes(quien) || !['aprobado', 'rechazado'].includes(v)) falla('Uso: veredicto qa|revision|seguridad aprobado|rechazado --informe "..."');
    const informe = String(o.informe || ''); if (informe.length < 40) falla('Falta --informe con evidencia (mínimo 40 caracteres)');
    if (v === 'aprobado' && (!e.validacion?.ok || e.validacion.huella !== h)) falla('No hay una validación automática vigente en verde. Primero: validar');
    mutar(r, id, (x) => { x.veredictos[quien] = { veredicto: v, huella: h, fecha: ahora(), informe }; });
    console.log(`Veredicto de ${quien}: ${v}.`);
  },
  ci(o, r) {
    const id = trabajoActivo(r, o.trabajo); const c = config(r); const problemas = [...escanear(r)];
    if (!id) {
      if (/^fabrica\//.test(process.env.GITHUB_HEAD_REF || ramaActual(r))) falla('La rama es de la fábrica pero no tiene su carpeta en .fabrica/trabajos');
      console.log('Rama sin trabajo de la fábrica: solo se corren las verificaciones del código.');
    } else {
      const e = estadoDe(r, id);
      for (const p of PUERTAS[e.tipo]) { const x = puertaValida(r, id, e, p); if (!x.ok) problemas.push(`Aprobación ${p}: ${x.motivo}`); }
      const v = validado(r, id, e); if (!v.ok) problemas.push(v.motivo);
      const x = trazar(r, id); if (!x.ok) problemas.push('Hay criterios sin prueba o pruebas saltadas');
    }
    if (o.ejecutar) for (const [n, a] of Object.entries(c.areas)) {
      if (!existentes(r, rutasDe(a)).length) continue;
      if (a.preparar && !correr(r, a.directorio, `${n}/preparar`, a.preparar, nuevoRegistro(r, n)).ok) { problemas.push(`${n}: no se pudo preparar`); continue; }
      if (a.preparar_ci && !correr(r, a.directorio, `${n}/preparar_ci`, a.preparar_ci, nuevoRegistro(r, n)).ok) { problemas.push(`${n}: falló preparar_ci`); continue; }
      problemas.push(...verificarArea(r, c, n, [], { quieto: true }).problemas.filter((p) => !p.startsWith('La verificación modificó')));
    }
    console.log(problemas.length ? `\nNO SE PUEDE FUSIONAR:\n- ${problemas.join('\n- ')}` : '\nTodo en orden para fusionar.');
    return problemas.length ? 1 : 0;
  },
  ficha(o, r) { // solo lo que hace falta para una tarea: leer los documentos enteros cuesta varias veces más
    const { id, t } = tareaPedida(r, o); const d = dirTrabajo(r, id); const spec = leer(path.join(d, 'especificacion.md')); const s = secciones(spec);
    const p = path.join(d, 'plan.md'); const plan = fs.existsSync(p) ? leer(p) : ''; const c = config(r); const a = c.areas[t.area]; const y = estadoDe(r, id).tareas[t.id];
    const pr = path.join(r, '.fabrica', 'principios.md'); const cas = criterios(spec).filter((x) => (t.cubre || []).includes(x.id));
    const partes = [`# ${t.id}: ${t.titulo}`, `Área ${t.area} en ${rutasDe(a).join(', ')}. Riesgo ${t.riesgo}. Archivos previstos: ${t.archivos.join(', ')}`, t.descripcion, `## Listo cuando\n${t.listo_cuando.map((x) => `- ${x}`).join('\n')}`,
      cas.length && `## Criterios que debes probar\n${cas.map((x) => `- ${x.id}: ${x.texto}`).join('\n')}`,
      ...['datos y reglas de negocio', 'textos, estados vacíos y errores', 'problema', 'causa raíz'].filter((k) => s[k]?.trim()).map((k) => `## ${k}\n${s[k].trim()}`),
      ...(t.plan?.length ? t.plan : ['Modelo de datos', 'Contratos']).map((h) => seccionPlan(plan, h)),
      fs.existsSync(pr) && leer(pr).split('\n').filter((l) => /^\d+\./.test(l)).join('\n'),
      y?.revision?.veredicto === 'rechazada' && `## Rechazo que debes corregir\n${y.revision.informe}`, y?.motivo_reapertura && `## Defecto encontrado\n${y.motivo_reapertura}`];
    console.log(partes.filter(Boolean).join('\n\n'));
  },
  gasto(o, r) {
    const n = Number(String(o.limite ?? o._[0] ?? '').replace(',', '.'));
    if (n > 0) { const c = config(r); c.limite_usd = n; escribirJson(path.join(r, '.fabrica', 'config.json'), c); console.log(`Límite por trabajo: US$ ${n}.`); }
    const id = trabajoActivo(r, o.trabajo); const l = gastos(r).filter((g) => !id || g.trabajo === id); if (!l.length) { console.log('Todavía no hay gasto registrado.'); return; }
    const por = {}; for (const g of l) { const k = id ? g.rol : g.trabajo; const x = (por[k] ||= { veces: 0, tokens: 0, usd: 0, m: new Set() }); x.veces++; x.tokens += g.tokens; x.usd += g.usd; Object.keys(g.modelos || {}).forEach((z) => x.m.add(z)); }
    console.log(`| ${id ? 'Agente' : 'Trabajo'} | Veces | Modelo | Tokens | US$ equivalentes |\n|---|---|---|---|---|`);
    for (const [k, x] of Object.entries(por).sort((a, b) => b[1].usd - a[1].usd)) console.log(`| ${k} | ${x.veces} | ${[...x.m].join(', ')} | ${Math.round(x.tokens / 1000)}k | ${x.usd.toFixed(2)} |`);
    const total = l.reduce((a, g) => a + g.usd, 0); console.log(`Total: US$ ${total.toFixed(2)}${id && topeDe(r) ? ` de ${topeDe(r)}` : ''}. Es el valor a precio de API; con una suscripción no se cobra aparte, sirve para comparar.`);
  },
  fusionar(o, r) {
    const id = exigirTrabajo(r, o); const e = estadoDe(r, id); const v = validado(r, id, e); if (!v.ok) falla(v.motivo);
    if (ramaActual(r) !== e.rama) falla(`Cambia primero a ${e.rama}`);
    guardarCommit(r, [carpeta(id), 'docs', '.fabrica/proyecto.md', '.fabrica/config.json'], `docs(${id}): cierre del trabajo`);
    if ((git(r, ['status', '--porcelain']) || '').trim()) falla('Hay cambios sin guardar. Revísalos antes de fusionar.');
    git(r, ['checkout', e.base]);
    if (git(r, ['merge', '--no-ff', '-m', `Fusiona ${id}: ${e.titulo}`, e.rama], { ok: true }) === null) { git(r, ['merge', '--abort'], { ok: true }); git(r, ['checkout', e.rama]); falla(`Hay conflictos con ${e.base}. No se cambió nada. Pide actualizar la rama con ${e.base} y validar otra vez.`); }
    console.log(`FUSIONADO: ${id} ya está en ${e.base}, en esta computadora. No se subió nada.`);
  },
  async desplegar(o, r) {
    const destino = (o._[0] || '').normalize('NFD').replace(/[\u0300-\u036f]/g, ''); if (!['staging', 'produccion'].includes(destino)) falla('Uso: desplegar staging|produccion [--trabajo NNN]');
    const id = exigirTrabajo(r, o); const e = estadoDe(r, id); const d = config(r).despliegue?.[destino] || {};
    const v = validado(r, id, e); if (!v.ok) falla(v.motivo);
    if (destino === 'produccion') { const p = puertaValida(r, id, e, 'produccion'); if (!p.ok) falla(`Aprobación de producción: ${p.motivo}. Una persona debe escribir /fabrica:aprobar produccion`); }
    const url = process.env[d.webhook_env || '']; if (!url) falla(`Falta la variable de entorno ${d.webhook_env || 'webhook_env (config)'} con el webhook de despliegue`);
    if (!/^https:\/\//.test(url) && !/^http:\/\/(localhost|127\.0\.0\.1)[:/]/.test(url)) falla('El webhook debe usar https');
    const tk = process.env[d.token_env || ''];
    const x = await fetch(url, { headers: tk ? { Authorization: `Bearer ${tk}` } : {}, signal: AbortSignal.timeout(60000) });
    if (!x.ok) falla(`El despliegue respondió ${x.status}`);
    console.log(`Despliegue a ${destino} solicitado.`);
    const commit = git(r, ['rev-parse', '--short=7', 'HEAD']).trim(); let salud = 'sin comprobar';
    if (d.salud) {
      const fin = Date.now() + (Number(o.espera) || 600) * 1000; salud = 'no respondió bien';
      while (Date.now() < fin) {
        try { const s = await fetch(d.salud, { signal: AbortSignal.timeout(15000) }); const b = await s.text(); if (s.ok && (!d.comprobar_commit || b.includes(commit))) { salud = d.comprobar_commit ? `en línea con el commit ${commit}` : 'responde bien (no confirma que ya sea la versión nueva)'; break; } } catch { /* sigue intentando */ }
        await new Promise((z) => setTimeout(z, Math.min(10000, (Number(o.espera) || 600) * 200)));
      }
    }
    mutar(r, id, (y) => { y.despliegues.push({ destino, commit, fecha: ahora(), salud }); });
    console.log(`Salud: ${salud}.`); return salud === 'no respondió bien' ? 1 : 0;
  },
  estado(o, r) {
    const id = trabajoActivo(r, o.trabajo);
    if (o.json) { console.log(JSON.stringify(id ? estadoDe(r, id) : { trabajos: listaTrabajos(r) }, null, 2)); return; }
    const linea = (x) => { const e = estadoDe(r, x); const ts = tareasDe(r, x); return `${x}: ${e.titulo} [${fase(r, x, e)}] ${ts.filter((t) => e.tareas[t.id]?.estado === 'completa').length}/${ts.length} tareas`; };
    if (!id) { const l = listaTrabajos(r); console.log(`Fábrica activa en ${config(r).proyecto}. No hay trabajo en la rama ${ramaActual(r)}.\n${l.length ? `Trabajos en esta rama:\n${l.map((x) => `  ${linea(x)}`).join('\n')}` : 'Aún no hay trabajos. Empieza con /fabrica:proyecto (sistema completo) o /fabrica:especificar (una funcionalidad).'}`); return; }
    const e = estadoDe(r, id); console.log(`Trabajo ${linea(id)}`);
    for (const p of PUERTAS[e.tipo]) { const x = puertaValida(r, id, e, p); console.log(`  Aprobación ${p}: ${x.ok ? `sí, ${e.aprobaciones[p].por}` : `NO (${x.motivo})`}`); }
    if (!o.breve) for (const t of tareasDe(r, id)) { const y = e.tareas[t.id]; console.log(`  ${t.id} [${y?.estado || 'pendiente'}] ${t.area}: ${t.titulo}${y?.motivo ? ` (${y.motivo})` : ''}`); }
    console.log(siguientePaso(r, id));
  },
  version() { console.log(VERSION); },
};

const informar = (x, n, f) => { x.avisos.forEach((a) => console.log(`AVISO ${a}`)); if (x.err.length) { console.log(`${n} con ${x.err.length} error(es):\n- ${x.err.join('\n- ')}`); return 1; } console.log(`${n} válida: ${f(x)}.`.replace('Plan válida', 'Plan válido')); return 0; };
const exigirPuertas = (r, id, e) => { for (const p of PUERTAS[e.tipo]) { const x = puertaValida(r, id, e, p); if (!x.ok) falla(`Aprobación ${p}: ${x.motivo}. Una persona debe escribir /fabrica:aprobar ${p}`); } };
const tareaPedida = (r, o) => { const id = exigirTrabajo(r, o); const n = o._[0] || falla('Falta el id de la tarea (T-001)'); return { id, t: tareasDe(r, id).find((x) => x.id === n) || falla(`No existe la tarea ${n}`) }; };
function trazar(r, id) {
  const { cas } = revisarSpec(r, id); const { mapa, saltadas } = pruebasEn(r, rutasTodas(config(r))); const ts = tareasDe(r, id);
  const filas = cas.map((c) => ({ ca: c.id, tareas: ts.filter((t) => (t.cubre || []).includes(c.id)).map((t) => t.id), pruebas: [...(mapa[c.id] || [])] }));
  return { filas, saltadas, ok: !saltadas.length && filas.every((f) => f.pruebas.length) };
}
function validado(r, id, e) {
  const h = huellaTodo(r, config(r));
  if (!e.validacion?.ok) return { ok: false, motivo: 'La validación final no está en verde' };
  if (e.validacion.huella !== h) return { ok: false, motivo: 'El código cambió después de la validación final. Corre /fabrica:entregar otra vez' };
  for (const q of VEREDICTOS[modoDe(config(r))]) if (e.veredictos[q]?.veredicto !== 'aprobado' || e.veredictos[q].huella !== h) return { ok: false, motivo: `Falta el veredicto aprobado de ${q} sobre este código` };
  return { ok: true };
}
function fase(r, id, e) {
  for (const p of PUERTAS[e.tipo]) if (!puertaValida(r, id, e, p).ok) return `espera aprobación ${p}`;
  if (tareasDe(r, id).some((t) => e.tareas[t.id]?.estado !== 'completa')) return 'en construcción';
  return validado(r, id, e).ok ? 'validado' : 'falta validar';
}
function siguientePaso(r, id) {
  const e = estadoDe(r, id); const f = fase(r, id, e);
  if (f === 'espera aprobación funcional') return `Siguiente: ${revisarSpec(r, id).err.length ? 'terminar la especificación con /fabrica:especificar' : 'una persona lee especificacion.md y escribe /fabrica:aprobar funcional'}`;
  if (f === 'espera aprobación tecnica') return `Siguiente: ${revisarPlan(r, id).err.length ? 'preparar el plan con /fabrica:planificar' : 'una persona lee plan.md y tareas.json y escribe /fabrica:aprobar tecnica'}`;
  return `Siguiente: ${f === 'en construcción' ? '/fabrica:construir' : f === 'falta validar' ? '/fabrica:entregar' : 'una persona prueba el sistema y escribe /fabrica:fusionar'}`;
}

function opciones(argv) {
  const o = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const m = /^--([a-zñ-]+)(?:=([\s\S]*))?$/.exec(argv[i]);
    if (!m) o._.push(argv[i]);
    else if (m[2] !== undefined) o[m[1]] = m[2];
    else if (i + 1 < argv.length && !argv[i + 1].startsWith('--')) o[m[1]] = argv[++i];
    else o[m[1]] = true;
  }
  return o;
}
async function principal(argv) {
  const [c, ...resto] = argv; const o = opciones(resto); const cero = resto.includes('--siempre-cero');
  try {
    if (!cmd[c]) falla(`Comandos: ${Object.keys(cmd).join(', ')}`);
    const r = raiz(); if (!r && !['iniciar', 'version'].includes(c)) falla('Este proyecto no tiene la fábrica instalada. Usa /fabrica:iniciar');
    const x = await cmd[c](o, r); return cero ? 0 : x || 0;
  } catch (e) {
    if (!(e instanceof ErrorFabrica)) { console.log(`ERROR interno: ${e.stack}`); return cero ? 0 : 2; }
    console.log(`ERROR: ${e.message}`); return cero ? 0 : 1;
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href) process.exitCode = await principal(process.argv.slice(2));
