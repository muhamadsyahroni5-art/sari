import FlashMessages from '@/components/flash-messages';
import CardBox from '@/components/shared/CardBox';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import {
    AlertTriangle,
    ArrowLeft,
    BookOpen,
    Building2,
    Calendar,
    CheckCircle2,
    FileText,
    Layers,
    Save,
    Scale,
    Tag,
    Trash2,
    XCircle,
} from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Penyusutan', href: '/admin/disposals' },
    { title: 'Usulan Penyusutan', href: '/admin/disposals' },
    { title: 'Tambah', href: '/admin/disposals/create' },
];

interface RetentionSchedule {
    id: number;
    jenis_arsip: string;
    retensi_aktif_tahun: number;
    retensi_inaktif_tahun: number;
    nasib_akhir: string;
    dasar_pertimbangan: string | null;
}

interface ArchiveOption {
    id: number;
    nomor_arsip: string;
    judul_arsip: string;
    kode_klasifikasi: string;
    uraian: string | null;
    tahun: number;
    kode_unit: string;
    status: string;
    jumlah_berkas: number;
    satuan: string | null;
    keterangan: string | null;
    tingkat_perkembangan: string;
    retention_schedule: RetentionSchedule | null;
}

const nasibAkhirLabels: Record<string, string> = {
    musnah: 'Musnah',
    permanen: 'Permanen',
    dinilai_kembali: 'Dinilai Kembali',
};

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

