RBAC.md
Role Based Access Control
Sistem Informasi Arsip Digital Terintegrasi (SIADI)
Versi 1.0
________________________________________
1. TUJUAN
Dokumen ini mendefinisikan:
•	Struktur role
•	Permission
•	Hak akses menu
•	Hak akses data
•	Workflow approval
Sistem menggunakan:
•	Laravel Policy
•	Laravel Gate
•	Spatie Permission
________________________________________
2. ROLE HIERARCHY
SUPER ADMIN │ ├── ADMIN ARSIP │ ├── PIMPINAN │ └── PETUGAS PENGOLAH
________________________________________
3. DATA SCOPE
GLOBAL
Dapat mengakses seluruh data.
Role:
•	Super Admin
________________________________________
UNIT
Hanya dapat mengakses data unit sendiri.
Role:
•	Admin Arsip
•	Petugas Pengolah
________________________________________
READ ONLY GLOBAL
Dapat melihat seluruh data namun tidak mengubah.
Role:
•	Pimpinan
________________________________________
4. PERMISSION NAMING STANDARD
Format:
module.action
Contoh:
archives.view
archives.create
archives.update
archives.delete
archives.approve
archives.export
________________________________________
5. USER MANAGEMENT
Permissions
users.view
users.create
users.update
users.delete
users.reset_password
users.activate
users.deactivate
roles.view
roles.create
roles.update
roles.delete
permissions.view
permissions.assign
________________________________________
6. UNIT MANAGEMENT
units.view
units.create
units.update
units.delete
positions.view
positions.create
positions.update
positions.delete
________________________________________
7. MASTER KEARSIPAN
Klasifikasi Arsip
classifications.view
classifications.create
classifications.update
classifications.delete
________________________________________
JRA
retentions.view
retentions.create
retentions.update
retentions.delete
________________________________________
SKKA
security_levels.view
security_levels.create
security_levels.update
security_levels.delete
________________________________________
8. ARSIP DINAMIS
archives.view
archives.create
archives.update
archives.delete
archives.restore
archives.export
archives.print
archives.download
archives.verify
archives.approve
archives.reject
archives.change_status
archives.change_security
archives.view_secret
archives.view_top_secret
archives.qr_verify
________________________________________
9. FILE ARSIP
archive_files.view
archive_files.upload
archive_files.download
archive_files.delete
archive_files.versioning
archive_files.restore_version
________________________________________
10. ALIH MEDIA
digitizations.view
digitizations.create
digitizations.update
digitizations.delete
digitizations.submit
digitizations.verify
digitizations.approve
digitizations.reject
digitizations.generate_report
________________________________________
11. OCR
ocr.view
ocr.process
ocr.reprocess
ocr.export
________________________________________
12. QUALITY CONTROL
qc.view
qc.create
qc.update
qc.approve
qc.reject
________________________________________
13. SURAT MASUK
incoming_letters.view
incoming_letters.create
incoming_letters.update
incoming_letters.delete
incoming_letters.verify
incoming_letters.disposition
incoming_letters.download
incoming_letters.export
________________________________________
14. SURAT KELUAR
outgoing_letters.view
outgoing_letters.create
outgoing_letters.update
outgoing_letters.delete
outgoing_letters.review
outgoing_letters.approve
outgoing_letters.sign
outgoing_letters.send
outgoing_letters.export
________________________________________
15. DISPOSISI
dispositions.view
dispositions.create
dispositions.update
dispositions.complete
dispositions.cancel
________________________________________
16. PEMINJAMAN ARSIP
borrows.view
borrows.request
borrows.approve
borrows.reject
borrows.return
borrows.export
________________________________________
17. PENYUSUTAN
disposals.view
disposals.create
disposals.update
disposals.submit
disposals.approve
disposals.reject
disposals.destroy
disposals.transfer
disposals.generate_report
________________________________________
18. LAPORAN
reports.view
reports.export_pdf
reports.export_excel
reports.print
________________________________________
19. DASHBOARD
dashboard.view
dashboard.analytics
dashboard.executive
________________________________________
20. AUDIT TRAIL
audit_logs.view
audit_logs.export
audit_logs.print
________________________________________
21. NOTIFIKASI
notifications.view
notifications.send
notifications.delete
________________________________________
22. SYSTEM SETTINGS
settings.view
settings.update
settings.backup
settings.restore
settings.storage
settings.search
________________________________________
23. MENU ACCESS MATRIX
Menu	Super Admin	Admin Arsip	Pimpinan	Petugas
Dashboard	✓	✓	✓	✓
User Management	✓	✗	✗	✗
Unit Kerja	✓	✓	✗	✗
Klasifikasi Arsip	✓	✓	✓	✓
JRA	✓	✓	✓	✗
SKKA	✓	✓	✓	✗
Arsip Dinamis	✓	✓	✓	✓
Alih Media	✓	✓	✓	✓
Surat Masuk	✓	✓	✓	✓
Surat Keluar	✓	✓	✓	✓
Disposisi	✓	✓	✓	✓
Peminjaman	✓	✓	✓	✓
Penyusutan	✓	✓	✓	✗
Audit Trail	✓	✓	✓	✗
Laporan	✓	✓	✓	✓
Pengaturan	✓	✗	✗	✗
________________________________________
24. SECURITY LEVEL MATRIX
TERBUKA
Super Admin ✓
Admin Arsip ✓
Pimpinan ✓
Petugas ✓
________________________________________
TERBATAS
Super Admin ✓
Admin Arsip ✓
Pimpinan ✓
Petugas ✓
________________________________________
RAHASIA
Super Admin ✓
Admin Arsip ✓
Pimpinan ✓
Petugas ✗
________________________________________
SANGAT RAHASIA
Super Admin ✓
Admin Arsip ✗
Pimpinan ✓
Petugas ✗
________________________________________
25. WORKFLOW APPROVAL MATRIX
Alih Media
Petugas ↓ Admin Arsip ↓ Approved
________________________________________
Surat Keluar
Petugas ↓ Admin Arsip ↓ Pimpinan ↓ Signed
________________________________________
Penyusutan
Petugas ↓ Admin Arsip ↓ Pimpinan ↓ Final
________________________________________
26. POLICY IMPLEMENTATION
Laravel Policy
ArchivePolicy
view()
create()
update()
delete()
approve()
download()
viewSecret()
viewTopSecret()
________________________________________
DigitizationPolicy
view()
create()
verify()
approve()
________________________________________
BorrowPolicy
request()
approve()
return()
________________________________________
DisposalPolicy
create()
approve()
destroy()
transfer()
________________________________________
27. MENU GUARDING
React Route Guard
Required Permission:
archives.view
Example:
/archives
requires:
archives.view
________________________________________
/archives/create
requires:
archives.create
________________________________________
/archives/{id}/edit
requires:
archives.update
________________________________________
28. RECOMMENDED DEFAULT ROLES
SUPER_ADMIN
Semua permission.
________________________________________
ADMIN_ARSIP
±85 permission.
Tidak memiliki:
users.*
roles.*
settings.*
________________________________________
PIMPINAN
Read only + approval.
±60 permission.
________________________________________
PETUGAS_PENGOLAH
Operasional harian.
±45 permission.
Tidak memiliki:
approve
delete permanen
settings
user management
audit export
________________________________________
29. AUDIT REQUIREMENT
Semua permission berikut wajib dicatat:
create
update
delete
approve
reject
download
export
login
logout
Tidak boleh dihapus oleh role manapun.
