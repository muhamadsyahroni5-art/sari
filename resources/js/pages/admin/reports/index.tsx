import EmptyState from '@/components/empty-state';
import FlashMessages from '@/components/flash-messages';
import CardBox from '@/components/shared/CardBox';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Icon } from '@iconify/react';
import { Head, Link, usePage } from '@inertiajs/react';
import { BarChart3, FileText } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Laporan', href: '/admin/reports' },
];

interface Stat {
    total_reports: number;
    reports_this_month: number;
    total_downloads: number;
    active_schedules: number;
    total_templates: number;
}

interface RecentReport {
    id: number;
    title: string;
    type: string;
    format: string;
    file_size: string | number;
    created_at: string;
    downloaded_count: number;
}

interface ReportType {
    type: string;
    label: string;
    count: number;
}

const statCards = [
    { key: 'total_reports' as const, label: 'Total Laporan', icon: 'solar:document-text-linear', bg: 'from-primary/20 to-primary/5', text: 'text-primary', border: 'border-primary/20' },
    { key: 'reports_this_month' as const, label: 'Bulan Ini', icon: 'solar:calendar-linear', bg: 'from-info/20 to-info/5', text: 'text-info', border: 'border-info/20' },
    { key: 'total_downloads' as const, label: 'Total Download', icon: 'solar:download-linear', bg: 'from-success/20 to-success/5', text: 'text-success', border: 'border-success/20' },
    { key: 'active_schedules' as const, label: 'Jadwal Aktif', icon: 'solar:clock-linear', bg: 'from-warning/20 to-warning/5', text: 'text-warning', border: 'border-warning/20' },
    { key: 'total_templates' as const, label: 'Template', icon: 'solar:copy-linear', bg: 'from-secondary/20 to-secondary/5', text: 'text-secondary', border: 'border-secondary/20' },
];

const typeIcons: Record<string, string> = {
    archives: 'solar:archive-linear',
    digitizations: 'solar:monitor-linear',
    borrowings: 'solar:book-linear',
    disposals: 'solar:trash-bin-trash-linear',
    'incoming-letters': 'solar:letter-linear',
    'outgoing-letters': 'solar:send-square-linear',
};

const typeLinks: Record<string, string> = {
    archives: '/admin/reports/archives',
    digitizations: '/admin/reports/digitizations',
    borrowings: '/admin/reports/borrowings',
    disposals: '/admin/reports/disposals',
};

const typeBg: Record<string, string> = {
    archives: 'from-primary/20 to-primary/5',
    digitizations: 'from-info/20 to-info/5',
    borrowings: 'from-success/20 to-success/5',
    disposals: 'from-error/20 to-error/5',
    'incoming-letters': 'from-warning/20 to-warning/5',
    'outgoing-letters': 'from-primary/20 to-primary/5',
};

