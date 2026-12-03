**PRODUCT REQUIREMENTS DOCUMENT (PRD)**

**SARI – SISTEM ARSIP INTERNAL**

**Penyempurnaan dan Pengembangan Fitur Aplikasi**

**PENDAHULUAN**

1.  **Ringkasan Eksekutif**

SARI merupakan system informasi kearsipan dinamis berbasis web yang mendukung seluruh siklus hidup arsip yang digunakan untuk membantu pencatatan, pemberkasan, penyimpanan, digitalisasi, pengamanan, peminjaman, dan pelaporan arsip hingga penyusutan dilingkungan kankemenag kabupaten lebak.

Fitur utama mencakup:

1.  Pemberkasan arsip dengan struktur Berkas + Isi Berkas

2.  Penandaan Arsip Vital dan Arsip Terjaga dalam satu registrasi

3.  Pemindahan Arsip Aktif menjadi Arsip Inaktif

4.  Penyusutan (penilaian, pemusnahan, atau penyerahan sebagai arsip statis)

5.  Generate otomatis daftar dan berita acara sesuai standar kearsipan

<!-- -->

2.  **Tujuan Aplikasi**

Tujuan :

1.  Menyediakan pencatatan dan pemberkasan arsip yang tertib dan sesuai peraturan.

2.  Menghasilkan Daftar Berkas Arsip dan Daftar Isi Berkas secara otomatis.

3.  Mengelola Arsip Vital dan Arsip Terjaga sesuai KMA 609/2024.

4.  Memfasilitasi pemindahan arsip aktif ke inaktif.

5.  Melaksanakan penyusutan arsip secara akuntabel.

6.  Mendukung implementasi GNSTA

<!-- -->

3.  **Dasar Hukum Aplikasi**

Dasar hukum aplikasi :

1.  Undang-Undang Nomor 43 Tahun 2009 tentang Kearsipan.

2.  Peraturan Pemerintah Nomor 28 Tahun 2012 tentang Pelaksanaan Undang-Undang Nomor 43 Tahun 2009 tentang Kearsipan.

3.  Peraturan Arsip Nasional Republik Indonesia Nomor 6 Tahun 2021 tentang Pengelolaan Arsip Elektronik.

4.  KMA Nomor 609 Tahun 2024 tentang Pedoman Pengelolaan Arsip Vital dan Arsip Terjaga pada Kementerian Agama.

5.  KMA Nomor 808 Tahun 2024 tentang Pedoman Pelaksanaan Alih Media Arsip.

6.  KMA Nomor 727 Tahun 2024 tentang Pedoman Gerakan Nasional Sadar dan Tertib Arsip pada Kementerian Agama.

7.  KMA Nomor 120 Tahun 2013 tentang Jadwal Retensi Arsip Fasilitatif dan Substantif di Lingkungan Kementerian Agama.

<!-- -->

4.  **Struktur Menu Saat ini**

Pengembangan harus mempertahankan kelompok menu berikut.

> **A. Arsip Dinamis**

1.  Semua Arsip.

2.  Arsip Aktif.

3.  Arsip Inaktif.

> **B. KMA 609 Tahun 2024**

1.  Arsip Vital.

2.  Persetujuan.

3.  Arsip Terjaga.

> **C. Alih Media**

1.  Registrasi.

2.  OCR Results.

> **D. Surat Menyurat**

1.  Dashboard Surat.

2.  Surat Masuk.

3.  Surat Keluar.

4.  Disposisi.

5.  Agenda Surat Masuk.

6.  Agenda Surat Keluar.

> **E. Peminjaman dan Penyusutan**

1.  Peminjaman Arsip.

2.  Usulan Penyusutan.

> **F. Laporan dan Export**

1.  Dashboard Laporan.

> **G. Master Data**

1.  Unit Kerja.

2.  Jabatan.

3.  Klasifikasi Arsip.

4.  JRA.

5.  Import JRA.

6.  SKKAAD.

7.  Tag Arsip.

8.  Lokasi Penyimpanan.

> **H. Monitoring**

- Aktivitas User.

- Riwayat Login.

- Audit Trail.

5.  **Permasalahan yang Harus Disempurnakan**

<!-- -->

1.  Form registrasi arsip masih mewajibkan upload file untuk semua jenis arsip.

