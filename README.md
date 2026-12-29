# Fábrica de software

Agentes para Claude Code que construyen un sistema completo, entrega por entrega. Las personas aprueban, prueban y despliegan. Todo corre en tu computadora y está pensada para gastar pocos tokens.

```
pedido ─► especificación ─► [persona aprueba] ─► plan ─► [persona aprueba] ─► agentes construyen ─► [persona prueba y fusiona]
```

- **Sin aprobación no hay código.** Si lo aprobado cambia, la aprobación se anula sola.
- **"Listo" se demuestra.** Un programa corre las pruebas de verdad, y eso no gasta tokens.
- **Empieza barato.** Las tareas simples las hace el modelo económico, y solo sube a uno más caro si falla.
- **Hay un límite de gasto** por trabajo, y se detiene al llegar.

## Instalar

Necesitas [Claude Code](https://code.claude.com/docs), Node 18 o superior y git. Dentro de Claude Code:

```
/plugin marketplace add jonathanSCM/TESTAGENTES
/plugin install fabrica@agentes
```

Cierra y vuelve a abrir. En la carpeta de tu proyecto, aunque esté vacía:

```
/fabrica:iniciar
```

**Comprueba la guardia:** pide *"corre `git push --force`"*. Debe responder que `[fábrica]` lo bloqueó. Si no, mira `/hooks` y `node --version` antes de seguir.

## Un sistema completo, paso a paso

| Escribes | Qué pasa |
|---|---|
| `/fabrica:proyecto` *idea o propuesta* | Divide el sistema en entregas, en orden. Una sola vez |
| `/fabrica:especificar` *entrega* | El analista pregunta y escribe criterios que se pueden probar |
| `/fabrica:aprobar funcional` | Una persona leyó `especificacion.md` y está de acuerdo |
| `/fabrica:planificar` | El arquitecto diseña y reparte tareas |
| `/fabrica:aprobar tecnica` | Una persona leyó `plan.md` y está de acuerdo |
| `/fabrica:construir` | Los agentes programan y verifican. Se puede cortar y retomar |
| `/fabrica:entregar` | Pruebas como usuario, revisión final y cómo abrirlo en tu computadora |
| `/fabrica:fusionar` | Una persona lo probó y lo une al proyecto. Sigue la próxima entrega |

Repites desde `especificar` hasta terminar el sistema. Además: `/fabrica:corregir` *error*, `/fabrica:estado` y `/fabrica:gasto`.

## Gastar poco

Ya viene en **modo económico**. Hace esto solo:

| Qué | Cómo ahorra |
|---|---|
| Modelo según el riesgo | Riesgo bajo: Haiku. Dinero, permisos, datos: Sonnet. Opus: solo el plan |
| Sube solo si falla | A los 4 fallos cambia de modelo, en vez de insistir |
| Ficha por tarea | Cada agente recibe su parte, no los documentos enteros |
| Menos agentes | 3 a 6 tareas por entrega, y las simples se revisan juntas al final |
| Verificación sin IA | Pruebas, trazabilidad y búsqueda de secretos las hace un programa |
| Topes | Turnos máximos por agente, salidas recortadas y límite por trabajo |

Lo que depende de ti:

1. **Escribe `/clear` entre un paso y otro.** Es lo que más ahorra: una conversación larga se vuelve a pagar en cada mensaje. No pierdes nada, todo está en archivos.
2. **Entregas pequeñas**, de 5 a 15 criterios.
3. **Lee bien antes de aprobar.** Un malentendido corregido en el documento cuesta centavos; corregido en el código, la entrega otra vez.
4. **Cambios de una línea, sin la fábrica.** Pídelos directo a Claude.
5. **Desconecta lo que no uses** con `/mcp`, y mira `/usage`.

`/fabrica:gasto` muestra cuánto usó cada agente. `/fabrica:gasto 20` cambia el límite, que empieza en 10 dólares por trabajo. Es el valor a precio de API: con una suscripción no se cobra aparte, sirve para comparar. El límite se revisa antes de empezar cada tarea, así que puede pasarse un poco.

Para algo delicado (pagos, datos personales), en `.fabrica/config.json` pon `"modo": "completo"`: revisa cada tarea y agrega el agente de seguridad. Gasta bastante más.

## Los agentes

| Agente | Hace | Modelo en modo económico |
|---|---|---|
| analista | Especificación | Sonnet |
| arquitecto | Diseño y tareas | Opus |
| backend, frontend, flutter, devops | Construyen | Haiku o Sonnet, según el riesgo |
| revisor | Tareas de riesgo alto y revisión final | Sonnet |
| qa | Prueba como un usuario | Sonnet |
| seguridad | Busca ataques. Solo en modo completo | Sonnet |

Están en `plugins/fabrica/agents/`. Los estándares técnicos, en `plugins/fabrica/skills/estandar-*`: edítalos a tu forma de trabajar.

## Más adelante

- **GitHub:** `/fabrica:iniciar con-github` agrega una comprobación automática para los pull requests. Protege `main` con pull request y aprobación obligatorios: es la barrera más fuerte.
- **Despliegue:** `/fabrica:desplegar staging` llama al webhook de tu servidor. Define `DESPLIEGUE_STAGING`, `DESPLIEGUE_PRODUCCION` y `DESPLIEGUE_TOKEN` como variables de tu sistema.

## Límites

- La guardia frena errores y atajos de los agentes. No es una caja fuerte contra alguien con acceso a la computadora.
- Los agentes se equivocan. Esto ayuda a que se note antes. Prueba siempre antes de fusionar.
- El modelo económico puede necesitar más intentos. Si `/fabrica:gasto` muestra muchas repeticiones, las tareas están poco claras o su riesgo está mal puesto.

| Pasa esto | Haz esto |
|---|---|
| "cambió después de aprobarse" | Es correcto: vuelve a leer y aprobar |
| Tarea bloqueada | Mira el motivo en `/fabrica:estado`, decide, y pide continuarla con `--desbloquear` |
| "La verificación modificó archivos" | Agrega los archivos generados a `.gitignore` |
| Se alcanzó el límite de gasto | Mira `/fabrica:gasto` y decide si lo subes |

Pruebas: `node --test tests/*.test.mjs`. Decisiones e investigación: [docs/DISENO.md](docs/DISENO.md).
