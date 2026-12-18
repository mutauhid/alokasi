# Aturan domain — kontrak implementasi

Status: diperbarui 7 Oktober 2026. Kebutuhan eksplisit dan default kerja dibedakan di [DECISIONS.md](DECISIONS.md). Rumus dasar, matriks peran, dan kebijakan akun mengikuti [PRD](../PRD.md). Dokumen ini memiliki rincian kategori, scan, periode, dan batas penyimpanan PWA.

## 1. Ruang, uang, dan transaksi

- Workspace adalah batas data; user pembuat bukan pengganti kepemilikan ruang.
- Setiap referensi akun, kategori, periode, file, dan transaksi harus berada di ruang yang sama. Validasi pada server, termasuk job asinkron dan signed URL.
- Nominal integer rupiah lebih dari nol. Saldo awal dan transfer tidak masuk pemasukan/pengeluaran. Transfer terdiri dari satu operasi bisnis atomik.
- Saldo dihitung dari saldo awal dan transaksi tersubmit yang tidak dihapus. Draf OCR tidak termasuk query agregat mana pun.
- Tanggal transaksi adalah tanggal kalender lokal yang dipilih/dikonfirmasi, bukan timestamp upload. Timestamp teknis disimpan UTC. Gunakan zona waktu ruang untuk “hari ini”.
- Tanggal masa depan atau sebelum tanggal mulai akun ditolak sesuai PRD. OCR tunduk pada validasi yang sama.
- Retry submit dengan idempotency key sama dan payload sama mengembalikan transaksi yang sama. Payload berbeda dengan key sama ditolak. Scope key mencakup workspace dan pembuat.
- Riwayat transaksi selalu dibatasi workspace aktif dan `deleted_at IS NULL`, diurutkan deterministik menurut tanggal transaksi, waktu pembuatan, lalu ID terbaru. Paging memakai `page` dan `pageSize` pada URL; ukuran yang sah hanya 5, 10, 20, 30, 50, atau 100 dan default 10.
- Riwayat halaman Transaksi secara default hanya menampilkan hari ini berdasarkan zona waktu workspace. Daftar dan ringkasan memakai batas tanggal transaksi yang sama. Kedua batas inklusif, dengan hanya batas awal untuk Sejak dan hanya batas akhir untuk Hingga. Ringkasan mencakup seluruh transaksi aktif dalam pilihan tanggal tanpa dipengaruhi pencarian atau paging. Transfer internal diringkas terpisah dari pemasukan dan pengeluaran.
- Kalender riwayat menjumlahkan hanya transaksi pengeluaran aktif per tanggal transaksi dalam satu bulan kalender di ruang yang diizinkan. Pencarian dan paging tidak memengaruhi nilai tersebut. Dua tanggal terpilih menjadi rentang inklusif dari yang lebih awal ke yang lebih akhir.
- Hitungan total dan pengambilan halaman dilakukan di server/database. Nomor halaman yang melampaui halaman terakhir dijepit ke halaman terakhir; nilai query tidak valid kembali ke halaman 1 dan ukuran 10.

### Lifecycle ruang bersama

- Hanya Owner ruang bersama yang dapat meminta pengalihan kepemilikan kepada satu anggota aktif non-Owner. Ruang pribadi tidak mendukung pengalihan.
- Maksimal satu permintaan aktif per ruang. Permintaan berlaku tujuh hari, dapat dibatalkan Owner, dan tidak mengubah izin sebelum anggota tujuan menerima sendiri.
- Penerimaan mengunci workspace dan menukar peran secara atomik: Owner lama menjadi Editor, penerima menjadi Owner, lalu state permintaan dibersihkan. Constraint tetap harus melihat tepat satu Owner aktif pada commit.
- Versi workspace dan membership wajib cocok. Dua penerimaan atau perubahan anggota bersamaan menghasilkan satu keberhasilan dan konflik yang terlihat, bukan dua Owner atau overwrite.
- Editor/Viewer dapat keluar dengan mencabut membership sendiri. Owner tidak dapat keluar sampai pengalihan selesai atau alur penghapusan ruang tersedia.
- Keluar atau pencabutan anggota tujuan membersihkan permintaan pengalihan tertunda. Histori transaksi, saldo, budget, dan audit ruang tidak dihapus.

### Penghapusan ruang bersama

- Hanya Owner aktif yang dapat menghapus ruang bersama. Ruang pribadi tidak dapat dihapus melalui alur ini.
- Sebelum submit, tampilkan jumlah keanggotaan, akun, kategori, transaksi, budget, dan draf scan yang terdampak; arahkan Owner ke ekspor lengkap bila memerlukan salinan.
- Submit memerlukan nama ruang yang cocok persis dan autentikasi ulang password. Password hanya diteruskan ke Supabase Auth untuk verifikasi dan tidak disimpan atau dicatat aplikasi.
- Di dalam satu transaksi serializable: kunci workspace, periksa ulang tipe shared, versi, dan Owner aktif; bersihkan referensi transfer Owner; hapus seluruh data anak; lalu hapus workspace. Kegagalan pada salah satu langkah membatalkan semuanya.
- Penghapusan ruang tidak menghapus user, ruang pribadi, atau data ruang lain milik para anggota. Request berikutnya dengan ID ruang lama harus ditolak.
- Data aktif aplikasi hilang segera. Retensi backup, pemulihan, dan penghapusan cadangan merupakan prosedur operasional terpisah yang wajib ditetapkan sebelum rilis publik.

