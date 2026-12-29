---
name: entregar
description: Validación final con QA y seguridad, documentación y pull request listo para que una persona lo revise.
disable-model-invocation: true
---
Estado actual:
!`node .fabrica/bin/fabrica.mjs estado --siempre-cero`

Si quedan tareas sin completar, dilo y detente. $ARGUMENTS

1. **Preparar.** Lanza `fabrica:qa` para escribir las pruebas de punta a punta desde la especificación. Guarda sus archivos en un commit.
2. **Validar.** `node .fabrica/bin/fabrica.mjs validar`. Corre todo: verificaciones, punta a punta, trazabilidad y búsqueda de secretos.
3. **Veredictos.** Con la validación en verde, lanza en paralelo `fabrica:qa` (veredicto) y `fabrica:seguridad`. Ellos registran su veredicto.
4. **Corregir.** Por cada defecto: `reabrir T-XXX --motivo "..."` en la tarea que corresponde, y sigue el ciclo normal: agente del área, `verificar`, revisor nuevo, `completar`. Primero la prueba que reproduce el defecto. Después repite desde el paso 2, porque el código cambió. Tras tres vueltas, detente y muestra lo que queda.
5. **Documentar.** Lanza `fabrica:analista` para actualizar `docs/sistema.md`: qué hace hoy el sistema, por módulo, con sus reglas. Es la memoria para el próximo trabajo, no un historial.
6. **Pull request.** Haz commit de `.fabrica/trabajos` y `docs`, sube la rama y abre el pull request hacia la rama base con `gh pr create`. Incluye: resumen para el cliente, tabla de `trazabilidad`, cómo probarlo a mano, migraciones y variables nuevas, riesgos y cómo volver atrás. Si `gh` no está, da el enlace para abrirlo.

No fusiones. Termina con el enlace y lo que una persona debe mirar con más cuidado, siendo sincero sobre lo que no se pudo probar.
