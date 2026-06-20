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

const statCards = [
    { key: 'total_reports' as const, label: 'Total Laporan', icon: 'solar:document-text-linear', bg: 'from-primary/20 to-primary/5', text: 'text-primary', border: 'border-primary/20' },
    { key: 'reports_this_month' as const, label: 'Bulan Ini', icon: 'solar:calendar-linear', bg: 'from-info/20 to-info/5', text: 'text-info', border: 'border-info/20' },
    { key: 'total_downloads' as const, label: 'Total Download', icon: 'solar:download-linear', bg: 'from-success/20 to-success/5', text: 'text-success', border: 'border-success/20' },
];

export default function ReportsIndex({ stats, recent_reports }: { stats: Stat; recent_reports: RecentReport[] }) {
    const { props } = usePage();
    const flash = props.flash as Record<string, string> | undefined;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Laporan & Export" />
            <div className="flex flex-col gap-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="card-title">Laporan & Export</h1>
                        <p className="text-muted-foreground mt-1 text-xs">Generate dan kelola laporan arsip</p>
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

                <div className="grid gap-[30px] sm:grid-cols-2 lg:grid-cols-3">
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

                <CardBox
                    title="Laporan Terbaru"
                    subtitle="10 laporan terakhir yang Anda generate"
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
                                            <td className="px-6 py-3.5">
                                                <a href={`/admin/reports/saved/${r.id}/download`}
                                                    className="bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-all">
                                                    <Icon icon="solar:download-linear" className="size-3.5" />
                                                    Download
                                                </a>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="p-6">
                            <div className="flex flex-col items-center gap-3 py-10 text-center">
                                <BarChart3 className="text-muted-foreground/40 size-10" />
                                <p className="text-muted-foreground text-sm font-medium">Belum ada laporan</p>
                                <p className="text-muted-foreground/60 text-xs">Generate laporan pertama Anda dari menu Generate Laporan.</p>
                            </div>
                        </div>
                    )}
                </CardBox>

                <div className="grid grid-cols-12 gap-6">
                    <div className="col-span-12 lg:col-span-4">
                        <CardBox title="Akses Cepat">
                            <div className="grid grid-cols-1 gap-3 p-6">
                                <Link href="/admin/reports/generate" className="border-ld hover:bg-muted/20 flex items-center gap-3 rounded-lg border p-4 transition-colors">
                                    <span className="flex size-10 items-center justify-center rounded-lg bg-gradient-to-br from-primary/20 to-primary/5">
                                        <Icon icon="solar:file-text-linear" className="size-5 text-primary" />
                                    </span>
                                    <div>
                                        <p className="text-sm font-medium">Generate Laporan Baru</p>
                                        <p className="text-muted-foreground text-xs">PDF atau Excel langsung jadi</p>
                                    </div>
                                </Link>
                            </div>
                        </CardBox>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
