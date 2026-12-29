---
name: estandar-flutter
description: Estándar de aplicaciones móviles Flutter de ProShop.
user-invocable: false
---
# Estándar de Flutter

Respeta el manejo de estado, la navegación y las carpetas que el proyecto ya usa. En uno nuevo: carpetas por funcionalidad, separando datos, lógica y pantallas; Riverpod para estado, `go_router` para navegar y `dio` para la red. Confirma versiones actuales en pub.dev.

## Código
- Los widgets muestran; la lógica vive fuera y se prueba sin pantalla. `build` no llama a la red ni crea controladores.
- Estados como tipos cerrados (`sealed class`): cargando, vacío, error y datos. El compilador obliga a cubrirlos.
- Los modelos se crean desde JSON en un solo lugar y toleran campos nuevos o nulos. Una respuesta rara da un error entendible, no una pantalla roja.
- Libera controladores, suscripciones y temporizadores. Revisa `context.mounted` después de cada `await`.
- `const` donde se pueda y `ListView.builder` en listas. Imágenes con caché y tamaño adecuado.

## Red y sesión
- Tiempo límite en cada llamada. Distingue sin conexión, sesión vencida, error del servidor y error de la persona.
- Los tokens van en `flutter_secure_storage`, nunca en `SharedPreferences`. Renueva la sesión una sola vez aunque fallen varias llamadas juntas.
- Un cobro o pedido que se reintenta lleva la misma clave de idempotencia.
- Nada secreto en la app: cualquiera puede abrir el instalador. Las claves viven en el servidor.

## Interfaz
- Funciona con letra grande, pantalla pequeña, teclado abierto y `SafeArea`. Zonas de toque de 48 dp.
- Pide permisos (cámara, ubicación, avisos) cuando se necesitan, explica por qué y ofrece salida si dicen que no.
- Textos en un solo lugar. Moneda y fechas con `intl`.

## Plataformas
- Todo cambio de permisos se refleja en `AndroidManifest.xml` y en `Info.plist`, con su explicación en español.
- Firmas y llaves (`.jks`, `key.properties`) fuera de git.

## Pruebas
Unidad para lógica y modelos, de widget para los estados de cada pantalla, e `integration_test` para el recorrido principal. El código del criterio va en el nombre: `testWidgets('CA-003-01 muestra el cambio', ...)`. Simula la red, no tu propia lógica.
