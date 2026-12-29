---
name: estado
description: Muestra en qué va el trabajo, qué falta y cuál es el siguiente paso.
model: haiku
argument-hint: "[--trabajo 003]"
allowed-tools: Bash(node .fabrica/bin/fabrica.mjs *)
---
!`node .fabrica/bin/fabrica.mjs estado $ARGUMENTS --siempre-cero`

Resume en lenguaje simple: qué está hecho, qué está frenado y por quién, y el siguiente comando. No empieces ningún trabajo.
