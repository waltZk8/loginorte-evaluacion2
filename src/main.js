import './styles.css';
import { OPTIONS, annualBudgetCents, annualCostCents, budgetUsage, formatUSD } from './costs.js';

document.querySelector('#version').textContent = import.meta.env.VITE_APP_VERSION;

const form = document.querySelector('#calculadora');
const peakInput = form.querySelector('#meses-peak');
const peakLabel = form.querySelector('#meses-peak-valor');
const result = document.querySelector('#resultado-costo');
const usage = document.querySelector('#uso-presupuesto');
const bar = document.querySelector('#barra-presupuesto');

function update() {
  const option = form.querySelector('input[name="opcion"]:checked').value;
  const peakMonths = Number(peakInput.value);
  const share = budgetUsage(option, peakMonths);

  peakLabel.textContent = `${peakMonths} ${peakMonths === 1 ? 'mes' : 'meses'}`;
  result.textContent = formatUSD(annualCostCents(option, peakMonths));
  usage.textContent = `${OPTIONS[option].name}: ${(share * 100).toFixed(1).replace('.', ',')} % del presupuesto anual de ${formatUSD(annualBudgetCents())}.`;
  bar.style.inlineSize = `${Math.min(share, 1) * 100}%`;
}

form.addEventListener('input', update);
update();
