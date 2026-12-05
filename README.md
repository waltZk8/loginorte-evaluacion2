# LogiNorte

Base de desarrollo para INFO8002, Evaluación 2. Landing corporativa con Docker y CI. El equipo tiene tres integrantes. Consulta [las tareas del equipo](docs/PLAN_EQUIPO.md).

## Empezar

Necesitas Git y Node.js 24 o superior. Para usar el contenedor, inicia Docker Desktop en modo de contenedores Linux.

```bash
git clone https://github.com/waltZk8/loginorte-evaluacion2.git
cd loginorte-evaluacion2
git switch develop
npm ci
npm run dev
```

Abre la dirección que muestra Vite, normalmente `http://127.0.0.1:5173`.

## Revisar los cambios

```bash
npm run check
```

Ejecuta linter, construcción, cinco pruebas HTTP y auditoría de dependencias. Incluye `package-lock.json` en el commit cuando cambien dependencias.

## Trabajar en equipo

1. Actualiza develop con `git pull --ff-only`.
2. Crea tu rama, por ejemplo `git switch -c feature/servicios`.
3. Desarrolla y ejecuta `npm run check`.
4. Revisa `git diff` y sube solo los archivos de tu tarea.
5. Abre un PR hacia develop y pide la revisión de otro integrante.
6. Integra la versión revisada de develop hacia main mediante PR.

Cada integrante trabaja con su propia cuenta y aporta commits o PR propios. La protección de main debe exigir un PR, una aprobación de otro integrante y los dos jobs de CI.

Al preparar esta base, GitHub indicó que la protección de ramas de este repositorio privado requiere GitHub Pro. Este requisito queda pendiente de resolver con la cuenta propietaria antes de la entrega.

## Producción local

```bash
npm run build
npm start
```

Abre `http://localhost:8080`. El pie de página y `/version.json` muestran el mismo identificador. La construcción utiliza `APP_VERSION` si se proporciona, el commit local si está disponible o `local` como referencia de desarrollo.

## Docker

Con Docker Desktop iniciado, construye y levanta la página con un comando.

```bash
docker compose up --build
```

Abre `http://localhost:8080`. Detén el servicio con `docker compose down`.

La primera etapa instala dependencias y construye la página. La etapa final copia los archivos estáticos y el servidor HTTP, y ejecuta con el usuario `node`. Escucha en `PORT`, cuyo valor inicial es 8080. Las dependencias de desarrollo quedan en la etapa de construcción.

## Archivos principales

| Archivo | Para qué sirve |
| --- | --- |
| index.html | Contenido de la landing |
| src/main.js y src/styles.css | Versión visible, comportamiento y presentación |
| scripts/build.mjs | Construcción y generación de la versión |
| lib/static-server.mjs y server.mjs | Servir los archivos de producción |
| tests/site.test.mjs | Cinco pruebas HTTP de la versión construida |
| Dockerfile y compose.yaml | Contenedor y arranque local |
| .github/workflows/ci.yml | Revisiones automáticas en PR y cambios de main/develop |
| docs/PLAN_EQUIPO.md | Reparto sugerido, resultados y entregables |

## Pipeline

```mermaid
flowchart LR
  A[Rama feature] --> B[PR a develop]
  B --> C[Lint, auditoría, build y pruebas]
  B --> D[Build Docker, usuario y arranque]
  C --> E[Revisión de otro integrante]
  D --> E
  E --> F[Integración en develop]
  F --> G[PR a main con CI y aprobación]
  G --> H[Merge en main]
  H -. Por configurar .-> I[Despliegue automático]
  I -. Por configurar .-> J[HTTPS y verificación de versión]
```

Los jobs de CI son **Calidad y pruebas** y **Construcción Docker**. El segundo comprueba también que el usuario del contenedor difiere de root y que la versión servida coincide con el commit.

## Pendientes para la entrega

- Revisar contenido y diseño. Definir el canal de contacto, marcado como pendiente en la landing.
- Configurar URL pública, CD y verificación posterior de la versión desplegada.
- Guardar las credenciales del despliegue en GitHub Secrets.
- Verificar y activar la protección efectiva de main según el plan disponible de GitHub.
- Incorporar compañeros y acceso de lectura para el profesor.
- Registrar contribuciones individuales y ensayar la demostración.

El resultado de cada ejecución se consulta en Actions. La presencia del workflow por sí sola no acredita que haya pasado.

## Seguridad y coherencia con Evaluación 1

Los tokens se guardan en GitHub Secrets. Eviten incluirlos en código, capturas y logs. Los archivos de entorno están excluidos de Git y del contexto Docker.

La Evaluación 1 trató la infraestructura y continuidad del ERP Windows de LogiNorte. Esta entrega publica la web corporativa. El equipo debe justificar la plataforma elegida por alcance, costo y tiempo.

## Uso de inteligencia artificial

Se utilizó IA generativa como apoyo para preparar la estructura inicial, el servidor, las pruebas, Docker, CI y la documentación. El equipo debe revisar el contenido, registrar sus aportes y comprender los componentes antes de presentarlos. Las verificaciones automáticas se consultan en Actions.

## Fechas

Según el enunciado, los enlaces de repositorio y producción se entregan el 9 de diciembre de 2026 hasta las 23:59. Después se congela main hasta la demostración del 10 de diciembre. El flujo en vivo debe incluir cambio, PR, CI, aprobación de otro integrante, merge y despliegue dentro de diez minutos.
