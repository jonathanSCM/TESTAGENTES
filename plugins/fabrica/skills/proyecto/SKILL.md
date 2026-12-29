---
name: proyecto
description: Convierte la idea o propuesta de un sistema completo en un mapa de módulos y entregas. Primer paso de un proyecto nuevo de semanas o meses.
argument-hint: "[descripción, ticket o ruta a la propuesta]"
disable-model-invocation: true
---
Pedido: $ARGUMENTS

Vas a preparar el mapa de un sistema completo. Aquí no se escribe código.

1. Reúne el material: texto, archivos o ticket. Si hay una clave de ticket, carga el skill `fabrica:proshop`.
2. Lanza el agente `fabrica:analista` con todo el material. Pídele `.fabrica/proyecto.md` con: objetivo del negocio, usuarios, módulos, reglas que cruzan todo el sistema (empresas, permisos, dinero, estados), integraciones con sus requisitos previos (cuentas, credenciales, aprobaciones de terceros), datos que hay que migrar, riesgos y **entregas en orden**. Cada entrega es un trabajo que se puede mostrar al cliente y probar solo, con unos 8 a 25 criterios estimados. La primera es el recorrido más corto que ya sirve de algo, de punta a punta.
3. Haz al usuario las preguntas que devuelva el analista, juntas, con AskUserQuestion. Pasa las respuestas al mismo agente para que cierre el mapa.
4. Lanza `fabrica:revisor` para que busque huecos: módulos que nadie pidió, dependencias mal ordenadas, reglas contradictorias y trámites externos que pueden frenar el proyecto. Corrige con el analista.
5. Presenta el mapa en una pantalla: entregas en orden, riesgos, y lo que el cliente debe entregar y cuándo. Pide ajustes.
6. Cuando el usuario lo acepte y si la sincronización está activa, crea las épicas.

No des fechas ni costos que no puedas sustentar. Cierra con: `/fabrica:especificar` y el nombre de la primera entrega.
