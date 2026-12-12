import { randomUUID } from 'node:crypto';
import { mkdir, writeFile, unlink } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import db from '../config/db.js';
import { getMaterialSchemaCapabilities } from '../services/material-schema-capabilities.js';

const uploadDirectory = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../uploads/materials');
const migrationMessage = 'CMS membutuhkan database/migrations/002_material_cms.sql. Terapkan migration setelah backup database.';
const blockTypes = new Set(['opening','heading','text','image','example','video','simulation','note','summary']);
const statuses = new Set(['draft','published','archived']);
const statusValue = (status) => ({ draft: 0, published: 1, archived: 2 }[status]);
const statusName = (value) => ({ 0: 'draft', 1: 'published', 2: 'archived' }[Number(value)] || 'draft');
const sendError = (res, code, message) => res.status(code).json({ status:'error', message });
const internalError = (res, error, area) => { console.error(`[ADMIN MATERIALS] ${area}`, error.message); return sendError(res, 500, 'Permintaan CMS gagal diproses.'); };
const positiveId = (value) => /^\d+$/.test(String(value)) && Number(value) > 0 ? Number(value) : null;
const migrationRequired = async (res) => { const cap = await getMaterialSchemaCapabilities(); return cap.ready ? null : sendError(res, 409, migrationMessage); };
const selectChapter = (cap) => `c.id,c.title,c.description,c.chapter_order,${cap.chapters.includes('cover_url')?'c.cover_url':'NULL AS cover_url'},${cap.chapters.includes('cover_alt')?'c.cover_alt':'NULL AS cover_alt'},${cap.chapters.includes('is_published')?'c.is_published':'1 AS is_published'},${cap.chapters.includes('updated_at')?'c.updated_at':'c.created_at AS updated_at'},c.created_at`;
const selectSub = (cap) => `s.id,s.chapter_id,s.title,s.content,s.subchapter_order,${cap.subchapters.includes('summary')?'s.summary':'NULL AS summary'},${cap.subchapters.includes('intro')?'s.intro':'NULL AS intro'},${cap.subchapters.includes('cover_url')?'s.cover_url':'NULL AS cover_url'},${cap.subchapters.includes('cover_alt')?'s.cover_alt':'NULL AS cover_alt'},${cap.subchapters.includes('is_published')?'s.is_published':'1 AS is_published'},${cap.subchapters.includes('updated_at')?'s.updated_at':'NULL AS updated_at'}`;
const normalizeChapter = (row) => ({ ...row, id:Number(row.id), chapterOrder:Number(row.chapter_order), status:statusName(row.is_published), updatedAt:row.updated_at });
const normalizeSub = (row) => ({ ...row, id:Number(row.id), chapterId:Number(row.chapter_id), subchapterOrder:Number(row.subchapter_order), status:statusName(row.is_published), blocks:row.blocks || [] });
const validateTitle = (value, max=150) => typeof value === 'string' && value.trim().length > 0 && value.trim().length <= max;
function hasBlockContent(blocks) {
  return blocks.some(({type,content={}}) => {
    const fields=type==='heading'?['text']:type==='image'?['src']:type==='video'?['src']:type==='simulation'?['url','description']:type==='opening'||type==='example'||type==='note'||type==='summary'?['body','text']:['body','text'];
    return fields.some(field=>typeof content[field]==='string'&&content[field].trim());
  });
}
async function mediaExists(publicPath, expectedType) {
  if (publicPath == null) return true;
  if (!validMediaPath(publicPath)) return false;
  const [rows] = await db.execute('SELECT id FROM material_media WHERE public_path=? AND media_type=? LIMIT 1', [publicPath, expectedType]);
  return rows.length === 1;
}

async function fetchBlocks(subchapterIds, executor=db) {
  if (!subchapterIds.length) return new Map();
  const placeholders = subchapterIds.map(() => '?').join(',');
  const [rows] = await executor.execute(`SELECT id,subchapter_id,block_type,block_order,content,created_at,updated_at FROM subchapter_content_blocks WHERE subchapter_id IN (${placeholders}) ORDER BY subchapter_id,block_order,id`, subchapterIds);
  const result = new Map();
  for (const row of rows) {
    if (!result.has(Number(row.subchapter_id))) result.set(Number(row.subchapter_id), []);
    let content = row.content;
    if (typeof content === 'string') { try { content = JSON.parse(content); } catch { content = {}; } }
    result.get(Number(row.subchapter_id)).push({ id:Number(row.id), type:row.block_type, order:Number(row.block_order), content, createdAt:row.created_at, updatedAt:row.updated_at });
  }
  return result;
}

