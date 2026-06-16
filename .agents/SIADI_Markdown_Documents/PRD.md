 PRODUCT REQUIREMENT DOCUMENT (PRD)
## Sistem Informasi Arsip Digital Terintegrasi (SIADI)

**Versi:** 1.0  
**Status:** Draft Final  
**Tanggal:** Juni 2026  

---

## 1. Executive Summary

### 1.1 Latar Belakang
Pengelolaan arsip pada instansi pemerintah saat ini masih menghadapi berbagai tantangan struktural dan operasional yang signifikan. Beberapa kendala utama yang diidentifikasi meliputi:
* **Arsip Tersebar:** Dokumen dan arsip dinamis masih tersimpan secara parsial di berbagai unit kerja tanpa adanya standarisasi repositori.
* **Inefisiensi Pencarian:** Proses penemuan kembali dokumen memerlukan waktu yang lama akibat metode pengarsipan yang konvensional dan tidak terindeks.
* **Pengendalian Retensi Manual:** Belum tersedianya sistem mekanis untuk memantau Jadwal Retensi Arsip (JRA), sehingga penumpukan dokumen di ruang penyimpanan terus terjadi.
* **Risiko Kehilangan Tinggi:** Fisik arsip rentan terhadap kerusakan akibat faktor lingkungan, bencana, maupun kelalaian pelacakan posisi berkas.
* **Proses Alih Media Parsial:** Alih media dari dokumen fisik ke digital belum optimal, tidak terintegrasi dengan penataan metadata, dan tidak memiliki standar kontrol kualitas (*Quality Control*).
* **Ketiadaan Jejak Audit:** Manajemen kesulitan melakukan audit akses dan pelacakan aktivitas historis terhadap berkas-berkas penting organisasi.

Untuk mengatasi permasalahan tersebut, **SIADI** dibangun sebagai platform pengelolaan arsip digital terintegrasi yang andal. Sistem ini dirancang untuk mendukung siklus hidup arsip (*archive lifecycle management*) secara komprehensif, mulai dari tahap penciptaan, penggunaan, pemeliharaan, alih media, hingga penyusutan akhir.

### 1.2 Tujuan Sistem
#### Tujuan Bisnis
* **Meningkatkan Efisiensi:** Mengoptimalkan tata kelola dan efisiensi waktu operasional dalam manajemen siklus hidup arsip di internal instansi.
* **Akselerasi Informasi:** Mempercepat pencarian arsip secara *real-time* untuk mendukung pengambilan keputusan pimpinan secara cepat dan tepat.
* **Paperless Movement:** Mengurangi ketergantungan serta penggunaan ruang penyimpanan fisik untuk arsip dinamis/aktif.
* **Keamanan Informasi:** Meningkatkan proteksi kerahasiaan data sesuai dengan tingkat keamanan informasi yang berlaku di instansi pemerintahan.
* **Good Governance:** Mendukung perwujudan tata kelola pemerintahan yang transparan, akuntabel, dan berbasis digital (*e-Government*).

#### Tujuan Operasional
* **Repositori Terpusat:** Menyediakan wadah penyimpanan tunggal (*single source of truth*) arsip digital yang andal bagi seluruh unit kerja.
* **Standardisasi Digitalisasi:** Menyediakan alur kerja digitalisasi arsip fisik yang baku dilengkapi dengan ekstraksi data otomatis.
* **Otomatisasi Retensi:** Mengendalikan masa aktif dan inaktif berkas secara sistematis berdasarkan regulasi yang diatur dalam JRA.
* **Penyusutan Terstruktur:** Memfasilitasi mekanisme pemusnahan atau penyerahan arsip statis ke lembaga kearsipan secara legal dan prosedural.
* **Transparansi Sistem:** Menyediakan fungsi *audit trail* yang mencatat setiap aktivitas log, modifikasi, dan otorisasi dokumen tanpa celah manipulasi.

---

## 2. Ruang Lingkup Sistem

