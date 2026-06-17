import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import CardBox from '@/components/shared/CardBox';
import ConfirmDialog from '@/components/confirm-dialog';
import FlashMessages from '@/components/flash-messages';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Icon } from '@iconify/react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Surat Menyurat', href: '/admin/dispositions' },
    { title: 'Disposisi', href: '/admin/dispositions' },
    { title: 'Detail', href: '' },
];

const jenisInstruksiLabel: Record<string, string> = {
    disposisi: 'Disposisi',
    koordinasi: 'Koordinasi',
    saran: 'Saran',
    informasi: 'Informasi',
};

interface IncomingLetter { perihal: string; nomor_surat: string | null }
interface User { name: string }
interface Unit { nama_unit: string; kode_unit: string }
interface DispositionLog { id: number; aksi: string; keterangan: string | null; created_at: string; user: User | null }

interface Disposition {
    id: number; nomor_disposisi: string | null; status: string; created_at: string; completed_at: string | null;
    catatan_instruksi: string | null; deadline_tindak_lanjut: string | null; bukti_tindak_lanjut: string | null;
    jenis_instruksi: string; tujuan_lainnya: string | null; lampiran: string | null;
    incoming_letter: IncomingLetter | null;
    dari_user: User | null;
    kepada_unit: Unit | null;
    units: Unit[];
    logs: DispositionLog[];
}

const statusConfig: Record<string, { label: string; classes: string }> = {
    new: { label: 'Baru', classes: 'bg-lightwarning text-warning' },
    read: { label: 'Dibaca', classes: 'bg-lightprimary text-primary' },
    in_progress: { label: 'Diproses', classes: 'bg-lightinfo text-info' },
    completed: { label: 'Selesai', classes: 'bg-lightsuccess text-success' },
    cancelled: { label: 'Dibatalkan', classes: 'bg-lighterror text-error' },
};

