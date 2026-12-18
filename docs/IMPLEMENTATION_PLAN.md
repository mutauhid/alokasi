# Rencana implementasi dan status

Diperbarui 2 November 2026. Setup UI dan fondasi database telah dibangun; status di bawah membedakan fondasi dari implementasi fitur.

## Status nyata

| Deliverable | Status |
|---|---|
| PRD v1.0 | Tersedia |
| Mockup interaktif | Tersedia dalam percakapan; arah visual diterima |
| Panduan agent dan aturan domain | Tersedia |
| Core stack dan arsitektur | Dipilih; lihat TECH_STACK.md |
| Tahap 1 percakapan: setup proyek dan tampilan dasar | Diimplementasikan: Next.js/TS, Tailwind/shadcn, navigasi responsif, environment template, lint/build, smoke test |
| Tahap 2 percakapan: database | Selesai: schema Prisma, tujuh migrasi PostgreSQL 17.6, role runtime terpisah, TLS terverifikasi, dan suite database khusus tersedia |
| Tahap 3 percakapan: auth dan ruang pribadi | Diimplementasikan; pengguna melaporkan smoke manual register, login, dan forgot password berhasil pada development. Pengujian SMTP/keamanan produksi masih terbuka |
| Tahap 4 percakapan: akun dan kategori | Diimplementasikan; pengguna melaporkan smoke manual berhasil |
| Tahap 5 percakapan: transaksi inti | Diimplementasikan; pengguna melaporkan smoke manual berhasil |
| Tahap 6 percakapan: budget dan dashboard | Diimplementasikan untuk ruang pribadi: CRUD budget periode aktif, realisasi, pengeluaran tanpa budget, saldo, arus kas, kategori terbesar, dan transaksi terbaru |
| Tahap 7 percakapan: laporan dan ekspor | Diimplementasikan untuk ruang pribadi: filter tanggal/jenis/akun/kategori, pencarian, ringkasan, budget versus aktual, daftar sumber, dan CSV transaksi |
| Tahap 8 percakapan: ruang bersama dan peran | Diimplementasikan sebagian besar F17: buat/pilih ruang, undangan tautan, penerimaan email terverifikasi, Owner/Editor/Viewer, pencabutan, identitas pencatat, dan aktivitas |
| Tahap 9 percakapan: siklus gajian | Diimplementasikan untuk F21 inti; waktu berlaku prospektif awal telah digantikan tahap 15 |
| Tahap 10 percakapan: prototipe scan struk | Diimplementasikan untuk irisan aman F18: pratinjau gambar lokal, fixture berlabel, draf privat, koreksi, batal, dan submit satu pengeluaran secara atomik |
| Tahap 11 percakapan: OCR lokal dan deteksi institusi | Diimplementasikan: Tesseract.js browser, parser total/tanggal/penerima, deteksi transfer/QRIS, bank/e-wallet dan payment rail, tanpa upload gambar/teks mentah |
| Tahap 12 percakapan: dashboard dan budget historis | Diimplementasikan: pemilih periode tersimpan, tren enam periode, drill-down terfilter, histori baca saja, dan salin budget selektif tanpa overwrite |
| Tahap 13 percakapan: lifecycle ruang bersama | Diimplementasikan: permintaan pengalihan Owner, penerimaan/pembatalan, konflik konkuren, dan keluar mandiri Editor/Viewer |
| Tahap 14 percakapan: ekspor lengkap ruang | Diimplementasikan untuk F10: JSON terstruktur khusus Owner berisi akun, kategori, siklus/periode, budget, dan transaksi aktif/terhapus dari snapshot konsisten |
| Tahap 15 percakapan: siklus langsung berlaku | Diimplementasikan untuk F21: perubahan Owner langsung merebasis periode aktif, mempertahankan ID budget aktif, menyimpan prefix sebagai histori transisi, dan mendukung versi berulang pada hari yang sama |
| Tahap 16 percakapan: hapus ruang bersama | Diimplementasikan untuk F10: ringkasan dampak, konfirmasi nama persis, autentikasi ulang password, pemeriksaan Owner/versi, penghapusan atomik, dan kembali ke ruang pribadi |
| Tahap 17 percakapan: hapus akun pengguna | Diimplementasikan untuk F10: ringkasan dampak, blokir Owner ruang bersama, konfirmasi email, autentikasi ulang, penghapusan ruang pribadi, pencabutan membership, anonimisasi histori bersama, revoke session global, dan cleanup identitas Auth |
| Tahap 18 percakapan: menu akun dan profil | Diimplementasikan untuk F01/UX: Pengaturan dan Keluar dipindahkan ke menu akun desktop/mobile; profil menampilkan email, mengubah nama tampilan, dan mengganti password dengan autentikasi ulang serta global sign-out |
| Tahap 19 percakapan: Git repository dan CI | Selesai: repository `main`, remote GitHub, branch protection, workflow quality/build/unit dan PostgreSQL integration test tersedia; perbaikan lockfile lintas platform telah di-merge melalui PR #1 dan kedua job GitHub lulus |
| Tahap 20 percakapan: kesiapan staging/produksi | Diimplementasikan dan di-merge melalui PR #2. Pengguna melaporkan deployment Vercel berhasil; `/api/health` produksi diverifikasi eksternal mengembalikan HTTP 200 untuk konfigurasi dan database. SMTP/domain, backup/restore, monitoring, dan smoke dua akun tetap pekerjaan operasional |
| Tahap 21 percakapan: transaksi berulang | Implementasi F11 tersedia pada `feat/recurring-transactions`: template bulanan, pengingat dashboard, catat/skip eksplisit, ACL, idempotensi, ekspor schema v2, serta perlindungan arsip akun/kategori. Migrasi dan test PostgreSQL menunggu pemulihan `.env.test.local` atau CI PR |
| Tahap 22 percakapan: fokus navigasi Transaksi | Diimplementasikan pada `feat/transaction-reminders-navigation`: Riwayat/Pengingat dipisah, Scan struk dan Tambah transaksi menjadi aksi utama, redirect mutasi kembali ke Pengingat, dan query opsi akun tidak lagi menghitung saldo dari seluruh transaksi |
| Tahap 23 percakapan: input nominal Rupiah | Diimplementasikan pada `feat/rupiah-amount-input`: transaksi manual, koreksi OCR, dan template pengingat memformat ribuan di browser tetapi mengirim string digit integer yang sama ke server; tidak ada query, request, atau migrasi baru |
| Tahap 24 percakapan: PWA installable | Diimplementasikan untuk F23: manifest App Router, ikon standar/maskable/Apple, registrasi service worker, header keamanan, dan fallback offline tanpa cache data finansial atau transaksi offline |
| Tahap 26 percakapan: paging transaksi | Diimplementasikan pada `feat/transaction-pagination`: ukuran 5/10/20/30/50/100, default 10, state URL, query server-side, navigasi halaman, dan sumber saran transaksi terpisah |
| Tahap 27 percakapan: Shortcut iPhone untuk scan | Diimplementasikan pada `feat/ios-shortcut-receipt`: token terbatas per membership, endpoint teks OCR, default akun/kategori, draf privat yang dapat dilanjutkan, dan konfirmasi eksplisit sebelum transaksi |
| Tahap 28 percakapan: toast keberhasilan | Diimplementasikan: satu toast global responsif untuk status sukses mutasi, auto-dismiss, dapat ditutup, dan membersihkan parameter sukses tanpa merusak URL |
| Tahap 29 percakapan: preview iPhone dan pencarian transaksi | Diimplementasikan pada `feat/iphone-draft-preview-transaction-search`: preview draf privat maksimal 24 jam, field judul/catatan konsisten dan autosuggest F22, pencarian judul/kategori server-side, serta layout daftar mobile stabil |
| Tahap 30 percakapan: bot Telegram | F24 dikerjakan pada `feat/telegram-expense-bot`: tautan penghubung sekali pakai, akun/kategori default, draf teks, koreksi dan konfirmasi dari chat pribadi, webhook terautentikasi, transaksi atomik dan idempoten. Konfigurasi bot, migrasi, serta smoke Telegram nyata menunggu environment |
| Tahap 31 percakapan: pemasukan Telegram | Dikerjakan pada `feat/telegram-income`: awalan `pemasukan:`, nominal `jt`/`juta`, kategori pemasukan default terpisah, koreksi berdasarkan jenis draf, dan penyimpanan transaksi income atomik |
| Tahap 32 percakapan: kategori otomatis Telegram | Dikerjakan pada `feat/telegram-auto-category`: riwayat judul identik diprioritaskan, dilanjutkan nama kategori dan kata kunci bawaan, dengan fallback aman ke kategori pengeluaran default |
| Tahap 33 percakapan: penerapan mockup terbaru | Dikerjakan pada `feat/ui-motion-category-picker`: animasi halus lintas modul, skeleton dan komposisi Dashboard baru, modal tambah transaksi, radio card kategori manual/iPhone, action sheet transaksi/Budget/Akun, grafik Laporan aktual, dan panduan automasi bergambar lengkap |
| Tahap 34 percakapan: navigasi Pengaturan | Dikerjakan pada `feat/ui-motion-category-picker`: Pengaturan dipisah menjadi Akun, Automasi, Kategori, Ruang & data, serta Zona berbahaya; URL dan redirect mempertahankan bagian aktif, data dimuat hanya untuk bagian yang dibuka, dan informasi status internal dihapus dari UI produksi |
| Tahap 40 percakapan: Web Push notifikasi | Dikerjakan pada `feat/web-push-notifications`: subscription per perangkat, preferensi per ruang, enam pemicu awal; F14 menambah pengingat jatuh tempo sebagai pemicu ketujuh dengan jam tenang, penyamaran konten, deduplikasi outbox, cleanup lifecycle, cron harian, dan deep link lokal |
| Tahap 41 percakapan: mode privasi nominal | Dikerjakan pada branch yang sama: tombol mata global di header, preferensi lokal tersinkron antartab, SSR privacy-first, masking seluruh nominal baca-saja, dan kontrol mata Web Push yang terpisah untuk layar terkunci |
| Tahap 42 percakapan: detail riwayat mobile | Dikerjakan pada `feat/mobile-history-details`: header transaksi Dashboard dipadatkan, nominal Transaksi/Pengingat dikunci di kanan, dan seluruh item membuka bottom sheet detail dengan aksi berbasis role |
| Tahap 43 percakapan: aksi ringkas detail transaksi | Dikerjakan pada branch yang sama: sheet membuka detail saja, ikon pensil berpindah ke view edit, ikon trash membuka konfirmasi, dan close selalu mereset ke detail |
| Tahap 44 percakapan: aksi detail pada header | Dikerjakan pada branch yang sama: action group dipindahkan ke header, Pengingat memakai pola edit/nonaktifkan yang sama, dan nonaktifkan template mendapat dialog konfirmasi eksplisit |
| Tahap 45 percakapan: utang dan piutang pribadi | Dikerjakan pada `feat/debts-receivables`: ledger utang/piutang terpisah, catatan baru/historis, cicilan dan pelunasan, status/jatuh tempo, dampak saldo tanpa menggandakan arus kas/budget, ekspor lengkap, serta Web Push D-3/hari-H |
| Tahap 46 percakapan: Dashboard V2 | Dikerjakan pada `feat/dashboard-v2`: empat KPI, banner pengingat, chart/utang, budget/pengingat/transaksi, ledger aktivitas, loading skeleton, dan styling responsif khusus Dashboard tanpa mengubah business logic |
| Tahap 48 percakapan: Budget V2 | Dikerjakan pada `feat/budget-v2`: header dan KPI premium, ringkasan penggunaan, kartu kategori responsif, dialog create, drawer copy selektif, action drawer edit/hapus, loading skeleton, privacy nominal, serta state historis/role tanpa mengubah service atau schema |
| Tahap 49 percakapan: final polish Budget V2 | Dikerjakan pada branch yang sama: hierarchy KPI, label status yang eksplisit, kartu kategori lebih compact, target sentuh 44 px, empty/disabled state copy yang informatif, pending/focus form, audit amount privacy, serta regression QA tanpa perubahan domain |
| Tahap 50 percakapan: Laporan V2 | Dikerjakan pada `feat/reports-v2`: header analytics, filter toolbar desktop dan bottom sheet mobile berikon, KPI responsif dengan pembanding periode lalu/sparkline, chart berskala dinamis, donut kategori, Budget vs Aktual, transaksi progressive disclosure, loading skeleton, privacy, dan styling terisolasi; service hanya menambah pembacaan pembanding tanpa perubahan API/schema/dependency |
| Tahap 56 percakapan: pusat notifikasi | Dikerjakan pada `feat/in-app-notifications`: inbox persisten per pengguna/ruang, badge belum dibaca pada lonceng, popover desktop/sheet mobile, tandai satu/semua, deep link, Amount Privacy, pengingat utang/piutang D-3/hari-H, serta pilihan jam per template pengeluaran/pemasukan; cron Vercel harian dipertahankan sebagai fallback dan GitHub Actions per jam tersedia untuk ketepatan waktu |
| Optimasi navigasi, 25 September | Provisioning tidak lagi dijalankan pada setiap halaman; periode dideduplikasi per render dan create transaksi menghapus pre-read pada jalur normal |
| Email undangan otomatis, retry cleanup Auth, backup/pemulihan, serta konfigurasi deployment | Belum diimplementasikan/difinalisasi |
| Storage bukti permanen/provider OCR eksternal | Belum diimplementasikan; preview Shortcut sementara memakai database draf dengan retensi 24 jam, sedangkan consent, biaya, callback, data residency, dan lifecycle lampiran permanen masih terbuka |
| Pemeriksaan fondasi | Lint, TypeScript, format, build produksi lulus; 10 smoke browser lulus (exit 0); rincian pada ACCEPTANCE.md |
| Pengujian database khusus | 33 tes lulus melalui Supabase Session pooler: constraint, Prisma, provisioning, service finansial, undangan/ACL/lifecycle, penghapusan ruang dan akun, siklus gajian, submit draf struk, dan salin budget historis. Bukan pengujian produksi |

