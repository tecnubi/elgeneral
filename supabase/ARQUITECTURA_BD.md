# Arquitectura de Base de Datos — El General Legacy (Supabase)

Documento maestro de referencia del esquema PostgreSQL, almacenamiento (Storage) y políticas de seguridad (RLS) en Supabase para el sitio oficial **El General Legacy** y su panel de administración (`/admin-panel`).

---

## 1. Mapa General de Entidades

```mermaid
erDiagram
    articles ||--o{ article_media : "contiene"
    articles {
        uuid id PK
        text title
        text slug UK
        varchar excerpt
        text content
        text description
        text sources
        text main_image_url
        jsonb media_gallery
        timestamptz published_date
        text category
        text author
        text status
        boolean is_featured
        timestamptz created_at
        timestamptz updated_at
    }

    article_media {
        uuid id PK
        uuid article_id FK
        text media_type
        text name
        text storage_path
        text youtube_id
        text alt_text
        text caption
        timestamptz created_at
    }

    curiosidades {
        uuid id PK
        text title
        text slug UK
        timestamptz published_date
        text cover_image_url
        text youtube_url
        text description
        text signature
        text status
        boolean is_featured
        timestamptz created_at
        timestamptz updated_at
    }

    anecdotas {
        uuid id PK
        text nombre
        text email
        text pais
        text telefono
        text mensaje
        text ip_address
        jsonb media_urls
        text estado
        boolean exportado
        timestamptz created_at
    }

    archivo_likes {
        text item_id PK
        integer likes_count
        timestamptz updated_at
    }

    archivo_comments {
        uuid id PK
        text section_type
        text item_id
        text item_title
        text author_name
        text author_email
        text comment_text
        text status
        timestamptz created_at
    }

    subscribers {
        uuid id PK
        text full_name
        text email UK
        text phone
        boolean accepted_terms
        boolean accepted_community
        text source_page
        text status
        timestamptz created_at
        timestamptz updated_at
    }
```

---

## 2. Catálogo de Tablas (`schema: public`)

### 2.1 `public.subscribers` *(Nueva — Suscripciones "Únete al Legado")*
- **Script:** `supabase/create_subscribers_schema.sql`
- **Propósito:** Almacenar los datos de seguidores que se registran desde el modal unificado **"Suscríbete / Únete al Legado"** presente en el header del sitio.
- **Columnas clave:**
  - `id` (`UUID`, PK)
  - `full_name` (`TEXT NOT NULL`, 2–120 caracteres)
  - `email` (`TEXT NOT NULL`, único *case-insensitive* mediante `idx_subscribers_email_lower`)
  - `phone` (`TEXT`, opcional, máx. 30 caracteres)
  - `accepted_terms` (`BOOLEAN NOT NULL`, debe ser `true`)
  - `accepted_community` (`BOOLEAN NOT NULL DEFAULT false`, consentimiento para unirse a grupos de comunidad)
  - `source_page` (`TEXT NOT NULL DEFAULT 'index'`, página de origen)
  - `status` (`TEXT NOT NULL DEFAULT 'activo'`, valores: `activo`, `baja`, `pendiente`)
  - `created_at`, `updated_at` (`TIMESTAMPTZ`, trigger `handle_updated_at()`)
- **Seguridad (RLS):**
  - `anon`: Solo `INSERT` (con `status = 'activo'` y `accepted_terms = true`). **Sin acceso de lectura** para proteger datos personales (PII).
  - `authenticated` (Admin): `SELECT`, `INSERT`, `UPDATE`, `DELETE`.

### 2.2 `public.archivo_comments` *(Comentarios Unificados)*
- **Scripts:** `supabase/create_archivo_interactions.sql`, `migration_galeria_comments.sql`, `migration_general_comments.sql`
- **Propósito:** Centralizar comentarios de fans de todas las secciones con flujo de moderación (`pendiente`, `aprobado`, `rechazado`) y captura opcional de `author_email` para marketing.
- **Valores válidos de `section_type`:** `archivo`, `disco`, `cancion`, `articulo`, `curiosidad`, `galeria`, `general`.
- **Seguridad (RLS):**
  - `anon`: `SELECT` solo de comentarios `aprobado`; `INSERT` solo con `status = 'pendiente'`.
  - `authenticated` (Admin): `SELECT` total, `UPDATE` (aprobar/rechazar), `DELETE`.

