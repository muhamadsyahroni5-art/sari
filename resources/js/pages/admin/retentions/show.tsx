import { useState } from 'react';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { Icon } from '@iconify/react';
import CardBox from '@/components/shared/CardBox';
import ConfirmDialog from '@/components/confirm-dialog';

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

    const na = nasibLabels[retention.nasib_akhir] ?? { label: retention.nasib_akhir, icon: 'solar:question-circle-linear', color: 'text-muted-foreground bg-muted/20' };

    const [deleteTarget, setDeleteTarget] = useState(false);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={retention.jenis_arsip} />
            <div className="flex flex-col gap-6">
                <CardBox>
                    <div className="p-6">
                        <div className="flex items-start justify-between gap-4">
                            <div className="flex items-center gap-4">
                                <span className="flex items-center justify-center size-14 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 text-primary">
                                    <Icon icon="solar:document-text-linear" className="size-7" />
                                </span>
                                <div>
                                    <h1 className="card-title text-xl">{retention.jenis_arsip}</h1>
                                    <div className="flex items-center gap-2 mt-1">
                                        <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${na.color}`}>
                                            <Icon icon={na.icon} className="size-3.5" />
                                            {na.label}
                                        </span>
                                        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                                            retention.is_active
                                                ? 'bg-lightsuccess text-success-emphasis'
                                                : 'bg-muted text-muted-foreground'
                                        }`}>
                                            <span className={`mr-1.5 size-1.5 rounded-full ${retention.is_active ? 'bg-green-500' : 'bg-gray-400'}`} />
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
                    <div className="relative overflow-hidden shadow-none border border-primary/20 rounded-lg w-full bg-card p-[30px] hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 cursor-default group">
                        <div className="absolute -top-6 -right-6 size-20 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 opacity-30 group-hover:opacity-50 transition-opacity" />
                        <div className="flex items-center justify-between relative z-10">
                            <div>
                                <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">Total Arsip Terkait</p>
                                <p className="mt-1 text-2xl font-bold tracking-tight text-primary">{stats.archive_count}</p>
                            </div>
                            <span className="flex items-center justify-center size-12 rounded-lg bg-gradient-to-br from-primary/20 to-primary/5">
                                <Icon icon="solar:archive-linear" className="size-6 text-primary" />
                            </span>
                        </div>
                    </div>
                    <div className="relative overflow-hidden shadow-none border border-info/20 rounded-lg w-full bg-card p-[30px] hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 cursor-default group">
                        <div className="absolute -top-6 -right-6 size-20 rounded-full bg-gradient-to-br from-info/20 to-info/5 opacity-30 group-hover:opacity-50 transition-opacity" />
                        <div className="flex items-center justify-between relative z-10">
                            <div>
                                <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">Retensi Total</p>
                                <p className="mt-1 text-2xl font-bold tracking-tight text-info">{retention.retensi_aktif_tahun + retention.retensi_inaktif_tahun} tahun</p>
                            </div>
                            <span className="flex items-center justify-center size-12 rounded-lg bg-gradient-to-br from-info/20 to-info/5">
                                <Icon icon="solar:clock-linear" className="size-6 text-info" />
                            </span>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-12 gap-6">
                    <div className="lg:col-span-6 col-span-12">
                        <CardBox title="Informasi Retensi" subtitle="Detail jadwal retensi arsip">
                            <div className="p-6">
                                <div className="space-y-4">
                                    <div className="flex items-start gap-3">
                                        <Icon icon="solar:book-bookmark-linear" className="size-4 text-muted-foreground mt-0.5" />
                                        <div>
                                            <p className="text-xs text-muted-foreground">Klasifikasi</p>
                                            <p className="text-sm font-medium">{retention.classification?.nama_klasifikasi ?? '-'} ({retention.classification?.kode_klasifikasi ?? retention.kode_klasifikasi})</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-3">
                                        <Icon icon="solar:folder-linear" className="size-4 text-muted-foreground mt-0.5" />
                                        <div>
                                            <p className="text-xs text-muted-foreground">Jenis Arsip</p>
                                            <p className="text-sm font-medium">{retention.jenis_arsip}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-3">
                                        <Icon icon="solar:clock-linear" className="size-4 text-muted-foreground mt-0.5" />
                                        <div>
                                            <p className="text-xs text-muted-foreground">Retensi Aktif / Inaktif</p>
                                            <p className="text-sm font-medium">{retention.retensi_aktif_tahun} tahun / {retention.retensi_inaktif_tahun} tahun</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-3">
                                        <Icon icon="solar:flag-linear" className="size-4 text-muted-foreground mt-0.5" />
                                        <div>
                                            <p className="text-xs text-muted-foreground">Nasib Akhir</p>
                                            <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${na.color}`}>
                                                <Icon icon={na.icon} className="size-3.5" />
                                                {na.label}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-3">
                                        <Icon icon="solar:check-circle-linear" className="size-4 text-muted-foreground mt-0.5" />
                                        <div>
                                            <p className="text-xs text-muted-foreground">Status</p>
                                            <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                                                retention.is_active
                                                    ? 'bg-lightsuccess text-success-emphasis'
                                                    : 'bg-muted text-muted-foreground'
                                            }`}>
                                                <span className={`mr-1.5 size-1.5 rounded-full ${retention.is_active ? 'bg-green-500' : 'bg-gray-400'}`} />
                                                {retention.is_active ? 'Aktif' : 'Nonaktif'}
                                            </span>
                                        </div>
                                    </div>
                                    {retention.dasar_pertimbangan && (
                                        <div className="flex items-start gap-3">
                                            <Icon icon="solar:file-text-linear" className="size-4 text-muted-foreground mt-0.5 shrink-0" />
                                            <div>
                                                <p className="text-xs text-muted-foreground">Dasar Pertimbangan</p>
                                                <p className="text-sm whitespace-pre-wrap">{retention.dasar_pertimbangan}</p>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </CardBox>
                    </div>
                    <div className="lg:col-span-6 col-span-12">
                        <CardBox title="Arsip Terkait" subtitle={`${stats.archive_count} arsip terdaftar`}>
                            <div className="p-6">
                                {archives.length > 0 ? (
                                    <div className="space-y-1">
                                        {archives.map((a) => (
                                            <div key={a.id} className="flex items-center justify-between p-2.5 rounded-lg hover:bg-lightprimary transition-colors">
                                                <div className="flex items-center gap-3">
                                                    <Icon icon="solar:archive-linear" className="size-4 text-primary shrink-0" />
                                                    <div>
                                                        <p className="text-sm font-medium">{a.judul_arsip ?? 'Tanpa judul'}</p>
                                                        <p className="text-[10px] text-muted-foreground">{a.nomor_arsip} &middot; {a.unit?.nama_unit ?? '-'}</p>
                                                    </div>
                                                </div>
                                                <Link href={`/admin/archives/${a.id}`} className="text-xs text-primary hover:underline shrink-0">
                                                    Detail
                                                </Link>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center gap-2 py-8 text-center">
                                        <Icon icon="solar:archive-linear" className="size-8 text-muted-foreground/40" />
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
                                <p className="text-muted-foreground text-xs mt-0.5">Navigasi ke halaman terkait</p>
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
                                    className="hover:bg-muted inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-muted-foreground transition-all hover:text-foreground"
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
                    onConfirm={() => { router.delete(`/admin/retentions/${retention.id}`); setDeleteTarget(false); }}
                    title="Hapus JRA"
                    message={`Apakah Anda yakin ingin menghapus JRA "${retention.jenis_arsip}"?`}
                    confirmLabel="Ya, hapus"
                />
            </div>
        </AppLayout>
    );
}
