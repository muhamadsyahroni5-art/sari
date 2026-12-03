import ConfirmDialog from '@/components/confirm-dialog';
import FlashMessages from '@/components/flash-messages';
import CardBox from '@/components/shared/CardBox';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { formatDateTime } from '@/lib/utils';
import {
    ArrowLeft,
    BookOpen,
    CheckCircle2,
    ChevronDown,
    Circle,
    Download,
    Eye,
    FileArchive,
    FileText,
    MapPin,
    Pencil,
    Printer,
    QrCode,
    ShieldCheck,
    Tag,
    Trash2,
    Upload,
    X,
} from 'lucide-react';
import { useRef, useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Arsip', href: '/admin/archives' },
    { title: 'Daftar Arsip', href: '/admin/archives' },
    { title: 'Detail', href: '' },
];

interface Classification {
    nama_klasifikasi: string;
    kode_klasifikasi: string;
}
interface Unit {
    nama_unit: string;
}
interface SecurityLevel {
    nama_tingkat: string;
}
interface Creator {
    name: string;
}
interface Verifier {
    name: string;
}
interface ArchiveFile {
    id: number;
    nama_file: string;
    original_name: string;
    mime_type: string;
    file_size: number;
}
interface ArchiveTag {
    id: number;
    nama_tag: string;
}
interface StorageLocation {
    id: number;
    ruang: string;
    rak: string | null;
    box: string | null;
    map: string | null;
    display_name: string;
}
interface RetentionScheduleInfo {
    id: number;
    jenis_arsip: string;
    retensi_aktif_tahun: number;
    retensi_inaktif_tahun: number;
    nasib_akhir: string;
    dasar_pertimbangan: string | null;
    classification: { nama_klasifikasi: string } | null;
}

interface Borrow {
    id: number;
    status: string;
    alasan_peminjaman: string;
    tanggal_pinjam: string | null;
    tanggal_kembali: string | null;
    batas_waktu: string | null;
    catatan_persetujuan: string | null;
    peminjam: { name: string } | null;
    penyetuju: { name: string } | null;
}

interface Disposal {
    id: number;
    nomor_usul: string;
    jenis: string;
    status: string;
    alasan: string;
    referensi_jra: string | null;
    lembaga_tujuan: string | null;
    tanggal_destroy: string | null;
    tanggal_transfer: string | null;
    creator: { name: string } | null;
}

interface Digitization {
    id: number;
    nomor_register: string;
    status: string;
    kondisi_fisik: string | null;
    catatan: string | null;
    jumlah_berkas: number;
    jumlah_lembar: number;
    creator: { name: string } | null;
    verifier: { name: string } | null;
}

interface Location {
    id: number;
    gedung: string;
    ruang: string;
    rak: string | null;
    boks: string | null;
    keterangan_tambahan: string | null;
    tanggal_masuk: string;
}

interface Archive {
    id: number;
    nomor_arsip: string;
    judul_arsip: string;
    uraian: string | null;
    kode_klasifikasi: string;
    kode_unit: string;
    security_level_id: number;
    status: string;
    tahun: string;
    lokasi_fisik: string | null;
    nomor_boks: string | null;
    nomor_rak: string | null;
    jumlah_berkas: number;
    keterangan: string | null;
    created_by: number;
    verified_by: number | null;
    verified_at: string | null;
    created_at: string;
    updated_at: string;
    satuan: string;
    classification: Classification | null;
    unit: Unit | null;
    security_level: SecurityLevel | null;
    creator: Creator | null;
    verifier: Verifier | null;
    files: ArchiveFile[];
    tags: ArchiveTag[];
    storage_location: StorageLocation | null;
    retention_schedule: RetentionScheduleInfo | null;
    borrows: Borrow[];
    disposals: Disposal[];
    digitizations: Digitization[];
    locations: Location[];
    berkas_id: number | null;
    berkas: { id: number; nomor_berkas: string; nama_berkas: string } | null;
}

interface BerkasOption {
    id: number;
    nomor_berkas: string;
    nama_berkas: string;
}

interface Can {
    verify: boolean;
    approve: boolean;
    reject: boolean;
    changeStatus: boolean;
    download: boolean;
    delete: boolean;
    update: boolean;
}

const STATUS_FLOW = [
    { key: 'draft', label: 'Konsep', desc: 'Arsip baru, masih diisi' },
    { key: 'verification', label: 'Verifikasi', desc: 'Menunggu pemeriksaan' },
    { key: 'active', label: 'Aktif', desc: 'Siap digunakan' },
    { key: 'inactive', label: 'Inaktif', desc: 'Frekuensi rendah' },
    { key: 'vital', label: 'Vital', desc: 'Nilai guna tinggi' },
    { key: 'permanent', label: 'Permanen', desc: 'Nilai guna abadi' },
    { key: 'destroyed', label: 'Musnah', desc: 'Telah dimusnahkan' },
];

