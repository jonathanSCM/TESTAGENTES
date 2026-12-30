#!/usr/bin/env node
// Qué skills externas ayudarían con un pedido de diseño, y cuáles ya están instaladas. Solo mira y sugiere: no instala nada.
// node skills.mjs [web|sistema|movimiento|scroll|revision]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const CATALOGO = [
  { id: 'impeccable', para: ['web', 'revision'], repo: 'pbakaus/impeccable', licencia: 'Apache 2.0', da: 'dirección visual fuerte para portadas y landings', ojo: 'gasta bastante más y ejecuta su propio programa' },
  { id: 'unslop', para: ['sistema', 'web'], repo: 'heydamir/unslop', licencia: 'CC BY 4.0', da: 'limpiar una pantalla de trabajo que parece genérica', ojo: 'incluye programas propios para copiar páginas y hacer videos' },
  { id: 'emil-design-eng', para: ['movimiento'], repo: 'emilkowalski/skills', licencia: 'MIT', da: 'detalle fino de animaciones y controles', ojo: 'ninguno especial, son solo instrucciones' },
  { id: 'improve-animations', para: ['movimiento'], repo: 'emilkowalski/skills', licencia: 'MIT', da: 'revisar y corregir animaciones que ya existen', ojo: 'ninguno especial, son solo instrucciones' },
  { id: 'gestures', para: ['movimiento'], repo: 'emilkowalski/skills', licencia: 'MIT', da: 'arrastrar, deslizar y soltar', ojo: 'ninguno especial, son solo instrucciones' },
  { id: 'gsap-scrolltrigger', para: ['scroll'], repo: 'greensock/gsap-skills', licencia: 'MIT', da: 'animaciones atadas al desplazamiento con GSAP', ojo: 'solo instrucciones; agrega GSAP a la página' },
  { id: 'web-design-guidelines', para: ['revision'], repo: 'vercel-labs/agent-skills', licencia: 'ver repositorio', da: 'revisar accesibilidad y uso con la lista de Vercel', ojo: 'lee las reglas desde internet cada vez' },
];
const leer = (f) => { try { return fs.readFileSync(f, 'utf8'); } catch { return ''; } }; const casa = process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), '.claude');
const hallar = (raiz, prefijo = '') => { let l = []; try { l = fs.readdirSync(raiz); } catch { return []; } return l.flatMap((n) => { const t = leer(path.join(raiz, n, 'SKILL.md')); if (!t) return []; const cabeza = t.split(/^---\s*$/m)[1] ?? ''; return [{ id: /^name:\s*["']?([\w-]+)/m.exec(cabeza)?.[1] ?? n, nombre: prefijo + n, manual: /^disable-model-invocation:\s*true/m.test(cabeza) }]; }); };
const puestas = [...hallar(path.join(casa, 'skills')), ...hallar(path.join(process.cwd(), '.claude', 'skills'))];
try { for (const [k, v] of Object.entries(JSON.parse(leer(path.join(casa, 'plugins', 'installed_plugins.json')) || '{}').plugins ?? {})) for (const x of v) puestas.push(...hallar(path.join(x.installPath, 'skills'), `${k.split('@')[0]}:`), ...hallar(path.join(x.installPath, '.claude', 'skills'), `${k.split('@')[0]}:`)); } catch { /* sin plugins o formato distinto: Claude igual ve sus skills en la sesión */ }

const tema = process.argv[2]; const temas = [...new Set(CATALOGO.flatMap((c) => c.para))]; if (tema && !temas.includes(tema)) { console.log(`Usa uno de estos: ${temas.join(', ')}`); process.exit(1); }
const utiles = CATALOGO.filter((c) => !tema || c.para.includes(tema)); const si = []; const no = [];
for (const c of utiles) { const p = puestas.find((x) => x.id === c.id); if (p) si.push(`- ${p.nombre}: ${c.da}. Cuidado: ${c.ojo}.${p.manual ? ` Solo la persona puede abrirla: que escriba /${p.nombre}` : ''}`); else no.push(`- ${c.id}: ${c.da}. Cuidado: ${c.ojo}. Licencia ${c.licencia}. https://github.com/${c.repo}\n  npx -y skills@latest add ${c.repo} --skill ${c.id} --agent claude-code -g -y`); }
console.log(`INSTALADAS${si.length ? `\n${si.join('\n')}` : ': ninguna de las recomendadas'}\nNO INSTALADAS${no.length ? `\n${no.join('\n')}` : ': ninguna'}`);
