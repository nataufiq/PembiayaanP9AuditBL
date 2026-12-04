/* /api/tugas — tugas individu & kelompok (kumpul=true → mahasiswa mengumpulkan link Google Drive lewat /api/kumpul)
   GET    → semua pengguna yang masuk
   POST   { jenis, tm, judul, deskripsi, link, deadline, kelompok } → admin
   PUT    { id, ...sama }                                          → admin
   DELETE ?id=…                                                    → admin
   deadline: ISO 8601 dengan zona waktu, mis. "2026-12-10T23:59:00+07:00" (WIB)
   kelompok (khusus jenis "kelompok"): [{ nama: "Kelompok 1", anggota: ["4213250127", ...] }, ...] */
import { route, db, config, need, HttpError, notify, unnotify, isBlobUrl, delBlobs } from './_lib.js';

const fmtWIB = d => new Date(d).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta', weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }).replace(/\./g, ':') + ' WIB';
const toClient = r => ({ id: String(r.id), jenis: r.jenis, tm: r.tm, judul: r.judul, deskripsi: r.deskripsi || '', link: r.link || '',
  deadline: new Date(r.deadline).getTime(), kelompok: js(r.kelompok), lampiran: js(r.lampiran), kumpul: !!r.kumpul, t: new Date(r.created_at).getTime() });
function js(v){ return typeof v === 'string' ? JSON.parse(v) : (v || []); }
function admin(user){ if (!user || !user.admin) throw new HttpError(403, 'Hanya admin yang dapat mengelola tugas.'); }

function clean(b){
  const jenis = b.jenis === 'kelompok' ? 'kelompok' : b.jenis === 'individu' ? 'individu' : null;
  need(jenis, 'Jenis tugas tidak valid.');
  const tm = b.tm === null || b.tm === '' || b.tm === undefined ? null : Number(b.tm);
  need(tm === null || (Number.isInteger(tm) && tm >= 1 && tm <= 14), 'Pertemuan tidak valid.');
  const judul = String(b.judul || '').trim().slice(0, 150);
  need(judul, 'Judul tugas wajib diisi.');
  const deskripsi = String(b.deskripsi || '').trim().slice(0, 2000);
  let link = String(b.link || '').trim().slice(0, 600);
  if (link){ let u; try { u = new URL(link); } catch { throw new HttpError(400, 'Link tidak valid. Gunakan link lengkap yang diawali https://'); }
    need(u.protocol === 'https:' || u.protocol === 'http:', 'Link harus diawali https://'); link = u.toString(); }
  need(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?([+-]\d{2}:\d{2}|Z)$/.test(String(b.deadline || '')), 'Deadline (tanggal dan jam) wajib diisi.');
  const deadline = new Date(b.deadline); need(!isNaN(deadline), 'Deadline tidak valid.');
  let kelompok = [];
  if (jenis === 'kelompok'){
    need(Array.isArray(b.kelompok) && b.kelompok.length >= 1 && b.kelompok.length <= 30, 'Tambahkan minimal satu kelompok.');
    const { byNim } = config(), seen = new Set();
    kelompok = b.kelompok.map((g, i) => {
      const nama = String(g?.nama || '').trim().slice(0, 60) || `Kelompok ${i + 1}`;
      need(Array.isArray(g?.anggota) && g.anggota.length >= 1, `${nama} belum memiliki anggota.`);
      const anggota = g.anggota.map(String);
      anggota.forEach(n => { need(byNim.has(n), `Anggota ${nama} tidak terdaftar.`); need(!seen.has(n), `${byNim.get(n).nama} tercantum di lebih dari satu kelompok.`); seen.add(n); });
      return { nama, anggota };
    });
  }
  // Lampiran: file (hasil /api/upload, harus URL Vercel Blob) atau link biasa
  const raw = Array.isArray(b.lampiran) ? b.lampiran : [];
  need(raw.length <= 10, 'Lampiran maksimal 10 item.');
  const lampiran = raw.map(a => {
    const url = String(a?.url || '').trim(), nama = String(a?.nama || '').trim().slice(0, 120) || 'Lampiran';
    let u; try { u = new URL(url); } catch { throw new HttpError(400, `Link lampiran "${nama}" tidak valid.`); }
    need(u.protocol === 'https:' || u.protocol === 'http:', `Link lampiran "${nama}" harus diawali https://`);
    const jenisL = a?.jenis === 'file' ? 'file' : 'link';
    if (jenisL === 'file') need(isBlobUrl(url), `Lampiran "${nama}" bukan file hasil unggahan.`);
    return { nama, url: u.toString(), jenis: jenisL, ukuran: jenisL === 'file' ? Math.max(0, Number(a?.ukuran) || 0) : 0 };
  });
  return { jenis, tm, judul, deskripsi, link, deadline: deadline.toISOString(), kelompok, lampiran, kumpul: !!b.kumpul };
}
const idOf = v => { const id = Number(v); need(Number.isInteger(id) && id > 0, 'ID tugas tidak valid.'); return id; };

