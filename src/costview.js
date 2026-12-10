import { $, $$, formatPercent, whenVisible } from './util.js';
import {
  ALTERNATIVES, BREAKDOWN, COMPONENTS, MONTHLY_BUDGET_CENTS, OPTIONS,
  breakdownTotalCents, formatUSD,
} from './costs.js';

// Un color por servicio; el orden coincide con COMPONENTS.
const COLORS = ['#1f4b63', '#f26a1b', '#6f9bb3', '#b84a0a', '#9aa9b4'];
const NOTES = {
  ec2: (o) => (o === 'A'
    ? '2 VM m6i.xlarge (4 vCPU, 16 GiB), Windows y SQL Server, 730 h al mes, con disco gp3 de 500 GB cada una.'
    : '1 VM m6i.xlarge (4 vCPU, 16 GiB), Windows y SQL Server, 730 h al mes, con disco gp3 de 500 GB.'),
  vpn: () => 'Túnel Site-to-Site y datos que salen a la sede: 200 GB al mes en operación normal y 500 GB en peak.',
  s3: () => '300 GB de respaldos cifrados de SQL Server.',
  cw: () => 'Métricas, alarmas y 10 GB al mes de logs.',
  ipv4: () => 'Dirección IPv4 pública de los extremos de la VPN: ajuste externo documentado en la propuesta.',
};

export function initCostExplorer() {
  const root = $('#cost-explorer');
  if (!root) return;
  const stack = $('#cx-stack', root);
  const rows = $('#cx-rows', root);
  const total = $('#cx-total', root);
  const delta = $('#cx-delta', root);
  const fill = $('#cx-budget-fill', root);
  const budgetText = $('#cx-budget-text', root);
  let option = 'A';
  let scenario = 'normal';

  function render() {
    const data = BREAKDOWN[option][scenario];
    const sum = breakdownTotalCents(option, scenario);
    total.textContent = formatUSD(sum);
    const diff = breakdownTotalCents(option, 'peak') - breakdownTotalCents(option, 'normal');
    delta.textContent = scenario === 'normal'
      ? `En peak sube ${formatUSD(diff)} al mes, solo por transferencia de datos.`
      : `Frente al mes normal son ${formatUSD(diff)} más, solo por transferencia de datos.`;

    stack.replaceChildren(...COMPONENTS.map(({ key, label }, i) => {
      const seg = document.createElement('span');
      seg.className = 'seg-bar';
      seg.style.setProperty('--w', `${(data[key] / sum) * 100}%`);
      seg.style.setProperty('--c', COLORS[i]);
      seg.title = `${label}: ${formatUSD(data[key])}`;
      return seg;
    }));

    rows.replaceChildren(...COMPONENTS.map(({ key, label }, i) => {
      const li = document.createElement('li');
      li.style.setProperty('--c', COLORS[i]);
      const detail = document.createElement('details');
      const summary = document.createElement('summary');
      const dot = document.createElement('i');
      const name = document.createElement('span');
      name.className = 'cx-name';
      name.textContent = label;
      const bar = document.createElement('span');
      bar.className = 'cx-bar';
      bar.setAttribute('aria-hidden', 'true');
      const barFill = document.createElement('span');
      barFill.style.setProperty('--w', `${(data[key] / sum) * 100}%`);
      bar.append(barFill);
      const amount = document.createElement('span');
      amount.className = 'cx-amount';
      amount.textContent = formatUSD(data[key]);
      const share = document.createElement('span');
      share.className = 'cx-share';
      share.textContent = formatPercent(data[key] / sum);
      summary.append(dot, name, bar, amount, share);
      const note = document.createElement('p');
      note.textContent = NOTES[key](option);
      detail.append(summary, note);
      li.append(detail);
      return li;
    }));

    const usage = sum / MONTHLY_BUDGET_CENTS;
    fill.style.inlineSize = `${usage * 100}%`;
    budgetText.textContent = `${formatPercent(usage)} del presupuesto mensual: sobran ${formatUSD(MONTHLY_BUDGET_CENTS - sum)}.`;
    $$('.seg-bar, .cx-bar span', root).forEach((el) => el.classList.remove('grown'));
    requestAnimationFrame(() => requestAnimationFrame(() => {
      $$('.seg-bar, .cx-bar span', root).forEach((el) => el.classList.add('grown'));
    }));
  }

  $$('input[name="cx-opcion"]', root).forEach((i) => i.addEventListener('change', () => { option = i.value; render(); }));
  $$('input[name="cx-escenario"]', root).forEach((i) => i.addEventListener('change', () => { scenario = i.value; render(); }));
  whenVisible(root, render);
  render();

  // Alternativas evaluadas: barras comparables sobre el mismo presupuesto mensual.
  const list = $('#alt-list');
  list.replaceChildren(...ALTERNATIVES.map((alt, i) => {
    const li = document.createElement('li');
    if (i === 0) li.className = 'chosen';
    li.innerHTML = `<span class="alt-name"></span><span class="alt-bar"><span></span></span><span class="alt-val"></span>`;
    li.querySelector('.alt-name').textContent = alt.name;
    li.querySelector('.alt-bar span').style.inlineSize = `${(alt.normalCents / MONTHLY_BUDGET_CENTS) * 100}%`;
    li.querySelector('.alt-val').textContent = formatUSD(alt.normalCents);
    return li;
  }));
}

// Doce columnas, una por mes: los meses de peak se pintan en naranjo.
export function renderYear(option, peakMonths) {
  const box = $('#year-bars');
  if (!box) return;
  const { normalCents, peakCents } = OPTIONS[option];
  if (!box.children.length) {
    for (let i = 0; i < 12; i += 1) box.append(document.createElement('span'));
  }
  [...box.children].forEach((col, i) => {
    const isPeak = i < peakMonths;
    col.className = isPeak ? 'peak' : '';
    col.style.blockSize = `${((isPeak ? peakCents : normalCents) / peakCents) * 100}%`;
  });
}
