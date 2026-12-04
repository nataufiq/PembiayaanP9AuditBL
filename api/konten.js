/* /api/konten — video rekaman & link materi inti yang dikelola admin dari website
   GET    → semua orang
   POST   { jenis: "video"|"tautan"|"dokumen", tm, judul, url, ket } → admin
   dokumen = bahan kuliah dari Google Drive (file, folder, Docs/Slides/Sheets), ditampilkan tersemat
   PUT    { id, jenis, tm, judul, url, ket }                → admin
   DELETE ?id=…                                             → admin
   Hanya link yang disimpan (bukan file), jadi database tetap kecil. */
import { route, db, need, HttpError, notify, unnotify } from './_lib.js';

const toClient = r => ({ id: String(r.id), jenis: r.jenis, tm: r.tm, judul: r.judul, url: r.url, ket: r.ket || '', t: new Date(r.created_at).getTime() });
function admin(user){ if (!user || !user.admin) throw new HttpError(403, 'Hanya admin yang dapat mengelola konten.'); }
const YT = /^(www\.|m\.)?(youtube\.com|youtube-nocookie\.com|youtu\.be)$/i;
function clean(b){
  const jenis = ['video', 'tautan', 'dokumen'].includes(b.jenis) ? b.jenis : null;
  const tm = Number(b.tm), judul = String(b.judul || '').trim().slice(0, 150), ket = String(b.ket || '').trim().slice(0, 150);
  const raw = String(b.url || '').trim().slice(0, 600);
  need(jenis, 'Jenis konten tidak valid.');
  need(Number.isInteger(tm) && tm >= 1 && tm <= 14, 'Pertemuan tidak valid.');
  need(judul, 'Judul wajib diisi.');
  let u; try { u = new URL(raw); } catch { throw new HttpError(400, 'Link tidak valid. Salin link lengkap yang diawali https://'); }
  need(u.protocol === 'https:' || u.protocol === 'http:', 'Link harus diawali https://');
  if (jenis === 'video') need(YT.test(u.hostname), 'Link video harus dari YouTube.');
  if (jenis === 'dokumen') need(u.protocol === 'https:' && /^(drive|docs)\.google\.com$/.test(u.hostname), 'Link bahan kuliah harus dari Google Drive (drive.google.com atau docs.google.com).');
  return { jenis, tm, judul, url: u.toString(), ket };
}
const idOf = v => { const id = Number(v); need(Number.isInteger(id) && id > 0, 'ID konten tidak valid.'); return id; };

export default route({
  GET: async () => ({ items: (await db()`SELECT * FROM konten ORDER BY tm ASC, created_at ASC`).map(toClient) }),
  POST: async ({ body, user }) => {
    admin(user); const k = clean(body);
    const [r] = await db()`INSERT INTO konten (jenis, tm, judul, url, ket) VALUES (${k.jenis}, ${k.tm}, ${k.judul}, ${k.url}, ${k.ket}) RETURNING *`;
    // Siarkan ke semua mahasiswa
    await notify({ tipe: k.jenis, ref: `konten:${r.id}`,
      teks: { video: `Video rekaman baru di Pertemuan ${k.tm}: ${k.judul}`, tautan: `Materi inti baru di Pertemuan ${k.tm}: ${k.judul}`, dokumen: `Bahan kuliah baru di Pertemuan ${k.tm}: ${k.judul}` }[k.jenis],
      link: { video: `video:${k.tm}`, tautan: `learn:${k.tm}`, dokumen: `dok:${k.tm}` }[k.jenis] });
    return { item: toClient(r) };
  },
  PUT: async ({ body, user }) => {
    admin(user); const id = idOf(body.id); const k = clean(body);
    const [r] = await db()`UPDATE konten SET jenis = ${k.jenis}, tm = ${k.tm}, judul = ${k.judul}, url = ${k.url}, ket = ${k.ket}, updated_at = NOW() WHERE id = ${id} RETURNING *`;
    if (!r) throw new HttpError(404, 'Konten tidak ditemukan.');
    return { item: toClient(r) };
  },
  DELETE: async ({ query, user }) => {
    admin(user); const id = idOf(query.id);
    const rows = await db()`DELETE FROM konten WHERE id = ${id} RETURNING id`;
    if (!rows.length) throw new HttpError(404, 'Konten tidak ditemukan.');
    await unnotify(`konten:${id}`);
    return { ok: true };
  }
});
