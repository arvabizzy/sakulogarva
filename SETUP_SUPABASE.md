# Setup Supabase — SakuLog

## 1. Buat project

1. Buka dashboard Supabase, buat project baru.
2. Simpan password database di password manager. Aplikasi tidak membutuhkannya.
3. Tunggu project berstatus aktif.

## 2. Buat database

1. Buka **SQL Editor** → **New query**.
2. Salin seluruh isi `supabase/schema.sql`.
3. Jalankan query sekali.

Skema ini membuat tabel, indeks, trigger status `lunas`, serta Row Level Security (RLS). Setiap akun hanya bisa membaca data miliknya sendiri.

## 3. Buat satu akun admin

1. Buka **Authentication** → **Users** → **Add user** → **Create new user**.
2. Masukkan email dan password admin Anda.
3. Aktifkan **Auto Confirm User**.
4. Buka **Authentication** → **Providers** → **Email**.
5. Nonaktifkan **Allow new users to sign up**.

Jangan gunakan service-role key pada frontend. Hanya pakai anon/publishable key.

## 4. Isi environment lokal

1. Salin `.env.example` menjadi `.env.local`.
2. Buka **Project Settings** → **API** di Supabase.
3. Isi nilai berikut:

```env
VITE_SUPABASE_URL=https://project-id.supabase.co
VITE_SUPABASE_ANON_KEY=anon_or_publishable_key_anda
```

4. Jalankan `npm run dev`.

`.env.local` sudah diabaikan Git. Jangan upload atau kirim isinya.

## 5. Konfigurasi Vercel

1. Hubungkan repository ke Vercel.
2. Tambahkan dua Environment Variables yang sama: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`.
3. Deploy. Vercel menyediakan HTTPS otomatis, syarat PWA.
4. Di Supabase **Authentication** → **URL Configuration**, isi **Site URL** dengan domain Vercel Anda.

## 6. Uji PWA

1. Buka URL produksi memakai Chrome Android atau Safari iPhone.
2. Pilih **Add to Home Screen**.
3. Buka shortcut; aplikasi harus tampil standalone tanpa address bar.

Jika ikon diubah, jalankan `npm run icons` lalu deploy ulang.
