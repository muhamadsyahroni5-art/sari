import EmptyState from '@/components/empty-state';
import FlashMessages from '@/components/flash-messages';
import CardBox from '@/components/shared/CardBox';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { Check, Plus, Send, ThumbsUp } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Penyusutan', href: '/admin/disposals' },
    { title: 'Usulan Penyusutan', href: '/admin/disposals' },
];

interface Archive {
    judul_arsip: string;
}

interface User {
    name: string;
}

interface Disposal {
    id: number;
    jenis: string;
    status: string;
    created_at: string;
    archive: Archive | null;
    creator: User | null;
}

interface PaginatedData {
    data: Disposal[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number;
    to: number;
}

function statusBadge(status: string) {
    const colors: Record<string, string> = {
        disetujui: 'bg-lightsuccess text-success-emphasis',
        ditolak: 'bg-lighterror text-error-emphasis',
        direview: 'bg-lightinfo text-info-emphasis',
        draft: 'bg-lightwarning text-warning-emphasis',
        diajukan: 'bg-lightwarning text-warning-emphasis',
    };
    return colors[status] || 'bg-muted text-muted-foreground';
}

export default function DisposalsIndex({ disposals }: { disposals: PaginatedData }) {
    const { props } = usePage();
    const flash = props.flash as Record<string, string> | undefined;

    function handleSubmit(id: number) {
        router.post(`/admin/disposals/${id}/submit`);
    }
    function handleReview(id: number) {
        router.post(`/admin/disposals/${id}/review`);
    }
    function handleApprove(id: number) {
        router.post(`/admin/disposals/${id}/approve`);
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Usulan Penyusutan" />
            <div className="flex flex-col gap-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="card-title">Usulan Penyusutan</h1>
                        <p className="text-muted-foreground mt-1 text-xs">Kelola usulan penyusutan arsip</p>
                    </div>
                    <Link
                        href="/admin/disposals/create"
                        className="bg-primary text-primary-foreground hover:bg-primary-emphasis inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-all"
                    >
                        <Plus className="size-4" />
                        Tambah Usulan
                    </Link>
                </div>

                <FlashMessages success={flash?.success} error={flash?.error} />

                <CardBox>
                    <table className="w-full text-left text-sm">
                        <thead>
                            <tr className="border-ld border-b">
                                <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Arsip</th>
                                <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Tgl Usul</th>
                                <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Status</th>
                                <th className="text-muted-foreground px-6 py-3.5 text-right text-xs font-semibold tracking-wider uppercase">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-ld divide-y">
                            {disposals.data.map((d) => (
                                <tr key={d.id} className="hover:bg-muted/20 transition-colors">
                                    <td className="px-6 py-3.5 font-medium">{d.archive?.judul_arsip ?? '-'}</td>
                                    <td className="text-muted-foreground px-6 py-3.5">{d.created_at ? new Date(d.created_at).toLocaleDateString('id-ID', { timeZone: 'Asia/Jakarta' }) : '-'}</td>
                                    <td className="px-6 py-3.5">
                                        <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${statusBadge(d.status)}`}>
                                            {d.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-3.5 text-right">
                                        <div className="inline-flex items-center gap-1">
                                            {d.status === 'draft' && (
                                                <button
                                                    onClick={() => handleSubmit(d.id)}
                                                    className="hover:bg-lightprimary rounded-md p-2 text-xs font-medium text-blue-600 transition-colors"
                                                >
                                                    <Send className="size-4" />
                                                </button>
                                            )}
                                            {d.status === 'diajukan' && (
                                                <button
                                                    onClick={() => handleReview(d.id)}
                                                    className="hover:bg-lightprimary rounded-md p-2 text-xs font-medium text-yellow-600 transition-colors"
                                                >
                                                    <Check className="size-4" />
                                                </button>
                                            )}
                                            {d.status === 'direview' && (
                                                <button
                                                    onClick={() => handleApprove(d.id)}
                                                    className="hover:bg-lightprimary rounded-md p-2 text-xs font-medium text-green-600 transition-colors"
                                                >
                                                    <ThumbsUp className="size-4" />
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {disposals.data.length === 0 && (
                                <tr>
                                    <td colSpan={4}>
                                        <EmptyState
                                            title="Belum ada usulan penyusutan"
                                            description="Belum ada usulan penyusutan arsip yang dibuat."
                                        />
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </CardBox>

                {disposals.last_page > 1 && (
                    <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">
                            Menampilkan {disposals.from}-{disposals.to} dari {disposals.total}
                        </span>
                        <div className="flex gap-2">
                            {Array.from({ length: disposals.last_page }, (_, i) => i + 1).map((page) => (
                                <Link
                                    key={page}
                                    href={`/admin/disposals?page=${page}`}
                                    className={`active:bg-primary inline-flex h-8 w-8 items-center justify-center rounded-md text-sm ${
                                        page === disposals.current_page ? 'bg-primary text-primary-foreground' : 'hover:bg-muted'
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
