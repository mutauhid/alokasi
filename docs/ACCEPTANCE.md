# Skenario penerimaan

Ini spesifikasi pengujian, bukan laporan tes yang sudah lulus. Pilih skenario relevan pada fase/perubahan yang dikerjakan. Semua kebutuhan detail mengacu ke PRD dan DOMAIN_RULES.

## P0 — keuangan dan akses

| ID | Skenario | Hasil wajib |
|---|---|---|
| CORE-01 | Saldo awal 1.000.000, pemasukan 500.000, pengeluaran 100.000 | Saldo 1.400.000; pemasukan laporan hanya 500.000 |
| CORE-02 | Transfer 200.000 antara akun dalam satu ruang | Asal −200.000, tujuan +200.000; total dan arus kas tidak berubah |
| CORE-03 | Proses transfer gagal di tengah | Tidak ada mutasi parsial |
| CORE-04 | Simpan transaksi diklik dua kali/retry dengan key sama | Satu transaksi dan satu efek saldo |
| CORE-05 | Ubah tanggal, akun, nominal, kategori, atau hapus transaksi | Semua saldo, budget, laporan, dan cache lama/baru konsisten |
| CORE-06 | Budget 1.000.000, realisasi 800.000/1.000.000/1.100.000 | Hampir habis 80% / habis 100% / terlampaui 110%, sisa boleh negatif |
| CORE-07 | Pengeluaran kategori tanpa budget | Masuk total pengeluaran dan kelompok belum dianggarkan |
| MONEY-01 | Ketik `12000`, `200000`, atau `2000000` pada nominal transaksi | Tampilan menjadi `Rp 12.000`, `Rp 200.000`, atau `Rp 2.000.000`; server menerima `12000`, `200000`, atau `2000000` |
| MONEY-02 | Paste nominal yang sudah berformat, misalnya `Rp 200.000` | Input dinormalisasi menjadi satu nilai integer rupiah tanpa menggandakan digit |
| MONEY-03 | Kosong, nol, karakter tanpa digit, atau nilai melebihi batas `BIGINT` | Tidak dapat menghasilkan transaksi; validasi server tetap menjadi batas akhir |
| MONEY-04 | Buka transaksi manual, koreksi OCR, dan template pengingat pada mobile | Ketiganya memakai format Rupiah yang sama dan keyboard numerik tanpa request jaringan per ketikan |
| ACL-01 | Pengguna mengakses ruang orang lain melalui ID/API/file/export | Ditolak; tidak membocorkan data |
| ACL-02 | Viewer memanggil API write; Editor mengubah transaksi orang lain | Ditolak walau tombol di UI disembunyikan |
| ACL-03 | Membership dicabut ketika halaman masih terbuka | Permintaan berikutnya ditolak; histori/saldo tetap |
| ACL-04 | Undangan salah email, expired, reused, revoked | Tidak mengaktifkan membership |
| ACL-05 | Pengalihan Owner bersamaan atau Owner mencoba keluar | Tepat satu Owner; tidak ada ruang tanpa Owner |
| ACL-06 | Dua editor mengubah versi yang sama | Konflik terlihat; tidak ada overwrite diam-diam |

## F01 — menu akun dan profil

| ID | Skenario | Hasil wajib |
|---|---|---|
| PROFILE-01 | Kartu user dibuka pada desktop atau mobile | Nama/email, Profil & Pengaturan, dan Keluar dapat dijangkau dengan keyboard |
| PROFILE-02 | Profil dibuka dari ruang pribadi atau bersama | Data akun sama; pengaturan ruang tetap mengikuti ruang aktif dan role terkini |
| PROFILE-03 | Nama tampilan valid diperbarui | Metadata Auth dan profil aplikasi berubah; sidebar serta identitas transaksi berikutnya memakai nama baru |
| PROFILE-04 | Nama kosong/lebih dari 100 karakter atau session bukan user yang sama | Ditolak server tanpa mengubah profil |
| PROFILE-05 | Password saat ini salah, password baru pendek/sama, atau konfirmasi berbeda | Ditolak sebelum password berubah |
| PROFILE-06 | Password saat ini benar dan password baru valid | Password berubah, semua sesi dicabut, dan pengguna diarahkan login kembali |
| PROFILE-07 | Pengguna memilih Keluar dari menu akun | Session browser saat ini berakhir dan halaman login tampil |

## F17 — lifecycle kepemilikan ruang bersama

| ID | Skenario | Hasil wajib |
|---|---|---|
| OWNER-01 | Owner meminta Editor/Viewer aktif menjadi Owner | Permintaan terlihat oleh target; role belum berubah; ruang tetap memiliki satu Owner |
| OWNER-02 | Anggota selain target mencoba menerima | Ditolak tanpa perubahan role |
| OWNER-03 | Target menerima permintaan aktif | Target menjadi Owner, Owner lama menjadi Editor, permintaan dibersihkan secara atomik |
| OWNER-04 | Dua tab menerima permintaan yang sama | Tepat satu berhasil; lainnya konflik; tetap tepat satu Owner |
| OWNER-05 | Owner membatalkan atau target dicabut/keluar | Permintaan dibersihkan; role tidak berubah |
| OWNER-06 | Editor/Viewer keluar | Akses berikutnya ditolak; transaksi, saldo, budget, dan histori tetap |
| OWNER-07 | Owner mencoba keluar | Ditolak sampai kepemilikan dialihkan atau ruang dihapus melalui alur terpisah |

## F10 — ekspor lengkap ruang

| ID | Skenario | Hasil wajib |
|---|---|---|
| EXPORT-01 | Owner mengunduh ekspor ruang | JSON berisi akun, kategori, aturan/periode, budget, dan transaksi dari ruang aktif yang sama |
| EXPORT-02 | Editor/Viewer atau pengguna ruang lain memanggil endpoint langsung | Ditolak server tanpa membocorkan keberadaan atau data ruang |
| EXPORT-03 | Nominal besar, akun/kategori arsip, dan transaksi soft-delete | Nominal tetap integer presisi; histori dan status arsip/hapus tetap tercantum |
| EXPORT-04 | Ekspor diperiksa untuk metadata internal | Tidak memuat credential, auth subject, token undangan, idempotency key/hash, gambar, atau teks OCR mentah |
| EXPORT-05 | Data berubah saat ekspor dibentuk | Seluruh koleksi berasal dari satu snapshot database yang konsisten |

## F10 — penghapusan ruang bersama

| ID | Skenario | Hasil wajib |
|---|---|---|
| DELETE-01 | Owner membuka zona penghapusan | Hitungan data terdampak dan anjuran ekspor terlihat; tombol belum aktif |
| DELETE-02 | Nama ruang berbeda huruf/kapital/spasi | Ditolak; tidak ada data yang terhapus |
| DELETE-03 | Password salah atau session bukan akun Owner | Autentikasi ulang gagal; tidak ada data yang terhapus |
| DELETE-04 | Editor/Viewer atau Owner ruang lain memanggil action | Ditolak server walau payload dan ID valid |
| DELETE-05 | Versi/Owner berubah setelah form dibuka | Konflik; seluruh ruang tetap utuh |
| DELETE-06 | Owner mengonfirmasi nama persis dan password benar | Seluruh data ruang dihapus atomik; akun user dan ruang pribadi anggota tetap |
| DELETE-07 | Request berikutnya memakai ID ruang yang dihapus | Akses ditolak dan ruang tidak muncul pada pemilih |

## F10 — penghapusan akun pengguna

| ID | Skenario | Hasil wajib |
|---|---|---|
| ACCOUNT-01 | Pengguna membuka zona hapus akun dari ruang pribadi | Dampak pada data pribadi dan membership bersama terlihat; tombol belum aktif |
| ACCOUNT-02 | Pengguna masih menjadi Owner ruang bersama | Submit ditolak; user, ruang pribadi, dan seluruh histori tetap utuh |
| ACCOUNT-03 | Email konfirmasi atau password salah | Ditolak sebelum mutasi data |
| ACCOUNT-04 | Pengguna bukan lagi Owner dan mengonfirmasi data persis | Ruang pribadi beserta seluruh anaknya dihapus atomik; membership bersama dicabut |
| ACCOUNT-05 | Pengguna pernah membuat transaksi di ruang bersama | Transaksi dan nominal tetap ada; identitas user menjadi anonim |
| ACCOUNT-06 | User menjadi target pengalihan kepemilikan | Permintaan pengalihan dibatalkan sebelum membership dicabut |
| ACCOUNT-07 | Penghapusan data aplikasi selesai | Refresh token seluruh sesi dicabut dan identitas Supabase Auth dihapus melalui credential server-only |
| ACCOUNT-08 | Cleanup provider gagal setelah commit database | Akun aplikasi tetap nonaktif, request dengan token lama ditolak, dan status cleanup tertunda terlihat tanpa memulihkan data |

## P0 — kategori kustom

| ID | Skenario | Hasil wajib |
|---|---|---|
| CAT-01 | Owner membuat “Hewan peliharaan” dari form | Kategori terpilih; nominal/tanggal/catatan tidak hilang |
| CAT-02 | Buat “ makan ” ketika “Makan” sudah ada pada jenis/ruang sama | Ditolak sebagai duplikat; bukan kategori kedua |
| CAT-03 | Nama sama pada ruang berbeda | Diizinkan dan terisolasi |
| CAT-04 | Nama kosong/lebih dari 50 karakter; jenis tidak sesuai transaksi | Validasi server dan pesan UI jelas |
| CAT-05 | Arsip kategori dengan transaksi dan budget | Histori serta realisasi tetap; tidak tersedia untuk transaksi baru |
| CAT-06 | Nama bertabrakan dengan kategori arsip | Pemulihan ditawarkan kepada Owner; tidak membuat duplikat |
| CAT-07 | Editor/Viewer mencoba membuat kategori via API | Ditolak |
| CAT-08 | Ubah nama kategori terpakai | ID/nominal/relasi tetap; audit tercatat |

## F22 — saran pengisian transaksi

| ID | Skenario | Hasil yang diharapkan |
|---|---|---|
| SUGGEST-01 | Ketik kurang dari dua karakter pada judul | Belum ada saran; tidak ada request autocomplete |
| SUGGEST-02 | Ketik dua karakter yang cocok dengan riwayat ruang dan jenis aktif | Maksimal lima saran tampil, frekuensi lalu penggunaan terbaru menentukan urutan |
| SUGGEST-03 | Pilih saran pemasukan/pengeluaran | Judul dan kategori aktif terisi; nominal, tanggal, dan akun tidak berubah |
| SUGGEST-04 | Pilih saran transfer | Judul terisi tanpa kategori |
| SUGGEST-05 | Riwayat berasal dari ruang lain atau kategori telah diarsipkan | Saran tidak ditampilkan |
| SUGGEST-06 | Simpan transaksi manual, hasil OCR, atau pengingat berulang | Judul tersimpan terpisah dari catatan dan muncul konsisten di riwayat, dashboard, laporan, CSV, serta ekspor ruang |

## F04 — paging riwayat transaksi

| ID | Skenario | Hasil wajib |
|---|---|---|
| PAGE-01 | Buka Riwayat tanpa parameter paging | Server mengambil dan menampilkan maksimal 10 transaksi pada halaman 1 |
| PAGE-02 | Pilih 5, 10, 20, 30, 50, atau 100 pada dropdown | Pilihan langsung diterapkan tanpa tombol tambahan; ukuran tersimpan pada URL, halaman kembali ke 1, dan query database memakai batas tersebut |
| PAGE-03 | Pilih Berikutnya/Sebelumnya | URL, rentang baris, dan isi daftar berpindah sesuai halaman tanpa keluar dari workspace aktif |
| PAGE-04 | Kirim halaman/ukuran tidak valid atau halaman melampaui hasil | Nilai tidak valid kembali aman ke 1/10; halaman berlebih dijepit ke halaman terakhir |
| PAGE-05 | Beberapa transaksi memiliki tanggal dan waktu pembuatan sama | Urutan tetap deterministik dengan ID sebagai pembeda terakhir; transaksi soft-delete tidak dihitung |
| PAGE-06 | Ubah ukuran paging saat form saran aktif | Daftar riwayat berubah, tetapi sumber saran tetap maksimal 100 transaksi terbaru ruang yang sama |
| PAGE-07 | Cari judul atau nama kategori dengan perbedaan huruf besar/kecil | Hanya transaksi aktif pada workspace yang sama dan cocok yang dihitung/ditampilkan |
| PAGE-08 | Pindah halaman atau ukuran saat pencarian aktif | Parameter pencarian dipertahankan, halaman ukuran baru mulai dari 1, dan sumber saran tetap tidak terfilter |
| PAGE-09 | Judul sangat pendek/panjang pada lebar mobile | Ikon, isi, nominal, dan tindakan konsisten; teks membungkus tanpa scroll horizontal |

## F08 — riwayat transaksi harian

| ID | Skenario | Hasil wajib |
|---|---|---|
| DAY-01 | Buka Transaksi tanpa parameter tanggal | Kalender dan daftar memakai tanggal hari ini menurut zona waktu workspace |
| DAY-02 | Pilih tanggal historis melalui kalender | Daftar hanya berisi transaksi aktif pada tanggal kalender tersebut |
| DAY-03 | Lihat ringkasan harian | Pemasukan, pengeluaran, transfer internal, dan hitungan cocok dengan seluruh transaksi aktif pada tanggal terpilih |
| DAY-04 | Aktifkan pencarian atau ubah paging | Ringkasan tetap mencakup seluruh transaksi pada hari atau rentang yang dipilih |
| DAY-05 | Pilih 4 Desember kemudian rentang 12–18 Desember | Ringkasan periode dan daftar mencakup 12 sampai 18 Desember, termasuk kedua batas. Keempat angka tidak mencakup 4 Desember atau transaksi yang dihapus |
| DAY-06 | Tidak ada transaksi pada tanggal terpilih | Ringkasan bernilai nol dan empty state mengarahkan pengguna memilih tanggal lain |
| DAY-07 | Tekan panah kiri atau kanan | Tanggal berpindah tepat satu hari, daftar/ringkasan ikut berubah, dan paging kembali ke halaman pertama |
| DAY-08 | Tanggal terpilih adalah hari ini | Panah kanan nonaktif agar pengguna tidak membuka tanggal masa depan |
| DAY-09 | Buka kalender desktop atau mobile dalam mode Harian | Pilih satu tanggal untuk menutup kalender dan membuka riwayat serta ringkasan hari itu |
| DAY-10 | Pilih dua tanggal lintas bulan dalam urutan terbalik | Ketukan pertama belum mengubah daftar. Ketukan kedua menerapkan rentang inklusif yang diurutkan, mempertahankan ruang, pencarian, dan ukuran halaman |
| DAY-11 | Aktifkan privasi lalu buka kalender | Nominal, intensitas warna, dan informasi pengeluaran tertinggi tersembunyi termasuk dari label aksesibel |
| DAY-12 | Batalkan pilihan pertama atau data kalender gagal dimuat | Batal mempertahankan filter sebelumnya. Saat agregat gagal dimuat, tanggal masih bisa dipilih dan tersedia aksi coba lagi |
| DAY-13 | Buka kalender desktop memakai keyboard | Dialog tampil di tengah. Tab masuk ke kalender, tombol panah memindahkan fokus dalam bulan, Enter memilih tanggal, dan Escape menutup dialog tanpa menerapkan pilihan yang belum lengkap |
| DAY-14 | Pilih satu tanggal pada mode Rentang di desktop lalu pilih Hingga atau Sejak | Daftar dan ringkasan memakai batas akhir atau awal inklusif. Hapus rentang mengembalikan ringkasan harian dan mempertahankan kata pencarian |

## F11 — transaksi berulang

| ID | Skenario | Hasil wajib |
|---|---|---|
| RECUR-01 | Buat template pemasukan/pengeluaran | Template dan pengingat tersimpan; tidak ada transaksi atau perubahan agregat |
| RECUR-02 | Tanggal jatuh tempo tiba lalu pilih Catat sekarang | Tepat satu transaksi pada tanggal jatuh tempo; jadwal maju satu bulan secara atomik |
| RECUR-03 | Double-click, retry, atau dua tab mencatat kejadian sama | Maksimal satu transaksi untuk template/tanggal tersebut |
| RECUR-04 | Pilih Lewati periode | Jadwal maju satu kejadian; tidak ada transaksi |
| RECUR-05 | Hari 31 melewati Jan–Feb–Mar | Jatuh tempo 31 Jan, akhir Februari, lalu kembali 31 Mar |
| RECUR-06 | Beberapa kejadian sudah terlambat | Hanya satu kejadian diproses per tindakan; sisanya tetap terlihat overdue |
| RECUR-07 | Editor mengubah template Owner/Editor lain atau Viewer melakukan mutasi | Ditolak server; Owner tetap dapat mengelola seluruh template ruang |
| RECUR-08 | ID akun/kategori/template berasal dari ruang lain atau sudah arsip | Ditolak tanpa membuat transaksi atau mengubah jadwal |
| RECUR-09 | Arsip akun/kategori yang dipakai template aktif | Ditolak sampai template diubah atau dinonaktifkan |
| RECUR-10 | Ekspor lengkap dan hapus ruang/akun | Export v2 memuat template/link kejadian; cleanup tidak meninggalkan foreign key yatim |
| RECUR-11 | Dashboard dibuka tujuh hari sebelum atau setelah jatuh tempo | Pengingat terlihat dan jelas menyatakan saldo belum berubah |
| RECUR-12 | Pengguna membuka menu Transaksi | Scan struk dan Tambah transaksi menjadi aksi utama; query/list template tidak dimuat pada tampilan Riwayat |
| RECUR-13 | Pengguna membuka tab Pengingat lalu membuat, mengubah, mencatat, melewati, atau menonaktifkan template | Aksi tetap berada di `/transactions/reminders`, menampilkan hasil yang sesuai, dan tab Transaksi tetap aktif |

