/* =========================================================
   _lib.js — perlengkapan bersama semua fungsi API
   (file berawalan "_" tidak dijadikan endpoint oleh Vercel)
   ---------------------------------------------------------
   Environment variable yang dibutuhkan (Vercel → Settings → Environment Variables):
   - DATABASE_URL    : otomatis terisi saat Neon dipasang dari Vercel Marketplace
   - TOKEN_SECRET    : teks acak panjang untuk menandatangani token login
   - ADMIN_PASSWORD  : kata sandi admin (Nur Achmad Taufiq)
   - TUTOR_PIN       : PIN untuk beralih ke peran Tutor
   - DOSEN_PASSWORD  : kata sandi akun dosen (lihat-saja)
   - BLOB_READ_WRITE_TOKEN (atau BLOB_STORE_ID) : otomatis terisi saat Vercel Blob dipasang; untuk lampiran tugas
   ========================================================= */
import { neon } from '@neondatabase/serverless';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

/** Galat dengan kode HTTP yang pesannya aman ditampilkan ke pengguna */
export class HttpError extends Error { constructor(status, message){ super(message); this.status = status; } }

/* ---------- Database ---------- */
let _sql = null;
export function db(){
  if (globalThis.__PP_TEST_SQL__) return globalThis.__PP_TEST_SQL__;   // hanya untuk pengujian lokal
  if (!_sql){
    const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
    if (!url) throw new HttpError(500, 'DATABASE_URL belum diatur. Pasang Neon dari Vercel Marketplace.');
    _sql = neon(url);
  }
  return _sql;
}

/** Buat tabel bila belum ada (dijalankan sekali per instance fungsi) */
let _ready = null;
export function ensureSchema(){
  if (!_ready) _ready = (async () => {
    const sql = db();
    await sql`CREATE TABLE IF NOT EXISTS attempts (
      id BIGSERIAL PRIMARY KEY, nim TEXT NOT NULL, tm TEXT NOT NULL, pkg INT NOT NULL,
      score INT NOT NULL, raw REAL NOT NULL, acc REAL NOT NULL, spd REAL NOT NULL,
      correct INT NOT NULL, n INT NOT NULL, time_s REAL NOT NULL, tutor BOOLEAN NOT NULL DEFAULT FALSE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`;
    await sql`CREATE INDEX IF NOT EXISTS attempts_tm_idx ON attempts (tm, pkg)`;
    await sql`CREATE TABLE IF NOT EXISTS progress (
      nim TEXT NOT NULL, tm TEXT NOT NULL, slide INT NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), PRIMARY KEY (nim, tm))`;
    await sql`CREATE TABLE IF NOT EXISTS aktivitas (
      id BIGSERIAL PRIMARY KEY, nim TEXT NOT NULL, tm INT NOT NULL, ket TEXT NOT NULL DEFAULT '',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ)`;
    // Kolom poin (jumlah poin per rekaman). Rekaman lama otomatis bernilai 1.
    await sql`ALTER TABLE aktivitas ADD COLUMN IF NOT EXISTS poin INT NOT NULL DEFAULT 1`;
    // Konten yang dikelola admin dari website: video YouTube & link materi inti
    await sql`CREATE TABLE IF NOT EXISTS konten (
      id BIGSERIAL PRIMARY KEY, jenis TEXT NOT NULL CHECK (jenis IN ('video','tautan')),
      tm INT NOT NULL, judul TEXT NOT NULL, url TEXT NOT NULL, ket TEXT NOT NULL DEFAULT '',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ)`;
    // Jenis "dokumen" = bahan kuliah (link Google Drive, ditampilkan tersemat)
    await sql`DO $$ BEGIN
      IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'konten_jenis_v2') THEN
        ALTER TABLE konten DROP CONSTRAINT IF EXISTS konten_jenis_check;
        ALTER TABLE konten ADD CONSTRAINT konten_jenis_v2 CHECK (jenis IN ('video','tautan','dokumen'));
      END IF; END $$`;
    // Notifikasi dari server: nim NULL = untuk semua mahasiswa, nim terisi = untuk satu mahasiswa
    await sql`CREATE TABLE IF NOT EXISTS notif (
      id BIGSERIAL PRIMARY KEY, nim TEXT, tipe TEXT NOT NULL, teks TEXT NOT NULL,
      link TEXT NOT NULL DEFAULT '', ref TEXT, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`;
    await sql`CREATE INDEX IF NOT EXISTS notif_ref_idx ON notif (ref)`;
    await sql`CREATE TABLE IF NOT EXISTS notif_read (nim TEXT PRIMARY KEY, last_id BIGINT NOT NULL DEFAULT 0)`;
    // Tugas individu & kelompok; kelompok = [{nama, anggota:[nim,...]}] disimpan sebagai JSON
    await sql`CREATE TABLE IF NOT EXISTS tugas (
      id BIGSERIAL PRIMARY KEY, jenis TEXT NOT NULL CHECK (jenis IN ('individu','kelompok')),
      tm INT, judul TEXT NOT NULL, deskripsi TEXT NOT NULL DEFAULT '', link TEXT NOT NULL DEFAULT '',
      deadline TIMESTAMPTZ NOT NULL, kelompok JSONB NOT NULL DEFAULT '[]'::jsonb,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ)`;
    // Lampiran tugas: [{nama, url, jenis:"file"|"link", ukuran}]
    await sql`ALTER TABLE tugas ADD COLUMN IF NOT EXISTS lampiran JSONB NOT NULL DEFAULT '[]'::jsonb`;
    // Pengumpulan tugas lewat link Google Drive (aktif bila tugas.kumpul = true)
    await sql`ALTER TABLE tugas ADD COLUMN IF NOT EXISTS kumpul BOOLEAN NOT NULL DEFAULT false`;
    await sql`CREATE TABLE IF NOT EXISTS pengumpulan (
      tugas_id BIGINT NOT NULL REFERENCES tugas(id) ON DELETE CASCADE, nim TEXT NOT NULL,
      jenis TEXT NOT NULL CHECK (jenis IN ('pdf','lain')), link TEXT NOT NULL, catatan TEXT NOT NULL DEFAULT '',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      PRIMARY KEY (tugas_id, nim))`;
  })().catch(e => { _ready = null; throw e; });
  return _ready;
}