const STATUS_META: Record<string, { class: string; label: string; color: string }> = {
    draft: { class: 'bg-lightsecondary text-secondary-emphasis', label: 'Konsep', color: 'bg-secondary' },
    verification: { class: 'bg-lightinfo text-info-emphasis', label: 'Verifikasi', color: 'bg-info' },
    active: { class: 'bg-lightsuccess text-success-emphasis', label: 'Aktif', color: 'bg-success' },
    inactive: { class: 'bg-lightwarning text-warning-emphasis', label: 'Inaktif', color: 'bg-warning' },
    vital: { class: 'bg-lighterror text-error-emphasis', label: 'Vital', color: 'bg-error' },
    permanent: { class: 'bg-lightinfo text-info-emphasis', label: 'Permanen', color: 'bg-info' },
    destroyed: { class: 'bg-lighterror text-error-emphasis', label: 'Musnah', color: 'bg-error' },
};

const BORROW_META: Record<string, { class: string; label: string }> = {
    requested: { class: 'bg-lightinfo text-info-emphasis', label: 'Diminta' },
    approved: { class: 'bg-lightsuccess text-success-emphasis', label: 'Disetujui' },
    borrowed: { class: 'bg-lightwarning text-warning-emphasis', label: 'Dipinjam' },
    returned: { class: 'bg-lightsecondary text-secondary-emphasis', label: 'Dikembalikan' },
    rejected: { class: 'bg-lighterror text-error-emphasis', label: 'Ditolak' },
};

const DISPOSAL_META: Record<string, { class: string; label: string }> = {
    draft: { class: 'bg-lightsecondary text-secondary-emphasis', label: 'Konsep' },
    submitted: { class: 'bg-lightinfo text-info-emphasis', label: 'Diajukan' },
    reviewed: { class: 'bg-lightwarning text-warning-emphasis', label: 'Direview' },
    approved: { class: 'bg-lightsuccess text-success-emphasis', label: 'Disetujui' },
    destroyed: { class: 'bg-lighterror text-error-emphasis', label: 'Dimusnahkan' },
    transferred: { class: 'bg-lightinfo text-info-emphasis', label: 'Dialihkan' },
    rejected: { class: 'bg-lighterror text-error-emphasis', label: 'Ditolak' },
};

const DIGITIZATION_META: Record<string, { class: string; label: string }> = {
    draft: { class: 'bg-lightsecondary text-secondary-emphasis', label: 'Konsep' },
    scanned: { class: 'bg-lightinfo text-info-emphasis', label: 'Dipindai' },
    verified: { class: 'bg-lightwarning text-warning-emphasis', label: 'Diverifikasi' },
    approved: { class: 'bg-lightsuccess text-success-emphasis', label: 'Disetujui' },
    rejected: { class: 'bg-lighterror text-error-emphasis', label: 'Ditolak' },
};

const AVAILABLE_STATUSES = ['draft', 'verification', 'active', 'inactive', 'vital', 'permanent', 'destroyed'];