## F18 — scan draf pengeluaran (saat fase aktif)

| ID | Skenario | Hasil wajib |
|---|---|---|
| OCR-01 | Scan berhasil total 125.000 | Form needs_review; semua agregat tetap seperti sebelum scan |
| OCR-02 | Pengguna koreksi menjadi 120.000 lalu submit | Pengeluaran tepat 120.000; sumber draf terhubung ke satu transaksi |
| OCR-03 | Amount/tanggal tidak terbaca atau ambigu | Field perlu diperiksa, tidak dikarang; submit menunggu validasi |
| OCR-04 | OCR timeout/gagal, pengguna memilih manual | Input dapat dilanjutkan tanpa transaksi duplikat |
| OCR-05 | Batalkan, kemudian callback sukses datang terlambat | Tidak ada posting atau pengaktifan ulang draf |
| OCR-06 | Retry menghasilkan callback lama setelah koreksi manual | Koreksi tidak tertimpa |
| OCR-07 | Double-click, dua tab, atau retry submit draf sama | Maksimal satu transaksi, respons konsisten |
| OCR-08 | Bukti yang sama diunggah kembali | Peringatan kemungkinan duplikat; tidak auto-post/auto-delete |
| OCR-09 | Rekening penerima ada di bukti | Tidak dipilih sebagai akun sumber secara otomatis |
| OCR-10 | Kategori/akun diarsipkan atau membership dicabut sebelum submit | Submit menolak atau meminta perbaikan sesuai masalah |
| OCR-11 | Viewer upload; anggota lain membaca draf/file privat | Ditolak, termasuk URL/file ID langsung |
| OCR-12 | Scan berisi instruksi, link, script, atau teks berbahaya | Diperlakukan sebagai data; tidak menjalankan instruksi/script/link |
| OCR-13 | Format palsu, terlalu besar, tidak didukung, atau gambar rusak | Ditolak aman; pesan dapat dipahami |
| OCR-14 | File expired/batal/submitted sesuai kebijakan retensi final | Cleanup dapat diverifikasi; URL lama tidak memberi akses permanen |
| OCR-15 | Scan tanggal 24 Sep disubmit 26 Sep dengan siklus 25 | Masuk periode 25 Agu–24 Sep, berdasarkan tanggal transaksi |
| OCR-16 | Bukti transfer internal/pemasukan/pending terdeteksi | Peringatan dan jalan batal/manual; tidak diposting otomatis sebagai pengeluaran |
| OCR-17 | Sukses submit di ruang bersama | Field transaksi terlihat sesuai peran; gambar tidak otomatis dibagikan |
| OCR-18 | Shortcut mengirim JPEG/PNG/WebP sah maksimal 4 MB | Preview muncul hanya bagi pembuat draf yang masih Owner/Editor; respons gambar `private, no-store` |
| OCR-19 | Gambar salah signature, terlalu besar, role Viewer, workspace/pembuat lain, draf selesai, atau preview lebih dari 24 jam | Upload/akses ditolak aman; byte kedaluwarsa atau lifecycle selesai dihapus dan URL lama tidak membocorkan gambar |
| OCR-20 | Merchant terbaca dari screenshot lalu pengguna mengisi/memilih judul | Merchant menjadi catatan, judul tersimpan terpisah, dan pilihan saran hanya mengubah judul/kategori |

## F21 — siklus gajian

| ID | Skenario | Hasil wajib |
|---|---|---|
| PERIOD-01 | Default hari 1 | Perilaku sama dengan bulan kalender |
| PERIOD-02 | Hari 25; transaksi pada 24 dan 25 Sep | Masuk dua periode bersebelahan, tanpa hitung ganda |
| PERIOD-03 | Hari 29, 30, 31 melewati Februari biasa/kabisat | Anchor memakai clamp dari hari asli; tidak drift menjadi tanggal 28 selamanya |
| PERIOD-04 | Hari 31: Jan–Feb–Mar 2026 dan 2028 | Cocok dengan contoh DOMAIN_RULES; tidak ada gap/overlap |
| PERIOD-05 | Hari mulai 0/32/non-integer atau Editor melakukan perubahan | Ditolak server |
| PERIOD-06 | Ubah hari 1→25 pada 27 Sep | Langsung aktif 25 Sep–24 Okt; 1–24 Sep menjadi histori transisi; budget aktif tetap terhubung |
| PERIOD-07 | Ubah hari 25→1 pada 27 Sep | Langsung menjadi transisi 25–30 Sep; reguler berikutnya mulai 1 Okt; histori sebelum 25 Sep tetap |
| PERIOD-08 | Sudah ada budget periode masa depan | Pratinjau/migrasi eksplisit atau penolakan jelas; tidak hilang diam-diam |
| PERIOD-09 | Ubah siklus dua kali pada tanggal yang sama | Versi meningkat, perubahan terakhir aktif, dan tidak ada gap/overlap |
| PERIOD-10 | Dashboard, kategori, budget, laporan, drill-down, CSV | Angka dan tanggal sumber konsisten pada periode yang sama |
| PERIOD-11 | Mengganti periode pada UI | Saldo saat ini tetap; kartu periode berubah |
| PERIOD-12 | Ruang pribadi hari 25; ruang bersama hari 1 | Masing-masing memakai aturannya; cache tidak tertukar |
| PERIOD-13 | Tengah malam lokal berbeda dengan UTC | Penentuan hari ini memakai zona ruang, tanggal historis tetap |
| PERIOD-14 | Filter bebas 10–15 Sep | Hanya memfilter hasil; tidak mengubah siklus atau limit budget |
| PERIOD-15 | Periode transisi lebih pendek | Rentang/label terlihat; tidak otomatis diberi budget penuh/prorata |

## F06–F07 — dashboard dan budget historis

| ID | Skenario | Hasil wajib |
|---|---|---|
| HISTORY-01 | Pilih periode historis pada Dashboard/Budget | Kartu periode dan realisasi berubah; saldo saat ini tetap; ruang lain tidak dapat dipilih lewat ID |
| HISTORY-02 | Enam periode tersimpan berisi pemasukan, pengeluaran, dan transfer | Grafik memakai batas tiap periode; transfer dikecualikan; periode berjalan/transisi berlabel |
| HISTORY-03 | Klik pemasukan, pengeluaran, kategori terbesar, atau lihat semua | Laporan membuka rentang periode dan filter yang menghasilkan angka tersebut |
| HISTORY-04 | Salin sebagian budget periode sebelumnya | Pratinjau terlihat; hanya kategori dipilih dibuat pada periode aktif; sumber tidak berubah |
| HISTORY-05 | Kategori target sudah ada/arsip, retry, sumber/target tidak sah | Tidak ada overwrite atau duplikasi; submit ditolak jelas |
| HISTORY-06 | Buka budget historis sebagai Owner | Limit/realisasi terlihat, tetapi kontrol create/update/delete tidak tersedia dan service menolak form lama |

## F23 — PWA installable

| ID | Skenario | Hasil wajib |
|---|---|---|
| PWA-01 | Browser memuat manifest pada deployment HTTPS | Nama, start URL, mode standalone, warna, serta ikon 192/512 dan maskable valid |
| PWA-02 | Service worker diregistrasikan dari halaman aplikasi | Scope root aktif dan file worker memakai header JavaScript, no-cache, CSP ketat, serta `Service-Worker-Allowed: /` |
| PWA-03 | Pengguna membuka navigasi ketika jaringan putus setelah instalasi | Halaman offline generik tampil tanpa saldo, transaksi, ruang, atau identitas dari cache |
| PWA-04 | Periksa Cache Storage setelah memakai dashboard/transaksi/laporan | Hanya halaman offline, manifest, dan ikon publik yang diprecache; respons finansial/API/RSC tidak ada |
| PWA-05 | Pengguna mencoba menyimpan transaksi tanpa jaringan | Tidak dinyatakan tersimpan dan tidak mengubah agregat; retry dilakukan pengguna setelah koneksi kembali |
| PWA-06 | Versi service worker berubah | Cache shell publik versi lama dibersihkan tanpa menghapus atau menyentuh data server |

## F15 — rekonsiliasi saldo

| ID | Skenario | Hasil wajib |
|---|---|---|
| RECON-01 | Saldo catatan dan saldo aktual sama | Snapshot “Cocok” tersimpan; saldo, arus kas, dan budget tidak berubah |
| RECON-02 | Saldo catatan 1.400.000 dan aktual 1.350.000, lalu pilih penyesuaian | Selisih/penyesuaian −50.000; saldo menjadi 1.350.000 tanpa transaksi pemasukan/pengeluaran |
| RECON-03 | Selisih ada tetapi pengguna memilih memeriksa transaksi | Tidak ada snapshot atau mutasi otomatis; pengguna diarahkan ke Transaksi |
| RECON-04 | Retry dengan idempotency key dan payload sama/berbeda | Payload sama mengembalikan hasil yang sama; payload berbeda ditolak tanpa penyesuaian ganda |
| RECON-05 | Viewer, akun arsip/lintas ruang, tanggal masa depan/sebelum akun | Mutasi ditolak server; tidak ada saldo atau histori yang berubah |
| RECON-06 | Transaksi bertanggal mundur dibuat/diubah/dihapus setelah snapshot | Rekonsiliasi terkait berstatus “Perlu diperiksa kembali”; snapshot lama tidak ditulis ulang |
| RECON-07 | Laporan, budget, dashboard periode, dan CSV dibaca setelah penyesuaian | Penyesuaian hanya memengaruhi saldo akun; pemasukan, pengeluaran, transfer, tren arus kas, dan budget tetap |
| RECON-08 | Ekspor lengkap atau penghapusan ruang/akun | Ekspor versi 4 memuat rekonsiliasi tanpa idempotency/hash; cleanup menghapus seluruh rekonsiliasi ruang |

## UX dan operasional

- Desktop dan mobile minimal 360 px: tidak ada clipping, horizontal scroll yang tidak perlu, atau tombol utama tak terjangkau.
- Keyboard, fokus, label input, kontras, dan informasi status tidak bergantung pada warna.
- Loading/error/empty dibedakan; error tidak menyamar sebagai nol.
- Pergantian ruang saat form berisi input tidak membuang data tanpa keputusan pengguna.
- Ekspor menjaga nominal/karakter dan mencegah formula injection dari teks pengguna.
- Sebelum produksi: uji pemulihan backup, penghapusan akun, lifecycle data/file, dan redaksi log.

## Bukti saat menandai selesai

Cantumkan ID skenario, versi/commit jika tersedia, jenis pengujian, hasil, dan keterbatasan. Tes domain cocok untuk uang/periode; tes integrasi untuk atomisitas, otorisasi, file, dan callback; uji UI untuk alur review dan responsivitas. Jangan mengklaim pengujian produksi hanya dari mockup.

## Hasil bootstrap tahap 1 — 22 September 2026

Lingkungan: Windows, Node 24.11.1, npm 11.6.2. Playwright 1.63.0 memakai Microsoft Edge headless; desktop 1366×960 dan emulasi mobile 360×800. Sumber test: `tests/e2e/foundation.spec.ts`. Belum ada Git commit untuk dijadikan referensi.

| Pemeriksaan | Hasil |
|---|---|
| `npm run lint` | Lulus tanpa warning lint |
| `npm run typecheck` | Lulus |
| `npm run format:check` | Lulus |
| `npm run build` | Lulus, tujuh route aplikasi eksplisit dan metadata ikon |
| `TEST_BROWSER_CHANNEL=msedge npm run test:e2e` (set env sesuai shell) | 10 passed, exit code 0 |
| Render tanpa credential, error runtime, dan overflow | Lulus pada desktop/mobile; screenshot light/dark dihasilkan |
| Navigasi tujuh halaman, pergantian pratinjau ruang, reload | Lulus |
| Tombol fitur belum tersedia dan informasi peran | Lulus; tidak mengklaim izin sebenarnya sudah diterapkan |
| Skip link, fokus keyboard, menu mobile/Escape | Lulus |
| HTTP 404 dan navigasi kembali | Lulus |
| Inspeksi visual screenshot desktop/mobile | Tampilan terbaca dan panel menumpuk tanpa clipping |
| Tautan internal Markdown | Tidak ada tautan rusak |

Keterbatasan: belum menguji autentikasi, PostgreSQL, kalkulasi uang, izin backend, OCR, atau periode gajian. Skenario CORE/ACL/CAT/OCR/PERIOD di atas belum dianggap selesai. Error boundary dan skeleton tersedia, tetapi uji fault-injection/loading lambat belum termasuk smoke suite ini. Mobile adalah emulasi, belum diuji pada perangkat fisik/Safari.

Tooling: pengujian browser terakhir dijalankan di luar sandbox setelah sandbox Windows tersendat saat teardown; suite terakhir selesai normal dengan exit code 0. Pengecualian dukungan ESLint 9 sementara dicatat di TECH_STACK.md dan harus ditinjau sebelum produksi.

## Hasil tahap 2 — dilanjutkan 23 September 2026

Scope: fondasi schema PostgreSQL/Prisma, bukan penyelesaian alur P0. Dua migrasi (`20260922000000_initial`, `20260922000100_domain_constraints`) berhasil diterapkan pada Supabase development PostgreSQL 17.6. Schema `app` memiliki 10 tabel bisnis; schema internal Supabase Auth tidak dimigrasikan.

| Pemeriksaan | Bukti/status |
|---|---|
| Prisma format/validate/generate | Lulus; client 7.10.0 dihasilkan |
| Migrasi awal/status | Dua migrasi telah diterapkan; `db:status` lulus melalui koneksi TLS terverifikasi |
| Constraint PostgreSQL | 24 tes lulus, exit 0; fixture BEGIN/ROLLBACK pada development kosong, tanpa reset/drop |
| Role runtime | Terverifikasi bukan superuser, tidak BYPASSRLS, tidak CREATE pada app/public; 10 tabel bisnis terlihat |
| TLS setelah hardening | Lulus menggunakan CA proyek: koneksi runtime melaporkan `tls=true` dan `tlsVerified=true` |
| Suite integrasi fondasi saat tahap 2 | 24 passed, exit 0, 39,48 detik; termasuk round-trip Prisma BIGINT/DATE dan penolakan akses schema bagi role browser |
| Tes konfigurasi koneksi | 5 passed, exit 0: remote verify-full, local PostgreSQL, CA path, encoding password, redaksi invalid URL |
| Lint, TypeScript, format, build | Lulus setelah konfigurasi ESM/TLS |
| Regresi browser | 10 passed, exit 0, Edge desktop/mobile; 12,5 detik |
| Dependency audit saat instalasi override | 0 vulnerability dilaporkan npm; pengecualian dukungan ESLint tetap berlaku |

Constraint yang diuji meliputi presisi BIGINT, nominal positif, referensi akun/pembuat lintas ruang, kecocokan kategori, bentuk transfer, idempotency key setelah soft-delete, nama kategori arsip, delete kategori terpakai, budget expense/unik, kontinuitas periode, dan Owner ruang pribadi/bersama.

Gate teknis tahap database terpenuhi. Kebijakan exposed schema/Data API pada dashboard Supabase belum diperiksa melalui akses dashboard; `app` tetap tidak diberi izin kepada `anon`/`authenticated`. Ikuti DATABASE_SETUP.md. Role grants bukan RLS end-user atau bukti ACL service.

Pada penutupan tahap 2, auth/onboarding belum diuji. Status terbarunya dicatat pada tahap 3 di bawah. ACL fitur finansial, operasi UI/API, konflik konkurensi, backup/restore, penghapusan lengkap, dan P1 tetap belum selesai.

## Hasil tahap 3 — 23 September 2026

Scope: F01 dan awal F02/F17 untuk identitas serta ruang pribadi. Belum mencakup ruang bersama, invitation, akun keuangan pertama, transaksi, atau budget onboarding.

| Pemeriksaan | Bukti/status |
|---|---|
| Endpoint Supabase Auth | `npm run auth:check` lulus melalui HTTPS; tidak membuat user/mengirim email |
| Validasi auth | 9 tes unit total lulus; mencakup normalisasi registrasi, password/email invalid, open redirect, dan same-origin |
| Provisioning | 25 tes PostgreSQL total lulus; retry menghasilkan satu profil/ruang/Owner, 8 kategori dan 1 periode |
| Kebersihan database | Setelah suite: seluruh 10 tabel aplikasi berjumlah 0; fixture tidak tersisa |
| Browser auth | 10 passed pada desktop/mobile: redirect halaman terlindungi, form/tautan, respons recovery generik, CSRF lintas origin, dan 404 |
| Build/lint/type | Build produksi dengan 22 route/page dan Proxy lulus; lint dan TypeScript lulus |

Keamanan yang dibuktikan: protected route tidak terbuka tanpa claims; mutation auth menolak Origin berbeda; `next` eksternal ditolak; respons recovery tidak memantulkan email; callback memerlukan code/token hash valid; session/user diverifikasi ulang pada server; browser roles tetap tidak dapat mengakses schema `app`.

Belum diuji end-to-end: tautan verifikasi/recovery yang kedaluwarsa atau digunakan ulang, rotasi cookie melalui kedaluwarsa token, SMTP produksi, dan seluruh lifecycle session. Jangan mengklaim F01 siap produksi hanya dari smoke manual development.

### Tambahan smoke manual auth — 23 September 2026

Pengguna melaporkan register, login, dan forgot password berhasil pada proyek development. Konfirmasi ini membuktikan jalur dasar pada konfigurasi lokal saat ini, tetapi belum mencakup SMTP produksi, tautan kedaluwarsa/reuse, revoke session, atau penghapusan akun.

## Hasil tahap 4 — akun dan kategori, 23 September 2026

Scope: implementasi awal F02/F03/F05 untuk ruang pribadi Owner.

