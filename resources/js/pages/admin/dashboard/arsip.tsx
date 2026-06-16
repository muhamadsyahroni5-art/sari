import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import CardBox from '@/components/shared/CardBox';
import { Badge } from '@/components/ui/badge';
import type { BreadcrumbItem } from '@/types';
import { Icon } from '@iconify/react';
import Chart from 'react-apexcharts';
import type { ApexOptions } from 'apexcharts';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/admin/dashboard' },
    { title: 'Arsip', href: '/admin/dashboard/arsip' },
];

interface ArchiveStats {
    by_status: Record<string, number>;
    by_unit: Record<string, number>;
    by_year: Record<string, number>;
}

interface StorageInfo {
    total_archives: number;
    total_files: number;
    digital_percentage: number;
    file_size_mb: number;
    file_size_gb: number;
    capacity_mb: number;
    usage_percentage: number;
}

interface RecentArchive {
    id: number;
    nomor_arsip: string;
    judul_arsip: string;
    status: string;
    classification?: { nama: string } | null;
    unit?: { nama_unit: string } | null;
    securityLevel?: { nama_tingkat: string } | null;
    created_at: string;
}

interface TrendData {
    labels: string[];
    values: number[];
}

interface TopUnit {
    kode_unit: string;
    total: number;
}

interface SecurityLevel {
    name: string;
    total: number;
}

interface StorageLocation {
    location: string;
    ruang: string;
    rak: string;
    box: string;
    total: number;
}

interface RetentionAlert {
    id: number;
    nomor_arsip: string;
    judul_arsip: string;
    status: string;
    tahun: number;
    nasib_akhir: string;
    keterangan: string;
}

interface ActivityItem {
    id: number;
    user: string;
    action: string;
    module: string;
    description: string;
    created_at: string;
}

interface DigitalPerUnit {
    kode_unit: string;
    nama_unit: string;
    total: number;
    digital: number;
    fisik: number;
    persentase_digital: number;
}

interface VerificationProgress {
    total: number;
    verified: number;
    pending: number;
    persentase: number;
}

interface DensityItem {
    location: string;
    ruang: string;
    rak: string;
    total: number;
}

const statusBadge: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    aktif: 'default',
    inaktif: 'secondary',
    vital: 'destructive',
    permanen: 'outline',
};

const retentionBadge: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    musnah: 'destructive',
    'serah ke negara': 'secondary',
    permanen: 'default',
};

const actionIcon: Record<string, string> = {
    created: 'solar:add-circle-linear',
    updated: 'solar:pen-linear',
    deleted: 'solar:trash-2-linear',
    restored: 'solar:refresh-circle-linear',
};

const chartColors = ['#5D87FF', '#49BEFF', '#13DEB9', '#FFAE1F', '#FA896B', '#8754EC'];

