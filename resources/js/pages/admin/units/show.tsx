import { useState } from 'react';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { Icon } from '@iconify/react';
import CardBox from '@/components/shared/CardBox';
import ConfirmDialog from '@/components/confirm-dialog';

interface UnitData {
    kode_unit: string;
    nama_unit: string;
    parent_kode: string | null;
    status: string;
    alamat: string | null;
    telepon: string | null;
    parent: { kode_unit: string; nama_unit: string } | null;
    children: { kode_unit: string; nama_unit: string; status: string }[];
}

export default function UnitsShow({
    unit,
    stats,
}: {
    unit: UnitData;
    stats: { archive_count: number; position_count: number; incoming_count: number; outgoing_count: number; children_count: number };
}) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Master Data', href: '/admin/units' },
        { title: 'Unit Kerja', href: '/admin/units' },
        { title: unit.nama_unit, href: `/admin/units/${unit.kode_unit}` },
    ];

    const statCards = [
        { label: 'Arsip', value: stats.archive_count, icon: 'solar:archive-linear', color: 'primary' },
        { label: 'Jabatan', value: stats.position_count, icon: 'solar:user-id-linear', color: 'success' },
        { label: 'Surat Masuk', value: stats.incoming_count, icon: 'solar:inbox-linear', color: 'info' },
        { label: 'Surat Keluar', value: stats.outgoing_count, icon: 'solar:outbox-linear', color: 'warning' },
    ];

    const [deleteTarget, setDeleteTarget] = useState(false);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={unit.nama_unit} />
            <div className="flex flex-col gap-6">
                <CardBox>
                    <div className="p-6">
                        <div className="flex items-start justify-between gap-4">
                            <div className="flex items-center gap-4">
                                <span className="flex items-center justify-center size-14 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 text-primary">
                                    <Icon icon="solar:buildings-linear" className="size-7" />
                                </span>
                                <div>
                                    <h1 className="card-title text-xl">{unit.nama_unit}</h1>
                                    <div className="flex items-center gap-2 mt-1">
                                        <code className="rounded bg-muted/50 px-2 py-0.5 text-xs font-mono text-muted-foreground">{unit.kode_unit}</code>
                                        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                                            unit.status === 'aktif'
                                                ? 'bg-lightsuccess text-success-emphasis'
                                                : 'bg-muted text-muted-foreground'
                                        }`}>
                                            <span className={`mr-1.5 size-1.5 rounded-full ${unit.status === 'aktif' ? 'bg-green-500' : 'bg-gray-400'}`} />
                                            {unit.status}
                                        </span>
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <Link
                                    href={`/admin/units/${unit.kode_unit}/edit`}
                                    className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all"
                                >
                                    <Icon icon="solar:pen-linear" className="size-4" />
                                    Edit
                                </Link>
                                <button
                                    onClick={() => setDeleteTarget(true)}
                                    className="bg-error/10 text-error hover:bg-error/20 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all"
                                >
                                    <Icon icon="solar:trash-bin-trash-linear" className="size-4" />
                                    Hapus
                                </button>
                            </div>
                        </div>
                    </div>
                </CardBox>

                <div className="grid gap-[30px] sm:grid-cols-2 lg:grid-cols-4">
                    {statCards.map(({ label, value, icon, color }) => {
                        const c: Record<string, { bg: string; text: string; border: string }> = {
                            primary: { bg: 'from-primary/20 to-primary/5', text: 'text-primary', border: 'border-primary/20' },
                            success: { bg: 'from-success/20 to-success/5', text: 'text-success', border: 'border-success/20' },
                            info: { bg: 'from-info/20 to-info/5', text: 'text-info', border: 'border-info/20' },
                            warning: { bg: 'from-warning/20 to-warning/5', text: 'text-warning', border: 'border-warning/20' },
                        };
                        const s = c[color];
                        return (
                            <div key={label} className={`relative overflow-hidden shadow-none border ${s.border} rounded-lg w-full bg-card p-[30px] hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 cursor-default group`}>
                                <div className="absolute -top-6 -right-6 size-20 rounded-full bg-gradient-to-br opacity-30 group-hover:opacity-50 transition-opacity" style={{ backgroundImage: `linear-gradient(to bottom right, var(--tw-gradient-stops))` }} />
                                <div className="flex items-center justify-between relative z-10">
                                    <div>
                                        <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">{label}</p>
                                        <p className={`mt-1 text-2xl font-bold tracking-tight ${s.text}`}>{value}</p>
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
                    <div className="lg:col-span-6 col-span-12">
                        <CardBox title="Informasi Unit" subtitle="Detail data unit kerja">
                            <div className="p-6">
                                <div className="space-y-4">
                                    <div className="flex items-start gap-3">
                                        <Icon icon="solar:tag-linear" className="size-4 text-muted-foreground mt-0.5" />
                                        <div>
                                            <p className="text-xs text-muted-foreground">Kode Unit</p>
                                            <p className="text-sm font-medium">{unit.kode_unit}</p>
                                        </div>
                                    </div>
                                    {unit.parent && (
                                        <div className="flex items-start gap-3">
                                            <Icon icon="solar:buildings-linear" className="size-4 text-muted-foreground mt-0.5" />
                                            <div>
                                                <p className="text-xs text-muted-foreground">Unit Induk</p>
                                                <Link href={`/admin/units/${unit.parent_kode}`} className="text-sm font-medium text-primary hover:underline">
                                                    {unit.parent.nama_unit}
                                                </Link>
                                            </div>
                                        </div>
                                    )}
                                    {unit.alamat && (
                                        <div className="flex items-start gap-3">
                                            <Icon icon="solar:map-point-linear" className="size-4 text-muted-foreground mt-0.5" />
                                            <div>
                                                <p className="text-xs text-muted-foreground">Alamat</p>
                                                <p className="text-sm font-medium">{unit.alamat}</p>
                                            </div>
                                        </div>
                                    )}
                                    {unit.telepon && (
                                        <div className="flex items-start gap-3">
                                            <Icon icon="solar:phone-linear" className="size-4 text-muted-foreground mt-0.5" />
                                            <div>
                                                <p className="text-xs text-muted-foreground">Telepon</p>
                                                <p className="text-sm font-medium">{unit.telepon}</p>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </CardBox>
                    </div>
                    <div className="lg:col-span-6 col-span-12">
                        <CardBox title="Sub-Unit" subtitle={`${stats.children_count} sub-unit terdaftar`}>
                            <div className="p-6">
                                {unit.children && unit.children.length > 0 ? (
                                    <div className="space-y-1">
                                        {unit.children.map((child) => (
                                            <div key={child.kode_unit} className="flex items-center justify-between p-2.5 rounded-lg hover:bg-lightprimary transition-colors">
                                                <div className="flex items-center gap-3">
                                                    <Icon icon="solar:buildings-linear" className="size-4 text-primary shrink-0" />
                                                    <div>
                                                        <Link href={`/admin/units/${child.kode_unit}`} className="text-sm font-medium text-primary hover:underline">
                                                            {child.nama_unit}
                                                        </Link>
                                                        <p className="text-[10px] text-muted-foreground">{child.kode_unit}</p>
                                                    </div>
                                                </div>
                                                <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium ${
                                                    child.status === 'aktif' ? 'bg-lightsuccess text-success-emphasis' : 'bg-muted text-muted-foreground'
                                                }`}>
                                                    {child.status}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center gap-2 py-8 text-center">
                                        <Icon icon="solar:buildings-linear" className="size-8 text-muted-foreground/40" />
                                        <p className="text-muted-foreground text-sm">Tidak ada sub-unit</p>
                                    </div>
                                )}
                            </div>
                        </CardBox>
                    </div>
                </div>

                <CardBox>
                    <div className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <h3 className="card-title">Aksi Cepat</h3>
                                <p className="text-muted-foreground text-xs mt-0.5">Navigasi ke halaman terkait</p>
                            </div>
                            <div className="flex items-center gap-3">
                                <Link
                                    href={`/admin/units/${unit.kode_unit}/edit`}
                                    className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all"
                                >
                                    <Icon icon="solar:pen-linear" className="size-4" />
                                    Edit Unit
                                </Link>
                                <Link
                                    href="/admin/units"
                                    className="hover:bg-muted inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-muted-foreground transition-all hover:text-foreground"
                                >
                                    <Icon icon="solar:arrow-left-linear" className="size-4" />
                                    Kembali
                                </Link>
                            </div>
                        </div>
                    </div>
                </CardBox>
                <ConfirmDialog
                    open={deleteTarget}
                    onClose={() => setDeleteTarget(false)}
                    onConfirm={() => { router.delete(`/admin/units/${unit.kode_unit}`); setDeleteTarget(false); }}
                    title="Hapus Unit Kerja"
                    message={`Apakah Anda yakin ingin menghapus unit "${unit.nama_unit}"?`}
                    confirmLabel="Ya, hapus"
                />
            </div>
        </AppLayout>
    );
}
