# 🐾 KittyHome

**Un hogar para cada ronroneo.** Proyecto académico de un centro de adopción de gatitos, donde las personas pueden conocerlos, guardar favoritos y explorar el inventario según sus gustos.

## Funcionalidades

- Registro, inicio y cierre de sesión.
- Inventario con búsqueda por nombre y filtros combinables de edad, sexo y raza.
- Perfiles individuales de gatitos.
- Favoritos persistentes y perfil del usuario.
- Preferencias automáticas y recomendaciones mediante **Según mis gustos**.
- Landing pública y diseño responsive.
- Administración de gatitos mediante la API y Postman, exclusiva para ADMIN.

## Tecnologías utilizadas

| Área | Tecnologías |
|---|---|
| Frontend | React, Vite, React Router, JavaScript, CSS y fetch |
| Backend | Node.js, Express, pg con Pool, bcrypt, express-session, dotenv y cors |
| Base de datos | PostgreSQL 17 |
| Desarrollo | Docker Compose, pgAdmin 9.19, npm, nodemon, Oxlint, Git y Postman |

## Estructura del proyecto

```text
KittyHome/
├── backend/
│   └── src/
│       ├── config/
│       ├── controllers/
│       ├── middleware/
│       ├── models/
│       ├── routes/
│       └── services/
├── frontend/
│   └── src/
│       ├── assets/
│       ├── components/
│       ├── context/
│       ├── pages/
│       ├── services/
│       └── utils/
├── database/
├── postman/
├── docker-compose.yml
└── README.md
```

Cada página y componente visual tiene su carpeta con JSX y CSS propios; los estilos globales están en index.css.

## Requisitos previos

- Node.js 22.12 o superior y npm.
- Docker con Docker Compose; en Windows, Docker Desktop en ejecución.
- Git si se descarga mediante clonación.
- Puertos 3000, 5173, 5432 y 8080 disponibles.

No es necesario instalar PostgreSQL en la computadora. Frontend y backend se ejecutan localmente; Docker se utiliza únicamente para PostgreSQL y pgAdmin.

## Instalación y ejecución

Descargá el proyecto o clonalo desde la URL definitiva del repositorio. Abrí una terminal en la carpeta raíz de KittyHome.

Los comandos siguientes utilizan **PowerShell en Windows**. En otros sistemas se puede usar npm en lugar de npm.cmd y copiar los archivos de ejemplo con la herramienta habitual.

### 1. Configurar las variables de entorno

En una copia nueva, ejecutá cada comando **desde la raíz del proyecto** y comprobá su resultado antes de continuar.

Copiá el ejemplo de configuración de Docker:

```powershell
Copy-Item .env.example .env
```

Copiá el ejemplo del backend:

```powershell
Copy-Item backend/.env.example backend/.env
```

Copiá el ejemplo del frontend:

```powershell
Copy-Item frontend/.env.example frontend/.env
```

Guardá los archivos .env como **UTF-8 sin BOM** para que las variables se lean correctamente. El .editorconfig del proyecto establece esa codificación en los editores compatibles, sin cambiar las reglas de formato.

Editá los archivos locales antes de continuar:

#### Archivo .env de la raíz del proyecto

| Variable | Descripción | Ejemplo |
|---|---|---|
| POSTGRES_USER | Usuario de PostgreSQL que crea Docker Compose. | kittyhome_local |
| POSTGRES_PASSWORD | Contraseña de ese usuario de PostgreSQL. | EjemploPostgres123! |
| PGADMIN_DEFAULT_EMAIL | Correo válido para ingresar a pgAdmin; no usar dominios reservados como .local. | pgadmin@example.com |
| PGADMIN_DEFAULT_PASSWORD | Contraseña de acceso a pgAdmin. | EjemploPgAdmin123! |

#### Archivo backend/.env

| Variable | Descripción | Ejemplo |
|---|---|---|
| PORT | Puerto del servidor Express. | 3000 |
| DB_HOST | Dirección de PostgreSQL desde el backend local. | 127.0.0.1 |
| DB_PORT | Puerto de PostgreSQL publicado por Docker. | 5432 |
| DB_NAME | Nombre de la base definida en Docker Compose. | kittyhome_db |
| DB_USER | Mismo usuario que POSTGRES_USER en el archivo raíz. | kittyhome_local |
| DB_PASSWORD | Misma contraseña que POSTGRES_PASSWORD en el archivo raíz. | EjemploPostgres123! |
| FRONTEND_URL | Origen permitido por CORS para el frontend. | http://localhost:5173 |
| ADMIN_NAME | Nombre del administrador inicial de KittyHome. | Administrador de ejemplo |
| ADMIN_EMAIL | Correo del administrador de KittyHome para iniciar sesión. | admin@example.com |
| ADMIN_PASSWORD | Contraseña del administrador inicial de KittyHome. | EjemploKittyHome123! |
| SESSION_SECRET | Valor aleatorio y privado de al menos 32 caracteres para firmar la cookie de sesión. | `<secreto_aleatorio_privado_de_32_o_mas_caracteres>` |
| NODE_ENV | Entorno mostrado en las rutas auxiliares; opcional, usa development si se omite. | development |