export default function DashboardArsip({
    archiveStats,
    storageInfo,
    recentArchives,
    monthlyArchiveTrend,
    topUnits,
    topClassifications,
    securityLevelDistribution,
    storageByLocation,
    retentionAlerts,
    recentArchiveActivities,
    digitalPerUnit,
    verificationProgress,
    locationDensity,
}: {
    archiveStats: ArchiveStats;
    storageInfo: StorageInfo;
    recentArchives: RecentArchive[];
    monthlyArchiveTrend: TrendData;
    topUnits: TopUnit[];
    topClassifications: Record<string, number>;
    securityLevelDistribution: SecurityLevel[];
    storageByLocation: StorageLocation[];
    retentionAlerts: RetentionAlert[];
    recentArchiveActivities: ActivityItem[];
    digitalPerUnit: DigitalPerUnit[];
    verificationProgress: VerificationProgress;
    locationDensity: DensityItem[];
}) {
    const archives = recentArchives ?? [];
    const statusData = archiveStats?.by_status ?? {};
    const yearData = archiveStats?.by_year ?? {};
    const totalArchives = Object.values(statusData).reduce((a, b) => a + b, 0);

    const statusDonutSeries = Object.values(statusData);
    const statusDonutLabels = Object.keys(statusData).map(l => l.charAt(0).toUpperCase() + l.slice(1));

    const yearCategories = Object.keys(yearData);
    const yearValues = Object.values(yearData);

    const secLabels = securityLevelDistribution?.map(s => s.name) ?? [];
    const secValues = securityLevelDistribution?.map(s => s.total) ?? [];

    const lineOptions: ApexOptions = {
        chart: { type: 'line', toolbar: { show: false }, fontFamily: "'DM Sans', sans-serif", animations: { enabled: true, dynamicAnimation: { speed: 800 } } },
        stroke: { curve: 'smooth', width: 3 },
        colors: ['#5D87FF'],
        dataLabels: { enabled: false },
        markers: { size: 4, hover: { size: 6 } },
        xaxis: {
            categories: monthlyArchiveTrend?.labels ?? [],
            labels: { style: { colors: '#5a6a85bf', fontSize: '10px', fontFamily: "'DM Sans', sans-serif" }, rotate: -45 },
            axisBorder: { show: false },
            axisTicks: { show: false },
        },
        yaxis: { labels: { style: { colors: '#5a6a85bf', fontSize: '11px', fontFamily: "'DM Sans', sans-serif" } }, min: 0 },
        grid: { borderColor: '#dfe5ef', strokeDashArray: 5 },
        tooltip: { theme: 'light' },
    };

    const radialOptions: ApexOptions = {
        chart: { type: 'radialBar', fontFamily: "'DM Sans', sans-serif" },
        plotOptions: {
            radialBar: {
                hollow: { size: '50%' },
                track: { background: '#dfe5ef', strokeWidth: '100%' },
                dataLabels: {
                    show: true,
                    name: { fontSize: '11px', fontFamily: "'DM Sans', sans-serif", color: '#5a6a85bf', offsetY: -5 },
                    value: { fontSize: '22px', fontWeight: 700, fontFamily: "'DM Sans', sans-serif", color: '#5D87FF', offsetY: 5, formatter: (v: number) => `${v.toFixed(1)}%` },
                },
            },
        },
        fill: { colors: ['#5D87FF'] },
        stroke: { lineCap: 'round' },
        labels: ['Digitalisasi'],
    };

    const statusDonutOptions: ApexOptions = {
        chart: { type: 'donut', fontFamily: "'DM Sans', sans-serif" },
        labels: statusDonutLabels,
        colors: [chartColors[2], chartColors[3], chartColors[4], chartColors[5]],
        dataLabels: { enabled: false },
        legend: { position: 'bottom', fontSize: '11px', fontFamily: "'DM Sans', sans-serif", labels: { colors: '#5a6a85bf' } },
        plotOptions: {
            pie: {
                donut: {
                    size: '65%',
                    labels: {
                        show: true,
                        total: { show: true, label: 'Total', fontSize: '12px', fontFamily: "'DM Sans', sans-serif", color: '#5a6a85bf', formatter: () => `${totalArchives}` },
                        value: { fontSize: '16px', fontFamily: "'DM Sans', sans-serif", fontWeight: 700 },
                    },
                },
            },
        },
        stroke: { show: false },
        tooltip: { theme: 'light' },
    };

    const yearBarOptions: ApexOptions = {
        chart: { type: 'bar', toolbar: { show: false }, fontFamily: "'DM Sans', sans-serif" },
        colors: ['#49BEFF'],
        plotOptions: { bar: { borderRadius: 4, columnWidth: '60%', horizontal: false } },
        dataLabels: { enabled: false },
        xaxis: {
            categories: yearCategories,
            labels: { style: { colors: '#5a6a85bf', fontSize: '10px', fontFamily: "'DM Sans', sans-serif" } },
            axisBorder: { show: false },
            axisTicks: { show: false },
        },
        yaxis: { labels: { style: { colors: '#5a6a85bf', fontSize: '10px', fontFamily: "'DM Sans', sans-serif" } } },
        grid: { borderColor: '#dfe5ef', strokeDashArray: 5 },
        tooltip: { theme: 'light' },
    };

    const secDonutOptions: ApexOptions = {
        chart: { type: 'donut', fontFamily: "'DM Sans', sans-serif" },
        labels: secLabels,
        colors: chartColors.slice(0, secLabels.length),
        dataLabels: { enabled: false },
        legend: { position: 'bottom', fontSize: '10px', fontFamily: "'DM Sans', sans-serif", labels: { colors: '#5a6a85bf' } },
        plotOptions: {
            pie: {
                donut: {
                    size: '65%',
                    labels: { show: true, total: { show: true, label: 'Total', fontSize: '12px', fontFamily: "'DM Sans', sans-serif", color: '#5a6a85bf', formatter: () => `${secValues.reduce((a, b) => a + b, 0)}` }, value: { fontSize: '14px', fontFamily: "'DM Sans', sans-serif", fontWeight: 700 } },
                },
            },
        },
        stroke: { show: false },
        tooltip: { theme: 'light' },
    };

    const unitBarOptions: ApexOptions = {
        chart: { type: 'bar', toolbar: { show: false }, fontFamily: "'DM Sans', sans-serif" },
        colors: ['#13DEB9'],
        plotOptions: { bar: { borderRadius: 4, horizontal: true, barHeight: '50%' } },
        dataLabels: { enabled: true, textAnchor: 'start', style: { colors: ['#5a6a85bf'], fontSize: '11px', fontWeight: 500 }, offsetX: 5, formatter: (v: number) => String(v) },
        xaxis: {
            categories: topUnits?.map(u => u.kode_unit) ?? [],
            labels: { style: { colors: '#5a6a85bf', fontSize: '11px', fontFamily: "'DM Sans', sans-serif" } },
            axisBorder: { show: false },
            axisTicks: { show: false },
        },
        grid: { borderColor: '#dfe5ef', strokeDashArray: 5 },
        tooltip: { theme: 'light' },
    };

    const digitalBarOptions: ApexOptions = {
        chart: { type: 'bar', toolbar: { show: false }, fontFamily: "'DM Sans', sans-serif", stacked: true },
        colors: ['#13DEB9', '#FFAE1F'],
        plotOptions: { bar: { borderRadius: 4, horizontal: true, barHeight: '60%' } },
        dataLabels: { enabled: true, style: { colors: ['#fff'], fontSize: '10px', fontWeight: 600 }, formatter: (v: number) => v > 0 ? String(v) : '' },
        xaxis: {
            categories: digitalPerUnit?.map(u => u.kode_unit) ?? [],
            labels: { style: { colors: '#5a6a85bf', fontSize: '11px', fontFamily: "'DM Sans', sans-serif" } },
            axisBorder: { show: false },
            axisTicks: { show: false },
        },
        grid: { borderColor: '#dfe5ef', strokeDashArray: 5 },
        tooltip: { theme: 'light' },
    };

    const classifications = topClassifications ?? {};
    const classifEntries = Object.entries(classifications);

    const archiveTypeCards = [
        { key: 'aktif', label: 'Arsip Aktif', icon: 'solar:folder-open-linear', color: 'success' },
        { key: 'inaktif', label: 'Arsip Inaktif', icon: 'solar:archive-down-linear', color: 'warning' },
        { key: 'vital', label: 'Arsip Vital', icon: 'solar:shield-linear', color: 'error' },
        { key: 'permanen', label: 'Arsip Permanen', icon: 'solar:infinity-linear', color: 'info' },
    ];

    const locs = storageByLocation ?? [];
    const retAlerts = retentionAlerts ?? [];
    const activities = recentArchiveActivities ?? [];
    const digiUnits = digitalPerUnit ?? [];
    const verif = verificationProgress;
    const density = locationDensity ?? [];

    const verifRadialOptions: ApexOptions = {
        chart: { type: 'radialBar', fontFamily: "'DM Sans', sans-serif" },
        plotOptions: {
            radialBar: {
                hollow: { size: '55%' },
                track: { background: '#dfe5ef', strokeWidth: '100%' },
                dataLabels: {
                    show: true,
                    name: { fontSize: '12px', fontFamily: "'DM Sans', sans-serif", color: '#5a6a85bf', offsetY: -5 },
                    value: { fontSize: '24px', fontWeight: 700, fontFamily: "'DM Sans', sans-serif", color: '#13DEB9', offsetY: 5, formatter: (v: number) => `${v.toFixed(1)}%` },
                },
            },
        },
        fill: { colors: ['#13DEB9'] },
        stroke: { lineCap: 'round' },
        labels: ['Terverifikasi'],
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard Arsip" />
            <div className="flex flex-col gap-6">
                <CardBox>
                    <div className="p-6">
                        <div className="flex items-center gap-4">
                            <span className="flex items-center justify-center size-14 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 text-primary">
                                <Icon icon="solar:archive-linear" className="size-7" />
                            </span>
                            <div>
                                <h1 className="card-title text-xl">Dashboard Arsip</h1>
                                <p className="text-muted-foreground text-xs mt-0.5">Manajerial & detail monitoring kearsipan</p>
                            </div>
                        </div>
                    </div>
                </CardBox>

                <div className="grid gap-[30px] sm:grid-cols-2 lg:grid-cols-4">
                    {archiveTypeCards.map(({ key, label, icon, color }) => {
                        const c: Record<string, { bg: string; text: string; border: string }> = {
                            success: { bg: 'from-success/20 to-success/5', text: 'text-success', border: 'border-success/20' },
                            warning: { bg: 'from-warning/20 to-warning/5', text: 'text-warning', border: 'border-warning/20' },
                            error: { bg: 'from-error/20 to-error/5', text: 'text-error', border: 'border-error/20' },
                            info: { bg: 'from-info/20 to-info/5', text: 'text-info', border: 'border-info/20' },
                        };
                        const s = c[color];
                        return (
                            <div key={key} className={`relative overflow-hidden shadow-none border ${s.border} rounded-lg w-full bg-card p-[30px] hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 cursor-default group`}>
                                <div className="absolute -top-6 -right-6 size-20 rounded-full bg-gradient-to-br opacity-30 group-hover:opacity-50 transition-opacity" style={{ backgroundImage: `linear-gradient(to bottom right, var(--tw-gradient-stops))` }} />
                                <div className="flex items-center justify-between relative z-10">
                                    <div>
                                        <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">{label}</p>
                                        <p className={`mt-1 text-2xl font-bold tracking-tight ${s.text}`}>{Number(statusData[key] ?? 0)}</p>
                                    </div>
                                    <span className={`flex items-center justify-center size-12 rounded-lg bg-gradient-to-br ${s.bg}`}>
                                        <Icon icon={icon} className={`size-6 ${s.text}`} />
                                    </span>
                                </div>
                            </div>
                        );
                    })}
                </div>

                <div className="grid grid-cols-12 gap-6">
                    <div className="lg:col-span-7 col-span-12">
                        <CardBox title="Tren Bulanan" subtitle="Arsip baru per bulan — 12 bulan terakhir">
                            <div className="p-6">
                                <Chart options={lineOptions} series={[{ name: 'Arsip Baru', data: monthlyArchiveTrend?.values ?? [] }]} type="line" height={280} />
                            </div>
                        </CardBox>
                    </div>
                    <div className="lg:col-span-5 col-span-12">
                        <CardBox title="Digitalisasi" subtitle="Persentase arsip digital">
                            <div className="p-6">
                                {storageInfo ? (
                                    <div className="flex flex-col items-center">
                                        <Chart options={radialOptions} series={[storageInfo.digital_percentage]} type="radialBar" height={200} />
                                        <div className="grid grid-cols-2 gap-3 w-full mt-2">
                                            <div className="text-center p-3 rounded-lg border border-border bg-gradient-to-br from-primary/5 to-transparent">
                                                <p className="text-muted-foreground text-xs">Total Arsip</p>
                                                <p className="text-lg font-bold text-primary">{storageInfo.total_archives}</p>
                                            </div>
                                            <div className="text-center p-3 rounded-lg border border-border bg-gradient-to-br from-success/5 to-transparent">
                                                <p className="text-muted-foreground text-xs">Dengan File</p>
                                                <p className="text-lg font-bold text-success">{storageInfo.total_files}</p>
                                            </div>
                                        </div>
                                        <div className="mt-3 w-full">
                                            <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
                                                <span>Penyimpanan</span>
                                                <span>{storageInfo.file_size_mb} MB / {storageInfo.capacity_mb} MB</span>
                                            </div>
                                            <div className="h-2 bg-border rounded-full overflow-hidden">
                                                <div className="h-full rounded-full bg-gradient-to-r from-primary to-info transition-all duration-700" style={{ width: `${Math.min(storageInfo.usage_percentage, 100)}%` }} />
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center gap-2 py-12 text-center">
                                        <Icon icon="solar:hard-drive-linear" className="size-10 text-muted-foreground/40" />
                                        <p className="text-muted-foreground text-sm">Tidak ada data</p>
                                    </div>
                                )}
                            </div>
                        </CardBox>
                    </div>
                </div>

                <div className="grid grid-cols-12 gap-6">
                    <div className="lg:col-span-4 col-span-12">
                        <CardBox title="Status Arsip" subtitle="Distribusi per status">
                            <div className="p-6">
                                {statusDonutSeries.some(v => v > 0) ? (
                                    <Chart options={statusDonutOptions} series={statusDonutSeries} type="donut" height={240} />
                                ) : (
                                    <div className="flex flex-col items-center gap-2 py-12 text-center">
                                        <Icon icon="solar:pie-chart-linear" className="size-10 text-muted-foreground/40" />
                                        <p className="text-muted-foreground text-sm">Belum ada data</p>
                                    </div>
                                )}
                            </div>
                        </CardBox>
                    </div>
                    <div className="lg:col-span-4 col-span-12">
                        <CardBox title="Per Tahun" subtitle="Jumlah arsip per tahun">
                            <div className="p-6">
                                {yearCategories.length > 0 ? (
                                    <Chart options={yearBarOptions} series={[{ name: 'Arsip', data: yearValues }]} type="bar" height={240} />
                                ) : (
                                    <div className="flex flex-col items-center gap-2 py-12 text-center">
                                        <Icon icon="solar:chart-linear" className="size-10 text-muted-foreground/40" />
                                        <p className="text-muted-foreground text-sm">Belum ada data</p>
                                    </div>
                                )}
                            </div>
                        </CardBox>
                    </div>
                    <div className="lg:col-span-4 col-span-12">
                        <CardBox title="SKKA" subtitle="Distribusi tingkat keamanan">
                            <div className="p-6">
                                {secValues.length > 0 && secValues.some(v => v > 0) ? (
                                    <Chart options={secDonutOptions} series={secValues} type="donut" height={240} />
                                ) : (
                                    <div className="flex flex-col items-center gap-2 py-12 text-center">
                                        <Icon icon="solar:shield-linear" className="size-10 text-muted-foreground/40" />
                                        <p className="text-muted-foreground text-sm">Belum ada data</p>
                                    </div>
                                )}
                            </div>
                        </CardBox>
                    </div>
                </div>

                <div className="grid grid-cols-12 gap-6">
                    <div className="lg:col-span-6 col-span-12">
                        <CardBox title="Penyimpanan per Lokasi" subtitle="Rak / boks dengan arsip terbanyak">
                            <div className="p-6">
                                {locs.length > 0 ? (
                                    <div className="overflow-x-auto">
                                        <table className="w-full text-sm">
                                            <thead>
                                                <tr className="border-b border-border">
                                                    <th className="text-left py-2 px-2 text-muted-foreground font-medium text-xs uppercase tracking-wider">Ruang</th>
                                                    <th className="text-left py-2 px-2 text-muted-foreground font-medium text-xs uppercase tracking-wider">Rak</th>
                                                    <th className="text-left py-2 px-2 text-muted-foreground font-medium text-xs uppercase tracking-wider">Box</th>
                                                    <th className="text-right py-2 px-2 text-muted-foreground font-medium text-xs uppercase tracking-wider">Arsip</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {locs.map((loc, idx) => (
                                                    <tr key={idx} className="border-b border-border hover:bg-lightprimary/50 transition-colors">
                                                        <td className="py-2.5 px-2">{loc.ruang}</td>
                                                        <td className="py-2.5 px-2 text-muted-foreground">{loc.rak}</td>
                                                        <td className="py-2.5 px-2 text-muted-foreground">{loc.box}</td>
                                                        <td className="py-2.5 px-2 text-right">
                                                            <span className="inline-flex items-center justify-center min-w-8 h-6 px-2 rounded-full text-xs font-semibold bg-primary/10 text-primary">{loc.total}</span>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center gap-2 py-8 text-center">
                                        <Icon icon="solar:map-point-linear" className="size-8 text-muted-foreground/40" />
                                        <p className="text-muted-foreground text-sm">Belum ada data lokasi</p>
                                    </div>
                                )}
                            </div>
                        </CardBox>
                    </div>
                    <div className="lg:col-span-6 col-span-12">
                        <CardBox title="Peringatan Retensi" subtitle={`${retAlerts.length} arsip mendekati batas retensi`}>
                            <div className="p-6">
                                {retAlerts.length > 0 ? (
                                    <div className="space-y-2">
                                        {retAlerts.map((a) => (
                                            <div key={a.id} className="flex items-start gap-3 p-2.5 rounded-lg hover:bg-lightprimary transition-colors">
                                                <span className="flex items-center justify-center size-8 shrink-0 rounded-lg bg-warning/10 text-warning">
                                                    <Icon icon="solar:clock-alert-linear" className="size-4" />
                                                </span>
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center justify-between gap-2">
                                                        <p className="text-sm font-medium truncate">{a.judul_arsip}</p>
                                                        <Badge variant={retentionBadge[a.nasib_akhir] ?? 'outline'} className="shrink-0 text-[10px] capitalize">{a.nasib_akhir ?? '-'}</Badge>
                                                    </div>
                                                    <p className="text-xs text-muted-foreground mt-0.5">{a.nomor_arsip} · Tahun {a.tahun}</p>
                                                    <p className="text-[10px] text-muted-foreground/60 mt-0.5">{a.keterangan}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center gap-2 py-8 text-center">
                                        <Icon icon="solar:clock-check-linear" className="size-8 text-muted-foreground/40" />
                                        <p className="text-muted-foreground text-sm">Tidak ada peringatan retensi</p>
                                    </div>
                                )}
                            </div>
                        </CardBox>
                    </div>
                </div>

                <CardBox title="Aktivitas Arsip Terbaru" subtitle="Riwayat perubahan dan aksi pada arsip">
                    <div className="p-6">
                        {activities.length > 0 ? (
                            <div className="relative">
                                <div className="absolute left-[19px] top-2 bottom-2 w-0.5 bg-border" />
                                <div className="space-y-4">
                                    {activities.map((act) => {
                                        const isCreated = act.action === 'created';
                                        const isDeleted = act.action === 'deleted';
                                        const dotColor = isCreated ? 'bg-success' : isDeleted ? 'bg-error' : 'bg-primary';
                                        return (
                                            <div key={act.id} className="relative flex items-start gap-4 pl-0">
                                                <span className={`relative z-10 flex items-center justify-center size-[38px] shrink-0 rounded-full ${isCreated ? 'bg-success/10' : isDeleted ? 'bg-error/10' : 'bg-primary/10'}`}>
                                                    <Icon icon={actionIcon[act.action] ?? 'solar:info-circle-linear'} className={`size-4 ${isCreated ? 'text-success' : isDeleted ? 'text-error' : 'text-primary'}`} />
                                                </span>
                                                <div className="flex-1 min-w-0 pt-1.5">
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-sm font-medium">{act.user}</span>
                                                        <span className="text-xs text-muted-foreground capitalize">{act.action}</span>
                                                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground capitalize">{act.module}</span>
                                                    </div>
                                                    <p className="text-xs text-muted-foreground mt-0.5">{act.description}</p>
                                                    <p className="text-[10px] text-muted-foreground/50 mt-0.5">{act.created_at}</p>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center py-10 text-center">
                                <span className="flex items-center justify-center size-12 rounded-full bg-muted mb-3">
                                    <Icon icon="solar:clock-linear" className="size-6 text-muted-foreground/50" />
                                </span>
                                <p className="text-muted-foreground text-sm">Belum ada aktivitas</p>
                            </div>
                        )}
                    </div>
                </CardBox>

                <div className="grid grid-cols-12 gap-6">
                    <div className="lg:col-span-6 col-span-12">
                        <CardBox title="Unit Teraktif" subtitle="Unit dengan arsip terbanyak">
                            <div className="p-6">
                                {topUnits && topUnits.length > 0 ? (
                                    <Chart options={unitBarOptions} series={[{ name: 'Arsip', data: topUnits.map(u => u.total) }]} type="bar" height={Math.max(200, topUnits.length * 50)} />
                                ) : (
                                    <div className="flex flex-col items-center gap-2 py-12 text-center">
                                        <Icon icon="solar:building-linear" className="size-10 text-muted-foreground/40" />
                                        <p className="text-muted-foreground text-sm">Belum ada data</p>
                                    </div>
                                )}
                            </div>
                        </CardBox>
                    </div>
                    <div className="lg:col-span-6 col-span-12">
                        <CardBox title="Klasifikasi Teratas" subtitle={`${classifEntries.length} klasifikasi dengan arsip terbanyak`}>
                            <div className="p-6">
                                {classifEntries.length > 0 ? (
                                    <div className="space-y-2">
                                        {classifEntries.map(([name, total], idx) => {
                                            const maxVal = Math.max(...classifEntries.map(([, v]) => v), 1);
                                            const pct = (total / maxVal) * 100;
                                            return (
                                                <div key={name} className="flex items-center gap-3 p-2 rounded-lg hover:bg-lightprimary transition-colors">
                                                    <span className={`flex items-center justify-center size-7 rounded-full text-xs font-bold shrink-0 ${
                                                        idx === 0 ? 'bg-warning/20 text-warning' :
                                                        idx === 1 ? 'bg-primary/20 text-primary' :
                                                        idx === 2 ? 'bg-success/20 text-success' :
                                                        'bg-muted text-muted-foreground'
                                                    }`}>
                                                        {idx + 1}
                                                    </span>
                                                    <div className="flex-1 min-w-0">
                                                        <div className="flex items-center justify-between">
                                                            <p className="text-sm font-medium truncate">{name}</p>
                                                            <span className="text-xs font-semibold text-muted-foreground ml-2">{total}</span>
                                                        </div>
                                                        <div className="h-1.5 bg-border rounded-full mt-1 overflow-hidden">
                                                            <div
                                                                className={`h-full rounded-full transition-all duration-700 ${
                                                                    idx === 0 ? 'bg-warning' :
                                                                    idx === 1 ? 'bg-primary' :
                                                                    idx === 2 ? 'bg-success' :
                                                                    'bg-muted-foreground/30'
                                                                }`}
                                                                style={{ width: `${pct}%` }}
                                                            />
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center gap-2 py-12 text-center">
                                        <Icon icon="solar:book-bookmark-linear" className="size-10 text-muted-foreground/40" />
                                        <p className="text-muted-foreground text-sm">Belum ada data klasifikasi</p>
                                    </div>
                                )}
                            </div>
                        </CardBox>
                    </div>
                </div>

                <div className="grid grid-cols-12 gap-6">
                    <div className="lg:col-span-7 col-span-12">
                        <CardBox title="Digital vs Fisik per Unit" subtitle="Persentase digitalisasi per unit kerja">
                            <div className="p-6">
                                {digiUnits.length > 0 ? (
                                    <Chart options={digitalBarOptions} series={[
                                        { name: 'Digital', data: digiUnits.map(u => u.digital) },
                                        { name: 'Fisik', data: digiUnits.map(u => u.fisik) },
                                    ]} type="bar" height={Math.max(200, digiUnits.length * 50)} />
                                ) : (
                                    <div className="flex flex-col items-center gap-2 py-12 text-center">
                                        <Icon icon="solar:chart-linear" className="size-10 text-muted-foreground/40" />
                                        <p className="text-muted-foreground text-sm">Belum ada data</p>
                                    </div>
                                )}
                            </div>
                        </CardBox>
                    </div>
                    <div className="lg:col-span-5 col-span-12">
                        <CardBox title="Progress Verifikasi" subtitle="Arsip terverifikasi vs pending">
                            <div className="p-6">
                                {verif && verif.total > 0 ? (
                                    <div className="flex flex-col items-center">
                                        <Chart options={verifRadialOptions} series={[verif.persentase]} type="radialBar" height={220} />
                                        <div className="grid grid-cols-2 gap-4 w-full mt-2">
                                            <div className="text-center p-3 rounded-lg border border-border bg-gradient-to-br from-success/5 to-transparent">
                                                <p className="text-muted-foreground text-xs">Terverifikasi</p>
                                                <p className="text-lg font-bold text-success">{verif.verified}</p>
                                            </div>
                                            <div className="text-center p-3 rounded-lg border border-border bg-gradient-to-br from-warning/5 to-transparent">
                                                <p className="text-muted-foreground text-xs">Pending</p>
                                                <p className="text-lg font-bold text-warning">{verif.pending}</p>
                                            </div>
                                        </div>
                                        <div className="mt-3 w-full">
                                            <div className="h-2 bg-border rounded-full overflow-hidden">
                                                <div className="h-full rounded-full bg-gradient-to-r from-success to-primary transition-all duration-700" style={{ width: `${verif.persentase}%` }} />
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center gap-2 py-12 text-center">
                                        <Icon icon="solar:checkbox-linear" className="size-10 text-muted-foreground/40" />
                                        <p className="text-muted-foreground text-sm">Belum ada data</p>
                                    </div>
                                )}
                            </div>
                        </CardBox>
                    </div>
                </div>

                <CardBox title="Arsip Terbaru" subtitle={`${archives.length} arsip terakhir`}>
                    <div className="p-6">
                        {archives.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="border-b border-border">
                                            <th className="text-left py-3 px-2 text-muted-foreground font-medium text-xs uppercase tracking-wider">No. Arsip</th>
                                            <th className="text-left py-3 px-2 text-muted-foreground font-medium text-xs uppercase tracking-wider">Judul</th>
                                            <th className="text-left py-3 px-2 text-muted-foreground font-medium text-xs uppercase tracking-wider">Unit</th>
                                            <th className="text-left py-3 px-2 text-muted-foreground font-medium text-xs uppercase tracking-wider">Klasifikasi</th>
                                            <th className="text-left py-3 px-2 text-muted-foreground font-medium text-xs uppercase tracking-wider">Status</th>
                                            <th className="text-right py-3 px-2 text-muted-foreground font-medium text-xs uppercase tracking-wider">Tanggal</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {archives.map((a) => (
                                            <tr key={a.id} className="border-b border-border hover:bg-lightprimary/50 transition-colors">
                                                <td className="py-3 px-2 font-medium">{a.nomor_arsip}</td>
                                                <td className="py-3 px-2 max-w-[200px] truncate">{a.judul_arsip}</td>
                                                <td className="py-3 px-2 text-muted-foreground">{a.unit?.nama_unit ?? '-'}</td>
                                                <td className="py-3 px-2 text-muted-foreground">{a.classification?.nama_klasifikasi ?? a.classification?.nama ?? '-'}</td>
                                                <td className="py-3 px-2">
                                                    <Badge variant={statusBadge[a.status] ?? 'outline'} className="capitalize">{a.status}</Badge>
                                                </td>
                                                <td className="py-3 px-2 text-right text-muted-foreground text-xs">{a.created_at}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center py-10 text-center">
                                <span className="flex items-center justify-center size-14 rounded-full bg-muted mb-3">
                                    <Icon icon="solar:archive-linear" className="size-7 text-muted-foreground/50" />
                                </span>
                                <p className="text-muted-foreground text-sm">Belum ada arsip</p>
                            </div>
                        )}
                    </div>
                </CardBox>

                <CardBox title="Density Heatmap" subtitle="Persebaran arsip per lokasi penyimpanan">
                    <div className="p-6">
                        {density.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="border-b border-border">
                                            <th className="text-left py-3 px-2 text-muted-foreground font-medium text-xs uppercase tracking-wider">Ruang</th>
                                            <th className="text-left py-3 px-2 text-muted-foreground font-medium text-xs uppercase tracking-wider">Rak</th>
                                            <th className="text-right py-3 px-2 text-muted-foreground font-medium text-xs uppercase tracking-wider">Total Arsip</th>
                                            <th className="text-right py-3 px-2 text-muted-foreground font-medium text-xs uppercase tracking-wider">Indikator</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {density.map((d, idx) => {
                                            const maxDensity = Math.max(...density.map(x => x.total), 1);
                                            const pct = (d.total / maxDensity) * 100;
                                            const heatColor = pct >= 80 ? 'bg-error/20 text-error' :
                                                              pct >= 50 ? 'bg-warning/20 text-warning' :
                                                              'bg-success/20 text-success';
                                            return (
                                                <tr key={idx} className="border-b border-border hover:bg-lightprimary/50 transition-colors">
                                                    <td className="py-3 px-2 font-medium">{d.ruang}</td>
                                                    <td className="py-3 px-2 text-muted-foreground">{d.rak}</td>
                                                    <td className="py-3 px-2 text-right font-semibold">{d.total}</td>
                                                    <td className="py-3 px-2 text-right">
                                                        <div className="flex items-center justify-end gap-2">
                                                            <div className="w-24 h-2 bg-border rounded-full overflow-hidden">
                                                                <div className={`h-full rounded-full transition-all duration-700 ${
                                                                    pct >= 80 ? 'bg-error' : pct >= 50 ? 'bg-warning' : 'bg-success'
                                                                }`} style={{ width: `${pct}%` }} />
                                                            </div>
                                                            <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${heatColor}`}>
                                                                {pct >= 80 ? 'Padat' : pct >= 50 ? 'Sedang' : 'Ringan'}
                                                            </span>
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center py-10 text-center">
                                <span className="flex items-center justify-center size-14 rounded-full bg-muted mb-3">
                                    <Icon icon="solar:map-point-linear" className="size-7 text-muted-foreground/50" />
                                </span>
                                <p className="text-muted-foreground text-sm">Belum ada data lokasi</p>
                            </div>
                        )}
                    </div>
                </CardBox>
            </div>
        </AppLayout>
    );
}
