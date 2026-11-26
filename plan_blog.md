# PLAN NUEVO BLOG

Vamos a desarrollar una nueva pagina de "blog" que constará de las siguientes partes:

## 1. Sección "Blog / Noticias" dentro del index de la página principal:
Esta sección funcionará como un "gancho" visual para incentivar el tráfico hacia las noticias completas y mantener la página de inicio dinámica.

* Ubicación sugerida: Justo después de la sección de "Redes Sociales", para mantener al usuario enganchado con contenido fresco antes de que abandone el sitio.

Estructura del Bloque (Grid / Carrusel):

Cabecera de sección: Título grande .

Tarjetas de Artículos (Últimos 4 posts):

Imagen destacada: Formato horizontal (proporción 16:9), con efecto sutil de zoom al pasar el cursor (hover).

Metadatos: Fecha de publicación (ej. 20 de Agosto, 2026) y categoría o autor.

Título del artículo: Tipografía llamativa en negrita (máximo 2 líneas).

Extracto / Descripción corta: Un resumen de 2 o 3 líneas que invite a leer más.

Botón de acción ("Ver más" / "Leer artículo"): Estilo de botón secundario o enlace con flecha (→) que mantenga la consistencia con el resto de los CTAs de la web.

CTA inferior: Un botón centrado que diga "Ver todas las noticias" que dirija al archivo completo del blog.

Debe ser responsivo

Imagen de ejemplo de esta sección: "./public/blog/01-seccionblog.jpg"

## 2. Página del Blog (/blog o /noticias)

Esta será la página centralizada que albergará todo el historial de publicaciones. Debe ser intuitiva, rápida de navegar y muy visual.

Estructura de la Página:

Header: Arriba a la izquierda, logo "./public/logo_general.png", y arriba a la derecha botón "Ir a Página Principal"

Hero / Cabecera: Título principal de la página ("Blog y Noticias del Legado") con una textura de fondo oscura acorde a la estética del sitio.

Artículo Desticado (Featured Post):

Un banner superior de gran formato para el artículo más importante o reciente de la semana (ej. la mención de Don Francisco).

Ocupa el ancho principal o un diseño de dos columnas (imagen grande a la izquierda, texto y botón destacado a la derecha).

Barra de Herramientas y Filtros (Sticky en desktop si es posible):

Barra de Búsqueda: Campo de texto con icono de lupa ("Buscar historias, recuerdos...").

Filtros de Ordenamiento: Un menú desplegable (Dropdown) con opciones: Más recientes primero, Más antiguos primero, o Alfabéticamente (A-Z).

Grid de Artículos:

Una cuadrícula de 3 columnas (en escritorio) que muestra los demás artículos con el mismo formato de tarjeta de la página principal.

Paginación:

Botones limpios al pie de página: ← Anteriores | Página 1 de X | Siguientes →, o paginación numérica minimalista con el estilo visual de la web (tonos dorados o blancos sobre fondo oscuro).

La página debe ser responsiva

Diseño de ejemplo de esta página: "./public/blog/02-blog.jpg"

## 3. Página de Artículo Individual (/blog/[slug])
Esta vista debe priorizar la legibilidad, la inmersión histórica y la facilidad para compartir el contenido en redes sociales.

Estructura de la Página:

Migas de pan (Breadcrumbs): Inicio > Blog > [Título corto del artículo].

Cabecera del Artículo:

Título principal de la noticia (H1, tipografía grande y clara).

Bloque de metadatos: Fecha, Autor (ej. Equipo Editorial o El General Legacy) y tiempo estimado de lectura.

Imagen o Video Principal:

Recurso visual de gran impacto (la foto del recuerdo con Don Francisco, captura de pantalla del post original, etc.) con su respectivo pie de foto o fuente.

Cuerpo del Texto (Contenido):

Ancho de lectura optimizado (centrado y no demasiado ancho para facilitar la lectura, aprox. 65-75 caracteres por línea).

Uso de subtítulos (H2, H3) para separar secciones si el artículo es largo.

Párrafos espaciados generosamente.

Elementos multimedia incrustados: Si el artículo habla de un video de redes sociales, incluir el post incrustado (embed de Instagram, YouTube, etc.) para que se vea interactivo.

Sección de Compartir (Social Share):

Botones flotantes o fijos al final del artículo para compartir directamente en WhatsApp, Facebook, X (Twitter) o copiar enlace.