2.  Form registrasi baru menyediakan pilihan pendaftaran arsip vital.

3.  Belum ada mekanisme pendaftaran arsip terjaga melalui formulir utama.

4.  Pemberkasan dan pendaftaran kategori khusus masih berpotensi menimbulkan penginputan data berulang.

5.  Relasi antara berkas dan item arsip perlu diperjelas.

6.  Sistem perlu menghasilkan Daftar Berkas dan Daftar Isi Berkas secara otomatis.

7.  Proses verifikasi arsip vital dan terjaga harus terintegrasi.

8.  Proses alih media perlu dilengkapi pencatatan autentikasi, daftar alih media, dan berita acara.

9.  Pengamanan dokumen dan akses pengguna perlu disesuaikan dengan klasifikasi keamanan arsip.

<!-- -->

6.  **Pengembangan Utama**

Pengembangan mencakup:

1.  Penyempurnaan formulir Registrasi Arsip.

2.  Penerapan satu pintu pencatatan arsip.

3.  Pengelompokan berkas dan isi berkas arsip.

4.  Pendaftaran Arsip Vital.

5.  Pendaftaran Arsip Terjaga.

6.  Pengaturan kewajiban upload dokumen.

7.  Verifikasi dan persetujuan kategori khusus.

8.  Pembuatan daftar berkas dan daftar isi berkas.

9.  Penyempurnaan Alih Media.

10. Penyempurnaan Peminjaman Arsip.

11. Penyempurnaan Retensi dan Penyusutan.

12. Penyempurnaan Laporan dan Export.

13. Penyempurnaan hak akses dan audit trail.

<!-- -->

7.  **Ruang lingkup**

<!-- -->

1.  Pemberkasan Arsip (Berkas + Isi Berkas)

2.  Pengelolaan Arsip Vital & Terjaga

3.  Alih Media

4.  Pemindahan Arsip Aktif → Inaktif

5.  Penyusutan Arsip (Penilaian, Pemusnahan, Penyerahan Statis)

6.  Generate Daftar dan Berita Acara

7.  Dashboard & Pelaporan

8.  Audit Trail dan Keamanan

9.  **Di Luar Ruang Lingkup**

Pengembangan ini tidak dimaksudkan untuk:

1.  Menggantikan aplikasi SRIKANDI.

2.  Menggantikan proses tanda tangan elektronik resmi.

3.  Menjadi aplikasi utama pembuatan naskah dinas elektronik.

4.  Melakukan pemusnahan arsip secara otomatis.

5.  Menetapkan arsip vital atau arsip terjaga hanya berdasarkan pilihan operator.

6.  Mengubah atau menghapus data arsip lama tanpa proses migrasi dan pengamanan.

**RANCANGAN MENU DAN FITUR**

**1. Modul Arsip Dinamis**

**A. Menu Semua Arsip**

Berfungsi untuk menampilkan seluruh arsip yang telah diregistrasi dalam SARI.

Fitur:

- Tambah berkas Arsip.

- Melihat detail arsip.

- Mengubah data sesuai kewenangan.

- Pencarian arsip.

- Filter berdasarkan unit kerja.

- Filter berdasarkan tahun arsip.

- Filter berdasarkan klasifikasi.

- Filter berdasarkan kategori arsip.

- Filter berdasarkan status aktif/inaktif.

- Cetak daftar arsip.

- Export Excel dan PDF.

Kolom tabel:

1.  No

2.  Kode Klasifikasi

3.  Nomor Berkas

4.  Nama Berkas

5.  Nomor Item Arsip

6.  Uraian Informasi Arsip

7.  Jumlah

8.  Tahun

9.  Akhir Retensi Aktif

10. Klasifikasi Keamanan

11. Lokasi Simpan

12. Unit Pengolah

13. Aksi

**B. Menu Arsip Aktif / Pemberkasan Arsip**

Menampilkan arsip dengan frekuensi penggunaan tinggi dan/atau terus-menerus.

Terdapat sub menu yaitu

- Menu Daftar berkas

- Menu Daftar isi berkas

Fitur single Registrasion :

- Form tunggal untuk membuat Berkas.

- Penambahan Isi Berkas (item dokumen) di dalam berkas.

- Flag: Arsip Vital (Ya/Tidak) dan Arsip Terjaga (Ya/Tidak).

