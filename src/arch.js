import { $, $$, lengthNearest, reduceMotion, tween, wait } from './util.js';

// Qué administra AWS y qué opera LogiNorte: lámina 4 de la propuesta.
const NODES = {
  sede: {
    title: 'Sede LogiNorte',
    model: 'A cargo de LogiNorte',
    text: 'Aquí están los 400 usuarios internos que operan el ERP las 24 horas. Las sedes, las identidades del ERP y el DNS corporativo siguen siendo de LogiNorte.',
    aws: 'Nada: es la red de la empresa.',
    own: 'Sedes, equipos, identidades del ERP.',
    chips: ['400 usuarios', 'Operación 24/7', '80 sesiones normal · 160 en peak'],
  },
  dns: {
    title: 'DNS corporativo',
    model: 'A cargo de LogiNorte',
    text: 'Traduce el nombre del ERP a la dirección de la VM que está activa. En una recuperación, cambiar este alias es lo que redirige a los usuarios sin tocar sus equipos.',
    aws: 'Nada: es el DNS de la empresa.',
    own: 'El alias del ERP y su cambio al recuperar.',
    chips: ['Alias del ERP', 'Se cambia en el paso 4 de la recuperación'],
  },
  vpn: {
    title: 'VPN IPsec (Site-to-Site)',
    model: 'IaaS · Red',
    text: 'Un túnel cifrado une la sede con la red privada de AWS. El ERP no se publica en internet: solo se llega a él por este túnel.',
    aws: 'Red física y extremo VPN de AWS.',
    own: 'Subredes, rutas, reglas y equipos de las sedes.',
    chips: ['2 VPN', 'Cifrado IPsec', 'Subredes privadas'],
  },
  erp: {
    title: 'ERP Windows en EC2',
    model: 'IaaS · EC2',
    text: 'El ERP se migra sin reescribirlo: sigue siendo un monolito en una VM Windows, dentro de una subred privada de la zona a.',
    aws: 'Hardware, hipervisor y plataforma EC2.',
    own: 'Parches de Windows y SQL, ERP, datos y réplica.',
    chips: ['m6i.xlarge', '4 vCPU', '16 GiB', 'Monolito en VM'],
  },
  sql: {
    title: 'SQL Server local',
    model: 'IaaS · EC2',
    text: 'La base de datos corre en la misma VM que el ERP. Aquí vive el estado: por eso se respalda a diario y se envían sus logs a la réplica.',
    aws: 'La plataforma EC2 que lo aloja.',
    own: 'Edición, licencias, parches, respaldos y restauración.',
    chips: ['Respaldo completo diario', 'Logs cada 5 min (punto de partida)'],
  },
  ebs: {
    title: 'Disco gp3 de 500 GB',
    model: 'IaaS · EBS',
    text: 'Cada VM tiene un disco gp3 de 500 GB, cifrado. El tamaño es inicial: el piloto debe medir espacio, latencia e IOPS.',
    aws: 'Infraestructura de volúmenes.',
    own: 'Tamaño, cifrado, acceso y restauración.',
    chips: ['500 GB por VM', 'Cifrado EBS'],
  },
  replica: {
    title: 'Réplica en la zona b',
    model: 'IaaS · EC2',
    textA: 'La misma VM, lista en otra zona de disponibilidad. Recibe los logs del nodo activo y solo se promueve si la zona a cae. Hay un único nodo con escritura.',
    textB: 'En la opción B no existe una réplica encendida: se restaura una VM desde los respaldos en S3 después de la falla. Cuesta casi la mitad, pero la recuperación es más lenta.',
    aws: 'Hardware, hipervisor y plataforma EC2.',
    own: 'Réplica, logs y la decisión de promoverla.',
    chips: ['Misma VM', 'Otra zona', 'Un solo nodo escritor'],
  },
  s3: {
    title: 'Amazon S3 · respaldos',
    model: 'PaaS gestionado',
    text: 'Guarda las copias cifradas de SQL Server. Una copia que nunca se restauró no es un respaldo: el piloto incluye ensayar la restauración.',
    aws: 'Infraestructura y API de objetos.',
    own: 'Copias, permisos, cifrado, retención y restauración.',
    chips: ['300 GB', 'Cifrado', 'USD 12,22 al mes'],
  },
  cw: {
    title: 'Amazon CloudWatch',
    model: 'PaaS gestionado',
    text: 'Mira el sistema por LogiNorte: CPU, memoria con agente, IOPS, estado de la VPN, latencia del ERP y atraso del último log recuperable.',
    aws: 'Plataforma de métricas, logs y alarmas.',
    own: 'Agentes, umbrales, retención y respuesta.',
    chips: ['10 GB/mes de logs', 'Alarmas', 'USD 11,07 al mes'],
  },
  iam: {
    title: 'IAM + MFA',
    model: 'PaaS gestionado',
    text: 'Cada persona y cada servicio recibe solo los permisos que necesita. La VM puede leer únicamente su bucket y su grupo de logs.',
    aws: 'Servicio de identidad y autorización.',
    own: 'Roles, políticas de mínimo privilegio y MFA.',
    chips: ['Mínimo privilegio', 'MFA'],
  },
};

// Recorrido de una solicitud: lámina 3 (Sede → DNS → VPN → ERP → SQL → respuesta).
const STEPS = [
  { node: 'sede', title: 'Sede', text: 'Un usuario abre el ERP desde la red de la sede.' },
  { node: 'dns', title: 'DNS corporativo', text: 'El DNS resuelve el nombre del ERP hacia la VM que está activa.' },
  { node: 'vpn', title: 'VPN IPsec', text: 'La solicitud viaja cifrada por el túnel hasta la red privada de AWS. Nada se expone a internet.' },
  { node: 'erp', title: 'ERP en EC2', text: 'El ERP Windows, sin reescribir, procesa la solicitud en una VM de la zona a.' },
  { node: 'sql', title: 'SQL Server local', text: 'El ERP consulta y guarda en su base de datos, en la misma VM, sobre un disco cifrado.' },
  { node: 'sede', title: 'Respuesta a la sede', text: 'El resultado vuelve por el mismo túnel y el usuario ve su despacho confirmado.' },
];

