import EmptyState from '@/components/empty-state';
import FlashMessages from '@/components/flash-messages';
import CardBox from '@/components/shared/CardBox';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Icon } from '@iconify/react';
import { Head, Link, router, usePage } from '@inertiajs/react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Arsip Dinamis', href: '/admin/berkas' },
    { title: 'Daftar Berkas', href: '/admin/berkas' },
];

interface Berkas {
    id: number;
    nomor_berkas: string;
    kode_klasifikasi: string;
    nama_berkas: string;
    tahun: number;
    kategori_arsip: string;
    status: string;
    jumlah_item: number;
    akhir_retensi_aktif: number | null;
    nomor_rak: string | null;
    nomor_boks: string | null;
    classification: { nama_klasifikasi: string } | null;
    unit: { nama_unit: string } | null;
    securityLevel: { nama_tingkat: string } | null;
    storageLocation: { display_name: string } | null;
    retentionSchedule: { retensi_aktif_tahun: number } | null;
}

interface PaginatedData {
    data: Berkas[];
    current_page: number;
    last_page: number;
    from: number;
    to: number;
    total: number;
}

const kategoriLabel: Record<string, string> = {
    biasa: 'Biasa',
    vital: 'Vital',
    terjaga: 'Terjaga',
};

const statusLabel: Record<string, string> = {
    active: 'Aktif',
    inactive: 'Inaktif',
};

