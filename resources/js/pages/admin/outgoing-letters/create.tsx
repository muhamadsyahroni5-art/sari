import FlashMessages from '@/components/flash-messages';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { ArrowLeft, FileText, Save, Send, Settings2 } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Surat Menyurat', href: '/admin/outgoing-letters' },
    { title: 'Surat Keluar', href: '/admin/outgoing-letters' },
    { title: 'Tambah', href: '/admin/outgoing-letters/create' },
];

interface KlasifikasiOption {
    kode_klasifikasi: string;
    nama_klasifikasi: string;
}

interface UnitOption {
    kode_unit: string;
    nama_unit: string;
}

export default function OutgoingLettersCreate({ classifications, units }: { classifications: KlasifikasiOption[]; units: UnitOption[] }) {
    const { data, setData, post, processing, errors } = useForm({
        nomor_surat: '',
        tanggal_surat: '',
        perihal: '',
        tujuan: '',
        kode_klasifikasi: '',
        kode_unit_pengirim: '',
        isi_surat: '',
        tingkat_keamanan: 'terbuka',
        lampiran: '',
        catatan: '',
    });

    const flash = usePage().props.flash as Record<string, string> | undefined;

    function submit(e: React.FormEvent) {
        e.preventDefault();
        post('/admin/outgoing-letters');
    }

    function inputClass(error?: string) {
        return `rounded-lg border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none flex h-10 w-full border px-3 py-2 text-sm ${error ? 'border-red-500' : ''}`;
    }

    function selectClass(error?: string) {
        return `rounded-lg border-input bg-background ring-offset-background focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none flex h-10 w-full border px-3 py-2 text-sm ${error ? 'border-red-500' : ''}`;
    }

    function errMsg(key: string) {
        if (!errors[key as keyof typeof errors]) return null;
        return (
            <p className="flex items-center gap-1.5 text-xs text-red-500">
                <span className="inline-block size-1 rounded-full bg-red-500" />
                {errors[key as keyof typeof errors]}
            </p>
        );
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Tambah Surat Keluar" />
            <div className="flex h-full flex-1 flex-col gap-6 rounded-xl p-4">
                <div className="flex items-center gap-4">
                    <Link
                        href="/admin/outgoing-letters"
                        className="hover:bg-muted inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-sm font-medium transition-colors"
                    >
                        <ArrowLeft className="size-4" />
                        Kembali
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">Tambah Surat Keluar</h1>
                        <p className="text-muted-foreground text-sm">Lengkapi form berikut untuk mencatat surat keluar baru</p>
                    </div>
                </div>

                <FlashMessages success={flash?.success} error={flash?.error} />

                <form onSubmit={submit} className="space-y-6">
                    <div className="glass-strong rounded-xl p-6">
                        <div className="mb-6 flex items-center gap-3">
                            <div className="bg-primary/10 flex size-10 items-center justify-center rounded-lg">
                                <Send className="text-primary size-5" />
                            </div>
                            <div>
                                <h2 className="font-semibold">Informasi Surat</h2>
                                <p className="text-muted-foreground text-xs">Detail nomor, tanggal, dan tujuan surat</p>
                            </div>
                        </div>
                        <div className="grid gap-4 md:grid-cols-2">
                            <div className="space-y-2">
                                <label htmlFor="nomor_surat" className="text-sm font-medium">
                                    Nomor Surat
                                </label>
                                <input
                                    id="nomor_surat"
                                    type="text"
                                    value={data.nomor_surat}
                                    onChange={(e) => setData('nomor_surat', e.target.value)}
                                    className={inputClass(errors.nomor_surat)}
                                    placeholder="Masukkan nomor surat"
                                />
                                {errMsg('nomor_surat')}
                            </div>
                            <div className="space-y-2">
                                <label htmlFor="tanggal_surat" className="text-sm font-medium">
                                    Tanggal Surat
                                </label>
                                <input
                                    id="tanggal_surat"
                                    type="date"
                                    value={data.tanggal_surat}
                                    onChange={(e) => setData('tanggal_surat', e.target.value)}
                                    className={inputClass(errors.tanggal_surat)}
                                />
                                {errMsg('tanggal_surat')}
                            </div>
                            <div className="space-y-2">
                                <label htmlFor="perihal" className="text-sm font-medium">
                                    Perihal
                                </label>
                                <input
                                    id="perihal"
                                    type="text"
                                    value={data.perihal}
                                    onChange={(e) => setData('perihal', e.target.value)}
                                    className={inputClass(errors.perihal)}
                                    placeholder="Masukkan perihal surat"
                                />
                                {errMsg('perihal')}
                            </div>
                            <div className="space-y-2">
                                <label htmlFor="tujuan" className="text-sm font-medium">
                                    Tujuan
                                </label>
                                <input
                                    id="tujuan"
                                    type="text"
                                    value={data.tujuan}
                                    onChange={(e) => setData('tujuan', e.target.value)}
                                    className={inputClass(errors.tujuan)}
                                    placeholder="Masukkan tujuan surat"
                                />
                                {errMsg('tujuan')}
                            </div>
                        </div>
                    </div>

                    <div className="glass-strong rounded-xl p-6">
                        <div className="mb-6 flex items-center gap-3">
                            <div className="bg-primary/10 flex size-10 items-center justify-center rounded-lg">
                                <FileText className="text-primary size-5" />
                            </div>
                            <div>
                                <h2 className="font-semibold">Klasifikasi & Konten</h2>
                                <p className="text-muted-foreground text-xs">Klasifikasi, unit pengirim, dan isi surat</p>
                            </div>
                        </div>
                        <div className="grid gap-4 md:grid-cols-2">
                            <div className="space-y-2">
                                <label htmlFor="kode_klasifikasi" className="text-sm font-medium">
                                    Klasifikasi
                                </label>
                                <select
                                    id="kode_klasifikasi"
                                    value={data.kode_klasifikasi}
                                    onChange={(e) => setData('kode_klasifikasi', e.target.value)}
                                    className={selectClass(errors.kode_klasifikasi)}
                                >
                                    <option value="">Pilih klasifikasi</option>
                                    {classifications.map((c) => (
                                        <option key={c.kode_klasifikasi} value={c.kode_klasifikasi}>
                                            {c.nama_klasifikasi}
                                        </option>
                                    ))}
                                </select>
                                {errMsg('kode_klasifikasi')}
                            </div>
                            <div className="space-y-2">
                                <label htmlFor="kode_unit_pengirim" className="text-sm font-medium">
                                    Unit Pengirim
                                </label>
                                <select
                                    id="kode_unit_pengirim"
                                    value={data.kode_unit_pengirim}
                                    onChange={(e) => setData('kode_unit_pengirim', e.target.value)}
                                    className={selectClass(errors.kode_unit_pengirim)}
                                >
                                    <option value="">Pilih unit pengirim</option>
                                    {units.map((u) => (
                                        <option key={u.kode_unit} value={u.kode_unit}>
                                            {u.nama_unit}
                                        </option>
                                    ))}
                                </select>
                                {errMsg('kode_unit_pengirim')}
                            </div>
                        </div>
                        <div className="mt-4 space-y-2">
                            <label htmlFor="isi_surat" className="text-sm font-medium">
                                Isi Surat
                            </label>
                            <textarea
                                id="isi_surat"
                                value={data.isi_surat}
                                onChange={(e) => setData('isi_surat', e.target.value)}
                                rows={6}
                                className={`${inputClass(errors.isi_surat)} h-auto min-h-[120px]`}
                                placeholder="Masukkan isi surat"
                            />
                            {errMsg('isi_surat')}
                        </div>
                    </div>

                    <div className="glass-strong rounded-xl p-6">
                        <div className="mb-6 flex items-center gap-3">
                            <div className="bg-primary/10 flex size-10 items-center justify-center rounded-lg">
                                <Settings2 className="text-primary size-5" />
                            </div>
                            <div>
                                <h2 className="font-semibold">Pengaturan Tambahan</h2>
                                <p className="text-muted-foreground text-xs">Keamanan, lampiran, dan catatan</p>
                            </div>
                        </div>
                        <div className="grid gap-4 md:grid-cols-2">
                            <div className="space-y-2">
                                <label htmlFor="tingkat_keamanan" className="text-sm font-medium">
                                    Tingkat Keamanan
                                </label>
                                <select
                                    id="tingkat_keamanan"
                                    value={data.tingkat_keamanan}
                                    onChange={(e) => setData('tingkat_keamanan', e.target.value)}
                                    className={selectClass(errors.tingkat_keamanan)}
                                >
                                    <option value="terbuka">Terbuka</option>
                                    <option value="terbatas">Terbatas</option>
                                    <option value="rahasia">Rahasia</option>
                                    <option value="sangat_rahasia">Sangat Rahasia</option>
                                </select>
                                {errMsg('tingkat_keamanan')}
                            </div>
                            <div className="space-y-2">
                                <label htmlFor="lampiran" className="text-sm font-medium">
                                    Lampiran
                                </label>
                                <input
                                    id="lampiran"
                                    type="text"
                                    value={data.lampiran}
                                    onChange={(e) => setData('lampiran', e.target.value)}
                                    className={inputClass(errors.lampiran)}
                                    placeholder="Masukkan lampiran (opsional)"
                                />
                                {errMsg('lampiran')}
                            </div>
                        </div>
                        <div className="mt-4 space-y-2">
                            <label htmlFor="catatan" className="text-sm font-medium">
                                Catatan
                            </label>
                            <textarea
                                id="catatan"
                                value={data.catatan}
                                onChange={(e) => setData('catatan', e.target.value)}
                                rows={3}
                                className={`${inputClass(errors.catatan)} h-auto min-h-[80px]`}
                                placeholder="Masukkan catatan tambahan"
                            />
                            {errMsg('catatan')}
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <button
                            type="submit"
                            disabled={processing}
                            className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all active:scale-95 disabled:opacity-50"
                        >
                            <Save className="size-4" />
                            {processing ? 'Menyimpan...' : 'Simpan'}
                        </button>
                        <Link
                            href="/admin/outgoing-letters"
                            className="hover:bg-muted inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors"
                        >
                            Batal
                        </Link>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}
