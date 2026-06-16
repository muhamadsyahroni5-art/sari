import FlashMessages from '@/components/flash-messages';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, useForm } from '@inertiajs/react';
import { FileSpreadsheet } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Laporan', href: '/admin/reports' },
    { title: 'Export Excel', href: '/admin/reports/export-excel' },
];

const reportTypes = [
    { value: 'archives', label: 'Laporan Arsip' },
    { value: 'digitizations', label: 'Laporan Alih Media' },
    { value: 'borrowings', label: 'Laporan Peminjaman' },
    { value: 'disposals', label: 'Laporan Penyusutan' },
    { value: 'incoming-letters', label: 'Laporan Surat Masuk' },
    { value: 'outgoing-letters', label: 'Laporan Surat Keluar' },
];

export default function ExportExcel({ type: initialType, filters: initialFilters }: { type?: string; filters?: Record<string, string> }) {
    const { data, setData, post, processing } = useForm({
        type: initialType ?? 'archives',
        date_from: initialFilters?.date_from ?? '',
        date_to: initialFilters?.date_to ?? '',
        status: initialFilters?.status ?? '',
    });

    function submit(e: React.FormEvent) {
        e.preventDefault();
        post('/admin/reports/export-excel');
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Export Excel" />
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
                <h1 className="text-xl font-bold">Export Excel</h1>

                <FlashMessages success={undefined} error={undefined} />

                <div className="max-w-2xl">
                    <form onSubmit={submit} className="space-y-6 rounded-xl border p-6">
                        <div className="space-y-2">
                            <label htmlFor="type" className="text-sm font-medium">
                                Jenis Laporan
                            </label>
                            <select
                                id="type"
                                value={data.type}
                                onChange={(e) => setData('type', e.target.value)}
                                className="border-input bg-background ring-offset-background focus-visible:ring-ring flex h-10 w-full rounded-md border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                            >
                                {reportTypes.map((rt) => (
                                    <option key={rt.value} value={rt.value}>
                                        {rt.label}
                                    </option>
                                ))}
                            </select>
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
                                    className="border-input bg-background ring-offset-background focus-visible:ring-ring flex h-10 w-full rounded-md border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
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
                                    className="border-input bg-background ring-offset-background focus-visible:ring-ring flex h-10 w-full rounded-md border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label htmlFor="status" className="text-sm font-medium">
                                Filter Status
                            </label>
                            <select
                                id="status"
                                value={data.status}
                                onChange={(e) => setData('status', e.target.value)}
                                className="border-input bg-background ring-offset-background focus-visible:ring-ring flex h-10 w-full rounded-md border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                            >
                                <option value="">Semua Status</option>
                                <option value="aktif">Aktif</option>
                                <option value="inaktif">Inaktif</option>
                                <option value="vital">Vital</option>
                                <option value="permanen">Permanen</option>
                                <option value="diproses">Diproses</option>
                                <option value="selesai">Selesai</option>
                                <option value="ditolak">Ditolak</option>
                            </select>
                        </div>

                        <button
                            type="submit"
                            disabled={processing}
                            className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors disabled:opacity-50"
                        >
                            <FileSpreadsheet className="size-4" />
                            {processing ? 'Memproses...' : 'Export Excel'}
                        </button>
                    </form>
                </div>
            </div>
        </AppLayout>
    );
}
