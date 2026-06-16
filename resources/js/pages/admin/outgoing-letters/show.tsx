import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import CardBox from '@/components/shared/CardBox';
import FlashMessages from '@/components/flash-messages';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Icon } from '@iconify/react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { useRef, useState } from 'react';
import { formatDateTime } from '@/lib/utils';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Surat Menyurat', href: '/admin/outgoing-letters' },
    { title: 'Surat Keluar', href: '/admin/outgoing-letters' },
    { title: 'Detail', href: '' },
];

interface Classification { nama_klasifikasi: string }
interface Unit { nama_unit: string }
interface User { name: string }
interface FileItem { id: number; nama_file: string; original_name: string; mime_type: string; file_size: number }
interface ActivityLog {
    id: number; action: string; module: string; description: string | null; created_at: string;
    user: { name: string } | null;
}

const jenisNaskahLabels: Record<string, string> = {
    surat: 'Surat', keputusan: 'Keputusan', edaran: 'Edaran', perintah: 'Perintah',
    nota_dinas: 'Nota Dinas', surat_tugas: 'Surat Tugas', surat_kuasa: 'Surat Kuasa',
    memorandum: 'Memorandum', pengumuman: 'Pengumuman', surat_undangan: 'Surat Undangan',
};

const sifatLabels: Record<string, string> = {
    biasa: 'Biasa', segera: 'Segera', sangat_segera: 'Sangat Segera',
};

interface OutgoingLetter {
    id: number; perihal: string; tujuan: string; nomor_surat: string | null;
    tanggal_surat: string | null; isi_surat: string; status: string;
    tingkat_keamanan: string; jenis_naskah: string; sifat: string;
    tembusan: string | null; lampiran: string | null; catatan: string | null;
    classification: Classification | null; unitPengirim: Unit | null;
    creator: User | null; reviewer: User | null; approver: User | null; signer: User | null;
    files: FileItem[]; activityLogs: ActivityLog[];
}

const statusConfig: Record<string, { label: string; classes: string }> = {
    draft: { label: 'Draft', classes: 'bg-muted text-muted-foreground' },
    review: { label: 'Review', classes: 'bg-lightwarning text-warning' },
    approval: { label: 'Approval', classes: 'bg-lightprimary text-primary' },
    signed: { label: 'Ditandatangani', classes: 'bg-lightsuccess text-success' },
    sent: { label: 'Terkirim', classes: 'bg-lightsuccess text-success' },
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

export default function OutgoingLettersShow({ letter }: { letter: OutgoingLetter }) {
    const flash = usePage().props.flash as Record<string, string> | undefined;
    const status = statusConfig[letter.status] ?? { label: letter.status, classes: 'bg-muted text-muted-foreground' };
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [uploading, setUploading] = useState(false);

    function handleReview() { router.post(`/admin/outgoing-letters/${letter.id}/review`); }
    function handleApprove() { router.post(`/admin/outgoing-letters/${letter.id}/approve`); }
    function handleSign() { router.post(`/admin/outgoing-letters/${letter.id}/sign`); }
    function handleSend() { router.post(`/admin/outgoing-letters/${letter.id}/send`); }

    function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0];
        if (!file) return;
        setUploading(true);
        router.post(`/admin/outgoing-letters/${letter.id}/files`, { file }, {
            onFinish: () => { setUploading(false); if (fileInputRef.current) fileInputRef.current.value = ''; },
        });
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
                                <Badge className={`border-0 text-sm px-3 py-1 ${status.classes}`}>{status.label}</Badge>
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
                                    ['Nomor Surat', letter.nomor_surat ? <code key="surat" className="bg-muted/50 text-muted-foreground rounded px-2 py-0.5 font-mono text-xs">{letter.nomor_surat}</code> : <span key="surat" className="text-muted-foreground/50 text-xs italic">Belum diterbitkan</span>],
                                    ['Tanggal Surat', letter.tanggal_surat ?? '-'],
                                    ['Perihal', letter.perihal],
                                    ['Tujuan', letter.tujuan],
                                    ['Klasifikasi', letter.classification?.nama_klasifikasi ?? '-'],
                                    ['Unit Pengirim', letter.unitPengirim?.nama_unit ?? '-'],
                                    ['Jenis Naskah', jenisNaskahLabels[letter.jenis_naskah] ?? letter.jenis_naskah],
                                    ['Sifat', sifatLabels[letter.sifat] ?? letter.sifat],
                                    ['Tingkat Keamanan', <span key="keamanan" className="capitalize">{letter.tingkat_keamanan}</span>],
                                    ['Tembusan', letter.tembusan ?? '-'],
                                    ['Lampiran', letter.lampiran ?? '-'],
                                ].map(([label, value]) => (
                                    <div key={String(label)} className="flex items-center justify-between py-3 first:pt-0">
                                        <span className="text-muted-foreground text-xs">{String(label)}</span>
                                        <span className="text-sm font-medium text-right max-w-[160px] truncate">{value}</span>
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
                                {letter.isi_surat && (
                                    <p className="text-muted-foreground mt-3 text-sm leading-relaxed whitespace-pre-wrap">{letter.isi_surat}</p>
                                )}
                                {letter.catatan && (
                                    <div className="mt-4 rounded-lg bg-muted/50 p-3">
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
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-sm font-medium truncate">{file.original_name}</p>
                                                    <p className="text-muted-foreground text-xs">{file.mime_type} &middot; {formatBytes(file.file_size)}</p>
                                                </div>
                                                <Button variant="ghost" size="icon" className="size-8 shrink-0 rounded-full" asChild>
                                                    <Link href={`/admin/outgoing-letters/${letter.id}/files/${file.id}/download`}>
                                                        <Icon icon="solar:download-linear" className="size-4" />
                                                    </Link>
                                                </Button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                                <div className="flex items-center gap-3">
                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        className="hidden"
                                        onChange={handleFileUpload}
                                    />
                                    <Button
                                        variant="outline"
                                        type="button"
                                        disabled={uploading}
                                        onClick={() => fileInputRef.current?.click()}
                                    >
                                        <Icon icon="solar:upload-linear" className="size-4" />
                                        {uploading ? 'Mengupload...' : 'Upload File'}
                                    </Button>
                                </div>
                            </div>
                        </CardBox>

                        {letter.activityLogs.length > 0 && (
                            <CardBox title="Riwayat Aktivitas">
                                <div className="p-6">
                                    <div className="relative space-y-0">
                                        {letter.activityLogs.map((log, i) => (
                                            <div key={log.id} className="relative flex gap-4 pb-6 last:pb-0">
                                                {i < letter.activityLogs.length - 1 && (
                                                    <div className="bg-ld absolute top-5 left-4 h-full w-px" />
                                                )}
                                                <span className={`flex size-8 shrink-0 items-center justify-center rounded-full ${log.action === 'create' ? 'bg-primary/10 text-primary' : log.action === 'sign' ? 'bg-info/10 text-info' : log.action === 'approve' ? 'bg-success/10 text-success' : log.action === 'review' ? 'bg-warning/10 text-warning' : log.action === 'send' ? 'bg-lightsuccess text-success' : 'bg-muted text-muted-foreground'}`}>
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
                            <div className="flex gap-3 flex-wrap">
                                <Button variant="lightprimary" asChild>
                                    <Link href={`/admin/outgoing-letters/${letter.id}/edit`}>
                                        <Icon icon="solar:pen-linear" className="size-4" />
                                        Edit Surat
                                    </Link>
                                </Button>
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
        </AppLayout>
    );
}