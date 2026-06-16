import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { Eye, Mail, Plus } from 'lucide-react';
import FlashMessages from '@/components/flash-messages';
import EmptyState from '@/components/empty-state';
import CardBox from '@/components/shared/CardBox';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Surat Menyurat', href: '/admin/incoming-letters' },
    { title: 'Surat Masuk', href: '/admin/incoming-letters' },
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

interface IncomingLetter {
    id: number;
    perihal: string;
    pengirim: string;
    nomor_surat: string;
    tanggal_surat: string;
    status: string;
    classification: Classification | null;
    unitTujuan: Unit | null;
    creator: User | null;
}

interface PaginatedData {
    data: IncomingLetter[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number;
    to: number;
}

function statusBadge(status: string) {
    const colors: Record<string, string> = {
        terverifikasi: 'bg-lightsuccess text-success-emphasis',
        ditolak: 'bg-lighterror text-error-emphasis',
        menunggu: 'bg-lightwarning text-warning-emphasis',
        diproses: 'bg-lightinfo text-info-emphasis',
    };
    return colors[status] || 'bg-muted text-muted-foreground';
}

export default function IncomingLettersIndex({ letters }: { letters: PaginatedData }) {
    const { props } = usePage();
    const flash = props.flash as Record<string, string> | undefined;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Surat Masuk" />
            <div className="flex flex-col gap-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="card-title">Surat Masuk</h1>
                        <p className="text-muted-foreground text-xs mt-1">Kelola surat masuk yang diterima</p>
                    </div>
                    <Link
                        href="/admin/incoming-letters/create"
                        className="bg-primary text-primary-foreground hover:bg-primary-emphasis inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium"
                    >
                        <Plus className="size-4" />
                        Tambah Surat Masuk
                    </Link>
                </div>

                <FlashMessages success={flash?.success} error={flash?.error} />

                {letters.data.length > 0 ? (
                    <CardBox>
                        <table className="w-full text-left text-sm">
                            <thead className="border-b border-ld">
                                <tr>
                                    <th className="px-6 py-3.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase">No Surat</th>
                                    <th className="px-6 py-3.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase">Perihal</th>
                                    <th className="px-6 py-3.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase">Pengirim</th>
                                    <th className="px-6 py-3.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase">Tanggal</th>
                                    <th className="px-6 py-3.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase">Status</th>
                                    <th className="px-6 py-3.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-ld">
                                {letters.data.map((letter) => (
                                    <tr key={letter.id} className="hover:bg-muted/20 transition-colors">
                                        <td className="px-6 py-3.5 font-mono text-xs">{letter.nomor_surat}</td>
                                        <td className="px-6 py-3.5 font-medium">{letter.perihal}</td>
                                        <td className="px-6 py-3.5">{letter.pengirim}</td>
                                        <td className="px-6 py-3.5 text-muted-foreground">{letter.tanggal_surat}</td>
                                        <td className="px-6 py-3.5">
                                            <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${statusBadge(letter.status)}`}>
                                                {letter.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-3.5 text-right">
                                            <div className="inline-flex items-center gap-1">
                                                <Link
                                                    href={`/admin/incoming-letters/${letter.id}`}
                                                    className="hover:bg-lightprimary rounded-md p-2 text-xs font-medium transition-colors text-primary"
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
                    <EmptyState icon={Mail} title="Belum ada data" description="Belum ada surat masuk yang tercatat" actionLabel="Tambah Surat Masuk" actionHref="/admin/incoming-letters/create" />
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
                                    href={`/admin/incoming-letters?page=${page}`}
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