- Jika Vital → muncul field tambahan (Metode Pelindungan, Lokasi Khusus, dll.).

- Sistem otomatis menghasilkan:

- Daftar Berkas Arsip

- Daftar Isi Berkas

- Daftar Arsip Vital (jika ditandai)

**Fitur daftar berkas** :

- Melihat arsip aktif.

- Menambah berkas arsip.

- Mencari arsip.

- Mengelompokkan arsip dalam berkas.

- Melihat lokasi fisik.

- Melihat relasi item arsip.

- Memantau retensi aktif.

- Cetak/unduh excel

Kolom table daftar berkas :

1.  Nomor

2.  Kode Klasifikasi

3.  Nomor Berkas

4.  Nama Berkas

5.  Kurun Waktu

6.  Akhir retensi aktif

7.  Jumlah

8.  Unit Pengolah

9.  Lokasi Simpan

10. Klasifikasi keamananan Arsip

11. Aksi

**Fitur daftar isi berkas** :

- Melihat arsip aktif.

- Menambah isi berkas arsip.

- Mencari arsip.

- Mengelompokkan arsip dalam berkas.

- Melihat lokasi fisik.

- Melihat relasi item arsip.

- Memantau retensi aktif.

- Cetak/unduh excel

Kolom table daftar isi berkas :

1.  No

2.  Kode Klasifikasi

3.  Nomor Berkas

4.  Nama Berkas

5.  Nomor Item Arsip

6.  Uraian Informasi Arsip

7.  Tahun

8.  Jumlah

9.  Klasifikasi keamananan Arsip

10. Aksi

**C. Menu Arsip Inaktif**

Menampilkan arsip yang frekuensi penggunaannya telah menurun dan arsip yang sudah habis masa aktif nya sesuai JRA yang telah disusun, masuk kedalam daftar arsip inaktif

Fitur:

- Notifikasi berdasarkan Jadwal Retensi Arsip (JRA).

- Usulan pemindahan oleh Unit Pengolah.

- Verifikasi Unit Kearsipan.

- Generate Berita Acara Pemindahan Arsip Inaktif + lampiran daftar.

- Update status menjadi Inaktif dan pindah lokasi simpan.

- Melihat arsip inaktif.

- Pencatatan pemindahan dari unit pengolah.

- Penataan arsip inaktif.

- Pencatatan lokasi penyimpanan.

- Pencarian arsip.

- Cetak daftar arsip inaktif.

- Cetak berita acara pemindahan arsip inaktif

- Monitoring retensi inaktif.

Kolom table arsip inaktif

1.  Nomor

2.  Kode Klasifikasi

3.  Nomor Berkas

4.  Nama Berkas

5.  Kurun Waktu

6.  Akhir retensi aktif

7.  Akhir retensi inaktif

8.  Jumlah

9.  Unit Pengolah

10. Lokasi Simpan

11. Klasifikasi keamananan Arsip

12. Aksi

**D. Menu Arsip Vital**

1.  Monitoring dan pelaporan khusus.

2.  Daftar Arsip Vital otomatis.

3.  Pelaporan dan penyerahan Arsip Terjaga.

**E. Menu Alih Media**

1.  Pencatatan proses alih media.

2.  Generate Berita Acara Alih Media + daftar arsip yang dialih mediakan.

3.  metadata + autentikasi.

**F. Menu Penyusutan**

Tahapan penyusutan:

1.  Penilaian Arsip (berdasarkan JRA)

2.  Penyusunan Daftar Arsip yang akan dimusnahkan / diserahkan

3.  Persetujuan Tim Penilai / Pimpinan

4.  Generate Berita Acara (Pemusnahan atau Serah Terima Arsip Statis)

5.  Pelaksanaan dan update status di sistem (Musnah / Statis)

**ALUR KERJA (WORKFLOW) DAN FORM REGISTRASI ARSIP**

1.  **Arsip Aktif**

Sistem menyediakan fitur:

1.  Tambah Berkas Baru.

2.  Cetak nama berkas

> Alur kerja

- Petugas Pencatat membuka menu “Tambah Berkas”

- Mengisi identitas berkas, form nya terdiri dari :

