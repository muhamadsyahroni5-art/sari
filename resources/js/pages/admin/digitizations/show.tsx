import FlashMessages from '@/components/flash-messages';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { ArrowLeft, Calendar, CheckCircle, FileText, Scan, Search, Settings, ShieldCheck, Users, XCircle } from 'lucide-react';
import { formatDateTime } from '@/lib/utils';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Alih Media', href: '/admin/digitizations' },
    { title: 'Detail', href: '' },
];

interface Archive {
    nomor_arsip: string;
    judul_arsip: string;
}

interface Creator {
    name: string;
}

interface Verifier {
    name: string;
}

interface DigitizationFile {
    id: number;
    nama_file: string;
    original_name: string;
    mime_type: string;
    file_size: number;
}

interface OcrResult {
    id: number;
    full_text: string | null;
    confidence_score: number | null;
    status: string;
}

interface QualityControl {
    id: number;
    hasil: string;
    catatan_qc: string | null;
    qc_by: number;
}

const jenisAlihMediaLabel: Record<string, string> = {
    scan: 'Scan / Pemindaian',
    foto: 'Fotografi Digital',
    microfilm: 'Microfilm',
    elektronik: 'Media Elektronik',
};

interface Digitization {
    id: number;
    nomor_register: string;
    archive_id: number;
    status: string;
    jenis_alih_media: string;
    media_asal: string | null;
    media_hasil: string | null;
    resolusi: string | null;
    dasar_hukum: string | null;
    tgl_mulai: string | null;
    tgl_selesai: string | null;
    ketua_tim: string | null;
    anggota_tim: string[] | null;
    jumlah_media: number | null;
    lokasi_hasil: string | null;
    catatan: string | null;
    created_by: number;
    verified_by: number | null;
    verified_at: string | null;
    created_at: string;
    updated_at: string;
    archive: Archive | null;
    creator: Creator | null;
    verifier: Verifier | null;
    files: DigitizationFile[];
    ocrResults: OcrResult[];
    qualityControls: QualityControl[];
}

const statusConfig: Record<string, { label: string; classes: string }> = {
    register: { label: 'Register', classes: 'bg-lightprimary text-primary' },
    scan: { label: 'Scan', classes: 'bg-lightwarning text-warning' },
    ocr: { label: 'OCR', classes: 'bg-lightinfo text-info' },
    qc: { label: 'QC', classes: 'bg-lightsuccess text-success' },
    revision: { label: 'Revisi', classes: 'bg-lighterror text-error' },
    verification: { label: 'Verifikasi', classes: 'bg-lightwarning text-warning' },
    approved: { label: 'Disetujui', classes: 'bg-lightsuccess text-success' },
};

