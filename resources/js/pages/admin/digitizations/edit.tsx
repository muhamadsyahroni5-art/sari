import FlashMessages from '@/components/flash-messages';
import DigitizationForm from '@/components/forms/DigitizationForm';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Alih Media', href: '/admin/digitizations' },
    { title: 'Edit', href: '' },
];

interface Archive {
    id: number;
    nomor_arsip: string;
    judul_arsip: string;
}

interface Digitization {
    id: number;
    nomor_register: string;
    archive_id: number | null;
    jumlah_berkas: number;
    satuan: string | null;
    kondisi_fisik: string;
    jenis_alih_media: string;
    media_asal: string | null;
    media_hasil: string | null;
    resolusi: string | null;
    dasar_hukum: string | null;
    tgl_mulai: string | null;
    tgl_selesai: string | null;
    ketua_tim: string | null;
    anggota_tim: string[] | null;
    catatan: string | null;
}

export default function DigitizationsEdit({ digitization, archives }: { digitization: Digitization; archives: Archive[] }) {
    const { props } = usePage();
    const flash = props.flash as Record<string, string> | undefined;
    const { data, setData, put, processing, errors } = useForm({
        nomor_register: digitization.nomor_register,
        archive_id: digitization.archive_id?.toString() ?? '',
        jumlah_berkas: digitization.jumlah_berkas.toString(),
        satuan: digitization.satuan ?? 'berkas',
        kondisi_fisik: digitization.kondisi_fisik,
        jenis_alih_media: digitization.jenis_alih_media,
        media_asal: digitization.media_asal ?? '',
        media_hasil: digitization.media_hasil ?? '',
        resolusi: digitization.resolusi ?? '',
        dasar_hukum: digitization.dasar_hukum ?? '',
        tgl_mulai: digitization.tgl_mulai ?? '',
        tgl_selesai: digitization.tgl_selesai ?? '',
        ketua_tim: digitization.ketua_tim ?? '',
        anggota_tim: digitization.anggota_tim ?? [] as string[],
        catatan: digitization.catatan ?? '',
    });

    function submit(e: React.FormEvent) {
        e.preventDefault();
        put(`/admin/digitizations/${digitization.id}`);
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Edit Registrasi Alih Media" />
            <div className="flex h-full flex-1 flex-col gap-6 rounded-xl p-4">
                <div className="flex items-center gap-4">
                    <Link href="/admin/digitizations" className="hover:bg-muted text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-all">
                        <ArrowLeft className="size-4" />
                        Kembali
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">Edit Registrasi</h1>
                        <p className="text-muted-foreground mt-0.5 text-sm">{digitization.nomor_register}</p>
                    </div>
                </div>

                <FlashMessages success={flash?.success} error={flash?.error} />

                <DigitizationForm
                    archives={archives}
                    data={data}
                    setData={setData}
                    errors={errors}
                    processing={processing}
                    onSubmit={submit}
                    submitLabel="Perbarui"
                />
            </div>
        </AppLayout>
    );
}
