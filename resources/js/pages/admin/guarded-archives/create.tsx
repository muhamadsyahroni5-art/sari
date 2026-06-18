import FlashMessages from '@/components/flash-messages';
import CardBox from '@/components/shared/CardBox';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, useForm } from '@inertiajs/react';
import { Icon } from '@iconify/react';
import { ArrowLeft, BookOpen, FileText, Info, Save, ShieldAlert } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Arsip Terjaga', href: '/admin/guarded-archives' },
    { title: 'Identifikasi Baru', href: '' },
];

const kategoriOptions = [
    { value: 'kependudukan', label: 'Kependudukan', icon: 'solar:users-group-rounded-linear' },
    { value: 'kewilayahan', label: 'Kewilayahan', icon: 'solar:map-point-linear' },
    { value: 'kepulauan', label: 'Kepulauan', icon: 'solar:water-linear' },
    { value: 'perbatasan', label: 'Perbatasan', icon: 'solar:flag-linear' },
    { value: 'perjanjian_internasional', label: 'Perjanjian Internasional', icon: 'solar:handshake-linear' },
    { value: 'kontrak_karya', label: 'Kontrak Karya', icon: 'solar:file-text-linear' },
    { value: 'masalah_pemerintahan_strategis', label: 'Masalah Pemerintahan Strategis', icon: 'solar:shield-linear' },
];

