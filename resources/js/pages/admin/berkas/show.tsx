import FlashMessages from '@/components/flash-messages';
import CardBox from '@/components/shared/CardBox';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Icon } from '@iconify/react';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Arsip Dinamis', href: '/admin/berkas' },
    { title: 'Daftar Berkas', href: '/admin/berkas' },
    { title: 'Daftar Isi Berkas', href: '#' },
];

interface Item {
    id: number;
    nomor_arsip: string;
    nomor_item: number | null;
    judul_arsip: string;
    uraian: string | null;
    tahun: number;
    tanggal_naskah: string | null;
    jumlah_berkas: number;
    satuan: string;
    tingkat_perkembangan: string;
    securityLevel: { nama_tingkat: string } | null;
    files: { id: number }[];
}

interface Berkas {
    id: number;
    nomor_berkas: string;
    kode_klasifikasi: string;
    nama_berkas: string;
    tahun: number;
    kategori_arsip: string;
    status: string;
    nomor_map: string | null;
    keterangan: string | null;
    jumlah_item: number;
    akhir_retensi_aktif: number | null;
    classification: { nama_klasifikasi: string } | null;
    unit: { nama_unit: string } | null;
    securityLevel: { nama_tingkat: string } | null;
    storageLocation: { display_name: string } | null;
    retentionSchedule: { retensi_aktif_tahun: number; retensi_inaktif_tahun: number; nasib_akhir: string } | null;
    items: Item[];
}

interface SecurityLevel {
    id: number;
    nama_tingkat: string;
}

const kategoriLabel: Record<string, string> = {
    biasa: 'Biasa',
    vital: 'Vital',
    terjaga: 'Terjaga',
};