Navegación entre artículos:

Enlaces al pie que permitan pasar al "Artículo Anterior" o "Siguiente Artículo" para retener al usuario en el sitio web.

Página responsiva

Diseño de ejemplo de esta página: "./public/blog/03-articulo.jpg"

## 4. Ampliación de dashboard Admin

Actualmente tenemos un panel admin ./admin-panel donde gestionamos las anecdotas que suben los usuarios desde la página web, ahora vamos a crear un nuevo menú, para agregar los artículos del blog

## 5. Lineamientos de Diseño UI (Coherencia Visual)
Para que esta nueva sección no desentone con el resto de elgenerallegacy.com, se deben respetar las siguientes directrices:

Paleta de Colores: Mantener la base oscura (fondos negros o grises muy oscuros), acentos en blanco para los textos principales y tonos dorados/cálidos o de alto contraste para los botones y elementos activos (fieles a la identidad de "época dorada").

Tipografías: Conservar exactamente las mismas familias tipográficas que ya utiliza el sitio web para los títulos y textos de párrafo.

Animaciones y Transiciones: Transiciones suaves (fade-in o ligera elevación al pasar el mouse por las tarjetas) para mantener la sensación de modernidad y fluidez.

Diseño Responsivo (Mobile-First): Las tarjetas del blog deben apilarse en una sola columna en teléfonos móviles, asegurando que los botones de "Ver más" tengan un área de toque cómoda para los dedos.

# FASES


Fase 1: Arquitectura de Base de Datos y Migración de Datos (Supabase)
Antes de programar la interfaz, debemos estructurar las tablas en Supabase para soportar los campos requeridos y el archivo JSON de ejemplo (articulos_el_general.json), puedes ayudarme a generar todas las tablas, políticas de seguridad, todo lo relacionado con el supabase.

1.1. Creación de la Tabla articles en Supabase:

id: UUID (Primary Key, default gen_random_uuid()).

title: Text (Título del artículo).

slug: Text (Único, generado automáticamente a partir del título para las URLs amigables como /blog/la-mencion-de-don-francisco).

excerpt: Text (Descripción corta, con validación estricta de máximo 150 caracteres).

content: Text o JSON (Cuerpo completo del artículo, soportando formato enriquecido o bloques).

main_image_url: Text (URL de la foto principal almacenada en Supabase Storage).

media_gallery: JSON Array (URLs de archivos multimedia adicionales: fotos o videos de la galería del artículo).

published_date: Timestamp / Date (Fecha de publicación programada o real).

category: Text (Tipo de artículo: Historia, Legado, Anécdota, u otras categorías definidas).

author: Text (Nombre del editor o autor del artículo).

status: Text (Valores posibles: activo, inactivo).

is_featured: Boolean (Para marcar el artículo que aparecerá destacado en la parte superior de la página del blog).

created_at / updated_at: Timestamps automáticos.

1.2. Carga Inicial de Datos:

Crear un script de migración (o inserción directa a través del cliente de Supabase) para cargar los 4 artículos del archivo articulos_el_general.json.

Asegurar que uno de ellos quede marcado como is_featured = true para probar inmediatamente el diseño del artículo destacado.

1.3. Configuración de Supabase Storage:

Crear un Bucket público en Supabase Storage (ej. blog-media) para almacenar las imágenes principales y archivos multimedia que se suban desde el panel de administración.

Fase 2: Extensión del Panel de Administrador
Modificaremos el panel existente (que actualmente gestiona las anécdotas de usuarios con las vistas: Pendientes, Aprobadas, Rechazadas) para añadir la gestión completa de artículos.

2.1. Actualización del Menú de Navegación del Dashboard:

Mantener la sección de Anécdotas intacta.

Agregar una nueva sección principal en el menú: "Artículos / Blog".

Añadir los submenús correspondientes:

Activos (Listado de artículos publicados y visibles).

Inactivos (Borradores o artículos ocultos).

Destacado (Control rápido para ver o cambiar qué artículo está ocupando el banner principal).

Incorporar un botón destacado de acción rápida: "Crear Artículo".

2.2. Desarrollo de la Vista de Listado de Artículos:

Tabla o tarjetas en el panel que muestren la miniatura, título, categoría, fecha, autor y estado (activo/inactivo).

Acciones por cada artículo: Editar, Cambiar estado (Activar/Inactivar), Marcar como destacado y Eliminar.

