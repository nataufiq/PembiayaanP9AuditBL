/* /api/drivepdf?id=FILE_ID — meneruskan file PDF dari Google Drive agar bisa ditampilkan
   per halaman (mode slide) dengan pdf.js di aplikasi. Browser tidak bisa mengambil file Drive
   langsung karena dibatasi CORS, jadi server yang mengambilkannya.
   • Hanya untuk pengguna yang sudah masuk (token wajib).
   • File harus dibagikan "Siapa saja yang memiliki link". Bila bukan PDF / tidak bisa diakses
     → 415/403 dan aplikasi kembali ke pratinjau Google Drive biasa.
   • Respons dialirkan (streaming) sehingga tidak terkena batas 4,5 MB; batas aman 60 MB. */
import { readToken, ensureSchema, HttpError } from './_lib.js';

const MAX = 60 * 1024 * 1024;
const getFetch = () => globalThis.__PP_TEST_FETCH__ || fetch;
function fail(res, status, error){ res.statusCode = status; res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.setHeader('Cache-Control', 'no-store'); res.end(JSON.stringify({ error })); }

/** Ambil file; tangani halaman "Google Drive can't scan this file for viruses" untuk file besar */
async function download(id){
  const f = getFetch();
  let r = await f(`https://drive.google.com/uc?export=download&id=${id}`, { redirect: 'follow' });
  const ct = r.headers.get('content-type') || '';
  if (r.ok && ct.includes('text/html')) {
    const html = await r.text();
    const form = html.match(/<form[^>]+id="download-form"[^>]+action="([^"]+)"/);
    if (!form) return { html: true };
    const params = new URLSearchParams();
    for (const m of html.matchAll(/<input[^>]+type="hidden"[^>]+name="([^"]+)"[^>]+value="([^"]*)"/g)) params.set(m[1], m[2]);
    r = await f(form[1].replace(/&amp;/g, '&') + (form[1].includes('?') ? '&' : '?') + params.toString(), { redirect: 'follow' });
    if ((r.headers.get('content-type') || '').includes('text/html')) return { html: true };
  }
  return { r };
}

export default async function handler(req, res){
  try {
    await ensureSchema();
    if (!readToken(req)) throw new HttpError(401, 'Sesi berakhir. Silakan masuk lagi.');
    const id = String(new URL(req.url, 'http://x').searchParams.get('id') || '');
    if (!/^[\w-]{10,100}$/.test(id)) throw new HttpError(400, 'ID file tidak valid.');
    const { r, html } = await download(id);
    if (html) throw new HttpError(403, 'File belum dibagikan "Siapa saja yang memiliki link" atau bukan file yang bisa diunduh.');
    if (!r.ok) throw new HttpError(r.status === 404 ? 404 : 502, 'File Google Drive tidak bisa diambil.');
    const len = Number(r.headers.get('content-length') || 0);
    if (len > MAX) throw new HttpError(413, 'File terlalu besar untuk mode slide.');
    const reader = r.body.getReader();
    let first = await reader.read();
    const head = first.value ? Buffer.from(first.value.slice(0, 5)).toString('latin1') : '';
    if (head !== '%PDF-') { reader.cancel().catch(() => {}); throw new HttpError(415, 'Bukan file PDF.'); }
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Cache-Control', 'private, max-age=3600');
    if (len) res.setHeader('Content-Length', String(len));
    let n = 0;
    while (!first.done) {
      n += first.value.length;
      if (n > MAX) { reader.cancel().catch(() => {}); break; }
      if (!res.write(Buffer.from(first.value))) await new Promise(ok => res.once('drain', ok));
      first = await reader.read();
    }
    res.end();
  } catch (e) {
    if (res.headersSent) return res.end();
    const status = e instanceof HttpError ? e.status : 500;
    if (status === 500) console.error(e);
    fail(res, status, status === 500 ? 'Terjadi kesalahan server.' : e.message);
  }
}