export default route({
  GET: async () => ({ items: (await db()`SELECT * FROM tugas ORDER BY deadline ASC`).map(toClient) }),
  POST: async ({ body, user }) => {
    admin(user); const k = clean(body);
    const [r] = await db()`INSERT INTO tugas (jenis, tm, judul, deskripsi, link, deadline, kelompok, lampiran, kumpul)
      VALUES (${k.jenis}, ${k.tm}, ${k.judul}, ${k.deskripsi}, ${k.link}, ${k.deadline}, ${JSON.stringify(k.kelompok)}::jsonb, ${JSON.stringify(k.lampiran)}::jsonb, ${k.kumpul}) RETURNING *`;
    await notify({ tipe: 'tugas', link: 'tugas', ref: `tugas:${r.id}`,
      teks: `Tugas ${k.jenis} baru: ${k.judul}. Deadline ${fmtWIB(k.deadline)}.${k.kumpul ? ' Kumpulkan lewat menu Tugas.' : ''}` });
    return { item: toClient(r) };
  },
  PUT: async ({ body, user }) => {
    admin(user); const id = idOf(body.id); const k = clean(body);
    const [old] = await db()`SELECT deadline, lampiran FROM tugas WHERE id = ${id}`;
    if (!old) throw new HttpError(404, 'Tugas tidak ditemukan.');
    const [r] = await db()`UPDATE tugas SET jenis = ${k.jenis}, tm = ${k.tm}, judul = ${k.judul}, deskripsi = ${k.deskripsi}, link = ${k.link},
      deadline = ${k.deadline}, kelompok = ${JSON.stringify(k.kelompok)}::jsonb, lampiran = ${JSON.stringify(k.lampiran)}::jsonb, kumpul = ${k.kumpul},
      updated_at = NOW() WHERE id = ${id} RETURNING *`;
    // Hapus file lampiran yang dikeluarkan dari tugas
    const keep = new Set(k.lampiran.map(a => a.url));
    await delBlobs(js(old.lampiran).map(a => a.url).filter(u => !keep.has(u)));
    if (new Date(old.deadline).getTime() !== new Date(k.deadline).getTime())
      await notify({ tipe: 'tugas', link: 'tugas', ref: `tugas:${id}`, teks: `Deadline tugas "${k.judul}" diubah menjadi ${fmtWIB(k.deadline)}.` });
    return { item: toClient(r) };
  },
  DELETE: async ({ query, user }) => {
    admin(user); const id = idOf(query.id);
    const rows = await db()`DELETE FROM tugas WHERE id = ${id} RETURNING lampiran`;
    if (!rows.length) throw new HttpError(404, 'Tugas tidak ditemukan.');
    await delBlobs(js(rows[0].lampiran).map(a => a.url));
    await unnotify(`tugas:${id}`);
    return { ok: true };
  }
}, { auth: true });
