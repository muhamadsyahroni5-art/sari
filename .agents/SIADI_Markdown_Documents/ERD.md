```mermaid
erDiagram
    %% ==========================================
    %% 1. AUTHENTICATION & AUTHORIZATION
    %% ==========================================
    users {
        bigint id PK
        bigint unit_id FK
        varchar name
        varchar nip
        varchar email
        varchar username
        varchar password
        timestamp last_login_at
        boolean is_active
        timestamp created_at
    }
    roles {
        bigint id PK
        varchar name
        varchar guard_name
    }
    permissions {
        bigint id PK
        varchar name
    }
    model_has_roles {
        bigint role_id FK
        varchar model_type
        bigint model_id
    }
    model_has_permissions {
        bigint permission_id FK
        varchar model_type
        bigint model_id
    }
    role_has_permissions {
        bigint role_id FK
        bigint permission_id FK
    }

    %% ==========================================
    %% 2. ORGANISASI
    %% ==========================================
    units {
        bigint id PK
        bigint parent_id FK
        varchar code
        varchar name
        varchar description
    }
    positions {
        bigint id PK
        varchar name
        varchar level
    }

    %% ==========================================
    %% 3. MASTER KEARSIPAN
    %% ==========================================
    archive_classifications {
        bigint id PK
        bigint parent_id FK
        varchar code
        varchar name
        varchar description
    }
    retention_schedules {
        bigint id PK
        bigint classification_id FK
        int active_years
        int inactive_years
        varchar final_action
    }
    security_levels {
        bigint id PK
        varchar code
        varchar name
    }

    %% ==========================================
    %% 4. ARSIP DINAMIS
    %% ==========================================
    archives {
        bigint id PK
        varchar archive_number
        bigint classification_id FK
        bigint retention_schedule_id FK
        bigint security_level_id FK
        bigint unit_id FK
        bigint creator_id FK
        varchar title
        varchar description
        date archive_date
        int year
        varchar keywords
        varchar status
        boolean is_vital
        varchar qr_token
    }
    archive_files {
        bigint id PK
        bigint archive_id FK
        varchar file_name
        varchar file_path
        bigint file_size
        varchar mime_type
        varchar checksum_sha256
        int version
    }
    archive_versions {
        bigint id PK
        bigint archive_id FK
        int version
        bigint file_id FK
        bigint created_by FK
    }
    archive_locations {
        bigint id PK
        bigint archive_id FK
        varchar building
        varchar room
        varchar rack
        varchar box
    }
    archive_tags {
        bigint id PK
        varchar name
    }
    archive_tag_relations {
        bigint archive_id FK
        bigint tag_id FK
    }

    %% ==========================================
    %% 5. ALIH MEDIA
    %% ==========================================
    digitizations {
        bigint id PK
        bigint archive_id FK
        varchar registration_number
        date scan_date
        bigint scanned_by FK
        bigint verified_by FK
        varchar status
    }
    digitization_files {
        bigint id PK
        bigint digitization_id FK
        varchar file_path
        int page_count
        varchar file_hash
    }
    ocr_results {
        bigint id PK
        bigint digitization_file_id FK
        text extracted_text
        json extracted_metadata
    }
    quality_controls {
        bigint id PK
        bigint digitization_id FK
        bigint checked_by FK
        varchar result
        text notes
        timestamp checked_at
    }
    digitization_reports {
        bigint id PK
        bigint digitization_id FK
        varchar report_number
        varchar report_file
    }

    %% ==========================================
    %% 6. SURAT MASUK & KELUAR
    %% ==========================================
    incoming_letters {
        bigint id PK
        varchar agenda_number
        varchar letter_number
        varchar sender
        varchar subject
        date letter_date
        date receive_date
        varchar status
    }
    incoming_letter_files {
        bigint id PK
        bigint incoming_letter_id FK
        varchar file_path
    }
    outgoing_letters {
        bigint id PK
        varchar letter_number
        varchar destination
        varchar subject
        date letter_date
        varchar status
    }
    outgoing_letter_files {
        bigint id PK
        bigint outgoing_letter_id FK
        varchar file_path
    }

    %% ==========================================
    %% 7. DISPOSISI
    %% ==========================================
    dispositions {
        bigint id PK
        bigint incoming_letter_id FK
        bigint from_user_id FK
        bigint to_user_id FK
        text instruction
        date due_date
        varchar status
    }
    disposition_logs {
        bigint id PK
        bigint disposition_id FK
        bigint actor_id FK
        varchar action
        text notes
    }

    %% ==========================================
    %% 8. PEMINJAMAN ARSIP
    %% ==========================================
    archive_borrows {
        bigint id PK
        bigint archive_id FK
        bigint borrower_id FK
        date borrow_date
        date return_date
        varchar status
    }
    archive_borrow_histories {
        bigint id PK
        bigint borrow_id FK
        varchar action
        bigint user_id FK
        text notes
    }

    %% ==========================================
    %% 9. PENYUSUTAN
    %% ==========================================
    archive_disposals {
        bigint id PK
        bigint archive_id FK
        varchar proposal_number
        date proposal_date
        varchar type
        varchar status
    }
    disposal_approvals {
        bigint id PK
        bigint disposal_id FK
        bigint approver_id FK
        varchar status
        text notes
    }
    destruction_reports {
        bigint id PK
        bigint disposal_id FK
        varchar report_number
        varchar report_file
    }
    transfer_reports {
        bigint id PK
        bigint disposal_id FK
        varchar report_number
        varchar report_file
    }

    %% ==========================================
    %% 10. NOTIFIKASI, UTILITY & AUDIT TRAIL
    %% ==========================================
    qr_verifications {
        bigint id PK
        bigint archive_id FK
        varchar token
        timestamp expires_at
    }
    notifications {
        bigint id PK
        bigint user_id FK
        varchar title
        text message
        varchar type
        timestamp read_at
    }
    activity_logs {
        bigint id PK
        bigint user_id FK
        varchar module
        varchar action
        varchar model_type
        bigint model_id
        varchar ip_address
        varchar user_agent
        text payload
        timestamp created_at
    }
    login_histories {
        bigint id PK
        bigint user_id FK
        timestamp login_at
        timestamp logout_at
        varchar ip_address
    }
    settings {
        bigint id PK
        varchar key
        text value
    }
    storage_disks {
        bigint id PK
        varchar name
        varchar driver
        text configuration
    }

    %% ==========================================
    %% ER DIAGRAM RELATIONSHIPS
    %% ==========================================
    units ||--o{ units : "parent_child"
    units ||--o{ users : "has"
    
    roles ||--o{ role_has_permissions : "defines"
    permissions ||--o{ role_has_permissions : "defines"
    roles ||--o{ model_has_roles : "assigned_to"
    permissions ||--o{ model_has_permissions : "assigned_to"

    archive_classifications ||--o{ archive_classifications : "parent_child"
    archive_classifications ||--o{ retention_schedules : "has"
    
    archives }o--|| units : "managed_by"
    archives }o--|| archive_classifications : "classified_under"
    archives }o--|| retention_schedules : "follows"
    archives }o--|| security_levels : "secured_by"
    archives }o--|| users : "created_by"

    archives ||--o{ archive_files : "contains"
    archives ||--o{ archive_versions : "tracks"
    archives ||--o{ archive_locations : "stored_at"
    archives ||--o{ archive_tag_relations : "tagged_with"
    archive_tags ||--o{ archive_tag_relations : "associated_with"
    
    archives ||--o{ digitizations : "digitized_into"
    digitizations ||--o{ digitization_files : "has_files"
    digitization_files ||--o{ ocr_results : "extracted_to"
    digitizations ||--o{ quality_controls : "evaluated_by"
    digitizations ||--o{ digitization_reports : "reported_in"
    digitizations }o--|| users : "scanned/verified_by"

    incoming_letters ||--o{ incoming_letter_files : "has_attachments"
    incoming_letters ||--o{ dispositions : "triggers"
    dispositions ||--o{ disposition_logs : "logs_actions"
    dispositions }o--|| users : "routed_between"

    outgoing_letters ||--o{ outgoing_letter_files : "has_attachments"

    archives ||--o{ archive_borrows : "lent_via"
    archive_borrows ||--o{ archive_borrow_histories : "tracks_actions"
    archive_borrows }o--|| users : "borrowed_by"

    archives ||--o{ archive_disposals : "proposed_for"
    archive_disposals ||--o{ disposal_approvals : "requires"
    archive_disposals ||--o{ destruction_reports : "documented_in"
    archive_disposals ||--o{ transfer_reports : "documented_in"
    disposal_approvals }o--|| users : "approved_by"

    archives ||--o{ qr_verifications : "verified_by"
    users ||--o{ notifications : "receives"
    users ||--o{ activity_logs : "generates"
    users ||--o{ login_histories : "records"