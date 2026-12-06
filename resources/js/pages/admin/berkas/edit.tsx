import FlashMessages from '@/components/flash-messages';
import CardBox from '@/components/shared/CardBox';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Icon } from '@iconify/react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { useMemo } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Arsip Dinamis', href: '/admin/berkas' },
    { title: 'Daftar Berkas', href: '/admin/berkas' },
    { title: 'Edit', href: '#' },
];

interface Berkas {
    id: number;
    kode_klasifikasi: string;
    nama_berkas: string;
    tahun: number;
    kode_unit: string;
    security_level_id: number;
    storage_location_id: number | null;
    retention_schedule_id: number | null;
    nomor_map: string | null;
    kategori_arsip: string;
    status: string;
    keterangan: string | null;
}

interface Option {
    kode_klasifikasi?: string;
    nama_klasifikasi?: string;
    id?: number;
    nama_tingkat?: string;
    kode_unit?: string;
    nama_unit?: string;
    display_name?: string;
    jenis_lokasi?: string;
    jenis_arsip?: string;
    retensi_aktif_tahun?: number;
    retensi_inaktif_tahun?: number;
    nasib_akhir?: string;
}

export default function BerkasEdit({
    berkas,
    classifications,
    securityLevels,
    units,
    storageLocations,
    retentionSchedules,
    canChangeUnit,
    hasItems,
}: {
    berkas: Berkas;
    classifications: Option[];
    securityLevels: Option[];
    units: Option[];
    storageLocations: Option[];
    retentionSchedules: Option[];
    userUnit: string | null;
    canChangeUnit: boolean;
    hasItems: boolean;
}) {
    const { props } = usePage();
    const flash = props.flash as Record<string, string> | undefined;

    const { data, setData, put, processing, errors } = useForm({
        kode_klasifikasi: berkas.kode_klasifikasi,
        nama_berkas: berkas.nama_berkas,
        tahun: String(berkas.tahun),
        kode_unit: berkas.kode_unit,
        security_level_id: String(berkas.security_level_id),
        storage_location_id: berkas.storage_location_id ? String(berkas.storage_location_id) : '',
        retention_schedule_id: berkas.retention_schedule_id ? String(berkas.retention_schedule_id) : '',
        nomor_map: berkas.nomor_map ?? '',
        kategori_arsip: berkas.kategori_arsip,
        status: berkas.status,
        keterangan: berkas.keterangan ?? '',
    });

    const matchingJra = useMemo(
        () => retentionSchedules.filter((rs) => rs.kode_klasifikasi === data.kode_klasifikasi),
        [retentionSchedules, data.kode_klasifikasi],
    );

    const availableLocations = useMemo(
        () => storageLocations.filter((loc) => data.status === 'draft' || loc.jenis_lokasi === data.status),
        [storageLocations, data.status],
    );

    function submit(e: React.FormEvent) {
        e.preventDefault();
        put(`/admin/berkas/${berkas.id}`);
    }

    function inputClass(error?: string) {
        return `rounded-md border border-input bg-transparent w-full text-sm px-3 py-2.5 focus:border-primary outline-hidden disabled:opacity-60 disabled:cursor-not-allowed ${error ? 'border-error' : ''}`;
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
            <Head title="Edit Berkas" />
            <div className="flex flex-col gap-6">
                <div className="flex items-center gap-4">
                    <Link
                        href={`/admin/berkas/${berkas.id}`}
                        className="hover:bg-lightprimary text-primary inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium"
                    >
                        <Icon icon="solar:arrow-left-linear" className="size-4" />
                        Kembali
                    </Link>
                    <div>
                        <h1 className="card-title">Edit Berkas</h1>
                        <p className="text-muted-foreground mt-0.5 text-xs">{berkas.nama_berkas}</p>
                    </div>
                </div>

                <FlashMessages success={flash?.success} error={flash?.error} />

                <form onSubmit={submit} className="space-y-6">
                    {hasItems && (
                        <div className="border-border bg-muted text-muted-foreground rounded-lg border px-4 py-3 text-xs">
                            Klasifikasi, tahun, JRA, dan unit pengolah terkunci karena berkas sudah memiliki isi. Ubah isi berkas terlebih dahulu jika
                            perlu menyesuaikannya.
                        </div>
                    )}
                    <CardBox title="Identitas Berkas" subtitle="Informasi dasar berkas arsip">
                        <div className="p-6">
                            <div className="grid grid-cols-1 gap-x-8 gap-y-5 lg:grid-cols-3">
                                <div className="space-y-2 lg:col-span-2">
                                    {label('Nama Berkas', true)}
                                    <input
                                        type="text"
                                        value={data.nama_berkas}
                                        onChange={(e) => setData('nama_berkas', e.target.value)}
                                        className={inputClass(errors.nama_berkas)}
                                    />
                                    {errorMsg(errors.nama_berkas)}
                                </div>
                                <div className="space-y-2">
                                    {label('Tahun / Kurun Waktu', true)}
                                    <input
                                        type="number"
                                        value={data.tahun}
                                        onChange={(e) => setData('tahun', e.target.value)}
                                        disabled={hasItems}
                                        className={inputClass(errors.tahun)}
                                    />
                                    {errorMsg(errors.tahun)}
                                </div>
                                <div className="space-y-2">
                                    {label('Kode Klasifikasi', true)}
                                    <select
                                        value={data.kode_klasifikasi}
                                        onChange={(e) => setData('kode_klasifikasi', e.target.value)}
                                        disabled={hasItems}
                                        className={inputClass(errors.kode_klasifikasi)}
                                    >
                                        <option value="">Pilih klasifikasi</option>
                                        {classifications.map((c) => (
                                            <option key={c.kode_klasifikasi} value={c.kode_klasifikasi}>
                                                {c.kode_klasifikasi} - {c.nama_klasifikasi}
                                            </option>
                                        ))}
                                    </select>
                                    {errorMsg(errors.kode_klasifikasi)}
                                </div>
                                <div className="space-y-2">
                                    {label('JRA', false)}
                                    <select
                                        value={data.retention_schedule_id}
                                        onChange={(e) => setData('retention_schedule_id', e.target.value)}
                                        disabled={hasItems}
                                        className={inputClass(errors.retention_schedule_id)}
                                    >
                                        <option value="">Tanpa JRA</option>
                                        {matchingJra.map((jra) => (
                                            <option key={jra.id} value={jra.id}>
                                                {jra.jenis_arsip} — aktif {jra.retensi_aktif_tahun} th, inaktif {jra.retensi_inaktif_tahun} th,{' '}
                                                {jra.nasib_akhir}
                                            </option>
                                        ))}
                                    </select>
                                    {errorMsg(errors.retention_schedule_id)}
                                </div>
                                <div className="space-y-2">
                                    {label('Kategori Arsip', true)}
                                    <select
                                        value={data.kategori_arsip}
                                        onChange={(e) => setData('kategori_arsip', e.target.value)}
                                        className={inputClass(errors.kategori_arsip)}
                                    >
                                        <option value="biasa">Biasa</option>
                                        <option value="vital">Vital</option>
                                        <option value="terjaga">Terjaga</option>
                                    </select>
                                    {errorMsg(errors.kategori_arsip)}
                                </div>
                            </div>
                        </div>
                    </CardBox>

                    <CardBox title="Unit, Keamanan & Lokasi" subtitle="Pengolah dan tempat penyimpanan berkas">
                        <div className="p-6">
                            <div className="grid grid-cols-1 gap-x-8 gap-y-5 lg:grid-cols-3">
                                <div className="space-y-2">
                                    {label('Unit Pengolah', true)}
                                    {canChangeUnit ? (
                                        <select
                                            value={data.kode_unit}
                                            onChange={(e) => setData('kode_unit', e.target.value)}
                                            disabled={hasItems}
                                            className={inputClass(errors.kode_unit)}
                                        >
                                            <option value="">Pilih unit</option>
                                            {units.map((u) => (
                                                <option key={u.kode_unit} value={u.kode_unit}>
                                                    {u.nama_unit}
                                                </option>
                                            ))}
                                        </select>
                                    ) : (
                                        <div className="border-input bg-muted rounded-md border px-3 py-2.5 text-sm">
                                            {units.find((u) => u.kode_unit === data.kode_unit)?.nama_unit ?? '—'}
                                        </div>
                                    )}
                                    {errorMsg(errors.kode_unit)}
                                </div>
                                <div className="space-y-2">
                                    {label('Klasifikasi Keamanan', true)}
                                    <select
                                        value={data.security_level_id}
                                        onChange={(e) => setData('security_level_id', e.target.value)}
                                        className={inputClass(errors.security_level_id)}
                                    >
                                        <option value="">Pilih tingkat keamanan</option>
                                        {securityLevels.map((s) => (
                                            <option key={s.id} value={s.id}>
                                                {s.nama_tingkat}
                                            </option>
                                        ))}
                                    </select>
                                    {errorMsg(errors.security_level_id)}
                                </div>
                                <div className="space-y-2">
                                    {label('Lokasi Simpan', false)}
                                    <select
                                        value={data.storage_location_id}
                                        onChange={(e) => setData('storage_location_id', e.target.value)}
                                        className={inputClass(errors.storage_location_id)}
                                    >
                                        <option value="">Pilih lokasi</option>
                                        {availableLocations.map((loc) => (
                                            <option key={loc.id} value={loc.id}>
                                                {loc.display_name} — {loc.jenis_lokasi === 'inactive' ? 'Inaktif' : 'Aktif'}
                                            </option>
                                        ))}
                                    </select>
                                    {errorMsg(errors.storage_location_id)}
                                </div>
                                <div className="space-y-2">
                                    {label('Nomor Map', false)}
                                    <input
                                        type="text"
                                        value={data.nomor_map}
                                        onChange={(e) => setData('nomor_map', e.target.value)}
                                        className={inputClass(errors.nomor_map)}
                                    />
                                    {errorMsg(errors.nomor_map)}
                                </div>
                                <div className="space-y-2">
                                    {label('Status', true)}
                                    <select
                                        value={data.status}
                                        onChange={(e) => {
                                            setData('status', e.target.value);
                                            setData('storage_location_id', '');
                                        }}
                                        className={inputClass(errors.status)}
                                    >
                                        <option value="draft">Draft</option>
                                        <option value="active">Aktif</option>
                                        <option value="inactive">Inaktif</option>
                                    </select>
                                    {errorMsg(errors.status)}
                                </div>
                                <div className="space-y-2 lg:col-span-3">
                                    {label('Keterangan', false)}
                                    <textarea
                                        value={data.keterangan}
                                        onChange={(e) => setData('keterangan', e.target.value)}
                                        rows={3}
                                        className="form-control-textarea"
                                    />
                                    {errorMsg(errors.keterangan)}
                                </div>
                            </div>
                        </div>
                    </CardBox>

                    <div className="flex items-center gap-3">
                        <button
                            type="submit"
                            disabled={processing}
                            className="bg-primary text-primary-foreground hover:bg-primary-emphasis inline-flex items-center gap-2 rounded-md px-6 py-2.5 text-sm font-medium disabled:opacity-50"
                        >
                            <Icon icon="solar:diskette-linear" className="size-4" />
                            {processing ? 'Menyimpan...' : 'Simpan Perubahan'}
                        </button>
                        <Link
                            href={`/admin/berkas/${berkas.id}`}
                            className="hover:bg-lightprimary text-primary inline-flex items-center gap-2 rounded-md px-5 py-2.5 text-sm font-medium"
                        >
                            Batal
                        </Link>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}
