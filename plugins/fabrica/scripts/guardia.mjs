#!/usr/bin/env node
// Guardia de la fábrica. Claude Code la ejecuta antes de cada herramienta y al terminar cada agente.
// Reduce errores y atajos de los agentes. La barrera definitiva es GitHub: rama protegida y aprobación humana del PR.
import fs from 'node:fs';
import path from 'node:path';
import { raiz, config, trabajoActivo, estadoDe, puedeCodificar, puertaValida, huella, ramaActual, esPrueba, esEnv, sumarUso, anotarGasto } from './fabrica.mjs';

const barra = (p) => p.replace(/\\/g, '/');
const negar = (m) => ({ d: 'deny', m }); const preguntar = (m) => ({ d: 'ask', m });
export const rolDe = (t) => { const m = /^(?:fabrica:)?(analista|arquitecto|backend|frontend|flutter|qa|revisor|seguridad|devops)$/.exec(t || ''); return m ? m[1] : ''; };

// Separa una línea de shell en órdenes y palabras, respetando comillas.
export function ordenes(texto) {
  const res = []; let pal = []; let act = null; let q = null;
  const finP = () => { if (act !== null) { pal.push(act); act = null; } };
  const finO = () => { finP(); if (pal.length) res.push(pal); pal = []; };
  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];
    if (q) {
      if (c === q) q = null;
      else if (q === '"' && c === '$' && texto[i + 1] === '(') { finSub(texto, i + 2, res); act += c; }
      else if (q === '"' && c === '\\' && /["\\$`]/.test(texto[i + 1] || '')) act += texto[++i];
      else act += c;
    } else if (c === '"' || c === "'") { q = c; act ??= ''; }
    else if (c === '\\' && texto[i + 1] === '\n') i++;
    else if (c === '\\' && /[\s"'\\;&|]/.test(texto[i + 1] || '')) act = (act ?? '') + texto[++i];
    else if (/[;&|\n(){}`]/.test(c)) finO();
    else if (/\s/.test(c)) finP();
    else act = (act ?? '') + c;
  }
  finO();
  return res;
}
function finSub(t, i, res) { let n = 1; let j = i; while (j < t.length && n) { if (t[j] === '(') n++; if (t[j] === ')') n--; j++; } res.push(...ordenes(t.slice(i, j - 1))); }

const LECTORES = new Set(['cat', 'less', 'more', 'head', 'tail', 'grep', 'rg', 'egrep', 'sed', 'awk', 'type', 'get-content', 'gc', 'cp', 'copy', 'mv', 'base64', 'xxd', 'strings', 'nl', 'bat', 'jq', 'curl', 'scp']);
const base = (x) => path.posix.basename(barra(x)).toLowerCase().replace(/\.(exe|cmd)$/, '');

export function revisarShell(texto, ctx, nivel = 0) {
  const crudo = barra(texto); let ask = null;
  if (/(prisma\s+migrate\s+reset|--accept-data-loss|--force-reset|\bdrop\s+(database|schema|table)\b|\btruncate\s+(table\s+)?["\w]+)/i.test(crudo) && !/^\s*(git\s+(commit|log|grep)|rg|grep)\b/.test(crudo)) ask = preguntar('Este comando puede borrar datos. Confirma que apunta a una base de desarrollo o de pruebas.');
  for (let w of ordenes(texto)) {
    while (w.length && (/^[A-Za-z_]\w*=/.test(w[0]) || ['sudo', 'env', 'command', 'exec', 'nohup', 'time', 'then', 'do', 'else', '!', 'if', 'while'].includes(w[0]))) w = w.slice(1);
    if (!w.length) continue;
    const c = base(w[0]); const a = w.slice(1);
    if (nivel < 3 && ['bash', 'sh', 'zsh', 'powershell', 'pwsh', 'cmd', 'eval'].includes(c)) {
      const k = c === 'eval' ? 0 : a.findIndex((x) => /^(-\w*c|-command|\/c)$/i.test(x)) + 1;
      if (c === 'eval' || k > 0) { const x = revisarShell(a.slice(k).join(' '), ctx, nivel + 1); if (x?.d === 'deny') return x; ask ||= x; continue; }
    }
    if (c === 'xargs' && nivel < 3) { const x = revisarShell(a.filter((y) => !y.startsWith('-')).join(' '), ctx, nivel + 1); if (x?.d === 'deny') return x; }
    const cli = w.findIndex((x) => base(x) === 'fabrica.mjs');
    if (cli >= 0 && cli <= 3) {
      const args = w.slice(cli + 1); const [s, s1] = args;
      if (s === 'aprobar') return negar('Las aprobaciones son solo de personas. Muéstrale al usuario qué debe leer y pídele que escriba él mismo /fabrica:aprobar.');
      if (s === 'desplegar' && /^producci/.test(s1 || '')) return negar('Solo una persona despliega a producción, escribiendo /fabrica:desplegar produccion.');
      if (s === 'fusionar') return negar('Fusionar es decisión de una persona, escribiendo /fabrica:fusionar.');
      if (s === 'gasto' && (/^[\d.,]+$/.test(s1 || '') || args.some((x) => x.startsWith('--limite')))) return negar('El límite de gasto lo cambia una persona con /fabrica:gasto.');
      if (s === 'revision' && ctx.rol !== 'revisor') return negar('Solo el agente revisor registra revisiones. Quien escribe el código no se aprueba a sí mismo.');
      if (s === 'veredicto' && ctx.rol !== (s1 === 'revision' ? 'revisor' : s1)) return negar(`Solo el agente ${s1} registra ese veredicto.`);
      if (['completar', 'reabrir'].includes(s) && ctx.rol) return negar('El coordinador completa y reabre las tareas. Termina tu trabajo y entrega tu informe.');
      if (args.includes('--desbloquear') && ctx.rol) return negar('Desbloquear una tarea es decisión de una persona.');
      continue;
    }
    if (c === 'git') {
      let k = 0; while (a[k]?.startsWith('-')) k += ['-C', '-c', '--git-dir', '--work-tree'].includes(a[k]) ? 2 : 1;
      const s = a[k]; const g = a.slice(k + 1); const prot = ctx.protegidas;
      if (s === 'push') {
        if (g.some((x) => /^(--force(-with-lease|-if-includes)?(=.*)?|--mirror|--delete|--all|-[a-z]*[fd][a-z]*)$/.test(x) || /^\+/.test(x) || /^:/.test(x))) return negar('La fábrica no permite forzar, borrar ni subir todas las ramas.');
        const refs = g.filter((x) => !x.startsWith('-')).slice(1).map((x) => x.split(':').pop().replace('refs/heads/', ''));
        const actual = ctx.rama(); const destinos = refs.length ? refs.map((x) => (x === 'HEAD' ? actual : x)) : [actual];
        if (destinos.some((x) => prot.includes(x))) return negar('Nadie sube directo a la rama principal. Sube tu rama fabrica/... y abre un pull request.');
      }
      if (s === 'merge' && !g.includes('--abort') && prot.includes(ctx.rama())) return negar('Fusionar a la rama principal es decisión de una persona, con /fabrica:fusionar.');
      if (s === 'commit') {
        if (g.some((x) => x === '--no-verify' || /^-[a-z]*n[a-z]*$/.test(x))) return negar('No se saltan las verificaciones del commit (--no-verify).');
        if (prot.includes(ctx.rama())) ask ||= preguntar('Este commit va directo a la rama principal.');
      }
      if ((s === 'reset' && g.includes('--hard')) || (s === 'clean' && g.some((x) => /^-\w*f/.test(x))) || (['checkout', 'restore'].includes(s) && g.includes('.')) || (s === 'branch' && g.includes('-D')) || (s === 'stash' && ['drop', 'clear'].includes(g[0]))) ask ||= preguntar('Este comando descarta trabajo que puede no estar guardado.');
      if (['checkout', 'restore', 'rm', 'mv', 'apply'].includes(s) && g.some((x) => /estado\.json|\.fabrica\/bin/.test(barra(x)))) return negar('El estado y el motor de la fábrica no se tocan a mano.');
    }
    if (c === 'gh') {
      if (a[0] === 'pr' && a[1] === 'merge') return negar('Fusionar el pull request es decisión de una persona, en GitHub.');
      if (a[0] === 'pr' && a[1] === 'review' && a.some((x) => ['--approve', '-a'].includes(x))) return negar('La aprobación del pull request es de una persona.');
      if (a[0] === 'api' && a.some((x) => /\/merge\b|\/protection\b|\/rulesets\b|mergePullRequest/.test(x))) return negar('Fusionar o cambiar protecciones es decisión de una persona.');
      if (['secret', 'repo', 'ruleset'].includes(a[0]) && ['set', 'delete', 'edit', 'archive'].includes(a[1])) ask ||= preguntar('Este comando cambia la configuración del repositorio en GitHub.');
    }
    if (c === 'rm' && a.some((x) => /^-\w*[rR]/.test(x) || x === '--recursive') && a.some((x) => /^(\/|~|\$HOME|\.|\.\.|\*|\.\/|\.\/\*|[A-Za-z]:\/?)$/.test(barra(x)) || /(^|\/)(\.git|\.fabrica)(\/|$)/.test(barra(x)))) return negar('Borrado peligroso bloqueado.');
    if (LECTORES.has(c) && a.some((x) => esEnv(x))) return negar('Los archivos .env no se leen ni se copian. Usa .env.example para saber qué variables existen.');
    if (/^(set-content|out-file|add-content|tee|sed|cp|mv|rm|del|copy|move|node|python3?|perl|ruby|truncate|install|ln|dd)$/.test(c) && w.some((x) => /estado\.json|\.fabrica\/bin\//.test(barra(x)))) return negar('El estado y el motor de la fábrica no se tocan a mano.');
  }
  if (/>\s*["']?[^\s"'|;&]*(estado\.json|\.fabrica\/bin\/)/.test(crudo)) return negar('El estado y el motor de la fábrica no se tocan a mano.');
  if (/>\s*["']?\S*\.env(\.(local|production|staging|development))?["']?(\s|$)/.test(crudo)) return negar('Los agentes no escriben archivos .env con valores reales. Documenta la variable en .env.example.');
  return ask;
}

const dentro = (f, rutas) => rutas.some((x) => { const y = barra(x).replace(/\/$/, ''); return y === '.' || f === y || f.startsWith(`${y}/`); });
export function revisarArchivo(herramienta, archivo, r, rol, cwd) {
  const f = barra(path.relative(r, path.resolve(cwd || r, archivo)));
  if (esEnv(f)) return negar('Los archivos .env no se leen ni se editan. Usa .env.example.');
  if (herramienta === 'Read' || f.startsWith('../') || path.isAbsolute(f)) return null;
  if (/^\.fabrica\/trabajos\/[^/]+\/estado\.json$/.test(f) || f.startsWith('.fabrica/bin/')) return negar('El estado y el motor de la fábrica no se tocan a mano. Usa los comandos de fabrica.mjs.');
  const documento = f.startsWith('.fabrica/') || f.startsWith('docs/') || /^(README|CLAUDE)\.md$/.test(f); const c = config(r);
  if (['analista', 'arquitecto'].includes(rol) && !documento) return negar(`El ${rol} escribe documentos en .fabrica/ y docs/, no código.`);
  if (['revisor', 'seguridad'].includes(rol)) return negar(`El agente de ${rol} no modifica archivos: informa y otro corrige.`);
  if (rol && rol !== 'analista' && rol !== 'arquitecto' && /^\.fabrica\/(config\.json|principios\.md|trabajos\/[^/]+\/(especificacion\.md|plan\.md|tareas\.json))$/.test(f)) return negar('La especificación y el plan ya están aprobados. Si algo está mal, repórtalo en tu informe.');
  if (documento) return null;
  const id = trabajoActivo(r);
  if (id) {
    const e = estadoDe(r, id);
    if (!puedeCodificar(r, id, e)) {
      const p = (e.tipo === 'correccion' ? ['tecnica'] : ['funcional', 'tecnica']).find((x) => !puertaValida(r, id, e, x).ok);
      return negar(`Todavía no se puede escribir código: aprobación ${p} ${puertaValida(r, id, e, p).motivo}. Una persona debe escribir /fabrica:aprobar ${p}.`);
    }
  }
  if (rol === 'qa' && !esPrueba(f) && !dentro(f, c.e2e?.rutas || []) && !/(^|\/)(playwright\.config\.\w+|package(-lock)?\.json|pnpm-lock\.yaml|yarn\.lock|\.gitignore)$/.test(f)) return negar('QA escribe pruebas, no código de la aplicación. Reporta el defecto y lo corrige el agente del área.');
  if (['backend', 'frontend', 'flutter'].includes(rol)) {
    const areas = Object.values(c.areas || {}); const largo = (a) => Math.max(...(a.rutas || [a.directorio]).filter((x) => dentro(f, [x])).map((x) => (x === '.' ? 0 : x.length)));
    const due = areas.filter((a) => dentro(f, a.rutas?.length ? a.rutas : [a.directorio])).sort((a, b) => largo(b) - largo(a))[0];
    if (due && due.agente !== rol && !dentro(f, c.compartidas || [])) return negar(`${f} es del agente ${due.agente}. Si necesitas un cambio ahí, dilo en tu informe.`);
  }
  return null;
}

function finDeAgente(x, r) {
  const rol = rolDe(x.agent_type); if (x.stop_hook_active || !['backend', 'frontend', 'flutter', 'devops'].includes(rol)) return null;
  const id = trabajoActivo(r); if (!id) return null;
  const c = config(r); const e = estadoDe(r, id); const f = path.join(r, '.fabrica', 'trabajos', id, 'tareas.json');
  const ts = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')).tareas || [] : [];
  for (const t of ts) {
    const a = c.areas[t.area]; const y = e.tareas[t.id]; if (a?.agente !== rol || y?.estado !== 'en_progreso' || y.escalar) continue;
    const rutas = (a.rutas?.length ? a.rutas : [a.directorio]).filter((z) => fs.existsSync(path.join(r, z)));
    if (!y.evidencia?.ok || y.evidencia.huella !== huella(r, rutas)) return `${t.id} no tiene una verificación en verde sobre el código actual. Corre "node .fabrica/bin/fabrica.mjs verificar ${t.id}" y corrige lo que falle. Si no puedes resolverlo, corre "node .fabrica/bin/fabrica.mjs bloquear ${t.id} --motivo ..." y explica qué intentaste.`;
  }
  return null;
}

function principal() {
  const modo = process.argv[2]; let x;
  try { x = JSON.parse(fs.readFileSync(0, 'utf8')); } catch { return; }
  const r = raiz(x.cwd || process.cwd()); if (!r) return; // fuera de proyectos de la fábrica no hace nada
  if (modo === 'gasto') { // nunca frena nada: solo anota
    try {
      const rol = rolDe(x.agent_type); const trabajo = trabajoActivo(r) || 'sin trabajo'; const sub = x.hook_event_name === 'SubagentStop';
      anotarGasto(r, sub ? { clave: `agente-${x.agent_id}`, rol: rol || 'otro agente', trabajo, uso: sumarUso(x.agent_transcript_path) } : { clave: `sesion-${x.session_id}`, sesion: x.session_id, rol: 'coordinador', trabajo, uso: sumarUso(x.transcript_path) });
    } catch { /* el medidor no puede estorbar */ }
    return;
  }
  if (modo === 'fin') { const m = finDeAgente(x, r); if (m) console.log(JSON.stringify({ decision: 'block', reason: m })); return; }
  const rol = rolDe(x.agent_type); let v = null; const i = x.tool_input || {};
  try {
    if (['Bash', 'PowerShell'].includes(x.tool_name)) v = revisarShell(i.command || '', { rol, protegidas: config(r).ramas_protegidas || ['main', 'master'], rama: () => ramaActual(r) });
    else if (i.file_path || i.notebook_path) v = revisarArchivo(x.tool_name, i.file_path || i.notebook_path, r, rol, x.cwd);
  } catch (e) { v = preguntar(`La guardia de la fábrica no pudo revisar esta acción (${e.message}).`); }
  if (v) console.log(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: v.d, permissionDecisionReason: `[fábrica] ${v.m}` } }));
}
if (process.argv[1]?.endsWith('guardia.mjs')) principal();