export default function DisposalsCreate({ archives }: { archives: ArchiveOption[] }) {
    const { props } = usePage();
    const flash = props.flash as Record<string, string> | undefined;
    const { data, setData, post, processing, errors } = useForm({
        nomor_usul: '',
        archive_id: '',
        jenis: '',
        alasan: '',
        referensi_jra: '',
        lembaga_tujuan: '',
    });

    const selectedArchive = archives.find((a) => a.id === Number(data.archive_id));
    const jra = selectedArchive?.retention_schedule;

    const eligibleYear = selectedArchive && jra ? selectedArchive.tahun + jra.retensi_aktif_tahun + jra.retensi_inaktif_tahun : null;

    const isEligible = eligibleYear !== null && eligibleYear <= new Date().getFullYear();
    const isInactive = selectedArchive?.status === 'inactive';
    const showEligible = isInactive && isEligible;

    function onArchiveChange(id: string) {
        const arch = archives.find((a) => a.id === Number(id));
        setData('archive_id', id);

        if (arch?.retention_schedule) {
            const j = arch.retention_schedule;
            const ref = `${j.jenis_arsip} — ${nasibAkhirLabels[j.nasib_akhir] || j.nasib_akhir} (Aktif: ${j.retensi_aktif_tahun} th, Inaktif: ${j.retensi_inaktif_tahun} th)`;

            if (j.nasib_akhir === 'musnah') {
                setData('jenis', 'musnah');
                setData('referensi_jra', ref);
            } else if (j.nasib_akhir === 'permanen') {
                setData('jenis', 'serah');
                setData('referensi_jra', ref);
            } else {
                // Dinilai kembali: jenis mengikuti hasil penilaian panitia, referensinya wajib diisi manual.
                setData('jenis', '');
                setData('referensi_jra', '');
            }
        } else {
            setData('referensi_jra', '');
        }

        if (arch?.uraian) {
            setData('alasan', arch.uraian);
        }
    }

    function submit(e: React.FormEvent) {
        e.preventDefault();
        post('/admin/disposals');
    }

    function inputClass(error?: string) {
        return `rounded-md border border-input bg-transparent dark:bg-transparent w-full text-sm px-3 py-2.5 focus:border-primary dark:focus:border-primary outline-hidden shadow-none ring-offset-0 ring-transparent ${error ? 'border-error' : ''}`;
    }

    function textareaClass(error?: string) {
        return `rounded-md border border-input bg-transparent dark:bg-transparent w-full text-sm px-3 py-2.5 focus:border-primary dark:focus:border-primary outline-hidden shadow-none ring-offset-0 ring-transparent min-h-[100px] ${error ? 'border-error' : ''}`;
    }

    function selectClass(error?: string) {
        return `rounded-md border border-input bg-transparent dark:bg-transparent w-full text-sm px-3 py-2.5 focus:border-primary dark:focus:border-primary outline-hidden shadow-none ring-offset-0 ring-transparent ${error ? 'border-error' : ''}`;
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Tambah Usulan Penyusutan" />
            <div className="flex flex-col gap-6">
                <div className="flex items-center gap-4">
                    <Link
                        href="/admin/disposals"
                        className="hover:bg-lightprimary text-primary inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-all"
                    >
                        <ArrowLeft className="size-4" />
                        Kembali
                    </Link>
                    <div>
                        <h1 className="card-title">Tambah Usulan Penyusutan</h1>
                        <p className="text-muted-foreground mt-0.5 text-xs">Berdasarkan Peraturan ANRI No. 37 Tahun 2016</p>
                    </div>
                </div>

                <FlashMessages success={flash?.success} error={flash?.error} />

                <form onSubmit={submit} className="space-y-6">
                    <div className="grid gap-6 lg:grid-cols-3">
                        <div className="space-y-6 lg:col-span-2">
                            <CardBox title="Pilih Arsip" subtitle="Pilih arsip yang akan diusulkan penyusutan">
                                <div className="p-6">
                                    <div className="space-y-2">
                                        {label('Arsip', true)}
                                        <select
                                            id="archive_id"
                                            value={data.archive_id}
                                            onChange={(e) => onArchiveChange(e.target.value)}
                                            className={selectClass(errors.archive_id)}
                                        >
                                            <option value="">Pilih arsip</option>
                                            {archives.map((a) => (
                                                <option key={a.id} value={a.id}>
                                                    {a.nomor_arsip} — {a.judul_arsip}
                                                </option>
                                            ))}
                                        </select>
                                        {errorMsg(errors.archive_id)}
                                    </div>

                                    {selectedArchive && (
                                        <div
                                            className={`mt-5 rounded-lg border p-5 ${showEligible ? 'border-success/30 bg-success/5' : 'border-error/30 bg-error/5'}`}
                                        >
                                            <div className="mb-4 flex items-center gap-2.5">
                                                <div
                                                    className={`flex size-9 items-center justify-center rounded-full ${showEligible ? 'bg-success/15 text-success' : 'bg-error/15 text-error'}`}
                                                >
                                                    {showEligible ? <CheckCircle2 className="size-5" /> : <XCircle className="size-5" />}
                                                </div>
                                                <div>
                                                    <p className={`text-sm font-semibold ${showEligible ? 'text-success' : 'text-error'}`}>
                                                        {showEligible ? 'Arsip Eligible' : 'Arsip Belum Eligible'}
                                                    </p>
                                                    <p className="text-muted-foreground text-xs">
                                                        {showEligible
                                                            ? 'Arsip ini memenuhi syarat untuk diusulkan penyusutan'
                                                            : 'Periksa persyaratan di bawah'}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="mb-4 space-y-2">
                                                {!isInactive && (
                                                    <div className="bg-error/10 text-error flex items-center gap-2 rounded-md px-3 py-2 text-xs">
                                                        <AlertTriangle className="size-3.5 shrink-0" />
                                                        <span>
                                                            Status arsip harus <strong>Inaktif</strong> (saat ini: {selectedArchive.status})
                                                        </span>
                                                    </div>
                                                )}
                                                {eligibleYear !== null && !isEligible && (
                                                    <div className="bg-error/10 text-error flex items-center gap-2 rounded-md px-3 py-2 text-xs">
                                                        <AlertTriangle className="size-3.5 shrink-0" />
                                                        <span>
                                                            Retensi aktif ({jra?.retensi_aktif_tahun} th) + inaktif ({jra?.retensi_inaktif_tahun} th)
                                                            = <strong>tahun {eligibleYear}</strong>, saat ini {new Date().getFullYear()}
                                                        </span>
                                                    </div>
                                                )}
                                                {jra && jra.nasib_akhir === 'dinilai_kembali' && (
                                                    <div className="bg-warning/10 text-warning flex items-center gap-2 rounded-md px-3 py-2 text-xs">
                                                        <AlertTriangle className="size-3.5 shrink-0" />
                                                        <span>
                                                            JRA: nasib akhir <strong>Dinilai Kembali</strong> — pilih jenis sesuai hasil penilaian
                                                            panitia, lalu isi referensi berita acara penilaian kembali
                                                        </span>
                                                    </div>
                                                )}
                                            </div>

                                            <div className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm lg:grid-cols-3">
                                                <div>
                                                    <p className="text-muted-foreground text-xs">Judul Arsip</p>
                                                    <p className="mt-0.5 font-medium">{selectedArchive.judul_arsip}</p>
                                                </div>
                                                <div>
                                                    <p className="text-muted-foreground text-xs">Nomor Arsip</p>
                                                    <p className="mt-0.5 font-medium">{selectedArchive.nomor_arsip}</p>
                                                </div>
                                                <div>
                                                    <p className="text-muted-foreground text-xs">Kode Klasifikasi</p>
                                                    <p className="mt-0.5 font-medium">{selectedArchive.kode_klasifikasi}</p>
                                                </div>
                                                <div>
                                                    <p className="text-muted-foreground text-xs">Tahun</p>
                                                    <p className="mt-0.5 font-medium">{selectedArchive.tahun}</p>
                                                </div>
                                                <div>
                                                    <p className="text-muted-foreground text-xs">Unit</p>
                                                    <p className="mt-0.5 font-medium">{selectedArchive.kode_unit}</p>
                                                </div>
                                                <div>
                                                    <p className="text-muted-foreground text-xs">Jumlah Berkas</p>
                                                    <p className="mt-0.5 font-medium">
                                                        {selectedArchive.jumlah_berkas} {selectedArchive.satuan || 'berkas'}
                                                    </p>
                                                </div>
                                                <div>
                                                    <p className="text-muted-foreground text-xs">Tingkat Perkembangan</p>
                                                    <p className="mt-0.5 font-medium capitalize">{selectedArchive.tingkat_perkembangan}</p>
                                                </div>
                                                <div>
                                                    <p className="text-muted-foreground text-xs">Nasib Akhir JRA</p>
                                                    <p className="mt-0.5 font-medium">
                                                        {jra ? nasibAkhirLabels[jra.nasib_akhir] || jra.nasib_akhir : '-'}
                                                    </p>
                                                </div>
                                                <div>
                                                    <p className="text-muted-foreground text-xs">Status Arsip</p>
                                                    <p className="mt-0.5 font-medium capitalize">{selectedArchive.status}</p>
                                                </div>
                                            </div>

                                            {selectedArchive.keterangan && (
                                                <div className="mt-3 border-t pt-3 text-xs">
                                                    <span className="text-muted-foreground">Kondisi: </span>
                                                    <span className="font-medium">{selectedArchive.keterangan}</span>
                                                </div>
                                            )}
                                            {jra?.dasar_pertimbangan && (
                                                <div className="mt-2 text-xs">
                                                    <span className="text-muted-foreground">Dasar Pertimbangan JRA: </span>
                                                    <span className="font-medium">{jra.dasar_pertimbangan}</span>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </CardBox>

                            <CardBox title="Data Usulan" subtitle="Lengkapi data usulan penyusutan sesuai ketentuan ANRI">
                                <div className="p-6">
                                    <div className="grid grid-cols-1 gap-x-8 gap-y-5 lg:grid-cols-2">
                                        <div className="space-y-2">
                                            {label('Nomor Usul', true)}
                                            <div className="relative">
                                                <Tag className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
                                                <input
                                                    id="nomor_usul"
                                                    type="text"
                                                    value={data.nomor_usul}
                                                    onChange={(e) => setData('nomor_usul', e.target.value)}
                                                    className={`${inputClass(errors.nomor_usul)} pl-10`}
                                                    placeholder="USUL/2026/001"
                                                />
                                            </div>
                                            {errorMsg(errors.nomor_usul)}
                                        </div>
                                        <div className="space-y-2">
                                            {label('Jenis Usulan', true)}
                                            <div className="relative">
                                                <Trash2 className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
                                                <select
                                                    id="jenis"
                                                    value={data.jenis}
                                                    onChange={(e) => setData('jenis', e.target.value)}
                                                    className={`${selectClass(errors.jenis)} pl-10`}
                                                >
                                                    <option value="">Pilih jenis usulan</option>
                                                    <option value="musnah">Musnah</option>
                                                    <option value="serah">Serah (Arsip Statis)</option>
                                                </select>
                                            </div>
                                            {jra && jra.nasib_akhir === 'permanen' && data.jenis === 'musnah' && (
                                                <p className="text-warning flex items-center gap-1.5 text-xs">
                                                    <AlertTriangle className="size-3.5" /> JRA menetapkan:{' '}
                                                    <strong>{nasibAkhirLabels[jra.nasib_akhir]}</strong>, bukan Musnah
                                                </p>
                                            )}
                                            {errorMsg(errors.jenis)}
                                        </div>
                                    </div>

                                    <div className="mt-5 space-y-2">
                                        {label('Referensi JRA', jra?.nasib_akhir === 'dinilai_kembali')}
                                        <div className="relative">
                                            <BookOpen className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
                                            <input
                                                id="referensi_jra"
                                                type="text"
                                                value={data.referensi_jra}
                                                onChange={(e) => setData('referensi_jra', e.target.value)}
                                                className={`${inputClass(errors.referensi_jra)} pl-10`}
                                                placeholder={
                                                    jra?.nasib_akhir === 'dinilai_kembali'
                                                        ? 'Nomor berita acara penilaian kembali'
                                                        : 'Otomatis terisi setelah pilih arsip'
                                                }
                                            />
                                        </div>
                                        <p className="text-muted-foreground text-xs">
                                            {jra?.nasib_akhir === 'dinilai_kembali'
                                                ? 'Wajib diisi dengan referensi keputusan panitia penilai'
                                                : 'Terisi otomatis dari JRA, dapat diedit'}
                                        </p>
                                        {errorMsg(errors.referensi_jra)}
                                    </div>

                                    <div className="mt-5 space-y-2">
                                        {label('Alasan Penyusutan', true)}
                                        <textarea
                                            id="alasan"
                                            value={data.alasan}
                                            onChange={(e) => setData('alasan', e.target.value)}
                                            rows={4}
                                            className={textareaClass(errors.alasan)}
                                            placeholder="Jelaskan alasan penyusutan berdasarkan JRA dan kondisi arsip"
                                        />
                                        <p className="text-muted-foreground text-xs">Terisi otomatis dari uraian arsip, dapat diedit</p>
                                        {errorMsg(errors.alasan)}
                                    </div>

                                    {data.jenis === 'serah' && (
                                        <div className="mt-5 space-y-2">
                                            {label('Lembaga Tujuan', true)}
                                            <div className="relative">
                                                <Building2 className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
                                                <input
                                                    id="lembaga_tujuan"
                                                    type="text"
                                                    value={data.lembaga_tujuan}
                                                    onChange={(e) => setData('lembaga_tujuan', e.target.value)}
                                                    className={`${inputClass(errors.lembaga_tujuan)} pl-10`}
                                                    placeholder="Contoh: Arsip Nasional RI"
                                                />
                                            </div>
                                            {errorMsg(errors.lembaga_tujuan)}
                                        </div>
                                    )}
                                </div>
                            </CardBox>
                        </div>

                        <div className="space-y-6">
                            <CardBox title="Panduan ANRI" subtitle="Peraturan ANRI No. 37/2016">
                                <div className="p-5">
                                    <div className="text-muted-foreground space-y-3 text-xs">
                                        <div className="flex items-start gap-2.5">
                                            <div className="bg-info/10 mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full">
                                                <Scale className="text-info size-3.5" />
                                            </div>
                                            <p>
                                                Arsip yang diusulkan harus berstatus <span className="text-foreground font-medium">Inaktif</span>
                                            </p>
                                        </div>
                                        <div className="flex items-start gap-2.5">
                                            <div className="bg-info/10 mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full">
                                                <Calendar className="text-info size-3.5" />
                                            </div>
                                            <p>
                                                Masa retensi inaktif harus <span className="text-foreground font-medium">terlampaui</span> berdasarkan
                                                JRA
                                            </p>
                                        </div>
                                        <div className="flex items-start gap-2.5">
                                            <div className="bg-info/10 mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full">
                                                <Trash2 className="text-info size-3.5" />
                                            </div>
                                            <p>
                                                Usul <strong>Musnah</strong>: nasib akhir JRA ={' '}
                                                <span className="text-foreground font-medium">Musnah</span>
                                            </p>
                                        </div>
                                        <div className="flex items-start gap-2.5">
                                            <div className="bg-info/10 mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full">
                                                <FileText className="text-info size-3.5" />
                                            </div>
                                            <p>
                                                Usul <strong>Serah</strong>: nasib akhir JRA ={' '}
                                                <span className="text-foreground font-medium">Permanen</span>
                                            </p>
                                        </div>
                                        <div className="flex items-start gap-2.5">
                                            <div className="bg-info/10 mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full">
                                                <Layers className="text-info size-3.5" />
                                            </div>
                                            <p>Daftar usul minimal: nomor, jenis arsip, tahun, jumlah, tingkat perkembangan, keterangan</p>
                                        </div>
                                    </div>
                                    <div className="bg-muted/30 mt-5 rounded-md border p-3">
                                        <p className="text-muted-foreground text-xs italic">
                                            Setelah disetujui, panitia penilai akan melakukan verifikasi fisik arsip sebelum eksekusi
                                            pemusnahan/penyerahan.
                                        </p>
                                    </div>
                                </div>
                            </CardBox>

                            {selectedArchive && (
                                <CardBox title="Ringkasan Arsip">
                                    <div className="p-5">
                                        <div className="space-y-3">
                                            <div className="flex items-center gap-3">
                                                <div className="bg-primary/10 flex size-9 items-center justify-center rounded-lg">
                                                    <FileText className="text-primary size-4" />
                                                </div>
                                                <div className="min-w-0 flex-1">
                                                    <p className="truncate text-sm font-medium">{selectedArchive.judul_arsip}</p>
                                                    <p className="text-muted-foreground text-xs">{selectedArchive.nomor_arsip}</p>
                                                </div>
                                            </div>
                                            <div className="border-t" />
                                            <dl className="space-y-2 text-sm">
                                                <div className="flex items-center justify-between">
                                                    <dt className="text-muted-foreground text-xs">Tahun</dt>
                                                    <dd className="font-medium">{selectedArchive.tahun}</dd>
                                                </div>
                                                <div className="flex items-center justify-between">
                                                    <dt className="text-muted-foreground text-xs">Klasifikasi</dt>
                                                    <dd className="font-medium">{selectedArchive.kode_klasifikasi}</dd>
                                                </div>
                                                {jra && (
                                                    <>
                                                        <div className="flex items-center justify-between">
                                                            <dt className="text-muted-foreground text-xs">Retensi Aktif</dt>
                                                            <dd className="font-medium">{jra.retensi_aktif_tahun} th</dd>
                                                        </div>
                                                        <div className="flex items-center justify-between">
                                                            <dt className="text-muted-foreground text-xs">Retensi Inaktif</dt>
                                                            <dd className="font-medium">{jra.retensi_inaktif_tahun} th</dd>
                                                        </div>
                                                        <div className="flex items-center justify-between">
                                                            <dt className="text-muted-foreground text-xs">Nasib Akhir</dt>
                                                            <dd className="font-medium">{nasibAkhirLabels[jra.nasib_akhir] || jra.nasib_akhir}</dd>
                                                        </div>
                                                    </>
                                                )}
                                            </dl>
                                        </div>
                                    </div>
                                </CardBox>
                            )}
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <button
                            type="submit"
                            disabled={processing}
                            className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-medium transition-all active:scale-95 disabled:opacity-50"
                        >
                            <Save className="size-4" />
                            {processing ? 'Menyimpan...' : 'Simpan Usulan'}
                        </button>
                        <Link
                            href="/admin/disposals"
                            className="hover:bg-lightprimary text-primary inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-medium transition-all"
                        >
                            Batal
                        </Link>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}
