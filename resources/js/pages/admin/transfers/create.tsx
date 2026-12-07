import FlashMessages from '@/components/flash-messages';
import CardBox from '@/components/shared/CardBox';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { ArrowLeft, Save } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Arsip Dinamis', href: '/admin/archives' },
    { title: 'Pemindahan Inaktif', href: '/admin/inaktif-transfers' },
    { title: 'Buat Usulan', href: '/admin/inaktif-transfers/create' },
];

interface BerkasOption {
    id: number;
    nomor_berkas: string;
    nama_berkas: string;
    kode_klasifikasi: string;
    tahun: number;
    kode_unit: string;
    jumlah_item: number;
    akhir_retensi_aktif: number;
    classification: { nama_klasifikasi: string } | null;
    unit: { nama_unit: string } | null;
}

interface StorageLocation {
    id: number;
    ruang: string;
    rak: string;
    box: string;
    kode_boks: string | null;
    nomor_berkas: string | null;
}

export default function TransferCreate({ berkas, storageLocations }: { berkas: BerkasOption[]; storageLocations: StorageLocation[] }) {
    const { props } = usePage();
    const flash = props.flash as Record<string, string> | undefined;

    const { data, setData, post, processing, errors } = useForm({
        berkas_ids: [] as number[],
        tujuan_storage_location_id: '',
        catatan: '',
    });

    function toggleBerkas(id: number) {
        setData('berkas_ids', data.berkas_ids.includes(id) ? data.berkas_ids.filter((berkasId) => berkasId !== id) : [...data.berkas_ids, id]);
    }

    function toggleAll() {
        setData('berkas_ids', data.berkas_ids.length === berkas.length ? [] : berkas.map((item) => item.id));
    }

    function submit(e: React.FormEvent) {
        e.preventDefault();
        post('/admin/inaktif-transfers');
    }

    const allSelected = berkas.length > 0 && data.berkas_ids.length === berkas.length;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Buat Usulan Pemindahan" />
            <form onSubmit={submit} className="flex flex-col gap-6">
                <div className="flex items-center gap-4">
                    <Link
                        href="/admin/inaktif-transfers"
                        className="hover:bg-lightprimary text-primary inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium"
                    >
                        <ArrowLeft className="size-4" />
                        Kembali
                    </Link>
                    <div>
                        <h1 className="card-title">Buat Usulan Pemindahan</h1>
                        <p className="text-muted-foreground mt-0.5 text-xs">Pilih berkas aktif yang sudah habis masa retensi aktifnya</p>
                    </div>
                </div>

                <FlashMessages success={flash?.success} error={flash?.error} />

                <CardBox title="Berkas yang Dipindahkan" subtitle="Satu berkas dipindahkan utuh bersama seluruh isinya">
                    <div className="p-6">
                        {berkas.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead>
                                        <tr className="border-b">
                                            <th className="px-3 py-3">
                                                <input type="checkbox" checked={allSelected} onChange={toggleAll} className="accent-primary size-4" />
                                            </th>
                                            <th className="text-muted-foreground px-3 py-3 text-xs font-semibold uppercase">Nomor Berkas</th>
                                            <th className="text-muted-foreground px-3 py-3 text-xs font-semibold uppercase">Nama Berkas</th>
                                            <th className="text-muted-foreground px-3 py-3 text-xs font-semibold uppercase">Klasifikasi</th>
                                            <th className="text-muted-foreground px-3 py-3 text-xs font-semibold uppercase">Tahun</th>
                                            <th className="text-muted-foreground px-3 py-3 text-xs font-semibold uppercase">Jumlah Item</th>
                                            <th className="text-muted-foreground px-3 py-3 text-xs font-semibold uppercase">Akhir Retensi Aktif</th>
                                            <th className="text-muted-foreground px-3 py-3 text-xs font-semibold uppercase">Unit</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y">
                                        {berkas.map((item) => (
                                            <tr key={item.id} className="hover:bg-muted/20">
                                                <td className="px-3 py-3">
                                                    <input
                                                        type="checkbox"
                                                        checked={data.berkas_ids.includes(item.id)}
                                                        onChange={() => toggleBerkas(item.id)}
                                                        className="accent-primary size-4"
                                                    />
                                                </td>
                                                <td className="px-3 py-3 font-mono text-xs">{item.nomor_berkas}</td>
                                                <td className="px-3 py-3">{item.nama_berkas}</td>
                                                <td className="px-3 py-3 text-xs">
                                                    {item.classification?.nama_klasifikasi ?? item.kode_klasifikasi}
                                                </td>
                                                <td className="px-3 py-3 text-xs">{item.tahun}</td>
                                                <td className="px-3 py-3 text-xs">{item.jumlah_item} item</td>
                                                <td className="px-3 py-3 text-xs">{item.akhir_retensi_aktif}</td>
                                                <td className="px-3 py-3 text-xs">{item.unit?.nama_unit ?? item.kode_unit}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <div className="border-muted-foreground/20 rounded-lg border border-dashed p-8 text-center">
                                <p className="text-muted-foreground text-sm">Tidak ada berkas aktif yang sudah habis retensi aktif.</p>
                            </div>
                        )}
                        {errors.berkas_ids && <p className="text-error mt-2 text-xs">{errors.berkas_ids}</p>}
                    </div>
                </CardBox>

                <CardBox title="Tujuan Pemindahan" subtitle="Lokasi simpan baru di unit kearsipan">
                    <div className="grid grid-cols-1 gap-5 p-6 lg:grid-cols-2">
                        <div className="space-y-2">
                            <label className="text-foreground text-sm font-medium">
                                Lokasi Simpan Tujuan <span className="text-error">*</span>
                            </label>
                            <select
                                value={data.tujuan_storage_location_id}
                                onChange={(e) => setData('tujuan_storage_location_id', e.target.value)}
                                className="border-input w-full rounded-md border bg-transparent px-3 py-2.5 text-sm"
                            >
                                <option value="">Pilih lokasi tujuan</option>
                                {storageLocations.map((location) => (
                                    <option key={location.id} value={location.id}>
                                        {[location.kode_boks, location.ruang, location.rak, location.box].filter(Boolean).join(' / ')}
                                        {location.nomor_berkas ? ` — ${location.nomor_berkas}` : ''}
                                    </option>
                                ))}
                            </select>
                            {errors.tujuan_storage_location_id && <p className="text-error text-xs">{errors.tujuan_storage_location_id}</p>}
                        </div>
                        <div className="space-y-2 lg:col-span-2">
                            <label className="text-foreground text-sm font-medium">Catatan</label>
                            <textarea
                                value={data.catatan}
                                onChange={(e) => setData('catatan', e.target.value)}
                                rows={3}
                                className="form-control-textarea"
                                placeholder="Catatan tambahan untuk usulan pemindahan"
                            />
                            {errors.catatan && <p className="text-error text-xs">{errors.catatan}</p>}
                        </div>
                    </div>
                </CardBox>

                <div className="flex items-center gap-3">
                    <button
                        type="submit"
                        disabled={processing || data.berkas_ids.length === 0}
                        className="bg-primary text-primary-foreground hover:bg-primary-emphasis inline-flex items-center gap-2 rounded-md px-6 py-2.5 text-sm font-medium disabled:opacity-50"
                    >
                        <Save className="size-4" />
                        {processing ? 'Menyimpan...' : 'Simpan Usulan'}
                    </button>
                    <Link
                        href="/admin/inaktif-transfers"
                        className="hover:bg-lightprimary text-primary inline-flex items-center gap-2 rounded-md px-5 py-2.5 text-sm font-medium"
                    >
                        Batal
                    </Link>
                </div>
            </form>
        </AppLayout>
    );
}
