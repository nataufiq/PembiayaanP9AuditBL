/* /api/kumpul — pengumpulan tugas lewat link Google Drive
   GET              → dosen/admin: semua pengumpulan; mahasiswa: miliknya + milik anggota kelompoknya
   POST { tugas, jenis:"pdf"|"lain", link, catatan } → mahasiswa yang ditugaskan; mengirim ulang = menimpa
   DELETE ?tugas=…  → membatalkan pengumpulan sendiri (atau kelompoknya)
   Tugas kelompok: satu pengumpulan per kelompok. Anggota mana pun boleh mengirim/menimpa;
   pengumpulan anggota lain di kelompok yang sama diganti oleh kiriman terbaru.
   Pengumpulan sesudah deadline tetap diterima tetapi ditandai terlambat. */
import { route, db, config, need, HttpError, notify } from './_lib.js';

const js = v => typeof v === 'string' ? JSON.parse(v) : (v || []);
/** Ambil ID file dari link Google Drive (…/file/d/ID/…, ?id=ID) */
export function driveId(link){
  try {
    const u = new URL(link);
    const m = u.pathname.match(/\/(?:file\/d|document\/d|spreadsheets\/d|presentation\/d)\/([\w-]{10,})/);
    return m ? m[1] : (u.searchParams.get('id') || '').match(/^[\w-]{10,}$/)?.[0] || '';
  } catch { return ''; }
}
const isDrive = u => /^(drive|docs)\.google\.com$/.test(u.hostname);
function toClient(r, deadline){
  const { byNim } = config(), id = r.jenis === 'pdf' ? driveId(r.link) : '';
  return { tugas: String(r.tugas_id), nim: r.nim, nama: byNim.get(r.nim)?.nama || r.nim, jenis: r.jenis, link: r.link,
    preview: id ? `https://drive.google.com/file/d/${id}/preview` : '', catatan: r.catatan || '',
    t: new Date(r.updated_at).getTime(), dibuat: new Date(r.created_at).getTime(),
    telat: deadline != null && new Date(r.updated_at).getTime() > new Date(deadline).getTime() };
}
/** Anggota yang "satu pengumpulan" dengan nim ini untuk tugas tsb. (null = tidak ditugaskan) */
function teamOf(t, nim){
  if (t.jenis !== 'kelompok') return [nim];
  const g = js(t.kelompok).find(g => g.anggota.includes(nim));
  return g ? g.anggota : null;
}
async function getTugas(v){
  const id = Number(v); need(Number.isInteger(id) && id > 0, 'Tugas tidak valid.');
  const [t] = await db()`SELECT id, jenis, judul, deadline, kelompok, kumpul FROM tugas WHERE id = ${id}`;
  if (!t) throw new HttpError(404, 'Tugas tidak ditemukan.');
  return t;
}
function student(user){ if (!user || user.dosen) throw new HttpError(403, 'Akun dosen tidak mengumpulkan tugas.'); }

export default route({
  GET: async ({ user }) => {
    const rows = await db()`SELECT p.*, t.deadline, t.jenis AS tjenis, t.kelompok FROM pengumpulan p JOIN tugas t ON t.id = p.tugas_id ORDER BY p.updated_at DESC`;
    const all = user.dosen || user.admin;
    return { items: rows.filter(r => all || (teamOf({ jenis: r.tjenis, kelompok: r.kelompok }, user.nim) || []).includes(r.nim))
      .map(r => toClient(r, r.deadline)) };
  },
  POST: async ({ body, user }) => {
    student(user);
    const t = await getTugas(body.tugas);
    need(t.kumpul, 'Tugas ini tidak menerima pengumpulan lewat website.');
    const team = teamOf(t, user.nim);
    if (!team) throw new HttpError(403, 'Kamu belum tercantum di kelompok mana pun untuk tugas ini.');
    const jenis = body.jenis === 'pdf' ? 'pdf' : body.jenis === 'lain' ? 'lain' : null;
    need(jenis, 'Pilih jenis dokumen: PDF atau selain PDF.');
    const raw = String(body.link || '').trim().slice(0, 600);
    let u; try { u = new URL(raw); } catch { throw new HttpError(400, 'Tempel link Google Drive yang lengkap (diawali https://).'); }
    need(u.protocol === 'https:' && isDrive(u), 'Link harus dari Google Drive (drive.google.com atau docs.google.com).');
    if (jenis === 'pdf') need(driveId(u.toString()), 'Untuk PDF, gunakan link file (bukan folder): klik kanan file di Drive → Bagikan → Salin link.');
    const catatan = String(body.catatan || '').trim().slice(0, 500);
    const others = team.filter(n => n !== user.nim);
    if (others.length) await db()`DELETE FROM pengumpulan WHERE tugas_id = ${t.id} AND nim = ANY(${others})`;
    const [r] = await db()`INSERT INTO pengumpulan (tugas_id, nim, jenis, link, catatan) VALUES (${t.id}, ${user.nim}, ${jenis}, ${u.toString()}, ${catatan})
      ON CONFLICT (tugas_id, nim) DO UPDATE SET jenis = EXCLUDED.jenis, link = EXCLUDED.link, catatan = EXCLUDED.catatan, updated_at = NOW() RETURNING *`;
    // Kabari anggota kelompok lain
    const nama = config().byNim.get(user.nim)?.nama || user.nim;
    for (const n of others) await notify({ nim: n, tipe: 'tugas', link: 'tugas', ref: `kumpul:${t.id}`, teks: `${nama} mengumpulkan tugas kelompok "${t.judul}".` });
    return { item: toClient(r, t.deadline) };
  },
  DELETE: async ({ query, user }) => {
    student(user);
    const t = await getTugas(query.tugas);
    const team = teamOf(t, user.nim) || [user.nim];
    await db()`DELETE FROM pengumpulan WHERE tugas_id = ${t.id} AND nim = ANY(${team})`;
    return { ok: true };
  }
}, { auth: true });