### 2.3 `public.archivo_likes` *(Contadores de Likes)*
- **Script:** `supabase/create_archivo_interactions.sql`
- **Propósito:** Contabilizar "Me gusta" por `item_id` en Archivo Histórico, Discos y Canciones.
- **Seguridad (RLS):** `SELECT`, `INSERT`, `UPDATE` públicos.

### 2.4 `public.articles` y `public.article_media` *(Blog / Noticias)*
- **Scripts:** `supabase/create_articles_schema.sql`, `supabase/migration_markdown_media.sql`
- **Propósito:** Artículos editoriales en Markdown (`articles`) y sus recursos multimedia asociados (`article_media`, imágenes en Storage o videos de YouTube, con `ON DELETE CASCADE`).
- **Seguridad (RLS):**
  - `anon`: `SELECT` únicamente de artículos con `status = 'activo'` y sus medios asociados.
  - `authenticated` (Admin): Acceso total (`ALL`).

### 2.5 `public.curiosidades` *(Curiosidades y Videos)*
- **Script:** `supabase/create_curiosidades_schema.sql`
- **Propósito:** Publicaciones audiovisuales con portada, video de YouTube y descripción editorial.
- **Seguridad (RLS):**
  - `anon`: `SELECT` solo cuando `status = 'activo'`.
  - `authenticated` (Admin): Acceso total (`ALL`).

### 2.6 `public.anecdotas` *(Anécdotas de Fans)*
- **Referencia:** `modulo_anecdotas.md`
- **Propósito:** Recopilar historias y archivos multimedia enviados por seguidores con estado de moderación (`pendiente`, `aprobado`, `rechazado`) y bandera `exportado`.
- **Seguridad (RLS):**
  - `anon`: `INSERT` público.
  - `authenticated` (Admin): Acceso total (`ALL`).

---

## 3. Vistas SQL para Marketing y Reportes

### `public.marketing_contacts`
- **Script:** `supabase/create_subscribers_schema.sql`
- **Configuración:** `WITH (security_invoker = true)` (respeta el RLS de las tablas base; solo visible para administradores autenticados).
- **Propósito:** Unificar en una sola consulta los contactos captados por:
  1. **Suscripciones directas** (`public.subscribers`, `origin = 'suscripcion'`, con teléfono y consentimientos explícitos).
  2. **Comentarios con correo** (`public.archivo_comments` donde `author_email` no es nulo ni vacío, `origin = 'comentario'`, detallado por `section_type`).

---

## 4. Buckets de Storage

| Bucket | Acceso Público | Uso | Políticas |
| :--- | :---: | :--- | :--- |
| `blog-media` | Sí (`SELECT`) | Imágenes de artículos y portadas del blog/curiosidades | Lectura pública (`anon`); subida, actualización y eliminación solo `authenticated`. |
| `anecdotas_media` | Configurado para módulo anécdotas | Archivos adjuntos en anécdotas de fans | Subida controlada desde formulario; gestión por `authenticated`. |

---

## 5. Funciones y Triggers Compartidos

- **`public.handle_updated_at()`**: Función trigger PL/pgSQL reutilizada en `articles`, `curiosidades` y `subscribers` para actualizar automáticamente `updated_at = now()` en cada `UPDATE`.

---

## 6. Convenciones de Seguridad y Anti-Spam

1. **Principio de mínimo privilegio (RLS):** Ninguna tabla con datos personales (`subscribers`, `anecdotas`) expone `SELECT` al rol `anon`.
2. **Protección anti-bots:** Los formularios públicos (`contactanos.html` y el modal **Suscríbete**) integran **Cloudflare Turnstile** para mitigar spam automatizado.
3. **Deduplicación de suscriptores:** El índice único `idx_subscribers_email_lower` sobre `lower(trim(email))` garantiza que no existan registros duplicados en `public.subscribers` y devuelve el código PostgreSQL `23505` para que el frontend muestre un mensaje amigable al usuario.
