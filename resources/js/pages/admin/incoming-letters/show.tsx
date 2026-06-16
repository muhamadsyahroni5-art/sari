import FlashMessages from '@/components/flash-messages';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { ArrowLeft, CheckCircle, FileText, Mail, User } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Surat Menyurat', href: '/admin/incoming-letters' },
    { title: 'Surat Masuk', href: '/admin/incoming-letters' },
    { title: 'Detail', href: '' },
];

interface Classification {
    nama_klasifikasi: string;
}

interface Unit {
    nama_unit: string;
}

interface User {
    name: string;
}

interface File {
    id: number;
    nama_file: string;
    original_name: string;
}

interface Disposition {
    id: number;
    status: string;
    kepadaUnit: { nama_unit: string } | null;
    dariUser: { name: string } | null;
}

interface IncomingLetter {
    id: number;
    perihal: string;
    pengirim: string;
    nomor_surat: string;
    tanggal_surat: string;
    status: string;
    catatan: string | null;
    classification: Classification | null;
    unitTujuan: Unit | null;
    creator: User | null;
    verifier: User | null;
    files: File[];
    dispositions: Disposition[];
}

function statusBadge(status: string) {
    const colors: Record<string, string> = {
        terverifikasi: 'bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300',
        ditolak: 'bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300',
        menunggu: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/50 dark:text-yellow-300',
        diproses: 'bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300',
    };
    return colors[status] || 'bg-gray-100 text-gray-700 dark:bg-gray-900/50 dark:text-gray-300';
}

export default function IncomingLettersShow({ letter }: { letter: IncomingLetter }) {
    const flash = usePage().props.flash as Record<string, string> | undefined;

    function handleVerify() {
        router.post(`/admin/incoming-letters/${letter.id}/verify`);
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Detail Surat Masuk" />
            <div className="flex h-full flex-1 flex-col gap-6 rounded-xl p-4">
                <div className="flex items-center gap-4">
                    <Link
                        href="/admin/incoming-letters"
                        className="hover:bg-muted inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-sm font-medium transition-colors"
                    >
                        <ArrowLeft className="size-4" />
                        Kembali
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">Detail Surat Masuk</h1>
                        <p className="text-muted-foreground text-sm">Informasi lengkap surat masuk</p>
                    </div>
                </div>

                <FlashMessages success={flash?.success} error={flash?.error} />

                <div className="glass-strong rounded-xl p-6">
                    <div className="mb-6 flex items-center gap-3">
                        <div className="bg-primary/10 flex size-10 items-center justify-center rounded-lg">
                            <Mail className="text-primary size-5" />
                        </div>
                        <div>
                            <h2 className="text-muted-foreground text-xs font-medium tracking-wider uppercase">Informasi Surat</h2>
                        </div>
                    </div>
                    <dl className="grid gap-4 lg:grid-cols-3">
                        <div className="space-y-1">
                            <dt className="text-muted-foreground text-xs font-medium tracking-wider uppercase">Perihal</dt>
                            <dd className="font-medium">{letter.perihal}</dd>
                        </div>
                        <div className="space-y-1">
                            <dt className="text-muted-foreground text-xs font-medium tracking-wider uppercase">Pengirim</dt>
                            <dd>{letter.pengirim}</dd>
                        </div>
                        <div className="space-y-1">
                            <dt className="text-muted-foreground text-xs font-medium tracking-wider uppercase">Nomor Surat</dt>
                            <dd className="font-mono text-xs">{letter.nomor_surat}</dd>
                        </div>
                        <div className="space-y-1">
                            <dt className="text-muted-foreground text-xs font-medium tracking-wider uppercase">Tanggal Surat</dt>
                            <dd>{letter.tanggal_surat}</dd>
                        </div>
                        <div className="space-y-1">
                            <dt className="text-muted-foreground text-xs font-medium tracking-wider uppercase">Klasifikasi</dt>
                            <dd>{letter.classification?.nama_klasifikasi ?? '-'}</dd>
                        </div>
                        <div className="space-y-1">
                            <dt className="text-muted-foreground text-xs font-medium tracking-wider uppercase">Unit Tujuan</dt>
                            <dd>{letter.unitTujuan?.nama_unit ?? '-'}</dd>
                        </div>
                        <div className="space-y-1">
                            <dt className="text-muted-foreground text-xs font-medium tracking-wider uppercase">Status</dt>
                            <dd>
                                <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${statusBadge(letter.status)}`}>
                                    {letter.status}
                                </span>
                            </dd>
                        </div>
                        {letter.catatan && (
                            <div className="space-y-1 lg:col-span-3">
                                <dt className="text-muted-foreground text-xs font-medium tracking-wider uppercase">Catatan</dt>
                                <dd>{letter.catatan}</dd>
                            </div>
                        )}
                    </dl>
                </div>

                <div className="glass-strong rounded-xl p-6">
                    <div className="mb-6 flex items-center gap-3">
                        <div className="bg-primary/10 flex size-10 items-center justify-center rounded-lg">
                            <User className="text-primary size-5" />
                        </div>
                        <div>
                            <h2 className="text-muted-foreground text-xs font-medium tracking-wider uppercase">Informasi Pengguna</h2>
                        </div>
                    </div>
                    <dl className="grid gap-4 lg:grid-cols-3">
                        <div className="space-y-1">
                            <dt className="text-muted-foreground text-xs font-medium tracking-wider uppercase">Dibuat Oleh</dt>
                            <dd>{letter.creator?.name ?? '-'}</dd>
                        </div>
                        <div className="space-y-1">
                            <dt className="text-muted-foreground text-xs font-medium tracking-wider uppercase">Diverifikasi Oleh</dt>
                            <dd>{letter.verifier?.name ?? '-'}</dd>
                        </div>
                    </dl>
                </div>

                {letter.files.length > 0 && (
                    <div className="glass-strong rounded-xl p-6">
                        <div className="mb-6 flex items-center gap-3">
                            <div className="bg-primary/10 flex size-10 items-center justify-center rounded-lg">
                                <FileText className="text-primary size-5" />
                            </div>
                            <div>
                                <h2 className="text-muted-foreground text-xs font-medium tracking-wider uppercase">File Lampiran</h2>
                            </div>
                        </div>
                        <div className="space-y-2">
                            {letter.files.map((file) => (
                                <div key={file.id} className="flex items-center gap-2 text-sm">
                                    <FileText className="text-muted-foreground size-4" />
                                    <span>{file.original_name}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {letter.dispositions.length > 0 && (
                    <div className="glass-strong rounded-xl p-6">
                        <div className="mb-6 flex items-center gap-3">
                            <div className="bg-primary/10 flex size-10 items-center justify-center rounded-lg">
                                <FileText className="text-primary size-5" />
                            </div>
                            <div>
                                <h2 className="text-muted-foreground text-xs font-medium tracking-wider uppercase">Disposisi</h2>
                            </div>
                        </div>
                        <div className="space-y-2">
                            {letter.dispositions.map((d) => (
                                <div key={d.id} className="flex items-center justify-between rounded-lg border px-4 py-2 text-sm">
                                    <span>
                                        {d.dariUser?.name ?? '-'} &rarr; {d.kepadaUnit?.nama_unit ?? '-'}
                                    </span>
                                    <span className="text-muted-foreground">{d.status}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {letter.status === 'menunggu' && (
                    <div className="flex gap-3">
                        <button
                            onClick={handleVerify}
                            className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all active:scale-95"
                        >
                            <CheckCircle className="size-4" />
                            Verifikasi
                        </button>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