## 2. F05 — kategori kustom

### Data dan izin

- Kategori memiliki ID stabil, workspace_id, nama, jenis income/expense, dan status aktif/arsip. Budget hanya menerima expense.
- Owner dapat membuat, mengganti nama, mengarsipkan, dan memulihkan kategori. Editor/Viewer tidak dapat memutasinya. Owner ruang pribadi adalah pemiliknya.
- Nama: trim, normalisasi Unicode, rapikan spasi berulang, 1–50 karakter. Keunikan memakai nama ternormalisasi yang tidak membedakan huruf besar/kecil, dalam kombinasi ruang dan jenis yang sama, termasuk kategori diarsipkan.
- Jika nama sudah ada pada kategori arsip, tawarkan pemulihan, bukan duplikasi baru. Nama sama di ruang berbeda diizinkan.
- Jenis kategori yang telah direferensikan transaksi/budget tidak boleh diubah. Buat kategori baru bila kebutuhan berubah.
- Mengganti nama mempertahankan ID dan referensi; histori dapat menampilkan nama terkini, dengan perubahan nama tercatat di audit. Nilai historis tidak berubah.
- Arsip tidak menghapus histori, budget historis, atau realisasi periode aktif. Cegah penghapusan permanen kategori yang pernah direferensikan.
- Saat kategori diarsipkan setelah form/draf dibuka, submit menolak kategori itu dan meminta pilihan aktif baru. Jangan memilih kategori lain secara otomatis.

### UX

- Pengaturan → Kategori: tab Pemasukan/Pengeluaran, daftar Aktif/Arsip, tambah, ubah nama, arsip/pulihkan.
- Form transaksi: pencarian kategori; “Tambah kategori” hanya bagi Owner, sesuai jenis transaksi.
- Selesai membuat kategori mengembalikan pengguna ke form dan memilih kategori baru, tanpa menghapus isian lain.
- Kategori bawaan dibuat per ruang. OCR hanya menyarankan kategori aktif pada ruang tujuan; tidak membuat kategori baru.

## 3. F18 — scan menjadi draf pengeluaran

### Batas fitur

- Satu gambar struk/bukti pembayaran per draf. Implementasi lokal menerima JPEG, PNG, WebP hingga 10 MB dan memvalidasi pilihan di browser. Jika upload server kelak diaktifkan, MIME, isi, ukuran, dan dekode wajib divalidasi ulang di server. HEIC, PDF, multi-page, dan batch belum termasuk baseline.
- Kamera adalah enhancement jika tersedia; unggah file dan input manual selalu menjadi fallback.
- Satu draf menghasilkan maksimal satu transaksi pengeluaran. Rincian item bukan transaksi terpisah.
- Tidak menjamin OCR benar. Nominal tidak terbaca tetap kosong, bukan nol; tanggal tidak terbaca ditandai untuk diisi, bukan diklaim berasal dari struk.
- Nominal subtotal, pajak, diskon, biaya, dan total yang bertentangan ditampilkan sebagai kebutuhan pemeriksaan. Jangan menjumlahkan biaya yang sudah termasuk total.
- Bukti berstatus pending/gagal, transaksi masuk, atau transfer antar-akun bukan bukti pengeluaran terselesaikan. Tampilkan peringatan jika terdeteksi; sediakan batal/input manual. Deteksi otomatis bukan jaminan.
- Mata uang non-IDR/ambigu membutuhkan input manual sesuai scope IDR; tidak ada konversi otomatis.

### Isian hasil ekstraksi

| Field | Perlakuan |
|---|---|
| Total pembayaran | Calon amount integer IDR; dapat dikoreksi |
| Tanggal transaksi | Calon transaction_date; validasi zona waktu/tanggal akun |
| Merchant/penerima | Isian catatan atau label transaksi; dapat dikoreksi |
| Bank/e-wallet dan metode | Saran berdasarkan teks/merek terbaca; tidak menentukan akun sumber |
| Catatan | Draf singkat; jangan salin seluruh teks sensitif tanpa kebutuhan |
| Kategori | Saran dari kategori expense aktif ruang; pengguna dapat mengganti |
| Akun sumber | Pengguna memilih atau mengonfirmasi; rekening penerima bukan akun sumber |
| Ruang tujuan | Terikat saat draf dibuat dan terlihat jelas |

Istilah “autocomplete” di sini berarti prefill form yang dapat dikoreksi. Tidak berarti auto-submit, auto-transfer, atau mengikuti perintah di teks hasil scan.

