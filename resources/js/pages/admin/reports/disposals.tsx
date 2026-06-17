import EmptyState from '@/components/empty-state';
import CardBox from '@/components/shared/CardBox';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Icon } from '@iconify/react';
import { Head } from '@inertiajs/react';
import { Trash2 } from 'lucide-react';
import type { ApexOptions } from 'apexcharts';
import Chart from 'react-apexcharts';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Laporan', href: '/admin/reports' },
    { title: 'Penyusutan', href: '/admin/reports/disposals' },
];

interface StatusItem {
    status: string;
    total: number;
}

interface JenisItem {
    jenis: string;
    total: number;
}

interface Summary {
    teridentifikasi: number;
    diusulkan: number;
    direview: number;
    disetujui: number;
    musnah: number;
    diserahkan: number;
    ditolak: number;
}

const chartColors = ['#5D87FF', '#49BEFF', '#13DEB9', '#FFAE1F', '#FA896B', '#8754EC', '#FF6B6B'];

const statusMeta: Record<string, { label: string; icon: string; bg: string; text: string; border: string }> = {
    identified: { label: 'Teridentifikasi', icon: 'solar:search-linear', bg: 'from-secondary/20 to-secondary/5', text: 'text-secondary', border: 'border-secondary/20' },
    proposed: { label: 'Diusulkan', icon: 'solar:document-text-linear', bg: 'from-info/20 to-info/5', text: 'text-info', border: 'border-info/20' },
    reviewed: { label: 'Direview', icon: 'solar:clock-circle-linear', bg: 'from-warning/20 to-warning/5', text: 'text-warning', border: 'border-warning/20' },
    approved: { label: 'Disetujui', icon: 'solar:check-circle-linear', bg: 'from-success/20 to-success/5', text: 'text-success', border: 'border-success/20' },
    destroyed: { label: 'Musnah', icon: 'solar:trash-bin-trash-linear', bg: 'from-error/20 to-error/5', text: 'text-error', border: 'border-error/20' },
    transferred: { label: 'Diserahkan', icon: 'solar:send-square-linear', bg: 'from-primary/20 to-primary/5', text: 'text-primary', border: 'border-primary/20' },
    rejected: { label: 'Ditolak', icon: 'solar:close-circle-linear', bg: 'from-error/20 to-error/5', text: 'text-error', border: 'border-error/20' },
};

const statusList = ['identified', 'proposed', 'reviewed', 'approved', 'destroyed', 'transferred', 'rejected'];

const jenisMeta: Record<string, { label: string; bg: string; text: string }> = {
    musnah: { label: 'Pemusnahan', bg: 'from-error/20 to-error/5', text: 'text-error' },
    serah: { label: 'Penyerahan', bg: 'from-primary/20 to-primary/5', text: 'text-primary' },
};