## Pemetaan istilah tahap

“Tahap pertama” dalam instruksi implementasi pengguna mengacu ke **Setup proyek** pada urutan percakapan: tooling dan tampilan dasar. Ini bagian bootstrap dari Fase 0, **bukan** penyelesaian seluruh “Fase 1 — fondasi dan transaksi MVP” di bawah. Pemisahan ini tidak mengubah scope fitur PRD.

## Hasil bootstrap

- Tersedia shell Alokasi dan tujuh halaman eksplisit dengan navigasi, pemilih pratinjau ruang, token desain terang/gelap, dan status fitur yang belum terhubung.
- `.env.example` dan `.gitignore` tersedia. Aplikasi dapat dijalankan tanpa credential; tidak ada akun provider atau deployment yang dibuat.
- Komponen shadcn Button/Card/Badge/Sheet diambil dari registry resmi lalu disesuaikan untuk token, heading, label bahasa Indonesia, dan utilitas lokal.
- Package dipin pada package.json/package-lock.json. ESLint 9 adalah pengecualian kompatibilitas sementara yang dicatat di TECH_STACK.md; harus ditinjau sebelum produksi.
- Tahap 2 mengimplementasikan dan memverifikasi schema fisik serta migrasi PostgreSQL/Prisma. Berikutnya: autentikasi Supabase, onboarding, dan otorisasi service. Jangan menyatakan peran aplikasi sudah ditegakkan oleh constraint database saja.

## Hasil tahap 2

- `prisma/schema.prisma` memodelkan user, workspace, membership, invitation, account, category, transaction, BudgetPeriod, budget, dan audit.
- Constraint SQL menangani tipe/nominal transaksi, referensi lintas ruang, nama kategori termasuk arsip, Owner, idempotency key, serta periode kalender bersebelahan.
- Schema `app` privat; role runtime tidak memiliki superuser/BYPASSRLS/CREATE. Tidak ada perubahan pada schema `auth`.
- Fixture tes di-rollback; belum ada seed onboarding atau endpoint finansial.
- Setup dan batas tanggung jawab service berikutnya tercantum di [DATABASE_SETUP.md](DATABASE_SETUP.md). Tahap 2 bukan penyelesaian seluruh Fase 1 MVP.

## Hasil tahap 3

- Halaman registrasi, login, verifikasi email, lupa/reset password, dan logout mengikuti desain Alokasi.
- Supabase SSR menyimpan session dalam cookie. Proxy memperbarui session dan melakukan redirect optimistis; server memanggil `getUser()` sebelum provisioning/data terlindungi.
- Proyek development dapat mematikan Confirm email untuk akun dummy. Jika Supabase langsung menerbitkan session, registrasi memverifikasi user melalui `getUser()`, melakukan provisioning idempotent, lalu menuju dashboard; mode staging/produksi tetap wajib memakai verifikasi email.
- Provisioning verified user bersifat atomik dan idempotent: profil, ruang pribadi, Owner, kategori bawaan, aturan siklus default tanggal 1, dan periode aktif. Akun aplikasi nonaktif tidak diaktifkan kembali otomatis.
- Mutation auth memeriksa same-origin, redirect internal, dan header no-store. Forgot password memberi respons generik.
- Ruang bersama, undangan, profil/zona waktu, CRUD finansial, dan ACL service fitur belum termasuk irisan ini. Detail operasional ada di [AUTH_SETUP.md](AUTH_SETUP.md).
- Smoke manual yang dilaporkan pengguna pada 23 September 2026 berhasil untuk register, login, dan forgot password dalam konfigurasi development. Ini belum membuktikan kebijakan SMTP produksi, tautan kedaluwarsa/reuse, atau seluruh lifecycle session.

