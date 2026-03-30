# Nexudus Admin — Guía de Instalación

## Paso 1: Configurar Supabase

1. Entrar a https://supabase.com y crear un nuevo proyecto (gratuito)
2. Ir a **SQL Editor** y pegar el contenido de `supabase/schema.sql` y ejecutarlo
3. Ir a **Settings > API** y copiar:
   - **Project URL** (algo como `https://xxxx.supabase.co`)
   - **anon public key** (empieza con `eyJ...`)

## Paso 2: Crear archivo de variables de entorno

Crear el archivo `.env.local` en la raíz del proyecto:

```
NEXT_PUBLIC_SUPABASE_URL=https://TU_PROYECTO.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...TU_ANON_KEY
```

## Paso 3: Instalar dependencias y correr

```bash
npm install
npm run dev
```

Abrir en el navegador: http://localhost:3000

## Paso 4: Sincronizar datos

1. En la página de inicio, hacer clic en **"Sincronizar ahora"**
2. Esperar 1-2 minutos (son ~646 usuarios y ~1856 coworkers)
3. Listo, los datos aparecerán en las páginas

---

## Estructura del proyecto

```
src/
├── app/
│   ├── page.tsx              ← Dashboard + botón sync
│   ├── users/page.tsx        ← CRUD de usuarios
│   ├── clients/page.tsx      ← Clientes con licencia
│   └── api/
│       ├── sync/route.ts     ← POST: sincroniza Nexudus → Supabase
│       ├── users/route.ts    ← GET (listar), POST (crear)
│       ├── users/[id]/route.ts ← GET, PUT, DELETE
│       └── clients/route.ts  ← GET (coworkers con licencia)
├── lib/
│   ├── supabase.ts           ← Cliente Supabase + tipos
│   └── nexudus.ts            ← Llamadas a APIs Nexudus
supabase/
└── schema.sql                ← Tablas PostgreSQL
```

## APIs utilizadas

| API | Método | Descripción |
|-----|--------|-------------|
| `https://spaces.nexudus.com/api/sys/users` | GET | Usuarios del sistema (646 registros) |
| `https://spaces.nexudus.com/api/spaces/coworkers` | GET | Coworkers/clientes (1856 registros) |

Autenticación: Basic Auth con `admin@apolo.gt` / `Temporal2025$`