export default function DispositionsShow({ disposition }: { disposition: Disposition }) {
    const flash = usePage().props.flash as Record<string, string> | undefined;
    const status = statusConfig[disposition.status] ?? { label: disposition.status, classes: 'bg-muted text-muted-foreground' };
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [confirmAction, setConfirmAction] = useState<(() => void) | null>(null);

    function handleComplete() {
        setConfirmAction(() => () => router.post(`/admin/dispositions/${disposition.id}/complete`));
        setConfirmOpen(true);
    }
    function handleCancel() {
        setConfirmAction(() => () => router.post(`/admin/dispositions/${disposition.id}/cancel`));
        setConfirmOpen(true);
    }

    const deadline = disposition.deadline_tindak_lanjut ? new Date(disposition.deadline_tindak_lanjut) : null;
    const isOverdue = deadline && deadline < new Date() && disposition.status !== 'completed' && disposition.status !== 'cancelled';

    const allUnits = disposition.units?.length
        ? disposition.units.map((u) => u.nama_unit).join(', ')
        : disposition.kepada_unit?.nama_unit ?? '-';

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Detail Disposisi" />
            <div className="flex flex-col gap-6">
                <CardBox>
                    <div className="p-6">
                        <div className="flex items-center gap-4">
                            <Button variant="ghost" size="icon" className="size-10 rounded-full" asChild>
                                <Link href="/admin/dispositions">
                                    <Icon icon="solar:arrow-left-linear" className="size-5" />
                                </Link>
                            </Button>
                            <span className="from-primary/20 to-primary/5 text-primary flex size-14 items-center justify-center rounded-xl bg-gradient-to-br">
                                <Icon icon="solar:notes-linear" className="size-7" />
                            </span>
                            <div>
                                <h1 className="card-title text-xl">Detail Disposisi</h1>
                                <p className="text-muted-foreground mt-0.5 text-xs">Informasi lengkap disposisi surat masuk</p>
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
                        <CardBox title="Informasi Disposisi">
                            <div className="divide-ld divide-y p-6">
                                {[
                                    ['No. Disposisi', disposition.nomor_disposisi ? <code key="nd" className="bg-muted/50 text-muted-foreground rounded px-2 py-0.5 font-mono text-xs">{disposition.nomor_disposisi}</code> : <span key="nd" className="text-muted-foreground/50 text-xs italic">-</span>],
                                    ['Perihal Surat', disposition.incoming_letter?.perihal ?? '-'],
                                    ['No. Surat', disposition.incoming_letter?.nomor_surat ?? '-'],
                                    ['Dari', disposition.dari_user?.name ?? '-'],
                                    ['Kepada Unit', allUnits],
                                    ['Jenis Instruksi', jenisInstruksiLabel[disposition.jenis_instruksi] ?? disposition.jenis_instruksi],
                                    ['Tujuan Lainnya', disposition.tujuan_lainnya ?? <span key="tl" className="text-muted-foreground/50 text-xs italic">-</span>],
                                    ['Deadline', deadline ? <span key="dl" className={isOverdue ? 'text-error text-xs font-medium' : 'text-xs'}>{deadline.toLocaleDateString('id-ID')}</span> : <span key="dl" className="text-muted-foreground/50 text-xs italic">-</span>],
                                    ['Tanggal Buat', disposition.created_at ? new Date(disposition.created_at).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' }) : '-'],
                                    ['Selesai', disposition.completed_at ? new Date(disposition.completed_at).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' }) : <span key="ca" className="text-muted-foreground/50 text-xs italic">Belum</span>],
                                ].map(([label, value]) => (
                                    <div key={String(label)} className="flex items-center justify-between py-3 first:pt-0">
                                        <span className="text-muted-foreground text-xs">{String(label)}</span>
                                        <span className="text-sm font-medium text-right max-w-[160px] truncate">{value}</span>
                                    </div>
                                ))}
                            </div>
                        </CardBox>
                    </div>

                    <div className="space-y-6 lg:col-span-2">
                        <CardBox title="Catatan Instruksi">
                            <div className="p-6">
                                {disposition.catatan_instruksi ? (
                                    <p className="text-muted-foreground text-sm leading-relaxed whitespace-pre-wrap">{disposition.catatan_instruksi}</p>
                                ) : (
                                    <p className="text-muted-foreground/50 text-sm italic">Tidak ada catatan instruksi</p>
                                )}
                                {disposition.lampiran && (
                                    <div className="mt-4">
                                        <a
                                            href={`/admin/dispositions/${disposition.id}/download-lampiran`}
                                            className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
                                        >
                                            <Icon icon="solar:download-linear" className="size-4" />
                                            Download Lampiran
                                        </a>
                                    </div>
                                )}
                                {disposition.bukti_tindak_lanjut && (
                                    <div className="mt-4 rounded-lg bg-muted/50 p-3">
                                        <span className="text-muted-foreground text-xs font-medium">Bukti Tindak Lanjut: </span>
                                        <span className="text-muted-foreground text-sm">{disposition.bukti_tindak_lanjut}</span>
                                    </div>
                                )}
                            </div>
                        </CardBox>

                        {disposition.logs.length > 0 && (
                            <CardBox title="Riwayat Aktivitas">
                                <div className="p-6">
                                    <div className="relative space-y-0">
                                        {disposition.logs.map((log, i) => (
                                            <div key={log.id} className="relative flex gap-4 pb-6 last:pb-0">
                                                {i < disposition.logs.length - 1 && (
                                                    <div className="bg-ld absolute top-5 left-4 h-full w-px" />
                                                )}
                                                <span className="bg-muted text-muted-foreground flex size-8 shrink-0 items-center justify-center rounded-full">
                                                    <Icon icon="solar:history-linear" className="size-4" />
                                                </span>
                                                <div className="min-w-0 flex-1 pt-0.5">
                                                    <p className="text-sm font-medium capitalize">{log.aksi}</p>
                                                    <p className="text-muted-foreground text-xs">
                                                        {log.user?.name ?? 'System'} &middot; {new Date(log.created_at).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' })}
                                                    </p>
                                                    {log.keterangan && <p className="text-muted-foreground mt-1 text-xs">{log.keterangan}</p>}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </CardBox>
                        )}

                        <div className="flex items-center justify-between">
                            <Button variant="outline" asChild>
                                <Link href="/admin/dispositions">
                                    <Icon icon="solar:arrow-left-linear" className="size-4" />
                                    Kembali
                                </Link>
                            </Button>
                            <div className="flex gap-3 flex-wrap">
                                <Button variant="lightprimary" asChild>
                                    <Link href={`/admin/dispositions/${disposition.id}/edit`}>
                                        <Icon icon="solar:pen-linear" className="size-4" />
                                        Edit Disposisi
                                    </Link>
                                </Button>
                                {(disposition.status === 'new' || disposition.status === 'in_progress') && (
                                    <Button variant="success" onClick={handleComplete}>
                                        <Icon icon="solar:check-circle-linear" className="size-4" />
                                        Selesaikan
                                    </Button>
                                )}
                                {(disposition.status === 'new' || disposition.status === 'in_progress') && (
                                    <Button variant="error" onClick={handleCancel}>
                                        <Icon icon="solar:close-circle-linear" className="size-4" />
                                        Batalkan
                                    </Button>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <ConfirmDialog
                open={confirmOpen}
                onOpenChange={setConfirmOpen}
                title="Konfirmasi Tindakan"
                description="Apakah Anda yakin ingin melanjutkan tindakan ini?"
                onConfirm={() => { if (confirmAction) confirmAction(); setConfirmOpen(false); }}
            />
        </AppLayout>
    );
}
