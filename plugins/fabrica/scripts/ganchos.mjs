#!/usr/bin/env node
// Tres ganchos: "inicio" recuerda lo aprendido, "seguir" no deja parar a medias, "cuidar" frena lo destructivo.
// Fuera de un sistema hecho con la fábrica no hacen nada.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { reglas } from './memoria.mjs';

const raiz = (d) => { for (d = path.resolve(d); ; d = path.dirname(d)) { if (fs.existsSync(path.join(d, '.fabrica'))) return d; if (d === path.dirname(d)) return null; } };
export const pendientes = (t) => t.split(/\r?\n/).filter((l) => /^\s*- \[ \]/.test(l)).map((l) => l.replace(/^\s*- \[ \]\s*/, ''));
function inicio(r) {
  const m = path.join(path.dirname(fileURLToPath(import.meta.url)), 'memoria.mjs'); const l = reglas(); const p = path.join(r, '.fabrica', 'plan.md'); const f = fs.existsSync(p) ? pendientes(fs.readFileSync(p, 'utf8')) : [];
  console.log(['[Fábrica]', l.length ? `Lo aprendido en sistemas anteriores, aplícalo siempre:\n${l.join('\n')}` : '', f.length ? `Quedó trabajo a medias en .fabrica/plan.md. Falta: ${f.slice(0, 6).join('; ')}. Si la persona dice que sigas, continúa desde ahí.` : '', `Si la persona corrige algo que valdría también para otros sistemas (un gusto, un error, cómo trabaja), anótalo sin preguntar: node "${m}" anotar "regla corta" --tipo gusto|error|negocio`].filter(Boolean).join('\n'));
}
/** Mientras queden casillas sin marcar, sigue. Se rinde si no hay avance, para no gastar en círculos. */
function seguir(r, x) {
  const p = path.join(r, '.fabrica', 'plan.md'); if (!fs.existsSync(p)) return; const t = fs.readFileSync(p, 'utf8'); const f = pendientes(t); const e = path.join(r, '.fabrica', '.seguir.json');
  if (!f.length || /^ESPERA:/m.test(t)) { fs.rmSync(e, { force: true }); return; }
  let s = {}; try { s = JSON.parse(fs.readFileSync(e, 'utf8')); } catch { /* primera vez */ } if (s.sesion !== x.session_id) s = { sesion: x.session_id, veces: 0, quieto: 0 };
  s.quieto = s.faltan === f.length ? s.quieto + 1 : 0; s.faltan = f.length; s.veces++; fs.writeFileSync(e, JSON.stringify(s)); if (s.quieto >= 2 || s.veces > 40) return;
  console.log(JSON.stringify({ decision: 'block', reason: `Faltan ${f.length} puntos de .fabrica/plan.md. Sigue con: ${f[0]}. Marca cada uno al terminarlo. Si de verdad necesitas a la persona, escribe en el plan una línea "ESPERA: motivo" y explícaselo.` }));
}
function cuidar(r, x) {
  const c = String(x.tool_input?.command ?? '').replace(/\\/g, '/'); const sin = c.replace(/(-m|--message)[= ]("(?:[^"\\]|\\.)*"|'[^']*')/g, ''); let v = null;
  for (const o of sin.split(/&&|\|\||[;\n|]/).map((s) => s.trim())) {
    if (/^(sudo\s+)?git\b.*\bpush\b/.test(o) && /\s(--force\S*|-f|--mirror|--delete)(\s|$)|\s\+\S/.test(o)) v = ['deny', 'No se fuerza ni se borra nada en GitHub.'];
    if (/^(sudo\s+)?rm\s+(-\w*[rR]\w*|--recursive)/.test(o) && o.split(/\s+/).slice(1).some((a) => /^["']?(\/|~\/?|\$HOME\/?|\.|\.\.|\*|\.\/\*?|[A-Za-z]:\/?|.*\/?\.git)["']?$/.test(a) || a.startsWith('../') || a.startsWith('~/'))) v = ['deny', 'Ese borrado sale de la carpeta del sistema o es demasiado amplio.'];
    if (!v && (/^git\b.*\bpush\b/.test(o) || /^(npx\s+)?(vercel|netlify|railway|fly)\b/.test(o) || /^gh\s+(repo\s+(create|delete|edit)|pr\s+merge|release)/.test(o) || /^npm\s+publish/.test(o))) v = ['ask', 'Esto sale de tu computadora. ¿Lo hago?'];
    if (!v && /^git\s+(reset\s+--hard|clean\s+-\w*f)/.test(o)) v = ['ask', 'Esto descarta trabajo que puede no estar guardado.'];
  }
  if (v) console.log(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: v[0], permissionDecisionReason: `[fábrica] ${v[1]}` } }));
}
if (process.argv[1]?.endsWith('ganchos.mjs')) { let x = {}; try { x = JSON.parse(fs.readFileSync(0, 'utf8')); } catch { /* sin datos */ } const r = raiz(x.cwd ?? process.cwd()); const g = { inicio, seguir, cuidar }[process.argv[2]]; if (r && g) try { g(r, x); } catch { /* un gancho nunca detiene el trabajo */ } }