async function fetchMaterial(id, cap) {
  const [chapters] = await db.execute(`SELECT ${selectChapter(cap)} FROM chapters c WHERE c.id=? LIMIT 1`, [id]);
  if (!chapters.length) return null;
  const [rows] = await db.execute(`SELECT ${selectSub(cap)} FROM subchapters s WHERE s.chapter_id=? ORDER BY s.subchapter_order,s.id`, [id]);
  const blocks = cap.blocks ? await fetchBlocks(rows.map((row)=>Number(row.id))) : new Map();
  return { ...normalizeChapter(chapters[0]), submaterials: rows.map((row)=>normalizeSub({ ...row, blocks:blocks.get(Number(row.id)) || [] })) };
}

export async function listMaterials(req,res) {
  try {
    const cap=await getMaterialSchemaCapabilities();
    const search=String(req.query.search||'').trim().slice(0,150);
    const status=String(req.query.status||'all');
    const sort=req.query.sort==='title'?'title':req.query.sort==='order-desc'?'order-desc':'order-asc';
    const where=[];const params=[];
    if(search){where.push('INSTR(LOWER(c.title),LOWER(?))>0');params.push(search);}
    if(status!=='all'){
      if(!statuses.has(status))return sendError(res,400,'Filter status tidak valid.');
      if(!cap.chapters.includes('is_published'))return sendError(res,409,migrationMessage);
      where.push('c.is_published=?');params.push(statusValue(status));
    }
    const order=sort==='title'?'c.title ASC,c.id ASC':sort==='order-desc'?'c.chapter_order DESC,c.id DESC':'c.chapter_order ASC,c.id ASC';
    const clause=where.length?`WHERE ${where.join(' AND ')}`:'';
    const [rows]=await db.execute(`SELECT ${selectChapter(cap)},COUNT(s.id) AS submaterial_count FROM chapters c LEFT JOIN subchapters s ON s.chapter_id=c.id ${clause} GROUP BY c.id ORDER BY ${order}`,params);
    const [[stats]]=await db.execute(`SELECT COUNT(*) AS total,COALESCE(SUM(${cap.chapters.includes('is_published')?'is_published=1':'1'}),0) AS published,COALESCE(SUM(${cap.chapters.includes('is_published')?'is_published=0':'0'}),0) AS draft FROM chapters`);
    const [[subStats]]=await db.execute('SELECT COUNT(*) AS total FROM subchapters');
    return res.json({status:'success',items:rows.map(row=>({...normalizeChapter(row),submaterialCount:Number(row.submaterial_count)})),stats:{total:Number(stats.total),published:Number(stats.published),draft:Number(stats.draft),submaterials:Number(subStats.total)},capabilities:cap});
  }catch(error){return internalError(res,error,'list');}
}

export async function createMaterial(req,res) {
  try {
    const blocked=await migrationRequired(res);if(blocked)return blocked;
    const {title,description='',chapterOrder,coverUrl=null,coverAlt=''}=req.body||{};
    const order=Number(chapterOrder);
    if(!validateTitle(title)||typeof description!=='string'||description.length>10000||!Number.isInteger(order)||order<1||order>10000||typeof coverAlt!=='string'||coverAlt.length>255)return sendError(res,400,'Judul, deskripsi, atau urutan bab tidak valid.');
    if(!await mediaExists(coverUrl,'image'))return sendError(res,400,'Cover tidak ditemukan di library media SciQuest.');
    const [result]=await db.execute('INSERT INTO chapters (title,description,chapter_order,is_published,cover_url,cover_alt) VALUES (?,?,?,0,?,?)',[title.trim(),description,order,coverUrl,coverAlt]);
    return res.status(201).json({status:'success',message:'Bab tersimpan sebagai draft.',material:await fetchMaterial(result.insertId,await getMaterialSchemaCapabilities())});
  }catch(error){return internalError(res,error,'create');}
}