### State dan efek keuangan

| State | Tindakan berikutnya | Efek saldo/budget |
|---|---|---|
| uploaded | Mulai ekstraksi atau batalkan | Tidak ada |
| processing | Tunggu, batalkan, atau tangani timeout | Tidak ada |
| needs_review | Periksa/koreksi field; submit bila valid; batalkan | Tidak ada |
| failed | Coba ulang atau isi manual | Tidak ada |
| submitted | Tampilkan transaksi hasil; jangan submit lagi | Tepat satu transaksi |
| cancelled / expired | Berakhir; lakukan cleanup file | Tidak ada |

- Retry ekstraksi memakai attempt/version baru. Callback attempt lama, draf dibatalkan, kedaluwarsa, atau sudah submitted tidak boleh mengubah isian atau membuat transaksi.
- Ekstraksi ulang tidak menimpa koreksi pengguna tanpa pilihan eksplisit. Pisahkan extracted_fields dan corrected_fields.
- Dari failed, pengguna dapat memilih input manual pada draf yang sama menuju needs_review; jangan membuat dua jalur posting paralel.
- Submit memvalidasi ulang peran aktif, kepemilikan draf, workspace, akun/kategori aktif, tanggal, nominal, dan versi.
- Dalam transaksi database yang sama: kunci/compare-and-swap draf needs_review → buat transaksi → simpan submitted_transaction_id → ubah state submitted. Constraint memastikan satu draf tidak menghasilkan dua transaksi.
- Pembatalan atau habis masa berlaku tidak memicu posting. Callback OCR tidak pernah memiliki wewenang posting.
- Peringatan kemungkinan duplikat dapat memakai hash file serta nominal/tanggal/merchant dalam ruang dan hak akses yang sama. Ini peringatan, bukan bukti pasti; pengguna boleh mengonfirmasi transaksi berbeda yang kebetulan sama. Idempotensi submit tetap wajib.

### Akses, berkas, dan privasi

- Owner/Editor aktif dapat membuat dan mengirim draf milik sendiri; Viewer tidak dapat upload atau submit.
- Default: draf dan sumber scan hanya dapat dilihat pembuatnya yang masih memiliki akses ruang. Owner tidak otomatis membaca draf privat Editor.
- Setelah submit, field transaksi mengikuti akses anggota ruang. Berkas gambar tidak otomatis menjadi lampiran bersama.
- Draf tidak dipindahkan lintas ruang. Jika ruang tujuan salah, batalkan dan mulai baru pada ruang yang benar.
- Membership dicabut: akses file/draf dan submit ditolak meski job OCR sudah berjalan. Callback hanya boleh memperbarui state teknis yang aman, tidak mem-posting atau membocorkan hasil.
- Simpan file privat, gunakan URL bertanda tangan berumur pendek bila diperlukan. Jangan menaruh URL publik, image bytes, OCR mentah, rekening, atau catatan sensitif pada log/analitik.
- Validasi file, sanitasi metadata, batasi ukuran/resolusi/dekode serta frekuensi upload, dan hapus file sesuai lifecycle yang ditetapkan.
- Preview Shortcut disimpan langsung pada draf privat maksimal 24 jam dan dihapus lebih cepat saat submit/batal. Akses hanya melalui endpoint login yang memeriksa workspace, role Owner/Editor, serta pembuat draf; URL lama tidak mengembalikan gambar setelah lifecycle berakhir.
- Provider, lokasi pemrosesan, retensi berkas/draf selain preview Shortcut, serta pemberitahuan pengguna harus ditetapkan sebelum upload bukti permanen atau provider eksternal aktif. Jangan mengganti keputusan ini dengan retensi tanpa batas.
- OCR lokal memproses gambar di browser dan hanya mengirim field terstruktur yang diperlukan untuk draf. Teks mentah tidak dikirim/disimpan. Aset worker/model berasal dari origin aplikasi; jika arsitektur ini berubah atau provider eksternal ditambahkan, keputusan privasi dan consent harus diperbarui lebih dahulu.
- Jalur Apple Shortcuts adalah pengecualian eksplisit: screenshot JPEG/PNG/WebP maksimal 4 MB dan teks hasil OCR Apple dikirim sebagai Form melalui HTTPS. Gambar divalidasi tipe/signature dan hanya dipakai untuk preview privat draf; teks mentah dibatasi 50.000 karakter serta tidak disimpan, diekspor, atau dicatat ke log/analitik.
- Token Shortcut terikat satu membership dan ruang, disimpan hanya sebagai SHA-256, berlaku maksimal satu tahun, serta dapat diputar/dicabut. Role Viewer, membership nonaktif, atau token kedaluwarsa selalu ditolak server.
- Akun dan kategori default divalidasi aktif serta satu ruang saat token dibuat dan ketika draf dibuat. Nilai ini hanya prefill review; rekening penerima tidak pernah menentukan akun sumber.
- Jika masih ada draf `needs_review`, request Shortcut berikutnya tidak menimpa isinya. Server mengembalikan tautan ke draf tersebut agar pengguna menyelesaikan atau membatalkannya.

