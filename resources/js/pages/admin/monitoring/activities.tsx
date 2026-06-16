import EmptyState from '@/components/empty-state';
import FlashMessages from '@/components/flash-messages';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { Activity } from 'lucide-react';
import { formatDateTime } from '@/lib/utils';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Monitoring', href: '/admin/monitoring/activities' },
    { title: 'Aktivitas User', href: '/admin/monitoring/activities' },
];

interface User {
    name: string;
}

interface ActivityItem {
    id: number;
    user: User | null;
    action: string;
    module: string;
    description: string | null;
    created_at: string;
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
};

export default function ActivitiesIndex({ activities }: { activities: PaginatedData }) {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Aktivitas User" />
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
                <div className="flex flex-col gap-1">
                    <h1 className="text-2xl font-bold tracking-tight">Aktivitas User</h1>
                    <p className="text-muted-foreground text-sm">Pantau aktivitas pengguna</p>
                </div>

                <FlashMessages success={undefined} error={undefined} />

                {activities.data.length > 0 ? (
                    <div className="glass-strong overflow-hidden rounded-xl">
                        <table className="w-full text-left text-sm">
                            <thead>
                                <tr className="bg-muted/30 border-b">
                                    <th className="text-muted-foreground px-4 py-3 font-semibold">User</th>
                                    <th className="text-muted-foreground px-4 py-3 font-semibold">Aksi</th>
                                    <th className="text-muted-foreground px-4 py-3 font-semibold">Modul</th>
                                    <th className="text-muted-foreground px-4 py-3 font-semibold">Deskripsi</th>
                                    <th className="text-muted-foreground px-4 py-3 font-semibold">Waktu</th>
                                </tr>
                            </thead>
                            <tbody>
                                {activities.data.map((activity) => (
                                    <tr key={activity.id} className="hover:bg-muted/20 transition-colors">
                                        <td className="px-4 py-3">{activity.user?.name ?? '-'}</td>
                                        <td className="px-4 py-3">
                                            <span
                                                className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${actionColors[activity.action] ?? 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300'}`}
                                            >
                                                {activity.action}
                                            </span>
                                        </td>
                                        <td className="text-muted-foreground px-4 py-3">{activity.module}</td>
                                        <td className="max-w-xs truncate px-4 py-3">{activity.description ?? '-'}</td>
                                        <td className="text-muted-foreground px-4 py-3 text-xs">{formatDateTime(activity.created_at)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <EmptyState icon={Activity} title="Belum ada aktivitas" description="Belum ada aktivitas pengguna yang tercatat." />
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
                                    className={`inline-flex h-8 w-8 items-center justify-center rounded-lg text-sm transition-all ${
                                        page === activities.current_page ? 'bg-primary text-primary-foreground shadow-sm' : 'hover:bg-muted'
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
