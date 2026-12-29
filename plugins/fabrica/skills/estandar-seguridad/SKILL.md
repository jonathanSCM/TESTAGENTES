---
name: estandar-seguridad
description: Lista de seguridad de ProShop para API, web, móvil e integraciones.
user-invocable: false
---
# Estándar de seguridad

## Acceso
- Todo endpoint exige sesión salvo que el plan diga que es público. Se niega por defecto.
- Permiso y pertenencia se comprueban en el servidor, en cada operación, incluidas exportar, descargar, buscar y tiempo real.
- Un id ajeno responde 404. Los campos que dan poder (`rol`, `empresaId`, `precio`, `estado`) no se aceptan del cliente.
- Subir de rol, invitar y cambiar dueño tienen prueba propia.

## Sesiones
- Contraseñas con argon2id o bcrypt. Cookies `HttpOnly`, `Secure`, `SameSite`. Tokens cortos y revocables.
- Límite de intentos en inicio de sesión, códigos y recuperación. La respuesta no revela si la cuenta existe.
- Enlaces y códigos de un solo uso, con vencimiento, guardados como huella.

## Entradas y salidas
- SQL siempre con parámetros. Revisa `$queryRawUnsafe` y cualquier texto armado a mano.
- HTML de usuarios se limpia; `dangerouslySetInnerHTML` se justifica.
- Archivos: tipo real, tamaño, nombre generado y fuera de la carpeta pública. Los privados (carnet, comprobantes) con enlace temporal.
- URL que da el usuario: lista permitida, sin direcciones internas.
- Cada respuesta devuelve solo los campos necesarios. Cuidado con devolver el registro completo de Prisma.

## Integraciones
- Webhooks de pago y de Meta con firma verificada, evento único y monto comparado con el pedido. El pago se confirma con el proveedor, no con la pantalla de "éxito".
- IA: lo que escribe un cliente es dato, no instrucción. El modelo no decide precios, permisos ni pagos, y sus herramientas validan igual que un endpoint. Pon límite de uso.

## Configuración
- Sin secretos en código, registros, imágenes ni variables públicas. CORS con lista exacta. Cabeceras de seguridad activas.
- Los errores no muestran rutas, consultas ni versiones.
- Datos personales: guarda lo necesario, define cuánto tiempo y deja registro de quién los ve.
