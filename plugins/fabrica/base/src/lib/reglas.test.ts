import assert from 'node:assert/strict';
import { test } from 'node:test';
import { aCentavos, dinero } from './dinero';
import { diasEntre, sumarDias } from './fechas';

test('montos escritos de distintas formas', () => {
  for (const [t, c] of [['1.250,50', 125050], ['1250.5', 125050], ['1250', 125000], ['1.250', 125000], ['0,05', 5], ['Bs 12,5', 1250]] as const) assert.equal(aCentavos(t), c, t);
  for (const t of ['', 'abc', '-5', '1,234,5']) assert.equal(aCentavos(t), null, t);
  assert.match(dinero(125050), /^Bs 1\D250,50$/);
});
test('días en cambio de mes y año', () => { assert.equal(sumarDias('2026-12-31', 1), '2027-01-01'); assert.equal(diasEntre('2027-02-27', '2027-03-01'), 2); });
