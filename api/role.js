/* POST /api/role  { role: "tutor"|"mahasiswa", pin }
   Peran Tutor membuka Rekap Kelas; PIN dicek terhadap TUTOR_PIN. Mengembalikan token baru. */
import { route, signToken, safeEqual, HttpError, need, noDosen } from './_lib.js';

export default route({
  POST: async ({ body, user }) => {
    noDosen(user, 'Akun dosen sudah dapat melihat Rekap Kelas tanpa beralih peran.');
    const role = body.role === 'tutor' ? 'tutor' : 'mahasiswa';
    if (role === 'tutor'){
      const pin = process.env.TUTOR_PIN;
      if (!pin) throw new HttpError(500, 'TUTOR_PIN belum diatur di Vercel.');
      need(body.pin, 'Masukkan PIN tutor.');
      if (!safeEqual(String(body.pin), pin)) throw new HttpError(401, 'PIN tidak sesuai.');
    }
    return { role, token: signToken({ nim: user.nim, admin: !!user.admin, tutor: role === 'tutor' }) };
  }
}, { auth: true });