export async function getMaterial(req,res) {
  const id=positiveId(req.params.id);if(!id)return sendError(res,400,'ID materi tidak valid.');
  try {const cap=await getMaterialSchemaCapabilities();const material=await fetchMaterial(id,cap);if(!material)return sendError(res,404,'Materi tidak ditemukan.');return res.json({status:'success',material,capabilities:cap});}
  catch(error){return internalError(res,error,'detail');}
}

export async function updateMaterial(req,res) {
  const id=positiveId(req.params.id);if(!id)return sendError(res,400,'ID materi tidak valid.');
  try {
    const blocked=await migrationRequired(res);if(blocked)return blocked;
    const body=req.body||{};const invalid=Object.keys(body).some(key=>!['title','description','chapterOrder','coverUrl','coverAlt'].includes(key));if(invalid)return sendError(res,400,'Field materi yang diminta tidak diizinkan.');
    const sets=[];const values=[];
    if(Object.hasOwn(body,'title')){if(!validateTitle(body.title))return sendError(res,400,'Judul bab wajib diisi (maksimal 150 karakter).');sets.push('title=?');values.push(body.title.trim());}
    if(Object.hasOwn(body,'description')){if(typeof body.description!=='string'||body.description.length>10000)return sendError(res,400,'Deskripsi terlalu panjang.');sets.push('description=?');values.push(body.description);}
    if(Object.hasOwn(body,'chapterOrder')){const order=Number(body.chapterOrder);if(!Number.isInteger(order)||order<1||order>10000)return sendError(res,400,'Urutan materi tidak valid.');sets.push('chapter_order=?');values.push(order);}
    if(Object.hasOwn(body,'coverUrl')){if(!await mediaExists(body.coverUrl,'image'))return sendError(res,400,'Cover harus berupa gambar yang tersedia di library media SciQuest.');sets.push('cover_url=?');values.push(body.coverUrl);}
    if(Object.hasOwn(body,'coverAlt')){if(typeof body.coverAlt!=='string'||body.coverAlt.length>255)return sendError(res,400,'Alt text maksimal 255 karakter.');sets.push('cover_alt=?');values.push(body.coverAlt);}
    if(!sets.length)return sendError(res,400,'Tidak ada perubahan yang dikirim.');
    values.push(id);const [updated]=await db.execute(`UPDATE chapters SET ${sets.join(',')} WHERE id=?`,values);if(!updated.affectedRows)return sendError(res,404,'Materi tidak ditemukan.');
    return res.json({status:'success',message:'Informasi bab diperbarui.',material:await fetchMaterial(id,await getMaterialSchemaCapabilities())});
  }catch(error){return internalError(res,error,'update');}
}

export async function archiveMaterial(req,res) { return publishMaterial(req,res,'archived'); }

export async function publishMaterial(req,res,forcedStatus=null) {
  const id=positiveId(req.params.id);if(!id)return sendError(res,400,'ID materi tidak valid.');
  try {
    const blocked=await migrationRequired(res);if(blocked)return blocked;
    const status=forcedStatus||req.body?.status;if(!statuses.has(status))return sendError(res,400,'Status materi tidak valid.');
    const material=await fetchMaterial(id,await getMaterialSchemaCapabilities());if(!material)return sendError(res,404,'Materi tidak ditemukan.');
    if(status==='published'){
      if(!material.title.trim()||!material.submaterials.some(item=>hasBlockContent(item.blocks)||String(item.content||'').trim()))return sendError(res,422,'Sebelum publish, bab harus memiliki minimal satu submateri dengan konten.');
      const hasContent=material.submaterials.some(item=>hasBlockContent(item.blocks)||String(item.content||'').trim());
      if(!hasContent)return sendError(res,422,'Tambahkan konten pada submateri sebelum publish.');
    }
    await db.execute('UPDATE chapters SET is_published=? WHERE id=?',[statusValue(status),id]);
    return res.json({status:'success',message:`Materi ${status==='published'?'dipublikasikan':status==='archived'?'diarsipkan':'disimpan sebagai draft'}.`,material:await fetchMaterial(id,await getMaterialSchemaCapabilities())});
  }catch(error){return internalError(res,error,'publish');}
}

