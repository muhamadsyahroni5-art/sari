import FlashMessages from '@/components/flash-messages';
import CardBox from '@/components/shared/CardBox';
import SearchableSelect from '@/components/ui/searchable-select';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Icon } from '@iconify/react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Master Data', href: '/admin/storage-locations' },
    { title: 'Lokasi Penyimpanan', href: '/admin/storage-locations' },
    { title: 'Edit', href: '' },
];

interface StorageLocation {
    id: number;
    kode_unit: string | null;
    tahun: number | null;
    indeks: string | null;
    kode_klasifikasi: string | null;
    nomor_berkas: string | null;
    ruang: string;
    rak: string | null;
    box: string | null;
    map: string | null;
    keterangan: string | null;
    display_name: string;
}

interface Unit {
    kode_unit: string;
    nama_unit: string;
}

interface Classification {
    id: number;
    kode_klasifikasi: string;
    nama_klasifikasi: string;
}

const inputClass =
    'border-input bg-background ring-offset-background placeholder:text-muted-foreground flex h-10 w-full rounded-lg border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none';

export default function StorageLocationsEdit({
    location,
    units,
    classifications,
}: {
    location: StorageLocation;
    units: Unit[];
    classifications: Classification[];
}) {
    const { props } = usePage();
    const flash = props.flash as Record<string, string> | undefined;
    const { data, setData, put, processing, errors } = useForm({
        kode_unit: location.kode_unit ?? '',
        tahun: location.tahun?.toString() ?? '',
        indeks: location.indeks ?? '',
        kode_klasifikasi: location.kode_klasifikasi ?? '',
        box: location.box ?? '',
        nomor_berkas: location.nomor_berkas ?? '',
        ruang: location.ruang,
        rak: location.rak ?? '',
        map: location.map ?? '',
        keterangan: location.keterangan ?? '',
    });

    function submit(e: React.FormEvent) {
        e.preventDefault();
        put(`/admin/storage-locations/${location.id}`);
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
            <Head title="Edit Pemberkasan & Lokasi Penyimpanan" />
            <div className="flex flex-col gap-6">
                <CardBox>
                    <div className="p-6">
                        <div className="flex items-center gap-4">
                            <Link
                                href={`/admin/storage-locations/${location.id}`}
                                className="hover:bg-muted text-muted-foreground hover:text-foreground inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm transition-colors"
                            >
                                <Icon icon="solar:arrow-left-linear" className="size-4" />
                                Kembali
                            </Link>
                            <span className="from-primary/20 to-primary/5 text-primary flex size-14 items-center justify-center rounded-xl bg-gradient-to-br">
                                <Icon icon="solar:folder-with-files-linear" className="size-7" />
                            </span>
                            <div>
                                <h1 className="card-title text-xl">Edit Pemberkasan &amp; Lokasi Penyimpanan</h1>
                                <p className="text-muted-foreground mt-0.5 text-xs">{location.display_name}</p>
                            </div>
                        </div>
                    </div>
                </CardBox>

                <FlashMessages success={flash?.success} error={flash?.error} />

                <form onSubmit={submit}>
                    <CardBox>
                        <div className="border-ld border-b p-6">
                            <div className="flex items-center gap-3">
                                <span className="from-primary/20 to-primary/5 flex size-10 items-center justify-center rounded-lg bg-gradient-to-br">
                                    <Icon icon="solar:folder-with-files-linear" className="text-primary size-5" />
                                </span>
                                <div>
                                    <h2 className="font-semibold">Data Pemberkasan</h2>
                                    <p className="text-muted-foreground text-xs">Isi sesuai urutan data pada label boks arsip</p>
                                </div>
                            </div>
                        </div>
                        <div className="space-y-5 p-6">
                            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                                <div className="space-y-2">
                                    <label htmlFor="kode_unit" className="text-sm font-medium">
                                        Unit Pengolah
                                    </label>
                                    <select
                                        id="kode_unit"
                                        value={data.kode_unit}
                                        onChange={(e) => setData('kode_unit', e.target.value)}
                                        className={inputClass}
                                    >
                                        <option value="">Pilih unit</option>
                                        {units.map((u) => (
                                            <option key={u.kode_unit} value={u.kode_unit}>
                                                {u.nama_unit}
                                            </option>
                                        ))}
                                    </select>
                                    {errorMsg('kode_unit')}
                                </div>
                                <div className="space-y-2">
                                    <label htmlFor="tahun" className="text-sm font-medium">
                                        Tahun
                                    </label>
                                    <input
                                        id="tahun"
                                        type="number"
                                        value={data.tahun}
                                        onChange={(e) => setData('tahun', e.target.value)}
                                        className={inputClass}
                                        placeholder="Contoh: 2026"
                                    />
                                    {errorMsg('tahun')}
                                </div>
                                <div className="space-y-2 sm:col-span-2">
                                    <label htmlFor="indeks" className="text-sm font-medium">
                                        Indeks
                                    </label>
                                    <input
                                        id="indeks"
                                        type="text"
                                        value={data.indeks}
                                        onChange={(e) => setData('indeks', e.target.value)}
                                        className={inputClass}
                                        placeholder="Contoh: Surat Keputusan PNS"
                                    />
                                    {errorMsg('indeks')}
                                </div>
                                <div className="space-y-2 sm:col-span-2">
                                    <label htmlFor="kode_klasifikasi" className="text-sm font-medium">
                                        Klasifikasi
                                    </label>
                                    <SearchableSelect
                                        options={classifications.map((c) => ({
                                            value: c.kode_klasifikasi,
                                            label: `${c.kode_klasifikasi} - ${c.nama_klasifikasi}`,
                                        }))}
                                        value={data.kode_klasifikasi}
                                        onChange={(value) => setData('kode_klasifikasi', value)}
                                        placeholder="Cari kode atau nama klasifikasi..."
                                        inputClassName={inputClass}
                                        error={errors.kode_klasifikasi}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label htmlFor="box" className="text-sm font-medium">
                                        Nomor Boks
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
                                    <label htmlFor="nomor_berkas" className="text-sm font-medium">
                                        Nomor Berkas
                                    </label>
                                    <input
                                        id="nomor_berkas"
                                        type="text"
                                        value={data.nomor_berkas}
                                        onChange={(e) => setData('nomor_berkas', e.target.value)}
                                        className={inputClass}
                                        placeholder="Contoh: 610/2026/001"
                                    />
                                    {errorMsg('nomor_berkas')}
                                </div>
                            </div>

                            <div className="space-y-3 border-t pt-5">
                                <p className="text-sm font-medium">Lokasi Simpan</p>
                                <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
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
                                            Rak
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
                                    <div className="space-y-2">
                                        <label htmlFor="map" className="text-sm font-medium">
                                            Map
                                        </label>
                                        <input
                                            id="map"
                                            type="text"
                                            value={data.map}
                                            onChange={(e) => setData('map', e.target.value)}
                                            className={inputClass}
                                            placeholder="Map 01"
                                        />
                                        {errorMsg('map')}
                                    </div>
                                </div>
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
                                {processing ? 'Menyimpan...' : 'Perbarui'}
                            </button>
                            <Link
                                href={`/admin/storage-locations/${location.id}`}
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
