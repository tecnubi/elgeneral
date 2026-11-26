# Blueprint: Módulo de Historias "El General Legacy"

## 1. Visión General
Módulo interactivo para centralizar anécdotas de fans de "El General". El sistema consta de dos entornos independientes conectados a una base de datos centralizada en **Supabase**.
El sistema se divide en tres componentes principales: la Experiencia de Usuario (Landing), el Sistema de Captura (Formulario) y el Centro de Control (Admin)


Conversación con Gemini
Ahora necesito una descripción completa con código Markdown, el código no la vista en HTML

Crea ahora el resumen de todo el proyecto, para poder aplicarlo desde un editor de código

Para que puedas abordar este proyecto de manera ordenada, he consolidado todo el plan técnico en un "Blueprint del Proyecto: El General Legacy - Módulo de Historias". Puedes copiar este resumen en un archivo README.md o PROYECTO.md dentro de tu repositorio para tener una guía clara.

Proyecto: "Historias con el General" - Blueprint Técnico
1. Objetivo
Desarrollar un módulo interactivo para elgenerallegacy.com que permita a los usuarios compartir anécdotas, fotos y videos, con un sistema de moderación administrativo y automatización de datos hacia Google Sheets.

2. Stack Tecnológico
Frontend: React, Tailwind CSS, Framer Motion (animaciones), React Hook Form, Zod (validación).

Backend/DB: Supabase (PostgreSQL, Storage, RLS, Auth).

Orquestador: n8n (Webhooks, Google Sheets API).

Seguridad: Cloudflare Turnstile (Captcha).

3. Estructura de Base de Datos (Supabase SQL)
SQL
-- Ejecutar en el SQL Editor de Supabase
create table public.anecdotas (
  id uuid default uuid_generate_v4() primary key,
  created_at timestamp with time zone default timezone('utc'::text, now()),
  nombre text not null,
  email text not null,
  pais text,
  telefono text,
  mensaje text not null,
  ip_address text,
  media_urls jsonb default '[]',
  estado text default 'pendiente' check (estado in ('pendiente', 'aprobado', 'rechazado')),
  exportado boolean default false
);

-- Habilitar RLS
alter table public.anecdotas enable row level security;

-- Política de inserción (público)
create policy "Insert anecdotas" on public.anecdotas for insert with check (true);

-- Política de gestión (solo admin)
create policy "Admin access" on public.anecdotas for all to authenticated using (true);
4. Arquitectura de Front-End
Página de Envío (/compartir):

Formulario con useForm.

Subida a Supabase Storage (Bucket: anecdotas_media).

Captcha integrado.

Mural Principal (/historias):

Capa 1 (Fondo): VaultBackground (Grid estático, miniaturas).

Capa 2 (Activa): FeatureGrid (Cards detalladas en tiempo real).

Timer: Hook useEffect que consulta cada 10s:
SELECT * FROM anecdotas WHERE estado = 'aprobado' ORDER BY random() LIMIT 8;

5. Panel de Administrador (/admin)
Protección: Login vía supabase.auth.

Vistas:

Tab: Pendientes (Acción: Aprobar/Rechazar).

Tab: Aprobadas (Acción: Ver/Eliminar).

Tab: Rechazadas (Acción: Historial).

Webhook: Al presionar "Aprobar", invocar:
fetch('TU_URL_WEBHOOK_N8N', { method: 'POST', body: JSON.stringify(data) })

6. Automatización (n8n Workflow)
Webhook: Recibe el JSON de la anécdota aprobada.

Google Sheets: Nodo "Append Row" (mapea: nombre, fecha, mensaje, link de media).

Supabase Update: Nodo "Update" para marcar exportado = true en la tabla anecdotas.

7. Checklist de Implementación
[ ] Fase 1 (DB): Ejecutar SQL y crear Bucket en Supabase.

[ ] Fase 2 (Storage): Configurar políticas de RLS para anecdotas_media.

[ ] Fase 3 (Admin): Crear página de Login y tabla de gestión.

[ ] Fase 4 (Landing): Diseñar Grid doble (Fondo + Activo) con el efecto de 10s.

[ ] Fase 5 (Form): Implementar lógica de subida multi-archivo y formulario con Zod.

[ ] Fase 6 (n8n): Configurar el flujo de exportación automática.

