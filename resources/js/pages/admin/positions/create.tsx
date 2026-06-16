import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { Icon } from '@iconify/react';
import FlashMessages from '@/components/flash-messages';
import CardBox from '@/components/shared/CardBox';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Master Data', href: '/admin/positions' },
    { title: 'Jabatan', href: '/admin/positions' },
    { title: 'Tambah', href: '/admin/positions/create' },
];

interface Unit {
    kode_unit: string;
    nama_unit: string;
}

const levelOptions = [
    { value: 'staff', label: 'Staff' },
    { value: 'staff_ahli', label: 'Staff Ahli' },
    { value: 'wakil', label: 'Wakil' },
    { value: 'kepala', label: 'Kepala' },
    { value: 'lainnya', label: 'Lainnya' },
];

export default function PositionsCreate({ units }: { units: Unit[] }) {
    const { props } = usePage();
    const flash = props.flash as Record<string, string> | undefined;
    const { data, setData, post, processing, errors } = useForm({
        kode_jabatan: '',
        nama_jabatan: '',
        kode_unit: '',
        level: 'staff',
        deskripsi: '',
    });

    function submit(e: React.FormEvent) {
        e.preventDefault();
        post('/admin/positions');
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Tambah Jabatan" />
            <div className="flex flex-col gap-6">
                <CardBox>
                    <div className="p-6">
                        <div className="flex items-center gap-4">
                            <Link href="/admin/positions" className="hover:bg-muted inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground">
                                <Icon icon="solar:arrow-left-linear" className="size-4" />
                                Kembali
                            </Link>
                            <span className="flex items-center justify-center size-14 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 text-primary">
                                <Icon icon="solar:users-group-rounded-linear" className="size-7" />
                            </span>
                            <div>
                                <h1 className="card-title text-xl">Tambah Jabatan</h1>
                                <p className="text-muted-foreground text-xs mt-0.5">Buat data jabatan baru dalam organisasi</p>
                            </div>
                        </div>
                    </div>
                </CardBox>

                <FlashMessages success={flash?.success} error={flash?.error} />

                <div>
                    <form onSubmit={submit}>
                        <CardBox>
                            <div className="p-6 border-b border-ld">
                                <div className="flex items-center gap-3">
                                    <span className="flex items-center justify-center size-10 rounded-lg bg-gradient-to-br from-primary/20 to-primary/5">
                                        <Icon icon="solar:user-id-linear" className="size-5 text-primary" />
                                    </span>
                                    <div>
                                        <h2 className="font-semibold">Informasi Jabatan</h2>
                                        <p className="text-muted-foreground text-xs">Detail lengkap mengenai jabatan</p>
                                    </div>
                                </div>
                            </div>
                            <div className="p-6 space-y-5">
                                <div className="grid gap-5 md:grid-cols-2">
                                    <div className="space-y-2">
                                        <label htmlFor="kode_jabatan" className="text-sm font-medium">Kode Jabatan</label>
                                        <input
                                            id="kode_jabatan"
                                            type="text"
                                            value={data.kode_jabatan}
                                            onChange={e => setData('kode_jabatan', e.target.value)}
                                            className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-offset-2 flex h-10 w-full rounded-lg border px-3 py-2 text-sm focus-visible:outline-none"
                                            placeholder="Contoh: J001"
                                        />
                                        {errors.kode_jabatan && <p className="flex items-center gap-1 text-xs text-red-500"><Icon icon="solar:close-circle-linear" className="size-3" />{errors.kode_jabatan}</p>}
                                    </div>
                                    <div className="space-y-2">
                                        <label htmlFor="nama_jabatan" className="text-sm font-medium">Nama Jabatan</label>
                                        <input
                                            id="nama_jabatan"
                                            type="text"
                                            value={data.nama_jabatan}
                                            onChange={e => setData('nama_jabatan', e.target.value)}
                                            className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-offset-2 flex h-10 w-full rounded-lg border px-3 py-2 text-sm focus-visible:outline-none"
                                            placeholder="Masukkan nama jabatan"
                                        />
                                        {errors.nama_jabatan && <p className="flex items-center gap-1 text-xs text-red-500"><Icon icon="solar:close-circle-linear" className="size-3" />{errors.nama_jabatan}</p>}
                                    </div>
                                </div>
                                <div className="grid gap-5 md:grid-cols-2">
                                    <div className="space-y-2">
                                        <label htmlFor="kode_unit" className="text-sm font-medium">Unit</label>
                                        <select
                                            id="kode_unit"
                                            value={data.kode_unit}
                                            onChange={e => setData('kode_unit', e.target.value)}
                                            className="border-input bg-background ring-offset-background focus-visible:ring-2 focus-visible:ring-offset-2 flex h-10 w-full rounded-lg border px-3 py-2 text-sm focus-visible:outline-none"
                                        >
                                            <option value="">Pilih Unit</option>
                                            {units.map((u) => (
                                                <option key={u.kode_unit} value={u.kode_unit}>{u.nama_unit}</option>
                                            ))}
                                        </select>
                                        {errors.kode_unit && <p className="flex items-center gap-1 text-xs text-red-500"><Icon icon="solar:close-circle-linear" className="size-3" />{errors.kode_unit}</p>}
                                    </div>
                                    <div className="space-y-2">
                                        <label htmlFor="level" className="text-sm font-medium">Level</label>
                                        <select
                                            id="level"
                                            value={data.level}
                                            onChange={e => setData('level', e.target.value)}
                                            className="border-input bg-background ring-offset-background focus-visible:ring-2 focus-visible:ring-offset-2 flex h-10 w-full rounded-lg border px-3 py-2 text-sm focus-visible:outline-none"
                                        >
                                            {levelOptions.map((opt) => (
                                                <option key={opt.value} value={opt.value}>{opt.label}</option>
                                            ))}
                                        </select>
                                        {errors.level && <p className="flex items-center gap-1 text-xs text-red-500"><Icon icon="solar:close-circle-linear" className="size-3" />{errors.level}</p>}
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label htmlFor="deskripsi" className="text-sm font-medium">Deskripsi</label>
                                    <textarea
                                        id="deskripsi"
                                        value={data.deskripsi}
                                        onChange={e => setData('deskripsi', e.target.value)}
                                        className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-offset-2 flex min-h-[80px] w-full rounded-lg border px-3 py-2 text-sm focus-visible:outline-none"
                                        placeholder="Masukkan deskripsi jabatan"
                                    />
                                    {errors.deskripsi && <p className="flex items-center gap-1 text-xs text-red-500"><Icon icon="solar:close-circle-linear" className="size-3" />{errors.deskripsi}</p>}
                                </div>
                            </div>
                            <div className="px-6 py-4 border-t border-ld flex items-center gap-3">
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="bg-primary text-primary-foreground hover:bg-primary/90 transition-all active:scale-95 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium disabled:opacity-50"
                                >
                                    <Icon icon="solar:save-linear" className="size-4" />
                                    {processing ? 'Menyimpan...' : 'Simpan'}
                                </button>
                                <Link
                                    href="/admin/positions"
                                    className="hover:bg-muted inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors"
                                >
                                    Batal
                                </Link>
                            </div>
                        </CardBox>
                    </form>
                </div>
            </div>
        </AppLayout>
    );
}