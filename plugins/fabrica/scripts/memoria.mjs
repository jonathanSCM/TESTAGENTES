#!/usr/bin/env node
// Lo que la fábrica aprende y usa en todos los sistemas siguientes. Vive en ~/.claude/fabrica, fuera de cada proyecto.
// leer | anotar "regla" [--tipo gusto|error|negocio] | olvidar N | pieza ruta.tsx "para qué sirve"
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const DIR = process.env.FABRICA_MEMORIA ?? path.join(os.homedir(), '.claude', 'fabrica'); const ARCHIVO = path.join(DIR, 'aprendido.md'); const TOPE = 60;
export const reglas = () => (fs.existsSync(ARCHIVO) ? fs.readFileSync(ARCHIVO, 'utf8').split(/\r?\n/).filter((l) => l.startsWith('- ')) : []);
const guardar = (l) => { fs.mkdirSync(DIR, { recursive: true }); fs.writeFileSync(ARCHIVO, `# Lo aprendido\n\nSe aplica en todos los sistemas. Puedes editarlo a mano.\n\n${l.join('\n')}\n`); };
const plano = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/^- \[\w+\] /, '').replace(/[^a-z0-9 ]/g, '').split(' ').filter((p) => p.length > 3);
const parecidas = (a, b) => { const x = new Set(plano(a)); const y = new Set(plano(b)); const n = [...x].filter((p) => y.has(p)).length; return n / Math.max(1, Math.min(x.size, y.size)) >= 0.8; };
const comandos = {
  leer: () => { const l = reglas(); return l.length ? l.map((r, i) => `${i + 1}. ${r.slice(2)}`).join('\n') : 'Todavía no hay nada aprendido. Es el primer sistema.'; },
  anotar: ([t], o) => {
    const texto = String(t ?? '').replace(/\s+/g, ' ').trim(); if (texto.length < 12 || texto.length > 240) throw new Error('Escribe una regla de 12 a 240 letras.');
    const tipo = ['gusto', 'error', 'negocio'].includes(o.tipo) ? o.tipo : 'gusto'; const l = reglas(); const i = l.findIndex((r) => parecidas(r, texto)); const nueva = `- [${tipo}] ${texto}`;
    if (i >= 0) { l[i] = nueva; guardar(l); return `Actualizada la regla ${i + 1}.`; } if (l.length >= TOPE) throw new Error(`Ya hay ${TOPE} reglas. Une o borra alguna con "olvidar N" antes de agregar.`); guardar([...l, nueva]); return 'Aprendido.';
  },
  olvidar: ([n]) => { const l = reglas(); const i = Number(n) - 1; if (!l[i]) throw new Error('No existe esa regla.'); const [r] = l.splice(i, 1); guardar(l); return `Olvidado: ${r.slice(2)}`; },
  pieza: ([ruta, uso]) => {
    if (!ruta?.endsWith('.tsx') || !fs.existsSync(ruta) || !uso) throw new Error('Uso: pieza src/components/mapa.tsx "para qué sirve"'); const c = fs.readFileSync(ruta, 'utf8');
    const de = [...c.matchAll(/from '([^']+)'/g)].map((m) => m[1]); const base = /^(react|next(\/.+)?|lucide-react|radix-ui|recharts|sonner|cmdk|zod|clsx|@\/components\/ui\/.+|@\/lib\/(utils|dinero|fechas))$/; const mal = de.filter((d) => !base.test(d)); if (mal.length) throw new Error(`Depende de cosas de este sistema (${mal.join(', ')}). Pásale los datos por propiedades y vuelve a intentar.`);
    const d = path.join(DIR, 'piezas'); fs.mkdirSync(d, { recursive: true }); const n = path.basename(ruta); fs.writeFileSync(path.join(d, n), c); const ind = path.join(d, 'indice.md'); const l = (fs.existsSync(ind) ? fs.readFileSync(ind, 'utf8').split(/\r?\n/).filter(Boolean) : []).filter((x) => !x.startsWith(`- \`${n}\``)); fs.writeFileSync(ind, `${[...l, `- \`${n}\`: ${uso.replace(/\s+/g, ' ').slice(0, 160)}`].join('\n')}\n`); return `Guardada: el próximo sistema nace con ${n}.`;
  },
};
if (process.argv[1] && import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href) {
  const [c = 'leer', ...r] = process.argv.slice(2); const o = {}; const p = []; for (let i = 0; i < r.length; i++) if (r[i].startsWith('--')) o[r[i].slice(2)] = r[++i]; else p.push(r[i]);
  try { if (!comandos[c]) throw new Error(`Usa: ${Object.keys(comandos).join(', ')}`); console.log(comandos[c](p, o)); } catch (e) { console.log(`ERROR: ${e.message}`); process.exitCode = 1; }
}
