import { useCallback, useMemo, useState } from 'react';
import ConfirmDialog from '@/components/confirm-dialog';
import EmptyState from '@/components/empty-state';
import FlashMessages from '@/components/flash-messages';
import CardBox from '@/components/shared/CardBox';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { ScrollText, Trash2 } from 'lucide-react';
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

const actionColors: Record<string, string> = {
    created: 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300',
    updated: 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300',
    deleted: 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300',
    verified: 'bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300',
    approved: 'bg-teal-100 text-teal-700 dark:bg-teal-900 dark:text-teal-300',
    rejected: 'bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300',
};

type DeleteAction =
    | { type: 'single'; id: number }
    | { type: 'bulk'; count: number }
    | { type: 'all' };

export default function AuditLogsIndex({ logs }: { logs: PaginatedLogs }) {
    const flash = usePage().props.flash as Record<string, string> | undefined;
    const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
    const [confirmAction, setConfirmAction] = useState<DeleteAction | null>(null);

    const allIdsOnPage = useMemo(() => logs.data.map((log) => log.id), [logs.data]);

    const isAllSelected = useMemo(
        () => allIdsOnPage.length > 0 && allIdsOnPage.every((id) => selectedIds.has(id)),
        [allIdsOnPage, selectedIds],
    );

    const toggleSelect = useCallback((id: number) => {
        setSelectedIds((prev) => {
            const next = new Set(prev);
            if (next.has(id)) next.delete(id);
            else next.add(id);
            return next;
        });
    }, []);

    const toggleSelectAll = useCallback(() => {
        setSelectedIds((prev) => {
            if (allIdsOnPage.every((id) => prev.has(id))) {
                const next = new Set(prev);
                for (const id of allIdsOnPage) next.delete(id);
                return next;
            }
            const next = new Set(prev);
            for (const id of allIdsOnPage) next.add(id);
            return next;
        });
    }, [allIdsOnPage]);

    const executeDelete = useCallback(() => {
        if (!confirmAction) return;
        const action = confirmAction;
        setConfirmAction(null);
        if (action.type === 'single') {
            router.delete(route('admin.audit-logs.destroy', action.id), {
                preserveState: true,
                preserveScroll: true,
                onSuccess: () => setSelectedIds((prev) => { const n = new Set(prev); n.delete(action.id); return n; }),
            });
        } else if (action.type === 'bulk') {
            router.post(route('admin.audit-logs.bulk-destroy'), { ids: Array.from(selectedIds) }, {
                preserveState: true,
                preserveScroll: true,
                onSuccess: () => setSelectedIds(new Set()),
            });
        } else if (action.type === 'all') {
            router.post(route('admin.audit-logs.destroy-all'), {}, {
                preserveState: true,
                preserveScroll: true,
                onSuccess: () => setSelectedIds(new Set()),
            });
        }
    }, [confirmAction, selectedIds]);

    const confirmLabel = useMemo(() => {
        if (!confirmAction) return '';
        if (confirmAction.type === 'single') return 'Ya, hapus';
        if (confirmAction.type === 'bulk') return 'Ya, hapus semua';
        return 'Ya, hapus semua';
    }, [confirmAction]);

    const confirmTitle = useMemo(() => {
        if (!confirmAction) return '';
        if (confirmAction.type === 'single') return 'Hapus Log';
        if (confirmAction.type === 'bulk') return 'Hapus Log Dipilih';
        return 'Hapus Semua Log';
    }, [confirmAction]);

    const confirmMessage = useMemo(() => {
        if (!confirmAction) return '';
        if (confirmAction.type === 'single') return 'Hapus log ini? Tindakan ini tidak dapat dibatalkan.';
        if (confirmAction.type === 'bulk') return `Hapus ${confirmAction.count} log yang dipilih? Tindakan ini tidak dapat dibatalkan.`;
        return 'Hapus SEMUA log audit? Tindakan ini tidak dapat dibatalkan.';
    }, [confirmAction]);

    const confirmVariant = useMemo(() => {
        if (!confirmAction) return 'danger';
        if (confirmAction.type === 'all') return 'danger';
        return 'danger';
    }, [confirmAction]);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Audit Trail" />
            <div className="flex flex-col gap-6">
                <div className="flex flex-col gap-1">
                    <h1 className="card-title">Audit Trail</h1>
                    <p className="text-muted-foreground mt-1 text-xs">Riwayat aktivitas sistem</p>
                </div>

                <FlashMessages success={flash?.success} error={flash?.error} />

                <div className="flex items-center gap-2">
                    {selectedIds.size > 0 && (
                        <span className="text-muted-foreground text-sm">{selectedIds.size} dipilih</span>
                    )}
                    <div className="ml-auto flex gap-2">
                        {selectedIds.size > 0 && (
                            <button
                                type="button"
                                onClick={() => setConfirmAction({ type: 'bulk', count: selectedIds.size })}
                                className="bg-lighterror text-error-emphasis hover:bg-red-200 inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors dark:hover:bg-red-800"
                            >
                                <Trash2 className="h-3.5 w-3.5" />
                                Hapus Dipilih ({selectedIds.size})
                            </button>
                        )}
                        <button
                            type="button"
                            onClick={() => setConfirmAction({ type: 'all' })}
                            className="bg-lighterror text-error-emphasis hover:bg-red-200 inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors dark:hover:bg-red-800"
                        >
                            <Trash2 className="h-3.5 w-3.5" />
                            Hapus Semua
                        </button>
                    </div>
                </div>

                {logs.data.length > 0 ? (
                    <CardBox>
                        <table className="w-full text-left text-sm">
                            <thead>
                                <tr className="border-ld border-b">
                                    <th className="w-10 px-6 py-3.5">
                                        <input
                                            type="checkbox"
                                            checked={isAllSelected}
                                            onChange={toggleSelectAll}
                                            className="h-4 w-4 rounded border-gray-300"
                                        />
                                    </th>
                                    <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">User</th>
                                    <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Aksi</th>
                                    <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Modul</th>
                                    <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Deskripsi</th>
                                    <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Waktu</th>
                                    <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">IP Address</th>
                                    <th className="w-16 px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-ld divide-y">
                                {logs.data.map((log) => (
                                    <tr
                                        key={log.id}
                                        className={`transition-colors ${selectedIds.has(log.id) ? 'bg-primary/5' : 'hover:bg-muted/20'}`}
                                    >
                                        <td className="px-6 py-3.5">
                                            <input
                                                type="checkbox"
                                                checked={selectedIds.has(log.id)}
                                                onChange={() => toggleSelect(log.id)}
                                                className="h-4 w-4 rounded border-gray-300"
                                            />
                                        </td>
                                        <td className="px-6 py-3.5">{log.user?.name ?? '-'}</td>
                                        <td className="px-6 py-3.5">
                                            <span
                                                className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${actionColors[log.action] ?? 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300'}`}
                                            >
                                                {log.action}
                                            </span>
                                        </td>
                                        <td className="text-muted-foreground px-6 py-3.5">{log.module}</td>
                                        <td className="max-w-xs truncate px-6 py-3.5">{log.description ?? '-'}</td>
                                        <td className="text-muted-foreground px-6 py-3.5 text-xs">{formatDateTime(log.created_at)}</td>
                                        <td className="text-muted-foreground px-6 py-3.5 font-mono text-xs">{log.ip_address ?? '-'}</td>
                                        <td className="px-6 py-3.5">
                                            <button
                                                type="button"
                                                onClick={() => setConfirmAction({ type: 'single', id: log.id })}
                                                className="text-muted-foreground hover:text-error-emphasis transition-colors"
                                                title="Hapus"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        </td>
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

                <ConfirmDialog
                    open={confirmAction !== null}
                    onClose={() => setConfirmAction(null)}
                    onConfirm={executeDelete}
                    title={confirmTitle}
                    message={confirmMessage}
                    confirmLabel={confirmLabel}
                    variant={confirmVariant}
                />
            </div>
        </AppLayout>
    );
}
