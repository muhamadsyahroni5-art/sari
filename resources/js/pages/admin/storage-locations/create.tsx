import FlashMessages from '@/components/flash-messages';
import CardBox from '@/components/shared/CardBox';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Icon } from '@iconify/react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Master Data', href: '/admin/storage-locations' },
    { title: 'Lokasi Penyimpanan', href: '/admin/storage-locations' },
    { title: 'Tambah Boks', href: '/admin/storage-locations/create' },
];

const inputClass =
    'border-input bg-background ring-offset-background placeholder:text-muted-foreground flex h-10 w-full rounded-lg border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none';

export default function StorageLocationsCreate() {
    const { props } = usePage();
    const flash = props.flash as Record<string, string> | undefined;
    const { data, setData, post, processing, errors } = useForm({
        kode_boks: '',
        ruang: '',
        rak: '',
        box: '',
        jenis_lokasi: 'active',
        keterangan: '',
    });

    function submit(e: React.FormEvent) {
        e.preventDefault();
        post('/admin/storage-locations');
    }

    function errorMsg(key: keyof typeof data) {
        return errors[key] ? (
            <p className="flex items-center gap-1 text-xs text-red-500">
                <Icon icon="solar:close-circle-linear" className="size-3" />
                {errors[key]}
            </p>
        ) : null;
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Tambah Boks Penyimpanan" />
            <div className="flex flex-col gap-6">
                <CardBox>
                    <div className="p-6">
                        <div className="flex items-center gap-4">
                            <Link
                                href="/admin/storage-locations"
                                className="hover:bg-muted text-muted-foreground hover:text-foreground inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm transition-colors"
                            >
                                <Icon icon="solar:arrow-left-linear" className="size-4" />
                                Kembali
                            </Link>
                            <span className="from-primary/20 to-primary/5 text-primary flex size-14 items-center justify-center rounded-xl bg-gradient-to-br">
                                <Icon icon="solar:box-linear" className="size-7" />
                            </span>
                            <div>
                                <h1 className="card-title text-xl">Tambah Boks Penyimpanan</h1>
                                <p className="text-muted-foreground mt-0.5 text-xs">
                                    Boks adalah wadah fisik. Berkas ditautkan ke boks dari halaman berkas.
                                </p>
                            </div>
                        </div>
                    </div>
                </CardBox>

                <FlashMessages success={flash?.success} error={flash?.error} />

                <form onSubmit={submit}>
                    <CardBox>
                        <div className="space-y-5 p-6">
                            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                                <div className="space-y-2">
                                    <label htmlFor="kode_boks" className="text-sm font-medium">
                                        Kode Boks <span className="text-destructive">*</span>
                                    </label>
                                    <input
                                        id="kode_boks"
                                        type="text"
                                        value={data.kode_boks}
                                        onChange={(e) => setData('kode_boks', e.target.value)}
                                        className={inputClass}
                                        placeholder="Contoh: A.01.01"
                                    />
                                    {errorMsg('kode_boks')}
                                </div>
                                <div className="space-y-2">
                                    <label htmlFor="box" className="text-sm font-medium">
                                        Nomor Boks <span className="text-destructive">*</span>
                                    </label>
                                    <input
                                        id="box"
                                        type="text"
                                        value={data.box}
                                        onChange={(e) => setData('box', e.target.value)}
                                        className={inputClass}
                                        placeholder="Contoh: BKS-001"
                                    />
                                    {errorMsg('box')}
                                </div>
                                <div className="space-y-2">
                                    <label htmlFor="ruang" className="text-sm font-medium">
                                        Ruang <span className="text-destructive">*</span>
                                    </label>
                                    <input
                                        id="ruang"
                                        type="text"
                                        value={data.ruang}
                                        onChange={(e) => setData('ruang', e.target.value)}
                                        className={inputClass}
                                        placeholder="Gedung A Lt. 2 / Ruang 201"
                                    />
                                    {errorMsg('ruang')}
                                </div>
                                <div className="space-y-2">
                                    <label htmlFor="rak" className="text-sm font-medium">
                                        Rak <span className="text-destructive">*</span>
                                    </label>
                                    <input
                                        id="rak"
                                        type="text"
                                        value={data.rak}
                                        onChange={(e) => setData('rak', e.target.value)}
                                        className={inputClass}
                                        placeholder="Rak 01"
                                    />
                                    {errorMsg('rak')}
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label htmlFor="jenis_lokasi" className="text-sm font-medium">
                                    Jenis Lokasi <span className="text-destructive">*</span>
                                </label>
                                <select
                                    id="jenis_lokasi"
                                    value={data.jenis_lokasi}
                                    onChange={(e) => setData('jenis_lokasi', e.target.value)}
                                    className={inputClass}
                                >
                                    <option value="active">Arsip Aktif (central file)</option>
                                    <option value="inactive">Arsip Inaktif (records center)</option>
                                </select>
                                {errorMsg('jenis_lokasi')}
                            </div>

                            <div className="space-y-2">
                                <label htmlFor="keterangan" className="text-sm font-medium">
                                    Keterangan
                                </label>
                                <textarea
                                    id="keterangan"
                                    value={data.keterangan}
                                    onChange={(e) => setData('keterangan', e.target.value)}
                                    rows={3}
                                    className="border-input bg-background ring-offset-background placeholder:text-muted-foreground flex w-full rounded-lg border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                    placeholder="Keterangan tambahan (opsional)"
                                />
                                {errorMsg('keterangan')}
                            </div>
                        </div>
                        <div className="border-ld flex items-center gap-3 border-t px-6 py-4">
                            <button
                                type="submit"
                                disabled={processing}
                                className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all active:scale-95 disabled:opacity-50"
                            >
                                <Icon icon="solar:save-linear" className="size-4" />
                                {processing ? 'Menyimpan...' : 'Simpan'}
                            </button>
                            <Link
                                href="/admin/storage-locations"
                                className="hover:bg-muted inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors"
                            >
                                Batal
                            </Link>
                        </div>
                    </CardBox>
                </form>
            </div>
        </AppLayout>
    );
}
