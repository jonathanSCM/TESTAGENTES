# Extras que no trae la base

**App móvil.** La base funciona en el celular y se instala desde el navegador ("Agregar a pantalla de inicio"), con cámara, firma y ubicación. Alcanza para casi todo equipo de campo. Haz una app Flutter aparte solo si el brief exige tienda de aplicaciones, avisos con la app cerrada o trabajo sin señal por horas. En ese caso termina primero la web, y en `movil/` crea la app contra rutas en `src/app/api/`, con token propio en `flutter_secure_storage`. Dilo en el cierre: son dos productos.

**Sin internet.** Es lo más caro de hacer bien. Si es poco (una zona sin señal), guarda el formulario en IndexedDB con un id creado en el teléfono y envíalo al volver la señal, sin duplicar. Avisa siempre cuánto falta enviar.

**WhatsApp.** Un enlace `https://wa.me/591NUMERO?text=...` con el mensaje armado resuelve la mayoría de los avisos sin costo ni trámites. La API oficial necesita cuenta de Meta aprobada: déjala lista detrás de una variable de entorno y dilo.

**Pagos.** Sin credenciales no se inventa una integración. Deja el registro manual con método y comprobante, y el lugar exacto donde se conectará. Un pago en línea se confirma con el aviso firmado del proveedor, nunca con la pantalla de éxito.

**IA.** Clave en variable de entorno y llamada desde el servidor. El sistema funciona igual sin ella. Lo que escribe un cliente es dato, no instrucción.

**Varias empresas.** La base ya separa todo por empresa. Si el producto se vende a muchas, agrega el alta de empresas para quien lo opera.

**Sitio público.** Una página de venta va en `src/app/(publico)/`, con su propia composición: ahí el diseño es protagonista, no uses el marco del panel.