export default function GuardedArchivesCreate({ archives, unitsList, userUnit }: { archives: { id: number; nomor_arsip: string; judul_arsip: string; klasifikasi: string; unit: string }[]; unitsList: { kode_unit: string; nama_unit: string }[]; userUnit?: { kode_unit: string; nama_unit: string } | null }) {
    const { data, setData, post, processing, errors } = useForm({
        archive_id: '',
        kategori: '',
        dasar_penetapan: '',
        unit_pengolah: userUnit?.kode_unit ?? '',
        keterangan: '',
        tgl_identifikasi: '',
    });

    function submit(e: React.FormEvent) {
        e.preventDefault();
        post('/admin/guarded-archives');
    }

    function inputClass(error?: string) {
        return `rounded-md border border-input bg-transparent dark:bg-transparent w-full text-sm px-3 py-2.5 focus:border-primary dark:focus:border-primary outline-hidden shadow-none ring-offset-0 ring-transparent ${error ? 'border-error' : ''}`;
    }

    function label(text: string, required?: boolean) {
        return (
            <label className="text-foreground text-sm font-medium">
                {text}
                {required && <span className="text-error"> *</span>}
            </label>
        );
    }

    function hint(text: string) {
        return <p className="text-muted-foreground mt-1 text-[11px]">{text}</p>;
    }

    function errorMsg(msg?: string) {
        return msg ? <p className="text-error mt-1 text-xs">{msg}</p> : null;
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Identifikasi Arsip Terjaga Baru" />
            <div className="flex flex-col gap-6">
                <div className="flex items-center gap-4">
                    <Link href="/admin/guarded-archives" className="hover:bg-lightprimary text-primary inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-all">
                        <ArrowLeft className="size-4" /> Kembali
                    </Link>
                    <div>
                        <h1 className="card-title">Identifikasi Arsip Terjaga Baru</h1>
                        <p className="text-muted-foreground mt-0.5 text-xs">Identifikasi arsip terjaga sesuai KMA 609 Tahun 2024</p>
                    </div>
                </div>

                <FlashMessages />

                <form onSubmit={submit} className="space-y-6">
                    <div className="grid gap-6 lg:grid-cols-3">
                        <div className="space-y-6 lg:col-span-2">
                            <CardBox title="Pilih Arsip" subtitle="Pilih arsip yang akan diidentifikasi sebagai arsip terjaga">
                                <div className="p-6">
                                    <div className="grid grid-cols-1 gap-x-8 gap-y-5 lg:grid-cols-2">
                                        <div className="space-y-2">
                                            {label('Arsip', true)}
                                            <select value={data.archive_id} onChange={(e) => setData('archive_id', e.target.value)} className={inputClass(errors.archive_id)} required>
                                                <option value="">-- Pilih Arsip --</option>
                                                {archives.map((a) => (
                                                    <option key={a.id} value={a.id}>{a.judul_arsip} ({a.nomor_arsip})</option>
                                                ))}
                                            </select>
                                            {hint('Hanya arsip yang belum teridentifikasi sebagai arsip terjaga')}
                                            {errorMsg(errors.archive_id)}
                                        </div>
                                    </div>
                                </div>
                            </CardBox>

                            <CardBox title="Kategori Arsip Terjaga" subtitle="Pilih kategori sesuai Pasal 12 KMA 609 Tahun 2024">
                                <div className="p-6">
                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                        {kategoriOptions.map((o) => (
                                            <label key={o.value}
                                                className={`flex cursor-pointer items-start gap-3 rounded-lg border p-4 transition-all ${data.kategori === o.value ? 'border-primary bg-primary/5' : 'hover:bg-muted/50'}`}
                                            >
                                                <input type="radio" name="kategori" value={o.value} checked={data.kategori === o.value}
                                                    onChange={(e) => setData('kategori', e.target.value)}
                                                    className="mt-0.5 border-gray-300 text-primary focus:ring-primary" />
                                                <div className="flex items-start gap-3">
                                                    <Icon icon={o.icon} className="text-muted-foreground mt-0.5 size-5 shrink-0" />
                                                    <div>
                                                        <p className="text-sm font-medium">{o.label}</p>
                                                    </div>
                                                </div>
                                            </label>
                                        ))}
                                    </div>
                                    {errorMsg(errors.kategori)}
                                </div>
                            </CardBox>

                            <CardBox title="Informasi Tambahan" subtitle="Data pendukung identifikasi arsip terjaga">
                                <div className="p-6">
                                    <div className="grid grid-cols-1 gap-x-8 gap-y-5 lg:grid-cols-2">
                                        <div className="space-y-2">
                                            {label('Unit Pengolah', true)}
                                            {userUnit ? (
                                                <div className="bg-muted flex items-center gap-2 rounded-md border px-3 py-2.5 text-sm">
                                                    <span className="bg-primary/10 text-primary inline-flex items-center gap-1 rounded px-2 py-0.5 text-xs font-medium">{userUnit.nama_unit}</span>
                                                    <span className="text-muted-foreground text-xs">(otomatis dari unit Anda)</span>
                                                </div>
                                            ) : (
                                                <select value={data.unit_pengolah} onChange={(e) => setData('unit_pengolah', e.target.value)} className={inputClass(errors.unit_pengolah)} required>
                                                    <option value="">-- Pilih Unit --</option>
                                                    {unitsList.map((u) => (
                                                        <option key={u.kode_unit} value={u.kode_unit}>{u.nama_unit}</option>
                                                    ))}
                                                </select>
                                            )}
                                            {hint('Unit penanggung jawab arsip terjaga')}
                                            {errorMsg(errors.unit_pengolah)}
                                        </div>
                                        <div className="space-y-2">
                                            {label('Tanggal Identifikasi')}
                                            <input type="date" value={data.tgl_identifikasi} onChange={(e) => setData('tgl_identifikasi', e.target.value)} className={inputClass(errors.tgl_identifikasi)} />
                                            {hint('Tanggal dilakukannya identifikasi (default: hari ini)')}
                                            {errorMsg(errors.tgl_identifikasi)}
                                        </div>
                                        <div className="space-y-2 lg:col-span-2">
                                            {label('Dasar Penetapan')}
                                            <textarea value={data.dasar_penetapan} onChange={(e) => setData('dasar_penetapan', e.target.value)}
                                                className={`${inputClass(errors.dasar_penetapan)} min-h-[80px]`}
                                                placeholder="contoh: SK Kepala Kantor No. 001/KEP/2025 tentang Penetapan Arsip Terjaga" />
                                            {hint('Dasar hukum / pertimbangan penetapan sebagai arsip terjaga')}
                                            {errorMsg(errors.dasar_penetapan)}
                                        </div>
                                        <div className="space-y-2 lg:col-span-2">
                                            {label('Keterangan')}
                                            <textarea value={data.keterangan} onChange={(e) => setData('keterangan', e.target.value)}
                                                className={`${inputClass(errors.keterangan)} min-h-[80px]`}
                                                placeholder="Informasi tambahan yang berguna, misal: kondisi fisik, lokasi spesifik, riwayat mutasi" />
                                            {hint('Catatan tambahan untuk memperjelas data arsip (opsional)')}
                                            {errorMsg(errors.keterangan)}
                                        </div>
                                    </div>
                                </div>
                            </CardBox>
                        </div>

                        <div className="space-y-6">
                            <CardBox title="Panduan KMA 609" subtitle="Keputusan Menteri Agama No. 609/2024">
                                <div className="p-5">
                                    <div className="space-y-4 text-justify text-xs text-muted-foreground">
                                        <div>
                                            <h4 className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-foreground">
                                                <ShieldAlert className="size-3.5 text-purple-600" />
                                                Apa Itu Arsip Terjaga?
                                            </h4>
                                            <p>Arsip terjaga adalah arsip yang berkaitan dengan kependudukan, kewilayahan, kepulauan, perbatasan, perjanjian internasional, kontrak karya, dan masalah pemerintahan strategis yang harus dijaga keutuhan, keamanan, dan keselamatannya. <span className="text-muted-foreground/60">(KMA 609/2024 BAB I huruf E poin 8)</span></p>
                                        </div>

                                        <div>
                                            <h4 className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-foreground">
                                                <FileText className="size-3.5 text-info" />
                                                Kategori Arsip Terjaga
                                            </h4>
                                            <p className="mb-2">Berdasarkan Pasal 12 KMA 609/2024, terdapat 7 kategori arsip terjaga:</p>
                                            <ol className="space-y-1.5 list-decimal list-inside marker:text-info">
                                                <li><span className="text-foreground font-medium">Kependudukan</span> — data kependudukan dan capaian program</li>
                                                <li><span className="text-foreground font-medium">Kewilayahan</span> — data dan informasi kewilayahan</li>
                                                <li><span className="text-foreground font-medium">Kepulauan</span> — data dan informasi kepulauan</li>
                                                <li><span className="text-foreground font-medium">Perbatasan</span> — data dan informasi perbatasan</li>
                                                <li><span className="text-foreground font-medium">Perjanjian Internasional</span> — dokumen perjanjian dengan pihak asing</li>
                                                <li><span className="text-foreground font-medium">Kontrak Karya</span> — dokumen perjanjian karya</li>
                                                <li><span className="text-foreground font-medium">Masalah Pemerintahan Strategis</span> — kebijakan strategis pemerintahan</li>
                                            </ol>
                                        </div>

                                        <div className="border-t pt-3">
                                            <h4 className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-foreground">
                                                <BookOpen className="size-3.5 text-primary" />
                                                Petunjuk Pengisian
                                            </h4>
                                            <div className="space-y-2.5">
                                                <div>
                                                    <span className="text-foreground font-medium">Arsip: </span>
                                                    <span>Pilih arsip yang akan diidentifikasi. Hanya arsip yang belum teridentifikasi sebagai arsip terjaga yang ditampilkan.</span>
                                                </div>
                                                <div>
                                                    <span className="text-foreground font-medium">Kategori: </span>
                                                    <span>Pilih salah satu dari 7 kategori arsip terjaga sesuai Pasal 12 KMA 609.</span>
                                                </div>
                                                <div>
                                                    <span className="text-foreground font-medium">Unit Pengolah: </span>
                                                    <span>Unit penanggung jawab arsip. Terisi otomatis dari unit Anda jika tersedia.</span>
                                                </div>
                                                <div>
                                                    <span className="text-foreground font-medium">Dasar Penetapan: </span>
                                                    <span>Dasar hukum atau pertimbangan yang digunakan untuk menetapkan arsip sebagai arsip terjaga.</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="bg-muted/30 mt-5 rounded-md border p-3">
                                        <p className="text-muted-foreground flex items-start gap-1.5 text-xs italic">
                                            <Info className="mt-0.5 size-3 shrink-0" />
                                            Arsip terjaga yang telah diserahkan ke ANRI tidak dapat diubah kategorinya.
                                        </p>
                                    </div>
                                </div>
                            </CardBox>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <button type="submit" disabled={processing}
                            className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all active:scale-95 disabled:opacity-50"
                        >
                            <Save className="size-4" /> {processing ? 'Menyimpan...' : 'Simpan Identifikasi'}
                        </button>
                        <Link href="/admin/guarded-archives" className="hover:bg-lightprimary text-primary inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all">
                            Batal
                        </Link>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}
