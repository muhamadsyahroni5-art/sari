import EmptyState from '@/components/empty-state';
import FlashMessages from '@/components/flash-messages';
import CardBox from '@/components/shared/CardBox';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { ArrowRightLeft, CheckCircle2, FileClock, FilePlus2, Printer } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Arsip Dinamis', href: '/admin/archives' },
    { title: 'Pemindahan Inaktif', href: '/admin/inaktif-transfers' },
];

interface Transfer {
    id: number;
    nomor_berita_acara: string;
    kode_unit: string;
    status: string;
    tanggal_pindah: string | null;
    jumlah_arsip: number;
    created_at: string;
    unit: { nama_unit: string } | null;
    destination: { ruang: string; rak: string; box: string } | null;
    creator: { name: string } | null;
}

interface PaginatedData {
    data: Transfer[];
    current_page: number;
    last_page: number;
    from: number;
    to: number;
    total: number;
}

const statusLabel: Record<string, string> = {
    draft: 'Draft',
    submitted: 'Diajukan',
    verified: 'Diverifikasi',
    approved: 'Disetujui',
    completed: 'Selesai',
    rejected: 'Ditolak',
};

const statusClass: Record<string, string> = {
    draft: 'bg-muted text-muted-foreground',
    submitted: 'bg-lightwarning text-warning',
    verified: 'bg-lightprimary text-primary',
    approved: 'bg-lightinfo text-info',
    completed: 'bg-lightsuccess text-success',
    rejected: 'bg-lighterror text-error',
};

