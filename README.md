# Panel Administrativo

Panel web para gestión de usuarios y clientes con licencia, construido con Next.js y Supabase.

---

## Stack tecnológico

| Capa | Tecnología | Por qué |
|------|-----------|---------|
| Framework | **Next.js 14** (App Router) | Frontend + backend en un solo proyecto. Las API Routes corren en el servidor, evitando CORS y exponiendo credenciales |
| Base de datos | **Supabase** (PostgreSQL) | Base de datos gratuita con cliente JS, REST API y manejo de arrays nativo |
| Estilos | **Tailwind CSS** | Clases utilitarias, soporte nativo para dark mode con `dark:` prefix |
| Lenguaje | **TypeScript** | Tipado estático para mayor seguridad al consumir las APIs |

---

## Estructura del proyecto

```
src/
├── app/                         ← Next.js App Router
│   ├── layout.tsx               ← Layout raíz: envuelve todas las páginas
│   ├── globals.css              ← Estilos globales + clases utilitarias Tailwind
│   ├── page.tsx                 ← Página de inicio: estadísticas + sincronización
│   │
│   ├── users/
│   │   └── page.tsx             ← CRUD completo de usuarios
│   │
│   ├── clients/
│   │   └── page.tsx             ← Vista de clientes con licencia (solo lectura)
│   │
│   └── api/                     ← API Routes (backend, corren en el servidor)
│       ├── sync/
│       │   └── route.ts         ← POST: sincroniza APIs externas → Supabase
│       ├── users/
│       │   ├── route.ts         ← GET (listar + buscar), POST (crear)
│       │   └── [id]/
│       │       └── route.ts     ← GET, PUT (editar), DELETE
│       ├── clients/
│       │   └── route.ts         ← GET: coworkers con has_license = true
│       └── coworkers/
│           └── route.ts         ← GET: todos los coworkers
│
├── components/
│   └── Sidebar.tsx              ← Menú lateral colapsable + toggle de tema
│
├── context/
│   └── ThemeContext.tsx         ← Contexto React para tema claro/oscuro
│
└── lib/
    ├── supabase.ts              ← Cliente Supabase + tipos TypeScript
    └── nexudus.ts               ← Funciones para consumir las APIs externas

supabase/
└── schema.sql                   ← Definición de tablas PostgreSQL
```

---

## Flujo de datos

```
APIs Externas                 Next.js                    Supabase
     │                           │                          │
     │   GET /api/sys/users      │                          │
     │ ◄─────────────────────── │  POST /api/sync          │
     │ ──────────────────────── │ ◄─── usuario hace click  │
     │   646 usuarios paginados  │                          │
     │                           │  upsert → tabla users    │
     │   GET /api/spaces/        │ ──────────────────────►  │
     │       coworkers           │                          │
     │ ◄─────────────────────── │  upsert → tabla coworkers│
     │ ──────────────────────── │ ──────────────────────►  │
     │   1856 coworkers paginados│                          │
                                 │                          │
                                 │  GET /api/users          │
                                 │  SELECT * FROM users     │
                                 │ ──────────────────────►  │
                                 │ ◄──────────────────────  │
                                 │  JSON → página /users    │
```

---

## Modelo de base de datos

### Tabla `users`
Usuarios del sistema (API 1: `/api/sys/users`)

| Columna | Tipo | Descripción |
|---------|------|-------------|
| id | BIGSERIAL | Clave primaria interna |
| nexudus_id | BIGINT UNIQUE | ID original de la API externa |
| full_name | TEXT | Nombre completo |
| email | TEXT | Correo electrónico |
| active | BOOLEAN | Si el usuario está activo |
| created_on | TIMESTAMPTZ | Fecha de creación en el sistema origen |
| updated_on | TIMESTAMPTZ | Fecha de última actualización en origen |
| synced_at | TIMESTAMPTZ | Fecha de última sincronización local |

### Tabla `coworkers`
Clientes/coworkers (API 2: `/api/spaces/coworkers`)