| Pemeriksaan | Bukti/status |
|---|---|
| Domain uang dan nama | 14 unit test total lulus; mencakup BIGINT, normalisasi nama, serta saldo income/expense/transfer |
| Build/lint/type/format | Lulus |
| Regresi browser publik/auth | 10 passed pada Edge desktop/mobile; redirect halaman terlindungi, auth, CSRF, dan 404 tetap lulus |
| UI terautentikasi | Halaman Akun dan Pengaturan memuat data nyata; desktop 1363 px dan mobile 345 px tidak memiliki overflow horizontal |
| Mutasi akun/kategori | Test integrasi lulus pada database khusus untuk scope workspace, create/rename/archive, saldo, konflik versi, dan audit metadata |

Suite khusus kini memberi bukti service dan constraint tanpa memakai database development pengguna. Skenario kategori yang belum dinyatakan oleh assertion spesifik, ACL peran Editor/Viewer, dan konkurensi nyata tetap terbuka.

Pengguna kemudian melaporkan alur akun dan kategori sudah bisa. Ini menjadi smoke manual UI development; suite database khusus menambah bukti sistematis untuk isolasi ruang, mutasi, konflik versi, dan audit.

## Hasil tahap 5 — transaksi inti, 23 September 2026

Scope: implementasi F04 pada ruang pribadi Owner.

| Pemeriksaan | Bukti/status |
|---|---|
| Domain transaksi | 15 unit test total lulus; integer rupiah, tanggal kalender, normalisasi input, saldo income/expense/transfer |
| Integritas service | Lulus pada database khusus untuk scope ruang, idempotensi payload, create/update/delete, saldo, dan audit |
| Regresi browser | 10 passed pada Edge desktop/mobile |
| UI terautentikasi | Form membaca akun/kategori development; desktop dan mobile 360 px tanpa overflow; tidak membuat transaksi contoh |
| Build/lint/type/format | Lulus |

Suite PostgreSQL service kini memberi bukti untuk jalur transaksi utama dan retry idempoten. Matriks Owner/Editor/Viewer, konkurensi simultan, dan skenario acceptance yang tidak memiliki assertion eksplisit tetap terbuka. Bukti awal CORE-06–CORE-07 dicatat pada tahap 6 di bawah.

Pengguna melaporkan alur transaksi sudah bisa pada 24 September 2026. Ini memenuhi smoke manual jalur utama; konflik versi, retry idempoten, dan penolakan mutasi dengan workspace acak juga lulus pada suite database khusus.

## Hasil tahap 6 — budget dan dashboard, 24 September 2026

Scope: implementasi awal F06/F07 pada ruang pribadi Owner dan periode kalender aktif.

| Pemeriksaan | Bukti/status |
|---|---|
| Domain budget | 20 unit test total lulus; termasuk validasi limit integer serta status 80%/100%/110% |
| Integritas service | Lulus pada database khusus untuk scope ruang, create/update/delete, realisasi, sisa, pengeluaran tanpa budget, dan audit |
| Konsistensi dashboard | UI development menampilkan saldo Rp1.050.000, pemasukan Rp150.000, pengeluaran Rp100.000, dan arus kas bersih Rp50.000 dari akun/transaksi yang sama |
| Budget tanpa alokasi | UI menampilkan pengeluaran Rp100.000 sebagai “Belum dianggarkan” pada periode 1–30 September 2026 |
| Regresi browser | 10 passed pada Edge desktop/mobile |
| Build/lint/type/format | Lulus |

CORE-06 diuji pada fungsi domain untuk ambang status; CRUD budget, realisasi, sisa, dan pengeluaran tanpa budget juga lulus melalui PostgreSQL. Assertion service belum mengulang nominal ambang 800.000/1.000.000/1.100.000. CORE-07 terbukti read-only pada data development. CRUD budget belum diubah melalui UI oleh agent agar tidak memodifikasi data pengguna; pengguna masih perlu smoke manual create/update/delete. Laporan, filter, ekspor, siklus gajian, dan ruang bersama belum termasuk tahap ini.

## Hasil tahap 7 — laporan dan ekspor transaksi, 24 September 2026

Scope: F08 dan ekspor transaksi pada F10 untuk ruang pribadi Owner.

| Pemeriksaan | Bukti/status |
|---|---|
| Filter dan tanggal | Unit test memverifikasi rentang 10–15 September menjadi batas akhir eksklusif 16 September; input tanggal/enum/UUID tidak valid kembali aman ke periode aktif |
| Konsistensi ringkasan | Pada periode aktif, UI development menampilkan pemasukan Rp150.000, pengeluaran Rp150.000, arus kas bersih Rp0, tiga transaksi sumber, dan aktual budget Belanja Rp150.000 dari Rp500.000 |
| Filter gabungan | Filter 24 September + pengeluaran + pencarian “posh” menghasilkan satu transaksi Rp50.000, pengeluaran kategori Belanja Rp50.000, dan arus kas −Rp50.000 |
| CSV | Unit test memverifikasi UTF-8 BOM, karakter/quote, dan formula injection; browser menerima unduhan dengan filter aktif |
| Responsif | Laporan pada viewport 360 px memiliki `scrollWidth` 345 untuk `innerWidth` 360; tidak ada overflow horizontal |
| Build/lint/type/format | Lulus; 31 unit test total lulus |

PERIOD-14 dan jalur utama laporan/filter terbukti. PERIOD-10 mendapat bukti konsistensi read-only pada periode kalender aktif, tetapi siklus gajian belum aktif. ACL ekspor lintas pengguna, data berskala besar, dan ekspor lengkap ruang tetap belum diuji karena ruang bersama belum tersedia.

## Verifikasi database test khusus — 24 September 2026

Database test terpisah dikonfigurasi melalui Supabase Session pooler dan `TEST_DATABASE_URL`. Migrasi yang sama dengan development berhasil diterapkan; pemeriksaan koneksi melaporkan PostgreSQL 17.6, 11 tabel pada schema `app`, serta TLS aktif dan terverifikasi.

| Pemeriksaan | Bukti/status |
|---|---|
| Migrasi database test | `npm run db:migrate:test` lulus |
| Koneksi dan schema | `npm run db:check:test` lulus; mode Session pooler, 11 tabel aplikasi |
| Suite PostgreSQL lengkap | `npm run test:db` lulus: 28 passed, 0 failed, exit 0, 158,76 detik pada pemeriksaan terbaru |
| Cakupan tambahan | Service akun, kategori, transaksi, budget, ruang bersama, invitation, membership, dan siklus gajian; scope workspace; idempotensi; optimistic version; audit; provisioning; constraint; BIGINT/DATE; penolakan role browser |

Latensi pooler remote memerlukan toleransi perolehan koneksi untuk interactive transaction. Prisma menunggu maksimal 15 detik memperoleh koneksi dan 30 detik menyelesaikan transaksi; skenario service menyeluruh memiliki batas test 60–90 detik. Ini tidak membuktikan performa produksi, race condition simultan penuh, backup/restore, atau lifecycle auth/SMTP produksi.

## Hasil tahap 8 — ruang bersama dan peran, 24 September 2026

Scope: irisan utama F17 dan kontrol akses F10. Ruang pribadi tetap hanya memiliki Owner tunggal; ruang bersama memakai membership aktif pada setiap request.

| Pemeriksaan | Bukti/status |
|---|---|
| Pemilihan dan isolasi ruang | Dashboard lokal memuat pemilih ruang nyata; navigasi membawa `workspaceId`; resolver server menolak ID tanpa membership aktif |
| Pembuatan ruang | Service membuat ruang shared, Owner, delapan kategori, periode aktif, dan audit dalam satu transaksi |
| Undangan | Token acak hanya disimpan sebagai SHA-256, terikat email terverifikasi, kedaluwarsa tujuh hari, dapat dicabut, dan acceptance diklaim atomik sekali pakai |
| Peran transaksi | Test integrasi: Editor dapat membuat transaksi sendiri dan ditolak menghapus transaksi Owner; Viewer ditolak membuat transaksi |
| Pencabutan | Test integrasi: setelah membership dicabut, resolver menolak akses pada permintaan berikutnya |
| Optimistic conflict | Perubahan peran dan pencabutan memakai `membership.version`; transaksi tetap memakai version check |
| Audit/identitas | UI transaksi bersama menampilkan pencatat; halaman Anggota menampilkan aktor, tindakan, objek, dan waktu |
| Verifikasi | Skenario F17 fokus lulus setelah claim token atomik; suite penuh 27/27, unit 34/34, lint/type/format lulus |

ACL-01–ACL-03 mendapat bukti implementasi dan test pada cakupan di atas. ACL-04 terbukti untuk token yang dipakai ulang; jalur salah email, kedaluwarsa, dan dicabut sudah ditangani kode tetapi belum seluruhnya dijalankan sebagai test integrasi. Catatan ini merekam tahap 8; transfer kepemilikan/keluar tersedia sejak tahap 13 dan penghapusan ruang sejak tahap 16. ACL-06 memakai optimistic version pada membership dan transaksi, tetapi race dua Editor belum disimulasikan. Pengiriman email otomatis belum tersedia. Ekspor CSV sudah menolak Viewer di server, tetapi kombinasi Owner/Editor lintas dua akun belum diuji end-to-end.

## Hasil tahap 9 — siklus gajian, 24 September 2026

Scope: F21 inti untuk ruang pribadi dan bersama; satu aturan tanggal mulai per ruang yang hanya dapat diubah Owner.

Catatan: bukti prospektif PERIOD-06/07/09 di bawah merekam implementasi awal dan telah digantikan oleh keputusan langsung berlaku pada tahap 15. Aturan dan acceptance aktif berada pada tabel F21 di atas serta hasil tahap 15.

| Pemeriksaan | Bukti/status |
|---|---|
| PERIOD-01–PERIOD-04 | Unit test membuktikan tanggal 1, boundary 24/25, clamp Februari biasa/kabisat, dan perhitungan hari 31 tanpa drift |
| PERIOD-05 | Schema server menolak 0, 32, dan non-integer; action memerlukan role Owner. Jalur Editor belum dijalankan melalui browser |
| PERIOD-06–PERIOD-07 | Preview/unit test membuktikan transisi 1–24 Oktober untuk perubahan 1→25 dan tanpa transisi kosong jika boundary sudah anchor |
| PERIOD-08 | Test PostgreSQL membuktikan perubahan ditolak jika periode masa depan telah memiliki budget |
| PERIOD-09 | Test PostgreSQL membuktikan rencana 25 diganti atomik menjadi 20, versi meningkat 2→3, dan periode aktif tetap memakai versi 1 |
| Resolver bersama | Dashboard, Budget, Laporan, ekspor CSV default, dan label shell memakai `BudgetPeriod`/batas tanggal yang sama |
| Migrasi | Migrasi `20260924000000_payday_cycles` lulus pada development dan database test tanpa menulis ulang batas historis |
| Verifikasi | 42 unit test dan 28 test PostgreSQL lulus; lint, TypeScript, Prisma validate/generate, dan format lulus |

PERIOD-10–PERIOD-13 dan PERIOD-15 baru mendapat bukti dari jalur kode/komponen, belum semua memiliki skenario end-to-end. Pemilih periode historis dan grafik enam periode belum tersedia. UI memberi preview sebelum submit, menandai transisi pada label aktif, dan tidak menyalin/prorata budget secara otomatis.

## Optimasi latency navigasi — 25 September 2026

| Pemeriksaan | Bukti/status |
|---|---|
| Provisioning jalur normal | Context halaman tidak lagi menjalankan upsert user/workspace/kategori/siklus/periode bila ruang pribadi sudah tersedia |
| Otorisasi | Membership aktif tetap dibaca ulang setiap request; ID workspace dari browser tetap diverifikasi dan `getUser()` tetap digunakan |
| Periode | Query `ensurePeriod` dengan workspace/tanggal sama dideduplikasi selama satu render Server Component |
| Idempotensi transaksi | Jalur create normal menghapus satu pre-read; retry key yang sama dan payload berbeda tetap dilindungi constraint/hash serta test integrasi |
| Regresi | 42 unit test, 28 test PostgreSQL, lint, TypeScript, dan format lulus |

Request RSC terautentikasi setelah optimasi belum diukur otomatis karena browser agent tidak memiliki session pengguna. Bandingkan kunjungan kedua tiap halaman pada `next dev`, lalu ukur build produksi untuk memisahkan kompilasi development dari latency Supabase.

## Hasil tahap 10 — prototipe F18, 25 September 2026

| Pemeriksaan | Bukti/status |
|---|---|
| OCR-01 | Test PostgreSQL membuktikan draf fixture Rp125.000 berstatus `needs_review` dan jumlah transaksi tetap nol |
| OCR-02 | Test PostgreSQL mengoreksi menjadi Rp120.000; submit menghasilkan satu pengeluaran dan menautkan `submitted_transaction_id` |
| OCR-07 | Retry submit draf yang sama mengembalikan ID transaksi sama; jumlah transaksi tetap satu |
| OCR-09 | Form akun dimulai kosong dan wajib dipilih pengguna; fixture tidak menyarankan akun |
| OCR-10 | Submit memvalidasi ulang membership aktif, akun aktif, kategori aktif, tanggal, dan workspace di dalam transaksi database |
| OCR-11 | Viewer ditolak service; setiap operasi draf dibatasi `workspace_id` serta `created_by` |
| Batal | Test membuktikan draf menjadi `cancelled` dan tidak menambah transaksi |
| File lokal | UI menerima JPEG/PNG/WebP maksimal 10 MB untuk blob preview lokal; input file tidak memiliki nama form sehingga tidak dikirim ke server |
| Migrasi | `20260925000000_receipt_draft_fixture` lulus pada development dan database test |
| Verifikasi | 49 unit test dan 29 test PostgreSQL lulus; lint, TypeScript, Prisma validate/generate, dan format diperiksa pada irisan ini |

OCR-03 baru mendapat indikator confidence pada UI, belum hasil OCR nyata. OCR-04–OCR-06, OCR-08, OCR-12–OCR-14, callback terlambat, deteksi duplikat berkas, storage privat, dan cleanup lifecycle belum diuji karena prototipe sengaja tidak mengunggah atau memproses berkas. Responsivitas dan alur browser terautentikasi memerlukan smoke manual atau E2E dengan session pengguna.

## Hasil tahap 11 — OCR lokal, 26 September 2026

| Pemeriksaan | Bukti/status |
|---|---|
| OCR-01–OCR-03 | Unit test parser membaca total berlabel, tanggal, penerima, dan membiarkan field kosong bila tidak terbaca; service menyimpan sebagai `needs_review` tanpa transaksi |
| Total transfer | Fixture Livin memilih `Total Transaksi Rp502.500`, bukan `Nominal Transfer Rp500.000` atau `Biaya Rp2.500` |
| Bank/metode | Fixture Livin mendeteksi Bank Mandiri dan BI-FAST walau rekening penerima menyebut BCA |
| QRIS | Fixture BCA mobile mendeteksi QRIS, BCA, merchant, tanggal, dan Rp47.500 |
| Separator rupiah | Unit test membuktikan `25.000`, `25,000`, `25,000.00`, dan `25.000,00` menjadi integer 25000 |
| Konflik institusi | Fixture BCA memilih BCA dari header/badan hukum, bukan Bank Tujuan Mandiri meski label dan nilainya terpisah baris; “Pemindahan Dana” tidak dianggap merek DANA |
| OCR-07 | Test PostgreSQL fokus menjalankan dua submit paralel; satu transaksi dan respons ID sama |
| OCR-09 | OCR tidak mengisi akun sumber; form selalu memerlukan pilihan pengguna |
| OCR-10–OCR-11 | Membership, pembuat draf, workspace, akun, dan kategori divalidasi ulang server seperti tahap 10 |
| OCR-12 | Teks mentah hanya diperlakukan sebagai input parser lokal, dibatasi panjang, tidak dijalankan dan tidak dikirim ke backend |
| OCR-13 | UI menolak tipe/ukuran yang tidak didukung; error OCR memberi jalur input manual. Validasi file server belum berlaku karena file tidak diunggah |
| OCR-16 | Bukti transfer diberi peringatan eksplisit untuk memakai alur Transfer bila antar akun sendiri |
| Privasi | Worker/core/model berasal dari origin aplikasi; gambar dan teks mentah tidak masuk request server, database, log, atau storage |
| Migrasi | `20260925010000_local_receipt_ocr` berhasil pada development dan database test |
| Verifikasi | 60 unit test, 29 test PostgreSQL, lint, TypeScript, Prisma validate/generate, format, dan build produksi lulus |

Belum ada corpus pengujian lintas bank/perangkat, klasifikasi logo berbasis piksel, deteksi duplikat gambar, atau E2E browser terautentikasi. OCR-05, OCR-06, OCR-08, OCR-14, callback provider, dan lifecycle file tetap belum berlaku karena tidak ada upload/provider/storage. Hasil bank, nominal, dan metode merupakan saran OCR yang wajib diperiksa pengguna.

## Hasil tahap 12 — dashboard dan budget historis, 27 September 2026

| Pemeriksaan | Bukti/status |
|---|---|
| HISTORY-01/HISTORY-06 | Resolver hanya mengembalikan periode tersimpan workspace hingga aktif; histori ditampilkan baca saja dan mutasi budget dibatasi lagi ke `period_id` aktif pada service |
| HISTORY-02 | Unit test mengelompokkan transaksi pada batas awal inklusif/akhir eksklusif dan mengecualikan transfer; UI menampilkan maksimal enam periode dengan label berjalan/transisi |
| HISTORY-03 | Browser terautentikasi memperlihatkan tautan laporan dengan `from`, `to`, `type`, serta `categoryId` yang sesuai periode aktif |
| HISTORY-04/HISTORY-05 | Test PostgreSQL dua periode membuktikan pratinjau, salin selektif Rp750.000, sumber tetap, target tepat satu, dan retry ditolak `BUDGET_COPY_CONFLICT` |
| PERIOD-10/PERIOD-11 | Dashboard dan Budget memakai pilihan `period_id` yang sama; total saldo berasal dari seluruh transaksi akun dan tidak dihitung ulang menurut periode |
| Responsif | Dashboard dan Budget diperiksa pada 360 px: `innerWidth` 360 dan `scrollWidth` 345; batang grafik dibatasi 128 px di dalam kontainer |
| Verifikasi | 63 unit test, 30 test PostgreSQL, lint, TypeScript, format, dan build produksi lulus |

