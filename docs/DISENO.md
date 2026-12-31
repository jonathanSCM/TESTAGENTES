# Por qué cambió

La versión 1 tenía 9 agentes, aprobaciones y verificación obligatoria. Su primer sistema real (alquiler para eventos) salió mal, y el registro muestra por qué.

| Dato de esa corrida | Valor |
|---|---|
| Gasto registrado | US$ 21,60 |
| Coordinar y revisar | 52% (18 revisiones) |
| Pantallas | 6% |
| Código de pruebas contra código del sistema | 4.443 líneas contra 2.350 |
| Verificaciones de área y de punta a punta | 41 |
| Avance | 1 entrega de 7, sin pedidos |

## Errores de diseño

1. **Cada control parecía razonable y juntos ahogaron el trabajo.** Todas las tareas quedaron en "riesgo alto", así que el modo económico nunca se activó.
2. **Nadie cuidaba lo visual.** El principio "sin dependencias que ningún criterio pida" llevó a una sola hoja de estilos, y ninguna prueba dice "está feo".
3. **Agentes que no se ven entre sí** hacen sistemas desparejos y releen lo mismo.
4. **Empezar de cero cada vez** es pagar siempre lo que ya se sabe hacer.

## Qué se cambió

| Antes | Ahora |
|---|---|
| Andamiaje escrito por agentes | Base propia, copiada en segundos |
| 9 agentes y un coordinador | Un constructor y un crítico al final |
| Aprobaciones por comando | Una ronda de preguntas y listo |
| Pruebas de cada criterio | Reglas críticas, más fotos de todas las pantallas |
| Aprende si alguien edita archivos | Aprende de cada corrección y guarda piezas |

Coincide con lo que contó [Anthropic sobre su propio sistema](https://www.anthropic.com/engineering/harness-design-long-running-apps): quitaron la división en etapas, dejaron una sesión continua y movieron la evaluación al final.

## Qué está probado

- En Windows y Linux, desde GitHub Actions: crear un sistema en una carpeta vacía, levantar la base incluida, compilar y fotografiar todo.
- Ganchos, memoria y piezas, con pruebas propias.
- La base, construyendo encima el mismo sistema de alquiler. Ese ejercicio corrigió varios errores de la base.

## Por qué volvieron los especialistas (2.1)

Para crear un sistema, un solo constructor sigue siendo mejor. Pero sobre un proyecto que ya existe hace falta una mirada enfocada: QA, seguridad, móvil. Volvieron como agentes sueltos que la persona llama de a uno, sin coordinador ni revisiones cruzadas.

**Falta:** una corrida real de cada especialista y una corrida de `crear` hecha por Claude Code de principio a fin, y con ella el costo y el tiempo reales.

## El agente de frontend (2.2)

Se revisaron los skills de Emil Kowalski y Impeccable. De ahí salen el criterio de cuándo animar, los detalles de celular, las clases de pantalla, la diferencia entre retocar y rediseñar, la prueba con datos difíciles y las opciones para comparar.

Lo que se dejó fuera: Impeccable sortea direcciones visuales desde su servidor y abre páginas de decisión, y juntos los dos suman decenas de archivos de instrucciones. Aquí son dos guías cortas que se leen solo cuando hacen falta.

Lo medible (contraste, zona táctil, letra chica, tarjetas anidadas, plurales) lo revisa `scripts/diseno.mjs` en el navegador, sin gastar tokens. No sabe si algo es feo: eso lo decide el agente mirando las fotos, y al final la persona.

### Webs, estilos y skills de otros (2.3)

Se revisaron por dentro ocho proyectos más y dos comparaciones independientes. Lo que cambió el diseño:

- En una prueba con siete skills, solo dos mejoraron una pantalla de trabajo frente a no usar ninguna, y las estrellas no predijeron el resultado. Por eso las guías son cortas, separan pantallas de trabajo y páginas web, y se lee solo la que toca.
- La misma prueba recomienda una sola skill de diseño a la vez. El agente ofrece como mucho dos y usa una.
- Son pruebas chicas, de una corrida por caso y de sitios que venden productos parecidos. Sirven de pista, no de verdad.

## El agente de demos (2.4)

- **Una demo no es un sistema chico.** Es una historia de 5 a 9 pasos que abre con el resultado. Por eso no parte de la base de sistemas: tiene su propio motor, sin servidor ni base de datos.
- **El agente escribe solo lo propio del cliente:** datos, pantallas, estilo y guion. Ventanas, avisos, recorrido, celular, guardado, letras e iconos los pone el motor, que no gasta tokens.
- **Un solo guion para tres usos:** guía al cliente que entra por el enlace, se presenta con las flechas y es la prueba automática. Si un paso deja de funcionar, la prueba lo dice.
- **La prueba es corta y cerrada:** clics reales en dos tamaños, sin internet, dentro de un visor que prohíbe guardar datos, y un barrido de botones que no hacen nada. No se escriben pruebas por demo.
