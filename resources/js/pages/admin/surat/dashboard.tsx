import DashboardTabs from '@/components/dashboard-tabs';
import CardBox from '@/components/shared/CardBox';
import { Badge } from '@/components/ui/badge';
import AppLayout from '@/layouts/app-layout';
import { formatDate } from '@/lib/utils';
import { type BreadcrumbItem } from '@/types';
import { Icon } from '@iconify/react';
import { Head, Link } from '@inertiajs/react';
import type { ApexOptions } from 'apexcharts';
import { useMemo } from 'react';
import Chart from 'react-apexcharts';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Surat Menyurat', href: '/admin/dashboard/surat' },
    { title: 'Dashboard Surat', href: '/admin/dashboard/surat' },
];

interface Stats {
    incoming_total: number;
    outgoing_total: number;
    incoming_month: number;
    outgoing_month: number;
    incoming_today: number;
    outgoing_today: number;
}

interface Trend {
    labels: string[];
    masuk: number[];
    keluar: number[];
}

interface RecentLetter {
    id: number;
    nomor_surat: string | null;
    perihal: string | null;
    pengirim?: string | null;
    tujuan?: string | null;
    tanggal: string | null;
    status: string;
}

interface Props {
    stats: Stats;
    incomingByStatus: Record<string, number>;
    outgoingByStatus: Record<string, number>;
    trend: Trend;
    recentIncoming: RecentLetter[];
    recentOutgoing: RecentLetter[];
}

const statusMeta: Record<string, { label: string; color: string }> = {
    draft: { label: 'Draft', color: '#9DB0C8' },
    registered: { label: 'Teregistrasi', color: '#49BEFF' },
    verified: { label: 'Terverifikasi', color: '#13DEB9' },
    disposition: { label: 'Disposisi', color: '#FFB848' },
    review: { label: 'Review', color: '#FA896B' },
    approval: { label: 'Approval', color: '#5D87FF' },
    signed: { label: 'Ditandatangani', color: '#13DEB9' },
    sent: { label: 'Terkirim', color: '#7071E8' },
    archived: { label: 'Diarsipkan', color: '#539BFF' },
    completed: { label: 'Selesai', color: '#7C9A45' },
};

const badgeMeta: Record<string, 'success' | 'info' | 'warning' | 'destructive' | 'outline' | 'secondary'> = {
    draft: 'outline',
    registered: 'info',
    verified: 'success',
    disposition: 'warning',
    review: 'warning',
    approval: 'info',
    signed: 'success',
    sent: 'success',
    archived: 'secondary',
    completed: 'success',
};

