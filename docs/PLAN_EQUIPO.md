# Desarrollo de LogiNorte en equipo

Cada integrante elige su tarea, crea una rama y abre un PR para que otra persona lo revise. Este reparto es una propuesta para cuatro estudiantes. Sustituyan los números por sus nombres al acordarlo.

## Integrante 1 Contenido y presentación

1. Revisa `index.html` y su coherencia con LogiNorte.
2. Completa propuesta de valor, servicios y un contacto apropiado para el caso académico.
3. Mejora `src/styles.css` y comprueba navegación, teclado y lectura en computador y teléfono.
4. Conserva la versión del pie y ejecuta `npm run check`.

**Resultado esperado.** Landing comprensible y adaptable, con contenido revisado.

**Entregables.** PR `feature/landing`, capturas de escritorio y móvil en el PR y descripción de cambios.

**Verificación de un compañero.** Abrir la página, usar los enlaces y comprobar contacto, legibilidad y versión.

## Integrante 2 Docker y ejecución

1. Explica las dos etapas del Dockerfile.
2. Ejecuta `docker compose up --build` con Docker Desktop iniciado.
3. Abre la portada y `/version.json` en el puerto 8080.
4. Comprueba el usuario con `docker compose exec web id` y mide el tamaño de la imagen.
5. Revisa qué archivos llegan a producción y documenta mejoras o resultados reales.

**Resultado esperado.** La página levanta con el comando documentado y usuario sin privilegios.

**Entregables.** PR `feature/docker-validacion` con mejoras justificadas y comandos/resultados observados.

**Verificación de un compañero.** Repetir desde una copia limpia y explicar por qué las herramientas de desarrollo quedan fuera de la imagen final.

## Integrante 3 Calidad y flujo GitHub

1. Lee el workflow de CI y las cinco pruebas de `tests/site.test.mjs`.
2. Mejora las pruebas según los cambios del equipo.
3. Ejecuta `npm run check` y revisa los resultados en Actions.
4. En una rama de prueba provoca un error controlado y comprueba el check rojo.
5. Con la persona propietaria, exige PR, una aprobación de otro integrante y ambos jobs de CI para main.
6. Comprueba bloqueo, corrige el error y confirma el estado verde.

**Resultado esperado.** CI corre en cada PR y un error bloquea su integración.

**Entregables.** PR `feature/calidad`, enlaces de ejecuciones fallida y exitosa y evidencia de protección efectiva.

**Verificación de un compañero.** Intentar integrar el cambio fallido y observar el bloqueo. Comprobar que los checks realmente se ejecutaron.

## Integrante 4 Publicación y demostración

1. Acuerda la plataforma gratuita y documenta sus límites.
2. Configura ejecución del contenedor, puerto `PORT` y commit como `APP_VERSION` en la construcción.
3. Guarda tokens en GitHub Secrets.
4. Implementa `.github/workflows/deploy.yml` para desplegar al actualizar main tras un merge.
5. Espera el despliegue y verifica HTTPS y versión esperada con reintentos limitados.
6. Actualiza URL, diagrama y costo en el README.
7. Ensaya un cambio visible con otra persona que apruebe el PR.

**Resultado esperado.** Un merge publica una versión identificable y el workflow comprueba el resultado.

**Entregables.** PR `feature/despliegue`, URL pública y enlace a ejecución exitosa.

**Verificación de un compañero.** Abrir desde otro dispositivo y comparar el identificador con el commit esperado.

## Antes de entregar

- Profesor con acceso al repositorio privado y aportes propios de todos.
- Main con revisión y checks efectivos.
- Contacto revisado y versión visible.
- Contenedor que construye y levanta con un comando.
- Despliegue automático y versión comprobada por HTTPS.
- README con ejecución, pipeline, URL, costo, relación con Evaluación 1 y uso de IA.
- Ensayo dentro de diez minutos y registro de una ejecución exitosa.