Notas para el desarrollador:
Seguridad: No olvides configurar las variables de entorno (SUPABASE_URL, SUPABASE_ANON_KEY) en tu archivo .env.

Performance: Usa las funciones de transformación de imágenes de Supabase (?width=300&height=300&resize=cover) para la cuadrícula de fondo, esto evitará que la página pese demasiado.

¿Quieres que procedamos con el código específico de algún componente (por ejemplo, la lógica del setInterval de 10 segundos en React o la configuración del nodo en n8n)?

Un punto importante, actualmente hay un index html corriendo con la página web, la cual usa un proyecto con vite, css, y javascript. No usa react, es decir, la galería, o sección de "Historia con el General" debería usar solamente javascript, lo que usará react es el panel administrador,

Entendido. Ese es un cambio clave: la Landing Page actual es un proyecto estático (Vite + Vanilla JS/CSS), mientras que el Admin Panel será una aplicación separada (React).

Esto es, de hecho, más sencillo y performante para la Landing, ya que no cargarás toda la librería de React para la sección de historias.

Aquí tienes cómo adaptar la estructura del proyecto para que la sección de "Historias" funcione con Vanilla JavaScript y Fetch API conectándose directamente a tu base de datos Supabase:

1. La integración en el index.html (Landing Page)
En tu proyecto actual de Vite (Vanilla), solo necesitas el cliente de Supabase para hacer consultas directas.

Instalación:
En tu proyecto actual (donde tienes el index.html):

Bash
npm install @supabase/supabase-js
Código JS para el "Grid Activo" (en tu archivo main.js o historias.js):
Esta es la lógica para el timer de 10 segundos y el grid:

JavaScript
import { createClient } from '@supabase/supabase-js';

const supabase = createClient('TU_URL', 'TU_ANON_KEY');

async function fetchAprobadas() {
  const { data, error } = await supabase
    .from('anecdotas')
    .select('*')
    .eq('estado', 'aprobado')
    .order('created_at', { ascending: false })
    .limit(8);

  if (data) renderGrid(data);
}

function renderGrid(historias) {
  const grid = document.getElementById('feature-grid');
  grid.innerHTML = historias.map(h => `
    <div class="card">
      <h3>${h.nombre}</h3>
      <p>${h.mensaje}</p>
      <button onclick="verDetalle('${h.id}')">VER</button>
    </div>
  `).join('');
}

// Timer de 10 segundos
setInterval(fetchAprobadas, 10000);
2. Estructura de Proyecto Separada
Para mantener el orden, te sugiero esta estructura de carpetas en tu repositorio:

Plaintext
/el-general-legacy-project
├── /landing-page        <-- Tu proyecto actual (Vite + Vanilla JS)
│   ├── index.html
│   ├── /src
│   │   ├── main.js
│   │   └── historias.js <-- Lógica de la galería
│   └── package.json
├── /admin-panel         <-- Tu nuevo proyecto (React + Vite)
│   ├── /src
│   │   ├── /components
│   │   └── /pages
│   └── package.json
└── README.md
3. Diferencias Clave en el Frontend
Landing Page (Vanilla JS):

Acceso: Solo lectura (SELECT) y escritura (INSERT en el formulario).

Estilos: CSS puro o Tailwind (si lo usas en el proyecto actual).

Animación: Usa CSS Keyframes (ej. fade-in) en lugar de Framer Motion, es más que suficiente para el efecto de refresco cada 10s.

Admin Panel (React):

Acceso: Lectura y Escritura (SELECT, UPDATE, DELETE).

Estado: Usa react-query o useEffect para manejar el estado de las historias pendientes.

UI: Puedes usar librerías como shadcn/ui o Tailwind UI para que el panel luzca ultra profesional sin esforzarte mucho en el diseño.

4. ¿Cómo conectar ambas partes con Supabase?
Como ambos proyectos comparten la misma base de datos de Supabase, la magia ocurre sola:

Un usuario envía su historia desde el formulario en la Landing Page.

La fila aparece automáticamente en tu Admin Panel en la pestaña de "Pendientes" (gracias a que es la misma tabla en la nube).

Tú apruebas la historia en el Admin Panel.

