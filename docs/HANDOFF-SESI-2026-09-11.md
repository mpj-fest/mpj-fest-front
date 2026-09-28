# Handoff Sesi — 11 September 2026

> Ringkasan lengkap perubahan sesi terakhir di mesin kerja (`C:\Project MPJ-Fest`),
> supaya sesi berikutnya (termasuk di perangkat lain) bisa langsung melanjutkan.
> Baca bersama `AGENTS.md` di folder yang sama.

---

## 1. Tinjauan singkat

Sesi ini menyelesaikan rangkaian **revisi major** MPJ Fest (peserta = lembaga untuk lomba)
sampai **peralihan total ke klaim akun berbasis NIP**, menutup semua temuan bug yang
dilaporkan user, dan menyiapkan **fresh install** (seeder) untuk pengujian fitur per fitur.

**Commit terakhir (saat dokumen ini ditulis):**

| Repo | Branch | Commit | Keterangan |
|---|---|---|---|
| `mpj-fest` (BE) | `main` | `86ce278` + commit seeder | klaim NIP, panel admin pesantren, seeder baru |
| `mpj-fest-front` (FE) | `develop` | `9d48729` + commit dokumen | halaman klaim NIP, Fase E UI, perbaikan bug |
| FE ter-deploy | `gh-pages` | `deploy: 9d48729` | asset entry `index-d9Hcqh0k.js` |

Rollback tersedia di kedua repo: branch **`backup/pre-revisi-major`**.

---

## 2. Perubahan besar (kebijakan & alur)

1. **Peserta = LEMBAGA (lomba) / ANGGOTA (non-lomba).**
   Lomba: `registrations.institution_id` + perwakilan (`pic_user_id`), satu lembaga satu entry
   per event, pembayaran per entry. Non-lomba: pendaftaran massal anggota.
2. **Tidak ada pendaftaran personal.** `POST /registrations` ditutup (403 + pesan pengarah);
   tombol daftar personal di halaman detail event diganti panel "Pendaftaran hanya melalui
   Admin Pesantren" + tautan ke menu Kelola Pesantren.
3. **Istilah**: "Admin Lembaga" → **"Admin Pesantren"**; kata **"PIC" dihapus** dari UI
   (→ "Anggota Perwakilan" / "Anggota: {nama}" / "pengurus pesantren").
4. **Akun anggota dibuatkan Admin Pesantren** (dari data MPJApps) — bukan klaim sendiri.
   Alasan: absen mandiri (tiket QR) dan unggah karya oleh perwakilan.
5. **Klaim NIAM dihapus** → klaim akun hanya **NIP**. `POST /auth/register/niam` → 403.
6. **1 NIP = 1 akun Admin Pesantren**, dengan panel pemulihan untuk panitia.
7. **Fase D**: nilai juri dikunci; formula agregasi `events.nilai_formula`.
8. **Fase E**: halaman Kehadiran peserta + rekap kehadiran anggota, sertifikat lintas-anggota
   untuk Admin Pesantren, halaman Laporan panitia (pisah lomba vs non-lomba + ekspor CSV).
9. **Pencarian NIP memakai snapshot lokal** (`institutions.nip`) — tidak butuh perubahan di
   MPJApps; disinkronkan via `php artisan mpj:sync-institutions`.

---

## 3. Backend — berkas & endpoint baru/berubah

**Baru**
- `app/Http/Controllers/API/PesantrenClaimController.php`
  → `GET /claim/pesantren/{nip}` (throttle 20/menit, publik)
  → `POST /claim/pesantren` (throttle 10/menit, publik; 201 + `token`)
  → guard 1 akun (409 + `maskName`/`maskContact`), tolak pesantren non-aktif, segarkan data dari MPJApps
- `app/Http/Controllers/API/PesantrenAdminController.php`
  → `GET /admin-pesantren/admins`, `POST /admin-pesantren/admins/{userId}/reset-password`,
  `POST /admin-pesantren/admins/{userId}/release` (grup `role:super_admin`)
- `app/Http/Controllers/API/ReportController.php`
  → `GET /reports/summary`, `GET /reports/events/{eventId}/participants`
- `app/Services/MemberAccountService.php` — buat/reset akun anggota (+ fallback email sintetis
  bila email MPJApps sudah dipakai)
