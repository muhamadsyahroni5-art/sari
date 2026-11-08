import ConfirmDialog from '@/components/confirm-dialog';
import FlashMessages from '@/components/flash-messages';
import CardBox from '@/components/shared/CardBox';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { formatDate, formatDateTime } from '@/lib/utils';
import { type BreadcrumbItem } from '@/types';
import { Icon } from '@iconify/react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { useRef, useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Surat Menyurat', href: '/admin/outgoing-letters' },
    { title: 'Surat Keluar', href: '/admin/outgoing-letters' },
    { title: 'Detail', href: '' },
];

interface Classification {
    nama_klasifikasi: string;
}
interface Unit {
    nama_unit: string;
}
interface User {
    name: string;
}
interface FileItem {
    id: number;
    nama_file: string;
    original_name: string;
    mime_type: string;
    file_size: number;
}
interface ActivityLog {
    id: number;
    action: string;
    module: string;
    description: string | null;
    created_at: string;
    user: { name: string } | null;
}
interface RetentionSchedule {
    id: number;
    jenis_arsip: string;
    retensi_aktif_tahun: number;
    retensi_inaktif_tahun: number;
}

interface OutgoingLetter {
    id: number;
    nomor_agenda: string | null;
    perihal: string;
    tujuan: string;
    nomor_surat: string | null;
    tanggal_surat: string | null;
    isi_surat: string;
    keterangan: string | null;
    status: string;
    archive_id: number | null;
    tingkat_keamanan: string;
    jenis_naskah: string;
    sifat: string;
    tembusan: string | null;
    lampiran: string | null;
    catatan: string | null;
    classification: Classification | null;
    unit_pengirim: Unit | null;
    creator: User | null;
    reviewer: User | null;
    approver: User | null;
    signer: User | null;
    files: FileItem[];
    activity_logs: ActivityLog[];
}

const statusConfig: Record<string, { label: string; classes: string }> = {
    draft: { label: 'Draft', classes: 'bg-muted text-muted-foreground' },
    review: { label: 'Review', classes: 'bg-lightwarning text-warning' },
    approval: { label: 'Approval', classes: 'bg-lightprimary text-primary' },
    signed: { label: 'Ditandatangani', classes: 'bg-lightsuccess text-success' },
    sent: { label: 'Terkirim', classes: 'bg-lightsuccess text-success' },
    archived: { label: 'Diarsipkan', classes: 'bg-muted text-muted-foreground' },
};

const actionIcons: Record<string, string> = {
    create: 'solar:add-circle-linear',
    update: 'solar:pen-linear',
    delete: 'solar:trash-bin-trash-linear',
    review: 'solar:eye-linear',
    approve: 'solar:verified-check-linear',
    sign: 'solar:signature-linear',
    send: 'solar:send-square-linear',
};

