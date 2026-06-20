import FlashMessages from '@/components/flash-messages';
import CardBox from '@/components/shared/CardBox';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowLeft, FileText, Save, ShieldCheck, Upload, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Arsip', href: '/admin/archives' },
    { title: 'Daftar Arsip', href: '/admin/archives' },
    { title: 'Tambah', href: '/admin/archives/create' },
];

interface Option {
    id: number;
    [key: string]: unknown;
}
interface Classification extends Option {
    kode_klasifikasi: string;
    nama_klasifikasi: string;
}
interface SecurityLevel extends Option {
    nama_tingkat: string;
}
interface Unit {
    kode_unit: string;
    nama_unit: string;
}
interface StorageLocation {
    id: number;
    ruang: string;
    rak: string | null;
    box: string | null;
    map: string | null;
    display_name: string;
}
interface RetentionSchedule {
    id: number;
    classification_id: number | null;
    kode_klasifikasi: string;
    jenis_arsip: string;
    retensi_aktif_tahun: number;
    retensi_inaktif_tahun: number;
    nasib_akhir: string;
    dasar_pertimbangan: string | null;
    classification: { id: number; nama_klasifikasi: string } | null;
}

export default function ArchivesCreate({
    classifications,
    securityLevels,
    units,
    storageLocations,
    retentionSchedules,
    userUnit,
    canChangeUnit,
}: {
    classifications: Classification[];
    securityLevels: SecurityLevel[];
    units: Unit[];
    storageLocations: StorageLocation[];
    retentionSchedules: RetentionSchedule[];
    userUnit: string | null;
    canChangeUnit: boolean;
}) {
    const { props } = usePage();
    const flash = props.flash as Record<string, string> | undefined;
    const permissions = (props.auth as { permissions?: string[] } | undefined)?.permissions ?? [];
    const canSetStatus = permissions.includes('archives.verify') || permissions.includes('archives.create');
    const canCreateVital = permissions.includes('vital_archives.create');

    const [formData, setFormData] = useState({
        nomor_arsip: '',
        judul_arsip: '',
        uraian: '',
        kode_klasifikasi: '',
        kode_unit: userUnit ?? '',
        security_level_id: '',
        tahun: '',
        storage_location_id: '',
        retention_schedule_id: '',
        jumlah_berkas: '',
        satuan: 'berkas',
        keterangan: '',
        status: canSetStatus ? 'active' : 'draft',
        selected_classification_id: '',
        register_as_vital: '',
    });
    const [files, setFiles] = useState<File[]>([]);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [processing, setProcessing] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [generating, setGenerating] = useState(false);

    function updateField(key: string, value: string) {
        setFormData((prev) => ({ ...prev, [key]: value }));
        setErrors((prev) => ({ ...prev, [key]: '' }));
    }

    function updateFields(values: Record<string, string>) {
        setFormData((prev) => ({ ...prev, ...values }));
    }

    const matchingJra = useMemo(
        () => retentionSchedules.filter((rs) => rs.kode_klasifikasi === formData.kode_klasifikasi),
        [retentionSchedules, formData.kode_klasifikasi],
    );

    const classificationOptions = useMemo(
        () => classifications.map((c) => (
            <option key={c.id} value={c.id}>
                {c.nama_klasifikasi} ({c.kode_klasifikasi})
            </option>
        )),
        [classifications],
    );

    const unitOptions = useMemo(
        () => units.map((u) => (
            <option key={u.kode_unit} value={u.kode_unit}>
                {u.nama_unit}
            </option>
        )),
        [units],
    );

    const securityLevelOptions = useMemo(
        () => securityLevels.map((s) => (
            <option key={s.id} value={s.id}>
                {s.nama_tingkat}
            </option>
        )),
        [securityLevels],
    );

    const storageLocationOptions = useMemo(
        () => storageLocations.map((loc) => (
            <option key={loc.id} value={loc.id}>
                {loc.display_name}
            </option>
        )),
        [storageLocations],
    );

    useEffect(() => {
        if (matchingJra.length === 1 && formData.retention_schedule_id !== String(matchingJra[0].id)) {
            updateField('retention_schedule_id', String(matchingJra[0].id));
        }
        if (matchingJra.length !== 1 && formData.retention_schedule_id) {
            updateField('retention_schedule_id', '');
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [formData.kode_klasifikasi, matchingJra]);

    useEffect(() => {
        if (!formData.kode_klasifikasi) return;

        let cancelled = false;
        setGenerating(true);

        fetch(
            `/admin/archives/generate-number?kode_klasifikasi=${encodeURIComponent(formData.kode_klasifikasi)}`,
        )
            .then((res) => res.json())
            .then((json) => {
                if (!cancelled && json.number) {
                    updateField('nomor_arsip', json.number);
                }
            })
            .finally(() => {
                if (!cancelled) setGenerating(false);
            });

        return () => {
            cancelled = true;
        };
    }, [formData.kode_klasifikasi]);

    function renameFiles(files: File[], baseName: string): File[] {
        if (!baseName.trim()) return files;
        return files.map((file, i) => {
            const ext = file.name.includes('.') ? file.name.split('.').pop() : '';
            const newName = files.length > 1
                ? `${baseName}_${i + 1}${ext ? '.' + ext : ''}`
                : `${baseName}${ext ? '.' + ext : ''}`;
            return new File([file], newName, { type: file.type, lastModified: file.lastModified });
        });
    }

    function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
        if (e.target.files) {
            const incoming = Array.from(e.target.files!);
            const renamed = formData.judul_arsip.trim()
                ? renameFiles(incoming, formData.judul_arsip)
                : incoming;
            setFiles((prev) => [...prev, ...renamed]);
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

        const renamedFiles = formData.judul_arsip.trim()
            ? renameFiles(files, formData.judul_arsip)
            : files;

        const fd = new FormData();
        for (const [key, value] of Object.entries(formData)) {
            if (key === 'selected_classification_id') continue;
            fd.append(key, String(value));
        }
        for (const file of renamedFiles) {
            fd.append('files[]', file);
        }

        try {
            const xsrf = document.cookie.match(/XSRF-TOKEN=([^;]+)/);
            const headers: Record<string, string> = {
                Accept: 'application/json',
                'X-Requested-With': 'XMLHttpRequest',
            };
            if (xsrf) headers['X-XSRF-TOKEN'] = decodeURIComponent(xsrf[1]);

            const res = await fetch('/admin/archives', {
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
                    const parsed: Record<string, string> = {};
                    for (const [k, msgs] of Object.entries(json.errors)) {
                        parsed[k] = (msgs as string[])[0];
                    }
                    setErrors(parsed);
                }
                setProcessing(false);
                return;
            }

            window.location.href = '/admin/archives';
        } catch {
            setProcessing(false);
        }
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

    function errorMsg(msg?: string) {
        return msg ? <p className="text-error mt-1 text-xs">{msg}</p> : null;
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Tambah Arsip" />
            <div className="flex flex-col gap-6">
                <div className="flex items-center gap-4">
                    <Link
                        href="/admin/archives"
                        className="hover:bg-lightprimary text-primary inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-all"
                    >
                        <ArrowLeft className="size-4" />
                        Kembali
                    </Link>
                    <div>
                        <h1 className="card-title">Tambah Arsip</h1>
                        <p className="text-muted-foreground mt-0.5 text-xs">Buat data arsip baru</p>
                    </div>
                </div>

                <FlashMessages success={flash?.success} error={flash?.error} />

                <CardBox className="border-l-primary border-l-4">
                    <div className="p-4">
                        <h3 className="text-primary text-sm font-semibold">Klasifikasi Arsip — KMA 808/2024</h3>
                        <ul className="text-muted-foreground mt-2 space-y-1.5 text-xs">
                            <li className="flex items-start gap-2">
                                <span className="bg-primary mt-1 inline-block size-1.5 shrink-0 rounded-full" />
                                <strong>Arsip Dinamis</strong> — Arsip yang masih dipergunakan langsung dalam kegiatan pencipta arsip
                            </li>
                            <li className="flex items-start gap-2 pl-4">
                                <span className="bg-success mt-1 inline-block size-1.5 shrink-0 rounded-full" />
                                <strong>Arsip Aktif</strong> — Frekuensi penggunaan tinggi dan/atau terus-menerus
                            </li>
                            <li className="flex items-start gap-2 pl-4">
                                <span className="bg-warning mt-1 inline-block size-1.5 shrink-0 rounded-full" />
                                <strong>Arsip Inaktif</strong> — Frekuensi penggunaan sudah rendah
                            </li>
                        </ul>
                    </div>
                </CardBox>

                <form onSubmit={submit} className="space-y-6">
                    <CardBox title="Identitas Arsip" subtitle="Informasi dasar arsip">
                        <div className="p-6">
                            <div className="grid grid-cols-1 gap-x-8 gap-y-5 lg:grid-cols-3">
                                <div className="space-y-2 lg:col-span-3">
                                    {label('Judul Arsip', true)}
                                    <input
                                        id="judul_arsip"
                                        type="text"
                                        value={formData.judul_arsip}
                                        onChange={(e) => updateField('judul_arsip', e.target.value)}
                                        className={inputClass(errors.judul_arsip)}
                                        placeholder="[tahau.bulan arsip]_[jenis dokumen]_[deskripsi] — Contoh: 2026.06_Surat Keputusan_SK PNS a.n. SARI"
                                    />
                                    {errorMsg(errors.judul_arsip)}
                                </div>
                                <div className="space-y-2">
                                    {label('Nomor Arsip', true)}
                                    <div className="relative">
                                        <input
                                            id="nomor_arsip"
                                            type="text"
                                            value={formData.nomor_arsip}
                                            readOnly
                                            className="border-input bg-muted w-full rounded-md border px-3 py-2.5 text-sm outline-hidden"
                                            placeholder="Otomatis"
                                        />
                                        {generating && (
                                            <span className="text-muted-foreground absolute inset-y-0 right-3 flex items-center text-xs">
                                                Memuat...
                                            </span>
                                        )}
                                    </div>
                                    {errorMsg(errors.nomor_arsip)}
                                </div>
                                <div className="space-y-2">
                                    {label('Klasifikasi', true)}
                                    <select
                                        id="selected_classification_id"
                                        value={formData.selected_classification_id}
                                        onChange={(e) => {
                                            const id = e.target.value;
                                            const c = classifications.find((cl) => cl.id.toString() === id);
                                            updateFields({ selected_classification_id: id, kode_klasifikasi: c?.kode_klasifikasi ?? '' });
                                        }}
                                        className={inputClass(errors.kode_klasifikasi)}
                                    >
                                        <option value="">Pilih klasifikasi</option>
                                        {classificationOptions}
                                    </select>
                                    {errorMsg(errors.kode_klasifikasi)}
                                </div>
                                <div className="space-y-2">
                                    {label('Tahun Arsip')}
                                    <input
                                        id="tahun"
                                        type="number"
                                        value={formData.tahun}
                                        onChange={(e) => updateField('tahun', e.target.value)}
                                        className={inputClass(errors.tahun)}
                                        placeholder="Contoh: 2024"
                                    />
                                    {errorMsg(errors.tahun)}
                                </div>
                                <div className="space-y-2 lg:col-span-3">
                                    {label('Uraian')}
                                    <textarea
                                        id="uraian"
                                        value={formData.uraian}
                                        onChange={(e) => updateField('uraian', e.target.value)}
                                        rows={3}
                                        className="form-control-textarea"
                                        placeholder="Deskripsikan isi arsip secara singkat"
                                    />
                                    {errorMsg(errors.uraian)}
                                </div>
                            </div>
                        </div>
                    </CardBox>

                    {formData.kode_klasifikasi && (
                        <CardBox title="Jadwal Retensi Arsip (JRA)" subtitle="Aturan penyimpanan berdasarkan klasifikasi yang dipilih">
                            <div className="p-6">
                                {matchingJra.length > 0 ? (
                                    <div className="space-y-3">
                                        {matchingJra.map((jra) => (
                                            <label
                                                key={jra.id}
                                                className={`flex cursor-pointer items-start gap-4 rounded-lg border p-4 transition-all ${formData.retention_schedule_id === String(jra.id) ? 'border-primary bg-lightprimary' : 'border-input hover:border-primary'}`}
                                            >
                                                <input
                                                    type="radio"
                                                    name="retention_schedule_id"
                                                    value={jra.id}
                                                    checked={formData.retention_schedule_id === String(jra.id)}
                                                    onChange={(e) => updateField('retention_schedule_id', e.target.value)}
                                                    className="accent-primary mt-1 size-4"
                                                />
                                                <div className="flex-1 space-y-2">
                                                    <p className="text-primary text-sm font-semibold">{jra.jenis_arsip}</p>
                                                    <div className="grid grid-cols-3 gap-3 text-xs">
                                                        <div className="bg-lightprimary rounded-lg p-2 text-center">
                                                            <p className="text-muted-foreground">Retensi Aktif</p>
                                                            <p className="text-primary text-sm font-bold">{jra.retensi_aktif_tahun} tahun</p>
                                                        </div>
                                                        <div className="bg-lightwarning rounded-lg p-2 text-center">
                                                            <p className="text-muted-foreground">Retensi Inaktif</p>
                                                            <p className="text-warning-emphasis text-sm font-bold">
                                                                {jra.retensi_inaktif_tahun} tahun
                                                            </p>
                                                        </div>
                                                        <div
                                                            className={`rounded-lg p-2 text-center ${jra.nasib_akhir === 'permanen' ? 'bg-lightinfo' : 'bg-lighterror'}`}
                                                        >
                                                            <p className="text-muted-foreground">Nasib Akhir</p>
                                                            <p
                                                                className={`text-sm font-bold ${jra.nasib_akhir === 'permanen' ? 'text-info-emphasis' : 'text-error-emphasis'}`}
                                                            >
                                                                {jra.nasib_akhir}
                                                            </p>
                                                        </div>
                                                    </div>
                                                    {jra.dasar_pertimbangan && (
                                                        <p className="text-muted-foreground mt-1 text-[10px] italic">
                                                            Dasar: {jra.dasar_pertimbangan}
                                                        </p>
                                                    )}
                                                </div>
                                            </label>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="border-muted-foreground/20 flex items-center gap-3 rounded-lg border border-dashed p-4">
                                        <ShieldCheck className="text-muted-foreground/40 size-5" />
                                        <p className="text-muted-foreground text-xs">
                                            Belum ada JRA untuk klasifikasi ini. Arsip tetap dapat disimpan tanpa JRA.
                                        </p>
                                    </div>
                                )}
                                {errorMsg(errors.retention_schedule_id)}
                            </div>
                        </CardBox>
                    )}

                    <CardBox title="Tipe Arsip" subtitle="Kategori arsip dinamis berdasarkan frekuensi penggunaan">
                        <div className="p-6">
                            {canSetStatus ? (
                                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                                    <label
                                        className={`flex cursor-pointer items-start gap-3 rounded-lg border p-5 transition-all ${formData.status === 'active' ? 'border-success bg-lightsuccess' : 'border-input hover:border-success'}`}
                                    >
                                        <input
                                            type="radio"
                                            name="status"
                                            value="active"
                                            checked={formData.status === 'active'}
                                            onChange={(e) => updateField('status', e.target.value)}
                                            className="accent-success mt-1 size-4"
                                        />
                                        <div>
                                            <p className="text-success-emphasis text-sm font-semibold">Arsip Aktif</p>
                                            <p className="text-muted-foreground mt-1 text-xs leading-relaxed">
                                                Arsip yang masih sering digunakan dalam kegiatan sehari-hari.
                                            </p>
                                        </div>
                                    </label>
                                    <label
                                        className={`flex cursor-pointer items-start gap-3 rounded-lg border p-5 transition-all ${formData.status === 'inactive' ? 'border-warning bg-lightwarning' : 'border-input hover:border-warning'}`}
                                    >
                                        <input
                                            type="radio"
                                            name="status"
                                            value="inactive"
                                            checked={formData.status === 'inactive'}
                                            onChange={(e) => updateField('status', e.target.value)}
                                            className="accent-warning mt-1 size-4"
                                        />
                                        <div>
                                            <p className="text-warning-emphasis text-sm font-semibold">Arsip Inaktif</p>
                                            <p className="text-muted-foreground mt-1 text-xs leading-relaxed">
                                                Arsip yang sudah jarang digunakan tetapi masih memiliki nilai guna.
                                            </p>
                                        </div>
                                    </label>
                                </div>
                            ) : (
                                <div className="border-muted-foreground/20 flex items-center gap-3 rounded-lg border border-dashed p-4">
                                    <FileText className="text-muted-foreground/40 size-5" />
                                    <div>
                                        <p className="text-sm font-medium">Arsip akan disimpan sebagai Konsep (Draft)</p>
                                        <p className="text-muted-foreground mt-0.5 text-xs">
                                            Arsip akan diverifikasi oleh Admin sebelum diaktifkan.
                                        </p>
                                    </div>
                                </div>
                            )}
                            {errorMsg(errors.status)}
                        </div>
                    </CardBox>

                    <CardBox title="Unit & Keamanan" subtitle="Informasi pengolah dan akses arsip">
                        <div className="p-6">
                            <div className="grid grid-cols-1 gap-x-8 gap-y-5 lg:grid-cols-2">
                                <div className="space-y-2">
                                    {label('Unit Pengolah', true)}
                                    {canChangeUnit ? (
                                        <select
                                            id="kode_unit"
                                            value={formData.kode_unit}
                                            onChange={(e) => updateField('kode_unit', e.target.value)}
                                            className={inputClass(errors.kode_unit)}
                                        >
                                            <option value="">Pilih unit</option>
                                            {unitOptions}
                                        </select>
                                    ) : (
                                        <div className="border-input bg-muted flex items-center rounded-md border px-3 py-2.5 text-sm">
                                            {units.find((u) => u.kode_unit === formData.kode_unit)?.nama_unit ?? '—'}
                                        </div>
                                    )}
                                    {errorMsg(errors.kode_unit)}
                                </div>
                                <div className="space-y-2">
                                    {label('Tingkat Keamanan', true)}
                                    <select
                                        id="security_level_id"
                                        value={formData.security_level_id}
                                        onChange={(e) => updateField('security_level_id', e.target.value)}
                                        className={inputClass(errors.security_level_id)}
                                    >
                                        <option value="">Pilih tingkat keamanan</option>
                                        {securityLevelOptions}
                                    </select>
                                    {errorMsg(errors.security_level_id)}
                                </div>
                            </div>
                        </div>
                    </CardBox>

                    <CardBox title="Lokasi & Jumlah" subtitle="Informasi tempat penyimpanan dan kuantitas arsip">
                        <div className="p-6">
                            <div className="grid grid-cols-1 gap-x-8 gap-y-5 lg:grid-cols-4">
                                <div className="space-y-2 lg:col-span-2">
                                    {label('Lokasi Penyimpanan')}
                                    <div className="flex items-start gap-2">
                                        <select
                                            id="storage_location_id"
                                            value={formData.storage_location_id}
                                            onChange={(e) => updateField('storage_location_id', e.target.value)}
                                            className={inputClass(errors.storage_location_id)}
                                        >
                                            <option value="">Pilih lokasi</option>
                                            {storageLocationOptions}
                                        </select>
                                        <Link
                                            href="/admin/storage-locations/create"
                                            className="bg-primary text-primary-foreground hover:bg-primary-emphasis inline-flex shrink-0 items-center gap-1.5 rounded-md px-3 py-2.5 text-xs font-medium transition-all"
                                        >
                                            + Baru
                                        </Link>
                                    </div>
                                    {errorMsg(errors.storage_location_id)}
                                </div>
                                <div className="space-y-2">
                                    {label('Jml')}
                                    <input
                                        id="jumlah_berkas"
                                        type="number"
                                        min={0}
                                        value={formData.jumlah_berkas}
                                        onChange={(e) => updateField('jumlah_berkas', e.target.value)}
                                        className={inputClass(errors.jumlah_berkas)}
                                        placeholder="0"
                                    />
                                    {errorMsg(errors.jumlah_berkas)}
                                </div>
                                <div className="space-y-2">
                                    {label('Satuan')}
                                    <select
                                        id="satuan"
                                        value={formData.satuan}
                                        onChange={(e) => updateField('satuan', e.target.value)}
                                        className={inputClass(errors.satuan)}
                                    >
                                        <option value="berkas">Berkas</option>
                                        <option value="dokumen">Dokumen</option>
                                        <option value="foto">Foto</option>
                                        <option value="buku">Buku</option>
                                        <option value="map">Map</option>
                                        <option value="gulungan">Gulungan</option>
                                        <option value="bendel">Bendel</option>
                                        <option value="eksemplar">Eksemplar</option>
                                        <option value="lembar">Lembar</option>
                                    </select>
                                    {errorMsg(errors.satuan)}
                                </div>
                            </div>
                        </div>
                    </CardBox>

                    <CardBox title="File Terlampir" subtitle="Lampirkan file arsip (opsional)">
                        <div className="p-6">
                            <div className="space-y-3">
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
                                {errorMsg(errors.files) || errorMsg(errors['files.0'])}
                            </div>
                        </div>
                    </CardBox>

                    <CardBox title="Keterangan" subtitle="Informasi tambahan">
                        <div className="p-6">
                            <div className="space-y-2">
                                {label('Keterangan')}
                                <textarea
                                    id="keterangan"
                                    value={formData.keterangan}
                                    onChange={(e) => updateField('keterangan', e.target.value)}
                                    rows={3}
                                    className="form-control-textarea"
                                    placeholder="Keterangan tambahan (opsional)"
                                />
                                {errorMsg(errors.keterangan)}
                            </div>
                        </div>
                    </CardBox>

                    {canCreateVital && (
                        <CardBox title="Registrasi Arsip Vital" subtitle="Lanjutkan ke pendaftaran Arsip Vital setelah simpan">
                            <div className="p-6">
                                <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-input p-4 transition-all hover:border-primary has-[:checked]:border-primary has-[:checked]:bg-lightprimary">
                                    <input
                                        type="checkbox"
                                        name="register_as_vital"
                                        checked={formData.register_as_vital === '1'}
                                        onChange={(e) => updateField('register_as_vital', e.target.checked ? '1' : '')}
                                        className="accent-primary mt-1 size-4"
                                    />
                                    <div>
                                        <p className="text-sm font-medium">Daftarkan sebagai Arsip Vital</p>
                                        <p className="text-muted-foreground mt-0.5 text-xs leading-relaxed">
                                            Setelah arsip tersimpan, Anda akan diarahkan ke form registrasi Arsip Vital
                                            untuk melengkapi data sesuai KMA 609 Tahun 2024.
                                        </p>
                                    </div>
                                </label>
                            </div>
                        </CardBox>
                    )}

                    <div className="flex items-center gap-3">
                        <button
                            type="submit"
                            disabled={processing}
                            className="bg-primary text-primary-foreground hover:bg-primary-emphasis inline-flex items-center gap-2 rounded-md px-6 py-2.5 text-sm font-medium transition-all disabled:opacity-50"
                        >
                            <Save className="size-4" />
                            {processing ? 'Menyimpan...' : 'Simpan Arsip'}
                        </button>
                        <Link
                            href="/admin/archives"
                            className="hover:bg-lightprimary text-primary inline-flex items-center gap-2 rounded-md px-5 py-2.5 text-sm font-medium transition-all"
                        >
                            Batal
                        </Link>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}
