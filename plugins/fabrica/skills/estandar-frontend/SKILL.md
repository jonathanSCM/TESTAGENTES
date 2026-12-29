---
name: estandar-frontend
description: Estándar de frontend de ProShop para Next.js y React.
user-invocable: false
---
# Estándar de frontend

Usa los componentes, colores y espacios que el proyecto ya tiene. Busca antes de crear.

## Toda pantalla resuelve cinco estados
Cargando (sin saltos), vacía (explica y ofrece la primera acción), error (qué pasó y cómo reintentar, sin perder lo escrito), sin permiso y con datos. Los textos son los de la especificación, letra por letra.

## Next.js y React
- Componente de servidor por defecto. `"use client"` solo donde hay interacción, lo más abajo posible.
- Las acciones de servidor son endpoints públicos: validan sesión, permiso y datos como cualquier API.
- Nada secreto en `NEXT_PUBLIC_` ni en propiedades que llegan al navegador.
- El estado que se puede compartir (filtros, página, pestaña) va en la URL. No copies datos del servidor a estado local.
- `useEffect` es para sincronizar con algo externo, no para calcular ni reaccionar a un clic.
- Tras guardar, refresca los datos. Si actualizas antes de la respuesta, deshaz cuando falle.

## Formularios
- Etiqueta visible, error junto al campo y foco en el primer error. Teclado correcto en móvil (`inputMode="decimal"`, `type="tel"`).
- Bloquea el envío doble y muestra que está trabajando. El servidor igual debe soportar el doble envío.
- Dinero y fechas con `Intl` y la moneda del negocio. No calcules totales definitivos en la pantalla.
- Confirma solo lo que no se puede deshacer, y di qué se perderá.

## Diseño
- Primero a 390 px, luego escritorio. Sin desplazamiento horizontal. Zonas de toque de 44 px.
- Una acción principal por pantalla. La jerarquía sale del tamaño, el peso y el espacio, no de más cajas y colores.
- Evita el aspecto genérico: degradados morados, todo en tarjetas, iconos de adorno, textos vacíos como "Potencia tu negocio". Que se note de qué negocio es.
- Tablas: números a la derecha con cifras del mismo ancho, encabezado fijo si es larga, y una versión pensada para celular.

## Accesibilidad y rendimiento
- HTML semántico: `button` para acciones, `a` para navegar. Se puede usar con teclado y el foco se ve. Contraste 4.5:1. El color nunca es la única señal.
- Imágenes con tamaño definido. Carga diferida para lo pesado. Listas largas paginadas.

## Pruebas
Busca por rol y texto (`getByRole`, `getByLabelText`), como lo haría una persona. Prueba también vacío, error y sin permiso.
