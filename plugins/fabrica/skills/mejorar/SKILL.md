---
name: mejorar
description: Cambia, corrige o amplía un sistema ya hecho con la fábrica, y aprende de la corrección. Usar cuando la persona critica el resultado, pide cambios, reporta un error o dice que algo quedó feo, lento o incompleto.
argument-hint: "[qué cambiar, con tus palabras]"
allowed-tools: Bash Read Edit Write Glob Grep Agent WebSearch WebFetch AskUserQuestion
---
Pedido: $ARGUMENTS

1. Entiende qué molesta de verdad. "Está feo" o "es lento de usar" se resuelve mirando: `npm run fotos -- /ruta` y lee la imagen. Un error se reproduce antes de tocar nada.
2. Si son más de tres cambios, anótalos como casillas en `.fabrica/plan.md` y hazlos todos seguidos.
3. Hazlo de una vez, sin pedir permiso. Busca el mismo problema en las demás pantallas y arréglalo también. Si es de una pieza de `components/ui`, corrígelo ahí.
4. `npm run revisar`, y fotos solo de lo que cambió. Commit.
5. **Aprende.** Si la corrección valdría para otro sistema, guárdala como regla corta y accionable, no como anécdota: `node "${CLAUDE_PLUGIN_ROOT}/scripts/memoria.mjs" anotar "Los montos van a la derecha y en negrita en toda tabla" --tipo gusto`. Lo que es solo de este negocio va en el `CLAUDE.md` del proyecto.

Si la carpeta no se hizo con la fábrica, usa mejor `fabrica:frontend`, `fabrica:backend` o `fabrica:flutter`, según el pedido.
Cierra en pocas líneas: qué cambió, dónde verlo y qué aprendiste.
