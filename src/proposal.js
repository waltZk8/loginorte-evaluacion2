import { $, $$, wait, whenVisible } from './util.js';

// Etapas del corte, láminas 6 y 13 de la propuesta. Cada una dice qué se hace y
// cuándo se considera lista, para que la gerencia sepa qué está aprobando.
const STAGES = [
  {
    what: 'Se lista qué corre hoy y se confirma la edición de SQL Server y las licencias que lo cubren.',
    ok: 'la edición y las licencias están confirmadas.',
  },
  {
    what: 'Se prueba el ERP en AWS con datos ficticios, con 80 y con 160 sesiones, midiendo rendimiento y latencia.',
    ok: 'el ERP es compatible y responde bien en hora punta.',
  },
  {
    what: 'Se detienen los cambios en el sistema actual durante el corte, para que no se pierda ninguno.',
    ok: 'no entran escrituras nuevas al sistema de origen.',
  },
  {
    what: 'Se restaura la copia de la base en AWS y se compara con el origen para detectar diferencias.',
    ok: 'los datos de AWS coinciden con los del origen.',
  },
  {
    what: 'Se apunta el alias del ERP a la máquina de AWS. Los usuarios siguen usando el mismo nombre.',
    ok: 'un despacho de prueba funciona desde la sede.',
  },
];

export function initMigration() {
  const root = $('#migr');
  if (!root) return;
  const buttons = $$('[data-migr]', root);
  const fill = $('#migr-fill', root);
  const what = $('#migr-what', root);
  const ok = $('#migr-ok', root);
  let token = 0;

  function show(index) {
    buttons.forEach((button, i) => {
      button.setAttribute('aria-current', i === index ? 'step' : 'false');
      button.classList.toggle('done', i < index);
    });
    fill.style.inlineSize = `${((index + 1) / STAGES.length) * 100}%`;
    what.textContent = STAGES[index].what;
    ok.textContent = STAGES[index].ok;
  }

  buttons.forEach((button, i) => button.addEventListener('click', () => { token += 1; show(i); }));
  show(0);

  // Recorre las etapas una vez al entrar en pantalla; un clic del usuario la detiene.
  whenVisible(root, async () => {
    token += 1;
    const mine = token;
    for (let i = 0; i < STAGES.length; i += 1) {
      if (mine !== token) return;
      show(i);
      await wait(2600);
    }
  });
}
