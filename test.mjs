import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { calculate } from './tool.mjs';

const example = JSON.parse(readFileSync(new URL('./example.json', import.meta.url), 'utf8'));

test('season changes the cheaper plan', () => {
  const rows = calculate(example);
  assert.deepEqual(rows.map(m => [m.A.totalRub,m.B.totalRub]),[[1860,2310],[9340,6350]]);
});
test('transfers exactly at limit, no extra payment', () => {
  const months = [{payments:10,cardSales:0,transfers:50000}];
  const [r] = calculate({...example,months});
  assert.equal(r.A.totalRub,0);
  assert.equal(r.B.totalRub,1190);
});
test('reject fractional payment counts and negative sales', () => {
  for (const bad of [{payments:1.5},{cardSales:-1}])
    assert.throws(() => calculate({...example,months:[{...example.months[0],...bad}]}));
});
