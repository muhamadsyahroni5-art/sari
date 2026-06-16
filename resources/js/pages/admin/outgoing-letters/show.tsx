import FlashMessages from '@/components/flash-messages';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { ArrowLeft, Check, FileSignature, FileText, Send, ThumbsUp, User } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Surat Menyurat', href: '/admin/outgoing-letters' },
    { title: 'Surat Keluar', href: '/admin/outgoing-letters' },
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

interface OutgoingLetter {
    id: number;
    perihal: string;
    tujuan: string;
    nomor_surat: string;
    isi_surat: string;
    status: string;
    catatan: string | null;
    classification: Classification | null;
    unitPengirim: Unit | null;
    creator: User | null;
    reviewer: User | null;
    approver: User | null;
}

function statusBadge(status: string) {
    const colors: Record<string, string> = {
        terkirim: 'bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300',
        draft: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/50 dark:text-yellow-300',
        ditandatangani: 'bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300',
        disetujui: 'bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300',
        ditolak: 'bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300',
    };
    return colors[status] || 'bg-gray-100 text-gray-700 dark:bg-gray-900/50 dark:text-gray-300';
}

export default function OutgoingLettersShow({ letter }: { letter: OutgoingLetter }) {
    const flash = usePage().props.flash as Record<string, string> | undefined;

    function handleReview() {
        router.post(`/admin/outgoing-letters/${letter.id}/review`);
    }
    function handleApprove() {
        router.post(`/admin/outgoing-letters/${letter.id}/approve`);
    }
    function handleSign() {
        router.post(`/admin/outgoing-letters/${letter.id}/sign`);
    }
    function handleSend() {
        router.post(`/admin/outgoing-letters/${letter.id}/send`);
    }
    function showAction(requiredStatus: string): boolean {
        if (requiredStatus === 'draft') return letter.status === 'draft';
        if (requiredStatus === 'direview') return letter.status === 'direview';
        if (requiredStatus === 'disetujui') return letter.status === 'disetujui';
        if (requiredStatus === 'ditandatangani') return letter.status === 'ditandatangani';
        return false;
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Detail Surat Keluar" />
            <div className="flex h-full flex-1 flex-col gap-6 rounded-xl p-4">
                <div className="flex items-center gap-4">
                    <Link
                        href="/admin/outgoing-letters"
                        className="hover:bg-muted inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-sm font-medium transition-colors"
                    >
                        <ArrowLeft className="size-4" />
                        Kembali
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">Detail Surat Keluar</h1>
                        <p className="text-muted-foreground text-sm">Informasi lengkap surat keluar</p>
                    </div>
                </div>

                <FlashMessages success={flash?.success} error={flash?.error} />

                <div className="glass-strong rounded-xl p-6">
                    <div className="mb-6 flex items-center gap-3">
                        <div className="bg-primary/10 flex size-10 items-center justify-center rounded-lg">
                            <Send className="text-primary size-5" />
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
                            <dt className="text-muted-foreground text-xs font-medium tracking-wider uppercase">Tujuan</dt>
                            <dd>{letter.tujuan}</dd>
                        </div>
                        <div className="space-y-1">
                            <dt className="text-muted-foreground text-xs font-medium tracking-wider uppercase">Nomor Surat</dt>
                            <dd className="font-mono text-xs">{letter.nomor_surat}</dd>
                        </div>
                        <div className="space-y-1">
                            <dt className="text-muted-foreground text-xs font-medium tracking-wider uppercase">Klasifikasi</dt>
                            <dd>{letter.classification?.nama_klasifikasi ?? '-'}</dd>
                        </div>
                        <div className="space-y-1">
                            <dt className="text-muted-foreground text-xs font-medium tracking-wider uppercase">Unit Pengirim</dt>
                            <dd>{letter.unitPengirim?.nama_unit ?? '-'}</dd>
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
                            <dt className="text-muted-foreground text-xs font-medium tracking-wider uppercase">Direview Oleh</dt>
                            <dd>{letter.reviewer?.name ?? '-'}</dd>
                        </div>
                        <div className="space-y-1">
                            <dt className="text-muted-foreground text-xs font-medium tracking-wider uppercase">Disetujui Oleh</dt>
                            <dd>{letter.approver?.name ?? '-'}</dd>
                        </div>
                    </dl>
                </div>

                {letter.isi_surat && (
                    <div className="glass-strong rounded-xl p-6">
                        <div className="mb-6 flex items-center gap-3">
                            <div className="bg-primary/10 flex size-10 items-center justify-center rounded-lg">
                                <FileText className="text-primary size-5" />
                            </div>
                            <div>
                                <h2 className="text-muted-foreground text-xs font-medium tracking-wider uppercase">Isi Surat</h2>
                            </div>
                        </div>
                        <p className="text-sm whitespace-pre-wrap">{letter.isi_surat}</p>
                    </div>
                )}

                <div className="flex flex-wrap gap-3">
                    {showAction('draft') && (
                        <button
                            onClick={handleReview}
                            className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all active:scale-95"
                        >
                            <Check className="size-4" />
                            Review
                        </button>
                    )}
                    {showAction('direview') && (
                        <button
                            onClick={handleApprove}
                            className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all active:scale-95"
                        >
                            <ThumbsUp className="size-4" />
                            Approve
                        </button>
                    )}
                    {showAction('disetujui') && (
                        <button
                            onClick={handleSign}
                            className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all active:scale-95"
                        >
                            <FileSignature className="size-4" />
                            Sign
                        </button>
                    )}
                    {showAction('ditandatangani') && (
                        <button
                            onClick={handleSend}
                            className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all active:scale-95"
                        >
                            <Send className="size-4" />
                            Send
                        </button>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}
