import ConfirmDialog from '@/components/confirm-dialog';
import FlashMessages from '@/components/flash-messages';
import CardBox from '@/components/shared/CardBox';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    AlertTriangle,
    ArrowLeft,
    Check,
    CheckCircle2,
    FileText,
    Flame,
    Printer,
    Send,
    SendHorizontal,
    ThumbsUp,
    User,
    X,
} from 'lucide-react';
import { useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Penyusutan', href: '/admin/disposals' },
    { title: 'Detail Usulan', href: '' },
];

interface UserRef {
    id: number;
    name: string;
}

interface ArchiveRef {
    id: number;
    judul_arsip: string;
    nomor_arsip: string;
    tahun?: number;
    kode_klasifikasi?: string;
}

interface Approval {
    id: number;
    tahap: string;
    keputusan: string;
    catatan: string | null;
    approved_at: string;
    user: UserRef | null;
}

interface ReportRef {
    id: number;
    nomor_berita_acara: string;
    tanggal_musnah?: string;
    tanggal_serah?: string;
    cara_musnah?: string;
    lembaga_tujuan?: string;
    file_path?: string | null;
    executed_by: UserRef | null;
}

interface DisposalDetail {
    id: number;
    nomor_usul: string;
    jenis: string;
    status: string;
    alasan: string;
    referensi_jra: string | null;
    lembaga_tujuan: string | null;
    tanggal_destroy: string | null;
    tanggal_transfer: string | null;
    created_at: string;
    archive: ArchiveRef | null;
    creator: UserRef | null;
    approvals: Approval[];
    destruction_report: ReportRef | null;
    transfer_report: ReportRef | null;
}

const statusLabels: Record<string, string> = {
    identified: 'Draft',
    proposed: 'Diajukan',
    reviewed: 'Direview',
    approved: 'Disetujui',
    rejected: 'Ditolak',
    destroyed: 'Dimusnahkan',
    transferred: 'Ditransfer',
};

const statusColors: Record<string, string> = {
    identified: 'bg-lightwarning text-warning-emphasis',
    proposed: 'bg-lightinfo text-info-emphasis',
    reviewed: 'bg-lightprimary text-primary-emphasis',
    approved: 'bg-lightsuccess text-success-emphasis',
    rejected: 'bg-lighterror text-error-emphasis',
    destroyed: 'bg-muted text-muted-foreground',
    transferred: 'bg-muted text-muted-foreground',
};

const statusOrder = ['identified', 'proposed', 'reviewed', 'approved', 'rejected', 'destroyed', 'transferred'];