## Hasil tahap 4

- Halaman Akun membaca PostgreSQL dan mendukung pembuatan bank/tunai/e-wallet dengan saldo awal integer rupiah serta tanggal mulai, perubahan nama, dan arsip hanya saat saldo nol.
- Saldo dihitung dari saldo awal ditambah pemasukan, dikurangi pengeluaran, serta transfer keluar/masuk. Transfer tidak mengubah total dana.
- Pengaturan kategori mendukung tambah, ubah nama, arsip, dan pulihkan untuk pemasukan/pengeluaran. Normalisasi Unicode/spasi dan reservasi nama arsip mengikuti DOMAIN_RULES.
- Semua mutasi mengambil ruang pribadi dari identitas server, memeriksa Owner aktif, memakai version check, dan mencatat audit metadata.
- Unit test dan build lulus. UI terautentikasi diperiksa read-only pada desktop dan 360 px tanpa overflow. Suite integrasi pada database test khusus kini lulus untuk scope ruang, mutasi akun/kategori, saldo, konflik versi, dan audit.
- Pengguna melaporkan alur akun dan kategori sudah bisa pada 23 September 2026.

## Hasil tahap 5

- Form transaksi mendukung pemasukan, pengeluaran, dan transfer dengan nominal integer rupiah, tanggal lokal, akun/kategori aktif, serta catatan opsional.
- Transfer disimpan sebagai satu operasi bisnis. Daftar saldo menerapkan transfer keluar/masuk tanpa memasukkannya ke pemasukan atau pengeluaran.
- Submit memakai idempotency key dan hash payload. Edit memakai optimistic version check; hapus adalah soft-delete dengan konfirmasi dan memperbarui saldo dari sumber data yang sama.
- Semua query dan mutasi dibatasi ruang pribadi dari session server. Form tidak dapat memilih workspace ID, akun arsip, atau kategori arsip.
- 15 unit test, 10 regresi Playwright, lint, TypeScript, format, dan build lulus. UI transaksi terautentikasi diperiksa read-only pada desktop dan 360 px tanpa overflow. Test integrasi service lulus untuk scope ruang, idempotensi payload, create/update/delete, saldo, dan audit.
- Pengguna melaporkan alur transaksi sudah bisa pada 24 September 2026.

## Hasil tahap 6

- Halaman Budget membuat, mengubah, dan menghapus limit kategori pengeluaran pada periode kalender aktif. Realisasi membaca transaksi aktif pada batas tanggal eksplisit yang sama; transaksi tanpa budget ditampilkan terpisah.
- Status normal, hampir habis, habis, dan terlampaui dihitung dengan integer; sisa alokasi boleh negatif. Menghapus budget tidak menghapus transaksi.
- Dashboard membaca data server untuk total saldo, pemasukan, pengeluaran, arus kas bersih, kategori pengeluaran terbesar, ringkasan budget, transaksi terbaru, dan saldo per akun. Saldo awal dan transfer tidak masuk arus kas periode.
- Seluruh query dan mutasi dibatasi workspace dari session server. Mutasi budget memakai validasi kategori expense aktif, version check, transaksi database, dan audit metadata.
- 20 unit test, 10 regresi Playwright, lint, TypeScript, format, dan build lulus. UI terautentikasi diverifikasi read-only dengan data development. Test integrasi service budget lulus untuk create/update/delete, realisasi, sisa, pengeluaran tanpa budget, scope ruang, dan audit.

## Hasil tahap 7

- Halaman Laporan memakai periode aktif sebagai default dan mendukung rentang tanggal inklusif, jenis transaksi, akun, kategori, serta pencarian catatan/akun/kategori melalui parameter URL.
- Ringkasan menampilkan pemasukan, pengeluaran, arus kas bersih, transfer internal, pengeluaran per kategori, daftar transaksi sumber, dan budget versus aktual. Perbandingan budget disembunyikan saat filter bebas aktif agar tidak disalahartikan sebagai realisasi periode.
- Ekspor CSV transaksi mengikuti filter dan workspace dari session server; kolom mencakup tanggal, jenis, akun, akun tujuan, kategori, nominal integer IDR, catatan, dan pencatat. CSV memakai UTF-8 BOM, quote escaping, serta perlindungan formula injection.
- 31 unit test, 10 regresi Playwright, lint, TypeScript, format, dan build lulus. UI terautentikasi diverifikasi pada data development dan lebar 360 px tanpa overflow. Unduhan CSV terfilter diterima browser.
- Pada penutupan tahap 7, ruang bersama/peran masih terbuka; status terbarunya ada pada tahap 8 di bawah. Ekspor lengkap ruang, penghapusan akun, pengujian ACL ekspor, dan laporan berskala besar tetap berada pada pekerjaan berikutnya.

## Hasil tahap 8

- Pengguna dapat membuat ruang bersama terpisah dan berpindah ruang melalui pemilih yang membawa ID ruang pada setiap navigasi. Server selalu membaca ulang membership aktif; ID dari browser tidak menjadi bukti akses.
- Owner dapat membuat undangan Editor/Viewer yang terikat email terverifikasi, berlaku tujuh hari, disimpan sebagai hash token, sekali pakai secara atomik, dan dapat dicabut. Tautan dapat disalin manual; pengiriman email otomatis belum dikonfigurasi.
- Anggota menerima undangan pada halaman khusus. Editor dapat menambah transaksi dan hanya mengubah/menghapus transaksi buatannya sendiri. Viewer membaca data tanpa kontrol tulis. Owner tetap mengelola akun, kategori, budget, anggota, dan peran.
- Identitas pencatat tampil pada transaksi ruang bersama. Aktivitas terbaru menampilkan aktor, tindakan, tipe objek, dan waktu tanpa menyimpan nilai finansial/catatan dalam audit.
- Pencabutan membership menghilangkan akses pada permintaan berikutnya tanpa menghapus histori transaksi. Optimistic version dipakai saat mengubah peran atau mencabut anggota.
- 27 tes PostgreSQL lulus; skenario tambahan mencakup create ruang, undangan, penerimaan, token sekali pakai, Editor membuat transaksi, Editor ditolak menghapus transaksi Owner, Viewer ditolak menulis, perubahan peran, dan pencabutan akses.
- Transfer kepemilikan dengan persetujuan penerima, Editor/Viewer keluar sendiri, hapus ruang, pengiriman email undangan, dan matriks ACL ekspor lengkap masih terbuka. F17 belum ditandai selesai penuh sampai lifecycle tersebut tersedia.

## Hasil tahap 9

- Owner dapat memilih hari mulai 1–31 per ruang dari Pengaturan dan melihat pratinjau periode transisi serta periode reguler berikutnya sebelum menyimpan. Editor/Viewer hanya melihat aturan ruang.
- `CycleSetting` menyimpan hari, tanggal efektif, dan versi. Perubahan mulai pada akhir periode aktif; periode aktif dan historis tidak ditulis ulang. Hari 29–31 dihitung ulang dari hari asli setiap bulan sehingga Februari tidak menyebabkan drift.
- Rencana yang belum efektif dapat diganti atomik. Optimistic version mendeteksi form lama; periode masa depan yang tidak dikenali atau memiliki budget ditolak tanpa penghapusan data.
- Dashboard, Budget, Laporan, CSV default, dan label periode memakai resolver `BudgetPeriod` yang sama. Label menampilkan rentang tanggal penuh dan menandai periode transisi.
- Migrasi ketiga berhasil pada development dan test. Verifikasi terbaru: 42 unit test, 28 test PostgreSQL, lint, TypeScript, Prisma validate/generate, dan format lulus.
- Pemilih periode historis, grafik enam periode, penyalinan budget ke transisi, serta smoke browser manual setelah mengubah tanggal masih terbuka. F21 inti aktif, tetapi skenario PERIOD-10–PERIOD-13 dan PERIOD-15 belum seluruhnya memiliki bukti end-to-end.

## Optimasi navigasi dan transaksi — 25 September 2026

