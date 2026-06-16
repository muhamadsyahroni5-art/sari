import EmptyState from '@/components/empty-state';
import FlashMessages from '@/components/flash-messages';
import CardBox from '@/components/shared/CardBox';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { Eye, Plus, Send } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Surat Menyurat', href: '/admin/outgoing-letters' },
    { title: 'Surat Keluar', href: '/admin/outgoing-letters' },
];

interface Unit {
    nama_unit: string;
}

interface OutgoingLetter {
    id: number;
    perihal: string;
    nomor_surat: string;
    status: string;
    created_at: string;
    unitPengirim: Unit | null;
}

interface PaginatedData {
    data: OutgoingLetter[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number;
    to: number;
}

function statusBadge(status: string) {
    const colors: Record<string, string> = {
        terkirim: 'bg-lightsuccess text-success-emphasis',
        draft: 'bg-lightwarning text-warning-emphasis',
        ditandatangani: 'bg-lightinfo text-info-emphasis',
        disetujui: 'bg-lightinfo text-info-emphasis',
        ditolak: 'bg-lighterror text-error-emphasis',
    };
    return colors[status] || 'bg-muted text-muted-foreground';
}

export default function OutgoingLettersIndex({ letters }: { letters: PaginatedData }) {
    const { props } = usePage();
    const flash = props.flash as Record<string, string> | undefined;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Surat Keluar" />
            <div className="flex flex-col gap-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="card-title">Surat Keluar</h1>
                        <p className="text-muted-foreground mt-1 text-xs">Kelola surat keluar yang dikirim</p>
                    </div>
                    <Link
                        href="/admin/outgoing-letters/create"
                        className="bg-primary text-primary-foreground hover:bg-primary-emphasis inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium"
                    >
                        <Plus className="size-4" />
                        Tambah Surat Keluar
                    </Link>
                </div>

                <FlashMessages success={flash?.success} error={flash?.error} />

                {letters.data.length > 0 ? (
                    <CardBox>
                        <table className="w-full text-left text-sm">
                            <thead className="border-ld border-b">
                                <tr>
                                    <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">No Surat</th>
                                    <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Perihal</th>
                                    <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Tujuan</th>
                                    <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Tanggal</th>
                                    <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Status</th>
                                    <th className="text-muted-foreground px-6 py-3.5 text-right text-xs font-semibold tracking-wider uppercase">
                                        Aksi
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-ld divide-y">
                                {letters.data.map((letter) => (
                                    <tr key={letter.id} className="hover:bg-muted/20 transition-colors">
                                        <td className="px-6 py-3.5 font-mono text-xs">{letter.nomor_surat}</td>
                                        <td className="px-6 py-3.5 font-medium">{letter.perihal}</td>
                                        <td className="px-6 py-3.5">{letter.unitPengirim?.nama_unit ?? '-'}</td>
                                        <td className="text-muted-foreground px-6 py-3.5">{letter.created_at?.split(' ')[0]}</td>
                                        <td className="px-6 py-3.5">
                                            <span
                                                className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${statusBadge(letter.status)}`}
                                            >
                                                {letter.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-3.5 text-right">
                                            <div className="inline-flex items-center gap-1">
                                                <Link
                                                    href={`/admin/outgoing-letters/${letter.id}`}
                                                    className="hover:bg-lightprimary text-primary rounded-md p-2 text-xs font-medium transition-colors"
                                                >
                                                    <Eye className="size-4" />
                                                </Link>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </CardBox>
                ) : (
                    <EmptyState
                        icon={Send}
                        title="Belum ada data"
                        description="Belum ada surat keluar yang tercatat"
                        actionLabel="Tambah Surat Keluar"
                        actionHref="/admin/outgoing-letters/create"
                    />
                )}

                {letters.last_page > 1 && (
                    <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">
                            Menampilkan {letters.from}-{letters.to} dari {letters.total}
                        </span>
                        <div className="flex gap-2">
                            {Array.from({ length: letters.last_page }, (_, i) => i + 1).map((page) => (
                                <Link
                                    key={page}
                                    href={`/admin/outgoing-letters?page=${page}`}
                                    className={`inline-flex h-8 w-8 items-center justify-center rounded-md text-sm ${
                                        page === letters.current_page
                                            ? 'bg-primary text-primary-foreground'
                                            : 'hover:bg-lightprimary hover:text-primary'
                                    }`}
                                >
                                    {page}
                                </Link>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