Ruang lingkup fungsional dari aplikasi SIADI mencakup komponen-komponen utama sebagai berikut:
1. **Manajemen Arsip Dinamis:** Registrasi, klasifikasi, pemberkasan, dan pemeliharaan berkas aktif organisasi.
2. **Alih Media Arsip:** Alur kerja memindai dokumen fisik, penggabungan, perbaikan orientasi, hingga verifikasi penjaminan mutu.
3. **Surat Masuk:** Pencatatan agenda surat masuk, klasifikasi, distribusi digital, dan pemantauan tindak lanjut.
4. **Surat Keluar:** Manajemen penyusunan draf, proses penomoran otomatis, verifikasi berjenjang, hingga pengiriman berkas.
5. **Disposisi Elektronik:** Penerusan instruksi kerja dari pimpinan ke unit teknis secara berjenjang lengkap dengan target batas waktu (*deadline*).
6. **Jadwal Retensi Arsip (JRA):** Konfigurasi batasan waktu aktif/inaktif dan otomatisasi kalkulasi nasib akhir berkas.
7. **Sistem Klasifikasi Keamanan & Akses Arsip (SKKA):** Pengendalian visibilitas dokumen berdasarkan tingkat kerahasiaan dan hak akses jabatan.
8. **Peminjaman Arsip:** Manajemen pengajuan, persetujuan akses temporer, pengembalian berkas, serta sistem pengingat otomatis.
9. **Penyusutan Arsip:** Penyusunan daftar usul musnah dan daftar usul serah berdasarkan verifikasi berlapis dari pelaksana hingga pimpinan.
10. **Audit Trail:** Pencatatan log komprehensif terhadap semua aktivitas mutasi data dalam sistem secara permanen.
11. **Dashboard & Analitik:** Visualisasi ringkasan eksekutif mengenai volume arsip, status pemrosesan, dan analisis beban kerja alih media.
12. **Pelaporan:** Ekstraksi data rekapitulasi kearsipan berbasis parameter unit kerja, klasifikasi, tahun, dan status untuk kebutuhan audit berkala.
13. **QR Verification:** Pembuatan kode QR unik pada berkas atau Berita Acara untuk pembuktian keaslian dokumen secara publik.
14. **OCR & Full Text Search:** Ekstraksi teks dari dokumen hasil pemindaian gambar/PDF untuk mendukung mesin pencari berbasis konten penuh.

---

## 3. User Persona

### 3.1 Super Admin
* **Tanggung Jawab Utama:** Bertanggung jawab terhadap keberlangsungan teknis operasional sistem SIADI secara menyeluruh.
* **Fitur Kunci:**
  * Manajemen pengguna (*create/read/update/delete* akun).
  * Konfigurasi RBAC (*Role-Based Access Control*) dan penetapan matriks hak akses.
  * Manajemen parameter global (Konfigurasi instansi, pembatasan ukuran file).
  * Monitoring *system log* dan kapasitas penyimpanan server (*storage health monitoring*).

### 3.2 Admin Arsip
* **Tanggung Jawab Utama:** Bertindak sebagai kurator dan verifikator tata kelola kearsipan sesuai dengan regulasi instansi.
* **Fitur Kunci:**
  * Pengelolaan master data Klasifikasi Arsip, JRA, dan parameter SKKA.
  * Validasi kualitas dan persetujuan berkas hasil alih media (*Quality Control*).
  * Pemantauan notifikasi masa retensi dokumen yang akan habis.
  * Inisiasi dan verifikasi awal terhadap berkas usul penyusutan (musnah/serah).

### 3.3 Pimpinan
* **Tanggung Jawab Utama:** Memberikan keputusan kebijakan, disposisi kerja, serta persetujuan hukum terkait penanganan arsip statis.
* **Fitur Kunci:**
  * Mengakses dashboard analitik kearsipan instansi secara eksekutif.
  * Memberikan instruksi disposisi surat masuk ke unit di bawahnya.
  * Menandatangani berkas surat keluar menggunakan Tanda Tangan Elektronik (TTE).
  * Memberikan persetujuan akhir (*final approval*) pada Daftar Usul Musnah atau Daftar Usul Serah arsip.

### 3.4 Petugas Pengolah
* **Tanggung Jawab Utama:** Melaksanakan aktivitas harian operasional kearsipan, pencatatan dokumen, dan digitalisasi berkas fisik.
* **Fitur Kunci:**
  * Melakukan registrasi arsip dinamis, surat masuk, dan pembuatan draf surat keluar.
  * Mengunggah berkas digital (*upload document*) dan melengkapi isian metadata pendukung.
  * Mengoperasikan antarmuka alih media (proses unggah hasil pindai, manipulasi gambar, dan eksekusi fungsi OCR).
  * Mengajukan usulan peminjaman berkas atau pengajuan proses verifikasi kualitas berkas.

---

## 4. Arsitektur Bisnis

### 4.1 Siklus Hidup Arsip (Archive Lifecycle Management)
Alur perputaran arsip di dalam SIADI berjalan mengikuti kaidah kearsipan yang baku secara linear:

```
[ Penciptaan Arsip ] 
         │
         ▼
[ Registrasi Metadata ] 
         │
         ▼
[ Penyimpanan Berkas ] ───► [ Penggunaan & Peminjaman ]
         │                              │
         ▼                              ▼
[ Pemeliharaan & SKKA ] ◄───────────────┘
         │
         ▼
[ Evaluasi Retensi (JRA) ] 
         │
         ▼
[ Proses Penyusutan ] 
         │
         ├──────────────────────────┐
         ▼                          ▼
[ Status Akhir: MUSNAH ]   [ Status Akhir: PERMANEN / SERAH ]
```

---

## 5. Modul Master Data

### 5.1 Unit Kerja
* **Fungsi:** Menyimpan data struktural organisasi guna menentukan batas kepemilikan, tanggung jawab pengolah, dan ruang lingkup hak akses data arsip secara bertingkat.
* **Spesifikasi Atribut Data (Field):**
  * `kode_unit` (Varchar, Primary Key) - Contoh: "UK-001"
  * `nama_unit` (Varchar) - Contoh: "Biro Hukum & Humas"
  * `status` (Enum: Aktif, Nonaktif)

### 5.2 Klasifikasi Arsip
* **Fungsi:** Pengelompokan berkas secara hierarkis berdasarkan urusan fungsi organisasi demi memudahkan klasifikasi indeksasi data.
* **Contoh Standar Penomoran Kode Klasifikasi:**
  * `000` - Umum
  * `100` - Kepegawaian
  * `200` - Keuangan
  * `300` - Perencanaan
  * `400` - Pengawasan
  * `500` - Hukum

### 5.3 Jadwal Retensi Arsip (JRA)
* **Fungsi:** Mengatur masa simpan berkas guna menentukan kapan sebuah dokumen dikategorikan aktif, inaktif, dan tindakan apa yang harus diambil pada akhir masa simpan tersebut.
* **Spesifikasi Atribut Data (Field):**
  * `id_jra` (Int, Auto Increment)
  * `kode_klasifikasi` (Varchar, Foreign Key ke Klasifikasi Arsip)
  * `retensi_aktif_tahun` (Int) - Durasi dokumen disimpan di unit pengolah.
  * `retensi_inaktif_tahun` (Int) - Durasi dokumen disimpan di unit kearsipan.
  * `nasib_akhir` (Enum: Musnah, Permanen, Dinilai Kembali)

### 5.4 Sistem Klasifikasi Keamanan dan Akses Arsip (SKKA)
* **Fungsi:** Menentukan kategori kerahasiaan arsip yang berdampak langsung pada hak visibilitas berkas di dalam sistem pengaman.
* **Kategori Tingkat Keamanan Dokumen:**
  * **Terbuka:** Dapat diakses oleh seluruh pengguna internal instansi yang terdaftar.
  * **Terbatas:** Hanya dapat diakses oleh unit pengolah pencipta dokumen dan unit terkait.
  * **Rahasia:** Hanya diizinkan bagi pejabat struktural tertentu dan pengolah yang diberikan izin eksplisit.
  * **Sangat Rahasia:** Terbatas pada tingkat pimpinan tertinggi instansi dan admin khusus keamanan.

---

## 6. Modul Arsip Dinamis

### 6.1 Tujuan Modul
Menyediakan fungsionalitas komprehensif untuk mencatat, menyimpan, memilah, dan mengelola seluruh arsip elektronik aktif yang digunakan dalam kegiatan sehari-hari organisasi.

### 6.2 Registrasi Arsip
Setiap dokumen yang masuk ke dalam repositori wajib melengkapi elemen data terstruktur berikut:
* **Nomor Arsip** (`nomor_arsip`) - String unik berdasarkan format penomoran lembaga.
* **Kode Klasifikasi** (`kode_klasifikasi`) - Relasi ke master data klasifikasi.
* **Judul Arsip** (`judul_arsip`) - Nama atau judul dokumen singkat yang representatif.
* **Uraian Informasi** (`uraian`) - Deskripsi detail perihal isi ringkas berkas.
* **Tahun** (`tahun`) - Tahun penciptaan/penerbitan berkas (Format: YYYY).
* **Unit Pengolah** (`kode_unit`) - Relasi ke unit kerja penanggung jawab berkas.
* **Tingkat Keamanan** (`tingkat_keamanan`) - Opsi berdasarkan kategori SKKA.
* **Kata Kunci** (`tags_keywords`) - Kumpulan frasa/tag untuk membantu indeks pencarian cepat.

### 6.3 Aturan Upload Dokumen
* **Format File yang Didukung:** PDF, JPG, PNG, TIFF.
* **Batas Maksimum Ukuran File:** 100 MB per unggahan file berkas.
* **Validasi Sisi Server:** Pengecekan *MIME-Type* untuk menghindari injeksi berkas berbahaya berbentuk skrip eksekusi.

