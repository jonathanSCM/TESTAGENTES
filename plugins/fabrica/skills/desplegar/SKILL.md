---
name: desplegar
description: Despliega un trabajo validado a staging o a producción por Coolify. Solo lo puede escribir una persona.
argument-hint: "staging | produccion [--trabajo 003]"
disable-model-invocation: true
model: haiku
allowed-tools: Bash(node .fabrica/bin/fabrica.mjs *)
---
Resultado del despliegue, ya ejecutado por el usuario:

!`node .fabrica/bin/fabrica.mjs desplegar $ARGUMENTS --espera 90 --siempre-cero`

- Si dice ERROR, explica la causa y cómo resolverla. No busques otra forma de desplegar.
- Si la salud no respondió bien, lanza `fabrica:devops` para investigar en modo lectura y propón volver atrás según el plan. La decisión es del usuario.
- Si salió bien en staging, da la lista corta de lo que una persona debe probar ahí antes de `/fabrica:aprobar produccion`.
- Si dice "no confirma que ya sea la versión nueva", dilo tal cual.
