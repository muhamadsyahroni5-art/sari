import FlashMessages from '@/components/flash-messages';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { ArrowLeft, Save, ScrollText } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Surat Menyurat', href: '/admin/dispositions' },
    { title: 'Disposisi', href: '/admin/dispositions' },
    { title: 'Edit', href: '' },
];

interface UnitOption {
    kode_unit: string;
    nama_unit: string;
}

interface DispositionData {
    id: number;
    kepada_kode_unit: string;
    catatan_instruksi: string | null;
    deadline_tindak_lanjut: string | null;
}

export default function DispositionsEdit({ disposition, units }: { disposition: DispositionData; units: UnitOption[] }) {
    const { props } = usePage();
    const flash = props.flash as Record<string, string> | undefined;
    const { data, setData, put, processing, errors } = useForm({
        kepada_kode_unit: disposition.kepada_kode_unit,
        catatan_instruksi: disposition.catatan_instruksi ?? '',
        deadline_tindak_lanjut: disposition.deadline_tindak_lanjut ?? '',
    });

    function submit(e: React.FormEvent) {
        e.preventDefault();
        put(`/admin/dispositions/${disposition.id}`);
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Edit Disposisi" />
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
                <div className="flex items-center gap-4">
                    <Link href="/admin/dispositions" className="hover:bg-muted inline-flex items-center gap-1 rounded-md px-2 py-1 text-sm">
                        <ArrowLeft className="size-4" />
                        Kembali
                    </Link>
                    <div className="flex flex-col">
                        <h1 className="text-2xl font-bold tracking-tight">Edit Disposisi</h1>
                        <p className="text-muted-foreground text-sm">Perbarui disposisi yang telah dibuat</p>
                    </div>
                </div>

                <FlashMessages success={flash?.success} error={flash?.error} />

                <div className="max-w-2xl">
                    <form onSubmit={submit} className="space-y-6">
                        <div className="glass-strong space-y-6 rounded-xl p-6">
                            <div className="flex items-center gap-2 text-lg font-semibold">
                                <ScrollText className="size-5" />
                                Informasi Disposisi
                            </div>

                            <div className="space-y-2">
                                <label htmlFor="kepada_kode_unit" className="text-sm font-medium">
                                    Kepada Unit
                                </label>
                                <select
                                    id="kepada_kode_unit"
                                    value={data.kepada_kode_unit}
                                    onChange={(e) => setData('kepada_kode_unit', e.target.value)}
                                    className="border-input bg-background ring-offset-background focus-visible:ring-ring flex h-10 w-full rounded-lg border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                >
                                    <option value="">Pilih unit tujuan</option>
                                    {units.map((u) => (
                                        <option key={u.kode_unit} value={u.kode_unit}>
                                            {u.nama_unit}
                                        </option>
                                    ))}
                                </select>
                                {errors.kepada_kode_unit && (
                                    <p className="flex items-center gap-1 text-xs text-red-500">
                                        <span className="size-1.5 rounded-full bg-red-500" />
                                        {errors.kepada_kode_unit}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <label htmlFor="catatan_instruksi" className="text-sm font-medium">
                                    Catatan Instruksi
                                </label>
                                <textarea
                                    id="catatan_instruksi"
                                    value={data.catatan_instruksi}
                                    onChange={(e) => setData('catatan_instruksi', e.target.value)}
                                    rows={4}
                                    className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex w-full rounded-lg border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                    placeholder="Tulis catatan instruksi disposisi"
                                />
                                {errors.catatan_instruksi && (
                                    <p className="flex items-center gap-1 text-xs text-red-500">
                                        <span className="size-1.5 rounded-full bg-red-500" />
                                        {errors.catatan_instruksi}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <label htmlFor="deadline_tindak_lanjut" className="text-sm font-medium">
                                    Deadline Tindak Lanjut
                                </label>
                                <input
                                    id="deadline_tindak_lanjut"
                                    type="date"
                                    value={data.deadline_tindak_lanjut}
                                    onChange={(e) => setData('deadline_tindak_lanjut', e.target.value)}
                                    className="border-input bg-background ring-offset-background focus-visible:ring-ring flex h-10 w-full rounded-lg border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                />
                                {errors.deadline_tindak_lanjut && (
                                    <p className="flex items-center gap-1 text-xs text-red-500">
                                        <span className="size-1.5 rounded-full bg-red-500" />
                                        {errors.deadline_tindak_lanjut}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <button
                                type="submit"
                                disabled={processing}
                                className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all active:scale-95 disabled:opacity-50"
                            >
                                <Save className="size-4" />
                                {processing ? 'Menyimpan...' : 'Perbarui'}
                            </button>
                            <Link
                                href="/admin/dispositions"
                                className="hover:bg-muted inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors"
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
