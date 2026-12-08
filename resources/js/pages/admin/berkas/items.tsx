import EmptyState from '@/components/empty-state';
import FlashMessages from '@/components/flash-messages';
import CardBox from '@/components/shared/CardBox';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Icon } from '@iconify/react';
import { Head, Link, router, usePage } from '@inertiajs/react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Arsip Dinamis', href: '/admin/berkas' },
    { title: 'Isi Berkas', href: '/admin/berkas/items' },
];

interface Item {
    id: number;
    nomor_arsip: string;
    nomor_item: number | null;
    judul_arsip: string;
    tahun: number;
    jumlah_berkas: number;
    satuan: string;
    berkas: { id: number; nomor_berkas: string; nama_berkas: string } | null;
    classification: { kode_klasifikasi: string; nama_klasifikasi: string } | null;
    unit: { nama_unit: string } | null;
    securityLevel: { nama_tingkat: string } | null;
}

interface PaginatedData {
    data: Item[];
    current_page: number;
    last_page: number;
    from: number;
    to: number;
    total: number;
}

export default function BerkasItems({
    items,
    filters,
    unitsList,
    tahunList,
}: {
    items: PaginatedData;
    filters: { search?: string; unit?: string; tahun?: string; berkas_id?: string };
    unitsList: { kode_unit: string; nama_unit: string }[];
    tahunList: number[];
}) {
    const { props } = usePage();
    const flash = props.flash as Record<string, string> | undefined;

    function applyFilter(key: string, value: string) {
        router.get('/admin/berkas/items', { ...filters, [key]: value || undefined, page: 1 }, { preserveState: true, replace: true });
    }

    function pageUrl(page: number) {
        const params = new URLSearchParams();
        params.set('page', String(page));
        if (filters.search) params.set('search', filters.search);
        if (filters.unit) params.set('unit', filters.unit);
        if (filters.tahun) params.set('tahun', filters.tahun);
        return `/admin/berkas/items?${params.toString()}`;
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Isi Berkas" />
            <div className="flex flex-col gap-6">
                <CardBox>
                    <div className="flex items-center gap-4 p-6">
                        <span className="from-primary/20 to-primary/5 text-primary flex size-14 items-center justify-center rounded-xl bg-gradient-to-br">
                            <Icon icon="solar:document-add-linear" className="size-7" />
                        </span>
                        <div>
                            <h1 className="card-title text-xl">Isi Berkas</h1>
                            <p className="text-muted-foreground mt-0.5 text-xs">Seluruh item arsip yang tergabung dalam berkas</p>
                        </div>
                    </div>
                </CardBox>

                <CardBox>
                    <div className="p-6">
                        <div className="mb-4 flex flex-wrap items-center gap-3">
                            <div className="relative min-w-[220px] flex-1">
                                <Icon icon="solar:search-linear" className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
                                <input
                                    type="text"
                                    placeholder="Cari nomor / uraian arsip..."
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
                        </div>

                        <FlashMessages success={flash?.success} error={flash?.error} />

                        {items.data.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead>
                                        <tr className="border-b">
                                            <th className="text-muted-foreground px-3 py-3 text-xs font-semibold uppercase">No</th>
                                            <th className="text-muted-foreground px-3 py-3 text-xs font-semibold uppercase">Kode Klasifikasi</th>
                                            <th className="text-muted-foreground px-3 py-3 text-xs font-semibold uppercase">Nomor Berkas</th>
                                            <th className="text-muted-foreground px-3 py-3 text-xs font-semibold uppercase">Nama Berkas</th>
                                            <th className="text-muted-foreground px-3 py-3 text-xs font-semibold uppercase">No Item</th>
                                            <th className="text-muted-foreground px-3 py-3 text-xs font-semibold uppercase">
                                                Uraian Informasi Arsip
                                            </th>
                                            <th className="text-muted-foreground px-3 py-3 text-xs font-semibold uppercase">Tahun</th>
                                            <th className="text-muted-foreground px-3 py-3 text-xs font-semibold uppercase">Jumlah</th>
                                            <th className="text-muted-foreground px-3 py-3 text-xs font-semibold uppercase">Keamanan</th>
                                            <th className="text-muted-foreground px-3 py-3 text-right text-xs font-semibold uppercase">Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y">
                                        {items.data.map((item, index) => (
                                            <tr key={item.id} className="hover:bg-muted/20">
                                                <td className="text-muted-foreground px-3 py-3">{items.from + index}</td>
                                                <td className="px-3 py-3">
                                                    <code className="bg-muted/50 rounded px-2 py-0.5 font-mono text-xs">
                                                        {item.classification?.kode_klasifikasi ?? '—'}
                                                    </code>
                                                </td>
                                                <td className="px-3 py-3 font-mono text-xs">
                                                    {item.berkas ? (
                                                        <Link href={`/admin/berkas/${item.berkas.id}`} className="text-primary hover:underline">
                                                            {item.berkas.nomor_berkas}
                                                        </Link>
                                                    ) : (
                                                        '—'
                                                    )}
                                                </td>
                                                <td className="px-3 py-3 text-xs">{item.berkas?.nama_berkas ?? '—'}</td>
                                                <td className="px-3 py-3 text-xs">{item.nomor_item ?? '—'}</td>
                                                <td className="px-3 py-3">
                                                    <Link href={`/admin/archives/${item.id}`} className="text-primary font-medium hover:underline">
                                                        {item.judul_arsip}
                                                    </Link>
                                                </td>
                                                <td className="px-3 py-3 text-xs">{item.tahun}</td>
                                                <td className="px-3 py-3 text-xs">
                                                    {item.jumlah_berkas} {item.satuan}
                                                </td>
                                                <td className="px-3 py-3 text-xs">{item.securityLevel?.nama_tingkat ?? '—'}</td>
                                                <td className="px-3 py-3 text-right">
                                                    <Link
                                                        href={`/admin/archives/${item.id}`}
                                                        className="hover:bg-lightprimary text-primary inline-flex size-8 items-center justify-center rounded-md"
                                                    >
                                                        <Icon icon="solar:eye-linear" className="size-4" />
                                                    </Link>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <EmptyState
                                title="Belum ada isi berkas"
                                description="Tambahkan isi berkas melalui halaman Daftar Berkas"
                                actionLabel="Ke Daftar Berkas"
                                actionHref="/admin/berkas"
                            />
                        )}

                        {items.last_page > 1 && (
                            <div className="flex items-center justify-between pt-4 text-sm">
                                <span className="text-muted-foreground text-xs">
                                    Menampilkan {items.from} - {items.to} dari {items.total}
                                </span>
                                <div className="flex gap-1">
                                    {Array.from({ length: items.last_page }, (_, i) => i + 1).map((page) => (
                                        <Link
                                            key={page}
                                            href={pageUrl(page)}
                                            className={`inline-flex h-8 w-8 items-center justify-center rounded-md text-sm font-medium ${
                                                page === items.current_page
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
