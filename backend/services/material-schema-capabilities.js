import db from '../config/db.js';

let cache;
let cachedAt = 0;

export async function getMaterialSchemaCapabilities() {
  if (cache && Date.now() - cachedAt < 30000) return cache;
  const [rows] = await db.execute(`SELECT TABLE_NAME, COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND ((TABLE_NAME = 'chapters' AND COLUMN_NAME IN ('cover_url','cover_alt','is_published','updated_at')) OR (TABLE_NAME = 'subchapters' AND COLUMN_NAME IN ('summary','intro','cover_url','cover_alt','is_published','updated_at'))) UNION ALL SELECT TABLE_NAME, '' AS COLUMN_NAME FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME IN ('subchapter_content_blocks','material_media')`);
  const caps = { chapters: new Set(), subchapters: new Set(), blocks: false, media: false };
  for (const row of rows) {
    if (row.TABLE_NAME === 'chapters') caps.chapters.add(row.COLUMN_NAME);
    else if (row.TABLE_NAME === 'subchapters') caps.subchapters.add(row.COLUMN_NAME);
    else if (row.TABLE_NAME === 'subchapter_content_blocks') caps.blocks = true;
    else if (row.TABLE_NAME === 'material_media') caps.media = true;
  }
  cache = { ready: caps.chapters.has('is_published') && caps.subchapters.has('is_published') && caps.blocks && caps.media, chapters: [...caps.chapters], subchapters: [...caps.subchapters], blocks: caps.blocks, media: caps.media };
  cachedAt = Date.now();
  return cache;
}

export function clearMaterialSchemaCapabilitiesCache() { cache = null; cachedAt = 0; }
