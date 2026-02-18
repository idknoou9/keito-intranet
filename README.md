# Keito ITO Intranet

Sistema intranet productivo para Inspección Técnica de Obras (ITO) con Next.js App Router, Supabase y Cloudflare Worker + R2 para gestión segura de archivos.

## Stack

- Next.js 14 (App Router) + TypeScript
- Supabase (Auth, Postgres, RLS, Realtime)
- Cloudflare Worker (gateway seguro upload/download)
- Cloudflare R2 (almacenamiento de archivos)
- Zod (validaciones)
- Tailwind CSS (UI)

## Estructura

```txt
app/
  (auth)/login
  (dashboard)/dashboard
  (projects)/projects
  (documents)/documents
  (rdi)/rdi
  (bitacora)/bitacora
  (meetings)/meetings
  (eepp)/eepp
lib/
  auth.ts
  env.ts
  permissions.ts
  supabaseClient.ts
  utils.ts
  workerClient.ts
types/
  database.ts
  models.ts
worker/
  src/index.ts
```

## Requisitos

- Node.js 20+
- pnpm o npm
- Proyecto Supabase configurado con tablas y RLS
- Bucket R2 enlazado al Worker

## Instalación

1. Copiar variables:

```bash
cp .env.example .env.local
```

2. Completar variables públicas para Next.js:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `NEXT_PUBLIC_WORKER_BASE_URL`

3. Instalar dependencias y correr:

```bash
npm install
npm run dev
```

## Seguridad implementada

- No se expone `SUPABASE_SERVICE_ROLE_KEY` en frontend.
- No se exponen credenciales R2.
- Toda operación de archivo se delega a Worker (`/upload-url`, `/download-url`).
- Worker valida JWT Supabase y membresía de proyecto antes de firmar URL.
- `upload-url` exige rol mínimo `inspector` (ITO) o superior (`manager/admin`).
- TTL de URL firmado configurado en 5 minutos (`SIGNED_URL_TTL_SECONDS=300`).
- Escrituras incluyen auditoría (`created_by`, `updated_by`, `updated_at`) al registrar metadata/log.

## Deploy Worker

```bash
cd worker
npm install
wrangler secret put SUPABASE_SERVICE_ROLE_KEY
wrangler secret put SUPABASE_URL
wrangler secret put SUPABASE_ANON_KEY
wrangler secret put SUPABASE_JWKS_URL
wrangler deploy
```

Además, configurar binding de bucket R2 en `wrangler.toml`.

## Notas de arquitectura

- Se priorizan React Server Components para páginas de datos.
- Componentes cliente solo en autenticación, realtime y acciones de archivo.
- Realtime activo en Dashboard para RDI/Inbox/Bitácora.

## Pruebas rápidas (R2 + Supabase)

- Navega a `Proyectos > R2 Lab` (`/projects/lab`) para:
  - subir archivos manuales a R2 con URL firmada,
  - listar archivos recientes de `storage_metadata`,
  - descargar archivos por URL firmada,
  - ver métricas rápidas de datos en Supabase.

### SQL útil para rendimiento y datos de prueba

- `db/performance_indexes.sql`: índices recomendados para acelerar filtros por proyecto/usuario.
- `db/test_seed.sql`: datos de prueba mínimos para poblar módulos y validar la UI.
- `db/demo_owner_setup.sql`: crea/asigna un usuario demo como Dueño (`admin`) en un proyecto.

### Smoke test CLI

Ejecuta:

```bash
npm run smoke:test
```

Variables opcionales para prueba completa de Auth + Worker + R2:

- `SUPABASE_TEST_EMAIL`
- `SUPABASE_TEST_PASSWORD`
- `SMOKE_PROJECT_ID`
- `SMOKE_PROJECT_CODE`
- Middleware protege rutas privadas y redirige sesiones.
