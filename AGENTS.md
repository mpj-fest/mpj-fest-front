# AGENTS.md — Frontend `mpj-fest-front` (React 19 + Vite + Tailwind v4)

Ringkasan lengkap proyek ada di `../AGENTS.md` (root `C:\Project MPJ-Fest`) dan
`docs/HANDOFF-SESI-2026-09-11.md` di repo ini. Berkas ini = catatan teknis khusus frontend.

## Menjalankan

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # validasi utama (lint TIDAK dikonfigurasi — jangan andalkan npm run lint)
```

**Berkas env (penting!):**

| Berkas | Isi | Status |
|---|---|---|
| `.env` | `VITE_API_URL=https://api-mpj-fest.ingintau.my.id/api/` (produksi) | **di-commit**, dipakai GitHub Actions |
| `.env.local` | `VITE_API_URL=http://localhost:8000/api/` untuk dev lokal | masuk `.gitignore` (`*.local`) — jangan di-commit |

Jangan mengubah `.env` untuk keperluan dev — build produksi (CI) membaca berkas itu.

## Deploy

Push ke **`develop`** → `.github/workflows/deploy.yml` → `npm run build` → push `dist/` ke
branch **`gh-pages`** → user menjalankan `git pull origin gh-pages` di hosting + hard refresh.

Verifikasi deploy (jangan menebak):
- `git fetch origin gh-pages && git log -1 --format=%s origin/gh-pages` → pesan `deploy: <sha>`
  harus sama dengan HEAD `develop`.
- Keberadaan chunk halaman baru: `git ls-tree -r --name-only origin/gh-pages | grep <NamaPage>`.
- Jangan pakai HTTP 200 di prod sebagai bukti (SPA fallback mengembalikan `index.html` 200);
  cek `content_type` — `text/javascript` berarti file benar-benar ada.

## Konvensi UI (dikunci user)

- **Bahasa Indonesia** untuk semua teks UI, toast, dan komentar.
- Palet induk MPJ: hijau `#2a7d4b`/`#2a7d4bcc`, emas `#e4b93a`/`#c88f1e`, ramp gelap
  `#2a7d4b→#256a4a→#143927`. **Jangan** pakai biru/indigo (palet proyek lain).
- Tema light premium, kontras aman, kartu putih polos (border, tanpa shadow dasar).
- **Dilarang** memakai kata **"PIC"** di UI → "Anggota Perwakilan" / "Anggota: {nama}" /
  "pengurus pesantren". Sapu: `grep -rn "\bPIC\b" src` (harus kosong).
- Sapuan istilah massal: tulis **satu skrip Python** (walk `src`, `str.replace`, cetak daftar
  berkas) lalu hapus skripnya; jangan puluhan patch manual.
- Menu per role ada di `src/config/sidebarMenu.js`; menu khusus Admin Pesantren memakai flag
  `requiresAdminPesantren` dan **wajib difilter di dua komponen**: `components/dashboard/Sidebar.jsx`
  **dan** `components/dashboard/MobileBottomNav.jsx`.

## Pitfall FE (semua pernah terjadi)

1. **State dari data async**: `useState(data?.x || [])` hanya jalan sekali (data belum ada) →
   fitur "baru muncul kalau dibuka ulang". Sinkronkan dengan `useEffect(..., [data?.id])`
   (dependensi **id**, bukan objek — refetch latar bisa menimpa isian pengguna).
2. **`refetch` tanpa destructure** → `ReferenceError` setelah mutasi sukses (UI diam, tanpa notifikasi).
3. **Error ditelan `console.log`** di `catch` → user hanya bilang "tidak bisa". Wajib: validasi
   klien, `try/catch`, toast sukses **dan** pesan server, `disabled={mutation.isPending}`,
   invalidasi query daftar.
4. **Import lintas fitur wajib alias** `@/features/...` — jalur relatif `../api/...` dari fitur
   lain membuat build gagal `[UNRESOLVED_IMPORT]`.
5. **Kontrak data**: bandingkan kunci yang dibaca FE dengan yang dikirim BE (camelCase vs
   snake_case) sebelum menuduh backend.
6. **Lint otomatis alat** melaporkan `Cannot find module 'C:\c\...'` karena path ber-spasi —
   bukan error file; verifikasi dengan `npm run build`.

## Titik masuk yang sering disentuh

`app/router/routes.jsx` · `config/sidebarMenu.js` · `src/index.css` (token warna) ·
`src/lib/axios.js` · `features/claim-account/**` (klaim NIP) ·
`features/institution/pages/LembagaPage.jsx` (Kelola Pesantren: Akun Anggota & Pendaftaran) ·
`features/judge/pages/JudgeAssessmentPage.jsx` (penilaian + kunci nilai) ·
`features/admin-event/pages/SubmissionDetailPage.jsx` (verifikasi karya) ·
`features/participant/pages/{DashboardPage,MyAttendancePage}.jsx` ·
`features/super-admin/pages/{ReportsPage,PesantrenAdminsPage}.jsx` ·
`features/landing/components/**` (landing & section "Dua Jalur Peserta").
