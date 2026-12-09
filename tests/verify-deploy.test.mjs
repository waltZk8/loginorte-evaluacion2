import { test } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createServer } from 'node:http';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { verifyDeploy } from '../scripts/verify-deploy.mjs';

const run = promisify(execFile);
const quiet = () => {};

// Servidor falso de producción: devuelve la versión que indique `currentVersion()`.
async function fakeProduction(currentVersion) {
  const server = createServer((request, response) => {
    if (request.url.startsWith('/version.json')) {
      response.writeHead(200, { 'Content-Type': 'application/json' });
      response.end(JSON.stringify({ version: currentVersion() }));
    } else {
      response.writeHead(200, { 'Content-Type': 'text/html' });
      response.end('<h1>LogiNorte</h1>');
    }
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  return { server, url: `http://127.0.0.1:${server.address().port}` };
}

test('la verificación pasa cuando producción ya muestra el commit esperado', async () => {
  const { server, url } = await fakeProduction(() => 'abc123');
  try {
    const result = await verifyDeploy({ url, expected: 'abc123', attempts: 2, delayMs: 5, log: quiet });
    assert.equal(result.attempt, 1);
  } finally {
    server.close();
  }
});

test('la verificación reintenta hasta que aparece la versión nueva (despliegue en curso)', async () => {
  let calls = 0;
  const { server, url } = await fakeProduction(() => (++calls < 3 ? 'version-vieja' : 'version-nueva'));
  try {
    const result = await verifyDeploy({ url, expected: 'version-nueva', attempts: 6, delayMs: 5, log: quiet });
    assert.ok(result.attempt > 1, 'debió necesitar más de un intento');
  } finally {
    server.close();
  }
});

test('la verificación falla con un mensaje claro si producción sigue en la versión anterior', async () => {
  const { server, url } = await fakeProduction(() => 'version-vieja');
  try {
    await assert.rejects(
      verifyDeploy({ url, expected: 'version-nueva', attempts: 2, delayMs: 5, log: quiet }),
      /no muestra la versión esperada tras 2 intentos/,
    );
  } finally {
    server.close();
  }
});

test('el comando rechaza una URL que no sea HTTPS', async () => {
  await assert.rejects(
    run(process.execPath, ['scripts/verify-deploy.mjs', 'http://ejemplo.cl', 'abc']),
    (error) => error.code === 1 && /https/.test(error.stderr),
  );
});
