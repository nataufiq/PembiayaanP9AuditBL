/* /api/notif — notifikasi untuk pengguna yang sedang masuk
   GET  → 40 notifikasi terbaru (untuk semua + khusus dirinya) dan penanda terakhir dibaca
   POST { last_id } → tandai sudah dibaca sampai id tersebut */
import { route, db, need } from './_lib.js';

export default route({
  GET: async ({ user }) => {
    const sql = db();
    // Admin tidak menerima notifikasi siaran hasil tindakannya sendiri
    const rows = user.admin
      ? await sql`SELECT * FROM notif WHERE nim = ${user.nim} ORDER BY id DESC LIMIT 40`
      : await sql`SELECT * FROM notif WHERE nim IS NULL OR nim = ${user.nim} ORDER BY id DESC LIMIT 40`;
    const [r] = await sql`SELECT last_id FROM notif_read WHERE nim = ${user.nim}`;
    return {
      lastRead: Number(r?.last_id || 0),
      items: rows.map(n => ({ id: Number(n.id), tipe: n.tipe, teks: n.teks, link: n.link, t: new Date(n.created_at).getTime(), pribadi: !!n.nim }))
    };
  },
  POST: async ({ body, user }) => {
    const id = Number(body.last_id);
    need(Number.isInteger(id) && id >= 0, 'Penanda tidak valid.');
    await db()`INSERT INTO notif_read (nim, last_id) VALUES (${user.nim}, ${id})
      ON CONFLICT (nim) DO UPDATE SET last_id = GREATEST(notif_read.last_id, EXCLUDED.last_id)`;
    return { ok: true };
  }
}, { auth: true });
