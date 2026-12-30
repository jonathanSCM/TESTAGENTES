# Acabado

## Movimiento
Antes de animar, dos preguntas. **¿Cuántas veces al día se ve?** Más de cien, o con atajo de teclado: nada. Decenas: apenas. De vez en cuando: normal. Casi nunca (primera vez, algo terminado): ahí cabe un gusto. **¿Qué explica?** De dónde salió algo, qué cambió, que el toque se registró. Si no explica nada, fuera.

| Qué | Duración | Cómo |
|---|---|---|
| Presionar un botón | 100 a 160 ms | `scale(0.97)` en `:active` |
| Menú o lista desplegable | 150 a 250 ms | nace desde el botón que lo abrió (`transform-origin`), de `scale(0.97)` con opacidad |
| Ventana, cajón | 200 a 350 ms | `cubic-bezier(0.32, 0.72, 0, 1)` |
| Salidas | más cortas que la entrada | |

- Para entrar, `cubic-bezier(0.23, 1, 0.32, 1)`. Nunca `ease-in`, rebotes, `scale(0)` ni `transition: all`.
- Anima `transform` y `opacity`. Animar alto, ancho o márgenes traba los celulares modestos.
- Que se pueda interrumpir: si cierro mientras abre, vuelve desde donde está.
- Con `prefers-reduced-motion`, cambia el desplazamiento por un fundido corto. No lo quites todo.
- El contenido es visible sin animación. Nada queda invisible si falla el JavaScript.

## Celular
- Campos de 16 px o más, o el iPhone hace zoom. Zona táctil de 44 px; si el dibujo es menor, agrándala con un `::after`.
- `inputmode`, `autocomplete` y `enterkeyhint` correctos: el teclado numérico para montos ahorra más que cualquier diseño.
- `100dvh`, no `100vh`. Barra fija abajo con `env(safe-area-inset-bottom)` y `viewport-fit=cover`.
- `touch-action: manipulation`. Sin el recuadro gris al tocar, pero con respuesta propia en `:active`.
- `:hover` solo dentro de `@media (hover: hover) and (pointer: fine)`.
- `overscroll-behavior: contain` en ventanas, para que no se mueva lo de atrás.
- La acción principal va al alcance del pulgar. Una tabla en 390 px se convierte en lista, no en tabla chica.

## Datos difíciles
Todo se ve bien con "Juan Pérez" y "Bs 100". Prueba con lo real:
nombre de 60 letras, nombre de dos letras, correo eterno sin espacios, monto de siete cifras, **exactamente 1** ("1 pedidos" está mal), cero, campo opcional vacío, foto rota, mil filas.

| Se ve | Arreglo |
|---|---|
| El texto empuja el botón fuera | `min-width: 0` en el texto, `flex-shrink: 0` en botón, icono y foto |
| Un correo sale del borde | `overflow-wrap: anywhere` |
| La etiqueta de estado se parte en dos | `white-space: nowrap` |
| Los números bailan o no se alinean | `font-variant-numeric: tabular-nums`, a la derecha |
| La página salta al cargar | reserva el espacio: `aspect-ratio` en fotos, esqueleto con la forma final |

**Cortar o bajar de línea:** lo que identifica (nombre, título) baja de línea. Lo secundario se corta y se puede ver completo. Montos y fechas nunca se cortan.

## Estados y textos
- Cada control: normal, encima, foco visible, presionado, deshabilitado, ocupado, con error. Al pasar de uno a otro nada se mueve de lugar.
- Vacío: qué es esto y cómo empezar. Error: qué pasó y cómo seguir. Cargando: la forma de lo que viene.
- El botón dice lo que hace ("Cobrar Bs 120") y el aviso confirma con el mismo verbo ("Cobrado").
- Contraste de 4,5 a 1 en texto normal y 3 a 1 en grande, también en etiquetas de color y en modo oscuro.