- Diagnosis terhadap request RSC 1,79–2,64 detik menemukan provisioning idempoten dijalankan penuh pada setiap navigasi. Jalur tersebut sebelumnya melakukan rangkaian upsert user, workspace, kategori, aturan siklus, dan periode sebelum membaca halaman.
- Jalur normal kini membaca user beserta membership aktif, lalu hanya memanggil provisioning bila ruang pribadi memang belum ada. Sinkronisasi email/nama hanya menulis saat nilainya berubah.
- Resolver periode memakai memoization satu render untuk mencegah query periode yang sama dari shell dan komponen halaman. Create transaksi langsung mencoba insert idempoten; query lookup tambahan hanya dijalankan pada retry/konflik unik.
- Pemeriksaan read-only dari mesin development mencatat `db:check:runtime` sekitar 1,18 detik dan `auth:check` sekitar 0,63 detik termasuk startup npm/Node, sehingga lokasi/latency Supabase tetap berpengaruh. Mode `next dev` juga lebih lambat pada kunjungan route pertama karena kompilasi.
- Regresi setelah perubahan: 42 unit test, 28 test PostgreSQL, lint, TypeScript, dan format lulus. Pengukuran browser terautentikasi setelah perubahan masih perlu dilakukan pengguna karena session browser tidak tersedia pada alat smoke agent.

## Fase 0 — technical design

- Gunakan baseline TECH_STACK.md: Next.js/TypeScript, Route Handlers Node.js, PostgreSQL Supabase, Prisma, Supabase Auth. Pilih versi kompatibel dan finalisasi environment ketika bootstrap diminta.
- Tetapkan skema ruang, keanggotaan, akun, kategori, transaksi, dan BudgetPeriod; kontrak API; strategi otorisasi; migrasi; idempotensi; serta observabilitas.
- Mulai dengan BudgetPeriod bulan kalender agar F21 tidak mengharuskan budget yang terikat string bulan dimigrasi secara berisiko.
- Catat keputusan teknis sebagai keputusan implementasi, bukan persetujuan pengguna yang tidak pernah diberikan.
- Jangan menambah microservices, queue, provider OCR, atau layanan berbayar jika belum dibutuhkan fase aktif.

## Fase 1 — fondasi dan transaksi MVP

Fitur: F01–F05, F17, bagian F10.

- Auth, onboarding, ruang pribadi/bersama, anggota dan izin.
- Akun/saldo awal, kategori kustom, pemasukan, pengeluaran, dan transfer.
- Otorisasi lintas ruang, idempotensi, konflik edit, serta audit.
- Gate: isolasi data, matriks izin, dan saldo konsisten terverifikasi.

## Fase 2 — budgeting dan dashboard MVP

Fitur: F06–F10, melengkapi F17.

- Budget per kategori dan periode kalender, dashboard, transaksi, akun, laporan, filter, ekspor.
- UI mengikuti DESIGN.md; angka berasal dari sumber data yang sama.
- Kontrol data, backup/pemulihan, penghapusan akun, state gagal/kosong, dan aksesibilitas.
- Gate: acceptance P0 lolos; prosedur operasional serta kebijakan retensi siap sebelum rilis publik.

## Fase 3 — kebutuhan lanjutan yang diminta

Status: F21 inti diimplementasikan pada tahap 9; prototipe aman F18 diimplementasikan pada tahap 10.

### F21 — siklus gajian

Direkomendasikan sebelum OCR agar aturan periode sudah stabil saat tanggal hasil scan masuk.

- Konfigurasi hari mulai, resolver anchor, versi aturan, rebasing periode aktif langsung, histori transisi, dan preview.
- Perbarui dashboard, budget, transaksi, laporan, chart, drill-down, dan ekspor secara konsisten.
- Migrasikan data yang perlu tanpa mengubah batas historis atau menimpa budget masa depan secara diam-diam.
- Gate: tanggal 1/25/29/30/31, kabisat, transisi, zona waktu, dan edit tanggal lolos acceptance.

### F18 — scan draf pengeluaran

- Kontrak adapter OCR dan fixtures lebih dulu; tetapkan provider, biaya, retensi, dan penyimpanan sebelum pemrosesan data nyata.
- Implementasikan upload, status ekstraksi, review field, koreksi, batal/retry, dan submit atomik.
- Kegagalan, callback terlambat, duplikasi, serta perubahan izin/kategori saat proses berjalan harus tertangani.
- Gate: seluruh acceptance OCR lolos; tidak ada posting sebelum submit; lifecycle file nyata dapat diverifikasi.

## Hasil tahap 10 — prototipe scan struk, 25 September 2026

- Model `ReceiptDraft` membatasi draf ke workspace dan pembuat, menyimpan hasil ekstraksi terpisah dari koreksi, serta menautkan maksimal satu transaksi.
- Owner/Editor dapat membuat dan membatalkan draf miliknya; Viewer ditolak. Akun selalu dipilih pengguna dan kategori divalidasi ulang saat submit.
- Simulasi fixture mengisi Rp125.000 dengan confidence per field. Koreksi Rp120.000 dan submit membuat satu pengeluaran secara atomik; retry draf yang sama mengembalikan transaksi yang sama.
- Gambar hanya memakai pratinjau blob lokal. UI memvalidasi JPEG/PNG/WebP dan batas 10 MB, tetapi file tidak masuk request server sehingga ini bukan validasi upload produksi.
- Migrasi `20260925000000_receipt_draft_fixture` diterapkan pada development dan test. 49 unit test dan 29 test PostgreSQL lulus.

OCR-01, OCR-02, OCR-07, jalur izin OCR-10/OCR-11, serta pembatalan tanpa posting mendapat bukti test service. OCR-03 mendapat penanda confidence pada UI; OCR-09 dijaga dengan akun kosong yang wajib dipilih. OCR-04–OCR-06, OCR-08, OCR-12–OCR-14, callback provider, file privat, dan OCR nyata belum dapat diklaim karena file tidak pernah dikirim ke server.

## Hasil tahap 11 — OCR lokal dan deteksi bank/QRIS, 26 September 2026

- Tesseract.js, core WASM, dan model bahasa disajikan dari origin aplikasi. Worker dimuat dinamis hanya saat pengguna menekan “Baca gambar”.
- Gambar dinormalisasi di canvas lalu diproses seluruhnya di browser. Server menerima field terstruktur; teks OCR mentah dan gambar tidak masuk request, database, log, atau storage.
- Parser mengutamakan “Total Transaksi/Grand Total/Total Bayar” daripada nominal transfer dan biaya, membaca tanggal Indonesia, serta mengambil penerima/merchant dari label terkait.
- Deteksi mengenali transfer, QRIS, BI-FAST/RTGS/SKN, bank dan aplikasi umum seperti Livin/Mandiri, myBCA/BCA, BRImo/BRI, wondr/BNI, BSI, CIMB, Jago, serta e-wallet umum.
- Bukti transfer menampilkan peringatan agar transfer internal dicatat lewat jenis transaksi Transfer. Akun sumber tidak pernah dipilih OCR.
- Migrasi `20260925010000_local_receipt_ocr` diterapkan pada development dan test. Parser dan validasi mencapai 60 unit test lulus; 29 test PostgreSQL serta submit paralel lulus. Build, lint, TypeScript, Prisma validate, dan format lulus.
- Regresi BCA memastikan `25,000.00` menjadi Rp25.000, identitas penerbit BCA mengalahkan Bank Tujuan Mandiri meski label dan nilainya terpisah baris, dan frasa “Pemindahan Dana” tidak dianggap e-wallet DANA.

Deteksi visual hanya memakai teks OCR, bukan klasifikasi logo piksel khusus. Bukti buram, terpotong, font dekoratif, atau layout baru dapat gagal dan harus diisi manual. Evaluasi corpus beragam serta provider vision fallback belum dikerjakan.

## Hasil tahap 12 — dashboard dan budget historis, 27 September 2026

- Dashboard dan Budget menerima `periodId` dari URL, tetapi server selalu membatasi pilihan ke periode tersimpan milik workspace aktif sampai periode aktif. Nilai tidak valid kembali aman ke periode aktif.
- Saldo akun tetap saldo saat ini. Pemasukan, pengeluaran, arus kas, kategori terbesar, transaksi terbaru, realisasi budget, dan pengeluaran belum dianggarkan memakai batas periode terpilih yang sama.
- Grafik arus kas menampilkan maksimal enam periode tersimpan hingga periode terpilih. Transfer dan saldo awal tidak masuk batang; periode aktif serta transisi diberi label.
- Drill-down pemasukan, pengeluaran, kategori, dan transaksi terbaru menuju Laporan dengan rentang inklusif yang diturunkan dari batas periode serta filter terkait.
- Periode historis bersifat baca saja. Owner dapat menyalin kategori terpilih dari periode tepat sebelumnya ke periode aktif setelah melihat pratinjau; kategori arsip dan kategori yang sudah ada tidak dapat dipilih. Service menolak target lama, sumber bukan periode sebelumnya, overwrite, dan retry konflik.
- Tidak ada migrasi schema. Verifikasi: 63 unit test dan 30 test PostgreSQL lulus; browser terautentikasi desktop serta 360 px menunjukkan pemilih, grafik, drill-down, dan tidak ada overflow horizontal. Lint, TypeScript, format, dan build produksi lulus.