## 4. F21 — periode mengikuti tanggal gajian

### Model periode

- Setiap ruang memiliki satu aturan hari mulai 1–31 dan zona waktu. Owner mengubahnya; Editor/Viewer mengikuti aturan ruang.
- Default hari 1 merepresentasikan bulan kalender. Ruang pribadi dan bersama boleh memakai hari berbeda.
- Siklus bukan bergantung pada transaksi Gaji. Gaji terlambat, bonus, akhir pekan, atau hari libur tidak memindahkan batas otomatis.
- Untuk bulan M dan hari konfigurasi D, anchor(M,D) = tanggal min(D, jumlah_hari(M)) pada bulan M.
- Periode reguler adalah `[anchor(M,D), anchor(M+1,D))`: awal inklusif, akhir eksklusif. Tampilan akhir inklusif = end_date_exclusive minus satu hari kalender.
- Hitung anchor setiap bulan dari D asli. Jangan memakai penambahan 30 hari atau menambahkan satu bulan dari hasil clamp sebelumnya.
- Transaksi dipetakan melalui `start_date <= transaction_date < end_date_exclusive`. Semua transaksi valid pada rentang yang dibentuk harus masuk tepat satu periode.
- Tanggal, bukan timestamp UTC yang dikonversi sembarang, menjadi dasar keanggotaan periode. Perubahan zona waktu tidak mengubah tanggal historis transaksi.

### Contoh batas wajib

| Hari mulai | Periode tampilan | Batas internal |
|---|---|---|
| 1 | 1–30 September 2026 | [2026-09-01, 2026-10-01) |
| 25 | 25 September–24 Oktober 2026 | [2026-09-25, 2026-10-25) |
| 31 | 31 Januari–27 Februari 2026 | [2026-01-31, 2026-02-28) |
| 31 | 28 Februari–30 Maret 2026 | [2026-02-28, 2026-03-31) |
| 31 | 31 Januari–28 Februari 2028 | [2028-01-31, 2028-02-29) |
| 31 | 29 Februari–30 Maret 2028 | [2028-02-29, 2028-03-31) |

### Mengubah hari mulai dan langsung merebasis periode aktif

Aturan ini berasal dari D27 dan menggantikan default prospektif W06:

1. Tampilkan aturan sekarang, aturan baru, rentang aktif baru, histori transisi yang akan terbentuk, dan periode reguler berikutnya sebelum menyimpan.
2. Hitung periode alami aturan baru yang mencakup hari ini: `[N_start,N_end)`.
3. Awal aktif baru adalah nilai yang lebih akhir antara awal aktif lama dan `N_start`. Akhir aktif baru adalah `N_end`. Dengan ini, periode yang telah ditutup sebelum awal aktif lama tidak pernah dibuka atau ditulis ulang.
4. Jika awal aktif baru bergerak maju, simpan prefix `[old_start,new_start)` sebagai periode transisi historis. Pertahankan ID periode aktif pada rentang baru agar budget aktif tetap terhubung; prefix tidak otomatis mendapat salinan budget.
5. Jika `N_start` berada sebelum awal aktif lama, pertahankan awal lama dan pendekkan akhir ke `N_end`. Tandai periode aktif sebagai transisi sampai anchor reguler berikutnya. Tidak boleh ada gap atau overlap.
6. Transaksi tidak dipindahkan atau diubah. Dashboard, realisasi budget, laporan default, dan drill-down aktif langsung memakai batas baru sehingga transaksi di luar rentang baru berpindah ke tampilan histori sesuai tanggalnya.
7. Periode masa depan tanpa budget boleh dihapus dan dibentuk ulang oleh resolver. Jika periode masa depan memiliki budget, tolak perubahan dengan alasan jelas; jangan menghapus, memindahkan, atau memprorata limit diam-diam.
8. Simpan versi pengaturan dan audit di transaksi serializable dengan lock workspace. Beberapa perubahan pada tanggal yang sama tetap menghasilkan versi monoton; `effective_date` boleh sama.

Contoh A: pada 27 September, aturan hari 1 diubah ke hari 25. Prefix 1–24 September menjadi histori transisi, sedangkan periode aktif langsung menjadi 25 September–24 Oktober. Budget aktif yang sama kini direalisasikan hanya dari transaksi mulai 25 September.

Contoh B: pada 27 September, periode aktif lama dimulai 25 September lalu aturan diubah ke hari 1. Periode aktif langsung menjadi transisi 25–30 September, kemudian periode reguler 1–31 Oktober. Periode sebelum 25 September tetap utuh.

Menghitung ulang periode yang telah ditutup dengan sengaja, periode per akun, gajian dua kali sebulan, dan tanggal gajian berubah setiap bulan berada di luar baseline.

### Agregasi dan UI

