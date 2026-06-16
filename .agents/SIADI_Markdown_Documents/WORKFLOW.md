WORKFLOW.md
Sistem Informasi Arsip Digital Terintegrasi (SIADI)
Versi 1.0
________________________________________
1. TUJUAN
Dokumen ini mendefinisikan alur bisnis (business workflow) untuk seluruh modul utama SIADI.
Workflow digunakan sebagai acuan:
•	Backend Development
•	Frontend Development
•	Approval System
•	Notification System
•	Audit Trail
•	Dashboard Analytics
________________________________________
2. WORKFLOW ARSIP DINAMIS
Tujuan
Mengelola siklus hidup arsip sejak dibuat hingga penyusutan.
________________________________________
Alur Utama
DRAFT ↓ VERIFICATION ↓ ACTIVE ↓ INACTIVE ↓ RETENTION REVIEW ↓ PERMANENT / DESTROYED
________________________________________
Detail Status
DRAFT
Dibuat oleh:
•	Petugas Pengolah
Aksi:
•	Edit
•	Upload File
•	Hapus Draft
________________________________________
VERIFICATION
Diverifikasi oleh:
•	Admin Arsip
Aksi:
•	Approve
•	Reject
________________________________________
ACTIVE
Arsip digunakan aktif.
Aksi:
•	Search
•	Download
•	Borrow
________________________________________
INACTIVE
Retensi aktif berakhir.
Dipindahkan ke penyimpanan inaktif.
________________________________________
RETENTION REVIEW
Menunggu evaluasi JRA.
________________________________________
PERMANENT
Arsip permanen.
Tidak dapat dihapus.
________________________________________
DESTROYED
Arsip dimusnahkan.
Hanya metadata yang tersisa.
________________________________________
3. WORKFLOW ALIH MEDIA ARSIP
Tujuan
Digitalisasi arsip fisik.
________________________________________
Flow
REGISTER ↓ SCAN ↓ OCR ↓ QC ↓ VERIFICATION ↓ APPROVED ↓ ARCHIVED
________________________________________
REGISTER
Pelaksana:
Petugas
Data:
•	Nomor Register
•	Lokasi Arsip
•	Jumlah Berkas
________________________________________
SCAN
Pelaksana:
Petugas
Output:
•	PDF
•	Image
________________________________________
OCR
Sistem
Output:
•	Full Text
•	Metadata
________________________________________
QC
Pelaksana:
Admin Arsip
Keputusan:
QC ├── APPROVED └── REVISION
________________________________________
VERIFICATION
Admin Arsip
Keputusan:
VERIFY ├── APPROVED └── REJECTED
________________________________________
APPROVED
Generate:
•	QR Code
•	SHA256 Hash
•	Berita Acara
________________________________________
4. WORKFLOW SURAT MASUK
Flow
DRAFT ↓ REGISTERED ↓ VERIFIED ↓ DISPOSITION ↓ COMPLETED
________________________________________
DRAFT
Input surat.
________________________________________
REGISTERED
Nomor agenda diberikan.
________________________________________
VERIFIED
Admin Arsip melakukan validasi.
________________________________________
DISPOSITION
Diteruskan ke pejabat terkait.
________________________________________
COMPLETED
Tindak lanjut selesai.
________________________________________
5. WORKFLOW DISPOSISI
Flow
NEW ↓ READ ↓ IN_PROGRESS ↓ COMPLETED
________________________________________
NEW
Disposisi dibuat.
Notifikasi terkirim.
________________________________________
READ
Penerima membuka disposisi.
________________________________________
IN_PROGRESS
Sedang ditindaklanjuti.
________________________________________
COMPLETED
Tugas selesai.
________________________________________
6. WORKFLOW SURAT KELUAR
Flow
DRAFT ↓ REVIEW ↓ APPROVAL ↓ SIGNED ↓ SENT ↓ ARCHIVED
________________________________________
DRAFT
Disusun petugas.
________________________________________
REVIEW
Admin Arsip melakukan pemeriksaan.
________________________________________
APPROVAL
Pimpinan menyetujui.
________________________________________
SIGNED
Ditandatangani elektronik.
________________________________________
SENT
Dikirim ke tujuan.
________________________________________
ARCHIVED
Masuk arsip dinamis.
________________________________________
7. WORKFLOW PEMINJAMAN ARSIP
Flow
REQUESTED ↓ APPROVED ↓ BORROWED ↓ RETURNED
________________________________________
REQUESTED
Peminjam mengajukan.
________________________________________
APPROVED
Admin menyetujui.
________________________________________
BORROWED
Arsip dipinjam.
Tanggal pinjam tercatat.
________________________________________
RETURNED
Arsip kembali.
Tanggal kembali tercatat.
________________________________________
Overdue
Jika lewat batas:
BORROWED ↓ OVERDUE
Sistem mengirim reminder.
________________________________________
8. WORKFLOW PENYUSUTAN ARSIP
Flow
IDENTIFIED ↓ PROPOSED ↓ REVIEWED ↓ APPROVED ↓ DESTROYED / TRANSFERRED
________________________________________
IDENTIFIED
Sistem mendeteksi retensi habis.
Scheduler berjalan harian.
________________________________________
PROPOSED
Usulan dibuat.
Pelaksana:
Petugas
________________________________________
REVIEWED
Admin Arsip melakukan review.
________________________________________
APPROVED
Pimpinan menyetujui.
________________________________________
DESTROYED
Berita acara pemusnahan dibuat.
________________________________________
TRANSFERRED
Berita acara serah dibuat.
________________________________________
9. WORKFLOW RETENSI OTOMATIS
Daily Job
Cron Job:
Setiap 00:00
________________________________________
Logic
IF
today >= archive_date + active_retention
THEN
status = inactive
________________________________________
IF
today >= inactive_retention
THEN
create disposal candidate
________________________________________
10. WORKFLOW QR VERIFICATION
Flow
SCAN QR ↓ VALIDATE TOKEN ↓ VALIDATE HASH ↓ SHOW RESULT
________________________________________
Result
VALID
atau
INVALID
________________________________________
11. WORKFLOW OCR
Flow
UPLOAD FILE ↓ QUEUE OCR ↓ PROCESS OCR ↓ EXTRACT TEXT ↓ INDEX SEARCH
________________________________________
Failure Handling
OCR FAILED ↓ RETRY ↓ MANUAL REVIEW
________________________________________
12. WORKFLOW AUDIT LOG
Trigger
Semua aktivitas penting.
________________________________________
Dicatat Saat
LOGIN
LOGOUT
CREATE
UPDATE
DELETE
APPROVE
REJECT
DOWNLOAD
EXPORT
VERIFY
BORROW
RETURN
________________________________________
Struktur
User ↓ Action ↓ Module ↓ Timestamp ↓ IP Address
________________________________________
13. WORKFLOW NOTIFICATION
Trigger
Arsip Baru
Disposisi Baru
Retensi Habis
Peminjaman
Persetujuan
Penyusutan
________________________________________
Flow
EVENT ↓ QUEUE ↓ SEND ↓ READ
________________________________________
14. WORKFLOW SECURITY LEVEL
TERBUKA
Semua role.
________________________________________
TERBATAS
Role tertentu.
________________________________________
RAHASIA
Admin Arsip
Pimpinan
Super Admin
________________________________________
SANGAT RAHASIA
Pimpinan
Super Admin
________________________________________
Validation
Saat membuka file:
CHECK ROLE ↓ CHECK SECURITY LEVEL ↓ ALLOW / DENY
________________________________________
15. WORKFLOW DASHBOARD
Real-Time Counters
Arsip Aktif
Arsip Inaktif
Alih Media
Peminjaman
Penyusutan
Disposisi
________________________________________
Refresh
Setiap 5 menit
atau
WebSocket
________________________________________
16. WORKFLOW BACKUP
Daily Backup
Database ↓ Storage ↓ Compress ↓ Store Backup
________________________________________
Retention Backup
Harian : 30 Hari
Mingguan : 12 Minggu
Bulanan : 12 Bulan
________________________________________
17. NOTIFICATION MATRIX
Event	Petugas	Admin	Pimpinan
Arsip Baru	✓	✓	-
QC Gagal	✓	✓	-
Alih Media Disetujui	✓	✓	-
Disposisi Baru	✓	✓	✓
Surat Menunggu Approval	-	✓	✓
Retensi Habis	-	✓	✓
Penyusutan Disetujui	✓	✓	✓
________________________________________
18. STATE MACHINE SUMMARY
Archive
Draft → Verification → Active → Inactive → Permanent
atau
Draft → Verification → Active → Inactive → Destroyed
________________________________________
Digitization
Register → Scan → OCR → QC → Verification → Approved
________________________________________
Incoming Letter
Draft → Registered → Verified → Disposition → Completed
________________________________________
Outgoing Letter
Draft → Review → Approval → Signed → Sent → Archived
________________________________________
Borrow
Requested → Approved → Borrowed → Returned
________________________________________
Disposal
Identified → Proposed → Reviewed → Approved → Destroyed / Transferred