export default function SuratDashboard({ stats, incomingByStatus, outgoingByStatus, trend, recentIncoming, recentOutgoing }: Props) {
    const statCards = useMemo(
        () => [
            {
                label: 'Total Surat Masuk',
                value: stats.incoming_total,
                icon: 'solar:letter-linear',
                color: 'primary',
                detail: `${stats.incoming_month} bulan ini`,
            },
            {
                label: 'Total Surat Keluar',
                value: stats.outgoing_total,
                icon: 'solar:send-square-linear',
                color: 'success',
                detail: `${stats.outgoing_month} bulan ini`,
            },
            {
                label: 'Surat Masuk (Bulan Ini)',
                value: stats.incoming_month,
                icon: 'solar:inbox-2-linear',
                color: 'info',
                detail: 'Berdasarkan tanggal diterima',
            },
            {
                label: 'Surat Keluar (Bulan Ini)',
                value: stats.outgoing_month,
                icon: 'solar:outbox-2-linear',
                color: 'warning',
                detail: 'Berdasarkan tanggal surat',
            },
            {
                label: 'Surat Masuk Hari Ini',
                value: stats.incoming_today,
                icon: 'solar:inbox-2-linear',
                color: 'error',
                detail: 'Berdasarkan tanggal diterima',
            },
            {
                label: 'Surat Keluar Hari Ini',
                value: stats.outgoing_today,
                icon: 'solar:check-read-linear',
                color: 'secondary',
                detail: 'Langsung terkirim tanpa persetujuan',
            },
        ],
        [stats],
    );

    const lineSeries = useMemo(
        () => [
            { name: 'Surat Masuk', data: trend.masuk, color: '#5D87FF' },
            { name: 'Surat Keluar', data: trend.keluar, color: '#13DEB9' },
        ],
        [trend],
    );

    const lineOptions: ApexOptions = useMemo(
        () => ({
            chart: { type: 'line', toolbar: { show: false }, fontFamily: "'DM Sans', sans-serif" },
            stroke: { curve: 'smooth', width: 3 },
            dataLabels: { enabled: false },
            markers: { size: 4, hover: { size: 6 } },
            xaxis: {
                categories: trend.labels,
                labels: { style: { colors: '#5a6a85bf', fontSize: '10px' }, rotate: -45 },
                axisBorder: { show: false },
                axisTicks: { show: false },
            },
            yaxis: { labels: { style: { colors: '#5a6a85bf', fontSize: '11px' } }, min: 0 },
            grid: { borderColor: '#dfe5ef', strokeDashArray: 5 },
            tooltip: { theme: 'light', shared: true },
            legend: { position: 'top', fontSize: '12px', labels: { colors: '#5a6a85bf' } },
        }),
        [trend],
    );

    function donutConfig(data: Record<string, number>): { series: number[]; labels: string[]; options: ApexOptions } {
        const entries = Object.entries(data).filter(([, v]) => v > 0);
        return {
            series: entries.map(([, v]) => v),
            labels: entries.map(([k]) => statusMeta[k]?.label ?? k),
            options: {
                chart: { type: 'donut', fontFamily: "'DM Sans', sans-serif" },
                labels: entries.map(([k]) => statusMeta[k]?.label ?? k),
                colors: entries.map(([k]) => statusMeta[k]?.color ?? '#9DB0C8'),
                plotOptions: { pie: { donut: { size: '70%' }, expandOnClick: false } },
                dataLabels: { enabled: true, formatter: (val: number) => `${val.toFixed(0)}%` },
                legend: { position: 'bottom', fontSize: '11px', labels: { colors: '#5a6a85bf' } },
                tooltip: { theme: 'light' },
            } as ApexOptions,
        };
    }

    const incomingDonut = useMemo(() => donutConfig(incomingByStatus), [incomingByStatus]);
    const outgoingDonut = useMemo(() => donutConfig(outgoingByStatus), [outgoingByStatus]);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard Surat" />
            <div className="flex flex-col gap-6">
                <DashboardTabs />
                <CardBox>
                    <div className="flex items-center justify-between p-6">
                        <div className="flex items-center gap-4">
                            <span className="from-primary/20 to-primary/5 text-primary flex size-14 items-center justify-center rounded-xl bg-gradient-to-br">
                                <Icon icon="solar:letter-linear" className="size-7" />
                            </span>
                            <div>
                                <h1 className="card-title text-xl">Dashboard Surat</h1>
                                <p className="text-muted-foreground mt-0.5 text-xs">Pantau aktivitas surat masuk, surat keluar, dan disposisi</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <Link
                                href="/admin/incoming-letters"
                                className="ui-button border-border text-foreground hover:bg-lightprimary inline-flex items-center gap-2 rounded-md border px-4 py-2 text-xs font-medium transition-colors"
                            >
                                <Icon icon="solar:letter-linear" className="size-4" />
                                Surat Masuk
                            </Link>
                            <Link
                                href="/admin/outgoing-letters"
                                className="ui-button border-border text-foreground hover:bg-lightprimary inline-flex items-center gap-2 rounded-md border px-4 py-2 text-xs font-medium transition-colors"
                            >
                                <Icon icon="solar:send-square-linear" className="size-4" />
                                Surat Keluar
                            </Link>
                        </div>
                    </div>
                </CardBox>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {statCards.map((card) => {
                        const c: Record<string, string> = {
                            primary: 'from-primary/20 to-primary/5 text-primary border-primary/20',
                            success: 'from-success/20 to-success/5 text-success border-success/20',
                            info: 'from-info/20 to-info/5 text-info border-info/20',
                            warning: 'from-warning/20 to-warning/5 text-warning border-warning/20',
                            error: 'from-error/20 to-error/5 text-error border-error/20',
                            secondary: 'from-muted to-muted/5 text-foreground border-border',
                        };
                        const colors = c[card.color];
                        return (
                            <div
                                key={card.label}
                                className={`bg-card group relative w-full cursor-default overflow-hidden rounded-lg border p-5 shadow-none transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md ${colors.split(' ')[3]}`}
                            >
                                <div className="flex items-start justify-between">
                                    <div>
                                        <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">{card.label}</p>
                                        <p className={`mt-1 text-2xl font-bold tracking-tight ${colors.split(' ')[2]}`}>{card.value}</p>
                                        <p className="text-muted-foreground mt-1 text-xs">{card.detail}</p>
                                    </div>
                                    <span
                                        className={`flex size-10 shrink-0 items-center justify-center rounded-lg ${colors.split(' ').slice(0, 2).join(' ')}`}
                                    >
                                        <Icon icon={card.icon} className="size-5" />
                                    </span>
                                </div>
                            </div>
                        );
                    })}
                </div>

                <div className="grid grid-cols-12 gap-6">
                    <div className="col-span-12">
                        <CardBox title="Tren Surat" subtitle="Surat masuk & keluar — 12 bulan terakhir">
                            <div className="p-6">
                                <Chart options={lineOptions} series={lineSeries} type="line" height={320} />
                            </div>
                        </CardBox>
                    </div>
                </div>

                <div className="grid grid-cols-12 gap-6">
                    <div className="col-span-12 lg:col-span-6">
                        <CardBox title="Status Surat Masuk" subtitle="Distribusi berdasarkan status">
                            <div className="p-6">
                                {incomingDonut.series.length > 0 ? (
                                    <Chart options={incomingDonut.options} series={incomingDonut.series} type="donut" height={300} />
                                ) : (
                                    <div className="flex flex-col items-center gap-2 py-12 text-center">
                                        <Icon icon="solar:letter-linear" className="text-muted-foreground/40 size-10" />
                                        <p className="text-muted-foreground text-sm">Tidak ada data</p>
                                    </div>
                                )}
                            </div>
                        </CardBox>
                    </div>
                    <div className="col-span-12 lg:col-span-6">
                        <CardBox title="Status Surat Keluar" subtitle="Distribusi berdasarkan status">
                            <div className="p-6">
                                {outgoingDonut.series.length > 0 ? (
                                    <Chart options={outgoingDonut.options} series={outgoingDonut.series} type="donut" height={300} />
                                ) : (
                                    <div className="flex flex-col items-center gap-2 py-12 text-center">
                                        <Icon icon="solar:send-square-linear" className="text-muted-foreground/40 size-10" />
                                        <p className="text-muted-foreground text-sm">Tidak ada data</p>
                                    </div>
                                )}
                            </div>
                        </CardBox>
                    </div>
                </div>

                <div className="grid grid-cols-12 gap-6">
                    <div className="col-span-12 lg:col-span-6">
                        <CardBox title="Surat Masuk Terbaru" subtitle={`${recentIncoming.length} surat terakhir`}>
                            <div className="p-6">
                                {recentIncoming.length > 0 ? (
                                    <div className="space-y-2">
                                        {recentIncoming.map((item) => (
                                            <Link
                                                key={item.id}
                                                href={`/admin/incoming-letters/${item.id}`}
                                                className="border-border hover:bg-lightprimary group flex items-center justify-between rounded-lg border p-3 text-sm transition-all duration-200 hover:-translate-y-0.5"
                                            >
                                                <div className="flex min-w-0 flex-1 items-center gap-3">
                                                    <span className="bg-primary/10 text-primary flex size-9 shrink-0 items-center justify-center rounded-lg">
                                                        <Icon icon="solar:letter-linear" className="size-4" />
                                                    </span>
                                                    <div className="min-w-0 flex-1">
                                                        <p className="group-hover:text-primary truncate font-medium">{item.nomor_surat ?? '-'}</p>
                                                        <p className="text-muted-foreground truncate text-xs">
                                                            {item.pengirim ?? '-'} · {item.perihal ?? ''}
                                                        </p>
                                                    </div>
                                                </div>
                                                <div className="ml-2 flex shrink-0 flex-col items-end gap-1">
                                                    <Badge variant={badgeMeta[item.status] ?? 'outline'}>
                                                        {statusMeta[item.status]?.label ?? item.status}
                                                    </Badge>
                                                    <span className="text-muted-foreground text-xs">{formatDate(item.tanggal)}</span>
                                                </div>
                                            </Link>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center gap-2 py-12 text-center">
                                        <Icon icon="solar:inbox-2-linear" className="text-muted-foreground/40 size-10" />
                                        <p className="text-muted-foreground text-sm">Belum ada surat masuk</p>
                                    </div>
                                )}
                            </div>
                        </CardBox>
                    </div>
                    <div className="col-span-12 lg:col-span-6">
                        <CardBox title="Surat Keluar Terbaru" subtitle={`${recentOutgoing.length} surat terakhir`}>
                            <div className="p-6">
                                {recentOutgoing.length > 0 ? (
                                    <div className="space-y-2">
                                        {recentOutgoing.map((item) => (
                                            <Link
                                                key={item.id}
                                                href={`/admin/outgoing-letters/${item.id}`}
                                                className="border-border hover:bg-lightprimary group flex items-center justify-between rounded-lg border p-3 text-sm transition-all duration-200 hover:-translate-y-0.5"
                                            >
                                                <div className="flex min-w-0 flex-1 items-center gap-3">
                                                    <span className="bg-success/10 text-success flex size-9 shrink-0 items-center justify-center rounded-lg">
                                                        <Icon icon="solar:send-square-linear" className="size-4" />
                                                    </span>
                                                    <div className="min-w-0 flex-1">
                                                        <p className="group-hover:text-success truncate font-medium">{item.nomor_surat ?? '-'}</p>
                                                        <p className="text-muted-foreground truncate text-xs">
                                                            {item.tujuan ?? '-'} · {item.perihal ?? ''}
                                                        </p>
                                                    </div>
                                                </div>
                                                <div className="ml-2 flex shrink-0 flex-col items-end gap-1">
                                                    <Badge variant={badgeMeta[item.status] ?? 'outline'}>
                                                        {statusMeta[item.status]?.label ?? item.status}
                                                    </Badge>
                                                    <span className="text-muted-foreground text-xs">{formatDate(item.tanggal)}</span>
                                                </div>
                                            </Link>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center gap-2 py-12 text-center">
                                        <Icon icon="solar:outbox-2-linear" className="text-muted-foreground/40 size-10" />
                                        <p className="text-muted-foreground text-sm">Belum ada surat keluar</p>
                                    </div>
                                )}
                            </div>
                        </CardBox>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
