import EmptyState from '@/components/empty-state';
import FlashMessages from '@/components/flash-messages';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { LogIn, LogOut } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Monitoring', href: '/admin/monitoring/login-history' },
    { title: 'Riwayat Login', href: '/admin/monitoring/login-history' },
];

interface User {
    name: string;
}

interface LoginEntry {
    id: number;
    user: User | null;
    ip_address: string | null;
    user_agent: string | null;
    login_at: string | null;
    logout_at: string | null;
}

interface PaginatedData {
    data: LoginEntry[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number;
    to: number;
}

export default function LoginHistoryIndex({ loginHistory }: { loginHistory: PaginatedData }) {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Riwayat Login" />
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
                <div className="flex flex-col gap-1">
                    <h1 className="text-2xl font-bold tracking-tight">Riwayat Login</h1>
                    <p className="text-muted-foreground text-sm">Riwayat masuk dan keluar pengguna</p>
                </div>

                <FlashMessages success={undefined} error={undefined} />

                {loginHistory.data.length > 0 ? (
                    <div className="glass-strong overflow-hidden rounded-xl">
                        <table className="w-full text-left text-sm">
                            <thead>
                                <tr className="bg-muted/30 border-b">
                                    <th className="text-muted-foreground px-4 py-3 font-semibold">User</th>
                                    <th className="text-muted-foreground px-4 py-3 font-semibold">IP Address</th>
                                    <th className="text-muted-foreground px-4 py-3 font-semibold">User Agent</th>
                                    <th className="text-muted-foreground px-4 py-3 font-semibold">Login</th>
                                    <th className="text-muted-foreground px-4 py-3 font-semibold">Logout</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loginHistory.data.map((entry) => (
                                    <tr key={entry.id} className="hover:bg-muted/20 transition-colors">
                                        <td className="px-4 py-3">{entry.user?.name ?? '-'}</td>
                                        <td className="text-muted-foreground px-4 py-3 font-mono text-xs">{entry.ip_address ?? '-'}</td>
                                        <td
                                            className="text-muted-foreground max-w-xs truncate px-4 py-3 text-xs"
                                            title={entry.user_agent ?? undefined}
                                        >
                                            {entry.user_agent ?? '-'}
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className="inline-flex items-center gap-1 text-xs text-green-600">
                                                <LogIn className="size-3" />
                                                {entry.login_at ?? '-'}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className="text-muted-foreground inline-flex items-center gap-1 text-xs">
                                                <LogOut className="size-3" />
                                                {entry.logout_at ?? '-'}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <EmptyState icon={LogIn} title="Belum ada riwayat login" description="Belum ada riwayat login yang tercatat." />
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
                                    className={`inline-flex h-8 w-8 items-center justify-center rounded-lg text-sm transition-all ${
                                        page === loginHistory.current_page ? 'bg-primary text-primary-foreground shadow-sm' : 'hover:bg-muted'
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