Data development yang diperiksa baru memiliki satu periode. Pergantian ke histori dan kartu salin tidak dipicu pada data pengguna; perilaku dua periode dibuktikan dengan fixture database yang seluruh perubahannya dibersihkan setelah tes.

## Hasil tahap 13 — lifecycle ruang bersama, 27 September 2026

| Pemeriksaan | Bukti/status |
|---|---|
| OWNER-01/OWNER-05 | Test PostgreSQL membuktikan Owner membuat, membatalkan, dan membuat ulang permintaan tanpa mengubah role sebelum penerimaan |
| OWNER-03/ACL-05 | Penerimaan atomik menghasilkan penerima sebagai Owner, Owner lama sebagai Editor, state permintaan kosong, dan tepat satu Owner aktif |
| OWNER-04/ACL-06 | Dua penerimaan paralel dengan versi sama menghasilkan satu sukses dan satu `OWNERSHIP_TRANSFER_CONFLICT` |
| OWNER-06 | Mantan Owner yang telah menjadi Editor dapat keluar; request akses berikutnya ditolak dan audit `left` tersimpan |
| OWNER-07 | Service menolak Owner keluar dengan `OWNER_TRANSFER_REQUIRED`, baik sebelum maupun setelah menjadi Owner baru |
| Isolasi/otorisasi | Target harus membership aktif pada workspace yang sama; request, cancel, accept, revoke, dan leave mengunci workspace serta memvalidasi role server |
| Migrasi | `20260927000000_ownership_transfer` berhasil pada development dan test; foreign key memastikan calon Owner berasal dari workspace yang sama |
| Verifikasi | 31 test PostgreSQL, Prisma validate/generate, lint, TypeScript, format, dan build produksi lulus |

OWNER-02 ditegakkan oleh filter `user_id` target pada service, tetapi belum memiliki akun ketiga dalam test integrasi. Browser lintas dua akun dan responsivitas kartu baru belum diuji karena session pengguna kedua tidak tersedia pada agent.

## Hasil tahap 14 — ekspor lengkap ruang, 27 September 2026

| Pemeriksaan | Bukti/status |
|---|---|
| EXPORT-01/EXPORT-03 | Test PostgreSQL fixture memuat akun, kategori, periode, budget Rp20.000, dua transaksi Rp1.000, lalu memverifikasi akun/kategori arsip dan transaksi soft-delete tetap tersedia |
| EXPORT-02 | Route Handler memakai identitas Supabase terverifikasi dan `requireWorkspaceAccess(..., ["owner"])`; UI hanya menampilkan unduhan kepada Owner. Browser Editor/Viewer belum dijalankan |
| EXPORT-04 | Test memastikan dokumen tidak memuat idempotency key `same-income-request` atau field `requestHash`; query juga tidak memilih token/auth subject/draf OCR |
| EXPORT-05 | Service membentuk seluruh koleksi dalam transaksi `Repeatable Read` |
| Respons HTTP | Attachment `application/json`, `private, no-store`, dan `X-Content-Type-Options: nosniff` |
| Verifikasi | Unit 63/63, test fokus PostgreSQL 1/1, suite PostgreSQL 31/31, lint, TypeScript, format, dan build produksi lulus; endpoint terautentikasi merespons HTTP 200 dua kali pada session Owner |

Dataset besar dan pemulihan dari berkas belum diuji. Ekspor bukan backup operasional dan belum mencakup audit log, invitation, receipt draft, atau berkas gambar. Browser automation tidak menangkap event file karena kontrol tab timeout, meski log server membuktikan dua respons endpoint sukses; unduhan manual masih perlu diperiksa pengguna.

## Hasil tahap 15 — siklus budget langsung berlaku, 27 September 2026

| Pemeriksaan | Bukti/status |
|---|---|
| PERIOD-06 | Unit test mempratinjau perubahan 1→25 pada 27 September menjadi aktif 25 Sep–24 Okt serta histori transisi 1–24 Sep |
| PERIOD-07 | Unit test mempratinjau perubahan 25→1 menjadi periode aktif transisi 25–30 Sep dan reguler berikutnya 1–31 Okt |
| Budget aktif | Test PostgreSQL mempertahankan ID periode dan relasi budget Rp500.000 setelah batas aktif direbasis dua kali |
| PERIOD-08 | Test PostgreSQL membuat periode masa depan berbudget dan membuktikan perubahan berikutnya ditolak `CYCLE_FUTURE_BUDGETS` |
| PERIOD-09 | Test PostgreSQL menerapkan perubahan tanggal 25 lalu 20 pada hari yang sama; versi 1→2→3, versi terakhir menjadi aktif, histori bersebelahan tanpa gap/overlap, dan dua audit `applied` tersimpan |
| Otorisasi/konkurensi | Server Action tetap memerlukan Owner; service memeriksa versi terbaru, mengunci workspace, dan memakai transaksi serializable |
| Migrasi | `20260927010000_immediate_payday_cycles` menghapus keunikan `(workspace_id,effective_date)`; keunikan `(workspace_id,version)` tetap menjadi kunci versi |
| Verifikasi | Migrasi development/test, 63 unit test, 31 test PostgreSQL, Prisma validate/generate, lint, TypeScript, format, dan build produksi lulus |

Pengujian UI tidak menekan tombol simpan pada ruang pengguna agar data finansialnya tidak diubah oleh agent. Perubahan agregat browser setelah submit tetap memerlukan smoke manual pengguna.

## Hasil tahap 16 — penghapusan ruang bersama, 28 September 2026

| Pemeriksaan | Bukti/status |
|---|---|
| DELETE-01 | UI Owner menampilkan hitungan keanggotaan, akun, kategori, transaksi, budget, dan draf serta anjuran ekspor; tombol disabled sampai nama persis dan password terisi |
| DELETE-02 | Test PostgreSQL membuktikan perbedaan kapital pada nama ditolak `WORKSPACE_DELETE_NAME_MISMATCH` dan ruang tetap ada |
| DELETE-03 | Server Action memanggil Supabase `signInWithPassword` untuk email session yang sama dan memeriksa subject user; password tidak diteruskan ke service/database/log. Password salah belum diuji otomatis terhadap Auth remote |
| DELETE-04 | Test PostgreSQL membuktikan akses Editor ditolak `WORKSPACE_DELETE_NOT_ALLOWED`; action juga meminta ulang membership Owner dari session terverifikasi |
| DELETE-05 | Service mengunci workspace lalu mensyaratkan versi, tipe shared, dan Owner aktif; konflik membatalkan transaksi. Race penghapusan nyata dua koneksi belum disimulasikan |
| DELETE-06 | Fixture berisi dua anggota, akun, delapan kategori, transaksi Rp25.000, budget, draf, invitation, periode, siklus, dan audit dihapus atomik; kedua user tetap ada |
| DELETE-07 | Workspace dan seluruh data anak berjumlah nol setelah commit; resolver akses tidak lagi dapat menemukan membership. Browser setelah penghapusan belum dijalankan agar data pengguna tidak diubah |
| Verifikasi | 63 unit test, 32 test PostgreSQL, lint, TypeScript, format, dan build produksi lulus |

Tidak ada ruang development pengguna yang dihapus saat verifikasi. Autentikasi ulang password dan redirect sukses perlu smoke manual pada ruang uji yang memang boleh dihapus. OAuth reauthentication, penghapusan akun pengguna, pencabutan seluruh session, backup/restore, serta lifecycle cadangan belum termasuk tahap ini.

## Hasil tahap 17 — penghapusan akun pengguna, 28 September 2026

| Pemeriksaan | Bukti/status |
|---|---|
| ACCOUNT-01 | UI ruang pribadi menampilkan hitungan transaksi, budget, akun, dan membership bersama; tombol menunggu email persis dan password |
| ACCOUNT-02 | Test PostgreSQL membuktikan user yang masih menjadi Owner ditolak `ACCOUNT_OWNS_SHARED_WORKSPACE` tanpa menghapus data |
| ACCOUNT-03 | Zod memvalidasi dan menormalisasi email tanpa mengubah password; Server Action melakukan `signInWithPassword` untuk subject session yang sama sebelum mutasi. Password salah belum diuji otomatis terhadap Auth remote |
| ACCOUNT-04 | Test PostgreSQL membuktikan ruang pribadi hilang, membership Editor bersama menjadi `revoked`, dan user tetap sebagai tombstone nonaktif |
| ACCOUNT-05 | Transaksi bersama Rp25.000 beserta relasi pencatat tetap ada setelah email, nama, dan auth subject user dikosongkan |
| ACCOUNT-06 | Permintaan transfer menuju membership user dibersihkan; draf scan privat user di ruang bersama dihapus |
| ACCOUNT-07 | Setelah commit database, Server Action menjalankan global sign-out dan Auth Admin `deleteUser`; memerlukan `SUPABASE_SECRET_KEY` server-only |
| ACCOUNT-08 | Mapping aplikasi dinonaktifkan sebelum cleanup provider sehingga access token lama tidak lagi memperoleh workspace; kegagalan provider diarahkan ke status cleanup tertunda |
| Verifikasi | 65 unit test, test fokus PostgreSQL 1/1, suite PostgreSQL 33/33, lint, TypeScript, format, dan build produksi lulus |

Tidak ada akun development atau identitas Supabase yang dihapus saat verifikasi. Submit UI, autentikasi ulang nyata, revoke multi-session, dan penghapusan Auth perlu smoke manual dengan akun uji yang memang boleh dibuang setelah secret server dikonfigurasi. OAuth reauthentication, retry operasional cleanup Auth, backup/restore, dan penghapusan cadangan belum diuji.

## Hasil tahap 18 — menu akun dan profil, 28 September 2026

| Pemeriksaan | Bukti/status |
|---|---|
| PROFILE-01 | Komponen menu akun dipasang pada sidebar desktop dan sheet mobile; menu menampilkan nama/email, Profil & Pengaturan, dan Keluar serta mendukung Escape/outside click |
| PROFILE-02 | Tautan mempertahankan `workspaceId`; halaman memisahkan kartu profil akun dari kategori, siklus, ekspor, dan kontrol ruang |
| PROFILE-03/04 | Unit test memverifikasi normalisasi nama; test PostgreSQL membuktikan update hanya berhasil untuk actor/auth subject aktif yang sama |
| PROFILE-05 | Unit test memverifikasi password minimal delapan karakter, konfirmasi cocok, dan berbeda dari password saat ini; action mengautentikasi ulang sebelum provider mutation |
| PROFILE-06 | Setelah `updateUser` berhasil, action menjalankan global sign-out dan mengarahkan ke login. Perubahan password nyata tidak dijalankan otomatis agar credential pengguna tidak diubah |
| PROFILE-07 | Form Keluar lama di footer dihapus; menu akun memakai route sign-out same-origin yang sudah tersedia |
| Verifikasi | 67 unit test, test fokus PostgreSQL 1/1 dari 33, lint, TypeScript, format, dan build produksi lulus |

Browser automation terautentikasi tidak dijalankan karena kontrol browser lokal tidak tersedia pada sesi ini. Tampilan desktop/mobile dan perubahan password nyata masih memerlukan smoke manual pengguna; tidak ada profil, password, atau session development yang diubah saat verifikasi.

## Hasil tahap 19 — Git repository dan CI, 28 September 2026

| Pemeriksaan | Bukti/status |
|---|---|
| Repo lokal | Repository diinisialisasi pada branch `main`; file environment, sertifikat, hasil build, dan laporan test tetap diabaikan Git |
| Quality CI | Run GitHub pertama gagal pada `npm ci` karena entri optional dependency Linux tidak lengkap. Lockfile bersih sekarang lulus simulasi `npm ci` Linux, instalasi bersih Windows, format, lint, TypeScript, 67 unit test, dan build produksi; rerun GitHub menunggu PR |
| Database CI | Run pertama berhenti pada akar masalah lockfile yang sama sebelum migrasi. PostgreSQL 17 service, tujuh migrasi, dan 33 integration test akan diverifikasi oleh rerun GitHub setelah PR perbaikan |
| Batas secret | Workflow tidak memerlukan `DATABASE_URL`, `DIRECT_URL`, Supabase key, atau sertifikat milik development/production |
| Remote | `origin/main` tersedia pada repository GitHub, branch protection telah diaktifkan pengguna, dan panduan alur PR tersedia |

GitHub-hosted runner awal membuktikan checkout dan setup Node, lalu gagal pada lockfile sebelum test. Perbaikan di-merge melalui PR #1 sebagai commit `9a34609`; job Quality dan Database kemudian lulus. E2E terautentikasi, deploy, SMTP, backup/restore, dan observability eksternal belum menjadi bagian workflow ini.

## Hasil tahap 20 — kesiapan staging, 28 September 2026

| Pemeriksaan | Bukti/status |
|---|---|
| Environment | Unit test menerima konfigurasi HTTPS lengkap, menolak URL/path/protokol tidak valid, dan hanya melaporkan nama variabel yang gagal tanpa nilai credential |
| Health endpoint | Production server mengembalikan HTTP 503 generik saat konfigurasi belum lengkap; dengan konfigurasi lengkap dan akses jaringan, `/api/health` mengembalikan HTTP 200 serta pemeriksaan database `ok` |
| Proxy | `/api/health` dilewati oleh refresh Auth sehingga probe tidak bergantung pada cookie atau round-trip Supabase Auth |
| Pool serverless | Unit test membuktikan instance Vercel memakai maksimum satu koneksi aplikasi, sementara proses lokal tetap memakai maksimum lima |
| Header keamanan | Respons production memuat CSP, HSTS, COOP/CORP, `nosniff`, frame deny, referrer policy, dan permissions policy; CSP mengizinkan origin Supabase terkonfigurasi serta blob/WASM worker OCR lokal |
| Logging | Unit test membuktikan pesan Error, email, token, dan context sensitif tidak tercetak; log menyimpan event, nama error, dan kode teknis aman dalam JSON |
| Dokumentasi | Runbook memisahkan langkah repository dari pembuatan proyek Supabase, impor Vercel, environment, callback Auth, SMTP, dan smoke test yang dilakukan pengguna |
| Verifikasi | Format, lint, TypeScript, build produksi, dan 72 unit test lulus. Sepuluh skenario Playwright desktop/mobile melaporkan lulus; proses wrapper Windows tidak menutup otomatis setelah hasil sehingga dihentikan manual |

Health check database awal memakai koneksi development hanya untuk verifikasi lokal dan secret placeholder proses yang tidak disimpan. Pada 29 September pengguna melaporkan deployment Vercel berhasil dan endpoint produksi diverifikasi mengembalikan HTTP 200 dengan konfigurasi/database `ok`. Custom SMTP/domain, backup/restore, monitoring eksternal, dan smoke test dua akun masih belum dibuktikan.

## Hasil tahap 21 — transaksi berulang, 29 September 2026

| Pemeriksaan | Bukti/status |
|---|---|
| RECUR-01/04/05 | Unit test memverifikasi normalisasi template, penolakan transfer/desimal/hari tidak valid, jadwal hari 31, dan pemilihan kejadian bulan ini/berikutnya. Test PostgreSQL telah ditulis untuk memastikan template tidak membuat transaksi, post membuat satu transaksi, dan skip tidak membuat transaksi |
| RECUR-02/03/06 | Service memakai transaksi atomik, optimistic version, idempotency key per template/tanggal, dan unique constraint workspace/template/tanggal. Test PostgreSQL baru menunggu environment test sebelum dapat dilaporkan lulus |
| RECUR-07/08/09 | Otorisasi dan validasi referensi diterapkan server; test PostgreSQL mencakup Editor terhadap template Owner serta blokir arsip akun/kategori aktif, tetapi belum dijalankan lokal pada sesi ini |
| RECUR-10 | Export `schemaVersion: 2`, ringkasan penghapusan, dan cleanup workspace mencakup template/tautan kejadian; assertion integrasi tersedia dan menunggu database test |
| RECUR-11 | Dashboard membaca maksimal lima pengingat hingga tujuh hari dan halaman Transaksi menyediakan tindakan eksplisit; smoke browser terautentikasi belum dijalankan |
| Verifikasi tersedia | Prisma validate, lint, TypeScript, build produksi, dan 76 unit test lulus |

`.env.test.local` tidak tersedia pada checkout saat verifikasi, sehingga migrasi dan suite PostgreSQL tidak diklaim lulus. Migrasi development juga belum diterapkan karena CA lokal `certs/prod-supabase.cer` tidak tersedia; verifikasi TLS tidak diturunkan sebagai jalan pintas. Pulihkan file lokal tersebut dan jalankan `npm run db:migrate`, lalu jalankan `npm run db:migrate:test` serta `npm run test:db`, atau gunakan job Database pada PR, sebelum merge dan deployment fitur.

## Hasil tahap 22 — saran pengisian transaksi, 30 September 2026

| Pemeriksaan | Bukti/status |
|---|---|
| SUGGEST-01–SUGGEST-04 | Form memfilter kandidat di browser setelah dua karakter, membatasi lima hasil, dan klik hanya mengubah judul/kategori; transfer tidak memiliki kategori |
| SUGGEST-05 | Kandidat dibentuk dari query transaksi yang sudah dibatasi workspace dan `deletedAt: null`; unit test membuktikan kategori arsip dikeluarkan |
| Ranking/batas | Unit test membuktikan normalisasi spasi/case dan urutan frekuensi sebelum penggunaan terbaru; server membatasi 12 kandidat per jenis dari query maksimal 100 transaksi terbaru |
| SUGGEST-06 | Judul masuk ke create/update/idempotency hash, OCR, transaksi berulang, riwayat, dashboard, pencarian laporan, CSV, dan ekspor ruang versi 3 |
| Verifikasi | Prisma validate, lint, TypeScript, build produksi, 78 unit test, dan 10 smoke Playwright desktop/mobile lulus |

