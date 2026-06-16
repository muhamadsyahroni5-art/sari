import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { Icon } from '@iconify/react';
import FlashMessages from '@/components/flash-messages';
import CardBox from '@/components/shared/CardBox';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Master Data', href: '/admin/units' },
    { title: 'Unit Kerja', href: '/admin/units' },
    { title: 'Tambah', href: '/admin/units/create' },
];

interface ParentUnit {
    kode_unit: string;
    nama_unit: string;
}

export default function UnitsCreate({ parents }: { parents: ParentUnit[] }) {
    const { data, setData, post, processing, errors } = useForm({
        kode_unit: '',
        nama_unit: '',
        parent_kode: '',
        status: 'aktif',
        alamat: '',
        telepon: '',
    });

    const flash = usePage().props.flash as Record<string, string> | undefined;

    function submit(e: React.FormEvent) {
        e.preventDefault();
        post('/admin/units');
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Tambah Unit Kerja" />
            <div className="flex flex-col gap-6">
                <CardBox>
                    <div className="p-6">
                        <div className="flex items-center gap-4">
                            <Link href="/admin/units" className="flex items-center justify-center size-10 rounded-lg hover:bg-muted transition-colors">
                                <Icon icon="solar:arrow-left-linear" className="size-5 text-muted-foreground" />
                            </Link>
                            <span className="flex items-center justify-center size-14 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 text-primary">
                                <Icon icon="solar:buildings-linear" className="size-7" />
                            </span>
                            <div>
                                <h1 className="card-title text-xl">Tambah Unit Kerja</h1>
                                <p className="text-muted-foreground text-xs mt-0.5">Buat data unit kerja baru</p>
                            </div>
                        </div>
                    </div>
                </CardBox>

                <FlashMessages success={flash?.success} error={flash?.error} />

                <div>
                    <form onSubmit={submit}>
                        <CardBox>
                            <div className="p-6">
                                <div className="flex items-center gap-3 border-b border-border pb-4 mb-6">
                                    <span className="flex items-center justify-center size-10 rounded-lg bg-primary/10">
                                        <Icon icon="solar:info-circle-linear" className="size-5 text-primary" />
                                    </span>
                                    <div>
                                        <p className="text-sm font-semibold">Informasi Unit</p>
                                        <p className="text-muted-foreground text-xs">Lengkapi data unit kerja</p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label htmlFor="kode_unit" className="text-sm font-medium">
                                            Kode Unit <span className="text-destructive">*</span>
                                        </label>
                                        <input
                                            id="kode_unit"
                                            type="text"
                                            value={data.kode_unit}
                                            onChange={e => setData('kode_unit', e.target.value)}
                                            className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex h-10 w-full rounded-lg border px-3 py-2 text-sm transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                            placeholder="Cth: UK-009"
                                        />
                                        {errors.kode_unit && <p className="flex items-center gap-1 text-xs text-destructive"><Icon icon="solar:close-circle-linear" className="size-3" />{errors.kode_unit}</p>}
                                    </div>

                                    <div className="space-y-2">
                                        <label htmlFor="status" className="text-sm font-medium">Status</label>
                                        <select
                                            id="status"
                                            value={data.status}
                                            onChange={e => setData('status', e.target.value)}
                                            className="border-input bg-background ring-offset-background focus-visible:ring-ring flex h-10 w-full rounded-lg border px-3 py-2 text-sm transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                        >
                                            <option value="aktif">Aktif</option>
                                            <option value="nonaktif">Nonaktif</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="space-y-2 mt-4">
                                    <label htmlFor="nama_unit" className="text-sm font-medium">
                                        Nama Unit <span className="text-destructive">*</span>
                                    </label>
                                    <input
                                        id="nama_unit"
                                        type="text"
                                        value={data.nama_unit}
                                        onChange={e => setData('nama_unit', e.target.value)}
                                        className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex h-10 w-full rounded-lg border px-3 py-2 text-sm transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                        placeholder="Masukkan nama unit kerja"
                                    />
                                    {errors.nama_unit && <p className="flex items-center gap-1 text-xs text-destructive"><Icon icon="solar:close-circle-linear" className="size-3" />{errors.nama_unit}</p>}
                                </div>

                                <div className="space-y-2 mt-4">
                                    <label htmlFor="parent_kode" className="text-sm font-medium">Unit Induk</label>
                                    <select
                                        id="parent_kode"
                                        value={data.parent_kode}
                                        onChange={e => setData('parent_kode', e.target.value)}
                                        className="border-input bg-background ring-offset-background focus-visible:ring-ring flex h-10 w-full rounded-lg border px-3 py-2 text-sm transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                    >
                                        <option value="">Tidak ada (Unit Utama)</option>
                                        {parents.map((p) => (
                                            <option key={p.kode_unit} value={p.kode_unit}>{p.nama_unit}</option>
                                        ))}
                                    </select>
                                    {errors.parent_kode && <p className="flex items-center gap-1 text-xs text-destructive"><Icon icon="solar:close-circle-linear" className="size-3" />{errors.parent_kode}</p>}
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                                    <div className="space-y-2">
                                        <label htmlFor="telepon" className="text-sm font-medium">Telepon</label>
                                        <input
                                            id="telepon"
                                            type="text"
                                            value={data.telepon}
                                            onChange={e => setData('telepon', e.target.value)}
                                            className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex h-10 w-full rounded-lg border px-3 py-2 text-sm transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                            placeholder="Cth: 021-12345678"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label htmlFor="alamat" className="text-sm font-medium">Alamat</label>
                                        <input
                                            id="alamat"
                                            type="text"
                                            value={data.alamat}
                                            onChange={e => setData('alamat', e.target.value)}
                                            className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex h-10 w-full rounded-lg border px-3 py-2 text-sm transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                            placeholder="Masukkan alamat unit"
                                        />
                                    </div>
                                </div>
                            </div>
                        </CardBox>

                        <div className="flex items-center justify-end gap-3 mt-6">
                            <Link
                                href="/admin/units"
                                className="hover:bg-muted inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-medium text-muted-foreground transition-all hover:text-foreground"
                            >
                                Batal
                            </Link>
                            <button
                                type="submit"
                                disabled={processing}
                                className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-medium transition-all active:scale-95 disabled:opacity-50 disabled:active:scale-100"
                            >
                                <Icon icon="solar:check-circle-linear" className="size-4" />
                                {processing ? 'Menyimpan...' : 'Simpan'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AppLayout>
    );
}