- `app/Console/Commands/SyncInstitutions.php` — `php artisan mpj:sync-institutions`
- Migrasi: `2026_09_07_000001..000004`, `2026_09_11_000005_add_nip_to_users.php` (`users.nip`)

**Berubah**
- `AuthController::login` — login menerima **email / NIAM / NIP**; `registerWithNiam` → 403;
  `register` (akun publik) → 403; helper `maskName`, `maskContact`
- `AttendanceController` — `myHistory`, `institutionAttendance`
- `CertificateController` — scope pemilik/`pic_user_id`/Admin Pesantren; nama sertifikat dari
  `peserta_nama`, pesantren dari `institution.nama`
- `PaymentController` — riwayat & invoice mencakup scope lembaga
- `SubmissionController` — unggah/lihat karya untuk pemilik, `pic_user_id`, atau Admin Pesantren
- `RegistrationController` — `storeLembaga` (menerima `pic_mpjapps_id`), `bulkRegister`
  (akun dibuat otomatis), snapshot peserta (`peserta_nama/niam/mpjapps_id/jabatan`)
- `InstitutionController` — provision akun anggota + reset sandi + cache anggota ber-versi
- `AdminEventController::show` & `AdminUserController::adminEvents` — mengirim `managed_events`,
  `managed_event_ids`, `managed_events_count` eksplisit (perbaikan kunci camelCase/snake_case)

---

## 4. Frontend — halaman & perbaikan

**Baru**
- Klaim NIP: `features/claim-account/` → `NipSearchForm`, `PesantrenCard`, `PesantrenClaimForm`,
  `hooks/useCheckNip.js`, `schemas/claimPesantrenSchema.js` (alur NIAM dihapus: 9 berkas)
- Kehadiran: `features/participant/pages/MyAttendancePage.jsx` (+ menu **Kehadiran**)
- Laporan: `features/super-admin/pages/ReportsPage.jsx` (dipakai di `/super-admin/reports` &
  `/admin-event/reports`), `features/attendance/api/attendanceReportApi.js`
- Panel panitia: `features/super-admin/pages/PesantrenAdminsPage.jsx` +
  `api/pesantrenAdminApi.js` (menu **Admin Pesantren**)
- Landing: `features/landing/components/ParticipationSection.jsx` (section "Dua Jalur Peserta")

**Perbaikan bug penting**
| Keluhan user | Akar masalah | Perbaikan |
|---|---|---|
| Approve karya lomba tidak jalan | `refetch` tidak di-destructure dari hook → `ReferenceError` setelah mutasi sukses (tanpa notifikasi) | destructure `refetch` + toast + invalidasi daftar; preview file pakai env API |
| Tambah/assign admin event "belum bisa" | FE membaca `managed_events`/`managed_events_count` yang tidak dikirim BE; error form ditelan `console.log` | kunci eksplisit dari BE + validasi klien + toast pesan server |
| Kriteria penilaian baru muncul setelah keluar-masuk | `useState(submission?.criteria)` hanya jalan sekali saat data belum ada | sinkronisasi via `useEffect(..., [submission?.id])` + empty state + guard nilai kosong |
| Prefill penugasan event hilang | sama dengan camelCase/snake_case | memakai `managed_event_ids` |
| Menu Kelola Pesantren muncul untuk anggota biasa | menu tidak difilter di Sidebar/MobileBottomNav | filter `requiresAdminPesantren` via `useMyInstitutions` |
| Badge "Belum ada akun" tidak berubah | cache 120 dtk daftar anggota | cache ber-versi (`membersCacheKey`/`bumpMembersCache`) + invalidasi react-query |

---

## 5. Seeder (siap fresh install)

Dipecah menjadi `FestivalSeeder`, `UserSeeder`, `InstitutionSeeder`, `EventSeeder`,
`RegistrationSeeder`, `ConfigSeeder` — diorkestrasi `DatabaseSeeder` (mencetak daftar akun uji).

Data yang disiapkan untuk pengujian fitur:
- Festival published + 1 draft; event lomba (4 kriteria, voting buka) + event non-lomba
- 4 pesantren: PPSQ Asy Syadzili 1 (**sudah punya admin**, NIP `2601008`),
  PP Al Falah Darunnajah (**belum diklaim**, NIP `2607001`), PP Nurul Hidayah (**non-aktif**,
  NIP `2699991`), PP Miftahul Ulum (entry lomba tanpa perwakilan)