Migrasi serta suite PostgreSQL belum dijalankan pada clone ini karena `.env.test.local` tidak tersedia. Smoke browser terautentikasi masih perlu dilakukan setelah migrasi diterapkan pada database uji.

## Hasil tahap 23 - input nominal Rupiah, 1 Oktober 2026

| Pemeriksaan | Bukti/status |
|---|---|
| MONEY-01/02 | Unit test membuktikan `12000`, `200000`, dan `2000000` diformat dengan pemisah ribuan Indonesia serta paste berawalan `Rp` dinormalisasi menjadi digit mentah |
| MONEY-03 | Unit test membuktikan batas maksimum PostgreSQL `BIGINT` diterima dan nilai yang lebih besar ditolak; validasi domain server untuk integer positif tidak diubah |
| MONEY-04 | Satu komponen dipakai form manual, koreksi OCR, dan template pengingat; implementasi memakai state browser tanpa fetch, Server Action, query, atau migrasi |
| Verifikasi | 89 unit test, lint, TypeScript, dan build produksi lulus |

Smoke browser terautentikasi untuk keyboard numerik serta tampilan 360 px belum dijalankan pada sesi ini.

## Hasil tahap 24 — PWA installable, 5 Oktober 2026

| Pemeriksaan | Bukti/status |
|---|---|
| PWA-01 | Build menghasilkan `/manifest.webmanifest`; inspeksi Chromium melaporkan tanpa manifest error dan empat ikon PNG merespons 200 |
| PWA-02 | Edge headless membuktikan worker aktif dengan scope root; respons `/sw.js` memuat Content-Type JavaScript, no-cache/no-store, CSP self-only, dan Service-Worker-Allowed root |
| PWA-03 | Setelah worker aktif dan jaringan browser dimatikan, navigasi ke `/dashboard` menampilkan halaman “Koneksi internet terputus” pada 390×844 |
| PWA-04 | Cache Storage hanya berisi `/offline`, manifest, serta ikon 192/512/maskable; worker tidak memiliki `cache.put` atau pola cache API/transaksi |
| PWA-05 | UI offline menyatakan transaksi belum disimpan; tidak ada IndexedDB, Background Sync, antrean mutasi, atau perubahan agregat |
| PWA-06 | Worker memakai prefix dan versi cache; activation menghapus versi shell publik lama saja |
| Verifikasi | 91 unit test, 10 smoke Playwright desktop/mobile, lint, TypeScript, targeted Prettier check, build produksi, pemeriksaan HTTP, dan browser headless lulus |

`npm run format:check` seluruh repository masih melaporkan perbedaan style pada 141 file lama di checkout Windows. Seluruh file kode PWA yang disentuh lulus pemeriksaan Prettier terarah dan `git diff --check` tidak menemukan whitespace error; file lama tidak ditulis ulang sebagai bagian F23.

## Hasil tahap 25 — rekonsiliasi saldo, 6 Oktober 2026

| Pemeriksaan | Bukti/status |
|---|---|
| RECON-01/02/07 | Unit test membuktikan perhitungan selisih bertanda dan penyesuaian masuk saldo tanpa menambah transaksi; service/UI memisahkan penyesuaian dari arus kas dan budget |
| RECON-03 | UI hanya menampilkan tindakan penyesuaian setelah saldo aktual berbeda dan menyediakan tautan pemeriksaan transaksi; tidak ada mutasi pada perubahan input |
| RECON-04 | Unique key workspace/pembuat/idempotency dan request hash diterapkan; test integrasi retry identik serta pencegahan duplikasi telah ditulis |
| RECON-05 | Server Action dan service memeriksa role Owner/Editor, workspace, akun aktif, rentang tanggal, serta BIGINT; test integrasi Viewer telah ditulis |
| RECON-06 | Status kartu/riwayat memeriksa transaksi yang dibuat atau diperbarui setelah snapshot pada tanggal yang memengaruhi; test integrasi backdated telah ditulis |
| RECON-08 | Ekspor lengkap naik ke schema 4 dan mengecualikan idempotency/hash; ringkasan serta cleanup ruang/akun mencakup rekonsiliasi |
| Verifikasi lokal | Prisma validate/generate, lint, TypeScript, build produksi, 15 file/98 unit test, dan 10 smoke Playwright Edge desktop/mobile lulus |

Migrasi `20261006000000_balance_reconciliations` dan test PostgreSQL belum dijalankan lokal karena `.env.test.local` tidak tersedia. Smoke browser terautentikasi untuk panel rekonsiliasi desktop/mobile juga belum dijalankan; keduanya harus dibuktikan oleh CI/database test atau lingkungan uji sebelum merge/deploy.

## Hasil tahap 26 — paging riwayat transaksi, 7 Oktober 2026

| Pemeriksaan | Bukti/status |
|---|---|
| PAGE-01/02 | Unit test membuktikan default 10 dan seluruh ukuran 5/10/20/30/50/100 diterima; perubahan dropdown langsung submit dan kembali ke halaman 1 tanpa tombol tambahan |
| PAGE-03 | Link Sebelumnya/Berikutnya mempertahankan workspace dan ukuran pada URL; UI menampilkan rentang, total, serta posisi halaman |
| PAGE-04 | Unit test membuktikan query tidak valid/berulang kembali ke 1/10, halaman berlebih dijepit, dan hasil kosong tetap pada halaman 1 |
| PAGE-05 | Query service membatasi `workspaceId` dan `deletedAt: null`, lalu mengurutkan tanggal transaksi, waktu pembuatan, dan ID secara menurun |
| PAGE-06 | Query saran terpisah mengambil maksimal 100 baris dengan kolom minimum; pemfilteran lokal F22 tidak berubah |
| Verifikasi lokal | Lint, typecheck, build produksi, 108 unit test, dan 10 smoke Playwright Microsoft Edge desktop/mobile lulus |

Smoke Playwright mencakup regresi publik/auth, bukan halaman Transaksi terautentikasi. Suite PostgreSQL tidak dijalankan karena perubahan ini tidak memiliki migrasi dan unit test mencakup kalkulasi paging; perilaku query tetap perlu mendapat smoke terautentikasi dengan data lebih dari 10 baris sebelum merge/deploy.

## Hasil tahap 27 — Shortcut iPhone, 8 Oktober 2026

| Pemeriksaan | Bukti/status |
|---|---|
| SHORTCUT-01 | Owner/Editor memilih akun dan kategori aktif; token acak hanya dikembalikan sekali dan database hanya menyimpan SHA-256 |
| SHORTCUT-02 | Payload wajib JSON `{ text }`, dinormalisasi dan dibatasi 50.000 karakter; gambar serta teks mentah tidak memiliki kolom penyimpanan atau log |
| SHORTCUT-03 | Endpoint membuat draf privat `ios_shortcut` dengan default terpilih; jumlah transaksi tetap nol sampai submit F18 |
| SHORTCUT-04 | Request berikutnya ketika ada draf aktif mengembalikan draf lama tanpa menimpa field atau membuat transaksi baru |
| SHORTCUT-05 | Token kedaluwarsa/dicabut, Viewer, dan membership nonaktif ditolak; downgrade/revoke/leave/penghapusan akun membersihkan credential |
| SHORTCUT-06 | Respons mengandung URL review pada `APP_URL`; halaman memuat kembali draf aktif dan menampilkan konfirmasi akun, kategori, nominal, tanggal, serta merchant |
| Verifikasi lokal sementara | Prisma validate/generate, lint, TypeScript, dan 111 unit test lulus; migrasi/test PostgreSQL serta smoke iPhone nyata masih perlu dijalankan |

## Hasil tahap 28 — toast keberhasilan aksi, 8 Oktober 2026

| Pemeriksaan | Bukti/status |
|---|---|
| TOAST-01 | Kode sukses transaksi, draf OCR, budget, akun, rekonsiliasi, kategori, siklus, profil, pengingat, anggota, dan ruang dipetakan ke judul serta deskripsi spesifik; kode tidak dikenal tidak ditampilkan sebagai sukses |
| TOAST-02 | Satu toast global menggantikan pesan sukses inline pada halaman ruang, sedangkan error dan konflik tetap tampil dekat area tindakan |
| TOAST-03 | Toast memakai `role=status`, `aria-live=polite`, tombol tutup berlabel, durasi 5,5 detik, indikator waktu, safe area mobile, dan reduced motion global |
| TOAST-04 | Setelah toast dipicu, hanya parameter `success` yang dihapus dari URL; workspace, filter, paging, periode, dan hash tetap dipertahankan |
| Verifikasi | Lint, TypeScript, build produksi, serta 18 file/115 unit test lulus |

## Hasil tahap 29 — preview iPhone dan pencarian transaksi, 12 Oktober 2026

| Pemeriksaan | Bukti/status |
|---|---|
| OCR-18/19 | Route membatasi gambar 4 MB, tipe JPEG/PNG/WebP dan signature; endpoint baca memeriksa login, workspace, role, pembuat, status, retensi 24 jam, serta mengirim `private, no-store`. Unit test signature lulus; test integrasi ACL/cleanup tersedia |
| OCR-20/SUGGEST-06 | Domain mewajibkan judul terpisah maksimal 100 karakter; merchant dan catatan digabung sebagai note awal, submit menyimpan title/note terpisah, dan panel memakai kandidat F22 ruang yang sama |
| PAGE-07/08 | Parser menormalisasi pencarian maksimal 100 karakter; service memfilter judul/kategori case-insensitive dalam workspace dan mempertahankan search pada link paging/dropdown. Assertion PostgreSQL telah ditambahkan |
| PAGE-09 | Struktur daftar mobile memakai grid dengan kolom ikon/isi dan nominal selalu pada baris tersendiri sebelum breakpoint `sm`; judul, metadata, dan catatan membungkus |
| Verifikasi lokal | Prisma validate/generate, lint, TypeScript, build produksi, 18 file/118 unit test, dan `git diff --check` lulus |

`.env.test.local` tidak tersedia pada checkout ini, sehingga migrasi `20261012000000_receipt_evidence_preview` dan test PostgreSQL tidak dijalankan lokal. Smoke terautentikasi pada Safari/iPhone nyata—termasuk pengiriman Form `text + image`, preview, autosuggest, pencarian, dan layout mobile—tetap perlu dilakukan setelah migrasi diterapkan pada database preview.

## Hasil tahap 30 — bot Telegram teks, 14 Oktober 2026

| Pemeriksaan | Bukti/status |
|---|---|
| TG-01 | Penghubung dari Pengaturan membuat kode acak sekali pakai dengan hash dan masa berlaku 15 menit; hanya Owner/Editor yang dapat mengatur default aktif |
| TG-02 | Webhook memeriksa secret Telegram, menerima chat pribadi, dan membatasi body; token/teks mentah tidak masuk log atau tabel draf |
| TG-03 | Parser unit mencakup `25rb`, `25.000`, nama akun opsional, dan penolakan nominal ambigu/di luar BIGINT |
| TG-04 | Draf dan koreksi tidak membuat transaksi; tombol Simpan memeriksa ulang izin/referensi dan mencatat dalam transaksi atomik dengan kunci idempoten |
| TG-05 | Revoke, perubahan peran ke Viewer, keluar ruang, hapus ruang, dan hapus akun membersihkan koneksi/draf |
| Verifikasi lokal | Prisma validate, lint, TypeScript, build produksi, dan 20 file/122 unit test lulus. Route webhook tampil pada output build |

Migrasi `20261014000000_telegram_expense_bot`, suite PostgreSQL, dan smoke Telegram nyata memerlukan database test/preview dan token bot. File `.env.test.local` tidak tersedia pada checkout ini. Jangan menganggap webhook aktif hanya karena build lulus; ikuti `TELEGRAM_SETUP.md` untuk setup eksternal.

## Hasil tahap 31 — pemasukan Telegram, 19 Oktober 2026

| Pemeriksaan | Bukti/status |
|---|---|
| TGI-01 | Parser membedakan pengeluaran biasa dan `pemasukan:`, serta membaca `5jt`/`5juta` sebagai jutaan rupiah |
| TGI-02 | Pengaturan memvalidasi kategori aktif terpisah untuk pengeluaran dan pemasukan |
| TGI-03 | Draf menyimpan jenis transaksi; ringkasan, koreksi kategori, dan pesan sukses mengikuti jenis tersebut |
| TGI-04 | Konfirmasi meneruskan jenis draf ke service transaksi atomik dan idempoten |
| Verifikasi lokal | Prisma validate, lint, TypeScript, build produksi, dan 21 file/125 unit test lulus |

Migrasi `20261019000000_telegram_income`, test integrasi PostgreSQL, dan smoke bot nyata belum dijalankan karena database test dan token bot tidak tersedia pada checkout ini.

## Hasil tahap 32 — kategori otomatis Telegram, 19 Oktober 2026

| Pemeriksaan | Bukti/status |
|---|---|
| TGC-01 | Riwayat transaksi aktif dengan judul identik mengalahkan mapping kata kunci sehingga koreksi pengguna dapat dipakai pada transaksi berikutnya |
| TGC-02 | Kata kunci pengeluaran umum memetakan ke kategori aktif Makan & minum, Transportasi, Tagihan, Belanja, atau Kesehatan |
| TGC-03 | Nama kategori khusus yang tertulis dalam judul dapat dipilih tanpa mapping tambahan |
| TGC-04 | Hasil ambigu, kategori arsip, atau kategori yang tidak tersedia memakai kategori default |
| Verifikasi lokal | Lint, TypeScript, build produksi, dan 22 file/129 unit test lulus |

## Hasil tahap 33 — penerapan mockup terbaru, 22 Oktober 2026

| Pemeriksaan | Bukti/status |
|---|---|
| UI-01 | Wrapper seluruh workspace menganimasikan heading/kartu, sementara `prefers-reduced-motion` menghapus gerak dan shimmer |
| UI-02 | Skeleton loading mengikuti struktur kartu ringkasan, grafik, dan panel Dashboard; grafik serta progress aktual memiliki animasi dari titik asal |
| UI-03 | Form manual dan review iPhone memakai radio native bernama `categoryId`, ikon kategori, indikator pilihan, required validation, serta focus ring; layar mobile tetap dua kolom dengan nama memakai lebar kartu penuh agar tidak pecah di tengah kata |
| UI-04 | Riwayat memakai tombol tiga titik berlabel transaksi, bottom sheet responsif untuk edit/hapus, dan dialog konfirmasi sebelum penghapusan |
| UI-05 | Panduan automasi tetap memuat seluruh ilustrasi Telegram/iPhone termasuk Authorization, Form `text`/`image`, `reviewUrl`, dan Back Tap |
| UI-06 | Dashboard memakai tiga ringkasan, grafik arus kas + budget berdampingan, dan transaksi terbaru selebar halaman; nilai tetap berasal dari service dashboard |
| UI-07 | Tambah transaksi memakai modal dari halaman Transaksi; `create=1` hanya membuka modal dari Dashboard dan tidak membuat transaksi sebelum submit |
| UI-08 | Budget dan Akun memakai trigger tiga titik serta bottom sheet; hapus budget dan arsip akun memiliki dialog konfirmasi dengan dampak yang dijelaskan |
| UI-09 | Grafik Laporan menghitung maksimal empat kelompok waktu dari transaksi yang sudah terfilter; progress kategori memakai total aktual dan tidak memakai fixture |
| UI-10 | Input create dan edit limit Budget memakai formatter Rupiah bersama; nilai tampilan berkelompok tetapi payload tetap digit integer |
| Verifikasi lokal | Targeted Prettier, lint, TypeScript, build produksi Webpack, `git diff --check`, 22 file/129 unit test, dan 14 smoke Playwright Microsoft Edge desktop/mobile lulus |

## Hasil tahap 34 — navigasi Pengaturan, 22 Oktober 2026

| Pemeriksaan | Bukti/status |
|---|---|
| SETTINGS-01 | Navigasi lokal menyediakan Akun, Automasi, Kategori, Ruang & data, serta Zona berbahaya dengan status aktif dan label aksesibel |
| SETTINGS-02 | Parameter `view` dan `workspaceId` dipertahankan pada tautan; redirect profil, kategori, siklus, dan penghapusan akun kembali ke bagian yang relevan |
| SETTINGS-03 | Server hanya memanggil service data untuk bagian aktif; Viewer mendapat state izin Automasi dan Zona berbahaya disembunyikan pada ruang bersama |
| SETTINGS-04 | Daftar status implementasi dan banner penjelasan verifikasi server tidak lagi dirender; ACL dan pemeriksaan server tidak diubah |
| Verifikasi lokal | Targeted Prettier, lint, TypeScript, build produksi Webpack, `git diff --check`, dan 22 file/129 unit test lulus |

Build Turbopack lokal tidak dapat dijadikan bukti pada mesin ini karena worker PostCSS masih mengambil Node 14 sistem, sedangkan proyek mensyaratkan Node 24. Build Next.js 16 dengan Node 24 dan compiler Webpack selesai beserta typecheck, page-data collection, dan 29 static pages. Smoke Edge mencakup rute publik/auth pada dua viewport; pemeriksaan halaman workspace terautentikasi—termasuk radio kategori, bottom sheet, dan panduan bergambar—tetap perlu dilakukan pada preview Vercel sebelum merge.

## Hasil tahap 35 — peringatan budget Telegram, 26 Oktober 2026

