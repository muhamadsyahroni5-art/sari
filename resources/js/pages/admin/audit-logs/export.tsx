import FlashMessages from '@/components/flash-messages';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, useForm } from '@inertiajs/react';
import { Download, ScrollText } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Monitoring', href: '/admin/audit-logs' },
    { title: 'Export Audit Trail', href: '/admin/audit-logs/export' },
];

const modules = ['Archives', 'Digitizations', 'Dispositions', 'IncomingLetters', 'OutgoingLetters', 'Borrows', 'Disposals', 'Users', 'Settings'];

export default function AuditLogsExport() {
    const { data, setData, post, processing } = useForm({
        date_from: '',
        date_to: '',
        module: '',
    });

    function submit(e: React.FormEvent) {
        e.preventDefault();
        post('/admin/audit-logs/export');
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Export Audit Trail" />
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
                <div className="flex flex-col gap-1">
                    <h1 className="text-2xl font-bold tracking-tight">Export Audit Trail</h1>
                    <p className="text-muted-foreground text-sm">Export data audit trail ke file</p>
                </div>

                <FlashMessages success={undefined} error={undefined} />

                <div className="max-w-2xl">
                    <form onSubmit={submit} className="space-y-6">
                        <div className="glass-strong space-y-6 rounded-xl p-6">
                            <div className="flex items-center gap-2 text-lg font-semibold">
                                <ScrollText className="size-5" />
                                Filter Export
                            </div>

                            <div className="grid gap-6 sm:grid-cols-2">
                                <div className="space-y-2">
                                    <label htmlFor="date_from" className="text-sm font-medium">
                                        Tanggal Awal
                                    </label>
                                    <input
                                        id="date_from"
                                        type="date"
                                        value={data.date_from}
                                        onChange={(e) => setData('date_from', e.target.value)}
                                        className="border-input bg-background ring-offset-background focus-visible:ring-ring flex h-10 w-full rounded-lg border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label htmlFor="date_to" className="text-sm font-medium">
                                        Tanggal Akhir
                                    </label>
                                    <input
                                        id="date_to"
                                        type="date"
                                        value={data.date_to}
                                        onChange={(e) => setData('date_to', e.target.value)}
                                        className="border-input bg-background ring-offset-background focus-visible:ring-ring flex h-10 w-full rounded-lg border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label htmlFor="module" className="text-sm font-medium">
                                    Modul
                                </label>
                                <select
                                    id="module"
                                    value={data.module}
                                    onChange={(e) => setData('module', e.target.value)}
                                    className="border-input bg-background ring-offset-background focus-visible:ring-ring flex h-10 w-full rounded-lg border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                >
                                    <option value="">Semua Modul</option>
                                    {modules.map((m) => (
                                        <option key={m} value={m}>
                                            {m}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={processing}
                            className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all active:scale-95 disabled:opacity-50"
                        >
                            <Download className="size-4" />
                            {processing ? 'Memproses...' : 'Export'}
                        </button>
                    </form>
                </div>
            </div>
        </AppLayout>
    );
}
