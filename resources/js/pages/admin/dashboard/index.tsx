import { Head, usePage, Link } from '@inertiajs/react';
import { useState } from 'react';
import AppLayout from '@/layouts/app-layout';
import CardBox from '@/components/shared/CardBox';
import type { BreadcrumbItem } from '@/types';
import { Icon } from '@iconify/react';
import Chart from 'react-apexcharts';
import type { ApexOptions } from 'apexcharts';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/admin/dashboard' },
];

interface Summary {
    total_archives: number;
    active_archives: number;
    inactive_archives: number;
    digitizations: number;
    pending_qc: number;
    active_borrows: number;
    pending_borrows: number;
    pending_disposals: number;
    incoming_letters_today: number;
    outgoing_letters_today: number;
}

interface DashboardProps {
    summary: Summary;
    archiveStats: {
        by_status: Record<string, number>;
        by_unit: Record<string, number>;
        by_year: Record<string, number>;
    };
}

const chartColors = ['#5D87FF', '#49BEFF', '#13DEB9', '#FFAE1F', '#FA896B', '#8754EC'];

const statCards = [
    { key: 'total_archives' as const, label: 'Total Arsip', icon: 'solar:archive-linear', bg: 'from-primary/20 to-primary/5', text: 'text-primary', border: 'border-primary/20' },
    { key: 'active_archives' as const, label: 'Arsip Aktif', icon: 'solar:check-circle-linear', bg: 'from-success/20 to-success/5', text: 'text-success', border: 'border-success/20' },
    { key: 'inactive_archives' as const, label: 'Arsip Inaktif', icon: 'solar:clock-circle-linear', bg: 'from-warning/20 to-warning/5', text: 'text-warning', border: 'border-warning/20' },
    { key: 'digitizations' as const, label: 'Alih Media', icon: 'solar:scanner-linear', bg: 'from-info/20 to-info/5', text: 'text-info', border: 'border-info/20' },
    { key: 'pending_qc' as const, label: 'QC Pending', icon: 'solar:clock-linear', bg: 'from-warning/20 to-warning/5', text: 'text-warning', border: 'border-warning/20' },
    { key: 'active_borrows' as const, label: 'Dipinjam', icon: 'solar:book-linear', bg: 'from-success/20 to-success/5', text: 'text-success', border: 'border-success/20' },
    { key: 'pending_borrows' as const, label: 'Peminjaman Baru', icon: 'solar:user-plus-linear', bg: 'from-info/20 to-info/5', text: 'text-info', border: 'border-info/20' },
    { key: 'pending_disposals' as const, label: 'Usul Musnah', icon: 'solar:trash-bin-trash-linear', bg: 'from-error/20 to-error/5', text: 'text-error', border: 'border-error/20' },
    { key: 'incoming_letters_today' as const, label: 'Surat Masuk', icon: 'solar:inbox-linear', bg: 'from-primary/20 to-primary/5', text: 'text-primary', border: 'border-primary/20' },
    { key: 'outgoing_letters_today' as const, label: 'Surat Keluar', icon: 'solar:send-square-linear', bg: 'from-success/20 to-success/5', text: 'text-success', border: 'border-success/20' },
];

function AnimatedCounter({ value, label, prefix = '', suffix = '' }: { value: number; label: string; prefix?: string; suffix?: string }) {
    const displayValue = value;
    return (
        <div className="group">
            <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">{label}</p>
            <p className="mt-1 text-2xl font-bold tracking-tight transition-all duration-300 group-hover:scale-105 origin-left">
                {prefix}{displayValue}{suffix}
            </p>
        </div>
    );
}

