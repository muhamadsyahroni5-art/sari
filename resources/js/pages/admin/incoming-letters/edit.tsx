import { Button } from '@/components/ui/button';
import FlashMessages from '@/components/flash-messages';
import CardBox from '@/components/shared/CardBox';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Icon } from '@iconify/react';
import { Head, Link, usePage } from '@inertiajs/react';
import { FileText, Upload, X } from 'lucide-react';
import { useRef, useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Surat Menyurat', href: '/admin/incoming-letters' },
    { title: 'Surat Masuk', href: '/admin/incoming-letters' },
    { title: 'Edit', href: '' },
];

interface KlasifikasiOption { kode_klasifikasi: string; nama_klasifikasi: string }
interface UnitOption { kode_unit: string; nama_unit: string }

interface IncomingLetterFile {
    id: number; nama_file: string; file_path: string; original_name: string; file_size: number;
}

interface IncomingLetter {
    id: number;
    nomor_agenda: string;
    nomor_surat: string;
    tanggal_surat: string;
    tanggal_diterima: string;
    pengirim: string;
    perihal: string;
    isi_ringkas: string | null;
    kode_klasifikasi: string;
    kode_unit_tujuan: string;
    tingkat_keamanan: string;
    sifat: string;
    nomor_berkas: string | null;
    tembusan: string | null;
    lampiran: string | null;
    catatan: string | null;
    files?: IncomingLetterFile[];
}

