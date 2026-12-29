---
name: estandar-entrega
description: Estándar de contenedores, CI y despliegue en Coolify de ProShop.
user-invocable: false
---
# Estándar de entrega

## Imagen
- Dockerfile por etapas, versión fija de la imagen base, usuario sin privilegios y `.dockerignore` que excluya `.env`, `.git` y `node_modules`.
- Copia primero los archivos de dependencias para usar la caché. Next.js con `output: "standalone"`.
- `HEALTHCHECK` a `/health`. La aplicación atiende `SIGTERM`.

## Coolify
- Dos recursos separados: staging y producción, cada uno con su base y sus variables. Nunca comparten base.
- Activa la comprobación de salud para que un despliegue malo no reemplace al bueno.
- Las variables de build y de ejecución son distintas: un secreto no va como argumento de build.
- Migraciones con `prisma migrate deploy` antes de arrancar la versión nueva. Deben funcionar con la versión anterior todavía viva.
- `/health` conviene que devuelva el commit. Así `despliegue.<destino>.comprobar_commit: true` confirma que ya corre la versión nueva.

## Datos
- Copia de seguridad automática fuera del servidor y restauración probada. Una copia que nunca se restauró no cuenta.
- Antes de una migración con riesgo, copia manual.

## CI
- `.github/workflows/fabrica.yml` es la puerta. No la debilites. Las acciones de terceros van con versión fija y permisos mínimos.

## Volver atrás
Todo plan de despliegue dice cómo: qué versión reponer, si la migración lo permite y quién decide.

## Observar
Registros estructurados, aviso cuando el sitio no responde y seguimiento de errores. Tras desplegar, mira los registros y el recorrido principal antes de darlo por bueno.
