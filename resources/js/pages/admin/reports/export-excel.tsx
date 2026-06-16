import FlashMessages from '@/components/flash-messages';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { useState } from 'react';
import { Head } from '@inertiajs/react';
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
    const [type, setType] = useState(initialType ?? 'archives');
    const [dateFrom, setDateFrom] = useState(initialFilters?.date_from ?? '');
    const [dateTo, setDateTo] = useState(initialFilters?.date_to ?? '');
    const [status, setStatus] = useState(initialFilters?.status ?? '');

    function submit(e: React.FormEvent) {
        e.preventDefault();
        const params = new URLSearchParams({ type });
        if (dateFrom) params.set('date_from', dateFrom);
        if (dateTo) params.set('date_to', dateTo);
        if (status) params.set('status', status);
        window.open(`/admin/reports/export-excel/download?${params}`, '_blank');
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
                                value={type}
                                onChange={(e) => setType(e.target.value)}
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
                                    value={dateFrom}
                                    onChange={(e) => setDateFrom(e.target.value)}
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
                                    value={dateTo}
                                    onChange={(e) => setDateTo(e.target.value)}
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
                                value={status}
                                onChange={(e) => setStatus(e.target.value)}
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
                            className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors"
                        >
                            <FileSpreadsheet className="size-4" />
                            Export Excel
                        </button>
                    </form>
                </div>
            </div>
        </AppLayout>
    );
}