export default function IncomingLettersEdit({ letter, classifications, units }: { letter: IncomingLetter; classifications: KlasifikasiOption[]; units: UnitOption[] }) {
    const [formData, setFormData] = useState({
        nomor_agenda: letter.nomor_agenda,
        nomor_surat: letter.nomor_surat,
        tanggal_surat: letter.tanggal_surat,
        tanggal_diterima: letter.tanggal_diterima,
        pengirim: letter.pengirim,
        perihal: letter.perihal,
        isi_ringkas: letter.isi_ringkas ?? '',
        kode_klasifikasi: letter.kode_klasifikasi,
        kode_unit_tujuan: letter.kode_unit_tujuan,
        tingkat_keamanan: letter.tingkat_keamanan,
        sifat: letter.sifat,
        nomor_berkas: letter.nomor_berkas ?? '',
        tembusan: letter.tembusan ?? '',
        lampiran: letter.lampiran ?? '',
        catatan: letter.catatan ?? '',
    });
    const [files, setFiles] = useState<File[]>([]);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [processing, setProcessing] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const flash = usePage().props.flash as Record<string, string> | undefined;

    function updateField(key: string, value: string) {
        setFormData((prev) => ({ ...prev, [key]: value }));
        setErrors((prev) => ({ ...prev, [key]: '' }));
    }

    function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
        if (e.target.files) {
            setFiles((prev) => [...prev, ...Array.from(e.target.files!)]);
        }
        e.target.value = '';
    }

    function removeFile(index: number) {
        setFiles((prev) => prev.filter((_, i) => i !== index));
    }

    function formatFileSize(bytes: number): string {
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
        return (bytes / 1048576).toFixed(1) + ' MB';
    }

    async function submit(e: React.FormEvent) {
        e.preventDefault();
        setProcessing(true);
        setErrors({});

        const fd = new FormData();
        fd.append('_method', 'PUT');
        for (const [key, value] of Object.entries(formData)) {
            fd.append(key, String(value));
        }
        for (const file of files) {
            fd.append('files[]', file);
        }

        try {
            const xsrf = document.cookie.match(/XSRF-TOKEN=([^;]+)/);
            const headers: Record<string, string> = {
                Accept: 'application/json',
                'X-Requested-With': 'XMLHttpRequest',
            };
            if (xsrf) headers['X-XSRF-TOKEN'] = decodeURIComponent(xsrf[1]);

            const res = await fetch(`/admin/incoming-letters/${letter.id}`, {
                method: 'POST',
                headers,
                body: fd,
                credentials: 'same-origin',
            });

            if (res.redirected) {
                window.location.href = res.url;
                return;
            }

            if (!res.ok) {
                const json = await res.json();
                if (json.errors) {
                    const mapped: Record<string, string> = {};
                    for (const [k, msgs] of Object.entries(json.errors)) {
                        mapped[k] = (msgs as string[])[0];
                    }
                    setErrors(mapped);
                } else if (json.message) {
                    setErrors({ _form: json.message });
                }
                return;
            }

            const json = await res.json();
            if (json.redirect) {
                window.location.href = json.redirect;
            }
        } catch (err) {
            setErrors({ _form: err instanceof Error ? err.message : 'Terjadi kesalahan' });
        } finally {
            setProcessing(false);
        }
    }

    function inputClass(error?: string) {
        return `rounded-lg border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none flex h-10 w-full border px-3 py-2 text-sm ${error ? 'border-red-500' : ''}`;
    }

    function errMsg(key: string) {
        if (!errors[key]) return null;
        return <p className="mt-1 text-xs text-red-500">{errors[key]}</p>;
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Edit Surat Masuk" />
            <div className="flex flex-col gap-6">
                <CardBox>
                    <div className="p-6">
                        <div className="flex items-center gap-4">
                            <Button variant="ghost" size="icon" className="size-10 rounded-full" asChild>
                                <Link href="/admin/incoming-letters">
                                    <Icon icon="solar:arrow-left-linear" className="size-5" />
                                </Link>
                            </Button>
                            <span className="from-primary/20 to-primary/5 text-primary flex size-14 items-center justify-center rounded-xl bg-gradient-to-br">
                                <Icon icon="solar:letter-linear" className="size-7" />
                            </span>
                            <div>
                                <h1 className="card-title text-xl">Edit Surat Masuk</h1>
                                <p className="text-muted-foreground mt-0.5 text-xs">Perbarui informasi surat masuk</p>
                            </div>
                        </div>
                    </div>
                </CardBox>

                <FlashMessages success={flash?.success} error={flash?.error} />

                <form onSubmit={submit} className="space-y-6">
                    <CardBox title="Informasi Surat" subtitle="Detail nomor, tanggal, dan pengirim surat">
                        <div className="p-6">
                            <div className="grid gap-4 md:grid-cols-2">
                                <div className="space-y-2">
                                    <label htmlFor="nomor_agenda" className="text-sm font-medium">Nomor Agenda</label>
                                    <input
                                        id="nomor_agenda" type="text" value={formData.nomor_agenda}
                                        onChange={(e) => updateField('nomor_agenda', e.target.value)}
                                        className={`${inputClass(errors.nomor_agenda)} bg-muted/30`} placeholder="Auto-generate"
                                    />
                                    {errMsg('nomor_agenda')}
                                </div>
                                <div className="space-y-2">
                                    <label htmlFor="nomor_surat" className="text-sm font-medium">Nomor Surat</label>
                                    <input
                                        id="nomor_surat" type="text" value={formData.nomor_surat}
                                        onChange={(e) => updateField('nomor_surat', e.target.value)}
                                        className={inputClass(errors.nomor_surat)} placeholder="Masukkan nomor surat"
                                    />
                                    {errMsg('nomor_surat')}
                                </div>
                                <div className="space-y-2">
                                    <label htmlFor="tanggal_surat" className="text-sm font-medium">Tanggal Surat</label>
                                    <input
                                        id="tanggal_surat" type="date" value={formData.tanggal_surat}
                                        onChange={(e) => updateField('tanggal_surat', e.target.value)}
                                        className={inputClass(errors.tanggal_surat)}
                                    />
                                    {errMsg('tanggal_surat')}
                                </div>
                                <div className="space-y-2">
                                    <label htmlFor="tanggal_diterima" className="text-sm font-medium">Tanggal Diterima</label>
                                    <input
                                        id="tanggal_diterima" type="date" value={formData.tanggal_diterima}
                                        onChange={(e) => updateField('tanggal_diterima', e.target.value)}
                                        className={inputClass(errors.tanggal_diterima)}
                                    />
                                    {errMsg('tanggal_diterima')}
                                </div>
                                <div className="space-y-2">
                                    <label htmlFor="pengirim" className="text-sm font-medium">Pengirim</label>
                                    <input
                                        id="pengirim" type="text" value={formData.pengirim}
                                        onChange={(e) => updateField('pengirim', e.target.value)}
                                        className={inputClass(errors.pengirim)} placeholder="Nama pengirim"
                                    />
                                    {errMsg('pengirim')}
                                </div>
                                <div className="space-y-2">
                                    <label htmlFor="perihal" className="text-sm font-medium">Perihal</label>
                                    <input
                                        id="perihal" type="text" value={formData.perihal}
                                        onChange={(e) => updateField('perihal', e.target.value)}
                                        className={inputClass(errors.perihal)} placeholder="Perihal surat"
                                    />
                                    {errMsg('perihal')}
                                </div>
                                <div className="space-y-2">
                                    <label htmlFor="sifat" className="text-sm font-medium">Sifat</label>
                                    <select
                                        id="sifat" value={formData.sifat}
                                        onChange={(e) => updateField('sifat', e.target.value)}
                                        className={inputClass(errors.sifat)}
                                    >
                                        <option value="biasa">Biasa</option>
                                        <option value="segera">Segera</option>
                                        <option value="amat_segera">Amat Segera</option>
                                    </select>
                                    {errMsg('sifat')}
                                </div>
                            </div>
                        </div>
                    </CardBox>

                    <CardBox title="Konten & Klasifikasi" subtitle="Isi ringkas, klasifikasi, dan unit tujuan">
                        <div className="p-6">
                            <div className="space-y-4">
                                <div className="space-y-2">
                                    <label htmlFor="isi_ringkas" className="text-sm font-medium">Isi Ringkas</label>
                                    <textarea
                                        id="isi_ringkas" value={formData.isi_ringkas}
                                        onChange={(e) => updateField('isi_ringkas', e.target.value)}
                                        rows={3} className={`${inputClass(errors.isi_ringkas)} h-auto min-h-[80px]`}
                                        placeholder="Isi ringkas surat"
                                    />
                                    {errMsg('isi_ringkas')}
                                </div>
                                <div className="grid gap-4 md:grid-cols-2">
                                    <div className="space-y-2">
                                        <label htmlFor="kode_klasifikasi" className="text-sm font-medium">Klasifikasi</label>
                                        <select
                                            id="kode_klasifikasi" value={formData.kode_klasifikasi}
                                            onChange={(e) => updateField('kode_klasifikasi', e.target.value)}
                                            className={inputClass(errors.kode_klasifikasi)}
                                        >
                                            <option value="">Pilih klasifikasi</option>
                                            {classifications.map((c) => (
                                                <option key={c.kode_klasifikasi} value={c.kode_klasifikasi}>
                                                    {c.kode_klasifikasi} - {c.nama_klasifikasi}
                                                </option>
                                            ))}
                                        </select>
                                        {errMsg('kode_klasifikasi')}
                                    </div>
                                    <div className="space-y-2">
                                        <label htmlFor="kode_unit_tujuan" className="text-sm font-medium">Unit Tujuan</label>
                                        <select
                                            id="kode_unit_tujuan" value={formData.kode_unit_tujuan}
                                            onChange={(e) => updateField('kode_unit_tujuan', e.target.value)}
                                            className={inputClass(errors.kode_unit_tujuan)}
                                        >
                                            <option value="">Pilih unit tujuan</option>
                                            {units.map((u) => (
                                                <option key={u.kode_unit} value={u.kode_unit}>{u.nama_unit}</option>
                                            ))}
                                        </select>
                                        {errMsg('kode_unit_tujuan')}
                                    </div>
                                </div>
                                <div className="grid gap-4 md:grid-cols-2">
                                    <div className="space-y-2">
                                        <label htmlFor="nomor_berkas" className="text-sm font-medium">Nomor Berkas</label>
                                        <input
                                            id="nomor_berkas" type="text" value={formData.nomor_berkas}
                                            onChange={(e) => updateField('nomor_berkas', e.target.value)}
                                            className={inputClass(errors.nomor_berkas)} placeholder="Nomor berkas (opsional)"
                                        />
                                        {errMsg('nomor_berkas')}
                                    </div>
                                    <div className="space-y-2">
                                        <label htmlFor="tembusan" className="text-sm font-medium">Tembusan (CC)</label>
                                        <input
                                            id="tembusan" type="text" value={formData.tembusan}
                                            onChange={(e) => updateField('tembusan', e.target.value)}
                                            className={inputClass(errors.tembusan)} placeholder="Pisahkan dengan koma"
                                        />
                                        {errMsg('tembusan')}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </CardBox>

                    <CardBox title="Pengaturan Tambahan" subtitle="Keamanan, lampiran, dan catatan">
                        <div className="p-6">
                            <div className="grid gap-4 md:grid-cols-2">
                                <div className="space-y-2">
                                    <label htmlFor="tingkat_keamanan" className="text-sm font-medium">Tingkat Keamanan</label>
                                    <select
                                        id="tingkat_keamanan" value={formData.tingkat_keamanan}
                                        onChange={(e) => updateField('tingkat_keamanan', e.target.value)}
                                        className={inputClass(errors.tingkat_keamanan)}
                                    >
                                        <option value="terbuka">Terbuka</option>
                                        <option value="terbatas">Terbatas</option>
                                        <option value="rahasia">Rahasia</option>
                                        <option value="sangat_rahasia">Sangat Rahasia</option>
                                    </select>
                                    {errMsg('tingkat_keamanan')}
                                </div>
                                <div className="space-y-2">
                                    <label htmlFor="lampiran" className="text-sm font-medium">Lampiran</label>
                                    <input
                                        id="lampiran" type="text" value={formData.lampiran}
                                        onChange={(e) => updateField('lampiran', e.target.value)}
                                        className={inputClass(errors.lampiran)} placeholder="Lampiran (opsional)"
                                    />
                                    {errMsg('lampiran')}
                                </div>
                            </div>
                            <div className="mt-4 space-y-2">
                                <label htmlFor="catatan" className="text-sm font-medium">Catatan</label>
                                <textarea
                                    id="catatan" value={formData.catatan}
                                    onChange={(e) => updateField('catatan', e.target.value)}
                                    rows={3} className={`${inputClass(errors.catatan)} h-auto min-h-[80px]`}
                                    placeholder="Catatan tambahan"
                                />
                                {errMsg('catatan')}
                            </div>
                        </div>
                    </CardBox>

                    <CardBox title="File Terlampir" subtitle="Tambah file digital surat (opsional)">
                        <div className="p-6">
                            <div className="space-y-3">
                                {letter.files && letter.files.length > 0 && (
                                    <div className="mb-4 space-y-2">
                                        <p className="text-muted-foreground text-xs font-medium">File yang sudah ada:</p>
                                        {letter.files.map((f) => (
                                            <div key={f.id} className="bg-muted/50 flex items-center gap-3 rounded-lg px-4 py-2.5">
                                                <FileText className="text-muted-foreground size-4 shrink-0" />
                                                <div className="min-w-0 flex-1">
                                                    <p className="truncate text-sm font-medium">{f.original_name}</p>
                                                    <p className="text-muted-foreground text-xs">{f.file_size ? formatFileSize(f.file_size) : ''}</p>
                                                </div>
                                                <a
                                                    href={`/admin/incoming-letters/${letter.id}/files/${f.id}/download`}
                                                    className="text-primary hover:text-primary/80 shrink-0 transition-colors"
                                                >
                                                    <Icon icon="solar:download-linear" className="size-4" />
                                                </a>
                                            </div>
                                        ))}
                                    </div>
                                )}
                                {files.length > 0 && (
                                    <div className="mb-4 space-y-2">
                                        {files.map((file, i) => (
                                            <div key={i} className="bg-muted flex items-center gap-3 rounded-lg px-4 py-2.5">
                                                <FileText className="text-muted-foreground size-4 shrink-0" />
                                                <div className="min-w-0 flex-1">
                                                    <p className="truncate text-sm font-medium">{file.name}</p>
                                                    <p className="text-muted-foreground text-xs">{formatFileSize(file.size)}</p>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => removeFile(i)}
                                                    className="text-muted-foreground hover:text-error shrink-0 transition-colors"
                                                >
                                                    <X className="size-4" />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                                <div className="flex items-center gap-3">
                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        multiple
                                        onChange={handleFileChange}
                                        className="text-muted-foreground file:bg-lightprimary file:text-primary hover:file:bg-primary hover:file:text-primary-foreground block w-full text-sm file:mr-3 file:rounded-md file:border-0 file:px-3 file:py-1.5 file:text-sm file:font-medium"
                                    />
                                    <Upload className="text-muted-foreground size-4 shrink-0" />
                                </div>
                                {errMsg('files') || errMsg('files.0')}
                            </div>
                        </div>
                    </CardBox>

                    <div className="flex items-center gap-3">
                        <Button type="submit" disabled={processing}>
                            <Icon icon="solar:diskette-linear" className="size-4" />
                            {processing ? 'Menyimpan...' : 'Simpan Perubahan'}
                        </Button>
                        <Button variant="outline" asChild>
                            <Link href="/admin/incoming-letters">
                                <Icon icon="solar:arrow-left-linear" className="size-4" />
                                Batal
                            </Link>
                        </Button>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}
