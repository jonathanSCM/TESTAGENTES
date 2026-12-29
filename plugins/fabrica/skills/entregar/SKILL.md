---
name: entregar
description: Validación final, pruebas como usuario y documentación, listo para que una persona lo pruebe.
disable-model-invocation: true
model: sonnet
---
Estado actual:
!`node .fabrica/bin/fabrica.mjs estado --siempre-cero`

Si quedan tareas sin completar, dilo y detente. $ARGUMENTS

1. **Probar.** Lanza `fabrica:qa` para escribir las pruebas de punta a punta desde la especificación. Guarda sus archivos en un commit.
2. **Validar.** `node .fabrica/bin/fabrica.mjs validar`. Corre todo: verificaciones, punta a punta, trazabilidad y búsqueda de secretos.
3. **Veredictos.** Con la validación en verde, el motor dice cuáles faltan. Lanza en paralelo:
   - `qa`: continúa el mismo agente del paso 1 si puedes; ya conoce la aplicación.
   - `revision` (modo económico): `fabrica:revisor`, revisión final. Cubre también la seguridad.
   - `seguridad` (modo completo): `fabrica:seguridad`.
4. **Corregir.** Junta todos los defectos antes de tocar nada. Por cada uno: `reabrir T-XXX --motivo "..."` en la tarea que corresponde y sigue el ciclo de construir. Después repite desde el paso 2, porque el código cambió, y pide a los mismos agentes que miren solo lo corregido. Tras dos vueltas, detente y muestra lo que queda.
5. **Documentar.** Lanza `fabrica:analista` con `model: haiku` para actualizar `docs/sistema.md` (qué hace hoy el sistema, por módulo, sin historial) y marcar la entrega en `.fabrica/proyecto.md` si existe.
6. **Presentar.** Cómo abrir y probar el sistema en esta computadora, paso a paso; tabla de `trazabilidad`; variables y migraciones nuevas; lo que no se pudo probar; y el `gasto`.

Termina pidiendo que una persona lo pruebe y escriba `/fabrica:fusionar`. No fusiones ni subas nada a GitHub. Solo si el usuario lo pide, sube la rama y abre un pull request.
