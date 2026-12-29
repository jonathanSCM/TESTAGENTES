---
name: fusionar
description: Une un trabajo validado a la rama principal, en esta computadora. Solo lo puede escribir una persona.
disable-model-invocation: true
model: haiku
allowed-tools: Bash(node .fabrica/bin/fabrica.mjs *)
---
Resultado, ya ejecutado por el usuario:

!`node .fabrica/bin/fabrica.mjs fusionar --siempre-cero`

Cuéntalo en una o dos líneas. Si dice ERROR, explica qué falta y no intentes fusionar de otra manera. Si dice FUSIONADO y existe `.fabrica/proyecto.md`, di cuál es la siguiente entrega sin marcar y el comando para empezarla, con `/clear` antes.