La Landing Page (que refresca cada 10s) detecta que ahora hay una historia aprobada nueva y la muestra en el grid automáticamente.

¿Qué te falta por definir?
Como ya tenemos la arquitectura definida (Landing estática + Admin React), lo único que queda es asegurar que el formulario de la Landing Page tenga las mismas reglas de validación que el Admin.

¿Te gustaría que te ayude con el código HTML/CSS para la tarjeta de la Landing Page (para que combine con tu diseño) o prefieres empezar con la configuración del Admin Panel en React?

No, solo necesito crear todos los requerimientos y resumen del proyecto bien especificado en cada detalle, en código MD

Aquí tienes la especificación técnica completa del proyecto "El General Legacy - Módulo de Historias". Este documento está estructurado para servir como guía de implementación maestra, dividiendo claramente el entorno estático (Landing) del dinámico (Admin).

Markdown
# Blueprint: Módulo de Historias "El General Legacy"

## 1. Visión General
Módulo interactivo para centralizar anécdotas de fans de "El General". El sistema consta de dos entornos independientes conectados a una base de datos centralizada en **Supabase**.

---

## 2. Infraestructura de Backend (Supabase)
### Esquema de Datos (`public.anecdotas`)
* `id` (UUID, PK)
* `created_at` (Timestamp)
* `nombre`, `email`, `pais`, `telefono` (TEXT)
* `mensaje` (TEXT)
* `ip_address` (TEXT)
* `media_urls` (JSONB) - Almacena las rutas del bucket.
* `estado` (TEXT: 'pendiente', 'aprobado', 'rechazado')
* `exportado` (BOOLEAN) - Flag para automatización.

### Almacenamiento
* **Bucket**: `anecdotas_media` (Configurado para almacenamiento público/privado según política RLS).

---

## 3. Entorno A: Landing Page (Proyecto Estático - Vite/Vanilla JS)
### Objetivo
Mostrar las historias aprobadas y capturar nuevas contribuciones.

### Componentes de Interfaz
1. **Grid de Fondo (VaultBackground)**: 
   - Renderizado con grid CSS puro. 
   - Estilo: Tarjetas pequeñas, escala de grises, opacidad baja. 
   - Función: Decorativa y de volumen.
2. **Grid Principal (FeatureGrid)**: 
   - Contenedor de ancho completo.
   - Refresh automático: `setInterval(fetch, 10000)` para actualizar tarjetas.
   - Animación: CSS `@keyframes fade-in`.
3. **Formulario de Registro**:
   - Campos: Nombre, Email, País, Teléfono, Mensaje (área de texto).
   - Input tipo `file` (máx 5 archivos).
   - **Captcha**: Integración con Cloudflare Turnstile.

### Lógica
- Uso de `supabase-js` para consultas `SELECT` (limit 8) y `INSERT` (formulario).
- Lazy loading para imágenes/videos (usando atributos nativos `loading="lazy"`).

---

## 4. Entorno B: Panel de Administración (Proyecto React/Vite)
### Objetivo
Gestión centralizada de moderación de contenido.

### Características
- **Autenticación**: Login protegido con `Supabase Auth`.
- **Dashboard**:
  - **Tab Pendientes**: Tabla con botones para [APROBAR] / [RECHAZAR].
  - **Tab Aprobadas/Rechazadas**: Historial de gestión.
- **Acción de Aprobación**:
  - Al hacer click en "Aprobar", se dispara un `UPDATE` en la tabla `anecdotas`.
  - Envío automático de Webhook hacia **n8n**.

---

## 5. Automatización y Orquestación (n8n)
### Flujo de Trabajo
1. **Trigger**: Recepción de Webhook desde Panel Admin.
2. **Nodo Google Sheets**: 
   - Mapeo de campos: `Nombre`, `Fecha`, `Mensaje`, `Media_URL`.
   - Acción: `Append Row`.
3. **Nodo Supabase (Post-export)**:
   - Acción: `Update`.
   - Lógica: `SET exportado = true` donde `id = record_id`.

---

