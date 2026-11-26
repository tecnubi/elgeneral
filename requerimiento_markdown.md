# Requerimiento funcional y técnico
## Sistema de artículos y blog — El General Legacy

**Archivo:** `requerimiento.md`  
**Proyecto:** Blog de El General Legacy  
**Objetivo:** Evolucionar el sistema actual de artículos para que permita crear y administrar publicaciones con Markdown, SEO y recursos multimedia insertados visualmente, conservando las funcionalidades existentes.

---

## 1. Contexto y estado actual

El proyecto dispone de un sitio público y un panel administrativo conectado a Supabase.

### 1.1 Archivos y carpetas de referencia

Antes de implementar cambios, revisar estos elementos del repositorio y utilizarlos como fuente de verdad para el comportamiento y la estructura existentes:

- `./supabase/Estructura_articles.md`: documentación de la estructura actual de `public.articles`.
- `./supabase/create_articles_schema.sql`: SQL utilizado originalmente para crear la tabla `articles`, sus índices, trigger, políticas RLS y bucket de Storage.
- `./admin_panel/`: aplicación administrativa en React conectada a Supabase.
- `index.html`: portada del sitio, con la sección **“Noticias del Legado”**, tarjetas de los artículos recientes y botón **“Ver todas las noticias”**.
- `blog.html`: página pública **“Blog y Noticias del Legado”**, con artículo destacado, listado de artículos, paginación, filtros y buscador.
- `articulo.html?slug=cuando-el-general-conquisto-chile`: página individual que consulta el artículo usando el parámetro `slug`.
- `articulos_el_general.json`: JSON con cuatro artículos de ejemplo que actualmente sirven como fuente de datos del frontend.

No se debe asumir que el esquema documentado coincide por completo con el estado real de Supabase. Antes de modificar la base de datos, inspeccionar los archivos indicados y comparar el SQL con la configuración existente.

### 1.2 Funcionamiento actual del panel administrativo

En `./admin_panel/` existe una interfaz React conectada a Supabase. Incluye:

- Menú o listado de artículos activos.
- Menú o listado de artículos inactivos/borradores.
- Acceso a la gestión del artículo destacado.
- Formulario para crear artículos.
- Campos para introducir los datos del artículo y cargar la imagen principal.

El proceso actual consiste principalmente en pegar texto en campos del formulario y subir la imagen principal. Se necesita mejorar la experiencia para usuarios que no conocen Markdown, HTML, URLs de archivos ni código de inserción de videos.

### 1.3 Funcionamiento actual del frontend público

- `index.html` muestra una selección de artículos recientes en “Noticias del Legado”.
- `blog.html` presenta el artículo destacado y las tarjetas de artículos, con búsqueda, filtros y paginación.
- `articulo.html?slug=...` muestra el artículo individual a partir del slug.
- Actualmente, los datos se cargan desde `articulos_el_general.json`, que contiene cuatro artículos de prueba.

### 1.4 Esquema actual conocido de `public.articles`

El SQL compartido contiene, entre otros, estos campos:

- `id UUID`
- `title TEXT`
- `slug TEXT UNIQUE`
- `excerpt VARCHAR(150)`
- `content TEXT`
- `main_image_url TEXT`
- `media_gallery JSONB`
- `published_date TIMESTAMPTZ`
- `category TEXT`
- `author TEXT`
- `status TEXT` con valores permitidos `activo` e `inactivo`
- `is_featured BOOLEAN`
- `created_at TIMESTAMPTZ`
- `updated_at TIMESTAMPTZ`

También define índices, el trigger `trigger_set_articles_updated_at`, la función `public.handle_updated_at()`, RLS y el bucket público `blog-media`.

**Nota:** verificar los archivos y la base de datos real antes de implementar. Este documento define el comportamiento requerido, no afirma que todos los objetos ya estén correctamente configurados.

---

## 2. Objetivo general

Actualizar el sistema para que Supabase sea la fuente de datos de los artículos del blog, y para que el panel React permita redactar, previsualizar, guardar y publicar artículos con formato Markdown y contenido multimedia insertado mediante controles visuales.

El sistema debe ser fácil de utilizar por una persona no técnica. El usuario no debe tener que escribir iframes, código HTML, URLs de archivos ni identificadores internos para insertar imágenes o videos.

