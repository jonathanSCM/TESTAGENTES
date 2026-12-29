---
name: corregir
description: Corrige un error con causa raíz, prueba que lo reproduce y una sola aprobación.
argument-hint: "[descripción del error o clave de ticket]"
disable-model-invocation: true
---
Error: $ARGUMENTS

Si es un ticket, carga el skill `fabrica:proshop` y léelo.

1. Desde la rama base: `node .fabrica/bin/fabrica.mjs nuevo nombre-corto --tipo correccion --titulo "..."`.
2. **Reproduce antes de opinar.** Encuentra la causa raíz con evidencia: sigue el dato desde donde se ve mal hasta donde nace. Formula una hipótesis, compruébala, y solo entonces sigue. Si no lo puedes reproducir, dilo y pide lo que falta; no adivines un arreglo.
3. Completa `especificacion.md` (problema, causa raíz, criterios, riesgo) y `tareas.json` con una tarea, dos como mucho. Formato de tarea: `id`, `titulo`, `area`, `tipo`, `depende_de`, `cubre`, `archivos`, `descripcion`, `listo_cuando`. Busca si el mismo error existe en otros lugares.
4. `validar-plan` debe pasar. Presenta causa, arreglo y riesgo en pocas líneas, y pide `/fabrica:aprobar tecnica`. Detente ahí.

Después de la aprobación se sigue con `/fabrica:construir` y `/fabrica:entregar`. Si el arreglo resulta ser un cambio de comportamiento, dilo y usa `/fabrica:especificar`.
