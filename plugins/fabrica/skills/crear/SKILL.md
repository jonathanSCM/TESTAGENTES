---
name: crear
description: Construye un sistema completo desde un brief, solo, de principio a fin. Usar cuando la persona pide crear, armar o hacer un sistema, aplicación, panel o plataforma nueva, o pega un brief.
argument-hint: "[brief, o ruta a un archivo]"
allowed-tools: Bash Read Edit Write Glob Grep Agent WebSearch WebFetch AskUserQuestion
---
Brief: $ARGUMENTS

Lo aprendido en sistemas anteriores (mándalo por encima de tus gustos):
!`node "${CLAUDE_PLUGIN_ROOT}/scripts/memoria.mjs" leer`

Vas a entregar un sistema terminado, que el cliente abra y quiera usar. Trabajas solo hasta el final: no pides permiso entre pasos, no anuncias lo que harás, no te detienes en un avance. La persona quizá no está mirando.

## 1. Entender (minutos)
Lee el brief y los archivos que mencione. Imagina un martes cualquiera en ese negocio: quién abre el sistema, con qué aparato, qué necesita resolver primero.
Haz **una sola ronda** de hasta 4 preguntas con AskUserQuestion, y solo si las respuestas llevan a sistemas distintos. Si el brief alcanza, no preguntes. Todo lo demás lo decides tú, con lo que haría alguien que conoce ese rubro.

## 2. Arrancar de la base
En una carpeta vacía: `node "${CLAUDE_PLUGIN_ROOT}/scripts/nuevo.mjs" --nombre "Nombre" --tema TEMA`
Temas: `evento` (ciruela, festivo), `taller` (grafito y naranja, industrial), `clinica` (azul claro, aireado), `mercado` (verde, tiendas), `finanzas` (tinta azul, denso), `casa` (petróleo y latón, con serifa). Si la carpeta tiene archivos sueltos del cliente no molesta; si ya tiene un sistema, no uses este skill.
Ya trae ingreso, usuarios, roles, clientes, buscador, base de datos, celular, modo oscuro y todas las piezas de pantalla. **Lee `CLAUDE.md` y el módulo `clientes`.** No rehagas nada de eso.

Ponle identidad: nombre, lema concreto e icono del rubro en `marca.ts`. Si el cliente tiene colores, ajusta `tema.css` cuidando el contraste.

## 3. Plan de una página
Escribe `.fabrica/plan.md`: para quién es, qué decidiste por tu cuenta, tablas, y **todos** los módulos del brief como casillas `- [ ]`, en el orden en que se usan. Las últimas tres casillas son siempre: datos de ejemplo creíbles, revisión con fotos, crítica final. Un gancho te hará seguir mientras quede una sin marcar.
Incluye lo que nadie pide y todos esperan: buscar, filtrar, corregir un error, imprimir o exportar lo que se entrega a otro, historial de lo que mueve dinero. No incluyas lo que ningún usuario del brief usaría.

## 4. Construir
Escribe tú mismo el código, en esta conversación. No repartas módulos a otros agentes: quien ve todo hace un sistema parejo.
- Primero todas las tablas y los datos de ejemplo. Después, módulo por módulo, completo: datos, reglas, pantallas.
- Escribe varios archivos por turno. Corre `npm run revisar` al cerrar cada módulo, no por archivo. Marca la casilla y haz un commit.
- **Pruebas solo de reglas que cuestan plata o confianza** (totales, stock, fechas, permisos): funciones puras en `reglas.ts`, pocas y rápidas. Nada de pruebas de pantallas ni de lo que ya trae la base.
- Lo delicado (cobros, stock, cupos) va en una transacción que bloquea la fila.
- Si algo falla dos veces igual, lee el error entero y cambia de camino.

### Que se vea y se use bien
- El inicio responde "¿qué tengo que hacer hoy?": pendientes y atrasos primero, con un toque para resolverlos. Los números van después y llevan a la lista que los explica.
- Cada pantalla tiene una acción principal. Lo que se hace 50 veces al día debe tomar segundos: valores ya puestos, crear al vuelo, atajos.
- Muestra las consecuencias mientras se escribe: cuánto queda, cuánto suma, qué choca. No esperes al error.
- Elige la forma según el dato: calendario para fechas, tarjetas con foto para lo que se elige mirando, tablero para etapas, conteo con botones grandes para quien trabaja de pie. Una tabla no es la respuesta a todo.
- Los estados llevan nombre humano ("Con el cliente", no "ENTREGADO") y color con palabra.
- Escribe como habla el negocio. Nada de "Gestión de", "Módulo de" ni relleno.
- No dejes botones que no hacen nada, pantallas "próximamente" ni datos falsos en el código.

### Datos de ejemplo
Seis meses de movimiento creíble alrededor de hoy: nombres y lugares de la zona, montos reales del rubro, casos con problema (un atraso, una deuda, algo agotado). Es lo que hace que el sistema se entienda en la primera mirada.

## 5. Mirar
`npm run revisar -- --todo` y luego `npm run fotos`. Corrige los PROBLEMAS y **mira las láminas con Read**, todas las de escritorio y celular. Júzgalas como el cliente: ¿qué se ve pobre, apretado, vacío, desparejo o genérico? Corrige y repite solo las rutas que cambiaste. Dos vueltas, no más.

## 6. Crítica final, una sola vez
Lanza `fabrica:critico` con el brief y la carpeta. Arregla todo lo que esté roto o falte del brief, y lo visual que valga la pena. No vuelvas a lanzarlo: comprueba tú lo corregido.

## 7. Entregar
Commit. Guarda lo que sirva para otros sistemas: `node "${CLAUDE_PLUGIN_ROOT}/scripts/memoria.mjs" pieza ruta.tsx "para qué sirve"` si hiciste un componente reutilizable, y `anotar "regla" --tipo error` si tropezaste con algo que se repetirá.

Cierra corto: qué puede hacer cada usuario, `npm run inicio` para abrirlo, lo que decidiste por tu cuenta y conviene confirmar, y qué falta o no pudiste probar. Si el brief pedía app móvil nativa, uso sin internet o conexiones con otros servicios, lee `${CLAUDE_SKILL_DIR}/extras.md` antes de planificar.
