import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { Plus, Scan } from 'lucide-react';
import CardBox from '@/components/shared/CardBox';
import FlashMessages from '@/components/flash-messages';
import EmptyState from '@/components/empty-state';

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

interface Digitization {
    id: number;
    nomor_register: string;
    status: string;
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
                        <p className="text-muted-foreground text-xs mt-1">Daftar registrasi alih media arsip</p>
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
                                <tr className="border-b border-ld">
                                    <th className="px-6 py-3.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase">No. Register</th>
                                    <th className="px-6 py-3.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase">Arsip</th>
                                    <th className="px-6 py-3.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase">Status</th>
                                    <th className="px-6 py-3.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase">Dibuat oleh</th>
                                    <th className="px-6 py-3.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase">Tanggal</th>
                                    <th className="px-6 py-3.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-ld">
                                {digitizations.data.map((d) => (
                                    <tr key={d.id} className="hover:bg-muted/20 transition-colors">
                                        <td className="px-6 py-3.5">
                                            <code className="rounded bg-muted/50 px-2 py-0.5 text-xs font-mono text-muted-foreground">{d.nomor_register}</code>
                                        </td>
                                        <td className="px-6 py-3.5 font-medium">{d.archive?.judul_arsip ?? '-'}</td>
                                        <td className="px-6 py-3.5">
                                            <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${statusBadge[d.status] ?? 'bg-muted text-muted-foreground'}`}>
                                                {d.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-3.5 text-muted-foreground">{d.creator?.name ?? '-'}</td>
                                        <td className="px-6 py-3.5 text-muted-foreground">{d.created_at}</td>
                                        <td className="px-6 py-3.5 text-right">
                                            <Link
                                                href={`/admin/digitizations/${d.id}`}
                                                className="hover:bg-primary/10 inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium text-primary transition-all hover:scale-105 active:scale-95"
                                            >
                                                <Scan className="size-3" />
                                                Detail
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                                {digitizations.data.length === 0 && (
                                    <tr>
                                        <td colSpan={6}>
                                            <EmptyState
                                                title="Belum ada data digitasi"
                                                description="Belum ada registrasi alih media yang dibuat."
                                            />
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
                            Menampilkan <span className="font-medium text-foreground">{digitizations.from}</span> - <span className="font-medium text-foreground">{digitizations.to}</span> dari <span className="font-medium text-foreground">{digitizations.total}</span>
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
