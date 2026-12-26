function integer(value, max = 10_000_000) {
  if (!Number.isSafeInteger(value) || value < 0 || value > max) throw new RangeError();
  return value;
}

// Money is stored as integer kopecks until the final output.
function kopecks(value) {
  if (typeof value !== 'number' || !/^\d+(?:\.\d{1,2})?$/.test(String(value)) || value > 10_000_000) {
    throw new RangeError();
  }
  return Math.round(value * 100);
}

const commission = (base, rate) => Math.round(base * integer(rate,10000) / 10000);

function bill(month, plan) {
  const count = integer(month.payments,100000) - integer(plan.included,100000);
  const excess = kopecks(month.transfers) - kopecks(plan.transferLimit);
  const fee = kopecks(plan.fee);
  const payments = Math.max(0,count) * kopecks(plan.extraPayment);
  const acquiring = commission(kopecks(month.cardSales),plan.acquiringBps);
  const transfers = commission(Math.max(0,excess),plan.excessBps);
  const total = fee + payments + acquiring + transfers;
  return { fee:fee/100, payments:payments/100, acquiring:acquiring/100,
    transfers:transfers/100, totalRub:total/100 };
}

export function calculate({months,plans}) {
  if (!Array.isArray(months) || !months.length || months.length > 120 ||
      !Array.isArray(plans) || plans.length !== 2) throw new RangeError();
  return months.map((month,i) => ({
    month:i+1, A:bill(month,plans[0]), B:bill(month,plans[1])
  }));
}

import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const file = process.argv[2] || new URL('./example.json', import.meta.url);
    const input = JSON.parse(readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
    const output = calculate(input);
    console.log(typeof output === 'string' ? output : JSON.stringify(output, null, 2));
  } catch {
    console.error('Проверьте путь к JSON и формат полей по example.json.');
    process.exitCode = 1;
  }
}
