import FlashMessages from '@/components/flash-messages';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { ArrowLeft, FileText, Mail, Save, Settings2 } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Surat Menyurat', href: '/admin/incoming-letters' },
    { title: 'Surat Masuk', href: '/admin/incoming-letters' },
    { title: 'Tambah', href: '/admin/incoming-letters/create' },
];

interface KlasifikasiOption {
    kode_klasifikasi: string;
    nama_klasifikasi: string;
}

interface UnitOption {
    kode_unit: string;
    nama_unit: string;
}

export default function IncomingLettersCreate({ classifications, units }: { classifications: KlasifikasiOption[]; units: UnitOption[] }) {
    const { data, setData, post, processing, errors } = useForm({
        nomor_agenda: '',
        nomor_surat: '',
        tanggal_surat: '',
        tanggal_diterima: '',
        pengirim: '',
        perihal: '',
        isi_ringkas: '',
        kode_klasifikasi: '',
        kode_unit_tujuan: '',
        tingkat_keamanan: 'terbuka',
        lampiran: '',
        catatan: '',
    });

    const flash = usePage().props.flash as Record<string, string> | undefined;

    function submit(e: React.FormEvent) {
        e.preventDefault();
        post('/admin/incoming-letters');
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
            <Head title="Tambah Surat Masuk" />
            <div className="flex h-full flex-1 flex-col gap-6 rounded-xl p-4">
                <div className="flex items-center gap-4">
                    <Link
                        href="/admin/incoming-letters"
                        className="hover:bg-muted inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-sm font-medium transition-colors"
                    >
                        <ArrowLeft className="size-4" />
                        Kembali
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">Tambah Surat Masuk</h1>
                        <p className="text-muted-foreground text-sm">Lengkapi form berikut untuk mencatat surat masuk baru</p>
                    </div>
                </div>

                <FlashMessages success={flash?.success} error={flash?.error} />

                <form onSubmit={submit} className="space-y-6">
                    <div className="glass-strong rounded-xl p-6">
                        <div className="mb-6 flex items-center gap-3">
                            <div className="bg-primary/10 flex size-10 items-center justify-center rounded-lg">
                                <Mail className="text-primary size-5" />
                            </div>
                            <div>
                                <h2 className="font-semibold">Informasi Surat</h2>
                                <p className="text-muted-foreground text-xs">Detail nomor, tanggal, dan pengirim surat</p>
                            </div>
                        </div>
                        <div className="grid gap-4 md:grid-cols-2">
                            <div className="space-y-2">
                                <label htmlFor="nomor_agenda" className="text-sm font-medium">
                                    Nomor Agenda
                                </label>
                                <input
                                    id="nomor_agenda"
                                    type="text"
                                    value={data.nomor_agenda}
                                    onChange={(e) => setData('nomor_agenda', e.target.value)}
                                    className={inputClass(errors.nomor_agenda)}
                                    placeholder="Masukkan nomor agenda"
                                />
                                {errMsg('nomor_agenda')}
                            </div>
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
                                <label htmlFor="tanggal_diterima" className="text-sm font-medium">
                                    Tanggal Diterima
                                </label>
                                <input
                                    id="tanggal_diterima"
                                    type="date"
                                    value={data.tanggal_diterima}
                                    onChange={(e) => setData('tanggal_diterima', e.target.value)}
                                    className={inputClass(errors.tanggal_diterima)}
                                />
                                {errMsg('tanggal_diterima')}
                            </div>
                            <div className="space-y-2">
                                <label htmlFor="pengirim" className="text-sm font-medium">
                                    Pengirim
                                </label>
                                <input
                                    id="pengirim"
                                    type="text"
                                    value={data.pengirim}
                                    onChange={(e) => setData('pengirim', e.target.value)}
                                    className={inputClass(errors.pengirim)}
                                    placeholder="Masukkan nama pengirim"
                                />
                                {errMsg('pengirim')}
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
                        </div>
                    </div>

                    <div className="glass-strong rounded-xl p-6">
                        <div className="mb-6 flex items-center gap-3">
                            <div className="bg-primary/10 flex size-10 items-center justify-center rounded-lg">
                                <FileText className="text-primary size-5" />
                            </div>
                            <div>
                                <h2 className="font-semibold">Konten & Klasifikasi</h2>
                                <p className="text-muted-foreground text-xs">Isi ringkas, klasifikasi, dan unit tujuan</p>
                            </div>
                        </div>
                        <div className="space-y-4">
                            <div className="space-y-2">
                                <label htmlFor="isi_ringkas" className="text-sm font-medium">
                                    Isi Ringkas
                                </label>
                                <textarea
                                    id="isi_ringkas"
                                    value={data.isi_ringkas}
                                    onChange={(e) => setData('isi_ringkas', e.target.value)}
                                    rows={3}
                                    className={`${inputClass(errors.isi_ringkas)} h-auto min-h-[80px]`}
                                    placeholder="Masukkan isi ringkas surat"
                                />
                                {errMsg('isi_ringkas')}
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
                                    <label htmlFor="kode_unit_tujuan" className="text-sm font-medium">
                                        Unit Tujuan
                                    </label>
                                    <select
                                        id="kode_unit_tujuan"
                                        value={data.kode_unit_tujuan}
                                        onChange={(e) => setData('kode_unit_tujuan', e.target.value)}
                                        className={selectClass(errors.kode_unit_tujuan)}
                                    >
                                        <option value="">Pilih unit tujuan</option>
                                        {units.map((u) => (
                                            <option key={u.kode_unit} value={u.kode_unit}>
                                                {u.nama_unit}
                                            </option>
                                        ))}
                                    </select>
                                    {errMsg('kode_unit_tujuan')}
                                </div>
                            </div>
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
                            href="/admin/incoming-letters"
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
