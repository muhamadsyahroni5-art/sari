import EmptyState from '@/components/empty-state';
import FlashMessages from '@/components/flash-messages';
import CardBox from '@/components/shared/CardBox';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { Check, Plus, Undo2, X } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Peminjaman', href: '/admin/borrows' },
    { title: 'Peminjaman Arsip', href: '/admin/borrows' },
];

interface Archive {
    judul_arsip: string;
}

interface User {
    name: string;
}

interface Borrow {
    id: number;
    status: string;
    tanggal_pinjam: string;
    tanggal_kembali: string | null;
    archive: Archive | null;
    peminjam: User | null;
    penyetuju: User | null;
}

interface PaginatedData {
    data: Borrow[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number;
    to: number;
}

function statusBadge(status: string) {
    const colors: Record<string, string> = {
        dikembalikan: 'bg-lightsuccess text-success-emphasis',
        ditolak: 'bg-lighterror text-error-emphasis',
        disetujui: 'bg-lightinfo text-info-emphasis',
        menunggu: 'bg-lightwarning text-warning-emphasis',
    };
    return colors[status] || 'bg-muted text-muted-foreground';
}

export default function BorrowsIndex({ borrows }: { borrows: PaginatedData }) {
    const { props } = usePage();
    const flash = props.flash as Record<string, string> | undefined;

    function handleApprove(id: number) {
        router.post(`/admin/borrows/${id}/approve`);
    }
    function handleReject(id: number) {
        router.post(`/admin/borrows/${id}/reject`);
    }
    function handleReturn(id: number) {
        router.post(`/admin/borrows/${id}/return`);
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Peminjaman Arsip" />
            <div className="flex flex-col gap-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="card-title">Peminjaman Arsip</h1>
                        <p className="text-muted-foreground mt-1 text-xs">Kelola peminjaman dan pengembalian arsip</p>
                    </div>
                    <Link
                        href="/admin/borrows/create"
                        className="bg-primary text-primary-foreground hover:bg-primary-emphasis inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-all"
                    >
                        <Plus className="size-4" />
                        Tambah Peminjaman
                    </Link>
                </div>

                <FlashMessages success={flash?.success} error={flash?.error} />

                <CardBox>
                    <table className="w-full text-left text-sm">
                        <thead>
                            <tr className="border-ld border-b">
                                <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Peminjam</th>
                                <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Arsip</th>
                                <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Tgl Pinjam</th>
                                <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Tgl Kembali</th>
                                <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Status</th>
                                <th className="text-muted-foreground px-6 py-3.5 text-right text-xs font-semibold tracking-wider uppercase">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-ld divide-y">
                            {borrows.data.map((b) => (
                                <tr key={b.id} className="hover:bg-muted/20 transition-colors">
                                    <td className="px-6 py-3.5 font-medium">{b.peminjam?.name ?? '-'}</td>
                                    <td className="px-6 py-3.5">{b.archive?.judul_arsip ?? '-'}</td>
                                    <td className="text-muted-foreground px-6 py-3.5">{b.tanggal_pinjam}</td>
                                    <td className="text-muted-foreground px-6 py-3.5">{b.tanggal_kembali ?? '-'}</td>
                                    <td className="px-6 py-3.5">
                                        <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${statusBadge(b.status)}`}>
                                            {b.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-3.5 text-right">
                                        <div className="inline-flex items-center gap-1">
                                            {b.status === 'menunggu' && (
                                                <>
                                                    <button
                                                        onClick={() => handleApprove(b.id)}
                                                        className="hover:bg-lightprimary rounded-md p-2 text-xs font-medium text-green-600 transition-colors"
                                                    >
                                                        <Check className="size-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => handleReject(b.id)}
                                                        className="hover:bg-lightprimary rounded-md p-2 text-xs font-medium text-red-600 transition-colors"
                                                    >
                                                        <X className="size-4" />
                                                    </button>
                                                </>
                                            )}
                                            {b.status === 'disetujui' && (
                                                <button
                                                    onClick={() => handleReturn(b.id)}
                                                    className="hover:bg-lightprimary rounded-md p-2 text-xs font-medium text-blue-600 transition-colors"
                                                >
                                                    <Undo2 className="size-4" />
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {borrows.data.length === 0 && (
                                <tr>
                                    <td colSpan={6}>
                                        <EmptyState title="Belum ada peminjaman" description="Belum ada peminjaman arsip yang tercatat." />
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </CardBox>

                {borrows.last_page > 1 && (
                    <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">
                            Menampilkan {borrows.from}-{borrows.to} dari {borrows.total}
                        </span>
                        <div className="flex gap-2">
                            {Array.from({ length: borrows.last_page }, (_, i) => i + 1).map((page) => (
                                <Link
                                    key={page}
                                    href={`/admin/borrows?page=${page}`}
                                    className={`active:bg-primary inline-flex h-8 w-8 items-center justify-center rounded-md text-sm ${
                                        page === borrows.current_page ? 'bg-primary text-primary-foreground' : 'hover:bg-muted'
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