export default function TransfersIndex({
    transfers,
    filters,
    stats,
}: {
    transfers: PaginatedData;
    filters: { search?: string; status?: string };
    stats: { total: number; draft: number; submitted: number; approved: number; completed: number };
}) {
    const { props } = usePage();
    const flash = props.flash as Record<string, string> | undefined;

    function applyFilter(key: string, value: string) {
        router.get('/admin/inaktif-transfers', { ...filters, [key]: value || undefined, page: 1 }, { preserveState: true, replace: true });
    }

    const cards = [
        { label: 'Total Usulan', value: stats.total, icon: ArrowRightLeft, color: 'text-primary' },
        { label: 'Draft', value: stats.draft, icon: FilePlus2, color: 'text-muted-foreground' },
        { label: 'Diajukan', value: stats.submitted, icon: FileClock, color: 'text-warning' },
        { label: 'Selesai', value: stats.completed, icon: CheckCircle2, color: 'text-success' },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Pemindahan Arsip Inaktif" />
            <div className="flex flex-col gap-6">
                <CardBox>
                    <div className="flex flex-wrap items-center justify-between gap-4 p-6">
                        <div>
                            <h1 className="card-title text-xl">Pemindahan Arsip Inaktif</h1>
                            <p className="text-muted-foreground mt-0.5 text-xs">Usulan, verifikasi, approval, dan berita acara pemindahan arsip</p>
                        </div>
                        <Link
                            href="/admin/inaktif-transfers/create"
                            className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium"
                        >
                            <FilePlus2 className="size-4" />
                            Buat Usulan
                        </Link>
                    </div>
                </CardBox>

                <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                    {cards.map((card) => {
                        const Icon = card.icon;
                        return (
                            <CardBox key={card.label}>
                                <div className="flex items-center justify-between p-5">
                                    <div>
                                        <p className="text-muted-foreground text-xs font-medium uppercase">{card.label}</p>
                                        <p className={`mt-1 text-2xl font-bold ${card.color}`}>{card.value}</p>
                                    </div>
                                    <Icon className={`size-7 ${card.color}`} />
                                </div>
                            </CardBox>
                        );
                    })}
                </div>

                <CardBox>
                    <div className="p-6">
                        <div className="mb-4 flex flex-wrap items-center gap-3">
                            <input
                                type="text"
                                placeholder="Cari nomor berita acara / unit..."
                                defaultValue={filters?.search ?? ''}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') applyFilter('search', (e.target as HTMLInputElement).value);
                                }}
                                className="border-input bg-background h-10 min-w-[240px] flex-1 rounded-lg border px-3 text-sm"
                            />
                            <select
                                value={filters?.status ?? ''}
                                onChange={(e) => applyFilter('status', e.target.value)}
                                className="border-input bg-background h-10 rounded-lg border px-3 text-sm"
                            >
                                <option value="">Semua Status</option>
                                {Object.entries(statusLabel).map(([value, label]) => (
                                    <option key={value} value={value}>
                                        {label}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <FlashMessages success={flash?.success} error={flash?.error} />

                        {transfers.data.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead>
                                        <tr className="border-b">
                                            <th className="text-muted-foreground px-4 py-3 text-xs font-semibold uppercase">No</th>
                                            <th className="text-muted-foreground px-4 py-3 text-xs font-semibold uppercase">Nomor Berita Acara</th>
                                            <th className="text-muted-foreground px-4 py-3 text-xs font-semibold uppercase">Unit Pengolah</th>
                                            <th className="text-muted-foreground px-4 py-3 text-xs font-semibold uppercase">Jumlah Arsip</th>
                                            <th className="text-muted-foreground px-4 py-3 text-xs font-semibold uppercase">Tujuan</th>
                                            <th className="text-muted-foreground px-4 py-3 text-xs font-semibold uppercase">Status</th>
                                            <th className="text-muted-foreground px-4 py-3 text-right text-xs font-semibold uppercase">Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y">
                                        {transfers.data.map((transfer, index) => (
                                            <tr key={transfer.id} className="hover:bg-muted/20">
                                                <td className="text-muted-foreground px-4 py-3">{transfers.from + index}</td>
                                                <td className="px-4 py-3">
                                                    <Link
                                                        href={`/admin/inaktif-transfers/${transfer.id}`}
                                                        className="text-primary font-mono text-xs hover:underline"
                                                    >
                                                        {transfer.nomor_berita_acara}
                                                    </Link>
                                                </td>
                                                <td className="px-4 py-3 text-xs">{transfer.unit?.nama_unit ?? transfer.kode_unit}</td>
                                                <td className="px-4 py-3 text-xs">{transfer.jumlah_arsip} arsip</td>
                                                <td className="px-4 py-3 text-xs">
                                                    {transfer.destination
                                                        ? [transfer.destination.ruang, transfer.destination.rak, transfer.destination.box]
                                                              .filter(Boolean)
                                                              .join(' / ')
                                                        : '—'}
                                                </td>
                                                <td className="px-4 py-3">
                                                    <span
                                                        className={`rounded px-2 py-0.5 text-[10px] font-medium ${statusClass[transfer.status] ?? 'bg-muted text-muted-foreground'}`}
                                                    >
                                                        {statusLabel[transfer.status] ?? transfer.status}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3 text-right">
                                                    <Link
                                                        href={`/admin/inaktif-transfers/${transfer.id}`}
                                                        className="hover:bg-lightprimary text-primary inline-flex size-8 items-center justify-center rounded-md"
                                                        title="Detail"
                                                    >
                                                        <ArrowRightLeft className="size-4" />
                                                    </Link>
                                                    {transfer.status !== 'draft' && transfer.status !== 'rejected' && (
                                                        <a
                                                            href={`/admin/inaktif-transfers/${transfer.id}/cetak`}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="hover:bg-lightprimary text-primary ml-1 inline-flex size-8 items-center justify-center rounded-md"
                                                            title="Cetak Berita Acara"
                                                        >
                                                            <Printer className="size-4" />
                                                        </a>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <EmptyState
                                title="Belum ada usulan pemindahan"
                                description="Buat usulan pemindahan arsip aktif yang sudah habis retensi."
                                actionLabel="Buat Usulan"
                                actionHref="/admin/inaktif-transfers/create"
                            />
                        )}

                        {transfers.last_page > 1 && (
                            <div className="flex items-center justify-between pt-4 text-sm">
                                <span className="text-muted-foreground text-xs">
                                    Menampilkan {transfers.from} - {transfers.to} dari {transfers.total}
                                </span>
                                <div className="flex gap-1">
                                    {Array.from({ length: transfers.last_page }, (_, i) => i + 1).map((page) => (
                                        <Link
                                            key={page}
                                            href={`/admin/inaktif-transfers?page=${page}`}
                                            className={`inline-flex h-8 w-8 items-center justify-center rounded-md text-sm font-medium ${
                                                page === transfers.current_page
                                                    ? 'bg-primary text-primary-foreground'
                                                    : 'text-muted-foreground hover:bg-lightprimary hover:text-primary'
                                            }`}
                                        >
                                            {page}
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </CardBox>
            </div>
        </AppLayout>
    );
}
