import { Link } from '@inertiajs/react';
import type { LucideIcon } from 'lucide-react';
import { Inbox } from 'lucide-react';

interface EmptyStateProps {
    icon?: LucideIcon;
    title?: string;
    description?: string;
    actionLabel?: string;
    actionHref?: string;
}

export default function EmptyState({
    icon: Icon = Inbox,
    title = 'Belum ada data',
    description = 'Belum ada data yang tersedia. Tambahkan data baru untuk memulai.',
    actionLabel,
    actionHref,
}: EmptyStateProps) {
    return (
        <div className="flex flex-col items-center justify-center py-16">
            <div className="bg-muted/50 mb-4 flex size-16 items-center justify-center rounded-2xl">
                <Icon className="text-muted-foreground/60 size-8" />
            </div>
            <h3 className="mb-1 text-base font-semibold">{title}</h3>
            <p className="text-muted-foreground mb-6 max-w-xs text-center text-sm">{description}</p>
            {actionLabel && actionHref && (
                <Link
                    href={actionHref}
                    className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all active:scale-95"
                >
                    {actionLabel}
                </Link>
            )}
        </div>
    );
}