- Pemilih menampilkan “25 Sep–24 Okt 2026”, bukan hanya “Oktober”. Hari akhir pada UI inklusif.
- Semua kartu pemasukan/pengeluaran, budget, laporan, kategori, transaksi terbaru, drill-down, dan ekspor memakai period_id/batas yang sama.
- Grafik enam periode menggunakan enam periode tersimpan; periode aktif dan transisi ditandai agar tidak disamakan dengan periode lengkap.
- Saldo saat ini tetap seluruh transaksi tersubmit sampai saat ini. Mengganti periode tidak mengubah saldo akun.
- Filter tanggal bebas pada transaksi/laporan hanya mengubah hasil query. Jangan menyatakan hasil filter tersebut sebagai realisasi budget siklus kecuali rentangnya sama.
- Budget unik per ruang, kategori, dan period_id. Menyalin budget tidak otomatis membawa sisa atau overspending.
- Pemilih historis hanya menampilkan periode ruang yang telah terbentuk sampai periode aktif. Periode masa depan terencana tidak ditawarkan sebagai histori.
- Budget historis bersifat baca saja. Mutasi biasa dan target penyalinan selalu periode aktif agar histori tidak berubah dari form lama atau URL yang dimanipulasi.
- Salin budget memakai periode tepat sebelumnya sebagai sumber, menampilkan kategori dan limit sebelum submit, serta hanya menyalin kategori aktif yang dipilih. Kategori yang sudah memiliki budget pada target dilewati pada pratinjau dan ditolak bila terjadi konflik saat submit; tidak ada overwrite diam-diam.
- Tanggal transaksi yang dikoreksi memindahkan realisasi ke periode yang sesuai; batas periode tidak berubah.

## 5. F11 — transaksi berulang

- Template adalah jadwal/pengingat dan tidak pernah dihitung sebagai transaksi. Hanya baris `Transaction` hasil konfirmasi eksplisit yang memengaruhi saldo, budget, dashboard, dan laporan.
- Baseline hanya pemasukan atau pengeluaran bulanan. Transfer, interval mingguan/tahunan, auto-post, dan email berada di luar irisan ini. F25 dapat mengingatkan jatuh tempo melalui Web Push, tetapi tidak mencatat atau memajukan template.
- Nominal memakai integer rupiah positif. Akun aktif serta kategori aktif dengan jenis yang sama wajib berada dalam workspace template.
- `next_due_date` menyimpan satu kejadian berikutnya. Hari 29–31 dipotong ke akhir bulan tanpa mengubah `recurrence_day`, sehingga jadwal kembali ke hari asli pada bulan yang cukup panjang.
- Kejadian overdue diproses satu per satu. **Catat sekarang** membuat transaksi memakai tanggal jatuh tempo lalu memajukan jadwal; **Lewati periode** hanya memajukan jadwal.
- Pembuatan transaksi, penautan template/tanggal, audit, dan kemajuan jadwal berada dalam satu transaksi database. Kombinasi workspace, template, dan tanggal jatuh tempo unik agar retry/aksi paralel tidak membuat duplikat.
- Owner dapat mengelola semua template. Editor hanya dapat mengubah, menonaktifkan, mencatat, atau melewati template yang dibuatnya. Viewer hanya membaca. Seluruh pembatasan diterapkan ulang pada service server.
- Template yang dinonaktifkan tidak lagi menghasilkan pengingat, tetapi transaksi historis tetap menunjuk template tersebut. Karena itu template memakai arsip lunak dan tidak dihapus.
- Akun/kategori dengan template aktif tidak dapat diarsipkan. Ubah referensi atau nonaktifkan template terlebih dahulu.
- Mengubah hari jadwal menetapkan kejadian berikutnya pada tanggal terdekat yang sama dengan/lebih besar dari hari ini; perubahan lain mempertahankan jatuh tempo yang sudah ada.

## 6. F23 — batas PWA installable

- Instalasi PWA tidak mengubah sumber kebenaran keuangan. Hanya transaksi yang telah diterima service server dan disimpan PostgreSQL yang memengaruhi saldo, budget, dashboard, atau laporan.
- Service worker tidak boleh mencache respons terautentikasi, payload RSC, endpoint API, ekspor, dashboard, transaksi, atau laporan. Precache hanya berisi halaman offline dan aset publik PWA.
- Halaman offline tidak menampilkan snapshot data finansial atau identitas pengguna. Kegagalan jaringan tidak boleh disamarkan sebagai data nol atau keberhasilan simpan.
- Input transaksi saat offline tidak diantrikan pada fase ini. Jangan menampilkan status “tersimpan”, memperbarui agregat, atau melakukan retry tersembunyi.
- Dukungan transaksi offline kelak memerlukan keputusan baru untuk IndexedDB, isolasi user/workspace pada perangkat bersama, logout/cleanup, idempotensi, auth kedaluwarsa, konflik referensi arsip, dan status sinkronisasi.

## 7. F14 — utang dan piutang pribadi

