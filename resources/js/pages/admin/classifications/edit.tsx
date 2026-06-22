import FlashMessages from '@/components/flash-messages';
import CardBox from '@/components/shared/CardBox';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Icon } from '@iconify/react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Master Data', href: '/admin/classifications' },
    { title: 'Klasifikasi Arsip', href: '/admin/classifications' },
    { title: 'Edit', href: '' },
];

interface ParentOption {
    id: number;
    kode_klasifikasi: string;
    nama_klasifikasi: string;
}

interface ClassificationData {
    id: number;
    kode_klasifikasi: string;
    nama_klasifikasi: string;
    uraian: string | null;
    is_active: boolean;
    parent_id: number | null;
    level: number;
}

export default function ClassificationsEdit({ classification, parents }: { classification: ClassificationData; parents: ParentOption[] }) {
    const { props } = usePage();
    const flash = props.flash as Record<string, string> | undefined;
    const { data, setData, put, processing, errors } = useForm({
        kode_klasifikasi: classification.kode_klasifikasi,
        nama_klasifikasi: classification.nama_klasifikasi,
        uraian: classification.uraian ?? '',
        is_active: classification.is_active,
        parent_id: classification.parent_id ? String(classification.parent_id) : '',
    });

    function submit(e: React.FormEvent) {
        e.preventDefault();
        put(`/admin/classifications/${classification.kode_klasifikasi}`);
    }

    const isRoot = classification.level === 1;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Edit Klasifikasi Arsip" />
            <div className="flex flex-col gap-6">
                <CardBox>
                    <div className="p-6">
                        <div className="flex items-center gap-4">
                            <Link
                                href="/admin/classifications"
                                className="hover:bg-muted text-muted-foreground hover:text-foreground inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm transition-colors"
                            >
                                <Icon icon="solar:arrow-left-linear" className="size-4" />
                                Kembali
                            </Link>
                            <span className="from-primary/20 to-primary/5 text-primary flex size-14 items-center justify-center rounded-xl bg-gradient-to-br">
                                <Icon icon="solar:book-bookmark-linear" className="size-7" />
                            </span>
                            <div>
                                <h1 className="card-title text-xl">Edit Klasifikasi Arsip</h1>
                                <p className="text-muted-foreground mt-0.5 text-xs">{classification.nama_klasifikasi}</p>
                            </div>
                        </div>
                    </div>
                </CardBox>

                <FlashMessages success={flash?.success} error={flash?.error} />

                <div>
                    <form onSubmit={submit}>
                        <CardBox>
                            <div className="border-ld border-b p-6">
                                <div className="flex items-center gap-3">
                                    <span className="from-primary/20 to-primary/5 flex size-10 items-center justify-center rounded-lg bg-gradient-to-br">
                                        <Icon icon="solar:book-bookmark-linear" className="text-primary size-5" />
                                    </span>
                                    <div>
                                        <h2 className="font-semibold">Informasi Klasifikasi</h2>
                                        <p className="text-muted-foreground text-xs">Edit kode dan nama klasifikasi arsip</p>
                                    </div>
                                </div>
                            </div>
                            <div className="space-y-5 p-6">
                                <div className="grid gap-5 md:grid-cols-2">
                                    <div className="space-y-2">
                                        <label htmlFor="parent_id" className="text-sm font-medium">
                                            Induk Klasifikasi
                                        </label>
                                        <select
                                            id="parent_id"
                                            value={data.parent_id}
                                            onChange={(e) => setData('parent_id', e.target.value)}
                                            className="border-input bg-background ring-offset-background placeholder:text-muted-foreground flex h-10 w-full rounded-lg border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                        >
                                            <option value="">--- Root (Level 1) ---</option>
                                            {parents.map((p) => (
                                                <option key={p.id} value={p.id}>
                                                    {p.kode_klasifikasi} - {p.nama_klasifikasi}
                                                </option>
                                            ))}
                                        </select>
                                        {errors.parent_id && (
                                            <p className="flex items-center gap-1 text-xs text-red-500">
                                                <Icon icon="solar:close-circle-linear" className="size-3" />
                                                {errors.parent_id}
                                            </p>
                                        )}
                                    </div>
                                    <div className="space-y-2">
                                        <label htmlFor="kode_klasifikasi" className="text-sm font-medium">
                                            Kode Klasifikasi
                                        </label>
                                        <input
                                            id="kode_klasifikasi"
                                            type="text"
                                            value={data.kode_klasifikasi}
                                            onChange={(e) => setData('kode_klasifikasi', e.target.value)}
                                            disabled={!isRoot}
                                            className="border-input bg-background ring-offset-background placeholder:text-muted-foreground flex h-10 w-full rounded-lg border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none disabled:opacity-50"
                                        />
                                        {errors.kode_klasifikasi && (
                                            <p className="flex items-center gap-1 text-xs text-red-500">
                                                <Icon icon="solar:close-circle-linear" className="size-3" />
                                                {errors.kode_klasifikasi}
                                            </p>
                                        )}
                                    </div>
                                    <div className="space-y-2">
                                        <label htmlFor="nama_klasifikasi" className="text-sm font-medium">
                                            Nama Klasifikasi
                                        </label>
                                        <input
                                            id="nama_klasifikasi"
                                            type="text"
                                            value={data.nama_klasifikasi}
                                            onChange={(e) => setData('nama_klasifikasi', e.target.value)}
                                            className="border-input bg-background ring-offset-background placeholder:text-muted-foreground flex h-10 w-full rounded-lg border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                        />
                                        {errors.nama_klasifikasi && (
                                            <p className="flex items-center gap-1 text-xs text-red-500">
                                                <Icon icon="solar:close-circle-linear" className="size-3" />
                                                {errors.nama_klasifikasi}
                                            </p>
                                        )}
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label htmlFor="uraian" className="text-sm font-medium">
                                        Uraian
                                    </label>
                                    <textarea
                                        id="uraian"
                                        value={data.uraian}
                                        onChange={(e) => setData('uraian', e.target.value)}
                                        className="border-input bg-background ring-offset-background placeholder:text-muted-foreground flex min-h-[80px] w-full rounded-lg border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                    />
                                    {errors.uraian && (
                                        <p className="flex items-center gap-1 text-xs text-red-500">
                                            <Icon icon="solar:close-circle-linear" className="size-3" />
                                            {errors.uraian}
                                        </p>
                                    )}
                                </div>
                                <div className="flex items-center gap-3">
                                    <label className="relative inline-flex cursor-pointer items-center">
                                        <input
                                            type="checkbox"
                                            checked={data.is_active}
                                            onChange={(e) => setData('is_active', e.target.checked)}
                                            className="peer sr-only"
                                        />
                                        <div className="bg-muted peer-focus:ring-primary/30 peer peer-checked:bg-primary h-5 w-9 rounded-full peer-focus:ring-2 peer-focus:outline-none after:absolute after:start-[2px] after:top-[2px] after:h-4 after:w-4 after:rounded-full after:bg-white after:transition-all after:content-[''] peer-checked:after:translate-x-full peer-checked:after:border-white rtl:peer-checked:after:-translate-x-full"></div>
                                    </label>
                                    <div>
                                        <span className="text-sm font-medium">Aktif</span>
                                        <p className="text-muted-foreground text-xs">Klasifikasi dapat digunakan jika aktif</p>
                                    </div>
                                </div>
                            </div>
                            <div className="border-ld flex items-center gap-3 border-t px-6 py-4">
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all active:scale-95 disabled:opacity-50"
                                >
                                    <Icon icon="solar:save-linear" className="size-4" />
                                    {processing ? 'Menyimpan...' : 'Simpan'}
                                </button>
                                <Link
                                    href="/admin/classifications"
                                    className="hover:bg-muted inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors"
                                >
                                    Batal
                                </Link>
                            </div>
                        </CardBox>
                    </form>
                </div>
            </div>
        </AppLayout>
    );
}
