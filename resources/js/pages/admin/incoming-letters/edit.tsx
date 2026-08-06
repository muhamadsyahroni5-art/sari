import FlashMessages from '@/components/flash-messages';
import LetterForm, { type KlasifikasiOption, type LetterExistingFile, type LetterFormData } from '@/components/forms/LetterForm';
import CardBox from '@/components/shared/CardBox';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Icon } from '@iconify/react';
import { Head, Link, usePage } from '@inertiajs/react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Surat Menyurat', href: '/admin/incoming-letters' },
    { title: 'Surat Masuk', href: '/admin/incoming-letters' },
    { title: 'Edit', href: '' },
];

interface IncomingLetter {
    id: number;
    nomor_agenda: string;
    nomor_surat: string;
    tanggal_surat: string;
    pengirim: string;
    isi_ringkas: string | null;
    indeks: string | null;
    keterangan: string | null;
    penerima: string | null;
    kode_klasifikasi: string;
    files?: LetterExistingFile[];
}

export default function IncomingLettersEdit({ letter, classifications }: { letter: IncomingLetter; classifications: KlasifikasiOption[] }) {
    const flash = usePage().props.flash as Record<string, string> | undefined;

    const initialData: LetterFormData = {
        nomor_agenda: letter.nomor_agenda,
        kode_klasifikasi: letter.kode_klasifikasi,
        nomor_surat: letter.nomor_surat,
        tanggal_surat: letter.tanggal_surat,
        pengirim: letter.pengirim,
        indeks: letter.indeks ?? '',
        isi_ringkas: letter.isi_ringkas ?? '',
        keterangan: letter.keterangan ?? '',
        penerima: letter.penerima ?? '',
        tujuan: '',
        isi_surat: '',
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Edit Surat Masuk" />
            <div className="flex flex-col gap-6">
                <CardBox>
                    <div className="p-6">
                        <div className="flex items-center gap-4">
                            <Button variant="ghost" size="icon" className="size-10 rounded-full" asChild>
                                <Link href="/admin/incoming-letters">
                                    <Icon icon="solar:arrow-left-linear" className="size-5" />
                                </Link>
                            </Button>
                            <span className="from-primary/20 to-primary/5 text-primary flex size-14 items-center justify-center rounded-xl bg-gradient-to-br">
                                <Icon icon="solar:letter-linear" className="size-7" />
                            </span>
                            <div>
                                <h1 className="card-title text-xl">Edit Surat Masuk</h1>
                                <p className="text-muted-foreground mt-0.5 text-xs">Perbarui informasi surat masuk</p>
                            </div>
                        </div>
                    </div>
                </CardBox>

                <FlashMessages success={flash?.success} error={flash?.error} />

                <LetterForm
                    type="masuk"
                    classifications={classifications}
                    initialData={initialData}
                    submitUrl={`/admin/incoming-letters/${letter.id}`}
                    method="PUT"
                    backUrl="/admin/incoming-letters"
                    submitLabel="Simpan Perubahan"
                    formTitle="Form Surat Masuk"
                    formSubtitle="Lengkapi data surat masuk di bawah ini"
                    existingFiles={letter.files}
                    downloadBaseUrl={`/admin/incoming-letters/${letter.id}/files`}
                    nomorAgendaEditable
                />
            </div>
        </AppLayout>
    );
}
