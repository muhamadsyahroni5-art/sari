# Buku Panduan Pengguna SARI (Sistem Arsip Informasi)

**Kantor Kementerian Agama Kabupaten Lebak**

*Version: 1.0 | Last updated: 22 Juni 2026*

---

## Daftar Isi

1. [Pendahuluan](#1-pendahuluan)
   - 1.1 [Tentang Aplikasi](#11-tentang-aplikasi)
   - 1.2 [Teknologi](#12-teknologi)
   - 1.3 [Peran Pengguna (Roles)](#13-peran-pengguna-roles)
   - 1.4 [Konvensi Ikon](#14-konvensi-ikon)
   - 1.5 [Struktur Navigasi](#15-struktur-navigasi)

2. [Login & Autentikasi](#2-login--autentikasi)
   - 2.1 [Halaman Login](#21-halaman-login)
   - 2.2 [Logout](#22-logout)
   - 2.3 [Lupa Password](#23-lupa-password)
   - 2.4 [Halaman Publik (Tanpa Login)](#24-halaman-publik-tanpa-login)

3. [Dashboard](#3-dashboard)
   - 3.1 [Dashboard Utama](#31-dashboard-utama)
   - 3.2 [Dashboard Pimpinan](#32-dashboard-pimpinan)
   - 3.3 [Dashboard Arsip](#33-dashboard-arsip)

4. [Master Data](#4-master-data)
   - 4.1 [Unit Kerja](#41-unit-kerja)
   - 4.2 [Jabatan](#42-jabatan)
   - 4.3 [Klasifikasi Arsip](#43-klasifikasi-arsip)
   - 4.4 [JRA (Jadwal Retensi Arsip)](#44-jra-jadwal-retensi-arsip)
   - 4.5 [SKKA (Tingkat Keamanan)](#45-skka-tingkat-keamanan)
   - 4.6 [Tag Arsip](#46-tag-arsip)
   - 4.7 [Lokasi Penyimpanan](#47-lokasi-penyimpanan)

5. [Arsip Dinamis](#5-arsip-dinamis)
   - 5.1 [Hak Akses per Role](#51-hak-akses-per-role)
   - 5.2 [Melihat Daftar Arsip](#52-melihat-daftar-arsip)
   - 5.3 [Membuat Arsip Baru](#53-membuat-arsip-baru)
   - 5.4 [Melihat Detail Arsip](#54-melihat-detail-arsip)
   - 5.5 [Mengedit Arsip](#55-mengedit-arsip)
   - 5.6 [Alur Status Arsip](#56-alur-status-arsip)
   - 5.7 [Verifikasi & Approve Arsip](#57-verifikasi--approve-arsip)
   - 5.8 [Upload & Kelola File Arsip](#58-upload--kelola-file-arsip)
   - 5.9 [QR Code Arsip](#59-qr-code-arsip)
   - 5.10 [Export PDF Kartu Arsip](#510-export-pdf-kartu-arsip)
   - 5.11 [Verifikasi Publik Arsip](#511-verifikasi-publik-arsip)
   - 5.12 [Filter & Pencarian](#512-filter--pencarian)

6. [KMA 609 Tahun 2024](#6-kma-609-tahun-2024)
   - 6.1 [Arsip Vital](#61-arsip-vital)
   - 6.2 [Arsip Terjaga](#62-arsip-terjaga)

7. [Alih Media](#7-alih-media)
   - 7.1 [Digitalisasi](#71-digitalisasi)
   - 7.2 [OCR Results](#72-ocr-results)

8. [Surat Menyurat](#8-surat-menyurat)
   - 8.1 [Surat Masuk](#81-surat-masuk)
   - 8.2 [Surat Keluar](#82-surat-keluar)
   - 8.3 [Disposisi](#83-disposisi)

9. [Peminjaman & Penyusutan](#9-peminjaman--penyusutan)
   - 9.1 [Peminjaman Arsip](#91-peminjaman-arsip)
   - 9.2 [Penyusutan](#92-penyusutan)

10. [Laporan & Export](#10-laporan--export)
    - 10.1 [Dashboard Laporan](#101-dashboard-laporan)
    - 10.2 [Generate Laporan](#102-generate-laporan)
    - 10.3 [Laporan Terjadwal](#103-laporan-terjadwal)
    - 10.4 [Template Laporan](#104-template-laporan)

11. [Sistem](#11-sistem)
    - 11.1 [Manajemen User](#111-manajemen-user)
    - 11.2 [Manajemen Role](#112-manajemen-role)
    - 11.3 [Audit Trail](#113-audit-trail)
    - 11.4 [Pengaturan](#114-pengaturan)
    - 11.5 [Notifikasi](#115-notifikasi)
    - 11.6 [Profile](#116-profile)

12. [Workflow Peran](#12-workflow-peran)
    - 12.1 [Super Admin](#121-super-admin)
    - 12.2 [Admin Arsip](#122-admin-arsip)
    - 12.3 [Pimpinan](#123-pimpinan)
    - 12.4 [Petugas Pengolah](#124-petugas-pengolah)

13. [Pemecahan Masalah Umum](#13-pemecahan-masalah-umum)
    - 13.1 [Masalah Login](#131-masalah-login)
    - 13.2 [Masalah Hak Akses](#132-masalah-hak-akses)
    - 13.3 [Masalah Upload File](#133-masalah-upload-file)
    - 13.4 [Masalah Tampilan](#134-masalah-tampilan)
    - 13.5 [Masalah Data](#135-masalah-data)
    - 13.6 [Error & Pesan Kesalahan](#136-error--pesan-kesalahan)

---

## 1. Pendahuluan

### 1.1 Tentang Aplikasi

**SARI** (Sistem Arsip Informasi) adalah aplikasi manajemen arsip digital berbasis web yang digunakan di **Kantor Kementerian Agama Kabupaten Lebak**. Aplikasi ini dirancang untuk mengelola seluruh siklus hidup arsip — mulai dari penciptaan, penggunaan, pemeliharaan, hingga penyusutan — sesuai dengan peraturan kearsipan yang berlaku.

**Tujuan utama aplikasi**:
1. Mendigitalisasi pengelolaan arsip dinamis (aktif dan inaktif)
2. Memudahkan pencarian dan akses arsip
3. Mengelola peminjaman dan pengembalian arsip
4. Melaksanakan penyusutan arsip sesuai JRA
5. Mengelola arsip vital dan arsip terjaga (KMA 609/2024)
6. Menyediakan laporan dan monitoring kearsipan

### 1.2 Teknologi

| Komponen | Teknologi |
|----------|-----------|
| Backend Framework | Laravel 12 |
| Bahasa Backend | PHP 8.2 |
| Frontend Framework | React 19 |
| Rendering | Inertia.js v2 (client-side SPA) |
| CSS Framework | Tailwind CSS v4 |
| Database | MySQL (MariaDB) |
| QR Code | chillerlan/php-qrcode |
| PDF Generation | Dompdf |
| Excel (XLSX) | OpenSpout |
| Cache/Queue | Redis |
| JavaScript Runtime | Node.js 22 (build-time) |

### 1.3 Peran Pengguna (Roles)

Aplikasi SARI memiliki 4 peran (role) bawaan dengan tingkat akses berbeda:

#### Super Admin
| Aspek | Detail |
|-------|--------|
| **Akses** | Penuh ke semua fitur (130+ permission) |
| **Tugas Utama** | Manajemen user, role, permission, pengaturan sistem, backup/restore, audit trail |
| **Pengguna** | Admin IT / administrator sistem |

#### Admin Arsip
| Aspek | Detail |
|-------|--------|
| **Akses** | Operasional kearsipan penuh, master data CRUD |
| **Tugas Utama** | Verifikasi & approve arsip, kelola peminjaman, approve digitalisasi, kelola master data |
| **Pengguna** | Staff arsiparis / pengelola arsip utama |
| **Tidak Bisa** | Manajemen user/role/settings, approve surat keluar, execute penyusutan |

#### Pimpinan
| Aspek | Detail |
|-------|--------|
| **Akses** | Monitoring, dashboard eksekutif, persetujuan |
| **Tugas Utama** | Review penyusutan, approve surat keluar, lihat laporan, monitoring |
| **Pengguna** | Kepala kantor / pimpinan unit |
| **Tidak Bisa** | CRUD master data, input arsip, hapus data |

#### Petugas Pengolah
| Aspek | Detail |
|-------|--------|
| **Akses** | Input data operasional |
| **Tugas Utama** | Input arsip baru, registrasi vital, input surat, buat peminjaman, digitalisasi |
| **Pengguna** | Staff administrasi / pengolah arsip |
| **Tidak Bisa** | Approve/reject, hapus data, akses sistem/settings |

### 1.4 Konvensi Ikon

Dalam panduan ini, digunakan ikon untuk memudahkan pembacaan hak akses:

| Simbol | Arti | Keterangan |
|--------|------|------------|
| 👁️ | Lihat / Read | Melihat daftar atau detail data |
| ➕ | Tambah / Create | Membuat data baru |
| ✏️ | Ubah / Edit / Update | Mengubah data yang sudah ada |
| 🗑️ | Hapus / Delete | Menghapus data |
| ✅ | Approve / Setujui | Menyetujui permintaan/usulan |
| ❌ | Reject / Tolak | Menolak permintaan/usulan |
| ⚡ | Aksi Khusus | Aksi workflow (verifikasi, scan, sign, dll) |
| 📥 | Export / Download | Mengunduh file atau export data |
| 🖨️ | Cetak / Print | Mencetak dokumen |
| 🔄 | Reset / Reprocess | Mengulang proses |
| 🧹 | Hapus massal | Membersihkan data |

### 1.5 Struktur Navigasi

Setelah login, Anda akan melihat:

1. **Sidebar Kiri** — Menu navigasi utama, terbagi dalam grup:
   - DASHBOARD
   - MASTER DATA (7 menu)
   - ARSIP DINAMIS (3 menu)
   - KMA 609 TAHUN 2024 (3 menu)
   - ALIH MEDIA (2 menu)
   - SURAT MENYURAT (3 menu)
   - PEMINJAMAN & PENYUSUTAN (2 menu)
   - LAPORAN & EXPORT (2 menu)
   - SISTEM (4 menu)
2. **Header Atas** — Logo/nama aplikasi, notifikasi (bell icon), profil pengguna
3. **Konten Utama** — Area tengah untuk menampilkan halaman

**Catatan**: Menu yang muncul di sidebar tergantung pada role/permission Anda. Super Admin melihat semua menu, sementara Petugas Pengolah hanya melihat menu yang relevan.

---

## 2. Login & Autentikasi

### 2.1 Halaman Login

**URL**: `/` (root aplikasi)

**Tampilan**:
- Form login di tengah halaman
- Logo aplikasi di atas form
- Input email dan password
- Checkbox "Ingat Saya"
- Tombol "Login"
- Link "Lupa Password?"

**Langkah-langkah**:

1. Buka browser (Google Chrome, Mozilla Firefox, Microsoft Edge, atau browser lainnya)
2. Ketik alamat URL aplikasi di address bar, misalnya: `https://arsip.kemenaglebak.com`
3. Halaman login akan muncul
4. Pada kolom **Email**, masukkan alamat email yang terdaftar (contoh: `user@kemenaglebak.com`)
5. Pada kolom **Password**, masukkan password Anda
   - *Password bersifat case-sensitive (huruf besar/kecil diperhatikan)*
   - *Password minimal 8 karakter*
6. Jika ingin session tetap aktif lebih lama, centang **"Ingat Saya"**
   - *Dengan centang ini, Anda tidak perlu login ulang saat browser ditutup*
   - *Gunakan hanya di komputer pribadi, jangan di komputer umum*
7. Klik tombol **Login** (atau tekan Enter)
8. Jika berhasil, Anda akan masuk ke **Dashboard Utama**

**Jika gagal login**:
- **"Email atau password salah"** → Periksa kembali email dan password
- **"Akun Anda dinonaktifkan"** → Hubungi Super Admin
- **"Terlalu banyak percobaan login"** → Tunggu 1 menit sebelum mencoba lagi

### 2.2 Logout

**Langkah-langkah**:

1. Arahkan kursor ke pojok kanan atas halaman
2. Klik pada area profil (foto/inisial + nama)
3. Akan muncul menu dropdown
4. Klik **Logout**
5. Konfirmasi logout jika diminta
6. Anda akan kembali ke halaman login

### 2.3 Lupa Password

**Langkah-langkah**:

1. Di halaman login, klik link **"Lupa Password?"**
2. Masukkan alamat email yang terdaftar
3. Klik tombol **"Kirim Link Reset Password"**
4. Buka email Anda (cek juga folder Spam/Promosi jika tidak di Inbox)
5. Buka email dari sistem SARI
6. Klik tautan **"Reset Password"** di dalam email
7. Masukkan **Password Baru** (minimal 8 karakter)
8. Masukkan **Konfirmasi Password Baru** (sama seperti di atas)
9. Klik tombol **"Reset Password"**
10. Jika berhasil, Anda akan dialihkan ke halaman login
11. Login dengan password baru

**Catatan**:
- Tautan reset password hanya berlaku selama 60 menit
- Jika tautan kedaluwarsa, ulangi proses dari awal
- Pastikan email yang dimasukkan adalah email yang terdaftar di sistem

### 2.4 Halaman Publik (Tanpa Login)

Halaman berikut dapat diakses tanpa perlu login:

| Halaman | URL | Fungsi |
|---------|-----|--------|
| Verifikasi Arsip Publik | `/arsip/{nomor_arsip}` | Verifikasi keaslian arsip via QR Code |

**Cara Verifikasi Arsip via QR Code**:

1. Scan QR Code yang ada di kartu arsip / dokumen fisik
2. Atau akses langsung URL yang tertera di QR Code
3. Halaman akan menampilkan informasi dasar arsip:
   - Nomor arsip
   - Judul arsip
   - Status terkini
4. Informasi ini digunakan untuk memverifikasi bahwa arsip tersebut adalah asli dan terdaftar di sistem

---

## 3. Dashboard

### 3.1 Dashboard Utama

**Menu**: Sidebar → DASHBOARD → Dashboard Utama  
**URL**: `/admin/dashboard`  
**Akses**: Semua peran

**Fungsi**: Halaman pertama setelah login. Memberikan gambaran umum kondisi kearsipan.

#### Komponen yang Ditampilkan

**1. Statistik Arsip (Card Baris Atas)**
| Card | Menampilkan |
|------|-------------|
| **Total Arsip** | Jumlah seluruh arsip yang terdaftar |
| **Arsip Aktif** | Arsip dengan status "Active" |
| **Arsip Inaktif** | Arsip dengan status "Inactive" |
| **Arsip Vital** | Arsip yang terdaftar sebagai arsip vital |
| **Arsip Permanen** | Arsip dengan nasib akhir permanen |
| **Arsip Musnah** | Arsip yang telah dimusnahkan |

*Cara membaca: Angka besar = jumlah, Label hijau/biru/kuning/merah = status*

**2. Statistik Peminjaman**:
- **Menunggu**: Permintaan peminjaman yang belum di-approve
- **Dipinjam**: Arsip yang sedang dipinjam
- **Terlambat**: Peminjaman yang melewati batas waktu
- **Dikembalikan Hari Ini**: Arsip yang dikembalikan hari ini

**3. Statistik Digitalisasi**: Jumlah proses digitalisasi yang sedang berjalan

**4. Statistik Surat**: Jumlah surat masuk dan surat keluar

**5. Grafik Arsip per Tahun**: Chart batang yang menunjukkan distribusi arsip per tahun

**6. Arsip Terbaru**: 10 arsip terakhir yang dibuat (klik untuk lihat detail)

**7. Peminjaman Terbaru**: Riwayat peminjaman terkini

**8. Notifikasi Aktivitas**: Timeline aktivitas terkini (create, update, approve, dll)

### 3.2 Dashboard Pimpinan

**Menu**: Sidebar → DASHBOARD → Dashboard Pimpinan  
**URL**: `/admin/dashboard/pimpinan`  
**Akses**: super_admin, admin_arsip, pimpinan

**Fungsi**: Dashboard eksekutif untuk pimpinan.

**Komponen**:
- Ringkasan eksekutif seluruh arsip (total, aktif, inaktif, vital)
- Grafik dan chart monitoring kinerja
- Statistik penyusutan (usulan, disetujui, ditolak, dieksekusi)
- Approval yang menunggu:
  - Digitalisasi menunggu approve
  - Surat keluar menunggu approve
  - Usulan penyusutan menunggu review/approve
  - Peminjaman menunggu approve

### 3.3 Dashboard Arsip

**Menu**: Sidebar → DASHBOARD → Dashboard Arsip  
**URL**: `/admin/dashboard/arsip`  
**Akses**: super_admin, admin_arsip, pimpinan

**Fungsi**: Analisis mendalam data kearsipan.

**Komponen**:
- Distribusi arsip per unit (diagram lingkaran)
- Statistik retensi (berapa banyak arsip yang akan musnah/permanen)
- Analisis data kearsipan lainnya

#### Matriks Hak Akses Dashboard

| Fitur | Super Admin | Admin Arsip | Pimpinan | Petugas Pengolah |
|-------|:-----------:|:-----------:|:--------:|:----------------:|
| Dashboard Utama | ✅ | ✅ | ✅ | ✅ |
| Dashboard Pimpinan | ✅ | ✅ | ✅ | ❌ |
| Dashboard Arsip | ✅ | ✅ | ✅ | ❌ |

---

## 4. Master Data

Master Data adalah data referensi yang menjadi fondasi seluruh aplikasi. Data master hanya bisa dikelola (CRUD) oleh **Super Admin** dan **Admin Arsip**, sementara **Pimpinan** dan **Petugas Pengolah** hanya bisa melihat.

### 4.1 Unit Kerja

**Menu**: Sidebar → MASTER DATA → Unit Kerja  
**URL**: `/admin/units`  
**Akses**: super_admin, admin_arsip, pimpinan, petugas_pengolah

**Fungsi**: Mengelola daftar unit/bagian di Kantor Kemenag Kabupaten Lebak.

#### Hak Akses per Role

| Aksi | Super Admin | Admin Arsip | Pimpinan | Petugas Pengolah |
|------|:-----------:|:-----------:|:--------:|:----------------:|
| 👁️ Lihat daftar | ✅ | ✅ | ✅ | ✅ |
| 👁️ Lihat detail | ✅ | ✅ | ✅ | ✅ |
| ➕ Tambah | ✅ | ✅ | ❌ | ❌ |
| ✏️ Ubah | ✅ | ✅ | ❌ | ❌ |
| 🗑️ Hapus | ✅ | ✅ | ❌ | ❌ |

#### Halaman Daftar Unit

**Tampilan**: Tabel dengan kolom:
- **Kode Unit**: Kode unik unit (misal: UK-001, UK-002)
- **Nama Unit**: Nama lengkap unit
- **Parent Unit**: Unit induk (jika ada)
- **Status**: Aktif / Nonaktif (label warna hijau/merah)
- **Aksi**: Tombol Lihat, Edit, Hapus

**Fitur**:
- Pencarian berdasarkan nama unit atau kode unit
- Tampilan hierarki (parent-child) untuk unit yang memiliki induk

#### Cara Tambah Unit Baru

1. Klik tombol **"Tambah"** (+) di pojok kanan atas tabel
2. Isi form yang muncul:
   - **Kode Unit**: Masukkan kode unik, contoh: `UK-021`
     - *Format: UK-tiga digit (UK-001, UK-002, dst)*
     - *Kode bersifat unik, tidak boleh sama dengan unit lain*
   - **Nama Unit**: Masukkan nama lengkap, contoh: `Seksi Pendidikan Agama Kristen`
     - *Nama harus deskriptif dan jelas*
   - **Parent Unit** (opsional): Pilih unit induk dari dropdown
     - *Kosongkan jika unit ini adalah unit utama/top-level*
     - *Contoh: unit "Kepegawaian" memiliki parent "Sub Bagian Tata Usaha"*
   - **Alamat** (opsional): Alamat unit jika berbeda dengan alamat utama
   - **Telepon** (opsional): Nomor telepon unit
   - **Status**: Pilih "Aktif" atau "Nonaktif"
     - *Unit nonaktif tidak akan muncul di form pemilihan unit*
3. Klik **"Simpan"**
4. Unit baru akan muncul di tabel daftar unit

#### Cara Edit Unit

1. Klik unit yang akan diedit di tabel
2. Atau klik tombol **"Lihat"** lalu klik **"Edit"**
3. Ubah data yang diperlukan
4. Klik **"Simpan"**

#### Cara Hapus Unit

1. Klik tombol **"Hapus"** pada unit yang akan dihapus
2. Konfirmasi penghapusan
3. Unit akan dihapus

*Catatan: Unit yang masih memiliki unit anak (parent) tidak bisa dihapus.*

#### Data Unit Saat Ini (Awal)

| Kode Unit | Nama Unit | Parent |
|-----------|-----------|--------|
| UK-001 | Sub Bagian Tata Usaha | - |
| UK-002 | Kepegawaian | UK-001 |
| UK-003 | Keuangan | UK-001 |
| UK-004 | Perencana | UK-001 |
| UK-005 | BMN | UK-001 |
| UK-006 | Umum | UK-001 |
| UK-007 | Seksi Bimbingan Masyarakat Islam | - |
| UK-008 | Seksi Pendidikan Madrasah | - |
| UK-009 | Seksi Pendidikan Agama Islam | - |
| UK-010 | Seksi Penyelenggara Haji dan Umroh | - |
| UK-011 | Seksi Pondok Pesantren dan Pendidikan Diniyah | - |
| UK-012 | Penyelenggaraan Zakat | - |

### 4.2 Jabatan

**Menu**: Sidebar → MASTER DATA → Jabatan  
**URL**: `/admin/positions`  
**Akses**: super_admin, admin_arsip, pimpinan, petugas_pengolah

**Fungsi**: Mengelola daftar jabatan struktural dan fungsional di lingkungan Kemenag Lebak.

Struktur data 290 jabatan yang terdiri dari:
- **287 Jabatan Fungsional**: Dari berbagai instansi pembina (arsiparis, pustakawan, guru, dll)
- **3 Jabatan Pelaksana**: Klerek, Operator, Teknisi (KepmenPANRB 11/2024)

#### Hak Akses per Role

| Aksi | Super Admin | Admin Arsip | Pimpinan | Petugas Pengolah |
|------|:-----------:|:-----------:|:--------:|:----------------:|
| 👁️ Lihat daftar | ✅ | ✅ | ✅ | ✅ |
| 👁️ Lihat detail | ✅ | ✅ | ✅ | ✅ |
| ➕ Tambah | ✅ | ✅ | ❌ | ❌ |
| ✏️ Ubah | ✅ | ✅ | ❌ | ❌ |
| 🗑️ Hapus | ✅ | ✅ | ❌ | ❌ |

#### Halaman Daftar Jabatan

**Tampilan**: Tabel dengan kolom:
- **Kode Jabatan**: Kode unik (JF-001, JP-001, dll)
- **Nama Jabatan**: Nama lengkap jabatan
- **Level**: Fungsional / Pelaksana (label warna)
- **Unit Terkait**: Unit yang terkait (jika ada)
- **Deskripsi**: Keterangan / instansi pembina
- **Aksi**: Tombol Lihat, Edit, Hapus

**Fitur Pencarian**: Filter berdasarkan level dan pencarian teks.

#### Cara Tambah Jabatan

1. Klik **"Tambah"** (+)
2. Isi form:
   - **Kode Jabatan**: Format `JF-XXX` (fungsional) atau `JP-XXX` (pelaksana)
   - **Nama Jabatan**: Nama lengkap jabatan
   - **Level**: Pilih "Fungsional" atau "Pelaksana"
   - **Deskripsi** (opsional): Keterangan tambahan
3. Klik **"Simpan"**

#### Cara Edit / Hapus Jabatan

- **Edit**: Klik tombol Edit, ubah data, Simpan
- **Hapus**: Klik tombol Hapus

*Catatan: Jabatan yang masih memiliki pengguna (user) tidak bisa dihapus. Hapus atau pindahkan user terlebih dahulu.*

### 4.3 Klasifikasi Arsip

**Menu**: Sidebar → MASTER DATA → Klasifikasi Arsip  
**URL**: `/admin/classifications`  
**Akses**: super_admin, admin_arsip, pimpinan, petugas_pengolah

**Fungsi**: Mengelola klasifikasi arsip berdasarkan KMA No. 44. Sebanyak **165 kode klasifikasi** mulai dari BA (Bantuan) hingga PW (Pengawasan).

#### Hak Akses per Role

| Aksi | Super Admin | Admin Arsip | Pimpinan | Petugas Pengolah |
|------|:-----------:|:-----------:|:--------:|:----------------:|
| 👁️ Lihat daftar | ✅ | ✅ | ✅ | ✅ |
| 👁️ Lihat detail | ✅ | ✅ | ✅ | ✅ |
| ➕ Tambah | ✅ | ✅ | ❌ | ❌ |
| ✏️ Ubah | ✅ | ✅ | ❌ | ❌ |
| 🗑️ Hapus | ✅ | ✅ | ❌ | ❌ |

#### Struktur Klasifikasi

Klasifikasi memiliki struktur hierarki (parent-child):
- **Root codes** (11): BA, HJ, HK, HM, KP, KS, KU, OT, PP, PS, PW
- **Sub-codes**: Kode anak dengan format `[root].[nomor]` (contoh: BA.00, BA.01, BA.01.1)

*Catatan: Klasifikasi terhubung dengan JRA. Hapus klasifikasi hanya jika tidak ada JRA yang menggunakan klasifikasi tersebut.*

### 4.4 JRA (Jadwal Retensi Arsip)

**Menu**: Sidebar → MASTER DATA → JRA  
**URL**: `/admin/retentions`  
**Akses**: super_admin, admin_arsip, pimpinan, petugas_pengolah

**Fungsi**: Menentukan berapa lama setiap jenis arsip disimpan dan apa nasib akhirnya.

#### Hak Akses per Role

| Aksi | Super Admin | Admin Arsip | Pimpinan | Petugas Pengolah |
|------|:-----------:|:-----------:|:--------:|:----------------:|
| 👁️ Lihat daftar | ✅ | ✅ | ✅ | ✅ |
| 👁️ Lihat detail | ✅ | ✅ | ✅ | ✅ |
| ➕ Tambah | ✅ | ✅ | ❌ | ❌ |
| ✏️ Ubah | ✅ | ✅ | ❌ | ❌ |
| 🗑️ Hapus | ✅ | ✅ | ❌ | ❌ |

#### Cara Tambah JRA

1. Klik **"Tambah"** (+)
2. Isi form:
   - **Klasifikasi**: Pilih klasifikasi arsip dari dropdown (165 pilihan)
   - **Jenis Arsip**: Deskripsi jenis arsip, contoh: "Surat Keputusan", "Laporan", "Nota Dinas"
   - **Retensi Aktif**: Jumlah tahun penyimpanan di unit pengolah (angka, contoh: 5)
   - **Retensi Inaktif**: Jumlah tahun penyimpanan di pusat arsip (angka, contoh: 10)
   - **Nasib Akhir**: Pilih salah satu:
     - **Musnah** — Arsip dimusnahkan setelah masa retensi selesai
     - **Permanen** — Arsip disimpan selamanya (diserahkan ke ANRI)
     - **Dinilai Kembali** — Akan dinilai ulang setelah masa retensi
   - **Dasar Pertimbangan**: Dasar hukum atau pertimbangan (contoh: "UU Kearsipan", "Perka ANRI")
3. Klik **"Simpan"**

#### Aturan Penting JRA

| Aturan | Penjelasan |
|--------|------------|
| ⚠️ **Nasib "Musnah" + Arsip Vital** | JRA dengan nasib "Musnah" tidak bisa digunakan untuk arsip vital. Jika arsip akan didaftarkan sebagai vital, pastikan JRA bukan "Musnah" |
| ✅ **Klasifikasi unik** | Satu klasifikasi hanya boleh memiliki 1 JRA (kombinasi klasifikasi + jenis arsip harus unik) |
| 📐 **Perhitungan retensi** | Tahun sekarang ≥ (Tahun Arsip + Retensi Aktif + Retensi Inaktif) untuk layak penyusutan |

### 4.5 SKKA (Tingkat Keamanan)

**Menu**: Sidebar → MASTER DATA → SKKA  
**URL**: `/admin/security-levels`  
**Akses**: super_admin, admin_arsip, pimpinan, petugas_pengolah

**Fungsi**: Mengelola tingkat keamanan dan klasifikasi akses arsip.

#### Hak Akses per Role

| Aksi | Super Admin | Admin Arsip | Pimpinan | Petugas Pengolah |
|------|:-----------:|:-----------:|:--------:|:----------------:|
| 👁️ Lihat daftar | ✅ | ✅ | ✅ | ✅ |
| 👁️ Lihat detail | ✅ | ✅ | ✅ | ✅ |
| ➕ Tambah | ✅ | ✅ | ❌ | ❌ |
| ✏️ Ubah | ✅ | ✅ | ❌ | ❌ |
| 🗑️ Hapus | ✅ | ✅ | ❌ | ❌ |

**Contoh data**: Biasa, Terbatas, Rahasia, Sangat Rahasia.

### 4.6 Tag Arsip

**Menu**: Sidebar → MASTER DATA → Tag Arsip  
**URL**: `/admin/tags`  
**Akses**: Semua peran

**Fungsi**: Label/tag untuk pengelompokan dan filtering arsip.

#### Hak Akses per Role

| Aksi | Super Admin | Admin Arsip | Pimpinan | Petugas Pengolah |
|------|:-----------:|:-----------:|:--------:|:----------------:|
| 👁️ Lihat daftar | ✅ | ✅ | ✅ | ✅ |
| 👁️ Lihat detail | ✅ | ✅ | ✅ | ✅ |
| ➕ Tambah | ✅ | ✅ | ❌ | ✅ |
| ✏️ Ubah | ✅ | ✅ | ❌ | ✅ |
| 🗑️ Hapus | ✅ | ✅ | ❌ | ❌ |

**Catatan**: Tag memudahkan pencarian arsip berdasarkan topik atau kategori tertentu.

### 4.7 Lokasi Penyimpanan

**Menu**: Sidebar → MASTER DATA → Lokasi Penyimpanan  
**URL**: `/admin/storage-locations`  
**Akses**: Semua peran

**Fungsi**: Mengelola lokasi fisik penyimpanan arsip (rak, box, map).

#### Hak Akses per Role

| Aksi | Super Admin | Admin Arsip | Pimpinan | Petugas Pengolah |
|------|:-----------:|:-----------:|:--------:|:----------------:|
| 👁️ Lihat daftar | ✅ | ✅ | ✅ | ✅ |
| 👁️ Lihat detail | ✅ | ✅ | ✅ | ✅ |
| ➕ Tambah | ✅ | ✅ | ❌ | ✅ |
| ✏️ Ubah | ✅ | ✅ | ❌ | ✅ |
| 🗑️ Hapus | ✅ | ✅ | ❌ | ❌ |

#### Cara Tambah Lokasi

1. Klik **"Tambah"** (+)
2. Isi form:
   - **Ruang**: Nama ruangan/gudang (contoh: "Gudang Arsip Lt. 2", "Ruang 101")
   - **Rak**: Nomor atau nama rak (contoh: "Rak A", "Rak 01")
   - **Box**: Nomor box (contoh: "Box 001")
   - **Map**: Nomor map (contoh: "Map 01")
3. Klik **"Simpan"**

*Semakin detail data lokasi, semakin mudah menemukan arsip fisik.*

---

## 5. Arsip Dinamis

**Menu**: Sidebar → ARSIP DINAMIS  
**URL**: `/admin/archives`  
**Fungsi**: Modul utama aplikasi — mengelola seluruh arsip dinamis (aktif dan inaktif).

### 5.1 Hak Akses per Role

| Aksi | Super Admin | Admin Arsip | Pimpinan | Petugas Pengolah |
|------|:-----------:|:-----------:|:--------:|:----------------:|
| 👁️ Lihat daftar | ✅ | ✅ | ✅ | ✅ |
| 👁️ Lihat detail | ✅ | ✅ | ✅ | ✅ |
| ➕ Tambah | ✅ | ✅ | ❌ | ✅ |
| ✏️ Ubah | ✅ | ✅ | ❌ | ✅ (hanya milik sendiri) |
| 🗑️ Hapus | ✅ | ✅ | ❌ | ❌ |
| ✅ Verifikasi (Draft→Verification) | ✅ | ✅ | ❌ | ✅ |
| ✅ Approve (Verification→Active) | ✅ | ✅ | ❌ | ❌ |
| ❌ Reject (Verification→Draft) | ✅ | ✅ | ❌ | ❌ |
| ⚡ Ubah Status | ✅ | ✅ | ❌ | ❌ |
| 📥 Download File | ✅ | ✅ | ✅ | ✅ |
| 🖼️ Upload File | ✅ | ✅ | ❌ | ✅ |
| ⚡ Generate QR | ✅ | ✅ | ✅ | ✅ |
| 📥 Export PDF | ✅ | ✅ | ✅ | ✅ |

### 5.2 Melihat Daftar Arsip

**Submenu**:
- **Semua Arsip** (`/admin/archives`) — Semua status
- **Arsip Aktif** (`/admin/archives/aktif`) — Filter otomatis status = Active
- **Arsip Inaktif** (`/admin/archives/inaktif`) — Filter otomatis status = Inactive

**Tampilan Daftar**:

Tabel dengan kolom:
| Kolom | Keterangan |
|-------|------------|
| Nomor Arsip | Nomor unik arsip (klik untuk lihat detail) |
| Judul Arsip | Nama/judul arsip |
| Klasifikasi | Kode klasifikasi arsip |
| Unit | Unit pengolah |
| Tahun | Tahun arsip |
| Status | Label warna: Draft, Verification, Active, Inactive, Vital, dll |
| Aksi | Tombol Lihat, Edit, Hapus |

**Fitur di atas tabel**:
- **Tombol "Tambah"** (+): Membuat arsip baru
- **Dropdown filter status**: Semua / Draft / Verification / Active / Inactive / Vital
- **Dropdown filter unit**: Pilih unit untuk filter
- **Dropdown filter tahun**: Filter berdasarkan tahun
- **Search box**: Cari berdasarkan nomor atau judul arsip
- **Statistik ringkas**: Total, Aktif, Inaktif, Vital

### 5.3 Membuat Arsip Baru

**Akses**: super_admin, admin_arsip, petugas_pengolah

**Langkah-langkah**:

1. Buka menu **Arsip Dinamis → Semua Arsip**
2. Klik tombol **"Tambah"** (+) di pojok kanan atas
3. Isi form **Data Arsip**:

   **Bagian 1: Informasi Dasar**
   | Field | Tipe | Wajib | Keterangan |
   |-------|------|:-----:|------------|
   | **Klasifikasi Arsip** | Dropdown | ✅ | Pilih dari 165 kode klasifikasi. Ketik untuk mencari |
   | **Unit Pengolah** | Dropdown | ✅ | Pilih unit yang mengolah arsip ini |
   | **Tingkat Keamanan (SKKA)** | Dropdown | ✅ | Pilih tingkat keamanan (Biasa, Terbatas, Rahasia) |
   | **Judul Arsip** | Text | ✅ | Nama/judul arsip, maksimal 255 karakter |
   | **Uraian Arsip** | Textarea | ❌ | Deskripsi isi/uraian arsip |
   | **Tahun Arsip** | Number | ✅ | Tahun penciptaan arsip (4 digit, contoh: 2024) |
   | **Jumlah Berkas** | Number | ✅ | Jumlah berkas/file fisik, minimal 1 |
   | **Kurun Waktu Awal** | Date | ❌ | Tanggal mulai (jika perlu kurun waktu) |
   | **Kurun Waktu Akhir** | Date | ❌ | Tanggal selesai (jika kosong = "Sekarang") |

   **Bagian 2: Lokasi & Retensi**
   | Field | Tipe | Wajib | Keterangan |
   |-------|------|:-----:|------------|
   | **Lokasi Penyimpanan** | Dropdown | ❌ | Pilih lokasi penyimpanan fisik |
   | **JRA (Jadwal Retensi)** | Dropdown | ❌ | Pilih JRA untuk arsip ini |
   | **Tag** | Multi-select | ❌ | Pilih 1 atau lebih tag (ketik untuk cari) |

   **Bagian 3: File Digital (Opsional)**
   - Drag & drop file atau klik untuk upload
   - Format didukung: PDF, JPG, PNG, DOC, DOCX, XLS, XLSX
   - Maksimal 100MB per file

   **Bagian 4: Opsi Tambahan**
   - **"Daftarkan sebagai Arsip Vital"**: Centang jika arsip bernilai vital
     - *Prasyarat: JRA harus bukan "Musnah"*
     - *Setelah disimpan, akan langsung masuk ke registrasi vital*

4. Klik **"Simpan"** di bagian bawah form
5. Setelah berhasil disimpan, Anda akan melihat halaman detail arsip

**Yang Terjadi Setelah Simpan**:
- Arsip dibuat dengan status **"Draft"**
- Nomor arsip otomatis digenerate oleh sistem
- Jika centang "Arsip Vital", akan langsung redirect ke form registrasi vital

### 5.4 Melihat Detail Arsip

**Akses**: Semua peran

**Tampilan**: Halaman detail arsip terbagi dalam beberapa bagian:

**1. Header Arsip**:
- Nomor arsip (besar)
- Status arsip (label warna)
- Tombol aksi (Edit, Generate QR, Export PDF, Hapus)

**2. Informasi Arsip** (tab):
| Field | Keterangan |
|-------|------------|
| Klasifikasi | Kode dan nama klasifikasi |
| Unit Pengolah | Unit yang mengelola |
| Tingkat Keamanan | SKKA yang dipilih |
| Tahun / Jumlah Berkas | Metadata dasar |
| Kurun Waktu | Rentang waktu arsip |
| Lokasi | Lokasi penyimpanan fisik |
| JRA | Jadwal retensi yang dipilih |
| Dibuat oleh | User yang membuat arsip |
| Dibuat tanggal | Timestamp pembuatan |
| Diupdate | Timestamp update terakhir |
| File | Jumlah file terlampir |

**3. Tab-Tab di Detail Arsip**:

| Tab | Isi |
|-----|-----|
| **Informasi** | Metadata arsip (default) |
| **File** | Daftar file digital, upload, download, versi |
| **QR Code** | Generate & download QR Code |
| **Riwayat** | Log perubahan status arsip |
| **Peminjaman** | Riwayat peminjaman arsip ini |
| **Penyusutan** | Riwayat usulan penyusutan (jika ada) |
| **Aktivitas** | Timeline aktivitas pada arsip ini |

### 5.5 Mengedit Arsip

**Akses**: super_admin, admin_arsip (semua arsip), petugas_pengolah (hanya arsip milik sendiri)

**Langkah-langkah**:

1. Buka halaman detail arsip
2. Klik tombol **"Edit"**
3. Ubah data yang diperlukan
4. Klik **"Simpan"**

**Aturan Edit**:
- Super Admin & Admin Arsip bisa edit arsip milik siapa pun
- Petugas Pengolah hanya bisa edit arsip yang dibuatnya sendiri
- Beberapa field mungkin tidak bisa diubah setelah arsip di-approve (tergantung status)

### 5.6 Alur Status Arsip

#### Diagram Alur

```
[Draft] ──Verifikasi──> [Verification] ──Approve──> [Active]
   ^                           │                        │
   └────────Reject─────────────┘                        │
                                                        │
                                              (Masa retensi aktif selesai)
                                                        │
                                                        v
                                                    [Inactive]
                                                        │
                                              (Masa retensi inaktif selesai)
                                                        │
                                                        v
                                              Usulan Penyusutan ──> [Musnah/Permanen]

[Active] ──Registrasi Vital──> [Vital]
```

#### Tabel Perubahan Status

| Status Awal | Aksi | Status Akhir | Pelaksana |
|-------------|------|--------------|-----------|
| Draft | Verifikasi | Verification | Admin Arsip / Petugas Pengolah |
| Verification | Approve | Active | Admin Arsip |
| Verification | Reject | Draft | Admin Arsip |
| Active | Ubah Status (pilihan) | Inactive | Super Admin / Admin Arsip |
| Active | Daftarkan Vital (via registrasi) | Vital | Super Admin / Admin Arsip / Petugas Pengolah |

#### Cara Verifikasi Arsip

1. Buka halaman detail arsip dengan status **Draft**
2. Klik tombol **"Verifikasi"**
3. Status arsip berubah menjadi **Verification**

#### Cara Approve Arsip

1. Buka halaman detail arsip dengan status **Verification**
2. Klik tombol **"Approve"**
3. Status arsip berubah menjadi **Active**
4. Arsip sekarang aktif dan bisa dipinjam

#### Cara Reject Arsip

1. Buka halaman detail arsip dengan status **Verification**
2. Klik tombol **"Reject"**
3. Isi alasan penolakan (wajib)
4. Klik **"Kirim"**
5. Status arsip kembali ke **Draft**

#### Cara Ubah Status Arsip (Active → Inactive)

1. Buka halaman detail arsip dengan status **Active**
2. Klik tombol **"Ubah Status"** atau dropdown aksi
3. Pilih **"Inactive"**
4. Konfirmasi perubahan
5. Status arsip berubah menjadi **Inactive**

### 5.7 Verifikasi & Approve Arsip

**Untuk Admin Arsip**: Proses verifikasi dan approve arsip umumnya dilakukan di halaman detail arsip. Anda juga bisa memfilter arsip dengan status "Verification" dari daftar arsip untuk melihat semua arsip yang menunggu approval.

**Tips untuk Admin Arsip**:
- Periksa kelengkapan data arsip sebelum approve
- Pastikan JRA sudah dipilih
- Pastikan file digital sudah diupload (jika diperlukan)
- Gunakan tombol Reject jika ada data yang kurang

### 5.8 Upload & Kelola File Arsip

**Akses**: super_admin, admin_arsip, petugas_pengolah (upload)
**Akses Download**: Semua peran

#### Upload File Baru

1. Buka halaman detail arsip
2. Klik tab **"File"**
3. Klik tombol **"Upload File"**
4. Pilih file dari komputer (drag & drop atau klik untuk browse)
5. File akan terupload dan muncul di daftar file

**Ketentuan File**:
- Maksimal 100MB per file
- Format: PDF, JPG, PNG, DOC, DOCX, XLS, XLSX
- File akan tersimpan dengan nama asli

#### Download File

1. Buka halaman detail arsip
2. Klik tab **"File"**
3. Klik tombol **"Download"** pada file yang diinginkan
4. File akan terunduh ke komputer Anda

#### Versioning File

Sistem menyediakan fitur versioning untuk file:
- Setiap upload file baru ke arsip yang sama akan membuat versi baru
- Versi sebelumnya tetap tersimpan dan bisa direstore
- Untuk melihat versi, klik **"Lihat Versi"** pada file
- Untuk restore versi lama, klik **"Restore"**

#### Hapus File

1. Buka tab **"File"**
2. Klik tombol **"Hapus"** pada file
3. Konfirmasi penghapusan

### 5.9 QR Code Arsip

**Akses**: Semua peran

**Fungsi**: Menghasilkan QR Code untuk verifikasi keaslian arsip.

#### Cara Generate QR Code

1. Buka halaman detail arsip
2. Klik tab **"QR Code"**
3. Klik tombol **"Generate QR"**
4. QR Code akan muncul di halaman
5. Opsi yang tersedia:
   - **Download QR**: Unduh QR Code sebagai gambar (PNG/SVG)
   - **Print QR**: Cetak QR Code langsung

**Isi QR Code**: URL publik verifikasi arsip dalam format:
`https://arsip.kemenaglebak.com/arsip/{nomor_arsip}`

### 5.10 Export PDF Kartu Arsip

**Akses**: Semua peran (super_admin, admin_arsip, pimpinan, petugas_pengolah memiliki akses export)

**Langkah-langkah**:

1. Buka halaman detail arsip
2. Klik tombol **"Export PDF"**
3. File PDF akan digenerate dan didownload otomatis

**Isi PDF**:
- Kop formal Kemenag Lebak
- QR Code arsip
- Metadata arsip (nomor, judul, klasifikasi, unit, tahun, dll)
- Informasi file digital (jika ada)
- Siap cetak format A4 portrait

### 5.11 Verifikasi Publik Arsip

**Akses**: Siapa pun (tanpa login)

**Cara**:
1. Scan QR Code pada kartu arsip
2. Atau akses URL: `{domain}/arsip/{nomor_arsip}`
3. Halaman akan menampilkan:
   - Nomor arsip
   - Judul arsip
   - Status terkini arsip

**Kegunaan**: Untuk memverifikasi bahwa arsip tersebut adalah asli dan terdaftar di sistem SARI Kemenag Lebak.

### 5.12 Filter & Pencarian

**Filter Tersedia**:
| Filter | Cara Pakai | Fungsi |
|--------|------------|--------|
| **Status** | Dropdown | Tampilkan arsip berdasarkan status (Semua, Draft, Verification, Active, Inactive, Vital) |
| **Unit** | Dropdown | Filter berdasarkan unit pengolah |
| **Tahun** | Dropdown/Input | Filter berdasarkan tahun arsip |
| **Pencarian** | Text input | Cari berdasarkan nomor arsip atau judul |

**Tips Pencarian**:
- Ketik kata kunci untuk mencari judul atau nomor arsip
- Filter berdasarkan unit untuk melihat arsip per unit
- Filter berdasarkan status untuk workflow approval
- Kombinasikan filter untuk pencarian yang lebih spesifik

---

## 6. KMA 609 Tahun 2024

Modul khusus berdasarkan **Keputusan Menteri Agama No. 609 Tahun 2024** tentang Pedoman Pengelolaan Arsip Vital dan Arsip Terjaga di Lingkungan Kementerian Agama.

### 6.1 Arsip Vital

**Menu**: Sidebar → KMA 609 TAHUN 2024 → Arsip Vital  
**URL**: `/admin/vital-archives`  
**Fungsi**: Mengelola arsip vital — arsip yang memiliki nilai guna tinggi yang tidak dapat digantikan jika rusak atau hilang.

#### Hak Akses per Role

| Aksi | Super Admin | Admin Arsip | Pimpinan | Petugas Pengolah |
|------|:-----------:|:-----------:|:--------:|:----------------:|
| 👁️ Lihat daftar | ✅ | ✅ | ✅ | ✅ |
| 👁️ Lihat detail | ✅ | ✅ | ✅ | ✅ |
| ➕ Registrasi | ✅ | ✅ | ❌ | ✅ |
| ✏️ Ubah (via edit request) | ✅ | ✅ | ❌ | ✅ |
| 🗑️ Hapus | ✅ | ❌ | ❌ | ❌ |
| ✅ Verifikasi | ✅ | ✅ | ✅ | ❌ |
| ⚡ Perlindungan | ✅ | ✅ | ❌ | ✅ |
| ⚡ Pemulihan | ✅ | ✅ | ❌ | ✅ |
| ⚡ Evaluasi Berkala | ✅ | ✅ | ✅ | ❌ |
| 📥 Export PDF | ✅ | ✅ | ❌ | ❌ |
| 📥 Export Excel | ✅ | ✅ | ❌ | ❌ |

#### Registrasi Arsip Vital

**Prasyarat**:
1. Arsip harus berstatus **Active** (bukan Draft, Verification, atau Inactive)
2. Arsip **belum** memiliki registrasi vital
3. JRA arsip memiliki nasib akhir **bukan "Musnah"** (Permanen atau Dinilai Kembali)
4. Arsip harus sudah memiliki JRA terisi

**Langkah-langkah**:

1. Buka menu **Arsip Vital**
2. Klik tombol **"Registrasi Baru"**
3. Pilih arsip dari daftar yang tersedia (hanya arsip yang memenuhi prasyarat)
4. Isi form registrasi:

   | Field | Tipe | Wajib | Keterangan |
   |-------|------|:-----:|------------|
   | **Nomor Urut** | Text | ✅ | Nomor urut registrasi vital |
   | **Jenis (Item/Series)** | Dropdown | ✅ | Pilih "Item" atau "Series" |
   | **Media Simpan** | Text | ✅ | Media penyimpanan (contoh: "Kertas", "Digital") |
   | **Volume** | Text | ✅ | Volume/jumlah (contoh: "1 berkas", "2 box") |
   | **Kurun Waktu Awal** | Date | ✅ | Tahun awal arsip |
   | **Kurun Waktu Akhir** | Date | ❌ | Tahun akhir (kosong = "Sekarang") |
   | **Unit Pengolah** | Auto | ✅ | Terisi otomatis dari arsip |
   | **Status Hukum** | Text | ✅ | Status hukum arsip |
   | **Metode Pelindungan** | Text | ❌ | Metode yang digunakan untuk melindungi |
   | **Dasar Penetapan** | Textarea | ❌ | Dasar hukum penetapan sebagai arsip vital |

5. Klik **"Simpan"**
6. Status arsip asli otomatis berubah menjadi **Vital**

#### Alur Kerja Arsip Vital

**Tahap 1: Registrasi** (Dilakukan oleh: Petugas Pengolah / Admin / Super Admin)
- Isi data registrasi
- Status: **Draft**

**Tahap 2: Verifikasi** (Dilakukan oleh: Admin Arsip / Pimpinan / Super Admin)
- Buka detail registrasi vital
- Klik tombol **"Verifikasi"**
- Isi **Dasar Penetapan** (dasar hukum / pertimbangan)
- Klik **"Simpan"**
- Status: **Terverifikasi**

**Tahap 3: Perlindungan** (Dilakukan oleh: Petugas Pengolah / Admin / Super Admin)
- Catat metode perlindungan yang dilakukan:
  - Duplikasi (fotokopi, scan)
  - Dispersal (penyimpanan di lokasi berbeda)
  - Digitalisasi (alih media digital)
  - Asuransi
  - Penyimpanan khusus (safe, fireproof cabinet, dll)
- Klik **"Simpan"**

**Tahap 4: Pemulihan** (Dilakukan oleh: Petugas Pengolah / Admin / Super Admin)
- Catat prosedur pemulihan jika terjadi bencana/kerusakan
- Klik **"Simpan"**

**Tahap 5: Evaluasi Berkala** (Dilakukan oleh: Admin Arsip / Pimpinan / Super Admin)
- Tetapkan jadwal evaluasi berikutnya
- Catat hasil evaluasi
- Klik **"Simpan"**

#### Edit Request Arsip Vital

**Fungsi**: Jika Petugas Pengolah ingin mengubah data registrasi vital setelah diverifikasi.

**Alur**:

1. Buka detail arsip vital
2. Klik **"Ajukan Edit Request"**
3. Ubah data yang diperlukan
4. Kirim permintaan
5. Admin Arsip akan menerima notifikasi edit request
6. Admin Arsip membuka menu **KMA 609 → Persetujuan**
7. Admin memilih **"Approve"** atau **"Reject"**
8. Jika approve, data vital berubah sesuai request
9. Jika reject, data tetap seperti semula

### 6.2 Arsip Terjaga

**Menu**: Sidebar → KMA 609 TAHUN 2024 → Arsip Terjaga  
**URL**: `/admin/guarded-archives`  
**Fungsi**: Mengelola arsip terjaga — arsip yang memerlukan pengamanan khusus karena berkaitan dengan keamanan negara atau kepentingan publik.

#### Hak Akses per Role

| Aksi | Super Admin | Admin Arsip | Pimpinan | Petugas Pengolah |
|------|:-----------:|:-----------:|:--------:|:----------------:|
| 👁️ Lihat daftar | ✅ | ✅ | ✅ | ✅ |
| 👁️ Lihat detail | ✅ | ✅ | ✅ | ✅ |
| ➕ Registrasi | ✅ | ✅ | ❌ | ✅ |
| ✏️ Ubah | ✅ | ✅ | ❌ | ✅ |
| 🗑️ Hapus | ✅ | ❌ | ❌ | ❌ |
| ⚡ Submit | ✅ | ✅ | ✅ | ✅ |
| ⚡ Filed (Ditetapkan) | ✅ | ✅ | ❌ | ✅ |
| ⚡ Laporan | ✅ | ✅ | ❌ | ✅ |
| 📥 Export PDF | ✅ | ✅ | ❌ | ❌ |
| 📥 Export Excel | ✅ | ✅ | ❌ | ❌ |

#### Registrasi Arsip Terjaga

1. Buka menu **Arsip Terjaga**
2. Klik **"Registrasi Baru"**
3. Isi data registrasi:
   - **Nomor Registrasi**: Nomor registrasi
   - **Nama Arsip**: Nama arsip terjaga
   - **Tingkat Keamanan**: Pilih tingkat keamanan
   - **Unit Pengolah**: Unit yang mengolah
   - **Deskripsi**: Uraian arsip
   - **Upload SK Penetapan**: Upload file SK sebagai lampiran
   - **Upload File Pendukung**: File pendukung lainnya
4. Klik **"Simpan"**

#### Alur Kerja Arsip Terjaga

**Tahap 1: Registrasi** (Draft)
- Data baru dibuat
- Status: **Draft**

**Tahap 2: Submit** (Diserahkan)
- Klik tombol **"Submit"**
- Data siap ditetapkan
- Status: **Submitted**

**Tahap 3: Filed** (Ditetapkan)
- Klik tombol **"Filed"**
- Arsip resmi ditetapkan sebagai arsip terjaga
- Status: **Filed**

**Tahap 4: Laporan**
- Buat laporan pengamanan berkala
- Klik **"Buat Laporan"**
- Isi laporan pengamanan
- Klik **"Simpan"**

---

## 7. Alih Media

**Menu**: Sidebar → ALIH MEDIA  
**Fungsi**: Proses alih media arsip fisik ke format digital (digitalisasi).

### 7.1 Digitalisasi

**Menu**: Sidebar → ALIH MEDIA → Registrasi  
**URL**: `/admin/digitizations`

#### Hak Akses per Role

| Aksi | Super Admin | Admin Arsip | Pimpinan | Petugas Pengolah |
|------|:-----------:|:-----------:|:--------:|:----------------:|
| 👁️ Lihat daftar | ✅ | ✅ | ✅ | ✅ |
| 👁️ Lihat detail | ✅ | ✅ | ✅ | ✅ |
| ➕ Registrasi digitalisasi | ✅ | ✅ | ❌ | ✅ |
| ✏️ Ubah | ✅ | ✅ | ❌ | ✅ |
| 🗑️ Hapus | ✅ | ✅ | ❌ | ❌ |
| ⚡ Scan | ✅ | ✅ | ❌ | ✅ |
| ⚡ OCR Process | ✅ | ✅ | ❌ | ✅ |
| ✅ QC Approve | ✅ | ✅ | ❌ | ❌ |
| ❌ QC Reject | ✅ | ✅ | ❌ | ❌ |
| ✅ Verifikasi | ✅ | ✅ | ❌ | ❌ |
| ✅ Approve Final | ✅ | ✅ | ❌ | ❌ |
| ❌ Reject Final | ✅ | ✅ | ✅ | ❌ |

#### Alur Kerja Digitalisasi

```
[Registrasi] → [Scan] → [OCR] → [QC] → [Verifikasi] → [Approve] ✅
                                     ↘ [Reject] → Kembali ke Scan
```

**Langkah Detail**:

**Tahap 1: Registrasi**

1. Buka menu **Alih Media → Registrasi**
2. Klik **"Tambah"**
3. Pilih **arsip** yang akan didigitalisasi (dari daftar arsip)
4. Upload **file hasil scan** (PDF/JPG)
5. Pilih **metode digitalisasi**
6. Klik **"Simpan"**
7. Status: **Draft**

**Tahap 2: Scan**
1. Buka detail digitalisasi
2. Klik **"Scan"** — menandai bahwa proses scanning fisik sudah selesai
3. Status: **Scanned**

**Tahap 3: OCR**
1. Klik **"Proses OCR"**
2. Sistem akan memproses Optical Character Recognition
3. Hasil OCR bisa dilihat di menu **OCR Results**
4. Status: **OCR Completed**

**Tahap 4: QC (Quality Control)**

**Untuk Petugas Pengolah**:
1. Buka detail digitalisasi
2. Klik tab **"QC"** atau tombol **"QC"**
3. Periksa hasil scan dan OCR
4. Jika sudah sesuai, klik **"Selesai QC"**
5. Status: **QC Completed**

**Untuk Admin / Super Admin**:
1. Buka detail digitalisasi dengan status QC Completed
2. Periksa hasilnya
3. Klik **"QC Approve"** jika diterima
4. Atau **"QC Reject"** jika perlu diperbaiki (dengan alasan)
5. Jika approve, status menjadi **QC Approved**

**Tahap 5: Verifikasi**
1. Admin / Super Admin membuka detail digitalisasi dengan status QC Approved
2. Klik **"Verifikasi"**
3. Status: **Verified**

**Tahap 6: Approve Final**
1. Admin / Super Admin membuka detail digitalisasi
2. Klik **"Approve"**
3. Proses digitalisasi selesai
4. Status: **Approved**
5. File digital terkait dengan arsip asli

**Tahap Reject (jika ditolak)**:
- Pimpinan atau Admin bisa mereject di tahap mana pun
- Alasan reject wajib diisi
- Status kembali ke **Scanned** atau **Draft** (tergantung tahap)
- Petugas Pengolah perlu memperbaiki dan mengulang proses

### 7.2 OCR Results

**Menu**: Sidebar → ALIH MEDIA → OCR Results  
**URL**: `/admin/ocr-results`

**Fungsi**: Menampilkan dan mengelola hasil proses OCR.

#### Hak Akses per Role

| Aksi | Super Admin | Admin Arsip | Pimpinan | Petugas Pengolah |
|------|:-----------:|:-----------:|:--------:|:----------------:|
| 👁️ Lihat daftar | ✅ | ✅ | ❌ | ✅ |
| 👁️ Lihat detail hasil | ✅ | ✅ | ❌ | ✅ |
| 🔄 Reprocess OCR | ✅ | ✅ | ❌ | ✅ |
| 📥 Download hasil | ✅ | ✅ | ❌ | ✅ |

**Fitur**:
- **Lihat hasil teks OCR**: Tampilkan teks hasil pengenalan karakter
- **Reprocess**: Jika hasil OCR kurang baik, proses ulang
- **Download**: Unduh hasil OCR dalam format teks

---

## 8. Surat Menyurat

### 8.1 Surat Masuk

**Menu**: Sidebar → SURAT MENYURAT → Surat Masuk  
**URL**: `/admin/incoming-letters`

#### Hak Akses per Role

| Aksi | Super Admin | Admin Arsip | Pimpinan | Petugas Pengolah |
|------|:-----------:|:-----------:|:--------:|:----------------:|
| 👁️ Lihat daftar | ✅ | ✅ | ✅ | ✅ |
| 👁️ Lihat detail | ✅ | ✅ | ✅ | ✅ |
| ➕ Buat surat masuk | ✅ | ✅ | ❌ | ✅ |
| ✏️ Ubah | ✅ | ✅ | ❌ | ✅ |
| 🗑️ Hapus | ✅ | ✅ | ❌ | ❌ |
| ✅ Verifikasi | ✅ | ✅ | ❌ | ❌ |
| ⚡ Buat Disposisi | ✅ | ✅ | ✅ | ❌ |
| 📥 Download lampiran | ✅ | ✅ | ✅ | ✅ |
| 📥 Export PDF | ✅ | ✅ | ❌ | ❌ |
| 📥 Export Excel | ✅ | ✅ | ❌ | ❌ |
| 🖨️ Cetak Tanda Terima | ✅ | ✅ | ❌ | ❌ |

#### Cara Membuat Surat Masuk

1. Buka menu **Surat Masuk**
2. Klik **"Tambah"** (+)
3. Isi form:

   | Field | Tipe | Wajib | Keterangan |
   |-------|------|:-----:|------------|
   | **Nomor Surat** | Text | ✅ | Nomor surat dari pengirim |
   | **Tanggal Surat** | Date | ✅ | Tanggal surat diterbitkan |
   | **Tanggal Diterima** | Date | ✅ | Tanggal diterima di kantor |
   | **Asal Surat** | Text | ✅ | Instansi/orang yang mengirim |
   | **Perihal** | Text | ✅ | Perihal/isi ringkas surat |
   | **Kode Unit Tujuan** | Dropdown | ✅ | Unit yang dituju |
   | **Lampiran** | Text | ❌ | Jumlah/jenis lampiran |
   | **Isi Ringkas** | Textarea | ❌ | Ringkasan isi surat |
   | **File Lampiran** | Upload | ❌ | Upload file surat (PDF, JPG) |

4. Klik **"Simpan"**

#### Verifikasi Surat Masuk

Setelah surat masuk dicatat, Admin Arsip perlu memverifikasi:
1. Buka detail surat masuk
2. Klik **"Verifikasi"**
3. Surat ditandai sebagai terverifikasi

#### Fitur Lainnya

- **Disposisi**: Kirim surat ke unit lain untuk ditindaklanjuti
- **Upload File**: Upload file lampiran tambahan
- **Download File**: Download file lampiran surat
- **Cetak Tanda Terima**: Cetak bukti penerimaan surat
- **Export PDF/Excel**: Export daftar surat masuk

### 8.2 Surat Keluar

**Menu**: Sidebar → SURAT MENYURAT → Surat Keluar  
**URL**: `/admin/outgoing-letters`

#### Hak Akses per Role

| Aksi | Super Admin | Admin Arsip | Pimpinan | Petugas Pengolah |
|------|:-----------:|:-----------:|:--------:|:----------------:|
| 👁️ Lihat daftar | ✅ | ✅ | ✅ | ✅ |
| 👁️ Lihat detail | ✅ | ✅ | ✅ | ✅ |
| ➕ Buat surat keluar | ✅ | ✅ | ❌ | ✅ |
| ✏️ Ubah | ✅ | ✅ | ❌ | ✅ |
| 🗑️ Hapus | ✅ | ✅ | ❌ | ❌ |
| 👁️ Review | ✅ | ✅ | ❌ | ❌ |
| ✅ Approve | ✅ | ❌ | ✅ | ❌ |
| ✍️ Sign | ✅ | ❌ | ✅ | ❌ |
| 📤 Send (Tandai Terkirim) | ✅ | ❌ | ❌ | ❌ |
| 📥 Export PDF/Excel | ✅ | ✅ | ✅ | ❌ |

#### Alur Surat Keluar Lengkap

**Langkah 1: Buat Surat** (Petugas Pengolah)
1. Buka menu **Surat Keluar**
2. Klik **"Tambah"** (+)
3. Isi form (data surat, tujuan, upload file)
4. Klik **"Simpan"**
5. Status: **Draft**

**Langkah 2: Review** (Admin Arsip)
1. Buka detail surat keluar
2. Periksa isi, lampiran, dan data surat
3. Klik **"Review"** → Status: **Reviewed**
4. Atau edit jika ada yang kurang

**Langkah 3: Approve** (Pimpinan)
1. Buka detail surat keluar yang sudah direview
2. Periksa isi surat
3. Klik **"Approve"** → Status: **Approved**

**Langkah 4: Sign** (Pimpinan)
1. Buka detail surat keluar yang sudah di-approve
2. Klik **"Sign"** → Status: **Signed**
3. Surat resmi ditandatangani

**Langkah 5: Send** (Super Admin)
1. Buka detail surat keluar yang sudah ditandatangani
2. Klik **"Send"** → Status: **Sent**
3. Surat ditandai sudah dikirim

### 8.3 Disposisi

**Menu**: Sidebar → SURAT MENYURAT → Disposisi  
**URL**: `/admin/dispositions`

#### Hak Akses per Role

| Aksi | Super Admin | Admin Arsip | Pimpinan | Petugas Pengolah |
|------|:-----------:|:-----------:|:--------:|:----------------:|
| 👁️ Lihat daftar | ✅ | ✅ | ✅ | ✅ |
| 👁️ Lihat detail | ✅ | ✅ | ✅ | ✅ |
| ➕ Buat | ✅ | ✅ | ✅ | ❌ |
| ✏️ Ubah | ✅ | ✅ | ✅ | ❌ |
| ✅ Complete | ✅ | ✅ | ✅ | ❌ |
| ❌ Cancel | ✅ | ❌ | ❌ | ❌ |

#### Cara Membuat Disposisi

1. Buka menu **Surat Masuk**
2. Pilih surat yang akan didisposisikan
3. Klik **"Buat Disposisi"**
4. Atau buka menu **Disposisi**, klik **"Tambah"** (+)
5. Isi form:
   - **Surat Masuk**: Pilih surat yang akan didisposisikan
   - **Tujuan**: Pilih unit tujuan disposisi
   - **Catatan**: Instruksi/catatan disposisi
   - **Batas Waktu**: Tenggat waktu penyelesaian (opsional)
6. Klik **"Simpan"**

#### Menyelesaikan Disposisi

1. Buka detail disposisi
2. Klik **"Complete"** jika tindak lanjut sudah selesai
3. Status: **Completed**

#### Membatalkan Disposisi (Super Admin saja)

1. Buka detail disposisi
2. Klik **"Cancel"**
3. Isi alasan pembatalan
4. Status: **Cancelled**

---

## 9. Peminjaman & Penyusutan

### 9.1 Peminjaman Arsip

**Menu**: Sidebar → PEMINJAMAN & PENYUSUTAN → Peminjaman Arsip  
**URL**: `/admin/borrows`

#### Hak Akses per Role

| Aksi | Super Admin | Admin Arsip | Pimpinan | Petugas Pengolah |
|------|:-----------:|:-----------:|:--------:|:----------------:|
| 👁️ Lihat daftar | ✅ | ✅ | ✅ | ✅ |
| 👁️ Lihat detail | ✅ | ✅ | ✅ | ✅ |
| ➕ Buat permintaan | ✅ | ✅ | ❌ | ✅ |
| ✏️ Ubah | ✅ | ✅ | ❌ | ❌ |
| 🗑️ Hapus | ✅ | ✅ | ❌ | ❌ |
| ✅ Approve | ✅ | ✅ | ✅ | ❌ |
| ❌ Reject | ✅ | ✅ | ✅ | ❌ |
| ⚡ Take (Ambil) | ✅ | ✅ | ❌ | ❌ |
| ⚡ Return (Kembali) | ✅ | ✅ | ❌ | ✅ |
| 📥 Export PDF | ✅ | ✅ | ✅ | ❌ |
| 🖨️ Cetak Surat Peminjaman | ✅ | ✅ | ❌ | ✅ |
| 📤 Upload Bukti | ✅ | ✅ | ❌ | ✅ |
| ✅ Bulk Approve | ✅ | ✅ | ❌ | ❌ |
| ❌ Bulk Reject | ✅ | ✅ | ❌ | ❌ |
| ❌ Accept Rejection | ✅ | ❌ | ❌ | ✅ |

#### Alur Peminjaman Lengkap

```
[Permintaan] → [Approve] → [Diambil] → [Dikembalikan] ✅
       ↘ [Reject] → Selesai (ditolak)
```

**Langkah 1: Buat Permintaan Peminjaman** (Petugas Pengolah / Super Admin / Admin Arsip)

1. Buka menu **Peminjaman Arsip**
2. Klik **"Tambah"** (+)
3. Isi form:

   | Field | Tipe | Wajib | Keterangan |
   |-------|------|:-----:|------------|
   | **Pilih Arsip** | Search/Dropdown | ✅ | Cari arsip yang akan dipinjam (hanya arsip Active/Vital) |
   | **Nama Peminjam** | Text | ✅ | Nama peminjam (bisa berbeda dengan pembuat) |
   | **Alasan Peminjaman** | Textarea | ✅ | Tujuan/alasan peminjaman |
   | **Batas Waktu** | Date | ✅ | Tanggal batas pengembalian |
   | **Catatan** | Textarea | ❌ | Catatan tambahan |

4. Klik **"Simpan"**
5. Status: **Requested**

**Langkah 2: Approve/Reject** (Admin Arsip / Pimpinan)

**Approve**:
1. Buka daftar peminjaman (filter: Requested)
2. Klik peminjaman yang akan di-approve
3. Klik **"Approve"**
4. Status: **Approved**

**Reject**:
1. Klik **"Reject"**
2. Isi alasan penolakan (wajib)
3. Status: **Rejected**
4. Pemohon mendapat notifikasi penolakan

**Bulk Approve/Reject**:
1. Centang beberapa peminjaman yang dipilih
2. Klik **"Bulk Approve"** atau **"Bulk Reject"**
3. Konfirmasi

**Langkah 3: Accept Rejection** (Petugas Pengolah / Super Admin)

Jika peminjaman ditolak dan pemohon ingin menerima penolakan:
1. Buka detail peminjaman yang rejected
2. Klik **"Accept Rejection"**
3. Peminjaman selesai (tidak bisa diajukan ulang)

**Langkah 4: Take (Ambil Arsip)** (Admin Arsip / Super Admin)

1. Buka peminjaman yang sudah Approved
2. Klik **"Take"** — menandai arsip sudah diambil peminjam
3. Status: **Taken**

**Langkah 5: Return (Kembali Arsip)** (Petugas Pengolah / Admin / Super Admin)

1. Buka peminjaman yang statusnya Taken
2. Klik **"Return"**
3. Upload bukti pengembalian (opsional)
4. Status: **Returned**
5. Arsip kembali tersedia

#### Fitur Lain

- **Cetak Surat Peminjaman**: Generate surat peminjaman resmi
- **Upload Bukti**: Upload scan/foto bukti pengembalian
- **Export PDF**: Export laporan peminjaman
- **Notifikasi**: Notifikasi peminjaman terlambat

### 9.2 Penyusutan

**Menu**: Sidebar → PEMINJAMAN & PENYUSUTAN → Usulan Penyusutan  
**URL**: `/admin/disposals`

#### Hak Akses per Role

| Aksi | Super Admin | Admin Arsip | Pimpinan | Petugas Pengolah |
|------|:-----------:|:-----------:|:--------:|:----------------:|
| 👁️ Lihat daftar | ✅ | ✅ | ✅ | ✅ |
| 👁️ Lihat detail | ✅ | ✅ | ✅ | ✅ |
| ➕ Buat usulan | ✅ | ✅ | ❌ | ✅ |
| ✏️ Ubah | ✅ | ✅ | ❌ | ✅ |
| ⚡ Submit | ✅ | ✅ | ❌ | ✅ |
| 👁️ Review | ✅ | ❌ | ✅ | ❌ |
| ✅ Approve | ✅ | ✅ | ❌ | ❌ |
| ❌ Reject | ✅ | ✅ | ✅ | ❌ |
| ⚡ Execute Musnah | ✅ | ❌ | ❌ | ❌ |
| ⚡ Execute Serah | ✅ | ❌ | ❌ | ❌ |

#### Alur Penyusutan Lengkap

```
[Identifikasi] → [Submit] → [Review] → [Approve/Reject]
                                            │
                                      Approve terpilih
                                            │
                                    ┌───────┴───────┐
                                    ▼               ▼
                               [Musnah]          [Serah]
                                    │               │
                                    ▼               ▼
                          Berita Acara        Berita Acara
                          Pemusnahan          Serah Terima
```

**Aturan Sebelum Memulai**:
- ✅ Hanya arsip **Inaktif** yang bisa diusulkan
- ✅ Masa retensi harus sudah terlampaui
- ❌ Arsip **Vital** tidak bisa diusulkan
- ✅ Nasib akhir JRA harus sesuai:
  - **Musnah** → JRA nasib akhir = "Musnah"
  - **Serah** → JRA nasib akhir = "Permanen"

**Langkah 1: Identifikasi & Buat Usulan** (Petugas Pengolah)

1. Buka menu **Usulan Penyusutan**
2. Klik **"Tambah"** (+)
3. Isi form:

   | Field | Tipe | Wajib | Keterangan |
   |-------|------|:-----:|------------|
   | **Pilih Arsip** | Search | ✅ | Cari arsip Inaktif yang memenuhi syarat |
   | **Jenis Penyusutan** | Dropdown | ✅ | Pilih "Musnah" atau "Serah" |
   | **Alasan** | Textarea | ✅ | Alasan pengusulan penyusutan |
   | **Referensi JRA** | Auto | ✅ | Terisi otomatis dari JRA arsip |
   | **Lembaga Tujuan** | Text | ❌ | Untuk serah: lembaga penerima |

4. Klik **"Simpan"**
5. Status: **Identified**

**Langkah 2: Submit Usulan** (Petugas Pengolah)

1. Buka detail usulan penyusutan yang sudah diidentifikasi
2. Klik **"Submit"**
3. Status: **Proposed**
4. Usulan masuk ke antrian Pimpinan untuk direview

**Langkah 3: Review** (Pimpinan)

1. Buka menu **Usulan Penyusutan** (filter: Proposed)
2. Klik usulan yang masuk
3. Periksa data arsip, JRA, dan alasan penyusutan
4. Klik **"Review"** → Status: **Reviewed**
5. Usulan siap untuk di-approve

**Langkah 4: Approve/Reject** (Admin Arsip / Super Admin)

**Approve**:
1. Buka usulan yang sudah direview
2. Klik **"Approve"**
3. Status: **Approved**
4. Siap dieksekusi

**Reject**:
1. Buka usulan yang sudah direview
2. Klik **"Reject"**
3. Isi alasan penolakan
4. Status: **Rejected**

**Langkah 5: Execute** (Super Admin)

**Untuk Musnah**:
1. Buka usulan yang sudah Approved dengan jenis "Musnah"
2. Klik **"Destroy"**
3. Isi form eksekusi:
   - **Nomor Berita Acara**: Nomor BA pemusnahan
   - **Tanggal Pemusnahan**: Tanggal pelaksanaan
   - **Cara Pemusnahan**: Dibakar, dihancurkan, didaur ulang, dll.
   - **Pelaksana**: Nama petugas pelaksana
4. Klik **"Simpan"**
5. Status: **Destroyed**

**Untuk Serah**:
1. Buka usulan yang sudah Approved dengan jenis "Serah"
2. Klik **"Transfer"**
3. Isi form eksekusi:
   - **Nomor Berita Acara**: Nomor BA serah terima
   - **Tanggal Serah**: Tanggal penyerahan
   - **Lembaga Tujuan**: Nama lembaga penerima
   - **Pelaksana**: Nama petugas pelaksana
4. Klik **"Simpan"**
5. Status: **Transferred**

---

## 10. Laporan & Export

### 10.1 Dashboard Laporan

**Menu**: Sidebar → LAPORAN & EXPORT → Dashboard Laporan  
**URL**: `/admin/reports`

**Akses**: Semua peran

**Tampilan**: Halaman utama modul laporan yang menampilkan:
- Ringkasan laporan yang tersedia
- Laporan tersimpan
- Jadwal laporan otomatis
- Template laporan

#### Hak Akses per Role

| Aksi | Super Admin | Admin Arsip | Pimpinan | Petugas Pengolah |
|------|:-----------:|:-----------:|:--------:|:----------------:|
| 👁️ Lihat dashboard | ✅ | ✅ | ✅ | ✅ |
| ➕ Generate laporan baru | ✅ | ✅ | ✅ | ✅ |
| 👁️ Laporan tersimpan | ✅ | ✅ | ✅ | ❌ |
| 👁️ Jadwal laporan | ✅ | ✅ | ✅ | ❌ |
| 👁️ Template laporan | ✅ | ✅ | ✅ | ❌ |
| 📥 Export PDF | ✅ | ✅ | ✅ | ❌ |
| 📥 Export Excel | ✅ | ✅ | ✅ | ❌ |

### 10.2 Generate Laporan

**URL**: `/admin/reports/generate`

**Langkah-langkah**:

1. Buka menu **Laporan & Export → Generate Laporan**
2. Pilih **Jenis Laporan**:

   | Jenis Laporan | Deskripsi |
   |---------------|-----------|
   | **Arsip** | Data arsip (filter by status, unit, tahun, klasifikasi) |
   | **Peminjaman** | Data peminjaman arsip |
   | **Digitalisasi** | Data proses digitalisasi |
   | **Surat Masuk** | Data surat masuk |
   | **Surat Keluar** | Data surat keluar |
   | **Penyusutan** | Data usulan penyusutan |

3. Atur **Parameter** (tergantung jenis laporan):
   - Status arsip
   - Unit
   - Tahun
   - Rentang tanggal
   - Klasifikasi
   - Format output (PDF/Excel)

4. Klik **"Generate"**
5. Untuk PDF: File akan di-generate dan didownload
6. Untuk Excel: File XLSX akan di-generate dan didownload
7. Laporan juga bisa disimpan untuk akses nanti (Super Admin / Admin Arsip / Pimpinan)

### 10.3 Laporan Terjadwal

**Akses**: super_admin, admin_arsip, pimpinan

**Langkah-langkah**:

1. Buka menu **Laporan → Jadwal**
2. Klik **"Buat Jadwal"**
3. Atur:
   - **Jenis Laporan**: Pilih laporan
   - **Frekuensi**: Harian / Mingguan / Bulanan
   - **Parameter Laporan**: Filter yang digunakan
   - **Penerima**: Pilih user yang akan menerima notifikasi
   - **Format**: PDF / Excel
4. Klik **"Simpan"**
5. Laporan akan otomatis di-generate sesuai jadwal
6. Hasil laporan tersimpan dan bisa diakses dari menu Laporan Tersimpan

### 10.4 Template Laporan

**Akses**: super_admin, admin_arsip, pimpinan

**Langkah-langkah**:

1. Buka menu **Laporan → Template**
2. Klik **"Simpan Sebagai Template"** setelah generate laporan
3. Beri nama template
4. Template bisa digunakan kembali untuk laporan serupa

---

## 11. Sistem

### 11.1 Manajemen User

**Menu**: Sidebar → SISTEM → User  
**URL**: `/admin/users`  
**Akses**: **super_admin** (saja)

**Fungsi**: Mengelola seluruh pengguna aplikasi.

#### Hak Akses

| Aksi | Super Admin |
|------|:-----------:|
| 👁️ Lihat daftar | ✅ |
| ➕ Tambah user | ✅ |
| ✏️ Ubah user | ✅ |
| 🗑️ Hapus user | ✅ |
| ✅ Aktifkan user | ✅ |
| ❌ Nonaktifkan user | ✅ |
| 🔄 Reset password | ✅ |
| 🔑 Lihat data user | ✅ |

#### Halaman Daftar User

**Tampilan**: Tabel dengan kolom:
| Kolom | Keterangan |
|-------|------------|
| Nama | Nama lengkap user |
| Email | Alamat email (username login) |
| Unit | Unit tempat user bekerja |
| Role | Role yang dimiliki (super_admin, admin_arsip, dll) |
| Status | Active / Inactive (label warna) |
| Aksi | Edit, Hapus, Aktifkan/Nonaktifkan |

#### Cara Tambah User Baru

1. Klik **"Tambah User"** (+)
2. Isi form:

   | Field | Tipe | Wajib | Keterangan |
   |-------|------|:-----:|------------|
   | **Nama** | Text | ✅ | Nama lengkap user |
   | **Email** | Email | ✅ | Alamat email (akan menjadi username) |
   | **Password** | Password | ✅ | Minimal 8 karakter |
   | **Konfirmasi Password** | Password | ✅ | Harus sama dengan password |
   | **Unit** | Dropdown | ❌ | Pilih unit (dari master data) |
   | **Jabatan** | Dropdown | ❌ | Pilih jabatan (dari master data) |
   | **Role** | Dropdown | ✅ | Pilih 1 role (super_admin, admin_arsip, pimpinan, petugas_pengolah) |
   | **Status Aktif** | Toggle | ✅ | Aktif = bisa login, Nonaktif = tidak bisa login |

3. Klik **"Simpan"**

#### Cara Edit User

1. Klik tombol **"Edit"** pada user yang akan diedit
2. Ubah data yang diperlukan
3. Klik **"Simpan"**

*Catatan: Password tidak bisa dilihat, hanya bisa di-reset*

#### Cara Nonaktifkan / Aktifkan User

1. Klik tombol **"Nonaktifkan"** (atau **"Aktifkan"**)
2. Konfirmasi

*Kegunaan: Nonaktifkan user yang cuti panjang / pindah tanpa menghapus datanya*

#### Cara Reset Password User

1. Klik tombol **"Reset Password"**
2. Masukkan password baru
3. Konfirmasi password baru
4. User bisa login dengan password baru

#### Cara Hapus User

1. Klik tombol **"Hapus"**
2. Konfirmasi penghapusan
3. User dihapus dari sistem

*Perhatian: Hapus user hanya jika sudah benar-benar tidak diperlukan*

### 11.2 Manajemen Role

**Menu**: Sidebar → SISTEM → Role  
**URL**: `/admin/roles`  
**Akses**: **super_admin** (saja)

**Fungsi**: Mengelola role (peran) dan permission (hak akses) pengguna.

#### Hak Akses

| Aksi | Super Admin |
|------|:-----------:|
| 👁️ Lihat daftar role | ✅ |
| 👁️ Lihat permission tiap role | ✅ |
| ➕ Tambah role baru | ✅ |
| ✏️ Ubah role & permission | ✅ |
| 🗑️ Hapus role | ✅ |

#### Halaman Daftar Role

**Tampilan**: Tabel dengan kolom:
| Kolom | Keterangan |
|-------|------------|
| Nama Role | Nama peran (super_admin, admin_arsip, dll) |
| Jumlah User | Berapa user yang menggunakan role ini |
| Aksi | Edit, Hapus |

#### Cara Membuat Role Baru

1. Klik **"Tambah Role"** (+)
2. Isi **Nama Role** (contoh: "kepala_sub_bagian")
3. Pilih **Permission** yang diinginkan:

   Permission dikelompokkan per modul:
   | Grup Modul | Contoh Permission |
   |------------|-------------------|
   | Dashboard | dashboard.view, dashboard.executive, dashboard.analytics |
   | Unit Kerja | units.view, units.create, units.update, units.delete |
   | Jabatan | positions.view, positions.create, positions.update, positions.delete |
   | Klasifikasi | classifications.view, classifications.create, dll |
   | JRA | retentions.view, retentions.create, dll |
   | SKKA | security_levels.view, security_levels.create, dll |
   | Tag | tags.view, tags.create, dll |
   | Lokasi | storage_locations.view, storage_locations.create, dll |
   | Arsip | archives.view, archives.create, archives.approve, dll |
   | File Arsip | archive_files.view, archive_files.upload, dll |
   | Alih Media | digitizations.view, digitizations.create, dll |
   | OCR | ocr.view, ocr.process, dll |
   | Surat Masuk | incoming_letters.view, incoming_letters.create, dll |
   | Surat Keluar | outgoing_letters.view, outgoing_letters.create, dll |
   | Disposisi | dispositions.view, dispositions.create, dll |
   | Peminjaman | borrows.view, borrows.request, borrows.approve, dll |
   | Penyusutan | disposals.view, disposals.create, dll |
   | Laporan | reports.view, reports.export_pdf, dll |
   | Arsip Vital | vital_archives.view, vital_archives.create, dll |
   | Arsip Terjaga | guarded_archives.view, guarded_archives.create, dll |
   | User | users.view, users.create (super admin only) |
   | Role | roles.view, roles.create (super admin only) |
   | Audit | audit_logs.view (terbatas) |
   | Pengaturan | settings.view (super admin only) |
   | Notifikasi | notifications.view |

4. Centang permission yang diinginkan (bisa per grup atau individu)
5. Klik **"Simpan"**

#### Cara Edit Role

1. Klik role yang akan diedit
2. Ubah nama role (jika perlu)
3. Centang/centang ulang permission
4. Klik **"Simpan"**

#### Cara Hapus Role

1. Klik **"Hapus"**
2. Konfirmasi

*Catatan: Jangan hapus role yang masih memiliki user. Pindahkan user ke role lain terlebih dahulu.*

#### Role Bawaan

| Role | Deskripsi |
|------|-----------|
| **super_admin** | Akses penuh semua fitur (130+ permission) |
| **admin_arsip** | Mengelola kearsipan, master data, verifikasi, approve |
| **pimpinan** | Dashboard eksekutif, persetujuan, monitoring |
| **petugas_pengolah** | Input data operasional |

### 11.3 Audit Trail

**Menu**: Sidebar → SISTEM → Audit Trail  
**URL**: `/admin/audit-logs`  
**Akses**: super_admin, admin_arsip, pimpinan

**Fungsi**: Mencatat setiap aktivitas yang terjadi di aplikasi untuk keperluan audit dan monitoring.

#### Hak Akses

| Aksi | Super Admin | Admin Arsip | Pimpinan |
|------|:-----------:|:-----------:|:--------:|
| 👁️ Lihat log | ✅ | ✅ | ✅ |
| 📥 Export log | ✅ | ✅ | ❌ |
| 🗑️ Hapus per item | ✅ | ❌ | ❌ |
| 🗑️ Hapus massal | ✅ | ❌ | ❌ |
| 🧹 Hapus semua | ✅ | ❌ | ❌ |

#### Informasi yang Tercatat

Setiap entri log mencatat:
- **Waktu**: Tanggal dan jam kejadian
- **User**: Nama pengguna yang melakukan aksi
- **Aksi**: Jenis aksi (create, update, delete, approve, reject, dll)
- **Module**: Modul yang diakses (Archives, Borrows, Units, dll)
- **Deskripsi**: Keterangan detail aktivitas
- **IP Address**: Alamat IP pengguna

#### Filter yang Tersedia

| Filter | Fungsi |
|--------|--------|
| **Module** | Pilih modul tertentu (arsip, surat, dll) |
| **Action** | Pilih jenis aksi (create, update, dll) |
| **User** | Filter berdasarkan pengguna |
| **Tanggal** | Rentang tanggal |

#### Tips Penggunaan

- **Monitoring harian**: Filter berdasarkan tanggal hari ini
- **Investigasi**: Filter berdasarkan user + module tertentu
- **Export**: Simpan log sebagai referensi audit

### 11.4 Pengaturan

**Menu**: Sidebar → SISTEM → Pengaturan  
**URL**: `/admin/settings`  
**Akses**: **super_admin**

**Fungsi**: Pengaturan sistem aplikasi.

#### Hak Akses

| Aksi | Super Admin |
|------|:-----------:|
| ✏️ Update pengaturan aplikasi | ✅ |
| 💾 Backup database | ✅ |
| 🔄 Restore database | ✅ |
| 🗑️ Hapus file backup | ✅ |
| 🧹 Clear cache | ✅ |

#### Pengaturan Aplikasi

**Field yang dapat diubah**:
| Field | Tipe | Keterangan |
|-------|------|------------|
| **Nama Aplikasi** | Text | Nama yang tampil di header browser dan sidebar |
| **Logo** | Upload | Upload file gambar logo (PNG, JPG) |
| **Alamat** | Textarea | Alamat kantor |
| **Email** | Email | Email kontak aplikasi |
| **Telepon** | Text | Nomor telepon kantor |

#### Backup Database

**Langkah-langkah**:

1. Buka menu **Sistem → Pengaturan**
2. Scroll ke bagian **Backup Database**
3. Klik tombol **"Backup"**
4. Tunggu proses backup (beberapa detik)
5. File backup akan muncul di daftar backup dengan format:
   - Nama file: `backup-{tanggal}-{waktu}.sql` / `.zip`
   - Ukuran file
   - Tanggal backup

**Tips Backup**:
- Lakukan backup secara rutin (minimal 1x minggu)
- Sebelum melakukan perubahan besar (update, migrasi)
- Download backup ke komputer lokal untuk aman
- Hapus backup lama yang tidak diperlukan

#### Restore Database

**Peringatan**: Restore akan menghapus semua data saat ini dan menggantinya dengan data backup!

**Langkah-langkah**:

1. Buka menu **Sistem → Pengaturan**
2. Scroll ke bagian **Backup Database**
3. Pilih file backup dari daftar
4. Klik tombol **"Restore"**
5. Konfirmasi (peringatan akan muncul)
6. Tunggu proses restore selesai
7. Aplikasi akan menggunakan data dari backup

#### Clear Cache

1. Klik tombol **"Clear Cache"**
2. Cache aplikasi akan dibersihkan
3. Berguna jika ada perubahan yang tidak muncul di tampilan

### 11.5 Notifikasi

**Akses**: Semua peran

**Fungsi**: Sistem notifikasi internal — memberitahu pengguna tentang event-event penting.

#### Hak Akses

| Aksi | Super Admin | Admin Arsip | Pimpinan | Petugas Pengolah |
|------|:-----------:|:-----------:|:--------:|:----------------:|
| 👁️ Lihat notifikasi | ✅ | ✅ | ✅ | ✅ |
| ✅ Tandai sudah dibaca | ✅ | ✅ | ✅ | ✅ |
| ✅ Tandai semua dibaca | ✅ | ✅ | ✅ | ✅ |

#### Cara Mengakses Notifikasi

1. Klik ikon **Bell** (🔔) di pojok kanan atas halaman
2. Dropdown notifikasi akan terbuka
3. Notifikasi baru ditandai dengan **bold** atau indikator
4. Klik notifikasi untuk melihat detail
5. Klik **"Tandai Semua Dibaca"** untuk membersihkan

#### Jenis Notifikasi

| Event | Penerima |
|-------|----------|
| Permintaan peminjaman baru | Admin Arsip, Pimpinan |
| Peminjaman di-approve | Pemohon (Petugas Pengolah) |
| Peminjaman di-reject | Pemohon (Petugas Pengolah) |
| Arsip telah dikembalikan | Admin Arsip |
| Digitalisasi menunggu QC | Admin Arsip |
| Digitalisasi menunggu approve | Admin Arsip |
| Usulan penyusutan baru | Pimpinan |
| Edit request arsip vital | Admin Arsip |

### 11.6 Profile

**Akses**: Semua peran

**Fungsi**: Pengaturan profil pribadi pengguna.

#### Hak Akses

| Aksi | Semua Role |
|------|:----------:|
| 👁️ Lihat profil | ✅ |
| ✏️ Ubah nama & unit | ✅ |
| 🔑 Ubah password | ✅ |
| 🖼️ Upload foto profil | ✅ |
| 🗑️ Hapus foto profil | ✅ |

#### Cara Mengubah Profil

1. Klik foto profil/inisial di pojok kanan atas
2. Pilih **"Profile"** atau **"Pengaturan Profil"**
3. Ubah data yang diperlukan:
   - **Nama**: Nama lengkap
   - **Email**: (tidak bisa diubah — hubungi admin jika perlu)
   - **Unit**: Pilih unit
   - **Jabatan**: Pilih jabatan
4. Klik **"Simpan"**

#### Cara Mengubah Password

1. Buka menu **Profile**
2. Pilih tab **"Password"**
3. Masukkan **Password Saat Ini**
4. Masukkan **Password Baru** (minimal 8 karakter)
5. Masukkan **Konfirmasi Password Baru**
6. Klik **"Simpan"**

#### Cara Upload Foto Profil

1. Buka menu **Profile**
2. Klik area foto profil (atau tombol upload)
3. Pilih file gambar dari komputer (JPG, PNG, maks 2MB)
4. Foto akan terupload dan tampil

#### Cara Hapus Foto Profil

1. Buka menu **Profile**
2. Klik tombol **"Hapus Foto"**
3. Foto akan diganti dengan inisial nama

---

## 12. Workflow Peran

### 12.1 Super Admin

**Akses**: Penuh ke semua fitur

#### Tugas Utama

| Modul | Tugas |
|-------|-------|
| **Sistem** | Kelola user, role, permission |
| **Sistem** | Backup & restore database |
| **Sistem** | Clear cache, pengaturan aplikasi |
| **Audit** | Lihat & hapus log aktivitas |
| **Master Data** | Kelola seluruh master data (CRUD penuh) |
| **Arsip** | Akses penuh (buat, verifikasi, approve, hapus) |
| **Penyusutan** | Eksekusi pemusnahan & serah terima |
| **Surat Keluar** | Tandai surat sudah dikirim |
| **Laporan** | Generate, export, jadwalkan, template |

#### Saran Workflow Harian

1. **Pagi (08:00)** — Login → Dashboard Utama → Cek ringkasan
2. **Management User (08:15)** — Menu Sistem → User:
   - Cek apakah ada user baru yang perlu dibuat
   - Aktifkan/nonaktifkan user yang diperlukan
3. **Cek Audit Trail (08:30)** — Menu Sistem → Audit Trail:
   - Filter aktivitas hari ini
   - Monitor aktivitas yang mencurigakan
4. **Backup Database (09:00)** — Menu Sistem → Pengaturan → Backup
   - Lakukan backup jika terakhir > 1 minggu
5. **Pengaturan (09:15)** — Sesuaikan pengaturan jika ada perubahan
6. **Master Data (09:30)** — Periksa master data:
   - Tambah unit/jabatan baru jika ada
   - Update data yang berubah
7. **Sore (16:00)** — Cek notifikasi, pastikan tidak ada issue

#### Tugas Berkala

| Frekuensi | Tugas |
|-----------|-------|
| **Harian** | Monitor audit trail, cek user |
| **Mingguan** | Backup database |
| **Bulanan** | Review role & permission, bersihkan backup lama |
| **Saat Diperlukan** | Buat user baru, reset password, restore data |

### 12.2 Admin Arsip

**Akses**: Operasional kearsipan penuh

#### Tugas Utama

| Modul | Tugas |
|-------|-------|
| **Arsip** | Verifikasi & approve arsip baru |
| **Arsip Vital** | Verifikasi registrasi, approve edit request |
| **Digitalisasi** | QC Approve, Verifikasi, Approve hasil digitalisasi |
| **Peminjaman** | Approve/reject peminjaman, kelola pengembalian |
| **Surat** | Verifikasi surat masuk, review surat keluar |
| **Master Data** | Kelola data referensi (CRUD penuh) |
| **Disposisi** | Buat & selesaikan disposisi |
| **Laporan** | Generate & export laporan |
| **Audit Trail** | Lihat log aktivitas |

#### Saran Workflow Harian

1. **Pagi (08:00)** — Login → Dashboard Utama:
   - Cek statistik: ada berapa arsip baru?
   - Cek notifikasi: peminjaman baru, digitalisasi menunggu
2. **Cek Peminjaman (08:15)** — Menu **Peminjaman**:
   - Approve/reject permintaan peminjaman baru
   - Tandai arsip yang sudah dikembalikan (Return)
3. **Verifikasi Arsip (08:30)** — Menu **Arsip** → filter status: Verification:
   - Periksa data arsip yang menunggu verifikasi
   - Approve atau Reject
4. **Cek Arsip Vital (09:00)** — Menu **KMA 609 → Arsip Vital**:
   - Verifikasi registrasi vital baru
   - Approve/reject edit request
5. **Cek Digitalisasi (09:30)** — Menu **Alih Media**:
   - QC Approve hasil scan yang sudah selesai
   - Verifikasi digitalisasi
   - Approve final
6. **Master Data (10:00)** — Sesuai kebutuhan:
   - Tambah unit/jabatan baru
   - Update JRA, klasifikasi, dll.
7. **Surat (10:30)** — Menu **Surat**:
   - Verifikasi surat masuk baru
   - Review surat keluar yang menunggu
8. **Sore (16:00)** — Generate laporan jika diperlukan

### 12.3 Pimpinan

**Akses**: Monitoring dan persetujuan

#### Tugas Utama

| Modul | Tugas |
|-------|-------|
| **Dashboard Pimpinan** | Monitoring eksekutif harian |
| **Dashboard Arsip** | Analisis data kearsipan |
| **Penyusutan** | Review usulan penyusutan |
| **Peminjaman** | Approve peminjaman |
| **Surat Keluar** | Approve & sign surat keluar |
| **Arsip Vital** | Verifikasi registrasi vital |
| **Laporan** | Generate, export, lihat laporan |
| **Audit Trail** | Monitoring aktivitas |

#### Saran Workflow Harian

1. **Pagi (08:00)** — Login → Dashboard Pimpinan:
   - Lihat ringkasan eksekutif
   - Cek approval yang menunggu
2. **Dashboard Arsip** — Lihat statistik & analisis
3. **Cek Penyusutan (08:30)** — Menu **Usulan Penyusutan**:
   - Review usulan baru
   - Kirim ke approve (jika setuju) atau reject
4. **Cek Surat Keluar (09:00)** — Menu **Surat Keluar**:
   - Approve surat yang sudah direview
   - Sign surat yang sudah di-approve
5. **Cek Peminjaman (09:30)** — Approve peminjaman jika diperlukan
6. **Monitoring (10:00)** — Menu **Audit Trail**:
   - Pantau aktivitas pengguna
7. **Sore (15:00)** — Laporan:
   - Generate laporan untuk rapat/bulanan
   - Export PDF/Excel

### 12.4 Petugas Pengolah

**Akses**: Input data operasional

#### Tugas Utama

| Modul | Tugas |
|-------|-------|
| **Arsip** | Input arsip baru (draft), edit milik sendiri |
| **Arsip Vital** | Registrasi arsip vital, buat edit request |
| **Arsip Terjaga** | Registrasi arsip terjaga |
| **Digitalisasi** | Input, scan, OCR, QC |
| **Peminjaman** | Buat permintaan, upload bukti, return |
| **Penyusutan** | Buat usulan penyusutan, submit |
| **Surat Masuk** | Input surat masuk |
| **Surat Keluar** | Input surat keluar |
| **File Arsip** | Upload & download file |
| **Laporan** | Lihat laporan |

#### Saran Workflow Harian

1. **Pagi (08:00)** — Login → Dashboard Utama
2. **Input Arsip Baru (08:15)** — Menu **Arsip → Tambah**:
   - Input arsip baru sesuai surat/dokumen yang diterima
   - Upload file digital
   - Simpan (status Draft)
3. **Registrasi Arsip Vital (09:00)** — Jika ada arsip bernilai vital:
   - Menu **Arsip Vital → Registrasi Baru**
4. **Input Surat (09:30)** — Menu **Surat**:
   - Input surat masuk yang baru diterima
   - Input surat keluar yang akan dikirim
5. **Peminjaman (10:00)** — Jika ada yang perlu pinjam arsip:
   - Menu **Peminjaman → Tambah**
   - Isi data peminjaman
6. **Digitalisasi (10:30)** — Menu **Alih Media**:
   - Upload hasil scan
   - Proses OCR
   - QC hasil
7. **Sore (14:00)** — Lanjutkan input data atau:
   - Upload bukti pengembalian peminjaman
   - Submit usulan penyusutan
   - Buat edit request arsip vital (jika diperlukan)

---

## 13. Pemecahan Masalah Umum

### 13.1 Masalah Login

#### Gagal Login - "Email atau password salah"

| Kemungkinan | Solusi |
|-------------|--------|
| Salah ketik email | Periksa kembali email, pastikan tidak ada spasi |
| Salah ketik password | Periksa Caps Lock, password case-sensitive |
| Lupa password | Klik "Lupa Password?" dan ikuti petunjuk reset |

#### Gagal Login - "Akun Anda dinonaktifkan"

**Penyebab**: Status akun Anda sedang nonaktif (dinonaktifkan oleh Super Admin)

**Solusi**:
1. Hubungi Super Admin untuk mengaktifkan kembali akun
2. Super Admin bisa mengaktifkan dari menu User

#### Gagal Login - "Terlalu banyak percobaan login"

**Penyebab**: Sistem mendeteksi lebih dari 5 percobaan login gagal dalam 1 menit

**Solusi**:
1. Tunggu 1 menit
2. Coba login kembali dengan data yang benar
3. Jika lupa password, gunakan fitur "Lupa Password"

#### Tidak Bisa Login Sama Sekali

1. Periksa koneksi internet
2. Coba akses website dari browser lain
3. Coba akses dari perangkat lain
4. Jika tetap tidak bisa, hubungi Super Admin

### 13.2 Masalah Hak Akses

#### Halaman Error 403 (Forbidden)

**Tampilan**: Halaman putih dengan teks "403 - This action is unauthorized"

**Penyebab**: Anda tidak memiliki permission untuk mengakses halaman atau melakukan aksi tersebut

**Solusi**:
1. Hubungi Super Admin
2. Informasikan halaman/aksi apa yang ingin Anda akses
3. Super Admin akan mengecek dan menambahkan permission ke role Anda

#### Menu Tidak Muncul di Sidebar

**Penyebab**: Role Anda tidak memiliki permission untuk menu tersebut

**Solusi**:
1. Menu memang tidak tersedia untuk role Anda
2. Jika merasa perlu akses, hubungi Super Admin

#### Error 403 saat Approve / Hapus

**Penyebab**: Aksi tersebut memang dibatasi untuk role Anda

**Contoh**:
- Petugas Pengolah tidak bisa approve arsip
- Admin Arsip tidak bisa hapus audit log
- Pimpinan tidak bisa hapus data

**Solusi**: Minta user dengan role yang sesuai untuk melakukan aksi tersebut

### 13.3 Masalah Upload File

#### File Gagal Upload

| Kemungkinan | Solusi |
|-------------|--------|
| File terlalu besar (max 100MB) | Kompres file atau bagi menjadi beberapa bagian |
| Format tidak didukung | Gunakan format: PDF, JPG, PNG, DOC, DOCX, XLS, XLSX |
| Koneksi internet lambat | Coba upload di jaringan yang lebih stabil |
| Storage penuh | Hubungi Super Admin untuk membersihkan storage |

#### Upload Tapi File Tidak Muncul

1. Refresh halaman (F5)
2. Periksa tab File di halaman detail
3. Jika masih tidak muncul, coba upload ulang

### 13.4 Masalah Tampilan

#### Halaman Tidak Bisa Dimuat

**Langkah-langkah**:

1. **Refresh halaman**: Tekan F5 atau Ctrl+R
2. **Clear cache browser**:
   - Chrome: Settings → Privacy & Security → Clear browsing data
   - Firefox: Settings → Privacy & Security → Clear Data
   - Edge: Settings → Privacy & Services → Clear browsing data
3. **Logout & login ulang**
4. **Coba browser lain**: Chrome, Firefox, Edge, atau Opera

#### Tampilan Berantakan / CSS Rusak

1. Clear cache browser
2. Refresh halaman
3. Jika masih, laporkan ke Super Admin

#### Data Tidak Muncul / Tidak Sesuai

1. Refresh halaman
2. Cek filter yang dipilih (mungkin ada filter yang menyembunyikan data)
3. Kosongkan keyword pencarian
4. Pastikan Anda memiliki akses ke data tersebut

#### Halaman Lemot

1. Tutup tab browser yang tidak perlu
2. Kurangi jumlah filter/pencarian yang rumit
3. Refresh halaman
4. Jika terus-menerus lemot, laporkan ke Super Admin

### 13.5 Masalah Data

#### Data Ganda / Duplikat

1. Jangan hapus sendiri — hubungi Super Admin
2. Super Admin bisa menghapus data duplikat dari menu terkait

#### Data Tidak Bisa Dihapus

**Penyebab**: Data memiliki relasi dengan data lain

**Contoh**:
- Unit tidak bisa dihapus karena memiliki unit anak
- Jabatan tidak bisa dihapus karena memiliki user
- Klasifikasi tidak bisa dihapus karena digunakan JRA

**Solusi**: Hapus data terkait terlebih dahulu, atau nonaktifkan saja

#### Peminjaman Tidak Bisa Dibuat

**Penyebab umum**:
- Arsip tidak berstatus Active atau Vital
- Arsip sedang dipinjam
- Arsip sudah diusulkan penyusutan

**Solusi**: Periksa status arsip, pastikan tersedia

#### Penyusutan Tidak Bisa Disubmit

**Penyebab umum**:
- Arsip belum Inaktif (masih Active)
- Masa retensi belum terlampaui
- Arsip adalah arsip Vital
- Orang yang submit bukan Petugas Pengolah

**Solusi**: Periksa syarat-syarat penyusutan

### 13.6 Error & Pesan Kesalahan

#### Error 500 (Internal Server Error)

| Langkah | Cara |
|---------|------|
| 1 | Refresh halaman — mungkin error sementara |
| 2 | Logout & login ulang |
| 3 | Hubungi Super Admin dengan screenshot error |

#### Error 404 (Halaman Tidak Ditemukan)

1. Periksa URL yang dimasukkan
2. Pastikan data yang dicari masih ada
3. Kembali ke halaman sebelumnya

#### Error 419 (Page Expired)

1. Kembali ke halaman sebelumnya
2. Refresh halaman
3. Coba lagi

#### "Data tidak ditemukan"

1. Data mungkin sudah dihapus
2. Filter mungkin terlalu ketat
3. Reset filter dan coba lagi

#### "Anda tidak memiliki akses"

1. Anda memang tidak memiliki permission untuk aksi tersebut
2. Hubungi Super Admin jika perlu akses

---

## Tips & Praktik Terbaik

### Keamanan

1. **Gunakan password kuat**: Minimal 8 karakter, kombinasi huruf besar, huruf kecil, angka, dan simbol
2. **Jangan share akun**: Setiap pengguna punya akun sendiri
3. **Logout setelah selesai**: Terutama di komputer bersama
4. **Ganti password berkala**: Disarankan setiap 3 bulan
5. **Laporkan aktivitas mencurigakan**: Ke Super Admin

### Penggunaan Sehari-hari

1. **Input data segera**: Jangan menunda input arsip/surat
2. **Upload file digital**: Scan arsip fisik dan upload sebagai backup
3. **Cek notifikasi**: Periksa notifikasi secara rutin
4. **Gunakan filter**: Manfaatkan filter untuk menemukan data dengan cepat
5. **Export laporan**: Simpan laporan secara berkala untuk referensi

### Untuk Super Admin

1. **Backup rutin**: Minimal 1x minggu
2. **Monitor audit trail**: Cek aktivitas mencurigakan
3. **Review permission**: Pastikan role memiliki permission yang tepat
4. **Bersihkan backup lama**: Hapus backup yang sudah tidak diperlukan
5. **Update data master**: Pastikan data master selalu up-to-date

---

## Kontak & Dukungan

Jika mengalami masalah yang tidak dapat diatasi dengan panduan ini, hubungi:

| Kebutuhan | Kontak |
|-----------|--------|
| Masalah teknis / error aplikasi | Super Admin / Admin IT |
| Permintaan hak akses baru | Super Admin |
| Lupa password | Gunakan fitur "Lupa Password" atau hubungi Super Admin |
| Saran & masukan | Super Admin / Admin Arsip |
| Laporan bug | Super Admin (sertakan screenshot) |

---

*Dokumen ini dibuat secara otomatis dari sistem SARI v1.0*
*Last updated: 22 Juni 2026*
