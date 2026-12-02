/* /api/attempts
   GET  → semua hasil pengerjaan kelas (untuk leaderboard & rekap)
   POST → simpan satu hasil paket milik pengguna yang sedang masuk */
import { route, db, isTm, num, need, nameOf, noDosen } from './_lib.js';

const toClient = r => ({
  id: Number(r.id), user: { key: r.nim, nim: r.nim, name: nameOf(r.nim) },
  tm: r.tm, pkg: r.pkg, score: r.score, raw: r.raw, acc: r.acc, spd: r.spd,
  correct: r.correct, n: r.n, time: r.time_s, tutor: r.tutor, date: new Date(r.created_at).getTime()
});

export default route({
  GET: async () => {
    const rows = await db()`SELECT * FROM attempts ORDER BY created_at ASC LIMIT 20000`;
    return { items: rows.map(toClient) };
  },
  POST: async ({ body: a, user }) => {
    noDosen(user);
    need(isTm(a.tm), 'Pertemuan tidak valid.');
    need(Number.isInteger(a.pkg) && a.pkg >= 0 && a.pkg <= 9, 'Paket tidak valid.');
    need(Number.isInteger(a.n) && a.n >= 1 && a.n <= 100, 'Jumlah soal tidak valid.');
    need(Number.isInteger(a.correct) && a.correct >= 0 && a.correct <= a.n, 'Jumlah benar tidak valid.');
    need(num(a.acc, 0, 90) && num(a.spd, 0, 10) && num(a.raw, 0, 100), 'Nilai tidak valid.');
    need(Math.abs(a.acc + a.spd - a.raw) < 0.01 && Math.abs(a.acc - 90 * a.correct / a.n) < 0.01, 'Rincian nilai tidak konsisten.');
    need(num(a.time, 0, 6 * 3600), 'Waktu tidak valid.');
    const score = Math.round(a.raw);
    const [r] = await db()`INSERT INTO attempts (nim, tm, pkg, score, raw, acc, spd, correct, n, time_s, tutor)
      VALUES (${user.nim}, ${a.tm}, ${a.pkg}, ${score}, ${a.raw}, ${a.acc}, ${a.spd}, ${a.correct}, ${a.n}, ${a.time}, ${!!user.tutor})
      RETURNING *`;
    return { item: toClient(r) };
  }
}, { auth: true });
