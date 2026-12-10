import { $, $$, reduceMotion, tween, wait } from './util.js';

// Datos de ejemplo solo para ilustrar cómo se ve cada módulo del ERP.
const STOCK = [
  { name: 'Filtros', stock: 18, max: 40, min: 12 },
  { name: 'Neumáticos', stock: 26, max: 40, min: 12 },
  { name: 'Lubricante (bidones)', stock: 31, max: 40, min: 12 },
];
const ORDER_STAGES = ['Recibido', 'Aprobado', 'Listo para despachar'];

export function initServices() {
  const root = $('#servicios');
  if (!root) return;

  // Pedidos: un ticket avanza por tres etapas.
  const ticket = $('#pedido-ticket');
  const stageEls = $$('.stage', root);
  const orderStatus = $('#pedido-estado');
  function setOrderStage(index) {
    stageEls.forEach((el, i) => {
      el.classList.toggle('is-on', i === index);
      el.classList.toggle('is-done', i < index);
    });
    ticket.style.setProperty('--stage', String(index));
    orderStatus.textContent = `Estado del pedido: ${ORDER_STAGES[index]}`;
  }
  setOrderStage(0);
  $$('[data-order-stage]', root).forEach((button) => {
    button.addEventListener('click', () => setOrderStage(Number(button.dataset.orderStage)));
  });

  // Inventario: barras que reaccionan al retirar o reponer.
  const list = $('#inventario-lista');
  function renderStock() {
    list.replaceChildren(...STOCK.map((item, i) => {
      const low = item.stock <= item.min;
      const row = document.createElement('li');
      row.className = low ? 'stock low' : 'stock';
      row.innerHTML = `
        <span class="stock-name">${item.name}</span>
        <span class="level" role="img" aria-label="${item.name}: ${item.stock} de ${item.max}">
          <span class="fill" style="inline-size:${(item.stock / item.max) * 100}%"></span>
          <span class="min" style="inset-inline-start:${(item.min / item.max) * 100}%"></span>
        </span>
        <span class="stock-qty">${item.stock}</span>
        <button type="button" data-take="${i}" aria-label="Retirar 4 de ${item.name}">−4</button>
        <span class="chip-low">${low ? 'Reponer' : 'Normal'}</span>`;
      return row;
    }));
    $('#inventario-estado').textContent = STOCK.some((item) => item.stock <= item.min)
      ? 'Hay ítems bajo el mínimo: el ERP sugiere reponer.'
      : 'Todos los ítems sobre su mínimo.';
  }
  function take(index, amount = 4) {
    STOCK[index].stock = Math.max(0, STOCK[index].stock - amount);
    renderStock();
  }
  list.addEventListener('click', (event) => {
    const button = event.target.closest('[data-take]');
    if (button) take(Number(button.dataset.take));
  });
  $('#inventario-reponer').addEventListener('click', () => {
    STOCK.forEach((item) => { item.stock = Math.min(item.max, item.stock + 14); });
    renderStock();
  });
  renderStock();

  // Despachos: un camión recorre la ruta con tres puntos de control.
  const road = $('#despacho-ruta');
  const truck = $('#despacho-camion');
  const dispatchStatus = $('#despacho-estado');
  const roadLength = road.getTotalLength();
  const checkpoints = [
    { at: 0, label: 'En bodega: despacho preparado' },
    { at: 0.5, label: 'Control de salida: carga verificada' },
    { at: 1, label: 'Entregado en faena' },
  ];
  // Los tres puntos de control se dibujan sobre la ruta, no a mano.
  $$('.stop', root).forEach((stopEl, i) => {
    const point = road.getPointAtLength(roadLength * checkpoints[i].at);
    stopEl.setAttribute('cx', point.x);
    stopEl.setAttribute('cy', point.y);
  });
  let moving = false;
  function placeTruck(progress) {
    const point = road.getPointAtLength(roadLength * progress);
    truck.setAttribute('transform', `translate(${point.x} ${point.y})`);
    const near = checkpoints.reduce((best, c) => (Math.abs(c.at - progress) < Math.abs(best.at - progress) ? c : best));
    dispatchStatus.textContent = progress > 0.02 && progress < 0.98 && Math.abs(near.at - progress) > 0.12
      ? 'En ruta hacia la faena' : near.label;
    $$('.stop', root).forEach((stopEl, i) => stopEl.classList.toggle('is-done', progress >= checkpoints[i].at - 0.001));
  }
  async function dispatch() {
    if (moving) return;
    moving = true;
    placeTruck(0);
    await tween(4200, placeTruck);
    moving = false;
  }
  $('#despacho-seguir').addEventListener('click', dispatch);
  placeTruck(0);

  // Simulación de punta a punta: un pedido aprobado descuenta stock y genera un despacho.
  const simButton = $('#simular-pedido');
  const simStatus = $('#simular-estado');
  const cards = $$('.svc', root);
  const spotlight = (index) => cards.forEach((card, i) => card.classList.toggle('is-spot', i === index));
  simButton.addEventListener('click', async () => {
    simButton.disabled = true;
    spotlight(0); simStatus.textContent = '1. Se recibe y aprueba un pedido de filtros.';
    setOrderStage(0); await wait(900); setOrderStage(1); await wait(1200);
    spotlight(1); simStatus.textContent = '2. El inventario descuenta 4 filtros automáticamente.';
    take(0); await wait(1500);
    spotlight(2); simStatus.textContent = '3. Se genera el despacho y el camión sale a faena.';
    setOrderStage(2); await dispatch();
    simStatus.textContent = 'Listo: el pedido pasó por los tres módulos sin reescribir datos a mano.';
    spotlight(-1);
    simButton.disabled = false;
  });
  if (reduceMotion) simStatus.textContent = 'Pulsa el botón para ver el recorrido de un pedido.';
}
