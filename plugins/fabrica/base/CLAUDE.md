# Cómo está hecho este sistema

Next.js 16, React 19, Tailwind 4, Drizzle y PostgreSQL. El código y los textos van en español.

| Para | Comando |
|---|---|
| Encender todo (base incluida) | `npm run inicio` |
| Tipos y reglas, en segundos | `npm run revisar` (con `-- --todo` también compila) |
| Ver todas las pantallas y detectar fallas | `npm run fotos`, o `npm run fotos -- ruta --solo=celular` |
| Cambié `schema.ts` mientras construyo | `npm run bd -- reiniciar` (borra y vuelve a sembrar) |
| Cambié `schema.ts` y ya hay datos reales | `npm run bd -- cambio nombre` |

## Dónde va cada cosa
- `src/marca.ts` nombre, lema e icono. `src/app/tema.css` colores y letras. `src/navegacion.ts` menú y roles.
- `src/db/schema.ts` tablas. `src/db/seed.ts` datos de ejemplo.
- `src/modulos/COSA/` tiene `acciones.ts` (cambia datos), `vista.tsx` (pantallas de cliente) y, si hay cálculos, `reglas.ts` con `reglas.test.ts`.
- `src/app/(app)/COSA/page.tsx` lee de la base y le pasa los datos a la vista. Sin API intermedia.
- **`clientes` es el módulo modelo. Cópialo.**

## Reglas
- Cada página empieza con `exigirSesion()` y cada consulta filtra por `s.empresaId`. Un id que llega de fuera se busca junto con la empresa.
- Todo cambio de datos usa `accion(esquema, { roles, mensaje }, fn)`. Un error para la persona: `throw new Aviso('Solo quedan 20 sillas')`.
- Dinero en centavos enteros (`monto()`, `dinero()`). Días como texto `AAAA-MM-DD` (`dia`, `hoy()`, `sumarDias`). El servidor recalcula totales.
- Lo que no puede fallar a medias va en `db.transaction`. Si dos personas compiten por lo mismo (stock, cupos), bloquea la fila con `.for('update')`.
- Texto de color sobre un fondo suave del mismo color: `text-ojo-texto`, `text-bien-texto` y así; `text-ojo` solo sobre fondo blanco.
- Un enlace de texto suelto ("Ver todos", volver, un nombre que se abre) lleva la clase `toque`. Si van dos juntos, sepáralos al menos 44 px o usa botones.
- Un archivo con `'use client'` importa tipos de `@/db/schema`, nunca de `@/db`.

## Piezas listas (no las vuelvas a hacer)
- `ui/basicos`: Boton, EnlaceBoton, Insignia, Tarjeta, TituloTarjeta, Encabezado, Vacio, Cifra, Avatar, Dato, Progreso, Esqueleto
- `ui/campos`: Campo, Entrada, Area, EntradaMonto, Selector, Buscable (con crear al vuelo), Cantidad (con el pulgar), Interruptor
- `ui/ventanas`: Ventana, Cajon, Confirmar, Menu, Pestanas, useAccion
- `ui/formulario`: Formulario. `ui/tabla`: Tabla (busca, filtra, ordena, pagina, exporta, tarjetas en celular)
- `ui/graficos`: Tendencia, Reparto. `ui/calendario`: Calendario. `ui/captura`: Firma, Fotos (se guardan con `guardarArchivo`)
- `modulos/general`: `buscarTodo` alimenta Ctrl K. Agrega ahí lo nuevo.
