import DashboardTabs from '@/components/dashboard-tabs';
import CardBox from '@/components/shared/CardBox';
import { Badge } from '@/components/ui/badge';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import { Icon } from '@iconify/react';
import { Head, usePage } from '@inertiajs/react';
import type { ApexOptions } from 'apexcharts';
import Chart from 'react-apexcharts';
import { formatDate, formatDateTime } from '@/lib/utils';
import { useMemo } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/admin/dashboard' },
    { title: 'Arsip', href: '/admin/dashboard/arsip' },
];

interface ArchiveStats { by_status: Record<string, number>; by_unit: Record<string, number>; by_year: Record<string, number> }
interface StorageInfo { total_archives: number; total_files: number; digital_percentage: number; file_size_mb: number; capacity_mb: number; usage_percentage: number }
interface RecentArchive { id: number; nomor_arsip: string; judul_arsip: string; status: string; classification?: { nama_klasifikasi?: string; nama?: string } | null; unit?: { nama_unit: string } | null; securityLevel?: { nama_tingkat: string } | null; created_at: string }
interface TrendData { labels: string[]; values: number[] }
interface TopUnit { kode_unit: string; nama_unit: string; total: number }
interface SecurityLevel { name: string; total: number }
interface RetentionAlert { id: number; nomor_arsip: string; judul_arsip: string; status: string; tahun: number; nasib_akhir: string; keterangan: string }
interface ActivityItem { id: number; user: string; action: string; module: string; description: string; created_at: string }
interface DigitalPerUnit { kode_unit: string; nama_unit: string; total: number; digital: number; fisik: number; persentase_digital: number }
interface VerificationProgress { total: number; verified: number; pending: number; persentase: number }
interface VitalArchiveStats { total: number; verified: number; pending: number; upcoming_evaluations: number; per_unit: Record<string, number> }
interface GuardedArchiveStats { total: number; by_status: Record<string, number>; by_kategori: Record<string, number> }
interface Kma609Compliance { total_items: number; compliant_items: number; compliance_rate: number; total_vital: number; vital_with_evaluation: number; vital_with_protection: number; total_guarded: number; guarded_filed: number; guarded_reported: number }

const statusBadge: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = { aktif: 'default', inaktif: 'secondary', vital: 'destructive', permanen: 'outline' };
const retentionBadge: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = { musnah: 'destructive', 'serah ke negara': 'secondary', permanen: 'default' };
const guardStatusLabels: Record<string, string> = { identified: 'Teridentifikasi', filed: 'Tersusun', reported: 'Terdokumentasi', submitted: 'Terserahkan' };

