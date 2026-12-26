-- Base de datos de las reseñas (Cloudflare D1)
CREATE TABLE IF NOT EXISTS resenas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  creada INTEGER NOT NULL,                 -- segundos desde 1970
  nombre TEXT NOT NULL,
  proyecto TEXT NOT NULL DEFAULT '',
  estrellas INTEGER NOT NULL CHECK (estrellas BETWEEN 1 AND 5),
  texto TEXT NOT NULL,
  idioma TEXT NOT NULL DEFAULT 'es',
  estado TEXT NOT NULL DEFAULT 'revision' CHECK (estado IN ('publicada', 'revision', 'oculta')),
  motivo TEXT NOT NULL DEFAULT ''          -- por qué se quedó en revisión
);
CREATE INDEX IF NOT EXISTS por_estado ON resenas (estado, creada DESC);
-- Límites por visitante. La IP nunca se guarda: solo una huella que cambia cada día, y se borra a las 24 h.
CREATE TABLE IF NOT EXISTS intentos (clave TEXT NOT NULL, momento INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS por_clave ON intentos (clave, momento);