export default function DisposalShow({ disposal }: { disposal: DisposalDetail }) {
    const { props } = usePage();
    const flash = props.flash as Record<string, string> | undefined;
    const permissions = ((props.auth as { permissions?: string[] } | undefined)?.permissions) ?? [];
    const [rejectModal, setRejectModal] = useState(false);
    const [rejectCatatan, setRejectCatatan] = useState('');
    const [confirmAction, setConfirmAction] = useState<string | null>(null);

    const canSubmit = permissions.includes('disposals.submit');
    const canReview = permissions.includes('disposals.review');
    const canApprove = permissions.includes('disposals.approve');
    const canReject = permissions.includes('disposals.reject');
    const canDestroy = permissions.includes('disposals.destroy');
    const canTransfer = permissions.includes('disposals.transfer');

    function execAction(action: string) {
        router.post(`/admin/disposals/${disposal.id}/${action}`);
        setConfirmAction(null);
    }

    function handleReject() {
        router.post(`/admin/disposals/${disposal.id}/reject`, { catatan: rejectCatatan });
        setRejectModal(false);
        setRejectCatatan('');
    }

    const currentIdx = statusOrder.indexOf(disposal.status);
    const isTerminal = ['rejected', 'destroyed', 'transferred'].includes(disposal.status);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Detail Usulan Penyusutan" />
            <div className="flex flex-col gap-6">
                <div className="flex items-center gap-4">
                    <Link
                        href="/admin/disposals"
                        className="hover:bg-muted inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-sm font-medium transition-colors"
                    >
                        <ArrowLeft className="size-4" /> Kembali
                    </Link>
                    <div className="flex-1">
                        <h1 className="text-2xl font-bold tracking-tight">Detail Usulan Penyusutan</h1>
                        <p className="text-muted-foreground text-sm">{disposal.nomor_usul}</p>
                    </div>
                    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${statusColors[disposal.status] || 'bg-muted text-muted-foreground'}`}>
                        {statusLabels[disposal.status] || disposal.status}
                    </span>
                </div>

                <FlashMessages success={flash?.success} error={flash?.error} />

                <div className="grid gap-6 lg:grid-cols-3">
                    <div className="space-y-6 lg:col-span-2">
                        <CardBox>
                            <div className="mb-4 flex items-center gap-2">
                                <FileText className="text-primary size-5" />
                                <h2 className="font-semibold">Informasi Usulan</h2>
                            </div>
                            <dl className="grid gap-3 text-sm md:grid-cols-2">
                                <div>
                                    <dt className="text-muted-foreground text-xs">Nomor Usul</dt>
                                    <dd className="font-medium">{disposal.nomor_usul}</dd>
                                </div>
                                <div>
                                    <dt className="text-muted-foreground text-xs">Jenis</dt>
                                    <dd className="font-medium capitalize">{disposal.jenis}</dd>
                                </div>
                                <div>
                                    <dt className="text-muted-foreground text-xs">Referensi JRA</dt>
                                    <dd className="font-medium">{disposal.referensi_jra || '-'}</dd>
                                </div>
                                <div>
                                    <dt className="text-muted-foreground text-xs">Lembaga Tujuan</dt>
                                    <dd className="font-medium">{disposal.lembaga_tujuan || '-'}</dd>
                                </div>
                                <div className="md:col-span-2">
                                    <dt className="text-muted-foreground text-xs">Alasan</dt>
                                    <dd className="font-medium">{disposal.alasan}</dd>
                                </div>
                                <div>
                                    <dt className="text-muted-foreground text-xs">Tanggal Dibuat</dt>
                                    <dd className="font-medium">{disposal.created_at ? new Date(disposal.created_at).toLocaleDateString('id-ID', { timeZone: 'Asia/Jakarta' }) : '-'}</dd>
                                </div>
                                {disposal.tanggal_destroy && (
                                    <div>
                                        <dt className="text-muted-foreground text-xs">Tanggal Musnah</dt>
                                        <dd className="font-medium">{new Date(disposal.tanggal_destroy).toLocaleDateString('id-ID', { timeZone: 'Asia/Jakarta' })}</dd>
                                    </div>
                                )}
                                {disposal.tanggal_transfer && (
                                    <div>
                                        <dt className="text-muted-foreground text-xs">Tanggal Transfer</dt>
                                        <dd className="font-medium">{new Date(disposal.tanggal_transfer).toLocaleDateString('id-ID', { timeZone: 'Asia/Jakarta' })}</dd>
                                    </div>
                                )}
                            </dl>
                        </CardBox>

                        {disposal.archive && (
                            <CardBox>
                                <div className="mb-4 flex items-center gap-2">
                                    <FileText className="text-primary size-5" />
                                    <h2 className="font-semibold">Informasi Arsip</h2>
                                </div>
                                <dl className="grid gap-3 text-sm md:grid-cols-2">
                                    <div>
                                        <dt className="text-muted-foreground text-xs">Judul Arsip</dt>
                                        <dd className="font-medium">
                                            <Link href={`/admin/archives/${disposal.archive.id}`} className="text-primary hover:underline">
                                                {disposal.archive.judul_arsip}
                                            </Link>
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="text-muted-foreground text-xs">Nomor Arsip</dt>
                                        <dd className="font-medium">{disposal.archive.nomor_arsip}</dd>
                                    </div>
                                    {disposal.archive.kode_klasifikasi && (
                                        <div>
                                            <dt className="text-muted-foreground text-xs">Kode Klasifikasi</dt>
                                            <dd className="font-medium">{disposal.archive.kode_klasifikasi}</dd>
                                        </div>
                                    )}
                                    {disposal.archive.tahun && (
                                        <div>
                                            <dt className="text-muted-foreground text-xs">Tahun</dt>
                                            <dd className="font-medium">{disposal.archive.tahun}</dd>
                                        </div>
                                    )}
                                </dl>
                            </CardBox>
                        )}

                        {disposal.approvals.length > 0 && (
                            <CardBox>
                                <div className="mb-4 flex items-center gap-2">
                                    <CheckCircle2 className="text-primary size-5" />
                                    <h2 className="font-semibold">Riwayat Persetujuan</h2>
                                </div>
                                <div className="space-y-4">
                                    {disposal.approvals.map((a) => (
                                        <div key={a.id} className="border-ld flex items-start gap-3 rounded-lg border p-4">
                                            <div className={`mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full ${
                                                a.keputusan === 'setuju' ? 'bg-lightsuccess text-success-emphasis' : 'bg-lighterror text-error-emphasis'
                                            }`}>
                                                {a.keputusan === 'setuju' ? <Check className="size-4" /> : <X className="size-4" />}
                                            </div>
                                            <div className="flex-1">
                                                <div className="flex items-center justify-between">
                                                    <p className="text-sm font-medium">{a.user?.name ?? '-'}</p>
                                                    <span className="text-muted-foreground text-xs">
                                                        {a.approved_at ? new Date(a.approved_at).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' }) : '-'}
                                                    </span>
                                                </div>
                                                <p className="text-muted-foreground mt-0.5 text-xs capitalize">
                                                    {a.tahap === 'verifikasi' ? 'Verifikasi' : 'Approval Final'} &mdash; {a.keputusan}
                                                </p>
                                                {a.catatan && (
                                                    <p className="text-muted-foreground mt-1 text-sm italic">"{a.catatan}"</p>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </CardBox>
                        )}

                        {(disposal.destruction_report || disposal.transfer_report) && (
                            <CardBox>
                                <div className="mb-4 flex items-center gap-2">
                                    <FileText className="text-primary size-5" />
                                    <h2 className="font-semibold">Berita Acara</h2>
                                </div>
                                {disposal.destruction_report && (
                                    <div className="border-ld rounded-lg border p-4">
                                        <div className="flex items-center gap-2">
                                            <Flame className="size-5 text-red-500" />
                                            <div>
                                                <p className="text-sm font-medium">Berita Acara Pemusnahan</p>
                                                <p className="text-muted-foreground text-xs">{disposal.destruction_report.nomor_berita_acara}</p>
                                            </div>
                                        </div>
                                        <dl className="mt-3 grid gap-2 text-sm md:grid-cols-2">
                                            <div>
                                                <dt className="text-muted-foreground text-xs">Tanggal Musnah</dt>
                                                <dd className="font-medium">
                                                    {disposal.destruction_report.tanggal_musnah
                                                        ? new Date(disposal.destruction_report.tanggal_musnah).toLocaleDateString('id-ID', { timeZone: 'Asia/Jakarta' })
                                                        : '-'}
                                                </dd>
                                            </div>
                                            <div>
                                                <dt className="text-muted-foreground text-xs">Cara Musnah</dt>
                                                <dd className="font-medium">{disposal.destruction_report.cara_musnah || '-'}</dd>
                                            </div>
                                            {disposal.destruction_report.executed_by && (
                                                <div>
                                                    <dt className="text-muted-foreground text-xs">Dilaksanakan Oleh</dt>
                                                    <dd className="font-medium">{disposal.destruction_report.executed_by.name}</dd>
                                                </div>
                                            )}
                                        </dl>
                                        <a
                                            href={`/admin/disposals/${disposal.id}/cetak-berita-acara`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="bg-primary text-primary-foreground hover:bg-primary/90 mt-3 inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-xs font-medium"
                                        >
                                            <Printer className="size-3.5" />
                                            Cetak Berita Acara
                                        </a>
                                    </div>
                                )}
                                {disposal.transfer_report && (
                                    <div className="border-ld mt-3 rounded-lg border p-4">
                                        <div className="flex items-center gap-2">
                                            <SendHorizontal className="size-5 text-blue-500" />
                                            <div>
                                                <p className="text-sm font-medium">Berita Acara Serah</p>
                                                <p className="text-muted-foreground text-xs">{disposal.transfer_report.nomor_berita_acara}</p>
                                            </div>
                                        </div>
                                        <dl className="mt-3 grid gap-2 text-sm md:grid-cols-2">
                                            <div>
                                                <dt className="text-muted-foreground text-xs">Tanggal Serah</dt>
                                                <dd className="font-medium">
                                                    {disposal.transfer_report.tanggal_serah
                                                        ? new Date(disposal.transfer_report.tanggal_serah).toLocaleDateString('id-ID', { timeZone: 'Asia/Jakarta' })
                                                        : '-'}
                                                </dd>
                                            </div>
                                            <div>
                                                <dt className="text-muted-foreground text-xs">Lembaga Tujuan</dt>
                                                <dd className="font-medium">{disposal.transfer_report.lembaga_tujuan || '-'}</dd>
                                            </div>
                                            {disposal.transfer_report.executed_by && (
                                                <div>
                                                    <dt className="text-muted-foreground text-xs">Dilaksanakan Oleh</dt>
                                                    <dd className="font-medium">{disposal.transfer_report.executed_by.name}</dd>
                                                </div>
                                            )}
                                        </dl>
                                        <a
                                            href={`/admin/disposals/${disposal.id}/cetak-berita-acara`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="bg-primary text-primary-foreground hover:bg-primary/90 mt-3 inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-xs font-medium"
                                        >
                                            <Printer className="size-3.5" />
                                            Cetak Berita Acara
                                        </a>
                                    </div>
                                )}
                            </CardBox>
                        )}
                    </div>

                    <div className="space-y-6">
                        <CardBox>
                            <h3 className="mb-4 text-sm font-semibold">Status Usulan</h3>
                            <div className="relative ml-2 space-y-0">
                                {statusOrder.map((s, i) => {
                                    const isActive = i <= currentIdx;
                                    const isCurrent = s === disposal.status;
                                    return (
                                        <div key={s} className="relative flex items-start gap-3 pb-6 last:pb-0">
                                            {i < statusOrder.length - 1 && (
                                                <div className={`absolute left-[7px] top-4 h-full w-0.5 ${isActive ? 'bg-primary' : 'bg-border'}`} />
                                            )}
                                            <div className={`z-10 mt-1 flex size-4 shrink-0 items-center justify-center rounded-full border-2 ${
                                                isCurrent ? 'border-primary bg-primary' : isActive ? 'border-primary bg-primary/20' : 'border-muted-foreground/30 bg-background'
                                            }`}>
                                                {isCurrent && <div className="size-2 rounded-full bg-white" />}
                                            </div>
                                            <div className="flex-1">
                                                <p className={`text-xs font-medium ${isCurrent ? 'text-primary' : isActive ? 'text-foreground' : 'text-muted-foreground'}`}>
                                                    {statusLabels[s] || s}
                                                </p>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </CardBox>

                        {disposal.creator && (
                            <CardBox>
                                <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold">
                                    <User className="size-4" /> Pengusul
                                </h3>
                                <p className="text-sm font-medium">{disposal.creator.name}</p>
                            </CardBox>
                        )}

                        {!isTerminal && (
                            <CardBox>
                                <h3 className="mb-4 text-sm font-semibold">Aksi</h3>
                                <div className="space-y-2">
                                    {disposal.status === 'identified' && canSubmit && (
                                        <button
                                            onClick={() => setConfirmAction('submit')}
                                            className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors"
                                        >
                                            <Send className="size-4" /> Submit Usulan
                                        </button>
                                    )}
                                    {disposal.status === 'proposed' && canReview && (
                                        <button
                                            onClick={() => setConfirmAction('review')}
                                            className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors"
                                        >
                                            <Check className="size-4" /> Review & Setujui
                                        </button>
                                    )}
                                    {disposal.status === 'reviewed' && canApprove && (
                                        <button
                                            onClick={() => setConfirmAction('approve')}
                                            className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors"
                                        >
                                            <ThumbsUp className="size-4" /> Setujui Final
                                        </button>
                                    )}
                                    {(disposal.status === 'proposed' || disposal.status === 'reviewed') && canReject && (
                                        <button
                                            onClick={() => setRejectModal(true)}
                                            className="hover:bg-lighterror inline-flex w-full items-center justify-center gap-2 rounded-lg border border-red-300 px-4 py-2 text-sm font-medium text-red-600 transition-colors"
                                        >
                                            <X className="size-4" /> Tolak Usulan
                                        </button>
                                    )}
                                    {disposal.status === 'approved' && disposal.jenis === 'musnah' && canDestroy && (
                                        <button
                                            onClick={() => setConfirmAction('destroy')}
                                            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-700"
                                        >
                                            <Flame className="size-4" /> Eksekusi Musnah
                                        </button>
                                    )}
                                    {disposal.status === 'approved' && disposal.jenis === 'serah' && canTransfer && (
                                        <button
                                            onClick={() => setConfirmAction('transfer')}
                                            className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors"
                                        >
                                            <SendHorizontal className="size-4" /> Eksekusi Serah
                                        </button>
                                    )}
                                </div>
                            </CardBox>
                        )}
                    </div>
                </div>
            </div>

            <ConfirmDialog
                open={confirmAction !== null}
                onClose={() => setConfirmAction(null)}
                onConfirm={() => confirmAction && execAction(confirmAction)}
                title="Konfirmasi Aksi"
                message={
                    confirmAction === 'submit'
                        ? 'Submit usulan penyusutan ini untuk direview?'
                        : confirmAction === 'review'
                          ? 'Setujui usulan ini pada tahap verifikasi?'
                          : confirmAction === 'approve'
                            ? 'Setujui usulan ini pada tahap approval final?'
                            : confirmAction === 'destroy'
                              ? 'Arsip akan dimusnahkan dan dihapus dari sistem. Lanjutkan?'
                              : confirmAction === 'transfer'
                                ? 'Arsip akan ditransfer ke lembaga tujuan. Lanjutkan?'
                                : 'Lanjutkan aksi ini?'
                }
                confirmText={
                    confirmAction === 'destroy'
                        ? 'Ya, Musnahkan'
                        : confirmAction === 'transfer'
                          ? 'Ya, Transfer'
                          : 'Ya, Lanjutkan'
                }
                variant={confirmAction === 'destroy' ? 'danger' : 'default'}
            />

            {rejectModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
                    <div className="bg-background mx-4 w-full max-w-md rounded-xl p-6 shadow-xl">
                        <div className="mb-4 flex items-center gap-3">
                            <div className="flex size-10 items-center justify-center rounded-full bg-red-100">
                                <AlertTriangle className="size-5 text-red-600" />
                            </div>
                            <div>
                                <h3 className="font-semibold">Tolak Usulan</h3>
                                <p className="text-muted-foreground text-xs">Berikan catatan penolakan</p>
                            </div>
                        </div>
                        <textarea
                            value={rejectCatatan}
                            onChange={(e) => setRejectCatatan(e.target.value)}
                            placeholder="Catatan penolakan (opsional)..."
                            rows={4}
                            className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-offset-2 flex h-auto min-h-[100px] w-full rounded-lg border px-3 py-2 text-sm outline-none"
                        />
                        <div className="mt-4 flex items-center justify-end gap-3">
                            <button
                                onClick={() => setRejectModal(false)}
                                className="hover:bg-muted inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors"
                            >
                                Batal
                            </button>
                            <button
                                onClick={handleReject}
                                className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-700"
                            >
                                <X className="size-4" /> Tolak Usulan
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </AppLayout>
    );
}