- Fitur hanya tersedia pada ruang pribadi. Utang berarti dana diterima pengguna dan piutang berarti dana diberikan pengguna.
- Catatan **baru terjadi** mengubah saldo akun pada tanggal mulai: pokok utang menambah saldo dan pokok piutang mengurangi saldo. Catatan **lama/historis** tidak mengubah saldo saat dibuat.
- Pembayaran utang mengurangi saldo akun pembayaran; pembayaran piutang menambah saldo akun penerima. Pembayaran tidak boleh mendahului tanggal mulai, berada di masa depan, atau melebihi sisa pokok. Pelunasan penuh menghitung sisa terbaru di server setelah catatan dikunci, bukan mempercayai nominal dari browser.
- Pokok dan pembayaran berada pada ledger terpisah dari transaksi. Keduanya tidak menjadi pemasukan/pengeluaran, realisasi budget, tren arus kas, ringkasan mingguan, atau CSV transaksi, tetapi tetap masuk saldo akun, rekonsiliasi, peringatan saldo rendah, dan ekspor lengkap ruang.
- Status diturunkan dari data: belum dibayar, dibayar sebagian, lunas, atau terlambat. `Terlambat` hanya berlaku bila jatuh tempo sudah lewat dan masih ada sisa.
- Ringkasan dashboard F14 selalu menunjukkan posisi utang/piutang saat ini dan aktivitas ledger terbaru, tidak mengikuti periode budget yang sedang dipilih dan tidak menjadi transaksi reguler.
- Pembuatan catatan dan pembayaran memakai idempotency key, workspace scoping, membership aktif, akun aktif, integer rupiah positif, serta audit metadata tanpa menyimpan payload bebas pada audit.
- Web Push jatuh tempo bersifat opt-in, dikirim sekali pada D-3 dan sekali pada hari jatuh tempo, menghormati jam tenang/privasi, dan tidak mengubah saldo maupun status pembayaran.

## 8. Kontrak lintas fitur

### F25 — Web Push

- Izin browser diminta hanya setelah tindakan pengguna. Satu subscription mewakili satu perangkat/browser dan terkait satu user; preferensi jenis notifikasi tetap terpisah per membership/workspace.
- Notifikasi tidak menjadi sumber data finansial. Gagal mengantrekan atau mengirim tidak boleh membatalkan transaksi, rekonsiliasi, draf, maupun perubahan budget yang sudah valid.
- Budget memakai ambang 80% dan 100% maksimal sekali per subscription, budget, dan ambang. Satu transaksi yang langsung mencapai 100% mengantrekan ambang tertinggi.
- Ringkasan mingguan hanya dibentuk pada Senin lokal untuk minggu Senin–Minggu yang selesai. Pengingat transaksi berulang tidak membuat transaksi dan mengikuti izin Owner/Editor F11.
- Pengingat F14 hanya mengantre untuk catatan dengan sisa positif, pada D-3 dan hari jatuh tempo menurut zona waktu workspace; deduplikasi berlaku per catatan dan fase pengingat.
- Saldo menipis menggunakan saldo catatan seluruh akun aktif dan satu batas pilihan pengguna untuk ruang tersebut. Notifikasi muncul pada transisi dari tidak-di-bawah menjadi di-bawah; saldo pulih mereset state agar penurunan berikutnya dapat diberi tahu.
- Draf receipt `needs_review` dan draf Telegram `pending` diingatkan sekali setelah 24 jam. Draf submitted, cancelled, atau Telegram yang kedaluwarsa tidak menjadi kandidat.
- Aktivitas ruang bersama dikirim kepada anggota aktif lain yang opt-in ketika transaksi dibuat, diubah, atau dihapus. Ruang pribadi dan pelaku transaksi tidak menerima aktivitasnya sendiri.
- Jam tenang mengikuti zona waktu workspace dan menunda outbox sampai periode berakhir. Opsi privasi mengganti judul/isi dengan pesan generik sebelum payload disimpan dan dikirim.
- URL notifikasi wajib path lokal. Halaman tujuan tetap memvalidasi sesi, user aktif, membership, role, dan workspace; notifikasi tidak memberi hak akses baru.
- Setiap event yang lolos preferensi notifikasi membuat satu catatan inbox persisten untuk pengguna dan workspace terkait, terlepas dari ada/tidaknya subscription Web Push aktif. Deduplikasi berlaku per `workspace + user + dedupeKey` agar retry scheduler tidak menggandakan item.
- Status dibaca adalah state per pengguna, bukan per perangkat. Menandai satu item atau seluruh inbox sebagai dibaca tidak mengubah event domain, saldo, budget, template, utang/piutang, ataupun status delivery Web Push.
- Badge header menghitung seluruh item belum dibaca dalam workspace aktif. Daftar inbox dibatasi ke item terbaru untuk rendering, tetapi operasi tandai-semua berlaku pada seluruh item belum dibaca milik pengguna di workspace tersebut.
- Template transaksi berulang menyimpan jam pengingat per template sebagai menit lokal workspace dengan presisi satu jam. Jam ini hanya menentukan waktu pengingat; template tetap tidak membuat transaksi otomatis. Pengingat utang/piutang tetap memakai D-3 dan hari-H menurut zona waktu workspace.
- Logout mencabut subscription perangkat yang dipakai. Pencabutan/keluar membership menghapus preferensi, state, dan delivery ruang; penghapusan akun juga membersihkan seluruh subscription pengguna.

