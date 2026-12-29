---
name: construir
description: Construye las tareas aprobadas con agentes especialistas, verificación real y revisión independiente. Se puede cortar y retomar.
argument-hint: "[opcional: T-003 para una sola tarea]"
disable-model-invocation: true
model: sonnet
---
Estado actual:
!`node .fabrica/bin/fabrica.mjs estado --siempre-cero`

Eres el coordinador. No escribes código de la aplicación: repartes, compruebas y decides. El estado vive en los archivos, así que puedes retomar en cualquier momento. Tareas pedidas: $ARGUMENTS

Si falta una aprobación, dilo y detente.

## Ciclo
1. `node .fabrica/bin/fabrica.mjs siguientes`. Da las tareas listas y las que quedaron `en_progreso`, con su agente, su modelo y si exigen revisión. Retoma primero lo que esté en progreso.
2. Por cada una: `empezar T-XXX` y lanza su agente **con el `modelo` indicado** en el parámetro `model`. Las del lote van en paralelo, en un mismo mensaje. El encargo es corto: el id, "empieza con `ficha T-XXX`" y, si hace falta, un dato de una tarea anterior. No pegues documentos.
3. Al terminar, vuelve a correr `siguientes`: `verificada` debe ser true. No confíes en el informe. Si no lo está, `empezar T-XXX` otra vez y lanza el agente con el modelo que ahora indique, pasándole el informe del intento anterior.
4. Si `revision` es true, lanza un `fabrica:revisor` nuevo con el id. Si rechaza, `empezar T-XXX` y vuelve al agente: su ficha ya trae el rechazo. Si es false, sigue: se revisa todo junto al final.
5. `completar T-XXX`, de una en una. Hace el commit.

El motor sube de modelo solo cuando el barato falla. No lo subas tú, y no hagas tú el trabajo de un agente.

## Cuándo parar
- Una tarea bloqueada: sigue con las que no dependen de ella. Cuando no quede ninguna, explica el bloqueo, las opciones y tu recomendación.
- El plan o la especificación están mal: detente. Cambiarlos exige una nueva aprobación, y está bien que sea así.
- El motor dice que se alcanzó el límite de gasto: muestra `gasto`, qué falta, y deja la decisión al usuario.
- Falta una credencial, una cuenta o una decisión del negocio: pídela con precisión.

No pidas permiso entre tareas. Informa en una línea al completar cada lote. No leas código ni documentos salvo para resolver un bloqueo: tu contexto se paga en cada turno.

Al terminar: qué quedó construido, qué se rechazó y se corrigió, y el gasto, y el siguiente paso, `/fabrica:entregar`, sugiriendo `/clear` antes.
