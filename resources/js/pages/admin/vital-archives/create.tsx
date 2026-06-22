import FlashMessages from '@/components/flash-messages';
import CardBox from '@/components/shared/CardBox';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { ArrowLeft, BookOpen, FileText, Save, ShieldAlert, ShieldCheck, Info } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Arsip Vital', href: '/admin/vital-archives' },
    { title: 'Registrasi Baru', href: '' },
];

const protectionMethods = [
    { value: 'duplication', label: 'Duplikasi', desc: 'Salinan cadangan di lokasi berbeda' },
    { value: 'dispersal', label: 'Dispersal', desc: 'Penyebaran lokasi penyimpanan' },
    { value: 'digitization', label: 'Digitalisasi', desc: 'Alih media ke format digital' },
    { value: 'insurance', label: 'Asuransi', desc: 'Perlindungan melalui asuransi' },
    { value: 'special_storage', label: 'Penyimpanan Khusus', desc: 'Brankas / ruang khusus' },
];

interface ArchiveOption {
    id: number;
    nomor_arsip: string;
    judul_arsip: string;
    klasifikasi: string;
    unit: string;
    tahun: number | null;
    lokasi_fisik: string | null;
    jumlah_berkas: number | null;
    satuan: string | null;
    jangka_simpan: string | null;
}