Data development baru memiliki satu periode tersimpan, sehingga alur memilih periode lama dan kartu salin belum dapat diperagakan pada data pengguna tanpa memodifikasinya. Keduanya diverifikasi pada fixture database dua periode; UI akan muncul otomatis setelah workspace memiliki periode sebelumnya.

## Hasil tahap 13 — lifecycle ruang bersama, 27 September 2026

- Owner dapat meminta satu anggota aktif menjadi Owner. Permintaan tersimpan pada workspace, berlaku tujuh hari, dapat dibatalkan, dan belum mengubah izin sampai anggota tujuan menerima sendiri.
- Penerimaan mengunci workspace, menurunkan Owner lama menjadi Editor, menaikkan penerima menjadi Owner, membersihkan permintaan, dan mencatat audit dalam satu transaksi database.
- Optimistic version pada workspace dan membership serta constraint satu Owner menjaga retry dan dua penerimaan bersamaan; test membuktikan hanya satu penerimaan berhasil dan tepat satu Owner tersisa.
- Editor/Viewer dapat keluar sendiri. Owner ditolak sampai pengalihan selesai; histori transaksi dan data finansial tidak dihapus. Keluar atau pencabutan calon Owner membersihkan permintaan tertunda.
- Migrasi `20260927000000_ownership_transfer` diterapkan pada database development dan test. Tidak ada tabel baru; state permintaan dan foreign key workspace-membership ditambahkan ke schema yang ada.
- UI Anggota menampilkan kartu berbeda untuk Owner, penerima transfer, dan anggota biasa. Server Actions selalu membaca ulang identitas serta membership dan tidak mempercayai role dari browser.
- Verifikasi: test fokus lifecycle dan suite PostgreSQL penuh 31/31 lulus; Prisma validate/generate, lint, TypeScript, format, dan build produksi lulus.

Pada penutupan tahap 13, penghapusan ruang dan autentikasi ulang masih terpisah; penghapusan ruang diselesaikan pada tahap 16 dan penghapusan akun pada tahap 17. SMTP undangan otomatis tetap pekerjaan terpisah. Alur terautentikasi dua pengguna belum dijalankan di browser; perilaku lintas akun dibuktikan pada test PostgreSQL.

## Hasil tahap 14 — ekspor lengkap ruang, 27 September 2026

- Owner dapat mengunduh satu dokumen JSON dari Pengaturan. Editor dan Viewer tidak mendapat kontrol UI; Route Handler tetap memeriksa role Owner aktif pada server.
- Ekspor membaca satu snapshot `Repeatable Read` yang mencakup metadata ruang, seluruh versi aturan siklus, akun/kategori aktif maupun arsip, periode budget, budget, serta transaksi aktif dan soft-delete.
- Nominal saldo awal, budget, dan transaksi ditulis sebagai string integer IDR. Tanggal bisnis memakai `YYYY-MM-DD`; timestamp memakai ISO 8601.
- Transaksi menyertakan pencatat/pengubah untuk akuntabilitas ruang bersama. Auth subject, token, invitation token hash, idempotency key/request hash, gambar, draf receipt, dan teks OCR mentah tidak disertakan.
- Dokumen memiliki penanda format; `schemaVersion: 2` menambahkan template transaksi berulang dan tautan kejadian pada transaksi. Respons memakai attachment JSON, `private, no-store`, dan `nosniff`.
- Test integrasi pada fixture finansial memverifikasi akun, kategori, periode, budget, transaksi, nominal presisi, data arsip/soft-delete, serta tidak adanya metadata idempotensi. Unit 63/63, PostgreSQL 31/31, lint, TypeScript, format, dan build produksi lulus.

Ekspor masih dibangun di memori dan belum diuji dengan dataset besar; ini adalah salinan data pengguna, bukan backup database atau mekanisme restore. Penghapusan ruang/akun dengan autentikasi ulang tetap tahap berikutnya.

## Hasil tahap 15 — siklus budget langsung berlaku, 27 September 2026

- Owner mendapat pratinjau rentang aktif baru sebelum menyimpan. Tombol menerapkan aturan saat itu juga, bukan membuat jadwal untuk akhir periode.
- Service mengunci workspace dan merebasis periode yang mencakup hari ini dalam transaksi serializable. ID periode aktif dipertahankan agar budget yang sudah dibuat tetap terhubung.
- Jika batas baru bergerak maju, bagian awal periode lama disimpan sebagai histori transisi. Jika batas baru bergerak mundur melewati awal aktif lama, awal lama tetap dan periode dipendekkan sebagai transisi agar histori tertutup tidak ditulis ulang.
- Tanggal transaksi tidak diubah. Dashboard, budget, laporan default, dan drill-down langsung menghitung rentang baru melalui resolver `BudgetPeriod` yang sama.
- Periode masa depan tanpa budget dapat dibentuk ulang. Budget masa depan tetap menyebabkan penolakan jelas sehingga limit tidak hilang atau berpindah diam-diam.
- Migrasi `20260927010000_immediate_payday_cycles` mengizinkan beberapa versi siklus memiliki tanggal efektif sama; nomor versi tetap monoton sebagai optimistic concurrency key.
- Verifikasi akhir: migrasi development/test, 63 unit test, 31 test PostgreSQL, Prisma validate/generate, lint, TypeScript, format, dan build produksi lulus.

Perubahan tidak memigrasikan budget masa depan dan tidak menghitung ulang periode yang telah ditutup. Kedua tindakan tersebut memerlukan alur pemetaan tersendiri bila kelak dibutuhkan.

## Hasil tahap 16 — penghapusan ruang bersama, 28 September 2026

- Halaman Anggota menampilkan zona penghapusan hanya untuk Owner ruang bersama, lengkap dengan jumlah keanggotaan, akun, kategori, transaksi, budget, dan draf scan yang akan terdampak serta anjuran mengekspor data lebih dahulu.
- Tombol destruktif baru aktif setelah nama ruang diketik persis dan password diisi. Server tetap memvalidasi payload, identitas terverifikasi, role Owner, tipe ruang, versi workspace, nama, dan password; kontrol UI bukan batas otorisasi.
- Password dikirim langsung dari Server Action ke Supabase Auth untuk login ulang akun yang sama, tidak masuk database, audit, URL, atau log aplikasi.
- Penghapusan mengunci workspace dan membersihkan seluruh data ruang dalam satu transaksi serializable. User, ruang pribadi, dan ruang lain para anggota tetap ada; setelah sukses Owner diarahkan ke halaman Anggota ruang pribadinya.
- Tidak ada migrasi schema pada tahap ini. Penghapusan akun user, sesi seluruh perangkat, OAuth reauthentication, backup/restore, dan kebijakan kedaluwarsa cadangan tetap pekerjaan berikutnya.
- Verifikasi akhir: 63 unit test dan 32 test PostgreSQL lulus; lint, TypeScript, format, dan build produksi juga lulus.

## Hasil tahap 21 — transaksi berulang, 29 September 2026

- Template bulanan mencakup pemasukan/pengeluaran, nominal integer, akun, kategori, catatan, hari 1–31, dan tanggal jatuh tempo berikutnya. Template tidak memengaruhi angka finansial sebelum tindakan eksplisit.
- **Catat sekarang** membuat satu transaksi pada tanggal jatuh tempo dan memajukan jadwal dalam transaksi database yang sama. **Lewati periode** memajukan satu kejadian tanpa transaksi. Hari 31 dipotong pada Februari lalu kembali ke tanggal 31 pada Maret.
- Dashboard menampilkan pengingat overdue atau tujuh hari mendatang. Halaman Transaksi menyediakan create, edit, nonaktifkan, catat, dan skip; Viewer baca saja, Editor mengelola template sendiri, dan Owner seluruh template ruang.
- Kombinasi workspace/template/tanggal unik mencegah pencatatan ganda. Akun dan kategori yang masih dirujuk template aktif tidak dapat diarsipkan.
- Ekspor lengkap ruang memakai `schemaVersion: 2` dan menyertakan template serta kaitan transaksi ke kejadian berulang. Ringkasan penghapusan dan urutan cleanup juga mencakup template.
- Prisma validate, lint, TypeScript, build produksi, dan 76 unit test lulus. Migrasi/test PostgreSQL lokal belum dijalankan karena `.env.test.local` tidak tersedia; migrasi development juga tertahan karena CA lokal `certs/prod-supabase.cer` tidak tersedia. Suite integrasi baru dan migrasi harus lulus di database test atau CI sebelum merge/deploy.

## Hasil tahap 22 — saran pengisian transaksi, 30 September 2026

