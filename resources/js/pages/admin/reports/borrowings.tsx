import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
import { BookOpen } from 'lucide-react';
import FlashMessages from '@/components/flash-messages';
import EmptyState from '@/components/empty-state';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Laporan', href: '/admin/reports/borrowings' },
    { title: 'Peminjaman', href: '/admin/reports/borrowings' },
];

interface BorrowingStatus {
    status: string;
    total: number;
}

export default function BorrowingsReport({ data }: { data: BorrowingStatus[] }) {
    const maxTotal = Math.max(...data.map((d) => d.total), 1);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Laporan Peminjaman" />
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
                <div className="flex items-center gap-3">
                    <BookOpen className="size-6 text-amber-600" />
                    <h1 className="text-xl font-bold">Laporan Peminjaman</h1>
                </div>

                <FlashMessages success={undefined} error={undefined} />

                {data.length > 0 ? (
                    <div className="overflow-x-auto rounded-xl border">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-muted/50">
                                <tr>
                                    <th className="px-4 py-3 font-medium">Status</th>
                                    <th className="px-4 py-3 font-medium">Jumlah</th>
                                    <th className="px-4 py-3 font-medium">Grafik</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {data.map((item) => (
                                    <tr key={item.status} className="hover:bg-muted/30">
                                        <td className="px-4 py-3 capitalize">{item.status}</td>
                                        <td className="px-4 py-3 font-medium">{item.total}</td>
                                        <td className="px-4 py-3">
                                            <div className="bg-primary/20 h-4 w-full max-w-xs rounded-full">
                                                <div
                                                    className="bg-primary h-4 rounded-full transition-all"
                                                    style={{ width: `${(item.total / maxTotal) * 100}%` }}
                                                />
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <EmptyState
                        icon={BookOpen}
                        title="Belum ada data peminjaman"
                        description="Belum ada data peminjaman yang tersedia."
                    />
                )}
            </div>
        </AppLayout>
    );
}
