import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import ConfirmDialog from '@/components/confirm-dialog';
import { Trash2 } from 'lucide-react';
import { Icon } from '@iconify/react';
import { router } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import SimpleBar from 'simplebar-react';
import 'simplebar-react/dist/simplebar.min.css';

interface NotificationItem {
    id: string;
    type: string;
    message: string;
    action_url: string | null;
    icon: string;
    read_at: string | null;
    created_at: string;
    is_unread: boolean;
}

export default function Messages() {
    const [unreadCount, setUnreadCount] = useState(0);
    const [notifications, setNotifications] = useState<NotificationItem[]>([]);
    const [open, setOpen] = useState(false);
    const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

    function fetchNotifications() {
        fetch('/admin/notifications/unread')
            .then((res) => res.json())
            .then((data) => {
                setUnreadCount(data.unread_count);
                setNotifications(data.notifications);
            })
            .catch(() => {});
    }

    useEffect(() => {
        fetchNotifications();
    }, []);

    useEffect(() => {
        if (!open) return;
        const interval = setInterval(fetchNotifications, 60000);
        return () => clearInterval(interval);
    }, [open]);

    function confirmDelete() {
        if (deleteTarget === null) return;
        router.delete(`/admin/notifications/${deleteTarget}`, {
            preserveScroll: true,
            onFinish: () => {
                setDeleteTarget(null);
                fetchNotifications();
            },
        });
    }

    function handleClick(n: NotificationItem) {
        if (n.action_url) {
            setOpen(false);
            if (n.is_unread) {
                const match = document.cookie.match(/(?:^|;\s*)XSRF-TOKEN=([^;]*)/);
                if (match) {
                    const token = decodeURIComponent(match[1]);
                    fetch(`/admin/notifications/${n.id}/read`, {
                        method: 'POST',
                        keepalive: true,
                        headers: {
                            'X-XSRF-TOKEN': token,
                            'X-Requested-With': 'XMLHttpRequest',
                            'Accept': 'application/json',
                        },
                    }).catch(() => {});
                }
            }
            window.location.href = n.action_url;
            return;
        }
        if (n.is_unread) {
            router.post(`/admin/notifications/${n.id}/read`, undefined, {
                preserveState: true,
                preserveScroll: true,
                onSuccess: () => fetchNotifications(),
            });
        } else {
            setOpen(false);
        }
    }

    const iconMap: Record<string, string> = {
        archive: 'tabler:archive',
        borrow: 'tabler:book-2',
        disposal: 'tabler:trash',
        digitization: 'tabler:scan',
        disposition: 'tabler:arrow-right-left',
        mail: 'tabler:mail',
        vital_archive: 'tabler:shield-star',
    };

    return (
        <div className="group/menu relative px-4 sm:px-15">
            <DropdownMenu open={open} onOpenChange={setOpen}>
                <DropdownMenuTrigger asChild>
                    <div className="relative">
                        <span className="text-foreground dark:text-muted-foreground hover:text-primary dark:hover:text-primary hover:after:bg-lightprimary dark:hover:after:bg-lightprimary group-hover/menu:after:bg-lightprimary group-hover/menu:text-primary relative flex cursor-pointer items-center justify-center rounded-full after:absolute after:-top-1/2 after:h-10 after:w-10 after:rounded-full">
                            <Icon icon="tabler:bell-ringing" height={20} />
                        </span>
                        {unreadCount > 0 && (
                            <span className="bg-primary absolute -end-[6px] -top-[5px] flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-medium text-white">
                                {unreadCount > 9 ? '9+' : unreadCount}
                            </span>
                        )}
                    </div>
                </DropdownMenuTrigger>

                <DropdownMenuContent align="end" className="border-border w-screen rounded-sm border py-6 sm:w-[360px]">
                    <div className="flex items-center justify-between px-6">
                        <h3 className="mb-0 text-lg font-semibold">Notifikasi</h3>
                        {unreadCount > 0 && (
                            <span className="bg-primary/10 text-primary rounded-full px-2.5 py-0.5 text-xs font-medium">
                                {unreadCount} baru
                            </span>
                        )}
                    </div>

                    {notifications.length > 0 ? (
                        <SimpleBar className="mt-3 max-h-80">
                            {notifications.map((n) => (
                                <DropdownMenuItem
                                    key={n.id}
                                    className={`bg-hover group/link flex w-full cursor-pointer items-center gap-3 px-6 py-3 ${n.is_unread ? 'bg-primary/[0.02]' : ''}`}
                                    onClick={() => handleClick(n)}
                                >
                                    <span className={`flex size-8 shrink-0 items-center justify-center rounded-lg ${
                                        n.is_unread ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'
                                    }`}>
                                        <Icon icon={iconMap[n.icon] || 'tabler:bell'} width={16} />
                                    </span>
                                    <div className="min-w-0 flex-1">
                                        <p className={`truncate text-sm ${n.is_unread ? 'font-semibold' : ''}`}>
                                            {n.message}
                                        </p>
                                        <span className="text-muted-foreground block truncate text-xs">
                                            {n.created_at}
                                        </span>
                                    </div>
                                    <span
                                        role="button"
                                        tabIndex={0}
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setDeleteTarget(n.id);
                                        }}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter' || e.key === ' ') {
                                                e.stopPropagation();
                                                setDeleteTarget(n.id);
                                            }
                                        }}
                                        className="text-muted-foreground hover:bg-red-50 hover:text-red-600 rounded-md p-1 transition-colors"
                                        title="Hapus"
                                    >
                                        <Trash2 className="size-3.5" />
                                    </span>
                                    {n.is_unread && (
                                        <span className="bg-primary block size-2 shrink-0 rounded-full" />
                                    )}
                                </DropdownMenuItem>
                            ))}
                        </SimpleBar>
                    ) : (
                        <div className="flex flex-col items-center gap-2 py-10">
                            <Icon icon="tabler:bell-off" className="text-muted-foreground size-8" />
                            <p className="text-muted-foreground text-sm">Tidak ada notifikasi</p>
                        </div>
                    )}

                    <div className="px-6 pt-5">
                        <Button
                            variant="outline"
                            className="w-full"
                            onClick={() => {
                                setOpen(false);
                                router.visit('/admin/notifications');
                            }}
                        >
                            Lihat Semua Notifikasi
                        </Button>
                    </div>
                </DropdownMenuContent>
            </DropdownMenu>

            <ConfirmDialog
                open={deleteTarget !== null}
                onClose={() => setDeleteTarget(null)}
                onConfirm={confirmDelete}
                title="Hapus notifikasi"
                message="Notifikasi ini akan dihapus permanen. Tindakan ini tidak dapat dibatalkan."
                variant="danger"
                confirmLabel="Ya, hapus"
                cancelLabel="Batal"
            />
        </div>
    );
}
