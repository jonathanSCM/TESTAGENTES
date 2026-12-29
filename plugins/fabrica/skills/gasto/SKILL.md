---
name: gasto
description: Muestra cuánto gastó cada agente y permite cambiar el límite por trabajo.
argument-hint: "[nuevo límite en dólares]"
disable-model-invocation: true
model: haiku
allowed-tools: Bash(node .fabrica/bin/fabrica.mjs *)
---
!`node .fabrica/bin/fabrica.mjs gasto $ARGUMENTS --siempre-cero`

Muestra la tabla tal cual. Agrega una sola frase con lo que más pesó y, si hay algo claro que hacer para bajarlo, cuál es.
