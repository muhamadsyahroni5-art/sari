import FlashMessages from '@/components/flash-messages';
import LetterForm, { type KlasifikasiOption, type LetterFormData } from '@/components/forms/LetterForm';
import CardBox from '@/components/shared/CardBox';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Icon } from '@iconify/react';
import { Head, Link, usePage } from '@inertiajs/react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Surat Menyurat', href: '/admin/incoming-letters' },
    { title: 'Surat Masuk', href: '/admin/incoming-letters' },
    { title: 'Tambah', href: '/admin/incoming-letters/create' },
];

export default function IncomingLettersCreate({ classifications, nomor_agenda }: { classifications: KlasifikasiOption[]; nomor_agenda: string }) {
    const flash = usePage().props.flash as Record<string, string> | undefined;

    const initialData: LetterFormData = {
        nomor_agenda,
        kode_klasifikasi: '',
        nomor_surat: '',
        tanggal_surat: '',
        pengirim: '',
        indeks: '',
        isi_ringkas: '',
        keterangan: '',
        penerima: '',
        tujuan: '',
        isi_surat: '',
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Tambah Surat Masuk" />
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
                                <h1 className="card-title text-xl">Tambah Surat Masuk</h1>
                                <p className="text-muted-foreground mt-0.5 text-xs">Nomor agenda akan digenerate otomatis</p>
                            </div>
                        </div>
                    </div>
                </CardBox>

                <FlashMessages success={flash?.success} error={flash?.error} />

                <LetterForm
                    type="masuk"
                    classifications={classifications}
                    initialData={initialData}
                    submitUrl="/admin/incoming-letters"
                    backUrl="/admin/incoming-letters"
                    submitLabel="Simpan"
                    formTitle="Form Surat Masuk"
                    formSubtitle="Lengkapi data surat masuk di bawah ini"
                    allowArchiveOnCreate
                />
            </div>
        </AppLayout>
    );
}
