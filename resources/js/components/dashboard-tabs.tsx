import { type SharedData } from '@/types';
import { Link, usePage } from '@inertiajs/react';

const dashboardTabs = [
    { title: 'Utama', url: '/admin/dashboard', perm: 'dashboard.view' },
    { title: 'Arsip', url: '/admin/dashboard/arsip', perm: 'dashboard.analytics' },
    { title: 'Pimpinan', url: '/admin/dashboard/pimpinan', perm: 'dashboard.executive' },
    { title: 'Surat', url: '/admin/dashboard/surat', perm: 'incoming_letters.view' },
];

export default function DashboardTabs() {
    const { props, url } = usePage<SharedData>();
    const permissions = props.auth.permissions ?? [];
    const visibleTabs = dashboardTabs.filter((tab) => permissions.includes(tab.perm));

    if (visibleTabs.length < 2) {
        return null;
    }

    return (
        <div className="bg-muted flex w-fit flex-wrap gap-1 rounded-lg p-1">
            {visibleTabs.map((tab) => (
                <Link
                    key={tab.url}
                    href={tab.url}
                    className={`rounded-md px-4 py-2 text-sm font-medium transition-all ${
                        url === tab.url ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
                    }`}
                >
                    {tab.title}
                </Link>
            ))}
        </div>
    );
}