export default function ArchivesShow({ archive, can, berkasOptions }: { archive: Archive; can: Can; berkasOptions: BerkasOption[] }) {
    const { props } = usePage();
    const flash = props.flash as Record<string, string> | undefined;
    const permissions = (props.auth as { permissions?: string[] } | undefined)?.permissions ?? [];
    const canUploadFile = permissions.includes('archive_files.upload');
    const canDeleteFile = permissions.includes('archive_files.delete');
    const [uploading, setUploading] = useState(false);
    const [deleteTarget, setDeleteTarget] = useState<number | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [activeTab, setActiveTab] = useState('files');

    const [qrModalOpen, setQrModalOpen] = useState(false);
    const [qrSvg, setQrSvg] = useState('');
    const [qrLoading, setQrLoading] = useState(false);

    const [changeStatusOpen, setChangeStatusOpen] = useState(false);
    const [selectedStatus, setSelectedStatus] = useState('');
    const [confirmStatusOpen, setConfirmStatusOpen] = useState(false);
    const [selectedBerkas, setSelectedBerkas] = useState('');
    const [attaching, setAttaching] = useState(false);

    const meta = STATUS_META[archive.status] ?? { class: 'bg-muted text-muted-foreground', label: archive.status, color: 'bg-muted-foreground' };
    const currentStepIdx = STATUS_FLOW.findIndex((s) => s.key === archive.status);

    function handleVerify() {
        router.post(`/admin/archives/${archive.id}/verify`);
    }
    function handleApprove() {
        router.post(`/admin/archives/${archive.id}/approve`);
    }
    function handleReject() {
        router.post(`/admin/archives/${archive.id}/reject`);
    }

    function handleAttachBerkas() {
        if (!selectedBerkas) return;
        setAttaching(true);
        router.post(`/admin/archives/${archive.id}/berkas`, { berkas_id: selectedBerkas }, {
            onFinish: () => setAttaching(false),
        });
    }

    async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0];
        if (!file) return;
        setUploading(true);
        try {
            const fd = new FormData();
            fd.append('file', file);
            const xsrf = document.cookie.match(/XSRF-TOKEN=([^;]+)/);
            const headers: Record<string, string> = {
                Accept: 'application/json',
                'X-Requested-With': 'XMLHttpRequest',
            };
            if (xsrf) headers['X-XSRF-TOKEN'] = decodeURIComponent(xsrf[1]);
            const res = await fetch(`/admin/archives/${archive.id}/upload`, {
                method: 'POST',
                headers,
                body: fd,
                credentials: 'same-origin',
            });
            if (res.ok) window.location.reload();
        } catch {
            window.location.reload();
        }
    }

    function handleDownload(fileId: number) {
        window.open(`/admin/archive-files/${fileId}/download`, '_blank');
    }

    async function handleGenerateQr() {
        setQrLoading(true);
        setQrModalOpen(true);
        try {
            const res = await fetch(`/admin/archives/${archive.id}/qr-data`);
            const data = await res.json();
            setQrSvg(data.qr_svg);
        } catch {
            setQrSvg('');
        } finally {
            setQrLoading(false);
        }
    }

    function handleExportPdf() {
        window.open(`/admin/archives/${archive.id}/export-pdf`, '_blank');
    }

    function handleDownloadQr() {
        const blob = new Blob([qrSvg], { type: 'image/svg+xml' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `qr-${archive.nomor_arsip}.svg`;
        a.click();
        URL.revokeObjectURL(url);
    }

    function handlePrintQr() {
        const win = window.open('', '_blank');
        if (!win) return;
        win.document.write(
            `<!DOCTYPE html><html><head><title>QR ${archive.nomor_arsip}</title></head><body style="display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0">${qrSvg}</body></html>`,
        );
        win.document.close();
        win.print();
    }

    function handleChangeStatus() {
        router.post(`/admin/archives/${archive.id}/change-status/${selectedStatus}`, undefined, {
            onFinish: () => {
                setConfirmStatusOpen(false);
                setChangeStatusOpen(false);
                setSelectedStatus('');
            },
        });
    }

    const tabs = [
        { key: 'files', label: 'File Terlampir', count: archive.files.length, icon: FileText },
        { key: 'borrows', label: 'Peminjaman', count: archive.borrows.length, icon: BookOpen },
        { key: 'disposals', label: 'Penyusutan', count: archive.disposals.length, icon: Trash2 },
        { key: 'digitizations', label: 'Digitalisasi', count: archive.digitizations.length, icon: QrCode },
        { key: 'locations', label: 'Riwayat Lokasi', count: archive.locations.length, icon: MapPin },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Detail Arsip" />
            <div className="flex flex-col gap-6">
                <div className="flex items-center gap-4">
                    <Link
                        href="/admin/archives"
                        className="hover:bg-lightprimary text-primary inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-all"
                    >
                        <ArrowLeft className="size-4" />
                        Kembali
                    </Link>
                    <div>
                        <h1 className="card-title">Detail Arsip</h1>
                        <p className="text-muted-foreground mt-0.5 text-xs">{archive.nomor_arsip}</p>
                    </div>
                </div>

                <FlashMessages success={flash?.success} error={flash?.error} />

                <CardBox>
                    <div className="p-6">
                        <div className="mb-6 flex items-center gap-4">
                            <div
                                className="bg-opacity-10 flex size-[60px] items-center justify-center rounded-md"
                                style={{ backgroundColor: meta.color.replace('bg-', '').replace('500', '500') + '20' }}
                            >
                                <FileArchive className="text-primary size-7" />
                            </div>
                            <div className="flex-1">
                                <p className="text-lg font-semibold">{archive.judul_arsip}</p>
                                <p className="text-muted-foreground text-xs">Kode: {archive.nomor_arsip}</p>
                            </div>
                            <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${meta.class}`}>
                                <span className={`inline-block size-2 rounded-full ${meta.color}`} />
                                {meta.label}
                            </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                            {can.verify && archive.status === 'draft' && (
                                <button
                                    onClick={handleVerify}
                                    className="bg-primary text-primary-foreground hover:bg-primary-emphasis inline-flex items-center gap-2 rounded-md px-5 py-2 text-sm font-medium transition-all"
                                >
                                    <ShieldCheck className="size-4" />
                                    Verifikasi
                                </button>
                            )}
                            {can.approve && archive.status === 'verification' && (
                                <button
                                    onClick={handleApprove}
                                    className="bg-success hover:bg-success-emphasis inline-flex items-center gap-2 rounded-md px-5 py-2 text-sm font-medium text-white transition-all"
                                >
                                    <ShieldCheck className="size-4" />
                                    Setujui
                                </button>
                            )}
                            {can.reject && archive.status === 'verification' && (
                                <button
                                    onClick={handleReject}
                                    className="bg-error hover:bg-error-emphasis inline-flex items-center gap-2 rounded-md px-5 py-2 text-sm font-medium text-white transition-all"
                                >
                                    <X className="size-4" />
                                    Tolak
                                </button>
                            )}
                            {can.update && archive.status === 'draft' && (
                                <Link
                                    href={`/admin/archives/${archive.id}/edit`}
                                    className="border-ld bg-card hover:bg-lightprimary inline-flex items-center gap-2 rounded-md border px-5 py-2 text-sm font-medium transition-all"
                                >
                                    <Pencil className="size-4" />
                                    Edit
                                </Link>
                            )}
                            {can.download && (
                                <button
                                    onClick={() => window.open(`/admin/archives/${archive.id}/download`, '_blank')}
                                    className="border-ld bg-card hover:bg-lightprimary inline-flex items-center gap-2 rounded-md border px-5 py-2 text-sm font-medium transition-all"
                                >
                                    <Download className="size-4" />
                                    Download
                                </button>
                            )}
                            <button
                                onClick={handleGenerateQr}
                                className="border-ld bg-card hover:bg-lightprimary inline-flex items-center gap-2 rounded-md border px-5 py-2 text-sm font-medium transition-all"
                            >
                                <QrCode className="size-4" />
                                QR
                            </button>
                            <button
                                onClick={handleExportPdf}
                                className="border-ld bg-card hover:bg-lightprimary inline-flex items-center gap-2 rounded-md border px-5 py-2 text-sm font-medium transition-all"
                            >
                                <Printer className="size-4" />
                                PDF
                            </button>
                            {can.vital_create && archive.status === 'active' && !archive.vital_register && (
                                <Link
                                    href={`/admin/vital-archives/create?archive_id=${archive.id}`}
                                    className="bg-purple-600 text-white hover:bg-purple-700 inline-flex items-center gap-2 rounded-md px-5 py-2 text-sm font-medium transition-all"
                                >
                                    <ShieldCheck className="size-4" />
                                    Daftarkan sebagai Vital
                                </Link>
                            )}
                            {can.changeStatus && (
                                <div className="relative">
                                    <button
                                        onClick={() => setChangeStatusOpen(!changeStatusOpen)}
                                        className="border-ld bg-card hover:bg-lightprimary inline-flex items-center gap-2 rounded-md border px-5 py-2 text-sm font-medium transition-all"
                                    >
                                        <ChevronDown className="size-4" />
                                        Ubah Status
                                    </button>
                                    {changeStatusOpen && (
                                        <div className="border-ld bg-card absolute top-full right-0 z-50 mt-1 w-48 rounded-lg border p-1 shadow-lg">
                                            {AVAILABLE_STATUSES.filter((s) => s !== archive.status).map((s) => (
                                                <button
                                                    key={s}
                                                    onClick={() => {
                                                        setSelectedStatus(s);
                                                        setConfirmStatusOpen(true);
                                                    }}
                                                    className="hover:bg-lightprimary flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm transition-colors"
                                                >
                                                    <span className={`inline-block size-2 rounded-full ${STATUS_META[s]?.color ?? 'bg-muted'}`} />
                                                    {STATUS_META[s]?.label ?? s}
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>

                        <div className="relative mt-6">
                            <div className="bg-muted-foreground/20 absolute top-4 right-0 left-0 h-0.5" />
                            <div className="relative flex justify-between">
                                {STATUS_FLOW.map((step, idx) => {
                                    const isPast = idx < currentStepIdx;
                                    const isCurrent = idx === currentStepIdx;
                                    const isUpcoming = idx > currentStepIdx;
                                    return (
                                        <div
                                            key={step.key}
                                            className={`flex flex-col items-center text-center ${isUpcoming ? 'opacity-40' : ''}`}
                                            style={{ width: `${100 / STATUS_FLOW.length}%` }}
                                        >
                                            <div
                                                className={`relative z-10 flex size-8 items-center justify-center rounded-full border-2 text-xs font-bold transition-all ${
                                                    isPast
                                                        ? 'border-success bg-success text-white'
                                                        : isCurrent
                                                          ? `border-current ${meta.color} text-white`
                                                          : 'border-muted-foreground/30 bg-card text-muted-foreground'
                                                }`}
                                            >
                                                {isPast ? <CheckCircle2 className="size-4" /> : isCurrent ? <Circle className="size-4" /> : idx + 1}
                                            </div>
                                            <p className={`mt-1.5 text-xs font-medium ${isCurrent ? 'text-foreground' : 'text-muted-foreground'}`}>
                                                {step.label}
                                            </p>
                                            <p className="text-muted-foreground mt-0.5 text-[10px] leading-tight">{step.desc}</p>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </CardBox>

                <CardBox>
                    <div className="border-ld border-b px-6 py-4">
                        <p className="card-title">Informasi Arsip</p>
                    </div>

                    <div className="px-6 pt-6 pb-5">
                        <p className="text-muted-foreground mb-4 text-[11px] font-semibold tracking-[0.1em] uppercase">Klasifikasi &amp; Identitas</p>
                        <div className="grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
                            <div className="space-y-1">
                                <p className="text-muted-foreground text-xs font-medium tracking-wider uppercase">Klasifikasi</p>
                                <p className="text-sm font-medium">{archive.classification?.nama_klasifikasi ?? '-'}</p>
                                <p className="text-muted-foreground text-[10px]">{archive.kode_klasifikasi}</p>
                            </div>
                            <div className="space-y-1">
                                <p className="text-muted-foreground text-xs font-medium tracking-wider uppercase">Unit / Pengolah</p>
                                <p className="text-sm font-medium">{archive.unit?.nama_unit ?? '-'}</p>
                            </div>
                            <div className="space-y-1">
                                <p className="text-muted-foreground text-xs font-medium tracking-wider uppercase">Tingkat Keamanan</p>
                                <p className="text-sm font-medium">{archive.security_level?.nama_tingkat ?? '-'}</p>
                            </div>
                            <div className="space-y-1">
                                <p className="text-muted-foreground text-xs font-medium tracking-wider uppercase">Tahun Arsip</p>
                                <p className="text-sm font-medium">{archive.tahun ?? '-'}</p>
                            </div>
                        </div>
                    </div>

                    <div className="border-ld border-t px-6 py-5">
                        <p className="text-muted-foreground mb-4 text-[11px] font-semibold tracking-[0.1em] uppercase">Fisik &amp; Penyimpanan</p>
                        <div className="grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
                            <div className="space-y-1">
                                <p className="text-muted-foreground text-xs font-medium tracking-wider uppercase">Jumlah</p>
                                <p className="text-sm font-medium">
                                    {archive.jumlah_berkas ? `${archive.jumlah_berkas} ${archive.satuan ?? 'Berkas'}` : '-'}
                                </p>
                            </div>
                            {(archive.storage_location || archive.lokasi_fisik) && (
                                <div className="space-y-1 sm:col-span-3">
                                    <p className="text-muted-foreground text-xs font-medium tracking-wider uppercase">Lokasi Penyimpanan</p>
                                    {archive.storage_location ? (
                                        <div className="space-y-0.5">
                                            <p className="text-sm font-medium">{archive.storage_location.display_name}</p>
                                            <div className="text-muted-foreground flex flex-wrap gap-x-4 gap-y-0.5 text-[10px]">
                                                {archive.storage_location.ruang && <span>Ruang: {archive.storage_location.ruang}</span>}
                                                {archive.storage_location.rak && <span>Rak: {archive.storage_location.rak}</span>}
                                                {archive.storage_location.box && <span>Box: {archive.storage_location.box}</span>}
                                                {archive.storage_location.map && <span>Map: {archive.storage_location.map}</span>}
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="space-y-0.5">
                                            <p className="text-sm font-medium">{archive.lokasi_fisik}</p>
                                            {(archive.nomor_boks || archive.nomor_rak) && (
                                                <div className="text-muted-foreground text-[10px]">
                                                    {archive.nomor_boks && <span>Boks: {archive.nomor_boks}</span>}
                                                    {archive.nomor_boks && archive.nomor_rak && <span> | </span>}
                                                    {archive.nomor_rak && <span>Rak: {archive.nomor_rak}</span>}
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="border-ld border-t px-6 py-5">
                        <p className="text-muted-foreground mb-4 text-[11px] font-semibold tracking-[0.1em] uppercase">Pemberkasan</p>
                        {archive.berkas ? (
                            <Link
                                href={`/admin/berkas/${archive.berkas.id}`}
                                className="text-primary text-sm font-medium hover:underline"
                            >
                                {archive.berkas.nomor_berkas} — {archive.berkas.nama_berkas}
                            </Link>
                        ) : (
                            <div className="space-y-2">
                                <p className="text-muted-foreground text-xs">Arsip ini belum dimasukkan ke berkas.</p>
                                {can.update && berkasOptions.length > 0 && (
                                    <div className="flex flex-col gap-2 sm:flex-row">
                                        <select
                                            value={selectedBerkas}
                                            onChange={(e) => setSelectedBerkas(e.target.value)}
                                            className="border-input bg-transparent w-full rounded-md border px-3 py-2 text-sm sm:max-w-md"
                                        >
                                            <option value="">Pilih berkas…</option>
                                            {berkasOptions.map((berkas) => (
                                                <option key={berkas.id} value={berkas.id}>
                                                    {berkas.nomor_berkas} — {berkas.nama_berkas}
                                                </option>
                                            ))}
                                        </select>
                                        <button
                                            type="button"
                                            onClick={handleAttachBerkas}
                                            disabled={!selectedBerkas || attaching}
                                            className="bg-primary text-primary-foreground hover:bg-primary-emphasis inline-flex items-center justify-center rounded-md px-4 py-2 text-sm font-medium transition-all disabled:opacity-50"
                                        >
                                            {attaching ? 'Memproses…' : 'Masukkan ke Berkas'}
                                        </button>
                                    </div>
                                )}
                                {can.update && (
                                    <Link href="/admin/berkas/create" className="text-primary inline-block text-xs font-medium hover:underline">
                                        + Buat berkas baru
                                    </Link>
                                )}
                            </div>
                        )}
                    </div>

                    {archive.retention_schedule && (
                        <div className="border-ld border-t px-6 py-5">
                            <p className="text-muted-foreground mb-4 text-[11px] font-semibold tracking-[0.1em] uppercase">JRA — Jadwal Retensi Arsip</p>
                            <div className="flex flex-wrap gap-3">
                                <span className="bg-lightprimary text-primary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium">
                                    Aktif: {archive.retention_schedule.retensi_aktif_tahun} thn
                                </span>
                                <span className="bg-lightwarning text-warning-emphasis inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium">
                                    Inaktif: {archive.retention_schedule.retensi_inaktif_tahun} thn
                                </span>
                                <span
                                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium ${archive.retention_schedule.nasib_akhir === 'permanen' ? 'bg-lightinfo text-info-emphasis' : 'bg-lighterror text-error-emphasis'}`}
                                >
                                    Nasib: {archive.retention_schedule.nasib_akhir}
                                </span>
                            </div>
                            {archive.retention_schedule.dasar_pertimbangan && (
                                <p className="text-muted-foreground mt-2 text-xs italic">{archive.retention_schedule.dasar_pertimbangan}</p>
                            )}
                        </div>
                    )}

                    <div className="border-ld border-t px-6 py-5">
                        <p className="text-muted-foreground mb-4 text-[11px] font-semibold tracking-[0.1em] uppercase">Audit</p>
                        <div className="grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
                            <div className="space-y-1">
                                <p className="text-muted-foreground text-xs font-medium tracking-wider uppercase">Dibuat oleh</p>
                                <p className="text-sm font-medium">{archive.creator?.name ?? '-'}</p>
                            </div>
                            {archive.verified_by && (
                                <div className="space-y-1">
                                    <p className="text-muted-foreground text-xs font-medium tracking-wider uppercase">Diverifikasi oleh</p>
                                    <p className="text-sm font-medium">{archive.verifier?.name ?? '-'}</p>
                                </div>
                            )}
                            <div className="space-y-1">
                                <p className="text-muted-foreground text-xs font-medium tracking-wider uppercase">Dibuat pada</p>
                                <p className="text-sm font-medium">{formatDateTime(archive.created_at)}</p>
                            </div>
                        </div>
                    </div>

                    {archive.uraian && (
                        <div className="border-ld border-t px-6 py-5">
                            <p className="text-muted-foreground mb-2 text-[11px] font-semibold tracking-[0.1em] uppercase">Uraian</p>
                            <p className="text-sm leading-relaxed">{archive.uraian}</p>
                        </div>
                    )}

                    {archive.keterangan && (
                        <div className="border-ld border-t px-6 py-5">
                            <p className="text-muted-foreground mb-2 text-[11px] font-semibold tracking-[0.1em] uppercase">Keterangan</p>
                            <p className="text-sm leading-relaxed">{archive.keterangan}</p>
                        </div>
                    )}

                    {archive.tags.length > 0 && (
                        <div className="border-ld border-t px-6 pt-5 pb-6">
                            <p className="text-muted-foreground mb-3 text-[11px] font-semibold tracking-[0.1em] uppercase">Tag</p>
                            <div className="flex flex-wrap gap-2">
                                {archive.tags.map((tag) => (
                                    <span
                                        key={tag.id}
                                        className="bg-lightprimary text-primary inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium"
                                    >
                                        <Tag className="size-3" />
                                        {tag.nama_tag}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}
                </CardBox>

                <CardBox>
                    <div className="border-ld border-b">
                        <div className="flex">
                            {tabs.map((tab) => {
                                const Icon = tab.icon;
                                return (
                                    <button
                                        key={tab.key}
                                        onClick={() => setActiveTab(tab.key)}
                                        className={`inline-flex items-center gap-2 border-b-2 px-5 py-3.5 text-sm font-medium transition-all ${
                                            activeTab === tab.key
                                                ? 'border-primary text-primary'
                                                : 'text-muted-foreground hover:text-foreground hover:border-muted-foreground/30 border-transparent'
                                        }`}
                                    >
                                        <Icon className="size-4" />
                                        {tab.label}
                                        <span
                                            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                                activeTab === tab.key ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'
                                            }`}
                                        >
                                            {tab.count}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <div className="p-6">
                        {activeTab === 'files' && (
                            <>
                                {archive.files.length > 0 ? (
                                    <div className="space-y-2">
                                        {archive.files.map((file) => (
                                            <div key={file.id} className="bg-muted flex items-center gap-3 rounded-lg px-4 py-2.5">
                                                <div className="min-w-0 flex-1">
                                                    <p className="truncate text-sm font-medium">{file.original_name}</p>
                                                    <p className="text-muted-foreground text-xs">
                                                        {file.mime_type} — {(file.file_size / 1024).toFixed(1)} KB
                                                    </p>
                                                </div>
                                                <button
                                                    onClick={() => window.open(`/admin/archive-files/${file.id}/view`, '_blank')}
                                                    className="text-muted-foreground hover:text-primary inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-colors"
                                                    title="Lihat"
                                                >
                                                    <Eye className="size-4" />
                                                </button>
                                                <button
                                                    onClick={() => handleDownload(file.id)}
                                                    className="text-muted-foreground hover:text-primary inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-colors"
                                                    title="Download"
                                                >
                                                    <Download className="size-4" />
                                                </button>
                                                {canDeleteFile && (
                                                    <button
                                                        onClick={() => setDeleteTarget(file.id)}
                                                        className="text-muted-foreground hover:text-error inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-colors"
                                                        title="Hapus"
                                                    >
                                                        <Trash2 className="size-4" />
                                                    </button>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center gap-2 py-6 text-center">
                                        <Upload className="text-muted-foreground/40 size-8" />
                                        <p className="text-muted-foreground text-sm">Belum ada file terlampir</p>
                                    </div>
                                )}

                                {canUploadFile && (
                                    <div className="mt-4 flex items-center gap-3">
                                        <input
                                            ref={fileInputRef}
                                            type="file"
                                            onChange={handleUpload}
                                            disabled={uploading}
                                            className="text-muted-foreground file:bg-lightprimary file:text-primary hover:file:bg-primary hover:file:text-primary-foreground block w-full text-sm file:mr-3 file:rounded-md file:border-0 file:px-3 file:py-1.5 file:text-sm file:medium"
                                        />
                                        {uploading && <span className="text-muted-foreground shrink-0 text-sm">Mengunggah...</span>}
                                        {!uploading && <Upload className="text-muted-foreground size-4 shrink-0" />}
                                    </div>
                                )}
                            </>
                        )}

                        {activeTab === 'borrows' &&
                            (archive.borrows.length > 0 ? (
                                <div className="space-y-3">
                                    {archive.borrows.map((borrow) => {
                                        const bm = BORROW_META[borrow.status] ?? { class: 'bg-muted text-muted-foreground', label: borrow.status };
                                        return (
                                            <div key={borrow.id} className="bg-muted rounded-lg px-4 py-3">
                                                <div className="mb-2 flex items-center justify-between">
                                                    <span
                                                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${bm.class}`}
                                                    >
                                                        {bm.label}
                                                    </span>
                                                    <span className="text-muted-foreground text-xs">{borrow.tanggal_pinjam ?? '-'}</span>
                                                </div>
                                                <p className="text-sm">
                                                    <span className="text-muted-foreground">Peminjam:</span> {borrow.peminjam?.name ?? '-'}
                                                </p>
                                                {borrow.alasan_peminjaman && (
                                                    <p className="text-muted-foreground mt-0.5 text-xs">{borrow.alasan_peminjaman}</p>
                                                )}
                                                {borrow.penyetuju && (
                                                    <p className="text-muted-foreground mt-0.5 text-xs">Disetujui oleh: {borrow.penyetuju.name}</p>
                                                )}
                                                {borrow.batas_waktu && (
                                                    <p className="text-muted-foreground mt-0.5 text-xs">Batas: {borrow.batas_waktu}</p>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            ) : (
                                <div className="flex flex-col items-center gap-2 py-6 text-center">
                                    <BookOpen className="text-muted-foreground/40 size-8" />
                                    <p className="text-muted-foreground text-sm">Belum ada riwayat peminjaman</p>
                                </div>
                            ))}

                        {activeTab === 'disposals' &&
                            (archive.disposals.length > 0 ? (
                                <div className="space-y-3">
                                    {archive.disposals.map((disposal) => {
                                        const dm = DISPOSAL_META[disposal.status] ?? {
                                            class: 'bg-muted text-muted-foreground',
                                            label: disposal.status,
                                        };
                                        return (
                                            <div key={disposal.id} className="bg-muted rounded-lg px-4 py-3">
                                                <div className="mb-2 flex items-center justify-between">
                                                    <span className="text-sm font-medium">{disposal.nomor_usul}</span>
                                                    <span
                                                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${dm.class}`}
                                                    >
                                                        {dm.label}
                                                    </span>
                                                </div>
                                                <div className="text-muted-foreground mt-1 grid grid-cols-2 gap-2 text-xs">
                                                    <span>Jenis: {disposal.jenis}</span>
                                                    <span>Dibuat oleh: {disposal.creator?.name ?? '-'}</span>
                                                </div>
                                                {disposal.alasan && <p className="text-muted-foreground mt-1 text-xs">{disposal.alasan}</p>}
                                            </div>
                                        );
                                    })}
                                </div>
                            ) : (
                                <div className="flex flex-col items-center gap-2 py-6 text-center">
                                    <Trash2 className="text-muted-foreground/40 size-8" />
                                    <p className="text-muted-foreground text-sm">Belum ada riwayat disposisi</p>
                                </div>
                            ))}

                        {activeTab === 'digitizations' &&
                            (archive.digitizations.length > 0 ? (
                                <div className="space-y-3">
                                    {archive.digitizations.map((dig) => {
                                        const dgm = DIGITIZATION_META[dig.status] ?? { class: 'bg-muted text-muted-foreground', label: dig.status };
                                        return (
                                            <div key={dig.id} className="bg-muted rounded-lg px-4 py-3">
                                                <div className="mb-2 flex items-center justify-between">
                                                    <span className="text-sm font-medium">{dig.nomor_register}</span>
                                                    <span
                                                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${dgm.class}`}
                                                    >
                                                        {dgm.label}
                                                    </span>
                                                </div>
                                                <div className="text-muted-foreground mt-1 grid grid-cols-3 gap-2 text-xs">
                                                    {dig.jumlah_berkas > 0 && <span>Berkas: {dig.jumlah_berkas}</span>}
                                                    {dig.jumlah_lembar > 0 && <span>Lembar: {dig.jumlah_lembar}</span>}
                                                    <span>Oleh: {dig.creator?.name ?? '-'}</span>
                                                </div>
                                                {dig.kondisi_fisik && (
                                                    <p className="text-muted-foreground mt-1 text-xs">Kondisi: {dig.kondisi_fisik}</p>
                                                )}
                                                {dig.catatan && <p className="text-muted-foreground mt-0.5 text-xs italic">{dig.catatan}</p>}
                                            </div>
                                        );
                                    })}
                                </div>
                            ) : (
                                <div className="flex flex-col items-center gap-2 py-6 text-center">
                                    <QrCode className="text-muted-foreground/40 size-8" />
                                    <p className="text-muted-foreground text-sm">Belum ada digitalisasi</p>
                                </div>
                            ))}

                        {activeTab === 'locations' &&
                            (archive.locations.length > 0 ? (
                                <div className="space-y-3">
                                    {archive.locations.map((loc) => (
                                        <div key={loc.id} className="bg-muted rounded-lg px-4 py-3">
                                            <div className="mb-1 flex items-center justify-between">
                                                <p className="text-sm font-medium">{[loc.gedung, loc.ruang].filter(Boolean).join(' / ')}</p>
                                                <span className="text-muted-foreground text-xs">{loc.tanggal_masuk}</span>
                                            </div>
                                            <div className="text-muted-foreground flex gap-3 text-xs">
                                                {loc.rak && <span>Rak: {loc.rak}</span>}
                                                {loc.boks && <span>Boks: {loc.boks}</span>}
                                            </div>
                                            {loc.keterangan_tambahan && (
                                                <p className="text-muted-foreground mt-0.5 text-xs italic">{loc.keterangan_tambahan}</p>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="flex flex-col items-center gap-2 py-6 text-center">
                                    <MapPin className="text-muted-foreground/40 size-8" />
                                    <p className="text-muted-foreground text-sm">Belum ada riwayat lokasi</p>
                                </div>
                            ))}
                    </div>
                </CardBox>

                <ConfirmDialog
                    open={deleteTarget !== null}
                    onClose={() => setDeleteTarget(null)}
                    onConfirm={() => {
                        if (deleteTarget !== null) {
                            router.delete(`/admin/archive-files/${deleteTarget}`);
                            setDeleteTarget(null);
                        }
                    }}
                    title="Hapus File"
                    message="Apakah Anda yakin ingin menghapus file ini?"
                    confirmLabel="Ya, hapus"
                />

                {qrModalOpen && (
                    <div
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
                        onClick={() => {
                            setQrModalOpen(false);
                            setQrSvg('');
                        }}
                    >
                        <div className="mx-4 w-full max-w-sm rounded-xl bg-white p-6 shadow-xl dark:bg-gray-900" onClick={(e) => e.stopPropagation()}>
                            <div className="mb-4 flex items-center justify-between">
                                <p className="text-lg font-semibold">QR Code</p>
                                <button
                                    onClick={() => {
                                        setQrModalOpen(false);
                                        setQrSvg('');
                                    }}
                                    className="text-muted-foreground hover:text-foreground"
                                >
                                    <X className="size-5" />
                                </button>
                            </div>
                            <div className="flex items-center justify-center py-4">
                                {qrLoading ? (
                                    <div className="text-muted-foreground flex items-center gap-2 text-sm">
                                        <div className="border-primary size-5 animate-spin rounded-full border-2 border-t-transparent" />
                                        Memproses...
                                    </div>
                                ) : qrSvg ? (
                                    <div className="h-56 w-56" dangerouslySetInnerHTML={{ __html: qrSvg }} />
                                ) : (
                                    <p className="text-muted-foreground text-sm">Gagal memproses QR</p>
                                )}
                            </div>
                            {qrSvg && (
                                <div className="mt-4 flex justify-center gap-3">
                                    <button
                                        onClick={handleDownloadQr}
                                        className="bg-primary text-primary-foreground hover:bg-primary-emphasis inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-all"
                                    >
                                        <Download className="size-4" />
                                        Download
                                    </button>
                                    <button
                                        onClick={handlePrintQr}
                                        className="border-ld bg-card hover:bg-lightprimary inline-flex items-center gap-2 rounded-md border px-4 py-2 text-sm font-medium transition-all"
                                    >
                                        <Printer className="size-4" />
                                        Cetak
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                <ConfirmDialog
                    open={confirmStatusOpen}
                    onClose={() => {
                        setConfirmStatusOpen(false);
                        setSelectedStatus('');
                    }}
                    onConfirm={handleChangeStatus}
                    title="Ubah Status Arsip"
                    message={`Apakah Anda yakin ingin mengubah status arsip menjadi "${STATUS_META[selectedStatus]?.label ?? selectedStatus}"?`}
                    confirmLabel="Ya, ubah"
                />
            </div>

            {changeStatusOpen && (
                <div
                    className="fixed inset-0 z-40"
                    onClick={() => {
                        setChangeStatusOpen(false);
                        setSelectedStatus('');
                    }}
                />
            )}
        </AppLayout>
    );
}