### 6.4 Metadata & Status Siklus Arsip
Aplikasi melacak tahapan dokumen melalui perubahan status terstruktur berikut:
* **Aktif:** Arsip masih sering digunakan secara kontinu oleh unit pengolah.
* **Inaktif:** Frekuensi penggunaan berkas telah menurun, memasuki masa simpan JRA lini kedua.
* **Vital:** Dokumen penting yang tidak boleh hilang/rusak karena alasan hukum dan operasional utama.
* **Permanen:** Arsip statis bernilai guna tinggi yang wajib diserahkan ke lembaga kearsipan nasional/daerah.
* **Musnah:** Arsip yang telah melewati masa retensi penuh dan dihancurkan secara hukum melalui proses legalitas.

---

## 7. Modul Alih Media Arsip

### 7.1 Tujuan Modul
Menyediakan alur kerja (*workflow*) digitalisasi dokumen fisik menjadi berkas digital secara tervalidasi dan berkekuatan hukum tetap internal.

### 7.2 Registrasi Fisik
Sebelum proses pemindaian dilakukan, petugas wajib menginput informasi fisik arsip:
* Nomor Register Alih Media, Nomor Arsip Terkait, Lokasi Fisik Penyimpanan (Gedung, Ruang, Rak, boks), Jumlah Berkas, Jumlah Lembar Dokumen, dan Kondisi Fisik Berkas (Baik, Rapuh, Rusak).

### 7.3 Antarmuka Manajemen Pemindaian (Scan Process Interface)
Sistem menyediakan komponen *front-end* untuk manipulasi berkas hasil pemindaian:
* **Multi Upload:** Unggah beberapa dokumen citra sekaligus secara paralel.
* **Merge PDF:** Menggabungkan lembaran gambar lepasan hasil pemindaian menjadi satu berkas PDF utuh.
* **Rotate & Crop:** Memperbaiki posisi kemiringan (orientasi) gambar atau memotong bagian tepi yang tidak perlu.
* **Preview Panel:** Penampil dokumen instan terintegrasi sebelum berkas dikirimkan ke tahap berikutnya.

### 7.4 Optical Character Recognition (OCR)
* **Mesin Pengolah:** Mengintegrasikan engine **Tesseract OCR**.
* **Mekanisme Kerja:** Membaca teks tersemat pada gambar/PDF hasil scan secara otomatis di latar belakang memanfaatkan *Laravel Queue Worker*.
* **Output Ekstraksi Otomatis:** Sistem memberikan rekomendasi isian data untuk bidang `Nomor Surat`, `Tanggal`, `Perihal`, dan menyimpan keseluruhan `Isi Teks Dokumen` ke dalam indeks pencarian komprehensif.

### 7.5 Alur Penjaminan Mutu (Quality Control Workflow)
Setiap dokumen alih media harus melewati status kontrol kualitas sebelum diarsipkan secara permanen:
1. **Draft:** Berkas baru diunggah dan dilengkapi metadatanya oleh Petugas Pengolah.
2. **QC (Quality Control):** Berkas dikirim ke Admin Arsip untuk divalidasi keterbacaan dokumen digitalnya.
3. **Revisi:** Berkas dikembalikan ke petugas apabila ditemukan lembaran yang blur, miring, atau salah metadata.
4. **Disetujui (Approved):** Berkas divalidasi dan dinyatakan sah sebagai bentuk digitalisasi dari dokumen fisik terkait.

### 7.6 Pembuatan Berita Acara Alih Media secara Otomatis
Setelah status berstatus disetujui, sistem secara otomatis menerbitkan dokumen legalitas formal (Berita Acara) yang memuat komponen:
* Nomor Berita Acara, Kode Batang QR Verification, Nilai *Cryptographic Hash* (SHA-256) file untuk memastikan integritas berkas, serta Tanda Tangan Elektronik validator.

---

## 8. Modul Surat Masuk

Mengelola siklus pencatatan, distribusi, dan tindak lanjut surat yang diterima instansi dari pihak eksternal.
* **Fitur Utama:**
  * Registrasi data asal surat, nomor, tanggal surat, dan perihal.
  * Unggah lampiran berkas asli surat (format PDF).
  * Distribusi disposisi digital berjenjang.
  * Komponen pelacakan log (*tracking status*).
* **Alur Status Pemrosesan Surat Masuk:**
  `Draft` ──► `Verifikasi Admin` ──► `Proses Disposisi` ──► `Selesai`

---

## 9. Modul Surat Keluar

