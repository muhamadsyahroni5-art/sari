import DashboardTabs from '@/components/dashboard-tabs';
import CardBox from '@/components/shared/CardBox';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import { Icon } from '@iconify/react';
import { Head, Link, usePage } from '@inertiajs/react';
import type { ApexOptions } from 'apexcharts';
import Chart from 'react-apexcharts';
import { useMemo } from 'react';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Dashboard', href: '/admin/dashboard' }];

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
    vital_archives: number;
    guarded_archives: number;
}

interface DashboardProps {
    summary: Summary;
    archiveStats: {
        by_status: Record<string, number>;
        by_unit: Record<string, number>;
        by_year: Record<string, number>;
    };
}

const quickLinks = [
    { label: 'Semua Arsip', url: '/admin/archives', icon: 'solar:archive-linear', perm: 'archives.view' },
    { label: 'Arsip Vital', url: '/admin/vital-archives', icon: 'solar:shield-linear', perm: 'vital_archives.view' },
    { label: 'Arsip Terjaga', url: '/admin/guarded-archives', icon: 'solar:lock-linear', perm: 'guarded_archives.view' },
    { label: 'Peminjaman', url: '/admin/borrows', icon: 'solar:book-linear', perm: 'borrows.view' },
    { label: 'Alih Media', url: '/admin/digitizations', icon: 'solar:scanner-linear', perm: 'digitizations.view' },
    { label: 'Penyusutan', url: '/admin/disposals', icon: 'solar:trash-bin-trash-linear', perm: 'disposals.view' },
    { label: 'Surat Masuk', url: '/admin/incoming-letters', icon: 'solar:inbox-linear', perm: 'incoming_letters.view' },
    { label: 'Surat Keluar', url: '/admin/outgoing-letters', icon: 'solar:send-square-linear', perm: 'outgoing_letters.view' },
    { label: 'Generate Laporan', url: '/admin/reports/generate', icon: 'solar:file-text-linear', perm: 'reports.export_pdf' },
    { label: 'Pengaturan', url: '/admin/settings', icon: 'solar:settings-linear', perm: 'settings.view' },
];

