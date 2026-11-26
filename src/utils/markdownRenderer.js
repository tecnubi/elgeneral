import { marked } from 'marked';
import DOMPurify from 'dompurify';

/**
 * Configurar marked con opciones seguras y modernas
 */
marked.setOptions({
  gfm: true,
  breaks: true,
});

/**
 * Extrae texto plano limpio sin sintaxis Markdown ni marcadores para SEO / extractos
 * @param {string} text - Contenido en Markdown
 * @param {number} [maxLength=150] - Longitud máxima
 * @returns {string} - Texto limpio en una sola línea
 */
export function stripMarkdown(text, maxLength = 150) {
  if (!text) return '';

  let clean = text
    // Remover marcadores de medios {{media:UUID}}
    .replace(/\{\{media:[a-f0-9-]+\}\}/gi, '')
    // Remover encabezados (# Header)
    .replace(/^#{1,6}\s+/gm, '')
    // Remover imágenes y enlaces: ![alt](url) -> alt, [text](url) -> text
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    // Remover negrita, cursiva, tachado (**bold**, *italic*, ~~strike~~)
    .replace(/(\*\*|__)(.*?)\1/g, '$2')
    .replace(/(\*|_)(.*?)\1/g, '$2')
    .replace(/~~(.*?)~~/g, '$1')
    // Remover citas y bloques de código
    .replace(/^\s*>\s+/gm, '')
    .replace(/```[\s\S]*?```/g, '')
    .replace(/`([^`]+)`/g, '$1')
    // Remover viñetas
    .replace(/^\s*[-*+]\s+/gm, '')
    .replace(/^\s*\d+\.\s+/gm, '')
    // Remover saltos de línea y espacios duplicados
    .replace(/\s+/g, ' ')
    .trim();

  if (maxLength && clean.length > maxLength) {
    clean = clean.slice(0, maxLength).trim() + '...';
  }

  return clean;
}

/**
 * Obtiene la URL pública de una imagen en Supabase Storage
 * @param {string} storagePath - Ruta del archivo en el bucket
 * @param {string} [supabaseUrl] - URL base de Supabase
 * @returns {string}
 */
export function getStoragePublicUrl(storagePath, supabaseUrl = '') {
  if (!storagePath) return '';
  if (storagePath.startsWith('http://') || storagePath.startsWith('https://')) {
    return storagePath;
  }
  const base = (supabaseUrl || import.meta.env.VITE_SUPABASE_URL || 'https://qimbusappaugxdldahym.supabase.co').replace(/\/+$/, '');
  const cleanPath = storagePath.replace(/^\/+/, '');
  return `${base}/storage/v1/object/public/blog-media/${cleanPath}`;
}

/**
 * Genera el HTML seguro para un recurso multimedia
 * @param {Object} media - Objeto de article_media
 * @param {string} [supabaseUrl] - URL de Supabase para armar ruta pública
 * @returns {string} - Código HTML seguro
 */
export function renderMediaItem(media, supabaseUrl = '') {
  if (!media) return '';

  const alt = DOMPurify.sanitize(media.alt_text || media.name || 'Recurso del artículo');
  const caption = media.caption ? DOMPurify.sanitize(media.caption) : '';

  if (media.media_type === 'image') {
    const src = getStoragePublicUrl(media.storage_path, supabaseUrl);
    return `
      <figure class="art-media-figure">
        <img src="${src}" alt="${alt}" loading="lazy" class="art-media-img" />
        ${caption ? `<figcaption class="art-media-caption">${caption}</figcaption>` : ''}
      </figure>
    `.trim();
  }

  if (media.media_type === 'youtube') {
    const rawId = (media.youtube_id || '').trim();
    // Validar formato estricto del ID de YouTube (11 caracteres alfanuméricos con - y _)
    if (!/^[a-zA-Z0-9_-]{11}$/.test(rawId)) {
      return '';
    }
    const title = DOMPurify.sanitize(media.name || 'Video de YouTube');
    return `
      <div class="art-media-video-wrapper">
        <div class="art-video-container">
          <iframe
            src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(rawId)}"
            title="${title}"
            frameborder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowfullscreen
            loading="lazy">
          </iframe>
        </div>
        ${caption ? `<p class="art-media-caption">${caption}</p>` : ''}
      </div>
    `.trim();
  }

  return '';
}

/**
 * Renderiza Markdown seguro y resuelve los marcadores {{media:UUID}}
 * @param {string} markdown - Contenido en Markdown
 * @param {Array<Object>} [mediaList=[]] - Lista de recursos de article_media
 * @param {string} [supabaseUrl=''] - URL de Supabase
 * @returns {string} - HTML sanitizado listo para insertar
 */
export function renderMarkdownWithMedia(markdown, mediaList = [], supabaseUrl = '') {
  if (!markdown) return '';

  // 1. Mapear medios por su ID (UUID)
  const mediaMap = new Map();
  if (Array.isArray(mediaList)) {
    for (const item of mediaList) {
      if (item && item.id) {
        mediaMap.set(item.id.toLowerCase(), item);
      }
    }
  }

  // 2. Reemplazar marcadores {{media:UUID}} por bloques HTML delimitados
  // Nota: Dejamos líneas en blanco alrededor para que marked los interprete como bloques HTML separados
  const processedMarkdown = markdown.replace(/\{\{media:([a-f0-9-]+)\}\}/gi, (match, rawUuid) => {
    const uuid = rawUuid.toLowerCase();
    const mediaItem = mediaMap.get(uuid);
    if (!mediaItem) {
      // Si el recurso no pertenece al artículo o no existe, se omite limpiamente
      return '';
    }
    const htmlBlock = renderMediaItem(mediaItem, supabaseUrl);
    return `\n\n${htmlBlock}\n\n`;
  });

  // 3. Convertir Markdown a HTML con marked
  const rawHtml = marked.parse(processedMarkdown);

  // 4. Sanitizar con DOMPurify permitiendo solo tags y atributos seguros
  const sanitizedHtml = DOMPurify.sanitize(rawHtml, {
    ALLOWED_TAGS: [
      'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
      'p', 'a', 'b', 'strong', 'i', 'em', 'del', 's', 'strike',
      'ul', 'ol', 'li', 'blockquote', 'code', 'pre', 'hr', 'br',
      'figure', 'figcaption', 'img', 'div', 'iframe', 'span',
      'table', 'thead', 'tbody', 'tr', 'th', 'td'
    ],
    ALLOWED_ATTR: [
      'href', 'target', 'rel', 'title', 'alt', 'src', 'loading',
      'class', 'id', 'frameborder', 'allow', 'allowfullscreen',
      'width', 'height'
    ],
    ALLOWED_URI_REGEXP: /^(?:(?:https?|mailto):|[^a-z]|[a-z+.\-]+(?:[^a-z+.\-:]|$))/i,
  });

  // 5. Hook extra de seguridad: asegurar que todo iframe apunte únicamente a YouTube seguro
  const tempDiv = document.createElement('div');
  tempDiv.innerHTML = sanitizedHtml;
  const iframes = tempDiv.querySelectorAll('iframe');
  iframes.forEach((iframe) => {
    const src = iframe.getAttribute('src') || '';
    if (!src.startsWith('https://www.youtube-nocookie.com/embed/')) {
      iframe.remove();
    }
  });

  // Asegurar que los links externos tengan rel="noopener noreferrer" y target="_blank"
  const links = tempDiv.querySelectorAll('a');
  links.forEach((a) => {
    const href = a.getAttribute('href') || '';
    if (href.startsWith('http://') || href.startsWith('https://')) {
      a.setAttribute('target', '_blank');
      a.setAttribute('rel', 'noopener noreferrer');
    }
  });

  return tempDiv.innerHTML;
}