export function initArchitecture() {
  const root = $('#arch');
  if (!root) return;
  const svg = $('#arch-svg', root);
  const path = $('#arch-path', svg);
  const packet = $('#arch-packet', svg);
  const title = $('#arch-detail-title');
  const model = $('#arch-detail-model');
  const text = $('#arch-detail-text');
  const aws = $('#arch-detail-aws');
  const own = $('#arch-detail-own');
  const chips = $('#arch-detail-chips');
  const caption = $('#arch-caption');
  const stepButtons = $$('[data-arch-step]', root);
  const playButton = $('#arch-play');
  const total = path.getTotalLength();

  // Largo del trazo donde se detiene el paquete en cada paso.
  const stops = [
    0,
    lengthNearest(path, 275, 240),
    lengthNearest(path, 425, 240),
    lengthNearest(path, 629, 161),
    lengthNearest(path, 728, 161),
    0,
  ];

  let current = 0;
  let selected = 'sede';
  let option = 'A';
  let running = false;
  let token = 0;
  let packetAt = 0;

  const placePacket = (length) => {
    const point = path.getPointAtLength(Math.min(Math.max(length, 0), total));
    packet.setAttribute('transform', `translate(${point.x} ${point.y})`);
    packetAt = length;
  };

  function showDetail(id) {
    selected = id;
    const data = NODES[id];
    title.textContent = data.title;
    model.textContent = data.model;
    text.textContent = id === 'replica' ? (option === 'A' ? data.textA : data.textB) : data.text;
    aws.textContent = data.aws;
    own.textContent = data.own;
    chips.replaceChildren(...data.chips.map((label) => {
      const li = document.createElement('li');
      li.textContent = label;
      return li;
    }));
    $$('[data-node]', svg).forEach((node) => node.classList.toggle('is-selected', node.dataset.node === id));
  }

  function setStepUI(index) {
    current = index;
    const step = STEPS[index];
    caption.textContent = `${index + 1}. ${step.title}: ${step.text}`;
    stepButtons.forEach((button, i) => {
      button.setAttribute('aria-current', i === index ? 'step' : 'false');
      button.classList.toggle('done', i < index);
    });
    svg.classList.toggle('is-response', index === STEPS.length - 1);
    $$('[data-node]', svg).forEach((node) => node.classList.toggle('is-active', node.dataset.node === step.node));
    showDetail(step.node);
  }

  async function goTo(index) {
    setStepUI(index);
    const from = packetAt;
    const to = stops[index];
    await tween(900, (p) => placePacket(from + (to - from) * p));
  }

  function stop() {
    running = false;
    token += 1;
    if (!reduceMotion) playButton.textContent = 'Reproducir recorrido';
    playButton.setAttribute('aria-pressed', 'false');
  }

  async function play() {
    running = true;
    token += 1;
    const mine = token;
    playButton.textContent = 'Pausar';
    playButton.setAttribute('aria-pressed', 'true');
    let index = current >= STEPS.length - 1 ? 0 : current;
    while (running && mine === token) {
      await goTo(index);
      if (mine !== token) return;
      await wait(1700);
      if (mine !== token) return;
      index = (index + 1) % STEPS.length;
      if (index === 0) { await wait(500); }
    }
  }

  function setOption(value) {
    option = value;
    svg.dataset.option = value;
    $$('input[name="arch-opcion"]', root).forEach((input) => { input.checked = input.value === value; });
    $('#arch-option-note').textContent = value === 'A'
      ? 'Opción A: dos VM, una activa y una réplica lista en otra zona. USD 1.713,09 al mes.'
      : 'Opción B: una sola VM; si falla, se restaura desde el respaldo en S3. USD 924,99 al mes.';
    const replicaText = $$('[data-node="replica"] text', svg);
    replicaText[0].textContent = value === 'A' ? 'Réplica' : 'Sin réplica';
    replicaText[1].textContent = value === 'A' ? 'ERP + SQL' : 'desde S3';
    showDetail(selected);
  }

  stepButtons.forEach((button, i) => button.addEventListener('click', () => { stop(); goTo(i); }));
  $('#arch-prev').addEventListener('click', () => { stop(); goTo((current + STEPS.length - 1) % STEPS.length); });
  $('#arch-next').addEventListener('click', () => { stop(); goTo((current + 1) % STEPS.length); });
  // Con "reducir movimiento" no hay reproducción automática: el botón avanza un paso por clic.
  if (reduceMotion) playButton.textContent = 'Siguiente paso';
  playButton.addEventListener('click', () => {
    if (reduceMotion) { goTo((current + 1) % STEPS.length); return; }
    if (running) stop(); else play();
  });
  $$('input[name="arch-opcion"]', root).forEach((input) => input.addEventListener('change', () => setOption(input.value)));

  $$('[data-node]', svg).forEach((node) => {
    const open = () => { stop(); showDetail(node.dataset.node); };
    node.addEventListener('click', open);
    node.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); open(); }
    });
  });

  placePacket(0);
  setStepUI(0);
  setOption('A');

  // El recorrido arranca solo la primera vez que el diagrama entra en pantalla.
  if (!reduceMotion && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) { observer.disconnect(); play(); }
    }, { threshold: 0.5 });
    observer.observe(svg);
  }
}