- Transaksi memiliki judul wajib yang terpisah dari catatan; migrasi mengisi judul histori tanpa mengubah nilai finansial. OCR memakai merchant dan transaksi berulang memakai nama template sebagai judul.
- Halaman Transaksi membangun kandidat dari query terpisah berisi maksimal 100 transaksi terbaru, memilih maksimal 12 kandidat per jenis, lalu memfilter maksimal lima chip di browser setelah dua karakter. Tidak ada query atau Server Action pada setiap ketikan.
- Kandidat dibatasi workspace oleh query riwayat, jenis transaksi aktif, serta kategori yang belum diarsipkan. Klik saran mengubah judul dan kategori saja; transfer tidak memiliki kategori.
- Pencarian laporan, tampilan dashboard/riwayat, CSV, dan ekspor lengkap ruang mencakup judul. Schema ekspor naik ke versi 3.
- Prisma validate, lint, TypeScript, build produksi, 78 unit test, dan 10 smoke Playwright desktop/mobile lulus. Migrasi dan suite PostgreSQL belum dijalankan lokal karena `.env.test.local` tidak tersedia pada clone ini.

## Hasil tahap 24 — PWA installable, 5 Oktober 2026

- Manifest App Router menyediakan identitas Alokasi, start URL Dashboard, mode standalone, warna tema, serta ikon PNG 192, 512, maskable, dan Apple.
- Client Component global mendaftarkan `/sw.js` pada scope root. Worker memakai network-first untuk navigasi dan fallback ke halaman `/offline`.
- Cache worker hanya berisi halaman offline, manifest, dan tiga ikon manifest. Tidak ada cache runtime untuk dashboard, transaksi, laporan, API, RSC, session, atau data finansial.
- Header worker menetapkan tipe JavaScript, `no-cache, no-store`, CSP self-only, dan `Service-Worker-Allowed: /`.
- Fase ini sengaja tidak memakai IndexedDB, Background Sync, push notification, atau antrean transaksi. Submit offline tidak dinyatakan berhasil.
- Verifikasi: lint, TypeScript, build produksi, 91 unit test, dan 10 smoke Playwright desktop/mobile lulus. Browser Edge headless menemukan manifest tanpa error, worker mengontrol scope root, isi cache tepat lima aset publik, serta navigasi Dashboard saat offline menampilkan halaman fallback pada viewport 390×844.

## Hasil tahap 25 — rekonsiliasi saldo, 6 Oktober 2026

- F15 menyimpan snapshot immutable per akun/tanggal dengan saldo catatan, saldo aktual, selisih, resolusi, catatan, pembuat, idempotensi, dan audit.
- Penyesuaian eksplisit menjadi bagian perhitungan saldo akun, tetapi query transaksi, arus kas, budget, dashboard periode, dan CSV tetap tidak memasukkannya.
- Halaman Akun menyediakan pemilihan tanggal, perbandingan langsung, tautan pemeriksaan transaksi, konfirmasi cocok/penyesuaian, status terakhir, dan riwayat. Owner/Editor dapat membuat; Viewer baca saja.
- Ekspor lengkap naik ke `schemaVersion: 4`; cleanup serta ringkasan penghapusan ruang/akun mencakup rekonsiliasi.
- Prisma schema/Client, lint, TypeScript, build produksi, 98 unit test, serta 10 smoke Playwright Edge desktop/mobile lulus. Migrasi dan suite PostgreSQL belum dijalankan lokal karena `.env.test.local` tidak tersedia; test integrasi F15 sudah disiapkan untuk CI/database test.

## Hasil tahap 26 — paging riwayat transaksi, 7 Oktober 2026

- Riwayat memakai paging server-side dengan ukuran 5, 10, 20, 30, 50, atau 100 dan default 10; URL menyimpan halaman, ukuran, serta workspace aktif.
- Service menghitung total transaksi aktif, menjepit halaman berlebih, lalu mengambil hanya rentang yang diminta dengan urutan tanggal transaksi, waktu pembuatan, dan ID yang deterministik.
- UI menampilkan rentang/jumlah total, posisi halaman, serta Sebelumnya/Berikutnya. Mengubah dropdown langsung menerapkan ukuran tanpa tombol tambahan, selalu kembali ke halaman pertama, dan tata letak kontrol membungkus pada mobile.
- Query saran F22 dipisahkan dari daftar berpaging: maksimal 100 transaksi terbaru dengan kolom minimum tetap menjadi sumber autocomplete lokal.
- Unit test mencakup default, seluruh ukuran sah, query tidak valid/berulang, penjepitan halaman, dan hasil kosong. Tidak ada perubahan schema atau migrasi database.
- Verifikasi lokal lulus: lint, typecheck, build produksi, 108 unit test, dan 10 smoke Playwright Microsoft Edge desktop/mobile.

## Hasil tahap 27 — Shortcut iPhone, 8 Oktober 2026

- Pengaturan Owner/Editor dapat memilih akun serta kategori default, lalu membuat token acak yang hanya tampil sekali. Database menyimpan hash token; pembuatan ulang menonaktifkan token lama dan pencabutan tersedia kapan saja.
- Route Handler menerima teks OCR Apple Shortcuts maksimal 50.000 karakter dengan Bearer token. Screenshot tidak dikirim; teks mentah tidak disimpan/log dan parser F18 hanya menyimpan field terstruktur.
- Hasil masuk sebagai `ReceiptDraft` privat `needs_review`, memakai akun/kategori default sebagai prefill, lalu respons membuka halaman Transaksi pada panel review. Draf aktif tidak ditimpa dan tidak ada transaksi sebelum submit eksplisit.
- Role/membership, masa berlaku token, workspace, akun, dan kategori divalidasi ulang server. Perubahan ke Viewer, pencabutan membership, keluar ruang, atau penghapusan akun membersihkan token.
- Migrasi `20261008000000_ios_shortcut_receipts` menambah metadata token pada membership dan mengizinkan `source_kind = ios_shortcut`. Unit test domain serta test integrasi service tersedia.
- Langkah konfigurasi perangkat didokumentasikan di [IOS_SHORTCUT_SETUP.md](IOS_SHORTCUT_SETUP.md).

## Hasil tahap 28 — toast keberhasilan aksi, 8 Oktober 2026

- Status sukses transaksi, submit draf OCR, budget, akun, rekonsiliasi, kategori, siklus, profil, transaksi berulang, anggota, dan lifecycle ruang memakai satu toast global dengan pesan yang menjelaskan dampaknya.
- Toast tampil responsif di bagian atas, mendukung safe area iPhone, dapat ditutup, hilang otomatis setelah 5,5 detik, memakai `role=status`, dan menghormati preferensi reduced motion.
- Parameter `success` dibersihkan dari URL tanpa mengubah filter, workspace, atau hash sehingga notifikasi tidak muncul ulang ketika halaman di-refresh. Error tetap memakai pesan inline yang sudah ada.
- Tidak ada dependency atau migrasi database baru. Verifikasi lokal lulus: lint, TypeScript, build produksi, dan 115 unit test.

## Hasil tahap 29 — preview iPhone dan pencarian transaksi, 12 Oktober 2026

- Shortcut mengirim Form berisi teks OCR dan gambar JPEG/PNG/WebP maksimal 4 MB. MIME dan signature diperiksa; gambar disimpan pada draf privat maksimal 24 jam dan dihapus saat submit, batal, atau akses setelah kedaluwarsa.
- Endpoint preview memerlukan login dan memeriksa ulang workspace, role Owner/Editor, pembuat, serta status draf. Respons `private, no-store`; gambar tidak menjadi lampiran transaksi atau bagian ekspor.
- Form hasil OCR memakai Judul transaksi wajib yang terpisah dari Catatan opsional. Merchant hasil ekstraksi masuk ke catatan, sedangkan judul/kategori mendapat saran F22 yang sama dengan transaksi manual.
- Riwayat dapat dicari berdasarkan judul atau nama kategori secara case-insensitive. Parameter pencarian bertahan saat paging/ubah ukuran, dan sumber saran tetap query terpisah.
- Daftar mobile memberi slot konsisten untuk judul, badge, metadata, nominal, dan tindakan; judul panjang membungkus tanpa mengubah posisi nominal secara acak.
- Migrasi `20261012000000_receipt_evidence_preview` menambah byte preview, MIME, masa berlaku, dan judul terkoreksi. Hasil verifikasi dicatat di ACCEPTANCE.md setelah seluruh pemeriksaan selesai.

## Hasil tahap 35 — peringatan budget Telegram, 26 Oktober 2026

- Tambahkan toggle opt-in per koneksi pada Pengaturan → Automasi; bot harus sudah terhubung.
- Saat expense tersimpan, hitung realisasi budget berdasarkan kategori dan periode tanggal transaksi, lalu buat outbox unik untuk ambang 80% atau 100%.
- Jalur transaksi manual, draf iPhone, konfirmasi Telegram, dan posting pengingat berulang memakai hook domain yang sama.
- Kirim pesan setelah commit dan tahan kegagalan integrasi agar transaksi keuangan tidak ikut gagal. Bersihkan outbox sebelum koneksi, budget, anggota, akun, atau ruang dihapus.
- Tambahkan migrasi, unit test kalkulasi/pesan, test integrasi opt-in dan deduplikasi, serta dokumentasi setup/smoke preview.