| Pemeriksaan | Bukti/status |
|---|---|
| TGBA-01 | Owner/Editor dengan bot terhubung dapat mengaktifkan atau menonaktifkan peringatan; default mati dan Viewer tetap ditolak service |
| TGBA-02 | Expense tersimpan dari seluruh jalur pembentukan transaksi mengantrekan ambang tertinggi 80%/100% berdasarkan kategori dan periode transaksi |
| TGBA-03 | Kunci unik koneksi/budget/ambang serta claim status mencegah pengiriman ulang oleh request bersamaan atau transaksi berikutnya |
| TGBA-04 | Pesan berisi kategori, terpakai, limit, sisa/kelebihan, dan rentang periode; hanya chat pembuat transaksi yang menerima |
| TGBA-05 | Pengiriman dilakukan setelah commit dan seluruh kegagalan Telegram/outbox ditahan agar transaksi finansial tetap berhasil |
| TGBA-06 | Revoke, penghapusan budget, pencabutan anggota, penghapusan akun, dan penghapusan ruang membersihkan alert sebelum parent dihapus |
| Verifikasi lokal | Prisma validate/generate, lint, TypeScript, build produksi Webpack, `git diff --check`, serta 23 file/132 unit test lulus |

`.env.test.local` tidak tersedia pada checkout ini, sehingga migrasi
`20261026000000_telegram_budget_alerts` dan test integrasi PostgreSQL untuk
opt-in/deduplikasi belum dijalankan lokal. Terapkan migrasi pada database
preview, lalu lakukan smoke dengan bot nyata sebelum merge ke production.

## Hasil tahap 36 — peringatan transaksi duplikat, 26 Oktober 2026

| Pemeriksaan | Bukti/status |
|---|---|
| DUP-01 | Judul sama saja tidak memicu warning; kandidat harus cocok pada jenis, judul case-insensitive, nominal, tanggal, akun, akun tujuan, dan kategori dalam 10 menit |
| DUP-02 | Form manual dan review iPhone menampilkan kandidat tanpa membuat transaksi kedua sampai pengguna memilih Tetap simpan |
| DUP-03 | Telegram mempertahankan draf pending dan menawarkan Tetap simpan, Koreksi, atau Batal; callback konfirmasi berada di bawah batas 64 byte |
| DUP-04 | Fingerprint konfirmasi berubah ketika field finansial berubah dan pemeriksaan selalu dibatasi workspace serta transaksi aktif |
| DUP-05 | Retry idempoten tetap mengembalikan transaksi yang sama; transaksi berulang tetap dilindungi kunci unik template/tanggal tanpa prompt ganda |
| Verifikasi lokal | Targeted Prettier, lint, TypeScript, build produksi Webpack, `git diff --check`, serta 24 file/135 unit test lulus |

Test integrasi PostgreSQL untuk warning/override Telegram telah ditambahkan,
tetapi belum dijalankan lokal karena `.env.test.local` tidak tersedia. Tidak
ada migrasi database pada tahap ini; suite tersebut akan dijalankan CI saat
branch di-push.

## Hasil tahap 37 — ringkasan mingguan Telegram, 26 Oktober 2026

| ID | Kriteria penerimaan |
|---|---|
| TGWS-01 | Owner/Editor dapat mengaktifkan ringkasan hanya setelah koneksi Telegram pribadi terhubung; Viewer tetap ditolak server |
| TGWS-02 | Endpoint cron menolak secret kosong/salah dan tidak membuka hasil finansial ke request publik |
| TGWS-03 | Ringkasan hanya dikirim pada Senin menurut zona waktu workspace untuk Senin–Minggu yang sudah selesai |
| TGWS-04 | Pesan memuat pemasukan, pengeluaran, arus kas bersih, jumlah transaksi, serta kategori expense terbesar dari transaksi aktif |
| TGWS-05 | Invocation berulang/paralel tidak mengirim minggu yang sama lebih dari sekali ke koneksi yang sama |
| TGWS-06 | Ringkasan tidak mengubah saldo, budget, laporan, transaksi, atau audit finansial |

Unit test domain dan autentikasi cron telah ditambahkan. Test integrasi PostgreSQL
untuk opt-in dan deduplikasi memerlukan `TEST_DATABASE_URL` yang telah menerima
migrasi `20261026010000_telegram_weekly_summary`.

## Hasil tahap 38 — pengingat transaksi berulang Telegram, 26 Oktober 2026

| ID | Kriteria penerimaan |
|---|---|
| TGRR-01 | Toggle hanya dapat diaktifkan oleh Owner/Editor setelah chat pribadi terhubung |
| TGRR-02 | Cron memakai tanggal lokal workspace dan hanya memilih template aktif yang sudah jatuh tempo |
| TGRR-03 | Owner menerima seluruh template ruang; Editor hanya template yang dibuatnya |
| TGRR-04 | Satu koneksi menerima satu pesan untuk satu template/tanggal jatuh tempo walau cron diulang |
| TGRR-05 | Pesan memuat judul, nominal, tanggal, akun, kategori, dan menegaskan saldo belum berubah |
| TGRR-06 | Pengiriman tidak membuat transaksi, tidak memajukan jadwal, dan outbox dibersihkan sebelum koneksi dihapus |

Unit test domain/boundary cron telah ditambahkan. Test integrasi PostgreSQL untuk
opt-in, no-side-effect, dan deduplikasi memerlukan migrasi
`20261026020000_telegram_recurring_reminders` pada `TEST_DATABASE_URL` khusus.

## Hasil tahap 39 — aturan kategori pribadi, 26 Oktober 2026

| ID | Kriteria penerimaan |
|---|---|
| PCR-01 | Owner/Editor dapat membuat dan menghapus aturan miliknya sendiri; Viewer serta anggota lain tidak dapat membacanya |
| PCR-02 | Kata kunci 2–60 karakter dinormalisasi sehingga variasi case, spasi, dan tanda baca tidak membuat duplikat |
| PCR-03 | Hanya kategori expense aktif dari workspace yang sama dapat dipilih |
| PCR-04 | Frasa cocok terpanjang menang dan diprioritaskan sebelum riwayat/kamus bawaan Telegram |
| PCR-05 | Kategori arsip diabaikan; transaksi lama dan saldo tidak berubah ketika aturan dibuat atau dihapus |
| PCR-06 | Aturan dibersihkan saat membership dicabut/keluar serta akun/workspace dihapus, dan tidak masuk ekspor finansial |

Unit test normalisasi/prioritas telah ditambahkan. Test integrasi PostgreSQL untuk
CRUD, duplikat, dan klasifikasi draf memerlukan migrasi
`20261026030000_personal_category_rules` pada `TEST_DATABASE_URL` khusus.

## Hasil tahap 40 — Web Push notifikasi, 26 Oktober 2026

| ID | Kriteria penerimaan |
|---|---|
| PUSH-01 | Permission diminta dari tombol pengguna; subscription disimpan per user/perangkat dan endpoint milik user lain tidak dapat diambil alih |
| PUSH-02 | Preferensi budget, ringkasan, transaksi berulang, saldo menipis, draf tertunda, dan aktivitas bersama dibatasi workspace/user aktif |
| PUSH-03 | Outbox unik per subscription/dedupe key mencegah retry mengirim kejadian logis yang sama dua kali; 404/410 mencabut endpoint mati |
| PUSH-04 | Jam tenang menunda delivery menurut zona waktu ruang; opsi privasi menyimpan payload generik tanpa nominal/nama akun |
| PUSH-05 | Saldo menipis hanya memicu pada transisi melewati batas ke bawah; draf submitted/cancelled/kedaluwarsa tidak diingatkan |
| PUSH-06 | Aktivitas bersama mengecualikan pelaku dan ruang pribadi. Deep link selalu path lokal dan halaman tujuan memvalidasi akses kembali |
| PUSH-07 | Logout mencabut perangkat aktif; revoke/leave/delete membersihkan preference, state, outbox, dan subscription sesuai scope |
| PUSH-08 | Worker tetap tidak mencache API/RSC/data finansial dan fitur tidak menyimpan atau menyinkronkan transaksi offline |

Unit test domain jam tenang/privasi/deep-link, boundary cron, dan worker Push
ditambahkan. Migrasi `20261026040000_web_push_notifications`, VAPID environment,
serta smoke notifikasi perangkat nyata wajib diterapkan pada environment target.

## Hasil tahap 41 — Mode privasi nominal, 26 Oktober 2026

| ID | Kriteria penerimaan |
|---|---|
| PRIVACY-01 | Tombol mata global memiliki label aksesibel dan menyamarkan/menampilkan seluruh nominal baca-saja tanpa reload |
| PRIVACY-02 | Pilihan tersimpan per browser, bertahan saat navigasi, dan perubahan tersinkron ke tab lain |
| PRIVACY-03 | Render awal tersamarkan sehingga preferensi privat tidak menampilkan kilatan nominal sebelum hydration |
| PRIVACY-04 | Dashboard, Transaksi, Budget, Akun, Pengingat, Laporan, tooltip grafik, serta teks pembaca layar mengikuti mode yang sama |
| PRIVACY-05 | Input/edit nominal, kalkulasi, persentase, grafik, ekspor, dan nilai database tidak berubah |
| PRIVACY-06 | Privasi payload Web Push tetap independen dan memakai tombol mata tersendiri dengan keterangan layar terkunci |

## Hasil tahap 42 — Detail riwayat mobile, 27 Oktober 2026

| ID | Kriteria penerimaan |
|---|---|
| MOBILE-01 | Kartu Dashboard memakai judul “Transaksi terbaru periode ini” tanpa subteks aktivitas yang berulang |
| MOBILE-02 | Item Transaksi dan Pengingat memakai kolom nominal kanan yang stabil pada mobile; judul/metadata panjang tidak menggeser nominal atau menimbulkan overflow horizontal |
| MOBILE-03 | Mengetuk seluruh baris membuka bottom sheet berisi detail lengkap dengan trigger keyboard, focus ring, judul, dan label aksesibel |
| MOBILE-04 | Sheet transaksi menyediakan edit dan hapus hanya bagi Owner atau Editor pembuat; Viewer memperoleh detail baca-saja dan hapus tetap memakai konfirmasi |
| MOBILE-05 | Sheet pengingat menyediakan catat/lewati hanya ketika jatuh tempo serta edit/nonaktifkan menurut role dan kepemilikan yang sama seperti service |
| MOBILE-06 | Mode privasi nominal tetap berlaku pada daftar dan detail; input edit tidak dimasking |
| MOBILE-07 | Sheet transaksi pertama kali hanya merender detail dan ikon aksi 44 px; form edit baru tampil setelah pensil ditekan serta menyediakan tombol kembali |
| MOBILE-08 | Ikon trash memiliki label aksesibel dan membuka konfirmasi hapus; menutup lalu membuka ulang sheet selalu kembali ke detail |
| MOBILE-09 | Ikon pensil/trash Transaksi dan Pengingat berada pada header sebelum tombol tutup sehingga bagian bawah kartu detail tidak memuat aksi pengelolaan |
| MOBILE-10 | Trash Pengingat membuka konfirmasi nonaktifkan dan menjelaskan transaksi lama tidak dihapus; Catat/Lewati tetap hanya tersedia ketika jatuh tempo |

## Hasil tahap 45 — Utang dan piutang pribadi, 27 Oktober 2026

| ID | Kriteria penerimaan |
|---|---|
| DEBT-01 | Fitur hanya dapat dimutasi dari ruang pribadi oleh role yang diizinkan; seluruh query dan foreign key tetap dibatasi workspace |
| DEBT-02 | Catatan baru utang menambah saldo akun dan piutang mengurangi saldo; catatan historis tidak mengubah saldo awal |
| DEBT-03 | Pembayaran utang mengurangi saldo dan pembayaran piutang menambah saldo; pembayaran parsial diperbolehkan tetapi total tidak dapat melebihi pokok |
| DEBT-04 | Pokok/pembayaran tidak muncul sebagai pemasukan, pengeluaran, realisasi budget, tren arus kas, ringkasan mingguan, atau CSV transaksi |
| DEBT-05 | Status belum dibayar, sebagian, lunas, dan terlambat diturunkan dari pokok, pembayaran, jatuh tempo, serta tanggal lokal workspace |
| DEBT-06 | Pembuatan catatan/pembayaran idempoten, menolak tanggal masa depan/akun arsip/tanggal sebelum akun atau catatan, dan menulis audit metadata |
| DEBT-07 | Saldo akun, rekonsiliasi, peringatan saldo rendah, penghapusan workspace, dan ekspor lengkap schema versi 5 menyertakan ledger utang/piutang |
| DEBT-08 | Web Push opt-in dikirim maksimal sekali pada D-3 dan sekali pada hari jatuh tempo untuk catatan bersisa positif, serta menghormati jam tenang dan privasi payload |
| DEBT-09 | UI responsif menyediakan ringkasan, filter jenis, detail, riwayat pembayaran, input Rupiah, mode catatan baru/lama, dan mode privasi nominal |
| DEBT-10 | Tombol Bayar/Terima penuh menghitung sisa terbaru di server dalam transaksi terkunci, membuat tepat satu pembayaran idempoten, memperbarui saldo sesuai jenis, dan menghasilkan status Lunas |
| DEBT-11 | Dashboard ruang pribadi menampilkan posisi sisa utang/piutang, jumlah terlambat, jatuh tempo terdekat, dan empat aktivitas ledger terbaru tanpa mencampurnya ke transaksi, arus kas, atau budget |

Unit test domain mencakup validasi asal/akun, status, sisa, dan arah penyesuaian saldo. Migrasi `20261027000000_debts_receivables`, integration test PostgreSQL, serta smoke Web Push perangkat nyata tetap wajib dijalankan pada environment target.

## Hasil tahap 46 — Dashboard V2, 27 Oktober 2026

| ID | Kriteria penerimaan |
|---|---|
| DASHV2-01 | Dashboard memakai empat KPI: saldo terkini, pemasukan periode, pengeluaran periode, dan arus kas bersih; seluruh nominal tetap berasal dari service existing serta mengikuti mode privasi |
| DASHV2-02 | Desktop memakai empat kolom KPI dan grid dua kolom; tablet/mobile beradaptasi menjadi dua/satu kolom tanpa horizontal overflow atau nominal terpotong |
| DASHV2-03 | Banner pengingat, filter periode, CTA transaksi, tautan laporan/budget/utang/pengingat, light/dark mode, dan keyboard focus tetap berfungsi |
| DASHV2-04 | Chart memakai data tren existing, memiliki legend/ringkasan aksesibel, dan menampilkan empty state aman ketika histori kosong atau seluruh nilai nol |
| DASHV2-05 | Budget menampilkan persentase aktual termasuk nilai di atas 100%; ring visual dijepit maksimal penuh tanpa mengubah angka atau status domain |
| DASHV2-06 | Utang/piutang tetap terpisah dari transaksi, arus kas, dan budget serta hanya dirender ketika service menyediakannya untuk workspace |
| DASHV2-07 | Transaksi terbaru tetap maksimal lima item dan aktivitas utang/piutang memakai data aktual; tidak ada nilai finansial hardcoded dari mockup |
| DASHV2-08 | Loading skeleton mengikuti komposisi V2, animasi menghormati reduced motion, dan styling tambahan terisolasi pada kelas Dashboard |
| DASHV2-09 | Perubahan tidak menyentuh Prisma schema/migration, endpoint API, autentikasi, otorisasi, routing, atau dependency |
| DASHV2-10 | Lint, typecheck, unit test, dan build produksi lulus; smoke visual desktop/mobile light/dark dicatat sesuai ketersediaan sesi serta database |
| DASHV2-11 | Chart memiliki lima label sumbu Y dinamis yang ikut privacy mode, baseline nol untuk data negatif, skala aman bagi `bigint`, label periode jelas, dan empty state saat seluruh nilai nol |
| DASHV2-12 | Budget multi-kategori menampilkan donut/progress, aktual/limit, persentase aktual, dan status; reminder serta ledger memakai label status yang hanya diturunkan dari data existing |
| DASHV2-13 | Scrollbar sidebar desktop tipis dan sesuai tema tanpa menghilangkan scroll; label periode tidak overflow pada 360/390 px dan nominal ledger memakai warna netral |
| DASHV2-14 | Kartu Budget/Pengingat dan Transaksi sejajar dari atas tetapi masing-masing mengikuti tinggi konten; tidak ada ruang kosong internal yang dibuat hanya untuk menyamakan tinggi |
| DASHV2-15 | Nominal pada empat KPI tidak memakai ellipsis; ikon tidak mengurangi lebar nominal dan angka ekstrem dapat membungkus tanpa kehilangan digit |
| DASHV2-16 | Area judul empat KPI memiliki tinggi dua baris pada seluruh breakpoint sehingga baseline nominal selalu sejajar |

Verifikasi lokal lulus untuk lint, typecheck, build produksi, 172 unit test, serta 14 smoke Playwright Microsoft Edge pada viewport desktop/mobile dan tema light/dark. Suite integrasi PostgreSQL tidak berjalan karena `TEST_DATABASE_URL` khusus test tidak tersedia; seluruh 53 test dilewati sebelum setup dan tidak menunjukkan regresi Dashboard. Screenshot Dashboard terautentikasi belum dihasilkan karena browser otomasi tidak memiliki sesi login/database test, sehingga perbandingan visual dengan mockup perlu dilanjutkan pada sesi pengguna atau preview deployment.

## Hasil tahap 47 — Transaksi V2, 28 Oktober 2026

