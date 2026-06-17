import EmptyState from '@/components/empty-state';
import CardBox from '@/components/shared/CardBox';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Icon } from '@iconify/react';
import { Head } from '@inertiajs/react';
import { Archive } from 'lucide-react';
import type { ApexOptions } from 'apexcharts';
import Chart from 'react-apexcharts';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Laporan', href: '/admin/reports' },
    { title: 'Arsip', href: '/admin/reports/archives' },
];

interface StatusItem {
    status: string;
    total: number;
}

interface StatusSummary {
    draft: number;
    verifikasi: number;
    aktif: number;
    inaktif: number;
    vital_permanen: number;
    musnah: number;
}

const chartColors = ['#5D87FF', '#49BEFF', '#13DEB9', '#FFAE1F', '#FA896B', '#8754EC', '#FF6B6B'];

const statusMeta: Record<string, { label: string; icon: string; bg: string; text: string; border: string }> = {
    draft: { label: 'Konsep', icon: 'solar:document-linear', bg: 'from-secondary/20 to-secondary/5', text: 'text-secondary', border: 'border-secondary/20' },
    verification: { label: 'Verifikasi', icon: 'solar:clock-circle-linear', bg: 'from-info/20 to-info/5', text: 'text-info', border: 'border-info/20' },
    active: { label: 'Aktif', icon: 'solar:check-circle-linear', bg: 'from-success/20 to-success/5', text: 'text-success', border: 'border-success/20' },
    inactive: { label: 'Inaktif', icon: 'solar:clock-linear', bg: 'from-warning/20 to-warning/5', text: 'text-warning', border: 'border-warning/20' },
    vital: { label: 'Vital', icon: 'solar:danger-triangle-linear', bg: 'from-error/20 to-error/5', text: 'text-error', border: 'border-error/20' },
    permanent: { label: 'Permanen', icon: 'solar:archive-linear', bg: 'from-primary/20 to-primary/5', text: 'text-primary', border: 'border-primary/20' },
    destroyed: { label: 'Musnah', icon: 'solar:trash-bin-trash-linear', bg: 'from-error/20 to-error/5', text: 'text-error', border: 'border-error/20' },
};

const statusList = ['draft', 'verification', 'active', 'inactive', 'vital', 'permanent', 'destroyed'];