export default function DigitizationsShow({ digitization }: { digitization: Digitization }) {
    const { props } = usePage();
    const flash = props.flash as Record<string, string> | undefined;
    const permissions = ((props.auth as { permissions?: string[] } | undefined)?.permissions) ?? [];

    const statusBadge = (status: string) => {
        const s = statusConfig[status] ?? { label: status, classes: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400' };
        return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${s.classes}`}>{s.label}</span>;
    };

    function handleScan() {
        router.post(`/admin/digitizations/${digitization.id}/scan`);
    }

    function handleOcr() {
        router.post(`/admin/digitizations/${digitization.id}/ocr`);
    }

    function handleVerify() {
        router.post(`/admin/digitizations/${digitization.id}/verify`);
    }

    function handleApprove() {
        router.post(`/admin/digitizations/${digitization.id}/approve`);
    }

    function handleReject() {
        router.post(`/admin/digitizations/${digitization.id}/reject`);
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Detail Digitasi" />
            <div className="flex h-full flex-1 flex-col gap-6 rounded-xl p-4">
                <div className="flex items-center gap-4">
                    <Link
                        href="/admin/digitizations"
                        className="hover:bg-muted text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-all"
                    >
                        <ArrowLeft className="size-4" />
                        Kembali
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">Detail Digitasi</h1>
                        <p className="text-muted-foreground mt-0.5 text-sm">{digitization.nomor_register}</p>
                    </div>
                </div>

                <FlashMessages success={flash?.success} error={flash?.error} />

                <div className="glass-strong rounded-xl">
                    <div className="flex items-center justify-between border-b px-6 py-5">
                        <div className="flex items-center gap-3">
                            <div className="bg-primary/10 flex size-10 items-center justify-center rounded-lg">
                                <Scan className="text-primary size-5" />
                            </div>
                            <div>
                                <h2 className="text-lg font-semibold">{digitization.nomor_register}</h2>
                                <p className="text-muted-foreground text-xs">{digitization.archive?.judul_arsip}</p>
                            </div>
                        </div>
                        {statusBadge(digitization.status)}
                    </div>

                    <div className="grid gap-x-8 gap-y-5 p-6 sm:grid-cols-2 lg:grid-cols-3">
                        <div className="space-y-1">
                            <p className="text-muted-foreground text-xs font-medium tracking-wider uppercase">Arsip</p>
                            <p className="text-sm font-medium">{digitization.archive?.judul_arsip ?? '-'}</p>
                        </div>
                        <div className="space-y-1">
                            <p className="text-muted-foreground text-xs font-medium tracking-wider uppercase">Nomor Arsip</p>
                            <p className="text-sm font-medium">{digitization.archive?.nomor_arsip ?? '-'}</p>
                        </div>
                        <div className="space-y-1">
                            <p className="text-muted-foreground text-xs font-medium tracking-wider uppercase">Dibuat oleh</p>
                            <p className="text-sm font-medium">{digitization.creator?.name ?? '-'}</p>
                        </div>
                        <div className="space-y-1">
                            <p className="text-muted-foreground text-xs font-medium tracking-wider uppercase">Tanggal dibuat</p>
                            <p className="text-sm font-medium">{formatDateTime(digitization.created_at)}</p>
                        </div>
                        {digitization.verified_by && (
                            <div className="space-y-1">
                                <p className="text-muted-foreground text-xs font-medium tracking-wider uppercase">Diverifikasi oleh</p>
                                <p className="text-sm font-medium">{digitization.verifier?.name ?? '-'}</p>
                            </div>
                        )}
                        {digitization.verified_at && (
                            <div className="space-y-1">
                                <p className="text-muted-foreground text-xs font-medium tracking-wider uppercase">Tanggal verifikasi</p>
                                <p className="text-sm font-medium">{digitization.verified_at}</p>
                            </div>
                        )}
                    </div>

                    {digitization.catatan && (
                        <div className="border-t px-6 py-5">
                            <p className="text-muted-foreground mb-1.5 text-xs font-medium tracking-wider uppercase">Keterangan</p>
                            <p className="text-sm leading-relaxed">{digitization.catatan}</p>
                        </div>
                    )}

                    {digitization.jenis_alih_media && (
                        <div className="border-t px-6 py-5">
                            <div className="mb-4 flex items-center gap-3">
                                <div className="bg-primary/10 flex size-8 items-center justify-center rounded-lg">
                                    <Settings className="text-primary size-4" />
                                </div>
                                <p className="text-sm font-semibold">Jenis & Metode Alih Media</p>
                            </div>
                            <div className="grid gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
                                <div className="space-y-1">
                                    <p className="text-muted-foreground text-xs font-medium tracking-wider uppercase">Jenis Alih Media</p>
                                    <p className="text-sm font-medium">
                                        {jenisAlihMediaLabel[digitization.jenis_alih_media] ?? digitization.jenis_alih_media}
                                    </p>
                                </div>
                                {digitization.media_asal && (
                                    <div className="space-y-1">
                                        <p className="text-muted-foreground text-xs font-medium tracking-wider uppercase">Media Asal</p>
                                        <p className="text-sm font-medium">{digitization.media_asal}</p>
                                    </div>
                                )}
                                {digitization.media_hasil && (
                                    <div className="space-y-1">
                                        <p className="text-muted-foreground text-xs font-medium tracking-wider uppercase">Media Hasil</p>
                                        <p className="text-sm font-medium">{digitization.media_hasil}</p>
                                    </div>
                                )}
                                {digitization.resolusi && (
                                    <div className="space-y-1">
                                        <p className="text-muted-foreground text-xs font-medium tracking-wider uppercase">Resolusi</p>
                                        <p className="text-sm font-medium">{digitization.resolusi}</p>
                                    </div>
                                )}
                                {digitization.jumlah_media != null && (
                                    <div className="space-y-1">
                                        <p className="text-muted-foreground text-xs font-medium tracking-wider uppercase">Jumlah Media</p>
                                        <p className="text-sm font-medium">{digitization.jumlah_media}</p>
                                    </div>
                                )}
                                {digitization.lokasi_hasil && (
                                    <div className="space-y-1">
                                        <p className="text-muted-foreground text-xs font-medium tracking-wider uppercase">Lokasi Hasil</p>
                                        <p className="text-sm font-medium">{digitization.lokasi_hasil}</p>
                                    </div>
                                )}
                            </div>
                            {digitization.dasar_hukum && (
                                <div className="mt-4">
                                    <p className="text-muted-foreground mb-1 text-xs font-medium tracking-wider uppercase">Dasar Hukum</p>
                                    <p className="text-sm leading-relaxed">{digitization.dasar_hukum}</p>
                                </div>
                            )}
                        </div>
                    )}

                    {(digitization.tgl_mulai || digitization.tgl_selesai) && (
                        <div className="border-t px-6 py-5">
                            <div className="mb-4 flex items-center gap-3">
                                <div className="bg-primary/10 flex size-8 items-center justify-center rounded-lg">
                                    <Calendar className="text-primary size-4" />
                                </div>
                                <p className="text-sm font-semibold">Timeline Pelaksanaan</p>
                            </div>
                            <div className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
                                {digitization.tgl_mulai && (
                                    <div className="space-y-1">
                                        <p className="text-muted-foreground text-xs font-medium tracking-wider uppercase">Tanggal Mulai</p>
                                        <p className="text-sm font-medium">{digitization.tgl_mulai}</p>
                                    </div>
                                )}
                                {digitization.tgl_selesai && (
                                    <div className="space-y-1">
                                        <p className="text-muted-foreground text-xs font-medium tracking-wider uppercase">Tanggal Selesai</p>
                                        <p className="text-sm font-medium">{digitization.tgl_selesai}</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {(digitization.ketua_tim || (digitization.anggota_tim && digitization.anggota_tim.length > 0)) && (
                        <div className="border-t px-6 py-5">
                            <div className="mb-4 flex items-center gap-3">
                                <div className="bg-primary/10 flex size-8 items-center justify-center rounded-lg">
                                    <Users className="text-primary size-4" />
                                </div>
                                <p className="text-sm font-semibold">Tim Pelaksana</p>
                            </div>
                            <div className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
                                {digitization.ketua_tim && (
                                    <div className="space-y-1">
                                        <p className="text-muted-foreground text-xs font-medium tracking-wider uppercase">Ketua Tim</p>
                                        <p className="text-sm font-medium">{digitization.ketua_tim}</p>
                                    </div>
                                )}
                                {digitization.anggota_tim && digitization.anggota_tim.length > 0 && (
                                    <div className="space-y-1">
                                        <p className="text-muted-foreground text-xs font-medium tracking-wider uppercase">Anggota Tim</p>
                                        <div className="flex flex-wrap gap-1.5">
                                            {digitization.anggota_tim.map((nama, i) => (
                                                <span
                                                    key={i}
                                                    className="bg-muted/50 inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium"
                                                >
                                                    {nama}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {digitization.files.length > 0 && (
                        <div className="border-t px-6 py-5">
                            <p className="text-muted-foreground mb-3 text-xs font-medium tracking-wider uppercase">File</p>
                            <div className="space-y-2">
                                {digitization.files.map((file) => (
                                    <div key={file.id} className="bg-muted/50 flex items-center gap-3 rounded-lg px-4 py-2.5">
                                        <div className="min-w-0 flex-1">
                                            <p className="truncate text-sm font-medium">{file.original_name}</p>
                                            <p className="text-muted-foreground text-xs">
                                                {file.mime_type} - {(file.file_size / 1024).toFixed(1)} KB
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {digitization.ocrResults.length > 0 && (
                        <div className="border-t px-6 py-5">
                            <p className="text-muted-foreground mb-3 text-xs font-medium tracking-wider uppercase">Hasil OCR</p>
                            <div className="space-y-3">
                                {digitization.ocrResults.map((ocr) => (
                                    <div key={ocr.id} className="bg-muted/50 rounded-lg p-4">
                                        <div className="mb-1 flex items-center gap-2">
                                            <span
                                                className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                                                    ocr.status === 'selesai'
                                                        ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300'
                                                        : 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300'
                                                }`}
                                            >
                                                {ocr.status}
                                            </span>
                                            <span className="text-muted-foreground text-xs font-medium">
                                                Confidence: {ocr.confidence_score != null ? `${(ocr.confidence_score * 100).toFixed(1)}%` : '-'}
                                            </span>
                                        </div>
                                        {ocr.full_text && <p className="text-muted-foreground line-clamp-3 text-xs">{ocr.full_text}</p>}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {digitization.qualityControls.length > 0 && (
                        <div className="border-t px-6 py-5">
                            <p className="text-muted-foreground mb-3 text-xs font-medium tracking-wider uppercase">Quality Control</p>
                            <div className="space-y-2">
                                {digitization.qualityControls.map((qc) => (
                                    <div key={qc.id} className="bg-muted/50 rounded-lg p-4">
                                        <p className="text-sm font-medium">
                                            Hasil:{' '}
                                            <span
                                                className={
                                                    qc.hasil === 'lulus'
                                                        ? 'text-green-600'
                                                        : qc.hasil === 'perbaikan'
                                                          ? 'text-yellow-600'
                                                          : 'text-red-600'
                                                }
                                            >
                                                {qc.hasil}
                                            </span>
                                        </p>
                                        {qc.catatan_qc && <p className="text-muted-foreground mt-1 text-xs">{qc.catatan_qc}</p>}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                <div className="flex items-center gap-3">
                    {(digitization.status === 'register' || digitization.status === 'revision') && permissions.includes('digitizations.update') && (
                        <>
                            <Link
                                href={`/admin/digitizations/${digitization.id}/edit`}
                                className="inline-flex items-center gap-2 rounded-lg border px-5 py-2 text-sm font-medium transition-all hover:bg-muted active:scale-95"
                            >
                                <svg className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                                Edit
                            </Link>
                            <button
                                onClick={handleScan}
                                className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-2 rounded-lg px-5 py-2 text-sm font-medium transition-all active:scale-95"
                            >
                                <Scan className="size-4" />
                            </button>
                        </>
                    )}
                    {digitization.status === 'scan' && permissions.includes('digitizations.update') && (
                        <button
                            onClick={handleOcr}
                            className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-2 rounded-lg px-5 py-2 text-sm font-medium transition-all active:scale-95"
                        >
                            <FileText className="size-4" />
                            OCR
                        </button>
                    )}
                    {digitization.status === 'ocr' && permissions.includes('qc.view') && (
                        <Link
                            href={`/admin/digitizations/${digitization.id}/qc`}
                            className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-2 rounded-lg px-5 py-2 text-sm font-medium transition-all active:scale-95"
                        >
                            <Search className="size-4" />
                            QC
                        </Link>
                    )}
                    {digitization.status === 'qc' && permissions.includes('digitizations.verify') && (
                        <button
                            onClick={handleVerify}
                            className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-2 rounded-lg px-5 py-2 text-sm font-medium transition-all active:scale-95"
                        >
                            <ShieldCheck className="size-4" />
                            Verifikasi
                        </button>
                    )}
                    {digitization.status === 'verification' && permissions.includes('digitizations.approve') && (
                        <>
                            <button
                                onClick={handleApprove}
                                className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-5 py-2 text-sm font-medium text-white transition-all hover:bg-green-700 active:scale-95"
                            >
                                <CheckCircle className="size-4" />
                                Setujui
                            </button>
                            <button
                                onClick={handleReject}
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90 inline-flex items-center gap-2 rounded-lg px-5 py-2 text-sm font-medium transition-all active:scale-95"
                            >
                                <XCircle className="size-4" />
                                Tolak
                            </button>
                        </>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}
