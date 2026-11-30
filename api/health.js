/* GET /api/health — dipakai website untuk mendeteksi mode online (database aktif) */
import { route } from './_lib.js';
export default route({ GET: async () => ({ ok: true, time: new Date().toISOString() }) });