export async function createSubmaterial(req,res) {
  const chapterId=positiveId(req.params.id);if(!chapterId)return sendError(res,400,'ID materi tidak valid.');
  try {
    const blocked=await migrationRequired(res);if(blocked)return blocked;
    const {title,summary='',intro='',subchapterOrder}=req.body||{};const order=Number(subchapterOrder);
    const coverUrl=req.body?.coverUrl??null;const coverAlt=req.body?.coverAlt??'';
    if(!validateTitle(title)||typeof summary!=='string'||summary.length>3000||typeof intro!=='string'||intro.length>5000||!Number.isInteger(order)||order<1||order>10000||typeof coverAlt!=='string'||coverAlt.length>255)return sendError(res,400,'Judul, ringkasan, pengantar, atau urutan submateri tidak valid.');
    if(!await mediaExists(coverUrl,'image'))return sendError(res,400,'Ilustrasi harus tersedia di library media SciQuest.');
    const [[chapter]]=await db.execute('SELECT id FROM chapters WHERE id=?',[chapterId]);if(!chapter)return sendError(res,404,'Bab materi tidak ditemukan.');
    const [result]=await db.execute('INSERT INTO subchapters (chapter_id,title,content,subchapter_order,summary,intro,is_published,cover_url,cover_alt) VALUES (?,?,\'\',?,?,?,0,?,?)',[chapterId,title.trim(),order,summary,intro,coverUrl,coverAlt]);
    return res.status(201).json({status:'success',message:'Submateri tersimpan sebagai draft.',submaterial:{id:result.insertId,chapterId,title:title.trim(),subchapterOrder:order,status:'draft',blocks:[]}});
  }catch(error){return internalError(res,error,'create submaterial');}
}

export async function updateSubmaterial(req,res) {
  const id=positiveId(req.params.id);if(!id)return sendError(res,400,'ID submateri tidak valid.');
  try {
    const blocked=await migrationRequired(res);if(blocked)return blocked;
    const body=req.body||{};if(Object.keys(body).some(key=>!['title','summary','intro','subchapterOrder','coverUrl','coverAlt'].includes(key)))return sendError(res,400,'Field submateri tidak diizinkan.');
    const sets=[];const values=[];
    for(const [field,column,max,required] of [['title','title',150,true],['summary','summary',3000,false],['intro','intro',5000,false],['coverAlt','cover_alt',255,false]])if(Object.hasOwn(body,field)){const value=body[field];if(required?!validateTitle(value,max):typeof value!=='string'||value.length>max)return sendError(res,400,`${field} tidak valid.`);sets.push(`${column}=?`);values.push(required?value.trim():value);}
    if(Object.hasOwn(body,'subchapterOrder')){const order=Number(body.subchapterOrder);if(!Number.isInteger(order)||order<1||order>10000)return sendError(res,400,'Urutan submateri tidak valid.');sets.push('subchapter_order=?');values.push(order);}
    if(Object.hasOwn(body,'coverUrl')){if(!await mediaExists(body.coverUrl,'image'))return sendError(res,400,'Cover harus berupa gambar yang tersedia di library media SciQuest.');sets.push('cover_url=?');values.push(body.coverUrl);}
    if(!sets.length)return sendError(res,400,'Tidak ada perubahan yang dikirim.');values.push(id);
    const [result]=await db.execute(`UPDATE subchapters SET ${sets.join(',')} WHERE id=?`,values);if(!result.affectedRows)return sendError(res,404,'Submateri tidak ditemukan.');
    const cap=await getMaterialSchemaCapabilities();const [rows]=await db.execute(`SELECT ${selectSub(cap)} FROM subchapters s WHERE s.id=?`,[id]);return res.json({status:'success',message:'Submateri diperbarui.',submaterial:normalizeSub(rows[0])});
  }catch(error){return internalError(res,error,'update submaterial');}
}

export async function reorderSubmaterials(req,res) {
  const chapterId=positiveId(req.params.id);const ids=req.body?.orderedIds;
  if(!chapterId||!Array.isArray(ids)||!ids.length||ids.some(id=>!positiveId(id))||new Set(ids.map(Number)).size!==ids.length)return sendError(res,400,'Daftar urutan submateri tidak valid.');
  try{
    const blocked=await migrationRequired(res);if(blocked)return blocked;
    const connection=await db.getConnection();
    try{
      await connection.beginTransaction();
      const [rows]=await connection.execute('SELECT id FROM subchapters WHERE chapter_id=? ORDER BY id FOR UPDATE',[chapterId]);
      const existing=rows.map(row=>Number(row.id));
      if(existing.length!==ids.length||existing.some(id=>!ids.map(Number).includes(id))){await connection.rollback();return sendError(res,400,'Urutan harus memuat setiap submateri pada bab ini tepat satu kali.');}
      for(const [index,subId] of ids.entries())await connection.execute('UPDATE subchapters SET subchapter_order=? WHERE id=? AND chapter_id=?',[index+1,Number(subId),chapterId]);
      await connection.commit();
    }catch(error){await connection.rollback();throw error;}finally{connection.release();}
    return res.json({status:'success',message:'Urutan submateri tersimpan.'});
  }catch(error){return internalError(res,error,'reorder submaterials');}
}

