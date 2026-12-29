---
name: especificar
description: Convierte un pedido, un ticket o una entrega del mapa en una especificación aprobable. No escribe código.
argument-hint: "[descripción o clave de ticket]"
disable-model-invocation: true
---
Pedido: $ARGUMENTS

1. Mira `node .fabrica/bin/fabrica.mjs estado`. Si ya hay un trabajo en esta rama sin aprobación funcional, continúa ese. Si no, crea uno desde la rama base: `node .fabrica/bin/fabrica.mjs nuevo nombre-corto --titulo "..." [--ticket CLAVE]`. Si el pedido es un ticket, carga antes el skill `fabrica:proshop`.
2. Lanza `fabrica:analista` con el pedido completo y las rutas del trabajo. No resumas el pedido: pásalo entero.
3. Si devuelve preguntas, házselas al usuario todas juntas con AskUserQuestion, con la opción recomendada primero. Pasa las respuestas al mismo agente. No respondas tú por el usuario. Si no hay nadie para responder, deja las preguntas y detente.
4. Comprueba `validar-spec`. Debe pasar.
5. Presenta para aprobar, corto: qué hará el sistema, qué queda fuera, los supuestos que cambian el resultado y la ruta de `especificacion.md`.

Termina pidiendo que quien aprueba lo funcional lea el archivo y escriba `/fabrica:aprobar funcional`. Tú no puedes aprobar. Detente ahí.
