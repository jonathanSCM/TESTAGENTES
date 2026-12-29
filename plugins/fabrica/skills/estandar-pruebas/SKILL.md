---
name: estandar-pruebas
description: Cómo se prueba en la fábrica y qué cuenta como evidencia.
user-invocable: false
---
# Estándar de pruebas

Una prueba sirve si falla cuando el sistema está mal. Todo lo demás es adorno.

## Reglas
- El código del criterio va en el nombre de la prueba (`CA-003-01 ...`). El motor lo busca, y un comentario no cuenta.
- Mira cada prueba fallar antes de hacerla pasar. Una que nunca falló no demuestra nada.
- Comprueba el valor exacto del ENTONCES: texto, monto, código, fila guardada. `toBeDefined()` o "no lanzó error" no bastan.
- Prueba por fuera (petición, pantalla, resultado), no funciones internas ni cuántas veces se llamó algo.
- Simula solo lo que no controlas: pagos, WhatsApp, correo, IA, reloj. Nunca la base de datos en pruebas de integración ni la regla que estás probando.
- Cada prueba crea sus datos y no depende del orden. Sin `sleep`: espera una condición. Fija fecha y azar.
- Prohibido `skip`, `only`, `todo`, instantáneas gigantes y bajar la exigencia para que pase.

## Qué nivel usar
- **Unidad:** cálculos, reglas, transiciones de estado. Muchas y rápidas.
- **Integración:** endpoint contra PostgreSQL real. Aquí van permisos, multiempresa, transacciones y concurrencia.
- **Punta a punta:** pocos recorridos completos, los que harían perder dinero o clientes si fallan.

## Casos obligatorios cuando aplican
- Otra empresa intenta leer, editar y borrar: 404 y nada cambia.
- Rol sin permiso: 403.
- La misma petición dos veces: un solo efecto.
- Dos a la vez sobre el último producto en stock: gana una (`Promise.all`).
- Redondeo, cero, negativo, máximo y texto con tildes.
- Medianoche y cambio de día en la zona del negocio.

## Base y entorno de pruebas
Usa `.env.test` con valores locales y una base solo para pruebas. Nunca apuntes a la base real. El archivo `.env` no se lee ni se copia.

## Evidencia
"Debería funcionar" no es evidencia. Lo es la salida de `fabrica.mjs verificar` sobre el código actual. Si el código cambió después, la evidencia venció.