### F26 — mode privasi nominal

- Mode privasi hanya mengubah presentasi pada browser. Nilai asli, perhitungan, request server, ekspor, audit, saldo, budget, dan laporan tidak berubah.
- Satu tombol mata berlaku untuk seluruh nominal baca-saja lintas workspace dan modul pada browser tersebut. Pilihan disimpan lokal dan disinkronkan antartab; perangkat lain memiliki pilihan sendiri.
- Render awal menyamarkan nominal untuk mencegah kilatan data sebelum JavaScript membaca preferensi. Field input/edit tetap terlihat agar pengguna dapat memeriksa nilai yang akan disimpan.
- Mode ini melindungi dari pengamatan kasual di layar, bukan menggantikan autentikasi, otorisasi, enkripsi, atau kebijakan privasi Web Push.

### Peringatan transaksi duplikat

- Judul yang sama selalu boleh dipakai kembali. Peringatan hanya muncul bila transaksi aktif pada workspace yang sama dibuat maksimal 10 menit sebelumnya dan jenis, judul case-insensitive, nominal, tanggal transaksi, akun, akun tujuan, serta kategori semuanya cocok.
- Kandidat tidak otomatis dibatalkan atau digabung. Pengguna dapat mengubah data, membatalkan alur, atau memilih **Tetap simpan** untuk mencatat transaksi kedua.
- Konfirmasi terikat pada ID kandidat dan field finansial yang diperiksa. Perubahan field atau kandidat yang berbeda memerlukan pemeriksaan/konfirmasi baru.
- Idempotency key tetap menjadi proteksi retry teknis dan tidak boleh berubah menjadi peringatan duplikat. Transaksi soft-deleted tidak menjadi kandidat.
- Pemeriksaan berlaku pada input manual, submit draf OCR/Shortcut, dan konfirmasi Telegram. Posting template berulang tetap mengandalkan kunci unik template/tanggal agar jadwal eksplisit tidak tertahan oleh transaksi manual yang mirip.

### F24 — Telegram

- Satu akun Telegram terkait satu membership aktif pada satu workspace. Hanya Owner/Editor dapat menghubungkan dan menggunakan bot. Chat grup diabaikan.
- Pengeluaran memakai judul, nominal rupiah, lalu nama akun opsional. Pemasukan wajib memakai awalan `pemasukan:`. Akun serta kategori default pengeluaran/pemasukan dipilih dari resource aktif dalam workspace. Akun eksplisit yang tidak cocok unik ditolak, tanpa jatuh balik diam-diam ke akun default.
- Kategori pengeluaran dipilih dari riwayat judul identik yang sudah tercatat, lalu nama kategori/kata kunci bawaan. Hanya kategori expense aktif dalam workspace yang boleh dipilih. Hasil ambigu atau tidak cocok jatuh ke kategori default dan tetap terlihat pada draf konfirmasi.
- Pesan menghasilkan draf terstruktur tanpa efek ke saldo, budget, atau laporan. Koreksi lewat balasan bot mengubah draf saja. Draf kedaluwarsa setelah 24 jam.
- Konfirmasi mengambil ulang status membership, user, akun, kategori, dan tanggal. Pembuatan transaksi, audit, serta perubahan status draf berlangsung atomik. Aksi ulang tidak mencatat transaksi kedua.
- Tautan penghubung berlaku 15 menit dan hanya sekali pakai; database menyimpan hash kode. Webhook memeriksa secret Telegram. Revoke, penurunan peran ke Viewer, keluar ruang, dan penghapusan akun/ruang menghapus koneksi beserta draf.
- Peringatan budget bersifat opt-in per koneksi Telegram. Hanya pengeluaran yang sudah tersimpan yang dihitung; draf tidak pernah memicu notifikasi.
- Ambang 80% dan 100% dikirim maksimal sekali per koneksi, kategori, dan periode budget. Jika satu transaksi langsung melewati 100%, hanya ambang tertinggi yang dikirim pada saat itu.
- Realisasi memakai transaksi expense aktif dalam batas `[startDate,endDateExclusive)` milik budget. Pesan dikirim setelah commit ke chat pribadi pembuat transaksi; kegagalan pengiriman tidak menggagalkan atau menghapus transaksi.
- Ringkasan mingguan bersifat opt-in per koneksi. Hanya Owner/Editor aktif dengan chat pribadi terhubung yang menjadi penerima.
- Minggu mengikuti tanggal lokal workspace: Senin inklusif sampai Senin berikutnya eksklusif. Pesan baru dikirim pada hari Senin setelah satu minggu selesai.
- Ringkasan hanya menghitung transaksi aktif. Pemasukan dan pengeluaran menentukan arus kas; transfer tidak mengubah kedua total tersebut tetapi tetap masuk jumlah transaksi.
- Satu koneksi hanya boleh diklaim sekali untuk awal minggu yang sama agar retry atau cron paralel tidak menggandakan pesan. Ringkasan tidak membuat transaksi, audit finansial, atau snapshot laporan baru.
- Pengingat transaksi berulang bersifat opt-in per koneksi dan dikirim sekali untuk kombinasi koneksi, template, dan tanggal jatuh tempo. Template overdue yang belum ditindak tidak diulang setiap hari.
- Owner menerima template aktif ruang; Editor hanya template yang dibuatnya. Viewer, membership dicabut, user nonaktif, koneksi tanpa chat, dan template arsip tidak menerima pesan.
- Tanggal jatuh tempo dibandingkan dengan tanggal lokal workspace. Notifikasi tidak memajukan template dan tidak mengubah saldo; pengguna tetap memilih Catat sekarang atau Lewati periode pada alur F11.
- Aturan kategori pribadi hanya berlaku untuk pembuat aturan pada workspace tersebut. Owner dan Editor dapat mengelola aturan sendiri; Viewer tidak dapat membaca atau memakainya.
- Kata kunci dicocokkan sebagai frasa utuh setelah normalisasi huruf, Unicode, tanda baca, dan spasi. Jika beberapa aturan cocok, frasa terpanjang menang secara deterministik.
- Prioritas kategori pengeluaran Telegram adalah aturan pribadi, riwayat judul identik, nama kategori, kamus bawaan, lalu kategori default. Kategori arsip dan aturan milik anggota lain selalu diabaikan.
- Aturan adalah preferensi automasi, bukan data finansial. Membuat/menghapus aturan tidak mengubah transaksi lama dan tidak masuk ekspor finansial lengkap ruang.

