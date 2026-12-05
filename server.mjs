import { createStaticServer } from './lib/static-server.mjs';
import { fileURLToPath } from 'node:url';

const port = Number(process.env.PORT || 8080);
const server = createStaticServer(fileURLToPath(new URL('./dist', import.meta.url)));
server.listen(port, '0.0.0.0', () => {
  console.log(`LogiNorte disponible en el puerto ${port}`);
});
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => server.close());
}