#### Archivo frontend/.env

| Variable | Descripción | Ejemplo |
|---|---|---|
| VITE_API_URL | Dirección del backend utilizada por las solicitudes fetch. | http://localhost:3000 |

**Notas de seguridad:**

- Las credenciales mostradas son ficticias: reemplazalas por valores propios. PostgreSQL, pgAdmin y el administrador de KittyHome tienen accesos independientes.
- El ejemplo de SESSION_SECRET es un marcador: generá un secreto propio, no lo copies literalmente. ADMIN_PASSWORD admite un máximo de 72 bytes UTF-8.
- No versiones los archivos .env reales ni incluyas secretos en variables VITE_*, porque son públicas.

### 2. Iniciar PostgreSQL y pgAdmin

Desde la raíz, validá la configuración:

```powershell
docker compose config --quiet
```

En esa misma carpeta, iniciá únicamente PostgreSQL y pgAdmin:

```powershell
docker compose up -d postgres pgadmin
```

Comprobá el estado de ambos servicios:

```powershell
docker compose ps
```

Esperá a que postgres aparezca como **healthy**. Los datos se conservan en volúmenes exclusivos del proyecto.

En la primera inicialización de pgAdmin aparecerá automáticamente **KittyHome PostgreSQL**. pgAdmin puede tardar un poco en cargar durante su primer inicio.

La conexión se define en database/servers.json, sin contraseñas. Su Username predeterminado es kittyhome_local, igual que en .env.example. Si elegís otro POSTGRES_USER en .env, actualizá también Username en ese JSON antes de inicializar pgAdmin; el archivo no sustituye variables de entorno.

