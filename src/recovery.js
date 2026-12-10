import { $, $$, wait } from './util.js';

// Los cinco pasos de la lámina 11. El dibujo cambia con clases acumulativas
// (s1…s5) y el CSS decide qué se ve; aquí solo se cuenta la historia.
const STEPS = [
  {
    title: 'Aislar el nodo anterior',
    what: 'El equipo de turno corta toda escritura hacia la máquina de la zona a, aunque parezca caída, para que no vuelva a escribir por sorpresa.',
    why: 'Si dos nodos escribieran a la vez, los datos se mezclarían. Con un solo escritor, el estado del ERP es siempre uno.',
    see: 'La zona a se pone roja y aparece un candado: ya nadie escribe ahí.',
  },
  {
    title: 'Aplicar logs recuperables',
    what: 'SQL Server anota cada cambio en un log y lo copia a la réplica. Aquí la réplica aplica los últimos logs que alcanzaron a llegar.',
    why: 'Esos logs evitan empezar de cero: lo único que se puede perder son los últimos minutos que no alcanzaron a copiarse (RPO de 15 min).',
    see: 'Tres bloques de log viajan hacia la réplica de la zona b y se incorporan a su base.',
  },
  {
    title: 'Promover la réplica',
    what: 'La réplica deja de ser una copia y pasa a ser la base principal. Desde este momento es la única que acepta escritura.',
    why: 'Es el instante en que el ERP vuelve a poder trabajar. En esta propuesta la promoción es manual y la hace el equipo de turno.',
    see: 'La etiqueta de la zona b cambia de «Réplica» a «Principal» y se ilumina.',
  },
  {
    title: 'Actualizar el alias DNS',
    what: 'El alias del ERP, que es el nombre con que lo encuentran los usuarios, se apunta a la máquina de la zona b.',
    why: 'Los 400 usuarios no cambian nada en sus equipos: siguen abriendo el mismo nombre y llegan al ERP que está funcionando.',
    see: 'La flecha del alias deja la zona a y se mueve hacia la zona b.',
  },
  {
    title: 'Validar un despacho',
    what: 'Se crea un despacho de prueba y se confirma desde la sede. Recién ahí se da por recuperado el servicio.',
    why: 'Aquí termina el reloj del RTO: no cuando la máquina enciende, sino cuando hay un despacho válido. La meta es de 60 minutos.',
    see: 'La lista de validación se marca y el ERP aparece operativo en la zona b.',
  },
];

export function initRecovery() {
  const root = $('#recovery');
  if (!root) return;
  const svg = $('#rec-svg', root);
  const buttons = $$('[data-rec-step]', root);
  const title = $('#rec-title');
  const what = $('#rec-what');
  const see = $('#rec-see');
  const why = $('#rec-why');
  const status = $('#rec-status');
  const play = $('#rec-play');
  const reset = $('#rec-reset');
  let current = 0;
  let running = false;
  let token = 0;

  function setStep(n) {
    current = n;
    for (let k = 1; k <= STEPS.length; k += 1) svg.classList.toggle(`s${k}`, k <= n);
    svg.dataset.step = String(n);
    buttons.forEach((button, i) => {
      button.setAttribute('aria-current', i + 1 === n ? 'step' : 'false');
      button.classList.toggle('done', i + 1 < n);
    });
    if (n === 0) {
      title.textContent = 'Todo funciona con normalidad';
      what.textContent = 'El ERP corre en la zona a y la réplica de la zona b recibe sus logs. Pulsa «Simular caída de la zona a» o elige un paso.';
      why.textContent = 'Así se ve la operación normal: un solo nodo escribe y la otra zona está lista, al día, por si hace falta.';
      see.textContent = 'Las dos zonas están en verde y el alias del ERP apunta a la zona a.';
      status.textContent = 'Estado: operación normal';
    } else {
      const step = STEPS[n - 1];
      title.textContent = `${n}. ${step.title}`;
      what.textContent = step.what;
      why.textContent = step.why;
      see.textContent = step.see;
      status.textContent = n === STEPS.length
        ? 'Estado: ERP operativo en la zona b'
        : 'Estado: la zona a no está disponible; se está recuperando';
    }
  }

  function stop() {
    running = false;
    token += 1;
    play.textContent = 'Simular caída de la zona a';
    play.setAttribute('aria-pressed', 'false');
  }

  async function run() {
    running = true;
    token += 1;
    const mine = token;
    play.textContent = 'Pausar simulación';
    play.setAttribute('aria-pressed', 'true');
    let n = current >= STEPS.length ? 1 : Math.max(current, 1);
    if (current === 0) { setStep(0); await wait(500); }
    while (running && mine === token && n <= STEPS.length) {
      setStep(n);
      await wait(3600);
      n += 1;
    }
    if (mine === token) stop();
  }

  buttons.forEach((button, i) => button.addEventListener('click', () => { stop(); setStep(i + 1); }));
  play.addEventListener('click', () => { if (running) stop(); else run(); });
  reset.addEventListener('click', () => { stop(); setStep(0); });
  setStep(0);
}
