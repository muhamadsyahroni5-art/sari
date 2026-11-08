import FlashMessages from '@/components/flash-messages';
import CardBox from '@/components/shared/CardBox';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Icon } from '@iconify/react';
import { Head, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { FileText, Save } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Laporan', href: '/admin/reports' },
    { title: 'Generate Laporan', href: '/admin/reports/generate' },
];

const reportTypes = [
    { value: 'archives', label: 'Laporan Arsip' },
    { value: 'digitizations', label: 'Laporan Alih Media' },
    { value: 'borrowings', label: 'Laporan Peminjaman' },
    { value: 'disposals', label: 'Laporan Penyusutan' },
];

interface Template {
    id: number;
    name: string;
    report_type: string;
    parameters: Record<string, string> | null;
}

const typeIcons: Record<string, string> = {
    archives: 'solar:document-linear',
    digitizations: 'solar:monitor-linear',
    borrowings: 'solar:book-linear',
    disposals: 'solar:trash-bin-trash-linear',
};

export default function GenerateReport({ type: initialType, templates }: { type?: string; templates: Template[] }) {
    const { props } = usePage();
    const flash = props.flash as Record<string, string> | undefined;
    const [type, setType] = useState(initialType ?? 'archives');
    const [format, setFormat] = useState<'pdf' | 'excel'>('pdf');
    const [dateFrom, setDateFrom] = useState('');
    const [dateTo, setDateTo] = useState('');
    const [status, setStatus] = useState('');
    const [saveTitle, setSaveTitle] = useState('');
    const [saveReport, setSaveReport] = useState(false);
    const [loading, setLoading] = useState(false);

    function submit(e: React.FormEvent) {
        e.preventDefault();
        setLoading(true);

        const params = new URLSearchParams({ type, format });
        if (dateFrom) params.set('date_from', dateFrom);
        if (dateTo) params.set('date_to', dateTo);
        if (status) params.set('status', status);
        if (saveReport && saveTitle.trim()) {
            params.set('save', '1');
            params.set('title', saveTitle.trim());
        }

        const route = format === 'pdf' ? '/admin/reports/export-pdf/download' : '/admin/reports/export-excel/download';

        window.open(`${route}?${params}`, '_blank');
        setLoading(false);
    }

    const filteredTemplates = templates.filter((t) => t.report_type === type);

    function applyTemplate(t: Template) {
        setType(t.report_type);
        if (t.parameters) {
            if (t.parameters.date_from) setDateFrom(t.parameters.date_from);
            if (t.parameters.date_to) setDateTo(t.parameters.date_to);
            if (t.parameters.status) setStatus(t.parameters.status);
        }
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Generate Laporan" />
            <div className="flex flex-col gap-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="card-title">Generate Laporan</h1>
                        <p className="text-muted-foreground mt-1 text-xs">Buat laporan baru dalam format PDF atau Excel dengan filter yang diinginkan</p>
                    </div>
                </div>

                <FlashMessages success={flash?.success} error={flash?.error} />

                <div className="grid grid-cols-12 gap-6">
                    <div className="col-span-12 lg:col-span-8">
                        <CardBox title="Parameter Laporan">
                            <form onSubmit={submit} className="p-6">
                                <div className="grid gap-6 sm:grid-cols-2">
                                    <div className="space-y-2">
                                        <label htmlFor="type" className="text-sm font-medium">Jenis Laporan</label>
                                        <select id="type" value={type} onChange={(e) => setType(e.target.value)}
                                            className="border-input bg-background ring-offset-background focus-visible:ring-ring flex h-10 w-full rounded-md border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none">
                                            {reportTypes.map((rt) => (
                                                <option key={rt.value} value={rt.value}>{rt.label}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium">Format</label>
                                        <div className="grid grid-cols-2 gap-2">
                                            <button type="button" onClick={() => setFormat('pdf')}
                                                className={`flex items-center justify-center gap-2 rounded-md border px-4 py-2 text-sm font-medium transition-all ${
                                                    format === 'pdf'
                                                        ? 'bg-primary text-primary-foreground border-primary shadow-sm'
                                                        : 'border-ld text-muted-foreground hover:bg-muted/20'
                                                }`}>
                                                <Icon icon="solar:file-text-linear" className="size-4" />
                                                PDF
                                            </button>
                                            <button type="button" onClick={() => setFormat('excel')}
                                                className={`flex items-center justify-center gap-2 rounded-md border px-4 py-2 text-sm font-medium transition-all ${
                                                    format === 'excel'
                                                        ? 'bg-primary text-primary-foreground border-primary shadow-sm'
                                                        : 'border-ld text-muted-foreground hover:bg-muted/20'
                                                }`}>
                                                <Icon icon="solar:export-linear" className="size-4" />
                                                Excel
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-6 grid gap-6 sm:grid-cols-2">
                                    <div className="space-y-2">
                                        <label htmlFor="date_from" className="text-sm font-medium">Tanggal Awal</label>
                                        <div className="relative">
                                            <input id="date_from" type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)}
                                                className="border-input bg-background ring-offset-background focus-visible:ring-ring flex h-10 w-full rounded-md border py-2 pr-9 pl-3 text-sm focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none" />
                                            <Icon icon="solar:calendar-linear" className="text-muted-foreground pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2" />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label htmlFor="date_to" className="text-sm font-medium">Tanggal Akhir</label>
                                        <div className="relative">
                                            <input id="date_to" type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)}
                                                className="border-input bg-background ring-offset-background focus-visible:ring-ring flex h-10 w-full rounded-md border py-2 pr-9 pl-3 text-sm focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none" />
                                            <Icon icon="solar:calendar-linear" className="text-muted-foreground pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2" />
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-6 space-y-2">
                                    <label htmlFor="status" className="text-sm font-medium">Filter Status</label>
                                    <select id="status" value={status} onChange={(e) => setStatus(e.target.value)}
                                        className="border-input bg-background ring-offset-background focus-visible:ring-ring flex h-10 w-full rounded-md border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none">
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

                                <div className="mt-6 flex items-center gap-3 rounded-lg border border-ld p-4">
                                    <input type="checkbox" id="save_report" checked={saveReport} onChange={(e) => setSaveReport(e.target.checked)}
                                        className="border-input size-4 rounded" />
                                    <div className="flex-1">
                                        <label htmlFor="save_report" className="text-sm font-medium cursor-pointer">Simpan laporan</label>
                                        <p className="text-muted-foreground text-xs">Laporan akan tersimpan dan bisa di-download ulang</p>
                                    </div>
                                </div>

                                {saveReport && (
                                    <div className="mt-4 space-y-2">
                                        <label htmlFor="title" className="text-sm font-medium">Judul Laporan</label>
                                        <input id="title" type="text" value={saveTitle} onChange={(e) => setSaveTitle(e.target.value)}
                                            placeholder="Contoh: Laporan Arsip Juni 2026"
                                            className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex h-10 w-full rounded-md border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                            required={saveReport} />
                                    </div>
                                )}

                                <div className="mt-6">
                                    <button type="submit" disabled={loading}
                                        className="bg-primary text-primary-foreground hover:bg-primary-emphasis inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-all disabled:opacity-50">
                                        <FileText className="size-4" />
                                        {loading ? 'Memproses...' : `Export ${format.toUpperCase()}`}
                                        {saveReport && <Save className="size-4" />}
                                    </button>
                                </div>
                            </form>
                        </CardBox>
                    </div>

                    <div className="col-span-12 lg:col-span-4 space-y-6">
                        <CardBox title="Template Tersimpan">
                            {filteredTemplates.length > 0 ? (
                                <div className="divide-ld divide-y">
                                    {filteredTemplates.map((t) => (
                                        <button key={t.id} onClick={() => applyTemplate(t)}
                                            className="hover:bg-muted/20 flex w-full items-center gap-3 px-6 py-3.5 text-left text-sm transition-colors">
                                            <Icon icon={typeIcons[t.report_type] ?? 'solar:document-linear'} className="size-4 shrink-0 text-primary" />
                                            <span className="font-medium">{t.name}</span>
                                        </button>
                                    ))}
                                </div>
                            ) : (
                                <div className="p-6 text-center text-sm text-muted-foreground">
                                    <p>Tidak ada template untuk jenis laporan ini.</p>
                                    <p className="mt-1">Simpan filter favorit Anda sebagai template.</p>
                                </div>
                            )}
                        </CardBox>

                        <CardBox title="Informasi">
                            <div className="space-y-3 p-6 text-sm text-muted-foreground">
                                <div className="flex items-start gap-2">
                                    <Icon icon="solar:info-circle-linear" className="mt-0.5 size-4 shrink-0 text-info" />
                                    <p>PDF akan dibuka di tab baru. Simpan (Ctrl+S) untuk menyimpan file.</p>
                                </div>
                                <div className="flex items-start gap-2">
                                    <Icon icon="solar:info-circle-linear" className="mt-0.5 size-4 shrink-0 text-success" />
                                    <p>Excel akan langsung ter-download otomatis.</p>
                                </div>
                                <div className="flex items-start gap-2">
                                    <Icon icon="solar:info-circle-linear" className="mt-0.5 size-4 shrink-0 text-warning" />
                                    <p>Centang "Simpan laporan" untuk menyimpan ke daftar laporan tersimpan dan bisa di-download kapan saja.</p>
                                </div>
                            </div>
                        </CardBox>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