El registro automático ocurre solo al crear la configuración de pgAdmin por primera vez. Si ya estaba inicializado, utilizá una importación única con la [herramienta oficial](https://www.pgadmin.org/docs/pgadmin4/9.19/import_export_servers.html), sin reemplazar los servidores existentes.

### 3. Crear las tablas y cargar los doce gatitos

Desde la raíz, copiá el script de creación de tablas al contenedor:

```powershell
docker compose cp database/init.sql postgres:/tmp/kittyhome-init.sql
```

Copiá el script de los doce gatitos:

```powershell
docker compose cp database/seed.sql postgres:/tmp/kittyhome-seed.sql
```

Ejecutá ambos scripts en PostgreSQL y comprobá que el comando termine correctamente:

```powershell
docker compose exec -T postgres sh -c 'psql -U "$POSTGRES_USER" -d kittyhome_db -v ON_ERROR_STOP=1 --single-transaction -f /tmp/kittyhome-init.sql -f /tmp/kittyhome-seed.sql'
```

Los scripts crean users, cats, favorites y user_preferences y cargan los doce gatos ficticios. Se ejecutan juntos en una transacción: un error revierte esa ejecución.

La inicialización es manual tanto en una instalación nueva como con una base existente; no depende de docker-entrypoint-initdb.d ni requiere borrar volúmenes. Repetirla **secuencialmente** no duplica los gatos de ejemplo ni sobrescribe sus datos. init.sql no adapta tablas existentes con otra estructura.

### 4. Instalar el backend y crear el administrador

En la terminal actual, entrá al backend desde la raíz:

```powershell
cd backend
```

Dentro de backend/, instalá las dependencias del archivo de bloqueo:

```powershell
npm.cmd ci
```

Sin cambiar de carpeta, creá el administrador:

```powershell
npm.cmd run seed:admin
```

El comando usa las variables ADMIN_* y guarda la contraseña hasheada. Si el administrador ya existe, conserva sus datos; si el correo pertenece a un USER, informa un error sin cambiar su rol.

### 5. Ejecutar el backend

En esa misma terminal, dentro de backend/, iniciá el servidor:

```powershell
npm.cmd run dev
```

Dejá la terminal abierta. También está disponible npm.cmd start para ejecutarlo sin nodemon.

### 6. Instalar y ejecutar el frontend

**Abrí una terminal nueva** en la raíz del proyecto; dejá el backend ejecutándose en la anterior. Entrá al frontend:

```powershell
cd frontend
```

Dentro de frontend/, instalá sus dependencias:

```powershell
npm.cmd ci
```

En esa misma carpeta y terminal, iniciá Vite:

```powershell
npm.cmd run dev
```

Para verificar el frontend: npm.cmd run lint y npm.cmd run build, dentro de frontend/.

Las sesiones se almacenan en memoria: vencen tras una hora de inactividad y se pierden al reiniciar el backend. La configuración está preparada para desarrollo local mediante HTTP.

## Direcciones locales

| Servicio | Dirección |
|---|---|
| Frontend | http://localhost:5173 |
| Backend | http://localhost:3000 |
| Health check | http://localhost:3000/health |
| pgAdmin | http://localhost:8080 |

Usá **localhost:5173**, no 127.0.0.1:5173, para mantener compatibles las cookies de sesión y CORS con el backend.

En pgAdmin, iniciá sesión con las credenciales PGADMIN_DEFAULT_*. Abrí **Servers → KittyHome PostgreSQL** e ingresá únicamente la contraseña POSTGRES_PASSWORD para conectarte a PostgreSQL; es distinta de la de acceso a pgAdmin. El host postgres, el puerto interno 5432 y la base kittyhome_db ya están configurados. Las tablas aparecen en Databases → kittyhome_db → Schemas → public → Tables.

## API REST

Las rutas privadas requieren la cookie de sesión. USER y ADMIN acceden únicamente a sus propios favoritos y preferencias.

| Método | Ruta | Descripción | Permisos |
|---|---|---|---|
| POST | /api/auth/register | Crear una cuenta USER | Público |
| POST | /api/auth/login | Iniciar sesión | Público |
| POST | /api/auth/logout | Cerrar sesión | Sesión |
| GET | /api/auth/me | Consultar el usuario actual | Sesión |
| GET | /api/cats | Inventario disponible; filtros name, sex, minAge, maxAge y breed | USER / ADMIN |
| GET | /api/cats/:id | Perfil del gatito, incluido si fue adoptado | USER / ADMIN |
| POST | /api/cats | Crear un gatito | ADMIN |
| PUT | /api/cats/:id | Actualizar todos sus campos editables | ADMIN |
| DELETE | /api/cats/:id | Eliminar un gatito | ADMIN |
| GET | /api/favorites | Consultar favoritos propios | USER / ADMIN |
| POST | /api/favorites | Agregar un gatito disponible mediante catId | USER / ADMIN |
| DELETE | /api/favorites/:catId | Quitar un favorito propio | USER / ADMIN |
| GET | /api/preferences | Consultar gustos propios | USER / ADMIN |

Rutas auxiliares públicas: **GET /** confirma que Express funciona; **GET /health** comprueba PostgreSQL y devuelve 200 si está conectado o 503 si no está disponible.

## Postman

Importá [postman/KittyHome.postman_collection.json](postman/KittyHome.postman_collection.json) mediante **Import**. Conserva 17 solicitudes y baseUrl=http://localhost:3000. La cuenta incluida es ficticia: loginEmail/loginPassword coinciden con testEmail/testPassword.

1. **Usuario de prueba:** ejecutá Register → Register - Duplicate email → Login → Get current user. Podés comprobar Login - Invalid credentials; no cierra la sesión existente.
2. **Inventario:** ejecutá List cats → List cats - Filters → Get cat. List cats completa favoriteCatId y profileCatId con un gato disponible; los filtros de ejemplo buscan a Luna.
3. **Favoritos y gustos:** Add favorite → List favorites → Get preferences → Delete favorite → Get preferences. Si no hay gatitos disponibles, no se selecciona un ID para agregar favoritos.
4. **Logout:** dejá Logout → Get current user - Unauthorized para el final de las pruebas con sesión.
5. **CRUD como ADMIN:** configurá tus credenciales ADMIN propias en loginEmail/loginPassword de un entorno local de Postman y ejecutá Login → Create cat → Update cat → Get cat → Delete cat → Logout. Create cat registra a Pelusita y guarda temporaryCatId automáticamente. No asignes ese ID manualmente ni uses los doce gatos originales.

Las pruebas pueden repetirse: Register acepta 409 si el correo ya existe, Add favorite acepta el 409 específico de favorito duplicado y Delete favorite acepta 404 si ya se quitó. La cuenta existente conserva su contraseña; si cambiás los datos ficticios, mantené sincronizadas las variables testEmail/testPassword y loginEmail/loginPassword. Después del CRUD, el ID temporal se limpia para permitir crear otra Pelusita.

Postman conserva la cookie de sesión automáticamente. Para volver al usuario de prueba, desactivá el entorno ADMIN y ejecutá Login. No exportes credenciales reales ni cookies.

## Autora

**Iris Bejarano Durán**  
Proyecto académico - Técnico Superior en Desarrollo Full-Stack.
