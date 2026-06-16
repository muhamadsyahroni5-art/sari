import FlashMessages from '@/components/flash-messages';
import DigitizationForm from '@/components/forms/DigitizationForm';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, useForm, usePage } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { Link } from '@inertiajs/react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Alih Media', href: '/admin/digitizations' },
    { title: 'Registrasi', href: '/admin/digitizations' },
    { title: 'Tambah', href: '/admin/digitizations/create' },
];

interface Archive {
    id: number;
    nomor_arsip: string;
    judul_arsip: string;
}

export default function DigitizationsCreate({ archives }: { archives: Archive[] }) {
    const { props } = usePage();
    const flash = props.flash as Record<string, string> | undefined;
    const { data, setData, post, processing, errors } = useForm({
        nomor_register: '',
        archive_id: '',
        jumlah_berkas: '',
        satuan: 'berkas',
        kondisi_fisik: 'baik',
        jenis_alih_media: 'scan',
        media_asal: '',
        media_hasil: '',
        resolusi: '',
        dasar_hukum: '',
        tgl_mulai: '',
        tgl_selesai: '',
        ketua_tim: '',
        anggota_tim: [] as string[],
        catatan: '',
    });

    function submit(e: React.FormEvent) {
        e.preventDefault();
        post('/admin/digitizations');
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Tambah Registrasi Alih Media" />
            <div className="flex h-full flex-1 flex-col gap-6 rounded-xl p-4">
                <div className="flex items-center gap-4">
                    <Link href="/admin/digitizations" className="hover:bg-muted text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-all">
                        <ArrowLeft className="size-4" />
                        Kembali
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">Tambah Registrasi</h1>
                        <p className="text-muted-foreground mt-0.5 text-sm">Buat registrasi alih media baru</p>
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
                    submitLabel="Simpan"
                />
            </div>
        </AppLayout>
    );
}
