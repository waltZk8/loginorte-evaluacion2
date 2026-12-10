# LogiNorte

Base de desarrollo para INFO8002, Evaluación 2. Landing del caso 9 (migración del ERP de LogiNorte a AWS) planteada como propuesta a la gerencia: servicios, arquitectura, calculadora de costos, plan de continuidad y formulario de contacto simulado, con Docker, CI y despliegue en Vercel. Equipo: Walter Olarte, Javier Flores y Alfredo Lobos. Consulta [las tareas del equipo](docs/PLAN_EQUIPO.md) y [el guion de la demostración](docs/DEMO.md).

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

Ejecuta linter, construcción, diecisiete pruebas (ocho de la calculadora, cinco HTTP y cuatro del verificador de despliegue) y auditoría de dependencias. Incluye `package-lock.json` en el commit cuando cambien dependencias.

## Trabajar en equipo

1. Actualiza develop con `git pull --ff-only`.
2. Crea tu rama, por ejemplo `git switch -c feature/servicios`.
3. Desarrolla y ejecuta `npm run check`.
4. Revisa `git diff` y sube solo los archivos de tu tarea.
5. Abre un PR hacia develop y pide la revisión de otro integrante.
6. Integra la versión revisada de develop hacia main mediante PR.

Cada integrante trabaja con su propia cuenta y aporta commits o PR propios. La protección de main exige un PR, una aprobación de otro integrante y los dos jobs de CI (ver [Protección de main](#protección-de-main)).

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
| src/arch.js, recovery.js, services.js, costview.js, proposal.js, contact.js, util.js | Módulos interactivos: arquitectura, continuidad, servicios, costos, ruta de migración y formulario de contacto simulado (no envía datos) |
| src/costs.js | Cálculo de la proyección anual con las cotizaciones de la propuesta |
| scripts/build.mjs | Construcción y generación de la versión |
| lib/static-server.mjs y server.mjs | Servir los archivos de producción |
| tests/costs.test.mjs | Ocho pruebas de la calculadora y del desglose contra las cifras de la propuesta |
| tests/site.test.mjs | Cinco pruebas HTTP de la versión construida |
| vercel.json | Instalación, construcción y carpeta publicada en Vercel |
| docs/DEMO.md | Guion y plan de contingencia de la demostración |
| Dockerfile y compose.yaml | Contenedor y arranque local |
| .github/workflows/ci.yml | Revisiones automáticas en PR y cambios de main/develop |
| .github/workflows/deploy.yml | Verifica HTTPS y el commit en producción después de cada merge en main |
| scripts/verify-deploy.mjs | Script del verificador, con reintentos y límite de espera |
| tests/verify-deploy.test.mjs | Cuatro pruebas del verificador contra un servidor local |
| docs/PLAN_EQUIPO.md | Reparto sugerido, resultados y entregables |

## Pipeline

Todo cambio llega a producción por el mismo camino y no hay atajos: `main` está protegido y nadie, ni el propietario, puede subir directo.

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
  H --> I[Despliegue automático en Vercel]
  H --> K[Workflow Verificar producción]
  I --> J[HTTPS y versión visible en el pie]
  K -->|reintenta hasta ver el commit| J
```

### Etapas y controles

| Etapa | Qué ocurre | Qué la bloquea |
| --- | --- | --- |
| 1. Rama y PR a `develop` | Cada integrante trabaja en su rama y abre un PR | PR sin revisión |
| 2. CI: **Calidad y pruebas** | `npm run check`: linter sin advertencias, build, 17 pruebas y `npm audit` nivel alto | Cualquier fallo en rojo |
| 3. CI: **Construcción Docker** | Construye la imagen, comprueba que el usuario no es root, arranca el contenedor y compara la versión servida con el commit | Fallo de build, usuario root o versión distinta |
| 4. Revisión | Aprueba otro integrante; el autor no puede aprobar su propio PR | Falta de aprobación |
| 5. PR `develop` → `main` | Mismos checks y una aprobación (ruleset «Proteger main», sin excepciones) | Checks rojos o sin aprobación |
| 6. Despliegue | Vercel publica `main` en producción con HTTPS administrado | Error de build en Vercel (la versión anterior sigue activa) |
| 7. Verificación | El workflow **Verificar producción** exige HTTPS y espera a que `/version.json` muestre el commit recién fusionado | Producción sigue en otra versión: el job falla en rojo |

Reversión: si una versión falla, se revierte el commit con un PR (`git revert`) por el mismo camino, o se promueve el despliegue anterior desde el panel de Vercel.

Los jobs de CI son **Calidad y pruebas** y **Construcción Docker**. También se pueden lanzar a mano desde Actions → CI → Run workflow. El segundo comprueba también que el usuario del contenedor difiere de root y que la versión servida coincide con el commit.

Después de cada merge en `main`, el workflow **Verificar producción** (`.github/workflows/deploy.yml`) consulta la URL pública, exige HTTPS y espera hasta 6 minutos a que `/version.json` muestre el mismo commit que GitHub. Si no aparece, falla en rojo. La URL se guarda en el secreto `PROD_URL`.

## Producción

- **URL pública:** https://loginorte-evaluacion2.vercel.app
- **Plataforma:** Vercel, plan Hobby (gratuito). Cada merge en `main` publica en producción con HTTPS administrado.
- **Versión visible:** el pie de la página y `/version.json` muestran el commit desplegado.
- **Costo:** USD 0 al mes con los planes gratuitos de GitHub y Vercel. No se contrata infraestructura de pago.

### Por qué Vercel si el proyecto usa Docker

La Evaluación 1 diseñó el ERP Windows de LogiNorte sobre EC2 en AWS. Esta entrega publica solo la web corporativa, que es estática y no necesita servidores propios. Vercel evita operar una máquina para un sitio de contenido y deja el costo en cero. Docker valida en cada PR que el mismo código se construye y arranca en un contenedor sin privilegios; el despliegue y el contenedor parten del mismo `npm run build`. Si la web fuera a AWS, el equivalente sería S3 con CloudFront. El ERP sigue siendo una carga interna accesible por VPN y no se expone a internet.

Equivalencias si se llevara a AWS (guía de decisión del curso): el sitio estático iría en S3 con CloudFront; el contenedor de este repositorio correría en ECS Fargate detrás de un ALB, con la imagen en ECR. Ese camino cobra por hora (ALB, tareas Fargate, NAT) aunque no haya visitas, por eso no se justifica para una landing. El paso natural sería desplegar desde GitHub Actions con OIDC (credenciales temporales, sin llaves guardadas) y un `environment` con aprobación manual.

### Mejoras previstas

- Dependabot semanal para npm, Docker y GitHub Actions (`.github/dependabot.yml`); sus PR pasan por el mismo CI.
- Escaneo de la imagen con Trivy en el CI, primero en modo informativo.
- Etiquetar versiones (`v1.0.0`) además del commit visible en el pie de página.

### Configuración inicial (una sola vez)

1. Vercel: importar `loginorte-evaluacion2` (ver docs/DEMO.md). `vercel.json` ya define instalación, build y carpeta publicada.
2. Comprobar en una ventana de incógnito que la URL abre sin pedir inicio de sesión. Si lo pide, desactivar la protección de despliegues en Vercel (Settings → Deployment Protection) para producción.
3. GitHub: Settings → Secrets and variables → Actions → New repository secret, con nombre `PROD_URL` y valor la URL pública sin barra final.

## Protección de main

El ruleset **Proteger main** está activo sobre la rama por defecto (`main`). Para recrearlo: Settings → Rules → Rulesets → New branch ruleset:

- Exigir pull request con **1 aprobación**.
- Exigir los checks **Calidad y pruebas** y **Construcción Docker** (aparecen en el buscador después de haber corrido una vez).
- Bloquear force-push y borrado.
- Sin excepciones para administradores: así el propietario tampoco puede saltarse la regla.

Esta función requiere que el repositorio sea público o que la cuenta tenga plan de pago. Este repositorio no contiene secretos: los tokens viven en GitHub Secrets. Para comprobar la regla, intenten `git push origin main` desde una copia local: GitHub debe rechazarlo.

## Pendientes para la entrega

> El formulario de contacto de la landing es una demostración: valida los campos y simula el envío, pero no transmite ningún dato. El correo de contacto visible es el del equipo (wolarte@utem.cl).

- [x] Conectar el repositorio en Vercel y anotar la URL pública en la sección Producción.
- [x] Crear el secreto `PROD_URL` (el workflow Verificar producción pasa en `main`).
- [x] Activar la regla de protección de `main` (ruleset «Proteger main», activo, sin excepciones).
- [x] Un PR propio por integrante (ver Aportes del equipo).
- [ ] Ensayar la demostración con cronómetro y guardar el enlace a una ejecución exitosa.

El resultado de cada ejecución se consulta en Actions. La presencia del workflow por sí sola no acredita que haya pasado.

## Aportes del equipo

| Integrante | Área | Evidencia |
| --- | --- | --- |
| Walter Olarte | Base del repositorio, Vercel y accesos; landing interactiva, calculadora y documentación | PR [#1](https://github.com/waltZk8/loginorte-evaluacion2/pull/1), [#5](https://github.com/waltZk8/loginorte-evaluacion2/pull/5), [#8](https://github.com/waltZk8/loginorte-evaluacion2/pull/8), [#12](https://github.com/waltZk8/loginorte-evaluacion2/pull/12), [#14](https://github.com/waltZk8/loginorte-evaluacion2/pull/14), [#16](https://github.com/waltZk8/loginorte-evaluacion2/pull/16) y [#17](https://github.com/waltZk8/loginorte-evaluacion2/pull/17) |
| Javier Flores | Integración de landing, calculadora y pruebas a producción; revisión de PR | PR propio [#4](https://github.com/waltZk8/loginorte-evaluacion2/pull/4); aprobación del PR [#17](https://github.com/waltZk8/loginorte-evaluacion2/pull/17) |
| Alfredo Lobos (cuenta GitHub `amayorga-pixel`) | Landing del caso 9, calculadora de costos, Vercel y guion de demo; PR de demostración | PR propios [#2](https://github.com/waltZk8/loginorte-evaluacion2/pull/2) y [#3](https://github.com/waltZk8/loginorte-evaluacion2/pull/3) |

Cada integrante tiene al menos un PR propio. El historial de Git es la fuente: `git shortlog -sn --all`.

El PR #3 es un PR de demostración que se deja abierto a propósito para el ensayo en vivo. No se fusiona.

## Declaración de uso de inteligencia artificial

- **Herramienta:** Claude (Anthropic).
- **Uso:** apoyo para estructurar el repositorio, escribir la landing, la calculadora de costos, las pruebas, el Dockerfile, los workflows de CI y de verificación, y redactar la documentación.
- **Qué se verificó:**
  - `npm run check` (linter, build, pruebas y auditoría) pasa en local.
  - Las ejecuciones de CI en GitHub Actions terminan en verde en los PR y en `main`.
  - Las cifras de la calculadora coinciden con las cotizaciones de la Evaluación 1 (USD 20.704,08 anuales para la opción A con 3 meses de peak).
  - El contenedor se probó en un computador del equipo con `docker compose up --build`.
- **Responsabilidad:** el código generado se revisa en equipo y cada integrante explica el pipeline y el Dockerfile en la demostración.

## Seguridad y coherencia con Evaluación 1

Los tokens se guardan en GitHub Secrets. Eviten incluirlos en código, capturas y logs. Los archivos de entorno están excluidos de Git y del contexto Docker.

La Evaluación 1 trató la infraestructura y continuidad del ERP Windows de LogiNorte. Esta entrega publica la web corporativa. El equipo debe justificar la plataforma elegida por alcance, costo y tiempo.



## Fechas

Según el enunciado, los enlaces de repositorio y producción se entregan el 9 de diciembre de 2026 hasta las 23:59. Después se congela main hasta la demostración del 10 de diciembre. El flujo en vivo debe incluir cambio, PR, CI, aprobación de otro integrante, merge y despliegue dentro de diez minutos.
