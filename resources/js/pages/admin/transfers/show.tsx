import FlashMessages from '@/components/flash-messages';
import CardBox from '@/components/shared/CardBox';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { ArrowLeft, Check, CheckCircle2, Printer, Send, ThumbsUp, X } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Arsip Dinamis', href: '/admin/archives' },
    { title: 'Pemindahan Inaktif', href: '/admin/inaktif-transfers' },
    { title: 'Detail', href: '#' },
];

interface UserRef {
    id: number;
    name: string;
}

interface ArchiveItem {
    id: number;
    nomor_arsip: string;
    judul_arsip: string;
    kode_klasifikasi: string;
    tahun: number;
    jumlah_berkas: number;
    satuan: string;
    kode_unit: string;
    classification: { nama_klasifikasi: string } | null;
    unit: { nama_unit: string } | null;
    securityLevel: { nama_tingkat: string } | null;
}

interface Transfer {
    id: number;
    nomor_berita_acara: string;
    kode_unit: string;
    status: string;
    catatan: string | null;
    tanggal_pindah: string | null;
    created_at: string;
    verified_at: string | null;
    approved_at: string | null;
    completed_at: string | null;
    jumlah_arsip: number;
    unit: { nama_unit: string } | null;
    destination: { ruang: string; rak: string; box: string } | null;
    creator: UserRef | null;
    verifier: UserRef | null;
    approver: UserRef | null;
    completer: UserRef | null;
    archives: ArchiveItem[];
}

const statusLabel: Record<string, string> = {
    draft: 'Draft',
    submitted: 'Diajukan',
    verified: 'Diverifikasi',
    approved: 'Disetujui',
    completed: 'Selesai',
    rejected: 'Ditolak',
};

const steps = ['draft', 'submitted', 'verified', 'approved', 'completed'];

