# Principios del proyecto

Todos los agentes los cumplen y el revisor rechaza lo que los rompa. Ajústalos a este proyecto.

1. **El servidor decide.** Precios, permisos, stock y estados se calculan y validan en el backend. Nunca se confía en lo que manda la pantalla.
2. **Aislamiento por empresa.** Si el sistema es multiempresa, cada consulta filtra por la empresa de la sesión, y hay una prueba que intenta leer datos de otra.
3. **Dinero exacto.** Montos en centavos enteros o Decimal, nunca float. Cada cobro, pago o movimiento de stock es idempotente.
4. **Migraciones aditivas.** Se despliegan solas sin romper la versión anterior. Borrar o renombrar columnas va en dos pasos.
5. **Probar comportamiento.** Cada criterio de aceptación tiene al menos una prueba con su código en el nombre.
6. **Sin secretos en el código.** Solo variables de entorno, documentadas en `.env.example`.
7. **Lo más simple que cumpla.** Sin abstracciones ni dependencias que ningún criterio pida.
8. **Lo existente manda.** Primero se busca cómo resuelve esto el proyecto hoy, y se sigue ese patrón.