### F15 — rekonsiliasi saldo

- Saldo catatan pada tanggal rekonsiliasi adalah saldo awal ditambah pemasukan, dikurangi pengeluaran/transfer keluar, ditambah transfer masuk, dan ditambah penyesuaian rekonsiliasi sampai tanggal tersebut.
- Status akun “Belum pernah dicocokkan” hanya berarti akun belum memiliki snapshot. “Sudah dicocokkan” berarti snapshot terakhir masih valid. “Perlu diperiksa kembali” berarti ada perubahan ledger yang dibuat setelah snapshot tetapi bertanggal pada/sebelum tanggal snapshot; tidak ada threshold umur rekonsiliasi.
- Status history menjelaskan snapshot masing-masing: resolusi tanpa adjustment adalah “Saldo cocok”, resolusi dengan adjustment adalah “Disesuaikan”, dan snapshot yang terdampak perubahan ledger menjadi “Perlu diperiksa kembali”. Status akun terkini tidak disalin ke seluruh history.
- Snapshot hanya dapat dibuat pada akun aktif, dalam workspace yang sama, sejak tanggal mulai akun sampai hari ini menurut zona waktu ruang.
- Snapshot cocok memiliki selisih dan penyesuaian nol. Snapshot disesuaikan wajib memiliki selisih bukan nol dan `adjustment_amount = actual_balance - recorded_balance`.
- Penyesuaian mengubah saldo akun tetapi tidak masuk tabel transaksi, pemasukan, pengeluaran, transfer, budget, tren, atau laporan arus kas.
- Rekonsiliasi immutable dan idempoten per workspace, pembuat, serta kunci permintaan. Audit hanya menyimpan metadata field, bukan catatan bebas atau nominal.
- Owner/Editor dapat membuat rekonsiliasi; Viewer baca saja. Service selalu memeriksa ulang membership, workspace, dan akun.
- Transaksi yang dibuat atau diubah setelah snapshot dengan tanggal transaksi pada/sebelum tanggal rekonsiliasi menandai snapshot perlu diperiksa kembali; sistem tidak menulis ulang snapshot lama.
- Saldo awal tidak boleh ditimpa untuk menyelesaikan selisih rutin. Perbaiki transaksi yang diketahui; gunakan penyesuaian hanya ketika penyebab tidak ditemukan.

- Scan tanggal 24 Sep yang disubmit 26 Sep tetap masuk periode yang mencakup 24 Sep, bukan periode tanggal submit.
- Kategori baru dari form scan harus aktif dan berada di ruang yang sama; hanya Owner boleh membuatnya.
- Kategori diarsipkan, akun diarsipkan, atau izin berubah saat OCR berjalan: minta perbaikan/menolak submit; jangan posting diam-diam.
- Setiap cache/agregat diidentifikasi dengan workspace dan rentang/period_id. Perubahan ruang membuang hasil UI ruang sebelumnya.
- Nilai chart, laporan, export, dan daftar sumber harus dapat direkonsiliasi. Angka mockup bukan fixture produksi wajib.
