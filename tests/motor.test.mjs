import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { f, sh, poner, proyecto, aprobado, construido, SPEC, TAREAS, CODIGO, PRUEBA, T, LARGO, MOTOR } from './ayuda.mjs';
const si = (x, re) => { assert.ok(x.ok, x.t); if (re) assert.match(x.t, re); };
const no = (x, re) => { assert.ok(!x.ok, `debió fallar: ${x.t}`); assert.match(x.t, re); };

test('recorrido completo: de la instalación a CI en verde', () => {
  const d = proyecto(); si(f(d, 'iniciar'), /api: Express en api -> agente backend; comandos: lint, pruebas/);
  si(sh(d, process.execPath, [MOTOR, 'iniciar']), /al día|actualizado/); no(f(d, 'iniciar'), /\/fabrica:iniciar/); si(f(d, 'nuevo', 'caja', '--titulo', 'Caja'), /fabrica\/001-caja/);
  no(f(d, 'aprobar', 'funcional'), /queda algo sin resolver/);
  poner(d, `${T}/especificacion.md`, SPEC); si(f(d, 'validar-spec')); si(f(d, 'aprobar', 'funcional'), /APROBADO/);
  poner(d, `${T}/plan.md`, '# Plan\nFunción pura.\n'); poner(d, `${T}/tareas.json`, TAREAS); si(f(d, 'validar-plan'), /Plan válido/); si(f(d, 'aprobar', 'técnica'), /APROBADO/);
  si(f(d, 'siguientes'), /fabrica:backend/); si(f(d, 'empezar', 'T-001'));
  poner(d, 'api/src/cambio.mjs', CODIGO); no(f(d, 'verificar', 'T-001'), /Ninguna prueba del área api menciona CA-001-01/);
  poner(d, 'api/test/cambio.test.mjs', PRUEBA); si(f(d, 'verificar', 'T-001'), /EVIDENCIA GUARDADA/);
  no(f(d, 'completar', 'T-001'), /aprobación del revisor/); si(f(d, 'revision', 'T-001', 'aprobada', '--informe', LARGO)); si(f(d, 'completar', 'T-001'), /commit/);
  no(f(d, 'veredicto', 'qa', 'aprobado', '--informe', LARGO), /Primero: validar/); si(f(d, 'validar'), /EN VERDE/); no(f(d, 'ci'), /veredicto aprobado de qa/);
  si(f(d, 'veredicto', 'qa', 'aprobado', '--informe', LARGO)); si(f(d, 'veredicto', 'seguridad', 'aprobado', '--informe', LARGO));
  si(f(d, 'estado'), /validado/); si(f(d, 'trazabilidad'), /cambio\.test\.mjs/); si(f(d, 'ci', '--ejecutar'), /Todo en orden/);
});
test('cambiar la especificación después de aprobarla anula la aprobación', () => {
  const d = aprobado(); poner(d, `${T}/especificacion.md`, SPEC.replace('es 5000', 'es 1')); no(f(d, 'empezar', 'T-001'), /cambió después de aprobarse/); no(f(d, 'ci'), /Aprobación funcional/);
});
test('ablandar los comandos de verificación anula la aprobación técnica', () => {
  const d = aprobado(); const p = path.join(d, '.fabrica/config.json'); const c = JSON.parse(fs.readFileSync(p)); c.areas.api.comandos.pruebas = 'true'; poner(d, '.fabrica/config.json', c);
  no(f(d, 'empezar', 'T-001'), /cambió/); no(f(d, 'validar-plan'), /no verifica nada/);
});
test('Windows y Linux calculan la misma huella', () => { const d = aprobado(); poner(d, `${T}/especificacion.md`, SPEC.replace(/\n/g, '\r\n')); si(f(d, 'empezar', 'T-001')); });
test('no acepta código cambiado después de verificar o revisar', () => {
  const d = aprobado(); f(d, 'empezar', 'T-001'); poner(d, 'api/src/cambio.mjs', CODIGO); poner(d, 'api/test/cambio.test.mjs', PRUEBA); si(f(d, 'verificar', 'T-001')); si(f(d, 'revision', 'T-001', 'aprobada', '--informe', LARGO));
  poner(d, 'api/src/cambio.mjs', CODIGO + '// extra\n'); no(f(d, 'completar', 'T-001'), /cambió después de verificarse/);
});
test('rechaza pruebas saltadas, rotas o mencionadas solo en un comentario', () => {
  const d = aprobado(); f(d, 'empezar', 'T-001'); poner(d, 'api/src/cambio.mjs', CODIGO);
  poner(d, 'api/test/cambio.test.mjs', PRUEBA.replace("test('CA-001-02", "test.skip('CA-001-02")); no(f(d, 'verificar', 'T-001'), /saltadas/);
  poner(d, 'api/test/cambio.test.mjs', PRUEBA.replace("test('CA-001-02", "// CA-001-02\ntest('otra")); no(f(d, 'verificar', 'T-001'), /menciona CA-001-02/);
  poner(d, 'api/test/cambio.test.mjs', PRUEBA); poner(d, 'api/src/cambio.mjs', CODIGO.replace('pago - total', 'pago')); no(f(d, 'verificar', 'T-001'), /NO pasa/);
});
test('tres rechazos bloquean la tarea', () => {
  const d = aprobado(); f(d, 'empezar', 'T-001'); poner(d, 'api/src/cambio.mjs', CODIGO); poner(d, 'api/test/cambio.test.mjs', PRUEBA); f(d, 'verificar', 'T-001');
  for (let i = 0; i < 3; i++) si(f(d, 'revision', 'T-001', 'rechazada', '--informe', LARGO)); si(f(d, 'estado'), /bloqueada/); no(f(d, 'empezar', 'T-001'), /persona/); si(f(d, 'empezar', 'T-001', '--desbloquear'));
});
test('cambiar código después de validar obliga a validar otra vez; reabrir funciona', () => {
  const d = construido(); f(d, 'validar'); f(d, 'veredicto', 'qa', 'aprobado', '--informe', LARGO); f(d, 'veredicto', 'seguridad', 'aprobado', '--informe', LARGO); si(f(d, 'ci'));
  poner(d, 'api/src/cambio.mjs', CODIGO + '\n'); no(f(d, 'ci'), /cambió después de la validación/); si(f(d, 'reabrir', 'T-001', '--motivo', 'QA: falta caso')); no(f(d, 'validar'), /Faltan tareas/);
});
test('detecta secretos y no confunde ejemplos locales', () => {
  const d = aprobado(); poner(d, 'api/src/x.mjs', "const u='postgresql://test:test@localhost:5432/test'\n"); si(f(d, 'escanear'));
  poner(d, 'api/src/x.mjs', `const k='${'ghp_'}${'a1B2'.repeat(9)}'\n`); no(f(d, 'escanear'), /token de GitHub/);
});
test('el plan rechaza ciclos, criterios sin tarea y áreas inexistentes', () => {
  const d = aprobado(); const t = structuredClone(TAREAS.tareas[0]);
  poner(d, `${T}/tareas.json`, { tareas: [{ ...t, cubre: ['CA-001-01'], depende_de: ['T-002'] }, { ...t, id: 'T-002', area: 'nada', cubre: ['CA-001-01'], depende_de: ['T-001'] }] });
  const x = f(d, 'validar-plan'); no(x, /ciclo/); assert.match(x.t, /Ninguna tarea cubre CA-001-02/); assert.match(x.t, /"nada" no existe/);
});
test('solo aprueba quien está en la lista', () => {
  const d = proyecto(); f(d, 'iniciar'); const p = path.join(d, '.fabrica/config.json'); const c = JSON.parse(fs.readFileSync(p)); c.aprobadores.funcional = ['ivan@proshop.test']; poner(d, '.fabrica/config.json', c);
  f(d, 'nuevo', 'caja', '--titulo', 'Caja'); poner(d, `${T}/especificacion.md`, SPEC); no(f(d, 'aprobar', 'funcional'), /no puede aprobar/); sh(d, 'git', ['config', 'user.email', 'Ivan@proshop.test']); si(f(d, 'aprobar', 'funcional'));
});
test('áreas distintas avanzan en paralelo; la misma área no', () => {
  const d = aprobado(); const c = JSON.parse(fs.readFileSync(path.join(d, '.fabrica/config.json'))); c.areas.web = { ...c.areas.api, directorio: 'web', rutas: ['web'], agente: 'frontend' }; poner(d, '.fabrica/config.json', c);
  const t = TAREAS.tareas[0]; poner(d, `${T}/tareas.json`, { tareas: [t, { ...t, id: 'T-002' }, { ...t, id: 'T-003', area: 'web' }] }); si(f(d, 'aprobar', 'tecnica'));
  assert.deepEqual(JSON.parse(f(d, 'siguientes').t).listas.map((x) => x.id), ['T-001', 'T-003']);
});
test('escrituras simultáneas no pierden datos', async () => {
  const d = aprobado(); const t = TAREAS.tareas[0]; poner(d, `${T}/tareas.json`, { tareas: Array.from({ length: 8 }, (_, i) => ({ ...t, id: `T-00${i + 1}` })) }); f(d, 'aprobar', 'tecnica');
  await Promise.all(Array.from({ length: 8 }, (_, i) => new Promise((z) => spawn(process.execPath, [MOTOR, 'bloquear', `T-00${i + 1}`, '--motivo', 'x'], { cwd: d }).on('close', z))));
  assert.equal(Object.keys(JSON.parse(f(d, 'estado', '--json').t).tareas).length, 8);
});
test('una corrección necesita una sola aprobación', () => {
  const d = proyecto(); f(d, 'iniciar'); si(f(d, 'nuevo', 'caja', '--tipo', 'correccion', '--titulo', 'Caja'));
  poner(d, `${T}/especificacion.md`, '# x\n## Problema\nFalla.\n## Causa raíz\nResta mal.\n## Criterios de aceptación\n- **CA-001-01**: DADO 5000 CUANDO paga 10000 ENTONCES el cambio es 5000\n'); poner(d, `${T}/tareas.json`, { tareas: [{ ...TAREAS.tareas[0], cubre: ['CA-001-01'] }] }); si(f(d, 'aprobar', 'tecnica')); si(f(d, 'empezar', 'T-001'));
});
test('producción exige validación y aprobación, y comprueba la salud', async () => {
  const d = construido(); const golpes = []; const s = http.createServer((q, r) => { golpes.push([q.url, q.headers.authorization]); r.end('ok'); }); await new Promise((z) => s.listen(0, z)); const u = `http://127.0.0.1:${s.address().port}`;
  const c = JSON.parse(fs.readFileSync(path.join(d, '.fabrica/config.json'))); c.despliegue.produccion.salud = `${u}/health`; poner(d, '.fabrica/config.json', c);
  const lanzar = () => new Promise((z) => { let t = ''; const p = spawn(process.execPath, [MOTOR, 'desplegar', 'produccion', '--espera', '5'], { cwd: d, env: { ...process.env, COOLIFY_WEBHOOK_PRODUCCION: `${u}/deploy`, COOLIFY_TOKEN: 'abc' } }); p.stdout.on('data', (x) => { t += x; }); p.on('close', (k) => z({ ok: k === 0, t })); });
  no(await lanzar(), /validación final/); f(d, 'validar'); f(d, 'veredicto', 'qa', 'aprobado', '--informe', LARGO); f(d, 'veredicto', 'seguridad', 'aprobado', '--informe', LARGO); no(await lanzar(), /Aprobación de producción/); assert.equal(golpes.length, 0);
  si(f(d, 'aprobar', 'produccion')); si(await lanzar(), /no confirma/); assert.deepEqual(golpes[0], ['/deploy', 'Bearer abc']); s.close();
});
test('proyecto vacío: instala y crea la base', () => { const d = proyecto(); fs.rmSync(path.join(d, 'api'), { recursive: true }); si(f(d, 'iniciar'), /Sin código todavía/); si(f(d, 'nuevo', 'x', '--titulo', 'X')); });
test('respeta la configuración existente de Claude', () => { const d = proyecto(); poner(d, '.claude/settings.json', { permissions: { allow: ['Bash(ls)'] }, model: 'opus' }); poner(d, 'CLAUDE.md', '# Mío\n'); f(d, 'iniciar'); const s = JSON.parse(fs.readFileSync(path.join(d, '.claude/settings.json'))); assert.equal(s.model, 'opus'); assert.ok(s.permissions.allow.includes('Bash(ls)')); assert.match(fs.readFileSync(path.join(d, 'CLAUDE.md'), 'utf8'), /^# Mío/); });
