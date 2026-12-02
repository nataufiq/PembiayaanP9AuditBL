/* /api/upload — unggah lampiran tugas ke Vercel Blob (khusus admin)
   POST  body = isi file mentah, header "X-Filename" = nama file (encodeURIComponent)
         → { item: { nama, url, jenis: "file", ukuran } }
   DELETE ?url=…  → hapus file yang belum jadi disimpan ke tugas
   Batas 4 MB per file (batas permintaan fungsi Vercel 4,5 MB). File lebih besar: lampirkan sebagai link. */
import { readToken, ensureSchema, blob, isBlobUrl, HttpError } from './_lib.js';

const MAX = 4 * 1024 * 1024;
const OK = /\.(pdf|docx?|xlsx?|pptx?|csv|txt|zip|png|jpe?g|webp)$/i;

function send(res, status, data){ res.statusCode = status; res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.setHeader('Cache-Control', 'no-store'); res.end(JSON.stringify(data)); }
async function rawBody(req){
  if (Buffer.isBuffer(req.body)) return req.body;
  if (typeof req.body === 'string') return Buffer.from(req.body, 'binary');
  const chunks = []; let n = 0;
  for await (const c of req){ n += c.length; if (n > MAX) throw new HttpError(413, 'Ukuran file maksimal 4 MB. File lebih besar silakan dilampirkan sebagai link.'); chunks.push(c); }
  return Buffer.concat(chunks);
}

export default async function handler(req, res){
  try {
    await ensureSchema();
    const user = readToken(req);
    if (!user) throw new HttpError(401, 'Sesi berakhir. Silakan masuk lagi.');
    if (!user.admin) throw new HttpError(403, 'Hanya admin yang dapat mengunggah lampiran.');
    if (req.method === 'POST'){
      let nama = ''; try { nama = decodeURIComponent(String(req.headers['x-filename'] || '')); } catch {}
      nama = nama.replace(/[\\/:*?"<>|\x00-\x1f]+/g, '_').trim().slice(0, 120);
      if (!nama || !OK.test(nama)) throw new HttpError(400, 'Jenis file tidak didukung. Gunakan PDF, Word, Excel, PowerPoint, CSV, TXT, ZIP, atau gambar.');
      const body = await rawBody(req);
      if (!body.length) throw new HttpError(400, 'File kosong.');
      if (body.length > MAX) throw new HttpError(413, 'Ukuran file maksimal 4 MB. File lebih besar silakan dilampirkan sebagai link.');
      const out = await (await blob()).put(`tugas/${nama}`, body, { access: 'public', addRandomSuffix: true, contentType: String(req.headers['x-content-type'] || 'application/octet-stream').slice(0, 100) });
      return send(res, 200, { item: { nama, url: out.url, jenis: 'file', ukuran: body.length } });
    }
    if (req.method === 'DELETE'){
      const url = new URL(req.url, 'http://x').searchParams.get('url') || '';
      if (!isBlobUrl(url)) throw new HttpError(400, 'Alamat file tidak valid.');
      await (await blob()).del(url);
      return send(res, 200, { ok: true });
    }
    throw new HttpError(405, 'Metode tidak didukung.');
  } catch (e) {
    if (e instanceof HttpError) return send(res, e.status, { error: e.message });
    console.error(e);
    send(res, 500, { error: /token|store|BLOB/i.test(String(e?.message)) ? 'Penyimpanan lampiran (Vercel Blob) belum dipasang di proyek Vercel.' : 'Gagal mengunggah lampiran.' });
  }
}