/* ---------- Daftar mahasiswa (dibaca dari data/mahasiswa.js) ---------- */
let _cfg = null;
export function config(){
  if (!_cfg){
    const file = path.join(process.cwd(), 'data', 'mahasiswa.js');
    const ctx = { window: {} };
    vm.runInNewContext(fs.readFileSync(file, 'utf8'), ctx, { timeout: 500 });
    const roster = ctx.window.PP_MAHASISWA || [];
    const dosen = (ctx.window.PP_DOSEN || []).filter(d => d && d.id);
    _cfg = { roster, adminNim: String(ctx.window.PP_ADMIN_NIM || ''), byNim: new Map(roster.map(m => [m.nim, m])),
             dosenById: new Map(dosen.map(d => [String(d.id), d])) };
  }
  return _cfg;
}

/* ---------- Token login (HMAC-SHA256, berlaku 30 hari) ---------- */
const b64u = s => Buffer.from(s).toString('base64url');
function secret(){
  const s = process.env.TOKEN_SECRET;
  if (!s || s.length < 16) throw new HttpError(500, 'TOKEN_SECRET belum diatur (minimal 16 karakter).');
  return s;
}
const sigOf = body => crypto.createHmac('sha256', secret()).update(body).digest('base64url');
export function signToken(payload){
  const body = b64u(JSON.stringify({ ...payload, exp: Date.now() + 30 * 864e5 }));
  return body + '.' + sigOf(body);
}
export function readToken(req){
  const h = req.headers?.authorization || '';
  const tok = h.startsWith('Bearer ') ? h.slice(7) : '';
  if (!tok.includes('.')) return null;
  const [body, sig] = tok.split('.');
  const good = sigOf(body);
  if (sig.length !== good.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(good))) return null;
  try {
    const p = JSON.parse(Buffer.from(body, 'base64url').toString());
    const c = config();
    if (!p.exp || p.exp < Date.now()) return null;
    if (p.dosen ? !c.dosenById.has(p.nim) : !c.byNim.has(p.nim)) return null;
    return p;
  } catch { return null; }
}
/** Bandingkan dua teks tanpa membocorkan panjang/isi lewat waktu proses */
export function safeEqual(a, b){
  const ha = crypto.createHash('sha256').update(String(a)).digest();
  const hb = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(ha, hb);
}

