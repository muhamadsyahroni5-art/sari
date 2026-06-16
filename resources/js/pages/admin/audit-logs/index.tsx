import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { ScrollText } from 'lucide-react';
import FlashMessages from '@/components/flash-messages';
import EmptyState from '@/components/empty-state';
import CardBox from '@/components/shared/CardBox';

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
                    <p className="text-muted-foreground text-xs mt-1">Riwayat aktivitas sistem</p>
                </div>

                <FlashMessages success={undefined} error={undefined} />

                {logs.data.length > 0 ? (
                    <CardBox>
                        <table className="w-full text-left text-sm">
                            <thead>
                                <tr className="border-b border-ld">
                                    <th className="px-6 py-3.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase">User</th>
                                    <th className="px-6 py-3.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase">Aksi</th>
                                    <th className="px-6 py-3.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase">Modul</th>
                                    <th className="px-6 py-3.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase">Deskripsi</th>
                                    <th className="px-6 py-3.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase">Waktu</th>
                                    <th className="px-6 py-3.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase">IP Address</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-ld">
                                {logs.data.map((log) => (
                                    <tr key={log.id} className="hover:bg-muted/20 transition-colors">
                                        <td className="px-6 py-3.5">{log.user?.name ?? '-'}</td>
                                        <td className="px-6 py-3.5">
                                            <span className="inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium bg-lightinfo text-info-emphasis">
                                                {log.action}
                                            </span>
                                        </td>
                                        <td className="px-6 py-3.5 text-muted-foreground">{log.module}</td>
                                        <td className="px-6 py-3.5 max-w-xs truncate">{log.description ?? '-'}</td>
                                        <td className="px-6 py-3.5 text-xs text-muted-foreground">{log.created_at}</td>
                                        <td className="px-6 py-3.5 font-mono text-xs text-muted-foreground">{log.ip_address ?? '-'}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </CardBox>
                ) : (
                    <CardBox>
                        <EmptyState
                            icon={ScrollText}
                            title="Belum ada data audit trail"
                            description="Belum ada data audit trail yang tersedia."
                        />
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
                                        page === logs.current_page
                                            ? 'bg-primary text-primary-foreground'
                                            : 'hover:bg-muted'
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
