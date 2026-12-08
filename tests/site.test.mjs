import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { readFile } from 'node:fs/promises';
import { createStaticServer } from '../lib/static-server.mjs';

let server;
let baseUrl;

before(async () => {
  server = createStaticServer('dist');
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(() => new Promise((resolve) => server.close(resolve)));

test('la portada publicada identifica a LogiNorte y contiene las secciones de la pauta', async () => {
  const response = await fetch(baseUrl);
  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type'), /text\/html/);
  const html = await response.text();
  assert.match(html, /LogiNorte/);
  for (const id of ['servicios', 'arquitectura', 'costos', 'calculadora', 'continuidad', 'contacto', 'version']) {
    assert.ok(html.includes(`id="${id}"`), `Falta la sección ${id}`);
  }
});

test('la versión servida coincide con el archivo generado durante la construcción', async () => {
  const expected = JSON.parse(await readFile('dist/version.json', 'utf8'));
  const response = await fetch(`${baseUrl}/version.json`);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), expected);
  assert.ok(expected.version.length > 0);
});

test('el servidor entrega el JavaScript construido de la página', async () => {
  const html = await (await fetch(baseUrl)).text();
  const scriptPath = html.match(/src="([^"]+\.js)"/)[1];
  const response = await fetch(`${baseUrl}${scriptPath}`);
  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type'), /javascript/);
  const script = await response.text();
  const { version } = JSON.parse(await readFile('dist/version.json', 'utf8'));
  assert.ok(script.includes(version));
});

test('una ruta inexistente responde 404', async () => {
  assert.equal((await fetch(`${baseUrl}/archivo-inexistente`)).status, 404);
});

test('una ruta que intenta salir de la carpeta pública es rechazada', async () => {
  const response = await fetch(`${baseUrl}/..%2f..%2fpackage.json`);
  assert.equal(response.status, 403);
});