/* ---------- Pembungkus handler ---------- */
function send(res, status, data){
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(data));
}
async function readBody(req){
  if (req.body !== undefined) return typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  const chunks = []; for await (const c of req) chunks.push(c);
  const raw = Buffer.concat(chunks).toString(); return raw ? JSON.parse(raw) : {};
}
/**
 * route({ GET: fn, POST: fn, ... }) → handler Vercel.
 * Setiap fn menerima { req, body, user, query } dan mengembalikan objek JSON.
 * Pilihan `auth: true` mewajibkan token login.
 */
export function route(methods, { auth = false } = {}){
  return async (req, res) => {
    try {
      const fn = methods[req.method];
      if (!fn) throw new HttpError(405, 'Metode tidak didukung.');
      await ensureSchema();
      const user = readToken(req);
      if (auth && !user) throw new HttpError(401, 'Sesi berakhir. Silakan masuk lagi.');
      let body = {};
      if (req.method !== 'GET' && req.method !== 'HEAD'){
        try { body = await readBody(req); } catch { throw new HttpError(400, 'Format data tidak valid.'); }
      }
      const query = req.query || Object.fromEntries(new URL(req.url, 'http://x').searchParams);
      send(res, 200, await fn({ req, body, user, query }));
    } catch (e) {
      if (e instanceof HttpError) return send(res, e.status, { error: e.message });
      console.error(e);
      send(res, 500, { error: 'Terjadi kesalahan di server.' });
    }
  };
}

/* ---------- Validasi kecil ---------- */
export const isTm = v => typeof v === 'string' && /^tm(0[1-9]|1[0-4])$/.test(v);
export const num = (v, lo, hi) => typeof v === 'number' && Number.isFinite(v) && v >= lo && v <= hi;
export function need(cond, msg){ if (!cond) throw new HttpError(400, msg); }
/** Akun dosen hanya boleh melihat; tolak tindakan yang menyimpan data latihan */
export function noDosen(user, msg = 'Akun dosen hanya dapat melihat, tidak dapat mengerjakan latihan soal.'){ if (user && user.dosen) throw new HttpError(403, msg); }
export function nameOf(nim){ return config().byNim.get(nim)?.nama || nim; }

/* ---------- Penyimpanan file (Vercel Blob) ---------- */
/** Modul @vercel/blob (atau tiruan saat pengujian lokal) */
export async function blob(){ return globalThis.__PP_TEST_BLOB__ || await import('@vercel/blob'); }
/** URL file milik Vercel Blob (yang boleh dihapus oleh server) */
export const isBlobUrl = u => { try { return /\.blob\.vercel-storage\.com$/.test(new URL(u).hostname) || (globalThis.__PP_TEST_BLOB__ && u.startsWith('https://test-blob.local/')); } catch { return false; } };
export async function delBlobs(urls){
  const list = urls.filter(isBlobUrl); if (!list.length) return;
  try { await (await blob()).del(list); } catch (e) { console.error('Gagal menghapus lampiran', e); }
}

/* ---------- Notifikasi ---------- */
/** Buat notifikasi. nim = null → untuk semua mahasiswa. ref menautkan notifikasi ke datanya
    (mis. "akt:12") agar ikut diperbarui/dihapus saat datanya berubah. */
export async function notify({ nim = null, tipe, teks, link = '', ref = null }){
  await db()`INSERT INTO notif (nim, tipe, teks, link, ref) VALUES (${nim}, ${tipe}, ${teks.slice(0, 300)}, ${link}, ${ref})`;
}
export async function unnotify(ref){ await db()`DELETE FROM notif WHERE ref = ${ref}`; }