- 3 pendaftaran non-lomba: 2 lunas (1 sudah absen → sertifikat siap), 1 menunggu dengan bukti bayar
- 2 entry lomba: satu karya **terverifikasi + nilai juri terkunci**, satu karya **pending**
- Template sertifikat peserta & panitia + `staff_certificates` untuk admin event & juri
- Konfigurasi pembayaran manual (tanpa Midtrans) + 2 kontak WhatsApp

---

## 6. Verifikasi yang sudah dijalankan (bukti nyata)

- `php artisan migrate:fresh --seed` **lolos** di `mpj_fest` (MariaDB XAMPP) — semua seeder DONE.
- `curl` ke server lokal:
  - `GET /api/claim/pesantren/2607001` → data PP Al Falah, `sudah_punya_admin: false`
  - `GET /api/claim/pesantren/2601008` → `sudah_punya_admin: true`, `nama_admin: "Ustadz Ahmad F***"`
  - `GET /api/claim/pesantren/9999999` → 404 + pesan pengarah
  - `POST /api/claim/pesantren` (NIP 2607001) → **201** akun dibuat; klaim ulang → **409**;
    `POST /api/auth/register/niam` → **403**
  - `POST /api/auth/login` dengan **NIP** `2601008` → token diterima
  - Juri: `GET /judge/submissions/{id}` → **4 kriteria**, `terkunci: true`, `nilai_total: 82.50`
  - Admin event: `PUT /admin/submissions/{id}/verify` → "Karya berhasil diverifikasi"
- Akun/state uji dikembalikan bersih setelah verifikasi (karya pending kembali `pending`,
  akun hasil uji klaim dihapus → NIP `2607001` bisa diklaim lagi).
- FE: `npm run build` sukses; chunk `ReportsPage`, `MyAttendancePage`, `PesantrenAdminsPage`
  terkonfirmasi ada di branch `gh-pages`.

---

## 7. Langkah lanjutan (di rumah / perangkat lain)

```bash
git -C mpj-fest pull              # branch main
git -C mpj-fest-front pull        # branch develop

cd mpj-fest
php artisan migrate --force       # ada migrasi users.nip
php artisan migrate:fresh --seed  # (opsional) mulai data uji bersih
php artisan mpj:sync-institutions # wajib bila ingin uji klaim NIP dengan data MPJApps asli
php artisan serve --port=8000

cd ../mpj-fest-front
# pastikan .env.local → VITE_API_URL=http://localhost:8000/api/
npm install && npm run dev
```

**Dua hal yang paling mudah terlupakan**
1. `.env.local` FE (bukan `.env`) untuk menunjuk API lokal.
2. `mpj:sync-institutions` — tanpa ini semua NIP berbunyi "tidak ditemukan".

---

## 8. Belum dikerjakan (kandidat)

- Halaman **Bantuan/FAQ** untuk pengguna awam.
- **Sembunyikan tombol "Daftar Lembaga"** bagi yang bukan Admin Pesantren.
- **Verifikasi kepemilikan NIP** (cocokkan nama pengurus dengan anggota PIC MPJApps).
- **Unique index `admin_flag`** (`IF(is_admin,1,NULL)` + `UNIQUE(institution_id, admin_flag)`).
- **Cron harian** `mpj:sync-institutions` di hosting.
- Notifikasi WhatsApp saat akun anggota dibuat / tiket terbit; cetak tiket massal per pesantren.
- Webhook MPJApps (masih pull/snapshot).

---

## 9. Pengingat operasional produksi

1. **Urutan deploy**: backend dulu (`git pull` + `php artisan migrate --force`), baru frontend
   (`git pull origin gh-pages` di hosting) + hard refresh.
2. Frontend prod ter-update hanya setelah pull `gh-pages`; user bisa merasa "belum berubah"
   padahal pipeline sudah jalan — cek `git log -1 origin/gh-pages` (pesan `deploy: <sha>`).
3. Ukur keberadaan aset di prod lewat `content_type` (`text/javascript` = ada), bukan HTTP 200.
