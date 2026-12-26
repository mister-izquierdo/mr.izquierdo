# Servidor de reseñas

Guarda las reseñas de mrizquierdo.com en Cloudflare (Worker + base de datos D1). La web (GitHub Pages) solo conoce su dirección.

**Aquí no va ninguna clave.** Las secretas se guardan cifradas en Cloudflare, desde esta carpeta:

    npx wrangler login
    npx wrangler secret put TURNSTILE_SECRET   # clave secreta del antispam
    npx wrangler secret put SAL                # texto largo al azar
    npx wrangler secret put ADMIN_KEY          # tu clave del panel (12 caracteres o más)
    npx wrangler secret put GOOGLE_KEY         # opcional: reseñas de Google Maps

Publicar cambios: `npx wrangler deploy`. Crear las tablas: `npx wrangler d1 execute mrizquierdo-resenas --remote --file esquema.sql`

- Panel para publicar, ocultar o borrar: `/panel` en la dirección del servidor.
- `MODERAR = "1"` en wrangler.toml: ninguna reseña sale sin tu visto bueno. Con `"0"` solo esperan las sospechosas.
- `PLACE_ID` en wrangler.toml: ficha de Google Maps. Activa las reseñas de Google y el botón para escribir allí.
- En `herramientas/data.py` van los tres valores públicos: `RESENAS_API`, `TURNSTILE_KEY` y `ANALITICA`.

Antispam: Turnstile, casilla trampa, 3 reseñas por persona y día, filtro de enlaces, teléfonos y palabras, y freno de avalanchas.
La IP no se guarda, solo una huella que cambia cada día y se borra a las 24 h.
