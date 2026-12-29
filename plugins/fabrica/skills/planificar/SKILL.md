---
name: planificar
description: Diseña la solución técnica y las tareas de una especificación ya aprobada.
disable-model-invocation: true
model: sonnet
---
Estado actual:
!`node .fabrica/bin/fabrica.mjs estado --siempre-cero`

1. Si la aprobación funcional no está vigente, dilo y detente.
2. Lanza `fabrica:arquitecto` con las rutas del trabajo. $ARGUMENTS
3. Comprueba `node .fabrica/bin/fabrica.mjs validar-plan`.
4. Solo si hay tareas de riesgo alto, lanza `fabrica:revisor` una vez para revisar el **plan**, sin registrar veredicto. Pasa lo que "hay que corregir" al mismo arquitecto. Si no están de acuerdo, muestra las dos posturas al usuario.
5. Presenta para aprobar: decisión principal y su alternativa, riesgo mayor, tareas con dependencias y riesgo en una tabla, los AVISOS de `validar-plan`, y rutas de `plan.md` y `tareas.json`.

Termina pidiendo que el líder técnico escriba `/fabrica:aprobar tecnica`. Tú no puedes aprobar. Sugiere `/clear` antes de construir. Detente ahí.
