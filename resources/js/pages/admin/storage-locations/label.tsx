import CardBox from '@/components/shared/CardBox';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Icon } from '@iconify/react';
import { Head, Link } from '@inertiajs/react';

interface BerkasData {
    id: number;
    nomor_berkas: string;
    nama_berkas: string;
    kode_klasifikasi: string;
    tahun: number;
    nomor_map: string | null;
}

interface LocationData {
    id: number;
    kode_boks: string | null;
    ruang: string;
    rak: string | null;
    box: string | null;
    keterangan: string | null;
    display_name: string;
    berkas: BerkasData[];
}

export default function StorageLocationsLabel({ location }: { location: LocationData }) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Master Data', href: '/admin/storage-locations' },
        { title: 'Lokasi Penyimpanan', href: '/admin/storage-locations' },
        { title: 'Preview Label', href: `/admin/storage-locations/${location.id}/label` },
    ];

    const rows = [
        ['Kode Boks', location.kode_boks],
        ['Lokasi Simpan', location.display_name],
        ['Jumlah Berkas', location.berkas.length],
        ['Keterangan', location.keterangan],
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Preview Label Boks" />
            <div className="flex flex-col gap-6">
                <CardBox>
                    <div className="flex flex-wrap items-center justify-between gap-4 p-6">
                        <div className="flex items-center gap-4">
                            <Link
                                href={`/admin/storage-locations/${location.id}`}
                                className="hover:bg-muted text-muted-foreground hover:text-foreground inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm transition-colors"
                            >
                                <Icon icon="solar:arrow-left-linear" className="size-4" />
                                Kembali
                            </Link>
                            <div>
                                <h1 className="card-title text-xl">Preview Label Boks</h1>
                                <p className="text-muted-foreground mt-0.5 text-xs">{location.display_name}</p>
                            </div>
                        </div>
                        <a
                            href={`/admin/storage-locations/${location.id}/label/download`}
                            className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all"
                        >
                            <Icon icon="solar:download-minimalistic-linear" className="size-4" />
                            Download PDF
                        </a>
                    </div>
                </CardBox>

                <CardBox>
                    <div className="p-6">
                        <p className="text-muted-foreground mb-3 text-xs">Pratinjau label ukuran 15 × 10 cm</p>
                        <div
                            className="mx-auto w-full max-w-[15cm] border-2 border-black bg-white p-[6mm] text-black"
                            style={{ aspectRatio: '3 / 2' }}
                        >
                            <div className="border-b-2 border-black pb-1 text-center">
                                <img src="/logo-kemenag1.png" alt="Kemenag" className="mx-auto mb-1 h-[52px]" />
                                <p className="text-[16pt] leading-tight font-bold tracking-[4px]">ARSIP</p>
                                <p className="text-[9pt] font-bold tracking-wide uppercase">Kantor Kementerian Agama Kabupaten Lebak</p>
                            </div>
                            <table className="mt-2 w-full border-collapse text-[9pt]">
                                <tbody>
                                    {rows.map(([label, value]) => (
                                        <tr key={String(label)}>
                                            <td className="w-[32%] py-1 pr-1 align-top font-bold">{label}</td>
                                            <td className="w-[3%] py-1 text-center align-top">:</td>
                                            <td className="w-[65%] py-1 align-top">{value || '-'}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            <table className="mt-2 w-full border-collapse text-[7pt]">
                                <thead>
                                    <tr>
                                        <th className="border border-black px-1 text-left">Nomor</th>
                                        <th className="border border-black px-1 text-left">Nama Berkas</th>
                                        <th className="border border-black px-1 text-left">Map</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {location.berkas.map((berkas) => (
                                        <tr key={berkas.id}>
                                            <td className="border border-black px-1">{berkas.nomor_berkas}</td>
                                            <td className="border border-black px-1">{berkas.nama_berkas}</td>
                                            <td className="border border-black px-1">{berkas.nomor_map ?? '-'}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </CardBox>
            </div>
        </AppLayout>
    );
}
