/* POST /api/login  { nim, secret }
   Mahasiswa: secret = NIM. Admin: secret = ADMIN_PASSWORD. Dosen: nim = id dosen, secret = DOSEN_PASSWORD. */
import { route, config, signToken, safeEqual, HttpError, need } from './_lib.js';

export default route({
  POST: async ({ body }) => {
    const nim = String(body.nim || ''), sec = String(body.secret || '');
    need(nim && sec, 'Nama dan NIM/kata sandi wajib diisi.');
    const { byNim, adminNim, dosenById } = config();
    // Akun dosen (lihat-saja)
    const d = dosenById.get(nim);
    if (d){
      const pw = process.env.DOSEN_PASSWORD;
      if (!pw) throw new HttpError(500, 'DOSEN_PASSWORD belum diatur di Vercel.');
      if (!safeEqual(sec, pw)) throw new HttpError(401, 'Kata sandi dosen salah.');
      return { token: signToken({ nim, dosen: true, admin: false, tutor: false }), user: { nim, nama: d.nama, dosen: true, admin: false } };
    }
    const m = byNim.get(nim);
    if (!m) throw new HttpError(401, 'Nama tidak terdaftar.');
    const admin = nim === adminNim;
    if (admin){
      const pw = process.env.ADMIN_PASSWORD;
      if (!pw) throw new HttpError(500, 'ADMIN_PASSWORD belum diatur di Vercel.');
      if (!safeEqual(sec, pw)) throw new HttpError(401, 'Kata sandi salah.');
    } else if (sec.replace(/\D/g, '') !== nim) {
      throw new HttpError(401, 'NIM tidak cocok dengan nama yang dipilih.');
    }
    return { token: signToken({ nim, admin, tutor: false }), user: { nim, nama: m.nama, admin } };
  }
});
