// Utilidades compartidas. Todo el movimiento respeta "reducir movimiento":
// si el usuario lo pidió, las animaciones saltan directo al estado final.
export const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const $ = (selector, root = document) => root.querySelector(selector);
export const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

export const wait = (ms) => new Promise((resolve) => { setTimeout(resolve, reduceMotion ? 0 : ms); });

const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - ((-2 * t + 2) ** 2) / 2);

// Anima un valor de 0 a 1 con aceleración suave y llama a onFrame en cada cuadro.
export function tween(duration, onFrame) {
  return new Promise((resolve) => {
    if (reduceMotion) { onFrame(1); resolve(); return; }
    const start = performance.now();
    function frame(now) {
      const progress = Math.min((now - start) / duration, 1);
      onFrame(ease(progress));
      if (progress < 1) requestAnimationFrame(frame); else resolve();
    }
    requestAnimationFrame(frame);
  });
}

// Longitud del trazo SVG más cercana a un punto: sirve para parar un objeto
// en un nodo concreto del recorrido.
export function lengthNearest(path, x, y) {
  const total = path.getTotalLength();
  let best = 0;
  let bestDistance = Infinity;
  for (let i = 0; i <= 600; i += 1) {
    const length = (total * i) / 600;
    const point = path.getPointAtLength(length);
    const distance = (point.x - x) ** 2 + (point.y - y) ** 2;
    if (distance < bestDistance) { bestDistance = distance; best = length; }
  }
  return best;
}

export function formatPercent(value, decimals = 1) {
  return `${(value * 100).toFixed(decimals).replace('.', ',')} %`;
}

// Activa una animación solo cuando el elemento entra en pantalla.
export function whenVisible(element, callback) {
  if (reduceMotion || !('IntersectionObserver' in window)) { callback(); return; }
  const observer = new IntersectionObserver((entries) => {
    if (entries.some((entry) => entry.isIntersecting)) { observer.disconnect(); callback(); }
  }, { threshold: 0.25 });
  observer.observe(element);
}
