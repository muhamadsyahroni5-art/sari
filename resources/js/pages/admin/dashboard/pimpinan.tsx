import { Head, usePage, Link } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import CardBox from '@/components/shared/CardBox';
import { Badge } from '@/components/ui/badge';
import type { BreadcrumbItem } from '@/types';
import { Icon } from '@iconify/react';
import Chart from 'react-apexcharts';
import type { ApexOptions } from 'apexcharts';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/admin/dashboard' },
    { title: 'Pimpinan', href: '/admin/dashboard/pimpinan' },
];

interface Summary {
    total_archives: number;
    active_archives: number;
    inactive_archives: number;
    digitizations: number;
}

interface PendingApproval {
    id: number;
    type: string;
    description: string;
    created_at: string;
}

interface ActivityLog {
    id: number;
    user: { name: string } | null;
    action: string;
    module: string;
    description: string | null;
    created_at: string;
}

interface TrendData {
    labels: string[];
    values: number[];
}

interface SuratTrendData {
    labels: string[];
    incoming: number[];
    outgoing: number[];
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

interface TopUnit {
    kode_unit: string;
    total: number;
}

const typeConfig: Record<string, { label: string; color: 'default' | 'secondary' | 'destructive' | 'outline'; icon: string; route: string }> = {
    digitization: { label: 'Digitasi', color: 'default', icon: 'solar:scanner-linear', route: 'admin.digitizations.index' },
    disposal: { label: 'Penyusutan', color: 'destructive', icon: 'solar:trash-bin-trash-linear', route: 'admin.disposals.index' },
    outgoing_letter: { label: 'Surat Keluar', color: 'secondary', icon: 'solar:send-square-linear', route: 'admin.outgoing-letters.index' },
};

const chartColors = ['#5D87FF', '#13DEB9', '#FFAE1F', '#FA896B', '#8754EC'];

export default function DashboardPimpinan({
    summary,
    pendingApprovals,
    recentLogs,
    monthlyArchiveTrend,
    monthlyDigitizationTrend,
    monthlySuratTrend,
    storageInfo,
    topUnits,
    overdueBorrows,
}: {
    summary: Summary;
    pendingApprovals: PendingApproval[];
    recentLogs: ActivityLog[];
    monthlyArchiveTrend: TrendData;
    monthlyDigitizationTrend: TrendData;
    monthlySuratTrend: SuratTrendData;
    storageInfo: StorageInfo;
    topUnits: TopUnit[];
    overdueBorrows: number;
}) {
    const { auth } = usePage().props as unknown as { auth: { user: { name: string } } };
    const approvals = pendingApprovals ?? [];
    const logs = recentLogs ?? [];
    const digitasiCount = approvals.filter((p) => p.type === 'digitization').length;
    const disposalCount = approvals.filter((p) => p.type === 'disposal').length;
    const suratCount = approvals.filter((p) => p.type === 'outgoing_letter').length;
    const approvalTotal = digitasiCount + disposalCount + suratCount;

    const timeAgo = (date: string) => {
        const diff = Date.now() - new Date(date).getTime();
        const mins = Math.floor(diff / 60000);
        if (mins < 1) return 'baru saja';
        if (mins < 60) return `${mins}m`;
        const hours = Math.floor(mins / 60);
        if (hours < 24) return `${hours}j`;
        const days = Math.floor(hours / 24);
        if (days < 30) return `${days}h`;
        return `${Math.floor(days / 30)}bln`;
    };

    const lineOptions: ApexOptions = {
        chart: { type: 'line', toolbar: { show: false }, fontFamily: "'DM Sans', sans-serif", animations: { enabled: true, dynamicAnimation: { speed: 800 } } },
        stroke: { curve: 'smooth', width: 3 },
        dataLabels: { enabled: false },
        markers: { size: 4, hover: { size: 6 } },
        xaxis: {
            categories: monthlyArchiveTrend?.labels ?? [],
            labels: { style: { colors: '#5a6a85bf', fontSize: '10px', fontFamily: "'DM Sans', sans-serif" }, rotate: -45 },
            axisBorder: { show: false },
            axisTicks: { show: false },
        },
        yaxis: {
            labels: { style: { colors: '#5a6a85bf', fontSize: '11px', fontFamily: "'DM Sans', sans-serif" } },
            min: 0,
        },
        grid: { borderColor: '#dfe5ef', strokeDashArray: 5 },
        tooltip: { theme: 'light', shared: true },
        legend: { position: 'top', fontSize: '12px', fontFamily: "'DM Sans', sans-serif", labels: { colors: '#5a6a85bf' } },
    };

    const suratOptions: ApexOptions = {
        ...lineOptions,
        xaxis: {
            ...lineOptions.xaxis,
            categories: monthlySuratTrend?.labels ?? [],
        },
        stroke: { curve: 'smooth', width: 2 },
        colors: ['#5D87FF', '#FFAE1F'],
        legend: { position: 'top', fontSize: '12px', fontFamily: "'DM Sans', sans-serif", labels: { colors: '#5a6a85bf' } },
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
                    value: { fontSize: '22px', fontWeight: 700, fontFamily: "'DM Sans', sans-serif", color: '#13DEB9', offsetY: 5, formatter: (v: number) => `${v.toFixed(1)}%` },
                },
            },
        },
        fill: { colors: ['#13DEB9'] },
        stroke: { lineCap: 'round' },
        labels: ['Digitalisasi'],
    };

    const approvalBarOptions: ApexOptions = {
        chart: { type: 'bar', toolbar: { show: false }, fontFamily: "'DM Sans', sans-serif" },
        colors: ['#5D87FF', '#FA896B', '#FFAE1F'],
        plotOptions: { bar: { borderRadius: 6, columnWidth: '55%', horizontal: false, distributed: false } },
        dataLabels: { enabled: false },
        xaxis: {
            categories: ['Digitasi', 'Penyusutan', 'Surat'],
            labels: { style: { colors: '#5a6a85bf', fontSize: '11px', fontFamily: "'DM Sans', sans-serif" } },
            axisBorder: { show: false },
            axisTicks: { show: false },
        },
        yaxis: { labels: { style: { colors: '#5a6a85bf', fontSize: '11px', fontFamily: "'DM Sans', sans-serif" } } },
        grid: { borderColor: '#dfe5ef', strokeDashArray: 5 },
        tooltip: { theme: 'light' },
    };

    const kpiCards = [
        {
            label: 'Perlu Persetujuan',
            value: approvalTotal,
            icon: 'solar:bell-linear',
            color: 'primary',
            detail: `${digitasiCount} digitasi · ${suratCount} surat · ${disposalCount} penyusutan`,
        },
        {
            label: 'Total Digitalisasi',
            value: summary?.digitizations ?? 0,
            icon: 'solar:scanner-linear',
            color: 'success',
            detail: `${storageInfo?.digital_percentage ?? 0}% arsip telah didigitalisasi`,
        },
        {
            label: 'Arsip Dipinjam',
            value: summary?.active_archives_borrowed ?? 0,
            icon: 'solar:book-linear',
            color: 'info',
            detail: `${overdueBorrows ?? 0} melewati batas waktu`,
        },
        {
            label: 'Penyusutan Tertunda',
            value: summary?.pending_disposals ?? disposalCount,
            icon: 'solar:trash-bin-trash-linear',
            color: 'error',
            detail: 'Menunggu proses review & approval',
        },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard Pimpinan" />
            <div className="flex flex-col gap-6">
                <CardBox>
                    <div className="p-6 sm:flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <span className="flex items-center justify-center size-14 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 text-primary">
                                <Icon icon="solar:user-linear" className="size-7" />
                            </span>
                            <div>
                                <h1 className="card-title text-xl">Dashboard Pimpinan</h1>
                                <p className="text-muted-foreground text-xs mt-0.5">
                                    Selamat datang, {auth?.user?.name ?? 'Pimpinan'} — Pantau perkembangan arsip dan ambil keputusan
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3 mt-4 sm:mt-0">
                            <Link href={route('admin.archives.index')} className="ui-button border border-border text-foreground px-4 py-2 rounded-md text-xs font-medium hover:bg-lightprimary transition-colors inline-flex items-center gap-2">
                                <Icon icon="solar:archive-linear" className="size-4" />
                                Kelola Arsip
                            </Link>
                        </div>
                    </div>
                </CardBox>

                <div className="grid gap-[30px] sm:grid-cols-2 lg:grid-cols-4">
                    {kpiCards.map((card) => {
                        const c: Record<string, { bg: string; text: string; border: string }> = {
                            primary: { bg: 'from-primary/20 to-primary/5', text: 'text-primary', border: 'border-primary/20' },
                            success: { bg: 'from-success/20 to-success/5', text: 'text-success', border: 'border-success/20' },
                            info: { bg: 'from-info/20 to-info/5', text: 'text-info', border: 'border-info/20' },
                            error: { bg: 'from-error/20 to-error/5', text: 'text-error', border: 'border-error/20' },
                        };
                        const style = c[card.color];
                        return (
                            <div
                                key={card.label}
                                className={`relative overflow-hidden shadow-none border ${style.border} rounded-lg w-full bg-card p-[30px] hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 cursor-default group`}
                            >
                                <div className="absolute -top-6 -right-6 size-20 rounded-full bg-gradient-to-br ${style.bg} opacity-30 group-hover:opacity-50 transition-opacity" />
                                <div className="flex items-center justify-between relative z-10">
                                    <div>
                                        <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">{card.label}</p>
                                        <p className={`mt-1 text-2xl font-bold tracking-tight ${style.text}`}>{card.value}</p>
                                        <p className="text-muted-foreground mt-1 text-xs">{card.detail}</p>
                                    </div>
                                    <span className={`flex items-center justify-center size-12 rounded-lg bg-gradient-to-br ${style.bg}`}>
                                        <Icon icon={card.icon} className={`size-6 ${style.text}`} />
                                    </span>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {approvalTotal > 0 && (
                    <div className="relative overflow-hidden rounded-xl border-2 border-primary/30 bg-gradient-to-br from-primary/5 via-primary/5 to-transparent p-6 hover:shadow-lg transition-all duration-300 group">
                        <div className="absolute -top-10 -right-10 size-40 rounded-full bg-primary/5 group-hover:bg-primary/10 transition-colors" />
                        <div className="relative z-10 sm:flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <span className="flex items-center justify-center size-14 rounded-full bg-primary/10 text-primary animate-pulse">
                                    <Icon icon="solar:bell-linear" className="size-7" />
                                </span>
                                <div>
                                    <h3 className="text-lg font-semibold text-foreground">
                                        {approvalTotal} Persetujuan Menunggu Tindakan Anda
                                    </h3>
                                    <p className="text-muted-foreground text-sm mt-0.5">
                                        {digitasiCount > 0 && `${digitasiCount} digitasi`}
                                        {digitasiCount > 0 && suratCount > 0 && ' · '}
                                        {suratCount > 0 && `${suratCount} surat keluar`}
                                        {(digitasiCount > 0 || suratCount > 0) && disposalCount > 0 && ' · '}
                                        {disposalCount > 0 && `${disposalCount} penyusutan`}
                                        {' — perlu review dan keputusan Anda'}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 mt-4 sm:mt-0">
                                {digitasiCount > 0 && (
                                    <Link href={route('admin.digitizations.index')} className="ui-button bg-primary text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-primaryemphasis transition-all inline-flex items-center gap-2 shadow-md hover:shadow-lg">
                                        <Icon icon="solar:scanner-linear" className="size-4" />
                                        Lihat Digitasi
                                    </Link>
                                )}
                                {suratCount > 0 && (
                                    <Link href={route('admin.outgoing-letters.index')} className="ui-button border border-border text-foreground px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-lightprimary transition-colors inline-flex items-center gap-2">
                                        <Icon icon="solar:send-square-linear" className="size-4" />
                                        Surat Keluar
                                    </Link>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                <div className="grid grid-cols-12 gap-6">
                    <div className="lg:col-span-8 col-span-12">
                        <CardBox title="Tren Bulanan" subtitle="Arsip & Digitalisasi — 12 bulan terakhir">
                            <div className="p-6">
                                <Chart
                                    options={lineOptions}
                                    series={[
                                        { name: 'Arsip', data: monthlyArchiveTrend?.values ?? [], color: '#5D87FF' },
                                        { name: 'Digitalisasi', data: monthlyDigitizationTrend?.values ?? [], color: '#13DEB9' },
                                    ]}
                                    type="line"
                                    height={300}
                                />
                            </div>
                        </CardBox>
                    </div>
                    <div className="lg:col-span-4 col-span-12">
                        <CardBox title="Digitalisasi" subtitle="Persentase arsip digital">
                            <div className="p-6">
                                {storageInfo ? (
                                    <div className="flex flex-col items-center">
                                        <Chart options={radialOptions} series={[storageInfo.digital_percentage]} type="radialBar" height={220} />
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
                                                <div
                                                    className="h-full rounded-full bg-gradient-to-r from-primary to-info transition-all duration-700"
                                                    style={{ width: `${Math.min(storageInfo.usage_percentage, 100)}%` }}
                                                />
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
                    <div className="col-span-12">
                        <CardBox title="Tren Surat" subtitle="Surat masuk & keluar — 12 bulan terakhir">
                            <div className="p-6">
                                <Chart
                                    options={suratOptions}
                                    series={[
                                        { name: 'Surat Masuk', data: monthlySuratTrend?.incoming ?? [] },
                                        { name: 'Surat Keluar', data: monthlySuratTrend?.outgoing ?? [] },
                                    ]}
                                    type="line"
                                    height={280}
                                />
                            </div>
                        </CardBox>
                    </div>
                </div>

                <div className="grid grid-cols-12 gap-6">
                    <div className="lg:col-span-7 col-span-12">
                        <CardBox title="Persetujuan Tertunda" subtitle={`${approvals.length} item menunggu`}>
                            <div className="p-6">
                                {approvals.length > 0 ? (
                                    <div className="space-y-2 max-h-[400px] overflow-y-auto pr-1">
                                        {approvals.map((item) => {
                                            const cfg = typeConfig[item.type] ?? { label: item.type, color: 'outline' as const, icon: 'solar:document-linear', route: 'admin.dashboard.index' };
                                            return (
                                                <Link
                                                    key={item.id}
                                                    href={route(cfg.route)}
                                                    className="flex items-center justify-between rounded-lg border border-border p-3 text-sm hover:bg-lightprimary hover:border-primary/30 hover:-translate-y-0.5 transition-all duration-200 group cursor-pointer"
                                                >
                                                    <div className="flex items-center gap-3 min-w-0 flex-1">
                                                        <span className={`flex items-center justify-center size-9 rounded-lg shrink-0 ${
                                                            item.type === 'digitization' ? 'bg-primary/10 text-primary' :
                                                            item.type === 'disposal' ? 'bg-error/10 text-error' :
                                                            'bg-warning/10 text-warning'
                                                        }`}>
                                                            <Icon icon={cfg.icon} className="size-4" />
                                                        </span>
                                                        <div className="min-w-0 flex-1">
                                                            <p className="font-medium truncate group-hover:text-primary transition-colors">{item.description}</p>
                                                            <p className="text-muted-foreground text-xs mt-0.5 flex items-center gap-1">
                                                                <Icon icon="solar:clock-circle-linear" className="size-3" />
                                                                {item.created_at}
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <Badge variant={cfg.color} className="ml-2 shrink-0">{cfg.label}</Badge>
                                                </Link>
                                            );
                                        })}
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center justify-center py-10 text-center">
                                        <span className="flex items-center justify-center size-14 rounded-full bg-success/10 mb-3">
                                            <Icon icon="solar:check-circle-linear" className="size-7 text-success" />
                                        </span>
                                        <p className="text-muted-foreground text-sm font-medium">Semua persetujuan telah diproses</p>
                                        <p className="text-muted-foreground text-xs mt-1">Tidak ada item menunggu</p>
                                    </div>
                                )}
                            </div>
                        </CardBox>
                    </div>
                    <div className="lg:col-span-5 col-span-12">
                        <CardBox title="Unit Teraktif" subtitle="5 unit dengan arsip terbanyak">
                            <div className="p-6">
                                {topUnits && topUnits.length > 0 ? (
                                    <div className="space-y-2">
                                        {topUnits.map((unit, idx) => {
                                            const maxVal = Math.max(...topUnits.map(u => u.total), 1);
                                            const pct = (unit.total / maxVal) * 100;
                                            return (
                                                <div key={unit.kode_unit} className="flex items-center gap-3 p-2 rounded-lg hover:bg-lightprimary transition-colors">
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
                                                            <p className="text-sm font-medium truncate">{unit.kode_unit}</p>
                                                            <span className="text-xs font-semibold text-muted-foreground ml-2">{unit.total}</span>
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
                                    <div className="flex flex-col items-center justify-center py-10 text-center">
                                        <Icon icon="solar:building-linear" className="size-10 text-muted-foreground/40 mb-2" />
                                        <p className="text-muted-foreground text-sm">Belum ada data unit</p>
                                    </div>
                                )}
                                {overdueBorrows > 0 && (
                                    <div className="mt-4 p-3 rounded-lg border border-error/20 bg-error/5 flex items-center gap-3">
                                        <Icon icon="solar:danger-triangle-linear" className="size-5 text-error shrink-0" />
                                        <p className="text-xs text-error">
                                            <span className="font-semibold">{overdueBorrows}</span> peminjaman melewati batas waktu pengembalian
                                        </p>
                                    </div>
                                )}
                            </div>
                        </CardBox>
                    </div>
                </div>

                <CardBox title="Aktivitas Terbaru" subtitle="10 aktivitas terkini dalam sistem">
                    <div className="p-6">
                        {logs.length > 0 ? (
                            <div className="space-y-1">
                                {logs.map((log, idx) => (
                                    <div key={log.id} className="flex items-start gap-3 p-3 rounded-lg hover:bg-lightprimary transition-colors">
                                        <div className="relative flex flex-col items-center">
                                            <span className="flex items-center justify-center size-8 rounded-full bg-primary/10 text-primary shrink-0">
                                                <Icon icon="solar:user-linear" className="size-3.5" />
                                            </span>
                                            {idx < logs.length - 1 && <div className="w-px flex-1 bg-border mt-1" />}
                                        </div>
                                        <div className="min-w-0 flex-1 pt-0.5">
                                            <p className="text-sm font-medium">{log.user?.name ?? 'System'}</p>
                                            <p className="text-muted-foreground text-xs">{log.description ?? log.action}</p>
                                        </div>
                                        <span className="text-muted-foreground text-xs shrink-0 pt-0.5" title={log.created_at}>
                                            {timeAgo(log.created_at)}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center py-10 text-center">
                                <span className="flex items-center justify-center size-14 rounded-full bg-muted mb-3">
                                    <Icon icon="solar:clock-linear" className="size-7 text-muted-foreground/50" />
                                </span>
                                <p className="text-muted-foreground text-sm">Belum ada aktivitas</p>
                            </div>
                        )}
                    </div>
                </CardBox>
            </div>
        </AppLayout>
    );
}
