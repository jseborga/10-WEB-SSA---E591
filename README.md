# SSA Ingenieria | Next.js + Easypanel

Sitio web corporativo con:
- Next.js en modo `standalone`
- Prisma + SQLite
- Panel admin protegido por password
- Chat configurable con IA o WebSocket
- Soporte multiidioma

## Deploy recomendado

La forma correcta de desplegar este proyecto es:
- fuente `Git`
- build `Dockerfile`
- volumen persistente para `/app/data`

No hace falta instalar dependencias manualmente en el servidor.
El `Dockerfile` ya hace esto durante el build:
- instala `bun`
- instala dependencias principales
- instala dependencias del `chat-service`
- genera cliente Prisma
- compila Next.js

## Easypanel

En Easypanel crea un servicio `App` desde tu repositorio Git y usa:
- `Build Type`: `Dockerfile`
- `Dockerfile Path`: `Dockerfile`
- `Port`: `3000`

Agrega un volumen:
- `Mount Path`: `/app/data`

Variables obligatorias:

```env
DATABASE_URL=file:/app/data/custom.db
NODE_ENV=production
ADMIN_PASSWORD=TU_PASSWORD_ADMIN
ADMIN_SESSION_SECRET=TU_SECRETO_LARGO
```

Variables opcionales para chat IA:

```env
OPENAI_API_KEY=
ANTHROPIC_API_KEY=
GEMINI_API_KEY=
OPENAI_COMPAT_API_KEY=
OPENAI_COMPAT_BASE_URL=
NEXT_PUBLIC_CHAT_SOCKET_URL=
NEXT_PUBLIC_CHAT_SOCKET_PATH=
```

Notas:
- si activas IA desde el panel admin, configura proveedor, modelo y clave
- si no activas IA, el widget puede usar WebSocket si defines `NEXT_PUBLIC_CHAT_SOCKET_URL`
- si no defines socket y tampoco IA, el chat no tendrá backend conversacional real

## Primer arranque

Al iniciar el contenedor:
- se ejecuta `prisma db push`
- se crea o actualiza la base SQLite en `/app/data/custom.db`
- se levanta Next.js
- la imagen incluye Python + OpenCV para el procesador de fotos del bot
- se intenta levantar el mini servicio de chat en segundo plano

## Bot de Telegram en grupo (subir, mejorar y aprobar fotos)

El equipo envía fotos de obra a un grupo de Telegram. El bot las mejora
automáticamente (endereza, ajusta luz y contraste, recorta para la web; sin IA
generativa, ver `tools/image-pipeline/README.md`) y responde con una tarjeta
"antes | después" y botones:

- **✅ Publicar** / **❌ Descartar**: solo los aprobadores.
- **🎨 Corregir color**, **↩️ Sin corrección**, **✨ Mejorar**: cambian la versión.
- **📍 Elegir / Cambiar destino**: portada, proyecto nuevo o un proyecto existente.
- **⭐ Usar como principal** / **🖼️ Usar en galería**: dentro de un proyecto.

El texto de la foto define el destino:

| Texto | Destino |
|---|---|
| `#portada` | Imagen de portada (hero) |
| `Nombre del proyecto` | Galería de ese proyecto (`#principal` para la imagen principal) |
| `#nuevo Título` (+ líneas de descripción) | Proyecto nuevo, creado como **borrador** |
| (vacío) | Se elige con los botones |

En un álbum basta con escribir el texto en la primera foto. Las decisiones
también se pueden tomar en el panel (pestaña Solicitudes): la tarjeta del grupo
se actualiza sola.

### Configuración

1. En @BotFather: `/setprivacy` → **Disable** para tu bot, o hazlo
   **administrador** del grupo. Si no, el bot no ve las fotos. Si sigue sin
   verlas, quítalo del grupo y vuelve a añadirlo.
2. Añade el bot al grupo y escribe `/id`: responde el **Chat ID** del grupo y tu **User ID**.
3. Panel admin → Telegram:
   - activa el bot, pega el token y el webhook `https://TU_DOMINIO/api/telegram/webhook` con un secreto;
   - **Chat IDs autorizados**: el ID del grupo (empieza por `-100`). Si también usas
     el bot por chat privado, añade tu User ID: la lista se aplica a todos los chats;
   - **Aprobadores del grupo**: User IDs que pueden Publicar o Descartar.
     Si lo dejas vacío, cualquier usuario autorizado puede publicar;
   - pulsa **Sincronizar webhook**. Es obligatorio tras esta actualización,
     porque los botones necesitan que Telegram envíe `callback_query`.
4. Consejo al equipo: enviar las fotos como **Archivo** (no como Foto) para que
   Telegram no las comprima. Los bots solo pueden descargar archivos de hasta 20 MB.

### Pruebas sin un bot real

`tools/telegram-sim/` contiene un Telegram simulado y una prueba de punta a
punta contra la app en marcha (ver su README).

## Desarrollo local

```bash
bun install
bun run db:generate
bun run db:push
bun run dev
```

## Build local

```bash
bun run build
bun run lint
```

## Seguridad

- el panel admin ya no es publico sin password
- las rutas de escritura y lectura sensible requieren sesion admin
- define siempre `ADMIN_PASSWORD` y `ADMIN_SESSION_SECRET` en produccion