export default function DashboardAdmin({ summary, archiveStats }: DashboardProps) {
    const { auth } = usePage().props as unknown as { auth: { user: { name: string; roles?: { id: number; name: string }[] } } };
    const yearData = archiveStats?.by_year ?? {};
    const statusData = archiveStats?.by_status ?? {};
    const [barYear, setBarYear] = useState('all');

    const barSeries = [
        {
            name: 'Jumlah Arsip',
            data: Object.entries(yearData).map(([, count]) => count),
        },
    ];

    const barOptions: ApexOptions = {
        chart: { type: 'bar', toolbar: { show: false }, fontFamily: "'DM Sans', sans-serif" },
        colors: ['#5D87FF'],
        plotOptions: { bar: { borderRadius: 6, columnWidth: '55%', horizontal: false } },
        dataLabels: { enabled: false },
        xaxis: {
            categories: Object.keys(yearData),
            labels: { style: { colors: '#5a6a85bf', fontSize: '11px', fontFamily: "'DM Sans', sans-serif" } },
            axisBorder: { show: false },
            axisTicks: { show: false },
        },
        yaxis: {
            labels: { style: { colors: '#5a6a85bf', fontSize: '11px', fontFamily: "'DM Sans', sans-serif" } },
        },
        grid: { borderColor: '#dfe5ef', strokeDashArray: 5 },
        tooltip: { theme: 'light' },
    };

    const donutSeries = Object.values(statusData);
    const donutLabels = Object.keys(statusData);
    const donutOptions: ApexOptions = {
        chart: { type: 'donut', fontFamily: "'DM Sans', sans-serif" },
        labels: donutLabels.map(l => l.charAt(0).toUpperCase() + l.slice(1)),
        colors: chartColors.slice(0, donutLabels.length),
        dataLabels: { enabled: false },
        legend: { position: 'bottom', fontSize: '12px', fontFamily: "'DM Sans', sans-serif", labels: { colors: '#5a6a85bf' } },
        plotOptions: {
            pie: {
                donut: {
                    size: '70%',
                    labels: {
                        show: true,
                        total: { show: true, label: 'Total', fontSize: '14px', fontFamily: "'DM Sans', sans-serif", color: '#5a6a85bf', formatter: () => `${donutSeries.reduce((a, b) => a + b, 0)}` },
                        value: { fontSize: '18px', fontFamily: "'DM Sans', sans-serif", fontWeight: 700 },
                    },
                },
            },
        },
        stroke: { show: false },
        tooltip: { theme: 'light' },
    };

    const totalArchives = Object.values(statusData).reduce((a, b) => a + b, 0);
    const activePct = totalArchives > 0 ? Math.round((Number(statusData['active'] ?? 0) / totalArchives) * 100) : 0;
    const inactivePct = totalArchives > 0 ? Math.round((Number(statusData['inactive'] ?? 0) / totalArchives) * 100) : 0;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />
            <div className="flex flex-col gap-6">
                <CardBox>
                    <div className="p-6 sm:flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <span className="flex items-center justify-center size-14 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 text-primary">
                                <Icon icon="solar:widget-2-linear" className="size-7" />
                            </span>
                            <div>
                                <h1 className="card-title text-xl">Selamat Datang, {auth?.user?.name ?? 'Admin'}!</h1>
                                <p className="text-muted-foreground text-xs mt-0.5">Berikut overview sistem arsip digital Anda hari ini</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3 mt-4 sm:mt-0">
                            <Link href={route('admin.dashboard.arsip')} className="ui-button bg-primary text-white px-4 py-2 rounded-md text-xs font-medium hover:bg-primaryemphasis transition-colors inline-flex items-center gap-2">
                                <Icon icon="solar:archive-linear" className="size-4" />
                                Dashboard Arsip
                            </Link>
                            <Link href={route('admin.dashboard.pimpinan')} className="ui-button border border-border text-foreground px-4 py-2 rounded-md text-xs font-medium hover:bg-lightprimary transition-colors inline-flex items-center gap-2">
                                <Icon icon="solar:user-linear" className="size-4" />
                                Dashboard Pimpinan
                            </Link>
                        </div>
                    </div>
                </CardBox>

                <div className="grid gap-[30px] sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
                    {statCards.map((item) => {
                        const value = summary?.[item.key] ?? 0;
                        return (
                            <div
                                key={item.key}
                                className={`relative overflow-hidden shadow-none border ${item.border} rounded-lg w-full bg-card p-[30px] hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 cursor-default group`}
                            >
                                <div className="absolute -top-6 -right-6 size-20 rounded-full bg-gradient-to-br ${item.bg} opacity-30 group-hover:opacity-50 transition-opacity" />
                                <div className="flex items-center gap-4 relative z-10">
                                    <span className={`flex items-center justify-center size-12 rounded-lg bg-gradient-to-br ${item.bg}`}>
                                        <Icon icon={item.icon} className={`size-6 ${item.text}`} />
                                    </span>
                                    <AnimatedCounter value={value} label={item.label} />
                                </div>
                            </div>
                        );
                    })}
                </div>

                <div className="grid grid-cols-12 gap-6">
                    <div className="lg:col-span-8 col-span-12">
                        <CardBox title="Statistik Arsip per Tahun" subtitle="Distribusi jumlah arsip berdasarkan tahun">
                            <div className="p-6">
                                {Object.keys(yearData).length > 0 ? (
                                    <Chart options={barOptions} series={barSeries} type="bar" height={320} />
                                ) : (
                                    <div className="flex flex-col items-center gap-2 py-12 text-center">
                                        <Icon icon="solar:chart-linear" className="size-10 text-muted-foreground/40" />
                                        <p className="text-muted-foreground text-sm">Belum ada data arsip</p>
                                    </div>
                                )}
                            </div>
                        </CardBox>
                    </div>
                    <div className="lg:col-span-4 col-span-12">
                        <CardBox title="Status Arsip" subtitle="Distribusi berdasarkan status">
                            <div className="p-6">
                                {Object.keys(statusData).length > 0 ? (
                                    <div className="flex flex-col items-center">
                                        <Chart options={donutOptions} series={donutSeries} type="donut" height={280} />
                                        <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
                                            <span className="flex items-center gap-1.5">
                                                <span className="size-2.5 rounded-full bg-[#5D87FF]" />
                                                Aktif {activePct}%
                                            </span>
                                            <span className="flex items-center gap-1.5">
                                                <span className="size-2.5 rounded-full bg-[#FA896B]" />
                                                Inaktif {inactivePct}%
                                            </span>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center gap-2 py-12 text-center">
                                        <Icon icon="solar:pie-chart-linear" className="size-10 text-muted-foreground/40" />
                                        <p className="text-muted-foreground text-sm">Belum ada data</p>
                                    </div>
                                )}
                            </div>
                        </CardBox>
                    </div>
                </div>

                <div className="grid grid-cols-12 gap-6">
                    <div className="lg:col-span-6 col-span-12">
                        <CardBox title="Ringkasan Cepat" subtitle="Metrik penting hari ini">
                            <div className="p-6">
                                <div className="grid grid-cols-2 gap-4">
                                    {[
                                        { label: 'Total Arsip', value: summary?.total_archives ?? 0, icon: 'solar:archive-linear', color: 'text-primary', bg: 'bg-primary/10' },
                                        { label: 'Arsip Aktif', value: summary?.active_archives ?? 0, icon: 'solar:check-circle-linear', color: 'text-success', bg: 'bg-success/10' },
                                        { label: 'Arsip Inaktif', value: summary?.inactive_archives ?? 0, icon: 'solar:clock-circle-linear', color: 'text-warning', bg: 'bg-warning/10' },
                                        { label: 'Alih Media', value: summary?.digitizations ?? 0, icon: 'solar:scanner-linear', color: 'text-info', bg: 'bg-info/10' },
                                        { label: 'Dipinjam', value: summary?.active_borrows ?? 0, icon: 'solar:book-linear', color: 'text-success', bg: 'bg-success/10' },
                                        { label: 'Usul Musnah', value: summary?.pending_disposals ?? 0, icon: 'solar:trash-bin-trash-linear', color: 'text-error', bg: 'bg-error/10' },
                                    ].map((item) => (
                                        <div key={item.label} className="flex items-center gap-3 p-3 rounded-lg border border-border hover:bg-lightprimary transition-colors">
                                            <span className={`flex items-center justify-center size-10 rounded-lg ${item.bg}`}>
                                                <Icon icon={item.icon} className={`size-5 ${item.color}`} />
                                            </span>
                                            <div>
                                                <p className="text-muted-foreground text-xs">{item.label}</p>
                                                <p className={`text-lg font-bold ${item.color}`}>{item.value}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </CardBox>
                    </div>
                    <div className="lg:col-span-6 col-span-12">
                        <CardBox title="Aktivitas Surat" subtitle="Surat masuk & keluar hari ini">
                            <div className="p-6">
                                <div className="grid grid-cols-2 gap-6">
                                    <div className="flex flex-col items-center justify-center p-6 rounded-xl border border-border bg-gradient-to-br from-primary/5 to-transparent">
                                        <span className="flex items-center justify-center size-14 rounded-full bg-primary/10 mb-3">
                                            <Icon icon="solar:inbox-linear" className="size-7 text-primary" />
                                        </span>
                                        <p className="text-3xl font-bold text-primary">{summary?.incoming_letters_today ?? 0}</p>
                                        <p className="text-muted-foreground text-xs mt-1">Surat Masuk</p>
                                    </div>
                                    <div className="flex flex-col items-center justify-center p-6 rounded-xl border border-border bg-gradient-to-br from-success/5 to-transparent">
                                        <span className="flex items-center justify-center size-14 rounded-full bg-success/10 mb-3">
                                            <Icon icon="solar:send-square-linear" className="size-7 text-success" />
                                        </span>
                                        <p className="text-3xl font-bold text-success">{summary?.outgoing_letters_today ?? 0}</p>
                                        <p className="text-muted-foreground text-xs mt-1">Surat Keluar</p>
                                    </div>
                                </div>
                                <div className="mt-4 flex items-center justify-center gap-4 text-xs text-muted-foreground">
                                    <span className="flex items-center gap-1">
                                        <span className="size-2 rounded-full bg-primary" />
                                        QC Pending: {summary?.pending_qc ?? 0}
                                    </span>
                                    <span className="flex items-center gap-1">
                                        <span className="size-2 rounded-full bg-warning" />
                                        Peminjaman Baru: {summary?.pending_borrows ?? 0}
                                    </span>
                                </div>
                            </div>
                        </CardBox>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
