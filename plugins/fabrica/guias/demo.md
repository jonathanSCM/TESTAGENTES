# Demos

## Cómo se cuenta
- **Primero el resultado.** Las demos que terminan en venta abren con lo más valioso y después muestran cómo se llega. Nada de empezar por "registrarse" o "configurar".
- **El dolor de ellos, con sus palabras.** Lo que más les preocupa va primero.
- **De 5 a 9 pasos.** Cada uno muestra **una** cosa que hoy les cuesta. `guia` es lo que lee el cliente si la recorre solo: hasta 25 palabras. `di` es lo que dice quien presenta: una o dos frases, y a hacer algo.
- **Un momento que sorprende,** hacia la mitad: se arma solo, se llena, avisa antes de que pase el error.
- **Una prueba de que piensa por ellos:** no deja vender lo que no hay, avisa el atraso, calcula el saldo.
- **Preguntas** en dos o tres pasos (`pregunta`), para que hablen ellos.
- Cierra con el siguiente paso, no con "gracias".

## Datos que convencen
Nombres, barrios, precios y cantidades de su rubro y su ciudad. Un día lleno, no perfecto: algo atrasado, algo que falta cobrar, algo agotado. Que las cuentas cierren entre pantallas. Fechas siempre con `h.dia(n)`, contadas desde hoy: así la demo nunca envejece. Celulares claramente de ejemplo.

## Honestidad
La etiqueta "Demo" no se quita. Lo que saldría hacia afuera (mensajes, pagos, facturas) se muestra como vista previa con `h.mensaje` o parecido, y no dice "enviado". Sin clientes, premios ni cifras inventadas de la empresa que vende.

## demo.js
```js
Demo({
  nombre: 'Miga', lema: 'Tortas por encargo', moneda: 'Bs', estructura: 'tablero',      // superior, lateral, tablero, caja, movil
  logo: 'imagenes/logo.png',                                                            // opcional
  portada: { titulo: 'Ninguna torta se olvida', texto: 'Una línea que promete algo concreto.' },
  cierre: { boton: 'Hablemos', url: 'https://wa.me/591...' },                           // o null si no dieron número
  menu: [{ ruta: 'hoy', texto: 'Hoy', icono: 'store', cuenta: (d) => 3, agrupa: ['pedido'] }], // 3 a 5; iconos de lucide.dev
  roles: [{ id: 'dueno', texto: 'el dueño', inicio: 'hoy', menu: ['hoy', 'ventas'] }],  // opcional
  vista: { filtro: 'todos' },                                                           // opcional: lo que no se guarda
  datos: (h) => ({ pedidos: [...] }),                                                   // solo texto, números y listas
  pantallas: { hoy: (d, v) => ({ titulo, acciones, cuerpo, lado, resumen }), pedido: (d, v, id) => ({ ... }) },
  ventanas: { nuevo: (d, v, id) => ({ titulo, cuerpo, clase }) },                       // clase: 'ancha' o 'cajon'
  acciones: { guardar(d, { id, valor, form, v }) { ...; return 'Texto del aviso'; } },
});
```
`lado` es la columna derecha (la cuenta, el detalle). En celular queda abajo: `resumen` es la barra que la anuncia, por ejemplo `Ver pedido, Bs 121`.

Todo se escribe con `` html`...` ``: escapa solo, acepta listas y condiciones (`${si && html`...`}`). `d` son los datos y se guardan; `v` es la vista. Una acción cambia `d` directo; el aviso sale con "Deshacer" sin hacer nada más. `throw new Error('Falta el nombre')` avisa y no cambia nada.

| En el HTML | Hace |
|---|---|
| `<a href="#/pedido/${id}">` | va a la pantalla `pedido` con ese id |
| `<button data-haz="cobrar" data-id="${id}">` | corre la acción `cobrar` |
| `<button data-abre="nuevo" data-id="...">` | abre la ventana `nuevo` |
| `<form data-haz="guardar">` | corre la acción con `form` lleno por `name` |
| `<form data-haz="guardar" data-vivo="armando">` | además deja lo escrito en `v.armando` a cada cambio: para totales y dibujos en vivo |
| `<input data-v="busca">` | deja lo escrito en `v.busca` y repinta |
| `<button data-pon="filtro" data-valor="hoy" aria-pressed="...">` | pone `v.filtro` |
| `data-arrastra="${id}"` con `draggable="true"`, y `data-suelta="etapa"` | arrastrar: corre `mover` con `id` y `valor`. Pon también un botón, para celular |
| `data-k="${id}"` | en cada elemento de una lista, para que no salte al repintar |

**Ayudas `h`:** `plata(n)`, `numero(n)`, `cuantos(n, 'torta')`, `dia(n)`, `cuando(f)` (hoy, mañana, sábado), `fecha(f, forma)`, `distancia(f)`, `suma(l, f)`, `nuevoId(l)`, `azar(7)` con `.entre(a,b)` y `.uno(l)`, `icono('cake', 20)`, `insignia(t, tono)` (bien, ojo, mal, info, acento), `inicial(nombre)`, `vacio(t, que, accion)`, `barras([{texto, valor, destaca, muestra}])`, `columnas([...], alto)`, `mensaje(para, texto, hora)`, `ir(ruta)`, `abrir(ventana, id)`, `cerrar()`.

**Clases listas:** `boton` (`principal`, `fino`, `peligro`, `grande`, `todo`), `campos` y `campo`, `opciones` (radios como botones), `filtros`, `contador`, `caja`, `cifra`, `rejilla`, `dos`, `pila`, `fila` (`entre`, `crece`), `lista`, `tabla` dentro de `tabla-caja`, `plata`, `etapas`, `etapa`, `ficha`, `pie`, `encabezado`.

## estilo.css
Cambia las variables (`--fondo`, `--panel`, `--hundido`, `--tinta`, `--suave`, `--linea`, `--acento`, `--sobre-acento`, `--destello`, `--barra*`, `--bien`, `--ojo`, `--mal`, `--info`, `--radio`, `--peso-titulo`, `--caja-borde`, `--caja-sombra`, `--aire`) y agrega el gesto propio. Un botón sobre un color fuerte necesita también su `:hover`. En `demo.json`, `letras` lleva nombres de Fontsource (`gloock`, `figtree`, `archivo`): se incrustan solas.
Dibuja con SVG hecho por funciones que reciben los datos: así cambia al tocarlo. Fotos del cliente en `imagenes/`, escritas como `imagenes/foto.jpg` y de menos de 500 KB.

## guion.json
```json
[{ "di": "Así empieza tu día.", "guia": "Qué sale hoy y qué está atrasado.", "ve": "sale a las 11:00",
   "haz": [{ "toca": "Está lista" }, { "escribe": ["Cliente", "Ana Roca"] }, { "elige": ["Zona", "Norte"] }, { "escribe": ["Día", "hoy+1"] }],
   "despues": ["Ana Roca", "Bs 885"], "pregunta": "¿Hoy cómo se enteran?" }]
```
`toca` busca el botón por su texto o su `aria-label`; `escribe` y `elige`, por la etiqueta del campo. `ve` y `despues` son textos que tienen que aparecer: si las cuentas no dan, la prueba lo dice. El primer paso es el resultado; el último no tiene `haz`.
