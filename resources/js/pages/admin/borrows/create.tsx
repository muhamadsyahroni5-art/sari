import FlashMessages from '@/components/flash-messages';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { ArrowLeft, BookOpen, Save } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Peminjaman', href: '/admin/borrows' },
    { title: 'Peminjaman Arsip', href: '/admin/borrows' },
    { title: 'Tambah', href: '/admin/borrows/create' },
];

interface ArchiveOption {
    id: number;
    judul_arsip: string;
}

export default function BorrowsCreate({ archives }: { archives: ArchiveOption[] }) {
    const { props } = usePage();
    const flash = props.flash as Record<string, string> | undefined;
    const { data, setData, post, processing, errors } = useForm({
        archive_id: '',
        alasan_peminjaman: '',
        batas_waktu: '',
    });

    function submit(e: React.FormEvent) {
        e.preventDefault();
        post('/admin/borrows');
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
            <Head title="Tambah Peminjaman" />
            <div className="flex h-full flex-1 flex-col gap-6 rounded-xl p-4">
                <div className="flex items-center gap-4">
                    <Link
                        href="/admin/borrows"
                        className="hover:bg-muted inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-sm font-medium transition-colors"
                    >
                        <ArrowLeft className="size-4" />
                        Kembali
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">Tambah Peminjaman</h1>
                        <p className="text-muted-foreground text-sm">Lengkapi form berikut untuk mencatat peminjaman arsip</p>
                    </div>
                </div>

                <FlashMessages success={flash?.success} error={flash?.error} />

                <form onSubmit={submit} className="space-y-6">
                    <div className="glass-strong rounded-xl p-6">
                        <div className="mb-6 flex items-center gap-3">
                            <div className="bg-primary/10 flex size-10 items-center justify-center rounded-lg">
                                <BookOpen className="text-primary size-5" />
                            </div>
                            <div>
                                <h2 className="font-semibold">Data Peminjaman</h2>
                                <p className="text-muted-foreground text-xs">Pilih arsip dan alasan peminjaman</p>
                            </div>
                        </div>
                        <div className="space-y-4">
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
                            <div className="space-y-2">
                                <label htmlFor="alasan_peminjaman" className="text-sm font-medium">
                                    Alasan Peminjaman
                                </label>
                                <textarea
                                    id="alasan_peminjaman"
                                    value={data.alasan_peminjaman}
                                    onChange={(e) => setData('alasan_peminjaman', e.target.value)}
                                    rows={4}
                                    className={`${inputClass(errors.alasan_peminjaman)} h-auto min-h-[100px]`}
                                    placeholder="Tulis alasan peminjaman arsip"
                                />
                                {errMsg('alasan_peminjaman')}
                            </div>
                            <div className="space-y-2">
                                <label htmlFor="batas_waktu" className="text-sm font-medium">
                                    Batas Waktu
                                </label>
                                <input
                                    id="batas_waktu"
                                    type="date"
                                    value={data.batas_waktu}
                                    onChange={(e) => setData('batas_waktu', e.target.value)}
                                    className={inputClass(errors.batas_waktu)}
                                />
                                {errMsg('batas_waktu')}
                            </div>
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
                            href="/admin/borrows"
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