## Hasil tahap 36 — peringatan transaksi duplikat, 26 Oktober 2026

- Deteksi kandidat kuat di service transaksi berdasarkan seluruh field finansial dan jendela waktu pembuatan 10 menit; abaikan transaksi terhapus serta retry idempoten yang sama.
- Ikat persetujuan pada kandidat dan isi transaksi menggunakan fingerprint pendek; perubahan input memerlukan pemeriksaan ulang.
- Form tambah transaksi dan review iPhone mempertahankan input, menampilkan kandidat, dan mengganti aksi utama menjadi **Tetap simpan**. Telegram menyediakan callback Tetap simpan/Koreksi/Batal yang tetap muat dalam batas Bot API.
- Pertahankan jalur transaksi berulang yang idempoten tanpa prompt tambahan. Tidak ada tabel, migrasi, dependency, atau AI/provider eksternal baru.
- Tambahkan unit test fingerprint/serialisasi dan test PostgreSQL untuk warning, override, serta pembuktian bahwa judul sama dengan nominal berbeda tetap dapat disimpan.

## Hasil tahap 37 — ringkasan mingguan Telegram, 26 Oktober 2026

- Tambahkan toggle opt-in per koneksi di Pengaturan → Automasi dan tolak aktivasi sebelum chat pribadi terhubung.
- Tambahkan endpoint cron yang dilindungi `CRON_SECRET`; jalankan setiap hari lalu pilih hanya workspace yang sedang berada pada hari Senin.
- Ringkas transaksi aktif minggu lengkap sebelumnya menjadi pemasukan, pengeluaran, arus kas bersih, jumlah transaksi, serta kategori expense terbesar.
- Claim koneksi/minggu sebelum pengiriman untuk mencegah pesan ganda saat cron diulang atau berjalan paralel.
- Tambahkan migrasi, test domain dan boundary cron, test integrasi deduplikasi, serta panduan setup Vercel/Telegram.

## Hasil tahap 38 — pengingat transaksi berulang Telegram, 26 Oktober 2026

- Tambahkan opt-in per koneksi Telegram dan tolak aktivasi sebelum chat pribadi terhubung.
- Tambahkan outbox unik per koneksi/template/tanggal jatuh tempo beserta status pengiriman.
- Jalankan cron harian menurut tanggal lokal workspace; Owner menerima semua template dan Editor hanya template buatannya.
- Kirim rincian template tanpa membuat transaksi atau memajukan jadwal. Tindakan finansial tetap melalui menu Pengingat.
- Bersihkan outbox sebelum koneksi/ruang dihapus dan tambahkan migrasi, test domain, boundary cron, integrasi deduplikasi, serta dokumentasi.

## Hasil tahap 39 — aturan kategori pribadi, 26 Oktober 2026

- Tambahkan tabel aturan per workspace/user dengan kata kunci ternormalisasi dan kategori expense.
- Sediakan pengelolaan pada Pengaturan → Automasi bagi Owner/Editor; seluruh operasi dibatasi ulang di server.
- Terapkan prioritas frasa terpanjang sebelum riwayat dan kamus bawaan saat membuat draf Telegram.
- Abaikan kategori arsip, isolasikan aturan antaranggota, dan bersihkan preferensi saat membership/akun/workspace dihapus.
- Tambahkan migrasi, unit test normalisasi/prioritas, test integrasi CRUD dan klasifikasi Telegram, serta dokumentasi.

## Tahap 46 — Dashboard V2, 27 Oktober 2026

- Tahap A: susun empat KPI responsif, header dashboard, penjelasan periode historis, dan banner pengingat tanpa mengubah service atau data source.
- Tahap B: tata ulang chart arus kas, ringkasan utang/piutang, serta budget memakai data dan perhitungan existing; tangani seluruh nilai nol dan budget di atas 100% secara aman.
- Tahap C: susun transaksi terbaru, pengingat, serta aktivitas ledger dalam grid desktop dan satu kolom mobile; pertahankan drill-down, mode privasi, focus state, light/dark, dan seluruh batas role existing.
- Tahap D: tambahkan loading skeleton khusus Dashboard, styling yang terisolasi, regression test presentasi, dokumentasi, lint, typecheck, unit test, build, dan smoke visual bila environment login/database tersedia.
- Final refinement: tambahkan sumbu Y `bigint`, baseline nilai negatif, donut/progress budget yang lebih terbaca, status reminder dan ledger, kontras metadata khusus Dashboard, serta KPI mobile 2×2 tanpa mengubah data flow.
- Tidak ada schema, migration, endpoint, autentikasi, routing, dependency, atau business logic baru. Mockup menjadi referensi komposisi dan hierarki; data aktual tetap sumber kebenaran.

## Tahap 47 — Transaksi V2, 28 Oktober 2026

- Tahap A: pertahankan AppShell/tab/filter periode lalu tata CTA, kartu OCR collapsible, panduan automasi, dan kartu riwayat dengan design system Dashboard V2.
- Tahap B: tingkatkan modal tambah transaksi dengan hierarchy field, nominal dominan, tile jenis/kategori, footer aksi, validation/duplicate state, serta layout mobile/desktop tanpa mengubah Server Action.
- Tahap C: gunakan bottom sheet mobile/right drawer desktop untuk detail, selected state subtle, mode edit terpisah, dan konfirmasi hapus existing.
- Tahap D: tambahkan loading skeleton route, styling terisolasi, regression test kontrak presentasi, dokumentasi, typecheck/lint/unit/build, dan smoke visual jika sesi/database tersedia.
- Scope tidak mencakup perubahan service mutasi, Prisma, API, auth, routing, formula saldo, pengingat, Dashboard, atau dependency. Query baca riwayat hanya diperluas dengan filter tanggal yang diminta. Mockup PNG belum tersedia pada checkout ketika implementasi dimulai; review visual pengguna menjadi langkah fidelity berikutnya.
- Refinement kalkulator nominal: tambahkan helper aritmetika `bigint`, keypad aksesibel yang opt-in pada `RupiahInput`, dan penerapan hasil eksplisit pada form tambah/edit tanpa mengubah payload Server Action.
- Refinement filter tanggal: validasi query `from`/`to`, terapkan batas tanggal inklusif pada query riwayat, dan pertahankan pencarian/rentang saat paging maupun perubahan page size.
- Verifikasi tambahan mencakup unit test operasi kalkulator, parsing tanggal, kontrak UI, typecheck, lint, seluruh unit test, build, serta smoke browser sesuai ketersediaan environment.

## Tahap 50 — Laporan V2, 30 Oktober 2026

- Tahap A: pertahankan `getReportOverview` dan filter GET existing, lalu susun header, rentang laporan, Export CSV, toolbar desktop, indikator filter aktif, dan bottom sheet mobile dengan draft/applied state yang terpisah.
- Tahap B: susun empat KPI responsif dan grafik arus kas memakai agregasi existing serta skala `bigint` Dashboard V2; semua nilai/tooltip/sumbu mengikuti Amount Privacy Mode dan seluruh-nol mendapat empty state.
- Tahap C: tampilkan kategori sebagai proporsi total pengeluaran, Budget vs Aktual hanya ketika `isPeriodView`, serta transaksi compact desktop/mobile dengan progressive disclosure presentasional tanpa membatasi hasil ringkasan atau CSV.
- Tahap D: tambah loading skeleton, styling `.reports-v2`, focus/scroll/reduced-motion behavior, regression test kontrak presentasi, dokumentasi, typecheck, lint, unit test, build, dan visual smoke pada viewport target bila sesi terautentikasi tersedia.
- Refinement koreksi mockup: baca agregat periode tepat sebelumnya dengan durasi/filter non-tanggal identik untuk persentase KPI, gambar sparkline dari bucket aktif, ganti progress kategori menjadi donut seluruh kategori aktual, dan beri ikon pada setiap field filter.
- Final polish visual review: pertahankan rumus pembanding, tetapi gunakan selisih nominal untuk perubahan minimal 1.000% dan status surplus/defisit untuk perubahan tanda net cash flow; gunakan aksen statis saat sparkline tidak punya cukup bucket aktual, prioritaskan Filter pada aksi mobile, serta bedakan copy transaksi lengkap dari daftar yang masih bertahap.
- Refinement Budget vs Aktual: gunakan preview compact tiga kategori sesuai mockup dengan hierarchy nama–progress–persentase–Aktual/Limit dan tautan fungsional ke halaman Budget lengkap tanpa mengubah perhitungan atau validitas periode.
- Scope tidak mencakup perubahan query/urutan transaksi periode aktif, algoritma chart arus kas, Route Handler CSV, permission, Prisma, migrasi, dependency, atau modul lain. Bottom navigation mobile dipisahkan ke branch AppShell berikutnya. Mockup komposit `reports-v2-mobile.png` menjadi referensi desktop/mobile; data ilustratif dan kontrol granularitas yang tidak tersedia tidak diterapkan.

