import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  ALTERNATIVES, BREAKDOWN, COMPONENTS, OPTIONS,
  annualBudgetCents, annualCostCents, breakdownTotalCents, budgetUsage, formatUSD,
} from '../src/costs.js';

test('la opción A con 9 meses normales y 3 de peak da el escenario de la lámina 8', () => {
  assert.equal(annualCostCents('A', 3), 2070408);
});

test('la sensibilidad de la opción A coincide con la propuesta (0 y 12 meses de peak)', () => {
  assert.equal(formatUSD(annualCostCents('A', 0)), 'USD 20.557,08');
  assert.equal(formatUSD(annualCostCents('A', 12)), 'USD 21.145,08');
});

test('la opción B es más barata que la A en cualquier escenario', () => {
  for (let peak = 0; peak <= 12; peak += 1) {
    assert.ok(annualCostCents('B', peak) < annualCostCents('A', peak));
  }
});

test('ambas opciones quedan dentro del presupuesto anual de USD 42.000', () => {
  assert.equal(annualBudgetCents(), 4200000);
  assert.ok(budgetUsage('A', 12) < 1);
  assert.ok(budgetUsage('B', 12) < 1);
});

test('los datos inválidos se rechazan', () => {
  assert.throws(() => annualCostCents('C', 3), /Opción desconocida/);
  assert.throws(() => annualCostCents('A', 13), RangeError);
  assert.throws(() => annualCostCents('A', 1.5), RangeError);
});

test('el desglose por servicio suma exactamente el total de cada opción y escenario', () => {
  for (const option of ['A', 'B']) {
    assert.equal(breakdownTotalCents(option, 'normal'), OPTIONS[option].normalCents);
    assert.equal(breakdownTotalCents(option, 'peak'), OPTIONS[option].peakCents);
    for (const { key } of COMPONENTS) {
      assert.ok(Number.isInteger(BREAKDOWN[option].normal[key]), `${option}/${key} debe estar en centavos`);
    }
  }
});

test('en el peak solo cambia la VPN y transferencia (500 GB de salida frente a 200 GB)', () => {
  for (const option of ['A', 'B']) {
    for (const { key } of COMPONENTS) {
      const changed = BREAKDOWN[option].peak[key] !== BREAKDOWN[option].normal[key];
      assert.equal(changed, key === 'vpn', `${option}/${key}`);
    }
  }
});

test('la alternativa de la propuesta coincide con la opción A', () => {
  assert.equal(ALTERNATIVES[0].normalCents, OPTIONS.A.normalCents);
  assert.equal(ALTERNATIVES[0].peakCents, OPTIONS.A.peakCents);
});
