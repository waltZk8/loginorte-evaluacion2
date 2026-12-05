# Desarrollo de LogiNorte en equipo

El equipo está formado por tres integrantes. Cada persona crea su rama y abre un PR para que otra lo revise. Sustituyan los números por sus nombres al acordar el reparto.

## Integrante 1 Contenido y presentación

1. Revisa `index.html` y su coherencia con LogiNorte.
2. Completa propuesta de valor, servicios y un contacto apropiado para el caso académico.
3. Mejora `src/styles.css` y comprueba navegación, teclado y lectura en computador y teléfono.
4. Conserva la versión del pie y ejecuta `npm run check`.

**Resultado esperado.** Landing comprensible y adaptable, con contenido revisado.

**Entregables.** PR `feature/landing`, capturas de escritorio y móvil en el PR y descripción de cambios.

**Verificación de un compañero.** Abrir la página, usar los enlaces y comprobar contacto, legibilidad y versión.

## Integrante 2 Docker pruebas e integración continua

1. Explica las dos etapas del Dockerfile.
2. Ejecuta `docker compose up --build` con Docker Desktop iniciado.
3. Abre la portada y `/version.json` en el puerto 8080.
4. Comprueba el usuario con `docker compose exec web id` y mide el tamaño de la imagen.
5. Revisa qué archivos llegan a producción y documenta mejoras o resultados reales.

**Resultado esperado.** La página levanta con el comando documentado y usuario sin privilegios.

**Entregables.** PR `feature/docker-validacion` con mejoras justificadas y comandos/resultados observados.

**Verificación de un compañero.** Repetir desde una copia limpia y explicar por qué las herramientas de desarrollo quedan fuera de la imagen final.

### Calidad y pruebas

1. Lee el workflow de CI y las cinco pruebas de `tests/site.test.mjs`.
2. Mejora las pruebas según los cambios del equipo.
3. Ejecuta `npm run check` y revisa los resultados en Actions.
4. En una rama de prueba provoca un error controlado y comprueba el check rojo.
5. Coordina con Integrante 3 la comprobación de que los checks fallidos bloquean el merge.
6. Corrige el error y confirma el estado verde.

**Resultado esperado.** CI corre en cada PR y un error bloquea su integración.

**Entregables.** PR `feature/calidad`, enlaces de ejecuciones fallida y exitosa y comprobación del bloqueo junto a Integrante 3. Estos entregables complementan la validación de Docker.

**Verificación de un compañero.** Intentar integrar el cambio fallido y observar el bloqueo. Comprobar que los checks realmente se ejecutaron.

## Integrante 3 Publicación flujo GitHub y demostración

1. Acuerda la plataforma gratuita y documenta sus límites.
2. Configura ejecución del contenedor, puerto `PORT` y commit como `APP_VERSION` en la construcción.
3. Guarda tokens en GitHub Secrets.
4. Implementa `.github/workflows/deploy.yml` para desplegar al actualizar main tras un merge.
5. Espera el despliegue y verifica HTTPS y versión esperada con reintentos limitados.
6. Actualiza URL, diagrama y costo en el README.
7. Ensaya un cambio visible con otra persona que apruebe el PR.
8. Con la persona propietaria, gestiona los accesos del equipo y del profesor y resuelve el requisito del plan de GitHub para proteger main.
9. Configura PR obligatorio, aprobación de otro integrante y los dos checks requeridos. Comprueba el bloqueo junto a Integrante 2.

**Resultado esperado.** El flujo exige revisión y checks. Un merge publica una versión identificable y el workflow comprueba el resultado.

**Entregables.** PR `feature/despliegue`, URL pública, enlace a ejecución exitosa y evidencia de protección de main y accesos.

**Verificación de un compañero.** Abrir desde otro dispositivo y comparar el identificador con el commit esperado.

## Revisión cruzada y defensa

Integrante 2 revisa el trabajo de Integrante 1. Integrante 3 revisa el de Integrante 2. Integrante 1 revisa el de Integrante 3. Cada persona debe poder explicar el Dockerfile y el pipeline completo, además de su aporte.

Para el ensayo, Integrante 1 presenta empresa, página y cambio visible. Integrante 2 explica Docker y CI. Integrante 3 explica aprobación, merge, despliegue y verificación. Cronometren los cambios de expositor y las esperas del pipeline dentro del máximo de diez minutos.

## Antes de entregar

- Profesor con acceso al repositorio privado y aportes propios de todos.
- Main con revisión y checks efectivos.
- Contacto revisado y versión visible.
- Contenedor que construye y levanta con un comando.
- Despliegue automático y versión comprobada por HTTPS.
- README con ejecución, pipeline, URL, costo, relación con Evaluación 1 y uso de IA.
- Ensayo dentro de diez minutos y registro de una ejecución exitosa.
