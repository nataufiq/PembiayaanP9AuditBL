-- =========================================================
-- Struktur database Pembiayaan Pemerintah Lab (Postgres / Neon)
-- Tidak wajib dijalankan: tabel dibuat otomatis oleh api/_lib.js
-- pada pemanggilan API pertama. File ini untuk referensi.
-- =========================================================
CREATE TABLE IF NOT EXISTS attempts (      -- hasil setiap pengerjaan paket
  id BIGSERIAL PRIMARY KEY,
  nim TEXT NOT NULL, tm TEXT NOT NULL, pkg INT NOT NULL,
  score INT NOT NULL, raw REAL NOT NULL, acc REAL NOT NULL, spd REAL NOT NULL,
  correct INT NOT NULL, n INT NOT NULL, time_s REAL NOT NULL,
  tutor BOOLEAN NOT NULL DEFAULT FALSE,      -- dikerjakan dalam mode Tutor (tidak masuk leaderboard)
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS attempts_tm_idx ON attempts (tm, pkg);

CREATE TABLE IF NOT EXISTS progress (      -- bahasan ringkasan terakhir yang dibaca
  nim TEXT NOT NULL, tm TEXT NOT NULL, slide INT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (nim, tm)
);

CREATE TABLE IF NOT EXISTS aktivitas (     -- satu rekaman poin keaktifan
  id BIGSERIAL PRIMARY KEY,
  nim TEXT NOT NULL, tm INT NOT NULL, ket TEXT NOT NULL DEFAULT '',
  poin INT NOT NULL DEFAULT 1,               -- jumlah poin dalam rekaman ini
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS konten (        -- video YouTube, link materi inti & bahan kuliah dari panel admin
  id BIGSERIAL PRIMARY KEY,
  jenis TEXT NOT NULL CONSTRAINT konten_jenis_v2 CHECK (jenis IN ('video','tautan','dokumen')),  -- dokumen = bahan kuliah (Google Drive)
  tm INT NOT NULL, judul TEXT NOT NULL, url TEXT NOT NULL, ket TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS notif (         -- notifikasi; nim NULL = untuk semua mahasiswa
  id BIGSERIAL PRIMARY KEY, nim TEXT, tipe TEXT NOT NULL, teks TEXT NOT NULL,
  link TEXT NOT NULL DEFAULT '', ref TEXT, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS notif_ref_idx ON notif (ref);
CREATE TABLE IF NOT EXISTS notif_read (    -- penanda notifikasi terakhir yang dibaca per mahasiswa
  nim TEXT PRIMARY KEY, last_id BIGINT NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS tugas (         -- tugas individu & kelompok
  id BIGSERIAL PRIMARY KEY,
  jenis TEXT NOT NULL CHECK (jenis IN ('individu','kelompok')),
  tm INT, judul TEXT NOT NULL, deskripsi TEXT NOT NULL DEFAULT '', link TEXT NOT NULL DEFAULT '',
  deadline TIMESTAMPTZ NOT NULL,                     -- disimpan dalam UTC, ditampilkan dalam WIB
  kelompok JSONB NOT NULL DEFAULT '[]'::jsonb,       -- [{"nama":"Kelompok 1","anggota":["NIM",...]}]
  lampiran JSONB NOT NULL DEFAULT '[]'::jsonb,       -- [{"nama","url","jenis":"file"|"link","ukuran"}]
  kumpul BOOLEAN NOT NULL DEFAULT false,             -- true = mahasiswa mengumpulkan link Google Drive
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS pengumpulan (   -- link Google Drive per mahasiswa (tugas kelompok: satu baris per kelompok)
  tugas_id BIGINT NOT NULL REFERENCES tugas(id) ON DELETE CASCADE,
  nim TEXT NOT NULL,                                 -- pengirim terakhir
  jenis TEXT NOT NULL CHECK (jenis IN ('pdf','lain')),
  link TEXT NOT NULL, catatan TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (tugas_id, nim)
);

-- Contoh kueri berguna di SQL Editor Neon:
-- SELECT nim, SUM(poin) AS poin FROM aktivitas GROUP BY nim ORDER BY poin DESC;
-- SELECT nim, tm, MAX(score) FROM attempts WHERE NOT tutor GROUP BY nim, tm;
