/* /api/aktivitas — poin keaktifan; satu rekaman bisa berisi beberapa poin
   GET    → semua orang (leaderboard aktivitas)
   POST   { nim, tm, poin, ket }      → admin: rekam poin
   PUT    { id, nim, tm, poin, ket }  → admin: ubah rekaman
   DELETE ?id=…                 → admin: hapus rekaman */
import { route, db, config, need, HttpError } from './_lib.js';

const toClient = r => ({ id: String(r.id), nim: r.nim, tm: r.tm, poin: Number(r.poin ?? 1), ket: r.ket || '', t: new Date(r.created_at).getTime() });
function admin(user){ if (!user || !user.admin) throw new HttpError(403, 'Hanya admin yang dapat mengubah aktivitas.'); }
function clean(b){
  const nim = String(b.nim || ''), tm = Number(b.tm), poin = Number(b.poin ?? 1), ket = String(b.ket || '').trim().slice(0, 120);
  need(config().byNim.has(nim), 'Mahasiswa tidak terdaftar.');
  need(Number.isInteger(tm) && tm >= 1 && tm <= 14, 'Pertemuan tidak valid.');
  need(Number.isInteger(poin) && poin >= 1 && poin <= 100, 'Poin harus bilangan bulat 1–100.');
  return { nim, tm, poin, ket };
}
const idOf = v => { const id = Number(v); need(Number.isInteger(id) && id > 0, 'ID rekaman tidak valid.'); return id; };

export default route({
  GET: async () => ({ items: (await db()`SELECT * FROM aktivitas ORDER BY created_at ASC`).map(toClient) }),
  POST: async ({ body, user }) => {
    admin(user); const { nim, tm, poin, ket } = clean(body);
    const [r] = await db()`INSERT INTO aktivitas (nim, tm, poin, ket) VALUES (${nim}, ${tm}, ${poin}, ${ket}) RETURNING *`;
    return { item: toClient(r) };
  },
  PUT: async ({ body, user }) => {
    admin(user); const id = idOf(body.id); const { nim, tm, poin, ket } = clean(body);
    const [r] = await db()`UPDATE aktivitas SET nim = ${nim}, tm = ${tm}, poin = ${poin}, ket = ${ket}, updated_at = NOW() WHERE id = ${id} RETURNING *`;
    if (!r) throw new HttpError(404, 'Rekaman tidak ditemukan.');
    return { item: toClient(r) };
  },
  DELETE: async ({ query, user }) => {
    admin(user); const id = idOf(query.id);
    const rows = await db()`DELETE FROM aktivitas WHERE id = ${id} RETURNING id`;
    if (!rows.length) throw new HttpError(404, 'Rekaman tidak ditemukan.');
    return { ok: true };
  }
});
