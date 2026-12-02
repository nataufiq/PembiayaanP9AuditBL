/* /api/progress — bahasan ringkasan materi terakhir yang dibaca
   GET  → milik sendiri; Tutor/Admin mendapat seluruh kelas (untuk Rekap Kelas)
   POST { tm, slide } → simpan (hanya bertambah, tidak pernah mundur) */
import { route, db, isTm, need } from './_lib.js';

export default route({
  GET: async ({ user }) => {
    const sql = db();
    const rows = (user.tutor || user.admin || user.dosen)
      ? await sql`SELECT nim, tm, slide FROM progress`
      : await sql`SELECT nim, tm, slide FROM progress WHERE nim = ${user.nim}`;
    return { items: rows };
  },
  POST: async ({ body, user }) => {
    if (user.dosen) return { ok: true, skipped: true };   // progres baca dosen tidak dicatat
    need(isTm(body.tm), 'Pertemuan tidak valid.');
    need(Number.isInteger(body.slide) && body.slide >= 0 && body.slide < 200, 'Nomor bahasan tidak valid.');
    await db()`INSERT INTO progress (nim, tm, slide) VALUES (${user.nim}, ${body.tm}, ${body.slide})
      ON CONFLICT (nim, tm) DO UPDATE SET slide = GREATEST(progress.slide, EXCLUDED.slide), updated_at = NOW()`;
    return { ok: true };
  }
}, { auth: true });
