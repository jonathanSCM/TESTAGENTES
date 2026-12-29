<!-- fabrica -->
## Fábrica de software

Este proyecto usa la fábrica de software. El estado real está en `node .fabrica/bin/fabrica.mjs estado`.

- Funcionalidades y correcciones pasan por la fábrica: `/fabrica:especificar`, `/fabrica:planificar`, `/fabrica:construir`, `/fabrica:entregar`, `/fabrica:fusionar`. Para errores, `/fabrica:corregir`.
- Las aprobaciones, las fusiones a la rama principal y el paso a producción son de personas. Si falta una, dilo y detente.
- Las reglas técnicas están en `.fabrica/principios.md`; las áreas y sus comandos, en `.fabrica/config.json`.
- Nada está "listo" sin una verificación en verde. Muestra el resultado, no lo supongas.