export default function BerkasIndex({
    berkas,
    filters,
    stats,
    unitsList,
    tahunList,
}: {
    berkas: PaginatedData;
    filters: { search?: string; unit?: string; tahun?: string; kategori?: string; status?: string };
    stats: { total: number; active: number; inactive: number; vital: number; total_items: number };
    unitsList: { kode_unit: string; nama_unit: string }[];
    tahunList: number[];
}) {
    const { props } = usePage();
    const flash = props.flash as Record<string, string> | undefined;

    function applyFilter(key: string, value: string) {
        router.get('/admin/berkas', { ...filters, [key]: value || undefined, page: 1 }, { preserveState: true, replace: true });
    }

    function pageUrl(page: number) {
        const params = new URLSearchParams();
        params.set('page', String(page));
        if (filters.search) params.set('search', filters.search);
        if (filters.unit) params.set('unit', filters.unit);
        if (filters.tahun) params.set('tahun', filters.tahun);
        if (filters.kategori) params.set('kategori', filters.kategori);
        if (filters.status) params.set('status', filters.status);
        return `/admin/berkas?${params.toString()}`;
    }

    const cards = [
        { label: 'Total Berkas', value: stats.total, icon: 'solar:folder-with-files-linear', color: 'text-primary' },
        { label: 'Berkas Aktif', value: stats.active, icon: 'solar:check-circle-linear', color: 'text-success' },
        { label: 'Berkas Inaktif', value: stats.inactive, icon: 'solar:folder-linear', color: 'text-warning' },
        { label: 'Total Isi Berkas', value: stats.total_items, icon: 'solar:document-add-linear', color: 'text-info' },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Daftar Berkas" />
            <div className="flex flex-col gap-6">
                <CardBox>
                    <div className="flex flex-wrap items-center justify-between gap-4 p-6">
                        <div className="flex items-center gap-4">
                            <span className="from-primary/20 to-primary/5 text-primary flex size-14 items-center justify-center rounded-xl bg-gradient-to-br">
                                <Icon icon="solar:folder-with-files-linear" className="size-7" />
                            </span>
                            <div>
                                <h1 className="card-title text-xl">Daftar Berkas</h1>
                                <p className="text-muted-foreground mt-0.5 text-xs">Pemberkasan arsip aktif — Berkas dan Isi Berkas</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <a
                                href="/admin/berkas/export"
                                className="border-input hover:bg-muted inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition-all"
                            >
                                <Icon icon="solar:file-download-linear" className="size-4" />
                                Excel
                            </a>
                            <a
                                href="/admin/berkas/cetak"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="border-input hover:bg-muted inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition-all"
                            >
                                <Icon icon="solar:printer-linear" className="size-4" />
                                Cetak
                            </a>
                            <Link
                                href="/admin/berkas/create"
                                className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all"
                            >
                                <Icon icon="solar:add-circle-linear" className="size-4" />
                                Tambah Berkas
                            </Link>
                        </div>
                    </div>
                </CardBox>

                <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                    {cards.map((card) => (
                        <CardBox key={card.label}>
                            <div className="flex items-center justify-between p-5">
                                <div>
                                    <p className="text-muted-foreground text-xs font-medium uppercase">{card.label}</p>
                                    <p className={`mt-1 text-2xl font-bold ${card.color}`}>{card.value}</p>
                                </div>
                                <Icon icon={card.icon} className={`size-7 ${card.color}`} />
                            </div>
                        </CardBox>
                    ))}
                </div>

                <CardBox>
                    <div className="p-6">
                        <div className="mb-4 flex flex-wrap items-center gap-3">
                            <div className="relative min-w-[220px] flex-1">
                                <Icon icon="solar:search-linear" className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
                                <input
                                    type="text"
                                    placeholder="Cari nomor / nama berkas..."
                                    defaultValue={filters?.search ?? ''}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') applyFilter('search', (e.target as HTMLInputElement).value);
                                    }}
                                    className="border-input bg-background flex h-10 w-full rounded-lg border py-2 pr-3 pl-9 text-sm focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                />
                            </div>
                            <select
                                value={filters?.unit ?? ''}
                                onChange={(e) => applyFilter('unit', e.target.value)}
                                className="border-input bg-background h-10 rounded-lg border px-3 text-sm"
                            >
                                <option value="">Semua Unit</option>
                                {unitsList.map((unit) => (
                                    <option key={unit.kode_unit} value={unit.kode_unit}>
                                        {unit.nama_unit}
                                    </option>
                                ))}
                            </select>
                            <select
                                value={filters?.tahun ?? ''}
                                onChange={(e) => applyFilter('tahun', e.target.value)}
                                className="border-input bg-background h-10 rounded-lg border px-3 text-sm"
                            >
                                <option value="">Semua Tahun</option>
                                {tahunList.map((tahun) => (
                                    <option key={tahun} value={tahun}>
                                        {tahun}
                                    </option>
                                ))}
                            </select>
                            <select
                                value={filters?.kategori ?? ''}
                                onChange={(e) => applyFilter('kategori', e.target.value)}
                                className="border-input bg-background h-10 rounded-lg border px-3 text-sm"
                            >
                                <option value="">Semua Kategori</option>
                                <option value="biasa">Biasa</option>
                                <option value="vital">Vital</option>
                                <option value="terjaga">Terjaga</option>
                            </select>
                            <select
                                value={filters?.status ?? ''}
                                onChange={(e) => applyFilter('status', e.target.value)}
                                className="border-input bg-background h-10 rounded-lg border px-3 text-sm"
                            >
                                <option value="">Semua Status</option>
                                <option value="active">Aktif</option>
                                <option value="inactive">Inaktif</option>
                            </select>
                        </div>

                        <FlashMessages success={flash?.success} error={flash?.error} />

                        {berkas.data.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead>
                                        <tr className="border-b">
                                            <th className="text-muted-foreground px-4 py-3 text-xs font-semibold uppercase">No</th>
                                            <th className="text-muted-foreground px-4 py-3 text-xs font-semibold uppercase">Kode Klasifikasi</th>
                                            <th className="text-muted-foreground px-4 py-3 text-xs font-semibold uppercase">Nomor Berkas</th>
                                            <th className="text-muted-foreground px-4 py-3 text-xs font-semibold uppercase">Nama Berkas</th>
                                            <th className="text-muted-foreground px-4 py-3 text-xs font-semibold uppercase">Kurun Waktu</th>
                                            <th className="text-muted-foreground px-4 py-3 text-xs font-semibold uppercase">Akhir Retensi Aktif</th>
                                            <th className="text-muted-foreground px-4 py-3 text-xs font-semibold uppercase">Jumlah</th>
                                            <th className="text-muted-foreground px-4 py-3 text-xs font-semibold uppercase">Unit Pengolah</th>
                                            <th className="text-muted-foreground px-4 py-3 text-xs font-semibold uppercase">Lokasi Simpan</th>
                                            <th className="text-muted-foreground px-4 py-3 text-xs font-semibold uppercase">Keamanan</th>
                                            <th className="text-muted-foreground px-4 py-3 text-right text-xs font-semibold uppercase">Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y">
                                        {berkas.data.map((item, index) => (
                                            <tr key={item.id} className="hover:bg-muted/20 transition-colors">
                                                <td className="px-4 py-3 text-muted-foreground">{berkas.from + index}</td>
                                                <td className="px-4 py-3">
                                                    <code className="bg-muted/50 rounded px-2 py-0.5 font-mono text-xs">{item.kode_klasifikasi}</code>
                                                </td>
                                                <td className="px-4 py-3 font-mono text-xs">{item.nomor_berkas}</td>
                                                <td className="px-4 py-3">
                                                    <Link href={`/admin/berkas/${item.id}`} className="text-primary font-medium hover:underline">
                                                        {item.nama_berkas}
                                                    </Link>
                                                    <div className="mt-0.5 flex items-center gap-1.5">
                                                        <span className="bg-muted text-muted-foreground rounded px-1.5 py-0.5 text-[10px]">
                                                            {kategoriLabel[item.kategori_arsip] ?? item.kategori_arsip}
                                                        </span>
                                                        <span className="text-muted-foreground text-[10px]">{statusLabel[item.status] ?? item.status}</span>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3 text-xs">{item.tahun}</td>
                                                <td className="px-4 py-3 text-xs">{item.akhir_retensi_aktif ?? '—'}</td>
                                                <td className="px-4 py-3 text-xs">{item.jumlah_item} item</td>
                                                <td className="px-4 py-3 text-xs">{item.unit?.nama_unit ?? '—'}</td>
                                                <td className="px-4 py-3 text-xs">
                                                    {item.storageLocation?.display_name ?? '—'}
                                                    {(item.nomor_rak || item.nomor_boks) && (
                                                        <span className="text-muted-foreground block text-[10px]">
                                                            Rak {item.nomor_rak ?? '—'} / Boks {item.nomor_boks ?? '—'}
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="px-4 py-3 text-xs">{item.securityLevel?.nama_tingkat ?? '—'}</td>
                                                <td className="px-4 py-3 text-right">
                                                    <div className="flex items-center justify-end gap-1">
                                                        <Link
                                                            href={`/admin/berkas/${item.id}`}
                                                            className="hover:bg-lightprimary text-primary inline-flex size-8 items-center justify-center rounded-md"
                                                            title="Daftar Isi Berkas"
                                                        >
                                                            <Icon icon="solar:eye-linear" className="size-4" />
                                                        </Link>
                                                        <Link
                                                            href={`/admin/berkas/${item.id}/edit`}
                                                            className="hover:bg-lightprimary text-primary inline-flex size-8 items-center justify-center rounded-md"
                                                            title="Edit"
                                                        >
                                                            <Icon icon="solar:pen-linear" className="size-4" />
                                                        </Link>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <EmptyState
                                title="Belum ada berkas"
                                description="Belum ada berkas arsip yang terdaftar"
                                actionLabel="Tambah Berkas"
                                actionHref="/admin/berkas/create"
                            />
                        )}

                        {berkas.last_page > 1 && (
                            <div className="flex items-center justify-between pt-4 text-sm">
                                <span className="text-muted-foreground text-xs">
                                    Menampilkan {berkas.from} - {berkas.to} dari {berkas.total}
                                </span>
                                <div className="flex gap-1">
                                    {Array.from({ length: berkas.last_page }, (_, i) => i + 1).map((page) => (
                                        <Link
                                            key={page}
                                            href={pageUrl(page)}
                                            className={`inline-flex h-8 w-8 items-center justify-center rounded-md text-sm font-medium ${
                                                page === berkas.current_page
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
