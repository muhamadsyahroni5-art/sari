import FlashMessages from '@/components/flash-messages';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { ArrowLeft, FileText, Save, Trash2 } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Penyusutan', href: '/admin/disposals' },
    { title: 'Usulan Penyusutan', href: '/admin/disposals' },
    { title: 'Tambah', href: '/admin/disposals/create' },
];

interface ArchiveOption {
    id: number;
    judul_arsip: string;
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

    function submit(e: React.FormEvent) {
        e.preventDefault();
        post('/admin/disposals');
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
            <Head title="Tambah Usulan Penyusutan" />
            <div className="flex h-full flex-1 flex-col gap-6 rounded-xl p-4">
                <div className="flex items-center gap-4">
                    <Link
                        href="/admin/disposals"
                        className="hover:bg-muted inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-sm font-medium transition-colors"
                    >
                        <ArrowLeft className="size-4" />
                        Kembali
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">Tambah Usulan Penyusutan</h1>
                        <p className="text-muted-foreground text-sm">Lengkapi form berikut untuk mengusulkan penyusutan arsip</p>
                    </div>
                </div>

                <FlashMessages success={flash?.success} error={flash?.error} />

                <form onSubmit={submit} className="space-y-6">
                    <div className="glass-strong rounded-xl p-6">
                        <div className="mb-6 flex items-center gap-3">
                            <div className="bg-primary/10 flex size-10 items-center justify-center rounded-lg">
                                <Trash2 className="text-primary size-5" />
                            </div>
                            <div>
                                <h2 className="font-semibold">Informasi Usulan</h2>
                                <p className="text-muted-foreground text-xs">Detail nomor usul dan arsip yang diusulkan</p>
                            </div>
                        </div>
                        <div className="grid gap-4 md:grid-cols-2">
                            <div className="space-y-2">
                                <label htmlFor="nomor_usul" className="text-sm font-medium">
                                    Nomor Usul
                                </label>
                                <input
                                    id="nomor_usul"
                                    type="text"
                                    value={data.nomor_usul}
                                    onChange={(e) => setData('nomor_usul', e.target.value)}
                                    className={inputClass(errors.nomor_usul)}
                                    placeholder="Masukkan nomor usul"
                                />
                                {errMsg('nomor_usul')}
                            </div>
                            <div className="space-y-2">
                                <label htmlFor="archive_id" className="text-sm font-medium">
                                    Arsip
                                </label>
                                <select
                                    id="archive_id"
                                    value={data.archive_id}
                                    onChange={(e) => setData('archive_id', e.target.value)}
                                    className={selectClass(errors.archive_id)}
                                >
                                    <option value="">Pilih arsip</option>
                                    {archives.map((a) => (
                                        <option key={a.id} value={a.id}>
                                            {a.judul_arsip}
                                        </option>
                                    ))}
                                </select>
                                {errMsg('archive_id')}
                            </div>
                        </div>
                    </div>

                    <div className="glass-strong rounded-xl p-6">
                        <div className="mb-6 flex items-center gap-3">
                            <div className="bg-primary/10 flex size-10 items-center justify-center rounded-lg">
                                <FileText className="text-primary size-5" />
                            </div>
                            <div>
                                <h2 className="font-semibold">Detail Penyusutan</h2>
                                <p className="text-muted-foreground text-xs">Jenis, alasan, dan referensi</p>
                            </div>
                        </div>
                        <div className="grid gap-4 md:grid-cols-2">
                            <div className="space-y-2">
                                <label htmlFor="jenis" className="text-sm font-medium">
                                    Jenis Usulan
                                </label>
                                <select
                                    id="jenis"
                                    value={data.jenis}
                                    onChange={(e) => setData('jenis', e.target.value)}
                                    className={selectClass(errors.jenis)}
                                >
                                    <option value="">Pilih jenis usulan</option>
                                    <option value="musnah">Musnah</option>
                                    <option value="serah">Serah</option>
                                </select>
                                {errMsg('jenis')}
                            </div>
                            <div className="space-y-2">
                                <label htmlFor="referensi_jra" className="text-sm font-medium">
                                    Referensi JRA
                                </label>
                                <input
                                    id="referensi_jra"
                                    type="text"
                                    value={data.referensi_jra}
                                    onChange={(e) => setData('referensi_jra', e.target.value)}
                                    className={inputClass(errors.referensi_jra)}
                                    placeholder="Masukkan referensi JRA"
                                />
                                {errMsg('referensi_jra')}
                            </div>
                        </div>
                        <div className="mt-4 space-y-2">
                            <label htmlFor="alasan" className="text-sm font-medium">
                                Alasan
                            </label>
                            <textarea
                                id="alasan"
                                value={data.alasan}
                                onChange={(e) => setData('alasan', e.target.value)}
                                rows={4}
                                className={`${inputClass(errors.alasan)} h-auto min-h-[100px]`}
                                placeholder="Tulis alasan penyusutan"
                            />
                            {errMsg('alasan')}
                        </div>
                        <div className="mt-4 space-y-2">
                            <label htmlFor="lembaga_tujuan" className="text-sm font-medium">
                                Lembaga Tujuan
                            </label>
                            <input
                                id="lembaga_tujuan"
                                type="text"
                                value={data.lembaga_tujuan}
                                onChange={(e) => setData('lembaga_tujuan', e.target.value)}
                                className={inputClass(errors.lembaga_tujuan)}
                                placeholder="Nama lembaga tujuan (jika serah)"
                            />
                            {errMsg('lembaga_tujuan')}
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
                            href="/admin/disposals"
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