## 6. Checklist de Desarrollo
- [ ] **DB Setup**: Ejecutar script SQL de creación de tabla y políticas RLS.
- [ ] **Storage**: Crear bucket y definir políticas de acceso.
- [ ] **Landing**: Implementar el Grid doble (Fondo + Activo) con `fetch` periódico.
- [ ] **Formulario**: Configurar validación de archivos y subida directa a bucket.
- [ ] **Admin**: Desarrollar CRUD básico en React protegido por Auth.
- [ ] **n8n**: Configurar workflow de exportación a Google Sheets.
Este documento detalla todas las capas del sistema. Con esto, cualquier editor de código te permitirá gestionar los archivos del proyecto de forma aislada pero coherente bajo la misma infraestructura de datos.

Puedes diseñar como quedaria el formulario en una página aparte? siguiendo los estilos de la página landing page?

Para que el formulario sea una extensión natural de la experiencia de elgenerallegacy.com, debe mantener el contraste de lujo (negro profundo + acentos dorados) y la limpieza visual que ya tiene tu página.

Aquí tienes la propuesta de diseño para la página /compartir.

Estructura del Formulario (Diseño UI)
Fondo: Color #0A0A0A.

Contenedor (Card Central): Un panel de max-width: 600px con un borde dorado muy fino (border: 1px solid #C5A059) y un background apenas más claro que el fondo para crear profundidad (#121212).

Tipografía: Usaremos la misma jerarquía que en Web-El-General.jpg para los títulos.

Código Estructurado (HTML + CSS)
Este código está diseñado para que lo integres en tu proyecto Vite actual.

HTML (compartir.html)
HTML
<section class="form-container">
  <div class="form-header">
    <h1>COMPARTE TU HISTORIA</h1>
    <p>Sé parte del legado oficial de El General.</p>
  </div>

  <form id="anecdotasForm">
    <div class="form-group">
      <input type="text" placeholder="Nombre completo" required>
      <input type="email" placeholder="Correo electrónico" required>
    </div>
    
    <div class="form-group">
      <input type="text" placeholder="País">
      <input type="tel" placeholder="Teléfono">
    </div>

    <textarea placeholder="Cuéntanos tu anécdota..." rows="5" required></textarea>

    <div class="file-upload">
      <label>Adjuntar fotos o videos (Máx 5):</label>
      <input type="file" multiple accept="image/*,video/*">
    </div>

    <div id="captcha-container"><!-- Aquí va Cloudflare Turnstile --></div>

    <button type="submit" class="gold-button">ENVIAR HISTORIA</button>
  </form>
</section>
CSS (Estilos para main.css)
CSS
.form-container {
  background-color: #0A0A0A;
  padding: 50px 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.form-header h1 {
  color: #FFFFFF;
  font-family: 'TuFuentePrincipal', sans-serif;
  letter-spacing: 2px;
}

#anecdotasForm {
  width: 100%;
  max-width: 600px;
  border: 1px solid #C5A059; /* El toque dorado */
  padding: 30px;
  background: #121212;
}

.form-group {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 15px;
  margin-bottom: 15px;
}

input, textarea {
  width: 100%;
  background: #000;
  border: 1px solid #333;
  color: #fff;
  padding: 12px;
  margin-bottom: 10px;
}

.gold-button {
  background: #C5A059;
  color: #000;
  font-weight: bold;
  padding: 15px;
  width: 100%;
  border: none;
  cursor: pointer;
  transition: 0.3s;
}

.gold-button:hover {
  background: #E5B059;
}
Detalles de la Experiencia de Usuario (UX)
Feedback Visual: Al hacer clic en "ENVIAR", el botón debe cambiar a un estado de loading (spinner) mientras el archivo se sube a Supabase Storage. Es vital que el usuario sepa que está ocurriendo algo.

Validación en tiempo real: Usa Zod en tu JS para validar que el email sea correcto y que el número de archivos no exceda los 5, enviando alertas de error en color dorado si hay problemas.

Confirmación: Al finalizar, no redirecciones a otra página. Muestra un mensaje elegante dentro de la misma card: "¡Gracias por ser parte del legado! Tu historia será revisada por nuestro equipo."

¿Te gustaría que te ayude a redactar el script de JavaScript para manejar el evento submit y la lógica de subida de archivos al storage de Supabase?

Quiero que generes una imagen de como quedaria este formulario

Creemos que quizás nos hemos equivocado. Si buscas una imagen, vuelve a intentarlo con "Crear imagen" habilitado en la barra de chat.

Crear imagen del formulario

Creemos que quizás nos hemos equivocado. Si buscas una imagen, vuelve a intentarlo con "Crear imagen" habilitado en la barra de chat.

Describe el formulario para crear esa imagen

Para que la herramienta de generación de imágenes pueda crear una representación fiel del formulario que diseñamos, puedes utilizar el siguiente prompt (descripción técnica detallada).

Cópialo y pégalo en el generador de imágenes:

Prompt:
"Professional UI/UX design of a web form page titled 'COMPARTE TU HISTORIA' for 'El General Legacy'. The form is centered on a deep black background (#0A0A0A). The form container has a thin, elegant gold border (#C5A059) and a dark charcoal background (#121212). It includes input fields for 'Nombre completo', 'Correo electrónico', 'País', 'Teléfono', and a large text area for the anecdote. At the bottom, a prominent, solid gold button says 'ENVIAR HISTORIA'. The overall aesthetic is premium, luxury, minimalist, and cinematic, consistent with a high-end music legacy brand. Cinematic lighting, high resolution, 8k, modern web design style."

Detalles que hacen que este formulario luzca profesional:
Jerarquía Tipográfica: La imagen debería mostrar el título "COMPARTE TU HISTORIA" en una fuente sans-serif elegante, con un ligero espaciado entre letras (letter-spacing) para darle ese toque premium de marca de lujo.

Contraste (Dark Mode): Al usar el #0A0A0A como base y el dorado #C5A059 como acento, el formulario no parece una página web común, sino una pieza de contenido oficial de "El General".

Minimalismo: He incluido la instrucción de que los campos sean minimalistas. En el diseño de formularios modernos, menos es más: bordes finos, buena separación (espacio en blanco o padding) y un botón de llamada a la acción (CTA) que destaque claramente por su color dorado.

Si generas la imagen con este prompt, obtendrás una vista previa muy cercana a lo que un desarrollador front-end debería implementar. ¿Necesitas que ajuste algún elemento de este diseño o prefieres que nos enfoquemos en otra parte del flujo?

Si ese esa es la portada del home de la web, como quedaria el formulario? crea la imagen

Creemos que quizás nos hemos equivocado. Si buscas una imagen, vuelve a intentarlo con "Crear imagen" habilitado en la barra de chat.

Describeme el formulario, los campos requeridos, botones, todos los detalles

Para que el formulario de "Historias con El General" sea coherente con la identidad visual de la web (oscura, minimalista y premium), he diseñado la estructura técnica y visual detallada.

Descripción del Formulario: "Tu Historia con el General"
El formulario está diseñado para ser una experiencia guiada, no un bloque de texto plano. Se divide en secciones lógicas para que el usuario no se sienta abrumado.

1. Estructura y Campos (Requeridos y Opcionales)
Campo	Tipo	Requerido	Propósito
Nombre Completo	text	Sí	Identificación del autor de la anécdota.
Correo Electrónico	email	Sí	Contacto para notificaciones de "Legacy".
País	select	No	Ubicación del fan (datos estadísticos).
Teléfono	tel	No	Opcional para comunicación directa.
Anécdota	textarea	Sí	Espacio central para el relato (limitar a 1000 caracteres).
Archivos	file	Sí	Selector múltiple (máx 5 fotos/videos, formato image/*, video/*).
2. Elementos de Interacción y UX
Indicador de Carga: Al subir archivos, el sistema debe mostrar una barra de progreso que cambie de color (de un gris oscuro a dorado) conforme se completan las subidas al Storage de Supabase.

Captcha: Implementaremos Cloudflare Turnstile justo antes del botón de envío. Es una cajita invisible o un check simple que no interrumpe el flujo, garantizando que no recibas spam.

Botón de Envío ("ENVIAR HISTORIA"):

Estado normal: Color dorado (#C5A059), texto negro.

Estado de carga: Texto "ENVIANDO..." y un spinner elegante.

Estado deshabilitado: Si el formulario no es válido, el botón permanece con baja opacidad.

Validación: Cada campo debe mostrar un mensaje de error pequeño en color ámbar o rojo suave si el dato es incorrecto (ej: formato de correo inválido).

3. Detalles de Diseño Visual (Especificaciones para el programador)
Fondo del Contenedor: Un color negro mate profundo #0A0A0A.

Bordes: El formulario estará contenido dentro de un wrapper con un border: 1px solid #C5A059 (dorado) para dar esa sensación de "marco de colección".

Input Fields:

Fondo de los inputs: #121212.

Borde al hacer focus: Color dorado brillante.

Texto del placeholder: Un gris suave #666 para no distraer.

Tipografía: Usar la fuente corporativa de la web en negrita para las etiquetas (labels) y una fuente sans-serif legible para el texto de entrada.

4. Flujo de Envío (Lógica del código)
Validación: Al presionar "ENVIAR", el script valida que existan al menos 1 archivo y que el texto no esté vacío.

Upload: Primero, los archivos se envían al bucket de Supabase Storage.

Registro: Una vez obtenidos los publicUrl de los archivos, se ejecuta el INSERT en la tabla anecdotas con el estado inicial pendiente.

Confirmación: El formulario se oculta con una transición suave (fadeOut) y aparece un mensaje de agradecimiento:

"¡Tu historia ha sido recibida! Nuestro equipo de archivo la revisará para incorporarla al legado de El General. Mantente atento a nuestras noticias."

¿Quieres que te redacte el script específico en JavaScript (Vanilla) que maneja este flujo de subida y envío, para que puedas copiarlo y pegarlo en tu proyecto actual?

Podrías detallarme en que consiste este módulo de anecdotas? En el front end haremos una galería, que tendrá unas cards que se irán actualizando con intervalos de tiempo, en el fondo se verán en miniaturas todas las cards sobre una capa con transparencia dorada, haciendo el efecto que las cards del fondo tienen una profundidad hacia atrás, y que varias de esas cards se vienen hacia adelante. El formulario que va en un html aparte, el panel o dashboard administrador. Dame todos los detalles de forma estructurada

Este módulo, denominado "Historias con el General", es una herramienta de engagement diseñada para centralizar, preservar y exponer el legado emocional de los fans de Edgardo Franco, "El General".

El sistema se divide en tres componentes principales: la Experiencia de Usuario (Landing), el Sistema de Captura (Formulario) y el Centro de Control (Admin).

1. Front-End: La Galería "Historias con El General"
La interfaz es el punto de encuentro entre el legado histórico y el contenido generado por el usuario. La misma va a ir despues de la sección home "hero-section" y antes de la sección "transicion-1"

Efecto Visual de "Bóveda Dinámica":

Capa de Fondo (VaultBackground): Una retícula de alta densidad que muestra miniaturas de todas las anécdotas almacenadas. Se aplica una capa con transparencia dorada y efectos de desenfoque para simular profundidad.

Capa Activa (FeatureGrid): Superpuesta al fondo, muestra un conjunto de anécdotas seleccionadas (cards de ancho completo o formato responsivo).

Dinámica de Actualización: Mediante un setInterval (10 segundos), el sistema consulta a la base de datos para rotar las historias destacadas en la capa activa sin necesidad de recargar la página, creando una experiencia interactiva y viva.

Interactividad: Las tarjetas (cards) son interactivas; al hacer clic, se despliegan en un modal para visualizar la historia completa, fotos y videos en alta resolución.

Existirá una paginación de botones para que el usuario permita ver mas cards o pasar a las cards anteriores

2. Sistema de Captura: Formulario de Envío
Es la puerta de entrada para que los fans formen parte del archivo histórico.

Interfaz: Ubicado en un archivo anecdota.html independiente dentro del ecosistema del sitio, manteniendo el diseño de lujo (negro mate con acentos dorados).

Campos Requeridos: Nombre completo, correo electrónico (para suscripción a noticias/eventos), país, teléfono, anécdota y selector de hasta 5 archivos multimedia.

Seguridad: Integración de un sistema Captcha para prevenir el envío de spam o contenido automatizado.

Validación: Uso de validaciones front-end (Zod) para asegurar que la calidad de la información enviada sea óptima antes de su procesamiento.

3. Panel de Administración (Dashboard)
Es el centro de moderación donde el administrador gestiona la reputación y calidad del contenido.

Tecnología: Desarrollado en React para mayor robustez en la gestión de estados.

Funcionalidad:

Moderación: Listado clasificado en "Pendientes de aprobar", "Aprobadas" y "Rechazadas".

Seguridad: Acceso restringido protegido por la capa de autenticación de Supabase Auth.

Gestión: Botones de acción rápida para aprobar o rechazar historias.

4. Backend y Automatización (Arquitectura invisible)
El motor que permite que todo fluya sin intervención manual constante.

Almacenamiento (Supabase): Base de datos PostgreSQL para almacenar los datos (incluyendo la IP del usuario por seguridad) y Storage para los archivos multimedia.

---

## 2. Infraestructura de Backend (Supabase)
### Esquema de Datos (`public.anecdotas`)
* `id` (UUID, PK)
* `created_at` (Timestamp)
* `nombre`, `email`, `pais`, `telefono` (TEXT)
* `mensaje` (TEXT)
* `ip_address` (TEXT)
* `media_urls` (JSONB) - Almacena las rutas del bucket.
* `estado` (TEXT: 'pendiente', 'aprobado', 'rechazado')
* `exportado` (BOOLEAN) - Flag para automatización.

### Almacenamiento
* **Bucket**: `anecdotas_media` (Configurado para almacenamiento público/privado según política RLS).

---

## 3. Entorno A: Landing Page (Proyecto Estático - Vite/Vanilla JS)
### Objetivo
Mostrar las historias aprobadas y capturar nuevas contribuciones.

### Componentes de Interfaz
1. **Grid de Fondo (VaultBackground)**: 
   - Renderizado con grid CSS puro. 
   - Estilo: Tarjetas pequeñas, escala de grises, opacidad baja. 
   - Función: Decorativa y de volumen.
   - El ejemplo de la imagen de como debería quedar el grid de fondo lo podemos ver en "./public/anecdotas-fondo.jpg"

2. **Grid Principal (FeatureGrid)**: 
   - Contenedor de ancho completo.
   - Refresh automático: `setInterval(fetch, 10000)` para actualizar tarjetas.
   - Animación: CSS `@keyframes fade-in`.
   - El ejemplo de la imagen de como debería quedar el grid principal de cards lo podemos ver en "./public/anecdotas-cards.jpg"
3. **Formulario de Registro**:
   - Campos: Nombre, Email, País, Teléfono, Mensaje (área de texto).
   - Input tipo `file` (máx 5 archivos).
   - **Captcha**: Integración con Cloudflare Turnstile.
   - El ejemplo de la imagen de como debería quedar el formulario lo podemos ver en "./public/formulario-anecdotas.jpg"

### Lógica
- Uso de `supabase-js` para consultas `SELECT` (limit 8) y `INSERT` (formulario).
- Lazy loading para imágenes/videos (usando atributos nativos `loading="lazy"`).

---

## 4. Entorno B: Panel de Administración (Proyecto React/Vite)
### Objetivo
Gestión centralizada de moderación de contenido.

### Características
- **Autenticación**: Login protegido con `Supabase Auth`.
- **Dashboard**:
  - **Tab Pendientes**: Tabla con botones para [APROBAR] / [RECHAZAR].
  - **Tab Aprobadas/Rechazadas**: Historial de gestión.
- **Acción de Aprobación**:
  - Al hacer click en "Aprobar", se dispara un `UPDATE` en la tabla `anecdotas`.
  - Envío automático de Webhook hacia **n8n**.

---

## 5. Automatización y Orquestación (n8n)
### Flujo de Trabajo
1. **Trigger**: Recepción de Webhook desde Panel Admin.
2. **Nodo Google Sheets**: 
   - Mapeo de campos: `Nombre`, `Fecha`, `Mensaje`, `Media_URL`.
   - Acción: `Append Row`.
3. **Nodo Supabase (Post-export)**:
   - Acción: `Update`.
   - Lógica: `SET exportado = true` donde `id = record_id`.

---

## 6. Checklist de Desarrollo
- [x] **DB Setup**: Ejecutar script SQL de creación de tabla y políticas RLS.
- [x] **Storage**: Crear bucket y definir políticas de acceso.
- [ ] **Admin**: Desarrollar CRUD básico en React protegido por Auth.
- [ ] **Landing**: Implementar el Grid doble (Fondo + Activo) con `fetch` periódico.
- [ ] **Formulario**: Configurar validación de archivos y subida directa a bucket.

