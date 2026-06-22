# Panduan Aplikasi SARI (Sistem Arsip Informasi)

## Daftar Isi

1. [Tentang Aplikasi](#1-tentang-aplikasi)
2. [Login & Autentikasi](#2-login--autentikasi)
3. [Dashboard](#3-dashboard)
4. [Master Data](#4-master-data)
5. [Arsip Dinamis](#5-arsip-dinamis)
6. [KMA 609 Tahun 2024](#6-kma-609-tahun-2024)
7. [Alih Media](#7-alih-media)
8. [Surat Menyurat](#8-surat-menyurat)
9. [Peminjaman](#9-peminjaman)
10. [Penyusutan](#10-penyusutan)
11. [Laporan & Export](#11-laporan--export)
12. [Sistem](#12-sistem)
13. [Workflow Peran](#13-workflow-peran)

---

## 1. Tentang Aplikasi

**SARI** (Sistem Arsip Informasi) adalah aplikasi manajemen arsip untuk **Kantor Kementerian Agama Kabupaten Lebak**. Aplikasi ini mengelola seluruh siklus hidup arsip mulai dari penciptaan, penggunaan, pemeliharaan, hingga penyusutan.

### Teknologi
- Backend: Laravel 12, PHP 8.2
- Frontend: React 19, Inertia.js v2, Tailwind CSS v4
- Database: MySQL
- QR Code: chillerlan/php-qrcode
- PDF: Dompdf
- Excel: OpenSpout

### Peran Pengguna (Roles)
| Peran | Deskripsi |
|-------|-----------|
| **Super Admin** | Akses penuh ke seluruh fitur, termasuk manajemen pengguna, role, pengaturan sistem, backup/restore |
| **Admin Arsip** | Mengelola seluruh data kearsipan, verifikasi, approve, pengaturan master data |
| **Pimpinan** | Dashboard eksekutif, laporan, monitoring, menyetujui peminjaman & penyusutan |
| **Petugas Pengolah** | Input data arsip, peminjaman, digitalisasi, registrasi arsip vital/terjaga |

---

## 2. Login & Autentikasi

### Halaman Login
- URL: `/` (root)
- Memasukkan email dan password
- Centang "Ingat Saya" untuk session lebih lama

### Fitur Autentikasi
- Login dengan email & password
- Logout dari menu profil (pojok kanan atas)
- Lupa password (reset via email)
- Verifikasi email (jika diaktifkan)
- Rate limiting: 200 request per IP + 5 percobaan per email per menit

### Halaman yang Dapat Diakses Tanpa Login
- **Halaman Verifikasi Arsip Publik**: `{url}/arsip/{nomor_arsip}` — untuk verifikasi keaslian arsip via QR Code

---

## 3. Dashboard

### 3.1 Dashboard Utama (`/admin/dashboard`)
**Akses**: Semua peran

Menampilkan:
- Statistik arsip (total, aktif, inaktif, vital, permanen, musnah)
- Statistik peminjaman (menunggu, dipinjam, terlambat, dikembalikan hari ini)
- Statistik digitalisasi
- Statistik surat masuk/keluar
- Grafik arsip per tahun (chart)
- Arsip terbaru
- Peminjaman terbaru
- Notifikasi aktivitas terkini

### 3.2 Dashboard Pimpinan (`/admin/dashboard/pimpinan`)
**Akses**: super_admin, admin_arsip, pimpinan

Menampilkan:
- Ringkasan eksekutif seluruh arsip
- Grafik dan chart untuk monitoring kinerja
- Statistik penyusutan

### 3.3 Dashboard Arsip (`/admin/dashboard/arsip`)
**Akses**: super_admin, admin_arsip, pimpinan

Menampilkan:
- Analisis mendalam data kearsipan
- Distribusi arsip per unit
- Statistik retensi

---

## 4. Master Data

Master data adalah data referensi yang digunakan di seluruh aplikasi.

### 4.1 Unit Kerja (`/admin/units`)
**Akses**: super_admin, admin_arsip

Mengelola unit/bagian di lingkungan Kemenag Lebak.
- **Fitur**: Lihat, Tambah, Edit, Hapus
- **Field**: Kode Unit, Nama Unit, Status
- **Catatan**: Unit yang dinonaktifkan tidak muncul di form pemilihan

### 4.2 Jabatan (`/admin/positions`)
**Akses**: super_admin, admin_arsip

Mengelola daftar jabatan struktural/fungsional.
- **Fitur**: Lihat, Tambah, Edit, Hapus

### 4.3 Klasifikasi Arsip (`/admin/classifications`)
**Akses**: super_admin, admin_arsip

Mengelola klasifikasi arsip berdasarkan peraturan yang berlaku.
- **Fitur**: Lihat, Tambah, Edit, Hapus
- **Relasi**: Terhubung dengan JRA (Jadwal Retensi Arsip)

### 4.4 JRA — Jadwal Retensi Arsip (`/admin/retentions`)
**Akses**: super_admin, admin_arsip

Mengelola jadwal retensi arsip.
- **Fitur**: Lihat, Tambah, Edit, Hapus
- **Field**: Klasifikasi, Jenis Arsip, Retensi Aktif (tahun), Retensi Inaktif (tahun), Nasib Akhir (Musnah/Permanen/Dinilai Kembali), Dasar Pertimbangan
- **Catatan**: Nasib Akhir "Musnah" tidak dapat digunakan untuk arsip vital

### 4.5 SKKA — Tingkat Keamanan (`/admin/security-levels`)
**Akses**: super_admin, admin_arsip

Mengelola tingkat keamanan arsip (biasa, terbatas, rahasia, dll).
- **Fitur**: Lihat, Tambah, Edit, Hapus

### 4.6 Tag Arsip (`/admin/tags`)
**Akses**: Semua peran

Mengelola label/tag untuk pengelompokan arsip.
- **Fitur**: Lihat, Tambah, Edit, Hapus

### 4.7 Lokasi Penyimpanan (`/admin/storage-locations`)
**Akses**: Semua peran

Mengelola lokasi fisik penyimpanan arsip.
- **Fitur**: Lihat, Tambah, Edit, Hapus
- **Field**: Ruang, Rak, Box, Map

---

## 5. Arsip Dinamis

### 5.1 Semua Arsip (`/admin/archives`)
**Akses**: Semua peran

Daftar seluruh arsip dengan filter dan pencarian.
- Filter berdasarkan: status, unit, tahun
- Pencarian berdasarkan nomor arsip dan judul
- Statistik ringkas di atas tabel

### 5.2 Arsip Aktif (`/admin/archives/aktif`)
**Akses**: Semua peran

Daftar arsip dengan status Aktif.

### 5.3 Arsip Inaktif (`/admin/archives/inaktif`)
**Akses**: Semua peran

Daftar arsip dengan status Inaktif.

### 5.4 Detail & Manajemen Arsip

**Membuat Arsip Baru** (`/admin/archives/create`):
1. Pilih klasifikasi, unit pengolah, tingkat keamanan
2. Masukkan judul, uraian, tahun, jumlah berkas
3. Pilih lokasi penyimpanan
4. Pilih JRA (retensi)
5. Upload file digital (opsional)
6. Centang "Daftarkan sebagai Arsip Vital" untuk lanjut ke registrasi vital setelah simpan
7. Simpan

**Mengedit Arsip** (`/admin/archives/{id}/edit`):
- Ubah data arsip
- Persetujuan: super_admin, admin_arsip, atau user yang membuat

**Workflow Status Arsip**:

Perubahan status melalui halaman detail arsip:

| Status Awal | Aksi | Status Akhir | Dilakukan Oleh |
|-------------|------|--------------|----------------|
| Draft | Verifikasi | Verification | Petugas Pengolah / Admin |
| Verification | Approve | Active | Admin Arsip |
| Active | Ubah Status | Inactive | Super Admin / Admin Arsip |
| Active | Daftarkan Vital | Vital (via registrasi) | Petugas Pengolah / Admin |
| Sembarang | QR Generate | — | Semua peran |
| Sembarang | Export PDF | — | Semua peran |

**Catatan**: Ubah status ke **Vital** akan ditolak jika JRA arsip memiliki nasib akhir **Musnah** atau arsip belum memiliki JRA.

### 5.5 File Arsip
- Upload file di halaman detail arsip
- Download file
- Hapus file
- Lihat versi file (riwayat perubahan)
- Restore versi sebelumnya

### 5.6 QR Code
- Generate QR Code dari halaman detail
- QR berisi URL publik untuk verifikasi arsip
- Format: `{url}/arsip/{nomor_arsip}`
- Tersedia opsi download/print QR

### 5.7 Export PDF Kartu Arsip
- Export PDF dari halaman detail
- Format: A4 portrait, kop formal Kemenag Lebak
- Berisi QR Code, metadata arsip, file digital, tanda tangan
- Dapat dicetak langsung

### 5.8 Verifikasi Publik
- URL publik dapat diakses tanpa login
- Menampilkan informasi dasar arsip untuk verifikasi keaslian

---

## 6. KMA 609 Tahun 2024

Modul khusus berdasarkan Keputusan Menteri Agama No. 609 Tahun 2024.

### 6.1 Arsip Vital (`/admin/vital-archives`)
**Akses**: super_admin, admin_arsip, pimpinan, petugas_pengolah

Arsip vital adalah arsip yang memiliki nilai guna tinggi dan tidak dapat digantikan jika rusak/hilang.

#### Registrasi Arsip Vital
1. Pilih arsip dari daftar (hanya arsip aktif yang belum memiliki registrasi vital)
2. **Prasyarat**: Arsip harus memiliki JRA dengan nasib akhir **bukan Musnah**
3. Isi data registrasi: nomor urut, jenis item/series, media simpan, volume, kurun waktu, unit pengolah, status hukum, metode pelindungan
4. Simpan → status arsip otomatis berubah menjadi **Vital**

#### Alur Kerja Arsip Vital
1. **Registrasi** → Status: `Draft`
2. **Verifikasi** oleh Admin Arsip (dengan dasar penetapan) → Status: `Terverifikasi`
3. **Perlindungan** — Catat metode pelindungan (duplikasi, dispersal, digitalisasi, asuransi, penyimpanan khusus)
4. **Pemulihan** — Catat prosedur pemulihan
5. **Evaluasi Berkala** — Tetapkan jadwal evaluasi berikutnya

#### Edit Request
- Petugas pengolah yang ingin mengubah data vital harus membuat **edit request**
- Edit request disetujui/ditolak oleh Admin Arsip

#### Export
- Export PDF daftar arsip vital
- Export Excel daftar arsip vital

### 6.2 Arsip Terjaga (`/admin/guarded-archives`)
**Akses**: super_admin, admin_arsip, pimpinan, petugas_pengolah

Arsip terjaga adalah arsip yang memerlukan pengamanan khusus.

#### Registrasi Arsip Terjaga
1. Lengkapi data registrasi
2. Unggah SK Penetapan dan file pendukung
3. Kirim untuk diverifikasi

#### Alur Kerja Arsip Terjaga
1. **Dibuat** → Status: `Draft`
2. **Diserahkan** (Submit) → Status: `Submitted`
3. **Ditetapkan** (Filed) → Status: `Filed`
4. **Laporan** — Buat laporan pengamanan

#### Export
- Export PDF daftar arsip terjaga
- Export Excel daftar arsip terjaga

---

## 7. Alih Media

### 7.1 Digitalisasi (`/admin/digitizations`)
**Akses**: Semua peran

Proses alih media arsip fisik ke format digital.

#### Alur Kerja Digitalisasi
1. **Registrasi** → Pilih arsip, upload file hasil scan
2. **Scan** → Tandai bahwa proses scanning telah selesai
3. **OCR** — Proses Optical Character Recognition (otomatis)
4. **QC** — Quality Control, periksa hasil scan & OCR
5. **QC Approve/Reject** → QC disetujui atau ditolak
6. **Verifikasi** → Admin memverifikasi hasil digitalisasi
7. **Approve** → Final approval, digitalisasi selesai

#### Fitur
- Upload file hasil scan
- Proses OCR otomatis
- Hasil OCR dapat dilihat di menu OCR Results
- Generate laporan digitalisasi (PDF)
- Riwayat lengkap setiap tahap

### 7.2 OCR Results (`/admin/ocr-results`)
**Akses**: Semua peran

Menampilkan hasil proses OCR dari digitalisasi.
- Lihat hasil teks OCR
- Reprocess OCR jika hasil kurang baik
- Download hasil OCR

---

## 8. Surat Menyurat

### 8.1 Surat Masuk (`/admin/incoming-letters`)
**Akses**: Semua peran

Mengelola surat yang diterima.

#### Fitur
- **Buat**: Catat surat masuk (nomor, tanggal, asal, perihal, lampiran, file)
- **Edit/Ubah**: Ubah data surat masuk
- **Verifikasi**: Tandai surat telah diverifikasi
- **Disposisi**: Buat disposisi untuk surat masuk
- **Upload File**: Upload file lampiran surat
- **Download File**: Download file lampiran
- **Export**: PDF dan Excel daftar surat masuk
- **Tanda Terima**: Cetak tanda terima surat

### 8.2 Surat Keluar (`/admin/outgoing-letters`)
**Akses**: Semua peran

Mengelola surat yang dikeluarkan.

#### Fitur
- **Buat**: Catat surat keluar (nomor, tanggal, tujuan, perihal, file)
- **Edit/Ubah**: Ubah data surat keluar
- **Review**: Review sebelum dikirim
- **Approve**: Setujui surat untuk dikirim
- **Sign**: Tandatangani surat
- **Send**: Tandai surat telah dikirim
- **Upload File**: Upload file lampiran
- **Download File**: Download file lampiran
- **Export**: PDF dan Excel daftar surat keluar

### 8.3 Disposisi (`/admin/dispositions`)
**Akses**: Semua peran

Mengelola disposisi surat.

#### Fitur
- **Buat**: Disposisi dari surat masuk
- **Edit/Ubah**: Ubah data disposisi
- **Complete**: Tandai disposisi selesai
- **Cancel**: Batalkan disposisi
- **Download Lampiran**: Download file lampiran disposisi

#### Alur Disposisi
1. Buat disposisi dari surat masuk
2. Tujuan disposisi (unit/jabatan tertentu)
3. Catatan disposisi
4. Selesaikan disposisi setelah tindak lanjut

---

## 9. Peminjaman

### 9.1 Peminjaman Arsip (`/admin/borrows`)
**Akses**: Semua peran

Mengelola peminjaman arsip.

#### Alur Peminjaman
1. **Permintaan** → Petugas/buat permintaan peminjaman
2. **Approve/Reject** → Admin Arsip menyetujui/menolak
3. **Ambil** → Tandai arsip telah diambil peminjam
4. **Kembali** → Tandai arsip telah dikembalikan
5. **Upload Bukti** → Upload bukti pengembalian

#### Fitur
- Buat peminjaman (pilih arsip)
- Cetak surat peminjaman
- Approve massal / Reject massal
- Upload bukti pengembalian
- Laporan peminjaman (PDF export)
- Riwayat peminjaman per arsip
- Notifikasi peminjaman terlambat

---

## 10. Penyusutan

### 10.1 Usulan Penyusutan (`/admin/disposals`)
**Akses**: super_admin, admin_arsip, pimpinan, petugas_pengolah

Mengelola penyusutan arsip (pemusnahan/penyerahan).

#### Alur Penyusutan
1. **Identifikasi** → Pilih arsip inaktif yang memenuhi syarat retensi
2. **Usulan** (Submit) → Kirim usulan untuk direview
3. **Review** → Pimpinan/Admin mereview usulan
4. **Approve/Reject** → Pimpinan menyetujui/menolak
5. **Execute**:
   - **Musnah**: Arsip dihancurkan → Buat berita acara pemusnahan
   - **Serah**: Arsip diserahkan ke lembaga → Buat berita acara serah terima

#### Aturan Penting
- Hanya arsip **Inaktif** yang dapat diusulkan penyusutan
- Arsip **Vital** tidak dapat diusulkan penyusutan
- Masa retensi harus sudah terlampaui (tahun + retensi aktif + retensi inaktif)
- Nasib akhir JRA harus sesuai dengan jenis penyusutan:
  - **Musnah** → JRA nasib akhir harus "Musnah"
  - **Serah** → JRA nasib akhir harus "Permanen"

---

## 11. Laporan & Export

### 11.1 Dashboard Laporan (`/admin/reports`)
**Akses**: Semua peran

Halaman utama modul laporan. Menampilkan:
- Ringkasan laporan yang tersedia
- Laporan tersimpan
- Jadwal laporan otomatis

### 11.2 Generate Laporan (`/admin/reports/generate`)
**Akses**: Semua peran

Membuat laporan baru dengan parameter yang dapat disesuaikan.

#### Jenis Laporan
- Laporan arsip (filter by status, unit, tahun, klasifikasi)
- Laporan peminjaman
- Laporan digitalisasi
- Laporan surat masuk/keluar
- Laporan penyusutan

#### Format Export
- **PDF**: Menggunakan Dompdf, format siap cetak
- **Excel**: Menggunakan OpenSpout (.xlsx)

### 11.3 Laporan Terjadwal
- Buat jadwal laporan otomatis
- Pilih frekuensi (harian, mingguan, bulanan)
- Penerima notifikasi

### 11.4 Template Laporan
- Simpan konfigurasi laporan sebagai template
- Gunakan kembali template untuk laporan serupa

---

## 12. Sistem

### 12.1 Manajemen User (`/admin/users`)
**Akses**: super_admin

Mengelola pengguna aplikasi.
- **Fitur**: Lihat, Tambah, Edit, Hapus, Aktifkan/Nonaktifkan, Reset Password
- **Field**: Nama, Email, Password, Unit, Jabatan, Role, Status Aktif

### 12.2 Manajemen Role (`/admin/roles`)
**Akses**: super_admin

Mengelola role dan permission.
- **Fitur**: Lihat, Tambah, Edit, Hapus
- Setiap role memiliki permission yang dapat diatur
- Built-in roles: super_admin, admin_arsip, pimpinan, petugas_pengolah

### 12.3 Audit Trail (`/admin/audit-logs`)
**Akses**: super_admin, admin_arsip, pimpinan

Mencatat setiap aktivitas di aplikasi.
- **Fitur**: Lihat, Filter (module, action, user, tanggal), Export
- **Hapus log**: Hanya super_admin (bulk delete / delete all)
- Informasi: user, aksi, module, deskripsi, IP address, timestamp

### 12.4 Pengaturan (`/admin/settings`)
**Akses**: super_admin

Pengaturan sistem.
- **Fitur**:
  - Update pengaturan aplikasi (nama, logo, alamat, dll)
  - **Backup Database**: Backup MySQL/SQLite ke storage/app/backups/
  - **Restore Database**: Restore dari file backup
  - **Hapus Backup**: Hapus file backup tertentu
  - **Clear Cache**: Hapus cache aplikasi

### 12.5 Notifikasi
**Akses**: Semua peran

Sistem notifikasi internal.
- Notifikasi untuk berbagai event (peminjaman baru, approval, dll)
- Tandai sudah dibaca
- Tandai semua sudah dibaca

### 12.6 Profile (`/admin/profile`)
**Akses**: Semua peran

Pengaturan profil pengguna.
- Ubah profil (nama, unit, dll)
- Ubah password
- Upload/foto profil
- Hapus foto profil

---

## 13. Workflow Peran

### 13.1 Super Admin

**Akses penuh ke semua fitur**. Tugas utama:

| Modul | Tugas |
|-------|-------|
| Sistem | Kelola user, role, permission |
| Sistem | Backup & restore database |
| Sistem | Clear cache, pengaturan aplikasi |
| Audit | Lihat & hapus log aktivitas |
| Master Data | Kelola seluruh master data |
| Semua Modul | Akses penuh create, read, update, delete |
| Laporan | Generate, export, jadwalkan |

**Workflow sehari-hari**:
1. Login → Dashboard Utama
2. Cek user baru → Buat akun & assign role
3. Cek audit trail → Monitoring aktivitas
4. Backup database secara berkala
5. Kelola pengaturan aplikasi

### 13.2 Admin Arsip

**Akses utama operasional kearsipan**. Tugas utama:

| Modul | Tugas |
|-------|-------|
| Arsip | Verifikasi & approve arsip |
| Arsip Vital | Verifikasi registrasi, approve edit request |
| Digitalisasi | Approve hasil digitalisasi |
| Peminjaman | Approve/reject peminjaman, manage return |
| Surat | Verifikasi surat masuk, approve surat keluar |
| Master Data | Kelola data referensi |
| Laporan | Generate & export laporan |

**Workflow sehari-hari**:
1. Login → Dashboard Utama — cek notifikasi & statistik
2. Cek permintaan peminjaman baru → Approve/reject
3. Verifikasi arsip baru → Approve/reject
4. Cek registrasi arsip vital → Verifikasi
5. Review edit request arsip vital → Approve/reject
6. Cek hasil digitalisasi → QC Approve
7. Generate laporan jika diperlukan

### 13.3 Pimpinan

**Akses monitoring dan persetujuan**. Tugas utama:

| Modul | Tugas |
|-------|-------|
| Dashboard Pimpinan | Monitoring eksekutif |
| Dashboard Arsip | Analisis data kearsipan |
| Penyusutan | Review & approve usulan penyusutan |
| Peminjaman | Approve peminjaman (jika diperlukan) |
| Laporan | Lihat & ekspor laporan |
| Audit Trail | Monitoring aktivitas |

**Workflow sehari-hari**:
1. Login → Dashboard Pimpinan — lihat ringkasan eksekutif
2. Dashboard Arsip — lihat statistik & analisis
3. Cek usulan penyusutan → Review & approve/reject
4. Cek laporan yang dijadwalkan
5. Export laporan untuk rapat/laporan bulanan

### 13.4 Petugas Pengolah

**Akses input data operasional**. Tugas utama:

| Modul | Tugas |
|-------|-------|
| Arsip | Input arsip baru (draft), edit milik sendiri |
| Arsip Vital | Registrasi arsip vital, buat edit request |
| Arsip Terjaga | Registrasi arsip terjaga |
| Digitalisasi | Input digitalisasi, scan, OCR |
| Peminjaman | Buat permintaan peminjaman |
| Surat | Input surat masuk/keluar, disposisi |
| Laporan | Generate laporan sederhana |

**Workflow sehari-hari**:
1. Login → Dashboard Utama
2. Input arsip baru → Simpan sebagai draft
3. Registrasi arsip vital (jika ada arsip bernilai vital)
4. Input surat masuk/keluar
5. Buat permintaan peminjaman jika ada yang perlu pinjam
6. Proses digitalisasi (scan, upload file)
7. Ajukan perubahan data arsip vital via edit request

### 13.5 Diagram Alur Arsip

```
[Draft] → Verifikasi → [Verification] → Approve → [Active]
                                                       ↓
                                              Masa retensi aktif selesai
                                                       ↓
                                                   [Inactive]
                                                       ↓
                                              Masa retensi inaktif selesai
                                                       ↓
                                              Usulan Penyusutan
                                              ↙              ↘
                                        [Musnah]          [Permanen]
                                            ↓                  ↓
                                    Berita Acara        Berita Acara
                                    Pemusnahan          Serah Terima
```

```
[Active] ── Registrasi Vital ──→ [Vital] ── Evaluasi Berkala ──→ Evaluasi
                                     │
                                     ├── Perlindungan (duplikasi, digitalisasi, dll)
                                     ├── Pemulihan (prosedur recovery)
                                     └── Verifikasi berkala
```

---

## Catatan Penting

1. **Arsip Vital Tidak Dapat Dimusnahkan**: Arsip dengan status Vital tidak bisa diusulkan penyusutan. Registrasi sebagai arsip vital juga akan ditolak jika JRA memiliki nasib akhir "Musnah".

2. **File Upload Maksimal**: 100MB per file.

3. **QR Code Verifikasi**: Setiap arsip memiliki QR Code yang berisi URL verifikasi publik. URL dapat diakses tanpa login.

4. **Kurun Waktu Akhir**: Jika tidak diisi, secara otomatis ditampilkan sebagai "Sekarang".

5. **Retensi**: Masa retensi aktif + inaktif dihitung dari tahun arsip untuk menentukan kelayakan penyusutan.

---

*Dokumen ini dibuat secara otomatis dari sistem SARI v1.0*
*Last updated: 21 Juni 2026*
