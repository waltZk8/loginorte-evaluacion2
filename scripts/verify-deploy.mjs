// Verifica que producción sirva HTTPS y muestre el commit recién integrado en main.
// Uso: node scripts/verify-deploy.mjs <url-produccion> <commit-esperado>
//
// Decisión de diseño: Vercel construye y publica por su cuenta al hacer merge en main, y el
// primer acceso puede tardar mientras termina el build. Por eso se reintenta con un límite
// (no se espera indefinidamente) y se compara el commit publicado en /version.json con el
// commit de GitHub: si coinciden, la versión nueva está realmente en producción.
import { pathToFileURL } from 'node:url';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function verifyDeploy({
  url,
  expected,
  attempts = 36,
  delayMs = 10_000,
  requestTimeoutMs = 10_000,
  log = console.log,
  fetchFn = fetch,
}) {
  const base = String(url).replace(/\/+$/, '');
  let lastProblem = 'sin respuesta';

  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      // El parámetro evita que una caché intermedia devuelva una versión anterior.
      const versionResponse = await fetchFn(`${base}/version.json?nocache=${Date.now()}`, {
        signal: AbortSignal.timeout(requestTimeoutMs),
        headers: { 'Cache-Control': 'no-cache' },
      });
      if (!versionResponse.ok) {
        lastProblem = `/version.json respondió HTTP ${versionResponse.status}`;
      } else {
        const { version } = await versionResponse.json();
        if (version === expected) {
          const home = await fetchFn(`${base}/`, { signal: AbortSignal.timeout(requestTimeoutMs) });
          const html = home.ok ? await home.text() : '';
          if (!home.ok || !html.includes('LogiNorte')) {
            lastProblem = `la portada respondió HTTP ${home.status} o no contiene "LogiNorte"`;
          } else {
            log(`OK en el intento ${attempt}: producción muestra el commit ${expected}`);
            return { attempt, version };
          }
        } else {
          lastProblem = `producción muestra la versión ${String(version).slice(0, 12)} y se esperaba ${expected.slice(0, 12)}`;
        }
      }
    } catch (error) {
      lastProblem = `error de red o de lectura: ${error.message}`;
    }
    log(`Intento ${attempt}/${attempts}: ${lastProblem}`);
    if (attempt < attempts) await sleep(delayMs);
  }

  throw new Error(`Producción no muestra la versión esperada tras ${attempts} intentos. Último problema: ${lastProblem}`);
}

function parseArguments(argv, env) {
  const [url, expected] = argv;
  if (!url || !expected) {
    throw new Error('Uso: node scripts/verify-deploy.mjs <url-produccion> <commit-esperado>');
  }
  // La pauta exige HTTPS. Solo las pruebas locales pueden relajarlo con ALLOW_HTTP=1.
  if (!url.startsWith('https://') && env.ALLOW_HTTP !== '1') {
    throw new Error('La URL de producción debe usar https://');
  }
  return {
    url,
    expected,
    attempts: Number(env.VERIFY_ATTEMPTS || 36),
    delayMs: Number(env.VERIFY_DELAY_MS || 10_000),
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    await verifyDeploy(parseArguments(process.argv.slice(2), process.env));
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}