export async function archiveSubmaterial(req,res) { return publishSubmaterial(req,res,'archived'); }

export async function publishSubmaterial(req,res,forcedStatus=null) {
  const id=positiveId(req.params.id);if(!id)return sendError(res,400,'ID submateri tidak valid.');
  try {
    const blocked=await migrationRequired(res);if(blocked)return blocked;
    const status=forcedStatus||req.body?.status;if(!statuses.has(status))return sendError(res,400,'Status submateri tidak valid.');
    const cap=await getMaterialSchemaCapabilities();const [rows]=await db.execute(`SELECT ${selectSub(cap)} FROM subchapters s WHERE s.id=?`,[id]);if(!rows.length)return sendError(res,404,'Submateri tidak ditemukan.');
    if(status==='published'){
      const [chapters]=await db.execute('SELECT is_published FROM chapters WHERE id=?',[rows[0].chapter_id]);if(!chapters.length||Number(chapters[0].is_published)!==1)return sendError(res,422,'Publikasikan bab terlebih dahulu sebelum mempublikasikan submateri.');
      const blocks=await fetchBlocks([id]);const items=blocks.get(id)||[];if(!validateTitle(rows[0].title)||(!hasBlockContent(items)&&!String(rows[0].content||'').trim()))return sendError(res,422,'Submateri harus memiliki judul dan konten sebelum publish.');
    }
    await db.execute('UPDATE subchapters SET is_published=? WHERE id=?',[statusValue(status),id]);
    return res.json({status:'success',message:`Submateri ${status==='published'?'dipublikasikan':status==='archived'?'diarsipkan':'disimpan sebagai draft'}.`});
  }catch(error){return internalError(res,error,'publish submaterial');}
}