export default function VitalArchivesCreate({ archives, unitsList, userUnit, selectedArchiveId }: { archives: ArchiveOption[]; unitsList: { kode_unit: string; nama_unit: string }[]; userUnit?: { kode_unit: string; nama_unit: string } | null; selectedArchiveId?: number | null }) {
    const flash = usePage().props.flash as Record<string, string> | undefined;
    const { data, setData, post, processing, errors } = useForm({
        archive_id: selectedArchiveId ? String(selectedArchiveId) : '',
        nomor_urut: '',
        jenis_item_series: '',
        media_simpan: '',
        volume: '',
        kurun_waktu_awal: '',
        kurun_waktu_akhir: '',
        jangka_simpan: '',
        unit_pengolah: userUnit?.kode_unit ?? '',
        status_hukum: '',
        lokasi_fisik_register: '',
        sarana_simpan: '',
        metode_pelindungan: [] as string[],
        catatan: '',
    });

    const [touched, setTouched] = useState<Set<string>>(new Set());

    function markTouched(field: string) {
        setTouched((prev) => new Set(prev).add(field));
    }

    function autoFill(archive: ArchiveOption | undefined) {
        if (!archive) return;
        const updates: Record<string, string> = {};
        if (!touched.has('jenis_item_series') && archive.klasifikasi && archive.judul_arsip) {
            updates.jenis_item_series = `${archive.klasifikasi} — ${archive.judul_arsip}`;
        }
        if (!touched.has('kurun_waktu_awal') && archive.tahun) {
            updates.kurun_waktu_awal = String(archive.tahun);
        }
        if (!touched.has('volume') && archive.jumlah_berkas && archive.satuan) {
            updates.volume = `${archive.jumlah_berkas} ${archive.satuan}`;
        }
        if (!touched.has('jangka_simpan') && archive.jangka_simpan) {
            updates.jangka_simpan = archive.jangka_simpan;
        }
        if (!touched.has('lokasi_fisik_register') && archive.lokasi_fisik) {
            updates.lokasi_fisik_register = archive.lokasi_fisik;
        }
        Object.entries(updates).forEach(([key, value]) => setData(key as any, value));
    }

    function onArchiveChange(e: React.ChangeEvent<HTMLSelectElement>) {
        setData('archive_id', e.target.value);
        const archive = archives.find((a) => String(a.id) === e.target.value);
        autoFill(archive);
    }

    useEffect(() => {
        if (selectedArchiveId && archives.length > 0) {
            const archive = archives.find((a) => a.id === selectedArchiveId);
            autoFill(archive);
        }
    }, [selectedArchiveId, archives]);

    function submit(e: React.FormEvent) {
        e.preventDefault();
        post('/admin/vital-archives');
    }

    function toggleProtection(value: string) {
        setData('metode_pelindungan', data.metode_pelindungan.includes(value)
            ? data.metode_pelindungan.filter((v: string) => v !== value)
            : [...data.metode_pelindungan, value]);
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
            <Head title="Registrasi Arsip Vital Baru" />
            <div className="flex flex-col gap-6">
                <div className="flex items-center gap-4">
                    <Link href="/admin/vital-archives" className="hover:bg-lightprimary text-primary inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-all">
                        <ArrowLeft className="size-4" /> Kembali
                    </Link>
                    <div>
                        <h1 className="card-title">Registrasi Arsip Vital Baru</h1>
                        <p className="text-muted-foreground mt-0.5 text-xs">Lengkapi data register arsip vital sesuai KMA 609 Tahun 2024</p>
                    </div>
                </div>

                <FlashMessages success={flash?.success} error={flash?.error} />

                <form onSubmit={submit} className="space-y-6">
                    <div className="grid gap-6 lg:grid-cols-3">
                        <div className="space-y-6 lg:col-span-2">
                            <CardBox title="Pilih Arsip" subtitle="Pilih arsip yang akan ditetapkan sebagai arsip vital">
                                <div className="p-6">
                                    <div className="grid grid-cols-1 gap-x-8 gap-y-5 lg:grid-cols-2">
                                        <div className="space-y-2">
                                            {label('Arsip', true)}
                                            <select value={data.archive_id} onChange={onArchiveChange} className={inputClass(errors.archive_id)} required>
                                                <option value="">-- Pilih Arsip --</option>
                                                {archives.map((a) => (
                                                    <option key={a.id} value={a.id}>{a.judul_arsip} ({a.nomor_arsip})</option>
                                                ))}
                                            </select>
                                            {errorMsg(errors.archive_id)}
                                        </div>
                                    </div>
                                </div>
                            </CardBox>

                            <CardBox title="Data Register" subtitle="Informasi lengkap register arsip vital">
                                <div className="p-6">
                                    <div className="mb-5">
                                        <p className="text-muted-foreground flex items-center gap-1.5 text-xs font-medium tracking-wide uppercase">
                                            <span className="bg-primary/10 inline-block size-1.5 rounded-full" />
                                            Identitas Arsip
                                        </p>
                                    </div>
                                    <div className="grid grid-cols-1 gap-x-8 gap-y-5 lg:grid-cols-3">
                                        <div className="space-y-2">
                                            {label('Nomor Urut', true)}
                                            <input type="text" value="Otomatis" readOnly className="input-disabled w-full rounded-lg border bg-gray-100 px-3 py-2 text-sm cursor-not-allowed" />
                                            {hint('Diisi otomatis oleh sistem')}
                                        </div>
                                        <div className="space-y-2 lg:col-span-2">
                                            {label('Jenis / Series Arsip', true)}
                                            <input type="text" value={data.jenis_item_series} onChange={(e) => { markTouched('jenis_item_series'); setData('jenis_item_series', e.target.value); }} required placeholder="Contoh : 2026.06_Surat Keputusan_SK PNS a.n. SARI" className={inputClass(errors.jenis_item_series)} />
                                            {hint('Jenis/seri arsip beserta uraian item arsip')}
                                            {errorMsg(errors.jenis_item_series)}
                                        </div>
                                    </div>

                                    <div className="my-5 border-t" />
                                    <div className="mb-5">
                                        <p className="text-muted-foreground flex items-center gap-1.5 text-xs font-medium tracking-wide uppercase">
                                            <span className="bg-primary/10 inline-block size-1.5 rounded-full" />
                                            Fisik Arsip
                                        </p>
                                    </div>
                                    <div className="grid grid-cols-1 gap-x-8 gap-y-5 lg:grid-cols-3">
                                        <div className="space-y-2">
                                            {label('Media Simpan', true)}
                                            <input type="text" value={data.media_simpan} onChange={(e) => setData('media_simpan', e.target.value)} required placeholder="contoh: Kertas / Mikrofilm / Digital" className={inputClass(errors.media_simpan)} />
                                            {hint('Jenis media penyimpanan arsip')}
                                            {errorMsg(errors.media_simpan)}
                                        </div>
                                        <div className="space-y-2">
                                            {label('Volume', true)}
                                            <input type="text" value={data.volume} onChange={(e) => { markTouched('volume'); setData('volume', e.target.value); }} required placeholder="contoh: 2 Boks, 3 Berkas, 1 Dokumen" className={inputClass(errors.volume)} />
                                            {hint('Kuantitas fisik arsip')}
                                            {errorMsg(errors.volume)}
                                        </div>
                                        <div className="space-y-2">
                                            <div className="grid grid-cols-2 gap-2">
                                                <div>
                                                    {label('Periode')}
                                                    <input type="number" value={data.kurun_waktu_awal} onChange={(e) => { markTouched('kurun_waktu_awal'); setData('kurun_waktu_awal', e.target.value); }} placeholder="Awal" className={inputClass()} />
                                                    {hint('contoh: 2020')}
                                                </div>
                                                <div>
                                                    {label('Kurun Waktu')}
                                                    <input type="number" value={data.kurun_waktu_akhir} onChange={(e) => setData('kurun_waktu_akhir', e.target.value)} placeholder="Akhir" className={inputClass()} />
                                                    {hint('contoh: 2024')}
                                                </div>
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            {label('Jangka Simpan')}
                                            <input type="text" value={data.jangka_simpan} onChange={(e) => { markTouched('jangka_simpan'); setData('jangka_simpan', e.target.value); }} placeholder="contoh: Selama gedung masih ada" className={inputClass(errors.jangka_simpan)} />
                                            {hint('Berapa lama arsip harus disimpan')}
                                            {errorMsg(errors.jangka_simpan)}
                                        </div>
                                    </div>

                                    <div className="my-5 border-t" />
                                    <div className="mb-5">
                                        <p className="text-muted-foreground flex items-center gap-1.5 text-xs font-medium tracking-wide uppercase">
                                            <span className="bg-primary/10 inline-block size-1.5 rounded-full" />
                                            Unit &amp; Status
                                        </p>
                                    </div>
                                    <div className="grid grid-cols-1 gap-x-8 gap-y-5 lg:grid-cols-3">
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
                                            {hint('Unit penanggung jawab arsip')}
                                            {errorMsg(errors.unit_pengolah)}
                                        </div>
                                        <div className="space-y-2">
                                            {label('Status Hukum')}
                                            <input type="text" value={data.status_hukum} onChange={(e) => setData('status_hukum', e.target.value)} placeholder="contoh: Asli / Salinan / Fotokopi" className={inputClass(errors.status_hukum)} />
                                            {hint('Status keaslian dokumen arsip')}
                                            {errorMsg(errors.status_hukum)}
                                        </div>
                                    </div>

                                    <div className="my-5 border-t" />
                                    <div className="mb-5">
                                        <p className="text-muted-foreground flex items-center gap-1.5 text-xs font-medium tracking-wide uppercase">
                                            <span className="bg-primary/10 inline-block size-1.5 rounded-full" />
                                            Lokasi &amp; Penyimpanan
                                        </p>
                                    </div>
                                    <div className="grid grid-cols-1 gap-x-8 gap-y-5 lg:grid-cols-3">
                                        <div className="space-y-2">
                                            {label('Lokasi Simpan')}
                                            <input type="text" value={data.lokasi_fisik_register} onChange={(e) => { markTouched('lokasi_fisik_register'); setData('lokasi_fisik_register', e.target.value); }} placeholder="contoh: Bagian Tata Usaha" className={inputClass(errors.lokasi_fisik_register)} />
                                            {hint('Unit/bagian tempat arsip disimpan')}
                                            {errorMsg(errors.lokasi_fisik_register)}
                                        </div>
                                        <div className="space-y-2">
                                            {label('Sarana Simpan')}
                                            <input type="text" value={data.sarana_simpan} onChange={(e) => setData('sarana_simpan', e.target.value)} placeholder="contoh: Lemari Tahan Api / Brankas" className={inputClass(errors.sarana_simpan)} />
                                            {hint('Fasilitas penyimpanan arsip')}
                                            {errorMsg(errors.sarana_simpan)}
                                        </div>
                                    </div>
                                </div>
                            </CardBox>

                            <CardBox title="Metode Perlindungan" subtitle="Pilih jenis metode perlindungan yang digunakan">
                                <div className="p-6">
                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                        {protectionMethods.map((m) => (
                                            <label key={m.value}
                                                className={`flex cursor-pointer items-start gap-3 rounded-lg border p-4 transition-all ${data.metode_pelindungan.includes(m.value) ? 'border-primary bg-primary/5' : 'hover:bg-muted/50'}`}
                                            >
                                                <input type="checkbox" checked={data.metode_pelindungan.includes(m.value)} onChange={() => toggleProtection(m.value)}
                                                    className="mt-0.5 rounded border-gray-300 text-primary focus:ring-primary" />
                                                <div>
                                                    <p className="text-sm font-medium">{m.label}</p>
                                                    <p className="text-muted-foreground text-xs">{m.desc}</p>
                                                </div>
                                            </label>
                                        ))}
                                    </div>
                                    {errorMsg(errors.metode_pelindungan)}
                                </div>
                            </CardBox>

                            <CardBox title="Catatan/Keterangan" subtitle="Informasi spesifik yang berguna">
                                <div className="p-6">
                                    <textarea value={data.catatan} onChange={(e) => setData('catatan', e.target.value)}
                                        className={`${inputClass(errors.catatan)} min-h-[100px]`}
                                        placeholder="Informasi tambahan yang berguna, misal: kondisi fisik, lokasi spesifik, riwayat mutasi" />
                                    {hint('Catatan tambahan untuk memperjelas data arsip (opsional)')}
                                    {errorMsg(errors.catatan)}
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
                                                Apa Itu Arsip Vital?
                                            </h4>
                                            <p>Arsip vital adalah arsip yang keberadaannya merupakan persyaratan dasar bagi kelangsungan operasional organisasi, tidak dapat diperbaharui, dan tidak tergantikan apabila rusak/hilang. <span className="text-muted-foreground/60">(KMA 609/2024 BAB I huruf E poin 7)</span></p>
                                        </div>

                                        <div>
                                            <h4 className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-foreground">
                                                <FileText className="size-3.5 text-info" />
                                                Contoh Arsip Vital
                                            </h4>
                                            <div className="space-y-3">
                                                <div>
                                                    <p className="mb-1.5 text-xs font-semibold text-foreground">1. Satuan Kerja Vertikal</p>
                                                    <ul className="space-y-1">
                                                        {[
                                                            'Kebijakan strategis, selama masih berlaku',
                                                            'Arsip asset negara (sertifikat tanah, BPKB, gambar gedung, blueprint, dll)',
                                                            'Berkas perkara pengadilan',
                                                            'Berkas perseorangan pegawai',
                                                            'Arsip hak paten dan copyright',
                                                            'Berkas perkawinan',
                                                            'Berkas pendirian/akta pendirian/surat keterangan pendirian satuan kerja',
                                                            'Manuskrip dan tanda tashih Al-Quran',
                                                            'Sertifikat akreditasi lembaga',
                                                            'Sertifikat halal',
                                                            'Surat Tanda Tamat Pendidikan dan Latihan (STTPL)',
                                                        ].map((item) => (
                                                            <li key={item} className="flex items-start gap-1.5">
                                                                <span className="mt-1 block size-1 shrink-0 rounded-full bg-info" />
                                                                <span>{item}</span>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>
                                                <div>
                                                    <p className="mb-1.5 text-xs font-semibold text-foreground">2. Perguruan Tinggi Keagamaan Negeri (PTKN) dan Madrasah</p>
                                                    <ul className="space-y-1">
                                                        {[
                                                            'Arsip kemahasiswaan/siswa',
                                                            'Hasil penelitian inovatif',
                                                            'Registrasi mahasiswa/siswa',
                                                            'Penomoran/registrasi ijazah',
                                                        ].map((item) => (
                                                            <li key={item} className="flex items-start gap-1.5">
                                                                <span className="mt-1 block size-1 shrink-0 rounded-full bg-info" />
                                                                <span>{item}</span>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="border-t pt-3">
                                            <h4 className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-foreground">
                                                <BookOpen className="size-3.5 text-primary" />
                                                Petunjuk Pengisian
                                            </h4>
                                            <div className="space-y-2.5">
                                                <div>
                                                    <span className="text-foreground font-medium">Nomor: </span>
                                                    <span>Nomor urut register arsip vital (per unit pengolah). Diisi dengan angka.</span>
                                                </div>
                                                <div>
                                                    <span className="text-foreground font-medium">Jenis/Series: </span>
                                                    <span>Jenis atau seri arsip beserta uraian itemnya, misal: "SK Pegawai — SK CPNS a.n. Andi"</span>
                                                </div>
                                                <div>
                                                    <span className="text-foreground font-medium">Media Simpan: </span>
                                                    <span>Jenis media penyimpanan arsip, misal: Kertas, Mikrofilm, Digital</span>
                                                </div>
                                                <div>
                                                    <span className="text-foreground font-medium">Volume: </span>
                                                    <span>Kuantitas fisik arsip, misal: "2 Boks", "3 Berkas", "1 Dokumen"</span>
                                                </div>
                                                <div>
                                                    <span className="text-foreground font-medium">Periode/Kurun Waktu: </span>
                                                    <span>Rentang tahun arsip dibuat (tahun awal s.d. akhir)</span>
                                                </div>
                                                <div>
                                                    <span className="text-foreground font-medium">Jangka Simpan: </span>
                                                    <span>Berapa lama arsip harus disimpan, misal: "Selama Gedung masih ada"</span>
                                                </div>
                                                <div>
                                                    <span className="text-foreground font-medium">Status Hukum: </span>
                                                    <span>Status keaslian arsip: Asli / Salinan / Fotokopi</span>
                                                </div>
                                                <div>
                                                    <span className="text-foreground font-medium">Lokasi Simpan: </span>
                                                    <span>Unit/bagian tempat arsip disimpan, misal: "Bagian Tata Usaha"</span>
                                                </div>
                                                <div>
                                                    <span className="text-foreground font-medium">Sarana Simpan: </span>
                                                    <span>Fasilitas penyimpanan, misal: "Lemari Tahan Api / Brankas"</span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="border-t pt-3">
                                            <h4 className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-foreground">
                                                <ShieldCheck className="size-3.5 text-success" />
                                                Metode Perlindungan
                                            </h4>
                                            <ul className="space-y-1">
                                                <li className="flex items-start gap-1.5">
                                                    <span className="mt-1 block size-1 rounded-full bg-success shrink-0" />
                                                    <span><strong>Duplikasi:</strong> Salinan cadangan di lokasi berbeda</span>
                                                </li>
                                                <li className="flex items-start gap-1.5">
                                                    <span className="mt-1 block size-1 rounded-full bg-success shrink-0" />
                                                    <span><strong>Dispersal:</strong> Penyebaran lokasi penyimpanan</span>
                                                </li>
                                                <li className="flex items-start gap-1.5">
                                                    <span className="mt-1 block size-1 rounded-full bg-success shrink-0" />
                                                    <span><strong>Digitalisasi:</strong> Alih media ke format digital</span>
                                                </li>
                                                <li className="flex items-start gap-1.5">
                                                    <span className="mt-1 block size-1 rounded-full bg-success shrink-0" />
                                                    <span><strong>Asuransi:</strong> Perlindungan melalui asuransi</span>
                                                </li>
                                                <li className="flex items-start gap-1.5">
                                                    <span className="mt-1 block size-1 rounded-full bg-success shrink-0" />
                                                    <span><strong>Penyimpanan Khusus:</strong> Brankas / ruang khusus</span>
                                                </li>
                                            </ul>
                                        </div>
                                    </div>
                                    <div className="bg-muted/30 mt-5 rounded-md border p-3">
                                        <p className="text-muted-foreground flex items-start gap-1.5 text-xs italic">
                                            <Info className="mt-0.5 size-3 shrink-0" />
                                            Arsip yang telah didaftarkan sebagai arsip vital tidak dapat diusulkan penyusutan (KMA 609).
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
                            <Save className="size-4" /> {processing ? 'Menyimpan...' : 'Simpan Register'}
                        </button>
                        <Link href="/admin/vital-archives" className="hover:bg-lightprimary text-primary inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all">
                            Batal
                        </Link>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}
