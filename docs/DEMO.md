# Guion de la demostración en vivo

Duración objetivo: menos de 10 minutos. Hay tres oportunidades en clase. Si algo falla, revisar la sección "Si algo falla" y volver a intentar.

## Antes de la clase

- [ ] `main` y `develop` con CI en verde en la pestaña Actions.
- [ ] Proyecto conectado en Vercel con despliegue de `main` funcionando (ver "Configurar Vercel").
- [ ] PR fantasma abierto (`demo/pr-fantasma`) con CI en verde.
- [ ] Docker Desktop iniciado en el computador de la demo y la imagen construida una vez (`docker compose build`) para que la caché acelere la clase.
- [ ] Pestañas abiertas: repositorio, PR fantasma, Actions, URL de Vercel y terminal en la carpeta del proyecto.

## Configurar Vercel (una sola vez, la persona dueña del repositorio)

1. Entrar a vercel.com con la cuenta de GitHub de la persona dueña del repositorio.
2. Add New → Project → importar `waltZk8/loginorte-evaluacion2`.
3. Vercel lee `vercel.json`: instala con `npm ci`, construye con `npm run build` y publica `dist`. No hay que cambiar nada.
4. En Settings → Git, dejar `main` como rama de producción.
5. Cada PR recibe una URL de vista previa y cada merge en `main` publica en producción. El pie de la página y `/version.json` muestran el commit desplegado.

## Guion

### 1. La aplicación (Integrante 1, unos 2 minutos)

- Abrir la URL de Vercel. Mostrar el caso 9: requisitos, arquitectura, costos y recuperación.
- Mover la calculadora: opción A con 3 meses de peak da USD 20.704,08, igual que la lámina 8.
- Mostrar la versión en el pie y abrir `/version.json`.

### 2. Docker (Integrante 2, unos 2 minutos)

```bash
docker compose up --build
```

- Abrir `http://localhost:8080`. Explicar las dos etapas: la primera instala y construye y la segunda solo lleva `dist`, el servidor y el usuario `node`.
- Demostrar que no corre como root:

```bash
docker compose exec web id
```

- Detener con `docker compose down`.

### 3. Pruebas locales (Integrante 2, 1 minuto)

```bash
npm run check
```

Corre linter, construcción, 10 pruebas (5 de la calculadora y 5 HTTP) y auditoría de dependencias.

### 4. PR fantasma y pipeline (Integrante 3, unos 4 minutos)

- Abrir el PR fantasma. Mostrar el diff: un cambio visible en la portada.
- Mostrar los dos checks: **Calidad y pruebas** y **Construcción Docker**. Entrar a uno y mostrar las 10 pruebas en verde.
- Para correr el pipeline en vivo: en el PR, Checks → Re-run all jobs. También se puede usar Actions → CI → Run workflow.
- Abrir la vista previa de Vercel del PR y mostrar el cambio.
- Otro integrante aprueba el PR. Merge a `develop` y después PR de `develop` a `main` con merge.
- Esperar el despliegue de Vercel y comprobar en producción que el pie muestra el nuevo commit.

## Si algo falla

| Síntoma | Qué hacer |
| --- | --- |
| Falla "Calidad y pruebas" | Abrir el log y ver qué paso falló. Corregir en local con `npm run check`, hacer commit y push a la misma rama. El CI corre solo. |
| Falla "Construcción Docker" | Correr `docker build -t loginorte .` en local y leer el error. |
| El CI no aparece en el PR | Revisar que el PR apunte a `develop` o `main`. Usar Actions → CI → Run workflow. |
| Vercel no actualiza | Revisar Deployments en Vercel. Usar Redeploy sobre el último commit de `main`. |
| Docker Desktop no inicia | Mostrar el job "Construcción Docker" de Actions, que construye y levanta la misma imagen. |
