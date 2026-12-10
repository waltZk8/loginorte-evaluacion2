import { $, reduceMotion } from './util.js';

// Formulario de demostración: valida en el navegador y simula el envío.
// No hay fetch ni envío de red; lo escrito nunca sale de la página.
export function initContact() {
  const open = $('#abrir-contacto');
  const panel = $('#panel-contacto');
  if (!open || !panel) return;
  const form = $('#form-contacto');
  const ok = $('#c-ok');
  const submit = $('#c-enviar');
  const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function setOpen(value) {
    panel.classList.toggle('open', value);
    open.setAttribute('aria-expanded', String(value));
    if (!value) return;
    panel.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    setTimeout(() => (ok.hidden ? $('#c-nombre') : ok).focus({ preventScroll: true }), reduceMotion ? 0 : 450);
  }

  function check(input, errorEl, message) {
    const bad = !input.value.trim() || (input.type === 'email' && !EMAIL.test(input.value.trim()));
    errorEl.textContent = bad ? message : '';
    input.toggleAttribute('aria-invalid', bad);
    return !bad;
  }

  open.addEventListener('click', () => setOpen(!panel.classList.contains('open')));
  $('#c-cerrar').addEventListener('click', () => { setOpen(false); open.focus({ preventScroll: true }); });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const nameOk = check($('#c-nombre'), $('#e-nombre'), 'Escribe tu nombre.');
    const mailOk = check($('#c-correo'), $('#e-correo'), 'Escribe un correo válido, por ejemplo nombre@empresa.cl.');
    if (!nameOk || !mailOk) { form.querySelector('[aria-invalid]').focus(); return; }

    submit.disabled = true;
    submit.textContent = 'Enviando…';
    await new Promise((resolve) => { setTimeout(resolve, reduceMotion ? 0 : 1100); });

    const data = new FormData(form);
    const rows = [
      ['Nombre', data.get('nombre')],
      ['Cargo', data.get('cargo')],
      ['Correo', data.get('correo')],
      ['Teléfono', data.get('telefono')],
      ['Te interesa', data.get('interes')],
      ['Mensaje', data.get('mensaje')],
    ].filter(([, value]) => String(value).trim());
    const list = $('#c-ok-resumen');
    list.replaceChildren(...rows.flatMap(([label, value]) => {
      const dt = document.createElement('dt');
      const dd = document.createElement('dd');
      dt.textContent = label;
      dd.textContent = String(value).trim();
      return [dt, dd];
    }));
    $('#c-ok-text').textContent = `Gracias, ${String(data.get('nombre')).trim().split(' ')[0]}. Registramos tu solicitud y te contactaremos para coordinar el piloto.`;
    form.hidden = true;
    ok.hidden = false;
    ok.focus();
    submit.disabled = false;
    submit.textContent = 'Enviar solicitud';
  });

  $('#c-otra').addEventListener('click', () => {
    form.reset();
    form.hidden = false;
    ok.hidden = true;
    $('#c-nombre').focus();
  });
}
