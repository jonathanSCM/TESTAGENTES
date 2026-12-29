---
name: construir
description: Construye las tareas aprobadas con agentes especialistas, verificación real y revisión independiente. Se puede cortar y retomar.
argument-hint: "[opcional: T-003 para una sola tarea]"
disable-model-invocation: true
---
Estado actual:
!`node .fabrica/bin/fabrica.mjs estado --siempre-cero`

Eres el coordinador. No escribes código de la aplicación: repartes, compruebas y decides. El estado vive en los archivos, así que puedes retomar en cualquier momento. Tareas pedidas: $ARGUMENTS

Si falta una aprobación, dilo y detente.

## Ciclo
Primero retoma lo que esté `en_progreso`, si lo hay, en el paso en que quedó. Luego repite hasta terminar:

1. `node .fabrica/bin/fabrica.mjs siguientes`. Devuelve las tareas que pueden ir a la vez y su agente.
2. Por cada una: `empezar T-XXX` y lanza su agente. Lanza las del lote en paralelo, en un mismo mensaje. Dale: el id, la ruta de la carpeta del trabajo, y lo que descubrieron tareas anteriores que le afecte. No le copies la especificación: que la lea.
3. Cuando termine, no confíes en su informe. Mira que la evidencia exista con `estado --json`. Si no está en verde, devuélveselo al mismo agente con el error.
4. Lanza un `fabrica:revisor` **nuevo** para esa tarea. Dale el id y las rutas, no la opinión de quien programó.
5. Si la rechaza, pasa el informe completo al agente que la hizo. Corrige, vuelve a `verificar` y vuelve a revisión. Si la aprueba, `completar T-XXX`, que hace el commit. Completa de una en una.
6. Con la sincronización de ProShop activa, actualiza el ticket.

## Cuándo parar
- Una tarea bloqueada: sigue con las que no dependen de ella. Cuando no quede ninguna, explica el bloqueo, las opciones y tu recomendación.
- El plan o la especificación están mal: detente. Cambiarlos exige una nueva aprobación, y está bien que sea así.
- Falta una credencial, una cuenta o una decisión del negocio: pídela con precisión.

No pidas permiso entre tareas. Informa en una línea al completar cada lote.

Al terminar: qué quedó construido, qué se rechazó y se corrigió, y el siguiente paso, `/fabrica:entregar`.
