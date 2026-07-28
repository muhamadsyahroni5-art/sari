import { useCallback, useMemo, useState } from 'react';
import ConfirmDialog from '@/components/confirm-dialog';
import EmptyState from '@/components/empty-state';
import FlashMessages from '@/components/flash-messages';
import CardBox from '@/components/shared/CardBox';
import AppLayout from '@/layouts/app-layout';
import { type Auth, type BreadcrumbItem } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { Activity, Trash2 } from 'lucide-react';
import { formatDateTime } from '@/lib/utils';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Monitoring', href: '/admin/monitoring/activities' },
    { title: 'Aktivitas User', href: '/admin/monitoring/activities' },
];

interface ActivityItem {
    id: number;
    user: { id: number; name: string } | null;
    action: string;
    module: string;
    description: string | null;
    created_at: string;
    ip_address: string | null;
}

interface PaginatedData {
    data: ActivityItem[];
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
    login: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-900 dark:text-cyan-300',
    logout: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
};

type DeleteAction =
    | { type: 'single'; id: number }
    | { type: 'bulk'; count: number }
    | { type: 'all' };

export default function MonitoringActivities({
    activities,
    modules,
    actions,
    filters,
}: {
    activities: PaginatedData;
    modules: string[];
    actions: string[];
    filters: Record<string, string | undefined>;
}) {
    const flash = usePage().props.flash as Record<string, string> | undefined;
    const { auth } = usePage().props as unknown as { auth: Auth };
    const isSuperAdmin = useMemo(() => auth.user?.roles?.some((r) => r.name === 'super_admin'), [auth]);
    const [search, setSearch] = useState(filters.search ?? '');
    const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
    const [confirmAction, setConfirmAction] = useState<DeleteAction | null>(null);

    const allIdsOnPage = useMemo(() => activities.data.map((item) => item.id), [activities.data]);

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

    const applyFilter = (key: string, value: string) => {
        router.get(route('admin.monitoring.activities'), { ...filters, [key]: value || undefined, page: undefined }, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const executeDelete = useCallback(() => {
        if (!confirmAction) return;
        const action = confirmAction;
        setConfirmAction(null);
        if (action.type === 'single') {
            router.delete(route('admin.monitoring.activities.destroy', action.id), {
                preserveState: true,
                preserveScroll: true,
                onSuccess: () => setSelectedIds((prev) => { const n = new Set(prev); n.delete(action.id); return n; }),
            });
        } else if (action.type === 'bulk') {
            router.post(route('admin.monitoring.activities.bulk-destroy'), { ids: Array.from(selectedIds) }, {
                preserveState: true,
                preserveScroll: true,
                onSuccess: () => setSelectedIds(new Set()),
            });
        } else if (action.type === 'all') {
            router.post(route('admin.monitoring.activities.destroy-all'), {}, {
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
        if (confirmAction.type === 'single') return 'Hapus Log Aktivitas';
        if (confirmAction.type === 'bulk') return 'Hapus Log Dipilih';
        return 'Hapus Semua Log';
    }, [confirmAction]);

    const confirmMessage = useMemo(() => {
        if (!confirmAction) return '';
        if (confirmAction.type === 'single') return 'Hapus log aktivitas ini? Tindakan ini tidak dapat dibatalkan.';
        if (confirmAction.type === 'bulk') return `Hapus ${confirmAction.count} log yang dipilih? Tindakan ini tidak dapat dibatalkan.`;
        return 'Hapus SEMUA log aktivitas? Tindakan ini tidak dapat dibatalkan.';
    }, [confirmAction]);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Aktivitas User" />
            <div className="flex flex-col gap-6">
                <div className="flex flex-col gap-1">
                    <h1 className="card-title">Aktivitas User</h1>
                    <p className="text-muted-foreground mt-1 text-xs">Riwayat aktivitas pengguna sistem</p>
                </div>

                <FlashMessages success={flash?.success} error={flash?.error} />

                <div className="flex flex-wrap items-center gap-3">
                    <div className="relative max-w-sm min-w-[200px] flex-1">
                        <input
                            type="text"
                            placeholder="Cari aktivitas..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') applyFilter('search', (e.target as HTMLInputElement).value);
                            }}
                            className="border-border bg-card text-foreground placeholder:text-muted-foreground h-10 w-full rounded-lg border px-3 py-2 text-base outline-none transition-colors focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                    <select
                        value={filters.module ?? ''}
                        onChange={(e) => applyFilter('module', e.target.value)}
                        className="border-border bg-card text-foreground h-10 rounded-lg border px-3 py-2 text-sm outline-none"
                    >
                        <option value="">Semua Modul</option>
                        {modules.map((m) => (
                            <option key={m} value={m}>{m}</option>
                        ))}
                    </select>
                    <select
                        value={filters.action ?? ''}
                        onChange={(e) => applyFilter('action', e.target.value)}
                        className="border-border bg-card text-foreground h-10 rounded-lg border px-3 py-2 text-sm outline-none"
                    >
                        <option value="">Semua Aksi</option>
                        {actions.map((a) => (
                            <option key={a} value={a}>{a}</option>
                        ))}
                    </select>
                    <input
                        type="date"
                        value={filters.date_from ?? ''}
                        onChange={(e) => applyFilter('date_from', e.target.value)}
                        className="border-border bg-card text-foreground h-10 rounded-lg border px-3 py-2 text-sm outline-none"
                        placeholder="Dari Tanggal"
                    />
                    <input
                        type="date"
                        value={filters.date_to ?? ''}
                        onChange={(e) => applyFilter('date_to', e.target.value)}
                        className="border-border bg-card text-foreground h-10 rounded-lg border px-3 py-2 text-sm outline-none"
                        placeholder="Sampai Tanggal"
                    />
                    {(filters.search || filters.module || filters.action || filters.date_from || filters.date_to) && (
                        <Link
                            href={route('admin.monitoring.activities')}
                            className="text-primary hover:text-primary/80 text-sm underline underline-offset-4"
                        >
                            Reset
                        </Link>
                    )}
                </div>

                {isSuperAdmin && (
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
                )}

                {activities.data.length > 0 ? (
                    <CardBox>
                        <table className="w-full text-left text-sm">
                            <thead>
                                <tr className="border-ld border-b">
                                    {isSuperAdmin && (
                                        <th className="w-10 px-6 py-3.5">
                                            <input
                                                type="checkbox"
                                                checked={isAllSelected}
                                                onChange={toggleSelectAll}
                                                className="h-4 w-4 rounded border-gray-300"
                                            />
                                        </th>
                                    )}
                                    <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">User</th>
                                    <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Aksi</th>
                                    <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Modul</th>
                                    <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Deskripsi</th>
                                    <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Waktu</th>
                                    <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">IP Address</th>
                                    {isSuperAdmin && <th className="w-16 px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Aksi</th>}
                                </tr>
                            </thead>
                            <tbody className="divide-ld divide-y">
                                {activities.data.map((item) => (
                                    <tr
                                        key={item.id}
                                        className={`transition-colors ${isSuperAdmin && selectedIds.has(item.id) ? 'bg-primary/5' : 'hover:bg-muted/20'}`}
                                    >
                                        {isSuperAdmin && (
                                            <td className="px-6 py-3.5">
                                                <input
                                                    type="checkbox"
                                                    checked={selectedIds.has(item.id)}
                                                    onChange={() => toggleSelect(item.id)}
                                                    className="h-4 w-4 rounded border-gray-300"
                                                />
                                            </td>
                                        )}
                                        <td className="px-6 py-3.5">{item.user?.name ?? '-'}</td>
                                        <td className="px-6 py-3.5">
                                            <span
                                                className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${actionColors[item.action] ?? 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300'}`}
                                            >
                                                {item.action}
                                            </span>
                                        </td>
                                        <td className="text-muted-foreground px-6 py-3.5">{item.module}</td>
                                        <td className="max-w-xs truncate px-6 py-3.5">{item.description ?? '-'}</td>
                                        <td className="text-muted-foreground px-6 py-3.5 text-xs">{formatDateTime(item.created_at)}</td>
                                        <td className="text-muted-foreground px-6 py-3.5 font-mono text-xs">{item.ip_address ?? '-'}</td>
                                        {isSuperAdmin && (
                                            <td className="px-6 py-3.5">
                                                <button
                                                    type="button"
                                                    onClick={() => setConfirmAction({ type: 'single', id: item.id })}
                                                    className="text-muted-foreground hover:text-error-emphasis transition-colors"
                                                    title="Hapus"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </button>
                                            </td>
                                        )}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </CardBox>
                ) : (
                    <CardBox>
                        <EmptyState icon={Activity} title="Belum ada aktivitas" description="Belum ada aktivitas yang tercatat." />
                    </CardBox>
                )}

                {activities.last_page > 1 && (
                    <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">
                            Menampilkan {activities.from}-{activities.to} dari {activities.total}
                        </span>
                        <div className="flex gap-2">
                            {Array.from({ length: activities.last_page }, (_, i) => i + 1).map((page) => (
                                <Link
                                    key={page}
                                    href={`/admin/monitoring/activities?page=${page}`}
                                    preserveState
                                    className={`inline-flex h-8 w-8 items-center justify-center rounded-md text-sm ${
                                        page === activities.current_page ? 'bg-primary text-primary-foreground' : 'hover:bg-muted'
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
                    variant="danger"
                />
            </div>
        </AppLayout>
    );
}