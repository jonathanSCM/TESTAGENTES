---
name: estandar-backend
description: Estándar de backend de ProShop para NestJS, Express, Prisma y PostgreSQL.
user-invocable: false
---
# Estándar de backend

El patrón que ya usa el proyecto gana sobre esta guía, salvo en dinero, permisos y datos.

## Estructura
- El controlador recibe, valida y responde. El servicio tiene la regla de negocio. La consulta vive en el servicio o en un repositorio, según el proyecto.
- Toda entrada se valida en el borde con lista blanca: en NestJS, `ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true })`; en Express o Next.js, Zod. Límite de largo en textos y de tamaño en listas.
- Errores con un código estable y mensaje para personas: `{ "codigo": "TURNO_ABIERTO", "mensaje": "Ya tienes un turno abierto" }`. 400 formato, 401 sin sesión, 403 sin permiso, 404 no existe o es de otra empresa, 409 conflicto, 422 regla de negocio. Nunca devuelvas el error interno.
- Toda lista tiene paginación con máximo y orden estable.

## Multiempresa
- La empresa sale de la sesión, nunca del cuerpo ni de la URL.
- Filtra también al actualizar y borrar: `updateMany({ where: { id, empresaId } })` y revisa `count`. Buscar por id y comparar después se olvida.
- Los ids relacionados que manda el cliente (producto, cliente, sucursal) también deben ser de la misma empresa.
- Índices y restricciones únicas empiezan por `empresaId`.

## Dinero y stock
- Centavos enteros o `Decimal`. Nunca `Float` ni `number` con decimales para calcular. Define dónde se redondea y pruébalo.
- El servidor recalcula totales desde sus propios precios. Guarda el precio cobrado en el detalle de la venta.
- Stock con condición en la misma sentencia: `UPDATE ... SET stock = stock - $1 WHERE id = $2 AND stock >= $1`, y revisa filas afectadas. Leer y luego escribir es una carrera.
- Cobros, pagos y webhooks llevan clave de idempotencia con restricción única en la base. Repetir devuelve el resultado original.
- Dinero y stock dejan historial que no se edita: se corrige con un movimiento contrario.

## Transacciones y servicios externos
- Todo lo que debe ocurrir junto va en una transacción corta. No llames a un servicio externo dentro de ella: guarda, confirma y luego llama, o usa una tabla de pendientes.
- Las llamadas externas llevan tiempo límite y reintentos con espera solo si repetir es seguro.
- Webhooks: verifica la firma sobre el cuerpo crudo, guarda el evento con id único, responde rápido y procesa después.

## Prisma y PostgreSQL
- Cambios con `prisma migrate dev --name ...` y migración en el repositorio. `db push` solo en experimentos locales.
- Migraciones aditivas: columna nueva con valor por defecto o nula, llenar, y recién en otra entrega hacerla obligatoria o borrar la vieja.
- Las reglas que no pueden romperse van también en la base: únicos, claves foráneas y `CHECK`.
- Índice para cada filtro u orden frecuente. Evita consultas dentro de un bucle. Pide solo los campos que usas.
- Fechas en UTC (`timestamptz`). Convierte a la zona del negocio (Bolivia `America/La_Paz`, Perú `America/Lima`) al mostrar y al calcular "hoy" o cierres de caja.

## Operación
- Registros con contexto (empresa, usuario, id de petición) y sin contraseñas, tokens ni datos de tarjeta.
- `/health` comprueba la base. Apagado ordenado. Variables validadas al arrancar: si falta una, no arranca y dice cuál.