export default function TransferShow({ transfer }: { transfer: Transfer }) {
    const { props } = usePage();
    const flash = props.flash as Record<string, string> | undefined;
    const permissions = (props.auth as { permissions?: string[] } | undefined)?.permissions ?? [];

    const canSubmit = transfer.status === 'draft' && permissions.includes('archives.create');
    const canVerify = transfer.status === 'submitted' && permissions.includes('archives.verify');
    const canApprove = transfer.status === 'verified' && permissions.includes('archives.approve');
    const canReject = ['submitted', 'verified'].includes(transfer.status) && permissions.includes('archives.reject');
    const canComplete = transfer.status === 'approved' && permissions.includes('archives.change_status');

    function runAction(action: string) {
        router.post(`/admin/inaktif-transfers/${transfer.id}/${action}`);
    }

    function reject() {
        const catatan = window.prompt('Alasan penolakan (opsional):') ?? '';
        router.post(`/admin/inaktif-transfers/${transfer.id}/reject`, { catatan });
    }

    const destination = transfer.destination
        ? [transfer.destination.ruang, transfer.destination.rak, transfer.destination.box].filter(Boolean).join(' / ')
        : '—';

    const currentStep = steps.indexOf(transfer.status);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Pemindahan ${transfer.nomor_berita_acara}`} />
            <div className="flex flex-col gap-6">
                <CardBox>
                    <div className="flex flex-wrap items-center justify-between gap-4 p-6">
                        <div className="flex items-center gap-4">
                            <Link
                                href="/admin/inaktif-transfers"
                                className="hover:bg-lightprimary text-primary inline-flex size-10 items-center justify-center rounded-md"
                            >
                                <ArrowLeft className="size-5" />
                            </Link>
                            <div>
                                <h1 className="card-title text-lg">Berita Acara Pemindahan Arsip Inaktif</h1>
                                <p className="text-muted-foreground mt-0.5 font-mono text-xs">{transfer.nomor_berita_acara}</p>
                            </div>
                        </div>
                        {transfer.status !== 'draft' && transfer.status !== 'rejected' && (
                            <a
                                href={`/admin/inaktif-transfers/${transfer.id}/cetak`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="border-input hover:bg-muted inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium"
                            >
                                <Printer className="size-4" />
                                Cetak Berita Acara
                            </a>
                        )}
                    </div>
                </CardBox>

                <FlashMessages success={flash?.success} error={flash?.error} />

                <div className="grid gap-6 lg:grid-cols-3">
                    <div className="space-y-6 lg:col-span-2">
                        <CardBox title="Informasi Usulan">
                            <dl className="grid grid-cols-1 gap-4 p-6 sm:grid-cols-2">
                                <div>
                                    <dt className="text-muted-foreground text-[11px] font-medium uppercase">Unit Pengolah</dt>
                                    <dd className="mt-1 text-sm font-medium">{transfer.unit?.nama_unit ?? transfer.kode_unit}</dd>
                                </div>
                                <div>
                                    <dt className="text-muted-foreground text-[11px] font-medium uppercase">Status</dt>
                                    <dd className="mt-1 text-sm font-medium">{statusLabel[transfer.status] ?? transfer.status}</dd>
                                </div>
                                <div>
                                    <dt className="text-muted-foreground text-[11px] font-medium uppercase">Lokasi Tujuan</dt>
                                    <dd className="mt-1 text-sm font-medium">{destination}</dd>
                                </div>
                                <div>
                                    <dt className="text-muted-foreground text-[11px] font-medium uppercase">Jumlah Arsip</dt>
                                    <dd className="mt-1 text-sm font-medium">{transfer.jumlah_arsip} arsip</dd>
                                </div>
                                <div>
                                    <dt className="text-muted-foreground text-[11px] font-medium uppercase">Dibuat Oleh</dt>
                                    <dd className="mt-1 text-sm font-medium">{transfer.creator?.name ?? '—'}</dd>
                                </div>
                                <div>
                                    <dt className="text-muted-foreground text-[11px] font-medium uppercase">Tanggal Pindah</dt>
                                    <dd className="mt-1 text-sm font-medium">{transfer.tanggal_pindah ?? '—'}</dd>
                                </div>
                                {transfer.catatan && (
                                    <div className="sm:col-span-2">
                                        <dt className="text-muted-foreground text-[11px] font-medium uppercase">Catatan</dt>
                                        <dd className="mt-1 text-sm">{transfer.catatan}</dd>
                                    </div>
                                )}
                            </dl>
                        </CardBox>

                        <CardBox title="Daftar Arsip" subtitle={`${transfer.archives.length} arsip dalam usulan ini`}>
                            <div className="overflow-x-auto p-6">
                                <table className="w-full text-left text-sm">
                                    <thead>
                                        <tr className="border-b">
                                            <th className="text-muted-foreground px-3 py-3 text-xs font-semibold uppercase">No</th>
                                            <th className="text-muted-foreground px-3 py-3 text-xs font-semibold uppercase">Nomor Arsip</th>
                                            <th className="text-muted-foreground px-3 py-3 text-xs font-semibold uppercase">Uraian</th>
                                            <th className="text-muted-foreground px-3 py-3 text-xs font-semibold uppercase">Klasifikasi</th>
                                            <th className="text-muted-foreground px-3 py-3 text-xs font-semibold uppercase">Tahun</th>
                                            <th className="text-muted-foreground px-3 py-3 text-xs font-semibold uppercase">Jumlah</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y">
                                        {transfer.archives.map((archive, index) => (
                                            <tr key={archive.id} className="hover:bg-muted/20">
                                                <td className="text-muted-foreground px-3 py-3">{index + 1}</td>
                                                <td className="px-3 py-3 font-mono text-xs">{archive.nomor_arsip}</td>
                                                <td className="px-3 py-3">
                                                    <Link href={`/admin/archives/${archive.id}`} className="text-primary font-medium hover:underline">
                                                        {archive.judul_arsip}
                                                    </Link>
                                                </td>
                                                <td className="px-3 py-3 text-xs">
                                                    {archive.classification?.nama_klasifikasi ?? archive.kode_klasifikasi}
                                                </td>
                                                <td className="px-3 py-3 text-xs">{archive.tahun}</td>
                                                <td className="px-3 py-3 text-xs">
                                                    {archive.jumlah_berkas} {archive.satuan}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </CardBox>
                    </div>

                    <div className="space-y-6">
                        <CardBox title="Alur Persetujuan">
                            <div className="space-y-4 p-6">
                                {steps.map((step, index) => {
                                    const active = index <= currentStep;
                                    return (
                                        <div key={step} className="flex items-start gap-3">
                                            <span
                                                className={`mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full ${
                                                    active ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
                                                }`}
                                            >
                                                {active ? <Check className="size-3.5" /> : <span className="text-[10px]">{index + 1}</span>}
                                            </span>
                                            <div>
                                                <p className={`text-sm font-medium ${active ? 'text-foreground' : 'text-muted-foreground'}`}>
                                                    {statusLabel[step]}
                                                </p>
                                                {step === 'submitted' && transfer.created_at && (
                                                    <p className="text-muted-foreground text-[11px]">
                                                        {new Date(transfer.created_at).toLocaleDateString('id-ID')}
                                                    </p>
                                                )}
                                                {step === 'verified' && transfer.verified_at && (
                                                    <p className="text-muted-foreground text-[11px]">
                                                        {new Date(transfer.verified_at).toLocaleDateString('id-ID')}
                                                    </p>
                                                )}
                                                {step === 'approved' && transfer.approved_at && (
                                                    <p className="text-muted-foreground text-[11px]">
                                                        {new Date(transfer.approved_at).toLocaleDateString('id-ID')}
                                                    </p>
                                                )}
                                                {step === 'completed' && transfer.completed_at && (
                                                    <p className="text-muted-foreground text-[11px]">
                                                        {new Date(transfer.completed_at).toLocaleDateString('id-ID')}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                                {transfer.status === 'rejected' && (
                                    <p className="bg-lighterror text-error rounded-md px-3 py-2 text-xs">Usulan ditolak.</p>
                                )}
                            </div>
                        </CardBox>

                        <CardBox title="Aksi">
                            <div className="flex flex-col gap-2 p-6">
                                {canSubmit && (
                                    <button
                                        onClick={() => runAction('submit')}
                                        className="bg-primary text-primary-foreground inline-flex items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-medium"
                                    >
                                        <Send className="size-4" /> Ajukan Usulan
                                    </button>
                                )}
                                {canVerify && (
                                    <button
                                        onClick={() => runAction('verify')}
                                        className="bg-primary text-primary-foreground inline-flex items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-medium"
                                    >
                                        <CheckCircle2 className="size-4" /> Verifikasi
                                    </button>
                                )}
                                {canApprove && (
                                    <button
                                        onClick={() => runAction('approve')}
                                        className="bg-primary text-primary-foreground inline-flex items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-medium"
                                    >
                                        <ThumbsUp className="size-4" /> Setujui
                                    </button>
                                )}
                                {canComplete && (
                                    <button
                                        onClick={() => runAction('complete')}
                                        className="bg-primary text-primary-foreground inline-flex items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-medium"
                                    >
                                        <CheckCircle2 className="size-4" /> Laksanakan Pemindahan
                                    </button>
                                )}
                                {canReject && (
                                    <button
                                        onClick={reject}
                                        className="border-error text-error hover:bg-error/10 inline-flex items-center justify-center gap-2 rounded-md border px-4 py-2 text-sm font-medium"
                                    >
                                        <X className="size-4" /> Tolak
                                    </button>
                                )}
                                {!canSubmit && !canVerify && !canApprove && !canComplete && !canReject && (
                                    <p className="text-muted-foreground text-xs">Tidak ada aksi tersedia untuk status ini.</p>
                                )}
                            </div>
                        </CardBox>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