export async function saveContentBlocks(req,res) {
  const id=positiveId(req.params.id);if(!id)return sendError(res,400,'ID submateri tidak valid.');
  const blocks=req.body?.blocks;if(!Array.isArray(blocks)||blocks.length>100)return sendError(res,400,'Konten harus berupa daftar blok (maksimal 100 blok).');
  const normalized=[];
  for(const [index,block] of blocks.entries()){
    if(!block||!blockTypes.has(block.type)||!block.content||typeof block.content!=='object'||Array.isArray(block.content))return sendError(res,400,`Blok ke-${index+1} tidak valid.`);
    const json=JSON.stringify(block.content);if(json.length>100000)return sendError(res,413,`Konten blok ke-${index+1} terlalu besar.`);
    const pathValue=block.content.src||block.content.url;if(pathValue&&!validMediaPath(pathValue)&&!/^https:\/\//i.test(pathValue))return sendError(res,400,'Referensi media harus berupa URL HTTPS atau path media SciQuest.');
    normalized.push({type:block.type,order:index+1,content:json});
  }
  try {
    const blocked=await migrationRequired(res);if(blocked)return blocked;
    const [[sub]]=await db.execute('SELECT id FROM subchapters WHERE id=?',[id]);if(!sub)return sendError(res,404,'Submateri tidak ditemukan.');
    const mediaReferences=[];
    for(const block of blocks)for(const key of ['src','url','poster','subtitleUrl']){const value=block.content[key];if(typeof value!=='string'||!value)continue;if(value.startsWith('/media/materials/')){const expected=key==='subtitleUrl'?'subtitle':block.type==='video'&&key==='src'?'video':'image';if(!await mediaExists(value,expected))return sendError(res,400,`Referensi ${key} tidak tersedia atau tipenya tidak sesuai.`);}else if(!/^https:\/\//i.test(value)&&!value.startsWith('/assets/'))return sendError(res,400,`Referensi ${key} harus memakai media terunggah, asset aplikasi, atau URL HTTPS.`);mediaReferences.push(value);}
    const conn=await db.getConnection();
    try{await conn.beginTransaction();await conn.execute('DELETE FROM subchapter_content_blocks WHERE subchapter_id=?',[id]);for(const block of normalized)await conn.execute('INSERT INTO subchapter_content_blocks (subchapter_id,block_type,block_order,content) VALUES (?,?,?,?)',[id,block.type,block.order,block.content]);await conn.commit();}
    catch(error){await conn.rollback();throw error;}finally{conn.release();}
    return res.json({status:'success',message:'Draft konten tersimpan.',blocks:normalized.map((block,index)=>({id:index+1,type:block.type,order:block.order,content:JSON.parse(block.content)}))});
  }catch(error){return internalError(res,error,'save blocks');}
}

function validMediaPath(value){return typeof value==='string'&&/^\/media\/materials\/[a-f0-9-]+\.(?:png|jpe?g|webp|mp4|vtt)$/i.test(value);}

export async function listMedia(req,res) {
  try{const cap=await getMaterialSchemaCapabilities();if(!cap.media)return sendError(res,409,migrationMessage);const type=['image','video','subtitle'].includes(req.query.type)?req.query.type:null;const [items]=await db.execute(`SELECT id,original_name,media_type,mime_type,byte_size,public_path,created_at FROM material_media ${type?'WHERE media_type=?':''} ORDER BY created_at DESC LIMIT 100`,type?[type]:[]);return res.json({status:'success',items});}
  catch(error){return internalError(res,error,'media list');}
}

export async function uploadMaterialMedia(req,res) {
  let storedPath=null;
  try{
    const blocked=await migrationRequired(res);if(blocked)return blocked;
    if(!Buffer.isBuffer(req.body)||req.body.length===0)return sendError(res,400,'File kosong atau format request tidak didukung.');
    const type=String(req.headers['content-type']||'').split(';')[0].toLowerCase();
    const encoded=String(req.headers['x-file-name']||'file');let originalName;try{originalName=decodeURIComponent(encoded);}catch{originalName=encoded;}
    originalName=path.basename(originalName).replace(/[\u0000-\u001f]/g,'').slice(0,255)||'file';
    const extension=path.extname(originalName).toLowerCase();let mediaType;
    if(req.body.length<=10*1024*1024&&type==='image/png'&&req.body.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))&&extension==='.png')mediaType='image';
    else if(req.body.length<=10*1024*1024&&type==='image/jpeg'&&req.body[0]===0xff&&req.body[1]===0xd8&&extension.match(/^\.jpe?g$/))mediaType='image';
    else if(req.body.length<=10*1024*1024&&type==='image/webp'&&req.body.toString('ascii',0,4)==='RIFF'&&req.body.toString('ascii',8,12)==='WEBP'&&extension==='.webp')mediaType='image';
    else if(req.body.length<=100*1024*1024&&type==='video/mp4'&&req.body.toString('ascii',4,8)==='ftyp'&&extension==='.mp4')mediaType='video';
    else if(req.body.length<=2*1024*1024&&type==='text/vtt'&&req.body.toString('utf8',0,64).replace(/^\uFEFF/,'').startsWith('WEBVTT')&&extension==='.vtt')mediaType='subtitle';
    else return sendError(res,415,'File tidak sesuai MIME, ekstensi, signature, atau batas ukuran yang diizinkan.');
    const storageName=`${randomUUID()}${extension}`;storedPath=path.join(uploadDirectory,storageName);await mkdir(uploadDirectory,{recursive:true});await writeFile(storedPath,req.body,{flag:'wx'});
    const publicPath=`/media/materials/${storageName}`;
    const [result]=await db.execute('INSERT INTO material_media (storage_name,original_name,media_type,mime_type,byte_size,public_path,uploaded_by) VALUES (?,?,?,?,?,?,?)',[storageName,originalName,mediaType,type,req.body.length,publicPath,req.user.id]);
    return res.status(201).json({status:'success',message:'Media berhasil diunggah.',media:{id:result.insertId,originalName,mediaType,mimeType:type,byteSize:req.body.length,url:publicPath}});
  }catch(error){if(storedPath){try{await unlink(storedPath);}catch{}}return internalError(res,error,'upload');}
}
