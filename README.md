# 🎰 BankrollPro — Betting Bankroll Manager

Aplikasi manajemen bankroll taruhan profesional dengan pelacakan taruhan, analitik performa, dan multi-bankroll management.

## ✨ Fitur

- 🔐 **Login & Register** — Autentikasi via Supabase (email/password + Google)
- 📊 **Dashboard** — Ringkasan bankroll, chart P/L, taruhan terbaru
- 📋 **Riwayat Taruhan** — Filter, search, CRUD taruhan
- 📈 **Analitik** — Win rate, ROI, performa per olahraga, streaks
- 💰 **Multi-Bankroll** — Kelola beberapa bankroll sekaligus
- ⚙️ **Pengaturan** — Profil, mata uang, tema, preferensi

## 🛠 Tech Stack

- **Frontend:** Next.js 16 (App Router)
- **Backend:** Supabase (Auth + PostgreSQL + RLS)
- **Styling:** Vanilla CSS (Dark Theme Premium)
- **Deployment:** Vercel

---

## 🚀 Setup & Deploy

### 1. Setup Supabase

1. Buat project baru di [supabase.com](https://supabase.com)
2. Buka **SQL Editor** → jalankan isi file `supabase-schema.sql`
3. Copy **Project URL** dan **Anon Key** dari **Settings → API**

### 2. Setup Environment Variables

Buat file `.env.local`:
```
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

### 3. Jalankan Lokal

```bash
npm install
npm run dev
```

Buka http://localhost:3000

### 4. Deploy ke Vercel

**Cara 1: Via Vercel CLI**
```bash
npx vercel login
npx vercel deploy --prod
```

**Cara 2: Via GitHub + Vercel Dashboard**
1. Push kode ke repository GitHub
2. Buka [vercel.com/new](https://vercel.com/new)
3. Import repository
4. Tambahkan Environment Variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
5. Klik **Deploy**

### 5. Setup Google OAuth (Opsional)

1. Di Supabase Dashboard → **Authentication → Providers → Google**
2. Enable Google provider
3. Masukkan Google OAuth Client ID & Secret
4. Set Redirect URL ke: `https://your-project.supabase.co/auth/v1/callback`

---

## 📁 Struktur Project

```
bankroll-pro/
├── src/
│   ├── app/
│   │   ├── layout.js          # Root layout
│   │   ├── globals.css        # Design system
│   │   ├── page.js            # Dashboard
│   │   ├── login/page.js      # Login
│   │   ├── register/page.js   # Register
│   │   ├── history/page.js    # Riwayat Taruhan
│   │   ├── analytics/page.js  # Analitik
│   │   ├── bankrolls/page.js  # Bankroll Management
│   │   └── settings/page.js   # Pengaturan
│   ├── components/
│   │   ├── Sidebar.js         # Navigasi sidebar
│   │   └── BetForm.js         # Modal tambah/edit taruhan
│   └── lib/
│       ├── supabase.js        # Supabase client + CRUD helpers
│       └── store.js           # State management + Supabase sync
├── supabase-schema.sql        # Database schema
├── vercel.json                # Vercel config
└── .env.local                 # Environment variables
```

## 🎮 Mode Demo

Jika Supabase belum dikonfigurasi, aplikasi otomatis berjalan dalam **Mode Demo** dengan data contoh. Tidak perlu setup database untuk mencoba.
