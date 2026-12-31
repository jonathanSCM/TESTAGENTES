# Fábrica

Le das un brief y arma el sistema completo: bonito, funcionando y con datos para probarlo. Trabaja sola hasta terminar y aprende de lo que le corriges.

## Instalar (una vez)

Necesitas [Claude Code](https://code.claude.com/docs), Node 20.12 o superior, git y Chrome o Edge. No hace falta instalar PostgreSQL. Dentro de Claude Code:

```
/plugin marketplace add jonathanSCM/TESTAGENTES
/plugin install fabrica@agentes
```

Si ya tenías una versión anterior, en una terminal: `claude plugin marketplace update agentes` y `claude plugin update fabrica@agentes`. Después reinicia Claude Code.

## Usarla

En una carpeta vacía:

```
claude --permission-mode auto
```

Y escribe lo que quieres, con tus palabras o con la ruta del brief:

> Hazme un sistema para una botica: ventas, stock con vencimientos y clientes frecuentes. El brief está en brief.pdf

Como mucho te hace una ronda de preguntas al principio. Después no pide nada más. Al terminar:

```
npm run inicio
```

El modo `auto` es lo que evita que pida permiso a cada rato. Si tu cuenta no lo tiene, usa `claude --permission-mode acceptEdits`: preguntará muy poco.

## Una demo para mostrarle a un cliente

En una carpeta con lo que tengas del cliente (documentos, fotos, o nada):

> /fabrica:demo una veterinaria que pierde citas porque las anota en un cuaderno. Quiero mostrarle la agenda y los recordatorios

Te deja un solo archivo `.html`, sin base de datos ni servidor, para subir a cualquier lugar que admita HTML, y un `guion.md` para presentarla. Ábrela, toca **Demo** y **Presentar con las flechas**: cada flecha hace un paso sola. Si la mandas por enlace, el cliente ve el recorrido por su cuenta. Lo que cambie queda solo en su navegador y se reinicia con un botón.

Si dice que sí: `/fabrica:crear convierte en sistema la demo de esta carpeta`.

## Un agente suelto, en un proyecto que ya tienes

Sirven con cualquier proyecto, aunque no lo haya hecho la fábrica. Abre `claude` en su carpeta y pídelo:

| Agente | Para qué | Ejemplo |
|---|---|---|
| `/fabrica:revisor` | Opinión honesta de todo el sistema y qué hacer primero | `/fabrica:revisor` |
| `/fabrica:qa` | Usarlo como cliente y encontrar fallas | `/fabrica:qa pagos` |
| `/fabrica:seguridad` | Permisos, accesos y datos expuestos | `/fabrica:seguridad` |
| `/fabrica:frontend` | Mejorar el diseño, proponer opciones, hacer pantallas, webs y landings | `/fabrica:frontend el panel se ve feo, dame opciones` |
| `/fabrica:backend` | API, base de datos, integraciones | `/fabrica:backend agrega descuentos por cliente` |
| `/fabrica:flutter` | App móvil para un backend que ya existe | `/fabrica:flutter app de repartidores, el backend está en ../api` |
| `/fabrica:devops` | Docker, despliegue, copias de seguridad | `/fabrica:devops ¿está listo para producción?` |
| `/fabrica:analista` | Qué le falta al negocio, requisitos | `/fabrica:analista compara con contrato.pdf` |
| `/fabrica:arquitecto` | Diseño técnico, lentitud, decisiones | `/fabrica:arquitecto por qué los reportes son lentos` |

- **Dale una tarea o un concepto.** Con una tarea, la hace. Con un concepto ("stock", "permisos"), lo rastrea por todo el sistema. Sin nada, revisa todo desde su especialidad.
- También funciona sin comando: *"haz QA de este proyecto"*.
- `revisor`, `qa` y `seguridad` informan y no corrigen hasta que digas que sí. Dejan el informe en un archivo.
- Prueban en local y con datos de prueba. Ten a mano un usuario de prueba.
- `frontend` retoca o rediseña según lo que pidas. Si pides rediseñar, primero te muestra tres versiones de una pantalla en un solo archivo HTML y espera a que elijas.
- En pedidos grandes, `frontend` puede ofrecerte una skill de otra persona (la que ya tengas o una para instalar). Te dice qué aporta y qué cuidado tiene, y no la usa ni la instala sin tu sí.
- Gasta menos quien recibe un pedido concreto. Usa uno, no todos a la vez.

## Corregirla y que aprenda

Dile lo que no te gusta, sin comandos: *"los botones están muy chicos para el celular"*. Lo arregla en todas las pantallas y, si vale para otros sistemas, lo guarda. El próximo ya sale así.

- Lo aprendido vive en `~/.claude/fabrica/aprendido.md`. Puedes leerlo, editarlo y copiarlo a tus compañeros.
- Los componentes nuevos que sirvan quedan en `~/.claude/fabrica/piezas/`, y cada sistema nuevo nace con ellos.

## Cómo trabaja

1. **Copia una base ya hecha.** Ingreso, usuarios, roles, buscador, celular, modo oscuro, tablas, gráficos, calendario, firma y fotos. No gasta tokens en eso.
2. **Un solo agente construye todo**, módulo por módulo, viendo el conjunto.
3. **Pocas pruebas:** solo reglas de plata, stock, fechas y permisos. Corren en segundos.
4. **Mira lo que hizo.** Un programa recorre las pantallas en escritorio y celular, saca fotos y detecta errores, textos que no entran y páginas rotas.
5. **Un crítico lo usa como cliente**, una sola vez, al final.

Un gancho evita que se detenga con trabajo a medias, y se rinde si deja de avanzar. Otro frena borrados peligrosos y pregunta antes de subir algo a internet.

## Gastar menos

- Elige el modelo con `/model`. Sonnet cuesta la mitad que Opus.
- Un sistema por carpeta y por conversación. Para seguir otro día: `claude --continue`.
- Un brief claro ahorra más que cualquier ajuste. Di quién lo usa, qué hace cada día y qué le duele hoy.
- `/usage` muestra lo gastado.

## Límites

- La base es web, y se instala en el celular desde el navegador cuando está publicada con https. Una app de tienda o que trabaje horas sin internet es otro producto, y lo dirá.
- Pagos en línea, WhatsApp oficial y similares necesitan tus credenciales.
- Antes de usarlo con clientes reales, pruébalo tú, borra las cuentas de ejemplo de `src/marca.ts` y pon `COOKIE_SEGURA=1` en el servidor.

## Cambiar la fábrica

La base está en `plugins/fabrica/base`, y los temas en `base/temas`. Lo que mejores ahí lo heredan todos los sistemas siguientes. Las instrucciones están en `plugins/fabrica/skills`. Sube `version` en `plugin.json` al publicar. Por qué está hecha así: [docs/DISENO.md](docs/DISENO.md). En qué se apoya el agente de frontend: [CREDITOS.md](plugins/fabrica/CREDITOS.md).
