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
  si(f(d, 'veredicto', 'qa', 'aprobado', '--informe', LARGO)); si(f(d, 'veredicto', 'revision', 'aprobado', '--informe', LARGO));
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
  const d = construido(); f(d, 'validar'); f(d, 'veredicto', 'qa', 'aprobado', '--informe', LARGO); f(d, 'veredicto', 'revision', 'aprobado', '--informe', LARGO); si(f(d, 'ci'));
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
  const d = proyecto(); f(d, 'iniciar'); const p = path.join(d, '.fabrica/config.json'); const c = JSON.parse(fs.readFileSync(p)); c.aprobadores.funcional = ['dos@ejemplo.test']; poner(d, '.fabrica/config.json', c);
  f(d, 'nuevo', 'caja', '--titulo', 'Caja'); poner(d, `${T}/especificacion.md`, SPEC); no(f(d, 'aprobar', 'funcional'), /no puede aprobar/); sh(d, 'git', ['config', 'user.email', 'Dos@ejemplo.test']); si(f(d, 'aprobar', 'funcional'));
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
  const lanzar = () => new Promise((z) => { let t = ''; const p = spawn(process.execPath, [MOTOR, 'desplegar', 'produccion', '--espera', '5'], { cwd: d, env: { ...process.env, DESPLIEGUE_PRODUCCION: `${u}/deploy`, DESPLIEGUE_TOKEN: 'abc' } }); p.stdout.on('data', (x) => { t += x; }); p.on('close', (k) => z({ ok: k === 0, t })); });
  no(await lanzar(), /validación final/); f(d, 'validar'); f(d, 'veredicto', 'qa', 'aprobado', '--informe', LARGO); f(d, 'veredicto', 'revision', 'aprobado', '--informe', LARGO); no(await lanzar(), /Aprobación de producción/); assert.equal(golpes.length, 0);
  si(f(d, 'aprobar', 'produccion')); si(await lanzar(), /no confirma/); assert.deepEqual(golpes[0], ['/deploy', 'Bearer abc']); s.close();
});
test('proyecto vacío: instala y crea la base', () => { const d = proyecto(); fs.rmSync(path.join(d, 'api'), { recursive: true }); si(f(d, 'iniciar'), /Sin código todavía/); si(f(d, 'nuevo', 'x', '--titulo', 'X')); });
test('respeta la configuración existente de Claude', () => { const d = proyecto(); poner(d, '.claude/settings.json', { permissions: { allow: ['Bash(ls)'] }, model: 'opus' }); poner(d, 'CLAUDE.md', '# Mío\n'); f(d, 'iniciar'); const s = JSON.parse(fs.readFileSync(path.join(d, '.claude/settings.json'))); assert.equal(s.model, 'opus'); assert.ok(s.permissions.allow.includes('Bash(ls)')); assert.match(fs.readFileSync(path.join(d, 'CLAUDE.md'), 'utf8'), /^# Mío/); });

const conf = (d, fn) => { const p = path.join(d, '.fabrica/config.json'); const c = JSON.parse(fs.readFileSync(p)); fn(c); poner(d, '.fabrica/config.json', c); };
const bajo = () => { const d = aprobado(); poner(d, `${T}/tareas.json`, { tareas: [{ ...TAREAS.tareas[0], riesgo: 'bajo' }] }); si(f(d, 'aprobar', 'tecnica')); return d; };
test('ahorro: riesgo bajo usa haiku y no paga revisión propia; alto usa sonnet y sí', () => {
  let x = JSON.parse(f(aprobado(), 'siguientes').t).listas[0]; assert.deepEqual([x.modelo, x.revision], ['sonnet', true]);
  const d = bajo(); x = JSON.parse(f(d, 'siguientes').t).listas[0]; assert.deepEqual([x.modelo, x.revision], ['haiku', false]);
  f(d, 'empezar', 'T-001'); poner(d, 'api/src/cambio.mjs', CODIGO); poner(d, 'api/test/cambio.test.mjs', PRUEBA); si(f(d, 'verificar', 'T-001'), /se revisa junto con todo al final/); si(f(d, 'completar', 'T-001'), /commit/);
  si(f(d, 'validar')); f(d, 'veredicto', 'qa', 'aprobado', '--informe', LARGO); no(f(d, 'ci'), /veredicto aprobado de revision/); f(d, 'veredicto', 'revision', 'aprobado', '--informe', LARGO); si(f(d, 'ci'));
});
test('ahorro: tras 4 fallos sube de modelo, y al agotar los modelos se detiene', () => {
  const d = bajo(); poner(d, 'api/src/cambio.mjs', CODIGO); const falla4 = () => { let x; for (let i = 0; i < 4; i++) x = f(d, 'verificar', 'T-001'); return x; };
  si(f(d, 'empezar', 'T-001'), /haiku/); no(falla4(), /DETENTE[\s\S]*sonnet/); si(f(d, 'empezar', 'T-001'), /sonnet/); no(falla4(), /opus/); si(f(d, 'empezar', 'T-001'), /opus/); no(falla4(), /bloqueada/); no(f(d, 'empezar', 'T-001'), /persona/);
});
test('un rechazo sube de haiku a sonnet y llega en la ficha', () => { const d = bajo(); f(d, 'empezar', 'T-001'); poner(d, 'api/src/cambio.mjs', CODIGO); poner(d, 'api/test/cambio.test.mjs', PRUEBA); f(d, 'verificar', 'T-001'); si(f(d, 'revision', 'T-001', 'rechazada', '--informe', LARGO)); si(f(d, 'empezar', 'T-001'), /sonnet/); si(f(d, 'ficha', 'T-001'), /Rechazo que debes corregir/); });
test('avisa si algo delicado se marca como riesgo bajo, y exige declarar el riesgo', () => { const d = aprobado(); const t = TAREAS.tareas[0]; poner(d, `${T}/tareas.json`, { tareas: [{ ...t, riesgo: 'bajo', titulo: 'Registrar pago' }] }); si(f(d, 'validar-plan'), /AVISO .*delicado/); poner(d, `${T}/tareas.json`, { tareas: [{ ...t, riesgo: undefined }] }); no(f(d, 'validar-plan'), /falta "riesgo"/); });
test('modo completo: revisión de todo y seguridad aparte; cambiar de modo exige aprobar', () => { const d = bajo(); conf(d, (c) => { c.modo = 'completo'; }); no(f(d, 'siguientes'), /cambió/); si(f(d, 'aprobar', 'tecnica')); const x = JSON.parse(f(d, 'siguientes').t).listas[0]; assert.deepEqual([x.modelo, x.revision], ['sonnet', true]); });
test('la ficha trae solo lo de la tarea', () => {
  const d = aprobado(); poner(d, `${T}/plan.md`, '# Plan\n## Contratos\n### POST /cambio\nentrada total\n### GET /otro\nno hace falta\n'); poner(d, `${T}/tareas.json`, { tareas: [{ ...TAREAS.tareas[0], cubre: ['CA-001-01', 'CA-001-02'], plan: ['POST /cambio'] }] });
  const x = f(d, 'ficha', 'T-001'); si(x, /CA-001-01/); assert.match(x.t, /entrada total/); assert.doesNotMatch(x.t, /no hace falta/); assert.match(x.t, /El servidor decide/);
  poner(d, `${T}/tareas.json`, { tareas: [{ ...TAREAS.tareas[0], plan: ['No existe'] }] }); no(f(d, 'validar-plan'), /no tiene un título/);
});
test('mide el gasto, no lo cuenta dos veces y frena al llegar al límite', async () => {
  const { sumarUso } = await import('../plugins/fabrica/scripts/fabrica.mjs'); const G = path.join(path.dirname(MOTOR), 'guardia.mjs'); const d = aprobado(); const tr = path.join(d, 'api', 't.jsonl');
  const m = (id, model, i, o, cr = 0, cw = 0) => JSON.stringify({ type: 'assistant', message: { id, model, usage: { input_tokens: i, output_tokens: o, cache_read_input_tokens: cr, cache_creation_input_tokens: cw } } });
  poner(d, 'api/t.jsonl', [m('a', 'claude-haiku-5-5', 50000, 10000), m('a', 'claude-haiku-5-5', 50000, 10000), m('b', 'claude-sonnet-5-6', 0, 100000, 1000000, 0), m('c', 'claude-opus-5-6', 0, 0, 0, 100000), '{"usage" roto'].join('\n'));
  assert.ok(Math.abs(sumarUso(tr).usd - (0.005 + 0.005 + 1 + 0.1 + 0.5)) < 1e-9);
  const ev = (o) => sh(d, process.execPath, [G, 'gasto'], {}, JSON.stringify({ cwd: d, session_id: 's1', ...o }));
  for (let i = 0; i < 2; i++) assert.equal(ev({ hook_event_name: 'SubagentStop', agent_id: 'x', agent_type: 'fabrica:backend', agent_transcript_path: tr }).t, ''); ev({ hook_event_name: 'Stop', transcript_path: tr });
  si(f(d, 'gasto'), /backend \| 1 \|[\s\S]*coordinador[\s\S]*Total: US\$ 3\.22 de 10/); si(f(d, 'gasto', '3'), /Límite por trabajo: US\$ 3/); no(f(d, 'empezar', 'T-001'), /límite de gasto/); si(f(d, 'gasto', '20')); si(f(d, 'empezar', 'T-001'));
});
test('fusiona en local solo si está validado, y ante un conflicto no cambia nada', () => {
  const listo = () => { const d = construido(); f(d, 'validar'); f(d, 'veredicto', 'qa', 'aprobado', '--informe', LARGO); f(d, 'veredicto', 'revision', 'aprobado', '--informe', LARGO); return d; };
  no(f(construido(), 'fusionar'), /validación final/); let d = listo(); sh(d, 'git', ['add', '-A']); sh(d, 'git', ['commit', '-m', 'resto']); si(f(d, 'fusionar'), /FUSIONADO/); assert.equal(sh(d, 'git', ['branch', '--show-current']).t.trim(), 'main'); assert.ok(fs.existsSync(path.join(d, 'api/src/cambio.mjs')));
  d = listo(); sh(d, 'git', ['add', '-A']); sh(d, 'git', ['commit', '-m', 'resto']); sh(d, 'git', ['checkout', 'main']); poner(d, 'api/src/cambio.mjs', 'otro\n'); sh(d, 'git', ['add', '-A']); sh(d, 'git', ['commit', '-m', 'choque']); sh(d, 'git', ['checkout', 'fabrica/001-caja']); no(f(d, 'fusionar'), /conflictos/); assert.equal(sh(d, 'git', ['branch', '--show-current']).t.trim(), 'fabrica/001-caja');
});
test('instala en local, sin archivos de GitHub salvo que se pidan', () => { const d = proyecto(); f(d, 'iniciar'); assert.ok(!fs.existsSync(path.join(d, '.github'))); si(sh(d, process.execPath, [MOTOR, 'iniciar', '--con-github'])); assert.ok(fs.existsSync(path.join(d, '.github/workflows/fabrica.yml'))); });
