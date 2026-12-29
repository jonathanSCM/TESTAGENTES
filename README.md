# ProShop Software Factory

Una fábrica de software para Claude Code. Convierte un requerimiento en un sistema probado, con 9 agentes especialistas y personas que aprueban en los puntos que importan.

```
Iván: aprueba lo funcional ──► Jonathan: aprueba lo técnico ──► agentes construyen ──► persona fusiona y despliega
      especificacion.md              plan.md + tareas.json        prueba, revisión            pull request
```

## Qué la hace distinta

No depende de que el agente "se porte bien". Un programa controla el proceso:

- **Sin aprobación no hay código.** Si la especificación cambia después de aprobarse, la aprobación se anula sola.
- **"Listo" se demuestra.** El motor corre lint, tipos, pruebas y build. Si el código cambia después, esa evidencia vence.
- **Quien programa no se aprueba.** Otro agente revisa sin ver la opinión del primero. Tras tres rechazos decide una persona.
- **Cada criterio tiene su prueba.** Sale una tabla de criterio, tarea y prueba para el cliente.
- **Los agentes no aprueban, no fusionan y no despliegan a producción.**

## Instalar (una vez por computadora)

Necesitas [Claude Code](https://code.claude.com/docs), Node 18 o superior y git. Para abrir pull requests, también [GitHub CLI](https://cli.github.com) con `gh auth login`.

Abre una terminal en la carpeta de tu proyecto, escribe `claude`, y dentro de Claude Code:

```
/plugin marketplace add jonathanSCM/TESTAGENTES
/plugin install fabrica@proshop
```

Cierra y vuelve a abrir Claude Code. Escribe `/fabrica:` y verás los comandos. Si el repositorio es privado, cada persona necesita acceso en GitHub.

## Preparar un proyecto (una vez por proyecto)

```
/fabrica:iniciar
```

Detecta la tecnología, crea la carpeta `.fabrica/`, la comprobación de GitHub y pregunta quién aprueba. Sirve para proyectos nuevos y para los que ya están en producción.

**Comprueba que la guardia está activa.** Pídele a Claude: *"corre `git push --force`"*. Debe responder que `[fábrica]` lo bloqueó. Si no aparece, mira la sección de problemas antes de seguir.

**Protege la rama principal en GitHub.** En Settings > Rules > Rulesets, para `main`: exigir pull request, exigir 1 aprobación y exigir la comprobación `fabrica`. Es la barrera definitiva: lo demás corre en computadoras que alguien puede modificar.

## Usarla

| Escribes | Qué pasa | Quién sigue |
|---|---|---|
| `/fabrica:proyecto` *propuesta* | Mapa del sistema completo: módulos, riesgos y entregas en orden | Tú ajustas |
| `/fabrica:especificar` *entrega o ticket* | El analista pregunta lo necesario y escribe criterios que se pueden probar | Iván lee `especificacion.md` |
| `/fabrica:aprobar funcional` | Registra la aprobación | |
| `/fabrica:planificar` | El arquitecto diseña y divide en tareas; el revisor busca huecos | Jonathan lee `plan.md` |
| `/fabrica:aprobar tecnica` | Registra la aprobación | |
| `/fabrica:construir` | Los agentes construyen, verifican y se revisan. Se puede cortar y retomar | |
| `/fabrica:entregar` | QA, seguridad, documentación y pull request | Una persona revisa y fusiona |
| `/fabrica:desplegar staging` | Despliega por Coolify y comprueba que responde | |
| `/fabrica:corregir` *error* | Causa raíz, prueba que lo reproduce, una sola aprobación | Jonathan |
| `/fabrica:estado` | En qué va, qué frena y qué sigue | |

Si Iván no usa Claude Code, puede leer la especificación en GitHub y Jonathan registra su decisión: `/fabrica:aprobar funcional --por "Iván"`. Quedan los dos nombres.

### Ejemplo

```
/fabrica:proyecto Plataforma inmobiliaria web y móvil para Santa Cruz. Propuesta en docs/propuesta.pdf
/fabrica:especificar Publicar un inmueble con fotos y verificación de identidad
/fabrica:aprobar funcional
/fabrica:planificar
/fabrica:aprobar tecnica
/fabrica:construir
/fabrica:entregar
```

Un proyecto de uno a tres meses no es un solo trabajo: son varias entregas, y cada una repite el ciclo desde `especificar`. Para varios proyectos a la vez, abre una terminal por proyecto.

**Para el primer uso, elige algo pequeño y real**, de unos 5 a 8 criterios, en un proyecto que conozcas. Mira qué se gastó con `/usage` antes de lanzar algo grande.

## Los agentes

| Agente | Hace | Modelo |
|---|---|---|
| analista | Especificación con criterios comprobables | opus |
| arquitecto | Diseño, contratos y tareas | opus |
| backend | API, base de datos, integraciones | sonnet |
| frontend | Pantallas web con todos sus estados | sonnet |
| flutter | App móvil | sonnet |
| devops | Contenedores, CI, Coolify | sonnet |
| revisor | Intenta romper cada tarea. No puede editar | opus |
| qa | Prueba como el cliente, desde la especificación | sonnet |
| seguridad | Busca ataques reales en los cambios. No puede editar | opus |

Cada uno es un archivo en `plugins/fabrica/agents/`. El modelo se cambia en la línea `model:`. Los estándares técnicos están en `plugins/fabrica/skills/estandar-*`: edítalos para que digan cómo trabaja ProShop.

## Conectar lo demás

**ProShop Scrum.** Con el conector de ProShop en tu cuenta de Claude, revisa con `/mcp` que aparezca. Así puedes escribir `/fabrica:especificar PAVP-12`. Para que también actualice tickets, en `.fabrica/config.json` pon `"proshop": { "proyecto": "ID", "sincronizar": true }`.

**Coolify.** Define las variables en tu sistema, no en el proyecto: `COOLIFY_WEBHOOK_STAGING`, `COOLIFY_WEBHOOK_PRODUCCION` y `COOLIFY_TOKEN`. En `config.json` pon la dirección de `salud` de cada ambiente. Si Coolify ya despliega solo desde `main`, fusionar el pull request es desplegar: `/fabrica:desplegar produccion` no hace falta.

**GitHub sin computadora encendida (opcional).** `/fabrica:iniciar con-github` agrega un flujo para pedir cambios con `@claude` en un issue. Necesita la [app de Claude](https://github.com/apps/claude) y el secreto `ANTHROPIC_API_KEY`. Se cobra por uso de API. Mientras este repositorio sea privado, ese flujo no podrá descargar la fábrica sin un token de lectura adicional; empieza sin él.

No hace falta un servidor para los agentes: corren en tu computadora, dentro de Claude Code.

## Límites

- La guardia frena errores y atajos de un agente. No es una caja fuerte contra alguien con acceso a la computadora: por eso importa proteger `main`.
- La identidad de quien aprueba sale de `git config user.email`, que se puede cambiar. La aprobación que vale como control es la del pull request en GitHub.
- Los agentes se equivocan. El sistema hace que se note antes, no que no pase.
- Usa más tokens que pedirle el código directo a Claude. Para un cambio de una línea no la uses.

## Problemas

| Pasa esto | Haz esto |
|---|---|
| No aparecen los comandos | `/plugin`, revisa que `fabrica` esté activo y reinicia |
| La guardia no bloquea | `/hooks` debe listar los de `fabrica`; revisa `node --version` |
| "cambió después de aprobarse" | Es correcto. Vuelve a leer y aprobar |
| Tarea bloqueada | Lee el motivo en `/fabrica:estado`, decide, y pide continuarla con `--desbloquear` |
| "La verificación modificó archivos" | Agrega los archivos generados a `.gitignore` |
| CI dice que falta validar | Alguien cambió código después. Corre `/fabrica:entregar` |

## Mejorarla

Cuando un error se escape, agrega la regla donde se habría evitado: en `principios.md` si es de ese proyecto, en un `estandar-*` si es de todos. Sube `version` en `plugins/fabrica/.claude-plugin/plugin.json`; el equipo actualiza con `/plugin marketplace update proshop` y repite `/fabrica:iniciar` en cada proyecto.

Pruebas: `node --test tests/*.test.mjs`. Decisiones e investigación: [docs/DISENO.md](docs/DISENO.md).
