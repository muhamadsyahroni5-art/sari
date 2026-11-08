import ConfirmDialog from '@/components/confirm-dialog';
import FlashMessages from '@/components/flash-messages';
import CardBox from '@/components/shared/CardBox';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { formatDate, formatDateTime } from '@/lib/utils';
import { type BreadcrumbItem } from '@/types';
import { Icon } from '@iconify/react';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { useRef, useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Surat Menyurat', href: '/admin/incoming-letters' },
    { title: 'Surat Masuk', href: '/admin/incoming-letters' },
    { title: 'Detail', href: '' },
];

interface Classification {
    nama_klasifikasi: string;
}
interface Unit {
    nama_unit: string;
    kode_unit: string;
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
interface Disposition {
    id: number;
    status: string;
    catatan_instruksi: string | null;
    deadline_tindak_lanjut: string | null;
    kepada_unit: { nama_unit: string } | null;
    dari_user: { name: string } | null;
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

interface IncomingLetter {
    id: number;
    nomor_agenda: string;
    perihal: string;
    pengirim: string;
    nomor_surat: string;
    tanggal_surat: string;
    tanggal_diterima: string;
    status: string;
    archive_id: number | null;
    isi_ringkas: string | null;
    indeks: string | null;
    keterangan: string | null;
    penerima: string | null;
    tingkat_keamanan: string;
    sifat: string;
    nomor_berkas: string | null;
    tembusan: string | null;
    lampiran: string | null;
    catatan: string | null;
    classification: Classification | null;
    unit_tujuan: Unit | null;
    creator: User | null;
    verifier: User | null;
    files: FileItem[];
    dispositions: Disposition[];
    activity_logs: ActivityLog[];
}

const statusConfig: Record<string, { label: string; classes: string }> = {
    draft: { label: 'Draft', classes: 'bg-muted text-muted-foreground' },
    registered: { label: 'Teregistrasi', classes: 'bg-lightinfo text-info' },
    verified: { label: 'Terverifikasi', classes: 'bg-lightsuccess text-success' },
    disposition: { label: 'Disposisi', classes: 'bg-lightwarning text-warning' },
    review: { label: 'Review', classes: 'bg-lightwarning text-warning' },
    approval: { label: 'Approval', classes: 'bg-lightprimary text-primary' },
    signed: { label: 'Ditandatangani', classes: 'bg-lightsuccess text-success' },
    sent: { label: 'Terkirim', classes: 'bg-lightsuccess text-success' },
    archived: { label: 'Diarsipkan', classes: 'bg-muted text-muted-foreground' },
    completed: { label: 'Selesai', classes: 'bg-lightsuccess text-success' },
};

const actionIcons: Record<string, string> = {
    create: 'solar:add-circle-linear',
    update: 'solar:pen-linear',
    delete: 'solar:trash-bin-trash-linear',
    verify: 'solar:check-circle-linear',
    approve: 'solar:verified-check-linear',
    reject: 'solar:close-circle-linear',
};

export default function IncomingLettersShow({
    letter,
    units,
    retentionSchedules,
}: {
    letter: IncomingLetter;
    units: Unit[];
    retentionSchedules: RetentionSchedule[];
}) {
    const flash = usePage().props.flash as Record<string, string> | undefined;
    const status = statusConfig[letter.status] ?? { label: letter.status, classes: 'bg-muted text-muted-foreground' };
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [uploading, setUploading] = useState(false);
    const [archiveOpen, setArchiveOpen] = useState(false);
    const [archiveProcessing, setArchiveProcessing] = useState(false);
    const [retentionScheduleId, setRetentionScheduleId] = useState(retentionSchedules[0]?.id?.toString() ?? '');

    const {
        data,
        setData,
        post: postDisposisi,
        processing: disposisiLoading,
        reset,
    } = useForm({
        kepada_kode_unit: '',
        catatan_instruksi: '',
        deadline_tindak_lanjut: '',
    });

    function handleVerify() {
        router.post(`/admin/incoming-letters/${letter.id}/verify`);
    }

    function handleArchive() {
        setArchiveProcessing(true);
        router.post(
            `/admin/incoming-letters/${letter.id}/archive`,
            { retention_schedule_id: retentionScheduleId || null },
            {
                onFinish: () => {
                    setArchiveProcessing(false);
                    setArchiveOpen(false);
                },
            },
        );
    }

    function handleDisposisi(e: React.FormEvent) {
        e.preventDefault();
        postDisposisi(`/admin/incoming-letters/${letter.id}/dispositions`, {
            onSuccess: () => reset(),
        });
    }

    function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0];
        if (!file) return;
        setUploading(true);
        router.post(
            `/admin/incoming-letters/${letter.id}/files`,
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
            <Head title="Detail Surat Masuk" />
            <div className="flex flex-col gap-6">
                <CardBox>
                    <div className="p-6">
                        <div className="flex items-center gap-4">
                            <Button variant="ghost" size="icon" className="size-10 rounded-full" asChild>
                                <Link href="/admin/incoming-letters">
                                    <Icon icon="solar:arrow-left-linear" className="size-5" />
                                </Link>
                            </Button>
                            <span className="from-primary/20 to-primary/5 text-primary flex size-14 items-center justify-center rounded-xl bg-gradient-to-br">
                                <Icon icon="solar:letter-linear" className="size-7" />
                            </span>
                            <div>
                                <h1 className="card-title text-xl">Detail Surat Masuk</h1>
                                <p className="text-muted-foreground mt-0.5 text-xs">Informasi lengkap surat masuk</p>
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
                                    [
                                        'Nomor Agenda',
                                        <code key="agenda" className="bg-muted/50 text-muted-foreground rounded px-2 py-0.5 font-mono text-xs">
                                            {letter.nomor_agenda}
                                        </code>,
                                    ],
                                    ['Kode Klasifikasi', letter.classification?.nama_klasifikasi ?? '-'],
                                    ['Asal Surat', letter.pengirim],
                                    ['Indeks Berkas', letter.indeks ?? '-'],
                                    [
                                        'Nomor Surat',
                                        <code key="surat" className="bg-muted/50 text-muted-foreground rounded px-2 py-0.5 font-mono text-xs">
                                            {letter.nomor_surat}
                                        </code>,
                                    ],
                                    ['Tanggal Surat', formatDate(letter.tanggal_surat)],
                                    ['Isi Ringkas', letter.isi_ringkas ?? '-', 'wrap'],
                                    ['Keterangan', letter.keterangan ?? '-'],
                                    ['Penerima', letter.penerima ?? '-'],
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
                                <div className="flex items-center justify-between py-3 last:pb-0">
                                    <span className="text-muted-foreground text-xs">Diverifikasi Oleh</span>
                                    <div className="flex items-center gap-2">
                                        {letter.verifier ? (
                                            <>
                                                <span className="bg-success/10 text-success flex size-7 items-center justify-center rounded-full text-xs font-medium">
                                                    {letter.verifier.name?.charAt(0)?.toUpperCase() ?? '?'}
                                                </span>
                                                <span className="text-sm font-medium">{letter.verifier.name}</span>
                                            </>
                                        ) : (
                                            <span className="text-muted-foreground text-sm">Belum diverifikasi</span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </CardBox>
                    </div>

                    <div className="space-y-6 lg:col-span-2">
                        <CardBox title="Perihal & Isi">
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
                                                        href={`/admin/incoming-letters/${letter.id}/files/${file.id}/preview`}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        title="Preview"
                                                        className="hover:bg-muted flex size-8 items-center justify-center rounded-full transition-colors"
                                                    >
                                                        <Icon icon="solar:eye-linear" className="size-4" />
                                                    </a>
                                                    <a
                                                        href={`/admin/incoming-letters/${letter.id}/files/${file.id}/download`}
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

                        <CardBox title="Buat Disposisi" subtitle="Kirim disposisi ke unit tujuan">
                            <form onSubmit={handleDisposisi} className="p-6">
                                <div className="grid gap-4 md:grid-cols-3">
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium">Unit Tujuan</label>
                                        <select
                                            value={data.kepada_kode_unit}
                                            onChange={(e) => setData('kepada_kode_unit', e.target.value)}
                                            className="border-input bg-background ring-offset-background focus-visible:ring-ring flex h-10 w-full rounded-lg border px-3 py-2 text-sm"
                                        >
                                            <option value="">Pilih unit</option>
                                            {units.map((u) => (
                                                <option key={u.kode_unit} value={u.kode_unit}>
                                                    {u.nama_unit}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium">Catatan Instruksi</label>
                                        <input
                                            type="text"
                                            value={data.catatan_instruksi}
                                            onChange={(e) => setData('catatan_instruksi', e.target.value)}
                                            className="border-input bg-background ring-offset-background focus-visible:ring-ring flex h-10 w-full rounded-lg border px-3 py-2 text-sm"
                                            placeholder="Instruksi (opsional)"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium">Deadline</label>
                                        <div className="relative">
                                            <input
                                                type="date"
                                                value={data.deadline_tindak_lanjut}
                                                onChange={(e) => setData('deadline_tindak_lanjut', e.target.value)}
                                                className="border-input bg-background ring-offset-background focus-visible:ring-ring flex h-10 w-full rounded-lg border py-2 pr-9 pl-3 text-sm"
                                            />
                                            <Icon
                                                icon="solar:calendar-linear"
                                                className="text-muted-foreground pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2"
                                            />
                                        </div>
                                    </div>
                                </div>
                                <div className="mt-4 flex items-center justify-between">
                                    <Button type="submit" disabled={disposisiLoading || !data.kepada_kode_unit}>
                                        <Icon icon="solar:notes-linear" className="size-4" />
                                        {disposisiLoading ? 'Mengirim...' : 'Kirim Disposisi'}
                                    </Button>
                                </div>
                            </form>
                        </CardBox>

                        {letter.dispositions.length > 0 && (
                            <CardBox title="Riwayat Disposisi">
                                <div className="divide-ld divide-y p-6">
                                    {letter.dispositions.map((d) => (
                                        <div key={d.id} className="flex items-center justify-between py-3 first:pt-0 last:pb-0">
                                            <div className="flex items-center gap-3">
                                                <span
                                                    className={`flex size-8 items-center justify-center rounded-full text-xs font-medium ${d.status === 'completed' ? 'bg-success/10 text-success' : 'bg-warning/10 text-warning'}`}
                                                >
                                                    <Icon
                                                        icon={d.status === 'completed' ? 'solar:check-circle-linear' : 'solar:notes-linear'}
                                                        className="size-4"
                                                    />
                                                </span>
                                                <div>
                                                    <p className="text-sm font-medium">
                                                        {d.dari_user?.name ?? '-'} &rarr; {d.kepada_unit?.nama_unit ?? '-'}
                                                    </p>
                                                    {d.catatan_instruksi && <p className="text-muted-foreground text-xs">{d.catatan_instruksi}</p>}
                                                </div>
                                            </div>
                                            <Badge
                                                className={`border-0 ${d.status === 'completed' ? 'bg-lightsuccess text-success' : 'bg-lightwarning text-warning'}`}
                                            >
                                                {d.status}
                                            </Badge>
                                        </div>
                                    ))}
                                </div>
                            </CardBox>
                        )}

                        {letter.activity_logs.length > 0 && (
                            <CardBox title="Riwayat Aktivitas">
                                <div className="p-6">
                                    <div className="relative space-y-0">
                                        {letter.activity_logs.map((log, i) => (
                                            <div key={log.id} className="relative flex gap-4 pb-6 last:pb-0">
                                                {i < letter.activity_logs.length - 1 && <div className="bg-ld absolute top-5 left-4 h-full w-px" />}
                                                <span
                                                    className={`flex size-8 shrink-0 items-center justify-center rounded-full ${log.action === 'create' ? 'bg-primary/10 text-primary' : log.action === 'verify' ? 'bg-success/10 text-success' : 'bg-muted text-muted-foreground'}`}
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
                                <Link href="/admin/incoming-letters">
                                    <Icon icon="solar:arrow-left-linear" className="size-4" />
                                    Kembali
                                </Link>
                            </Button>
                            <div className="flex gap-3">
                                <Button variant="lightprimary" asChild>
                                    <a href={`/admin/incoming-letters/${letter.id}/receipt`} target="_blank">
                                        <Icon icon="solar:printer-linear" className="size-4" />
                                        Cetak Tanda Terima
                                    </a>
                                </Button>
                                <Button variant="lightprimary" asChild>
                                    <a href={`/admin/incoming-letters/${letter.id}/disposisi/cetak`} target="_blank">
                                        <Icon icon="solar:notes-linear" className="size-4" />
                                        Cetak Disposisi
                                    </a>
                                </Button>
                                <Button variant="lightprimary" asChild>
                                    <Link href={`/admin/incoming-letters/${letter.id}/edit`}>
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
                                    <Button variant="success" onClick={handleVerify}>
                                        <Icon icon="solar:check-circle-linear" className="size-4" />
                                        Verifikasi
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
