# Tormenta Celeste — Cloudflare

Este proyecto incluye el HTML del juego adaptado a un servidor de salas WebSocket y un Durable Object por sala.

## Qué hace
- Sirve el juego desde los assets estáticos del Worker.
- `/room/<codigo>` abre una sala WebSocket.
- Cada sala admite hasta 6 conexiones.
- El anfitrión mantiene la simulación del combate y comparte snapshots; los invitados envían sus controles.

## Publicación
Este proyecto está preparado para desplegarse con Wrangler desde un entorno con Node.js:

```bash
npx wrangler login
npx wrangler deploy
```

La configuración `wrangler.toml` crea el binding de Durable Objects y publica `public/index.html`.

## Importante para el Chromebook del colegio
El editor rápido de un Worker (el cuadro donde aparece `Hello World`) no basta para subir un proyecto con varios archivos y Durable Objects. Hace falta un método de despliegue de proyecto que cargue `worker.js`, `wrangler.toml` y la carpeta `public`. Si el centro bloquea terminal/Linux, se puede intentar el flujo de carga desde el panel de Cloudflare si tu cuenta muestra una opción de despliegue de archivos; no pegues solo `worker.js` en el editor rápido.

No sobrescribas el Worker de Super Mario Cards. Este proyecto usa el nombre `tormenta-celeste`.

## Prueba
Tras desplegar, abre la URL del Worker. En dos dispositivos distintos, entra en Modo online, crea una sala y únete con el código. Comprueba primero con dos jugadores.