<table>
<colgroup>
<col style="width: 34%" />
<col style="width: 65%" />
</colgroup>
<thead>
<tr class="header">
<th><strong>Form</strong></th>
<th><strong>Ketentuan</strong></th>
</tr>
</thead>
<tbody>
<tr class="odd">
<td>Nomor Berkas</td>
<td>Otomatis</td>
</tr>
<tr class="even">
<td>Kode Klasifikasi</td>
<td>Pilihan</td>
</tr>
<tr class="odd">
<td>Jenis Arsip</td>
<td>Pilihan</td>
</tr>
<tr class="even">
<td>Nama Berkas</td>
<td>Wajib</td>
</tr>
<tr class="odd">
<td>Kurun Waktu</td>
<td>Tahun pembuatan</td>
</tr>
<tr class="even">
<td>Akhir retensi aktif</td>
<td>Otomatis</td>
</tr>
<tr class="odd">
<td>Jumlah</td>
<td>Otomatis mengikuti jumlah isi berkas</td>
</tr>
<tr class="even">
<td>Unit Pengolah</td>
<td>Otomatis/pilihan sesuai hak akses</td>
</tr>
<tr class="odd">
<td>Lokasi Simpan</td>
<td>: Pilihan</td>
</tr>
<tr class="even">
<td>*Nomor Rak</td>
<td>Wajib</td>
</tr>
<tr class="odd">
<td>*Nomor Boks</td>
<td>Wajib</td>
</tr>
<tr class="even">
<td>Kategori Arsip</td>
<td>Pilihan (Vital, Terjaga) jika tidak di pilih otomatis biasa</td>
</tr>
<tr class="odd">
<td><ul>
<li><p>Jika pilihan Vital/terjaga</p></li>
</ul></td>
<td>Ada pertanyaan tambahan</td>
</tr>
<tr class="even">
<td>*Media simpan</td>
<td>pilihan</td>
</tr>
<tr class="odd">
<td>*Metode pelindungan</td>
<td>pilihan</td>
</tr>
<tr class="even">
<td>*Lokasi simpan khusus</td>
<td>(jika vital)</td>
</tr>
<tr class="odd">
<td>Nasib Akhir</td>
<td>Otomatis mengikuti jenis arsip</td>
</tr>
</tbody>
</table>

> Fitur Cetak : hasil cetak untuk label di box arsip. nama berkas memuat form :  
> \* Unit Pengolah
>
> \* Tahun
>
> \* Klasifikasi
>
> \* Nama Berkas
>
> \* Nomor Boks
>
> \* Nomor Berkas
>
> \* Lokasi Simpan
>
> CONTOH LABEL :
>
> <img src="media/media/image1.png" style="width:2.04021in;height:2.72295in" />

- Menyimpan data (system generate nomor berkas)

- Menghasilkan daftar berkas

Ketentuan:

- Default sesuai JRA Arsip

- Tingkat keamanan mengambil data dari Master SKKAAD

- Data lokasi diambil dari Master Lokasi Penyimpanan.

- Sistem harus memungkinkan pencatatan lokasi asli dan lokasi salinan/back-up secara terpisah untuk arsip vital.

- Jika vital masuk ke daftar arsip vital

2.  **Daftar Isi Berkas**

- Petugas Pencatat membuka menu “Tambah Isi Berkas”

- memilih berkas yang sudah ada, sistem menghubungkan item baru dengan nomor berkas induk.

- Satu berkas dapat memiliki banyak item arsip.

- Mengisi form isi berkas, dengan isian

| **Form**               | **Ketentuan**                                                                                         |
|------------------------|-------------------------------------------------------------------------------------------------------|
| Nomor berkas           | Otomatis (relasi ke berkas)                                                                           |
| No item                | Otomatis (urutan dalam berkas)                                                                        |
| Uraian Informasi Arsip | Wajib (isi informasi dokumen)                                                                         |
| Tanggal naskah         | Wajib                                                                                                 |
| Jumlah                 | Wajib                                                                                                 |
| Satuan                 | Pilihan                                                                                               |
| Tingkat keamanan       | Pilihan                                                                                               |
| Tingkat perkembangan   | Pilihan (Salinan,asli)                                                                                |
| Upload file            | Jika kategori arsip Vital/terjaga maka wajib upload, kategori arsip Biasa Opsional (hasil alih media) |

- Simpan data menghasilkan daftar isi berkas

