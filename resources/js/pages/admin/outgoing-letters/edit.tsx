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
    { title: 'Surat Menyurat', href: '/admin/outgoing-letters' },
    { title: 'Surat Keluar', href: '/admin/outgoing-letters' },
    { title: 'Edit', href: '' },
];

interface KlasifikasiOption { kode_klasifikasi: string; nama_klasifikasi: string }
interface UnitOption { kode_unit: string; nama_unit: string }

const jenisNaskahOptions = [
    { value: 'surat', label: 'Surat' },
    { value: 'keputusan', label: 'Keputusan' },
    { value: 'edaran', label: 'Edaran' },
    { value: 'perintah', label: 'Perintah' },
    { value: 'nota_dinas', label: 'Nota Dinas' },
    { value: 'surat_tugas', label: 'Surat Tugas' },
    { value: 'surat_kuasa', label: 'Surat Kuasa' },
    { value: 'memorandum', label: 'Memorandum' },
    { value: 'pengumuman', label: 'Pengumuman' },
    { value: 'surat_undangan', label: 'Surat Undangan' },
];

const sifatOptions = [
    { value: 'biasa', label: 'Biasa' },
    { value: 'segera', label: 'Segera' },
    { value: 'sangat_segera', label: 'Sangat Segera' },
];

interface OutgoingLetterFile {
    id: number; nama_file: string; file_path: string; original_name: string; file_size: number;
}

interface OutgoingLetter {
    id: number;
    tanggal_surat: string | null;
    perihal: string;
    tujuan: string;
    isi_surat: string;
    kode_klasifikasi: string;
    kode_unit_pengirim: string;
    tingkat_keamanan: string;
    jenis_naskah: string;
    sifat: string;
    tembusan: string | null;
    lampiran: string | null;
    catatan: string | null;
    files?: OutgoingLetterFile[];
}

