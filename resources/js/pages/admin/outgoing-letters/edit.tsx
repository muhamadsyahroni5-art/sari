import FlashMessages from '@/components/flash-messages';
import LetterForm, { type KlasifikasiOption, type LetterExistingFile, type LetterFormData } from '@/components/forms/LetterForm';
import CardBox from '@/components/shared/CardBox';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Icon } from '@iconify/react';
import { Head, Link, usePage } from '@inertiajs/react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Surat Menyurat', href: '/admin/outgoing-letters' },
    { title: 'Surat Keluar', href: '/admin/outgoing-letters' },
    { title: 'Edit', href: '' },
];

interface OutgoingLetter {
    id: number;
    nomor_agenda: string | null;
    nomor_surat: string | null;
    tanggal_surat: string | null;
    tujuan: string;
    keterangan: string | null;
    isi_surat: string;
    kode_klasifikasi: string;
    files?: LetterExistingFile[];
}

export default function OutgoingLettersEdit({ letter, classifications }: { letter: OutgoingLetter; classifications: KlasifikasiOption[] }) {
    const flash = usePage().props.flash as Record<string, string> | undefined;

    const initialData: LetterFormData = {
        nomor_agenda: letter.nomor_agenda ?? '',
        kode_klasifikasi: letter.kode_klasifikasi,
        nomor_surat: letter.nomor_surat ?? '',
        tanggal_surat: letter.tanggal_surat ?? new Date().toISOString().split('T')[0],
        pengirim: '',
        indeks: '',
        isi_ringkas: '',
        keterangan: letter.keterangan ?? '',
        penerima: '',
        tujuan: letter.tujuan,
        isi_surat: letter.isi_surat,
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Edit Surat Keluar" />
            <div className="flex flex-col gap-6">
                <CardBox>
                    <div className="p-6">
                        <div className="flex items-center gap-4">
                            <Button variant="ghost" size="icon" className="size-10 rounded-full" asChild>
                                <Link href="/admin/outgoing-letters">
                                    <Icon icon="solar:arrow-left-linear" className="size-5" />
                                </Link>
                            </Button>
                            <span className="from-primary/20 to-primary/5 text-primary flex size-14 items-center justify-center rounded-xl bg-gradient-to-br">
                                <Icon icon="solar:send-square-linear" className="size-7" />
                            </span>
                            <div>
                                <h1 className="card-title text-xl">Edit Surat Keluar</h1>
                                <p className="text-muted-foreground mt-0.5 text-xs">Perbarui informasi surat keluar</p>
                            </div>
                        </div>
                    </div>
                </CardBox>

                <FlashMessages success={flash?.success} error={flash?.error} />

                <LetterForm
                    type="keluar"
                    classifications={classifications}
                    initialData={initialData}
                    submitUrl={`/admin/outgoing-letters/${letter.id}`}
                    method="PUT"
                    backUrl="/admin/outgoing-letters"
                    submitLabel="Simpan Perubahan"
                    formTitle="Form Surat Keluar"
                    formSubtitle="Perbarui data surat keluar di bawah ini"
                    existingFiles={letter.files}
                    downloadBaseUrl={`/admin/outgoing-letters/${letter.id}/files`}
                />
            </div>
        </AppLayout>
    );
}