Memfasilitasi siklus pembuatan surat resmi yang diterbitkan oleh instansi agar sesuai dengan tata naskah dinas baku.
* **Fitur Utama:**
  * Pembuatan draf surat menggunakan template standar aplikasi.
  * Sistem persetujuan verifikasi bertingkat (*hierarchical approval workflow*).
  * Penomoran surat otomatis berdasarkan format penomoran klasifikasi dinas secara urut sistem.
  * Pembubuhan Tanda Tangan Elektronik (TTE) tersertifikasi.
  * Distribusi atau pengiriman surat elektronik ke tujuan.
* **Alur Kerja (*Workflow*) Surat Keluar:**
  `Draft` ──► `Review Verifikator` ──► `Approval Pimpinan` ──► `TTE Terbubuhi` ──► `Kirim ke Tujuan`

---

## 10. Modul Disposisi Elektronik

* **Fungsi:** Mengalirkan instruksi pelaksanaan tugas dari pimpinan kepada unit pengolah di bawahnya terkait tindak lanjut berkas surat masuk.
* **Spesifikasi Atribut Data (Field):**
  * `nomor_disposisi` (String Unik)
  * `id_surat_masuk` (Foreign Key ke Surat Masuk)
  * `dari_user_id` (Foreign Key ke pengguna pemberi instruksi)
  * `kepada_unit_kerja` (Foreign Key ke unit kerja penerima instruksi)
  * `catatan_instruksi` (Text - Contoh: "Segera koordinasikan dengan tim teknis")
  * `deadline_tindak_lanjut` (Date)
* **Status Penyelesaian Kerja:**
  * **Baru:** Instruksi telah dikirimkan dan belum dibaca oleh penerima tugas.
  * **Diproses:** Penerima tugas telah mengonfirmasi pembacaan dokumen dan dalam tahap pengerjaan.
  * **Selesai:** Tugas rampung diselesaikan dan bukti tindak lanjut telah diunggah kembali ke sistem.

---

## 11. Modul Pencarian (Search Engine Architecture)

### 11.1 Arsitektur Pencarian
Sistem pencarian dibangun dengan arsitektur berkinerja tinggi menggunakan driver **Laravel Scout** yang terintegrasi dengan **Meilisearch** sebagai *search engine* berbasis memori utama (*in-memory indexing*).

### 11.2 Metode Pencarian yang Didukung
* **Pencarian Spesifik:** Pencarian akurat berdasarkan parameter bidang `Nomor Arsip`, `Nomor Surat`, dan `Perihal`.
* **Pencarian Metadata Komposit:** Pencarian kombinasi isian data pengenal berkas secara terstruktur.
* **Full Text OCR Search:** Kemampuan mencari kata atau kalimat acak yang berada di dalam isi dokumen fisik yang telah diekstrak teksnya oleh modul OCR (*Full-Text Indexing*).

### 11.3 Filter Pengetatan Pencarian (Faceted Search)
Pengguna dapat mempersempit hasil pencarian menggunakan filter segi:
* Unit Kerja pembuat, Tahun Dokumen, Kode Klasifikasi Kearsipan, Tingkat Keamanan (SKKA), dan Status Siklus Hidup Arsip.

---

## 12. Modul Peminjaman Arsip

* **Alur Kerja Peminjaman (*Workflow*):**
  `Ajukan Permintaan Access` ──► `Persetujuan Admin/Pimpinan` ──► `Status Dipinjam (Akses Terbuka)` ──► `Dikembalikan (Akses Tertutup)`
* **Fitur Utama:**
  * **Request Online:** Pengguna mengajukan permohonan akses membaca arsip terbatas/rahasia dengan menyertakan alasan urgensi kedinasan.
  * **Access Tracking:** Pencatatan durasi lama waktu pengguna membuka berkas digital.
  * **Automated Reminder:** Sistem otomatis mengirimkan notifikasi apabila batas waktu peminjaman hak akses membaca digital segera habis.
  * **Riwayat Peminjaman:** Log lengkap berkas-berkas apa saja yang pernah diakses oleh pengguna tertentu demi menjaga keamanan data.

---

## 13. Modul Penyusutan Arsip

### 13.1 Tujuan Modul
Mengotomatisasi proses evaluasi dokumen yang telah melampaui rentang waktu yang diwajibkan oleh aturan JRA, guna meminimalkan penumpukan kapasitas penyimpanan.

### 13.2 Daftar Usul Musnah
* **Fungsi:** Menampung daftar dokumen yang berdasarkan JRA telah habis masa aktif maupun inaktifnya dan dinilai tidak memiliki nilai guna berkelanjutan untuk dihancurkan.
* **Atribut Bidang Data (Field):**
  * `id_arsip`, `alasan_pemusnahan`, `referensi_jra`, `tanggal_usul_musnah`