2.3. Desarrollo del Formulario "Crear / Editar Artículo":

Título: Input de texto.

Descripción (Extracto): Textarea con un contador visual de caracteres en tiempo real (límite estricto de máx 150 caracteres).

Artículo (Contenido): Editor de texto enriquecido (o soporte para bloques/Markdown) para redactar la noticia completa.

Foto Principal: Selector de archivos con vista previa, con subida directa al bucket de Supabase Storage.

Archivos Multimedia: Subida múltiple para la galería de fotos o videos complementarios.

Fecha de Publicación: Selector de fecha (Date Picker).

Tipo / Categoría: Menú desplegable con las opciones: Historia, Legado, Anécdota.

Editor / Autor: Input de texto (con autocompletado del usuario logueado).

Botones de Acción: "Guardar como borrador (Inactivo)" y "Publicar (Activo)".

Fase 3: Desarrollo Front-End (Implementación de Vistas y Estilos)
Se implementarán las vistas basándose fielmente en los diseños aprobados (./public/blog/01-seccionblog.jpg, ./public/blog/02-blog.jpg, ./public/blog/03-articulo.jpg), respetando los estilos oscuros, tipografías doradas y la identidad visual de la web principal.

3.1. Sección Blog/Noticias en la Página Principal (Home):

Ruta de referencia visual: ./public/blog/01-seccionblog.jpg

Desarrollo:

Crear el componente contenedor con el título "NOTICIAS DEL LEGADO" y su bajada descriptiva.

Conectar la consulta a Supabase para obtener los últimos 4 artículos activos ordenados por fecha descendente.

Maquetar las tarjetas (Cards) con la imagen superior, metadatos (fecha y categoría), título, extracto y el botón "Leer artículo →".

Incluir el botón inferior "VER TODAS LAS NOTICIAS" que enlacé a la página general del blog.

3.2. Página del Blog (/blog):

Ruta de referencia visual: ./public/blog/02-blog.jpg

Desarrollo:

Diseñar el encabezado superior "Blog y Noticias del Legado".

Bloque Destacado: Consultar a Supabase el artículo marcado como is_featured = true y renderizarlo en el banner superior de gran formato con su respectivo botón "LEER ARTÍCULO DESTACADO".

Barra de Herramientas: Implementar la barra de búsqueda interactiva (filtrado por coincidencia en título o contenido) y el selector desplegable de ordenamiento ("Más recientes primero", "Más antiguos primero", etc.).

Grid de Artículos y Paginación: Mostrar el resto de los artículos activos en la cuadrícula de tarjetas, aplicando la lógica de paginación (Anteriores | Página 1 de X | Siguientes) conectada a la base de datos.

3.3. Página Dinámica por Cada Artículo (/blog/[slug]):

Ruta de referencia visual: ./public/blog/03-articulo.jpg

Desarrollo:

Configurar la ruta dinámica basada en el slug del artículo.

Crear las migas de pan (Inicio > Blog > [Título del Artículo]).

Maquetar la cabecera con el título principal (H1), fecha, autor y tiempo estimado de lectura.

Renderizar la foto principal con su respectivo pie de foto.

Maquetar el cuerpo del artículo con tipografía y espaciados optimizados para lectura, incluyendo soporte para incrustar elementos multimedia o publicaciones de redes sociales (como se observa en el diseño).

Añadir la barra de botones sociales (WhatsApp, Facebook, X Twitter, Copiar enlace) con funcionalidad real de share.

Implementar la sección inferior de navegación entre artículos ("Artículo Anterior" y "Siguiente Artículo") con sus respectivas miniaturas y títulos para retener al usuario.

Fase 4: Pruebas, Control de Calidad y Despliegue
4.1. Pruebas Funcionales:

Verificar que al crear un artículo en el panel admin con más de 150 caracteres en la descripción salte la validación.

Comprobar que las imágenes subidas se guarden correctamente en Supabase Storage y se rendericen en el front-end.

Validar el funcionamiento de los filtros de búsqueda y ordenamiento en la página de archivo del blog.

4.2. Pruebas de Diseño Responsivo (Mobile-First):

Garantizar que las tarjetas de la Home, el grid del blog y las páginas de lectura se adapten sin desbordamientos en teléfonos celulares y tablets.

4.3. Despliegue a Producción:

Subir cambios al repositorio y desplegar la versión final en el entorno de producción de la web de El General Legacy.