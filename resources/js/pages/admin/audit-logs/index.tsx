import EmptyState from '@/components/empty-state';
import FlashMessages from '@/components/flash-messages';
import CardBox from '@/components/shared/CardBox';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { ScrollText } from 'lucide-react';
import { formatDateTime } from '@/lib/utils';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Monitoring', href: '/admin/audit-logs' },
    { title: 'Audit Trail', href: '/admin/audit-logs' },
];

interface AuditLog {
    id: number;
    user: { id: number; name: string } | null;
    action: string;
    module: string;
    description: string | null;
    created_at: string;
    ip_address: string | null;
}

interface PaginatedLogs {
    data: AuditLog[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number;
    to: number;
}

export default function AuditLogsIndex({ logs }: { logs: PaginatedLogs }) {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Audit Trail" />
            <div className="flex flex-col gap-6">
                <div className="flex flex-col gap-1">
                    <h1 className="card-title">Audit Trail</h1>
                    <p className="text-muted-foreground mt-1 text-xs">Riwayat aktivitas sistem</p>
                </div>

                <FlashMessages success={undefined} error={undefined} />

                {logs.data.length > 0 ? (
                    <CardBox>
                        <table className="w-full text-left text-sm">
                            <thead>
                                <tr className="border-ld border-b">
                                    <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">User</th>
                                    <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Aksi</th>
                                    <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Modul</th>
                                    <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Deskripsi</th>
                                    <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Waktu</th>
                                    <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">IP Address</th>
                                </tr>
                            </thead>
                            <tbody className="divide-ld divide-y">
                                {logs.data.map((log) => (
                                    <tr key={log.id} className="hover:bg-muted/20 transition-colors">
                                        <td className="px-6 py-3.5">{log.user?.name ?? '-'}</td>
                                        <td className="px-6 py-3.5">
                                            <span className="bg-lightinfo text-info-emphasis inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium">
                                                {log.action}
                                            </span>
                                        </td>
                                        <td className="text-muted-foreground px-6 py-3.5">{log.module}</td>
                                        <td className="max-w-xs truncate px-6 py-3.5">{log.description ?? '-'}</td>
                                        <td className="text-muted-foreground px-6 py-3.5 text-xs">{formatDateTime(log.created_at)}</td>
                                        <td className="text-muted-foreground px-6 py-3.5 font-mono text-xs">{log.ip_address ?? '-'}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </CardBox>
                ) : (
                    <CardBox>
                        <EmptyState icon={ScrollText} title="Belum ada data audit trail" description="Belum ada data audit trail yang tersedia." />
                    </CardBox>
                )}

                {logs.last_page > 1 && (
                    <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">
                            Menampilkan {logs.from}-{logs.to} dari {logs.total}
                        </span>
                        <div className="flex gap-2">
                            {Array.from({ length: logs.last_page }, (_, i) => i + 1).map((page) => (
                                <Link
                                    key={page}
                                    href={`/admin/audit-logs?page=${page}`}
                                    className={`inline-flex h-8 w-8 items-center justify-center rounded-md text-sm ${
                                        page === logs.current_page ? 'bg-primary text-primary-foreground' : 'hover:bg-muted'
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
