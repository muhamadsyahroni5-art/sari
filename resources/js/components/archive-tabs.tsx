import { Link, usePage } from '@inertiajs/react';

const tabs = [
    { label: 'Semua Arsip', path: '/admin/archives' },
    { label: 'Arsip Aktif', path: '/admin/archives/aktif' },
    { label: 'Arsip Inaktif', path: '/admin/archives/inaktif' },
    { label: 'Arsip Vital', path: '/admin/archives', status: 'vital' },
    { label: 'Permanen', path: '/admin/archives', status: 'permanent' },
    { label: 'Konsep', path: '/admin/archives', status: 'draft' },
    { label: 'Verifikasi', path: '/admin/archives', status: 'verification' },
];

export default function ArchiveTabs() {
    const { url } = usePage();
    const [path, query = ''] = url.split('?');
    const status = new URLSearchParams(query).get('status');

    return (
        <div className="bg-muted flex w-fit flex-wrap gap-1 rounded-lg p-1">
            {tabs.map((tab) => {
                const active = tab.status ? path === '/admin/archives' && status === tab.status : path === tab.path && !status;

                return (
                    <Link
                        key={tab.label}
                        href={tab.status ? `${tab.path}?status=${tab.status}` : tab.path}
                        className={`rounded-md px-4 py-2 text-sm font-medium transition-all ${
                            active ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
                        }`}
                    >
                        {tab.label}
                    </Link>
                );
            })}
        </div>
    );
}
