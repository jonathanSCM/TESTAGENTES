# Por qué está hecha así

Investigación de diciembre de 2026.

## Qué se revisó y qué se tomó

| Fuente | Qué se tomó | Qué se cambió |
|---|---|---|
| [Superpowers](https://github.com/obra/superpowers) | Prueba primero, un agente nuevo por tarea, revisión tras cada una | Allí son instrucciones; aquí un programa comprueba el resultado |
| [GitHub Spec Kit](https://github.com/github/spec-kit) | Principios del proyecto y fases con puertas | La aprobación queda ligada al contenido exacto |
| [OpenSpec](https://github.com/Fission-AI/OpenSpec) | Una carpeta por cambio y una descripción viva del sistema | Se agrega trazabilidad hasta la prueba |
| BMAD | Roles de analista, arquitecto y QA | Menos documentos y menos agentes |
| [Diseño de arneses, Anthropic](https://www.anthropic.com/engineering/harness-design-long-running-apps) | Separar a quien construye de quien evalúa, y probar como usuario | |
| Colecciones de más de 100 agentes | Nada directo | Más agentes no es mejor: cada uno sobra o se contradice |

## Lo que dicen los datos

- En [una comparación con el mismo encargo](https://codemyspec.com/blog/best-spec-driven-development-tools), cuatro herramientas resolvieron entre 7 y 11 de 26 etapas partiendo de un resumen, y las 26 al recibir una especificación ejecutable. Quien hizo la prueba vende una herramienta propia. De ahí sale el peso puesto en criterios comprobables y en textos exactos.
- [Otra revisión](https://wider-group.com/blog/which-claude-code-framework) no encontró pruebas independientes de que estos marcos superen a Claude Code solo, y vio que pocos estándares enfocados ayudan más que paquetes grandes. Por eso cada agente carga dos o tres y no todos.

**Esta fábrica tampoco tiene una comparación medida.** Para saber si les sirve: 10 tareas reales, la mitad con la fábrica y la mitad sin ella, y comparar defectos encontrados después, horas de revisión y costo.

## Decisiones

1. **Motor sin dependencias en Node.** Corre igual en Windows, Mac, Linux y GitHub Actions. Se copia al proyecto para que CI use las mismas reglas.
2. **Aprobaciones con huella.** Se guarda un hash de lo aprobado. Cambiar un criterio, una tarea o un comando de verificación obliga a aprobar de nuevo.
3. **Una tarea por área a la vez.** Backend, web y móvil avanzan en paralelo sin pisarse, sin fusionar copias de trabajo.
4. **Opus para pensar y revisar, Sonnet para construir.** El plan detallado permite usar el modelo más barato en la parte de más volumen.
5. **Guardia con hooks y CI.** Lo que se puede comprobar con código no se deja a una instrucción.

## Qué está probado

- Motor y guardia: 82 pruebas en Windows y Linux, con intentos de aprobar, falsear estado, subir a `main`, leer `.env` y saltar pruebas.
- Instalación desde GitHub y carga en Claude Code 2.1.358 con un modelo simulado: comandos, `/fabrica:aprobar`, lanzamiento de agentes, modelo y estándares de cada uno.

## Qué falta probar

- Una corrida completa con modelos reales.
- La guardia dentro de una sesión normal de Claude Code (el README trae la comprobación).
- La comprobación de GitHub Actions en un proyecto, Coolify real, `@claude` y la sincronización con ProShop.