export default function ArchivesReport({ data, total, statuses }: { data: StatusItem[]; total: number; statuses: StatusSummary }) {
    const statusMap = Object.fromEntries(data.map((d) => [d.status, d.total]));

    const summaryCards = [
        { key: 'aktif' as const, label: 'Arsip Aktif', value: Number(statuses?.aktif ?? 0), ...statusMeta.active },
        { key: 'inaktif' as const, label: 'Arsip Inaktif', value: Number(statuses?.inaktif ?? 0), ...statusMeta.inactive },
        { key: 'vital_permanen' as const, label: 'Vital & Permanen', value: Number(statuses?.vital_permanen ?? 0), ...statusMeta.vital },
        { key: 'verifikasi' as const, label: 'Perlu Verifikasi', value: Number(statuses?.verifikasi ?? 0), ...statusMeta.verification },
        { key: 'draft' as const, label: 'Konsep', value: Number(statuses?.draft ?? 0), ...statusMeta.draft },
        { key: 'musnah' as const, label: 'Musnah', value: Number(statuses?.musnah ?? 0), ...statusMeta.destroyed },
    ];

    const donutLabels = statusList.filter((s) => (statusMap[s] ?? 0) > 0).map((s) => statusMeta[s]?.label ?? s);
    const donutSeries = statusList.filter((s) => (statusMap[s] ?? 0) > 0).map((s) => Number(statusMap[s] ?? 0));

    const donutOptions: ApexOptions = {
        chart: { type: 'donut', fontFamily: "'DM Sans', sans-serif" },
        labels: donutLabels,
        colors: chartColors.slice(0, donutLabels.length),
        dataLabels: { enabled: false },
        legend: { position: 'bottom', fontSize: '12px', fontFamily: "'DM Sans', sans-serif", itemMargin: { horizontal: 8 } },
        plotOptions: {
            pie: {
                donut: { size: '70%', labels: { show: true, total: { show: true, label: 'Total Arsip', fontSize: '13px', formatter: () => `${total}` } } },
            },
        },
        stroke: { show: false },
        tooltip: { theme: 'light', y: { formatter: (val: number) => `${val} arsip` } },
    };

    const barOptions: ApexOptions = {
        chart: { type: 'bar', toolbar: { show: false }, fontFamily: "'DM Sans', sans-serif" },
        colors: ['#5D87FF'],
        plotOptions: { bar: { borderRadius: 6, columnWidth: '55%', horizontal: false } },
        dataLabels: { enabled: false },
        xaxis: {
            categories: donutLabels,
            labels: { style: { colors: '#5a6a85bf', fontSize: '11px', fontFamily: "'DM Sans', sans-serif" } },
            axisBorder: { show: false },
            axisTicks: { show: false },
        },
        yaxis: {
            labels: { style: { colors: '#5a6a85bf', fontSize: '11px', fontFamily: "'DM Sans', sans-serif" } },
        },
        grid: { borderColor: '#dfe5ef', strokeDashArray: 5 },
        tooltip: { theme: 'light', y: { formatter: (val: number) => `${val} arsip` } },
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Laporan Arsip" />
            <div className="flex flex-col gap-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="card-title">Laporan Arsip</h1>
                        <p className="text-muted-foreground mt-1 text-xs">Ringkasan dan statistik arsip berdasarkan status</p>
                    </div>
                </div>

                <div className="grid gap-[30px] sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
                    {summaryCards.map((item) => (
                        <div key={item.key} className={`relative overflow-hidden border shadow-none ${item.border} bg-card group w-full cursor-default rounded-lg p-[30px] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md`}>
                            <div className={`${item.bg} absolute -top-6 -right-6 size-20 rounded-full bg-gradient-to-br opacity-30 transition-opacity group-hover:opacity-50`} />
                            <div className="relative z-10 flex items-center gap-4">
                                <span className={`flex size-12 items-center justify-center rounded-lg bg-gradient-to-br ${item.bg}`}>
                                    <Icon icon={item.icon} className={`size-6 ${item.text}`} />
                                </span>
                                <div className="group">
                                    <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">{item.label}</p>
                                    <p className="mt-1 origin-left text-2xl font-bold tracking-tight transition-all duration-300 group-hover:scale-105">{item.value}</p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {total > 0 ? (
                    <div className="grid grid-cols-12 gap-6">
                        <div className="col-span-12 lg:col-span-5">
                            <CardBox title="Distribusi Status">
                                <div className="p-6">
                                    <Chart options={donutOptions} series={donutSeries} type="donut" height={320} />
                                </div>
                            </CardBox>
                        </div>
                        <div className="col-span-12 lg:col-span-7">
                            <CardBox title="Jumlah per Status">
                                <div className="p-6">
                                    <Chart options={barOptions} series={[{ name: 'Jumlah Arsip', data: donutSeries }]} type="bar" height={320} />
                                </div>
                            </CardBox>
                        </div>
                    </div>
                ) : (
                    <EmptyState icon={Archive} title="Belum ada data arsip" description="Belum ada data arsip yang tersedia." />
                )}

                {total > 0 && (
                    <CardBox title="Detail per Status">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead>
                                    <tr className="border-ld border-b">
                                        <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Status</th>
                                        <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Jumlah</th>
                                        <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Persentase</th>
                                        <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Grafik</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-ld divide-y">
                                    {statusList.filter((s) => (statusMap[s] ?? 0) > 0).map((s) => {
                                        const count = Number(statusMap[s] ?? 0);
                                        const pct = total > 0 ? Math.round((count / total) * 100) : 0;
                                        const meta = statusMeta[s];
                                        return (
                                            <tr key={s} className="hover:bg-muted/20 transition-colors">
                                                <td className="px-6 py-3.5">
                                                    <div className="flex items-center gap-2">
                                                        <span className={`inline-block size-2.5 rounded-full ${meta?.border?.replace('border-', 'bg-').replace('/20', '')}`} />
                                                        <span className="font-medium capitalize">{meta?.label ?? s}</span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-3.5 font-medium">{count}</td>
                                                <td className="px-6 py-3.5">{pct}%</td>
                                                <td className="px-6 py-3.5">
                                                    <div className="bg-muted h-2 w-full max-w-xs rounded-full">
                                                        <div className={`h-2 rounded-full transition-all`} style={{ width: `${pct}%`, backgroundColor: chartColors[statusList.indexOf(s) % chartColors.length] }} />
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </CardBox>
                )}
            </div>
        </AppLayout>
    );
}