export default function BerkasShow({ berkas, securityLevels }: { berkas: Berkas; securityLevels: SecurityLevel[] }) {
    const { props } = usePage();
    const flash = props.flash as Record<string, string> | undefined;

    const { data, setData, post, processing, errors, reset } = useForm({
        judul_arsip: '',
        uraian: '',
        tanggal_naskah: new Date().toISOString().slice(0, 10),
        jumlah_berkas: '1',
        satuan: 'berkas',
        security_level_id: '',
        tingkat_perkembangan: 'asli',
        keterangan: '',
        media_simpan: '',
        metode_pelindungan: [] as string[],
        lokasi_simpan_khusus: '',
        status_hukum: '',
        jangka_simpan: '',
        kategori_terjaga: '',
        dasar_penetapan: '',
        files: [] as File[],
    });

    function submitItem(e: React.FormEvent) {
        e.preventDefault();
        post(`/admin/berkas/${berkas.id}/items`, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => reset(),
        });
    }

    function toggleMetode(value: string) {
        setData(
            'metode_pelindungan',
            data.metode_pelindungan.includes(value) ? data.metode_pelindungan.filter((m) => m !== value) : [...data.metode_pelindungan, value],
        );
    }

    function deleteItem(item: Item) {
        if (!window.confirm(`Hapus isi berkas "${item.judul_arsip}"?`)) return;
        router.delete(`/admin/berkas/${berkas.id}/items/${item.id}`, { preserveScroll: true });
    }

    function inputClass(error?: string) {
        return `rounded-md border border-input bg-transparent w-full text-sm px-3 py-2.5 focus:border-primary outline-hidden ${error ? 'border-error' : ''}`;
    }

    function label(text: string, required?: boolean) {
        return (
            <label className="text-foreground text-sm font-medium">
                {text}
                {required && <span className="text-error"> *</span>}
            </label>
        );
    }

    function errorMsg(msg?: string) {
        return msg ? <p className="text-error mt-1 text-xs">{msg}</p> : null;
    }

    const info = [
        ['Kode Klasifikasi', berkas.kode_klasifikasi],
        ['Klasifikasi', berkas.classification?.nama_klasifikasi ?? '—'],
        ['Kurun Waktu', String(berkas.tahun)],
        ['Akhir Retensi Aktif', berkas.akhir_retensi_aktif ? String(berkas.akhir_retensi_aktif) : '—'],
        ['Unit Pengolah', berkas.unit?.nama_unit ?? '—'],
        ['Lokasi Simpan', berkas.storageLocation?.display_name ?? '—'],
        ['Nomor Map', berkas.nomor_map ?? '—'],
        ['Klasifikasi Keamanan', berkas.securityLevel?.nama_tingkat ?? '—'],
        ['Kategori Arsip', kategoriLabel[berkas.kategori_arsip] ?? berkas.kategori_arsip],
        ['Jumlah Isi Berkas', `${berkas.jumlah_item} item`],
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Berkas ${berkas.nomor_berkas}`} />
            <div className="flex flex-col gap-6">
                <CardBox>
                    <div className="flex flex-wrap items-center justify-between gap-4 p-6">
                        <div className="flex items-center gap-4">
                            <Link
                                href="/admin/berkas"
                                className="hover:bg-lightprimary text-primary inline-flex size-10 items-center justify-center rounded-md"
                            >
                                <Icon icon="solar:arrow-left-linear" className="size-5" />
                            </Link>
                            <span className="from-primary/20 to-primary/5 text-primary flex size-14 items-center justify-center rounded-xl bg-gradient-to-br">
                                <Icon icon="solar:folder-with-files-linear" className="size-7" />
                            </span>
                            <div>
                                <h1 className="card-title text-xl">{berkas.nama_berkas}</h1>
                                <p className="text-muted-foreground mt-0.5 font-mono text-xs">{berkas.nomor_berkas}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <a
                                href={`/admin/berkas/${berkas.id}/label`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="border-input hover:bg-muted inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium"
                            >
                                <Icon icon="solar:tag-linear" className="size-4" />
                                Cetak Label
                            </a>
                            <a
                                href={`/admin/berkas/${berkas.id}/export-isi`}
                                className="border-input hover:bg-muted inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium"
                            >
                                <Icon icon="solar:file-download-linear" className="size-4" />
                                Excel
                            </a>
                            <a
                                href={`/admin/berkas/${berkas.id}/cetak-isi`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="border-input hover:bg-muted inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium"
                            >
                                <Icon icon="solar:printer-linear" className="size-4" />
                                Cetak Daftar Isi
                            </a>
                            <Link
                                href={`/admin/berkas/${berkas.id}/edit`}
                                className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium"
                            >
                                <Icon icon="solar:pen-linear" className="size-4" />
                                Edit Berkas
                            </Link>
                        </div>
                    </div>
                </CardBox>

                <FlashMessages success={flash?.success} error={flash?.error} />

                <CardBox title="Informasi Berkas" subtitle="Data induk pemberkasan">
                    <div className="grid grid-cols-1 gap-x-8 gap-y-4 p-6 sm:grid-cols-2 lg:grid-cols-5">
                        {info.map(([key, value]) => (
                            <div key={key}>
                                <p className="text-muted-foreground text-[11px] font-medium uppercase">{key}</p>
                                <p className="mt-1 text-sm font-medium">{value}</p>
                            </div>
                        ))}
                    </div>
                </CardBox>

                <CardBox title="Daftar Isi Berkas" subtitle={`${berkas.jumlah_item} item arsip dalam berkas ini`}>
                    <div className="p-6">
                        {berkas.items.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead>
                                        <tr className="border-b">
                                            <th className="text-muted-foreground px-3 py-3 text-xs font-semibold uppercase">No</th>
                                            <th className="text-muted-foreground px-3 py-3 text-xs font-semibold uppercase">No Item</th>
                                            <th className="text-muted-foreground px-3 py-3 text-xs font-semibold uppercase">
                                                Uraian Informasi Arsip
                                            </th>
                                            <th className="text-muted-foreground px-3 py-3 text-xs font-semibold uppercase">Tanggal Naskah</th>
                                            <th className="text-muted-foreground px-3 py-3 text-xs font-semibold uppercase">Jumlah</th>
                                            <th className="text-muted-foreground px-3 py-3 text-xs font-semibold uppercase">Keamanan</th>
                                            <th className="text-muted-foreground px-3 py-3 text-xs font-semibold uppercase">Perkembangan</th>
                                            <th className="text-muted-foreground px-3 py-3 text-xs font-semibold uppercase">File</th>
                                            <th className="text-muted-foreground px-3 py-3 text-right text-xs font-semibold uppercase">Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y">
                                        {berkas.items.map((item, index) => (
                                            <tr key={item.id} className="hover:bg-muted/20">
                                                <td className="text-muted-foreground px-3 py-3">{index + 1}</td>
                                                <td className="px-3 py-3 font-mono text-xs">{item.nomor_item ?? '—'}</td>
                                                <td className="px-3 py-3">
                                                    <Link href={`/admin/archives/${item.id}`} className="text-primary font-medium hover:underline">
                                                        {item.judul_arsip}
                                                    </Link>
                                                    {item.uraian && <p className="text-muted-foreground mt-0.5 text-xs">{item.uraian}</p>}
                                                </td>
                                                <td className="px-3 py-3 text-xs">{item.tanggal_naskah?.slice(0, 10) ?? '—'}</td>
                                                <td className="px-3 py-3 text-xs">
                                                    {item.jumlah_berkas} {item.satuan}
                                                </td>
                                                <td className="px-3 py-3 text-xs">{item.securityLevel?.nama_tingkat ?? '—'}</td>
                                                <td className="px-3 py-3 text-xs capitalize">{item.tingkat_perkembangan}</td>
                                                <td className="px-3 py-3 text-xs">{item.files.length} file</td>
                                                <td className="px-3 py-3 text-right">
                                                    <div className="flex items-center justify-end gap-1">
                                                        <Link
                                                            href={`/admin/archives/${item.id}`}
                                                            className="hover:bg-lightprimary text-primary inline-flex size-8 items-center justify-center rounded-md"
                                                            title="Detail"
                                                        >
                                                            <Icon icon="solar:eye-linear" className="size-4" />
                                                        </Link>
                                                        <button
                                                            type="button"
                                                            onClick={() => deleteItem(item)}
                                                            className="hover:bg-error/10 text-error inline-flex size-8 items-center justify-center rounded-md"
                                                            title="Hapus"
                                                        >
                                                            <Icon icon="solar:trash-bin-trash-linear" className="size-4" />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <div className="border-muted-foreground/20 rounded-lg border border-dashed p-8 text-center">
                                <Icon icon="solar:document-add-linear" className="text-muted-foreground/40 mx-auto size-10" />
                                <p className="text-muted-foreground mt-2 text-sm">Belum ada isi berkas. Tambahkan item di bawah.</p>
                            </div>
                        )}
                    </div>
                </CardBox>

                <CardBox title="Tambah Isi Berkas" subtitle="Tambahkan item dokumen ke dalam berkas ini">
                    {berkas.status === 'inactive' ? (
                        <p className="text-muted-foreground p-6 text-sm">Berkas inaktif sudah ditutup. Isi berkas tidak dapat ditambah.</p>
                    ) : (
                        <form onSubmit={submitItem} className="p-6">
                            <div className="grid grid-cols-1 gap-x-8 gap-y-5 lg:grid-cols-3">
                                <div className="space-y-2 lg:col-span-2">
                                    {label('Uraian Informasi Arsip', true)}
                                    <input
                                        type="text"
                                        value={data.judul_arsip}
                                        onChange={(e) => setData('judul_arsip', e.target.value)}
                                        className={inputClass(errors.judul_arsip)}
                                        placeholder="Contoh: Surat Keputusan Nomor 123 Tahun 2026"
                                    />
                                    {errorMsg(errors.judul_arsip)}
                                </div>
                                <div className="space-y-2">
                                    {label('Tanggal Naskah', true)}
                                    <input
                                        type="date"
                                        value={data.tanggal_naskah}
                                        onChange={(e) => setData('tanggal_naskah', e.target.value)}
                                        className={inputClass(errors.tanggal_naskah)}
                                    />
                                    {errorMsg(errors.tanggal_naskah)}
                                </div>
                                <div className="space-y-2 lg:col-span-3">
                                    {label('Uraian Tambahan', false)}
                                    <textarea
                                        value={data.uraian}
                                        onChange={(e) => setData('uraian', e.target.value)}
                                        rows={2}
                                        className="form-control-textarea"
                                    />
                                    {errorMsg(errors.uraian)}
                                </div>
                                <div className="space-y-2">
                                    {label('Jumlah', true)}
                                    <input
                                        type="number"
                                        min={1}
                                        value={data.jumlah_berkas}
                                        onChange={(e) => setData('jumlah_berkas', e.target.value)}
                                        className={inputClass(errors.jumlah_berkas)}
                                    />
                                    {errorMsg(errors.jumlah_berkas)}
                                </div>
                                <div className="space-y-2">
                                    {label('Satuan', true)}
                                    <select
                                        value={data.satuan}
                                        onChange={(e) => setData('satuan', e.target.value)}
                                        className={inputClass(errors.satuan)}
                                    >
                                        {['berkas', 'dokumen', 'foto', 'buku', 'map', 'gulungan', 'bendel', 'eksemplar', 'lembar'].map((s) => (
                                            <option key={s} value={s}>
                                                {s}
                                            </option>
                                        ))}
                                    </select>
                                    {errorMsg(errors.satuan)}
                                </div>
                                <div className="space-y-2">
                                    {label('Tingkat Keamanan', true)}
                                    <select
                                        value={data.security_level_id}
                                        onChange={(e) => setData('security_level_id', e.target.value)}
                                        className={inputClass(errors.security_level_id)}
                                    >
                                        <option value="">Pilih tingkat keamanan</option>
                                        {securityLevels.map((s) => (
                                            <option key={s.id} value={s.id}>
                                                {s.nama_tingkat}
                                            </option>
                                        ))}
                                    </select>
                                    {errorMsg(errors.security_level_id)}
                                </div>
                                <div className="space-y-2">
                                    {label('Tingkat Perkembangan', true)}
                                    <select
                                        value={data.tingkat_perkembangan}
                                        onChange={(e) => setData('tingkat_perkembangan', e.target.value)}
                                        className={inputClass(errors.tingkat_perkembangan)}
                                    >
                                        <option value="asli">Asli</option>
                                        <option value="salinan">Salinan</option>
                                        <option value="tembusan">Tembusan</option>
                                    </select>
                                    {errorMsg(errors.tingkat_perkembangan)}
                                </div>
                                <div className="space-y-2 lg:col-span-3">
                                    {label('Keterangan', false)}
                                    <textarea
                                        value={data.keterangan}
                                        onChange={(e) => setData('keterangan', e.target.value)}
                                        rows={2}
                                        className="form-control-textarea"
                                    />
                                    {errorMsg(errors.keterangan)}
                                </div>
                            </div>

                            {berkas.kategori_arsip === 'vital' && (
                                <div className="mt-5 space-y-5 border-t pt-5">
                                    <div className="grid grid-cols-1 gap-x-8 gap-y-5 lg:grid-cols-3">
                                        <div className="space-y-2">
                                            {label('Media Simpan', true)}
                                            <select
                                                value={data.media_simpan}
                                                onChange={(e) => setData('media_simpan', e.target.value)}
                                                className={inputClass(errors.media_simpan)}
                                            >
                                                <option value="">Pilih media simpan</option>
                                                <option value="kertas">Kertas</option>
                                                <option value="elektronik">Elektronik</option>
                                                <option value="film">Film</option>
                                                <option value="foto">Foto</option>
                                                <option value="peta">Peta</option>
                                                <option value="lainnya">Lainnya</option>
                                            </select>
                                            {errorMsg(errors.media_simpan)}
                                        </div>
                                        <div className="space-y-2">
                                            {label('Lokasi Simpan Khusus', false)}
                                            <input
                                                type="text"
                                                value={data.lokasi_simpan_khusus}
                                                onChange={(e) => setData('lokasi_simpan_khusus', e.target.value)}
                                                className={inputClass(errors.lokasi_simpan_khusus)}
                                            />
                                            {errorMsg(errors.lokasi_simpan_khusus)}
                                        </div>
                                        <div className="space-y-2">
                                            {label('Status Hukum', false)}
                                            <input
                                                type="text"
                                                value={data.status_hukum}
                                                onChange={(e) => setData('status_hukum', e.target.value)}
                                                className={inputClass(errors.status_hukum)}
                                            />
                                            {errorMsg(errors.status_hukum)}
                                        </div>
                                        <div className="space-y-2">
                                            {label('Jangka Simpan', false)}
                                            <input
                                                type="text"
                                                value={data.jangka_simpan}
                                                onChange={(e) => setData('jangka_simpan', e.target.value)}
                                                className={inputClass(errors.jangka_simpan)}
                                            />
                                            {errorMsg(errors.jangka_simpan)}
                                        </div>
                                        <div className="space-y-2 lg:col-span-2">
                                            {label('Metode Pelindungan', true)}
                                            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                                {[
                                                    { value: 'duplication', label: 'Duplikasi' },
                                                    { value: 'dispersal', label: 'Dispersal' },
                                                    { value: 'digitization', label: 'Digitalisasi/Alih Media' },
                                                    { value: 'insurance', label: 'Asuransi' },
                                                    { value: 'special_storage', label: 'Penyimpanan Khusus' },
                                                ].map((metode) => (
                                                    <label key={metode.value} className="flex items-center gap-2 text-sm">
                                                        <input
                                                            type="checkbox"
                                                            checked={data.metode_pelindungan.includes(metode.value)}
                                                            onChange={() => toggleMetode(metode.value)}
                                                            className="accent-primary size-4"
                                                        />
                                                        {metode.label}
                                                    </label>
                                                ))}
                                            </div>
                                            {errorMsg(errors.metode_pelindungan)}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {berkas.kategori_arsip === 'terjaga' && (
                                <div className="mt-5 grid grid-cols-1 gap-x-8 gap-y-5 border-t pt-5 lg:grid-cols-2">
                                    <div className="space-y-2">
                                        {label('Kategori Arsip Terjaga', true)}
                                        <select
                                            value={data.kategori_terjaga}
                                            onChange={(e) => setData('kategori_terjaga', e.target.value)}
                                            className={inputClass(errors.kategori_terjaga)}
                                        >
                                            <option value="">Pilih kategori</option>
                                            <option value="kependudukan">Kependudukan</option>
                                            <option value="kewilayahan">Kewilayahan</option>
                                            <option value="kepulauan">Kepulauan</option>
                                            <option value="perbatasan">Perbatasan</option>
                                            <option value="perjanjian_internasional">Perjanjian Internasional</option>
                                            <option value="kontrak_karya">Kontrak Karya</option>
                                            <option value="masalah_pemerintahan_strategis">Masalah Pemerintahan Strategis</option>
                                        </select>
                                        {errorMsg(errors.kategori_terjaga)}
                                    </div>
                                    <div className="space-y-2">
                                        {label('Dasar Penetapan', false)}
                                        <textarea
                                            value={data.dasar_penetapan}
                                            onChange={(e) => setData('dasar_penetapan', e.target.value)}
                                            rows={2}
                                            className="form-control-textarea"
                                        />
                                        {errorMsg(errors.dasar_penetapan)}
                                    </div>
                                </div>
                            )}

                            <div className="mt-5 space-y-2 border-t pt-5">
                                {label('File Dokumen', berkas.kategori_arsip !== 'biasa')}
                                <input
                                    type="file"
                                    multiple
                                    onChange={(e) => setData('files', Array.from(e.target.files ?? []))}
                                    className="text-muted-foreground file:bg-lightprimary file:text-primary block w-full text-sm file:mr-3 file:rounded-md file:border-0 file:px-3 file:py-1.5 file:text-sm file:font-medium"
                                />
                                {errorMsg(errors.files)}
                                <p className="text-muted-foreground text-xs">
                                    {berkas.kategori_arsip === 'biasa' ? 'Opsional untuk arsip biasa.' : 'Wajib untuk arsip vital/terjaga.'}
                                </p>
                            </div>

                            <button
                                type="submit"
                                disabled={processing}
                                className="bg-primary text-primary-foreground hover:bg-primary-emphasis mt-5 inline-flex items-center gap-2 rounded-md px-6 py-2.5 text-sm font-medium disabled:opacity-50"
                            >
                                <Icon icon="solar:add-circle-linear" className="size-4" />
                                {processing ? 'Menyimpan...' : 'Tambah Isi Berkas'}
                            </button>
                        </form>
                    )}
                </CardBox>
            </div>
        </AppLayout>
    );
}