| ID | Kriteria penerimaan |
|---|---|
| TRXV2-01 | Riwayat tetap mengambil data dari service workspace existing serta mempertahankan pencarian, urutan, pagination, page size, category icon, dan privacy nominal |
| TRXV2-02 | Scan struk menjadi disclosure keyboard-accessible; tombol Scan membuka panel, draf aktif membukanya otomatis, dan JPEG/PNG/WebP 10 MB tetap diproses OCR lokal dengan validasi existing |
| TRXV2-03 | Modal tambah mempertahankan pemasukan, pengeluaran, transfer, kategori dinamis, saran judul, format Rupiah, validasi, duplicate warning, dan Server Action existing |
| TRXV2-04 | Tile jenis/kategori memiliki label, ikon, indikator nonwarna, native radio, focus state, serta layout responsif tanpa overflow pada 360/390 px |
| TRXV2-05 | Klik baris membuka bottom sheet pada mobile dan right drawer pada desktop; judul, ikon, jenis, nominal, tanggal, akun, kategori, catatan, dan pembuat bersama memakai data aktual |
| TRXV2-06 | Edit dan Hapus hanya tersedia sesuai permission existing; edit memakai versi data yang benar, hapus tetap membuka konfirmasi, dan Viewer tetap detail baca-saja |
| TRXV2-07 | Panduan Telegram/iPhone, tab Pengingat, workspace/theme switcher, period display, success/error state, serta amount privacy tidak dihapus atau diganti |
| TRXV2-08 | Styling hanya memakai token tema/scoped class, mendukung reduced motion, light/dark, loading/empty state, focus keyboard, dan nominal panjang |
| TRXV2-09 | Perubahan tidak menambah dependency atau menyentuh schema, migration, API, auth, service mutasi transaksi, routing, maupun formula saldo; query baca hanya menerima filter tanggal |
| TRXV2-10 | Typecheck, lint, unit test, build, serta smoke visual dicatat berdasarkan pemeriksaan yang benar-benar dijalankan |
| TRXV2-11 | Development overlay tidak lagi melaporkan missing key dari `TransactionActions`; edit/delete action node memakai key stabil per transaksi |
| TRXV2-12 | Chip tanggal Transaksi berlabel “Periode workspace” dan tidak mengklaim sebagai filter riwayat; query riwayat seluruh data tetap tidak berubah |
| TRXV2-13 | Native date input mempertahankan nilai/timezone existing serta menampilkan preview tanggal Indonesia; format kontrol native tetap mengikuti browser/OS |
| TRXV2-14 | Nominal tambah/edit dapat dihitung melalui kalkulator tambah, kurang, kali, dan bagi; hasil baru masuk ke hidden integer input setelah **Gunakan hasil**, sementara input manual serta validasi existing tetap tersedia |
| TRXV2-15 | Kalkulator menolak pembagian nol, hasil negatif, dan overflow batas penyimpanan; semua tombol bertipe non-submit, memiliki label/focus state, dan tidak menambah dependency atau `eval` |
| TRXV2-16 | Riwayat dapat difilter dengan tanggal mulai/akhir inklusif bersama pencarian; filter tervalidasi, bertahan saat pagination/page-size, dapat direset, dan tidak mengubah label maupun perhitungan periode workspace |

Verifikasi lokal tahap 47: lint lulus, typecheck lulus, build produksi lulus, 176 unit test lulus, dan 14 smoke Playwright Microsoft Edge lulus pada project desktop/mobile. Console issue yang diberikan pengguna berasal dari action node tanpa React `key`; key stabil ditambahkan pada edit/hapus dan kontraknya ditutup oleh unit test presentasi. Label Next.js 16.3.5 “stale” merupakan indikator versi development, bukan exception aplikasi, sehingga dependency tidak diubah dalam scope UI polish. Suite integrasi PostgreSQL tidak dapat dijalankan karena `TEST_DATABASE_URL` khusus test tidak tersedia; 53 test dilewati pada setup, bukan gagal karena assertion Transaksi V2. Full `format:check` lokal Windows melaporkan file lama akibat perbedaan LF/CRLF, sementara seluruh file kode/test yang diubah lulus pemeriksaan Prettier tertarget dan `git diff --check`. Screenshot halaman Transaksi terautentikasi belum dapat dihasilkan karena browser test tidak memiliki sesi login/database, serta tiga PNG referensi belum tersedia dalam checkout; visual comparison perlu dilanjutkan pada preview pengguna.

Verifikasi refinement kalkulator/filter tanggal: typecheck, lint, build produksi, 183 unit test, dan 14 smoke Playwright Microsoft Edge lulus. Unit test mencakup operasi kalkulator, pembagian integer, pembagian nol, hasil negatif, overflow, serta parsing tanggal valid/tidak valid. Test integrasi riwayat telah ditambah untuk batas tanggal inklusif, tetapi belum dapat dieksekusi karena `TEST_DATABASE_URL` khusus test tidak tersedia; keenam suite berhenti pada guard environment dan 53 test dilewati.

## Hasil tahap 48 — Budget V2, 28 Oktober 2026

| ID | Kriteria penerimaan |
|---|---|
| BUDV2-01 | Halaman memakai `getBudgetOverview` existing; total limit, realisasi, belum dianggarkan, sisa, dan kategori tidak diganti nilai hardcoded |
| BUDV2-02 | Status kartu tetap berasal dari `budgetStatus`; angka persentase aktual dapat melebihi 100% dan hanya progress/ring visual yang dijepit maksimal 100% |
| BUDV2-03 | Seluruh nominal baca-saja pada KPI, ringkasan, kartu, detail, dan drawer salin memakai Amount Privacy Mode global; input create/edit tetap dapat dilihat pengguna |
| BUDV2-04 | Create memakai dialog responsif dengan kategori dinamis, input Rupiah, validasi, pending state, Batal, Close, dan `createBudgetAction` existing |
| BUDV2-05 | Copy memakai drawer kanan desktop/sheet bawah mobile, hanya memilih kategori eligible, menampilkan alasan disabled, jumlah dan total pilihan, serta memanggil `copyBudgetsAction` existing tanpa overwrite |
| BUDV2-06 | Edit dan hapus memakai action drawer; edit mempertahankan version check dan hapus tetap memerlukan konfirmasi tanpa menghapus transaksi |
| BUDV2-07 | Periode historis tetap baca-saja, Owner menjadi satu-satunya role yang mengelola budget aktif, sedangkan Editor/Viewer mendapat penjelasan akses |
| BUDV2-08 | Grid KPI/kategori, modal, drawer, nominal panjang, light/dark mode, focus state, dan loading skeleton stabil pada desktop serta mobile tanpa horizontal overflow |
| BUDV2-09 | Perubahan tidak menyentuh Prisma schema, migration, endpoint, auth, service perhitungan, routing, dependency, atau business logic keuangan |
| BUDV2-10 | Lint, typecheck, unit test, build, integration test, format, serta smoke visual dicatat berdasarkan pemeriksaan yang benar-benar dijalankan |
| BUDV2-11 | Total limit menjadi konteks KPI utama; belum dianggarkan memakai treatment informasi netral tanpa mengubah nilai atau definisi service |
| BUDV2-12 | Badge ringkasan menyebut status secara eksplisit dan tetap berasal dari `budgetStatus`; kartu kategori mempertahankan seluruh status dan threshold existing |
| BUDV2-13 | Menu kategori memiliki target sentuh minimal 44 px; dialog/drawer mempertahankan focus trap, Escape, focus restoration, scroll, label, dan pending state |
| BUDV2-14 | Drawer copy membedakan sumber kosong dari kondisi seluruh item tidak eligible, menampilkan alasan existing, dan tidak mengaktifkan submit tanpa kategori terpilih |

Verifikasi lokal tahap 48/final polish: lint lulus, typecheck lulus, build produksi lulus, 188 unit test lulus, dan 14 smoke Playwright Microsoft Edge lulus pada project desktop/mobile. Suite integrasi PostgreSQL tidak berjalan karena `TEST_DATABASE_URL` khusus test tidak tersedia; keenam suite berhenti pada guard environment dan 53 test dilewati, bukan gagal karena assertion Budget V2. Seluruh file kode/test yang diubah lulus Prettier tertarget dan `git diff --check`; full `format:check` tetap melaporkan 248 file repository akibat baseline line-ending Windows yang sudah ada. Screenshot Budget terautentikasi belum dihasilkan karena browser otomasi tidak memiliki sesi login/database test, sehingga perbandingan visual final perlu dilanjutkan pada sesi pengguna atau preview deployment.

## Hasil tahap 50 — Laporan V2, 30 Oktober 2026

| ID | Kriteria penerimaan |
|---|---|
| RPTV2-01 | Halaman memakai `getReportOverview` existing; pemasukan, pengeluaran, arus kas bersih, transfer internal, transaksi, kategori, dan budget tidak diganti data hardcoded |
| RPTV2-02 | Filter desktop tetap memakai submit GET eksplisit; bottom sheet mobile menyalin applied state ke draft, Close/Cancel tidak menerapkan perubahan, Reset kembali ke default workspace, dan rentang invalid mendapat pesan jelas |
| RPTV2-03 | Indikator filter aktif tidak menghitung periode default; ringkasan, chart, kategori, transaksi, dan URL memakai applied filter yang sama |
| RPTV2-04 | Empat KPI memakai grid 2×2 pada mobile/empat kolom pada desktop, nominal panjang tidak terpotong, transfer tidak masuk income/expense/net cash flow, dan seluruh nominal baca-saja mengikuti privacy mode |
| RPTV2-05 | Chart memakai maksimal empat bucket existing, skala Y `bigint` dinamis, label Rupiah privacy-aware, tooltip aman, serta empty state saat seluruh data nol tanpa fixture atau kontrol granularitas fiktif |
| RPTV2-06 | Kategori memakai nilai existing, persentase/progress terhadap total pengeluaran relevan, icon existing, urutan service existing, dan progressive disclosure yang dapat membuka seluruh kategori |
| RPTV2-07 | Budget vs Aktual hanya dirender saat `isPeriodView`; status/threshold berasal dari `budgetStatus`, persentase aktual dapat melebihi 100%, progress visual dijepit, dan state filter menjelaskan keterbatasan |
| RPTV2-08 | Transaksi mempertahankan jumlah, urutan, filter, tipe, akun, kategori, tanggal, dan nominal; daftar mobile/desktop bertahap tetapi ringkasan serta CSV tetap memakai seluruh hasil |
| RPTV2-09 | Export CSV memakai Route Handler, schema, urutan kolom, nominal integer, filter, workspace authorization Owner/Editor, dan dataset existing; UI menjelaskan file memuat nominal asli saat privacy mode menyamarkan layar |
| RPTV2-10 | Bottom sheet memakai dialog semantics existing, focus trap, Escape, backdrop, focus restoration, scroll body, footer terjangkau, target sentuh, label screen reader, serta reduced motion global |
| RPTV2-11 | Styling `.reports-v2` terisolasi, light/dark/automatic theme serta AppShell tetap berlaku, loading state berbeda dari empty state, dan tidak ada schema/migration/dependency/API contract baru |
| RPTV2-12 | Typecheck, lint, unit tests, build, format/diff check, E2E, responsive browser smoke, console, dan screenshot dilaporkan hanya berdasarkan pemeriksaan yang benar-benar dijalankan |
| RPTV2-13 | Setiap KPI membandingkan rentang tepat sebelumnya dengan durasi dan filter non-tanggal identik; persentase memakai aritmetika `bigint`, pembanding nol mendapat state eksplisit, dan sparkline berasal dari bucket transaksi aktual |
| RPTV2-14 | Pengeluaran per kategori memakai pie/donut seluruh kategori aktual dengan persentase total yang sama seperti legenda; nominal/center mengikuti privacy mode dan tidak ada kategori sintetis |
| RPTV2-15 | Field tanggal, jenis transaksi, akun, kategori, dan pencarian memiliki ikon semantik pada toolbar desktop serta bottom sheet mobile tanpa menghilangkan label/native control |
| RPTV2-16 | Perbandingan KPI tidak menampilkan persentase empat digit atau perubahan tanda net cash flow sebagai tren biasa; fallback selisih nominal mengikuti privacy mode dan state surplus/defisit memakai data existing |
| RPTV2-17 | Aksi mobile menempatkan Filter sebagai tombol primer dan Export CSV sebagai aksi sekunder; periode, indikator filter, applied state, izin ekspor, serta peringatan nominal asli tetap tersedia |
| RPTV2-18 | Sparkline hanya muncul untuk lebih dari satu bucket aktual dengan nilai; state lain memakai aksen dekoratif, dan footer transaksi membedakan seluruh item sudah tampil dari item yang masih disembunyikan |
| RPTV2-19 | Budget vs Aktual memakai preview compact maksimal tiga kategori seperti mockup dengan nama, progress, persentase, Aktual/Limit, dan “Lihat semua” menuju Budget workspace aktif; kalkulasi, privacy, status semantics, serta state filter tidak relevan tetap dipertahankan |

Verifikasi lokal tahap 50 beserta koreksi D70: typecheck lulus, lint lulus, build produksi lulus, 195 unit test lulus, dan 14 smoke Playwright Microsoft Edge lulus pada project desktop/mobile. Regression tertarget Laporan/domain/chart berjumlah 22 test dan seluruhnya lulus, termasuk rentang pembanding identik, persentase `bigint`, filter bottom sheet, ikon, sparkline, donut, privacy, Budget vs Aktual, progressive disclosure, serta kontrak CSV existing. Suite integrasi PostgreSQL tidak dijalankan karena `.env.test.local` khusus test tidak tersedia; database finansial pengguna tidak digunakan untuk pengujian. Seluruh file yang diubah diperiksa dengan Prettier tertarget dan `git diff --check`. Screenshot halaman terautentikasi belum tersedia karena Computer Use menghentikan akses ketika URL browser Windows tidak dapat dipastikan dengan aman; visual review pada sesi pengguna tetap diperlukan. Bottom navigation mobile belum diimplementasikan dan direncanakan sebagai branch AppShell terpisah.

Verifikasi final polish D71: typecheck dan lint lulus, build produksi Next.js lulus, 41 file/199 unit test lulus, serta regression tertarget Laporan/domain/chart/presentation berjumlah 26 test lulus. Kasus yang diuji mencakup pembanding nol, nilai identik, persentase representatif, perubahan ekstrem +29.150%/−18.950% yang dialihkan menjadi selisih nominal, dan perpindahan surplus/defisit. Smoke Playwright Microsoft Edge pertama menghasilkan 12 lulus dan dua timeout navigasi registrasi yang tidak terkait diff; dua test tersebut lulus saat diulang terisolasi dan seluruh 14 test kemudian lulus dalam run serial desktop/mobile. Prettier tertarget dan `git diff --check` lulus. Suite integrasi PostgreSQL, interaksi data laporan terautentikasi, filter kombinasi terhadap database, serta unduhan CSV end-to-end tidak dijalankan karena `.env.test.local` tidak tersedia; kontrak filter/route/permission/seluruh dataset CSV tetap dijaga oleh unit contract test. Screenshot final Laporan tidak dihasilkan pada environment CLI tanpa sesi autentikasi.

Verifikasi refinement D72: typecheck, lint, 41 file/199 unit test, 22 regression test tertarget Laporan, dan build produksi Next.js lulus. Perubahan hanya menyentuh komposisi preview Budget vs Aktual dan dokumentasi; query budget, `budgetPercent`, `budgetStatus`, `isPeriodView`, privacy nominal, serta modul Budget tidak diubah.

## Acceptance tahap 51 — Bottom navigation mobile

| ID | Kriteria |
|---|---|
| MOBNAV-01 | Viewport di bawah breakpoint desktop selalu menampilkan lima slot Beranda, Transaksi, tambah, Budget, dan Lainnya; sidebar desktop dan seluruh route existing tetap berlaku |
| MOBNAV-02 | Semua tautan membawa `workspaceId`, active destination memakai `aria-current`, teks dan indikator visual, serta client navigation existing tanpa full-page control buatan |
| MOBNAV-03 | Tombol tambah membuka popover Scan struk/Tambah manual; Scan membuka disclosure OCR lokal, scroll ke panel, dan memfokuskan file input, sedangkan manual membuka modal existing |
| MOBNAV-04 | Viewer tidak dapat membuka aksi mutasi; Owner/Editor tetap melewati authorization dan validasi Server Action existing |
| MOBNAV-05 | Lainnya menyediakan Laporan, Akun, Utang & Piutang, Pengingat, Anggota & akses, Pengaturan, menu profil, dan Keluar tanpa menghilangkan fitur navigasi lama |
| MOBNAV-06 | Bottom navigation fixed tidak menutupi footer/konten, menghormati `env(safe-area-inset-bottom)`, target sentuh, keyboard, Escape, outside click, focus restoration, light/dark mode, dan reduced motion |
| MOBNAV-07 | Tidak ada schema, migration, endpoint, dependency, atau perubahan business logic; format, lint, typecheck, unit test, build, dan smoke yang dijalankan dilaporkan apa adanya |

Verifikasi lokal tahap 51: targeted Prettier check, `git diff --check`, lint, typecheck, production build Next.js, 42 file/202 unit test, dan 14 smoke Playwright Microsoft Edge desktop/mobile lulus. Percobaan Playwright pertama tanpa channel browser berhenti karena binary Chromium bawaan belum terpasang; pengulangan memakai Edge sistem lulus seluruhnya. Smoke terautentikasi untuk membuka popover, OCR, modal transaksi, navigasi lintas modul, role Viewer, safe area iPhone nyata, dan screenshot light/dark belum dijalankan karena suite browser tidak memiliki sesi login/database; contract test dan build menutup wiring presentasional tanpa memutasi data pengguna.

Refinement header mobile: pemilih ruang memakai lebar kontainer pada layar sempit, kontrol privasi dan tema disusun pada grid yang sejajar di bawahnya, lalu seluruh komponen kembali ke tata letak satu baris existing mulai breakpoint `sm`. Perilaku pemilihan workspace, privacy mode, dan theme preference tidak berubah.

Refinement referensi header sebelum tahap 56: mobile memakai satu baris hamburger, workspace compact, privacy, dan theme icon; brand serta notifikasi saat itu belum dirender. Tahap 56 menggantikannya dengan dua baris ringkas: hamburger/brand/lonceng di atas dan workspace/privacy/theme di bawah. Status koneksi tetap tidak dirender. Dropdown workspace memakai panel fixed dengan inset aman sehingga berada di atas konten tanpa overflow; bottom navigation, role, preference, serta business logic tidak berubah.

