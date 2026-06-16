API_SPEC.md
Sistem Informasi Arsip Digital Terintegrasi (SIADI)
Version: 1.0
Arsitektur
Backend: Laravel 12
Frontend: React + Inertia.js
Authentication: Laravel Sanctum
Authorization: Spatie Permission
Base URL:
/app
________________________________________
AUTHENTICATION
GET /login
POST /login
POST /logout
GET /profile
PUT /profile
PUT /change-password
________________________________________
DASHBOARD
GET /dashboard
Response:
•	total_archives
•	active_archives
•	inactive_archives
•	digitizations
•	borrowings
•	disposals
________________________________________
USER MANAGEMENT
GET /users
GET /users/create
POST /users
GET /users/{id}
GET /users/{id}/edit
PUT /users/{id}
DELETE /users/{id}
PATCH /users/{id}/activate
PATCH /users/{id}/deactivate
PATCH /users/{id}/reset-password
________________________________________
ROLE MANAGEMENT
GET /roles
POST /roles
PUT /roles/{id}
DELETE /roles/{id}
________________________________________
UNIT KERJA
GET /units
POST /units
PUT /units/{id}
DELETE /units/{id}
________________________________________
KLASIFIKASI ARSIP
GET /classifications
POST /classifications
PUT /classifications/{id}
DELETE /classifications/{id}
________________________________________
JRA
GET /retentions
POST /retentions
PUT /retentions/{id}
DELETE /retentions/{id}
________________________________________
SKKA
GET /security-levels
POST /security-levels
PUT /security-levels/{id}
DELETE /security-levels/{id}
________________________________________
ARSIP
GET /archives
GET /archives/create
POST /archives
GET /archives/{id}
PUT /archives/{id}
DELETE /archives/{id}
POST /archives/{id}/verify
POST /archives/{id}/approve
POST /archives/{id}/reject
POST /archives/{id}/restore
POST /archives/{id}/change-status
POST /archives/{id}/generate-qr
GET /archives/{id}/download
POST /archives/{id}/export-pdf
POST /archives/{id}/export-excel
________________________________________
FILE ARSIP
POST /archives/{id}/upload
DELETE /archive-files/{id}
GET /archive-files/{id}/download
GET /archive-files/{id}/preview
GET /archive-files/{id}/versions
POST /archive-files/{id}/restore-version
________________________________________
ALIH MEDIA
GET /digitizations
POST /digitizations
GET /digitizations/{id}
PUT /digitizations/{id}
DELETE /digitizations/{id}
POST /digitizations/{id}/scan
POST /digitizations/{id}/ocr
POST /digitizations/{id}/qc
POST /digitizations/{id}/verify
POST /digitizations/{id}/approve
POST /digitizations/{id}/generate-report
________________________________________
OCR
GET /ocr-results
GET /ocr-results/{id}
POST /ocr-results/{id}/reprocess
________________________________________
SURAT MASUK
GET /incoming-letters
POST /incoming-letters
PUT /incoming-letters/{id}
DELETE /incoming-letters/{id}
POST /incoming-letters/{id}/verify
POST /incoming-letters/{id}/disposition
________________________________________
SURAT KELUAR
GET /outgoing-letters
POST /outgoing-letters
PUT /outgoing-letters/{id}
DELETE /outgoing-letters/{id}
POST /outgoing-letters/{id}/review
POST /outgoing-letters/{id}/approve
POST /outgoing-letters/{id}/sign
POST /outgoing-letters/{id}/send
________________________________________
DISPOSISI
GET /dispositions
POST /dispositions
PUT /dispositions/{id}
POST /dispositions/{id}/complete
POST /dispositions/{id}/cancel
________________________________________
PEMINJAMAN
GET /borrows
POST /borrows
POST /borrows/{id}/approve
POST /borrows/{id}/reject
POST /borrows/{id}/return
________________________________________
PENYUSUTAN
GET /disposals
POST /disposals
PUT /disposals/{id}
POST /disposals/{id}/submit
POST /disposals/{id}/review
POST /disposals/{id}/approve
POST /disposals/{id}/destroy
POST /disposals/{id}/transfer
________________________________________
LAPORAN
GET /reports/archives
GET /reports/digitizations
GET /reports/disposals
GET /reports/borrowings
POST /reports/export-pdf
POST /reports/export-excel
________________________________________
AUDIT LOG
GET /audit-logs
GET /audit-logs/export
________________________________________
NOTIFICATION
GET /notifications
POST /notifications/read
POST /notifications/read-all
________________________________________
SETTINGS
GET /settings
PUT /settings
POST /settings/backup
POST /settings/restore
