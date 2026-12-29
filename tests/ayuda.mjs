import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
export const PLUGIN = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'plugins', 'fabrica');
export const MOTOR = path.join(PLUGIN, 'scripts', 'fabrica.mjs');
const limpio = { ...process.env }; for (const k of ['GITHUB_HEAD_REF', 'NODE_TEST_CONTEXT', 'NODE_OPTIONS']) delete limpio[k];
export const sh = (d, c, a, env = {}, input) => { const x = spawnSync(c, a, { cwd: d, encoding: 'utf8', env: { ...limpio, ...env }, input }); return { ok: x.status === 0, codigo: x.status, t: (x.stdout || '') + (x.stderr || '') }; };
export const f = (d, ...a) => sh(d, process.execPath, [fs.existsSync(path.join(d, '.fabrica/bin/fabrica.mjs')) ? path.join(d, '.fabrica/bin/fabrica.mjs') : MOTOR, ...a]);
export const poner = (d, r, t) => { const p = path.join(d, r); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, typeof t === 'string' ? t : JSON.stringify(t, null, 2)); };
export function proyecto() {
  const d = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'fabrica con espacio ')));
  sh(d, 'git', ['init', '-b', 'main']); sh(d, 'git', ['config', 'user.name', 'Persona Uno']); sh(d, 'git', ['config', 'user.email', 'uno@ejemplo.test']);
  poner(d, 'api/package.json', { name: 'api', type: 'module', dependencies: { express: '5' }, scripts: { lint: 'node --check src/cambio.mjs', test: 'node --test' } });
  return d;
}
export const SPEC = `# Caja
## Objetivo
Calcular el cambio sin errores.
## Usuarios y permisos
Cajero.
## Requisitos
- **RF-01**: el sistema calcula el cambio en centavos.
## Criterios de aceptación
- **CA-001-01** (RF-01): DADO un total de 5000 CUANDO paga 10000 ENTONCES el cambio es 5000
- **CA-001-02** (RF-01): DADO un total de 5000 CUANDO paga 4000 ENTONCES falla con "Pago insuficiente"
## Datos y reglas de negocio
Centavos enteros.
## Textos, estados vacíos y errores
"Pago insuficiente".
## Fuera de alcance
Tarjetas.
`;
export const TAREAS = { tareas: [{ id: 'T-001', titulo: 'Cálculo de cambio', area: 'api', riesgo: 'alto', depende_de: [], cubre: ['CA-001-01', 'CA-001-02'], archivos: ['api/src/cambio.mjs'], descripcion: 'Función pura que recibe total y pago en centavos y devuelve el cambio.', listo_cuando: ['devuelve 5000'] }] };
export const CODIGO = `export function cambio(total, pago) { if (pago < total) throw new Error('Pago insuficiente'); return pago - total; }\n`;
export const PRUEBA = `import test from 'node:test'; import assert from 'node:assert/strict'; import { cambio } from '../src/cambio.mjs';
test('CA-001-01 cambio exacto', () => assert.equal(cambio(5000, 10000), 5000));
test('CA-001-02 pago insuficiente', () => assert.throws(() => cambio(5000, 4000), /Pago insuficiente/));\n`;
export const T = '.fabrica/trabajos/001-caja';
export const LARGO = 'Revisé cada criterio contra el código y las pruebas, sin hallazgos.';
export function aprobado() {
  const d = proyecto(); f(d, 'iniciar'); f(d, 'nuevo', 'caja', '--titulo', 'Caja');
  poner(d, `${T}/especificacion.md`, SPEC); f(d, 'aprobar', 'funcional');
  poner(d, `${T}/plan.md`, '# Plan\nFunción pura.\n'); poner(d, `${T}/tareas.json`, TAREAS); f(d, 'aprobar', 'tecnica'); return d;
}
export function construido() { const d = aprobado(); f(d, 'empezar', 'T-001'); poner(d, 'api/src/cambio.mjs', CODIGO); poner(d, 'api/test/cambio.test.mjs', PRUEBA); f(d, 'verificar', 'T-001'); f(d, 'revision', 'T-001', 'aprobada', '--informe', LARGO); f(d, 'completar', 'T-001'); return d; }