Ketentuan upload:

1.  Arsip Biasa: tidak wajib upload.

2.  Arsip Vital: wajib upload.

3.  Arsip Terjaga: wajib upload.

4.  Arsip biasa dapat disimpan tanpa lampiran.

5.  Arsip vital wajib memiliki minimal satu salinan digital pada setiap item yang didaftarkan sebagai arsip vital.

6.  Arsip terjaga wajib memiliki minimal satu salinan digital pada setiap item yang didaftarkan sebagai arsip terjaga.

7.  Satu item dapat memiliki beberapa lampiran.

8.  Lampiran dapat berupa PDF, TIFF, JPEG, GIF atau format lain yang diizinkan Admin sesuai ketentuan teknis.

<!-- -->

3.  **Arsip Inaktif**

- System menampilkan berkas arsip yang sudah habis masa retensi aktifnya

- Petugas/unit pengolah memilih berkas yang akan dipindahkan ( bisa multi select)

- Sistem menampilkan draft "Daftar Arsip yang Dipindahkan"

- Unit Pengolah/petugas verifikasi & ajukan

- Unit Kearsipan/admin melakukan pemeriksaan fisik/digital & verifikasi data, Jika sesuai → admin/Unit Kearsipan setujui

- Pimpinan Unit Pengolah & Unit Kearsipan melakukan Approval

- Sistem generate:

\- Berita Acara Pemindahan Arsip Inaktif

\- Lampiran Daftar Arsip yang Dipindahkan

- Setelah ditandatangani (basah/elektronik):

- Status Berkas berubah menjadi "Inaktif"

- Lokasi Simpan diperbarui

- Riwayat pemindahan tercatat

Format berita acara

**<u>BERITA ACARA PEMINDAHAN ARSIP</u>**

Nomor :

Pada hari ini tanggal …………. Bulan ........... tahun ............. kami yang bertanda tangan dibawah ini,

Nama :

Jabatan :

Nip :

Bertindak atas nama unit pengolah ..........

Yang selanjutnya disebut pihak kesatu.

Nama :

Jabatan :

Nip :

Dalam hal ini bertindak atas nama dan untuk pusat penyimpanan arsip yang selanjutnya disebut pihak kedua.

Menyatakan telah mengadakan serah terima arsip-arsip yang dipindahkan seperti tercantum dalam daftar terlampir untuk disimpan di pusat penyimpanan arsip.

Diterima tanggal .... Lebak, ..........

PIHAK KEDUA PIHAK KESATU

Ketua Unit Kearsipan/ Kepala Unit Pengolah/

Kasubag TU Kepala Seksi

............................ .........................

4.  **Arsip Vital**

> Form Arsip Vital hanya ditampilkan apabila operator memilih kategori Arsip Vital.
>
> Form harus mengacu pada contoh Pendataan/Survei Arsip Vital dan format Daftar Arsip Vital dalam Lampiran KMA 609 Tahun 2024.
>
> Pengelolaan arsip vital asli tetap mengacu pada tanggung jawab Unit Pengolah, sedangkan pengelolaan salinan atau back-up mengacu pada Unit Kearsipan.

**Penilaian Arsip Vital**

> Sistem menghasilkan DAV secara otomatis berdasarkan data yang sudah diverifikasi dan disahkan.

Kolom keluaran mengikuti Lampiran KMA 609:

1.  Nomor.

2.  Jenis/Series Arsip dan Uraian Item Series Arsip.

3.  Media Simpan Rekam Arsip.

4.  Media Simpan.

5.  Volume.

6.  Kurun Waktu.

7.  Jangka Simpan.

8.  Status Hukum.

9.  Lokasi Simpan.

10. Metode Pelindung.

11. Keterangan.

<!-- -->

5.  **Usulan Penyusutan**

    - Sistem menandai arsip inaktif yang sudah habis retensi (berdasarkan JRA)

    - Unit Kearsipan membuat usulan penyusutan

    - Sistem menyusun "Daftar Arsip yang Akan Dinilai"

    - Tim Penilai Arsip (ditunjuk) melakukan penilaian nilai guna

    - Hasil penilaian:

    - Musnah

    - Permanen (menjadi calon Arsip Statis)

    - Diperpanjang retensinya

    - Hasil penilaian diinput ke system
