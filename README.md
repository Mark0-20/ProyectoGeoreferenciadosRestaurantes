# Dónde comer en León — Rating de restaurantes con mapa

Aplicación web para registrar restaurantes sobre un mapa, calificarlos, ver sus platillos y marcar zonas de la ciudad.
Proyecto final de **Aplicación de Sistemas Geo-Referenciados** (Universidad La Salle Bajío).

- **Frontend:** Vue 3 + Vite, Vue Router, Leaflet
- **Backend:** Node.js + Express (capas: `config`, `models`, `routes`, `services`, `middlewares`, `utils`)
- **Base de datos:** MongoDB Atlas con Mongoose (GeoJSON `Point` y `Polygon`, índice `2dsphere`)

## Usuario de prueba

| Correo | Contraseña |
|---|---|
| `demo@restaurantes.com` | `Demo1234` |

Se crea con `npm run seed` junto con restaurantes, categorías, reseñas, platillos y zonas de ejemplo (los restaurantes del seed son ficticios).

## Ejecutarlo localmente

Necesitas Node.js 20 o superior y una base de datos en MongoDB Atlas.

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env     # en Windows: copy .env.example .env
```

Edita `.env` con tu cadena de conexión de Atlas y un `JWT_SECRET` largo y aleatorio. Después:

```bash
npm run seed    # carga los datos de ejemplo (BORRA las colecciones de la base indicada)
npm run dev     # API en http://localhost:3000
```

### 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env     # VITE_API_URL=http://localhost:3000/api
npm run dev              # http://localhost:5173
```

## Variables de entorno

| Archivo | Variable | Para qué sirve |
|---|---|---|
| `backend/.env` | `PORT` | Puerto de la API |
| | `MONGODB_URI` | Cadena de conexión de Atlas |
| | `JWT_SECRET` | Secreto con el que se firman las sesiones |
| | `TOKEN_EXPIRES_HOURS` | Duración de la sesión (por defecto 24) |
| | `FRONTEND_ORIGINS` | Orígenes permitidos por CORS, separados por coma |
| `frontend/.env` | `VITE_API_URL` | URL de la API (termina en `/api`) |

> **Nunca subas los archivos `.env`.** Ya están en `.gitignore`; solo se sube `.env.example`.

## Despliegue

1. **Atlas:** en *Network Access* permite la IP del backend (para pruebas, `0.0.0.0/0`).
2. **Backend en Render o Railway:** carpeta raíz `backend`, build `npm install`, start `npm start`. Agrega las variables de `backend/.env`. En `FRONTEND_ORIGINS` pon la URL del frontend sin `/` al final.
3. **Frontend en Vercel o Netlify:** carpeta raíz `frontend`, build `npm run build`, salida `dist`. Agrega `VITE_API_URL` con la URL del backend más `/api`. El router usa `#` en las rutas, así que no hace falta configurar redirecciones.
4. Corre `npm run seed` una vez contra la base de producción para tener el usuario de prueba.

## Cómo se cubre la rúbrica

| Requerimiento | Dónde está |
|---|---|
| Inicio de sesión | `LoginView.vue`, `POST /api/auth/login`; contraseña comparada contra su hash (`scrypt`); guard del router y `requireAuth` en la API |
| Registro | `POST /api/auth/register`; validación de campos y correo duplicado (400) |
| 3 CRUD con relaciones | **Categorías**, **Platillos** y **Reseñas** (vista *Catálogo y reseñas*). Referencias con ObjectId + `populate`: restaurante → categoría y usuario, platillo → restaurante, reseña → restaurante y usuario |
| Registro de ubicaciones | Clic en el mapa + formulario; se guarda como GeoJSON `Point` `[lng, lat]` |
| Edición y eliminación | Dentro del popup del marcador |
| Tabla en tiempo real | `PlacesTable.vue`; se actualiza sin recargar tras crear, editar o eliminar |
| Búsqueda y filtros | `GET /api/places?search=&category=&price=` (nombre, tipo de comida y precio), resuelto en MongoDB |
| Zonas | Se dibujan con clics sobre el mapa; se guardan como GeoJSON `Polygon`, se recargan al abrir y se pueden eliminar. Botón *Restaurantes* usa `$geoWithin` |
| 3 vistas | Login/registro, Mapa y tabla, Catálogo y reseñas |
| Estructura del backend | `routes` → `services` → `models`, `middlewares` (validadores, auth, 404, `errorHandler` con `AppError`), códigos 200, 201, 400, 401, 404 y 500 |

## Estructura

```
backend/src
  config/       conexión a MongoDB
  models/       user, category, place, review, dish, zone
  routes/       un router por entidad (+ crud.router.js que arma las 5 rutas)
  services/     un servicio por entidad (+ base.service.js)
  middlewares/  validadores, auth, errorHandler, 404
  utils/        AppError, password (scrypt), token (HMAC)
  data/         seed y datos de ejemplo
frontend/src
  views/        LoginView, MapView, ManageView
  components/   MapPanel, PlaceForm, PlacesTable, ZonePanel, CrudPanel, NavBar, ToastHost
  stores/       auth, places, catalog, toast
  services/     api.js (cliente HTTP)
```

## API (resumen)

Todas las rutas, salvo `/api/health` y `/api/auth/*`, requieren `Authorization: Bearer <token>`.

| Recurso | Rutas |
|---|---|
| Auth | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me` |
| Restaurantes | `GET/POST /api/places`, `GET /api/places/geojson`, `GET/PATCH/DELETE /api/places/:id` |
| Categorías, Platillos, Reseñas | `GET/POST /api/{categories,dishes,reviews}`, `GET/PATCH/DELETE /api/.../:id` |
| Zonas | `GET/POST /api/zones`, `GET /api/zones/:id/places`, `GET/PATCH/DELETE /api/zones/:id` |
