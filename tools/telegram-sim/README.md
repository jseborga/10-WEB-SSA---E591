# Telegram simulado + prueba de punta a punta del bot de grupo

Prueba el flujo completo (webhook → descarga → procesado de imagen → tarjeta con
botones → aprobación → publicación) sin un bot real.

```bash
# 1. Telegram simulado (entrega la imagen indicada en cada getFile)
node tools/telegram-sim/fake-telegram.mjs 8081 ruta/a/una-foto.jpg

# 2. La app apuntando al simulador (por ejemplo, la imagen Docker)
docker run --rm --network host -e PORT=3100 \
  -e ADMIN_PASSWORD=clave-prueba -e ADMIN_SESSION_SECRET=secreto-largo \
  -e TELEGRAM_API_BASE=http://127.0.0.1:8081 ssa-web

# 3. La prueba
node tools/telegram-sim/e2e.mjs http://127.0.0.1:3100 http://127.0.0.1:8081 clave-prueba
```

Usa una base de datos **vacía**: la prueba configura el bot y crea un proyecto
«Edificio Prueba». `TELEGRAM_API_BASE` solo debe usarse en pruebas.
