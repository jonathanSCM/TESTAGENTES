# Estilos y librerías

Es un vocabulario, no un menú: primero la dirección (`diseno.md`), después el nombre que le queda. Toma **un** rasgo de cada estilo, no el disfraz completo. Las letras están en Google Fonts y en Fontsource, libres para uso comercial.

| Estilo | Cómo se reconoce | Letra posible | Le va a | Cuidado |
|---|---|---|---|---|
| Suizo | cuadrícula estricta, mucho blanco, un color | Schibsted Grotesk, Instrument Sans | consultoría, arquitectura, software | sin una imagen fuerte queda vacío |
| Editorial | columnas desiguales, líneas finas, foto con pie | Newsreader, Literata con Public Sans | hoteles, vinos, cultura, marcas con historia | no caer en crema, serifa y terracota |
| Industrial | compacto, números grandes, color de seguridad | Archivo, Barlow Condensed | talleres, minería, logística | no disfrazarlo de panel de máquina |
| Mercado popular | colores plenos, precios enormes, letrero | Bowlby One, Rubik | comida, ferias, tiendas de barrio | un solo elemento grita, el resto ordena |
| Brutal | bordes negros, sombra dura, bloques planos | Bricolage Grotesque, Familjen Grotesk | marcas jóvenes, eventos, educación | cansa en pantallas de uso diario |
| Cálido y redondo | esquinas grandes, colores suaves, ilustración | Nunito, Figtree | salud, niños, mascotas, bienestar | infantil si el cliente no lo es |
| Nocturno | fondo oscuro, foto con luz propia | Sora, Unbounded | música, bares, deportes, juegos | contraste; nada de neón por defecto |
| Lujo callado | pocos elementos, fotos grandes, letra fina | Cormorant, Jost | joyas, inmobiliaria alta, moda | letra fina no se lee en chico |
| Documento | parece un papel del rubro: boleta, ficha, plano | Courier Prime, IBM Plex | trámites, imprenta, servicios técnicos | es una referencia, no una imitación |
| Póster | letra gigante, dos tintas, recorte | Anton, Big Shoulders | festivales, campañas, lanzamientos | solo la portada; adentro, legible |
| Naturaleza | verdes y tierras de fotos reales, textura leve | Fraunces, Work Sans | agro, turismo, alimentos | no hojas de adorno |
| Datos precisos | denso, líneas finas, cifras alineadas | Geist, JetBrains Mono para números | finanzas, monitoreo, análisis | ordenar por urgencia, no por gráfico |
| Artesanal | trazos y formas imperfectas, papel | Gloock, Caveat en detalles | cerámica, café, talleres | un solo gesto a mano |

Para combinar letras: una con carácter en títulos y una tranquila en texto. Si las dos llaman la atención, sobra una. Incrusta los archivos: así funcionan sin internet y no dependen de otro servidor.

**Ver referencias:** si la persona da una web que le gusta, saca de ella una relación (proporción, ritmo, densidad, cómo entra la foto), nunca logo, textos, fotos ni la página entera.

## Librerías
Antes de agregar una, mira si ya hay algo en el proyecto y si no bastan CSS o el navegador. Una de componentes y una de movimiento, no más. Lee la licencia vigente al instalar.

| Para | Librería | Licencia |
|---|---|---|
| Controles accesibles | Radix, Base UI, React Aria | libre |
| Componentes para copiar | shadcn/ui | MIT |
| Efectos de landing (React) | Magic UI, Motion Primitives | MIT |
| Efectos llamativos (React) | React Bits | MIT con límite: se usa en páginas propias o de clientes, no se revende como componentes |
| Animación en React | Motion | MIT |
| Animación al desplazarse, sin React | CSS `animation-timeline`; GSAP si no alcanza | GSAP: gratis también para clientes, no para hacer un editor de animaciones |
| Desplazamiento suave | casi nunca. Lenis si lo piden | MIT |
| Gráficos | Recharts en React, Chart.js en HTML | MIT |
| Mapas | Leaflet o MapLibre | libre |
| Iconos | Lucide, Phosphor, Tabler | libre |
| Avisos, cajones, buscador | Sonner, Vaul, cmdk | MIT |

De Magic UI, React Bits y parecidas usa **un** efecto por página, y que explique algo. Las luces, brillos, meteoros y textos con destello son justo lo que hace que una web parezca generada.
En un solo archivo HTML: CSS y JavaScript propios. Si una librería es imprescindible, va incrustada.