### 13.3 Daftar Usul Serah (Arsip Statis)
* **Fungsi:** Menampung daftar berkas yang telah habis masa retensinya namun memiliki nilai sejarah atau hukum jangka panjang untuk diserahkan pengelolaannya ke pihak ANRI (Arsip Nasional) atau lembaga kearsipan daerah.
* **Atribut Bidang Data (Field):**
  * `id_arsip`, `lembaga_tujuan_penyerahan`, `tanggal_usul_serah`

### 13.4 Alur Persetujuan Penyusutan Berjenjang
Proses eksekusi penyusutan mutlak memerlukan otorisasi digital bertingkat:
`Dibuat oleh Petugas Pengolah` ──► `Diverifikasi oleh Admin Arsip` ──► `Disetujui Akhir oleh Pimpinan`

---

## 14. Modul QR Verification

Setiap berkas dokumen dinamis, hasil alih media, maupun dokumen lembar Berita Acara yang diterbitkan oleh sistem SIADI akan disematkan sebuah **Kode QR Unik**.
* Apabila kode QR tersebut dipindai menggunakan perangkat kamera handphone atau aplikasi validator eksternal, maka sistem akan mengarahkan ke halaman publik verifikasi resmi SIADI.
* **Informasi Publik yang Ditampilkan:**
  * Nomor Resmi Arsip / Berita Acara.
  * Judul Dokumen yang terekam resmi di basis data.
  * Status Validitas Berkas saat ini.
  * Nilai *Cryptographic Hash File* (SHA-256) untuk dicocokkan kesamaan berkas digitalnya secara mandiri oleh publik guna menangkal pemalsuan dokumen.

---

## 15. Modul Audit Trail

### 15.1 Cakupan Aktivitas yang Dicatat (Log Audit)
Sistem mencatat secara mendetail setiap aktivitas mutasi data dalam basis data, meliputi:
* Aktivitas Autentikasi (`Login`, `Logout`, kegagalan login).
* Aktivitas Manipulasi File (`Upload Berkas`, `Download Berkas`, membuka tinjauan preview).
* Aktivitas Mutasi Data (`Edit Metadata`, `Hapus Dokumen`, `Pemberian Approval / Verifikasi`).

### 15.2 Ketentuan Teknis Pengamanan Audit Trail
* **Immutable Log:** Catatan log transaksi audit bersifat *read-only*. Data tidak dapat dihapus (*no deletion allow*) dan tidak dapat dimodifikasi (*no update allow*) oleh pengguna manapun termasuk akun tingkatan Super Admin.
* **Permanent Storage:** Log disimpan secara kronologis permanen di dalam tabel terpisah demi kepatuhan forensik digital.

---

## 16. Modul Dashboard & Analitik

### 16.1 Dashboard Pimpinan (Executive Summary Dashboard)
Menampilkan statistik agregat strategis instansi melalui widget visual:
* Widget Total Keseluruhan Koleksi Arsip Digital.
* Grafik Proporsi Status Arsip (Persentase jumlah arsip Aktif, Inaktif, Vital, dan Permanen).
* Tren volume pertambahan dokumen bulanan.
* Indikator antrean berkas yang memerlukan tanda tangan elektronik (TTE) atau keputusan pimpinan.

### 16.2 Dashboard Admin Arsip (Operational Dashboard)
Menampilkan antrean kerja teknis operasional harian:
* Jumlah dokumen baru masuk hari ini yang dikirim unit kerja.
* Widget Jumlah Berkas Alih Media dalam antrean proses *Quality Control* (QC).
* Jumlah Pengajuan Verifikasi Surat Masuk/Keluar.
* Indikator pengingat daftar arsip yang memasuki waktu kedaluwarsa masa retensi (JRA) untuk segera diusulkan proses penyusutannya.

---

## 17. Notifikasi

Sistem menyediakan fitur notifikasi dua jalur untuk memastikan respons cepat pengguna terhadap perubahan status berkas.
* **Media Pengiriman:**
  * **In-App Notification:** Notifikasi langsung yang muncul pada pojok atas antarmuka web SIADI.
  * **Email Notification:** Pengiriman ringkasan pesan formal ke alamat email pengguna terdaftar menggunakan protokol SMTP.
* **Pemicu Notifikasi (Trigger Events):**
  * Penerimaan Berkas Arsip Baru di Unit Kerja terkait.
  * Penerimaan Instruksi Disposisi Baru dari Atasan.
  * Peringatan Sistem bahwa Masa Retensi Arsip tertentu akan segera habis (H-30 hari kalender).
  * Masuknya Permintaan Peminjaman Hak Akses Dokumen dari pengguna lain.

---

## 18. Pelaporan