export default function OutgoingLettersShow({
    letter,
    retentionSchedules,
}: {
    letter: OutgoingLetter;
    retentionSchedules: RetentionSchedule[];
}) {
    const flash = usePage().props.flash as Record<string, string> | undefined;
    const status = statusConfig[letter.status] ?? { label: letter.status, classes: 'bg-muted text-muted-foreground' };
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [uploading, setUploading] = useState(false);
    const [archiveOpen, setArchiveOpen] = useState(false);
    const [archiveProcessing, setArchiveProcessing] = useState(false);
    const [retentionScheduleId, setRetentionScheduleId] = useState(retentionSchedules[0]?.id?.toString() ?? '');

    function handleReview() {
        router.post(`/admin/outgoing-letters/${letter.id}/review`);
    }
    function handleApprove() {
        router.post(`/admin/outgoing-letters/${letter.id}/approve`);
    }
    function handleSign() {
        router.post(`/admin/outgoing-letters/${letter.id}/sign`);
    }
    function handleSend() {
        router.post(`/admin/outgoing-letters/${letter.id}/send`);
    }
    function handleArchive() {
        setArchiveProcessing(true);
        router.post(
            `/admin/outgoing-letters/${letter.id}/archive`,
            { retention_schedule_id: retentionScheduleId || null },
            {
                onFinish: () => {
                    setArchiveProcessing(false);
                    setArchiveOpen(false);
                },
            },
        );
    }

    function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0];
        if (!file) return;
        setUploading(true);
        router.post(
            `/admin/outgoing-letters/${letter.id}/files`,
            { file },
            {
                onFinish: () => {
                    setUploading(false);
                    if (fileInputRef.current) fileInputRef.current.value = '';
                },
            },
        );
    }

    const formatBytes = (bytes: number) => {
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
        return (bytes / 1048576).toFixed(1) + ' MB';
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Detail Surat Keluar" />
            <div className="flex flex-col gap-6">
                <CardBox>
                    <div className="p-6">
                        <div className="flex items-center gap-4">
                            <Button variant="ghost" size="icon" className="size-10 rounded-full" asChild>
                                <Link href="/admin/outgoing-letters">
                                    <Icon icon="solar:arrow-left-linear" className="size-5" />
                                </Link>
                            </Button>
                            <span className="from-primary/20 to-primary/5 text-primary flex size-14 items-center justify-center rounded-xl bg-gradient-to-br">
                                <Icon icon="solar:send-square-linear" className="size-7" />
                            </span>
                            <div>
                                <h1 className="card-title text-xl">Detail Surat Keluar</h1>
                                <p className="text-muted-foreground mt-0.5 text-xs">Informasi lengkap surat keluar</p>
                            </div>
                            <div className="ml-auto">
                                <Badge className={`border-0 px-3 py-1 text-sm ${status.classes}`}>{status.label}</Badge>
                            </div>
                        </div>
                    </div>
                </CardBox>

                <FlashMessages success={flash?.success} error={flash?.error} />

                <div className="grid gap-6 lg:grid-cols-3">
                    <div className="space-y-6 lg:col-span-1">
                        <CardBox title="Informasi Surat">
                            <div className="divide-ld divide-y p-6">
                                {[
                                    ['Nomor Agenda', letter.nomor_agenda ?? '-'],
                                    ['Kode Klasifikasi', letter.classification?.nama_klasifikasi ?? '-'],
                                    ['Tujuan Surat', letter.tujuan],
                                    [
                                        'Nomor Surat',
                                        letter.nomor_surat ? (
                                            <code key="surat" className="bg-muted/50 text-muted-foreground rounded px-2 py-0.5 font-mono text-xs">
                                                {letter.nomor_surat}
                                            </code>
                                        ) : (
                                            <span key="surat" className="text-muted-foreground/50 text-xs italic">
                                                Belum diterbitkan
                                            </span>
                                        ),
                                    ],
                                    ['Tanggal Surat', formatDate(letter.tanggal_surat)],
                                    ['Keterangan', letter.keterangan ?? '-'],
                                    ['Isi Surat', letter.isi_surat ?? '-', 'wrap'],
                                ].map(([label, value, wrap]) => (
                                    <div key={String(label)} className="flex items-start justify-between gap-3 py-3 first:pt-0">
                                        <span className="text-muted-foreground shrink-0 text-xs">{String(label)}</span>
                                        <span
                                            className={`text-right text-sm font-medium ${
                                                wrap ? 'max-w-[240px] break-words whitespace-pre-wrap' : 'max-w-[160px] truncate'
                                            }`}
                                        >
                                            {value}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </CardBox>

                        <CardBox title="Informasi Pengguna">
                            <div className="divide-ld divide-y p-6">
                                <div className="flex items-center justify-between py-3 first:pt-0">
                                    <span className="text-muted-foreground text-xs">Dibuat Oleh</span>
                                    <div className="flex items-center gap-2">
                                        <span className="bg-primary/10 text-primary flex size-7 items-center justify-center rounded-full text-xs font-medium">
                                            {letter.creator?.name?.charAt(0)?.toUpperCase() ?? '?'}
                                        </span>
                                        <span className="text-sm font-medium">{letter.creator?.name ?? '-'}</span>
                                    </div>
                                </div>
                                <div className="flex items-center justify-between py-3">
                                    <span className="text-muted-foreground text-xs">Direview Oleh</span>
                                    <div className="flex items-center gap-2">
                                        {letter.reviewer ? (
                                            <>
                                                <span className="bg-warning/10 text-warning flex size-7 items-center justify-center rounded-full text-xs font-medium">
                                                    {letter.reviewer.name?.charAt(0)?.toUpperCase() ?? '?'}
                                                </span>
                                                <span className="text-sm font-medium">{letter.reviewer.name}</span>
                                            </>
                                        ) : (
                                            <span className="text-muted-foreground text-sm">Belum direview</span>
                                        )}
                                    </div>
                                </div>
                                <div className="flex items-center justify-between py-3">
                                    <span className="text-muted-foreground text-xs">Disetujui Oleh</span>
                                    <div className="flex items-center gap-2">
                                        {letter.approver ? (
                                            <>
                                                <span className="bg-success/10 text-success flex size-7 items-center justify-center rounded-full text-xs font-medium">
                                                    {letter.approver.name?.charAt(0)?.toUpperCase() ?? '?'}
                                                </span>
                                                <span className="text-sm font-medium">{letter.approver.name}</span>
                                            </>
                                        ) : (
                                            <span className="text-muted-foreground text-sm">Belum disetujui</span>
                                        )}
                                    </div>
                                </div>
                                <div className="flex items-center justify-between py-3 last:pb-0">
                                    <span className="text-muted-foreground text-xs">Ditandatangani Oleh</span>
                                    <div className="flex items-center gap-2">
                                        {letter.signer ? (
                                            <>
                                                <span className="bg-info/10 text-info flex size-7 items-center justify-center rounded-full text-xs font-medium">
                                                    {letter.signer.name?.charAt(0)?.toUpperCase() ?? '?'}
                                                </span>
                                                <span className="text-sm font-medium">{letter.signer.name}</span>
                                            </>
                                        ) : (
                                            <span className="text-muted-foreground text-sm">Belum ditandatangani</span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </CardBox>
                    </div>

                    <div className="space-y-6 lg:col-span-2">
                        <CardBox title="Perihal & Isi Surat">
                            <div className="p-6">
                                <h3 className="text-lg font-semibold">{letter.perihal}</h3>
                                {letter.catatan && (
                                    <div className="bg-muted/50 mt-4 rounded-lg p-3">
                                        <span className="text-muted-foreground text-xs font-medium">Catatan: </span>
                                        <span className="text-muted-foreground text-sm">{letter.catatan}</span>
                                    </div>
                                )}
                            </div>
                        </CardBox>

                        <CardBox title="File Lampiran" subtitle="Upload file digital terkait surat ini">
                            <div className="p-6">
                                {letter.files.length > 0 && (
                                    <div className="divide-ld mb-4 divide-y">
                                        {letter.files.map((file) => (
                                            <div key={file.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                                                <span className="from-info/20 to-info/5 flex size-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br">
                                                    <Icon icon="solar:file-linear" className="text-info size-5" />
                                                </span>
                                                <div className="min-w-0 flex-1">
                                                    <p className="truncate text-sm font-medium">{file.nama_file}</p>
                                                    <p className="text-muted-foreground text-xs">
                                                        {file.mime_type} &middot; {formatBytes(file.file_size)}
                                                    </p>
                                                </div>
                                                <div className="flex items-center gap-1">
                                                    <a
                                                        href={`/admin/outgoing-letters/${letter.id}/files/${file.id}/preview`}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        title="Preview"
                                                        className="hover:bg-muted flex size-8 items-center justify-center rounded-full transition-colors"
                                                    >
                                                        <Icon icon="solar:eye-linear" className="size-4" />
                                                    </a>
                                                    <a
                                                        href={`/admin/outgoing-letters/${letter.id}/files/${file.id}/download`}
                                                        title="Download"
                                                        className="hover:bg-muted flex size-8 items-center justify-center rounded-full transition-colors"
                                                    >
                                                        <Icon icon="solar:download-linear" className="size-4" />
                                                    </a>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                                <div className="flex items-center gap-3">
                                    <input ref={fileInputRef} type="file" className="hidden" onChange={handleFileUpload} />
                                    <Button variant="outline" type="button" disabled={uploading} onClick={() => fileInputRef.current?.click()}>
                                        <Icon icon="solar:upload-linear" className="size-4" />
                                        {uploading ? 'Mengupload...' : 'Upload File'}
                                    </Button>
                                </div>
                            </div>
                        </CardBox>

                        {letter.activity_logs.length > 0 && (
                            <CardBox title="Riwayat Aktivitas">
                                <div className="p-6">
                                    <div className="relative space-y-0">
                                        {letter.activity_logs.map((log, i) => (
                                            <div key={log.id} className="relative flex gap-4 pb-6 last:pb-0">
                                                {i < letter.activity_logs.length - 1 && <div className="bg-ld absolute top-5 left-4 h-full w-px" />}
                                                <span
                                                    className={`flex size-8 shrink-0 items-center justify-center rounded-full ${log.action === 'create' ? 'bg-primary/10 text-primary' : log.action === 'sign' ? 'bg-info/10 text-info' : log.action === 'approve' ? 'bg-success/10 text-success' : log.action === 'review' ? 'bg-warning/10 text-warning' : log.action === 'send' ? 'bg-lightsuccess text-success' : 'bg-muted text-muted-foreground'}`}
                                                >
                                                    <Icon icon={actionIcons[log.action] ?? 'solar:history-linear'} className="size-4" />
                                                </span>
                                                <div className="min-w-0 flex-1 pt-0.5">
                                                    <p className="text-sm font-medium capitalize">{log.action}</p>
                                                    <p className="text-muted-foreground text-xs">
                                                        {log.user?.name ?? 'System'} &middot; {formatDateTime(log.created_at)}
                                                    </p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </CardBox>
                        )}

                        <div className="flex items-center justify-between">
                            <Button variant="outline" asChild>
                                <Link href="/admin/outgoing-letters">
                                    <Icon icon="solar:arrow-left-linear" className="size-4" />
                                    Kembali
                                </Link>
                            </Button>
                            <div className="flex flex-wrap gap-3">
                                <Button variant="lightprimary" asChild>
                                    <Link href={`/admin/outgoing-letters/${letter.id}/edit`}>
                                        <Icon icon="solar:pen-linear" className="size-4" />
                                        Edit Surat
                                    </Link>
                                </Button>
                                {!letter.archive_id && (
                                    <Button variant="info" onClick={() => setArchiveOpen(true)}>
                                        <Icon icon="solar:archive-linear" className="size-4" />
                                        Jadikan Arsip
                                    </Button>
                                )}
                                {letter.status === 'draft' && (
                                    <Button variant="warning" onClick={handleReview}>
                                        <Icon icon="solar:eye-linear" className="size-4" />
                                        Review
                                    </Button>
                                )}
                                {letter.status === 'review' && (
                                    <Button variant="success" onClick={handleApprove}>
                                        <Icon icon="solar:check-circle-linear" className="size-4" />
                                        Approve
                                    </Button>
                                )}
                                {letter.status === 'approval' && (
                                    <Button variant="info" onClick={handleSign}>
                                        <Icon icon="solar:signature-linear" className="size-4" />
                                        Sign
                                    </Button>
                                )}
                                {letter.status === 'signed' && (
                                    <Button variant="success" onClick={handleSend}>
                                        <Icon icon="solar:send-square-linear" className="size-4" />
                                        Kirim
                                    </Button>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <ConfirmDialog
                open={archiveOpen}
                onClose={() => setArchiveOpen(false)}
                onConfirm={handleArchive}
                title="Jadikan Arsip"
                message="Surat akan disalin menjadi arsip beserta lampirannya."
                confirmLabel="Jadikan Arsip"
                variant="warning"
                processing={archiveProcessing}
            >
                <label className="mb-1 block text-sm font-medium">Jadwal Retensi Arsip</label>
                <select
                    value={retentionScheduleId}
                    onChange={(e) => setRetentionScheduleId(e.target.value)}
                    className="border-input bg-background w-full rounded-lg border px-3 py-2 text-sm"
                >
                    <option value="">Tanpa JRA</option>
                    {retentionSchedules.map((schedule) => (
                        <option key={schedule.id} value={schedule.id}>
                            {schedule.jenis_arsip} ({schedule.retensi_aktif_tahun} th aktif / {schedule.retensi_inaktif_tahun} th inaktif)
                        </option>
                    ))}
                </select>
            </ConfirmDialog>
        </AppLayout>
    );
}
