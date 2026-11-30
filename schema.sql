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

CREATE TABLE IF NOT EXISTS aktivitas (     -- 1 baris = 1 aktivitas = 1 poin
  id BIGSERIAL PRIMARY KEY,
  nim TEXT NOT NULL, tm INT NOT NULL, ket TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ
);

-- Contoh kueri berguna di SQL Editor Neon:
-- SELECT nim, COUNT(*) AS poin FROM aktivitas GROUP BY nim ORDER BY poin DESC;
-- SELECT nim, tm, MAX(score) FROM attempts WHERE NOT tutor GROUP BY nim, tm;
