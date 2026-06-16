import FlashMessages from '@/components/flash-messages';
import CardBox from '@/components/shared/CardBox';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Icon } from '@iconify/react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Master Data', href: '/admin/retentions' },
    { title: 'JRA', href: '/admin/retentions' },
    { title: 'Edit', href: '' },
];

interface Classification {
    id: number;
    kode_klasifikasi: string;
    nama_klasifikasi: string;
}

interface RetentionData {
    id: number;
    classification_id: number | null;
    kode_klasifikasi: string;
    jenis_arsip: string;
    retensi_aktif_tahun: number;
    retensi_inaktif_tahun: number;
    nasib_akhir: string;
    dasar_pertimbangan: string | null;
    is_active: boolean;
}

export default function RetentionsEdit({ retention, classifications }: { retention: RetentionData; classifications: Classification[] }) {
    const { props } = usePage();
    const flash = props.flash as Record<string, string> | undefined;
    const { data, setData, put, processing, errors } = useForm({
        classification_id: retention.classification_id?.toString() ?? '',
        jenis_arsip: retention.jenis_arsip,
        retensi_aktif_tahun: retention.retensi_aktif_tahun,
        retensi_inaktif_tahun: retention.retensi_inaktif_tahun,
        nasib_akhir: retention.nasib_akhir,
        dasar_pertimbangan: retention.dasar_pertimbangan ?? '',
        is_active: retention.is_active,
    });

    function submit(e: React.FormEvent) {
        e.preventDefault();
        put(`/admin/retentions/${retention.id}`);
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Edit JRA" />
            <div className="flex flex-col gap-6">
                <CardBox>
                    <div className="p-6">
                        <div className="flex items-center gap-4">
                            <Link
                                href="/admin/retentions"
                                className="hover:bg-muted text-muted-foreground hover:text-foreground inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm transition-colors"
                            >
                                <Icon icon="solar:arrow-left-linear" className="size-4" />
                                Kembali
                            </Link>
                            <span className="from-primary/20 to-primary/5 text-primary flex size-14 items-center justify-center rounded-xl bg-gradient-to-br">
                                <Icon icon="solar:document-text-linear" className="size-7" />
                            </span>
                            <div>
                                <h1 className="card-title text-xl">Edit JRA</h1>
                                <p className="text-muted-foreground mt-0.5 text-xs">{retention.jenis_arsip}</p>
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
                                        <Icon icon="solar:document-text-linear" className="text-primary size-5" />
                                    </span>
                                    <div>
                                        <h2 className="font-semibold">Informasi Retensi</h2>
                                        <p className="text-muted-foreground text-xs">Edit jadwal retensi arsip</p>
                                    </div>
                                </div>
                            </div>
                            <div className="space-y-5 p-6">
                                <div className="space-y-2">
                                    <label htmlFor="classification_id" className="text-sm font-medium">
                                        Klasifikasi
                                    </label>
                                    <select
                                        id="classification_id"
                                        value={data.classification_id}
                                        onChange={(e) => setData('classification_id', e.target.value)}
                                        className="border-input bg-background ring-offset-background flex h-10 w-full rounded-lg border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                    >
                                        <option value="">Pilih Klasifikasi</option>
                                        {classifications.map((c) => (
                                            <option key={c.id} value={c.id}>
                                                {c.nama_klasifikasi} ({c.kode_klasifikasi})
                                            </option>
                                        ))}
                                    </select>
                                    {errors.classification_id && (
                                        <p className="flex items-center gap-1 text-xs text-red-500">
                                            <Icon icon="solar:close-circle-linear" className="size-3" />
                                            {errors.classification_id}
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <label htmlFor="jenis_arsip" className="text-sm font-medium">
                                        Jenis Arsip
                                    </label>
                                    <input
                                        id="jenis_arsip"
                                        type="text"
                                        value={data.jenis_arsip}
                                        onChange={(e) => setData('jenis_arsip', e.target.value)}
                                        className="border-input bg-background ring-offset-background placeholder:text-muted-foreground flex h-10 w-full rounded-lg border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                        placeholder="Masukkan jenis arsip"
                                    />
                                    {errors.jenis_arsip && (
                                        <p className="flex items-center gap-1 text-xs text-red-500">
                                            <Icon icon="solar:close-circle-linear" className="size-3" />
                                            {errors.jenis_arsip}
                                        </p>
                                    )}
                                </div>

                                <div className="grid gap-5 md:grid-cols-2">
                                    <div className="space-y-2">
                                        <label htmlFor="retensi_aktif_tahun" className="text-sm font-medium">
                                            Retensi Aktif (Tahun)
                                        </label>
                                        <input
                                            id="retensi_aktif_tahun"
                                            type="number"
                                            value={data.retensi_aktif_tahun}
                                            onChange={(e) => setData('retensi_aktif_tahun', Number(e.target.value))}
                                            className="border-input bg-background ring-offset-background placeholder:text-muted-foreground flex h-10 w-full rounded-lg border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                            min={0}
                                        />
                                        {errors.retensi_aktif_tahun && (
                                            <p className="flex items-center gap-1 text-xs text-red-500">
                                                <Icon icon="solar:close-circle-linear" className="size-3" />
                                                {errors.retensi_aktif_tahun}
                                            </p>
                                        )}
                                    </div>
                                    <div className="space-y-2">
                                        <label htmlFor="retensi_inaktif_tahun" className="text-sm font-medium">
                                            Retensi Inaktif (Tahun)
                                        </label>
                                        <input
                                            id="retensi_inaktif_tahun"
                                            type="number"
                                            value={data.retensi_inaktif_tahun}
                                            onChange={(e) => setData('retensi_inaktif_tahun', Number(e.target.value))}
                                            className="border-input bg-background ring-offset-background placeholder:text-muted-foreground flex h-10 w-full rounded-lg border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                            min={0}
                                        />
                                        {errors.retensi_inaktif_tahun && (
                                            <p className="flex items-center gap-1 text-xs text-red-500">
                                                <Icon icon="solar:close-circle-linear" className="size-3" />
                                                {errors.retensi_inaktif_tahun}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label htmlFor="nasib_akhir" className="text-sm font-medium">
                                        Nasib Akhir
                                    </label>
                                    <select
                                        id="nasib_akhir"
                                        value={data.nasib_akhir}
                                        onChange={(e) => setData('nasib_akhir', e.target.value)}
                                        className="border-input bg-background ring-offset-background flex h-10 w-full rounded-lg border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                    >
                                        <option value="musnah">Musnah</option>
                                        <option value="permanen">Permanen</option>
                                        <option value="dinilai_kembali">Dinilai Kembali</option>
                                    </select>
                                    {errors.nasib_akhir && (
                                        <p className="flex items-center gap-1 text-xs text-red-500">
                                            <Icon icon="solar:close-circle-linear" className="size-3" />
                                            {errors.nasib_akhir}
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <label htmlFor="dasar_pertimbangan" className="text-sm font-medium">
                                        Dasar Pertimbangan
                                    </label>
                                    <textarea
                                        id="dasar_pertimbangan"
                                        value={data.dasar_pertimbangan}
                                        onChange={(e) => setData('dasar_pertimbangan', e.target.value)}
                                        className="border-input bg-background ring-offset-background placeholder:text-muted-foreground flex min-h-[80px] w-full rounded-lg border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                        placeholder="Masukkan dasar pertimbangan"
                                    />
                                    {errors.dasar_pertimbangan && (
                                        <p className="flex items-center gap-1 text-xs text-red-500">
                                            <Icon icon="solar:close-circle-linear" className="size-3" />
                                            {errors.dasar_pertimbangan}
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
                                        <p className="text-muted-foreground text-xs">JRA dapat digunakan jika aktif</p>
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
                                    {processing ? 'Menyimpan...' : 'Perbarui'}
                                </button>
                                <Link
                                    href="/admin/retentions"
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
