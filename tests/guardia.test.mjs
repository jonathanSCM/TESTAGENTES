import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { f, sh, poner, proyecto, aprobado, PLUGIN, T, CODIGO, PRUEBA } from './ayuda.mjs';
const G = path.join(PLUGIN, 'scripts', 'guardia.mjs');
const llamar = (d, modo, x) => { const r = sh(d, process.execPath, [G, modo], {}, JSON.stringify({ cwd: d, ...x })); return r.t ? JSON.parse(r.t) : null; };
const bash = (d, command, rol) => llamar(d, 'antes', { tool_name: 'Bash', tool_input: { command }, agent_type: rol && `fabrica:${rol}` })?.hookSpecificOutput.permissionDecision || 'libre';
const escribir = (d, p, rol, tool_name = 'Write') => llamar(d, 'antes', { tool_name, tool_input: { file_path: path.join(d, p) }, agent_type: rol && `fabrica:${rol}` })?.hookSpecificOutput.permissionDecision || 'libre';
const d = aprobado(); const M = 'node .fabrica/bin/fabrica.mjs';
const casos = {
  deny: [
    `${M} aprobar funcional`, `cd api && node ../.fabrica/bin/fabrica.mjs aprobar tecnica`, `bash -c "${M} aprobar tecnica"`, `echo $(${M} aprobar tecnica)`, `echo "$(${M} aprobar tecnica)"`, `node "/x y/fabrica.mjs" aprobar tecnica`, `X=1 ${M} aprobar tecnica`,
    `${M} desplegar produccion`, `${M} fusionar`, `${M} gasto 50`, `${M} gasto --limite 50`, `${M} revision T-001 aprobada --informe x`, `${M} veredicto qa aprobado`,
    'git push --force', 'git push -f origin x', 'git push origin main', 'git push origin HEAD:main', 'git push origin +x', 'git -C . push origin main', 'git push origin --delete x', 'git commit -m "x" --no-verify', 'git commit -nm x', 'ls; git push origin main', 'gh pr merge 3', 'gh pr review 3 --approve', 'gh api repos/a/b/pulls/3/merge -X PUT',
    'cat .env', 'cat ./api/.env.production', 'grep KEY .env', 'cp .env x', 'rm -rf .', 'rm -rf .git', 'rm -rf /', 'rm -r -f .fabrica', `echo '{}' > ${T}/estado.json`, `sed -i s/a/b/ ${T}/estado.json`, `node -e "require('fs').writeFileSync('${T}/estado.json','')"`, `git checkout main -- ${T}/estado.json`, 'echo x > .fabrica/bin/fabrica.mjs', 'echo A=1 > .env',
  ],
  ask: ['git reset --hard', 'git clean -fd', 'npx prisma migrate reset', 'npx prisma db push --accept-data-loss', 'psql -c "DROP TABLE x"', 'git checkout .'],
  libre: ['npm test', `${M} gasto`, `${M} gasto --trabajo 001`, `${M} ficha T-001`, 'git merge main', `${M} verificar T-001`, `${M} completar T-001`, `${M} desplegar staging`, 'git push -u origin fabrica/001-caja', 'git push', 'git commit -m "no se hace git push origin main ni --no-verify"', 'git commit -m "quita DROP TABLE x"', 'cat .env.example', 'cat .env.test', 'rm -rf api/dist', `cat ${T}/estado.json`, `git add ${T}/estado.json`, 'gh pr create --title "aprobar"', 'grep -rn "aprobar" src', 'npx prisma migrate dev --name x', 'git checkout main'],
};
for (const [e, l] of Object.entries(casos)) for (const c of l) test(`shell ${e}: ${c}`, () => assert.equal(bash(d, c), e));
test('cada rol registra solo lo suyo', () => {
  assert.equal(bash(d, `${M} revision T-001 aprobada --informe x`, 'revisor'), 'libre'); assert.equal(bash(d, `${M} revision T-001 aprobada --informe x`, 'backend'), 'deny');
  assert.equal(bash(d, `${M} veredicto qa aprobado`, 'qa'), 'libre'); assert.equal(bash(d, `${M} veredicto seguridad aprobado`, 'qa'), 'deny'); assert.equal(bash(d, `${M} completar T-001`, 'backend'), 'deny'); assert.equal(bash(d, `${M} aprobar tecnica`, 'revisor'), 'deny');
});
test('cada rol escribe solo donde le toca', () => {
  const v = (p, r, e, t) => assert.equal(escribir(d, p, r, t), e, `${r} ${p}`);
  v('api/src/a.ts', 'backend', 'libre'); v('api/src/a.ts', 'frontend', 'deny'); v('api/src/a.ts', 'arquitecto', 'deny'); v(`${T}/plan.md`, 'arquitecto', 'libre'); v(`${T}/plan.md`, 'backend', 'deny'); v('.fabrica/config.json', 'backend', 'deny');
  v('api/src/a.ts', 'qa', 'deny'); v('api/test/a.test.ts', 'qa', 'libre'); v('e2e/a.spec.ts', 'qa', 'libre'); v('api/src/a.ts', 'revisor', 'deny'); v(`${T}/estado.json`, undefined, 'deny'); v('.env', undefined, 'deny', 'Read'); v('.env.example', undefined, 'libre', 'Read'); v('../fuera.txt', 'backend', 'libre');
});
test('sin aprobación no se escribe código, pero sí documentos', () => {
  const x = proyecto(); f(x, 'iniciar'); assert.equal(escribir(x, 'api/a.ts'), 'libre'); f(x, 'nuevo', 'caja', '--titulo', 'Caja');
  assert.equal(escribir(x, 'api/a.ts'), 'deny'); assert.equal(escribir(x, 'api/a.ts', 'backend'), 'deny'); assert.equal(escribir(x, `${T}/especificacion.md`, 'analista'), 'libre');
});
test('un programador no termina sin evidencia en verde', () => {
  const x = aprobado(); const fin = (o = {}) => llamar(x, 'fin', { agent_type: 'fabrica:backend', stop_hook_active: false, ...o }); assert.equal(fin(), null);
  f(x, 'empezar', 'T-001'); assert.equal(fin().decision, 'block'); assert.equal(fin({ stop_hook_active: true }), null); assert.equal(fin({ agent_type: 'fabrica:frontend' }), null);
  poner(x, 'api/src/cambio.mjs', CODIGO); poner(x, 'api/test/c.test.mjs', PRUEBA); f(x, 'verificar', 'T-001'); assert.equal(fin(), null); poner(x, 'api/src/cambio.mjs', CODIGO + '//\n'); assert.equal(fin().decision, 'block');
});
test('nadie fusiona a main por su cuenta', () => { const x = proyecto(); f(x, 'iniciar'); assert.equal(bash(x, 'git merge fabrica/001-x'), 'deny'); });
test('si el motor pide parar, el agente puede terminar', () => { const x = aprobado(); f(x, 'empezar', 'T-001'); for (let i = 0; i < 4; i++) f(x, 'verificar', 'T-001'); assert.equal(llamar(x, 'fin', { agent_type: 'fabrica:backend' }), null); });
test('fuera de un proyecto de la fábrica no interviene', () => { const x = proyecto(); assert.equal(bash(x, 'git push --force'), 'libre'); });
