import FlashMessages from '@/components/flash-messages';
import SearchableSelect from '@/components/ui/searchable-select';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { ArrowLeft, Clock, Download, Eye, FileArchive, Save, ShieldCheck, Trash2, Upload } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Arsip', href: '/admin/archives' },
    { title: 'Daftar Arsip', href: '/admin/archives' },
    { title: 'Edit', href: '' },
];

interface Classification {
    id: number;
    kode_klasifikasi: string;
    nama_klasifikasi: string;
}

interface SecurityLevel {
    id: number;
    nama_tingkat: string;
}

interface Unit {
    kode_unit: string;
    nama_unit: string;
}

interface ArchiveFile {
    id: number;
    nama_file: string;
    original_name: string;
    mime_type: string;
    file_size: number;
}

interface StorageLocation {
    id: number;
    ruang: string;
    rak: string | null;
    box: string | null;
    jenis_lokasi: string;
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

interface ArchiveData {
    id: number;
    berkas_id?: number | null;
    nomor_arsip: string;
    judul_arsip: string;
    uraian: string | null;
    kode_klasifikasi: string;
    kode_unit: string;
    security_level_id: number;
    status: string;
    tahun: string;
    jumlah_berkas: number;
    satuan: string;
    keterangan: string | null;
    storage_location_id?: number | null;
    retention_schedule_id?: number | null;
    files?: ArchiveFile[];
}

export default function ArchivesEdit({
    archive,
    classifications,
    securityLevels,
    units,
    storageLocations,
    retentionSchedules,
}: {
    archive: ArchiveData;
    classifications: Classification[];
    securityLevels: SecurityLevel[];
    units: Unit[];
    storageLocations: StorageLocation[];
    retentionSchedules: RetentionSchedule[];
}) {
    const { props } = usePage();
    const flash = props.flash as Record<string, string> | undefined;
    const permissions = (props.auth as { permissions?: string[] } | undefined)?.permissions ?? [];
    const canUploadFile = permissions.includes('archive_files.upload');
    const canDeleteFile = permissions.includes('archive_files.delete');
    const initialClassification = classifications.find((c) => c.kode_klasifikasi === archive.kode_klasifikasi);

    const { data, setData, put, processing, errors } = useForm({
        nomor_arsip: archive.nomor_arsip,
        judul_arsip: archive.judul_arsip,
        uraian: archive.uraian ?? '',
        kode_klasifikasi: archive.kode_klasifikasi,
        kode_unit: archive.kode_unit,
        security_level_id: String(archive.security_level_id),
        status: archive.status,
        tahun: archive.tahun?.toString() ?? '',
        storage_location_id: archive.storage_location_id?.toString() ?? '',
        retention_schedule_id: archive.retention_schedule_id?.toString() ?? '',
        jumlah_berkas: archive.jumlah_berkas?.toString() ?? '',
        satuan: archive.satuan ?? 'berkas',
        keterangan: archive.keterangan ?? '',
        selected_classification_id: initialClassification?.id.toString() ?? '',
    });

    const currentLocationName = storageLocations.find((loc) => String(loc.id) === data.storage_location_id)?.display_name;
    const locationLockedByBerkas = Boolean(archive.berkas_id && archive.storage_location_id);
    const statusLockedByBerkas = Boolean(archive.berkas_id);

    const [uploading, setUploading] = useState(false);
    const [deleteTarget, setDeleteTarget] = useState<number | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0];
        if (!file) return;
        setUploading(true);
        try {
            const fd = new FormData();
            fd.append('file', file);
            const xsrf = document.cookie.match(/XSRF-TOKEN=([^;]+)/);
            const headers: Record<string, string> = {
                Accept: 'application/json',
                'X-Requested-With': 'XMLHttpRequest',
            };
            if (xsrf) headers['X-XSRF-TOKEN'] = decodeURIComponent(xsrf[1]);
            const res = await fetch(`/admin/archives/${archive.id}/upload`, {
                method: 'POST',
                headers,
                body: fd,
                credentials: 'same-origin',
            });
            if (res.ok) window.location.reload();
        } catch {
            window.location.reload();
        }
    }

    function handleDownload(fileId: number) {
        window.open(`/admin/archive-files/${fileId}/download`, '_blank');
    }

    async function handleDeleteFile(fileId: number) {
        setDeleteTarget(null);
        try {
            const xsrf = document.cookie.match(/XSRF-TOKEN=([^;]+)/);
            const headers: Record<string, string> = {
                Accept: 'application/json',
                'X-Requested-With': 'XMLHttpRequest',
            };
            if (xsrf) headers['X-XSRF-TOKEN'] = decodeURIComponent(xsrf[1]);
            const res = await fetch(`/admin/archive-files/${fileId}`, {
                method: 'DELETE',
                headers,
                credentials: 'same-origin',
            });
            if (res.ok) window.location.reload();
        } catch {
            window.location.reload();
        }
    }

    const matchingJra = useMemo(
        () => retentionSchedules.filter((rs) => rs.kode_klasifikasi === data.kode_klasifikasi),
        [retentionSchedules, data.kode_klasifikasi],
    );

    const searchableClassificationOptions = useMemo(
        () =>
            classifications.map((c) => ({
                value: c.id.toString(),
                label: `${c.kode_klasifikasi} - ${c.nama_klasifikasi}`,
            })),
        [classifications],
    );

    const unitOptions = useMemo(
        () =>
            units.map((u) => (
                <option key={u.kode_unit} value={u.kode_unit}>
                    {u.nama_unit}
                </option>
            )),
        [units],
    );

    const securityLevelOptions = useMemo(
        () =>
            securityLevels.map((s) => (
                <option key={s.id} value={s.id}>
                    {s.nama_tingkat}
                </option>
            )),
        [securityLevels],
    );

    const availableLocations = useMemo(
        () => storageLocations.filter((loc) => !['active', 'inactive'].includes(data.status) || loc.jenis_lokasi === data.status),
        [storageLocations, data.status],
    );

    const storageLocationOptions = useMemo(
        () =>
            availableLocations.map((loc) => (
                <option key={loc.id} value={loc.id}>
                    {loc.display_name} — {loc.jenis_lokasi === 'inactive' ? 'Inaktif' : 'Aktif'}
                </option>
            )),
        [availableLocations],
    );

    function changeStatus(status: string) {
        setData('status', status);
        if (!locationLockedByBerkas) {
            setData('storage_location_id', '');
        }
    }

    useEffect(() => {
        if (matchingJra.length === 1 && data.retention_schedule_id !== String(matchingJra[0].id)) {
            setData('retention_schedule_id', String(matchingJra[0].id));
        }
    }, [data.kode_klasifikasi, matchingJra, data.retention_schedule_id, setData]);

    // Status aktif/inaktif mengikuti masa retensi aktif JRA (sama dengan RetentionSchedule::statusForYear).
    useEffect(() => {
        if (statusLockedByBerkas || !['active', 'inactive'].includes(data.status)) return;

        const jra = retentionSchedules.find((rs) => String(rs.id) === data.retention_schedule_id);
        const tahun = parseInt(data.tahun, 10);
        if (!jra || !tahun) return;

        const autoStatus = new Date().getFullYear() >= tahun + jra.retensi_aktif_tahun ? 'inactive' : 'active';
        if (data.status !== autoStatus) changeStatus(autoStatus);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [data.retention_schedule_id, data.tahun, retentionSchedules, statusLockedByBerkas]);

    function submit(e: React.FormEvent) {
        e.preventDefault();
        put(`/admin/archives/${archive.id}`);
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Edit Arsip" />
            <div className="flex h-full flex-1 flex-col gap-6 rounded-xl p-4">
                <div className="flex items-center gap-4">
                    <Link
                        href="/admin/archives"
                        className="hover:bg-muted text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-all"
                    >
                        <ArrowLeft className="size-4" />
                        Kembali
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">Edit Arsip</h1>
                        <p className="text-muted-foreground mt-0.5 text-sm">{archive.judul_arsip}</p>
                    </div>
                </div>

                <FlashMessages success={flash?.success} error={flash?.error} />

                <div className="w-full">
                    <div className="glass-strong mb-6 rounded-xl border-l-4 border-l-blue-500 bg-blue-50/50 p-4 dark:bg-blue-950/20">
                        <h3 className="mb-2 text-sm font-semibold text-blue-800 dark:text-blue-300">Klasifikasi Arsip — KMA 808/2024</h3>
                        <ul className="space-y-1.5 text-xs text-blue-700 dark:text-blue-400">
                            <li className="flex items-start gap-2">
                                <span className="mt-1 inline-block size-1.5 shrink-0 rounded-full bg-blue-500" />
                                <strong>Arsip Dinamis</strong> — Arsip yang masih dipergunakan langsung dalam kegiatan pencipta arsip
                            </li>
                            <li className="flex items-start gap-2 pl-4">
                                <span className="mt-1 inline-block size-1.5 shrink-0 rounded-full bg-green-500" />
                                <strong>Arsip Aktif</strong> — Frekuensi penggunaan tinggi dan/atau terus-menerus
                            </li>
                            <li className="flex items-start gap-2 pl-4">
                                <span className="mt-1 inline-block size-1.5 shrink-0 rounded-full bg-amber-500" />
                                <strong>Arsip Inaktif</strong> — Frekuensi penggunaan sudah rendah
                            </li>
                        </ul>
                    </div>

                    <form onSubmit={submit} className="glass-strong space-y-10 rounded-xl p-8">
                        {/* Identitas Arsip */}
                        <div>
                            <div className="mb-6 flex items-center gap-3">
                                <div className="bg-primary/10 flex size-10 items-center justify-center rounded-lg">
                                    <FileArchive className="text-primary size-5" />
                                </div>
                                <div>
                                    <p className="text-sm font-semibold">Identitas Arsip</p>
                                    <p className="text-muted-foreground text-xs">Informasi dasar arsip</p>
                                </div>
                            </div>
                            <div className="grid grid-cols-1 gap-x-8 gap-y-5 lg:grid-cols-3">
                                <div className="space-y-2 lg:col-span-3">
                                    <label htmlFor="judul_arsip" className="text-sm font-medium">
                                        Judul Arsip <span className="text-destructive">*</span>
                                    </label>
                                    <input
                                        id="judul_arsip"
                                        type="text"
                                        value={data.judul_arsip}
                                        onChange={(e) => setData('judul_arsip', e.target.value)}
                                        className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex h-10 w-full rounded-lg border px-3 py-2 text-sm transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                        placeholder="[tahau.bulan arsip]_[jenis dokumen]_[deskripsi] — Contoh: 2026.06_Surat Keputusan_SK PNS a.n. SARI"
                                    />
                                    {errors.judul_arsip && (
                                        <p className="flex items-center gap-1 text-xs text-red-500">
                                            <span className="inline-block size-1 rounded-full bg-red-500" />
                                            {errors.judul_arsip}
                                        </p>
                                    )}
                                </div>
                                <div className="space-y-2">
                                    <label htmlFor="nomor_arsip" className="text-sm font-medium">
                                        Nomor Arsip <span className="text-destructive">*</span>
                                    </label>
                                    <input
                                        id="nomor_arsip"
                                        type="text"
                                        value={data.nomor_arsip}
                                        onChange={(e) => setData('nomor_arsip', e.target.value)}
                                        className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex h-10 w-full rounded-lg border px-3 py-2 text-sm transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                        placeholder="Masukkan Nomor Dokumen / Nomor Arsip"
                                    />
                                    {errors.nomor_arsip && (
                                        <p className="flex items-center gap-1 text-xs text-red-500">
                                            <span className="inline-block size-1 rounded-full bg-red-500" />
                                            {errors.nomor_arsip}
                                        </p>
                                    )}
                                </div>
                                <div className="space-y-2">
                                    <label htmlFor="selected_classification_id" className="text-sm font-medium">
                                        Klasifikasi <span className="text-destructive">*</span>
                                    </label>
                                    <SearchableSelect
                                        options={searchableClassificationOptions}
                                        value={data.selected_classification_id}
                                        onChange={(id) => {
                                            const c = classifications.find((cl) => cl.id.toString() === id);
                                            setData((d) => ({
                                                ...d,
                                                selected_classification_id: id,
                                                kode_klasifikasi: c?.kode_klasifikasi ?? '',
                                            }));
                                        }}
                                        placeholder="Cari kode atau nama klasifikasi..."
                                        inputClassName="border-input bg-background ring-offset-background focus-visible:ring-ring flex h-10 w-full rounded-lg border px-3 py-2 text-sm transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                        error={errors.kode_klasifikasi}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label htmlFor="tahun" className="text-sm font-medium">
                                        Tahun Arsip
                                    </label>
                                    <input
                                        id="tahun"
                                        type="number"
                                        value={data.tahun}
                                        onChange={(e) => setData('tahun', e.target.value)}
                                        className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex h-10 w-full rounded-lg border px-3 py-2 text-sm transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                        placeholder="Contoh: 2024"
                                    />
                                    {errors.tahun && (
                                        <p className="flex items-center gap-1 text-xs text-red-500">
                                            <span className="inline-block size-1 rounded-full bg-red-500" />
                                            {errors.tahun}
                                        </p>
                                    )}
                                </div>
                                <div className="space-y-2 lg:col-span-3">
                                    <label htmlFor="uraian" className="text-sm font-medium">
                                        Uraian
                                    </label>
                                    <textarea
                                        id="uraian"
                                        value={data.uraian}
                                        onChange={(e) => setData('uraian', e.target.value)}
                                        rows={3}
                                        className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex w-full rounded-lg border px-3 py-2 text-sm transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                        placeholder="Deskripsikan isi arsip secara singkat"
                                    />
                                    {errors.uraian && (
                                        <p className="flex items-center gap-1 text-xs text-red-500">
                                            <span className="inline-block size-1 rounded-full bg-red-500" />
                                            {errors.uraian}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Unit & Keamanan */}
                        <div>
                            <div className="mb-6 flex items-center gap-3">
                                <div className="bg-primary/10 flex size-10 items-center justify-center rounded-lg">
                                    <FileArchive className="text-primary size-5" />
                                </div>
                                <div>
                                    <p className="text-sm font-semibold">Unit & Keamanan</p>
                                    <p className="text-muted-foreground text-xs">Informasi pengolah dan akses arsip</p>
                                </div>
                            </div>
                            <div className="grid grid-cols-1 gap-x-8 gap-y-5 lg:grid-cols-2">
                                <div className="space-y-2">
                                    <label htmlFor="kode_unit" className="text-sm font-medium">
                                        Unit Pengolah <span className="text-destructive">*</span>
                                    </label>
                                    <select
                                        id="kode_unit"
                                        value={data.kode_unit}
                                        onChange={(e) => setData('kode_unit', e.target.value)}
                                        className="border-input bg-background ring-offset-background focus-visible:ring-ring flex h-10 w-full rounded-lg border px-3 py-2 text-sm transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                    >
                                        <option value="">Pilih unit</option>
                                        {unitOptions}
                                    </select>
                                    {errors.kode_unit && (
                                        <p className="flex items-center gap-1 text-xs text-red-500">
                                            <span className="inline-block size-1 rounded-full bg-red-500" />
                                            {errors.kode_unit}
                                        </p>
                                    )}
                                </div>
                                <div className="space-y-2">
                                    <label htmlFor="security_level_id" className="text-sm font-medium">
                                        Tingkat Keamanan <span className="text-destructive">*</span>
                                    </label>
                                    <select
                                        id="security_level_id"
                                        value={data.security_level_id}
                                        onChange={(e) => setData('security_level_id', e.target.value)}
                                        className="border-input bg-background ring-offset-background focus-visible:ring-ring flex h-10 w-full rounded-lg border px-3 py-2 text-sm transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                    >
                                        <option value="">Pilih tingkat keamanan</option>
                                        {securityLevelOptions}
                                    </select>
                                    {errors.security_level_id && (
                                        <p className="flex items-center gap-1 text-xs text-red-500">
                                            <span className="inline-block size-1 rounded-full bg-red-500" />
                                            {errors.security_level_id}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Jadwal Retensi Arsip (JRA) */}
                        {data.kode_klasifikasi && (
                            <div>
                                <div className="mb-6 flex items-center gap-3">
                                    <div className="bg-primary/10 flex size-10 items-center justify-center rounded-lg">
                                        <Clock className="text-primary size-5" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-semibold">Jadwal Retensi Arsip (JRA)</p>
                                        <p className="text-muted-foreground text-xs">Aturan penyimpanan berdasarkan klasifikasi yang dipilih</p>
                                    </div>
                                </div>
                                {matchingJra.length > 0 ? (
                                    <div className="space-y-3">
                                        {matchingJra.map((jra) => (
                                            <label
                                                key={jra.id}
                                                className={`flex cursor-pointer items-start gap-4 rounded-xl border p-4 transition-all ${data.retention_schedule_id === String(jra.id) ? 'border-blue-500 bg-blue-50 shadow-sm dark:bg-blue-950/20' : 'border-input hover:border-blue-300 hover:bg-blue-50/30 dark:hover:bg-blue-950/10'}`}
                                            >
                                                <input
                                                    type="radio"
                                                    name="retention_schedule_id"
                                                    value={jra.id}
                                                    checked={data.retention_schedule_id === String(jra.id)}
                                                    onChange={(e) => setData('retention_schedule_id', e.target.value)}
                                                    className="mt-1 size-4 accent-blue-600"
                                                />
                                                <div className="flex-1 space-y-2">
                                                    <p className="text-sm font-semibold text-blue-700 dark:text-blue-400">{jra.jenis_arsip}</p>
                                                    <div className="grid grid-cols-3 gap-3 text-xs">
                                                        <div className="rounded-lg bg-blue-100/50 p-2 text-center dark:bg-blue-900/20">
                                                            <p className="text-muted-foreground">Retensi Aktif</p>
                                                            <p className="text-sm font-bold text-blue-700 dark:text-blue-400">
                                                                {jra.retensi_aktif_tahun} tahun
                                                            </p>
                                                        </div>
                                                        <div className="rounded-lg bg-amber-100/50 p-2 text-center dark:bg-amber-900/20">
                                                            <p className="text-muted-foreground">Retensi Inaktif</p>
                                                            <p className="text-sm font-bold text-amber-700 dark:text-amber-400">
                                                                {jra.retensi_inaktif_tahun} tahun
                                                            </p>
                                                        </div>
                                                        <div
                                                            className={`rounded-lg p-2 text-center ${jra.nasib_akhir === 'permanen' ? 'bg-purple-100/50 dark:bg-purple-900/20' : 'bg-red-100/50 dark:bg-red-900/20'}`}
                                                        >
                                                            <p className="text-muted-foreground">Nasib Akhir</p>
                                                            <p
                                                                className={`text-sm font-bold ${jra.nasib_akhir === 'permanen' ? 'text-purple-700 dark:text-purple-400' : 'text-red-700 dark:text-red-400'}`}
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
                                    <div className="border-muted-foreground/20 flex items-center gap-3 rounded-xl border border-dashed p-4">
                                        <ShieldCheck className="text-muted-foreground/40 size-5" />
                                        <p className="text-muted-foreground text-xs">
                                            Belum ada JRA untuk klasifikasi ini. Arsip tetap dapat disimpan tanpa JRA.
                                        </p>
                                    </div>
                                )}
                                {errors.retention_schedule_id && (
                                    <p className="mt-2 flex items-center gap-1 text-xs text-red-500">
                                        <span className="inline-block size-1 rounded-full bg-red-500" />
                                        {errors.retention_schedule_id}
                                    </p>
                                )}
                            </div>
                        )}

                        {/* Status Arsip */}
                        <div>
                            <div className="mb-6 flex items-center gap-3">
                                <div className="bg-primary/10 flex size-10 items-center justify-center rounded-lg">
                                    <FileArchive className="text-primary size-5" />
                                </div>
                                <div>
                                    <p className="text-sm font-semibold">Status Arsip</p>
                                    <p className="text-muted-foreground text-xs">
                                        {statusLockedByBerkas ? 'Status mengikuti berkas induk.' : 'Ubah status sesuai kondisi terkini arsip'}
                                    </p>
                                </div>
                            </div>
                            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                                <label
                                    className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-all ${data.status === 'draft' ? 'border-gray-400 bg-gray-50 shadow-sm dark:bg-gray-900/20' : 'border-input hover:border-gray-300 hover:bg-gray-50/30'}`}
                                >
                                    <input
                                        type="radio"
                                        name="status"
                                        value="draft"
                                        checked={data.status === 'draft'}
                                        disabled={statusLockedByBerkas}
                                        onChange={(e) => changeStatus(e.target.value)}
                                        className="mt-1 size-4 accent-gray-600"
                                    />
                                    <div>
                                        <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">Konsep (Draft)</p>
                                        <p className="text-muted-foreground mt-0.5 text-xs">Arsip baru, masih dalam proses pengisian</p>
                                    </div>
                                </label>
                                <label
                                    className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-all ${data.status === 'active' ? 'border-green-500 bg-green-50 shadow-sm dark:bg-green-950/20' : 'border-input hover:border-green-300 hover:bg-green-50/30'}`}
                                >
                                    <input
                                        type="radio"
                                        name="status"
                                        value="active"
                                        checked={data.status === 'active'}
                                        disabled={statusLockedByBerkas}
                                        onChange={(e) => changeStatus(e.target.value)}
                                        className="mt-1 size-4 accent-green-600"
                                    />
                                    <div>
                                        <p className="text-sm font-semibold text-green-700 dark:text-green-400">Arsip Aktif</p>
                                        <p className="text-muted-foreground mt-0.5 text-xs">Frekuensi penggunaan tinggi, disimpan di unit pengolah</p>
                                    </div>
                                </label>
                                <label
                                    className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-all ${data.status === 'inactive' ? 'border-amber-500 bg-amber-50 shadow-sm dark:bg-amber-950/20' : 'border-input hover:border-amber-300 hover:bg-amber-50/30'}`}
                                >
                                    <input
                                        type="radio"
                                        name="status"
                                        value="inactive"
                                        checked={data.status === 'inactive'}
                                        disabled={statusLockedByBerkas}
                                        onChange={(e) => changeStatus(e.target.value)}
                                        className="mt-1 size-4 accent-amber-600"
                                    />
                                    <div>
                                        <p className="text-sm font-semibold text-amber-700 dark:text-amber-400">Arsip Inaktif</p>
                                        <p className="text-muted-foreground mt-0.5 text-xs">Frekuensi penggunaan rendah, disimpan di sentral arsip</p>
                                    </div>
                                </label>
                                {errors.status && (
                                    <p className="flex items-center gap-1 text-xs text-red-500 lg:col-span-3">
                                        <span className="inline-block size-1 rounded-full bg-red-500" />
                                        {errors.status}
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Lokasi & Jumlah */}
                        <div>
                            <div className="mb-6 flex items-center gap-3">
                                <div className="bg-primary/10 flex size-10 items-center justify-center rounded-lg">
                                    <FileArchive className="text-primary size-5" />
                                </div>
                                <div>
                                    <p className="text-sm font-semibold">Lokasi & Jumlah</p>
                                    <p className="text-muted-foreground text-xs">Informasi tempat penyimpanan dan kuantitas arsip</p>
                                </div>
                            </div>
                            <div className="grid grid-cols-1 gap-x-8 gap-y-5 lg:grid-cols-4">
                                <div className="space-y-2 lg:col-span-2">
                                    <label htmlFor="storage_location_id" className="text-sm font-medium">
                                        Lokasi Penyimpanan <span className="text-error">*</span>
                                    </label>
                                    {locationLockedByBerkas ? (
                                        <div className="border-input bg-muted/30 rounded-lg border px-3 py-2">
                                            <p className="text-sm">{currentLocationName ?? '-'}</p>
                                            <p className="text-muted-foreground text-[11px]">Lokasi mengikuti berkas. Ubah dari halaman berkas.</p>
                                        </div>
                                    ) : (
                                        <>
                                            <div className="flex items-start gap-2">
                                                <select
                                                    id="storage_location_id"
                                                    value={data.storage_location_id}
                                                    onChange={(e) => setData('storage_location_id', e.target.value)}
                                                    className="border-input bg-background ring-offset-background focus-visible:ring-ring flex h-10 w-full rounded-lg border px-3 py-2 text-sm transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                                    required
                                                >
                                                    <option value="">Pilih lokasi</option>
                                                    {storageLocationOptions}
                                                </select>
                                                <Link
                                                    href="/admin/storage-locations/create"
                                                    className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition-all active:scale-95"
                                                >
                                                    + Baru
                                                </Link>
                                            </div>
                                            {errors.storage_location_id && (
                                                <p className="flex items-center gap-1 text-xs text-red-500">
                                                    <span className="inline-block size-1 rounded-full bg-red-500" />
                                                    {errors.storage_location_id}
                                                </p>
                                            )}
                                        </>
                                    )}
                                </div>
                                <div className="space-y-2">
                                    <label htmlFor="jumlah_berkas" className="text-sm font-medium">
                                        Jumlah <span className="text-error">*</span>
                                    </label>
                                    <input
                                        id="jumlah_berkas"
                                        type="number"
                                        min={1}
                                        value={data.jumlah_berkas}
                                        onChange={(e) => setData('jumlah_berkas', e.target.value)}
                                        className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex h-10 w-full rounded-lg border px-3 py-2 text-sm transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                        placeholder="1"
                                        required
                                    />
                                    {errors.jumlah_berkas && (
                                        <p className="flex items-center gap-1 text-xs text-red-500">
                                            <span className="inline-block size-1 rounded-full bg-red-500" />
                                            {errors.jumlah_berkas}
                                        </p>
                                    )}
                                </div>
                                <div className="space-y-2">
                                    <label htmlFor="satuan" className="text-sm font-medium">
                                        Satuan <span className="text-error">*</span>
                                    </label>
                                    <select
                                        id="satuan"
                                        value={data.satuan}
                                        onChange={(e) => setData('satuan', e.target.value)}
                                        className="border-input bg-background ring-offset-background focus-visible:ring-ring flex h-10 w-full rounded-lg border px-3 py-2 text-sm transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                        required
                                    >
                                        <option value="">Pilih satuan</option>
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
                                    {errors.satuan && (
                                        <p className="flex items-center gap-1 text-xs text-red-500">
                                            <span className="inline-block size-1 rounded-full bg-red-500" />
                                            {errors.satuan}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Keterangan */}
                        <div>
                            <div className="mb-6 flex items-center gap-3">
                                <div className="bg-primary/10 flex size-10 items-center justify-center rounded-lg">
                                    <FileArchive className="text-primary size-5" />
                                </div>
                                <div>
                                    <p className="text-sm font-semibold">Keterangan</p>
                                    <p className="text-muted-foreground text-xs">Informasi tambahan</p>
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label htmlFor="keterangan" className="text-sm font-medium">
                                    Keterangan
                                </label>
                                <textarea
                                    id="keterangan"
                                    value={data.keterangan}
                                    onChange={(e) => setData('keterangan', e.target.value)}
                                    rows={3}
                                    className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex w-full rounded-lg border px-3 py-2 text-sm transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                    placeholder="Keterangan tambahan (opsional)"
                                />
                                {errors.keterangan && (
                                    <p className="flex items-center gap-1 text-xs text-red-500">
                                        <span className="inline-block size-1 rounded-full bg-red-500" />
                                        {errors.keterangan}
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* File Terlampir */}
                        <div>
                            <div className="mb-6 flex items-center gap-3">
                                <div className="bg-primary/10 flex size-10 items-center justify-center rounded-lg">
                                    <FileArchive className="text-primary size-5" />
                                </div>
                                <div>
                                    <p className="text-sm font-semibold">File Terlampir</p>
                                    <p className="text-muted-foreground text-xs">Lampirkan atau kelola file arsip</p>
                                </div>
                            </div>
                            <div className="space-y-3">
                                {archive.files && archive.files.length > 0 ? (
                                    <div className="space-y-2">
                                        {archive.files.map((file) => (
                                            <div key={file.id} className="bg-muted flex items-center gap-3 rounded-lg px-4 py-2.5">
                                                <div className="min-w-0 flex-1">
                                                    <p className="truncate text-sm font-medium">{file.original_name}</p>
                                                    <p className="text-muted-foreground text-xs">
                                                        {file.mime_type} — {(file.file_size / 1024).toFixed(1)} KB
                                                    </p>
                                                </div>
                                                <button
                                                    onClick={() => window.open(`/admin/archive-files/${file.id}/view`, '_blank')}
                                                    className="text-muted-foreground hover:text-primary inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-colors"
                                                    title="Lihat"
                                                >
                                                    <Eye className="size-4" />
                                                </button>
                                                <button
                                                    onClick={() => handleDownload(file.id)}
                                                    className="text-muted-foreground hover:text-primary inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-colors"
                                                    title="Download"
                                                >
                                                    <Download className="size-4" />
                                                </button>
                                                {canDeleteFile && (
                                                    <button
                                                        onClick={() => setDeleteTarget(file.id)}
                                                        className="text-muted-foreground hover:text-error inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-colors"
                                                        title="Hapus"
                                                    >
                                                        <Trash2 className="size-4" />
                                                    </button>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="border-muted-foreground/20 flex items-center gap-3 rounded-xl border border-dashed p-4">
                                        <Upload className="text-muted-foreground/40 size-5" />
                                        <p className="text-muted-foreground text-xs">Belum ada file terlampir</p>
                                    </div>
                                )}

                                {canUploadFile && (
                                    <div className="flex items-center gap-3">
                                        <input
                                            ref={fileInputRef}
                                            type="file"
                                            onChange={handleUpload}
                                            disabled={uploading}
                                            className="text-muted-foreground file:bg-lightprimary file:text-primary hover:file:bg-primary hover:file:text-primary-foreground block w-full text-sm file:mr-3 file:rounded-md file:border-0 file:px-3 file:py-1.5 file:text-sm file:font-medium"
                                        />
                                        {uploading && <span className="text-muted-foreground shrink-0 text-sm">Mengunggah...</span>}
                                        {!uploading && <Upload className="text-muted-foreground size-4 shrink-0" />}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Delete Confirmation */}
                        {deleteTarget !== null && (
                            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
                                <div className="bg-card mx-4 w-full max-w-sm rounded-xl p-6 shadow-lg">
                                    <p className="text-sm font-medium">Hapus file ini?</p>
                                    <p className="text-muted-foreground mt-1 text-xs">Tindakan ini tidak dapat dibatalkan.</p>
                                    <div className="mt-4 flex justify-end gap-2">
                                        <button
                                            onClick={() => setDeleteTarget(null)}
                                            className="hover:bg-muted text-muted-foreground inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all"
                                        >
                                            Batal
                                        </button>
                                        <button
                                            onClick={() => handleDeleteFile(deleteTarget)}
                                            className="bg-error hover:bg-error/90 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-white transition-all"
                                        >
                                            Hapus
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Actions */}
                        <div className="flex items-center gap-3 border-t pt-6">
                            <button
                                type="submit"
                                disabled={processing}
                                className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-2 rounded-lg px-6 py-2.5 text-sm font-medium transition-all active:scale-95 disabled:opacity-50 disabled:active:scale-100"
                            >
                                <Save className="size-4" />
                                {processing ? 'Menyimpan...' : 'Perbarui Arsip'}
                            </button>
                            <Link
                                href="/admin/archives"
                                className="hover:bg-muted text-muted-foreground hover:text-foreground inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-medium transition-all"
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