export default function OutgoingLettersEdit({ letter, classifications, units }: { letter: OutgoingLetter; classifications: KlasifikasiOption[]; units: UnitOption[] }) {
    const [formData, setFormData] = useState({
        tanggal_surat: letter.tanggal_surat ?? new Date().toISOString().split('T')[0],
        perihal: letter.perihal,
        tujuan: letter.tujuan,
        isi_surat: letter.isi_surat,
        kode_klasifikasi: letter.kode_klasifikasi,
        kode_unit_pengirim: letter.kode_unit_pengirim,
        tingkat_keamanan: letter.tingkat_keamanan,
        jenis_naskah: letter.jenis_naskah,
        sifat: letter.sifat,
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

            const res = await fetch(`/admin/outgoing-letters/${letter.id}`, {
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
            <Head title="Edit Surat Keluar" />
            <div className="flex flex-col gap-6">
                <CardBox>
                    <div className="p-6">
                        <div className="flex items-center gap-4">
                            <Button variant="ghost" size="icon" className="size-10 rounded-full" asChild>
                                <Link href="/admin/outgoing-letters">
                                    <Icon icon="solar:arrow-left-linear" className="size-5" />
                                </Link>
                            </Button>
                            <span className="from-primary/20 to-primary/5 text-primary flex size-14 items-center justify-center rounded-xl bg-gradient-to-br">
                                <Icon icon="solar:send-square-linear" className="size-7" />
                            </span>
                            <div>
                                <h1 className="card-title text-xl">Edit Surat Keluar</h1>
                                <p className="text-muted-foreground mt-0.5 text-xs">Perbarui informasi surat keluar</p>
                            </div>
                        </div>
                    </div>
                </CardBox>

                <FlashMessages success={flash?.success} error={flash?.error} />

                <form onSubmit={submit} className="space-y-6">
                    <CardBox title="Informasi Surat" subtitle="Tanggal, perihal, tujuan, dan konten surat">
                        <div className="p-6">
                            <div className="grid gap-4 md:grid-cols-2">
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
                                    <label htmlFor="perihal" className="text-sm font-medium">Perihal</label>
                                    <input
                                        id="perihal" type="text" value={formData.perihal}
                                        onChange={(e) => updateField('perihal', e.target.value)}
                                        className={inputClass(errors.perihal)} placeholder="Perihal surat"
                                    />
                                    {errMsg('perihal')}
                                </div>
                                <div className="space-y-2">
                                    <label htmlFor="tujuan" className="text-sm font-medium">Tujuan</label>
                                    <input
                                        id="tujuan" type="text" value={formData.tujuan}
                                        onChange={(e) => updateField('tujuan', e.target.value)}
                                        className={inputClass(errors.tujuan)} placeholder="Tujuan surat"
                                    />
                                    {errMsg('tujuan')}
                                </div>
                            </div>
                            <div className="mt-4 space-y-2">
                                <label htmlFor="isi_surat" className="text-sm font-medium">Isi Surat</label>
                                <textarea
                                    id="isi_surat" value={formData.isi_surat}
                                    onChange={(e) => updateField('isi_surat', e.target.value)}
                                    rows={6} className={`${inputClass(errors.isi_surat)} h-auto min-h-[120px]`}
                                    placeholder="Isi surat"
                                />
                                {errMsg('isi_surat')}
                            </div>
                        </div>
                    </CardBox>

                    <CardBox title="Klasifikasi & Unit" subtitle="Klasifikasi arsip dan unit pengirim">
                        <div className="p-6">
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
                                    <label htmlFor="kode_unit_pengirim" className="text-sm font-medium">Unit Pengirim</label>
                                    <select
                                        id="kode_unit_pengirim" value={formData.kode_unit_pengirim}
                                        onChange={(e) => updateField('kode_unit_pengirim', e.target.value)}
                                        className={inputClass(errors.kode_unit_pengirim)}
                                    >
                                        <option value="">Pilih unit pengirim</option>
                                        {units.map((u) => (
                                            <option key={u.kode_unit} value={u.kode_unit}>{u.nama_unit}</option>
                                        ))}
                                    </select>
                                    {errMsg('kode_unit_pengirim')}
                                </div>
                            </div>
                        </div>
                    </CardBox>

                    <CardBox title="Jenis & Sifat Surat" subtitle="Jenis naskah, sifat, keamanan, dan tembusan">
                        <div className="p-6">
                            <div className="grid gap-4 md:grid-cols-2">
                                <div className="space-y-2">
                                    <label htmlFor="jenis_naskah" className="text-sm font-medium">Jenis Naskah</label>
                                    <select
                                        id="jenis_naskah" value={formData.jenis_naskah}
                                        onChange={(e) => updateField('jenis_naskah', e.target.value)}
                                        className={inputClass(errors.jenis_naskah)}
                                    >
                                        {jenisNaskahOptions.map((o) => (
                                            <option key={o.value} value={o.value}>{o.label}</option>
                                        ))}
                                    </select>
                                    {errMsg('jenis_naskah')}
                                </div>
                                <div className="space-y-2">
                                    <label htmlFor="sifat" className="text-sm font-medium">Sifat</label>
                                    <select
                                        id="sifat" value={formData.sifat}
                                        onChange={(e) => updateField('sifat', e.target.value)}
                                        className={inputClass(errors.sifat)}
                                    >
                                        {sifatOptions.map((o) => (
                                            <option key={o.value} value={o.value}>{o.label}</option>
                                        ))}
                                    </select>
                                    {errMsg('sifat')}
                                </div>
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
                                    <label htmlFor="tembusan" className="text-sm font-medium">Tembusan</label>
                                    <input
                                        id="tembusan" type="text" value={formData.tembusan}
                                        onChange={(e) => updateField('tembusan', e.target.value)}
                                        className={inputClass(errors.tembusan)} placeholder="Unit/pejabat tembusan"
                                    />
                                    {errMsg('tembusan')}
                                </div>
                            </div>
                            <div className="mt-4 space-y-2">
                                <label htmlFor="lampiran" className="text-sm font-medium">Lampiran</label>
                                <input
                                    id="lampiran" type="text" value={formData.lampiran}
                                    onChange={(e) => updateField('lampiran', e.target.value)}
                                    className={inputClass(errors.lampiran)} placeholder="Lampiran (opsional)"
                                />
                                {errMsg('lampiran')}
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
                                                    href={`/admin/outgoing-letters/${letter.id}/files/${f.id}/download`}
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
                            <Link href="/admin/outgoing-letters">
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