import './styles.css';
import { initArchitecture } from './arch.js';
import { initCostExplorer, renderYear } from './costview.js';
import { initContact } from './contact.js';
import { initMigration } from './proposal.js';
import { initRecovery } from './recovery.js';
import { initServices } from './services.js';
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
  renderYear(option, peakMonths);
}

form.addEventListener('input', update);
update();
initServices();
initArchitecture();
initCostExplorer();
initRecovery();
initMigration();
initContact();

// Aparición suave de tarjetas al hacer scroll. Sin JavaScript, o con "reducir
// movimiento" activo, todo queda visible desde el inicio (rendimiento y accesibilidad).
const reveals = document.querySelectorAll('.reveal');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (reduceMotion || !('IntersectionObserver' in window)) {
  reveals.forEach((el) => el.classList.add('in'));
} else {
  document.documentElement.classList.add('js');
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        observer.unobserve(entry.target);
      }
    }
  }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
  reveals.forEach((el) => observer.observe(el));
}