Refinement theme mobile: kontrol compact menjadi tombol light/dark langsung tanpa native dropdown. Ikon matahari menunjukkan mode terang dan ikon bulan menunjukkan mode gelap; klik menyimpan preference eksplisit kebalikannya. Selector Otomatis/Terang/Gelap desktop dan sinkronisasi system theme existing tetap dipertahankan.

Final alignment header mobile: hamburger, sisi bawah tombol workspace, privacy, dan theme toggle memakai bottom alignment yang sama; label Ruang Aktif tetap berada di atas field tanpa menggeser baseline kontrol lain.

## Acceptance tahap 52 — Dashboard mobile dan dropdown

| ID | Kriteria |
|---|---|
| SELECT-01 | Periode Dashboard dan Budget memakai trigger/panel custom theme-aware seperti workspace selector, mempertahankan `periodId`, pilihan aktif/transisi, dan submit GET eksplisit |
| SELECT-02 | Dropdown form memakai `AppSelect` dengan nilai FormData asli, required validation, controlled/default state, form reset, disabled state, serta auto-submit page size existing |
| SELECT-03 | Dropdown dapat digunakan dengan pointer dan keyboard, memiliki focus/checked/disabled state yang bukan hanya warna, portal z-index aman, dan tidak overflow pada mobile |
| SELECT-04 | Selector tema desktop tetap menyediakan Otomatis/Terang/Gelap; toggle tema mobile tetap langsung light/dark tanpa dropdown |
| DASHM-01 | Hero Dashboard mobile memakai panel compact, heading/deskripsi terbaca, periode selebar panel, serta Tampilkan/Catat transaksi sejajar tanpa horizontal overflow |
| DASHM-02 | Dashboard desktop, data dinamis, periode, navigation, privacy, service, Server Action, dan business logic tidak berubah |

## Acceptance tahap 53 — Utang & Piutang V2

| ID | Kriteria |
|---|---|
| DEBTV2-01 | KPI memakai total outstanding dan overdue dari `getDebtOverview`; jumlah, status, tanggal, serta pembayaran tidak hardcoded |
| DEBTV2-02 | Alert hanya muncul ketika ada status overdue aktual dan CTA membuka catatan overdue yang valid |
| DEBTV2-03 | Daftar mempertahankan filter Semua/Utang/Piutang, menampilkan pihak, status, jatuh tempo, outstanding, dan progress aktual tanpa overflow 360 px |
| DEBTV2-04 | Detail memakai drawer desktop/bottom sheet mobile dengan outstanding sebagai fokus, info terstruktur, history aktual, focus trap, Escape, close label, safe area, dan scroll |
| DEBTV2-05 | Pembayaran sebagian tetap memakai `createDebtPaymentAction`; pelunasan tetap memakai `settleDebtRecordAction`; akun/tanggal/idempotency/overpayment dan dampak saldo tidak berubah |
| DEBTV2-06 | Prefix Rupiah hanya tampil sekali; `RupiahInput` tetap mengirim digit integer melalui hidden input dan placeholder tidak menambahkan `Rp` kedua |
| DEBTV2-07 | Semua nominal baca-saja, label progress, dan progress visual mengikuti Amount Privacy Mode tanpa atribut aksesibel yang membocorkan nilai |
| DEBTV2-08 | Dark/light mode, reduced motion, keyboard focus, status nonwarna, target sentuh, loading/empty/error/pending state, dan bottom navigation existing tetap berlaku |
| DEBTV2-09 | Tidak ada schema, migration, dependency, API, auth, atau perubahan formula saldo/outstanding |

Verifikasi lokal tahap 53: typecheck dan lint lulus, production build Next.js lulus, 43 file/208 unit test lulus, serta 14 smoke Playwright Microsoft Edge desktop/mobile lulus. Contract test memastikan data tetap berasal dari `getDebtOverview`, action create/payment/settlement existing tetap dipakai, drawer responsive dan privacy progress terjaga, serta placeholder pembayaran tidak menggandakan prefix Rupiah. Prettier tertarget dan `git diff --check` lulus. Integration test PostgreSQL pembayaran sebagian, overpayment, idempotency, dampak saldo, dan pelunasan existing tidak dijalankan karena `TEST_DATABASE_URL` serta `.env.test.local` khusus test tidak tersedia; database pengguna tidak dipakai sebagai pengganti. Screenshot terautentikasi dan pengujian soft keyboard perangkat nyata belum tersedia pada environment CLI ini.

Final polish tahap 53 mempertahankan hasil di atas: typecheck, lint, 43 file/208 unit test, 8 regression test debt/domain/presentation tertarget, production build, serta 14 smoke E2E Edge desktop/mobile lulus. Mobile menghapus duplikasi KPI overdue dan alert, account placeholder dibedakan menurut arah saldo, pelunasan langsung dijelaskan dan dilindungi pending state, persentase daftar mengikuti privacy mode, serta sheet memakai sticky header, overscroll containment, dan safe-area clearance. Keterbatasan integration database terisolasi, screenshot terautentikasi, perangkat 360/390 px nyata, dan soft keyboard tetap sama.

## Acceptance refinement Transaksi/Pengingat mobile

| ID | Kriteria |
|---|---|
| TXMOB-01 | Kartu panduan automasi mobile memakai copy compact dan dua tombol sejajar yang tetap memiliki label, target sentuh, serta dialog Telegram/iPhone existing |
| TXMOB-02 | Form pengingat memakai pilihan jenis berbentuk tile, nominal Rupiah besar dengan kalkulator, akun custom select, kategori radio berikon, textarea catatan, dan tombol pending seperti transaksi manual |
| TXMOB-03 | Create/update recurring action, tanggal 1–31, akun/kategori workspace, permission, serta aturan saldo/budget transaksi berulang tidak berubah |

Verifikasi refinement TXMOB: typecheck dan lint lulus, 43 file/209 unit test lulus, 9 regression test transaksi/pengingat tertarget lulus, production build lulus, serta 14 smoke E2E Microsoft Edge desktop/mobile lulus. Pengujian visual halaman terautentikasi pada perangkat fisik tetap memerlukan review pengguna.

## Acceptance tahap 54 — Akun V2

| ID | Kriteria |
|---|---|
| ACCTV2-01 | KPI dan daftar memakai `listAccounts` serta overview rekonsiliasi existing; total aktif, saldo, dan status tidak hardcoded |
| ACCTV2-02 | Tambah akun memakai dialog responsif dan `createAccountAction` existing; saldo awal tetap bukan pemasukan, tanggal/nilai tetap tervalidasi, dan pending mencegah submit ganda |
| ACCTV2-03 | Kelola akun memakai drawer/sheet; rename dan archive tetap memakai action, role, version check, serta konfirmasi existing; jenis hanya baca-saja dan tidak ada unarchive fiktif |
| ACCTV2-04 | Rekonsiliasi memakai historical balance, idempotensi, resolusi, dan action existing; perubahan tanggal membatalkan hasil lama, selisih dijelaskan tekstual, dan tidak ada mutasi sebelum konfirmasi |
| ACCTV2-05 | Riwayat memakai snapshot aktual; selisih nol tidak membuat penyesuaian nonnol dan akun arsip tetap baca-saja |
| ACCTV2-06 | Semua nominal baca-saja pada KPI, kartu, manage sheet, reconciliation sheet, dan history mengikuti Amount Privacy tanpa tooltip/title bocor |
| ACCTV2-07 | Dialog/sheet mendukung focus trap, Escape, focus restoration, scroll, safe area, loading, light/dark, reduced motion, serta viewport 360/390/430 px tanpa overflow horizontal |
| ACCTV2-08 | Tidak ada schema, migration, dependency, API, auth, atau perubahan formula saldo/rekonsiliasi; temuan archive balance debt adjustment tetap dicatat terpisah |

Verifikasi lokal tahap 54: lint dan typecheck lulus, production build Next.js lulus, 44 file/214 unit test lulus, serta regression tertarget akun/workspace/rekonsiliasi berjumlah 15 test lulus. Seluruh file kode/test yang diubah lulus Prettier tertarget dan `git diff --check`; `format:check` global tetap melaporkan 192 file baseline akibat perbedaan line ending Windows yang sudah ada. Empat belas smoke Playwright desktop/mobile seluruhnya melaporkan lulus ketika dijalankan dengan Microsoft Edge sistem; proses runner tidak menutup sendiri setelah hasil selesai sehingga dihentikan pada tahap teardown. Suite PostgreSQL create/rename/archive/rekonsiliasi tidak dijalankan karena `.env.test.local` terisolasi tidak tersedia; variabel di `.env.local` tidak digunakan sebagai pengganti agar database pengguna tidak termutasi. Screenshot terautentikasi 360/390/430 px, soft keyboard perangkat nyata, dan visual comparison light/dark masih memerlukan sesi test login atau preview pengguna.

### Final polish dan financial QA tahap 54

- Nominal ringkasan Kelola Akun memakai drawer 36rem, kolom saldo minimum 10,5rem, angka tabular non-wrapping, dan ukuran responsif. Mobile menempatkan status rekonsiliasi pada baris penuh; Amount Privacy tetap merender placeholder alih-alih nominal saat aktif.
- KPI “Belum pernah dicocokkan” hanya menghitung akun tanpa snapshot. Daftar/drawer memakai “Sudah dicocokkan” untuk snapshot terakhir yang valid dan “Perlu diperiksa kembali” untuk snapshot yang terdampak perubahan ledger. History memakai status per snapshot: “Saldo cocok”, “Disesuaikan”, atau “Perlu diperiksa kembali”.
- Review adjustment menyebut nominal privacy-aware, tanggal efektif, dampak pada saldo, serta pengecualian dari transaksi/pemasukan/pengeluaran/budget/arus kas. Submit existing tetap satu-satunya jalur mutasi; server mengunci akun, menghitung ulang saldo, memvalidasi role/workspace, memakai idempotency key, dan membuat snapshot/audit dalam satu transaksi.
- Risiko P0 existing: bila ledger berubah setelah angka ditampilkan tetapi sebelum submit, service menghitung ulang recorded balance tanpa membandingkannya dengan nilai yang dilihat pengguna. Adjustment final tetap benar terhadap data terbaru, tetapi dapat berbeda dari review UI. Expected-balance/version check memerlukan perubahan kontrak service dan tidak dibuat dalam scope ini.
- Verifikasi final polish: lint lulus, typecheck lulus, build produksi lulus, 44 file/218 unit test lulus, dan 21 regression test Akun/rekonsiliasi/workspace/privacy lulus. Prettier tertarget dan `git diff --check` lulus. `format:check` global masih gagal pada 191 file baseline line-ending/format di luar scope.
- Playwright Edge menjalankan seluruh 14 case desktop/mobile sampai case terakhir tanpa failure yang dicetak, tetapi runner kembali tidak menutup atau menghasilkan summary setelah teardown dan harus dihentikan; hasil ini tidak diklaim sebagai run exit-code 0. Tidak ada smoke terautentikasi halaman Akun atau screenshot baru.
- Suite PostgreSQL tidak dijalankan: `TEST_DATABASE_URL` pada `.env.local` identik dengan `DATABASE_URL`/`DIRECT_URL`, sedangkan nilai test pada `.env.staging.local` kosong. Menjalankannya berisiko memutasi data non-test dan melanggar guard repository. Create saldo awal nol/nonnol, rename, archive, rekonsiliasi positif/negatif/nol/historis, double submit, rollback error, dan workspace isolation tetap memerlukan database test terpisah yang sudah dimigrasi.

## Acceptance tahap 55 — Anggota & Akses V2

| ID | Kriteria |
|---|---|
| MEMV2-01 | Ruang pribadi menjelaskan bahwa hanya Owner yang memiliki akses, tidak merender member/invitation palsu, dan membuka pembuatan ruang melalui dialog responsif |
| MEMV2-02 | Pembuatan ruang tetap memakai `createSharedWorkspaceAction`, normalisasi nama existing, pending state, redirect ke workspace hasil server, dan tidak memindahkan data pribadi |
| MEMV2-03 | Ruang bersama membaca `getMembersOverview`; KPI anggota aktif, pending invitation Owner-only, role pengguna, tabel desktop, dan rows mobile berasal dari data aktual |
| MEMV2-04 | UI hanya memakai Owner/Editor/Viewer dan tidak menambahkan Admin/Anggota, resend invitation, atau klaim email otomatis |
| MEMV2-05 | Drawer Owner memakai `createInvitationAction`, `changeMemberRoleAction`, `revokeMemberAction`, serta `revokeInvitationAction` existing; pencabutan dan pembatalan memerlukan konfirmasi UI |
| MEMV2-06 | Transfer ownership, accept/cancel, leave, delete workspace, revoked member history, invitation history, serta audit activity existing tetap tersedia |
| MEMV2-07 | Server Action tetap mengambil identitas terverifikasi, membaca membership workspace, membatasi mutasi Owner-only, dan memakai version check; hidden control bukan satu-satunya authorization |
| MEMV2-08 | Overlay keyed dengan `workspaceId`, memakai dialog/sheet focus semantics, Escape, focus restoration, safe area, responsive scroll, dan tidak mempertahankan state ruang lama setelah switch |
| MEMV2-09 | Tidak ada schema, migration, dependency, API/service contract, auth, RBAC, AppShell, atau business logic finansial baru |

Verifikasi lokal tahap 55: typecheck, lint, dan production build Next.js lulus; 45 file/223 unit test serta 8 regression test domain/presentation tertarget lulus. Contract test memastikan data tetap berasal dari service workspace, seluruh lifecycle action existing dipertahankan, role tambahan/resend tidak dibuat, serta dialog/sheet/table/konfirmasi dan reset workspace terpasang. Prettier tertarget dan `git diff --check` lulus; `format:check` global tetap gagal pada 196 file baseline di luar scope. Empat belas smoke Playwright Microsoft Edge desktop/mobile seluruhnya melaporkan lulus, tetapi runner kembali tidak menutup setelah teardown sehingga run tidak diklaim memiliki exit code 0. Suite PostgreSQL tidak dijalankan karena `TEST_DATABASE_URL` pada `.env.local` identik dengan `DATABASE_URL`/`DIRECT_URL`; database development tidak dipakai sebagai pengganti. Smoke dan screenshot halaman Members terautentikasi, role multi-user, soft keyboard, serta perangkat 360/390/430 px nyata masih memerlukan sesi/database test terisolasi atau visual review pengguna.

## Acceptance tahap 56 — pusat notifikasi aplikasi

| ID | Kriteria |
|---|---|
| NOTIF-01 | Lonceng tersedia pada header desktop dan mobile; badge tersembunyi untuk nol, menampilkan jumlah belum dibaca, dan membatasi label visual di `99+` tanpa mengubah hitungan server |
| NOTIF-02 | Desktop memakai popover dan mobile memakai sheet; tab Semua/Belum dibaca, empty state, focus state, Escape, scroll, dan deep link lokal dapat digunakan |
| NOTIF-03 | Item tersimpan per user/workspace walau tidak ada subscription push, retry tidak menggandakan `dedupeKey`, dan membership yang dicabut tidak dapat membaca atau mengubah inbox |
| NOTIF-04 | Tandai satu dan tandai semua hanya mengubah `readAt`; event domain, saldo, budget, status template, utang/piutang, dan delivery push tidak berubah |
| NOTIF-05 | Budget, ringkasan mingguan, transaksi berulang, utang/piutang D-3/hari-H, saldo menipis, draf tertunda, dan aktivitas ruang bersama memakai preferensi existing dan masuk ke inbox |
| NOTIF-06 | Template pengingat menerima jam bulat lokal workspace, menolak menit di luar rentang/presisi, dan tetap memerlukan Catat sekarang untuk membuat transaksi |
| NOTIF-07 | Amount Privacy menyamarkan isi inbox yang berpotensi memuat nominal; kontrol privasi payload Web Push tetap independen |
| NOTIF-08 | Scheduler per jam memakai endpoint terautentikasi `CRON_SECRET`; cron harian Vercel tetap fallback dan tidak membuat event duplikat |
| NOTIF-09 | Cleanup workspace, membership, dan pengguna menghapus inbox terkait; URL eksternal tidak dapat menjadi tujuan notifikasi |

Verifikasi lokal tahap 56: typecheck, lint, validasi Prisma, production build Next.js, targeted Prettier, dan `git diff --check` lulus; 45 file/224 unit test lulus. Integration test baru mencakup inbox tanpa subscription, deduplikasi retry, hitungan unread, dan tandai dibaca, tetapi belum dijalankan karena `.env.test.local` terisolasi tidak tersedia. `format:check` global tetap gagal pada 257 file baseline di luar scope; tidak ada file implementasi tahap 56 dalam daftar warning. Smoke terautentikasi, Web Push perangkat nyata, workflow GitHub setelah merge ke default branch, dan screenshot light/dark mobile/desktop tetap memerlukan environment preview yang sudah dimigrasi.

Refinement visual ruang pribadi: mulai viewport 48rem, kartu onboarding harus tetap dua kolom dengan ilustrasi proporsional, konten terpusat vertikal, dan CTA primer/sekunder yang memiliki aksi. CTA Pelajari membuka dialog/sheet aksesibel berisi pemisahan data, empat langkah bergabung, izin Owner/Editor/Viewer, masa berlaku tautan tujuh hari, dan peringatan visibilitas data bersama tanpa klaim email otomatis. Di bawah breakpoint tersebut, ilustrasi besar disembunyikan dan konten kembali satu kolom tanpa overflow. Pemeriksaan kontrak menjaga breakpoint, isi panduan, serta struktur ilustrasi agar regresi tata letak pada desktop tidak kembali.