export default function DashboardArsip({
    archiveStats, storageInfo, recentArchives, monthlyArchiveTrend, topUnits, topClassifications,
    securityLevelDistribution, retentionAlerts, recentArchiveActivities,
    vitalArchiveStats, guardedArchiveStats, kma609Compliance,
}: {
    archiveStats: ArchiveStats; storageInfo: StorageInfo; recentArchives: RecentArchive[];
    monthlyArchiveTrend: TrendData; topUnits: TopUnit[]; topClassifications: Record<string, number>;
    securityLevelDistribution: SecurityLevel[]; retentionAlerts: RetentionAlert[];
    recentArchiveActivities: ActivityItem[]; digitalPerUnit: DigitalPerUnit[];
    verificationProgress: VerificationProgress; vitalArchiveStats: VitalArchiveStats;
    guardedArchiveStats: GuardedArchiveStats; kma609Compliance: Kma609Compliance;
}) {
    const statusData = archiveStats?.by_status ?? {};
    const yearData = archiveStats?.by_year ?? {};
    const totalArchives = Object.values(statusData).reduce((a, b) => a + b, 0);
    const yearCategories = Object.keys(yearData);
    const yearValues = Object.values(yearData);
    const retAlerts = retentionAlerts ?? [];
    const activities = recentArchiveActivities ?? [];
    const archives = recentArchives ?? [];
    const classifEntries = Object.entries(topClassifications ?? {});
    const secLabels = securityLevelDistribution?.map((s) => s.name) ?? [];
    const secValues = securityLevelDistribution?.map((s) => s.total) ?? [];
    const { auth } = usePage().props as unknown as { auth: { permissions?: string[] } };
    const permissions = auth?.permissions ?? [];
    const hasPerm = (perm: string) => permissions.includes(perm);
    const kma = kma609Compliance;
    const vitalStats = vitalArchiveStats;
    const guardStats = guardedArchiveStats;

    const lineOpts: ApexOptions = useMemo(() => ({ chart: { type: 'line', toolbar: { show: false }, fontFamily: "'DM Sans', sans-serif" }, stroke: { curve: 'smooth', width: 3 }, colors: ['#5D87FF'], dataLabels: { enabled: false }, markers: { size: 4 }, xaxis: { categories: monthlyArchiveTrend?.labels ?? [], labels: { style: { colors: '#5a6a85bf', fontSize: '10px' }, rotate: -45 }, axisBorder: { show: false }, axisTicks: { show: false } }, yaxis: { labels: { style: { colors: '#5a6a85bf', fontSize: '11px' } }, min: 0 }, grid: { borderColor: '#dfe5ef', strokeDashArray: 5 } }), [monthlyArchiveTrend]);
    const barOpts: ApexOptions = useMemo(() => ({ chart: { type: 'bar', toolbar: { show: false }, fontFamily: "'DM Sans', sans-serif" }, colors: ['#49BEFF'], plotOptions: { bar: { borderRadius: 4, columnWidth: '60%' } }, dataLabels: { enabled: false }, xaxis: { categories: yearCategories, labels: { style: { colors: '#5a6a85bf', fontSize: '10px' } }, axisBorder: { show: false }, axisTicks: { show: false } }, yaxis: { labels: { style: { colors: '#5a6a85bf', fontSize: '10px' } } }, grid: { borderColor: '#dfe5ef', strokeDashArray: 5 } }), [yearCategories]);

    const chartColors = ['#5D87FF', '#49BEFF', '#13DEB9', '#FFAE1F', '#FA896B', '#8754EC'];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard Arsip" />
            <div className="flex flex-col gap-6">
                <DashboardTabs />
                <CardBox>
                    <div className="flex items-center gap-4 p-6">
                        <span className="from-primary/20 to-primary/5 text-primary flex size-14 items-center justify-center rounded-xl bg-gradient-to-br">
                            <Icon icon="solar:archive-linear" className="size-7" />
                        </span>
                        <div>
                            <h1 className="card-title text-xl">Dashboard Arsip</h1>
                            <p className="text-muted-foreground mt-0.5 text-xs">Monitoring dan analisis data kearsipan</p>
                        </div>
                    </div>
                </CardBox>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {[
                        { key: 'active', label: 'Arsip Aktif', icon: 'solar:folder-open-linear', color: 'success' },
                        { key: 'inactive', label: 'Arsip Inaktif', icon: 'solar:archive-down-linear', color: 'warning' },
                        { key: 'vital', label: 'Arsip Vital', icon: 'solar:shield-linear', color: 'error' },
                        { key: 'permanent', label: 'Arsip Permanen', icon: 'solar:infinity-linear', color: 'info' },
                    ].map(({ key, label, icon, color }) => {
                        const c: Record<string, string> = { success: 'text-success bg-success/10', warning: 'text-warning bg-warning/10', error: 'text-error bg-error/10', info: 'text-info bg-info/10' };
                        return (
                            <div key={key} className="border-border bg-card flex items-center gap-4 rounded-lg border p-5">
                                <span className={`flex size-12 shrink-0 items-center justify-center rounded-lg ${c[color]}`}>
                                    <Icon icon={icon} className="size-6" />
                                </span>
                                <div>
                                    <p className="text-muted-foreground text-xs">{label}</p>
                                    <p className={`text-2xl font-bold ${c[color].split(' ')[0]}`}>{Number(statusData[key] ?? 0)}</p>
                                </div>
                            </div>
                        );
                    })}
                </div>

                <div className="grid grid-cols-12 gap-6">
                    <div className="col-span-12 lg:col-span-7">
                        <CardBox title="Tren Bulanan" subtitle="Arsip baru per bulan — 12 bulan terakhir">
                            <div className="p-6">
                                <Chart options={lineOpts} series={[{ name: 'Arsip Baru', data: monthlyArchiveTrend?.values ?? [] }]} type="line" height={280} />
                            </div>
                        </CardBox>
                    </div>
                    {hasPerm('digitizations.view') && (
                    <div className="col-span-12 lg:col-span-5">
                        <CardBox title="Digitalisasi" subtitle="Persentase arsip digital">
                            <div className="p-6">
                                {storageInfo ? (
                                    <div className="flex flex-col items-center">
                                        <Chart options={{ chart: { type: 'radialBar', fontFamily: "'DM Sans', sans-serif" }, plotOptions: { radialBar: { hollow: { size: '50%' }, track: { background: '#dfe5ef' }, dataLabels: { show: true, name: { fontSize: '11px', color: '#5a6a85bf', offsetY: -5 }, value: { fontSize: '22px', fontWeight: 700, color: '#5D87FF', offsetY: 5, formatter: (v: number) => `${v.toFixed(1)}%` } } } }, fill: { colors: ['#5D87FF'] }, stroke: { lineCap: 'round' }, labels: ['Digitalisasi'] } as ApexOptions} series={[storageInfo.digital_percentage]} type="radialBar" height={200} />
                                        <div className="mt-2 grid w-full grid-cols-2 gap-3">
                                            <div className="border-border from-primary/5 rounded-lg border bg-gradient-to-br to-transparent p-3 text-center">
                                                <p className="text-muted-foreground text-xs">Total Arsip</p>
                                                <p className="text-primary text-lg font-bold">{storageInfo.total_archives}</p>
                                            </div>
                                            <div className="border-border from-success/5 rounded-lg border bg-gradient-to-br to-transparent p-3 text-center">
                                                <p className="text-muted-foreground text-xs">Dengan File</p>
                                                <p className="text-success text-lg font-bold">{storageInfo.total_files}</p>
                                            </div>
                                        </div>
                                        <div className="mt-3 w-full">
                                            <div className="text-muted-foreground mb-1 flex items-center justify-between text-xs">
                                                <span>Penyimpanan</span>
                                                <span>{storageInfo.file_size_mb} MB / {storageInfo.capacity_mb} MB</span>
                                            </div>
                                            <div className="bg-border h-2 overflow-hidden rounded-full">
                                                <div className="from-primary to-info h-full rounded-full bg-gradient-to-r transition-all" style={{ width: `${Math.min(storageInfo.usage_percentage, 100)}%` }} />
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center gap-2 py-12 text-center">
                                        <Icon icon="solar:hard-drive-linear" className="text-muted-foreground/40 size-10" />
                                        <p className="text-muted-foreground text-sm">Tidak ada data</p>
                                    </div>
                                )}
                            </div>
                        </CardBox>
                    </div>
                    )}
                </div>

                <div className="grid grid-cols-12 gap-6">
                    <div className="col-span-12 lg:col-span-4">
                        <CardBox title="Status Arsip">
                            <div className="p-6">
                                {Object.keys(statusData).length > 0 ? (
                                    <Chart options={{ chart: { type: 'donut', fontFamily: "'DM Sans', sans-serif" }, labels: Object.keys(statusData).map((l) => l.charAt(0).toUpperCase() + l.slice(1)), colors: [chartColors[2], chartColors[3], chartColors[4], chartColors[5]], dataLabels: { enabled: false }, legend: { position: 'bottom', fontSize: '11px', labels: { colors: '#5a6a85bf' } }, plotOptions: { pie: { donut: { size: '65%', labels: { show: true, total: { show: true, label: 'Total', fontSize: '12px', color: '#5a6a85bf', formatter: () => `${totalArchives}` }, value: { fontSize: '16px', fontWeight: 700 } } } } }, stroke: { show: false } } as ApexOptions} series={Object.values(statusData)} type="donut" height={240} />
                                ) : (
                                    <div className="flex flex-col items-center gap-2 py-12 text-center">
                                        <Icon icon="solar:pie-chart-linear" className="text-muted-foreground/40 size-10" />
                                        <p className="text-muted-foreground text-sm">Belum ada data</p>
                                    </div>
                                )}
                            </div>
                        </CardBox>
                    </div>
                    <div className="col-span-12 lg:col-span-4">
                        <CardBox title="Per Tahun">
                            <div className="p-6">
                                {yearCategories.length > 0 ? (
                                    <Chart options={barOpts} series={[{ name: 'Arsip', data: yearValues }]} type="bar" height={240} />
                                ) : (
                                    <div className="flex flex-col items-center gap-2 py-12 text-center">
                                        <Icon icon="solar:chart-linear" className="text-muted-foreground/40 size-10" />
                                        <p className="text-muted-foreground text-sm">Belum ada data</p>
                                    </div>
                                )}
                            </div>
                        </CardBox>
                    </div>
                    <div className="col-span-12 lg:col-span-4">
                        <CardBox title="SKKA" subtitle="Tingkat keamanan">
                            <div className="p-6">
                                {secValues.some((v) => v > 0) ? (
                                    <Chart options={{ chart: { type: 'donut', fontFamily: "'DM Sans', sans-serif" }, labels: secLabels, colors: chartColors.slice(0, secLabels.length), dataLabels: { enabled: false }, legend: { position: 'bottom', fontSize: '10px', labels: { colors: '#5a6a85bf' } }, plotOptions: { pie: { donut: { size: '65%', labels: { show: true, total: { show: true, label: 'Total', fontSize: '12px', color: '#5a6a85bf', formatter: () => `${secValues.reduce((a, b) => a + b, 0)}` }, value: { fontSize: '14px', fontWeight: 700 } } } } }, stroke: { show: false } } as ApexOptions} series={secValues} type="donut" height={240} />
                                ) : (
                                    <div className="flex flex-col items-center gap-2 py-12 text-center">
                                        <Icon icon="solar:shield-linear" className="text-muted-foreground/40 size-10" />
                                        <p className="text-muted-foreground text-sm">Belum ada data</p>
                                    </div>
                                )}
                            </div>
                        </CardBox>
                    </div>
                </div>

                <div className="grid grid-cols-12 gap-6">
                    <div className="col-span-12 lg:col-span-6">
                        <CardBox title="Peringatan Retensi" subtitle={`${retAlerts.length} arsip mendekati batas retensi`}>
                            <div className="p-6">
                                {retAlerts.length > 0 ? (
                                    <div className="space-y-2">
                                        {retAlerts.map((a) => (
                                            <div key={a.id} className="hover:bg-lightprimary flex items-start gap-3 rounded-lg p-2.5 transition-colors">
                                                <span className="bg-warning/10 text-warning flex size-8 shrink-0 items-center justify-center rounded-lg">
                                                    <Icon icon="solar:clock-alert-linear" className="size-4" />
                                                </span>
                                                <div className="min-w-0 flex-1">
                                                    <div className="flex items-center justify-between gap-2">
                                                        <p className="truncate text-sm font-medium">{a.judul_arsip}</p>
                                                        <Badge variant={retentionBadge[a.nasib_akhir] ?? 'outline'} className="shrink-0 text-[10px] capitalize">{a.nasib_akhir ?? '-'}</Badge>
                                                    </div>
                                                    <p className="text-muted-foreground mt-0.5 text-xs">{a.nomor_arsip} · Tahun {a.tahun}</p>
                                                    <p className="text-muted-foreground/60 mt-0.5 text-[10px]">{a.keterangan}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center justify-center py-10 text-center">
                                        <span className="bg-success/10 mb-3 flex size-14 items-center justify-center rounded-full">
                                            <Icon icon="solar:clock-check-linear" className="text-success size-7" />
                                        </span>
                                        <p className="text-muted-foreground text-sm font-medium">Tidak ada peringatan retensi</p>
                                    </div>
                                )}
                            </div>
                        </CardBox>
                    </div>
                    <div className="col-span-12 lg:col-span-6">
                        <CardBox title="Aktivitas Arsip Terbaru">
                            <div className="p-6">
                                {activities.length > 0 ? (
                                    <div className="space-y-3">
                                        {activities.slice(0, 8).map((act) => {
                                            const isCreated = act.action === 'created';
                                            const isDeleted = act.action === 'deleted';
                                            return (
                                                <div key={act.id} className="flex items-start gap-3">
                                                    <span className={`flex size-8 shrink-0 items-center justify-center rounded-full ${isCreated ? 'bg-success/10' : isDeleted ? 'bg-error/10' : 'bg-primary/10'}`}>
                                                        <Icon icon={isCreated ? 'solar:add-circle-linear' : isDeleted ? 'solar:trash-2-linear' : 'solar:pen-linear'} className={`size-4 ${isCreated ? 'text-success' : isDeleted ? 'text-error' : 'text-primary'}`} />
                                                    </span>
                                                    <div className="min-w-0 flex-1">
                                                        <p className="text-sm font-medium">{act.user}</p>
                                                        <p className="text-muted-foreground text-xs">{act.description}</p>
                                                        <p className="text-muted-foreground/50 mt-0.5 text-[10px]">{formatDateTime(act.created_at)}</p>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center justify-center py-10 text-center">
                                        <span className="bg-muted mb-3 flex size-14 items-center justify-center rounded-full">
                                            <Icon icon="solar:clock-linear" className="text-muted-foreground/50 size-7" />
                                        </span>
                                        <p className="text-muted-foreground text-sm">Belum ada aktivitas</p>
                                    </div>
                                )}
                            </div>
                        </CardBox>
                    </div>
                </div>

                <div className="grid grid-cols-12 gap-6">
                    <div className="col-span-12 lg:col-span-6">
                        <CardBox title="Unit Teraktif" subtitle="Unit dengan arsip terbanyak">
                            <div className="p-6">
                                {topUnits?.length > 0 ? (
                                    <div className="space-y-2">
                                        {topUnits.map((unit, idx) => {
                                            const maxVal = Math.max(...topUnits.map((u) => u.total), 1);
                                            return (
                                                <div key={unit.kode_unit} className="hover:bg-lightprimary flex items-center gap-3 rounded-lg p-2 transition-colors">
                                                    <span className={`flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${idx === 0 ? 'bg-warning/20 text-warning' : idx === 1 ? 'bg-primary/20 text-primary' : idx === 2 ? 'bg-success/20 text-success' : 'bg-muted text-muted-foreground'}`}>{idx + 1}</span>
                                                    <div className="min-w-0 flex-1">
                                                        <div className="flex items-center justify-between">
                                                            <p className="truncate text-sm font-medium">{unit.nama_unit ?? unit.kode_unit}</p>
                                                            <span className="text-muted-foreground ml-2 text-xs font-semibold">{unit.total}</span>
                                                        </div>
                                                        <div className="bg-border mt-1 h-1.5 overflow-hidden rounded-full">
                                                            <div className={`h-full rounded-full transition-all ${idx === 0 ? 'bg-warning' : idx === 1 ? 'bg-primary' : idx === 2 ? 'bg-success' : 'bg-muted-foreground/30'}`} style={{ width: `${(unit.total / maxVal) * 100}%` }} />
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center justify-center py-10 text-center">
                                        <Icon icon="solar:building-linear" className="text-muted-foreground/40 size-10" />
                                        <p className="text-muted-foreground text-sm">Belum ada data</p>
                                    </div>
                                )}
                            </div>
                        </CardBox>
                    </div>
                    <div className="col-span-12 lg:col-span-6">
                        <CardBox title="Klasifikasi Teratas" subtitle={`${classifEntries.length} klasifikasi teratas`}>
                            <div className="p-6">
                                {classifEntries.length > 0 ? (
                                    <div className="space-y-2">
                                        {classifEntries.map(([name, total], idx) => {
                                            const maxVal = Math.max(...classifEntries.map(([, v]) => v), 1);
                                            return (
                                                <div key={name} className="hover:bg-lightprimary flex items-center gap-3 rounded-lg p-2 transition-colors">
                                                    <span className={`flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${idx === 0 ? 'bg-warning/20 text-warning' : idx === 1 ? 'bg-primary/20 text-primary' : idx === 2 ? 'bg-success/20 text-success' : 'bg-muted text-muted-foreground'}`}>{idx + 1}</span>
                                                    <div className="min-w-0 flex-1">
                                                        <div className="flex items-center justify-between">
                                                            <p className="truncate text-sm font-medium">{name}</p>
                                                            <span className="text-muted-foreground ml-2 text-xs font-semibold">{total}</span>
                                                        </div>
                                                        <div className="bg-border mt-1 h-1.5 overflow-hidden rounded-full">
                                                            <div className={`h-full rounded-full transition-all ${idx === 0 ? 'bg-warning' : idx === 1 ? 'bg-primary' : idx === 2 ? 'bg-success' : 'bg-muted-foreground/30'}`} style={{ width: `${(total / maxVal) * 100}%` }} />
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center justify-center py-10 text-center">
                                        <Icon icon="solar:book-bookmark-linear" className="text-muted-foreground/40 size-10" />
                                        <p className="text-muted-foreground text-sm">Belum ada data</p>
                                    </div>
                                )}
                            </div>
                        </CardBox>
                    </div>
                </div>

                {hasPerm('vital_archives.view') && (
                <CardBox title="KMA 609 / 2024 — Kepatuhan Arsip Vital &amp; Terjaga">
                    <div className="p-6">
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            <div className="border-border from-primary/5 flex flex-col items-center rounded-xl border bg-gradient-to-br to-transparent p-5 text-center">
                                <span className="bg-primary/10 text-primary mb-2 flex size-12 items-center justify-center rounded-full">
                                    <Icon icon="solar:shield-star-linear" className="size-6" />
                                </span>
                                <p className="text-primary text-2xl font-bold">{kma?.total_vital ?? 0}</p>
                                <p className="text-muted-foreground text-xs">Arsip Vital</p>
                                <p className="text-muted-foreground mt-1 text-[10px]">{(kma?.vital_with_evaluation ?? 0)} terevaluasi</p>
                            </div>
                            <div className="border-border from-purple-500/5 flex flex-col items-center rounded-xl border bg-gradient-to-br to-transparent p-5 text-center">
                                <span className="bg-purple-500/10 text-purple-600 mb-2 flex size-12 items-center justify-center rounded-full">
                                    <Icon icon="solar:lock-linear" className="size-6" />
                                </span>
                                <p className="text-purple-600 text-2xl font-bold">{kma?.total_guarded ?? 0}</p>
                                <p className="text-muted-foreground text-xs">Arsip Terjaga</p>
                                <p className="text-muted-foreground mt-1 text-[10px]">{(kma?.guarded_filed ?? 0)} tersusun</p>
                            </div>
                            <div className="border-border from-success/5 flex flex-col items-center rounded-xl border bg-gradient-to-br to-transparent p-5 text-center sm:col-span-2">
                                <span className="bg-success/10 text-success mb-2 flex size-12 items-center justify-center rounded-full">
                                    <Icon icon="solar:check-circle-linear" className="size-6" />
                                </span>
                                <p className="text-success text-2xl font-bold">{kma?.compliance_rate ?? 0}%</p>
                                <p className="text-muted-foreground text-xs">Tingkat Kepatuhan KMA 609</p>
                                <p className="text-muted-foreground mt-1 text-[10px]">{kma?.compliant_items ?? 0} dari {kma?.total_items ?? 0} item sesuai</p>
                            </div>
                        </div>
                        <div className="mt-4 grid gap-4 lg:grid-cols-2">
                            <div className="border-border rounded-xl border p-4">
                                <p className="mb-3 text-sm font-semibold">Detail Arsip Vital</p>
                                <div className="space-y-2 text-sm">
                                    {[{ label: 'Total Terdaftar', value: vitalStats?.total ?? 0, color: '' }, { label: 'Terverifikasi', value: vitalStats?.verified ?? 0, color: 'text-success' }, { label: 'Menunggu Verifikasi', value: vitalStats?.pending ?? 0, color: 'text-warning' }, { label: 'Evaluasi Mendatang', value: vitalStats?.upcoming_evaluations ?? 0, color: 'text-error' }].map((d) => (
                                        <div key={d.label} className="flex items-center justify-between">
                                            <span className="text-muted-foreground">{d.label}</span>
                                            <span className={`font-semibold ${d.color}`}>{d.value}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <div className="border-border rounded-xl border p-4">
                                <p className="mb-3 text-sm font-semibold">Detail Arsip Terjaga</p>
                                <div className="space-y-2 text-sm">
                                    <div className="flex items-center justify-between">
                                        <span className="text-muted-foreground">Total Terdaftar</span>
                                        <span className="font-semibold">{guardStats?.total ?? 0}</span>
                                    </div>
                                    {guardStats?.by_status && Object.entries(guardStats.by_status).map(([key, val]) => (
                                        <div key={key} className="flex items-center justify-between">
                                            <span className="text-muted-foreground">{guardStatusLabels[key] ?? key}</span>
                                            <span className="font-semibold">{val}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </CardBox>
                )}

                <CardBox title="Arsip Terbaru" subtitle={`${archives.length} arsip terakhir`}>
                    <div className="p-6">
                        {archives.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="border-border border-b">
                                            <th className="text-muted-foreground px-2 py-3 text-left text-xs font-medium uppercase">No. Arsip</th>
                                            <th className="text-muted-foreground px-2 py-3 text-left text-xs font-medium uppercase">Judul</th>
                                            <th className="text-muted-foreground px-2 py-3 text-left text-xs font-medium uppercase">Unit</th>
                                            <th className="text-muted-foreground px-2 py-3 text-left text-xs font-medium uppercase">Status</th>
                                            <th className="text-muted-foreground px-2 py-3 text-right text-xs font-medium uppercase">Tanggal</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {archives.map((a) => (
                                            <tr key={a.id} className="border-border hover:bg-lightprimary/50 border-b transition-colors">
                                                <td className="px-2 py-3 font-medium">{a.nomor_arsip}</td>
                                                <td className="max-w-[200px] truncate px-2 py-3">{a.judul_arsip}</td>
                                                <td className="text-muted-foreground px-2 py-3">{a.unit?.nama_unit ?? '-'}</td>
                                                <td className="px-2 py-3">
                                                    <Badge variant={statusBadge[a.status] ?? 'outline'} className="capitalize">{a.status}</Badge>
                                                </td>
                                                <td className="text-muted-foreground px-2 py-3 text-right text-xs">{formatDate(a.created_at)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center py-10 text-center">
                                <span className="bg-muted mb-3 flex size-14 items-center justify-center rounded-full">
                                    <Icon icon="solar:archive-linear" className="text-muted-foreground/50 size-7" />
                                </span>
                                <p className="text-muted-foreground text-sm">Belum ada arsip</p>
                            </div>
                        )}
                    </div>
                </CardBox>
            </div>
        </AppLayout>
    );
}