| Columna | Tipo | Descripción |
|---------|------|-------------|
| id | BIGSERIAL | Clave primaria interna |
| nexudus_id | BIGINT UNIQUE | ID original de la API externa |
| full_name | TEXT | Nombre completo |
| email | TEXT | Correo electrónico |
| address | TEXT | Dirección física |
| user_active | BOOLEAN | Si el usuario del sistema está activo |
| active | BOOLEAN | Si el coworker está activo |
| coworker_contract_ids | TEXT[] | Array de IDs de contratos asignados |
| **has_license** | BOOLEAN GENERATED | **Calculado**: true si el array no está vacío |
| synced_at | TIMESTAMPTZ | Fecha de última sincronización local |

> `has_license` es una columna calculada automáticamente por PostgreSQL.
> No se guarda manualmente — PostgreSQL la actualiza cuando cambia `coworker_contract_ids`.

---

## Funcionalidades

### `/` — Dashboard
- Muestra contadores de usuarios y clientes con licencia
- Botón de sincronización que llama a `POST /api/sync`
- Muestra fecha y hora de la última sincronización

### `/users` — Gestión de Usuarios (CRUD)
- **Listar**: tabla paginada (20 por página)
- **Buscar**: filtro por nombre o email en tiempo real
- **Crear**: modal con validación → `POST /api/users`
- **Editar**: modal pre-llenado → `PUT /api/users/:id`
- **Eliminar**: modal de confirmación → `DELETE /api/users/:id`

### `/clients` — Clientes con Licencia
- Muestra solo coworkers con `has_license = true`
- Campos: nombre, email, dirección, UserActive, IDs de contratos
- Búsqueda por nombre o email

---

## Sidebar colapsable

El sidebar usa **estado React + transición CSS**:

```
Mouse encima → onMouseEnter → setOpen(true)  → width: 240px
Mouse fuera  → onMouseLeave → setOpen(false) → width: 64px
```

La transición se aplica con `transition-[width] duration-300`.
Los textos se ocultan con `opacity: 0` (no con `display: none`)
para mantener la animación suave.

---

## Sistema de tema claro / oscuro

Usa **React Context + clase CSS en `<html>`**:

1. `ThemeContext.tsx` provee `{ theme, toggleTheme }` a toda la app
2. Al cambiar el tema, se agrega/quita la clase `dark` del `<html>`
3. Tailwind detecta `dark` y aplica las variantes `dark:*`
4. La preferencia se guarda en `localStorage` para persistir entre sesiones

```
toggleTheme() → agrega/quita class "dark" en <html>
             → Tailwind aplica dark:bg-*, dark:text-*, etc.
             → localStorage.setItem('theme', 'dark'|'light')
```

---

## Instalación y uso

### 1. Instalar dependencias
```bash
npm install
```

### 2. Configurar Supabase
1. Crear proyecto en [supabase.com](https://supabase.com)
2. Ir a **SQL Editor** → pegar y ejecutar `supabase/schema.sql`
3. Copiar **Project URL** y **anon key** desde Settings > API

### 3. Variables de entorno
Crear archivo `.env.local` en la raíz:
```
NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
```

### 4. Correr en desarrollo
```bash
npm run dev
```
Abre [http://localhost:3000](http://localhost:3000)

### 5. Sincronizar datos
En la página de inicio, hacer clic en **"Sincronizar"**.
La primera vez puede tardar 1–2 minutos (descarga ~2,500 registros paginados).

---

## API Routes (endpoints internos)

| Método | Ruta | Descripción |
|--------|------|-------------|
| `POST` | `/api/sync` | Sincroniza APIs externas → Supabase |
| `GET` | `/api/users` | Lista usuarios con paginación y búsqueda |
| `POST` | `/api/users` | Crea un nuevo usuario |
| `GET` | `/api/users/:id` | Obtiene un usuario por ID |
| `PUT` | `/api/users/:id` | Actualiza un usuario |
| `DELETE` | `/api/users/:id` | Elimina un usuario |
| `GET` | `/api/clients` | Lista coworkers con `has_license = true` |
| `GET` | `/api/coworkers` | Lista todos los coworkers |

---

## Build para producción

```bash
npm run build
npm start
```