La solución debe conservar las funciones públicas y administrativas existentes, y evitar una reconstrucción innecesaria de componentes que ya funcionan.

---

## 3. Alcance funcional

El desarrollo contempla:

1. Revisión del código y del esquema existente.
2. Ajustes aditivos a la base de datos Supabase.
3. Editor Markdown con vista previa.
4. Generación y administración de slug SEO.
5. Gestión de imágenes y videos asociados a artículos.
6. Inserción automática de referencias multimedia en el contenido.
7. Renderizado seguro del Markdown en el sitio público.
8. Lectura de los artículos desde Supabase en las páginas públicas.
9. Conservación de tarjetas, destacado, filtros, buscador y paginación.
10. Migración o transición desde el JSON de ejemplo.
11. Revisión de RLS, permisos y seguridad de Storage.
12. Pruebas funcionales y criterios de aceptación.

Fuera del alcance inicial, salvo que el código existente lo requiera: construir un CMS completamente nuevo, alojar archivos de video propios, implementar un editor de diseño visual tipo Word o crear una biblioteca multimedia global independiente de los artículos.

---

## 4. Requisitos de base de datos

### 4.1 Conservar `public.articles`

No eliminar ni recrear la tabla existente. Mantener los campos y relaciones que ya se utilizan y hacer migraciones controladas que no borren los artículos actuales.

El campo `content TEXT` se conservará para guardar el cuerpo completo del artículo en Markdown. PostgreSQL `TEXT` es suficiente para artículos editoriales extensos; no se requiere cambiarlo a un tipo de dato mayor.

### 4.2 Descripción editorial y extracto SEO

Se debe distinguir entre:

- `description TEXT`: descripción editorial que puede admitir Markdown, si se necesita conservar formato en la descripción.
- `excerpt VARCHAR(150)`: extracto corto y preferiblemente texto plano, utilizado en tarjetas, listados y metadatos SEO.

Si se decide que la descripción actual ya cumple la función de `excerpt`, documentar la decisión y no crear campos redundantes sin necesidad. Sin embargo, el requisito de producto es que el usuario pueda redactar una descripción editorial con formato Markdown y que exista un extracto corto, limpio y apropiado para listados/SEO.

### 4.3 Fuentes

Añadir `sources TEXT` si no existe una columna equivalente. Permitirá guardar fuentes audiovisuales, bibliográficas o enlaces de referencia asociados al artículo. En el panel debe quedar claro si las fuentes se presentan públicamente o solo se guardan como información editorial.

### 4.4 Slug

- El slug se genera automáticamente desde el título.
- Normalizar a minúsculas, eliminar tildes y caracteres especiales y convertir espacios en guiones.
- Evitar guiones repetidos y guiones al inicio o al final.
- Comprobar la unicidad en Supabase.
- Si existe un duplicado, proponer un sufijo incremental, por ejemplo `-2`, `-3`.
- El usuario autorizado puede revisar o editar el slug antes de guardar.
- La restricción `UNIQUE` de la base de datos debe seguir siendo la protección definitiva frente a duplicados concurrentes.
- Al cambiar el slug de un artículo publicado, advertir al usuario y, si es viable en la infraestructura, mantener una redirección desde la URL anterior. No cambiar slugs publicados silenciosamente.
- Los slugs deben usarse para la URL pública canónica del artículo.

### 4.5 Tabla nueva `public.article_media`

Crear una tabla relacionada con `public.articles` para registrar las imágenes y referencias de YouTube insertables en el contenido. La tabla debe permitir múltiples recursos por artículo.

Campos mínimos propuestos:

