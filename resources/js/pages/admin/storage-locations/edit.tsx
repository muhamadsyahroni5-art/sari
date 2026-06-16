import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { Icon } from '@iconify/react';
import FlashMessages from '@/components/flash-messages';
import CardBox from '@/components/shared/CardBox';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Master Data', href: '/admin/storage-locations' },
    { title: 'Lokasi Penyimpanan', href: '/admin/storage-locations' },
    { title: 'Edit', href: '' },
];

interface StorageLocation {
    id: number;
    ruang: string;
    rak: string | null;
    box: string | null;
    map: string | null;
    keterangan: string | null;
    display_name: string;
}

export default function StorageLocationsEdit({ location }: { location: StorageLocation }) {
    const { props } = usePage();
    const flash = props.flash as Record<string, string> | undefined;
    const { data, setData, put, processing, errors } = useForm({
        ruang: location.ruang,
        rak: location.rak ?? '',
        box: location.box ?? '',
        map: location.map ?? '',
        keterangan: location.keterangan ?? '',
    });

    function submit(e: React.FormEvent) {
        e.preventDefault();
        put(`/admin/storage-locations/${location.id}`);
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Edit Lokasi Penyimpanan" />
            <div className="flex flex-col gap-6">
                <CardBox>
                    <div className="p-6">
                        <div className="flex items-center gap-4">
                            <Link href="/admin/storage-locations" className="hover:bg-muted inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground">
                                <Icon icon="solar:arrow-left-linear" className="size-4" />
                                Kembali
                            </Link>
                            <span className="flex items-center justify-center size-14 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 text-primary">
                                <Icon icon="solar:map-point-linear" className="size-7" />
                            </span>
                            <div>
                                <h1 className="card-title text-xl">Edit Lokasi Penyimpanan</h1>
                                <p className="text-muted-foreground text-xs mt-0.5">{location.display_name}</p>
                            </div>
                        </div>
                    </div>
                </CardBox>

                <FlashMessages success={flash?.success} error={flash?.error} />

                <div>
                    <form onSubmit={submit}>
                        <CardBox>
                            <div className="p-6 border-b border-ld">
                                <div className="flex items-center gap-3">
                                    <span className="flex items-center justify-center size-10 rounded-lg bg-gradient-to-br from-primary/20 to-primary/5">
                                        <Icon icon="solar:map-point-linear" className="size-5 text-primary" />
                                    </span>
                                    <div>
                                        <h2 className="font-semibold">Informasi Lokasi</h2>
                                        <p className="text-muted-foreground text-xs">Edit lokasi penyimpanan arsip</p>
                                    </div>
                                </div>
                            </div>
                            <div className="p-6 space-y-5">
                                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                                    <div className="space-y-2">
                                        <label htmlFor="ruang" className="text-sm font-medium">Ruang <span className="text-destructive">*</span></label>
                                        <input id="ruang" type="text" value={data.ruang} onChange={e => setData('ruang', e.target.value)}
                                            className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-offset-2 flex h-10 w-full rounded-lg border px-3 py-2 text-sm focus-visible:outline-none"
                                            placeholder="Gedung A Lt. 2 / Ruang 201" />
                                        {errors.ruang && <p className="flex items-center gap-1 text-xs text-red-500"><Icon icon="solar:close-circle-linear" className="size-3" />{errors.ruang}</p>}
                                    </div>
                                    <div className="space-y-2">
                                        <label htmlFor="rak" className="text-sm font-medium">Rak</label>
                                        <input id="rak" type="text" value={data.rak} onChange={e => setData('rak', e.target.value)}
                                            className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-offset-2 flex h-10 w-full rounded-lg border px-3 py-2 text-sm focus-visible:outline-none"
                                            placeholder="Rak 01" />
                                        {errors.rak && <p className="flex items-center gap-1 text-xs text-red-500"><Icon icon="solar:close-circle-linear" className="size-3" />{errors.rak}</p>}
                                    </div>
                                    <div className="space-y-2">
                                        <label htmlFor="box" className="text-sm font-medium">Box</label>
                                        <input id="box" type="text" value={data.box} onChange={e => setData('box', e.target.value)}
                                            className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-offset-2 flex h-10 w-full rounded-lg border px-3 py-2 text-sm focus-visible:outline-none"
                                            placeholder="Box A-1" />
                                        {errors.box && <p className="flex items-center gap-1 text-xs text-red-500"><Icon icon="solar:close-circle-linear" className="size-3" />{errors.box}</p>}
                                    </div>
                                    <div className="space-y-2">
                                        <label htmlFor="map" className="text-sm font-medium">Map</label>
                                        <input id="map" type="text" value={data.map} onChange={e => setData('map', e.target.value)}
                                            className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-offset-2 flex h-10 w-full rounded-lg border px-3 py-2 text-sm focus-visible:outline-none"
                                            placeholder="Map 01" />
                                        {errors.map && <p className="flex items-center gap-1 text-xs text-red-500"><Icon icon="solar:close-circle-linear" className="size-3" />{errors.map}</p>}
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label htmlFor="keterangan" className="text-sm font-medium">Keterangan</label>
                                    <textarea id="keterangan" value={data.keterangan} onChange={e => setData('keterangan', e.target.value)} rows={3}
                                        className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-offset-2 flex w-full rounded-lg border px-3 py-2 text-sm focus-visible:outline-none"
                                        placeholder="Keterangan tambahan (opsional)" />
                                    {errors.keterangan && <p className="flex items-center gap-1 text-xs text-red-500"><Icon icon="solar:close-circle-linear" className="size-3" />{errors.keterangan}</p>}
                                </div>
                            </div>
                            <div className="px-6 py-4 border-t border-ld flex items-center gap-3">
                                <button type="submit" disabled={processing}
                                    className="bg-primary text-primary-foreground hover:bg-primary/90 transition-all active:scale-95 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium disabled:opacity-50">
                                    <Icon icon="solar:save-linear" className="size-4" />
                                    {processing ? 'Menyimpan...' : 'Perbarui'}
                                </button>
                                <Link href="/admin/storage-locations"
                                    className="hover:bg-muted inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors">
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