Aplikasi menyediakan modul pembuatan laporan terperinci untuk kebutuhan audit kearsipan tahunan dengan opsi ekspor data ke format **PDF** (untuk dokumen siap cetak resmi) dan **Excel / XLSX** (untuk kebutuhan analisis olah data mandiri).

### 18.1 Jenis Laporan yang Tersedia
* **Laporan Inventarisasi Arsip:** Rekapitulasi volume arsip yang terbagi berdasarkan klaster Unit Kerja, Kode Klasifikasi, Tahun Penerbitan, dan Status Aktif/Inaktif.
* **Laporan Kinerja Alih Media:** Statistik performa pemrosesan digitalisasi, mencakup jumlah file terscan, dokumen lolos uji QC, dan tingkat kegagalan revisi data berkas.
* **Laporan Rekapitulasi Penyusutan:** Daftar berkas yang telah berstatus musnah secara hukum, dokumen yang dipindahkan status menjadi permanen, serta berkas antrean yang menunggu verifikasi penyusutan.

---

## 19. Non-Functional Requirements (NFR)

### 19.1 Security
* **Transport Encryption:** Akses jaringan wajib menggunakan protokol enkripsi aman berbasis **HTTPS Only** dilengkapi konfigurasi SSL/TLS versi terbaru.
* **Access Control:** Pembatasan fungsionalitas menggunakan kendali akses berbasis peran rigorous via **RBAC (Role-Based Access Control)**.
* **Vulnerability Defenses:** Kerangka kerja aplikasi wajib mengaktifkan modul bawaan proteksi serangan siber berupa *CSRF Protection*, *XSS Filter Protection*, dan *SQL Injection Protection* menggunakan sistem ORM/Query Builder bawaan framework.

### 19.2 Performance
* **Response Time API:** Waktu tunggu respons pemuatan halaman standar aplikasi rata-rata di bawah 3 detik pada kondisi beban kerja normal.
* **Search Performance:** Durasi proses pencarian kata kunci pada Meilisearch wajib di bawah 1 detik untuk menghasilkan luaran data terindeks.
* **High-Throughput Upload:** Infrastruktur mampu melayani proses unggahan file berukuran besar hingga batas 100 MB secara lancar tanpa mengalami *timeout drop connection*.

### 19.3 Scalability
* **Active Concurrent Users:** Arsitektur mampu menangani operasi bersamaan dari 100+ pengguna aktif secara simultan tanpa penurunan performa sistem.
* **Data Volume:** Basis data dan sistem pencarian dirancang siap menampung serta mengindeks hingga volume skala 1 Juta Dokumen Arsip Digital.
* **Multi-Tenancy Layout:** Siap dikonfigurasi secara skalabel mendukung operasional multi unit kerja berstruktur kompleks di internal pemerintahan.

### 19.4 Backup & Disaster Recovery
* **Backup Harian:** Pencadangan data otomatis terhadap basis data transaksional (PostgreSQL) dilakukan setiap hari pada jam operasional terendah.
* **Backup Mingguan:** Pencadangan berkas fisik digital (MinIO/NAS storage block) dilakukan secara berkala seminggu sekali ke peladen cadangan eksternal terpisah.
* **Automated Restore Testing:** Penyediaan prosedur pemulihan data berkala yang teruji untuk meminimalkan *Recovery Point Objective* (RPO).

### 19.5 Availability
* **Target Uptime:** Sistem menjamin tingkat ketersediaan layanan operasional aplikasi (*SLA Target*) sebesar **99%** dalam kurun waktu satu tahun berjalan (di luar jadwal pemeliharaan terencana).

---

## 20. Arsitektur Integrasi

* **Optical Character Recognition (OCR):** Terintegrasi secara internal dengan pustaka **Tesseract OCR Engine** yang dipasang pada level sistem operasi peladen aplikasi.
* **Penyimpanan Berkas Digital (Storage System):** Mendukung fleksibilitas integrasi dengan abstraksi *driver system* filesystem Laravel untuk disimpan ke dalam *Local Storage Peladen*, Object Storage berbasis protokol S3 (**MinIO Storage**), maupun jaringan penyimpanan area lokal (**NAS - Network Attached Storage**).
* **Search Indexing Engine:** Sinkronisasi otomatis mutasi model data PostgreSQL ke indeks mesin pencari eksternal memanfaatkan platform **Meilisearch**.
* **Tanda Tangan Elektronik (TTE):** Arsitektur sistem dirancang siap untuk diintegrasikan pada pengembangan tahap selanjutnya dengan sistem **BSrE (Balai Sertifikasi Elektronik)** milik BSSN untuk kebutuhan keabsahan hukum sertifikat TTE digital pemerintah.