- `id UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `article_id UUID NOT NULL REFERENCES public.articles(id) ON DELETE CASCADE`
- `media_type TEXT NOT NULL`, limitado inicialmente a `image` y `youtube`
- `name TEXT NOT NULL`, nombre identificable en la interfaz
- `storage_path TEXT`, ruta relativa del archivo en Storage para imágenes
- `youtube_id TEXT`, ID extraído de un enlace válido de YouTube
- `alt_text TEXT`, texto alternativo para imágenes
- `caption TEXT`, pie de foto opcional
- `created_at TIMESTAMPTZ NOT NULL DEFAULT now()`

Agregar una restricción de integridad para asegurar que:

- Un recurso `image` tenga `storage_path` y no tenga `youtube_id`.
- Un recurso `youtube` tenga `youtube_id` y no tenga `storage_path`.

Crear un índice sobre `article_id`. Evaluar índices adicionales solo si las consultas reales lo justifican.

La tabla es por artículo; no se requiere implementar en esta primera versión una biblioteca multimedia global ni reutilización de un mismo registro entre artículos.

### 4.6 Referencias dentro del Markdown

Cada recurso debe tener un identificador único, preferiblemente su UUID. En el contenido se utilizará una sintaxis interna como:

- `{{media:UUID-DE-IMAGEN}}`
- `{{media:UUID-DE-VIDEO}}`

La referencia es un marcador del sistema, no HTML y no una variable que el usuario tenga que escribir. React debe insertarla automáticamente en la posición del cursor cuando el usuario seleccione **Insertar en el artículo**.

El renderizador debe resolver la referencia contra `article_media`, verificando que el recurso pertenezca al artículo que se está mostrando. Las referencias inexistentes o ajenas al artículo no deben ejecutar código ni generar HTML arbitrario; deben omitirse o mostrarse como un aviso controlado en la vista previa administrativa.

### 4.7 Imágenes principales y galería

- Conservar `main_image_url` como imagen de portada/listado.
- La imagen principal puede seleccionarse de las imágenes cargadas o cargarse por separado.
- Conservar `media_gallery` durante la transición si ya es utilizada por el frontend o por datos existentes.
- No duplicar innecesariamente la misma imagen en `media_gallery` y `article_media`. Documentar qué campo se utiliza para cada función.
- Las imágenes insertadas dentro del cuerpo se administran por `article_media` y se guardan en `blog-media`.

---

## 5. Requisitos de Storage y carga de archivos

### 5.1 Supabase Storage

Utilizar el bucket existente `blog-media`, previa verificación de su configuración real.

Al subir una imagen:

1. Validar tipo MIME y tamaño permitido.
2. Mostrar progreso o estado de carga.
3. Subir el archivo a una ruta organizada, por ejemplo `articles/{article_id}/{uuid}-{nombre-normalizado}`.
4. Guardar en `article_media.storage_path` la ruta relativa devuelta por Storage.
5. Generar la referencia Markdown con el UUID del registro multimedia.
6. Mostrar confirmación, vista previa y opciones para editar texto alternativo/pie de foto.

No confiar únicamente en la validación del navegador; las políticas de Storage deben impedir cargas no autorizadas.

Definir límites de tamaño y formatos permitidos acordes con el sitio (por ejemplo JPEG, PNG, WebP y, si se justifica, GIF). Los valores definitivos deben quedar documentados y ser consistentes entre frontend y Storage.

### 5.2 Gestión de cargas pendientes

La creación de un artículo nuevo puede no tener todavía un `article_id`. El flujo debe resolverlo sin obligar al usuario a conocer detalles técnicos.

Opción preferida: crear/guardar un borrador para obtener el UUID del artículo y luego completar las cargas y referencias; alternativamente, mantener las cargas como pendientes en el estado de React y subirlas al guardar el borrador. En ambos casos:

- No permitir publicar mientras existan cargas obligatorias fallidas o referencias inválidas.
- Si el usuario cancela, evitar dejar archivos huérfanos.
- Si ocurre un error parcial, permitir reintentar sin duplicar innecesariamente los recursos.
- Al eliminar un recurso, revisar si la referencia está usada en el Markdown y pedir confirmación.
- Evitar eliminar automáticamente un archivo de Storage si aún está referenciado por otro registro.

### 5.3 Seguridad del bucket

Verificar y configurar políticas RLS de `storage.objects` para `blog-media`. La lectura pública puede mantenerse para imágenes públicas del blog si es una decisión intencional. La carga, actualización y eliminación deben quedar restringidas a usuarios autorizados.

No exponer la clave `service_role` en el frontend React. Las operaciones del panel deben usar la sesión autenticada y políticas de acceso apropiadas.

---

## 6. Requisitos para videos de YouTube

El usuario no debe pegar iframes ni escribir código.

El formulario debe ofrecer una acción **Agregar video de YouTube**:

1. El usuario pega la URL normal del video.
2. El sistema valida el dominio y extrae el ID de YouTube.
3. Muestra una vista previa del video.
4. El usuario puede asignar un nombre y un título accesible.
5. Al confirmar, se guarda el registro `youtube` en `article_media`.
6. El botón **Insertar en el artículo** coloca `{{media:UUID}}` en el cursor.
7. En la vista previa y en la página pública, el marcador se representa como un reproductor de YouTube responsivo.

Aceptar formatos habituales de YouTube, como `youtube.com/watch?v=...`, `youtu.be/...` y URLs de inserción válidas. Rechazar dominios que solo imiten a YouTube, IDs inválidos y URLs malformadas.

El iframe debe generarse desde el código de renderizado, no aceptarse directamente del contenido del artículo. Utilizar una lista permitida de dominios y atributos seguros, permitir carga diferida cuando corresponda y mantener una relación de aspecto adecuada para móvil y escritorio.

No se subirán videos a Supabase Storage en esta fase. Solo se almacenará el ID y la metadata necesaria para insertar el reproductor.

---

## 7. Requisitos del editor Markdown en React

### 7.1 Editor y vista previa

Reemplazar o evolucionar el campo de texto actual para ofrecer un editor Markdown con:

- Títulos y subtítulos.
- Negrita, cursiva, listas y citas.
- Enlaces.
- Insertar imagen desde archivo.
- Agregar video de YouTube mediante URL.
- Insertar un recurso en la posición actual del cursor.
- Vista previa del artículo renderizado.
- Alternancia entre edición y vista previa, o panel dividido si el diseño actual lo permite.

La experiencia debe ser accesible para un usuario no técnico. Los botones insertan la sintaxis necesaria; no se exige al usuario memorizar Markdown.

### 7.2 Panel o biblioteca de recursos del artículo

Mostrar los recursos añadidos al artículo con:

- Miniatura o vista previa cuando corresponda.
- Nombre del recurso.
- Tipo (imagen o YouTube).
- Texto alternativo y pie de foto para imágenes.
- Acción para insertar en el cursor.
- Acción para retirar/eliminar, con confirmación cuando se use en el contenido.
- Indicador de carga, error o recurso listo.

La referencia interna se puede mostrar como información técnica secundaria, pero el flujo normal no debe exigir copiarla manualmente.

### 7.3 Vista previa fiel

La vista previa administrativa debe usar el mismo renderizador, reglas de seguridad y resolución de referencias que el frontend público, para reducir diferencias entre edición y publicación.

### 7.4 Validación antes de guardar/publicar

Comprobar al menos:

- Título obligatorio.
- Slug válido y único.
- Extracto dentro del límite de 150 caracteres si se mantiene ese campo.
- Contenido no vacío.
- Estado válido.
- Imagen principal válida si se requiere para publicar.
- Referencias `{{media:UUID}}` bien formadas y asociadas al artículo.
- Videos con IDs válidos.
- Ausencia de cargas pendientes fallidas al publicar.

Los mensajes de error deben ser claros y en español.

---

## 8. Renderizado seguro del Markdown

El frontend debe convertir el campo `content` a HTML de forma segura y admitir los elementos Markdown necesarios.

Requisitos:

- Elegir una biblioteca Markdown compatible con el stack existente.
- Sanitizar el HTML generado y deshabilitar HTML arbitrario del usuario, salvo que exista una necesidad expresa y se implemente sanitización robusta.
- Resolver `{{media:UUID}}` mediante un componente personalizado o un complemento controlado del renderizador.
- Validar que cada recurso exista y pertenezca al artículo actual.
- Renderizar imágenes con `alt` y, cuando corresponda, pie de foto.
- Renderizar YouTube solo desde el ID validado y un dominio permitido.
- No interpolar directamente el contenido del artículo mediante `dangerouslySetInnerHTML` sin una estrategia de sanitización probada.
- Tratar el texto de artículos, nombres de archivos, captions, URLs y metadata como datos no confiables.
- Evitar que un marcador malformado, una URL externa o HTML introducido manualmente pueda ejecutar scripts.

La descripción editorial también puede ser Markdown si se implementa el campo `description`. Para las tarjetas y metadescripciones, generar o mantener un extracto en texto plano, sin etiquetas ni sintaxis Markdown visible.

---

## 9. Requisitos SEO

### 9.1 Slug y URLs

Conservar la compatibilidad con la página actual `articulo.html?slug=...` durante la transición. La solución puede seguir usando el parámetro `slug` si esa es la estructura vigente; no es obligatorio introducir rutas nuevas si el servidor estático no las soporta.

Si se implementan URLs amigables como `/blog/slug-del-articulo`, configurar las reglas de reescritura del servidor y mantener compatibilidad o redirecciones desde URLs antiguas.

### 9.2 Metadatos por artículo

Cuando la estructura actual lo permita, generar dinámicamente:

- `<title>` específico.
- Meta description basada en el extracto limpio.
- URL canónica.
- Open Graph title, description, image y URL.
- Metadatos para compartir en redes sociales.
- Texto alternativo de las imágenes.

La implementación debe considerar si las páginas son estáticas o si el servidor puede generar metadatos por artículo. En una web estática que solo carga datos en el navegador, los metadatos dinámicos pueden no ser suficientes para todos los rastreadores; verificar la arquitectura antes de prometer SEO completo. Evaluar prerenderizado o generación estática si resulta necesario.

### 9.3 Contenido y SEO editorial

- Mantener una jerarquía correcta de encabezados.
- No usar el título del artículo como texto repetido en todos los encabezados.
- Las imágenes insertadas deben admitir texto alternativo descriptivo.
- Los videos deben tener un título accesible.
- No mostrar el marcador interno `{{media:UUID}}` en el contenido final publicado.
- Si cambia un slug publicado, registrar la URL anterior para una futura redirección si la infraestructura lo permite.

---

## 10. Integración del frontend público con Supabase

### 10.1 Fuente de datos

Sustituir progresivamente la carga de artículos desde `articulos_el_general.json` por consultas a `public.articles` y, para el contenido multimedia, a `public.article_media`.

No retirar el JSON hasta verificar que todas las páginas públicas funcionan con Supabase y que los artículos de prueba requeridos se han migrado o ya no son necesarios.

### 10.2 `index.html`

Conservar la sección **“Noticias del Legado”**:

- Mostrar los artículos activos más recientes.
- Mantener las tarjetas y el botón **“Ver todas las noticias”**.
- Utilizar `main_image_url`, `title`, `slug` y el extracto correspondiente.
- No mostrar artículos inactivos.
- Si la consulta falla, presentar un mensaje o estado vacío adecuado, sin romper el resto de la página.

### 10.3 `blog.html`

Conservar:

- Título y sección “Blog y Noticias del Legado”.
- Artículo destacado en primer lugar.
- Tarjetas del listado.
- Paginación.
- Filtros existentes.
- Buscador existente.

Las consultas deben respetar `status = 'activo'` en el listado público. El artículo destacado debe corresponder a un artículo activo con `is_featured = true`; si no existe, usar un comportamiento alternativo definido, como mostrar el artículo activo más reciente.

Mantener el comportamiento de búsqueda, filtros y paginación que ya tiene el proyecto. Evitar traer todo el contenido completo de cada artículo si el listado solo necesita campos resumidos.

### 10.4 `articulo.html?slug=...`

- Leer el slug desde la URL.
- Consultar el artículo activo cuyo `slug` coincida.
- Cargar y renderizar `content` como Markdown.
- Resolver las referencias multimedia de ese artículo.
- Mostrar título, descripción, autor, fecha, imagen principal y fuentes según las decisiones editoriales.
- Presentar un estado de carga, un mensaje de artículo no encontrado y un mensaje de error cuando corresponda.
- No mostrar artículos inactivos aunque se conozca su slug.
- Mantener compatibilidad con enlaces actuales durante la transición.

### 10.5 Artículos de ejemplo

Revisar `articulos_el_general.json`, identificar cómo se relacionan sus campos con la tabla actual y definir una migración controlada. No asumir que los `id` numéricos del JSON son compatibles con los UUID de Supabase.

Mapear, como mínimo:

- `titulo` → `title`
- `editor` → `author`
- `descripcion` → `description` o `excerpt`, según su función
- `articulo` → `content`
- `imagen_principal` → archivo cargado a Storage y URL/ruta correspondiente
- `multimedia` → revisar su contenido y migrar solo si contiene recursos válidos
- `fuentes` → `sources`
- `slug` → generar y validar

Los artículos deben revisarse después de la migración para comprobar que títulos, contenido, imagen y enlaces estén correctos. No cargar rutas locales como `./public/blog/art01.PNG` como si fueran URLs públicas; subir los archivos a Storage o utilizar una URL pública válida.

---

## 11. Roles, autenticación y seguridad

- El público puede leer únicamente artículos activos y sus recursos multimedia asociados que correspondan a esos artículos.
- Las operaciones de crear, actualizar, eliminar, publicar y destacar artículos deben limitarse a usuarios administrativos autorizados.
- No asumir que cualquier usuario con rol `authenticated` es administrador. Revisar el sistema de autenticación actual y definir un criterio verificable de autorización administrativa.
- Crear políticas RLS específicas para `article_media`.
- Verificar las políticas existentes en `public.articles`, `public.article_media` y `storage.objects`.
- No incluir claves secretas en el frontend.
- No confiar solo en ocultar botones o rutas del panel: los permisos deben imponerse en Supabase.
- Las políticas permisivas de PostgreSQL pueden combinarse mediante `OR`; revisar el efecto conjunto de todas las políticas, no solo su existencia.
- Mantener pública la lectura de imágenes únicamente si se desea que las imágenes de los artículos sean accesibles por URL pública.

---

## 12. Migraciones y compatibilidad

Antes de realizar cambios:

1. Revisar `./supabase/Estructura_articles.md` y `./supabase/create_articles_schema.sql`.
2. Revisar el código real de `./admin_panel/` y de las páginas públicas.
3. Comprobar el estado actual de Supabase: columnas, índices, restricciones, triggers, RLS, políticas y Storage.
4. Identificar todas las consultas que dependen de los nombres de columnas actuales.
5. Crear scripts SQL incrementales y repetibles cuando sea posible (`IF NOT EXISTS` donde corresponda).
6. Evitar `DROP TABLE`, recreaciones destructivas o eliminación de columnas existentes.
7. Definir el orden de migración para no dejar el frontend o el panel en un estado incompatible.
8. Probar primero en un entorno de desarrollo o con una copia de datos.
9. Documentar los cambios de esquema y las políticas RLS.

Si se agregan `description` y `sources`, verificar si existen datos antiguos que deban copiarse a los nuevos campos. No sobrescribir `excerpt` ni `content` sin una regla de migración explícita.

---

## 13. Criterios de aceptación

El trabajo se considerará completado cuando se verifique todo lo siguiente:

### Panel administrativo

- [ ] Se pueden crear y editar artículos con título, slug, descripción, extracto, fuentes, categoría, autor, estado e imagen principal.
- [ ] El contenido se guarda como Markdown en `articles.content`.
- [ ] El usuario dispone de editor y vista previa funcional.
- [ ] El slug se genera automáticamente, puede revisarse y no se aceptan duplicados.
- [ ] El usuario puede subir imágenes sin copiar URLs manualmente.
- [ ] Las imágenes se guardan en Storage y se registran en `article_media`.
- [ ] El usuario puede agregar un video pegando una URL normal de YouTube.
- [ ] El sistema valida la URL y guarda el ID del video.
- [ ] El usuario puede insertar una imagen o video en la posición del cursor mediante un botón.
- [ ] La referencia se genera automáticamente y no requiere que el usuario escriba UUID.
- [ ] El usuario puede ver, identificar y administrar los recursos asociados al artículo.
- [ ] La vista previa representa imágenes y videos en la ubicación correcta.
- [ ] Se muestran errores claros ante cargas fallidas, URLs inválidas o slugs duplicados.

### Base de datos y seguridad

- [ ] La tabla `articles` existente se conserva y las migraciones no eliminan datos.
- [ ] `content TEXT` conserva el Markdown completo.
- [ ] `article_media` relaciona correctamente cada recurso con su artículo.
- [ ] Se han definido y probado las políticas RLS de la tabla y de Storage.
- [ ] Los usuarios públicos no pueden crear, modificar ni eliminar artículos o recursos.
- [ ] Los usuarios no autorizados no pueden administrar contenido mediante llamadas directas a Supabase.
- [ ] Las referencias multimedia se validan contra el artículo que las utiliza.
- [ ] No se ejecuta HTML arbitrario ni se permite inyección de scripts desde Markdown.

### Frontend público

- [ ] `index.html` muestra artículos activos recientes en “Noticias del Legado”.
- [ ] El botón “Ver todas las noticias” sigue funcionando.
- [ ] `blog.html` conserva destacado, tarjetas, filtros, búsqueda y paginación.
- [ ] `articulo.html?slug=...` consulta Supabase por slug y renderiza Markdown.
- [ ] Las imágenes y los videos se muestran correctamente dentro del contenido.
- [ ] Los artículos inactivos no aparecen en páginas públicas ni se consultan públicamente por slug.
- [ ] Los estados de carga, error y artículo no encontrado se manejan correctamente.
- [ ] No se muestran marcadores `{{media:UUID}}` sin procesar en el artículo publicado.
- [ ] Se mantienen o documentan las compatibilidades de las URLs antiguas.
- [ ] Los metadatos SEO se generan de acuerdo con las capacidades reales del frontend/servidor.

### Migración y regresión

- [ ] Los cuatro artículos de ejemplo del JSON se revisan y se migran según la decisión del proyecto.
- [ ] Las imágenes locales se trasladan a Storage o se sustituyen por URLs válidas.
- [ ] Se prueba crear, guardar como borrador, editar, publicar, desactivar y destacar un artículo.
- [ ] Se comprueba la correcta visualización en móvil y escritorio.
- [ ] Las funciones actuales del blog no se pierden durante la actualización.

---

## 14. Orden de implementación recomendado

### Fase 1 — Inspección y diseño

- Revisar archivos de esquema, panel y frontend.
- Mapear el flujo actual de datos.
- Confirmar el sistema de autenticación y roles.
- Definir el SQL incremental y las políticas de seguridad.

### Fase 2 — Base de datos

- Añadir los campos que se aprueben (`description`, `sources` u otros estrictamente necesarios).
- Crear `article_media` y su índice.
- Configurar RLS y Storage.
- Probar permisos con usuario administrativo y usuario público.

### Fase 3 — Panel React

- Implementar editor Markdown y vista previa.
- Añadir generador de slug.
- Implementar carga y gestión de imágenes.
- Implementar alta de videos de YouTube.
- Insertar referencias automáticamente en el cursor.
- Resolver correctamente el ciclo de borrador y las cargas pendientes.

### Fase 4 — Renderizador y frontend público

- Implementar Markdown seguro y resolución de referencias.
- Conectar `articulo.html` a Supabase.
- Conectar los listados de `blog.html` e `index.html`.
- Conservar búsqueda, filtros, paginación y destacado.
- Implementar metadatos SEO compatibles con la arquitectura real.

### Fase 5 — Migración y pruebas

- Migrar o recrear de forma controlada los artículos de ejemplo.
- Verificar imágenes y enlaces.
- Ejecutar pruebas funcionales, de seguridad y de regresión.
- Documentar despliegue, migraciones y cambios realizados.

---

## 15. Consideraciones para quien implemente el proyecto

- Inspeccionar primero el repositorio y reutilizar componentes y estilos existentes.
- No reemplazar archivos completos sin necesidad; realizar cambios puntuales y coherentes con la arquitectura actual.
- No inventar nombres de columnas, rutas, variables de entorno ni métodos de autenticación: comprobarlos en el código.
- No ejecutar migraciones destructivas ni modificar producción sin confirmar el impacto.
- No publicar el contenido de prueba automáticamente.
- No introducir dependencias nuevas sin revisar compatibilidad y mantenimiento.
- Documentar las decisiones que difieran de este requerimiento.
- Al finalizar, entregar un resumen de archivos modificados, scripts SQL ejecutados o pendientes, políticas configuradas y pruebas realizadas.

**Resultado esperado:** un sistema de publicación editorial integrado con Supabase, fácil de utilizar para personas no técnicas, con artículos en Markdown, slugs SEO, imágenes y videos insertables mediante controles visuales, y continuidad de las páginas y funciones que ya existen en El General Legacy.
