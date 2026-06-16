import ConfirmDialog from '@/components/confirm-dialog';
import CardBox from '@/components/shared/CardBox';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Icon } from '@iconify/react';
import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';

interface RetentionData {
    id: number;
    classification_id: number | null;
    kode_klasifikasi: string;
    jenis_arsip: string;
    retensi_aktif_tahun: number;
    retensi_inaktif_tahun: number;
    nasib_akhir: string;
    dasar_pertimbangan: string | null;
    is_active: boolean;
    classification: { nama_klasifikasi: string; kode_klasifikasi: string } | null;
}

interface ArchiveData {
    id: number;
    nomor_arsip: string;
    judul_arsip: string | null;
    status: string;
    unit: { nama_unit: string } | null;
}

export default function RetentionsShow({
    retention,
    stats,
    archives,
}: {
    retention: RetentionData;
    stats: { archive_count: number };
    archives: ArchiveData[];
}) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Master Data', href: '/admin/retentions' },
        { title: 'JRA', href: '/admin/retentions' },
        { title: retention.jenis_arsip, href: `/admin/retentions/${retention.id}` },
    ];

    const nasibLabels: Record<string, { label: string; icon: string; color: string }> = {
        musnah: { label: 'Musnah', icon: 'solar:fire-linear', color: 'text-error bg-error/10' },
        permanen: { label: 'Permanen', icon: 'solar:infinity-linear', color: 'text-primary bg-primary/10' },
        dinilai_kembali: { label: 'Dinilai Kembali', icon: 'solar:refresh-linear', color: 'text-warning bg-warning/10' },
    };

    const na = nasibLabels[retention.nasib_akhir] ?? {
        label: retention.nasib_akhir,
        icon: 'solar:question-circle-linear',
        color: 'text-muted-foreground bg-muted/20',
    };

    const [deleteTarget, setDeleteTarget] = useState(false);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={retention.jenis_arsip} />
            <div className="flex flex-col gap-6">
                <CardBox>
                    <div className="p-6">
                        <div className="flex items-start justify-between gap-4">
                            <div className="flex items-center gap-4">
                                <span className="from-primary/20 to-primary/5 text-primary flex size-14 items-center justify-center rounded-xl bg-gradient-to-br">
                                    <Icon icon="solar:document-text-linear" className="size-7" />
                                </span>
                                <div>
                                    <h1 className="card-title text-xl">{retention.jenis_arsip}</h1>
                                    <div className="mt-1 flex items-center gap-2">
                                        <span
                                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${na.color}`}
                                        >
                                            <Icon icon={na.icon} className="size-3.5" />
                                            {na.label}
                                        </span>
                                        <span
                                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                                                retention.is_active ? 'bg-lightsuccess text-success-emphasis' : 'bg-muted text-muted-foreground'
                                            }`}
                                        >
                                            <span
                                                className={`mr-1.5 size-1.5 rounded-full ${retention.is_active ? 'bg-green-500' : 'bg-gray-400'}`}
                                            />
                                            {retention.is_active ? 'Aktif' : 'Nonaktif'}
                                        </span>
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <Link
                                    href={`/admin/retentions/${retention.id}/edit`}
                                    className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all"
                                >
                                    <Icon icon="solar:pen-linear" className="size-4" />
                                    Edit
                                </Link>
                                <button
                                    onClick={() => setDeleteTarget(true)}
                                    className="bg-error/10 text-error hover:bg-error/20 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all"
                                >
                                    <Icon icon="solar:trash-bin-trash-linear" className="size-4" />
                                    Hapus
                                </button>
                            </div>
                        </div>
                    </div>
                </CardBox>

                <div className="grid gap-[30px] sm:grid-cols-2 lg:grid-cols-2">
                    <div className="border-primary/20 bg-card group relative w-full cursor-default overflow-hidden rounded-lg border p-[30px] shadow-none transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md">
                        <div className="from-primary/20 to-primary/5 absolute -top-6 -right-6 size-20 rounded-full bg-gradient-to-br opacity-30 transition-opacity group-hover:opacity-50" />
                        <div className="relative z-10 flex items-center justify-between">
                            <div>
                                <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">Total Arsip Terkait</p>
                                <p className="text-primary mt-1 text-2xl font-bold tracking-tight">{stats.archive_count}</p>
                            </div>
                            <span className="from-primary/20 to-primary/5 flex size-12 items-center justify-center rounded-lg bg-gradient-to-br">
                                <Icon icon="solar:archive-linear" className="text-primary size-6" />
                            </span>
                        </div>
                    </div>
                    <div className="border-info/20 bg-card group relative w-full cursor-default overflow-hidden rounded-lg border p-[30px] shadow-none transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md">
                        <div className="from-info/20 to-info/5 absolute -top-6 -right-6 size-20 rounded-full bg-gradient-to-br opacity-30 transition-opacity group-hover:opacity-50" />
                        <div className="relative z-10 flex items-center justify-between">
                            <div>
                                <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">Retensi Total</p>
                                <p className="text-info mt-1 text-2xl font-bold tracking-tight">
                                    {retention.retensi_aktif_tahun + retention.retensi_inaktif_tahun} tahun
                                </p>
                            </div>
                            <span className="from-info/20 to-info/5 flex size-12 items-center justify-center rounded-lg bg-gradient-to-br">
                                <Icon icon="solar:clock-linear" className="text-info size-6" />
                            </span>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-12 gap-6">
                    <div className="col-span-12 lg:col-span-6">
                        <CardBox title="Informasi Retensi" subtitle="Detail jadwal retensi arsip">
                            <div className="p-6">
                                <div className="space-y-4">
                                    <div className="flex items-start gap-3">
                                        <Icon icon="solar:book-bookmark-linear" className="text-muted-foreground mt-0.5 size-4" />
                                        <div>
                                            <p className="text-muted-foreground text-xs">Klasifikasi</p>
                                            <p className="text-sm font-medium">
                                                {retention.classification?.nama_klasifikasi ?? '-'} (
                                                {retention.classification?.kode_klasifikasi ?? retention.kode_klasifikasi})
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-3">
                                        <Icon icon="solar:folder-linear" className="text-muted-foreground mt-0.5 size-4" />
                                        <div>
                                            <p className="text-muted-foreground text-xs">Jenis Arsip</p>
                                            <p className="text-sm font-medium">{retention.jenis_arsip}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-3">
                                        <Icon icon="solar:clock-linear" className="text-muted-foreground mt-0.5 size-4" />
                                        <div>
                                            <p className="text-muted-foreground text-xs">Retensi Aktif / Inaktif</p>
                                            <p className="text-sm font-medium">
                                                {retention.retensi_aktif_tahun} tahun / {retention.retensi_inaktif_tahun} tahun
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-3">
                                        <Icon icon="solar:flag-linear" className="text-muted-foreground mt-0.5 size-4" />
                                        <div>
                                            <p className="text-muted-foreground text-xs">Nasib Akhir</p>
                                            <span
                                                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${na.color}`}
                                            >
                                                <Icon icon={na.icon} className="size-3.5" />
                                                {na.label}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-3">
                                        <Icon icon="solar:check-circle-linear" className="text-muted-foreground mt-0.5 size-4" />
                                        <div>
                                            <p className="text-muted-foreground text-xs">Status</p>
                                            <span
                                                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                                                    retention.is_active ? 'bg-lightsuccess text-success-emphasis' : 'bg-muted text-muted-foreground'
                                                }`}
                                            >
                                                <span
                                                    className={`mr-1.5 size-1.5 rounded-full ${retention.is_active ? 'bg-green-500' : 'bg-gray-400'}`}
                                                />
                                                {retention.is_active ? 'Aktif' : 'Nonaktif'}
                                            </span>
                                        </div>
                                    </div>
                                    {retention.dasar_pertimbangan && (
                                        <div className="flex items-start gap-3">
                                            <Icon icon="solar:file-text-linear" className="text-muted-foreground mt-0.5 size-4 shrink-0" />
                                            <div>
                                                <p className="text-muted-foreground text-xs">Dasar Pertimbangan</p>
                                                <p className="text-sm whitespace-pre-wrap">{retention.dasar_pertimbangan}</p>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </CardBox>
                    </div>
                    <div className="col-span-12 lg:col-span-6">
                        <CardBox title="Arsip Terkait" subtitle={`${stats.archive_count} arsip terdaftar`}>
                            <div className="p-6">
                                {archives.length > 0 ? (
                                    <div className="space-y-1">
                                        {archives.map((a) => (
                                            <div
                                                key={a.id}
                                                className="hover:bg-lightprimary flex items-center justify-between rounded-lg p-2.5 transition-colors"
                                            >
                                                <div className="flex items-center gap-3">
                                                    <Icon icon="solar:archive-linear" className="text-primary size-4 shrink-0" />
                                                    <div>
                                                        <p className="text-sm font-medium">{a.judul_arsip ?? 'Tanpa judul'}</p>
                                                        <p className="text-muted-foreground text-[10px]">
                                                            {a.nomor_arsip} &middot; {a.unit?.nama_unit ?? '-'}
                                                        </p>
                                                    </div>
                                                </div>
                                                <Link href={`/admin/archives/${a.id}`} className="text-primary shrink-0 text-xs hover:underline">
                                                    Detail
                                                </Link>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center gap-2 py-8 text-center">
                                        <Icon icon="solar:archive-linear" className="text-muted-foreground/40 size-8" />
                                        <p className="text-muted-foreground text-sm">Tidak ada arsip dengan JRA ini</p>
                                    </div>
                                )}
                            </div>
                        </CardBox>
                    </div>
                </div>

                <CardBox>
                    <div className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <h3 className="card-title">Aksi Cepat</h3>
                                <p className="text-muted-foreground mt-0.5 text-xs">Navigasi ke halaman terkait</p>
                            </div>
                            <div className="flex items-center gap-3">
                                <Link
                                    href={`/admin/retentions/${retention.id}/edit`}
                                    className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all"
                                >
                                    <Icon icon="solar:pen-linear" className="size-4" />
                                    Edit JRA
                                </Link>
                                <Link
                                    href="/admin/retentions"
                                    className="hover:bg-muted text-muted-foreground hover:text-foreground inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all"
                                >
                                    <Icon icon="solar:arrow-left-linear" className="size-4" />
                                    Kembali
                                </Link>
                            </div>
                        </div>
                    </div>
                </CardBox>
                <ConfirmDialog
                    open={deleteTarget}
                    onClose={() => setDeleteTarget(false)}
                    onConfirm={() => {
                        router.delete(`/admin/retentions/${retention.id}`);
                        setDeleteTarget(false);
                    }}
                    title="Hapus JRA"
                    message={`Apakah Anda yakin ingin menghapus JRA "${retention.jenis_arsip}"?`}
                    confirmLabel="Ya, hapus"
                />
            </div>
        </AppLayout>
    );
}
