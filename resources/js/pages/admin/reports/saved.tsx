import ConfirmDialog from '@/components/confirm-dialog';
import EmptyState from '@/components/empty-state';
import FlashMessages from '@/components/flash-messages';
import CardBox from '@/components/shared/CardBox';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { Download, FileText, Plus, Search, Trash2 } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Laporan', href: '/admin/reports' },
    { title: 'Laporan Tersimpan', href: '/admin/reports/saved' },
];

interface SavedReport {
    id: number;
    title: string;
    type: string;
    format: string;
    file_size: string | number;
    downloaded_count: number;
    created_at: string;
}

export default function SavedReports({ reports }: { reports: { data: SavedReport[] } }) {
    const { props } = usePage();
    const flash = props.flash as Record<string, string> | undefined;
    const [deleteTarget, setDeleteTarget] = useState<{ id: number; label: string } | null>(null);
    const [search, setSearch] = useState('');

    function confirmDelete(id: number, label: string) {
        setDeleteTarget({ id, label });
    }

    function handleDelete() {
        if (!deleteTarget) return;
        router.delete(`/admin/reports/saved/${deleteTarget.id}`, {
            preserveScroll: true,
            onSuccess: () => setDeleteTarget(null),
        });
    }

    function handleDownload(id: number) {
        window.open(`/admin/reports/saved/${id}/download`, '_blank');
    }

    const filtered = reports.data.filter((r) =>
        r.title.toLowerCase().includes(search.toLowerCase()) ||
        r.type.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Laporan Tersimpan" />
            <div className="flex flex-col gap-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="card-title">Laporan Tersimpan</h1>
                        <p className="text-muted-foreground mt-1 text-xs">Lihat, download ulang, atau hapus laporan yang pernah di-generate</p>
                    </div>
                    <Link
                        href="/admin/reports/generate"
                        className="bg-primary text-primary-foreground hover:bg-primary-emphasis inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-all"
                    >
                        <Plus className="size-4" />
                        Generate Baru
                    </Link>
                </div>

                <FlashMessages success={flash?.success} error={flash?.error} />

                <CardBox>
                    <div className="border-ld flex items-center gap-3 border-b px-6 py-3.5">
                        <div className="relative max-w-xs flex-1">
                            <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
                            <input
                                type="text"
                                placeholder="Cari laporan..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex h-10 w-full rounded-lg border py-2 pr-3 pl-9 text-base transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                            />
                        </div>
                    </div>

                    {filtered.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead>
                                    <tr className="border-ld border-b">
                                        <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Judul</th>
                                        <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Tipe</th>
                                        <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Format</th>
                                        <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Ukuran</th>
                                        <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Download</th>
                                        <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Tanggal</th>
                                        <th className="text-muted-foreground px-6 py-3.5 text-right text-xs font-semibold tracking-wider uppercase">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-ld divide-y">
                                    {filtered.map((r) => (
                                        <tr key={r.id} className="hover:bg-muted/20 transition-colors">
                                            <td className="px-6 py-3.5 font-medium">{r.title}</td>
                                            <td className="px-6 py-3.5 capitalize">{r.type.replace('-', ' ')}</td>
                                            <td className="px-6 py-3.5">
                                                <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                                                    r.format === 'PDF' ? 'bg-lighterror text-error-emphasis' : 'bg-lightsuccess text-success-emphasis'
                                                }`}>
                                                    {r.format}
                                                </span>
                                            </td>
                                            <td className="text-muted-foreground px-6 py-3.5">{r.file_size}</td>
                                            <td className="px-6 py-3.5">{r.downloaded_count}x</td>
                                            <td className="text-muted-foreground px-6 py-3.5">{r.created_at}</td>
                                            <td className="px-6 py-3.5 text-right">
                                                <div className="inline-flex items-center gap-1">
                                                    <button
                                                        onClick={() => handleDownload(r.id)}
                                                        className="hover:bg-lightprimary text-primary inline-flex size-8 items-center justify-center rounded-md transition-all"
                                                        title="Download"
                                                    >
                                                        <Download className="size-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => confirmDelete(r.id, r.title)}
                                                        className="hover:bg-lighterror text-error inline-flex size-8 items-center justify-center rounded-md transition-all"
                                                        title="Hapus"
                                                    >
                                                        <Trash2 className="size-4" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="p-6">
                            <EmptyState icon={FileText} title={search ? 'Laporan tidak ditemukan' : 'Belum ada laporan tersimpan'} description={search ? 'Coba ubah kata kunci pencarian.' : 'Generate laporan untuk menyimpannya di sini.'} />
                        </div>
                    )}
                </CardBox>
            </div>

            <ConfirmDialog
                open={!!deleteTarget}
                onClose={() => setDeleteTarget(null)}
                onConfirm={handleDelete}
                title="Hapus Laporan"
                message={`Yakin ingin menghapus laporan "${deleteTarget?.label}"? File akan dihapus permanen.`}
                confirmLabel="Hapus"
                variant="destructive"
            />
        </AppLayout>
    );
}