---

## 21. KPI Sukses (Tahun Pertama)

Keberhasilan implementasi aplikasi SIADI pada tahun pertama dinilai menggunakan parameter indikator kinerja utama berikut:
* **100% Unit Kerja Terdaftar:** Seluruh unit organisasi struktural di dalam instansi telah mengadopsi, memiliki akun aktif, dan tercatat di master data sistem.
* **80% Arsip Aktif Terdigitalisasi:** Minimal 80 persen dari total dokumen fisik aktif di lingkungan instansi telah dialihmediakan dan masuk ke dalam repositori SIADI.
* **Akselerasi Pencarian Dokumen:** Waktu penemuan kembali dokumen arsip berhasil dipangkas drastis menjadi kurang dari 10 detik per pencarian berkas.
* **Efisiensi Ruang Fisik:** Terjadinya pengurangan volume tumpukan fisik berkas dokumen baru di ruang kerja hingga mencapai 50% melalui gerakan pemanfaatan draf surat digital.

---

## 22. Roadmap Implementasi

Proses pengerjaan dan deployment sistem SIADI dibagi menjadi 6 fase terstruktur dengan durasi total estimasi 6 bulan kalender:

```
┌────────────────────────────────────────────────────────────────────────┐
│ Phase 1: Core Framework, Auth, Master Data, RBAC & Dashboard Setup     │ (1 Bulan)
└───────────────────────────────────┬────────────────────────────────────┘
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│ Phase 2: Modul Arsip Dinamis, Upload Driver & Meilisearch Indexing     │ (1 Bulan)
└───────────────────────────────────┬────────────────────────────────────┘
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│ Phase 3: Surat Masuk, Pembuatan Surat Keluar & Alur Disposisi          │ (1 Bulan)
└───────────────────────────────────┬────────────────────────────────────┘
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│ Phase 4: Integrasi Alih Media, Tesseract OCR Engine & QR Verification  │ (1 Bulan)
└───────────────────────────────────┬────────────────────────────────────┘
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│ Phase 5: Otomatisasi JRA, Penerapan Kebijakan SKKA & Penyusutan Arsip  │ (1 Bulan)
└───────────────────────────────────┬────────────────────────────────────┘
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│ Phase 6: Dashboard Analytics, Engine Reporting & Integrasi API TTE     │ (1 Bulan)
└────────────────────────────────────────────────────────────────────────┘
```

---

## 23. Komposisi Teknologi (Tech Stack)

Aplikasi dibangun menggunakan teknologi modern dengan stabilitas tinggi serta dukungan jangka panjang (*Enterprise Grade Stack*):

* **Komponen Backend (Sisi Server):**
  * **Framework Utama:** Laravel 13 (Versi Long Term Support / Stabilitas Terkini)
  * **Asynchronous Process:** Laravel Queue Worker (Mengelola beban antrean konversi file dan ekstraksi OCR).
  * **Search Driver Abstraction:** Laravel Scout.
  * **Access Control Library:** Spatie Laravel-Permission.
* **Komponen Frontend (Antarmuka Pengguna):**
  * **Library Utama:** React 19 (Mengoptimalkan rendering komponen antarmuka yang reaktif).
  * **Bridge Layer:** Inertia.js (Menghubungkan backend routing Laravel dengan frontend React tanpa arsitektur REST API terpisah).
  * **CSS Engine:** Tailwind CSS.
  * **UI Component Library:** ShadCN UI (Menyediakan desain komponen tabel, dialog, form yang modern dan bersih).
* **Database & Penyimpanan Data (Storage & Database Layer):**
  * **Relational Database:** Mysql (Menjamin integritas data relasional metadata kearsipan skala besar).
  * **Object Storage System:** MinIO S3 Compatible Object Storage (Penyimpanan file blob dokumen digital yang andal dan aman).
  * **In-Memory Cache & Queue Session:** Redis Cache Server.
* **Mesin Eksternal Independen (External Infrastructure Engines):**
  * **Full-Text Search Engine:** Meilisearch (Aman, cepat, dan hemat resource memori).
  * **OCR Engine Extractor:** Tesseract OCR.
* **Mekanisme Deployment & Server Environment:**
  * **Personal Computer:** Linux Server
  * **Sistem Operasi Server:** Ubuntu Server 24.04 LTS.
  * **Reverse Proxy & Web Server Host:** Nginx Engine.
  * **Runtime Engine:** PHP 8.5 (Dilengkapi extension OPcache untuk mendongkrak performa eksekusi kode).
  * **Process Monitor Control:** Supervisor (Memastikan daemon Laravel Queue Worker dan Meilisearch berjalan terus menerus secara otomatis).