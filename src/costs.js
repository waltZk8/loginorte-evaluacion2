// Cotizaciones mensuales del caso 9 (lámina 7 de la propuesta), en USD.
// Se guardan en centavos para que las sumas sean exactas.
export const OPTIONS = {
  A: {
    name: 'Opción A · Activa más réplica en otra zona',
    normalCents: 171309,
    peakCents: 176209,
  },
  B: {
    name: 'Opción B · Una VM y restauración desde respaldo',
    normalCents: 92499,
    peakCents: 96999,
  },
};

export const MONTHLY_BUDGET_CENTS = 350000;
export const MONTHS = 12;

export function annualCostCents(optionKey, peakMonths) {
  const option = OPTIONS[optionKey];
  if (!option) throw new Error(`Opción desconocida: ${optionKey}`);
  if (!Number.isInteger(peakMonths) || peakMonths < 0 || peakMonths > MONTHS) {
    throw new RangeError('Los meses de peak deben ser un entero entre 0 y 12');
  }
  return (MONTHS - peakMonths) * option.normalCents + peakMonths * option.peakCents;
}

export function annualBudgetCents() {
  return MONTHLY_BUDGET_CENTS * MONTHS;
}

export function budgetUsage(optionKey, peakMonths) {
  return annualCostCents(optionKey, peakMonths) / annualBudgetCents();
}

// Formato chileno: punto para miles y coma para decimales.
export function formatUSD(cents) {
  const sign = cents < 0 ? '-' : '';
  const abs = Math.abs(cents);
  const units = Math.floor(abs / 100).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const decimals = (abs % 100).toString().padStart(2, '0');
  return `${sign}USD ${units},${decimals}`;
}
