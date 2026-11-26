import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Helper to load .env if available
function loadEnv() {
  const envPath = path.resolve(__dirname, '../.env');
  if (fs.existsSync(envPath)) {
    const lines = fs.readFileSync(envPath, 'utf-8').split('\n');
    for (const line of lines) {
      const match = line.match(/^\s*([\w_]+)\s*=\s*(.*)?\s*$/);
      if (match) {
        const key = match[1];
        let val = match[2] || '';
        val = val.trim().replace(/^['"]|['"]$/g, '');
        if (!process.env[key]) {
          process.env[key] = val;
        }
      }
    }
  }
}

loadEnv();

const SUPABASE_URL = process.env.VITE_SUPABASE_URL || 'https://qimbusappaugxdldahym.supabase.co';
const SUPABASE_ANON = process.env.VITE_SUPABASE_ANON_KEY;

if (!SUPABASE_URL || !SUPABASE_ANON) {
  console.error('Error: Faltan las variables de entorno VITE_SUPABASE_URL o VITE_SUPABASE_ANON_KEY');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON);

function slugify(text) {
  return text
    .toString()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function createExcerpt(desc, maxLen = 150) {
  if (!desc) return '';
  const clean = desc.trim().replace(/\s+/g, ' ');
  if (clean.length <= maxLen) return clean;
  const truncated = clean.substring(0, maxLen - 3);
  const lastSpace = truncated.lastIndexOf(' ');
  return (lastSpace > 0 ? truncated.substring(0, lastSpace) : truncated) + '...';
}

async function seed() {
  console.log('Iniciando carga de artículos iniciales...');
  const jsonPath = path.resolve(__dirname, '../articulos_el_general.json');
  const rawData = fs.readFileSync(jsonPath, 'utf-8');
  const articlesData = JSON.parse(rawData);

  const categories = ['Historia', 'Legado', 'Lanzamiento', 'Historia'];
  const dates = [
    '2026-08-20T10:00:00Z',
    '2026-08-15T12:30:00Z',
    '2026-08-10T09:15:00Z',
    '2026-08-05T16:45:00Z'
  ];

  for (let i = 0; i < articlesData.length; i++) {
    const item = articlesData[i];
    const slug = slugify(item.titulo);
    const excerpt = createExcerpt(item.descripcion, 150);
    
    // Normalizar ruta de imagen para la web
    let mainImage = item.imagen_principal || '';
    if (mainImage.startsWith('./public/')) {
      mainImage = mainImage.replace('./public/', '/');
    } else if (mainImage.startsWith('public/')) {
      mainImage = mainImage.replace('public/', '/');
    }

    const payload = {
      title: item.titulo,
      slug: slug,
      excerpt: excerpt,
      description: item.descripcion || '',
      content: item.articulo,
      main_image_url: mainImage,
      sources: item.fuentes || '',
      media_gallery: item.fuentes ? [{ type: 'source', text: item.fuentes }] : [],
      published_date: dates[i] || new Date().toISOString(),
      category: categories[i] || 'Legado',
      author: item.editor || 'Redacción / Equipo El Legado',
      status: 'activo',
      is_featured: i === 0, // El primer artículo será el destacado inicial
    };

    console.log(`Guardando artículo ${i + 1}: "${payload.title.substring(0, 40)}..." (Slug: ${slug})`);

    // Comprobar si ya existe por slug
    const { data: existing } = await supabase
      .from('articles')
      .select('id')
      .eq('slug', slug)
      .maybeSingle();

    if (existing) {
      const { error: updateErr } = await supabase
        .from('articles')
        .update(payload)
        .eq('id', existing.id);

      if (updateErr) {
        console.error(`Error actualizando ${slug}:`, updateErr.message);
      } else {
        console.log(`✓ Artículo actualizado correctamente: ${slug}`);
      }
    } else {
      const { error: insertErr } = await supabase
        .from('articles')
        .insert([payload]);

      if (insertErr) {
        console.error(`Error insertando ${slug}:`, insertErr.message);
      } else {
        console.log(`✓ Artículo insertado correctamente: ${slug}`);
      }
    }
  }

  console.log('\nProceso de carga de artículos completado.');
}

seed().catch(err => {
  console.error('Error fatal en seed:', err);
});
