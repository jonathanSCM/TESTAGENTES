---
name: iniciar
description: Instala o actualiza la fábrica en este proyecto, nuevo o existente.
disable-model-invocation: true
model: haiku
allowed-tools: Bash(node *) Read Grep Glob
---
Instala la fábrica en este proyecto.

1. Corre `node "${CLAUDE_PLUGIN_ROOT}/scripts/fabrica.mjs" iniciar`. Si el usuario escribió "con-github", agrega `--con-github`. Argumentos: $ARGUMENTS
2. Si ya hay código, comprueba la detección contra la realidad: lee los `package.json` o `pubspec.yaml` y revisa que cada área de `.fabrica/config.json` tenga la carpeta, el agente y los comandos correctos. Corrige lo que esté mal. Corre `node .fabrica/bin/fabrica.mjs verificar --area NOMBRE` por cada área y cuenta el resultado tal cual: si las pruebas de hoy ya fallan, el usuario debe saberlo antes de empezar.
3. Pregunta solo una cosa: si quiere limitar quién aprueba, por correo de git (`aprobadores` en la configuración). Por defecto puede cualquiera.
4. Adapta `.fabrica/principios.md` a lo que viste en el proyecto. Quita lo que no aplique.
5. Muestra los archivos creados con `git status` y pregunta si los guardas en un commit. Después de eso, el siguiente trabajo puede empezar.

Todo funciona en esta computadora. Termina diciendo, en tres líneas: el modo es económico, el límite por trabajo es el de `limite_usd`, y el siguiente comando es `/fabrica:proyecto` para un sistema completo o `/fabrica:especificar` para una sola parte.
