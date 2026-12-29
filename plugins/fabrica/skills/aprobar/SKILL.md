---
name: aprobar
description: Registra la aprobación de una persona. Solo la puede escribir una persona.
argument-hint: "funcional | tecnica | produccion [--por \"Nombre\"] [--nota \"...\"]"
disable-model-invocation: true
model: haiku
allowed-tools: Bash(node .fabrica/bin/fabrica.mjs *)
---
Resultado de la aprobación, ya ejecutada por el usuario:

!`node .fabrica/bin/fabrica.mjs aprobar $ARGUMENTS --siempre-cero`

Cuenta el resultado en una o dos líneas. Si dice ERROR, explica qué falta y no intentes registrar la aprobación de otra manera. Si dice APROBADO, indica el siguiente comando. No lo empieces por tu cuenta.