## Tahap 51 — Bottom navigation mobile, 31 Oktober 2026

- Tambahkan navigasi fixed lima slot pada AppShell mobile: Beranda, Transaksi, aksi tambah, Budget, dan Lainnya; pertahankan sidebar desktop existing.
- Hubungkan aksi tambah ke modal transaksi manual atau panel Scan struk/OCR lokal existing, termasuk auto-scroll/focus upload, tanpa mengubah service, Server Action, permission, atau pemrosesan draf.
- Tempatkan Laporan, Akun, Utang & Piutang, Pengingat, Anggota & akses, Pengaturan, dan menu akun pada popover Lainnya yang mendukung keyboard, Escape, outside click, serta focus restoration.
- Pertahankan workspace scope, role Viewer, client navigation Next.js, active state, safe area iPhone, content clearance, light/dark mode, reduced motion, dan target sentuh minimum.
- Tambahkan contract test presentasi, dokumentasi, targeted format check, lint, typecheck, unit test, build, serta smoke browser sesuai ketersediaan sesi terautentikasi.

## Tahap 52 — Dashboard mobile dan dropdown konsisten, 31 Oktober 2026

- Rapikan hero Dashboard mobile menjadi panel compact dengan typography, spacing, periode, dan CTA yang seimbang tanpa mengubah sumber data atau query periode.
- Ganti dropdown periode Dashboard/Budget dengan panel custom seperti workspace selector yang mendukung keyboard, focus, checked state, portal, dan collision handling.
- Gunakan `AppSelect` reusable pada dropdown form lintas modul sambil mempertahankan FormData, required validation, controlled/default state, reset, dan auto-submit existing.
- Pertahankan native selector tema desktop untuk tiga pilihan existing; toggle tema mobile tetap light/dark langsung.
- Verifikasi lint, typecheck, unit test, build, format/diff, mobile overflow, dan interaksi terautentikasi sesuai ketersediaan environment.

## Tahap 53 — Utang & Piutang V2, 1 November 2026

- Pertahankan `getDebtOverview`, domain status, Server Action create/payment/settlement, idempotency, dan penyesuaian saldo existing; perubahan hanya pada presentasi serta state interaksi.
- Susun header dan CTA, tiga KPI responsif, alert overdue dinamis, filter existing, daftar compact, outstanding/progress berbasis pokok dan pembayaran aktual, serta empty/loading state.
- Gunakan right drawer desktop dan bottom sheet mobile existing untuk detail, form pembayaran, serta riwayat; pertahankan focus trap, Escape, backdrop, safe area, dan bottom navigation AppShell.
- Perbaiki double-prefix Rupiah dengan placeholder angka tanpa prefix pada `RupiahInput`; hidden payload dan parsing nominal tidak berubah.
- Audit Amount Privacy hingga progress visual/label dan seluruh nominal baca-saja, lalu jalankan contract test, unit/integration test yang tersedia, lint, typecheck, build, format, dan smoke browser sesuai environment.
- Scope tidak mencakup Prisma, migration, service/domain formula, API, auth, routing finansial, edit/delete catatan, atau dependency baru.

## Backlog kandidat — bukan komitmen aktif

F11 transaksi berulang diaktifkan melalui D33, F15 rekonsiliasi melalui D37, dan F14 utang/piutang melalui D58. Kandidat yang belum aktif: F12 target tabungan, F13 impor CSV, dan F16 rollover. P2: split bill/settlement, integrasi bank, AI insight, dan fitur eksplorasi lain. Jangan mengimplementasikan kandidat hanya karena tercantum.

## Format handoff setiap irisan pekerjaan

- ID fitur/fase yang dikerjakan dan statusnya.
- Keputusan baru serta dokumen yang diperbarui.
- Perubahan kode/migrasi/API/UI yang benar-benar selesai.
- Acceptance yang diuji dan hasilnya; bagian yang belum diuji.
- Masalah terbuka dan pekerjaan berikutnya, tanpa mengklaim sukses palsu.

## Tahap 54 — Akun V2, 1 November 2026

- Audit data flow akun dan rekonsiliasi terlebih dahulu; pertahankan service saldo, historical balance, snapshot rekonsiliasi, idempotensi, role, serta Server Action existing tanpa perubahan kontrak.
- Susun halaman dengan header dan KPI data aktual, daftar akun aktif compact, status terakhir dicocokkan, serta daftar akun arsip baca-saja. Jangan membuat threshold rekonsiliasi, unarchive, atau perubahan jenis akun yang belum didukung.
- Pindahkan tambah akun ke dialog responsif dan pengelolaan akun ke drawer desktop/sheet mobile. Rename dan archive tetap memakai action, validasi, serta konfirmasi existing.
- Pindahkan rekonsiliasi ke drawer/sheet responsif. Perubahan tanggal membatalkan hasil hitung lama secara presentasional; input saldo aktual, selisih, review, konfirmasi, dan history tetap memakai data/action existing.
- Terapkan Amount Privacy pada seluruh nominal baca-saja, loading skeleton, safe area, focus/keyboard semantics dari primitive existing, light/dark token, dan reduced motion tanpa dependency baru.
- Tutup dengan regression contract, unit, integrasi database terisolasi bila tersedia, lint, typecheck, build, format, E2E, dan visual review terautentikasi bila environment memungkinkan. Jangan merge ke `main` sebelum persetujuan pengguna.
- Final polish: perlebar area nominal drawer tanpa redesign, samakan semantik status akun/history, perjelas dampak adjustment sebelum submit, audit atomicity/idempotency/concurrency, dan jangan menjalankan suite finansial terhadap URL yang sama dengan development/staging.

## Tahap 55 — Anggota & Akses V2, 1 November 2026

- Pertahankan ruang personal/shared, workspace switcher, role Owner/Editor/Viewer, invitation token terikat email, ACL, optimistic version, transfer ownership, leave, delete workspace, dan audit activity existing.
- Ruang pribadi memakai banner privasi, onboarding compact, serta dialog buat ruang responsif. Tidak ada anggota atau undangan pada ruang personal dan data pribadi tidak dipindahkan.
- Ruang bersama memakai banner identitas, KPI aktual, semantic member table/rows mobile, pending invitation Owner-only, serta ringkasan role yang sesuai matriks PRD.
- Pengelolaan Owner memakai drawer kanan desktop/sheet mobile: membuat link undangan manual, role Editor/Viewer, konfirmasi cabut member, dan konfirmasi batalkan invitation. Resend dan email otomatis tidak dibuat karena backend tidak mendukungnya.
- Lifecycle transfer/accept/cancel ownership, Editor/Viewer leave, revoked member history, invitation history, delete workspace, dan activity tetap tersedia. Overlay keyed per workspace mencegah stale state lintas ruang.
- Scope tidak mencakup Prisma, migration, role baru, permission baru, email service, invitation mechanism baru, API/service contract, auth, financial logic, AppShell, atau dependency.

## Tahap 56 — riwayat transaksi harian, 29 November 2026

- Tampilan utama Riwayat memakai hari ini menurut zona waktu workspace; kalender memilih satu tanggal dan daftar transaksi mengikuti tanggal tersebut.
- D86 — Ringkasan pemasukan, pengeluaran, transfer internal, dan jumlah transaksi dihitung di server dari transaksi aktif workspace dengan batas tanggal yang sama seperti daftar, untuk satu hari maupun rentang. Paging dan pencarian hanya berlaku pada daftar.
- Filter rentang tanggal tetap tersedia sebagai opsi lanjutan. Tidak ada perubahan schema, saldo, agregat keuangan lain, mutasi transaksi, maupun otorisasi.
- Arahan lanjutan pengguna: pertahankan filter rentang dengan presentasi panel yang lebih jelas; sediakan panah hari sebelumnya/berikutnya dan nonaktifkan panah maju pada hari ini.
- 18 Desember 2026 — Kalender desktop dan mobile di `feat/transaction-daily-history` memakai satu pilihan untuk hari atau dua pilihan untuk rentang lintas bulan. Dialog desktop juga mendukung batas satu sisi. Data pengeluaran per tanggal dimuat saat kalender dibuka melalui GET privat dengan validasi akses workspace. Verifikasi interaksi di browser masih terbuka.

Fase boleh berubah atas instruksi pengguna. Perbarui rencana dan keputusan, lalu lanjutkan pekerjaan yang sudah diotorisasi; jangan menjadikan dokumen ini alasan meminta konfirmasi berulang.
