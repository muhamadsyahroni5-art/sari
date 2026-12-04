import ConfirmDialog from '@/components/confirm-dialog';
import CardBox from '@/components/shared/CardBox';
import AppLayout from '@/layouts/app-layout';
import { formatDateTime } from '@/lib/utils';
import { type BreadcrumbItem } from '@/types';
import { Icon } from '@iconify/react';
import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';

interface LocationData {
    id: number;
    kode_boks: string | null;
    ruang: string;
    rak: string | null;
    box: string | null;
    keterangan: string | null;
    display_name: string;
    created_at: string;
}

interface ArchiveData {
    id: number;
    nomor_arsip: string;
    judul_arsip: string;
}

interface BerkasData {
    id: number;
    nomor_berkas: string;
    nama_berkas: string;
    tahun: number;
    nomor_map: string | null;
}

export default function StorageLocationsShow({
    location,
    stats,
    archives,
}: {
    location: LocationData & { berkas: BerkasData[] };
    stats: { archive_count: number; berkas_count: number };
    archives: ArchiveData[];
}) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Master Data', href: '/admin/storage-locations' },
        { title: 'Lokasi Penyimpanan', href: '/admin/storage-locations' },
        { title: location.display_name, href: `/admin/storage-locations/${location.id}` },
    ];

    const [deleteTarget, setDeleteTarget] = useState(false);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={location.display_name} />
            <div className="flex flex-col gap-6">
                <CardBox>
                    <div className="p-6">
                        <div className="flex items-start justify-between gap-4">
                            <div className="flex items-center gap-4">
                                <span className="from-primary/20 to-primary/5 text-primary flex size-14 items-center justify-center rounded-xl bg-gradient-to-br">
                                    <Icon icon="solar:map-point-linear" className="size-7" />
                                </span>
                                <div>
                                    <h1 className="card-title text-xl">{location.kode_boks ?? location.display_name}</h1>
                                    <div className="mt-1 flex items-center gap-2">
                                        <code className="bg-muted/50 text-muted-foreground rounded px-2 py-0.5 font-mono text-xs">
                                            {location.display_name}
                                        </code>
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <Link
                                    href={`/admin/storage-locations/${location.id}/label`}
                                    className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all"
                                >
                                    <Icon icon="solar:printer-linear" className="size-4" />
                                    Preview Label
                                </Link>
                                <Link
                                    href={`/admin/storage-locations/${location.id}/edit`}
                                    className="border-input hover:bg-muted inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition-all"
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
                                <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">Total Arsip</p>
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
                                <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">Dibuat</p>
                                <p className="text-info mt-1 text-sm font-bold tracking-tight">{formatDateTime(location.created_at)}</p>
                            </div>
                            <span className="from-info/20 to-info/5 flex size-12 items-center justify-center rounded-lg bg-gradient-to-br">
                                <Icon icon="solar:calendar-linear" className="text-info size-6" />
                            </span>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-12 gap-6">
                    <div className="col-span-12 lg:col-span-6">
                        <CardBox title="Informasi Lokasi" subtitle="Detail lokasi penyimpanan">
                            <div className="p-6">
                                <div className="space-y-4">
                                    <div className="flex items-start gap-3">
                                        <Icon icon="solar:map-point-linear" className="text-muted-foreground mt-0.5 size-4" />
                                        <div>
                                            <p className="text-muted-foreground text-xs">Display Name</p>
                                            <p className="text-sm font-medium">{location.display_name}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-3">
                                        <Icon icon="solar:map-point-linear" className="text-muted-foreground mt-0.5 size-4" />
                                        <div>
                                            <p className="text-muted-foreground text-xs">Ruang</p>
                                            <p className="text-sm font-medium">{location.ruang}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-3">
                                        <Icon icon="solar:folder-linear" className="text-muted-foreground mt-0.5 size-4" />
                                        <div>
                                            <p className="text-muted-foreground text-xs">Rak</p>
                                            <p className="text-sm">{location.rak ?? '-'}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-3">
                                        <Icon icon="solar:box-linear" className="text-muted-foreground mt-0.5 size-4" />
                                        <div>
                                            <p className="text-muted-foreground text-xs">Box</p>
                                            <p className="text-sm">{location.box ?? '-'}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-3">
                                        <Icon icon="solar:box-linear" className="text-muted-foreground mt-0.5 size-4" />
                                        <div>
                                            <p className="text-muted-foreground text-xs">Jumlah Berkas</p>
                                            <p className="text-sm">{stats.berkas_count}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-3">
                                        <Icon icon="solar:notes-linear" className="text-muted-foreground mt-0.5 size-4" />
                                        <div>
                                            <p className="text-muted-foreground text-xs">Keterangan</p>
                                            <p className="text-sm">{location.keterangan ?? '-'}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-3">
                                        <Icon icon="solar:calendar-linear" className="text-muted-foreground mt-0.5 size-4" />
                                        <div>
                                            <p className="text-muted-foreground text-xs">Tanggal Dibuat</p>
                                            <p className="text-sm">{formatDateTime(location.created_at)}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </CardBox>
                    </div>
                    <div className="col-span-12 lg:col-span-6">
                        <CardBox title="Arsip Terkait" subtitle={`${stats.archive_count} arsip di lokasi ini`}>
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
                                                        <p className="text-sm font-medium">{a.judul_arsip}</p>
                                                        <p className="text-muted-foreground text-[10px]">{a.nomor_arsip}</p>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center gap-2 py-8 text-center">
                                        <Icon icon="solar:map-point-linear" className="text-muted-foreground/40 size-8" />
                                        <p className="text-muted-foreground text-sm">Tidak ada arsip di lokasi ini</p>
                                    </div>
                                )}
                            </div>
                        </CardBox>
                    </div>
                </div>

                <CardBox>
                    <div className="border-ld border-b px-6 py-4">
                        <p className="card-title">Berkas di Boks Ini</p>
                        <p className="text-muted-foreground mt-0.5 text-xs">{stats.berkas_count} berkas</p>
                    </div>
                    <div className="overflow-x-auto">
                        {location.berkas.length > 0 ? (
                            <table className="w-full text-left text-sm">
                                <thead>
                                    <tr className="border-ld border-b">
                                        <th className="text-muted-foreground px-6 py-3 text-xs font-semibold tracking-wider uppercase">
                                            Nomor Berkas
                                        </th>
                                        <th className="text-muted-foreground px-6 py-3 text-xs font-semibold tracking-wider uppercase">
                                            Nama Berkas
                                        </th>
                                        <th className="text-muted-foreground px-6 py-3 text-xs font-semibold tracking-wider uppercase">Tahun</th>
                                        <th className="text-muted-foreground px-6 py-3 text-xs font-semibold tracking-wider uppercase">Map</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-ld divide-y">
                                    {location.berkas.map((berkas) => (
                                        <tr key={berkas.id} className="hover:bg-muted/20 transition-colors">
                                            <td className="px-6 py-3">
                                                <Link href={`/admin/berkas/${berkas.id}`} className="text-primary font-medium hover:underline">
                                                    {berkas.nomor_berkas}
                                                </Link>
                                            </td>
                                            <td className="px-6 py-3">{berkas.nama_berkas}</td>
                                            <td className="text-muted-foreground px-6 py-3">{berkas.tahun}</td>
                                            <td className="text-muted-foreground px-6 py-3">{berkas.nomor_map ?? '-'}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        ) : (
                            <p className="text-muted-foreground p-6 text-sm">Belum ada berkas di boks ini.</p>
                        )}
                    </div>
                </CardBox>

                <ConfirmDialog
                    open={deleteTarget}
                    onClose={() => setDeleteTarget(false)}
                    onConfirm={() => {
                        router.delete(`/admin/storage-locations/${location.id}`);
                        setDeleteTarget(false);
                    }}
                    title="Hapus Lokasi Penyimpanan"
                    message={`Apakah Anda yakin ingin menghapus lokasi "${location.display_name}"?`}
                    confirmLabel="Ya, hapus"
                />
            </div>
        </AppLayout>
    );
}