export default function DashboardAdmin({ summary, archiveStats }: DashboardProps) {
    const { auth } = usePage().props as unknown as { auth: { user: { name: string; permissions?: string[] } } };
    const permissions = auth?.permissions ?? [];
    const yearData = archiveStats?.by_year ?? {};
    const statusData = archiveStats?.by_status ?? {};

    const hasPerm = (perm: string) => permissions.includes(perm);

    const barSeries = useMemo(() => [{
        name: 'Jumlah Arsip',
        data: Object.values(yearData),
    }], [yearData]);

    const barOptions: ApexOptions = useMemo(() => ({
        chart: { type: 'bar', toolbar: { show: false }, fontFamily: "'DM Sans', sans-serif" },
        colors: ['#5D87FF'],
        plotOptions: { bar: { borderRadius: 6, columnWidth: '55%', horizontal: false } },
        dataLabels: { enabled: false },
        xaxis: { categories: Object.keys(yearData), labels: { style: { colors: '#5a6a85bf', fontSize: '11px' } }, axisBorder: { show: false }, axisTicks: { show: false } },
        yaxis: { labels: { style: { colors: '#5a6a85bf', fontSize: '11px' } } },
        grid: { borderColor: '#dfe5ef', strokeDashArray: 5 },
    }), [yearData]);

    const donutSeries = useMemo(() => Object.values(statusData), [statusData]);
    const donutLabels = useMemo(() => Object.keys(statusData), [statusData]);
    const donutOptions: ApexOptions = useMemo(() => ({
        chart: { type: 'donut', fontFamily: "'DM Sans', sans-serif" },
        labels: donutLabels.map((l) => l.charAt(0).toUpperCase() + l.slice(1)),
        colors: ['#5D87FF', '#49BEFF', '#13DEB9', '#FFAE1F', '#FA896B', '#8754EC'].slice(0, donutLabels.length),
        dataLabels: { enabled: false },
        legend: { position: 'bottom', fontSize: '12px', labels: { colors: '#5a6a85bf' } },
        plotOptions: { pie: { donut: { size: '70%', labels: { show: true, total: { show: true, label: 'Total', fontSize: '14px', color: '#5a6a85bf', formatter: () => `${donutSeries.reduce((a, b) => a + b, 0)}` }, value: { fontSize: '18px', fontWeight: 700 } } } } },
        stroke: { show: false },
    }), [donutLabels, donutSeries]);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />
            <div className="flex flex-col gap-6">
                <DashboardTabs />
                <CardBox>
                    <div className="items-center justify-between p-6 sm:flex">
                        <div>
                            <h1 className="card-title text-xl">Dashboard Utama</h1>
                            <p className="text-muted-foreground mt-0.5 text-xs">Selamat datang, {auth?.user?.name ?? 'Admin'} — Overview sistem arsip digital</p>
                        </div>
                        <div className="mt-3 flex items-center gap-2 sm:mt-0">
                            <Link href="/admin/dashboard/arsip" className="ui-button bg-primary hover:bg-primaryemphasis inline-flex items-center gap-2 rounded-md px-4 py-2 text-xs font-medium text-white transition-colors">
                                <Icon icon="solar:archive-linear" className="size-4" />
                                Arsip
                            </Link>
                            {hasPerm('archives.verify') && (
                                <Link href="/admin/dashboard/pimpinan" className="ui-button border-border text-foreground hover:bg-lightprimary inline-flex items-center gap-2 rounded-md border px-4 py-2 text-xs font-medium transition-colors">
                                    <Icon icon="solar:user-linear" className="size-4" />
                                    Pimpinan
                                </Link>
                            )}
                        </div>
                    </div>
                </CardBox>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {[
                        { key: 'total_archives' as const, label: 'Total Arsip', icon: 'solar:archive-linear', color: 'primary', perm: 'archives.view' },
                        { key: 'active_archives' as const, label: 'Arsip Aktif', icon: 'solar:check-circle-linear', color: 'success', perm: 'archives.view' },
                        { key: 'inactive_archives' as const, label: 'Arsip Inaktif', icon: 'solar:clock-circle-linear', color: 'warning', perm: 'archives.view' },
                        { key: 'digitizations' as const, label: 'Alih Media', icon: 'solar:scanner-linear', color: 'info', perm: 'digitizations.view' },
                        { key: 'vital_archives' as const, label: 'Arsip Vital', icon: 'solar:shield-linear', color: 'error', perm: 'vital_archives.view' },
                        { key: 'guarded_archives' as const, label: 'Arsip Terjaga', icon: 'solar:lock-linear', color: 'warning', perm: 'guarded_archives.view' },
                        { key: 'active_borrows' as const, label: 'Dipinjam', icon: 'solar:book-linear', color: 'success', perm: 'borrows.view' },
                        { key: 'pending_disposals' as const, label: 'Usul Musnah', icon: 'solar:trash-bin-trash-linear', color: 'error', perm: 'disposals.view' },
                        { key: 'incoming_letters_today' as const, label: 'Surat Masuk', icon: 'solar:inbox-linear', color: 'primary', perm: 'incoming_letters.view' },
                        { key: 'outgoing_letters_today' as const, label: 'Surat Keluar', icon: 'solar:send-square-linear', color: 'success', perm: 'outgoing_letters.view' },
                    ].filter((item) => hasPerm(item.perm)).map((item) => {
                        const c: Record<string, string> = { primary: 'text-primary bg-primary/10', success: 'text-success bg-success/10', warning: 'text-warning bg-warning/10', info: 'text-info bg-info/10', error: 'text-error bg-error/10' };
                        const val = summary?.[item.key] ?? 0;
                        return (
                            <div key={item.key} className="border-border bg-card flex items-center gap-4 rounded-lg border p-5">
                                <span className={`flex size-12 shrink-0 items-center justify-center rounded-lg ${c[item.color]}`}>
                                    <Icon icon={item.icon} className="size-6" />
                                </span>
                                <div>
                                    <p className="text-muted-foreground text-xs">{item.label}</p>
                                    <p className="text-foreground text-2xl font-bold">{val}</p>
                                </div>
                            </div>
                        );
                    })}
                </div>

                <div className="grid grid-cols-12 gap-6">
                    <div className="col-span-12 lg:col-span-7">
                        <CardBox title="Statistik Arsip per Tahun">
                            <div className="p-6">
                                {Object.keys(yearData).length > 0 ? (
                                    <Chart options={barOptions} series={barSeries} type="bar" height={320} />
                                ) : (
                                    <div className="flex flex-col items-center gap-2 py-12 text-center">
                                        <Icon icon="solar:chart-linear" className="text-muted-foreground/40 size-10" />
                                        <p className="text-muted-foreground text-sm">Belum ada data arsip</p>
                                    </div>
                                )}
                            </div>
                        </CardBox>
                    </div>
                    <div className="col-span-12 lg:col-span-5">
                        <CardBox title="Status Arsip">
                            <div className="p-6">
                                {Object.keys(statusData).length > 0 ? (
                                    <Chart options={donutOptions} series={donutSeries} type="donut" height={320} />
                                ) : (
                                    <div className="flex flex-col items-center gap-2 py-12 text-center">
                                        <Icon icon="solar:pie-chart-linear" className="text-muted-foreground/40 size-10" />
                                        <p className="text-muted-foreground text-sm">Belum ada data</p>
                                    </div>
                                )}
                            </div>
                        </CardBox>
                    </div>
                </div>

                <CardBox title="Akses Cepat">
                    <div className="p-6">
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                            {quickLinks.filter((l) => hasPerm(l.perm)).map((link) => (
                                <Link key={link.label} href={link.url} className="border-border hover:bg-lightprimary hover:border-primary/30 flex items-center gap-3 rounded-lg border p-4 transition-all">
                                    <span className="bg-primary/10 text-primary flex size-10 items-center justify-center rounded-lg">
                                        <Icon icon={link.icon} className="size-5" />
                                    </span>
                                    <span className="text-foreground text-sm font-medium">{link.label}</span>
                                </Link>
                            ))}
                        </div>
                    </div>
                </CardBox>
            </div>
        </AppLayout>
    );
}