export default function ReportsIndex({ stats, recent_reports, report_types }: { stats: Stat; recent_reports: RecentReport[]; report_types: ReportType[] }) {
    const { props } = usePage();
    const flash = props.flash as Record<string, string> | undefined;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Laporan & Export" />
            <div className="flex flex-col gap-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="card-title">Laporan & Export</h1>
                        <p className="text-muted-foreground mt-1 text-xs">Kelola dan generate laporan arsip, alih media, peminjaman, dan penyusutan</p>
                    </div>
                    <Link
                        href="/admin/reports/generate"
                        className="bg-primary text-primary-foreground hover:bg-primary-emphasis inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-all"
                    >
                        <Icon icon="solar:file-text-linear" className="size-4" />
                        Generate Baru
                    </Link>
                </div>

                <FlashMessages success={flash?.success} error={flash?.error} />

                <div className="grid gap-[30px] sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
                    {statCards.map((item) => {
                        const value = stats[item.key];
                        return (
                            <div
                                key={item.key}
                                className={`relative overflow-hidden border shadow-none ${item.border} bg-card group w-full cursor-default rounded-lg p-[30px] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md`}
                            >
                                <div className={`${item.bg} absolute -top-6 -right-6 size-20 rounded-full bg-gradient-to-br opacity-30 transition-opacity group-hover:opacity-50`} />
                                <div className="relative z-10 flex items-center gap-4">
                                    <span className={`flex size-12 items-center justify-center rounded-lg bg-gradient-to-br ${item.bg}`}>
                                        <Icon icon={item.icon} className={`size-6 ${item.text}`} />
                                    </span>
                                    <div className="group">
                                        <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">{item.label}</p>
                                        <p className="mt-1 origin-left text-2xl font-bold tracking-tight transition-all duration-300 group-hover:scale-105">{value}</p>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>

                <div className="grid grid-cols-12 gap-6">
                    <div className="col-span-12 lg:col-span-4">
                        <CardBox title="Laporan Cepat">
                            <div className="divide-ld divide-y">
                                {report_types.map((rt) => {
                                    const link = typeLinks[rt.type];
                                    if (!link) return null;
                                    return (
                                        <Link
                                            key={rt.type}
                                            href={link}
                                            className="hover:bg-muted/20 flex items-center justify-between px-6 py-3.5 transition-colors"
                                        >
                                            <div className="flex items-center gap-3">
                                                <span className={`flex size-9 items-center justify-center rounded-lg bg-gradient-to-br ${typeBg[rt.type] ?? 'from-primary/20 to-primary/5'}`}>
                                                    <Icon icon={typeIcons[rt.type] ?? 'solar:document-linear'} className={`size-4 ${rt.type === 'archives' ? 'text-primary' : rt.type === 'digitizations' ? 'text-info' : rt.type === 'borrowings' ? 'text-success' : rt.type === 'disposals' ? 'text-error' : 'text-warning'}`} />
                                                </span>
                                                <span className="text-sm font-medium">{rt.label}</span>
                                            </div>
                                            <span className="text-muted-foreground text-xs">{rt.count} tersimpan</span>
                                        </Link>
                                    );
                                })}
                            </div>
                            <div className="border-ld border-t px-6 py-4">
                                <Link href="/admin/reports/generate" className="text-primary hover:text-primary/80 inline-flex items-center gap-2 text-sm font-medium">
                                    <FileText className="size-4" />
                                    Export PDF / Excel
                                </Link>
                            </div>
                        </CardBox>
                    </div>

                    <div className="col-span-12 lg:col-span-8">
                        <CardBox
                            title="Laporan Terbaru"
                            subtitle="10 laporan terakhir yang Anda generate"
                            headerAction={
                                <Link href="/admin/reports/saved" className="text-primary text-sm font-medium hover:underline">Lihat Semua</Link>
                            }
                        >
                            {recent_reports.length > 0 ? (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-sm">
                                        <thead>
                                            <tr className="border-ld border-b">
                                                <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Judul</th>
                                                <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Tipe</th>
                                                <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Format</th>
                                                <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Ukuran</th>
                                                <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Tanggal</th>
                                                <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Download</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-ld divide-y">
                                            {recent_reports.map((r) => (
                                                <tr key={r.id} className="hover:bg-muted/20 transition-colors">
                                                    <td className="px-6 py-3.5 font-medium">{r.title}</td>
                                                    <td className="px-6 py-3.5 capitalize">{r.type.replace('-', ' ')}</td>
                                                    <td className="px-6 py-3.5">
                                                        <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                                                            r.format === 'pdf' ? 'bg-lighterror text-error-emphasis' : 'bg-lightsuccess text-success-emphasis'
                                                        }`}>
                                                            {r.format.toUpperCase()}
                                                        </span>
                                                    </td>
                                                    <td className="text-muted-foreground px-6 py-3.5">{r.file_size}</td>
                                                    <td className="text-muted-foreground px-6 py-3.5">{r.created_at}</td>
                                                    <td className="px-6 py-3.5">{r.downloaded_count}x</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <div className="p-6">
                                    <EmptyState icon={BarChart3} title="Belum ada laporan" description="Generate laporan pertama Anda untuk mulai melihat data di sini." />
                                </div>
                            )}
                        </CardBox>
                    </div>
                </div>

                <div className="grid grid-cols-12 gap-6">
                    <div className="col-span-12 lg:col-span-6">
                        <CardBox title="Akses Cepat">
                            <div className="grid grid-cols-2 gap-3 p-6">
                                <Link href="/admin/reports/saved" className="border-ld hover:bg-muted/20 flex items-center gap-3 rounded-lg border p-4 transition-colors">
                                    <span className="flex size-10 items-center justify-center rounded-lg bg-gradient-to-br from-primary/20 to-primary/5">
                                        <Icon icon="solar:archive-down-linear" className="size-5 text-primary" />
                                    </span>
                                    <div>
                                        <p className="text-sm font-medium">Laporan Tersimpan</p>
                                        <p className="text-muted-foreground text-xs">Lihat & download ulang</p>
                                    </div>
                                </Link>
                                <Link href="/admin/reports/schedules" className="border-ld hover:bg-muted/20 flex items-center gap-3 rounded-lg border p-4 transition-colors">
                                    <span className="flex size-10 items-center justify-center rounded-lg bg-gradient-to-br from-info/20 to-info/5">
                                        <Icon icon="solar:calendar-linear" className="size-5 text-info" />
                                    </span>
                                    <div>
                                        <p className="text-sm font-medium">Jadwal Laporan</p>
                                        <p className="text-muted-foreground text-xs">Atur jadwal otomatis</p>
                                    </div>
                                </Link>
                                <Link href="/admin/reports/templates" className="border-ld hover:bg-muted/20 flex items-center gap-3 rounded-lg border p-4 transition-colors">
                                    <span className="flex size-10 items-center justify-center rounded-lg bg-gradient-to-br from-warning/20 to-warning/5">
                                        <Icon icon="solar:copy-linear" className="size-5 text-warning" />
                                    </span>
                                    <div>
                                        <p className="text-sm font-medium">Template</p>
                                        <p className="text-muted-foreground text-xs">Simpan filter favorit</p>
                                    </div>
                                </Link>
                                <Link href="/admin/reports/generate" className="border-ld hover:bg-muted/20 flex items-center gap-3 rounded-lg border p-4 transition-colors">
                                    <span className="flex size-10 items-center justify-center rounded-lg bg-gradient-to-br from-success/20 to-success/5">
                                        <Icon icon="solar:file-text-linear" className="size-5 text-success" />
                                    </span>
                                    <div>
                                        <p className="text-sm font-medium">Generate Baru</p>
                                        <p className="text-muted-foreground text-xs">Buat laporan baru</p>
                                    </div>
                                </Link>
                            </div>
                        </CardBox>
                    </div>

                    <div className="col-span-12 lg:col-span-6">
                        <CardBox title="Ringkasan Laporan">
                            <div className="grid grid-cols-2 gap-3 p-6">
                                {report_types.slice(0, 4).map((rt) => {
                                    const link = typeLinks[rt.type];
                                    if (!link) return null;
                                    return (
                                        <Link key={rt.type} href={link} className="border-ld hover:bg-muted/20 flex items-center gap-3 rounded-lg border p-4 transition-colors">
                                            <span className={`flex size-10 items-center justify-center rounded-lg bg-gradient-to-br ${typeBg[rt.type] ?? 'from-primary/20 to-primary/5'}`}>
                                                <Icon icon={typeIcons[rt.type] ?? 'solar:document-linear'} className={`size-5 ${
                                                    rt.type === 'archives' ? 'text-primary' : rt.type === 'digitizations' ? 'text-info' : rt.type === 'borrowings' ? 'text-success' : 'text-error'
                                                }`} />
                                            </span>
                                            <div>
                                                <p className="text-sm font-medium">{rt.label}</p>
                                                <p className="text-muted-foreground text-xs">Lihat statistik status</p>
                                            </div>
                                        </Link>
                                    );
                                })}
                            </div>
                        </CardBox>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
