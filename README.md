# temanku.liah — Paket Starter Siap Pakai (Rp 0 Stack)

Isi paket ini:
1. **`public/demo-temanku-liah.html`** — Versi aplikasi UI lengkap yang sudah kamu setujui (bisa langsung dibuka di browser tanpa install apa pun!).
2. **Project Next.js 15 + Supabase + Google Drive API (`drive.file`) + OpenAlex API + Naelza AI (Gemini API)**.
3. **`supabase/migrations/001_full_schema.sql`** — Skema database lengkap Fase 1 & 2 dengan Row Level Security.

## Langkah Aktivasi Akhir (Yang Perlu Kamu Isi Sendiri)

Karena alasan keamanan, kunci akun pribadimu harus kamu tempel sendiri:

1. **Install dependency**
   ```bash
   npm install
   cp .env.local.example .env.local
   ```
2. **Supabase (Gratis)**
   - Buat project di https://supabase.com
   - Jalankan isi file `supabase/migrations/001_full_schema.sql` di **SQL Editor**
   - Salin `Project URL` dan `anon public key` ke `.env.local`
3. **Google Cloud Console (Gratis)**
   - Aktifkan **Google Drive API**
   - Buat **OAuth 2.0 Client ID** (Authorized redirect URI: `https://<project-ref>.supabase.co/auth/v1/callback`)
   - Tempel Client ID & Client Secret di Supabase **Authentication → Providers → Google**
   - Tambahkan emailmu & temanmu di *OAuth Consent Screen → Test Users*
4. **Naelza AI / Gemini API (Gratis)**
   - Buat API key di https://aistudio.google.com/app/apikey
   - Tempel ke `GEMINI_API_KEY` di `.env.local`
5. **Jalankan**
   ```bash
   npm run dev
   ```
   Buka `http://localhost:3000` (atau langsung double-click `public/demo-temanku-liah.html` untuk pakai versi UI standalone).
