import EmptyState from '@/components/empty-state';
import FlashMessages from '@/components/flash-messages';
import CardBox from '@/components/shared/CardBox';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { Plus, Scan } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Alih Media', href: '/admin/digitizations' },
    { title: 'Registrasi', href: '/admin/digitizations' },
];

interface Archive {
    judul_arsip: string;
}

interface Creator {
    name: string;
}

const jenisAlihMediaLabel: Record<string, string> = {
    scan: 'Scan',
    foto: 'Foto',
    microfilm: 'Microfilm',
    elektronik: 'Elektronik',
};

interface Digitization {
    id: number;
    nomor_register: string;
    status: string;
    jenis_alih_media: string;
    created_at: string;
    archive: Archive | null;
    creator: Creator | null;
}

interface PaginatedDigitizations {
    data: Digitization[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number;
    to: number;
}

const statusBadge: Record<string, string> = {
    selesai: 'bg-lightsuccess text-success-emphasis',
    diproses: 'bg-lightinfo text-info-emphasis',
    ditolak: 'bg-lighterror text-error-emphasis',
};

export default function DigitizationsIndex({ digitizations }: { digitizations: PaginatedDigitizations }) {
    const { props } = usePage();
    const flash = props.flash as Record<string, string> | undefined;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Registrasi Alih Media" />
            <div className="flex flex-col gap-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="card-title">Registrasi Alih Media</h1>
                        <p className="text-muted-foreground mt-1 text-xs">Daftar registrasi alih media arsip</p>
                    </div>
                    <Link
                        href="/admin/digitizations/create"
                        className="bg-primary text-primary-foreground hover:bg-primary-emphasis inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-all"
                    >
                        <Plus className="size-4" />
                        Tambah Registrasi
                    </Link>
                </div>

                <FlashMessages success={flash?.success} error={flash?.error} />

                <CardBox>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead>
                                <tr className="border-ld border-b">
                                    <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">No. Register</th>
                                    <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Arsip</th>
                                    <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Jenis</th>
                                    <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Status</th>
                                    <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Dibuat oleh</th>
                                    <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Tanggal</th>
                                    <th className="text-muted-foreground px-6 py-3.5 text-right text-xs font-semibold tracking-wider uppercase">
                                        Aksi
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-ld divide-y">
                                {digitizations.data.map((d) => (
                                    <tr key={d.id} className="hover:bg-muted/20 transition-colors">
                                        <td className="px-6 py-3.5">
                                            <code className="bg-muted/50 text-muted-foreground rounded px-2 py-0.5 font-mono text-xs">
                                                {d.nomor_register}
                                            </code>
                                        </td>
                                        <td className="px-6 py-3.5 font-medium">{d.archive?.judul_arsip ?? '-'}</td>
                                        <td className="px-6 py-3.5">
                                            <span className="text-muted-foreground text-xs font-medium">
                                                {jenisAlihMediaLabel[d.jenis_alih_media] ?? d.jenis_alih_media}
                                            </span>
                                        </td>
                                        <td className="px-6 py-3.5">
                                            <span
                                                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${statusBadge[d.status] ?? 'bg-muted text-muted-foreground'}`}
                                            >
                                                {d.status}
                                            </span>
                                        </td>
                                        <td className="text-muted-foreground px-6 py-3.5">{d.creator?.name ?? '-'}</td>
                                        <td className="text-muted-foreground px-6 py-3.5">{d.created_at}</td>
                                        <td className="px-6 py-3.5 text-right">
                                            <Link
                                                href={`/admin/digitizations/${d.id}`}
                                                className="hover:bg-primary/10 text-primary inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-all hover:scale-105 active:scale-95"
                                            >
                                                <Scan className="size-3" />
                                                Detail
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                                {digitizations.data.length === 0 && (
                                    <tr>
                                        <td colSpan={7}>
                                            <EmptyState title="Belum ada data digitasi" description="Belum ada registrasi alih media yang dibuat." />
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </CardBox>

                {digitizations.last_page > 1 && (
                    <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">
                            Menampilkan <span className="text-foreground font-medium">{digitizations.from}</span> -{' '}
                            <span className="text-foreground font-medium">{digitizations.to}</span> dari{' '}
                            <span className="text-foreground font-medium">{digitizations.total}</span>
                        </span>
                        <div className="flex gap-1">
                            {Array.from({ length: digitizations.last_page }, (_, i) => i + 1).map((page) => (
                                <Link
                                    key={page}
                                    href={`/admin/digitizations?page=${page}`}
                                    className={`inline-flex h-8 w-8 items-center justify-center rounded-md text-sm font-medium transition-all ${
                                        page === digitizations.current_page
                                            ? 'bg-primary text-primary-foreground'
                                            : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                                    }`}
                                >
                                    {page}
                                </Link>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
