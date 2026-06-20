import EmptyState from '@/components/empty-state';
import FlashMessages from '@/components/flash-messages';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { Bell, CheckCheck, Mail, MailOpen } from 'lucide-react';
import { formatDateTime } from '@/lib/utils';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Notifikasi', href: '/admin/notifications' }];

interface NotificationItem {
    id: string;
    type: string;
    data: { message: string; action_url?: string; [key: string]: unknown };
    read_at: string | null;
    created_at: string;
}

interface PaginatedData {
    data: NotificationItem[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number;
    to: number;
}

export default function NotificationsIndex({ notifications }: { notifications: PaginatedData }) {
    function handleMarkAsRead(id: string) {
        router.post(`/admin/notifications/${id}/read`);
    }

    function handleMarkAllAsRead() {
        router.post('/admin/notifications/read-all');
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Notifikasi" />
            <div className="flex flex-col gap-6">
                <div className="flex flex-col gap-1">
                    <h1 className="card-title">Notifikasi</h1>
                    <p className="text-muted-foreground mt-1 text-xs">Pemberitahuan dan informasi sistem</p>
                </div>

                <FlashMessages success={undefined} error={undefined} />

                <div className="flex items-center justify-between">
                    <div />
                    {notifications.data.length > 0 && (
                        <button
                            onClick={handleMarkAllAsRead}
                            className="hover:bg-lightprimary inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-colors"
                        >
                            <CheckCheck className="size-4" />
                            Tandai Semua Dibaca
                        </button>
                    )}
                </div>

                {notifications.data.length > 0 ? (
                    <div className="space-y-3">
                        {notifications.data.map((notif) => (
                            <div
                                key={notif.id}
                                onClick={() => {
                                    if (notif.data.action_url) {
                                        router.visit(notif.data.action_url);
                                    }
                                }}
                                className={`border-ld bg-card flex w-full items-start gap-4 rounded-lg border p-4 shadow-none transition-colors ${
                                    notif.read_at ? '' : 'border-primary/20'
                                } ${notif.data.action_url ? 'cursor-pointer hover:bg-muted/30' : ''}`}
                            >
                                <div className="mt-1 shrink-0">
                                    {notif.read_at ? <MailOpen className="text-muted-foreground size-5" /> : <Mail className="text-primary size-5" />}
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className="text-sm font-medium">{notif.data.message}</p>
                                    <p className="text-muted-foreground mt-1 text-xs">{formatDateTime(notif.created_at)}</p>
                                </div>
                                <div className="flex shrink-0 items-center gap-2">
                                    {!notif.read_at && (
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleMarkAsRead(notif.id);
                                            }}
                                            className="hover:bg-lightprimary inline-flex items-center gap-1 rounded-md px-3 py-1.5 text-xs font-medium transition-colors"
                                        >
                                            <CheckCheck className="size-3" />
                                            Tandai Dibaca
                                        </button>
                                    )}
                                    <span
                                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                                            notif.read_at ? 'text-muted-foreground bg-muted' : 'text-primary bg-primary/10'
                                        }`}
                                    >
                                        <Bell className="size-3" />
                                        {notif.read_at ? 'Dibaca' : 'Baru'}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <EmptyState icon={Bell} title="Tidak ada notifikasi" description="Tidak ada notifikasi yang tersedia saat ini." />
                )}

                {notifications.last_page > 1 && (
                    <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">
                            Menampilkan {notifications.from}-{notifications.to} dari {notifications.total}
                        </span>
                        <div className="flex gap-2">
                            {Array.from({ length: notifications.last_page }, (_, i) => i + 1).map((page) => (
                                <Link
                                    key={page}
                                    href={`/admin/notifications?page=${page}`}
                                    className={`inline-flex h-8 w-8 items-center justify-center rounded-md text-sm transition-all ${
                                        page === notifications.current_page ? 'bg-primary text-primary-foreground' : 'hover:bg-muted'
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
