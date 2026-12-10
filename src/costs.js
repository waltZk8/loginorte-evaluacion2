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

// Desglose por servicio de la lámina 7 de la propuesta (USD/mes, en centavos).
// Las cuatro filas de arriba salen de AWS Pricing Calculator; la de IPv4 es el
// ajuste externo documentado en la propuesta (4 × 730 h × USD 0,005).
export const COMPONENTS = [
  { key: 'ec2', label: 'EC2 Windows + SQL y gp3' },
  { key: 'vpn', label: 'VPN y transferencia' },
  { key: 's3', label: 'Amazon S3' },
  { key: 'cw', label: 'Amazon CloudWatch' },
  { key: 'ipv4', label: 'IPv4 de la VPN (ajuste)' },
];

export const BREAKDOWN = {
  A: {
    normal: { ec2: 156820, vpn: 10700, s3: 1222, cw: 1107, ipv4: 1460 },
    peak: { ec2: 156820, vpn: 15600, s3: 1222, cw: 1107, ipv4: 1460 },
  },
  B: {
    normal: { ec2: 78410, vpn: 10300, s3: 1222, cw: 1107, ipv4: 1460 },
    peak: { ec2: 78410, vpn: 14800, s3: 1222, cw: 1107, ipv4: 1460 },
  },
};

// Lámina 12: modelos complementarios de catálogo, no cotizaciones de Calculator.
export const ALTERNATIVES = [
  { name: 'São Paulo · 2 zonas (propuesta)', normalCents: 171309, peakCents: 176209 },
  { name: 'São Paulo · 3 zonas', normalCents: 250119, peakCents: 255419 },
  { name: 'Santiago + Virginia', normalCents: 167316, peakCents: 174576 },
];

export function breakdownTotalCents(optionKey, scenario) {
  return Object.values(BREAKDOWN[optionKey][scenario]).reduce((sum, cents) => sum + cents, 0);
}
