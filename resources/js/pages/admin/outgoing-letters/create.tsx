import FlashMessages from '@/components/flash-messages';
import LetterForm, { type KlasifikasiOption, type LetterFormData } from '@/components/forms/LetterForm';
import CardBox from '@/components/shared/CardBox';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Icon } from '@iconify/react';
import { Head, Link, usePage } from '@inertiajs/react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Surat Menyurat', href: '/admin/outgoing-letters' },
    { title: 'Surat Keluar', href: '/admin/outgoing-letters' },
    { title: 'Tambah', href: '/admin/outgoing-letters/create' },
];

export default function OutgoingLettersCreate({ classifications, nomor_agenda }: { classifications: KlasifikasiOption[]; nomor_agenda: string }) {
    const flash = usePage().props.flash as Record<string, string> | undefined;
    const today = new Date().toISOString().split('T')[0];

    const initialData: LetterFormData = {
        nomor_agenda,
        kode_klasifikasi: '',
        nomor_surat: '',
        tanggal_surat: today,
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
            <Head title="Tambah Surat Keluar" />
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
                                <h1 className="card-title text-xl">Tambah Surat Keluar</h1>
                                <p className="text-muted-foreground mt-0.5 text-xs">Nomor agenda akan digenerate otomatis</p>
                            </div>
                        </div>
                    </div>
                </CardBox>

                <FlashMessages success={flash?.success} error={flash?.error} />

                <LetterForm
                    type="keluar"
                    classifications={classifications}
                    initialData={initialData}
                    submitUrl="/admin/outgoing-letters"
                    backUrl="/admin/outgoing-letters"
                    submitLabel="Simpan"
                    formTitle="Form Surat Keluar"
                    formSubtitle="Lengkapi data surat keluar di bawah ini"
                    allowArchiveOnCreate
                />
            </div>
        </AppLayout>
    );
}
