import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { Icon } from '@iconify/react';
import FlashMessages from '@/components/flash-messages';
import CardBox from '@/components/shared/CardBox';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Master Data', href: '/admin/security-levels' },
    { title: 'Tingkat Keamanan', href: '/admin/security-levels' },
    { title: 'Tambah', href: '/admin/security-levels/create' },
];

export default function SecurityLevelsCreate() {
    const { props } = usePage();
    const flash = props.flash as Record<string, string> | undefined;
    const { data, setData, post, processing, errors } = useForm({
        kode_keamanan: '',
        nama_tingkat: '',
        level: 1,
        deskripsi: '',
        is_active: true,
    });

    function submit(e: React.FormEvent) {
        e.preventDefault();
        post('/admin/security-levels');
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Tambah SKKA" />
            <div className="flex flex-col gap-6">
                <CardBox>
                    <div className="p-6">
                        <div className="flex items-center gap-4">
                            <Link href="/admin/security-levels" className="hover:bg-muted inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground">
                                <Icon icon="solar:arrow-left-linear" className="size-4" />
                                Kembali
                            </Link>
                            <span className="flex items-center justify-center size-14 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 text-primary">
                                <Icon icon="solar:shield-linear" className="size-7" />
                            </span>
                            <div>
                                <h1 className="card-title text-xl">Tambah SKKA</h1>
                                <p className="text-muted-foreground text-xs mt-0.5">Buat tingkat keamanan arsip baru</p>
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
                                        <Icon icon="solar:shield-linear" className="size-5 text-primary" />
                                    </span>
                                    <div>
                                        <h2 className="font-semibold">Informasi Keamanan</h2>
                                        <p className="text-muted-foreground text-xs">Masukkan detail tingkat keamanan arsip</p>
                                    </div>
                                </div>
                            </div>
                            <div className="p-6 space-y-5">
                                <div className="grid gap-5 md:grid-cols-2">
                                    <div className="space-y-2">
                                        <label htmlFor="kode_keamanan" className="text-sm font-medium">Kode Keamanan</label>
                                        <input
                                            id="kode_keamanan"
                                            type="text"
                                            value={data.kode_keamanan}
                                            onChange={e => setData('kode_keamanan', e.target.value)}
                                            className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-offset-2 flex h-10 w-full rounded-lg border px-3 py-2 text-sm focus-visible:outline-none"
                                            placeholder="Contoh: SK-TB"
                                        />
                                        {errors.kode_keamanan && <p className="flex items-center gap-1 text-xs text-red-500"><Icon icon="solar:close-circle-linear" className="size-3" />{errors.kode_keamanan}</p>}
                                    </div>
                                    <div className="space-y-2">
                                        <label htmlFor="nama_tingkat" className="text-sm font-medium">Nama Tingkat</label>
                                        <input
                                            id="nama_tingkat"
                                            type="text"
                                            value={data.nama_tingkat}
                                            onChange={e => setData('nama_tingkat', e.target.value)}
                                            className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-offset-2 flex h-10 w-full rounded-lg border px-3 py-2 text-sm focus-visible:outline-none"
                                            placeholder="Masukkan nama tingkat keamanan"
                                        />
                                        {errors.nama_tingkat && <p className="flex items-center gap-1 text-xs text-red-500"><Icon icon="solar:close-circle-linear" className="size-3" />{errors.nama_tingkat}</p>}
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label htmlFor="level" className="text-sm font-medium">Level</label>
                                    <select
                                        id="level"
                                        value={data.level}
                                        onChange={e => setData('level', Number(e.target.value))}
                                        className="border-input bg-background ring-offset-background focus-visible:ring-2 focus-visible:ring-offset-2 flex h-10 w-full rounded-lg border px-3 py-2 text-sm focus-visible:outline-none"
                                    >
                                        <option value={1}>1 - Terbuka</option>
                                        <option value={2}>2 - Terbatas</option>
                                        <option value={3}>3 - Rahasia</option>
                                        <option value={4}>4 - Sangat Rahasia</option>
                                    </select>
                                    {errors.level && <p className="flex items-center gap-1 text-xs text-red-500"><Icon icon="solar:close-circle-linear" className="size-3" />{errors.level}</p>}
                                </div>
                                <div className="space-y-2">
                                    <label htmlFor="deskripsi" className="text-sm font-medium">Deskripsi</label>
                                    <textarea
                                        id="deskripsi"
                                        value={data.deskripsi}
                                        onChange={e => setData('deskripsi', e.target.value)}
                                        className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-offset-2 flex min-h-[80px] w-full rounded-lg border px-3 py-2 text-sm focus-visible:outline-none"
                                        placeholder="Masukkan deskripsi tingkat keamanan"
                                    />
                                    {errors.deskripsi && <p className="flex items-center gap-1 text-xs text-red-500"><Icon icon="solar:close-circle-linear" className="size-3" />{errors.deskripsi}</p>}
                                </div>
                                <div className="flex items-center gap-3">
                                    <label className="relative inline-flex items-center cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={data.is_active}
                                            onChange={(e) => setData('is_active', e.target.checked)}
                                            className="sr-only peer"
                                        />
                                        <div className="w-9 h-5 bg-muted peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-primary/30 rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary"></div>
                                    </label>
                                    <div>
                                        <span className="text-sm font-medium">Aktif</span>
                                        <p className="text-xs text-muted-foreground">SKKA dapat digunakan jika aktif</p>
                                    </div>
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
                                    href="/admin/security-levels"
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
