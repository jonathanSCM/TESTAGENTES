---
name: planificar
description: Diseña la solución técnica y las tareas de una especificación ya aprobada.
disable-model-invocation: true
---
Estado actual:
!`node .fabrica/bin/fabrica.mjs estado --siempre-cero`

1. Si la aprobación funcional no está vigente, dilo y detente.
2. Lanza `fabrica:arquitecto` con las rutas del trabajo. $ARGUMENTS
3. Comprueba `node .fabrica/bin/fabrica.mjs validar-plan`.
4. Lanza `fabrica:revisor` para revisar el **plan**, sin registrar veredicto. Pasa lo que "hay que corregir" al mismo arquitecto. Repite como máximo dos veces; si aún no están de acuerdo, muestra las dos posturas al usuario.
5. Presenta para aprobar: decisión principal y su alternativa, riesgo mayor, tareas con dependencias en una tabla, y rutas de `plan.md` y `tareas.json`.

Termina pidiendo que el líder técnico escriba `/fabrica:aprobar tecnica`. Tú no puedes aprobar. Detente ahí.
