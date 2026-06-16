import FlashMessages from '@/components/flash-messages';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { ArrowLeft, Calendar, FileArchive, FileText, MapPin, Plus, Save, ScanLine, Settings, Trash2, Users } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Alih Media', href: '/admin/digitizations' },
    { title: 'Registrasi', href: '/admin/digitizations' },
    { title: 'Tambah', href: '/admin/digitizations/create' },
];

interface Archive {
    id: number;
    nomor_arsip: string;
    judul_arsip: string;
}

export default function DigitizationsCreate({ archives }: { archives: Archive[] }) {
    const { props } = usePage();
    const flash = props.flash as Record<string, string> | undefined;
    const { data, setData, post, processing, errors } = useForm({
        nomor_register: '',
        archive_id: '',
        lokasi_fisik_gedung: '',
        lokasi_fisik_ruang: '',
        lokasi_fisik_rak: '',
        lokasi_fisik_boks: '',
        jumlah_berkas: '',
        jumlah_lembar: '',
        kondisi_fisik: 'baik',
        jenis_alih_media: 'scan',
        media_asal: '',
        media_hasil: '',
        resolusi: '',
        dasar_hukum: '',
        tgl_mulai: '',
        tgl_selesai: '',
        ketua_tim: '',
        anggota_tim: [] as string[],
        jumlah_media: '',
        lokasi_hasil: '',
        catatan: '',
    });

    function addAnggota() {
        setData('anggota_tim', [...data.anggota_tim, '']);
    }

    function updateAnggota(index: number, value: string) {
        const updated = [...data.anggota_tim];
        updated[index] = value;
        setData('anggota_tim', updated);
    }

    function removeAnggota(index: number) {
        setData(
            'anggota_tim',
            data.anggota_tim.filter((_, i) => i !== index),
        );
    }

    function submit(e: React.FormEvent) {
        e.preventDefault();
        post('/admin/digitizations');
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Tambah Registrasi Alih Media" />
            <div className="flex h-full flex-1 flex-col gap-6 rounded-xl p-4">
                <div className="flex items-center gap-4">
                    <Link
                        href="/admin/digitizations"
                        className="hover:bg-muted text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-all"
                    >
                        <ArrowLeft className="size-4" />
                        Kembali
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">Tambah Registrasi</h1>
                        <p className="text-muted-foreground mt-0.5 text-sm">Buat registrasi alih media baru</p>
                    </div>
                </div>

                <FlashMessages success={flash?.success} error={flash?.error} />

                <div className="max-w-2xl">
                    <form onSubmit={submit} className="glass-strong space-y-8 rounded-xl p-6">
                        <div>
                            <div className="flex items-center gap-3 border-b pb-4">
                                <div className="bg-primary/10 flex size-10 items-center justify-center rounded-lg">
                                    <ScanLine className="text-primary size-5" />
                                </div>
                                <div>
                                    <p className="text-sm font-semibold">Identitas Digitasi</p>
                                    <p className="text-muted-foreground text-xs">Informasi dasar digitasi</p>
                                </div>
                            </div>
                            <div className="mt-6 space-y-4">
                                <div className="space-y-2">
                                    <label htmlFor="nomor_register" className="text-sm font-medium">
                                        Nomor Register <span className="text-destructive">*</span>
                                    </label>
                                    <input
                                        id="nomor_register"
                                        type="text"
                                        value={data.nomor_register}
                                        onChange={(e) => setData('nomor_register', e.target.value)}
                                        className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex h-10 w-full rounded-lg border px-3 py-2 text-sm transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                        placeholder="Masukkan nomor register"
                                    />
                                    {errors.nomor_register && (
                                        <p className="flex items-center gap-1 text-xs text-red-500">
                                            <span className="inline-block size-1 rounded-full bg-red-500" />
                                            {errors.nomor_register}
                                        </p>
                                    )}
                                </div>
                                <div className="space-y-2">
                                    <label htmlFor="archive_id" className="text-sm font-medium">
                                        Arsip <span className="text-destructive">*</span>
                                    </label>
                                    <select
                                        id="archive_id"
                                        value={data.archive_id}
                                        onChange={(e) => setData('archive_id', e.target.value)}
                                        className="border-input bg-background ring-offset-background focus-visible:ring-ring flex h-10 w-full rounded-lg border px-3 py-2 text-sm transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                    >
                                        <option value="">Pilih arsip</option>
                                        {archives.map((a) => (
                                            <option key={a.id} value={a.id}>
                                                {a.nomor_arsip} - {a.judul_arsip}
                                            </option>
                                        ))}
                                    </select>
                                    {errors.archive_id && (
                                        <p className="flex items-center gap-1 text-xs text-red-500">
                                            <span className="inline-block size-1 rounded-full bg-red-500" />
                                            {errors.archive_id}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div>
                            <div className="flex items-center gap-3 border-b pb-4">
                                <div className="bg-primary/10 flex size-10 items-center justify-center rounded-lg">
                                    <MapPin className="text-primary size-5" />
                                </div>
                                <div>
                                    <p className="text-sm font-semibold">Lokasi Fisik</p>
                                    <p className="text-muted-foreground text-xs">Informasi penyimpanan arsip</p>
                                </div>
                            </div>
                            <div className="mt-6 grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label htmlFor="lokasi_fisik_gedung" className="text-sm font-medium">
                                        Gedung
                                    </label>
                                    <input
                                        id="lokasi_fisik_gedung"
                                        type="text"
                                        value={data.lokasi_fisik_gedung}
                                        onChange={(e) => setData('lokasi_fisik_gedung', e.target.value)}
                                        className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex h-10 w-full rounded-lg border px-3 py-2 text-sm transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                        placeholder="Nama gedung"
                                    />
                                    {errors.lokasi_fisik_gedung && (
                                        <p className="flex items-center gap-1 text-xs text-red-500">
                                            <span className="inline-block size-1 rounded-full bg-red-500" />
                                            {errors.lokasi_fisik_gedung}
                                        </p>
                                    )}
                                </div>
                                <div className="space-y-2">
                                    <label htmlFor="lokasi_fisik_ruang" className="text-sm font-medium">
                                        Ruang
                                    </label>
                                    <input
                                        id="lokasi_fisik_ruang"
                                        type="text"
                                        value={data.lokasi_fisik_ruang}
                                        onChange={(e) => setData('lokasi_fisik_ruang', e.target.value)}
                                        className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex h-10 w-full rounded-lg border px-3 py-2 text-sm transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                        placeholder="Nama ruang"
                                    />
                                    {errors.lokasi_fisik_ruang && (
                                        <p className="flex items-center gap-1 text-xs text-red-500">
                                            <span className="inline-block size-1 rounded-full bg-red-500" />
                                            {errors.lokasi_fisik_ruang}
                                        </p>
                                    )}
                                </div>
                                <div className="space-y-2">
                                    <label htmlFor="lokasi_fisik_rak" className="text-sm font-medium">
                                        Rak
                                    </label>
                                    <input
                                        id="lokasi_fisik_rak"
                                        type="text"
                                        value={data.lokasi_fisik_rak}
                                        onChange={(e) => setData('lokasi_fisik_rak', e.target.value)}
                                        className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex h-10 w-full rounded-lg border px-3 py-2 text-sm transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                        placeholder="Nomor rak"
                                    />
                                    {errors.lokasi_fisik_rak && (
                                        <p className="flex items-center gap-1 text-xs text-red-500">
                                            <span className="inline-block size-1 rounded-full bg-red-500" />
                                            {errors.lokasi_fisik_rak}
                                        </p>
                                    )}
                                </div>
                                <div className="space-y-2">
                                    <label htmlFor="lokasi_fisik_boks" className="text-sm font-medium">
                                        Boks
                                    </label>
                                    <input
                                        id="lokasi_fisik_boks"
                                        type="text"
                                        value={data.lokasi_fisik_boks}
                                        onChange={(e) => setData('lokasi_fisik_boks', e.target.value)}
                                        className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex h-10 w-full rounded-lg border px-3 py-2 text-sm transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                        placeholder="Nomor boks"
                                    />
                                    {errors.lokasi_fisik_boks && (
                                        <p className="flex items-center gap-1 text-xs text-red-500">
                                            <span className="inline-block size-1 rounded-full bg-red-500" />
                                            {errors.lokasi_fisik_boks}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div>
                            <div className="flex items-center gap-3 border-b pb-4">
                                <div className="bg-primary/10 flex size-10 items-center justify-center rounded-lg">
                                    <FileArchive className="text-primary size-5" />
                                </div>
                                <div>
                                    <p className="text-sm font-semibold">Detail Arsip</p>
                                    <p className="text-muted-foreground text-xs">Informasi detail dan kondisi arsip</p>
                                </div>
                            </div>
                            <div className="mt-6 space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label htmlFor="jumlah_berkas" className="text-sm font-medium">
                                            Jumlah Berkas
                                        </label>
                                        <input
                                            id="jumlah_berkas"
                                            type="number"
                                            min={0}
                                            value={data.jumlah_berkas}
                                            onChange={(e) => setData('jumlah_berkas', e.target.value)}
                                            className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex h-10 w-full rounded-lg border px-3 py-2 text-sm transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                            placeholder="0"
                                        />
                                        {errors.jumlah_berkas && (
                                            <p className="flex items-center gap-1 text-xs text-red-500">
                                                <span className="inline-block size-1 rounded-full bg-red-500" />
                                                {errors.jumlah_berkas}
                                            </p>
                                        )}
                                    </div>
                                    <div className="space-y-2">
                                        <label htmlFor="jumlah_lembar" className="text-sm font-medium">
                                            Jumlah Lembar
                                        </label>
                                        <input
                                            id="jumlah_lembar"
                                            type="number"
                                            min={0}
                                            value={data.jumlah_lembar}
                                            onChange={(e) => setData('jumlah_lembar', e.target.value)}
                                            className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex h-10 w-full rounded-lg border px-3 py-2 text-sm transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                            placeholder="0"
                                        />
                                        {errors.jumlah_lembar && (
                                            <p className="flex items-center gap-1 text-xs text-red-500">
                                                <span className="inline-block size-1 rounded-full bg-red-500" />
                                                {errors.jumlah_lembar}
                                            </p>
                                        )}
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label htmlFor="kondisi_fisik" className="text-sm font-medium">
                                        Kondisi Fisik
                                    </label>
                                    <select
                                        id="kondisi_fisik"
                                        value={data.kondisi_fisik}
                                        onChange={(e) => setData('kondisi_fisik', e.target.value)}
                                        className="border-input bg-background ring-offset-background focus-visible:ring-ring flex h-10 w-full rounded-lg border px-3 py-2 text-sm transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                    >
                                        <option value="baik">Baik</option>
                                        <option value="rapuh">Rapuh</option>
                                        <option value="rusak">Rusak</option>
                                    </select>
                                    {errors.kondisi_fisik && (
                                        <p className="flex items-center gap-1 text-xs text-red-500">
                                            <span className="inline-block size-1 rounded-full bg-red-500" />
                                            {errors.kondisi_fisik}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div>
                            <div className="flex items-center gap-3 border-b pb-4">
                                <div className="bg-primary/10 flex size-10 items-center justify-center rounded-lg">
                                    <Settings className="text-primary size-5" />
                                </div>
                                <div>
                                    <p className="text-sm font-semibold">Jenis & Metode Alih Media</p>
                                    <p className="text-muted-foreground text-xs">Informasi metode dan spesifikasi alih media (ANRI)</p>
                                </div>
                            </div>
                            <div className="mt-6 space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label htmlFor="jenis_alih_media" className="text-sm font-medium">
                                            Jenis Alih Media
                                        </label>
                                        <select
                                            id="jenis_alih_media"
                                            value={data.jenis_alih_media}
                                            onChange={(e) => setData('jenis_alih_media', e.target.value)}
                                            className="border-input bg-background ring-offset-background focus-visible:ring-ring flex h-10 w-full rounded-lg border px-3 py-2 text-sm transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                        >
                                            <option value="scan">Scan / Pemindaian</option>
                                            <option value="foto">Fotografi Digital</option>
                                            <option value="microfilm">Microfilm</option>
                                            <option value="elektronik">Media Elektronik</option>
                                        </select>
                                        {errors.jenis_alih_media && (
                                            <p className="flex items-center gap-1 text-xs text-red-500">
                                                <span className="inline-block size-1 rounded-full bg-red-500" />
                                                {errors.jenis_alih_media}
                                            </p>
                                        )}
                                    </div>
                                    <div className="space-y-2">
                                        <label htmlFor="resolusi" className="text-sm font-medium">
                                            Resolusi
                                        </label>
                                        <input
                                            id="resolusi"
                                            type="text"
                                            value={data.resolusi}
                                            onChange={(e) => setData('resolusi', e.target.value)}
                                            className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex h-10 w-full rounded-lg border px-3 py-2 text-sm transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                            placeholder="Contoh: 300 DPI"
                                        />
                                        {errors.resolusi && (
                                            <p className="flex items-center gap-1 text-xs text-red-500">
                                                <span className="inline-block size-1 rounded-full bg-red-500" />
                                                {errors.resolusi}
                                            </p>
                                        )}
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label htmlFor="media_asal" className="text-sm font-medium">
                                            Media Asal
                                        </label>
                                        <input
                                            id="media_asal"
                                            type="text"
                                            value={data.media_asal}
                                            onChange={(e) => setData('media_asal', e.target.value)}
                                            className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex h-10 w-full rounded-lg border px-3 py-2 text-sm transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                            placeholder="Contoh: Kertas, Film, Kaset"
                                        />
                                        {errors.media_asal && (
                                            <p className="flex items-center gap-1 text-xs text-red-500">
                                                <span className="inline-block size-1 rounded-full bg-red-500" />
                                                {errors.media_asal}
                                            </p>
                                        )}
                                    </div>
                                    <div className="space-y-2">
                                        <label htmlFor="media_hasil" className="text-sm font-medium">
                                            Media Hasil
                                        </label>
                                        <input
                                            id="media_hasil"
                                            type="text"
                                            value={data.media_hasil}
                                            onChange={(e) => setData('media_hasil', e.target.value)}
                                            className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex h-10 w-full rounded-lg border px-3 py-2 text-sm transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                            placeholder="Contoh: PDF, TIFF, JPEG"
                                        />
                                        {errors.media_hasil && (
                                            <p className="flex items-center gap-1 text-xs text-red-500">
                                                <span className="inline-block size-1 rounded-full bg-red-500" />
                                                {errors.media_hasil}
                                            </p>
                                        )}
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label htmlFor="jumlah_media" className="text-sm font-medium">
                                            Jumlah Media
                                        </label>
                                        <input
                                            id="jumlah_media"
                                            type="number"
                                            min={0}
                                            value={data.jumlah_media}
                                            onChange={(e) => setData('jumlah_media', e.target.value)}
                                            className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex h-10 w-full rounded-lg border px-3 py-2 text-sm transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                            placeholder="0"
                                        />
                                        {errors.jumlah_media && (
                                            <p className="flex items-center gap-1 text-xs text-red-500">
                                                <span className="inline-block size-1 rounded-full bg-red-500" />
                                                {errors.jumlah_media}
                                            </p>
                                        )}
                                    </div>
                                    <div className="space-y-2">
                                        <label htmlFor="lokasi_hasil" className="text-sm font-medium">
                                            Lokasi Hasil
                                        </label>
                                        <input
                                            id="lokasi_hasil"
                                            type="text"
                                            value={data.lokasi_hasil}
                                            onChange={(e) => setData('lokasi_hasil', e.target.value)}
                                            className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex h-10 w-full rounded-lg border px-3 py-2 text-sm transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                            placeholder="Penyimpanan hasil alih media"
                                        />
                                        {errors.lokasi_hasil && (
                                            <p className="flex items-center gap-1 text-xs text-red-500">
                                                <span className="inline-block size-1 rounded-full bg-red-500" />
                                                {errors.lokasi_hasil}
                                            </p>
                                        )}
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label htmlFor="dasar_hukum" className="text-sm font-medium">
                                        Dasar Hukum
                                    </label>
                                    <textarea
                                        id="dasar_hukum"
                                        value={data.dasar_hukum}
                                        onChange={(e) => setData('dasar_hukum', e.target.value)}
                                        rows={3}
                                        className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex w-full rounded-lg border px-3 py-2 text-sm transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                        placeholder="Dasar hukum pelaksanaan alih media (opsional)"
                                    />
                                    {errors.dasar_hukum && (
                                        <p className="flex items-center gap-1 text-xs text-red-500">
                                            <span className="inline-block size-1 rounded-full bg-red-500" />
                                            {errors.dasar_hukum}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div>
                            <div className="flex items-center gap-3 border-b pb-4">
                                <div className="bg-primary/10 flex size-10 items-center justify-center rounded-lg">
                                    <Calendar className="text-primary size-5" />
                                </div>
                                <div>
                                    <p className="text-sm font-semibold">Timeline Pelaksanaan</p>
                                    <p className="text-muted-foreground text-xs">Periode waktu alih media</p>
                                </div>
                            </div>
                            <div className="mt-6 grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label htmlFor="tgl_mulai" className="text-sm font-medium">
                                        Tanggal Mulai
                                    </label>
                                    <input
                                        id="tgl_mulai"
                                        type="date"
                                        value={data.tgl_mulai}
                                        onChange={(e) => setData('tgl_mulai', e.target.value)}
                                        className="border-input bg-background ring-offset-background focus-visible:ring-ring flex h-10 w-full rounded-lg border px-3 py-2 text-sm transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                    />
                                    {errors.tgl_mulai && (
                                        <p className="flex items-center gap-1 text-xs text-red-500">
                                            <span className="inline-block size-1 rounded-full bg-red-500" />
                                            {errors.tgl_mulai}
                                        </p>
                                    )}
                                </div>
                                <div className="space-y-2">
                                    <label htmlFor="tgl_selesai" className="text-sm font-medium">
                                        Tanggal Selesai
                                    </label>
                                    <input
                                        id="tgl_selesai"
                                        type="date"
                                        value={data.tgl_selesai}
                                        onChange={(e) => setData('tgl_selesai', e.target.value)}
                                        className="border-input bg-background ring-offset-background focus-visible:ring-ring flex h-10 w-full rounded-lg border px-3 py-2 text-sm transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                    />
                                    {errors.tgl_selesai && (
                                        <p className="flex items-center gap-1 text-xs text-red-500">
                                            <span className="inline-block size-1 rounded-full bg-red-500" />
                                            {errors.tgl_selesai}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div>
                            <div className="flex items-center gap-3 border-b pb-4">
                                <div className="bg-primary/10 flex size-10 items-center justify-center rounded-lg">
                                    <Users className="text-primary size-5" />
                                </div>
                                <div>
                                    <p className="text-sm font-semibold">Tim Pelaksana</p>
                                    <p className="text-muted-foreground text-xs">Ketua dan anggota tim alih media</p>
                                </div>
                            </div>
                            <div className="mt-6 space-y-4">
                                <div className="space-y-2">
                                    <label htmlFor="ketua_tim" className="text-sm font-medium">
                                        Ketua Tim
                                    </label>
                                    <input
                                        id="ketua_tim"
                                        type="text"
                                        value={data.ketua_tim}
                                        onChange={(e) => setData('ketua_tim', e.target.value)}
                                        className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex h-10 w-full rounded-lg border px-3 py-2 text-sm transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                        placeholder="Nama ketua tim"
                                    />
                                    {errors.ketua_tim && (
                                        <p className="flex items-center gap-1 text-xs text-red-500">
                                            <span className="inline-block size-1 rounded-full bg-red-500" />
                                            {errors.ketua_tim}
                                        </p>
                                    )}
                                </div>
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <label className="text-sm font-medium">Anggota Tim</label>
                                        <button
                                            type="button"
                                            onClick={addAnggota}
                                            className="text-primary hover:bg-primary/10 inline-flex items-center gap-1 rounded-lg px-3 py-1 text-xs font-medium transition-all"
                                        >
                                            <Plus className="size-3" />
                                            Tambah Anggota
                                        </button>
                                    </div>
                                    {data.anggota_tim.map((anggota, index) => (
                                        <div key={index} className="flex items-center gap-2">
                                            <input
                                                type="text"
                                                value={anggota}
                                                onChange={(e) => updateAnggota(index, e.target.value)}
                                                className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex h-10 w-full rounded-lg border px-3 py-2 text-sm transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                                placeholder={`Anggota ${index + 1}`}
                                            />
                                            <button
                                                type="button"
                                                onClick={() => removeAnggota(index)}
                                                className="text-destructive hover:bg-destructive/10 inline-flex size-10 items-center justify-center rounded-lg transition-all"
                                            >
                                                <Trash2 className="size-4" />
                                            </button>
                                        </div>
                                    ))}
                                    {errors.anggota_tim && (
                                        <p className="flex items-center gap-1 text-xs text-red-500">
                                            <span className="inline-block size-1 rounded-full bg-red-500" />
                                            {errors.anggota_tim}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div>
                            <div className="flex items-center gap-3 border-b pb-4">
                                <div className="bg-primary/10 flex size-10 items-center justify-center rounded-lg">
                                    <FileText className="text-primary size-5" />
                                </div>
                                <div>
                                    <p className="text-sm font-semibold">Keterangan</p>
                                    <p className="text-muted-foreground text-xs">Catatan tambahan</p>
                                </div>
                            </div>
                            <div className="mt-6 space-y-4">
                                <div className="space-y-2">
                                    <label htmlFor="catatan" className="text-sm font-medium">
                                        Catatan
                                    </label>
                                    <textarea
                                        id="catatan"
                                        value={data.catatan}
                                        onChange={(e) => setData('catatan', e.target.value)}
                                        rows={4}
                                        className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex w-full rounded-lg border px-3 py-2 text-sm transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                        placeholder="Catatan tambahan (opsional)"
                                    />
                                    {errors.catatan && (
                                        <p className="flex items-center gap-1 text-xs text-red-500">
                                            <span className="inline-block size-1 rounded-full bg-red-500" />
                                            {errors.catatan}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-3 border-t pt-4">
                            <button
                                type="submit"
                                disabled={processing}
                                className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-2 rounded-lg px-5 py-2 text-sm font-medium transition-all active:scale-95 disabled:opacity-50 disabled:active:scale-100"
                            >
                                <Save className="size-4" />
                                {processing ? 'Menyimpan...' : 'Simpan'}
                            </button>
                            <Link
                                href="/admin/digitizations"
                                className="hover:bg-muted text-muted-foreground hover:text-foreground inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all"
                            >
                                Batal
                            </Link>
                        </div>
                    </form>
                </div>
            </div>
        </AppLayout>
    );
}