export default function DisposalsReport({ data, total, jenis, summary }: { data: StatusItem[]; total: number; jenis: JenisItem[]; summary: Summary }) {
    const statusMap = Object.fromEntries(data.map((d) => [d.status, d.total]));

    const summaryCards = [
        { key: 'teridentifikasi' as const, label: 'Teridentifikasi', value: Number(summary?.teridentifikasi ?? 0), ...statusMeta.identified },
        { key: 'diusulkan' as const, label: 'Diusulkan', value: Number(summary?.diusulkan ?? 0), ...statusMeta.proposed },
        { key: 'direview' as const, label: 'Direview', value: Number(summary?.direview ?? 0), ...statusMeta.reviewed },
        { key: 'disetujui' as const, label: 'Disetujui', value: Number(summary?.disetujui ?? 0), ...statusMeta.approved },
        { key: 'musnah' as const, label: 'Musnah', value: Number(summary?.musnah ?? 0), ...statusMeta.destroyed },
        { key: 'diserahkan' as const, label: 'Diserahkan', value: Number(summary?.diserahkan ?? 0), ...statusMeta.transferred },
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
                donut: { size: '70%', labels: { show: true, total: { show: true, label: 'Total Penyusutan', fontSize: '13px', formatter: () => `${total}` } } },
            },
        },
        stroke: { show: false },
        tooltip: { theme: 'light', y: { formatter: (val: number) => `${val} usulan` } },
    };

    const barOptions: ApexOptions = {
        chart: { type: 'bar', toolbar: { show: false }, fontFamily: "'DM Sans', sans-serif" },
        colors: ['#FA896B'],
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
        tooltip: { theme: 'light', y: { formatter: (val: number) => `${val} usulan` } },
    };

    const jenisDonutLabels = jenis.map((j) => jenisMeta[j.jenis]?.label ?? j.jenis);
    const jenisDonutSeries = jenis.map((j) => Number(j.total));
    const jenisDonutColors = jenis.map((j) => jenisMeta[j.jenis]?.text === 'text-error' ? '#FA896B' : '#5D87FF');

    const jenisDonutOptions: ApexOptions = {
        chart: { type: 'donut', fontFamily: "'DM Sans', sans-serif" },
        labels: jenisDonutLabels,
        colors: jenisDonutColors,
        dataLabels: { enabled: false },
        legend: { position: 'bottom', fontSize: '12px', fontFamily: "'DM Sans', sans-serif" },
        plotOptions: {
            pie: {
                donut: { size: '70%', labels: { show: true, total: { show: true, label: 'Total', fontSize: '13px', formatter: () => `${jenis.reduce((a, b) => a + Number(b.total), 0)}` } } },
            },
        },
        stroke: { show: false },
        tooltip: { theme: 'light' },
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Laporan Penyusutan" />
            <div className="flex flex-col gap-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="card-title">Laporan Penyusutan</h1>
                        <p className="text-muted-foreground mt-1 text-xs">Ringkasan dan statistik usulan penyusutan arsip</p>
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
                        <div className="col-span-12 lg:col-span-4">
                            <CardBox title="Distribusi Status">
                                <div className="p-6">
                                    <Chart options={donutOptions} series={donutSeries} type="donut" height={320} />
                                </div>
                            </CardBox>
                        </div>
                        <div className="col-span-12 lg:col-span-4">
                            <CardBox title="Jenis Penyusutan">
                                <div className="p-6">
                                    {jenis.length > 0 ? (
                                        <Chart options={jenisDonutOptions} series={jenisDonutSeries} type="donut" height={320} />
                                    ) : (
                                        <div className="flex h-[320px] items-center justify-center text-sm text-muted-foreground">
                                            Tidak ada data
                                        </div>
                                    )}
                                </div>
                            </CardBox>
                        </div>
                        <div className="col-span-12 lg:col-span-4">
                            <CardBox title="Jumlah per Status">
                                <div className="p-6">
                                    <Chart options={barOptions} series={[{ name: 'Jumlah Usulan', data: donutSeries }]} type="bar" height={320} />
                                </div>
                            </CardBox>
                        </div>
                    </div>
                ) : (
                    <EmptyState icon={Trash2} title="Belum ada data penyusutan" description="Belum ada data penyusutan yang tersedia." />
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
                                                        <div className="h-2 rounded-full transition-all" style={{ width: `${pct}%`, backgroundColor: chartColors[statusList.indexOf(s) % chartColors.length] }} />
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

                {jenis.length > 0 && (
                    <CardBox title="Detail per Jenis Penyusutan">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead>
                                    <tr className="border-ld border-b">
                                        <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Jenis</th>
                                        <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Jumlah</th>
                                        <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Persentase</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-ld divide-y">
                                    {jenis.map((j) => {
                                        const jTotal = jenis.reduce((a, b) => a + Number(b.total), 0);
                                        const pct = jTotal > 0 ? Math.round((Number(j.total) / jTotal) * 100) : 0;
                                        return (
                                            <tr key={j.jenis} className="hover:bg-muted/20 transition-colors">
                                                <td className="px-6 py-3.5 font-medium">{jenisMeta[j.jenis]?.label ?? j.jenis}</td>
                                                <td className="px-6 py-3.5">{j.total}</td>
                                                <td className="px-6 py-3.5">{pct}%</td>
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
