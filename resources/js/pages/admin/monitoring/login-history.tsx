import { useCallback, useMemo, useState } from 'react';
import ConfirmDialog from '@/components/confirm-dialog';
import EmptyState from '@/components/empty-state';
import FlashMessages from '@/components/flash-messages';
import CardBox from '@/components/shared/CardBox';
import AppLayout from '@/layouts/app-layout';
import { type Auth, type BreadcrumbItem } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { LogIn, Trash2 } from 'lucide-react';
import { formatDateTime } from '@/lib/utils';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Monitoring', href: '/admin/monitoring/login-history' },
    { title: 'Riwayat Login', href: '/admin/monitoring/login-history' },
];

interface LoginRecord {
    id: number;
    user: { id: number; name: string } | null;
    action: string;
    description: string | null;
    created_at: string;
    ip_address: string | null;
    user_agent: string | null;
}

interface PaginatedData {
    data: LoginRecord[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number;
    to: number;
}

type DeleteAction =
    | { type: 'single'; id: number }
    | { type: 'bulk'; count: number }
    | { type: 'all' };

export default function LoginHistory({
    loginHistory,
    filters,
}: {
    loginHistory: PaginatedData;
    filters: Record<string, string | undefined>;
}) {
    const flash = usePage().props.flash as Record<string, string> | undefined;
    const { auth } = usePage().props as unknown as { auth: Auth };
    const isSuperAdmin = useMemo(() => auth.user?.roles?.some((r) => r.name === 'super_admin'), [auth]);
    const [search, setSearch] = useState(filters.search ?? '');
    const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
    const [confirmAction, setConfirmAction] = useState<DeleteAction | null>(null);

    const allIdsOnPage = useMemo(() => loginHistory.data.map((item) => item.id), [loginHistory.data]);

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
        router.get(route('admin.monitoring.login-history'), { ...filters, [key]: value || undefined, page: undefined }, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const executeDelete = useCallback(() => {
        if (!confirmAction) return;
        const action = confirmAction;
        setConfirmAction(null);
        if (action.type === 'single') {
            router.delete(route('admin.monitoring.login-history.destroy', action.id), {
                preserveState: true,
                preserveScroll: true,
                onSuccess: () => setSelectedIds((prev) => { const n = new Set(prev); n.delete(action.id); return n; }),
            });
        } else if (action.type === 'bulk') {
            router.post(route('admin.monitoring.login-history.bulk-destroy'), { ids: Array.from(selectedIds) }, {
                preserveState: true,
                preserveScroll: true,
                onSuccess: () => setSelectedIds(new Set()),
            });
        } else if (action.type === 'all') {
            router.post(route('admin.monitoring.login-history.destroy-all'), {}, {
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
        if (confirmAction.type === 'single') return 'Hapus Riwayat Login';
        if (confirmAction.type === 'bulk') return 'Hapus Riwayat Dipilih';
        return 'Hapus Semua Riwayat Login';
    }, [confirmAction]);

    const confirmMessage = useMemo(() => {
        if (!confirmAction) return '';
        if (confirmAction.type === 'single') return 'Hapus riwayat login ini? Tindakan ini tidak dapat dibatalkan.';
        if (confirmAction.type === 'bulk') return `Hapus ${confirmAction.count} riwayat yang dipilih? Tindakan ini tidak dapat dibatalkan.`;
        return 'Hapus SEMUA riwayat login? Tindakan ini tidak dapat dibatalkan.';
    }, [confirmAction]);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Riwayat Login" />
            <div className="flex flex-col gap-6">
                <div className="flex flex-col gap-1">
                    <h1 className="card-title">Riwayat Login</h1>
                    <p className="text-muted-foreground mt-1 text-xs">Riwayat masuk dan keluar pengguna</p>
                </div>

                <FlashMessages success={flash?.success} error={flash?.error} />

                <div className="flex flex-wrap items-center gap-3">
                    <div className="relative max-w-sm min-w-[200px] flex-1">
                        <input
                            type="text"
                            placeholder="Cari user / IP..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') applyFilter('search', (e.target as HTMLInputElement).value);
                            }}
                            className="border-border bg-card text-foreground placeholder:text-muted-foreground h-10 w-full rounded-lg border px-3 py-2 text-base outline-none transition-colors focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                    <select
                        value={filters.action ?? ''}
                        onChange={(e) => applyFilter('action', e.target.value)}
                        className="border-border bg-card text-foreground h-10 rounded-lg border px-3 py-2 text-sm outline-none"
                    >
                        <option value="">Semua</option>
                        <option value="login">Login</option>
                        <option value="logout">Logout</option>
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
                    {(filters.search || filters.action || filters.date_from || filters.date_to) && (
                        <Link
                            href={route('admin.monitoring.login-history')}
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

                {loginHistory.data.length > 0 ? (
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
                                    <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Deskripsi</th>
                                    <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Waktu</th>
                                    <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">IP Address</th>
                                    <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">User Agent</th>
                                    {isSuperAdmin && <th className="w-16 px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Aksi</th>}
                                </tr>
                            </thead>
                            <tbody className="divide-ld divide-y">
                                {loginHistory.data.map((item) => (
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
                                                className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                                                    item.action === 'login'
                                                        ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300'
                                                        : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300'
                                                }`}
                                            >
                                                {item.action === 'login' ? 'Login' : 'Logout'}
                                            </span>
                                        </td>
                                        <td className="max-w-xs truncate px-6 py-3.5">{item.description ?? '-'}</td>
                                        <td className="text-muted-foreground px-6 py-3.5 text-xs">{formatDateTime(item.created_at)}</td>
                                        <td className="text-muted-foreground px-6 py-3.5 font-mono text-xs">{item.ip_address ?? '-'}</td>
                                        <td className="text-muted-foreground max-w-xs truncate px-6 py-3.5 text-xs">{item.user_agent ?? '-'}</td>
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
                        <EmptyState icon={LogIn} title="Belum ada riwayat login" description="Riwayat login akan muncul setelah pengguna masuk atau keluar." />
                    </CardBox>
                )}

                {loginHistory.last_page > 1 && (
                    <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">
                            Menampilkan {loginHistory.from}-{loginHistory.to} dari {loginHistory.total}
                        </span>
                        <div className="flex gap-2">
                            {Array.from({ length: loginHistory.last_page }, (_, i) => i + 1).map((page) => (
                                <Link
                                    key={page}
                                    href={`/admin/monitoring/login-history?page=${page}`}
                                    preserveState
                                    className={`inline-flex h-8 w-8 items-center justify-center rounded-md text-sm ${
                                        page === loginHistory.current_page ? 'bg-primary text-primary-foreground' : 'hover:bg-muted'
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